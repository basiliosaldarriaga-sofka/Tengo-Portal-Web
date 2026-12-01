import { Page } from '@playwright/test';

export const loginLocators = (page: Page) => ({
  usuario: page.getByPlaceholder('Username'),
  contrasena: page.getByPlaceholder('Password'),
  btnIngresar: page.getByRole('button', { name: 'Sign in' }),

 // Modal
errorTitulo: page.getByText(/We couldn.t sign you in/),
errorMensaje: page.getByText('Check your username and password and try again.'),
btnEntendido: page.getByRole('button', { name: 'Understood' }),


});

export type LoginLocators = ReturnType<typeof loginLocators>;