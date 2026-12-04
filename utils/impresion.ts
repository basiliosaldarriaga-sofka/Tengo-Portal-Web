import { Page } from '@playwright/test';

export async function espiarImpresion(page: Page): Promise<{ total: () => number }> {
  let llamadas = 0;
  await page.exposeFunction('__registrarImpresion', () => {
    llamadas++;
  });
  await page.addInitScript(() => {
    window.print = () => {
      (window as Window & { __registrarImpresion?: () => void }).__registrarImpresion?.();
    };
  });
  return { total: () => llamadas };
}