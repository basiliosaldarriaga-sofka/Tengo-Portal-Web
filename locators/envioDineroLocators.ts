import type { Page } from '@playwright/test';

export const envioDineroLocators = (page: Page) => ({
  tituloEnvio: page.getByRole('heading', { name: 'Envía', exact: true }),
  dni: page.getByRole('textbox', { name: 'DNI de quien envía', exact: true }),
  nombre: page.getByRole('textbox', { name: 'Nombre de quien envía', exact: true }),
  avisoDniNoEncontrado: page.getByRole('status').filter({ hasText: 'No encontramos ese DNI.' }).filter({ visible: true }),
  celular: page.getByRole('textbox', { name: 'Número de celular receptor', exact: true }),
  avisoCuponCobro: page.getByText('No tiene billetera TENGO: recibirá un cupón de cobro.', { exact: true }),
  monto: page.getByRole('textbox', { name: 'Monto a enviar', exact: true }),
  btnContinuar: page.getByRole('button', { name: 'Continuar', exact: true }),
  tituloResumen: page.getByRole('heading', { name: 'Resumen', exact: true }),
  destinatarioResumen: page.getByText(/^Recibe\s*\p{L}/u).filter({ visible: true }),
  etiquetaRecibe: page.getByText('Recibe', { exact: true }).filter({ visible: true }),
  datoResumen: (valor: string | RegExp) => page.getByText(valor, { exact: true }).filter({ visible: true }),
  btnConfirmar: page.getByRole('button', { name: 'Confirmar', exact: true }),
});

export type EnvioDineroLocators = ReturnType<typeof envioDineroLocators>;
