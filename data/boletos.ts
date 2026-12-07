import { requerida } from './credentials';

export interface CompraBoletos {
  localidad: string;
  dni: string;
  cantidad: string;
}

export const BOLETO = {
  partido: '[QA] Olimpia vs Motagua',
  localidad: 'Sombra sur (L 20.00)',
  precio: 20,
};

export function datosCompraBoletos(): CompraBoletos {
  return {
    localidad: BOLETO.localidad,
    dni: requerida('DNI_COMPRADOR'),
    cantidad: '1',
  };
}
