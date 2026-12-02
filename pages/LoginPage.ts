import { Page, expect } from '@playwright/test';
import { loginLocators, LoginLocators } from '../locators/loginLocators';

export class LoginPage {
  private readonly ui: LoginLocators;

  constructor(private readonly page: Page) {
    this.ui = loginLocators(page);
  }

  async goto(): Promise<void> {
    await this.page.goto('/login');
  }

  async diligenciarCredenciales(usuario: string, contrasena: string): Promise<void> {
    await this.ui.usuario.fill(usuario);
    await this.ui.contrasena.fill(contrasena);
  }

  async login(usuario: string, contrasena: string): Promise<void> {
    await this.diligenciarCredenciales(usuario, contrasena);
    await expect(this.ui.btnIngresar).toBeEnabled();
    await this.ui.btnIngresar.click();
  }

  async expectErrorLogin(): Promise<void> {
    await expect(this.ui.errorTitulo).toBeVisible();
    await expect(this.ui.errorMensaje).toBeVisible();
  }

  async expectBotonIngresarDeshabilitado(): Promise<void> {
    await expect(this.ui.btnIngresar).toBeDisabled();
  }

  async expectModalCodigoVerificacion(): Promise<void> {
    await expect(this.ui.otpTitulo).toBeVisible();
    await expect(this.ui.otpMensaje).toBeVisible();
    await expect(this.ui.otpDigitos).toHaveCount(6);
    await expect(this.ui.btnConfirmarOtp).toBeDisabled();
  }

  async cerrarErrorLogin(): Promise<void> {
    await this.ui.btnEntendido.click();
    await expect(this.ui.errorTitulo).toBeHidden();
  }
}
