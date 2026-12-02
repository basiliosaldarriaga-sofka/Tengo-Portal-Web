// tests/login.negative.spec.ts
import { test, expect } from '../fixtures/pages';
import { invalidUser } from '../data/credentials';

test.use({ screenshot: 'only-on-failure' });

const casosCamposVacios = [
  { nombre: 'ambos campos vacíos', usuario: '', clave: '' },
  { nombre: 'usuario vacío', usuario: '', clave: invalidUser.contrasena },
  { nombre: 'clave vacía', usuario: invalidUser.usuario, clave: '' },
];

test.describe('Login - casos negativos', () => {
  test('Login con usuario y clave incorrectos', async ({ loginPage, page }) => {
    await loginPage.goto();
    await loginPage.login(invalidUser.usuario, invalidUser.contrasena);

    await loginPage.expectErrorLogin();
    await loginPage.cerrarErrorLogin();

    await expect(page).toHaveURL(/login/);
  });

  for (const caso of casosCamposVacios) {
    test(`Login con ${caso.nombre}`, async ({ loginPage, page }) => {
      await loginPage.goto();
      await loginPage.diligenciarCredenciales(caso.usuario, caso.clave);

      await loginPage.expectBotonIngresarDeshabilitado();
      await expect(page).toHaveURL(/login/);
    });
  }
});
