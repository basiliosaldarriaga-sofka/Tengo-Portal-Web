import { testAgente as test } from '../fixtures/pages';
import { leerCasosRecargaBilletera, rutaCsvRecarga } from '../data/recargaBilletera';
import { etiquetarCaso } from '../utils/reporte';

test.use({ locale: 'es-HN', trace: 'off', screenshot: 'off' });

test.describe('Recarga de billetera con perfil agente', () => {
  test.describe.configure({ mode: 'default', retries: 0 });
  const casos = leerCasosRecargaBilletera();

  if (casos.length === 0) {
    test('[WEB-07] Bloquea la recarga con celular sin billetera y saldo insuficiente', { tag: '@agente' }, () => {
      test.skip(true, `Agrega filas de QA a ${rutaCsvRecarga} usando la plantilla del repositorio.`);
    });
  }

  for (const caso of casos) {
    test(`[WEB-07] Bloquea la recarga con celular sin billetera y saldo insuficiente (fila ${caso.fila})`, { tag: '@agente' }, async ({ iniciarSesionAgente, recargaBilleteraPage, cerrarSesionAgente }) => {
      await etiquetarCaso({ funcionalidad: 'Recarga de billetera', historia: 'AB#PENDIENTE - Rechazo de recarga', severidad: 'critical' });
      if ('error' in caso) {
        throw new Error(`${rutaCsvRecarga}, fila ${caso.fila}: ${caso.error}`);
      }

      await iniciarSesionAgente();
      try {
        await test.step('Validar rechazo de recarga por celular sin billetera', async () => {
          await recargaBilleteraPage.ingresarDatosDestinatario(caso.datos);
          await recargaBilleteraPage.expectCelularSinBilletera();
        });
        await test.step('Validar rechazo de recarga por saldo insuficiente', async () => {
          await recargaBilleteraPage.solicitarValidacionMonto(caso.datos.monto);
          await recargaBilleteraPage.expectRecargaRechazadaPorSaldo();
        });
      } finally {
        await cerrarSesionAgente();
      }
    });
  }
});
