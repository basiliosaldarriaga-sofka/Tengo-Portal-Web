import { Page, expect, test } from '@playwright/test';
import { homeLocators, HomeLocators } from '../locators/homeLocators';
import { capturarEvidencia } from '../utils/evidencia';

export class HomePage {
  private readonly ui: HomeLocators;

  constructor(private readonly page: Page) {
    this.ui = homeLocators(page);
  }

  async expectCargada(timeout?: number): Promise<void> {
    // El OTP se ingresa a mano antes de llegar al home: este paso incluye esa espera.
    await test.step('Validar Home cargado (después de verificación OTP)', async () => {
      await expect(this.page).toHaveURL(/\/home$/, { timeout });
      await expect(this.ui.btnCerrarSesion).toBeVisible();
      await expect(this.ui.btnPagos).toBeVisible();
      await capturarEvidencia(this.page, 'Evidencia — Home del portal');
    });
  }
}
