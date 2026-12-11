const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const { diagnosticar } = require('./diagnosticarQa.cjs');
const { prepararCasos } = require('./prepararCasosQa.cjs');

const salida = path.resolve(__dirname, '../test-results/qa-local');
const compilado = path.join(salida, 'compilado');
const { leerCasosEnvioDinero, rutaCsvEnvioDinero } = require(path.join(compilado, 'data/envioDinero.js'));
const { leerCasosRecargaBilletera, rutaCsvRecarga } = require(path.join(compilado, 'data/recargaBilletera.js'));
const { leerReciboEnvio, leerReciboRecarga } = require(path.join(compilado, 'data/recibos.js'));

test('prepara un caso con evidencia y separa los pendientes de QA', () => {
  const repositorio = path.resolve(__dirname, '..');
  const caso = {
    titulo: 'Consulta de un producto QA',
    perfil: 'Agente',
    alcance: 'Consulta',
    columnasCsv: ['TIPO_PAGO'],
    reutilizar: ['fixtures/pages.ts'],
    accesoQa: 'pendiente',
    datosQa: 'pendiente',
    pasos: [{
      accion: 'Consultar',
      evidencia: 'Codegen del caso QA',
      resultadoEsperado: 'Se muestra el resumen de consulta',
    }],
  };
  const [pendiente] = prepararCasos({ casos: [caso] }, repositorio);
  assert.deepEqual(pendiente.reutilizacion, [{ archivo: 'fixtures/pages.ts', disponibleEnEstaRama: true }]);
  assert.equal(pendiente.automatizacion, 'requiere_evidencia');
  assert.deepEqual(pendiente.pendientesAutomatizacion, ['Paso 1: falta confirmar el resultado esperado.']);

  caso.pasos[0].evidenciaResultado = 'Snapshot QA del resultado';
  const [preparado] = prepararCasos({ casos: [caso] }, repositorio);
  assert.equal(preparado.automatizacion, 'lista_para_implementar');
  assert.equal(preparado.pendientesEjecucion.length, 2);

  assert.throws(() => prepararCasos({ casos: [{ ...caso, reutilizar: ['../fuera.ts'] }] }, repositorio), /rutas relativas/);
  assert.throws(() => prepararCasos({ casos: [{ ...caso, columnasCsv: ['montos de prueba'] }] }, repositorio), /encabezados/);
});

test('agrupa fallos de tarjeta por nombre accesible y omite los valores del snapshot', (t) => {
  const directorio = fs.mkdtempSync(path.join(salida, 'diagnostico-'));
  const resumen = path.join(directorio, '.last-run.json');
  const casos = [];
  t.after(() => {
    for (const archivo of casos) {
      fs.unlinkSync(archivo);
      fs.rmdirSync(path.dirname(archivo));
    }
    fs.unlinkSync(resumen);
    fs.rmdirSync(directorio);
  });
  fs.writeFileSync(resumen, JSON.stringify({ status: 'failed' }));
  const crearContexto = (texto) => {
    const carpeta = fs.mkdtempSync(path.join(directorio, 'caso-'));
    const archivo = path.join(carpeta, 'error-context.md');
    fs.writeFileSync(archivo, texto);
    casos.push(archivo);
  };
  const nombres = [
    'Número de tarjeta de crédito o de préstamo Promerica',
    'Número de tarjeta de crédito LAFISE',
    'Número de tarjeta de crédito Davivienda',
  ];
  for (const nombre of [...nombres, nombres[0]]) {
    crearContexto(`# Error details
Locator: getByRole('textbox', { name: 'Número de tarjeta de crédito', exact: true })
    at BancosPage.consultar (C:\\proyecto\\pages\\BancosPage.ts:30:7)
# Page snapshot
  - textbox "${nombre}": DATO-PRIVADO-SINTETICO
`);
  }
  crearContexto('Error: resources/prueba.csv, fila 3: completa el monto.');
  crearContexto('Error: El portal solicitó un OTP.');
  crearContexto("Locator: getByRole('button', { name: 'Consultar' })");
  const resultado = diagnosticar(directorio);
  assert.equal(resultado.ejecucionPlaywright, 'failed');
  assert.equal(resultado.contextos, 7);
  assert.equal(resultado.grupos.length, 6);
  for (const [indice, nombre] of nombres.entries()) {
    const grupo = resultado.grupos.find(({ observado }) => observado === nombre);
    assert.equal(grupo?.estado, 'confirmado');
    assert.equal(grupo.ocurrencias, indice === 0 ? 2 : 1);
    assert.deepEqual(grupo.referencias, ['pages/BancosPage.ts:30']);
  }
  assert.ok(resultado.grupos.some(({ categoria }) => categoria === 'csv'));
  assert.ok(resultado.grupos.some(({ categoria }) => categoria === 'sesion_otp'));
  assert.ok(resultado.grupos.some(({ estado }) => estado === 'por_verificar'));
  assert.doesNotMatch(JSON.stringify(resultado), /DATO-PRIVADO-SINTETICO/);
});

