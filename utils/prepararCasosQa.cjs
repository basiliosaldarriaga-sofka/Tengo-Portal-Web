const { readFileSync, statSync } = require('node:fs');
const { resolve } = require('node:path');

const estadosQa = ['disponible', 'pendiente', 'no_aplica'];
const rutaReutilizable = /^(?:(?:tests|pages|locators|fixtures|components|flows|data)\/(?:[\w-]+\/)*[\w.-]+\.ts|resources\/[\w.-]+\.example\.csv)$/;

function texto(valor, campo, requerido = true) {
  if (valor === undefined && !requerido) return '';
  if (typeof valor !== 'string' || (requerido && !valor.trim())) {
    throw new Error(`${campo} debe ser texto${requerido ? ' no vacío' : ''}.`);
  }
  return valor.trim();
}

function lista(valor, campo) {
  if (!Array.isArray(valor)) throw new Error(`${campo} debe ser una lista.`);
  return valor;
}

function existeRuta(ruta) {
  return statSync(ruta, { throwIfNoEntry: false })?.isFile() ?? false;
}

function prepararCasos(documento, repositorio) {
  const casos = lista(documento?.casos, 'casos');
  if (casos.length === 0) throw new Error('Agrega al menos un caso.');

  return casos.map((caso, indice) => {
    const campo = `casos[${indice}]`;
    const titulo = texto(caso?.titulo, `${campo}.titulo`);
    const perfil = texto(caso.perfil, `${campo}.perfil`);
    const alcance = texto(caso.alcance, `${campo}.alcance`);
    const columnasCsv = lista(caso.columnasCsv, `${campo}.columnasCsv`).map((columna) => {
      if (typeof columna !== 'string' || !/^[A-Z][A-Z0-9_]*$/.test(columna)) {
        throw new Error(`${campo}.columnasCsv solo admite nombres de encabezados como MONTO o TIPO_PAGO.`);
      }
      return columna;
    });
    if (new Set(columnasCsv).size !== columnasCsv.length) {
      throw new Error(`${campo}.columnasCsv contiene encabezados repetidos.`);
    }

    const reutilizacion = lista(caso.reutilizar, `${campo}.reutilizar`).map((archivo) => {
      if (typeof archivo !== 'string' || !rutaReutilizable.test(archivo)) {
        throw new Error(`${campo}.reutilizar solo admite rutas relativas del POM, specs, datos o plantillas CSV.`);
      }
      return { archivo, disponibleEnEstaRama: existeRuta(resolve(repositorio, archivo)) };
    });

    const pasos = lista(caso.pasos, `${campo}.pasos`).map((paso, posicion) => {
      const ubicacion = `${campo}.pasos[${posicion}]`;
      return {
        accion: texto(paso?.accion, `${ubicacion}.accion`),
        evidencia: texto(paso.evidencia, `${ubicacion}.evidencia`, false),
        resultadoEsperado: texto(paso.resultadoEsperado, `${ubicacion}.resultadoEsperado`, false),
        evidenciaResultado: texto(paso.evidenciaResultado, `${ubicacion}.evidenciaResultado`, false),
      };
    });
    if (!pasos.length) throw new Error(`${campo}.pasos debe incluir al menos una acción.`);

    const pendientesAutomatizacion = pasos.flatMap((paso, posicion) => {
      const pendientes = [];
      if (!paso.evidencia) pendientes.push('falta evidencia de la acción o del control');
      if (paso.resultadoEsperado && !paso.evidenciaResultado) pendientes.push('falta confirmar el resultado esperado');
      if (!paso.resultadoEsperado && posicion === pasos.length - 1) pendientes.push('falta definir el resultado final observable');
      return pendientes.map((pendiente) => `Paso ${posicion + 1}: ${pendiente}.`);
    });

    const pendientesEjecucion = [];
    const requisitos = [
      ['accesoQa', 'Falta acceso autorizado con el perfil indicado.'],
      ['datosQa', 'Faltan datos autorizados de QA para el caso.'],
    ];
    for (const [requisito, mensaje] of requisitos) {
      if (!estadosQa.includes(caso[requisito])) {
        throw new Error(`${campo}.${requisito} debe ser disponible, pendiente o no_aplica.`);
      }
      if (caso[requisito] === 'pendiente') pendientesEjecucion.push(mensaje);
    }

    return {
      titulo, perfil, alcance, columnasCsv, reutilizacion, pasos,
      automatizacion: pendientesAutomatizacion.length ? 'requiere_evidencia' : 'lista_para_implementar',
      pendientesAutomatizacion,
      pendientesEjecucion,
    };
  });
}

if (require.main === module) {
  try {
    if (process.argv.length !== 3) {
      throw new Error('Uso: npm run qa:preparar -- <archivo.json>');
    }
    const documento = JSON.parse(readFileSync(process.argv[2], 'utf8').replace(/^\uFEFF/, ''));
    const casos = prepararCasos(documento, resolve(__dirname, '..'));
    process.stdout.write(`${JSON.stringify({ casos }, null, 2)}\n`);
  } catch (error) {
    const mensaje = error instanceof SyntaxError ? 'El archivo debe contener JSON válido.' : error.message;
    process.stderr.write(`${mensaje}\n`);
    process.exitCode = 1;
  }
}

module.exports = { prepararCasos };
