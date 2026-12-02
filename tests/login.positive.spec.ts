import { test, expect } from '../fixtures/pages';
import { credencialesValidas } from '../data/credentials';

test.describe('Login - flujo exitoso', () => {
  test('Login con credenciales válidas', async ({ loginPage, page }) => {
    const { usuario, contrasena } = credencialesValidas();

    await loginPage.goto();
    await loginPage.login(usuario, contrasena);

    await expect(page).not.toHaveURL(/login/);
  });
});