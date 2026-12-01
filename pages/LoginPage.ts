import { Page, expect } from '@playwright/test';
import { loginLocators, LoginLocators } from '../locators/loginLocators';

export class LoginPage {
  private readonly ui: LoginLocators

  constructor(private readonly page: Page) {
    this.ui = loginLocators(page);
  }

  async goto() {
    await this.page.goto('/login');
  }

  async login(usuario: string, contrasena: string) {
    await this.ui.usuario.fill(usuario);
    await this.ui.contrasena.fill(contrasena);
    await this.ui.btnIngresar.click();
  }

  async expectErrorLogin() {
    await expect(this.ui.errorTitulo).toBeVisible();
    await expect(this.ui.errorMensaje).toBeVisible();
  }

  async cerrarErrorLogin() {
    await this.ui.btnEntendido.click();
    await expect(this.ui.errorTitulo).toBeHidden();
  }
}