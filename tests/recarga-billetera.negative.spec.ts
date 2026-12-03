import { test } from '../fixtures/pages';
import { leerCasosRecargaBilletera, rutaCsvRecarga } from '../data/recargaBilletera';

test.use({ locale: 'es-HN', trace: 'off' });

test.describe('Recarga de billetera con perfil agente', () => {
  test.describe.configure({ mode: 'default', retries: 0 });
  const casos = leerCasosRecargaBilletera();

  if (casos.length === 0) {
    test('Bloquea la recarga con celular sin billetera y saldo insuficiente', () => {
      test.skip(true, `Agrega filas de QA a ${rutaCsvRecarga} usando la plantilla del repositorio.`);
    });
  }

  for (const caso of casos) {
    test(`Bloquea la recarga con celular sin billetera y saldo insuficiente (fila ${caso.fila})`, async ({ iniciarSesionAgente, recargaBilleteraPage, homePage }) => {
      if ('error' in caso) {
        throw new Error(`${rutaCsvRecarga}, fila ${caso.fila}: ${caso.error}`);
      }

      await iniciarSesionAgente();
      try {
        await recargaBilleteraPage.ingresarDatosDestinatario(caso.datos);
        await recargaBilleteraPage.expectCelularSinBilletera();
        await recargaBilleteraPage.solicitarValidacionMonto(caso.datos.monto);
        await recargaBilleteraPage.expectRecargaRechazadaPorSaldo();
      } finally {
        await test.step('Cerrar la sesión del agente', async () => {
          await homePage.cerrarSesion();
        });
      }
    });
  }
});
