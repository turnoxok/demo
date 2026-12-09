/* ───────────── Copias rápidas en la web de cada cliente nuevo ─────────────
 * Para que su web abra al instante sin esperar al servidor: su marca (tema-datos.json) y sus planes (planes-datos.json)
 * quedan copiados en su propio sitio. Solo para los clientes creados con «Pasar a cliente» desde ahora
 * (propiedad COPIAS:<id> = 'dueño/repo'); los clientes de antes no se tocan. Se actualizan solas cada hora, y solo
 * se sube algo cuando de verdad cambió. */
function copiasArmar_(id) {
  var t = demoLeer_(id); if (!t || !t.ok || !t.data) throw new Error('Sin marca');
  var tema = JSON.parse(JSON.stringify(t.data)); tema.id = id;
  var planes = null;
  if (rvUsar_(id)) {
    planes = configPublica_();
    tema.datos = tema.datos || {};
    ['direccion', 'mapsUrl', 'whatsapp'].forEach(function (k) { if (planes[k]) tema.datos[k] = planes[k]; });
    if (planes.whatsapp) tema.whatsapp = String(planes.whatsapp).replace(/\D/g, '');
  }
  return { 'tema-datos.json': JSON.stringify(tema), 'planes-datos.json': planes ? JSON.stringify(planes) : null };
}
function copiasMarcar_(id, dueno, repo) {
  PropertiesService.getScriptProperties().setProperty('COPIAS:' + id, dueno + '/' + repo);
  copiasProgramar_();
}
function copiasQuitar_(id) { var gp = PropertiesService.getScriptProperties(); gp.deleteProperty('COPIAS:' + id); gp.deleteProperty('COPIASH:' + id); }
function copiasProgramar_() {
  var ya = ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === 'copiasTodas'; });
  if (!ya) ScriptApp.newTrigger('copiasTodas').timeBased().everyHours(1).create();
}
/** Sube un archivo al sitio solo si cambió. */
function copiasSubir_(R, ruta, texto) {
  var g = gh_('GET', R + '/contents/' + ruta + '?ref=main'), sha = g.code === 200 && g.json ? g.json.sha : null;
  if (sha && g.json.content && Utilities.newBlob(Utilities.base64Decode(g.json.content.replace(/\n/g, ''))).getDataAsString() === texto) return false;
  var cu = { message: 'Datos al día (automático)', content: Utilities.base64Encode(Utilities.newBlob(texto).getBytes()), branch: 'main' }; if (sha) cu.sha = sha;
  var p = gh_('PUT', R + '/contents/' + ruta, cu); if (p.code !== 200 && p.code !== 201) throw new Error('No pude subir ' + ruta + ' (' + p.code + ')');
  return true;
}
function copiasCliente_(id) {
  var gp = PropertiesService.getScriptProperties(), dr = gp.getProperty('COPIAS:' + id); if (!dr) return false;
  var c = copiasArmar_(id), hs = Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, c['tema-datos.json'] + '|' + c['planes-datos.json']));
  if (gp.getProperty('COPIASH:' + id) === hs) return false;   // nada cambió desde la última vez
  var R = '/repos/' + dr;
  Object.keys(c).forEach(function (k) { if (c[k]) copiasSubir_(R, k, c[k]); });
  gp.setProperty('COPIASH:' + id, hs);
  return true;
}
/** Disparador (cada hora): actualiza las copias de los clientes marcados. Un cliente que falla no frena a los demás. */
function copiasTodas() {
  var lk = LockService.getScriptLock(); if (!lk.tryLock(5000)) return;
  try {
    var o = PropertiesService.getScriptProperties().getProperties();
    Object.keys(o).forEach(function (k) {
      if (k.indexOf('COPIAS:') !== 0) return;
      try { copiasCliente_(k.slice(7)); } catch (e) { console.warn('copias ' + k.slice(7) + ': ' + String(e.message || e).slice(0, 120)); }
    });
  } finally { lk.releaseLock(); }
}
