import { Page } from '@playwright/test';

export const movimientosLocators = (page: Page) => ({
  btnFiltro: (nombre: string) => page.getByRole('button', { name: nombre, exact: true }),
});

export type MovimientosLocators = ReturnType<typeof movimientosLocators>;
