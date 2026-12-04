import { testAgente as test } from '../fixtures/pages';
import { leerCasosEnvioDinero, rutaCsvEnvioDinero } from '../data/envioDinero';
import { etiquetarCaso } from '../utils/reporte';

test.use({ locale: 'es-HN', trace: 'off', screenshot: 'off' });

test.describe('Envío de dinero con perfil agente', () => {
  test.describe.configure({ mode: 'default', retries: 0 });
  const casos = leerCasosEnvioDinero();

  if (casos.length === 0) {
    test('[WEB-09] Envía dinero y verifica el recibo', { tag: '@agente' }, () => {
      test.skip(true, `Agrega datos sintéticos autorizados de QA a ${rutaCsvEnvioDinero}.`);
    });
  }

  for (const caso of casos) {
    test(`[WEB-09] Envía dinero y verifica el recibo (fila ${caso.fila})`, { tag: '@agente' }, async ({ iniciarSesionAgente, cerrarSesionAgente, homePage, envioDineroPage }) => {
      await etiquetarCaso({ funcionalidad: 'Envío de dinero', historia: 'AB#PENDIENTE - Envío de dinero exitoso', severidad: 'critical' });
      if ('error' in caso) {
        throw new Error(`${rutaCsvEnvioDinero}, fila ${caso.fila}: ${caso.error}`);
      }

      await iniciarSesionAgente();
      await test.step('Preparar el envío de dinero', async () => {
        await homePage.abrirEnvioDinero();
        await envioDineroPage.prepararEnvio(caso.datos);
      });
      const destinatario = await test.step('Validar resumen del envío', async () => {
        await envioDineroPage.expectResumenEnvio(caso.datos);
        return envioDineroPage.obtenerDestinatarioDelResumen();
      });
      await test.step('Confirmar envío y verificar el recibo', async () => {
        const comprobante = await envioDineroPage.confirmarEnvioYObservarRecibo();
        envioDineroPage.expectReciboEnvio(comprobante, caso.datos, destinatario);
      });
      await cerrarSesionAgente();
    });
  }
});
