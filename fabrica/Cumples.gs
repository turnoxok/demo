/* ═══════ CUMPLES QUE VUELVEN · avisos por mail 90, 60 y 30 días antes del próximo cumple ═══════
   APAGADO para todos los clientes. Se prende por cliente desde su panel (interruptor) y solo ahí:
   - la pestaña «Cumples» de SU planilla guarda los 3 textos, las marcas de enviado (por reserva y aviso), las bajas y los ajustes del mail
     (la pestaña recién aparece cuando ese panel la usa: los demás clientes no la tienen);
   - la propiedad CUMPLES:<cliente> = '1' dice que el envío automático está prendido.
   El disparador diario (cumplesDiario) recorre SOLO los clientes con esa propiedad. Nunca manda dos veces el mismo aviso:
   marca cada envío en la planilla apenas sale, antes de pasar al siguiente.
   Fecha del cumple: el día de la fiesta reservada (igual que el panel). Si falta el mail, el nombre del chico o la fecha, se saltea. */
var CUMPLES_CAB = ['tipo', 'clave', 'valor', 'fecha', 'como'];
var CUMPLES_DIAS = [90, 60, 30];
var CUMPLES_CUPO_LIBRE = 15;   // mails del día que se dejan libres para las reservas: si quedan menos, sigue mañana
var CUMPLES_MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

function cumplesHoja_(crear) {
  var ss = SpreadsheetApp.openById(RV_CTX.sheetId), s = ss.getSheetByName('Cumples');
  if (!s && crear) {
    s = ss.insertSheet('Cumples'); s.getRange(1, 1, 1, CUMPLES_CAB.length).setValues([CUMPLES_CAB]); s.setFrozenRows(1);
    s.getRange(2, 1, Math.max(1, s.getMaxRows() - 1), CUMPLES_CAB.length).setNumberFormat('@');
  }
  return s;
}
function cumplesFilas_() {
  var s = cumplesHoja_(false); if (!s || s.getLastRow() < 2) return [];
  return s.getRange(2, 1, s.getLastRow() - 1, CUMPLES_CAB.length).getValues().map(function (r, i) {
    return { _row: i + 2, tipo: String(r[0]), clave: String(r[1]), valor: String(r[2]), fecha: r[3] instanceof Date ? r[3].toISOString() : String(r[3] || ''), como: String(r[4] || '') };
  }).filter(function (o) { return o.tipo; });
}
/** Guarda (o reemplaza) una fila tipo+clave. */
function cumplesPoner_(tipo, clave, valor, como, fecha) {
  var s = cumplesHoja_(true), f = cumplesFilas_().filter(function (o) { return o.tipo === tipo && o.clave === clave; })[0];
  var fila = [tipo, clave, valor == null ? '' : String(valor), fecha || new Date(ahora_()).toISOString(), como || ''];
  if (f) s.getRange(f._row, 1, 1, CUMPLES_CAB.length).setValues([fila]); else s.appendRow(fila);
}
function cumplesActivo_() { return PropertiesService.getScriptProperties().getProperty('CUMPLES:' + RV_CTX.id) === '1'; }
function cumplesEstado_() {
  var o = { textos: [null, null, null], env: {}, bajas: {}, ajustes: {} };
  cumplesFilas_().forEach(function (f) {
    if (f.tipo === 'texto') { var i = parseInt(f.clave, 10); try { if (i >= 0 && i < 3) o.textos[i] = JSON.parse(f.valor); } catch (e) {} }
    else if (f.tipo === 'enviado') o.env[f.clave] = { fecha: f.fecha, como: f.como || 'mail', a: f.valor };
    else if (f.tipo === 'baja') o.bajas[f.clave] = f.fecha;
    else if (f.tipo === 'ajuste') o.ajustes[f.clave] = f.valor;
  });
  o.activo = cumplesActivo_();
  return o;
}

