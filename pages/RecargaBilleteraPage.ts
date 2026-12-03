import { expect, type Page } from '@playwright/test';
import type { DatosRecargaBilletera } from '../data/recargaBilletera';
import { recargaBilleteraLocators, type RecargaBilleteraLocators } from '../locators/recargaBilleteraLocators';

export class RecargaBilleteraPage {
  private readonly ui: RecargaBilleteraLocators;

  constructor(page: Page) {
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
}
