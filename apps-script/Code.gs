// Pega este código en Extensiones > Apps Script de la hoja de cálculo.
// 1) Ejecuta configurar() una vez.  2) Implementar > Aplicación web (ejecutar como: yo, acceso: cualquier persona).
const MAX_PERSONAS = 6;
const TOPE_TOTAL = 130;
const MAX_ENVIOS_POR_MINUTO = 20;
const MAX_MENSAJES = 300;

function configurar() {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  const crear = (nombre, encabezados) => {
    const hoja = libro.getSheetByName(nombre) || libro.insertSheet(nombre);
    hoja.getRange(1, 1, 1, encabezados.length).setValues([encabezados]).setFontWeight('bold').setBackground('#d2d3ff');
    hoja.setFrozenRows(1);
    return hoja;
  };
  const conf = crear('Confirmaciones', ['Fecha', 'Nombre', 'Apellidos', 'Personas', 'Reconfirmado']);
  conf.getRange('E2:E500').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['Sí', 'No'], true).build());
  const muro = crear('Felicitaciones', ['Fecha', 'Nombre', 'Mensaje', 'Aprobado']);
  muro.getRange('D2:D500').insertCheckboxes();
  const res = crear('Resumen', ['Dato', 'Valor']);
  res.getRange('A2:B6').setValues([
    ['Registros', '=COUNTA(Confirmaciones!B2:B)'],
    ['Personas confirmadas', '=SUM(Confirmaciones!D2:D)'],
    ['Lugares disponibles', '=' + TOPE_TOTAL + '-SUM(Confirmaciones!D2:D)'],
    ['Personas reconfirmadas', '=SUMIF(Confirmaciones!E2:E,"Sí",Confirmaciones!D2:D)'],
    ['Personas que cancelaron', '=SUMIF(Confirmaciones!E2:E,"No",Confirmaciones!D2:D)'],
  ]);
  res.autoResizeColumns(1, 2);
}

function responder(objeto) {
  return ContentService.createTextOutput(JSON.stringify(objeto)).setMimeType(ContentService.MimeType.JSON);
}

// Evita que un texto se interprete como fórmula.
function limpiar(valor, largo) {
  let t = String(valor || '').replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, largo);
  if (/^[=+\-@]/.test(t)) t = t.replace(/^[=+\-@\s]+/, '');
  return t;
}

function normalizar(t) {
  return String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]/g, '');
}

function doGet(e) {
  if (!e || !e.parameter || e.parameter.accion !== 'muro') return responder({ ok: true });
  const filas = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Felicitaciones').getDataRange().getValues().slice(1);
  const mensajes = filas.filter((f) => f[3] === true).map((f) => ({ nombre: String(f[1]), mensaje: String(f[2]) }));
  return responder({ ok: true, mensajes: mensajes });
}

function doPost(e) {
  const candado = LockService.getScriptLock();
  try {
    if (!e || !e.postData || e.postData.contents.length > 2000) return responder({ ok: false, mensaje: 'Envío no válido.' });
    const d = JSON.parse(e.postData.contents);
    if (d.sitio || Number(d.segundos) < 3) return responder({ ok: false, mensaje: 'No pudimos procesar el envío. Intenta de nuevo en unos segundos.' });
    candado.waitLock(10000);

    const cache = CacheService.getScriptCache();
    const llave = 'envios-' + Math.floor(Date.now() / 60000);
    const envios = Number(cache.get(llave) || 0);
    if (envios >= MAX_ENVIOS_POR_MINUTO) return responder({ ok: false, mensaje: 'Hay muchos envíos. Intenta en un minuto.' });
    cache.put(llave, String(envios + 1), 120);

    const libro = SpreadsheetApp.getActiveSpreadsheet();
    if (d.tipo === 'mensaje') {
      const hoja = libro.getSheetByName('Felicitaciones');
      const nombre = limpiar(d.nombre, 60);
      const mensaje = limpiar(d.mensaje, 280);
      if (!nombre || !mensaje) return responder({ ok: false, mensaje: 'Escribe tu nombre y tu mensaje.' });
      const total = hoja.getRange('B2:B').getValues().filter((f) => f[0] !== '').length;
      if (total >= MAX_MENSAJES) return responder({ ok: false, mensaje: 'El muro ya está lleno.' });
      hoja.getRange(total + 2, 1, 1, 3).setValues([[new Date(), nombre, mensaje]]);
      return responder({ ok: true, mensaje: '¡Gracias! Tu felicitación aparecerá cuando sea aprobada.' });
    }

    if (d.tipo !== 'asistencia') return responder({ ok: false, mensaje: 'Envío no válido.' });
    const letras = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' .\-]{2,40}$/;
    const nombre = String(d.nombre || '').trim();
    const apellidos = String(d.apellidos || '').trim();
    const personas = Number(d.personas);
    if (!letras.test(nombre) || !letras.test(apellidos) || !normalizar(nombre) || !normalizar(apellidos)) {
      return responder({ ok: false, mensaje: 'Revisa tu nombre y apellidos (solo letras).' });
    }
    if (!Number.isInteger(personas) || personas < 1 || personas > MAX_PERSONAS) {
      return responder({ ok: false, mensaje: 'El número de personas debe ser de 1 a ' + MAX_PERSONAS + '.' });
    }
    const hoja = libro.getSheetByName('Confirmaciones');
    const filas = hoja.getDataRange().getValues().slice(1).filter((f) => f[1] !== '');
    const clave = normalizar(nombre + apellidos);
    if (filas.some((f) => normalizar(String(f[1]) + f[2]) === clave)) {
      return responder({ ok: false, mensaje: 'Ese nombre ya está registrado. Si necesitas cambiarlo, avisa a la familia.' });
    }
    const confirmadas = filas.reduce((s, f) => s + (Number(f[3]) || 0), 0);
    if (confirmadas + personas > TOPE_TOTAL) return responder({ ok: false, mensaje: 'Ya no hay lugares suficientes. Contacta a la familia.' });
    hoja.appendRow([new Date(), limpiar(nombre, 40), limpiar(apellidos, 40), personas]);
    return responder({ ok: true, mensaje: '¡Gracias! Tu asistencia quedó registrada.' });
  } catch (err) {
    console.error(err);
    return responder({ ok: false, mensaje: 'Algo falló. Intenta de nuevo.' });
  } finally {
    candado.releaseLock();
  }
}
