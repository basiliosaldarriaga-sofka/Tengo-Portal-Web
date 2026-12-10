import { test as base, type BrowserContext } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { BancosPage } from '../pages/BancosPage';
import { EnvioDineroPage } from '../pages/EnvioDineroPage';
import { LoginPage } from '../pages/LoginPage';
import { RecargaBilleteraPage } from '../pages/RecargaBilleteraPage';
import { obtenerCredencialesAgente } from '../data/credentials';

const tiempoParaOtpManual = 120_000;
const usarSesionCompartida = process.env.TENGO_SUITE_AGENTE === '1';

type SesionAgente = { contexto: BrowserContext; autenticada: boolean };

type Pages = {
  loginPage: LoginPage;
  homePage: HomePage;
  bancosPage: BancosPage;
  envioDineroPage: EnvioDineroPage;
  recargaBilleteraPage: RecargaBilleteraPage;
  iniciarSesionAgente: () => Promise<void>;
  cerrarSesionAgente: () => Promise<void>;
};

export const test = base.extend<Pages, { sesionAgente: SesionAgente | undefined }>({
  sesionAgente: [async ({ browser }, use, infoWorker) => {
    if (!usarSesionCompartida) {
      await use(undefined);
      return;
    }

    const contexto = await browser.newContext({ baseURL: infoWorker.project.use.baseURL, locale: 'es-HN' });
    const sesion: SesionAgente = { contexto, autenticada: false };
    try {
      await use(sesion);
    } finally {
      try {
        if (sesion.autenticada) {
          const inicio = new HomePage(await contexto.newPage());
          await inicio.goto();
          await inicio.cerrarSesion();
        }
      } finally {
        await contexto.close();
      }
    }
  }, { scope: 'worker' }],
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  bancosPage: async ({ page }, use) => {
    await use(new BancosPage(page));
  },
  envioDineroPage: async ({ page }, use) => {
    await use(new EnvioDineroPage(page));
  },
  recargaBilleteraPage: async ({ page }, use) => {
    await use(new RecargaBilleteraPage(page));
  },
  iniciarSesionAgente: async ({ loginPage, homePage, headless, sesionAgente }, use, infoPrueba) => {
    await use(async () => {
      if (sesionAgente?.autenticada) {
        await homePage.goto();
        await loginPage.expectInicio();
        return;
      }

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
      } else {
        await loginPage.expectInicio();
      }

      if (sesionAgente) sesionAgente.autenticada = true;
    });
  },
  cerrarSesionAgente: async ({ homePage, sesionAgente }, use) => {
    await use(async () => {
      if (!sesionAgente) {
        await test.step('Cerrar la sesión del agente', async () => {
          await homePage.cerrarSesion();
        });
      }
    });
  },
});

export const testAgente = usarSesionCompartida ? test.extend({
  page: async ({ sesionAgente }, use) => {
    if (!sesionAgente) throw new Error('La sesión compartida del agente no está disponible.');
    const pagina = await sesionAgente.contexto.newPage();
    try {
      await use(pagina);
    } finally {
      await pagina.close();
    }
  },
}) : test;

export { expect } from '@playwright/test';
