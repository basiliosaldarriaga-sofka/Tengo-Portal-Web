// tests/login-agente.positive.spec.ts
import { test } from '../fixtures/pages';

test.describe('Login PERFIL AGENTE', () => {
  test('El agente inicia sesión y llega a inicio', async ({ iniciarSesionAgente }) => {
    await iniciarSesionAgente();
  });
});
