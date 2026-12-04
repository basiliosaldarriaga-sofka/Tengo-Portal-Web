import { test } from '../fixtures/pages';
import { obtenerCredencialesPortal } from '../data/credentials';
import { etiquetarCaso } from '../utils/reporte';

test.use({ trace: 'off', screenshot: 'off' });

test.describe('Login - flujo exitoso', () => {
  test('[WEB-01] Login con credenciales válidas redirige al home', { tag: ['@smoke', '@otp'] }, async ({ loginPage, homePage }) => {
    await etiquetarCaso({ funcionalidad: 'Autenticación', historia: 'AB#PENDIENTE - Login exitoso con OTP', severidad: 'blocker' });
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
