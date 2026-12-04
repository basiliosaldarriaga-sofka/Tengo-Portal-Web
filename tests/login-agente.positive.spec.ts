// tests/login-agente.positive.spec.ts
import { testAgente as test } from '../fixtures/pages';
import { etiquetarCaso } from '../utils/reporte';

test.use({ trace: 'off', screenshot: 'off' });

test.describe('Login PERFIL AGENTE', () => {
  test('[WEB-06] El agente inicia sesión y llega a inicio', { tag: ['@agente', '@otp'] }, async ({ iniciarSesionAgente }) => {
    await etiquetarCaso({ funcionalidad: 'Autenticación', historia: 'AB#PENDIENTE - Login del agente', severidad: 'blocker' });
    await iniciarSesionAgente();
  });
});
