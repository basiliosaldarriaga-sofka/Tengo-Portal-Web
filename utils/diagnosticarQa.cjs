const fs = require('node:fs');
const path = require('node:path');

const campoGenerico = 'Número de tarjeta de crédito';
const camposBancarios = new Map([
  ['Banco Promerica', 'Número de tarjeta de crédito o de préstamo Promerica'],
  ['Banco Lafise', 'Número de tarjeta de crédito LAFISE'],
  ['Banco Davivienda', 'Número de tarjeta de crédito Davivienda'],
]);

function clasificarContexto(contenido) {
  const inicioSnapshot = /^# Page snapshot\s*$/m.exec(contenido)?.index;
  const fallo = contenido.slice(0, inicioSnapshot);
  const snapshot = inicioSnapshot === undefined
    ? ''
    : contenido.slice(inicioSnapshot).split(/^# (?!Page snapshot)/m)[0];
  const tarjetaEsperada = /^Locator:\s+getByRole\('textbox', \{ name: 'Número de tarjeta de crédito', exact: true \}\)/m.test(fallo);

  if (tarjetaEsperada) {
    for (const [banco, nombre] of camposBancarios) {
      if (snapshot.split(/\r?\n/).some((linea) => linea.trim().startsWith(`- textbox "${nombre}"`))) {
        return {
          categoria: 'locator',
          estado: 'confirmado',
          banco,
          esperado: campoGenerico,
          observado: nombre,
          accion: 'Comparar el selector exacto con el snapshot y ajustar el locator del banco.',
        };
      }
    }
  }
  if (/Error: .*resources[\\/][\w.-]+\.csv|Error: .*el encabezado debe ser/i.test(fallo)) {
    return { categoria: 'csv', estado: 'probable', accion: 'Revisar el encabezado y la validación de la fila local.' };
  }
  if (/portal solicitó un OTP|ingresa y confirma manualmente el OTP|OTP no se ingres|errores? de verificaci[oó]n.*OTP/i.test(fallo)) {
    return { categoria: 'sesion_otp', estado: 'probable', accion: 'Revisar el resultado del login y si la sesión requería OTP manual.' };
  }
  if (/^Locator:|expect\(locator\)/m.test(fallo)) {
    return { categoria: 'locator', estado: 'por_verificar', accion: 'Comparar el rol, el nombre accesible y el estado esperado con el snapshot.' };
  }
  return { categoria: 'sin_clasificar', estado: 'por_verificar', accion: 'Revisar el paso fallido y obtener evidencia local del estado de la interfaz.' };
}

function leerEstado(directorio) {
  try {
    const { status } = JSON.parse(fs.readFileSync(path.join(directorio, '.last-run.json'), 'utf8'));
    return ['passed', 'failed', 'timedout', 'interrupted'].includes(status) ? status : 'desconocido';
  } catch (error) {
    if (error.code === 'ENOENT' || error instanceof SyntaxError) return 'desconocido';
    throw error;
  }
}

function diagnosticar(directorio) {
  if (!fs.existsSync(directorio)) return { ejecucionPlaywright: 'desconocido', contextos: 0, grupos: [] };
  const grupos = new Map();
  let contextos = 0;
  for (const entrada of fs.readdirSync(directorio, { withFileTypes: true })) {
    if (!entrada.isDirectory()) continue;
    const ruta = path.join(directorio, entrada.name, 'error-context.md');
    if (!fs.existsSync(ruta)) continue;
    const archivo = fs.lstatSync(ruta);
    if (!archivo.isFile()) continue;
    const contenido = fs.readFileSync(ruta, 'utf8');
    const hallazgo = clasificarContexto(contenido);
    const clave = JSON.stringify(hallazgo);
    const grupo = grupos.get(clave) ?? { ...hallazgo, ocurrencias: 0, referencias: [] };
    const referencia = /^\s*at .*?\b((?:pages|locators|fixtures|data|tests)[\\/][A-Za-z][\w.-]*\.ts:\d+)/m.exec(contenido)?.[1];
    if (referencia && !grupo.referencias.includes(referencia.replace(/\\/g, '/'))) {
      grupo.referencias.push(referencia.replace(/\\/g, '/'));
    }
    grupo.ocurrencias += 1;
    grupos.set(clave, grupo);
    contextos += 1;
  }
  return { ejecucionPlaywright: leerEstado(directorio), contextos, grupos: [...grupos.values()] };
}

if (require.main === module) {
  const resultado = diagnosticar(path.resolve(__dirname, '..', 'test-results'));
  process.stdout.write(`${JSON.stringify(resultado, null, 2)}\n`);
}

module.exports = { diagnosticar };
