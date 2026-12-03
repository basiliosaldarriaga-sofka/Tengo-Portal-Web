// tests/login-agente.positive.spec.ts
import { testAgente as test } from '../fixtures/pages';

test.use({ trace: 'off' });

test.describe('Login PERFIL AGENTE', () => {
  test('El agente inicia sesión y llega a inicio', async ({ iniciarSesionAgente }) => {
    await iniciarSesionAgente();
  });
});
