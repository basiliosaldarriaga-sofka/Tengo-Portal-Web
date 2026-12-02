---
name: crear-spec-e2e
description: >-
  Usa esta skill cuando el usuario pida escribir nuevos casos de prueba E2E
  (positivos o negativos) en `tests/` para el portal Tengo usando Playwright,
  fixtures, Page Objects y parametrización.
---

# Crear Spec E2E en Tengohn

Procedimiento para agregar nuevos specs en `tests/` cumpliendo las reglas de `AGENTS.md`.

## Pasos

1. **Identificar el comportamiento real antes de codificar**
   - Para casos negativos, verifica cuál es el resultado real en la aplicación (modal de error, mensaje en campo o botón deshabilitado).
   - Casos con resultados distintos van en `test()` o `test.describe()` separados; nunca mezcles resultados diferentes en el mismo arreglo parametrizado.
   - Si un botón puede estar deshabilitado, verifica primero su estado con `toBeDisabled()` / `toBeEnabled()` antes de intentar hacer `click()`.

2. **Reutilizar Page Objects, Fixtures y Flows**
   - Importa `{ test, expect }` únicamente desde `../fixtures/pages`.
   - Si el flujo involucra una sola página, resuélvelo en su Page Object dentro de `pages/`.
   - Solo crea un helper en `flows/` si la secuencia combina varias páginas distintas.
   - Coloca datos de prueba en `data/` sin incluir credenciales reales ni `.env`.

3. **Escribir el archivo `tests/<feature>.<tipo>.spec.ts`**
   - Ejemplo de nombre: `login.negative.spec.ts`, `pagos.smoke.spec.ts`.
   - Escribe títulos de `test` y `test.describe` en español, describiendo el comportamiento esperado.
   - Un `test` = un comportamiento independiente (sin depender del orden ni de otros tests).
   - Parametriza con un arreglo `const casos = [...]` cuando varios casos compartan exactamente la misma lógica y el mismo resultado esperado.
   - En el spec solo van assertions a nivel de página (ej. `await expect(page).toHaveURL(...)`); las assertions sobre elementos van en métodos `expect*` del Page Object.
   - Prohibido `waitForTimeout`, `page.waitForSelector`, `any`, `test.only` y `console.log`.

4. **Validar antes de terminar**
   - Ejecuta `npm run typecheck`.
   - Ejecuta el spec nuevo con `npx playwright test tests/<archivo>.spec.ts`.
   - Si falla, diagnostica la causa raíz sin aumentar timeouts.
