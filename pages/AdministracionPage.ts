import { Page } from '@playwright/test';
import { administracionLocators, AdministracionLocators } from '../locators/administracionLocators';

export class AdministracionPage {
  private readonly ui: AdministracionLocators;

  constructor(private readonly page: Page) {
    this.ui = administracionLocators(page);
  }

  async verMovimientos(): Promise<void> {
    await this.ui.btnMovimientos.click();
    await this.page.waitForURL(/\/transactions-history/);
  }
}
