import { test, expect } from '../fixtures/pages';
import { BOLETO, datosCompraBoletos } from '../data/boletos';
import { espiarImpresion } from '../utils/impresion';

test.use({ storageState: '.auth/user.json' });
test.use({ locale: 'es-HN', trace: 'off' });

test.describe('Compra de boletos - flujo exitoso', () => {
  // Sin reintentos: cada intento podría comprar otro boleto.
  test.describe.configure({ retries: 0 });

  test(
    'Compra un boleto de L 10, descuenta el saldo e imprime el comprobante',
    { tag: '@boletos' },
    async ({ page, homePage, boletosPage }) => {
      const impresion = await espiarImpresion(page);
      const compra = datosCompraBoletos();

      await homePage.goto();
      await homePage.expectCargada();
      const saldoInicial = await homePage.obtenerSaldo();

      await homePage.abrirBoletos();
      await boletosPage.elegirPartido(BOLETO.partido);
      await boletosPage.diligenciarCompra(compra);

      await boletosPage.expectResumenSinEfectivo();
      await boletosPage.agregarBillete(BOLETO.precio);
      await boletosPage.expectEfectivoCoincide();
      await boletosPage.confirmarCompra();

      await boletosPage.expectVentaExitosa();
      await homePage.expectCargada();
      await homePage.expectSaldo(saldoInicial - BOLETO.precio * 100);
      await expect.poll(() => impresion.total()).toBe(1);
    },
  );
});
