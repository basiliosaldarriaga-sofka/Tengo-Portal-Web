import { leerCasosCsv, type CasoCsv } from './casosCsv';

export type DatosEnvioDinero = {
  dni: string;
  nombre: string;
  celular: string;
  monto: string;
};

export const rutaCsvEnvioDinero = 'resources/envio-dinero.positivo.csv';

type DatosCasoEnvio = DatosEnvioDinero & { sinBilletera: boolean };

export function leerCasosEnvioDinero(): CasoCsv<DatosCasoEnvio>[] {
  return leerCasosCsv<DatosCasoEnvio>(
    rutaCsvEnvioDinero,
    ['DNI_REMITENTE', 'NOMBRE_REMITENTE', 'CELULAR_DESTINATARIO', 'MONTO'],
    ([dni, nombre, celular, monto, cupon = 'NO']) => {
      const cuponCobro = cupon.toUpperCase().replace('Í', 'I');
      if (cuponCobro !== 'SI' && cuponCobro !== 'NO') {
        return { error: 'CUPON_COBRO debe ser SI o NO.' };
      }
      if (!/^\d+(?:-\d+)*$/.test(dni)) {
        return { error: 'DNI_REMITENTE debe contener dígitos, con guiones opcionales.' };
      }
      if (!/^(?:\+?504[ -]?)?\d{4}[ -]?\d{4}$/.test(celular)) {
        return { error: 'CELULAR_DESTINATARIO debe tener ocho dígitos, con el prefijo 504 opcional.' };
      }
      if (!/^\d+(?:\.\d{1,2})?$/.test(monto) || Number(monto) <= 0 || Number(monto) > Number.MAX_SAFE_INTEGER / 100) {
        return { error: 'MONTO debe ser positivo, con punto decimal y hasta dos decimales.' };
      }
      return { datos: {
        dni: dni.replace(/-/g, ''), nombre, celular: celular.replace(/\D/g, '').slice(-8), monto,
        sinBilletera: cuponCobro === 'SI',
      } };
    },
    'CUPON_COBRO',
  );
}
