import { Page } from '@playwright/test';

export const homeLocators = (page: Page) => ({
  // Encabezado
  btnInicio: page.getByRole('button', { name: 'Ir al inicio', exact: true }),
  btnAgente: page.getByRole('button', { name: 'Agent', exact: true }),
  btnAgregar: page.getByRole('button', { name: 'Add', exact: true }),
  btnNotificaciones: page.getByRole('button', { name: 'Notifications', exact: true }),
  btnCerrarSesion: page.getByRole('button', { name: /^(?:Sign out|Cerrar sesión)$/ }),

  // Menú principal
  btnPagos: page.getByRole('button', { name: /^(?:Payments|Pagos)$/ }),
  btnRemesas: page.getByRole('button', { name: 'Remittances', exact: true }),
  btnEnvia: page.getByRole('button', { name: 'Send', exact: true }),
  btnRecargarBilletera: page.getByRole('button', { name: 'Top up wallet', exact: true }),
  btnBoletos: page.getByRole('button', { name: /^(?:Tickets|Boletos)$/ }),
  btnRetiro: page.getByRole('button', { name: 'Withdrawal', exact: true }),
  btnBancos: page.getByRole('button', { name: 'Banks', exact: true }),
  btnCobraConTengo: page.getByRole('button', { name: 'Collect with TENGO', exact: true }),
  saldo: page.getByRole('banner').getByText(/^L\s?[\d,]+\.\d{2}$/).first(),

  // Soporte
  btnReportar: page.getByRole('button', { name: 'Report', exact: true }),
  btnTutoriales: page.getByRole('button', { name: 'Tutorials', exact: true }),
  lnkSoporte: page.getByRole('link', { name: 'Support', exact: true }),
  btnAdministracion: page.getByRole('button', { name: 'Administración', exact: true }),
  btnChatSoporte: page.getByRole('button', { name: 'Open support chat', exact: true }),
});

export type HomeLocators = ReturnType<typeof homeLocators>;
