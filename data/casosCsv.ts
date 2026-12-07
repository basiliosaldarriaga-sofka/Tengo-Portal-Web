import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

type ResultadoFila<Datos> = { datos: Datos } | { error: string };
export type CasoCsv<Datos> = { fila: number } & ResultadoFila<Datos>;

export function leerCasosCsv<Datos>(
  rutaRelativa: string,
  columnas: readonly string[],
  validar: (campos: string[]) => ResultadoFila<Datos>,
  columnaOpcional?: string,
): CasoCsv<Datos>[] {
  const ruta = resolve(__dirname, '..', rutaRelativa);
  if (!existsSync(ruta)) return [];

  const [encabezado, ...filas] = readFileSync(ruta, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/);
  const encabezadoBase = columnas.join(',');
  const encabezadoExtendido = columnaOpcional ? `${encabezadoBase},${columnaOpcional}` : encabezadoBase;
  const encabezadoLeido = encabezado.trim();
  if (encabezadoLeido !== encabezadoBase && encabezadoLeido !== encabezadoExtendido) {
    throw new Error(`${rutaRelativa}: el encabezado debe ser ${encabezadoExtendido}.`);
  }

  // Cada registro ocupa una línea. Se admiten campos entrecomillados.
  const campoCsv = String.raw`\s*("(?:[^"]|"")*"|[^",]*)\s*`;
  const formatoFila = new RegExp(`^${encabezadoLeido.split(',').map(() => campoCsv).join(',')}$`);
  return filas.flatMap((linea, indice): CasoCsv<Datos>[] => {
    if (!linea.trim()) return [];
    const fila = indice + 2;
    const campos = formatoFila.exec(linea)?.slice(1).map((campo) =>
      campo.trim().replace(/^"|"$/g, '').replace(/""/g, '"').trim(),
    );
    if (!campos || campos.some((campo) => !campo)) {
      return [{ fila, error: `Completa las columnas ${encabezadoLeido}, separadas por comas.` }];
    }
    return [{ fila, ...validar(campos) }];
  });
}
