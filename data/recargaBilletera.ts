import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export type DatosRecargaBilletera = {
  dni: string;
  celular: string;
  monto: string;
};

type CasoRecargaBilletera = { fila: number } & ({ datos: DatosRecargaBilletera } | { error: string });

export const rutaCsvRecarga = 'resources/recarga-billetera.csv';

export function leerCasosRecargaBilletera(): CasoRecargaBilletera[] {
  const ruta = resolve(__dirname, '..', rutaCsvRecarga);
  if (!existsSync(ruta)) return [];

  const [encabezado, ...filas] = readFileSync(ruta, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/);
  if (encabezado.trim() !== 'DNI,CELULAR,MONTO') {
    throw new Error(`${rutaCsvRecarga}: el encabezado debe ser DNI,CELULAR,MONTO.`);
  }

  return filas.flatMap((linea, indice): CasoRecargaBilletera[] => {
    if (!linea.trim()) return [];
    const fila = indice + 2;
    // Los tres campos son de una sola línea. Se permiten comillas de exportación.
    const campos = /^\s*("[^"]*"|[^",]*)\s*,\s*("[^"]*"|[^",]*)\s*,\s*("[^"]*"|[^",]*)\s*$/.exec(linea);
    const [, dni, celular, monto] = (campos ?? []).map((campo) => campo.trim().replace(/^"|"$/g, '').trim());

    if (!dni || !celular || !monto) {
      return [{ fila, error: 'Completa las tres columnas separadas por comas.' }];
    }
    if (!/^\d+$/.test(monto) || !Number.isSafeInteger(Number(monto)) || Number(monto) <= 1_000_000) {
      return [{ fila, error: 'MONTO debe ser un entero superior a 1000000.' }];
    }

    return [{ fila, datos: { dni, celular, monto } }];
  });
}
