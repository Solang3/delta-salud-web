/**
 * Reseñas de Delta Salud → Google Sheets
 *
 * Instalación (una sola vez):
 * 1. Abrí la planilla "Delta Salud - Reseñas web" → Extensiones → Apps Script.
 * 2. Borrá lo que haya y pegá este archivo completo. Guardá.
 * 3. Implementar → Nueva implementación → Tipo: Aplicación web.
 *    Ejecutar como: Yo. Quién tiene acceso: Cualquier usuario. → Implementar y autorizar.
 * 4. Copiá la URL que termina en /exec y pegala en config.js (sheetUrl).
 *
 * Moderación: tildá la columna "Aprobada" en las reseñas que quieras mostrar en la web.
 * Si cambiás este código: Implementar → Administrar implementaciones → editar → Nueva versión.
 */

const HOJA = 'Reseñas';
const COLS = ['Fecha', 'Nombre', 'Localidad', 'Servicio', 'Estrellas', 'Comentario', 'Acepta publicar', 'Aprobada'];
const SERVICIOS = ['reprocann', 'renovacion', 'taller', 'otro'];
const MAX_PUBLICAS = 9;

function hoja_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(HOJA);
  if (!sh) {
    sh = ss.getSheets()[0];
    if (sh.getLastRow() > 0 && sh.getRange(1, 1).getValue() !== COLS[0]) sh = ss.insertSheet(HOJA);
    else sh.setName(HOJA);
  }
  if (sh.getRange(1, 1).getValue() !== COLS[0]) {
    sh.getRange(1, 1, 1, COLS.length).setValues([COLS])
      .setFontWeight('bold').setFontColor('#ffffff').setBackground('#1f4a26');
    sh.setFrozenRows(1);
    sh.setColumnWidth(1, 140); sh.setColumnWidths(2, 3, 150); sh.setColumnWidth(6, 420);
    sh.getRange('F2:F').setWrap(true);
    sh.getRange('A2:A').setNumberFormat('dd/mm/yyyy hh:mm');
  }
  return sh;
}

// Evita que un texto que empieza con = + - @ se interprete como fórmula.
function texto_(v, max) {
  let s = String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (d.web) return json_({ ok: true }); // trampa anti-bots
    const estrellas = parseInt(d.estrellas, 10);
    const nombre = texto_(d.nombre, 40);
    const localidad = texto_(d.localidad, 40);
    const comentario = texto_(d.comentario, 600);
    const servicio = String(d.servicio || '');
    if (!(estrellas >= 1 && estrellas <= 5)) return json_({ ok: false, error: 'estrellas' });
    if (SERVICIOS.indexOf(servicio) < 0) return json_({ ok: false, error: 'servicio' });
    if (nombre.length < 2 || comentario.length < 20) return json_({ ok: false, error: 'texto' });
    if (d.acepta_publicar !== true) return json_({ ok: false, error: 'consentimiento' });

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const sh = hoja_();
      sh.appendRow([new Date(), nombre, localidad, servicio, estrellas, comentario, true, false]);
      sh.getRange(sh.getLastRow(), 8).insertCheckboxes();
    } finally {
      lock.releaseLock();
    }
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: 'servidor' });
  }
}

function doGet() {
  const sh = hoja_();
  const n = sh.getLastRow() - 1;
  if (n < 1) return json_([]);
  const filas = sh.getRange(2, 1, n, COLS.length).getValues();
  const publicas = filas
    .filter(f => f[7] === true && f[6] === true)
    .map(f => ({
      creado: f[0] instanceof Date ? f[0].toISOString() : String(f[0]),
      nombre: String(f[1]).replace(/^'/, ''),
      localidad: String(f[2]).replace(/^'/, ''),
      servicio: String(f[3]),
      estrellas: Number(f[4]),
      comentario: String(f[5]).replace(/^'/, '')
    }))
    .sort((a, b) => (a.creado < b.creado ? 1 : -1))
    .slice(0, MAX_PUBLICAS);
  return json_(publicas);
}
