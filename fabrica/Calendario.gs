/* ═══════ GOOGLE CALENDAR DE LA DUEÑA · copia las reservas a su calendario ═══════
   APAGADO para todos los clientes. Se prende por cliente desde su panel (Ajustes → Google Calendar) y solo ahí:
   - la propiedad CAL:<cliente> guarda el calendario (el Gmail de la dueña o el id del calendario). Si no está, no se hace nada;
   - la propiedad CALR:<cliente> guarda el resultado de la última pasada (para mostrarlo en el panel).
   La dueña comparte su calendario con la cuenta de la fábrica con permiso «Hacer cambios en los eventos».
   Qué copia: los cumples (Reservas) y las hs de juego (JuegoReservas) pendientes, confirmados o saldados, desde ayer
   hasta 13 meses adelante. Cada evento lleva la marca «tw» = R:<id> o J:<id> y «twf» = firma de lo que muestra:
   si la reserva cambia, el evento se corrige; si se cancela o vence, el evento se borra. Nunca toca eventos sin la marca
   (los que la dueña carga a mano quedan como están).
   Disparador cada 10 minutos (calendarioTodos): recorre SOLO los clientes con CAL:<cliente>. Se instala solo la primera vez
   que alguien lo prende desde el panel; también se puede instalar a mano con autorizarCalendario(). */
var CAL_DIAS_ATRAS = 1, CAL_DIAS_ADELANTE = 400, CAL_MAX_CAMBIOS = 300;

