import { testAgente as test } from '../fixtures/pages';
import { leerCasosPagoTarjeta, rutaCsvPagoTarjeta } from '../data/pagoTarjeta';
import { etiquetarCaso } from '../utils/reporte';

test.use({ locale: 'es-HN', trace: 'off', screenshot: 'off' });

test.describe('Pago de productos bancarios con perfil agente', () => {
  test.describe.configure({ mode: 'default', retries: 0 });
  const casos = leerCasosPagoTarjeta();

  if (casos.length === 0) {
    test('[WEB-18] Consulta productos bancarios con los datos del CSV', { tag: '@agente' }, () => {
      test.skip(true, `Agrega datos sintéticos autorizados de QA a ${rutaCsvPagoTarjeta}.`);
    });
  }

  for (const caso of casos) {
    if ('error' in caso) {
      test(`[WEB-18] Valida los datos bancarios del CSV (fila ${caso.fila})`, { tag: '@agente' }, () => {
        throw new Error(`${rutaCsvPagoTarjeta}, fila ${caso.fila}: ${caso.error}`);
      });
      continue;
    }

    const { datos } = caso;
    const pago = datos.pagoFicohsa;
    const titulo = pago
      ? '[WEB-11] Paga una tarjeta Ficohsa en HNL y verifica el recibo'
      : `[WEB-18] Consulta ${datos.tipoPago} en ${datos.banco}`;
    test(`${titulo} (fila ${caso.fila})`, { tag: '@agente' }, async ({ iniciarSesionAgente, cerrarSesionAgente, homePage, bancosPage }) => {
      const historia = pago ? 'Pago de tarjeta Ficohsa en HNL' : 'Consulta de productos bancarios';
      await etiquetarCaso({ funcionalidad: 'Bancos', historia: `AB#PENDIENTE - ${historia}`, severidad: pago ? 'critical' : 'normal' });
      await iniciarSesionAgente();
      await test.step(pago ? 'Consultar tarjeta Ficohsa en HNL' : 'Consultar producto bancario', async () => {
        await homePage.abrirBancos();
        await bancosPage.consultar(datos);
      });
      if (pago) {
        await test.step('Validar resumen del pago de tarjeta', async () => {
          await bancosPage.prepararPago(pago.monto);
          await bancosPage.expectResumenPago(pago);
        });
        await test.step('Confirmar pago de tarjeta y verificar el recibo', async () => {
          const recibo = await bancosPage.confirmarPagoYCapturarRecibo();
          bancosPage.expectReciboPago(recibo, pago);
        });
      }
      await cerrarSesionAgente();
    });
  }
});
