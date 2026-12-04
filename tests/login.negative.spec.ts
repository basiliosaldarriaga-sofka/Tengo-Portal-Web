// tests/login.negative.spec.ts
import { test, expect } from '../fixtures/pages';
import { invalidUser } from '../data/credentials';
import { etiquetarCaso } from '../utils/reporte';

test.use({ screenshot: 'only-on-failure' });

const casosCamposVacios = [
  { id: 'WEB-05', nombre: 'ambos campos vacíos', usuario: '', clave: '' },
  { id: 'WEB-03', nombre: 'usuario vacío', usuario: '', clave: invalidUser.contrasena },
  { id: 'WEB-04', nombre: 'clave vacía', usuario: invalidUser.usuario, clave: '' },
];

test.describe('Login - casos negativos', () => {
  test('[WEB-02] Login con usuario y clave incorrectos', { tag: '@smoke' }, async ({ loginPage, page }) => {
    await etiquetarCaso({ funcionalidad: 'Autenticación', historia: 'AB#PENDIENTE - Login con credenciales incorrectas', severidad: 'critical' });
    await loginPage.goto();
    await loginPage.login(invalidUser.usuario, invalidUser.contrasena);

    await loginPage.expectErrorLogin();
    await loginPage.cerrarErrorLogin();

    await expect(page).toHaveURL(/login/);
  });

  for (const caso of casosCamposVacios) {
    test(`[${caso.id}] Botón Ingresar deshabilitado con ${caso.nombre}`, async ({ loginPage, page }) => {
      await etiquetarCaso({ funcionalidad: 'Autenticación', historia: 'AB#PENDIENTE - Campos obligatorios de login', severidad: 'normal' });
      await loginPage.goto();
      await loginPage.diligenciarCredenciales(caso.usuario, caso.clave);

      await loginPage.expectBotonIngresarDeshabilitado();
      await expect(page).toHaveURL(/login/);
    });
  }
});