function calId_() { return String(PropertiesService.getScriptProperties().getProperty('CAL:' + RV_CTX.id) || ''); }
function calCuenta_() { try { return Session.getEffectiveUser().getEmail() || ''; } catch (e) { return ''; } }
function calAbrir_(id) {
  var c = null;
  try { c = CalendarApp.getCalendarById(id); } catch (e) { c = null; }
  if (!c) {
    try { CalendarApp.subscribeToCalendar(id, { hidden: true, selected: false }); c = CalendarApp.getCalendarById(id); } catch (e) { c = null; }
  }
  if (!c) throw err_('SIN_ACCESO', 'No puedo entrar a ese calendario. Compartilo con ' + (calCuenta_() || 'la cuenta del sistema') + ' con el permiso «Hacer cambios en los eventos» y volvé a probar.');
  return c;
}
function calHora_(f, h) { return new Date(inicioMs_(f, /^\d{1,2}:\d{2}$/.test(String(h || '')) ? (String(h).length === 4 ? '0' + h : h) : '12:00')); }
function calPlata_(n) { return '$' + Math.round(Number(n) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }

/** Lo que tiene que haber en el calendario: { 'R:id': {titulo, ini, fin, desc, color} } */
function calDeseados_() {
  var hoy = hoy_(), d0 = sumarDias_(hoy, -CAL_DIAS_ATRAS), d1 = sumarDias_(hoy, CAL_DIAS_ADELANTE), out = {};
  var sal = {}; leerOpc_('Salones').forEach(function (s) { sal[s.id] = s.nombre; });
  var cfg = config_(), panel = String(cfg.urlReservas || '').replace(/reservar\/?(\?.*)?$/, '') + 'panel/';
  var vale = function (r) { return OCUPAN[r.estado] && /^\d{4}-\d{2}-\d{2}$/.test(String(r.fecha)) && r.fecha >= d0 && r.fecha <= d1; };
  var tel = function (t) { var n = String(t || '').replace(/\D/g, ''); return n ? String(t) + ' · https://wa.me/' + (n.length <= 10 ? '549' + n : n) : ''; };
  var tramo = function (r) { var a = calHora_(r.fecha, r.inicio), b = calHora_(r.fecha, r.fin || r.inicio); if (b <= a) b = new Date(b.getTime() + (r.fin ? 86400000 : 7200000)); return [a, b]; };
  var linea = function (k, v) { return v === '' || v == null ? '' : k + ': ' + v; };
  leerOpc_('Reservas').filter(vale).forEach(function (r) {
    var t = tramo(r), s = sal[r.salonId] || '', nino = String(r.ninoNombre || '').trim(), pend = r.estado === 'pendiente';
    var quien = nino ? 'Cumple de ' + nino + (r.ninoEdad ? ' (' + r.ninoEdad + ')' : '') : String(r.nombre || 'Reserva');
    out['R:' + r.id] = {
      titulo: (pend ? '⏳ ' : '🎂 ') + quien + (s ? ' · ' + s : ''),
      ini: t[0], fin: t[1], color: pend ? CalendarApp.EventColor.YELLOW : CalendarApp.EventColor.GREEN,
      desc: [pend ? 'PENDIENTE DE PAGO' + (r.venceEn ? ' (se libera el ' + Utilities.formatDate(new Date(r.venceEn), TZ, 'dd/MM HH:mm') + ')' : '') : (r.estado === 'saldada' ? 'Confirmada y paga' : 'Confirmada'),
        linea('Código', r.codigo), linea('Salón', s), linea('Combo', r.plan), linea('Reservó', r.nombre), linea('Teléfono', tel(r.telefono)), linea('Mail', r.email),
        (Number(r.ninosExtra) || Number(r.adultosExtra)) ? 'Invitados extra: ' + (Number(r.ninosExtra) || 0) + ' niños y ' + (Number(r.adultosExtra) || 0) + ' adultos' : '',
        linea('Total', calPlata_(r.total)), linea('Pagado', calPlata_(r.pagado)), Number(r.saldo) > 0 ? 'Falta cobrar: ' + calPlata_(r.saldo) : '',
        linea('Nota', r.nota)].filter(Boolean).join('\n') + '\n\nPanel: ' + panel
    };
  });
  leerOpc_('JuegoReservas').filter(vale).forEach(function (r) {
    var t = tramo(r), s = sal[r.salonId] || '', pend = r.estado === 'pendiente';
    out['J:' + r.id] = {
      titulo: (pend ? '⏳ ' : '🛝 ') + 'Hs de juego · ' + String(r.nombre || '') + ' · ' + (Number(r.chicos) || 0) + ' niños' + (s ? ' · ' + s : ''),
      ini: t[0], fin: t[1], color: pend ? CalendarApp.EventColor.YELLOW : CalendarApp.EventColor.CYAN,
      desc: [pend ? 'PENDIENTE DE PAGO' : 'Confirmada', linea('Código', r.codigo), linea('Salón', s), linea('Teléfono', tel(r.telefono)), linea('Mail', r.email),
        'Niños: ' + (Number(r.chicos) || 0) + ' · Adultos: ' + (Number(r.adultos) || 0), linea('Total', calPlata_(r.total)), linea('Pagado', calPlata_(r.pagado))].filter(Boolean).join('\n') + '\n\nPanel: ' + panel
    };
  });
  return out;
}
function calFirma_(e) { return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, [e.titulo, e.ini.getTime(), e.fin.getTime(), e.desc, e.color].join('|'), Utilities.Charset.UTF_8)); }

/** Deja el calendario igual a las reservas. Devuelve {creados, cambiados, borrados}. */
function calSincronizar_() {
  var id = calId_(); if (!id) return null;
  var cal = calAbrir_(id), hoy = hoy_(), quiero = calDeseados_(), n = { creados: 0, cambiados: 0, borrados: 0 }, hechos = 0;
  var desde = calHora_(sumarDias_(hoy, -CAL_DIAS_ATRAS - 1), '00:00'), hasta = calHora_(sumarDias_(hoy, CAL_DIAS_ADELANTE + 2), '00:00');
  var hay = {};
  cal.getEvents(desde, hasta).forEach(function (ev) {
    var k = ev.getTag('tw'); if (!k || !/^[RJ]:/.test(k)) return;   // solo los que puso el sistema
    if (hay[k]) { try { ev.deleteEvent(); n.borrados++; } catch (e) {} return; }   // repetido
    hay[k] = ev;
  });
  Object.keys(hay).forEach(function (k) {
    if (quiero[k] || hechos >= CAL_MAX_CAMBIOS) return;
    try { hay[k].deleteEvent(); n.borrados++; hechos++; } catch (e) {}
  });
  Object.keys(quiero).forEach(function (k) {
    if (hechos >= CAL_MAX_CAMBIOS) return;
    var e = quiero[k], f = calFirma_(e), ev = hay[k];
    if (ev && ev.getTag('twf') === f) return;
    if (ev) { ev.setTitle(e.titulo); ev.setTime(e.ini, e.fin); ev.setDescription(e.desc); ev.setColor(e.color); n.cambiados++; }
    else { ev = cal.createEvent(e.titulo, e.ini, e.fin, { description: e.desc }); ev.setColor(e.color); ev.setTag('tw', k); n.creados++; }
    ev.setTag('twf', f); hechos++;
  });
  return n;
}
function calGuardarResultado_(o) { try { PropertiesService.getScriptProperties().setProperty('CALR:' + RV_CTX.id, JSON.stringify(o)); } catch (e) {} }
function calCorrer_() {
  var r = { fecha: new Date(ahora_()).toISOString() };
  try { var n = calSincronizar_(); if (!n) return null; r.creados = n.creados; r.cambiados = n.cambiados; r.borrados = n.borrados; }
  catch (e) { r.error = String(e && e.message || e).slice(0, 300); }
  calGuardarResultado_(r);
  return r;
}

