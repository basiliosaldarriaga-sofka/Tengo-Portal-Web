import { leerCasosCsv, type CasoCsv } from './casosCsv';

export type DatosRecargaBilletera = {
  dni: string;
  celular: string;
  monto: string;
};

export type DatosRecargaPositiva = DatosRecargaBilletera & { titular: string };

export const rutaCsvRecarga = 'resources/recarga-billetera.csv';
export const rutaCsvRecargaPositiva = 'resources/recarga-billetera.positiva.csv';

export function formatearMontoRecarga(monto: string): string {
  return `L${Number(monto).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function leerCasosRecargaBilletera(): CasoCsv<DatosRecargaBilletera>[] {
  return leerCasosCsv<DatosRecargaBilletera>(rutaCsvRecarga, ['DNI', 'CELULAR', 'MONTO'], ([dni, celular, monto]) => {
    if (!/^\d+$/.test(monto) || !Number.isSafeInteger(Number(monto)) || Number(monto) <= 1_000_000) {
      return { error: 'MONTO debe ser un entero superior a 1000000.' };
    }
    return { datos: { dni, celular, monto } };
  });
}

export function leerCasosRecargaPositiva(): CasoCsv<DatosRecargaPositiva>[] {
  return leerCasosCsv<DatosRecargaPositiva>(rutaCsvRecargaPositiva, ['DNI', 'CELULAR', 'MONTO', 'TITULAR'], ([dni, celular, monto, titular]) => {
    if (!/^(?:\+?504[ -]?)?\d{4}[ -]?\d{4}$/.test(celular)) {
      return { error: 'CELULAR debe tener ocho dígitos, con el prefijo 504 opcional.' };
    }
    if (!/^\d+(?:\.\d{1,2})?$/.test(monto) || Number(monto) <= 0 || Number(monto) > Number.MAX_SAFE_INTEGER / 100) {
      return { error: 'MONTO debe ser positivo, con punto decimal y hasta dos decimales.' };
    }
    return { datos: { dni, celular, monto, titular } };
  });
}
