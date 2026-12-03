import * as allure from 'allure-js-commons';

type Severidad = 'blocker' | 'critical' | 'normal' | 'minor' | 'trivial';

/**
 * Etiquetas del contrato de resultados del VOLT QA Dashboard.
 * El ID del caso va en el título del test: `[WEB-NN] ...`.
 */
export async function etiquetarCaso(caso: { funcionalidad: string; historia: string; severidad: Severidad }): Promise<void> {
  await allure.epic('Portal Web');
  await allure.feature(caso.funcionalidad);
  await allure.story(caso.historia);
  await allure.severity(caso.severidad);
}
