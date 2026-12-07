import { test, expect } from '../fixtures/pages';
import { datosPagoTarjeta, PAGO_TARJETA } from '../data/pago';
import { espiarImpresion } from '../utils/impresion';
import { aCentavos } from '../utils/moneda';

test.use({ storageState: '.auth/user.json' });

test.describe('Pago de tarjeta de crédito - flujo exitoso', () => {
    test(
        'Pago a tarjeta Ficohsa HNL descuenta el saldo y vuelve al home',
        { tag: '@pagos' },
        async ({ page, homePage, bancosPage }) => {
            const impresion = await espiarImpresion(page);
            const { tarjeta, monto } = datosPagoTarjeta();

            // TEMPORAL: borrar cuando se encuentre la causa del rechazo
            page.on('response', async (respuesta) => {
                if (respuesta.url().includes('payments')) {
                    console.log('PAYMENTS →', respuesta.status(), await respuesta.text());
                }
            });

            page.on('request', (req) => {
                if (req.url().includes('payments') && req.method() === 'POST') {
                    console.log('PAYLOAD →', req.postData());
                }
            });

            await homePage.goto();
            await homePage.expectCargada();
            const saldoInicial = await homePage.obtenerSaldo();

            await homePage.abrirBancos();
            await bancosPage.elegirBanco(PAGO_TARJETA.banco);
            await bancosPage.consultarTarjeta(PAGO_TARJETA.tipoPago, tarjeta);
            await bancosPage.ingresarMonto(monto);
            await bancosPage.expectResumen(tarjeta);
            await bancosPage.confirmarPago();

            await homePage.expectCargada(20_000);
            await homePage.expectSaldo(saldoInicial - aCentavos(monto));
            await expect.poll(() => impresion.total()).toBe(1);
        },
    );
});