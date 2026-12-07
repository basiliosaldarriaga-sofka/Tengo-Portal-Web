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
    if ('error' in caso) {
      test(`Datos de envío inválidos (fila ${caso.fila})`, { tag: '@agente' }, () => {
        throw new Error(`${rutaCsvEnvioDinero}, fila ${caso.fila}: ${caso.error}`);
      });
      continue;
    }

    const { sinBilletera } = caso.datos;
    const nombre = sinBilletera ? 'Envía dinero con cupón de cobro' : 'Envía dinero a una billetera TENGO';
    const id = sinBilletera ? 'WEB-10' : 'WEB-09';
    test(`[${id}] ${nombre} (fila ${caso.fila})`, { tag: '@agente' }, async ({ iniciarSesionAgente, cerrarSesionAgente, homePage, envioDineroPage }) => {
      await etiquetarCaso({ funcionalidad: 'Envío de dinero', historia: `AB#PENDIENTE - ${nombre}`, severidad: 'critical' });
      await iniciarSesionAgente();
      await test.step(sinBilletera ? 'Preparar el envío y comprobar aviso de cupón' : 'Preparar el envío de dinero', async () => {
        await homePage.abrirEnvioDinero();
        await envioDineroPage.prepararEnvio(caso.datos, sinBilletera);
      });
      const destinatario = await test.step('Validar resumen del envío', async () => {
        await envioDineroPage.expectResumenEnvio(caso.datos);
        if (sinBilletera) {
          await envioDineroPage.expectResumenSinNombreDestinatario();
          return;
        }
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
