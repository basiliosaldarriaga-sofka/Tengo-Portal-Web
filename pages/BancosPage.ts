import { Page, expect } from '@playwright/test';
import { bancosLocators, BancosLocators } from '../locators/bancosLocators';

export class BancosPage {
  private readonly ui: BancosLocators;

  constructor(private readonly page: Page) {
    this.ui = bancosLocators(page);
  }

  async elegirBanco(nombre: string): Promise<void> {
    await this.ui.btnBanco(nombre).click();
  }

  async consultarTarjeta(tipoPago: string, numeroTarjeta: string): Promise<void> {
    await this.ui.selTipoPago.selectOption({ label: tipoPago });
    await this.ui.txtNumeroTarjeta.fill(numeroTarjeta);
    await this.ui.btnConsultar.click();
  }

  async ingresarMonto(monto: string): Promise<void> {
    await this.ui.txtMonto.fill(monto);
    await this.ui.btnContinuar.click();
  }

    async ingresarTarjeta(tipoPago: string, numeroTarjeta: string): Promise<void> {
    await this.ui.selTipoPago.selectOption({ label: tipoPago });
    await this.ui.txtNumeroTarjeta.fill(numeroTarjeta);
    await this.ui.txtNumeroTarjeta.blur();
  }

  async expectErrorFormatoTarjeta(): Promise<void> {
    await expect(this.ui.msgErrorFormato).toBeVisible();
    await expect(this.ui.txtNumeroTarjeta).toBeVisible();
  }

  async expectResumen(numeroTarjeta: string): Promise<void> {
    await expect(this.ui.txtResumen(numeroTarjeta)).toBeVisible();
    await expect(this.ui.btnConfirmarPago).toBeVisible();
  }

  async confirmarPago(): Promise<void> {
    await this.ui.btnConfirmarPago.click();
  }

    async expectErrorPago(): Promise<void> {
    await expect(this.ui.msgErrorPago).toBeVisible();
  }

  async expectPermaneceEnResumen(): Promise<void> {
    await expect(this.ui.btnConfirmarPago).toBeVisible();
    await expect(this.page).toHaveURL(/\/financial-institutions$/);
  }
}