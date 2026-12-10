export type ReciboPago = {
  numeroRecibo: string;
  fecha: string;
  agentePago: string;
  cliente: string;
  identidad: string;
  celular: string;
  monto: string;
};

export type ReciboEnvio = ReciboPago & { recibe: string; idTransaccion: string };

function lectorRecibo(texto: string): (formato: RegExp) => string {
  const contenido = texto.replace(/\s+/g, ' ').trim();
  return (formato) => formato.exec(contenido)?.[1]?.trim() ?? '';
}

function leerCamposComunes(campo: (formato: RegExp) => string): Omit<ReciboPago, 'identidad' | 'celular'> {
  return {
    numeroRecibo: campo(/N[°º]\s*Recibo\s*((?:R-)?\d+)/i),
    fecha: campo(/Fecha y hora\s*(\d{1,2}\/\d{1,2}\/\d{4})\b/i).replace(/\b\d(?=\/)/g, '0$&'),
    agentePago: campo(/Agente de pago\s*(.*?)\s*Cliente/i),
    cliente: campo(/Cliente\s*(.*?)\s*(?:Identidad|DNI)/i),
    monto: campo(/Monto de pago\s*(?:\(HNL\)\s*)?(L\s*[\d,]+\.\d{2})\b/i).replace(/\s/g, ''),
  };
}

export type ReciboPagoTarjeta = {
  numeroRecibo: string;
  fecha: string;
  agentePago: string;
  empresa: string;
  servicio: string;
  tarjeta: string;
  idTransaccion: string;
  monto: string;
};

export function leerReciboPagoTarjeta(texto: string): ReciboPagoTarjeta {
  const campo = lectorRecibo(texto);
  const { numeroRecibo, fecha, monto } = leerCamposComunes(campo);
  return {
    numeroRecibo, fecha, monto,
    agentePago: campo(/Agente de pago\s*(.*?)\s*Empresa/i),
    empresa: campo(/Empresa\s*(.*?)\s*Tipo de servicio/i),
    servicio: campo(/Tipo de servicio\s*(.*?)\s*Número de tarjeta de crédito/i),
    tarjeta: campo(/Número de tarjeta de crédito\s*(\d+)/i),
    idTransaccion: campo(/ID\s*Transacción\s*(\d+)/i),
  };
}

export function leerReciboEnvio(texto: string): ReciboEnvio {
  const campo = lectorRecibo(texto);
  return {
    ...leerCamposComunes(campo),
    identidad: campo(/(?:Identidad|DNI)\s*([\d\s-]+?)\s*Recibe/i).replace(/\D/g, ''),
    recibe: campo(/Recibe\s*(.*?)\s*Celular/i),
    celular: campo(/Celular\s*([+\d\s-]+?)\s*ID\s*Transacción/i).replace(/\D/g, ''),
    idTransaccion: campo(/ID\s*Transacción\s*((?:TX-)?\d+)\b/i),
  };
}

export function leerReciboRecarga(texto: string): ReciboPago {
  const campo = lectorRecibo(texto);
  return {
    ...leerCamposComunes(campo),
    identidad: campo(/DNI\s*([\d\s-]+?)\s*Celular/i).replace(/\D/g, ''),
    celular: campo(/Celular\s*([+\d\s-]+?)\s*Monto de pago/i).replace(/\D/g, ''),
  };
}

export function fechaActualHonduras(): string {
  return new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Tegucigalpa' }).format();
}
