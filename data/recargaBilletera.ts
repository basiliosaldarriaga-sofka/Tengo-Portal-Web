import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export type DatosRecargaBilletera = {
  dni: string;
  celular: string;
  monto: string;
};

export type DatosRecargaPositiva = DatosRecargaBilletera & { titular: string };

type ResultadoFila<Datos> = { datos: Datos } | { error: string };
type CasoRecargaBilletera<Datos> = { fila: number } & ResultadoFila<Datos>;

export const rutaCsvRecarga = 'resources/recarga-billetera.csv';
export const rutaCsvRecargaPositiva = 'resources/recarga-billetera.positiva.csv';

export function formatearMontoRecarga(monto: string): string {
  return `L${Number(monto).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function leerCsvRecarga<Datos>(
  rutaRelativa: string,
  columnas: readonly string[],
  validar: (campos: string[]) => ResultadoFila<Datos>,
): CasoRecargaBilletera<Datos>[] {
  const ruta = resolve(__dirname, '..', rutaRelativa);
  if (!existsSync(ruta)) return [];

  const [encabezado, ...filas] = readFileSync(ruta, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/);
  const encabezadoEsperado = columnas.join(',');
  if (encabezado.trim() !== encabezadoEsperado) {
    throw new Error(`${rutaRelativa}: el encabezado debe ser ${encabezadoEsperado}.`);
  }

  // Los campos son de una sola línea. Se permiten comillas de exportación.
  const campoCsv = String.raw`\s*("(?:[^"]|"")*"|[^",]*)\s*`;
  const formatoFila = new RegExp(`^${columnas.map(() => campoCsv).join(',')}$`);

  return filas.flatMap((linea, indice): CasoRecargaBilletera<Datos>[] => {
    if (!linea.trim()) return [];
    const fila = indice + 2;
    const campos = formatoFila.exec(linea)?.slice(1).map((campo) =>
      campo.trim().replace(/^"|"$/g, '').replace(/""/g, '"').trim(),
    );
    if (!campos || campos.some((campo) => !campo)) {
      return [{ fila, error: `Completa las columnas ${encabezadoEsperado}, separadas por comas.` }];
    }
    return [{ fila, ...validar(campos) }];
  });
}

export function leerCasosRecargaBilletera(): CasoRecargaBilletera<DatosRecargaBilletera>[] {
  return leerCsvRecarga<DatosRecargaBilletera>(rutaCsvRecarga, ['DNI', 'CELULAR', 'MONTO'], ([dni, celular, monto]) => {
    if (!/^\d+$/.test(monto) || !Number.isSafeInteger(Number(monto)) || Number(monto) <= 1_000_000) {
      return { error: 'MONTO debe ser un entero superior a 1000000.' };
    }
    return { datos: { dni, celular, monto } };
  });
}

export function leerCasosRecargaPositiva(): CasoRecargaBilletera<DatosRecargaPositiva>[] {
  return leerCsvRecarga<DatosRecargaPositiva>(rutaCsvRecargaPositiva, ['DNI', 'CELULAR', 'MONTO', 'TITULAR'], ([dni, celular, monto, titular]) => {
    if (!/^(?:\+?504[ -]?)?\d{4}[ -]?\d{4}$/.test(celular)) {
      return { error: 'CELULAR debe tener ocho dígitos, con el prefijo 504 opcional.' };
    }
    if (!/^\d+(?:\.\d{1,2})?$/.test(monto) || Number(monto) <= 0 || Number(monto) > Number.MAX_SAFE_INTEGER / 100) {
      return { error: 'MONTO debe ser positivo, con punto decimal y hasta dos decimales.' };
    }
    return { datos: { dni, celular, monto, titular } };
  });
}
