# AGENTS.md

## Contexto del proyecto
Framework de automatización E2E para el **portal web de TENGO** (fintech de Honduras), desarrollado en el contexto de Sofka Technologies con **Playwright Test + TypeScript + Page Object Model (POM)**.
- **Alcance:** pruebas funcionales, regresión, smoke, escenarios positivos/negativos, reglas de negocio, flujos E2E y ejecuciones parametrizadas/por ciclos sobre el portal web.
- **Independencia de stack:** este repositorio es exclusivo para web. No incorporar Java, Selenium, Serenity, Screenplay, Cucumber ni herramientas de automatización móvil (Appium/WebdriverIO).

## Stack técnico
- Playwright Test + TypeScript (`strict`, módulos `nodenext` según `tsconfig.json`) + Node.js/npm
- Locators nativos de Playwright y web-first assertions
- Reportes HTML nativos en `playwright-report/` (sin versionar artefactos de ejecución)
- CI: GitHub Actions (`.github/workflows/playwright.yml`)

## Arquitectura por capas y responsabilidades
- `locators/`   → Selectores por pantalla o componente. Sin acciones ni assertions. Nunca deben importarse desde `tests/` ni `flows/`.
- `components/` → Componentes de UI reutilizables entre varias páginas (modales, encabezados, menús, formularios compartidos).
- `pages/`      → Page Objects (`<Nombre>Page`): encapsulan acciones de negocio y métodos `expect*` de su pantalla.
- `flows/`      → Procesos de negocio que coordinan **varias** páginas o componentes. No crear un flow si una sola página lo resuelve.
- `fixtures/`   → Fixtures de Playwright que entregan Page Objects / Flows listos y gestionan el aislamiento de pruebas.
- `data/`       → Datos de prueba, modelos tipados, lectores, validadores y generadores. Nunca credenciales reales ni lógica de UI acoplada a Excel.
- `config/`     → (Cuando se incorpore) configuración de ambientes, rutas y parámetros no sensibles.
- `resources/`  → Plantillas y archivos de datos de prueba autorizados.
- `utils/`      → Helpers genéricos sin lógica de negocio ni conocimiento del DOM.
- `tests/`      → Specs `*.spec.ts`. Importan `test` y `expect` desde `fixtures/` y validan comportamientos de negocio.

## Locators (`locators/`)
- Archivo `<nombre>Locators.ts` que exporta `<nombre>Locators(page: Page)` y `export type <Nombre>Locators = ReturnType<typeof <nombre>Locators>`.
- Orden de prioridad estricto:
  1. `getByRole`
  2. `getByLabel`
  3. `getByPlaceholder`
  4. `getByText`
  5. `getByTestId`
  6. CSS estable (solo casos especiales justificados)
  7. XPath relativo (solo como último recurso aprobado cuando no exista alternativa mejor)
- **Prohibido:** XPath absoluto, selectores dependientes de la estructura del DOM o posiciones inestables, fallbacks automáticos sin validación e **inventar locators o rutas**. Todo locator debe verificarse contra el portal o con herramientas autorizadas (Playwright Pick Locator / DevTools).
- Propiedades en español, `camelCase`; botones con prefijo `btn` (ej. `btnIngresar`).
- Elementos dentro de un modal deben acotarse con el contenedor del diálogo (ej. `page.getByRole('dialog')`) cuando el DOM del portal exponga ese rol.

## Page Objects (`pages/`) y Components (`components/`)
- Una clase por pantalla (`<Nombre>Page`) o componente (`<Nombre>Component`), recibiendo `page: Page` en el constructor.
- Locators en `private readonly ui: <Nombre>Locators`; `tests/` y `flows/` nunca acceden a `ui`.
- Métodos = acciones de negocio con nombre de dominio (ej. `login`), no clics sueltos.
- **Modelo de aserciones (POM escalable):**
  - Las assertions sobre elementos de la interfaz viven en métodos con prefijo `expect` dentro del Page Object o Component (ej. `expectErrorLogin()`).
  - Si un test necesita validar un dato de negocio dinámico, el Page Object puede exponer un método de consulta tipado (ej. `obtenerEstado(): Promise<string>`) o un método `expect*` parametrizado.
- `goto()` usa rutas relativas verificadas; el dominio viene de `baseURL`.
- Todos los métodos declaran su tipo de retorno explícito (`Promise<void>`, `Promise<string>`, etc.).

## Tests (`tests/`) y Datos (`data/`)
- Archivo: `<feature>.<tipo>.spec.ts` (ej. `login.negative.spec.ts`, `transferencia.smoke.spec.ts`).
- Títulos en español describiendo el comportamiento esperado.
- Un test = un comportamiento. Tests independientes entre sí (sin depender del orden o estado residual de otros salvo dependencia secuencial explícita y justificada).
- Escenarios con la misma lógica y distintos registros se parametrizan sobre arreglos o fuentes tipadas; no duplicar bloques de test.
- En `tests/` solo se permiten assertions a nivel de página (`toHaveURL`, `toHaveTitle`), invocaciones a métodos `expect*` de Pages/Components/Flows, o assertions sobre datos de dominio devueltos por ellos.
- Para datos financieros: prevenir duplicación de transacciones, interferencia en paralelo y exposición de información sensible. No ejecutar ciclos repetitivos sin verificar precondiciones y autorización del ambiente.

