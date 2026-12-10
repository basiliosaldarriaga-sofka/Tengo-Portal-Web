import type { Page } from '@playwright/test';
import { bancoDavivienda, bancoLafise, bancoPromerica, type CampoBancario } from '../data/pagoTarjeta';

const nombreCampoTarjetaPorBanco = new Map([
  [bancoPromerica, 'Número de tarjeta de crédito o de préstamo Promerica'],
  [bancoLafise, 'Número de tarjeta de crédito LAFISE'],
  [bancoDavivienda, 'Número de tarjeta de crédito Davivienda'],
]);

export const bancosLocators = (page: Page) => {
  const tipoIdentificacion = page.getByLabel(/^Tipo de identificación \(1=/);
  const campos = {
    CREDITO: page.getByRole('textbox', { name: 'Número de crédito', exact: true }),
    DOCUMENTO: page.getByRole('textbox', { name: /^Número de documento(?: de\b|$)/ }),
    PRESTAMO: page.getByRole('textbox', { name: 'Número de préstamo', exact: true }),
    TIPO_IDENTIFICACION: tipoIdentificacion,
    IDENTIFICACION: page.getByRole('textbox', { name: /^Número de identificación del\b/ }),
    NOMBRE_PAGADOR: page.getByRole('textbox', { name: 'Nombre de la persona que paga', exact: true }),
    CLIENTE_UNICO: page.getByRole('textbox', { name: /^Cliente Único \(CU\) de Banco/ }),
    IDENTIDAD: page.getByRole('textbox', { name: /^Número de identidad del\b/ }),
  };

  return {
    tituloBancos: page.getByRole('heading', { name: 'Bancos', exact: true }),
    btnBanco: (nombre: string) => page.getByRole('button', { name: nombre, exact: true }),
    tituloBanco: (nombre: string) => page.getByRole('heading', { name: nombre, exact: true }),
    tipoPago: page.getByLabel('Tipo de pago'),
    campo: (banco: string, columna: CampoBancario) =>
      columna === 'TARJETA'
        ? page.getByRole('textbox', { name: nombreCampoTarjetaPorBanco.get(banco) ?? 'Número de tarjeta de crédito', exact: true })
        : campos[columna],
    opcionesIdentificacion: tipoIdentificacion.getByRole('option', { includeHidden: true })
      .filter({ hasNotText: /^Tipo de identificación/ }),
    btnConsultar: page.getByRole('button', { name: 'Consultar', exact: true }),
    tituloMonto: page.getByRole('heading', { name: 'Monto', exact: true }),
    monto: page.getByRole('textbox', { name: 'Monto' }),
    btnContinuar: page.getByRole('button', { name: 'Continuar', exact: true }),
    resumen: page.getByText('Resumen', { exact: true }),
    empresa: page.getByText('Empresa', { exact: true }),
    clave: page.getByText('Clave', { exact: true }),
    datoResumen: (valor: string) => page.getByText(valor, { exact: true }).filter({ visible: true }),
    btnConfirmarPago: page.getByRole('button', { name: 'Confirmar pago', exact: true }),
  };
};

export type BancosLocators = ReturnType<typeof bancosLocators>;
