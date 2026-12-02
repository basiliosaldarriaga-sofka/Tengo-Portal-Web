---
name: depurar-test-playwright
description: >-
  Usa esta skill cuando una prueba de Playwright falle, sea intermitente (flaky)
  o cambie un texto/selector en el portal Tengo y haya que diagnosticar y corregir
  la causa raíz en `locators/`, `pages/` o `tests/`.
---

# Depurar Test Fallido en Tengohn

Procedimiento para investigar fallos E2E sin parchear timeouts ni romper las reglas del proyecto.

## Pasos

1. **Reproducir el fallo de forma aislada**
   - Ejecuta únicamente el archivo o caso afectado:
     `npx playwright test tests/<archivo>.spec.ts`
   - Si necesitas filtrar por nombre o etiqueta:
     `npx playwright test --grep "<texto o @tag>"`
   - Para capturar trace de forma explícita al reproducir:
     `npx playwright test tests/<archivo>.spec.ts --trace on`

2. **Diagnosticar la causa raíz**
   - Revisa el error en consola, las capturas/traces en `test-results/` o el reporte HTML en `playwright-report/` (`npx playwright show-report`).
   - Identifica a qué capa pertenece el problema:
     - **Selector desactualizado o ambiguo** → corregir en `locators/<nombre>Locators.ts` (manteniendo `getByRole` > `getByLabel` > `getByPlaceholder` > `getByText` > `getByTestId`, sin XPath ni CSS de DOM).
     - **Falta esperar estado o modal** → usar web-first assertions (`await expect(...).toBeVisible()`, `toBeHidden()`, `toBeDisabled()`, `toBeEnabled()`) dentro de `pages/<Nombre>Page.ts`.
     - **Cambio de flujo o estado previo del test** → asegurar independencia del test en `tests/<feature>.<tipo>.spec.ts`.
   - **Prohibido** "arreglar" el fallo subiendo timeouts, agregando `waitForTimeout` o usando `page.waitForSelector`.
   - No modifiques `playwright.config.ts`, `tsconfig.json` ni `.github/workflows/playwright.yml` sin avisar al usuario.

3. **Verificar el arreglo**
   - Ejecuta `npm run typecheck`.
   - Vuelve a correr el spec corregido (`npx playwright test tests/<archivo>.spec.ts`) y confirma que todos los casos pasan sin `test.only` ni `console.log`.
