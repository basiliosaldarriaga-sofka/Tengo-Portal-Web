import { expect, type Page } from '@playwright/test';
import type { DatosEnvioDinero } from '../data/envioDinero';
import { formatearMontoRecarga } from '../data/recargaBilletera';
import { fechaActualHonduras, leerReciboEnvio, type ReciboEnvio } from '../data/recibos';
import { envioDineroLocators, type EnvioDineroLocators } from '../locators/envioDineroLocators';
import { prepararCapturaImpresion } from '../utils/capturaImpresion';

function formatearCelular(celular: string): string {
  return `504 ${celular.slice(0, 4)}-${celular.slice(4)}`;
}

export class EnvioDineroPage {
  private readonly ui: EnvioDineroLocators;

  constructor(private readonly page: Page) {
    this.ui = envioDineroLocators(page);
  }

  async prepararEnvio({ dni, nombre, celular, monto }: DatosEnvioDinero, sinBilletera = false): Promise<void> {
    await expect(this.ui.tituloEnvio).toBeVisible();
    await this.ui.dni.fill(dni);
    await this.ui.dni.blur();
    await this.completarNombreRemitente(nombre);
    await this.ui.celular.fill(celular);
    if (sinBilletera) {
      await this.ui.celular.blur();
      await expect(this.ui.avisoCuponCobro, 'El portal debe avisar que el destinatario cobrará con un cupón').toBeVisible();
    }
    await this.ui.monto.fill(monto);
    await expect(this.ui.btnContinuar).toBeEnabled();
    await this.ui.btnContinuar.click();
  }

  private async completarNombreRemitente(nombre: string): Promise<void> {
    await expect.poll(async () => {
      const nombreActual = await this.ui.nombre.inputValue();
      return nombreActual.trim().length > 0 || await this.ui.avisoDniNoEncontrado.isVisible();
    }, {
      message: 'La consulta del DNI debe completar el nombre o mostrar el aviso de DNI no encontrado.',
    }).toBe(true);

    const nombreActual = await this.ui.nombre.inputValue();
    if (!nombreActual.trim()) {
      await expect(this.ui.nombre).toBeEditable();
      await this.ui.nombre.fill(nombre);
    }
    await expect(this.ui.nombre, 'El nombre del remitente debe coincidir con el CSV').toHaveValue(nombre);
  }

  async expectResumenEnvio({ dni, nombre, celular, monto }: DatosEnvioDinero): Promise<void> {
    const dniMostrado = new RegExp(`^${[...dni].join('[-\\s]*')}$`);
    const celularMostrado = formatearCelular(celular);

    await expect(this.ui.tituloResumen).toBeVisible();
    await expect(this.ui.datoResumen(nombre)).toBeVisible();
    await expect(this.ui.datoResumen(dniMostrado)).toBeVisible();
    await expect(this.ui.datoResumen(celularMostrado)).toBeVisible();
    await expect(this.ui.datoResumen(formatearMontoRecarga(monto))).toBeVisible();
  }

  async obtenerDestinatarioDelResumen(): Promise<string> {
    await expect(this.ui.destinatarioResumen,
      'El envío con billetera debe mostrar el nombre en Recibe. Si este destinatario no tiene billetera, usa CUPON_COBRO=SI.',
    ).toBeVisible();
    const texto = await this.ui.destinatarioResumen.innerText();
    const nombre = texto.replace(/\s+/g, ' ').replace(/^Recibe\s*/, '').split(/\s+Celular\b/)[0].trim();
    expect(nombre, 'El resumen debe mostrar el nombre del destinatario').not.toBe('');
    return nombre;
  }

  async expectResumenSinNombreDestinatario(): Promise<void> {
    await expect(this.ui.etiquetaRecibe).toHaveCount(0);
    await expect(this.ui.destinatarioResumen).toHaveCount(0);
  }

  async confirmarEnvioYObservarRecibo(): Promise<ReciboEnvio> {
    const obtenerTextoRecibo = await prepararCapturaImpresion(this.page, 'Envío de dinero');
    await expect(this.ui.btnConfirmar).toBeEnabled();
    await this.ui.btnConfirmar.click();

    return leerReciboEnvio(await obtenerTextoRecibo());
  }

  expectReciboEnvio(recibo: ReciboEnvio, datos: DatosEnvioDinero, destinatario?: string): void {
    const sinBilletera = destinatario === undefined;
    expect(recibo.numeroRecibo, 'Número de recibo').toMatch(/^R-\d+$/);
    expect(recibo.fecha, 'Fecha del recibo en Honduras').toBe(fechaActualHonduras());
    expect(recibo.idTransaccion, 'ID de transacción').toMatch(sinBilletera ? /^TX-\d+$/ : /^\d+$/);
    expect(recibo.agentePago, 'Agente de pago').toBe('Agente TENGO');
    expect(recibo.cliente, 'Cliente del recibo').toBe(datos.nombre.replace(/\s+/g, ' '));
    expect(recibo.identidad, 'Identidad del remitente').toBe(datos.dni);
    expect(recibo.recibe, 'Destinatario del recibo').toBe(destinatario ?? formatearCelular(datos.celular));
    expect(recibo.celular, 'Celular del destinatario').toBe(`504${datos.celular}`);
    expect(recibo.monto, 'Monto de pago del recibo').toBe(formatearMontoRecarga(datos.monto));
  }
}
