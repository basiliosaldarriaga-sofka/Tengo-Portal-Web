import { expect, type Page } from '@playwright/test';
import { formatearMontoRecarga, type DatosRecargaBilletera, type DatosRecargaPositiva } from '../data/recargaBilletera';
import { fechaActualHonduras, leerReciboRecarga } from '../data/recibos';
import { recargaBilleteraLocators, type RecargaBilleteraLocators } from '../locators/recargaBilleteraLocators';
import { prepararCapturaImpresion } from '../utils/capturaImpresion';

type ResultadoRecarga = {
  codigoHttp: number;
  estado: string | null;
  monto: string | null;
  montoFormateado: string | null;
  moneda: string | null;
  tieneReferencia: boolean;
};

function leerCampo(valor: unknown, formato: RegExp): string | null {
  return typeof valor === 'string' && formato.test(valor) ? valor : null;
}

function formatearCelular(celular: string): string {
  const digitos = celular.replace(/\D/g, '').slice(-8);
  return `504 ${digitos.slice(0, 4)}-${digitos.slice(4)}`;
}

export class RecargaBilleteraPage {
  private readonly ui: RecargaBilleteraLocators;
  private obtenerTextoRecibo?: () => Promise<string>;

  constructor(private readonly page: Page) {
    this.ui = recargaBilleteraLocators(page);
  }

  async ingresarDatosDestinatario({ dni, celular }: Pick<DatosRecargaBilletera, 'dni' | 'celular'>): Promise<void> {
    await expect(this.ui.btnRecargarBilletera).toBeEnabled();
    await this.ui.btnRecargarBilletera.click();
    await this.ui.dni.fill(dni);
    await this.ui.celular.fill(celular);
    await this.ui.monto.click();
  }

  async expectCelularSinBilletera(): Promise<void> {
    await expect(this.ui.errorCelular).toBeVisible();
  }

  async solicitarValidacionMonto(monto: string): Promise<void> {
    await this.ui.monto.fill(monto);
    await expect(this.ui.btnContinuar).toBeEnabled();
    await this.ui.btnContinuar.click();
  }

  async expectRecargaRechazadaPorSaldo(): Promise<void> {
    await expect(this.ui.errorSaldo).toBeVisible();
    await expect(this.ui.dni).toBeVisible();
    await expect(this.ui.celular).toBeVisible();
    await expect(this.ui.monto).toBeVisible();
  }

  async expectResumenRecarga({ celular, monto, titular }: DatosRecargaPositiva): Promise<void> {
    await expect(this.ui.resumen).toBeVisible();
    await expect(this.ui.detalleTransaccion).toBeVisible();
    await expect(this.ui.etiquetaCelular).toBeVisible();
    await expect(this.ui.etiquetaTitular).toBeVisible();
    await expect(this.ui.datoResumen(formatearMontoRecarga(monto))).toBeVisible();
    await expect(this.ui.datoResumen(formatearCelular(celular))).toBeVisible();
    await expect(this.ui.datoResumen(titular)).toBeVisible();
    await expect(this.ui.btnConfirmar).toBeVisible();
  }

  async confirmarRecarga(): Promise<ResultadoRecarga> {
    const origenPortal = new URL(this.page.url()).origin;
    this.obtenerTextoRecibo = await prepararCapturaImpresion(this.page, 'Recarga de billetera');

    await expect(this.ui.btnConfirmar).toBeEnabled();
    const [respuesta] = await Promise.all([
      this.page.waitForResponse(async (candidata) => {
        const solicitud = candidata.request();
        return solicitud.method() === 'POST'
          && new URL(solicitud.url()).pathname.endsWith('/transactions/cash-in')
          && await solicitud.headerValue('origin') === origenPortal;
      }),
      this.ui.btnConfirmar.click(),
    ]);

    const datos: Record<string, unknown> | null = await respuesta.json().catch(() => null);
    return {
      codigoHttp: respuesta.status(),
      estado: leerCampo(datos?.status, /^[a-z_]{1,32}$/),
      monto: leerCampo(datos?.amount, /^\d+\.\d{2}$/),
      montoFormateado: leerCampo(datos?.amountFormatted, /^L ?[\d,]+\.\d{2}$/),
      moneda: leerCampo(datos?.currency, /^[A-Z]{3}$/),
      tieneReferencia: typeof datos?.transactionReference === 'string' && datos.transactionReference.trim().length > 0,
    };
  }

  async expectReciboRecarga(datos: DatosRecargaPositiva): Promise<void> {
    if (!this.obtenerTextoRecibo) throw new Error('Primero confirma la recarga para capturar el recibo.');

    const recibo = leerReciboRecarga(await this.obtenerTextoRecibo());
    expect(recibo.numeroRecibo, 'Número de recibo de recarga').toMatch(/^\d+$/);
    expect(recibo.fecha, 'Fecha del recibo en Honduras').toBe(fechaActualHonduras());
    expect(recibo.agentePago, 'Agente de pago').toBe('Agente TENGO');
    expect(recibo.cliente, 'Titular del recibo').toBe(datos.titular.replace(/\s+/g, ' '));
    expect(recibo.identidad, 'DNI del titular').toBe(datos.dni.replace(/\D/g, ''));
    expect(recibo.celular, 'Celular del titular').toBe(formatearCelular(datos.celular).replace(/\D/g, ''));
    expect(recibo.monto, 'Monto de pago del recibo').toBe(formatearMontoRecarga(datos.monto));
  }
}
