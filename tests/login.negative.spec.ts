// tests/login.negative.spec.ts
import { test, expect } from '../fixtures/pages';

const casosNegativos = [
  { nombre: 'usuario y clave incorrectos', usuario: 'qwer', clave: 'qwer1234' },
  { nombre: 'usuario vacío', usuario: '', clave: 'qwer1234' },
  { nombre: 'clave vacía', usuario: 'qwer', clave: '' },
];

test.describe('Login - casos negativos', () => {
  for (const caso of casosNegativos) {
    test(`Login con ${caso.nombre}`, async ({ loginPage, page }) => {
      await loginPage.goto();
      await loginPage.login(caso.usuario, caso.clave);

      await loginPage.expectErrorLogin();
      await loginPage.cerrarErrorLogin();

      await expect(page).toHaveURL(/login/);
    });
  }
});