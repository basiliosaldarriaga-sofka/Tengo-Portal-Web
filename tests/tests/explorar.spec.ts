import { test } from '../../fixtures/pages';

test.use({ storageState: '.auth/user.json', trace: 'off', screenshot: 'off' });
test.skip(() => process.env.TENGO_EXPLORAR_HOME !== '1', 'Requiere guardar la sesión con npm run auth y definir TENGO_EXPLORAR_HOME=1.');

test('El estado de sesión guardado permite abrir inicio', async ({ page, homePage }) => {
  await page.goto('/home');
  await homePage.expectCargada();
});
