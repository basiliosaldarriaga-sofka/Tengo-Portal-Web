import { Page } from '@playwright/test';
import { movimientosLocators, MovimientosLocators } from '../locators/movimientosLocators';

const FILTROS = ['Ingresos', 'Egresos', 'Pendiente', 'Tarjeta', 'Link', 'QR', 'Liquidaciones', 'Todos'];

export class MovimientosPage {
  private readonly ui: MovimientosLocators;

  constructor(page: Page) {
    this.ui = movimientosLocators(page);
  }

  async recorrerFiltros(): Promise<void> {
    for (const filtro of FILTROS) {
      await this.ui.btnFiltro(filtro).click();
    }
  }
}
