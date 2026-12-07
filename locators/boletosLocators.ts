import { Page } from '@playwright/test';

// Cada texto acepta inglés o español: la sesión guardada recuerda el idioma del portal (i18nextLng).
export const boletosLocators = (page: Page) => ({
  // Paso 1: elegir el partido
  btnPartido: (nombre: string) => page.getByRole('button', { name: nombre }),

  // Paso 2: datos de la compra
  selLocalidad: page.getByRole('combobox', { name: /^(?:Section|Localidad)$/ }),
  txtDniComprador: page.getByPlaceholder(/^(?:Buyer ID|DNI Comprador)$/),
  txtCantidad: page.getByRole('textbox', { name: /^(?:Number of tickets|Cantidad de boletos)$/ }),
  btnContinuar: page.getByRole('button', { name: /^(?:Continue|Continuar)$/ }),

  // Paso 3: resumen y calculadora de efectivo
  txtResumen: page.getByText(/^(?:Summary|Resumen)$/),
  txtCoincide: page.getByText(/^(?:Matches|Coincide)$/),
  btnConfirmar: page.getByRole('button', { name: /^(?:Confirm and continue|Confirmar y continuar)$/ }),
  btnSumarBillete: (valor: number) =>
    page.getByRole('button', { name: new RegExp(`^(?:Increase|Aumentar) L\\s*${valor}\\.00$`) }),

  // Paso 4: aviso de éxito
  msgVentaExitosa: page.getByText(/Tickets sold successfully|vendidos con éxito/i),
});

export type BoletosLocators = ReturnType<typeof boletosLocators>;
