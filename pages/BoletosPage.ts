import { Page, expect } from '@playwright/test';
import type { CompraBoletos } from '../data/boletos';
import { boletosLocators, BoletosLocators } from '../locators/boletosLocators';

export class BoletosPage {
  private readonly ui: BoletosLocators;

  constructor(page: Page) {
    this.ui = boletosLocators(page);
  }

  async elegirPartido(nombre: string): Promise<void> {
    await this.ui.btnPartido(nombre).click();
  }

  async diligenciarCompra({ localidad, dni, cantidad }: CompraBoletos): Promise<void> {
    await this.ui.selLocalidad.selectOption({ label: localidad });
    await this.ui.txtDniComprador.fill(dni);
    await this.ui.txtCantidad.fill(cantidad);
    await expect(this.ui.btnContinuar).toBeEnabled();
    await this.ui.btnContinuar.click();
  }

  async expectResumenSinEfectivo(): Promise<void> {
    await expect(this.ui.txtResumen).toBeVisible();
    await expect(this.ui.btnConfirmar).toBeDisabled();
  }

  async agregarBillete(valor: number): Promise<void> {
    await this.ui.btnSumarBillete(valor).click();
  }

  async expectEfectivoCoincide(): Promise<void> {
    await expect(this.ui.txtCoincide).toBeVisible();
    await expect(this.ui.btnConfirmar).toBeEnabled();
  }

  async confirmarCompra(): Promise<void> {
    await this.ui.btnConfirmar.click();
  }

  async expectVentaExitosa(): Promise<void> {
    await expect(this.ui.msgVentaExitosa).toBeVisible({ timeout: 20_000 });
  }
}
