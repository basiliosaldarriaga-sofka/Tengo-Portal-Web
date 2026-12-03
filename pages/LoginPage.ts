import { Page, expect, test } from '@playwright/test';
import { loginLocators, LoginLocators } from '../locators/loginLocators';
import { capturarEvidencia } from '../utils/evidencia';

export class LoginPage {
  private readonly ui: LoginLocators;

  constructor(private readonly page: Page) {
    this.ui = loginLocators(page);
  }

  async goto(): Promise<void> {
    await test.step('Abrir la pantalla de login', async () => {
      await this.page.goto('/login');
      await capturarEvidencia(this.page, 'Evidencia — Pantalla de login');
    });
  }

  async login(usuario: string, contrasena: string): Promise<void> {
    await test.step('Iniciar sesión en el login', async () => {
      await this.completarCredenciales(usuario, contrasena);
      await this.ui.btnIngresar.click();
    });
  }

  async expectErrorLogin(): Promise<void> {
    await test.step('Validar modal de error de credenciales', async () => {
      await expect(this.ui.errorTitulo).toBeVisible();
      await expect(this.ui.errorMensaje).toBeVisible();
      await capturarEvidencia(this.page, 'Evidencia — Modal de error de credenciales');
    });
  }

  async cerrarErrorLogin(): Promise<void> {
    await test.step('Cerrar modal de error de credenciales', async () => {
      await this.ui.btnEntendido.click();
      await expect(this.ui.errorTitulo).toBeHidden();
    });
  }

  async completarCredenciales(usuario: string, contrasena: string): Promise<void> {
    // Sin valores en el nombre del paso: el reporte se comparte y no debe exponer credenciales.
    await test.step('Ingresar credenciales en el login', async () => {
      await this.ui.usuario.fill(usuario);
      await this.ui.contrasena.fill(contrasena);
      await capturarEvidencia(this.page, 'Evidencia — Credenciales ingresadas');
    });
  }

  async expectIngresarDeshabilitado(): Promise<void> {
    await test.step('Validar botón Ingresar deshabilitado por campos incompletos', async () => {
      await expect(this.ui.btnIngresar).toBeDisabled();
    });
  }
}
