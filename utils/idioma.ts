import { Page } from '@playwright/test';

// La sesión guardada (.auth/user.json) recuerda el idioma del portal en localStorage (i18nextLng),
// y el portal le da prioridad sobre el locale del navegador. Llamar antes del primer goto().
export async function forzarEspanol(page: Page): Promise<void> {
  await page.addInitScript(() => {
    window.localStorage.setItem('i18nextLng', 'es');
  });
}
