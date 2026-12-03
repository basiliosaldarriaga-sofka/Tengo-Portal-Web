import { test, expect } from '../fixtures/pages';
import { etiquetarCaso } from '../utils/reporte';

test.describe('Login - credenciales incorrectas', () => {
  test('[WEB-02] Login con usuario y clave incorrectos', { tag: '@smoke' }, async ({ loginPage, page }) => {
    await etiquetarCaso({ funcionalidad: 'Autenticación', historia: 'AB#PENDIENTE - Login con credenciales incorrectas', severidad: 'critical' });

    await loginPage.goto();
    await loginPage.login('qwer', 'qwer1234');

    await loginPage.expectErrorLogin();
    await loginPage.cerrarErrorLogin();

    await expect(page).toHaveURL(/login/);
  });
});

test.describe('Login - campos incompletos', () => {
  const casos = [
    { id: 'WEB-03', nombre: 'usuario vacío', usuario: 'portal-50433961765', clave: 'PruebasQA2026@' },
    { id: 'WEB-04', nombre: 'clave vacía', usuario: 'qwer', clave: '' },
    { id: 'WEB-05', nombre: 'ambos campos vacíos', usuario: '', clave: '' },
  ];

  for (const caso of casos) {
    test(`[${caso.id}] Botón Ingresar deshabilitado con ${caso.nombre}`, async ({ loginPage, page }) => {
      await etiquetarCaso({ funcionalidad: 'Autenticación', historia: 'AB#PENDIENTE - Validación de campos obligatorios en login', severidad: 'normal' });

      await loginPage.goto();
      await loginPage.completarCredenciales(caso.usuario, caso.clave);

      await loginPage.expectIngresarDeshabilitado();
      await expect(page).toHaveURL(/login/);
    });
  }
});