/* ───── quiénes cumplen: misma cuenta que el panel ───── */
function cumplesCandidatos_() {
  var rs = leer_('Reservas'), hoy = hoy_(), DIA = 86400000;
  var hp = hoy.split('-').map(Number), H = Date.UTC(hp[0], hp[1] - 1, hp[2]);
  var vale = function (r) { return r.estado !== 'cancelada' && r.estado !== 'vencida'; };
  var tel = function (r) { return String(r.telefono || '').replace(/\D/g, ''); };
  var utc = function (f) { var p = String(f || '').split('-').map(Number); return Date.UTC(p[0], p[1] - 1, p[2]); };
  var porChico = {};
  rs.filter(function (r) { return vale(r) && /^\d{4}-\d{2}-\d{2}$/.test(String(r.fecha)) && r.fecha < hoy; }).forEach(function (r) {
    var nino = String(r.ninoNombre || '').trim(), k = tel(r) + '|' + (nino || r.nombre || '').toLowerCase();
    if (!porChico[k] || porChico[k].fecha < r.fecha) porChico[k] = r;
  });
  var out = [];
  Object.keys(porChico).forEach(function (k) {
    var r = porChico[k], p = r.fecha.split('-').map(Number), anio = hp[0], prox = Date.UTC(anio, p[1] - 1, p[2]);
    if (prox < H) { anio++; prox = Date.UTC(anio, p[1] - 1, p[2]); }
    if (new Date(prox).getUTCDate() !== p[2]) return;   // 29 de febrero en un año que no lo tiene: no se inventa la fecha
    var dias = Math.round((prox - H) / DIA), etapa = dias < 1 ? -1 : dias <= 30 ? 2 : dias <= 60 ? 1 : dias <= 90 ? 0 : -1;
    if (etapa < 0) return;
    var ya = rs.some(function (x) { return x !== r && vale(x) && tel(x) && tel(x) === tel(r) && /^\d{4}-\d{2}-\d{2}$/.test(String(x.fecha)) && Math.abs(utc(x.fecha) - prox) < 50 * DIA; });
    if (ya) return;   // ya reservó su próximo cumple
    var e0 = parseInt(r.ninoEdad, 10);
    out.push({ r: r, anio: anio, mes: p[1], dia: p[2], dias: dias, etapa: etapa, nino: String(r.ninoNombre || '').trim(), edad: e0 > 0 ? e0 + (anio - p[0]) : '',
      papa: String(r.nombre || '').trim().split(/\s+/)[0] || '', email: String(r.email || '').trim().toLowerCase(), clave: r.id + '|' + anio + '|' + etapa });
  });
  return out.sort(function (a, b) { return a.dias - b.dias; });
}

