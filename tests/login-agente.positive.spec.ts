// tests/login-agente.positive.spec.ts
import { test, expect } from '../fixtures/pages';
import { obtenerCredencialesAgente } from '../data/credentials';

test.describe('Login PERFIL AGENTE', () => {
  test('Login PERFIL AGENTE válido solicita código de verificación OTP', async ({ loginPage, page }) => {
    const credenciales = obtenerCredencialesAgente();
    test.skip(!credenciales, 'Requiere definir TENGO_AGENTE_USER y TENGO_AGENTE_PASSWORD en .env');
    if (!credenciales) return;

    await loginPage.goto();
    await loginPage.login(credenciales.usuario, credenciales.contrasena);

    await loginPage.expectModalCodigoVerificacion();
    await expect(page).toHaveURL(/login/);
  });
});
