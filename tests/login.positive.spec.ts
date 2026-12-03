import { test } from '../fixtures/pages';
import { obtenerCredencialesPortal } from '../data/credentials';

test.describe('Login - flujo exitoso', () => {
  test('Login con credenciales válidas redirige al home', { tag: '@otp' }, async ({ loginPage, homePage }) => {
    test.setTimeout(180_000);
    const credenciales = obtenerCredencialesPortal();
    test.skip(!credenciales, 'Requiere definir PORTAL_USER y PORTAL_PASSWORD.');
    if (!credenciales) return;

    const { usuario, contrasena } = credenciales;

    await loginPage.goto();
    await loginPage.login(usuario, contrasena);

    // Si aparece el OTP, ingrésalo a mano: espera hasta 2 min y medio.
    await homePage.expectCargada(150_000);
  });
});