- Antes de escribir un caso negativo, identificar el resultado esperado real en el portal. Agrupar solo casos con el mismo comportamiento esperado.
- Si un elemento puede estar deshabilitado, verificar su estado con toBeEnabled() antes de hacer clic o con toBeDisabled() si el caso valida que no se puede usar.

## Convenciones de código
- Idioma: nombres de variables, métodos, tipos y propiedades en español (salvo `goto` y términos técnicos estándar). Textos visibles de la UI se dejan tal cual aparecen en la app.
- **Prohibido:** `waitForTimeout`, `page.waitForSelector`, `any`, `test.only` y `console.log` en código versionado. Usar auto-waiting y web-first assertions (`await expect(...).toBeVisible()`).
- Preservar comentarios y documentación existente no relacionada con el cambio.

- El idioma predeterminado es `en-US`. Un spec puede fijar otro idioma cuando sus locators se hayan verificado en ese idioma. Usa el snapshot de accesibilidad de la ejecuci?n para comprobar los nombres.

## Seguridad obligatoria (proyecto financiero)
1. Prohibido usar datos reales de clientes en ejemplos, pruebas, logs o prompts.
2. Prohibido escribir o registrar credenciales, contraseñas reales, tokens o secretos en código, logs, reportes o archivos de instrucciones.
3. No acceder ni subir archivos corporativos a servicios externos sin autorización expresa.
4. No ejecutar transacciones reales ni pruebas repetitivas en ambientes sin autorización explícita.
5. No modificar configuraciones de seguridad, controles de auditoría ni `playwright.config.ts`, `tsconfig.json` o `.github/workflows/playwright.yml` sin aprobación.
6. No instalar nuevas dependencias externas sin aprobación previa.
7. Prohibido usar IA para crear aserciones falsas, relajar checks o esconder defectos.
8. No publicar cambios automáticamente en repositorios remotos (`git push`) ni ejecutar comandos destructivos sin revisión.

## VOLT QA Dashboard
- Allure escribe en `allure-results/` y JUnit en `junit/resultados.xml`. Ambos son artefactos locales ignorados por Git.
- Identifica los escenarios con `[WEB-NN]` y usa `etiquetarCaso` para registrar funcionalidad, severidad e historia `AB#<ID> - <título>` o `AB#PENDIENTE - <título>`.
- Mantén `flow-map.json` alineado con los nombres de `test.step`. Usa títulos sin datos de entrada. Las capturas de evidencia empiezan con `Evidencia` y deben ocultar los campos sensibles.
- Conserva `detail: false` en Allure. En escenarios de Agente se desactivan las capturas automáticas y las trazas para proteger el OTP y los datos de recarga.
- `npm run qa:report:agente` registra los specs de Agente con una sesión compartida y un solo worker, sin reintentos. `npm run test:regression` ejecuta el resto de la regresión.

## Comandos del proyecto
> En Windows PowerShell, si `npm.ps1` está restringido por ExecutionPolicy, usar `npm.cmd` / `npx.cmd`.
- `npm run typecheck` (`tsc --noEmit`) → verificación estricta de tipos
- `npm test` / `npx playwright test` → ejecutar suite completa
- `npx playwright test <ruta>` → ejecutar spec específico
- `npx playwright test --grep @tag` → filtrar por etiqueta
- `npx playwright test --ui` → modo interactivo
- `npx playwright show-report` → abrir reporte HTML
- `npm run qa:diagnostico` → agrupar los fallos que tengan evidencia en `test-results/`
- `npm run qa:local` → verificar el diagnóstico, los lectores CSV y los recibos con datos ficticios
- `npm run qa:preparar -- <ruta-del-json>` → revisar la evidencia y los pendientes de un nuevo caso

Para analizar fallos anteriores o preparar casos desde capturas cuando falte acceso al portal, consulta [.agents/skills/diagnosticar-qa-local/SKILL.md](.agents/skills/diagnosticar-qa-local/SKILL.md).

## Protocolo de trabajo del asistente
Ante cada solicitud de implementación o cambio:
1. Inspeccionar el estado real del repositorio (archivos, dependencias y configuración existente).
2. Revisar `locators/`, `pages/`, `components/`, `flows/` y `fixtures/` para reutilizar antes de crear.
3. Explicar brevemente la solución propuesta e indicar los archivos a crear o modificar.
4. Esperar aprobación del usuario antes de cambios estructurales, nuevas dependencias o modificaciones de configuración.
5. Implementar respetando estrictamente la arquitectura de capas sin reestructurar el repositorio innecesariamente.
6. Antes de dar la tarea por terminada, ejecutar `npm run typecheck` (o `npm.cmd run typecheck`) y los tests autorizados afectados.
7. Reportar exclusivamente resultados reales observados y señalar con claridad todo lo que no pudo verificarse (por ejemplo, falta de `node_modules`, credenciales o acceso al ambiente).
8. Si un test falla, diagnosticar la causa raíz (trace, selector, timing real o bug); nunca "arreglar" subiendo timeouts arbitrariamente.
