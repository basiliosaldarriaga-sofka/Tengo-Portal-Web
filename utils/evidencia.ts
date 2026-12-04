import { test, type Locator, type Page } from '@playwright/test';

/**
 * Captura de pantalla como evidencia del reporte (PDF de evidencias del VOLT QA Dashboard).
 * El título debe empezar con "Evidencia" para que el reporte la reconozca.
 */
export async function capturarEvidencia(page: Page, titulo: string, mascara: Locator[]): Promise<void> {
  await test.step(titulo, async () => {
    try {
      await test.info().attach(titulo, { body: await page.screenshot({ mask: mascara }), contentType: 'image/png' });
    } catch {
      // La página puede haberse cerrado (timeout u OTP vencido): la evidencia no debe hacer fallar la prueba.
    }
  });
}
