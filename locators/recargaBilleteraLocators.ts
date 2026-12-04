import type { Page } from '@playwright/test';

export const recargaBilleteraLocators = (page: Page) => ({
  btnRecargarBilletera: page.getByRole('button', { name: 'Recargar billetera', exact: true }),
  dni: page.getByRole('textbox', { name: 'DNI', exact: true }),
  celular: page.getByRole('textbox', { name: 'Número de celular', exact: true }),
  monto: page.getByRole('textbox', { name: 'Monto a recargar', exact: true }),
  btnContinuar: page.getByRole('button', { name: 'Continuar', exact: true }),
  btnConfirmar: page.getByRole('button', { name: 'Confirmar', exact: true }),
  resumen: page.getByText('Resumen', { exact: true }),
  detalleTransaccion: page.getByText(/Transacción\s*Recargar billetera/).filter({ visible: true }),
  etiquetaCelular: page.getByText('Celular', { exact: true }),
  etiquetaTitular: page.getByText('Titular', { exact: true }),
  datoResumen: (valor: string) => page.getByText(valor, { exact: true }).filter({ visible: true }),
  errorCelular: page.getByText('Este celular no tiene billetera TENGO: no se le puede recargar.', { exact: true }),
  errorSaldo: page.getByText('La billetera del comercio no tiene saldo suficiente para hacer esta recarga.', { exact: true }),
});

export type RecargaBilleteraLocators = ReturnType<typeof recargaBilleteraLocators>;
