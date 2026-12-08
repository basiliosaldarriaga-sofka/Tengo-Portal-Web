import { test as base } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { LoginPage } from '../pages/LoginPage';
import { RecargaBilleteraPage } from '../pages/RecargaBilleteraPage';
import { obtenerCredencialesAgente } from '../data/credentials';
import { BancosPage } from '../pages/BancosPage';
import { BoletosPage } from '../pages/BoletosPage';
import { AdministracionPage } from '../pages/AdministracionPage';
import { MovimientosPage } from '../pages/MovimientosPage';

const tiempoParaOtpManual = 120_000;

interface Pages {
  loginPage: LoginPage;
  homePage: HomePage;
  recargaBilleteraPage: RecargaBilleteraPage;
  bancosPage: BancosPage;
  boletosPage: BoletosPage;
  administracionPage: AdministracionPage;
  movimientosPage: MovimientosPage;
  iniciarSesionAgente(): Promise<void>;
}

export const test = base.extend<Pages>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  recargaBilleteraPage: async ({ page }, use) => {
    await use(new RecargaBilleteraPage(page));
  },

  bancosPage: async ({ page }, use) => {
    await use(new BancosPage(page));
  },

  boletosPage: async ({ page }, use) => {
    await use(new BoletosPage(page));
  },

  administracionPage: async ({ page }, use) => {
    await use(new AdministracionPage(page));
  },

  movimientosPage: async ({ page }, use) => {
    await use(new MovimientosPage(page));
  },


  iniciarSesionAgente: async ({ loginPage, headless }, use, infoPrueba) => {
    await use(async () => {
      const credenciales = obtenerCredencialesAgente();
      test.skip(!credenciales, 'Requiere definir TENGO_AGENTE_USER y TENGO_AGENTE_PASSWORD');
      if (!credenciales) return;

      await loginPage.goto();
      await loginPage.login(credenciales.usuario, credenciales.contrasena);

      if (await loginPage.requiereCodigoVerificacion()) {
        if (headless) {
          throw new Error('El portal solicitó un OTP. Ejecuta el escenario con --headed para ingresarlo manualmente.');
        }

        infoPrueba.setTimeout(infoPrueba.timeout + tiempoParaOtpManual);
        await test.step('Ingresa y confirma manualmente el OTP en el navegador', async () => {
          await loginPage.expectInicioDespuesDeOtp(tiempoParaOtpManual);
        });
        return;
      }

      await loginPage.expectInicio();
    });
  },
});

export { expect } from '@playwright/test';