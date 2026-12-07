import { test, expect } from '../fixtures/pages';
import { datosPagoTarjeta, PAGO_TARJETA, TARJETA_INEXISTENTE } from '../data/pago';
import { espiarImpresion } from '../utils/impresion';

test.use({ storageState: '.auth/user.json' });

test.describe('Pago de tarjeta de crédito - casos negativos', () => {
  test(
    'Rechaza el pago a una tarjeta inexistente y no descuenta el saldo',
    { tag: '@pagos' },
    async ({ page, homePage, bancosPage }) => {
      const impresion = await espiarImpresion(page);
      const { monto } = datosPagoTarjeta();

      await homePage.goto();
      await homePage.expectCargada();
      const saldoInicial = await homePage.obtenerSaldo();

      await homePage.abrirBancos();
      await bancosPage.elegirBanco(PAGO_TARJETA.banco);
      await bancosPage.consultarTarjeta(PAGO_TARJETA.tipoPago, TARJETA_INEXISTENTE);
      await bancosPage.ingresarMonto(monto);
      await bancosPage.expectResumen(TARJETA_INEXISTENTE);
      await bancosPage.confirmarPago();

      await bancosPage.expectErrorPago();
      await bancosPage.expectPermaneceEnResumen();
      await homePage.expectSaldo(saldoInicial);
      expect(impresion.total()).toBe(0);
    },
  );

  const formatosInvalidos = [
    { nombre: 'letras', valor: 'abcdefghij' },
  ];

  for (const caso of formatosInvalidos) {
    test(
      `Muestra error de formato al ingresar ${caso.nombre} en el número de tarjeta`,
      { tag: '@pagos' },
      async ({ homePage, bancosPage }) => {
        await homePage.goto();
        await homePage.expectCargada();

        await homePage.abrirBancos();
        await bancosPage.elegirBanco(PAGO_TARJETA.banco);
        await bancosPage.ingresarTarjeta(PAGO_TARJETA.tipoPago, caso.valor);

        await bancosPage.expectErrorFormatoTarjeta();
      },
    );
  }
});