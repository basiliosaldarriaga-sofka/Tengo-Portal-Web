import { test } from '../fixtures/pages';
import { PAGO_TARJETA } from '../data/pago';

test.use({ storageState: '.auth/user.json' });

const variantes = [
  { nombre: 'fill corto', modo: 'fill', valor: 'abcdefghij' },
  { nombre: 'teclado corto', modo: 'teclado', valor: 'abcdefghij' },
  { nombre: 'fill largo', modo: 'fill', valor: 'abc123def456ghi789jkl012mno345pqr' },
  { nombre: 'teclado largo', modo: 'teclado', valor: 'abc123def456ghi789jkl012mno345pqr' },
  { nombre: 'teclado simbolos', modo: 'teclado', valor: '!@#$%^&*()' },
];

for (const v of variantes) {
  test(`EXPLORAR formato: ${v.nombre}`, async ({ homePage, bancosPage, page }) => {
    await homePage.goto();
    await homePage.abrirBancos();
    await bancosPage.elegirBanco(PAGO_TARJETA.banco);
    await page.getByLabel('Payment type').selectOption({ label: PAGO_TARJETA.tipoPago });

    const campo = page.getByRole('textbox', { name: 'Número de tarjeta de crédito' });
    if (v.modo === 'fill') {
      await campo.fill(v.valor);
    } else {
      await campo.pressSequentially(v.valor);
    }
    await campo.blur();

    await page.waitForTimeout(1000); // TEMPORAL: solo para explorar
    console.log(`[${v.nombre}] →`, JSON.stringify(await page.getByRole('main').innerText()));
  });
}