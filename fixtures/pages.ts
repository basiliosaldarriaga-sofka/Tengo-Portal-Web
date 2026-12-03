import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { HomePage } from '../pages/HomePage';
import { capturarEvidencia } from '../utils/evidencia';

type Pages = {
  loginPage: LoginPage;
  homePage: HomePage;
  evidenciaFinal: void;
};

export const test = base.extend<Pages>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  // Captura automática al terminar cada test, igual que en la App Móvil.
  evidenciaFinal: [
    async ({ page }, use, testInfo) => {
      await use();
      const exito = testInfo.status === testInfo.expectedStatus;
      await capturarEvidencia(page, exito ? 'Evidencia final — Escenario exitoso' : 'Evidencia al fallar');
    },
    { auto: true },
  ],
});

export { expect } from '@playwright/test';
