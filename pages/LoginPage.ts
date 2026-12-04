import { Page, expect, test } from '@playwright/test';
import { loginLocators, LoginLocators } from '../locators/loginLocators';
import { capturarEvidencia } from '../utils/evidencia';

const esRutaInicio = (url: URL): boolean => /^\/home\/?$/.test(url.pathname);

export class LoginPage {
  private readonly ui: LoginLocators;

  constructor(private readonly page: Page) {
    this.ui = loginLocators(page);
  }

  async goto(): Promise<void> {
    await test.step('Abrir la pantalla de login', async () => {
      await this.page.goto('/login');
      await expect(this.ui.usuario).toBeVisible();
      await expect(this.ui.contrasena).toBeVisible();
      await capturarEvidencia(this.page, 'Evidencia — Pantalla de login', [this.ui.usuario, this.ui.contrasena]);
    });
  }

  async diligenciarCredenciales(usuario: string, contrasena: string): Promise<void> {
    await this.ui.usuario.fill(usuario);
    await this.ui.contrasena.fill(contrasena);
  }

  async login(usuario: string, contrasena: string): Promise<void> {
    await test.step('Iniciar sesión en el login', async () => {
      await this.diligenciarCredenciales(usuario, contrasena);
      await expect(this.ui.btnIngresar).toBeEnabled();
      await this.ui.btnIngresar.click();
    });
  }

  async expectErrorLogin(): Promise<void> {
    await test.step('Validar el modal de error de credenciales', async () => {
      await expect(this.ui.errorTitulo).toBeVisible();
      await expect(this.ui.errorMensaje).toBeVisible();
    });
  }

  async expectBotonIngresarDeshabilitado(): Promise<void> {
    await test.step('Validar el botón Ingresar deshabilitado', async () => {
      await expect(this.ui.btnIngresar).toBeDisabled();
    });
  }

  async requiereCodigoVerificacion(): Promise<boolean> {
    let requiereCodigo = false;

    await expect.poll(async () => {
      requiereCodigo = await this.ui.formularioOtp.isVisible();
      return requiereCodigo || esRutaInicio(new URL(this.page.url()));
    }, {
      message: 'El login debe mostrar el diálogo de verificación o redirigir a /home',
    }).toBe(true);

    return requiereCodigo && !esRutaInicio(new URL(this.page.url()));
  }

  async expectInicio(): Promise<void> {
    await test.step('Validar Home cargado', async () => {
      await expect(this.page).toHaveURL(esRutaInicio);
    });
  }

  async expectInicioDespuesDeOtp(tiempoMaximo: number): Promise<void> {
    await expect(
      this.page,
      'Se agotó el tiempo de espera: no se ingresó el OTP o falló su verificación.',
    ).toHaveURL(esRutaInicio, { timeout: tiempoMaximo });
  }

  async cerrarErrorLogin(): Promise<void> {
    await this.ui.btnEntendido.click();
    await expect(this.ui.errorTitulo).toBeHidden();
  }
}
