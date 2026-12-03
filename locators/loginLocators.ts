import { Page } from '@playwright/test';

export const loginLocators = (page: Page) => {
  return {
    usuario: page.getByPlaceholder(/^(?:Username|Usuario)$/),
    contrasena: page.getByPlaceholder(/^(?:Password|Contraseña)$/),
    btnIngresar: page.getByRole('button', { name: /^(?:Sign in|Ingresar)$/ }),

    // Modal error de login
    errorTitulo: page.getByText(/We couldn.t sign you in/),
    errorMensaje: page.getByText('Check your username and password and try again.'),
    btnEntendido: page.getByRole('button', { name: 'Understood' }),

    // Clase verificada del formulario OTP, independiente del idioma del portal.
    formularioOtp: page.locator('form.otp-modal__form:visible'),
  };
};

export type LoginLocators = ReturnType<typeof loginLocators>;
