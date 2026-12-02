import { test as setup } from '../../fixtures/pages';
import { credencialesValidas } from '../../data/credentials';

setup('Login manual con OTP y guardado de sesión', async ({ loginPage, page }) => {
  const { usuario, contrasena } = credencialesValidas();

  await loginPage.goto();
  await loginPage.login(usuario, contrasena);

  // Aquí aparece el OTP: ingrésalo a mano en el navegador (hasta 2 min y medio).
  await page.waitForURL(/\/home$/, { timeout: 150_000 });

  await page.context().storageState({ path: '.auth/user.json' });
});