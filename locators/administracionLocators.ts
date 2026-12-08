import { Page } from '@playwright/test';

export const administracionLocators = (page: Page) => ({
  btnMovimientos: page.getByRole('button', { name: 'Movimientos', exact: true }),
});

export type AdministracionLocators = ReturnType<typeof administracionLocators>;
