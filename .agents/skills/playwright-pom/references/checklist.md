# Checklist de revisión — Playwright POM

Antes de dar por finalizada cualquier tarea de automatización web, verifica cada punto:

- [ ] No se crearon locators, Page Objects ni Flows duplicados respecto a lo ya existente en el repo.
- [ ] Todos los selectores fueron obtenidos/verificados de fuentes reales del portal (sin locators inventados ni fallbacks automáticos).
- [ ] Prioridad de locators respetada: `getByRole` > `getByLabel` > `getByPlaceholder` > `getByText` > `getByTestId`.
- [ ] `tests/` y `flows/` no importan archivos de `locators/` ni acceden a propiedades `ui`.
- [ ] Todos los métodos de `pages/`, `components/` y `flows/` declaran tipo de retorno explícito (`Promise<void>`, etc.).
- [ ] No existen `waitForTimeout`, `page.waitForSelector`, `any`, `test.only` ni `console.log`.
- [ ] No hay credenciales reales, tokens, datos personales de clientes ni rutas inventadas en el código.
- [ ] Los specs se importan desde `../fixtures/pages`, son independientes y están parametrizados si repiten la misma lógica con distintos datos.
- [ ] Se ejecutó `typecheck` (`npm run typecheck` / `npm.cmd run typecheck`) y los tests afectados tras el último cambio (o se reportó explícitamente por qué no pudieron ejecutarse).
