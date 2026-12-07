import { Page } from '@playwright/test';

export const bancosLocators = (page: Page) => ({
  // Paso 1: elegir banco
  btnBanco: (nombre: string) => page.getByRole('button', { name: nombre }),

  // Paso 2: tipo de pago y consulta de la tarjeta
  selTipoPago: page.getByLabel('Payment type'),
  txtNumeroTarjeta: page.getByRole('textbox', { name: 'Número de tarjeta de crédito' }),
  btnConsultar: page.getByRole('button', { name: 'Check' }),
  msgErrorFormato: page.getByText(/no tiene el formato que pide la empresa/),
  

  // Paso 3: monto
  txtMonto: page.getByRole('textbox', { name: 'Amount' }),
  btnContinuar: page.getByRole('button', { name: 'Continue' }),

  // Paso 4: resumen y confirmación
  txtResumen: (texto: string) => page.getByText(texto),
  btnConfirmarPago: page.getByRole('button', { name: 'Confirm payment' }),
  msgErrorPago: page.getByText(/No pudimos completar el pago|couldn.t complete the payment/i),
  
});

export type BancosLocators = ReturnType<typeof bancosLocators>;