/* ───── disparador (cada 10 minutos) ───── */
function calendarioTodos() {
  var lock = LockService.getScriptLock(); if (!lock.tryLock(20000)) return;
  try {
    var pr = PropertiesService.getScriptProperties().getProperties();
    Object.keys(pr).filter(function (k) { return k.indexOf('CAL:') === 0 && pr[k]; }).forEach(function (k) {
      try { if (rvUsar_(k.slice(4))) calCorrer_(); } catch (e) { console.error('calendario ' + k + ': ' + (e && e.stack || e)); }
    });
  } finally { lock.releaseLock(); }
}
function calInstalarDisparador_() {
  if (ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === 'calendarioTodos'; })) return false;
  ScriptApp.newTrigger('calendarioTodos').timeBased().everyMinutes(10).create();
  return true;
}
/** Correr UNA vez a mano desde el editor de Apps Script después de implementar: pide el permiso de Google Calendar e instala el disparador. */
function autorizarCalendario() { CalendarApp.getDefaultCalendar(); calInstalarDisparador_(); return 'Listo: permiso de Calendar dado y disparador instalado.'; }

/* ───── acciones del panel (solo la dueña) ───── */
ADMIN['admin.calLeer'] = function () {
  var r = null; try { r = JSON.parse(PropertiesService.getScriptProperties().getProperty('CALR:' + RV_CTX.id) || 'null'); } catch (e) {}
  var id = calId_();
  return { activo: !!id, calendario: id, cuenta: calCuenta_(), ultimo: id ? r : null };
};
ADMIN['admin.calGuardar'] = function (p, u) {
  var pr = PropertiesService.getScriptProperties();
  if (!p.activo) {
    pr.deleteProperty('CAL:' + RV_CTX.id); pr.deleteProperty('CALR:' + RV_CTX.id);
    log_(u.email, 'calendario', 'apagado (los eventos ya creados quedan en el calendario)');
    return ADMIN['admin.calLeer'](p, u);
  }
  var id = txt_(p.calendario, 200).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(id)) throw err_('DATO_INVALIDO', 'Poné el Gmail del calendario (por ejemplo nombre@gmail.com)');
  calAbrir_(id);   // si no está compartido, avisa acá y no se prende
  pr.setProperty('CAL:' + RV_CTX.id, id);
  try { calInstalarDisparador_(); } catch (e) {}
  log_(u.email, 'calendario', 'prendido: ' + id);
  calCorrer_();
  return ADMIN['admin.calLeer'](p, u);
};
ADMIN['admin.calSincronizar'] = function (p, u) {
  if (!calId_()) throw err_('DATO_INVALIDO', 'Primero conectá el calendario');
  var lock = LockService.getScriptLock(); if (!lock.tryLock(20000)) throw err_('OCUPADO', 'Se está actualizando. Probá en un minuto.');
  try { calCorrer_(); } finally { lock.releaseLock(); }
  return ADMIN['admin.calLeer'](p, u);
};