/* ───── el mail ───── */
function cumplesAjustes_(est) {
  var cfg = config_(), a = (est && est.ajustes) || {};
  var web = String(a.web || '').trim() || String(cfg.urlReservas || '').replace(/reservar\/?(\?.*)?$/, '');
  return { remitente: String(a.remitente || '').trim() || cfg.nombre || 'Tu salón', responderA: String(a.responderA || '').trim() || cfg.emailAdmin || '', web: web, whatsapp: String(cfg.whatsapp || '').replace(/\D/g, '') };
}
function cumplesLlenar_(t, c, aj) {
  return String(t || '').replace(/\{papa\}/g, c.papa).replace(/\{nino\}/g, c.nino).replace(/\{edad\}/g, c.edad ? '¡Cumple ' + c.edad + '! ' : '')
    .replace(/\{fecha\}/g, c.dia + ' de ' + CUMPLES_MESES[c.mes - 1]).replace(/\{salon\}/g, aj.remitente).replace(/Hola !/g, 'Hola!').replace(/ {2,}/g, ' ');
}
/** Asunto sin emojis ni signos de más (y sin todo en mayúsculas): ayuda a que no caiga en spam. */
function cumplesAsunto_(s) {
  s = String(s || '').replace(/[☀-➿️‍]|[\uD800-\uDBFF][\uDC00-\uDFFF]/g, '').replace(/[!¡?¿]+/g, '').replace(/\s{2,}/g, ' ').trim();
  if (s && s === s.toUpperCase() && /[A-ZÁÉÍÓÚÑ]{4}/.test(s)) s = s.charAt(0) + s.slice(1).toLowerCase();
  return s.slice(0, 120);
}
function cumplesFirma_(email) {
  var b = Utilities.computeHmacSha256Signature(RV_CTX.id + '|' + String(email).toLowerCase(), secreto_());
  return b.slice(0, 12).map(function (x) { return ((x < 0 ? x + 256 : x) + 256).toString(16).slice(1); }).join('');
}
function cumplesBajaUrl_(email) {
  var base = typeof EXEC_URL !== 'undefined' ? EXEC_URL : '';
  return base ? base + '?action=cumplesBaja&cl=' + encodeURIComponent(RV_CTX.id) + '&e=' + encodeURIComponent(email) + '&k=' + cumplesFirma_(email) : '';
}
function cumplesEsc_(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function cumplesMail_(c, t, aj) {
  var msg = cumplesLlenar_(t.texto, c, aj).trim(), asunto = cumplesAsunto_(cumplesLlenar_(t.asunto, c, aj)) || ('Se viene el cumple de ' + c.nino);
  var baja = cumplesBajaUrl_(c.email), wa = aj.whatsapp ? 'https://wa.me/' + aj.whatsapp : '';
  var body = msg + '\n\n' + (aj.web ? 'Mirá los combos y reservá tu fecha: ' + aj.web + '\n' : '') + (wa ? 'WhatsApp: ' + wa + '\n' : '') + '\n' + aj.remitente +
    (baja ? '\n\n--\nSi no querés recibir más estos avisos: ' + baja : '');
  var p = msg.split(/\n{2,}/).map(function (x) { return '<p style="margin:0 0 14px">' + cumplesEsc_(x).replace(/\n/g, '<br>') + '</p>'; }).join('');
  var html = '<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;color:#222;max-width:560px">' + p +
    (aj.web ? '<p style="margin:18px 0"><a href="' + cumplesEsc_(aj.web) + '" style="color:#1a5fb4;font-weight:bold">Mirá los combos y reservá tu fecha</a></p>' : '') +
    (wa ? '<p style="margin:0 0 14px">¿Dudas? Escribinos por <a href="' + cumplesEsc_(wa) + '" style="color:#1a5fb4">WhatsApp</a>.</p>' : '') +
    '<p style="margin:18px 0 0">' + cumplesEsc_(aj.remitente) + '</p>' +
    (baja ? '<p style="margin:28px 0 0;font-size:12px;color:#888">Te escribimos porque festejaron con nosotros. Si no querés recibir más estos avisos, <a href="' + cumplesEsc_(baja) + '" style="color:#888">tocá acá</a>.</p>' : '') + '</div>';
  var m = { to: c.email, subject: asunto, body: body, htmlBody: html, name: aj.remitente };
  if (aj.responderA) m.replyTo = aj.responderA;
  return m;
}

/* ───── envío diario (disparador) ───── */
function cumplesDiario() {
  var lock = LockService.getScriptLock(); if (!lock.tryLock(30000)) return;
  try {
    var pr = PropertiesService.getScriptProperties().getProperties();
    Object.keys(pr).filter(function (k) { return k.indexOf('CUMPLES:') === 0 && pr[k] === '1'; }).forEach(function (k) {
      try { if (rvUsar_(k.slice(8))) cumplesEnviarCliente_(); } catch (e) { console.error('cumples ' + k + ': ' + (e && e.stack || e)); }
    });
  } finally { lock.releaseLock(); }
}
/** Manda los avisos que tocan hoy a un cliente. Devuelve cuántos salieron. */
function cumplesEnviarCliente_() {
  var est = cumplesEstado_(); if (!est.activo || !est.textos.every(function (t) { return t && t.texto; })) return 0;
  var aj = cumplesAjustes_(est), n = 0, lista = cumplesCandidatos_();
  for (var i = 0; i < lista.length; i++) {
    var c = lista[i];
    if (est.env[c.clave] || !c.nino || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email) || est.bajas[c.email]) continue;
    if (MailApp.getRemainingDailyQuota() <= CUMPLES_CUPO_LIBRE) break;   // límite de Google: sigue mañana
    MailApp.sendEmail(cumplesMail_(c, est.textos[c.etapa], aj));
    cumplesPoner_('enviado', c.clave, c.email, 'solo'); SpreadsheetApp.flush(); est.env[c.clave] = 1; n++;
  }
  if (n) log_('sistema', 'cumples', n + ' aviso(s) enviados');
  return n;
}
/** Para crear el disparador una sola vez (se corre a mano desde el editor de Apps Script). */
function programarCumples() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'cumplesDiario') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('cumplesDiario').timeBased().everyDays(1).atHour(10).create();
  return true;
}

/* ───── baja: página simple ───── */
function cumplesBajaPagina_(p) {
  var ok = false, nombre = '';
  try {
    var em = String(p.e || '').trim().toLowerCase();
    if (rvUsar_(p.cl) && em && String(p.k || '') === cumplesFirma_(em)) { cumplesPoner_('baja', em, '', 'link'); ok = true; nombre = cumplesAjustes_(cumplesEstado_()).remitente; }
  } catch (e) {}
  var t = ok ? 'Listo: no te vamos a mandar más estos avisos.' : 'No pudimos procesar el pedido. Probá de nuevo desde el link del mail.';
  return HtmlService.createHtmlOutput('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><div style="font-family:Arial,sans-serif;max-width:480px;margin:60px auto;padding:0 20px;text-align:center;color:#222"><h2 style="font-size:20px">' + cumplesEsc_(t) + '</h2>' + (nombre ? '<p style="color:#666">' + cumplesEsc_(nombre) + '</p>' : '') + '</div>').setTitle('Avisos de cumpleaños');
}

