# TENGO Portal Web · Automatización QA

Pruebas funcionales y de regresión del portal web de TENGO Honduras con Playwright Test, TypeScript y Page Object Model (POM). El proyecto incluye escenarios de inicio de sesión, recarga de billetera y envío de dinero para el perfil Agente.

## Instalación

Desde la raíz del repositorio, con Node.js y npm instalados. La verificación local se realizó con Node.js 26.

```powershell
npm ci
npx playwright install chromium
```

En Windows, si PowerShell bloquea `npm.ps1` o `npx.ps1`, usa `npm.cmd` y `npx.cmd`. Si Playwright indica que falta el ejecutable de Chromium después de una actualización, vuelve a ejecutar `npx playwright install chromium`.

### Configuración del ambiente QA

Copia [`.env.example`](.env.example) a `.env` y completa las variables que necesite el flujo.

| Variable | Uso |
| --- | --- |
| `BASE_URL` | URL base del ambiente QA autorizado. La configuración principal de Playwright la requiere incluso con `--list`. |
| `TENGO_AGENTE_USER`, `TENGO_AGENTE_PASSWORD` | Credenciales del perfil Agente. |
| `PORTAL_USER`, `PORTAL_PASSWORD` | Credenciales del portal usadas por los casos correspondientes y por `npm run auth`. |

Guarda las credenciales y los datos autorizados solo en los archivos locales previstos. Antes de ejecutar un flujo que confirme una operación financiera, verifica que el ambiente y los datos estén autorizados para esa operación.

### Datos de prueba

Las plantillas de [`resources/`](resources/) definen las columnas. Crea el CSV local con el nombre de la segunda columna y agrega una fila por caso.

| Plantilla | CSV que lee el spec |
| --- | --- |
| [`recarga-billetera.example.csv`](resources/recarga-billetera.example.csv) | `resources/recarga-billetera.csv` |
| [`recarga-billetera.positiva.example.csv`](resources/recarga-billetera.positiva.example.csv) | `resources/recarga-billetera.positiva.csv` |
| [`envio-dinero.positivo.example.csv`](resources/envio-dinero.positivo.example.csv) | `resources/envio-dinero.positivo.csv` |

Conserva los identificadores como texto al editar el CSV en Excel para mantener los ceros iniciales. Los casos parametrizados pueden aparecer como omitidos si falta el archivo, si no tiene filas o si faltan credenciales de Agente.

## Comandos de Playwright

| Comando | Para qué sirve |
| --- | --- |
| `npm run typecheck` | Verifica los tipos de TypeScript. |
| `npm test` | Ejecuta los casos descubiertos por la configuración principal. |
| `npm run test:smoke` | Ejecuta los casos marcados con `@smoke`. |
| `npm run test:regression` | Ejecuta la regresión general y excluye los casos de Agente, cuarentena y exploración. |
| `npx playwright test tests/login.negative.spec.ts` | Ejecuta un spec específico. |
| `npx playwright test tests/recarga-billetera.negative.spec.ts --headed` | Ejecuta un spec con el navegador visible. |
| `npx playwright test --list` | Lista los casos descubiertos sin iniciarlos. |
| `npx playwright test --ui` | Abre la interfaz interactiva de Playwright. |
| `npx playwright codegen` | Abre el inspector para capturar locators. |
| `npm run auth` | Inicia el flujo de autenticación manual y guarda el estado local en `.auth/user.json`. |

### Suite de Agente

```powershell
npm run qa:report:agente
```

Ejecuta los specs registrados de Agente con el navegador visible, un worker, sesión compartida y sin reintentos. Se detiene en el primer fallo. Si el portal solicita OTP, ingrésalo manualmente en el navegador. La lista de specs se mantiene en [`utils/ejecutarSuiteAgente.cjs`](utils/ejecutarSuiteAgente.cjs).

### Reportes

| Artefacto | Ubicación y uso |
| --- | --- |
| HTML de Playwright | `playwright-report/index.html`. Ábrelo con `npx playwright show-report`. |
| Resumen de QA | `test-results/resumen-qa.html` y `test-results/resumen-qa.md`. Los generan `npm run qa:report` para login negativo y `npm run qa:report:agente` para Agente. |
| Allure y JUnit | `allure-results/` y `junit/resultados.xml`. Son salidas para integración con VOLT QA Dashboard. |
| Mapa de flujos | [`flow-map.json`](flow-map.json). Vincula escenarios y pasos con el mapa de VOLT. |

## IA y agente de QA local

El agente combina una guía del repositorio con comandos locales. Cualquier asistente con acceso al repositorio puede seguir la guía para diagnosticar un fallo, verificar lógica sin abrir el portal o preparar un nuevo caso desde capturas y locators. Los comandos se pueden ejecutar directamente y no requieren una clave de API de IA.

| Comando | Qué entrega |
| --- | --- |
| `npm run --silent qa:diagnostico` | JSON con el estado registrado por Playwright y los fallos agrupados a partir de los contextos guardados en `test-results/`. Si devuelve cero contextos, no hay evidencia de error guardada para analizar. |
| `npm run qa:local` | Comprobaciones con datos ficticios del diagnóstico, la preparación de casos, los lectores CSV y los parsers de recibos. La comprobación del mapeo bancario se activa en las ramas que incluyen ese flujo. |
| `npm run --silent qa:preparar -- <ruta-del-json>` | JSON con los archivos del POM presentes en la rama, la evidencia pendiente para implementar cada paso y los requisitos de acceso o datos pendientes para ejecutar en QA. |

Para usarlo con un asistente, pídele que lea la [guía `diagnosticar-qa-local`](.agents/skills/diagnosticar-qa-local/SKILL.md) y dale una solicitud como esta.

> Revisa la última ejecución con el flujo de QA local. Cruza los errores con el Page Object actual e indica la causa, la evidencia y el cambio mínimo. Haz las verificaciones que puedan completarse sin abrir el portal.

Para preparar un escenario, toma la [ficha JSON de ejemplo](.agents/skills/diagnosticar-qa-local/references/casos.example.json) y registra el perfil, las acciones, los resultados observables y los encabezados del CSV. Adjunta únicamente referencias a evidencia autorizada. El siguiente comando procesa la ficha incluida.

```powershell
npm run --silent qa:preparar -- .agents/skills/diagnosticar-qa-local/references/casos.example.json
```

El asistente interpreta la evidencia, comprueba qué selectores y Page Objects se pueden reutilizar y señala las hipótesis pendientes de confirmar. Una comprobación local valida lógica y estructura. El comportamiento del portal se verifica con una ejecución autorizada en QA.

## Estructura del repositorio

| Directorio | Responsabilidad |
| --- | --- |
| `tests/` | Escenarios y pasos de negocio. |
| `pages/`, `locators/` | Page Objects y selectores de interfaz. |
| `components/`, `flows/` | Componentes reutilizables y procesos que coordinan pantallas. |
| `fixtures/` | Page Objects y sesiones que consumen los specs. |
| `data/`, `resources/` | Lectores, validadores y plantillas de datos. |
| `utils/` | Reportes y herramientas de QA local. |

Consulta [`AGENTS.md`](AGENTS.md) para las reglas de contribución, los criterios de POM y las convenciones de evidencia para VOLT.
