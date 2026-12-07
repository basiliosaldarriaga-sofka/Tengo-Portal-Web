import { requerida } from './credentials';

export const PAGO_TARJETA = {
  banco: 'Banco Ficohsa',
  tipoPago: 'Tarjetas (HNL)',
};

export const TARJETA_INEXISTENTE = '1234432112344321';

export function datosPagoTarjeta() {
  return {
    tarjeta: requerida('TARJETA_FICOHSA'),
    monto: requerida('MONTO_PAGO'),
  };
}