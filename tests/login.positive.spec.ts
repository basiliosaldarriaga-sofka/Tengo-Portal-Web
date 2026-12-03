import { test } from '../fixtures/pages';
import { credencialesValidas } from '../data/credentials';

test.describe('Login - flujo exitoso', () => {
  test('Login con credenciales válidas redirige al home', { tag: '@otp' }, async ({ loginPage, homePage }) => {
    test.setTimeout(180_000); // el test completo puede durar hasta 3 minutos

    const { usuario, contrasena } = credencialesValidas();

    await loginPage.goto();
    await loginPage.login(usuario, contrasena);

    // Si aparece el OTP, ingrésalo a mano: espera hasta 2 min y medio.
    await homePage.expectCargada(150_000);
  });
});