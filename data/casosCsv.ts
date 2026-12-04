import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

type ResultadoFila<Datos> = { datos: Datos } | { error: string };
export type CasoCsv<Datos> = { fila: number } & ResultadoFila<Datos>;

export function leerCasosCsv<Datos>(
  rutaRelativa: string,
  columnas: readonly string[],
  validar: (campos: string[]) => ResultadoFila<Datos>,
): CasoCsv<Datos>[] {
  const ruta = resolve(__dirname, '..', rutaRelativa);
  if (!existsSync(ruta)) return [];

  const [encabezado, ...filas] = readFileSync(ruta, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/);
  const encabezadoEsperado = columnas.join(',');
  if (encabezado.trim() !== encabezadoEsperado) {
    throw new Error(`${rutaRelativa}: el encabezado debe ser ${encabezadoEsperado}.`);
  }

  // Cada registro ocupa una línea. Se admiten campos entrecomillados.
  const campoCsv = String.raw`\s*("(?:[^"]|"")*"|[^",]*)\s*`;
  const formatoFila = new RegExp(`^${columnas.map(() => campoCsv).join(',')}$`);
  return filas.flatMap((linea, indice): CasoCsv<Datos>[] => {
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
