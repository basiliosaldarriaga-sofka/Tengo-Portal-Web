import { Page, expect } from '@playwright/test';
import { homeLocators, HomeLocators } from '../locators/homeLocators';
import { aCentavos } from '../utils/moneda';

export class HomePage {
  private readonly ui: HomeLocators;

  constructor(private readonly page: Page) {
    this.ui = homeLocators(page);
  }

  async expectCargada(timeout?: number): Promise<void> {
    await expect(this.page).toHaveURL(/\/home$/, { timeout });
    await expect(this.ui.btnCerrarSesion).toBeVisible();
    await expect(this.ui.btnPagos).toBeVisible();
  }

  async cerrarSesion(): Promise<void> {
    await expect(this.ui.btnCerrarSesion).toBeEnabled();
    await this.ui.btnCerrarSesion.click();
  }

  async goto(): Promise<void> {
  await this.page.goto('/home');
}
  async abrirBancos(): Promise<void> {
    await this.ui.btnBancos.click();
  }

  async abrirBoletos(): Promise<void> {
    await this.ui.btnBoletos.click();
  }

  async abrirAdministracion(): Promise<void> {
    await this.ui.btnAdministracion.click();
  }

  async volverAlInicio(): Promise<void> {
    await this.ui.btnInicio.click();
    await this.page.waitForURL(/\/home$/);
  }

  async obtenerSaldo(): Promise<number> {
    return aCentavos(await this.ui.saldo.innerText());
  }

  async expectSaldo(centavos: number): Promise<void> {
    await expect.poll(() => this.obtenerSaldo(), { timeout: 15_000 }).toBe(centavos);
  }
}
