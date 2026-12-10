import { leerCasosCsv, type CasoCsv } from './casosCsv';

const columnasFormulario = [
  'TARJETA', 'CREDITO', 'DOCUMENTO', 'PRESTAMO', 'TIPO_IDENTIFICACION',
  'IDENTIFICACION', 'NOMBRE_PAGADOR', 'CLIENTE_UNICO', 'IDENTIDAD',
] as const;

export type CampoBancario = typeof columnasFormulario[number];
export const tiposIdentificacion = ['1', '2', '6', '8'] as const;
export const prestamosHnl = 'Préstamos (HNL)';
export const tarjetasUsd = 'Tarjetas (USD)';
export const tarjetasHnl = 'Tarjetas (HNL)';
export const bancoFicohsa = 'Banco Ficohsa';
export const bancoPromerica = 'Banco Promerica';
export const bancoLafise = 'Banco Lafise';
export const bancoDavivienda = 'Banco Davivienda';

type ConfiguracionBanco = {
  banco: string;
  opciones: Readonly<Record<string, readonly CampoBancario[] | null>>;
};

const tarjeta = ['TARJETA'] as const;
const tarjetaPromerica = ['TARJETA', 'TIPO_IDENTIFICACION', 'IDENTIFICACION', 'NOMBRE_PAGADOR'] as const;
const tarjetaLafise = ['DOCUMENTO', 'TARJETA'] as const;

const catalogoBancos: readonly ConfiguracionBanco[] = [
  { banco: bancoFicohsa, opciones: {
    [prestamosHnl]: null, [tarjetasUsd]: null, [tarjetasHnl]: tarjeta,
  } },
  { banco: bancoPromerica, opciones: {
    [prestamosHnl]: ['CREDITO', 'DOCUMENTO'], [tarjetasUsd]: tarjetaPromerica, [tarjetasHnl]: tarjetaPromerica,
  } },
  { banco: bancoLafise, opciones: {
    [prestamosHnl]: ['DOCUMENTO', 'PRESTAMO'], [tarjetasUsd]: tarjetaLafise, [tarjetasHnl]: tarjetaLafise,
  } },
  { banco: 'Banco Azteca', opciones: { [prestamosHnl]: ['CLIENTE_UNICO'] } },
  { banco: 'Banco Popular', opciones: { [prestamosHnl]: ['IDENTIDAD'] } },
  { banco: bancoDavivienda, opciones: {
    [prestamosHnl]: ['PRESTAMO'], [tarjetasHnl]: tarjeta,
  } },
];

export type DatosPagoTarjeta = { tarjeta: string; monto: string };
export type DatosConsultaBancaria = {
  banco: string;
  tipoPago: string;
  campos: { campo: CampoBancario; valor: string }[];
  pagoFicohsa?: DatosPagoTarjeta;
};

export const rutaCsvPagoTarjeta = 'resources/pago-tarjeta.positivo.csv';

export function leerCasosPagoTarjeta(): CasoCsv<DatosConsultaBancaria>[] {
  const camposAdicionales = columnasFormulario.slice(1);
  return leerCasosCsv<DatosConsultaBancaria>(
    rutaCsvPagoTarjeta,
    ['TARJETA', 'MONTO'],
    ([tarjeta, monto, banco = bancoFicohsa, tipoPago = tarjetasHnl, ...valores]) => {
      const configuracion = catalogoBancos.find((entrada) => entrada.banco === banco);
      const esperados = configuracion && Object.prototype.hasOwnProperty.call(configuracion.opciones, tipoPago)
        ? configuracion.opciones[tipoPago]
        : undefined;
      if (esperados === undefined) return { error: 'BANCO y TIPO_PAGO deben indicar una combinación del catálogo.' };
      if (esperados === null) return { error: 'Los campos de esta opción todavía no están verificados.' };

      const entradas = new Map<CampoBancario, string>([['TARJETA', tarjeta]]);
      camposAdicionales.forEach((campo, indice) => entradas.set(campo, valores[indice] ?? ''));
      const campos = [];
      for (const [campo, valor] of entradas) {
        if (!esperados.includes(campo)) {
          if (valor) return { error: `${campo} no aplica para este banco y tipo de pago.` };
          continue;
        }
        if (!valor) return { error: `Completa ${campo} para este banco y tipo de pago.` };
        if (campo === 'TARJETA' && !/^\d+$/.test(valor)) return { error: 'TARJETA debe contener solo dígitos.' };
        if (campo === 'TIPO_IDENTIFICACION' && !tiposIdentificacion.some((tipo) => tipo === valor)) {
          return { error: 'TIPO_IDENTIFICACION debe ser 1, 2, 6 u 8.' };
        }
        campos.push({ campo, valor });
      }

      const datos: DatosConsultaBancaria = { banco, tipoPago, campos };
      if (banco === bancoFicohsa && tipoPago === tarjetasHnl) {
        if (!/^\d+(?:\.\d{1,2})?$/.test(monto) || Number(monto) <= 0 || Number(monto) > Number.MAX_SAFE_INTEGER / 100) {
          return { error: 'MONTO debe ser positivo, con punto decimal y hasta dos decimales.' };
        }
        datos.pagoFicohsa = { tarjeta, monto };
      } else if (monto) {
        return { error: 'Deja MONTO vacío en los casos que terminan después de Consultar.' };
      }
      return { datos };
    },
    ['BANCO', 'TIPO_PAGO', ...camposAdicionales],
    true,
  );
}
