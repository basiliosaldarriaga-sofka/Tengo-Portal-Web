import { test } from '../fixtures/pages';
import { forzarEspanol } from '../utils/idioma';

test.use({ storageState: '.auth/user.json' });
test.use({ locale: 'es-HN', trace: 'off' });
// Pausa de 2 segundos después de cada acción (sin pausa en CI).
test.use({ launchOptions: { slowMo: process.env.CI ? 0 : 2000 } });

test.describe('Administración - movimientos', () => {
  test(
    'Consulta los movimientos, recorre los filtros y vuelve al home',
    { tag: '@administracion' },
    async ({ page, homePage, administracionPage, movimientosPage }) => {
      await forzarEspanol(page);

      await homePage.goto();
      await homePage.expectCargada();

      await homePage.abrirAdministracion();
      await administracionPage.verMovimientos();
      await movimientosPage.recorrerFiltros();
      await homePage.volverAlInicio();
    },
  );
});
