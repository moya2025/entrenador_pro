/**
 * Puente de Entrenador Pro con tu cuenta de Google.
 * Vive en TU cuenta. Envía tus correos, guarda tu copia cifrada y te recuerda la agenda.
 *
 * 1. Pega este código en https://script.google.com (Proyecto nuevo).
 * 2. Ejecuta una vez la función «preparar» y acepta los permisos.
 * 3. Implementar > Nueva implementación > Aplicación web.
 *    Ejecutar como: yo. Quién tiene acceso: cualquier usuario.
 * 4. Copia la dirección que termina en /exec y pégala en la aplicación.
 *
 * Quien tenga la dirección Y la clave podría enviar correos en tu nombre: no las compartas.
 */
var CLAVE = 'PEGA_AQUI_LA_CLAVE';
var ARCHIVO = 'entrenador-pro.copia-cifrada';
var MAX_CORREOS = 60;

function preparar() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'recordar') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('recordar').timeBased().everyDays(1).atHour(8).create();
  MailApp.getRemainingDailyQuota();
  DriveApp.getRootFolder();
}

function doPost(e) {
  var r;
  try {
    var p = JSON.parse(e.postData.contents);
    if (CLAVE.length < 24 || !igual(String(p.clave || ''), CLAVE)) r = { error: 'clave' };
    else if (p.accion === 'hola') r = { ok: true, version: 1, cuota: MailApp.getRemainingDailyQuota() };
    else if (p.accion === 'enviar') r = enviar(p);
    else if (p.accion === 'guardar') r = guardar(p);
    else if (p.accion === 'traer') r = traer();
    else if (p.accion === 'agenda') r = agenda(p);
    else r = { error: 'accion' };
  } catch (x) { r = { error: 'fallo', detalle: String(x).slice(0, 200) }; }
  return ContentService.createTextOutput(JSON.stringify(r)).setMimeType(ContentService.MimeType.JSON);
}

// Compara siempre todos los caracteres.
function igual(a, b) { var d = a.length ^ b.length; for (var i = 0; i < b.length; i++) d |= (a.charCodeAt(i) || 0) ^ b.charCodeAt(i); return d === 0; }

function enviar(p) {
  var para = (p.para || []).filter(function (x) { return /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(x); });
  if (!para.length || para.length > MAX_CORREOS) return { error: 'destinatarios' };
  if (MailApp.getRemainingDailyQuota() < para.length + 1) return { error: 'cuota' };
  // El mismo envío no sale dos veces aunque la conexión falle y se repita.
  var c = CacheService.getScriptCache(); if (p.id && c.get('m' + p.id)) return { ok: true, repetido: true };
  if (p.id) c.put('m' + p.id, '1', 21600);
  var yo = Session.getEffectiveUser().getEmail();
  // Grupos de 40, siempre en copia oculta.
  for (var i = 0; i < para.length; i += 40) MailApp.sendEmail({ to: yo, bcc: para.slice(i, i + 40).join(','), subject: String(p.asunto || '').slice(0, 200), body: String(p.cuerpo || '').slice(0, 20000), name: String(p.nombre || '').slice(0, 80) || undefined });
  return { ok: true, n: para.length };
}

function archivo() { var f = DriveApp.getFilesByName(ARCHIVO); return f.hasNext() ? f.next() : null; }
function guardar(p) {
  var c = LockService.getScriptLock(); c.waitLock(15000);
  try {
    var q = PropertiesService.getScriptProperties(), rev = Number(q.getProperty('rev') || 0);
    if (Number(p.base) !== rev) return { error: 'conflicto', rev: rev };
    var f = archivo(); if (f) f.setContent(String(p.datos)); else DriveApp.createFile(ARCHIVO, String(p.datos), 'text/plain');
    q.setProperty('rev', String(rev + 1)); q.setProperty('cuando', new Date().toISOString());
    return { ok: true, rev: rev + 1 };
  } finally { c.releaseLock(); }
}
function traer() {
  var q = PropertiesService.getScriptProperties(), f = archivo();
  return { ok: true, rev: f ? Number(q.getProperty('rev') || 0) : 0, cuando: q.getProperty('cuando') || '', datos: f ? f.getBlob().getDataAsString() : '' };
}

function agenda(p) { PropertiesService.getScriptProperties().setProperty('agenda', JSON.stringify((p.lista || []).slice(0, 40)).slice(0, 8500)); return { ok: true }; }
function recordar() {
  var xs = JSON.parse(PropertiesService.getScriptProperties().getProperty('agenda') || '[]'), z = Session.getScriptTimeZone();
  var hoy = Utilities.formatDate(new Date(), z, 'yyyy-MM-dd'), man = Utilities.formatDate(new Date(Date.now() + 864e5), z, 'yyyy-MM-dd');
  var t = xs.filter(function (x) { return x.f === hoy || x.f === man; }).map(function (x) { return (x.f === hoy ? 'Hoy' : 'Mañana') + (x.h ? ', ' + x.h : '') + ': ' + x.t; });
  if (t.length) MailApp.sendEmail(Session.getEffectiveUser().getEmail(), 'Entrenador Pro: ' + t[0], t.join('\n') + '\n\nhttps://moya2025.github.io/entrenador_pro/');
}
