import { Page } from '@playwright/test';

export const loginLocators = (page: Page) => {
  const modalOtp = page.getByRole('dialog');

  return {
    usuario: page.getByPlaceholder(/^(?:Username|Usuario)$/),
    contrasena: page.getByPlaceholder(/^(?:Password|Contraseña)$/),
    btnIngresar: page.getByRole('button', { name: /^(?:Sign in|Ingresar)$/ }),

    // Modal error de login
    errorTitulo: page.getByText(/We couldn.t sign you in/),
    errorMensaje: page.getByText('Check your username and password and try again.'),
    btnEntendido: page.getByRole('button', { name: 'Understood' }),

    // Modal OTP (Verification code)
    modalOtp,
    otpTitulo: modalOtp.getByRole('heading', { name: 'Verification code' }),
    otpMensaje: modalOtp.getByText(/Enter the code we sent to the phone:/),
    otpDigitos: modalOtp.getByRole('textbox'),
    btnConfirmarOtp: modalOtp.getByRole('button', { name: 'Confirm' }),
    btnCerrarOtp: modalOtp.getByRole('button', { name: 'Close' }),
  };
};

export type LoginLocators = ReturnType<typeof loginLocators>;
