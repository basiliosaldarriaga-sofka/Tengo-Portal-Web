import { test, expect } from '../fixtures/pages';
import { obtenerCredencialesPortal } from '../data/credentials';

test.describe('Login - flujo exitoso', () => {
  test('Login con credenciales válidas', async ({ loginPage, page }) => {
    const credenciales = obtenerCredencialesPortal();
    test.skip(!credenciales, 'Requiere definir PORTAL_USER y PORTAL_PASSWORD.');
    if (!credenciales) return;

    const { usuario, contrasena } = credenciales;

    await loginPage.goto();
    await loginPage.login(usuario, contrasena);

    await expect(page).not.toHaveURL(/login/);
  });
});
