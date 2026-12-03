---
name: playwright-pom
description: >-
  Guide for designing, creating, and maintaining Playwright web E2E tests,
  locators, Page Objects, reusable UI components, fixtures, and multi-page
  flows in the Tengo Portal Web TypeScript framework. Use whenever the user
  asks to automate a new scenario, add or update a Page Object or locator file,
  refactor tests into POM layers, or create parametrized Playwright specs.
---

# Playwright POM — Procedimiento estándar (TENGO Web)

Usa esta skill para construir o mantener automatizaciones respetando estrictamente la arquitectura por capas definida en `AGENTS.md`.

## Antes de empezar (obligatorio)

1. **Inspeccionar lo existente:** revisa `locators/`, `components/`, `pages/`, `flows/`, `fixtures/pages.ts` y `data/` para reutilizar piezas existentes y evitar duplicación.
2. **Validar fuentes reales:** confirma que conoces las rutas reales, textos de UI y selectores inspeccionados mediante herramientas autorizadas (Playwright Pick Locator, Chrome DevTools o snapshot autorizado). **Nunca inventes locators, rutas ni credenciales.**
3. **Proponer antes de editar cambios grandes:** si la tarea implica crear varias capas nuevas o tocar configuración, presenta primero la lista de archivos a crear/modificar y espera aprobación.

## Flujo de implementación por capas

### 1. Locators (`locators/<nombre>Locators.ts`)
- Exporta `<nombre>Locators(page: Page)` y `export type <Nombre>Locators = ReturnType<typeof <nombre>Locators>`.
- Orden de prioridad:
  `getByRole` > `getByLabel` > `getByPlaceholder` > `getByText` > `getByTestId` > CSS estable justificado > XPath relativo aprobado como último recurso.
- Nombres en español y `camelCase`; botones con prefijo `btn`.
- Modales: acotar dentro de `page.getByRole('dialog')` cuando el portal exponga ese rol.
- Sin acciones (`click`, `fill`) ni `expect` en este archivo.

### 2. Components (`components/<Nombre>Component.ts`) — solo si aplica
- Créalo únicamente cuando un bloque de UI (header, modal de confirmación, barra de navegación) se comparta entre dos o más páginas.
- Encapsula sus locators en `private readonly ui` y expone acciones de negocio y métodos `expect*`.

### 3. Page Objects (`pages/<Nombre>Page.ts`)
- Recibe `private readonly page: Page` en el constructor e instancia `this.ui = <nombre>Locators(page)`.
- Implementa acciones de negocio (`login`, `enviarTransferencia`) y métodos de verificación con prefijo `expect` (`expectErrorLogin`, `expectConfirmacionVisible`).
- Declara el tipo de retorno en todos los métodos (`Promise<void>`, `Promise<string>`, etc.).
- `goto()` debe usar rutas relativas verificadas.

### 4. Fixtures (`fixtures/pages.ts`)
- Registra cada nuevo Page Object (o Flow) en el tipo `Pages` y en `base.extend<Pages>(...)` para que los specs no instancien clases manualmente.

### 5. Flows (`flows/<Nombre>Flow.ts`) — solo si coordina múltiples páginas
- Úsalo únicamente cuando un proceso de negocio atraviesa **dos o más Page Objects**. Si una sola página resuelve el escenario, no crees un Flow.

### 6. Tests (`tests/<feature>.<tipo>.spec.ts`)
- Importa `test` y `expect` desde `../fixtures/pages`.
- Un test = un comportamiento independiente, con título claro en español.
- Si hay varios casos con el mismo flujo y distintos datos, parametriza con un arreglo o fuente tipada desde `data/`.
- En el spec solo van assertions a nivel de página (`toHaveURL`, `toHaveTitle`), llamadas a métodos `expect*` del Page Object/Component, o assertions sobre datos de dominio devueltos por ellos. Nunca accedas a locators desde el test.

## Verificación obligatoria antes de cerrar

Consulta el checklist completo en [checklist.md](./references/checklist.md) y ejecuta:

1. Verificación de tipos:
   - En bash/CI: `npm run typecheck`
   - En Windows PowerShell (si `npm.ps1` está bloqueado): `npm.cmd run typecheck`
2. Pruebas afectadas (solo contra ambientes y datos autorizados):
   - `npx.cmd playwright test tests/<archivo>.spec.ts`
3. Si `node_modules/` no está instalado o no hay credenciales/acceso al ambiente, **repórtalo explícitamente** como pendiente de verificación sin asumir que pasó.