function simularCsv(t, ruta, contenido) {
  const destino = path.join(compilado, ruta);
  const existe = fs.existsSync;
  const leer = fs.readFileSync;
  t.mock.method(fs, 'existsSync', (archivo) => archivo === destino || existe(archivo));
  t.mock.method(fs, 'readFileSync', (archivo, ...opciones) => archivo === destino ? contenido : leer(archivo, ...opciones));
}

test('envíos valida el cupón del CSV y conserva el DNI como texto', (t) => {
  simularCsv(t, rutaCsvEnvioDinero, [
    'DNI_REMITENTE,NOMBRE_REMITENTE,CELULAR_DESTINATARIO,MONTO,CUPON_COBRO',
    '001-02,"Persona, QA",+504 0000-0000,1.25,SÍ',
    '001-03,Otra Persona QA,0000-0000,2.00,NO',
    '001-04,Persona QA,0000-0000,1.25,DESCONOCIDO',
  ].join('\n'));
  const [conCupon, sinCupon, invalido] = leerCasosEnvioDinero();
  assert.deepEqual(conCupon.datos, { dni: '00102', nombre: 'Persona, QA', celular: '00000000', monto: '1.25', sinBilletera: true });
  assert.equal(sinCupon.datos.sinBilletera, false);
  assert.deepEqual(invalido, { fila: 4, error: 'CUPON_COBRO debe ser SI o NO.' });
});

test('recarga negativa valida el umbral por fila', (t) => {
  simularCsv(t, rutaCsvRecarga, 'DNI,CELULAR,MONTO\n00001,0000-0000,1000001\n00002,0000-0000,1000000');
  const [valido, invalido] = leerCasosRecargaBilletera();
  assert.equal(valido.datos.monto, '1000001');
  assert.equal(invalido.fila, 3);
  assert.match(invalido.error, /MONTO/);
});

test('los parsers leen campos y referencias de comprobantes sintéticos', () => {
  const inicio = 'N° Recibo R-101 Fecha y hora 01/02/2026 Agente de pago Agente TENGO Cliente Persona QA';
  const envio = leerReciboEnvio(`${inicio} Identidad 000-01 Recibe Receptor QA Celular 504 0000-0000 ID Transacción TX-202 Monto de pago L 1.25`);
  assert.deepEqual(envio, {
    numeroRecibo: 'R-101', fecha: '01/02/2026', agentePago: 'Agente TENGO', cliente: 'Persona QA',
    identidad: '00001', recibe: 'Receptor QA', celular: '50400000000', idTransaccion: 'TX-202', monto: 'L1.25',
  });
  const recarga = leerReciboRecarga(`${inicio} DNI 000-01 Celular 504 0000-0000 Monto de pago (HNL) L 1.25`);
  assert.equal(recarga.identidad, '00001');
  assert.equal(recarga.celular, '50400000000');
  assert.equal(recarga.monto, 'L1.25');
});

const bancosEnRama = fs.existsSync(path.join(__dirname, '../data/pagoTarjeta.ts'));
test('Bancos valida los campos de cada producto sin consultar el portal', { skip: bancosEnRama ? false : 'El flujo de Bancos no está integrado en esta rama.' }, (t) => {
  const { leerCasosPagoTarjeta, rutaCsvPagoTarjeta } = require(path.join(compilado, 'data/pagoTarjeta.js'));
  const encabezado = 'TARJETA,MONTO,BANCO,TIPO_PAGO,CREDITO,DOCUMENTO,PRESTAMO,TIPO_IDENTIFICACION,IDENTIFICACION,NOMBRE_PAGADOR,CLIENTE_UNICO,IDENTIDAD';
  const filas = [
    ['','','Banco Azteca','Préstamos (HNL)','','','','','','','00001',''],
    ['00002','','Banco Lafise','Tarjetas (HNL)','','00003','','','','','',''],
    ['00004','','Banco Lafise','Tarjetas (HNL)','','','','','','','',''],
  ];
  simularCsv(t, rutaCsvPagoTarjeta, [encabezado, ...filas.map((fila) => fila.join(','))].join('\n'));
  const [azteca, lafise, invalido] = leerCasosPagoTarjeta();
  assert.deepEqual(azteca.datos.campos, [{ campo: 'CLIENTE_UNICO', valor: '00001' }]);
  assert.deepEqual(lafise.datos.campos, [{ campo: 'TARJETA', valor: '00002' }, { campo: 'DOCUMENTO', valor: '00003' }]);
  assert.match(invalido.error, /DOCUMENTO/);
});
