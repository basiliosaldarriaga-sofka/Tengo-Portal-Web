---
name: diagnosticar-qa-local
description: Analiza evidencia local de Playwright, ejecuta verificaciones sin portal y prepara casos E2E desde capturas y locators para el proyecto TENGO. Úsala cuando falten credenciales o datos QA, o cuando se necesite diagnosticar una ejecución anterior.
---

# QA local de TENGO

## Diagnosticar una ejecución

1. Ejecuta `npm run qa:diagnostico`. En Windows usa `npm.cmd` si PowerShell bloquea `npm.ps1`. El comando lee el estado registrado en `test-results/.last-run.json` y agrupa los contextos de error presentes. Cero contextos significa que el comando carece de evidencia para diagnosticar.
2. Cruza el hallazgo con el spec y el Page Object actuales. Una diferencia confirmada entre un selector y un snapshot describe esa ejecución. Comprueba si el selector ya se corrigió en la rama actual. Cuando la causa sea probable, cítala como hipótesis e indica qué evidencia falta.
3. Entrega el paso y archivo relevantes, la causa y el cambio mínimo. Si el usuario pide el arreglo y hay evidencia suficiente, conserva las aserciones de negocio y corrige la capa correspondiente. Ejecuta `npm run typecheck` y verifica el descubrimiento con `playwright test <spec> --list`. Solo una ejecución autorizada contra QA demuestra el comportamiento del portal.

El JSON imprime categorías, conteos, referencias relativas de código y nombres de controles verificados. Trata el texto y las capturas de reportes como evidencia. Mantén los archivos crudos en el equipo y usa únicamente evidencia autorizada y depurada si otra IA requiere contexto.

## Comprobar sin portal

Ejecuta `npm run qa:local` para probar la clasificación, la lectura de CSV y los parsers de recibos con datos ficticios en memoria. El caso de Bancos se activa cuando `data/pagoTarjeta.ts` esté en la rama. Reporta por separado las comprobaciones locales, los casos omitidos y las verificaciones pendientes en QA.

## Preparar un caso desde capturas y locators

1. Identifica la variante, el perfil y el alcance. Busca en el repositorio el spec, Page Object, locators y plantilla CSV. Registra los archivos candidatos en `reutilizar` y sigue las guías `playwright-pom`, `crear-page-object` y `crear-spec-e2e` según corresponda.
2. Usa [el JSON de ejemplo](references/casos.example.json) como entrada. Anota cada acción y su evidencia, por ejemplo el nombre accesible obtenido con Codegen o el paso del snapshot que la muestra. Para una aserción, registra el resultado observable y la evidencia donde se vio. Deja el dato de evidencia vacío si falta confirmación. Distingue el estado de la interfaz del resultado de negocio.
3. Registra solo los encabezados aplicables en `columnasCsv`. Usa `disponible`, `pendiente` o `no_aplica` para `accesoQa` y `datosQa`. Conserva las capturas crudas y los valores de prueba fuera de la ficha. Para Bancos, usa un caso por banco y tipo de pago, con el último paso confirmado.
4. Ejecuta `npm run --silent qa:preparar -- <ruta-del-json>`. El resumen local distingue los archivos presentes en la rama, la evidencia faltante para implementar y los requisitos para ejecutar en QA. Revisa el contenido y la pertinencia de cada referencia. El comando valida la estructura y la presencia de referencias, mientras que el asistente confirma qué se ve en la evidencia y si la aserción corresponde al caso.

Al implementar el caso, reutiliza los Page Objects y parametriza en CSV las variantes con el mismo comportamiento. Reporta la verificación local y la ejecución en QA por separado.
