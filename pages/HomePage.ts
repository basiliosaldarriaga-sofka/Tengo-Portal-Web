import { Page, expect, test } from '@playwright/test';
import { homeLocators, HomeLocators } from '../locators/homeLocators';

export class HomePage {
  private readonly ui: HomeLocators;

  constructor(private readonly page: Page) {
    this.ui = homeLocators(page);
  }

  async goto(): Promise<void> {
    await this.page.goto('/home');
  }

  async abrirEnvioDinero(): Promise<void> {
    await expect(this.ui.btnEnvia).toBeEnabled();
    await this.ui.btnEnvia.click();
  }

  async abrirBancos(): Promise<void> {
    await expect(this.ui.btnBancos).toBeEnabled();
    await this.ui.btnBancos.click();
  }

  async expectCargada(timeout?: number): Promise<void> {
    await test.step('Validar Home cargado', async () => {
      await expect(this.page).toHaveURL(/\/home$/, { timeout });
      await expect(this.ui.btnCerrarSesion).toBeVisible();
      await expect(this.ui.btnPagos).toBeVisible();
    });
  }

  async cerrarSesion(): Promise<void> {
    await expect(this.ui.btnCerrarSesion).toBeEnabled();
    await this.ui.btnCerrarSesion.click();
    await expect(this.page).toHaveURL(/\/login$/);
  }
}
