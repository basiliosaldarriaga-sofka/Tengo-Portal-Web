# AGENTS.md

## Contexto
Automatización E2E del portal web Tengo con Playwright + TypeScript.
El proyecto está en etapa inicial: hoy cubre el login (casos negativos).

## Stack
- Playwright Test, TypeScript (strict), Node.js
- Módulos: `nodenext` (ver `tsconfig.json`)
- Reportes: HTML en `playwright-report/` y Allure en `allure-results/` (para el VOLT QA Dashboard)
- CI: GitHub Actions (`.github/workflows/playwright.yml`)

## Estructura y responsabilidades
- `locators/`  → Selectores por página. Sin acciones ni assertions.
- `pages/`     → Page Objects: acciones de negocio y métodos `expect*`.
- `components/`→ Partes reutilizables de UI (header, modales) compartidas entre páginas.
- `flows/`     → Secuencias que combinan VARIAS páginas. No crear un flow
                 si una sola página lo resuelve.
- `fixtures/`  → Fixtures de Playwright que entregan Page Objects ya construidos.
- `data/`      → Datos de prueba. Nunca credenciales reales.
- `utils/`     → Helpers genéricos sin lógica de negocio.
- `tests/`     → Specs `*.spec.ts`. Importan `test` y `expect` desde `fixtures/`.

## Locators (`locators/`)
- Archivo `<nombre>Locators.ts` que exporta la función `<nombre>Locators(page: Page)`
  y el tipo `export type <Nombre>Locators = ReturnType<typeof <nombre>Locators>`.
- Orden de preferencia: getByRole > getByLabel > getByPlaceholder > getByText > getByTestId.
- Prohibido XPath y CSS basado en estructura del DOM.
- Propiedades en español, camelCase; botones con prefijo `btn` (ej. `btnIngresar`).
- Elementos de un modal se acotan con `page.getByRole('dialog')`.

## Page Objects (`pages/`)
- Una clase por página: `<Nombre>Page`, recibe `page: Page` en el constructor.
- Locators en `private readonly ui: <Nombre>Locators`; los tests nunca acceden a `ui`.
- Métodos = acciones de negocio (`login`), no clics sueltos.
- Assertions de la página viven en métodos con prefijo `expect` (ej. `expectErrorLogin`).
- `goto()` usa rutas relativas; el dominio viene de `baseURL`.
- Todos los métodos declaran su tipo de retorno (`Promise<void>`, etc.).

## Tests (`tests/`)
- Nombre del archivo: `<feature>.<tipo>.spec.ts` (ej. `login.negative.spec.ts`).
- Títulos de test en español, describiendo el comportamiento esperado.
- Un test = un comportamiento. Tests independientes: no dependen del orden ni del estado de otros.
- Casos con la misma lógica y distintos datos se parametrizan con un arreglo, no se copian.
- En el test solo se permiten assertions a nivel de página (ej. `toHaveURL`);
  las de elementos van en los métodos `expect*` del Page Object.

## Trazabilidad y reportes (VOLT QA Dashboard)
Los resultados de este repo alimentan el dashboard unificado de QA (repo `VOLT-QA-Dashboard`), que lee `allure-results/`.
Contrato completo: `docs/CONTRATO_RESULTADOS.md` en ese repo.
- Todo título de test empieza con un ID único: `[WEB-NN] <comportamiento esperado>`. Un ID nunca se reutiliza;
  en tests parametrizados cada caso del arreglo lleva su `id`.
- Todo test llama primero a `etiquetarCaso()` (`utils/reporte.ts`) con `funcionalidad`, `historia` y `severidad`.
- `historia` = `AB#<ID de Azure Boards> - <título>`; mientras no exista el ID, `AB#PENDIENTE - <título>`.
- `severidad`: `blocker` (impide el flujo principal), `critical`, `normal`, `minor`, `trivial`.
- Suites por etiqueta de Playwright: `{ tag: '@smoke' }` para el camino crítico; sin etiqueta = regresión;
  `@quarantine` para pruebas inestables apartadas. Scripts: `npm run test:smoke` / `npm run test:regression`.
- Cada método de negocio de un Page Object va dentro de `test.step('<acción en español>')`, y en cada pantalla
  clave se llama a `capturarEvidencia(page, 'Evidencia — <pantalla>')` (`utils/evidencia.ts`). La captura final
  de cada test la hace sola la fixture `evidenciaFinal`.
- `allure-playwright` va con `detail: false`: sin eso, el reporte registra cada `fill` con su valor (contraseñas).
- Pantalla nueva = agregar su nodo en `flow-map.json` (patrones `code` sobre el código del test y `steps` sobre
  los nombres de los pasos), para que aparezca en el Mapa de Flujos.
- Las pruebas exploratorias (títulos con "explorar") no van al dashboard: el hub las excluye.
- Nunca poner credenciales ni datos reales en títulos, pasos o mensajes: el reporte se comparte.

## Convenciones generales
- Idioma: nombres de variables, métodos y propiedades en español (excepto `goto`
  y términos técnicos estándar). Textos de UI se dejan tal cual están en la app.
- Prohibido `waitForTimeout` y `page.waitForSelector`; usar auto-waiting y web-first assertions.
- No usar `any`. No dejar `test.only` ni `console.log` en commits.
- El idioma de la app se fija con `locale: 'en-US'` en `playwright.config.ts`.
  Los locators usan los textos en inglés tal como los expone la app
  (verificar con el snapshot de accesibilidad del reporte, no con capturas
  del navegador manual, que puede estar en otro idioma).

## Comandos
- `npm test` / `npx playwright test`          → correr todo
- `npx playwright test --ui`                  → modo UI
- `npx playwright test --grep @negative`      → por etiqueta
- `npx playwright show-report`                → abrir reporte
- `npm run typecheck`                         → `tsc --noEmit`

## Reglas para el agente
- No modificar `playwright.config.ts`, `tsconfig.json` ni el workflow de CI sin avisar.
- No commitear credenciales, `.env` ni reportes generados.
- Antes de crear un Page Object o locator, revisar si ya existe.
- Antes de dar una tarea por terminada: ejecutar `npm run typecheck` y los tests afectados.
- Si un test falla, no lo "arregles" subiendo timeouts; diagnostica la causa.
- Antes de escribir un caso negativo, identificar el resultado esperado real
  en la app (modal, mensaje de campo, botón deshabilitado). Casos con
  resultados distintos van en tests distintos, nunca en el mismo arreglo.
- No hacer `click()` sobre elementos que pueden estar deshabilitados: verificar
  primero el estado con `toBeDisabled()` / `toBeEnabled()`.