/* ───── acciones del panel (solo la dueña) ───── */
ADMIN['admin.cumplesLeer'] = function () {
  var e = cumplesEstado_(), aj = cumplesAjustes_(e);
  return { textos: e.textos, env: e.env, activo: e.activo, bajas: Object.keys(e.bajas).length, ajustes: aj, hayHoja: !!cumplesHoja_(false) };
};
ADMIN['admin.cumplesGuardar'] = function (p, u) {
  var antes = cumplesEstado_();
  if (p.textos !== undefined) {
    if (!Array.isArray(p.textos) || p.textos.length !== 3) throw err_('DATO_INVALIDO', 'Faltan los 3 mensajes');
    p.textos.forEach(function (t, i) { var tx = txt_(t && t.texto, 3000); if (!tx) throw err_('DATO_INVALIDO', 'El mensaje ' + (i + 1) + ' está vacío'); cumplesPoner_('texto', String(i), JSON.stringify({ asunto: txt_(t && t.asunto, 150), texto: tx })); });
  }
  if (p.ajustes) ['remitente', 'responderA', 'web'].forEach(function (k) { if (p.ajustes[k] !== undefined) cumplesPoner_('ajuste', k, txt_(p.ajustes[k], 200)); });
  if (p.env && typeof p.env === 'object') Object.keys(p.env).slice(0, 1000).forEach(function (k) {   // marcas que había en el navegador (una vez)
    if (!/^[A-Za-z0-9_-]{1,40}\|\d{4}\|[0-2]$/.test(k) || antes.env[k]) return;
    var x = p.env[k] || {}, f = /^\d{4}-\d{2}-\d{2}$/.test(String(x.fecha || '')) ? x.fecha + 'T12:00:00.000Z' : '';
    cumplesPoner_('enviado', k, '', String(x.como || 'mail').slice(0, 20), f);
  });
  if (p.activo !== undefined) {
    var pr = PropertiesService.getScriptProperties();
    if (p.activo) {
      var est = cumplesEstado_(); if (!est.textos.every(function (t) { return t && t.texto; })) throw err_('DATO_INVALIDO', 'Primero guardá los 3 mensajes');
      pr.setProperty('CUMPLES:' + RV_CTX.id, '1');
    } else pr.deleteProperty('CUMPLES:' + RV_CTX.id);
    log_(u.email, 'cumples', p.activo ? 'envío automático prendido' : 'envío automático pausado');
  }
  return ADMIN['admin.cumplesLeer'](p, u);
};
ADMIN['admin.cumplesMarcar'] = function (p) {
  var k = String(p.clave || ''); if (!/^[A-Za-z0-9_-]{1,40}\|\d{4}\|[0-2]$/.test(k)) throw err_('DATO_INVALIDO', 'Aviso inválido');
  if (!cumplesEstado_().env[k]) cumplesPoner_('enviado', k, '', String(p.como || 'mail').slice(0, 20));
  return true;
};
ADMIN['admin.cumplesPrueba'] = function (p, u) {
  var est = cumplesEstado_(), aj = cumplesAjustes_(est), i = Math.max(0, Math.min(2, parseInt(p.aviso, 10) || 0)), t = est.textos[i];
  if (!t || !t.texto) throw err_('DATO_INVALIDO', 'Primero guardá los mensajes');
  var a = aj.responderA || u.email; if (!a) throw err_('DATO_INVALIDO', 'No hay un mail para mandar la prueba');
  if (MailApp.getRemainingDailyQuota() < 3) throw err_('SIN_CUOTA', 'Hoy ya no quedan mails disponibles. Probá mañana.');
  var d = new Date(ahora_() + CUMPLES_DIAS[i] * 86400000), c = { papa: 'Laura', nino: 'Martina', edad: 6, dia: Number(Utilities.formatDate(d, TZ, 'd')), mes: Number(Utilities.formatDate(d, TZ, 'M')), email: a };
  var m = cumplesMail_(c, t, aj); m.subject = '[Prueba] ' + m.subject;
  MailApp.sendEmail(m);
  return { a: a };
};
