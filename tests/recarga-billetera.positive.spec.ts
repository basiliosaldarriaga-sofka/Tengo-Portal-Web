import { testAgente as test, expect } from '../fixtures/pages';
import { formatearMontoRecarga, leerCasosRecargaPositiva, rutaCsvRecargaPositiva } from '../data/recargaBilletera';
import { etiquetarCaso } from '../utils/reporte';

test.use({ locale: 'es-HN', trace: 'off', screenshot: 'off' });

test.describe('Recarga de billetera con perfil agente', () => {
  test.describe.configure({ mode: 'default', retries: 0 });
  const casos = leerCasosRecargaPositiva();

  if (casos.length === 0) {
    test('[WEB-08] Envía la solicitud de recarga desde el resumen', { tag: '@agente' }, () => {
      test.skip(true, `Agrega datos sintéticos autorizados de QA a ${rutaCsvRecargaPositiva}.`);
    });
  }

  for (const caso of casos) {
    test(`[WEB-08] Envía la solicitud de recarga desde el resumen (fila ${caso.fila})`, { tag: '@agente' }, async ({ iniciarSesionAgente, recargaBilleteraPage, cerrarSesionAgente }, infoPrueba) => {
      await etiquetarCaso({ funcionalidad: 'Recarga de billetera', historia: 'AB#PENDIENTE - Confirmación de recarga', severidad: 'critical' });
      if ('error' in caso) {
        throw new Error(`${rutaCsvRecargaPositiva}, fila ${caso.fila}: ${caso.error}`);
      }

      await iniciarSesionAgente();
      await test.step('Validar resumen de la recarga', async () => {
        await recargaBilleteraPage.ingresarDatosDestinatario(caso.datos);
        await recargaBilleteraPage.solicitarValidacionMonto(caso.datos.monto);
        await recargaBilleteraPage.expectResumenRecarga(caso.datos);
      });
      await test.step('Pulsa Confirmar y verifica el resultado del POST de recarga', async () => {
        const esperado = {
          codigoHttp: 201,
          estado: 'finished',
          monto: Number(caso.datos.monto).toFixed(2),
          montoFormateado: formatearMontoRecarga(caso.datos.monto),
          moneda: 'HNL',
          tieneReferencia: true,
        };
        const obtenido = await recargaBilleteraPage.confirmarRecarga();
        await infoPrueba.attach('POST de recarga — esperado y obtenido', {
          body: JSON.stringify({ esperado, obtenido }, null, 2),
          contentType: 'application/json',
        });

        expect(obtenido, 'El resultado del POST debe coincidir con la recarga esperada').toEqual(esperado);
      });
      await test.step('Validar recibo de recarga', async () => {
        await recargaBilleteraPage.expectReciboRecarga(caso.datos);
      });
      await cerrarSesionAgente();
    });
  }
});
