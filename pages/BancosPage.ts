import { expect, type Page } from '@playwright/test';
import { bancoFicohsa, tiposIdentificacion, type CampoBancario, type DatosConsultaBancaria, type DatosPagoTarjeta } from '../data/pagoTarjeta';
import { formatearMontoRecarga } from '../data/recargaBilletera';
import { fechaActualHonduras, leerReciboPagoTarjeta, type ReciboPagoTarjeta } from '../data/recibos';
import { bancosLocators, type BancosLocators } from '../locators/bancosLocators';
import { prepararCapturaImpresion } from '../utils/capturaImpresion';

export class BancosPage {
  private readonly ui: BancosLocators;

  constructor(private readonly page: Page) {
    this.ui = bancosLocators(page);
  }

  async abrirBanco(nombre: string): Promise<void> {
    await expect(this.ui.tituloBancos).toBeVisible();
    const btnBanco = this.ui.btnBanco(nombre);
    await expect(btnBanco).toBeEnabled();
    await btnBanco.click();
    await expect(this.ui.tituloBanco(nombre)).toBeVisible();
  }

  async seleccionarTipoPago(tipoPago: string): Promise<void> {
    await expect(this.ui.tipoPago).toBeEnabled();
    await this.ui.tipoPago.selectOption({ label: tipoPago });
  }

  async expectCamposConsulta(banco: string, campos: readonly CampoBancario[]): Promise<void> {
    for (const campo of campos) {
      await expect(this.ui.campo(banco, campo)).toBeVisible();
    }
    if (campos.includes('TIPO_IDENTIFICACION')) {
      await expect(this.ui.opcionesIdentificacion).toHaveText([...tiposIdentificacion]);
    }
  }

  async consultar({ banco, tipoPago, campos }: DatosConsultaBancaria): Promise<void> {
    await this.abrirBanco(banco);
    await this.seleccionarTipoPago(tipoPago);
    await this.expectCamposConsulta(banco, campos.map(({ campo }) => campo));
    for (const { campo, valor } of campos) {
      const control = this.ui.campo(banco, campo);
      if (campo === 'TIPO_IDENTIFICACION') {
        await control.selectOption({ label: valor });
      } else {
        await control.fill(valor);
      }
    }
    await expect(this.ui.btnConsultar).toBeEnabled();
    await this.ui.btnConsultar.click();
  }

  async prepararPago(monto: string): Promise<void> {
    await expect(this.ui.tituloMonto).toBeVisible();
    await this.ui.monto.fill(monto);
    await expect(this.ui.btnContinuar).toBeEnabled();
    await this.ui.btnContinuar.click();
  }

  async expectResumenPago({ tarjeta, monto }: DatosPagoTarjeta): Promise<void> {
    await expect(this.ui.resumen).toBeVisible();
    await expect(this.ui.empresa).toBeVisible();
    await expect(this.ui.clave).toBeVisible();
    await expect(this.ui.datoResumen(bancoFicohsa)).toBeVisible();
    await expect(this.ui.datoResumen(formatearMontoRecarga(monto))).toBeVisible();
    await expect.poll(() => this.ui.datoResumen(tarjeta).isVisible(), {
      message: 'La clave del resumen debe coincidir con la tarjeta del CSV.',
    }).toBe(true);
  }

  async confirmarPagoYCapturarRecibo(): Promise<ReciboPagoTarjeta> {
    const obtenerTextoRecibo = await prepararCapturaImpresion(this.page, 'Pago de Servicio');
    await expect(this.ui.btnConfirmarPago).toBeEnabled();
    await this.ui.btnConfirmarPago.click();
    return leerReciboPagoTarjeta(await obtenerTextoRecibo());
  }

  expectReciboPago(recibo: ReciboPagoTarjeta, { tarjeta, monto }: DatosPagoTarjeta): void {
    expect(recibo.numeroRecibo, 'Número de recibo').toMatch(/^\d+$/);
    expect(recibo.fecha, 'Fecha del recibo en Honduras').toBe(fechaActualHonduras());
    expect(recibo.agentePago, 'Agente de pago').toBe('Agente TENGO');
    expect(recibo.empresa, 'Empresa del recibo').toBe(bancoFicohsa);
    expect(recibo.servicio, 'Tipo de servicio').toBe('Pago de servicio');
    expect(recibo.tarjeta === tarjeta, 'La tarjeta del recibo debe coincidir con el CSV').toBe(true);
    expect(recibo.idTransaccion, 'ID de transacción').toMatch(/^\d+$/);
    expect(recibo.monto, 'Monto de pago del recibo').toBe(formatearMontoRecarga(monto));
  }
}
