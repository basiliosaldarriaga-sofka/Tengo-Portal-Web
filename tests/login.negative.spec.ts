import { test, expect } from '../fixtures/pages';

test.describe('Login - credenciales incorrectas', () => {
  test('Login con usuario y clave incorrectos', async ({ loginPage, page }) => {
    await loginPage.goto();
    await loginPage.login('qwer', 'qwer1234');

    await loginPage.expectErrorLogin();
    await loginPage.cerrarErrorLogin();

    await expect(page).toHaveURL(/login/);
  });
});

test.describe('Login - campos incompletos', () => {
  const casos = [
    { nombre: 'usuario vacío', usuario: 'portal-50433961765', clave: 'PruebasQA2026@' },
    { nombre: 'clave vacía', usuario: 'qwer', clave: '' },
    { nombre: 'ambos campos vacíos', usuario: '', clave: '' },
  ];

  for (const caso of casos) {
    test(`Botón Ingresar deshabilitado con ${caso.nombre}`, async ({ loginPage, page }) => {
      await loginPage.goto();
      await loginPage.completarCredenciales(caso.usuario, caso.clave);

      await loginPage.expectIngresarDeshabilitado();
      await expect(page).toHaveURL(/login/);
    });
  }
});