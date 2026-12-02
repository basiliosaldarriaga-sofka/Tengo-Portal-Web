---
name: crear-page-object
description: >-
  Usa esta skill cuando el usuario pida crear o ampliar una página, componente
  reutilizable o conjunto de locators en el proyecto Playwright + TypeScript
  de Tengohn (`locators/`, `pages/`, `components/` y `fixtures/pages.ts`).
---

# Crear Page Object y Locators en Tengohn

Procedimiento para agregar una nueva página (o componente compartido) respetando la arquitectura definida en `AGENTS.md`.

## Pasos

1. **Verificar qué ya existe**
   - Revisa `locators/`, `pages/`, `components/` y `fixtures/pages.ts` para evitar duplicar selectores o Page Objects existentes.
   - Si es un elemento compartido entre varias páginas (header, modal genérico), ubícalo en `components/` en lugar de `pages/`.

2. **Definir los locators en `locators/<nombre>Locators.ts`**
   - Exporta la función `<nombre>Locators(page: Page)` y el tipo `export type <Nombre>Locators = ReturnType<typeof <nombre>Locators>`.
   - Usa orden de prioridad de selectores: `getByRole` > `getByLabel` > `getByPlaceholder` > `getByText` > `getByTestId`.
   - Nombra las propiedades en español y `camelCase`; los botones llevan prefijo `btn` (ej. `btnIngresar`).
   - Acota elementos dentro de modales con `page.getByRole('dialog')`.
   - Prohibido usar XPath o selectores CSS acoplados a la estructura del DOM.

3. **Implementar el Page Object en `pages/<Nombre>Page.ts`**
   - Declara `private readonly ui: <Nombre>Locators` inicializado en el constructor con `page: Page`.
   - Implementa `goto(): Promise<void>` usando rutas relativas (el dominio viene de `baseURL` en `playwright.config.ts`).
   - Expón acciones de negocio (ej. `login`), no clics sueltos ni acceso directo a `ui` desde los tests.
   - Agrupa las assertions de elementos en métodos con prefijo `expect` (ej. `expectErrorLogin`).
   - Declara explícitamente el tipo de retorno en todos los métodos (`Promise<void>`, etc.).

4. **Registrar la fixture en `fixtures/pages.ts`**
   - Agrega el nuevo Page Object al tipo `Pages` y a `base.extend<Pages>(...)` para que los specs lo reciban por inyección.

5. **Validar**
   - Ejecuta `npm run typecheck` y confirma que `tsc --noEmit` termina sin errores.
