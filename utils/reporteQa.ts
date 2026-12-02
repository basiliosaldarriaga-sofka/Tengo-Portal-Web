import { mkdir, writeFile } from 'node:fs/promises';
import { relative } from 'node:path';
import type { FullResult, Reporter, Suite, TestStep } from '@playwright/test/reporter';

const estados = {
  expected: 'PASS',
  unexpected: 'FAIL',
  flaky: 'FLAKY',
  skipped: 'SKIP',
} as const;

type Estado = (typeof estados)[keyof typeof estados];
type Fila = { titulo: string; estado: Estado; referencia: string; duracion: number };

function escaparHtml(texto: string): string {
  return texto.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function generarHtml(resultado: FullResult, conteos: Record<Estado, number>, filas: Fila[], errores: number): string {
  const segundos = (ms: number): string => `${(ms / 1000).toLocaleString('es-CO', { maximumFractionDigits: 2 })} s`;
  const tarjetas = Object.entries(conteos).map(([estado, total]) =>
    `<div class="tarjeta ${estado}"><span>${estado}</span><strong>${total}</strong></div>`,
  ).join('');
  const escenarios = filas.map(({ titulo, estado, referencia, duracion }) => `
    <tr><th scope="row">${escaparHtml(titulo)}</th><td><span class="estado ${estado}">${estado}</span></td>
    <td>${segundos(duracion)}</td><td><code>${escaparHtml(referencia)}</code></td></tr>`).join('');

  return `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Reporte de ejecución | TENGO QA</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; background: #f0f5f4; color: #132d2c; font: 16px/1.5 system-ui, sans-serif; }
  header { background: #103e3b; color: #fff; padding: 3rem max(1.25rem, calc((100vw - 70rem) / 2)) 3.75rem; }
  header p { margin: 0; color: #a4e2d6; font-weight: 700; }
  h1 { margin: .25rem 0 .8rem; font-size: clamp(2rem, 6vw, 3.2rem); line-height: 1.1; }
  header a { display: inline-block; margin-top: 1.2rem; color: #103e3b; background: #c2f0e4; padding: .55rem 1rem; border-radius: .5rem; font-weight: 700; }
  main { width: min(70rem, calc(100% - 2.5rem)); margin: -1.5rem auto 3rem; }
  .totales { display: grid; grid-template-columns: repeat(auto-fit, minmax(8rem, 1fr)); gap: .8rem; }
  .tarjeta, .panel { background: white; border: 1px solid #dce9e6; border-radius: .8rem; }
  .tarjeta { padding: 1rem 1.2rem; border-top: 4px solid currentColor; }
  .tarjeta span { font-size: .8rem; font-weight: 800; }
  .tarjeta strong { display: block; color: #132d2c; font-size: 2rem; }
  .PASS { color: #17664d; } .FAIL { color: #a12235; } .FLAKY { color: #785211; } .SKIP { color: #4c6069; }
  .panel { margin-top: 1.4rem; overflow-x: auto; }
  h2 { margin: 0; padding: 1.1rem 1.2rem; font-size: 1.25rem; }
  table { width: 100%; border-collapse: collapse; text-align: left; }
  th, td { padding: .85rem 1.2rem; border-top: 1px solid #e4edeb; }
  thead { background: #f5f9f8; } code { overflow-wrap: anywhere; }
  .estado { background: #eef4f2; border-radius: .35rem; padding: .2rem .45rem; font-size: .8rem; font-weight: 800; }
</style></head><body>
<header><p>TENGO QA</p><h1>Reporte de ejecución</h1>
<div>Estado: ${resultado.status} · Duración: ${segundos(resultado.duration)} · Errores generales: ${errores}</div>
<time datetime="${resultado.startTime.toISOString()}">${resultado.startTime.toLocaleString('es-CO', { timeZone: 'America/Bogota', dateStyle: 'medium', timeStyle: 'short' })} (Bogotá)</time><br>
<a href="../playwright-report/index.html">Ver detalle y capturas en Playwright</a></header>
<main><section class="totales" aria-label="Totales por resultado">${tarjetas}</section>
<section class="panel" aria-labelledby="escenarios"><h2 id="escenarios">Escenarios (${filas.length})</h2>
<table><thead><tr><th>Escenario</th><th>Resultado</th><th>Duración</th><th>Referencia</th></tr></thead>
<tbody>${escenarios || '<tr><td colspan="4">Playwright no registró escenarios.</td></tr>'}</tbody></table></section>
</main></body></html>`;
}

function pasoFallido(pasos: readonly TestStep[]): TestStep | undefined {
  const paso = pasos.find((candidato) => candidato.error);
  return paso && (pasoFallido(paso.steps) ?? paso);
}

function celda(texto: string): string {
  return texto.replace(/[\r\n]+/g, ' ').replace(/[\\|`<>]/g, '\\$&');
}

export default class ReporteQa implements Reporter {
  private suite?: Suite;
  private erroresGenerales = 0;

  onBegin(_config: unknown, suite: Suite): void {
    this.suite = suite;
  }

  onError(): void {
    this.erroresGenerales += 1;
  }

  async onEnd(resultado: FullResult): Promise<void> {
    const conteos = { PASS: 0, FAIL: 0, FLAKY: 0, SKIP: 0 };
    const filas = (this.suite?.allTests() ?? []).map((caso): Fila => {
      const estado = estados[caso.outcome()];
      conteos[estado] += 1;
      const intento = caso.results.find((ejecucion) => ejecucion.errors.length > 0);
      const ubicacion = pasoFallido(intento?.steps ?? [])?.location ?? caso.location;
      const referencia = `${relative(process.cwd(), ubicacion.file)}:${ubicacion.line}`;
      const duracion = caso.results.reduce((total, ejecucion) => total + ejecucion.duration, 0);
      return { titulo: caso.title, estado, referencia, duracion };
    });

    const resumen = [
      '# Resultados de QA',
      '',
      `- Ejecución de Playwright: **${resultado.status}**`,
      `- Casos: ${conteos.PASS} PASS, ${conteos.FAIL} FAIL, ${conteos.FLAKY} FLAKY, ${conteos.SKIP} SKIP`,
      `- Errores generales: ${this.erroresGenerales}`,
      '- [Reporte HTML local](../playwright-report/index.html)',
      '',
      '| Escenario | Resultado | Referencia |',
      '| --- | --- | --- |',
      ...filas.map(({ titulo, estado, referencia }) => `| ${celda(titulo)} | ${estado} | ${celda(referencia)} |`),
      '',
      'Para analizar un fallo, revisa la referencia de código y consulta el reporte HTML local para ver el detalle y las capturas disponibles.',
      '',
    ].join('\n');

    await mkdir('test-results', { recursive: true });
    await Promise.all([
      writeFile('test-results/resumen-qa.md', resumen, 'utf8'),
      writeFile('test-results/resumen-qa.html', generarHtml(resultado, conteos, filas, this.erroresGenerales), 'utf8'),
    ]);
    process.stdout.write('Reporte de QA disponible en test-results/resumen-qa.html y test-results/resumen-qa.md\n');
  }
}
