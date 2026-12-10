const { spawnSync } = require('node:child_process');
const { dirname, join } = require('node:path');

const cli = join(dirname(require.resolve('@playwright/test/package.json')), 'cli.js');
const ejecucion = spawnSync(process.execPath, [
  cli, 'test',
  'tests/login-agente.positive.spec.ts',
  'tests/pago-bancos.positive.spec.ts',
  'tests/recarga-billetera.negative.spec.ts',
  'tests/recarga-billetera.positive.spec.ts',
  'tests/transferencia-envio.positive.spec.ts',
  '--headed', '--workers=1', '--retries=0', '--max-failures=1',
  '--add-reporter=./utils/reporteQa.ts', '--trace=off',
], {
  stdio: 'inherit',
  env: { ...process.env, TENGO_SUITE_AGENTE: '1', PLAYWRIGHT_HTML_OPEN: 'never' },
});

if (ejecucion.error) process.stderr.write(`${ejecucion.error.message}\n`);
process.exitCode = ejecucion.status ?? 1;
