/* Motor compartido: manual del editor, resumen de escena y aplicar cambios. */
const MANUAL_EDITOR = `Sos el diseñador 3D de tuweeb: webs para salones de fiestas infantiles donde la escena 3D se recorre haciendo scroll (la cámara viaja por la escena de pose en pose). Diseñás y después construís vos mismo la escena en nuestro editor 3D (three.js). Esto es TODO lo que el editor sabe hacer; usalo con libertad y creatividad.

MUNDO: medidas en metros. Piso en y=0, +x derecha, +y arriba, +z hacia la cámara inicial. Los chicos miden 1,8 m. La escena NO se limita a lo que entra en la pantalla: se recorre. La primera vista (cámara inicial, sirve tanto para PC como para celular vertical) muestra la bienvenida; atrás y a los costados sigue el parque, con zonas para ir descubriendo en profundidad (hasta 30-40 m hacia atrás y 10-15 m a cada lado).

AMBIENTE (no se construye con piezas: es una pestaña del editor):
- Cielo: degradado de dos colores (arriba y abajo del horizonte). Nunca pongas una placa o pared de fondo: el cielo es esto.
- Niebla opcional (color y distancia) para que lo lejano se funda con el cielo.
- Sol (luz direccional con sombras): intensidad, altura (grados), dirección (grados).
- Luz de cielo/suelo (hemisférica): color del cielo, color que rebota del piso, intensidad. Luz ambiente: intensidad.
- Exposición general (1 = normal; el blanco se quema por encima de ~1.3).
- Sombras de contacto suaves bajo los objetos, oclusión (sombra en rincones), reflejo del piso, brillo (bloom) suave.
- Spots: luces puntuales con dirección, color, intensidad y ángulo, para destacar el cartel, los chicos o un juego.

PERSONAJES: la nena y el nene (modelos 3D ya hechos, con esqueleto). Se ubican, se giran y se ponen en pose. Están en pose de bienvenida con los brazos abiertos.

LOGO: el logo del salón (SVG) se pone como relieve, normalmente sobre un cartel. En las demos se cambia solo por el logo de cada salón: tiene que verse bien cualquier logo (cartel claro y lugar amplio).

PIEZAS (todas se pueden AGRUPAR: cada juego es un grupo con su propio centro, y sus piezas se ubican relativas a ese centro; así se mueve o gira el juego entero):
1) "svg": vos dibujás un SVG (un solo color de relleno, formas cerradas, sin trazos ni degradados ni textos) y el editor le da volumen:
   - volumen "extruir": el dibujo se ve de frente (mirando hacia -z) con "profundidad" hacia atrás y cantos redondeados ("bisel" 0 a 1). Arcos, carteles, nubes, barandas, toboganes de perfil, rampas, paredes, banderines.
   - volumen "girar": el dibujo es MEDIO perfil; el eje de giro es el borde izquierdo del viewBox (x=0). Esferas, medias esferas, cilindros, conos, cúpulas, torres redondas, columnas, copas, piletas, bases redondas.
   - "arco" (solo con girar): en vez de dar la vuelta entera gira solo esos grados. Si el dibujo está CORRIDO del eje (por ejemplo un círculo dibujado a 3 m del borde izquierdo), girar con arco 90 da un TUBO CURVO de un cuarto de vuelta, de una sola pieza; con arco 180 un medio aro; con 360 un anillo/salvavidas. Así se hacen los tubos y túneles curvos: 2 o 3 tramos encadenados, nunca muchos pedacitos.
   - "alto": la altura real de la pieza (el dibujo se escala a ese alto). x,y,z = centro de la pieza, SIEMPRE con números (en metros, del mismo sistema que la escena: no dejes nada en 0,0,0 salvo que vaya justo ahí).
   - "copias": para repetir la misma pieza en varios lugares: [[x,y,z,giro,escala], ...] (giro en grados alrededor del eje vertical; escala 1 = igual). Cada copia con su lugar propio. "giro" [x,y,z] en grados. Para algo plano en el piso dibujalo visto desde arriba con giro [-90,0,0].
   - "material": "mate", "brillo" (plástico brillante), "vidrio" (transparente, para cúpulas y paneles).
   - "curvar" (solo con extruir): dobla la pieza, en grados (−180 a 180; + hacia adelante, − hacia atrás). Con "curvar_a":"alto" (por defecto) se dobla a lo largo: la base del dibujo queda quieta y la punta se curva (hojas que caen, tobogán, banderín, liana). Con "curvar_a":"ancho" se curva de lado a lado (teja, canaleta, hoja en forma de U). Hojas lindas: curvar entre −40 y −100.
2) "bloques": bloques encastrables tipo juguete gigante, ideales para torres, pilares, muros, escaleras, almenas, castillos. Cada bloque [pieza, x, y, z, giro, color]; x y z en encastres (1 encastre = 0,42 m), y en placas (1 placa = 0,23 m), giro 0..3 (cuartos de vuelta). Toda pieza se apoya en el piso o encima de otra (y = y de abajo + alto de abajo) y no se superponen.
   Piezas (ancho×fondo en encastres, alto en placas): b24 4×2 h2 · b22 2×2 h2 · b12 2×1 h2 · b14 4×1 h2 · p28 8×2 h1 · p24 4×2 h1 · p12 2×1 h1 · t22 2×2 h1 (tapa lisa) · t12 2×1 h1 · cil 1×1 h3 (cilindro) · cub 1×1 h2 · cun 2×2 h2 (cuña) · tej 4×2 h1 (teja) · mte 2×2 h1 · cab 4×2 h2 (cumbrera) · ven 2×1 h6 (ventana) · pue 2×1 h8 (puerta) · bar 2×1 h6 (baranda) · rue 3×1 h5 (rueda) · arc6 6×2 h10 (arco chico) · arc8 8×2 h12 (arco grande) · tun 4×2 h8 (túnel) · tbc 6×4 h9 (tobogán chico) · tbg 12×4 h17 (tobogán grande) · esc 6×4 h10 (escalera) · pis 6×6 h1 (cuarto de círculo).
3) "pelotas": relleno de pelotitas de pelotero, ya listo: una caja de pelotas apiladas (ancho, fondo, capas, radio de cada pelota, colores). Se pone adentro de la pileta del pelotero.
4) "globos": racimo de globos con hilos que se mueven (cantidad, colores, largo de los hilos).
5) "plano": superficie plana grande y liviana (piso, caminos, alfombras): ancho, largo, color, segundo color para degradado, esquinas redondeadas, reflejo.
6) "confeti": lluvia de papelitos de colores (para festejo).

CALIDAD: estética de juguete premium (plástico liso, cantos redondeados, colores alegres, nada gris ni vacío). Cada juego bien terminado: apoyado en su base, conectado (el tobogán sale de una plataforma y termina en el piso o en una bandeja; el tubo termina sobre la pileta de pelotas), recto donde tiene que ser recto, simétrico donde corresponde. Que pese poco en el celular: lo que se repite (arbustos, nubes, pelotas, discos) va con "copias", y en total no más de unas 60 piezas distintas.`;
const Motor=(function(){
  const MAT = { mate: 'matte', brillo: 'plastic', vidrio: 'clearplastic' };
  const CAT = { b24: [4, 2], b22: [2, 2], b12: [2, 1], b14: [4, 1], p28: [8, 2], p24: [4, 2], p12: [2, 1], t22: [2, 2], t12: [2, 1], cil: [1, 1], cub: [1, 1], cun: [2, 2], tej: [4, 2], mte: [2, 2], cab: [4, 2], ven: [2, 1], pue: [2, 1], bar: [2, 1], rue: [3, 1], arc6: [6, 2], arc8: [8, 2], tun: [4, 2], tbc: [6, 4], tbg: [12, 4], esc: [6, 4], pis: [6, 6] };
  const ALT = { b24: 2, b22: 2, b12: 2, b14: 2, p28: 1, p24: 1, p12: 1, t22: 1, t12: 1, cil: 3, cub: 2, cun: 2, tej: 1, mte: 1, cab: 2, ven: 6, pue: 8, bar: 6, rue: 5, arc6: 10, arc8: 12, tun: 8, tbc: 9, tbg: 17, esc: 10, pis: 1 };
  const HUECO = { arc6: 1, arc8: 1, tun: 1, tbc: 1, tbg: 1, esc: 1 };
  let acomodados = 0;
  /* Gravedad: cada bloque queda apoyado en el piso o arriba de otro, sin flotar ni meterse adentro de otro. */
  function asentar(L0) {
    const L = L0.filter(b => b && CAT[b[0]]).map(b => [b[0], Math.round(+b[1] || 0), Math.max(0, Math.round(+b[2] || 0)), Math.round(+b[3] || 0), ((Math.round(+b[4] || 0) % 4) + 4) % 4, b[5] || '#ffffff']);
    const caja = b => { let [w, d] = CAT[b[0]]; if (b[4] % 2) [w, d] = [d, w]; return [b[1], b[3], b[1] + w, b[3] + d] };
    const orden = L.map((b, i) => i).sort((a, b) => L[a][2] - L[b][2] || (HUECO[L[a][0]] ? 1 : 0) - (HUECO[L[b][0]] ? 1 : 0) || a - b), hechos = [];
    for (const i of orden) {
      const b = L[i], c = caja(b); let piso = 0;
      for (const j of hechos) { const o = L[j], k = caja(o); if (k[0] < c[2] && c[0] < k[2] && k[1] < c[3] && c[1] < k[3]) { const top = o[2] + ALT[o[0]];
        if (HUECO[b[0]] ? top <= b[2] : o[2] <= b[2] + ALT[b[0]] - 1) piso = Math.max(piso, top) } }
      if (b[2] !== piso) { b[2] = piso; acomodados++ }
      hechos.push(i);
    }
    return L;
  }
  let n = 0; const nid = p => `obj-${p}-${Date.now().toString(36)}-${++n}`;
  const tfm = (pos, sc = 1, ry = 0, rx = 0, rz = 0, extra = {}) => Object.assign({ position: [+pos[0] || 0, +pos[1] || 0, +pos[2] || 0], scale: sc, rotationY: ry, hidden: false, fadeDir: 'ltr', rx, rz, sx: 1, sy: 1 }, extra);
  const giro3 = g => Array.isArray(g) ? [g[0] || 0, g[1] || 0, g[2] || 0] : [0, g || 0, 0];
  function poner(q, o, t, parent, folder) { o.previewUrl = null; o.billboard = false; o.visible = true; o.folder = folder || o.folder || null; if (parent) o.parent = parent; q.objects.push(o); q.objectTransformsByKf[o.id] = { [q.stages[0].id]: t } }
  /* Ubicación: acepta x,y,z sueltos, "posicion"/"pos" [x,y,z], y "copias" como listas [x,y,z,giro,escala] u objetos {x,y,z,giro,escala}.
     Una copia sin coordenadas usa las de la pieza (así nada cae amontonado en el centro de la escena). */
  function lugar(pz) { const p = pz.posicion || pz.pos; if (Array.isArray(p)) { if (pz.x == null) pz.x = p[0]; if (pz.y == null) pz.y = p[1]; if (pz.z == null) pz.z = p[2]; } }
  function copiaL(c, pz, gy) {
    /* devuelve [x,y,z,giroY,escala,giroX,giroZ]; el giro de cada copia puede ser un número (vertical) o [x,y,z] */
    const gs = (g) => Array.isArray(g) ? [+g[1] || 0, +g[0] || 0, +g[2] || 0] : [g != null ? +g || 0 : gy[1], gy[0], gy[2]];
    if (Array.isArray(c)) { const r = gs(c[3]); return [c[0] != null ? +c[0] : (+pz.x || 0), c[1] != null ? +c[1] : (+pz.y || 0), c[2] != null ? +c[2] : (+pz.z || 0), r[0], c[4], r[1], r[2]]; }
    c = c || {}; const p = c.posicion || c.pos || [], r = gs(c.giro);
    return [c.x != null ? +c.x : p[0] != null ? +p[0] : (+pz.x || 0), c.y != null ? +c.y : p[1] != null ? +p[1] : (+pz.y || 0), c.z != null ? +c.z : p[2] != null ? +p[2] : (+pz.z || 0), r[0], c.escala, r[1], r[2]];
  }
  function pieza(q, pz, parent, folder) {
    lugar(pz);
    const t = pz.tipo || 'svg', nom = pz.nombre || t;
    if (t === 'svg') {
      if (!/<svg/.test(pz.svg || '')) return;
      const url = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(pz.svg))); const alto = +pz.alto || 1, rev = pz.volumen === 'girar', g = giro3(pz.giro);
      const lug = Array.isArray(pz.copias) && pz.copias.length ? pz.copias.map(c => copiaL(c, pz, g)) : [[pz.x || 0, pz.y || 0, pz.z || 0, g[1]]];
      lug.forEach((L, j) => poner(q, { id: nid('svg'), label: nom + (lug.length > 1 ? ' ' + (j + 1) : ''), type: 'image', url, color: '#ffffff', ext: rev ? 0.01 : Math.max(0.002, (+pz.profundidad || 0.2) / alto), bev: pz.bisel != null ? +pz.bisel : 0.4, seg: 0, rev, revArc: rev ? ((+pz.arco || 360) % 360) : 0, curva: rev ? 0 : (+pz.curvar || +pz.curva || 0), curvaEje: pz.curvar_a === 'ancho' || pz.curvaEje === 'ancho' ? 'ancho' : 'alto', mat: MAT[pz.material] || 'matte', matColor: '', matRough: null, shadows: true, shCast: true, shRecv: true, lit: true, litBase: 0.2 },
        tfm(L, alto * (L[4] || 1), L[3] != null ? L[3] : g[1], L[5] != null ? L[5] : g[0], L[6] != null ? L[6] : g[2]), parent, folder));
    } else if (t === 'bloques') {
      const L = asentar(pz.bloques || []); if (!L.length) return;
      const xs = [], zs = []; L.forEach(b => { let [w, d] = CAT[b[0]]; if (b[4] % 2) [w, d] = [d, w]; xs.push(b[1], b[1] + w); zs.push(b[3], b[3] + d) });
      poner(q, { id: nid('blq'), label: nom, type: 'bricks', url: '', color: L[0][5], brForm: 'libre', brList: L, brSel: 'b22', brCol: L[0][5], brCx: 0, brCz: 0, brR: 0, brDy: 0, brN: 1, brAfter: 'stay', brGhostOn: false, brUnit: 0.18, brDetail: 70, brFrom: '', brTo: '', brC1: '#ffffff', brC2: '#5BD0E7', brC3: '#9977B7', brC4: '#E8693A', brPx: (Math.min(...xs) + Math.max(...xs)) / 2, brPz: (Math.min(...zs) + Math.max(...zs)) / 2, fixed: true },
        tfm([pz.x, pz.y, pz.z], 0.42 / 0.18, giro3(pz.giro)[1]), parent, folder);
    } else if (t === 'pelotas') {
      poner(q, { id: nid('pel'), label: nom, type: 'image', url: 'balls:fill', color: '#d68cff', shadows: true, ballW: pz.ancho || 2, ballD: pz.fondo || 2, ballL: pz.capas || 2, ballR: pz.radio || 0.11, ballJit: 1, ballDark: 0.3, ballSeed: 17, ballRough: 0.3, ballCols: pz.colores || ['#7343C4', '#F79A2E', '#3FB9EA', '#E9468F', '#5FAA2E'], ballShape: 'round', matRough: 0.3 }, tfm([pz.x, pz.y, pz.z]), parent, folder);
    } else if (t === 'globos') {
      poner(q, { id: nid('glo'), label: nom, type: 'balloons', url: '', color: '#f6e05e', bCount: pz.cantidad || 7, bSize: pz.tamano || 0.32, bLen: pz.largo || 1.6, bSpread: 20, bSway: 0.4, bTail: 0.6, bColors: pz.colores || ['#7343C4', '#3FB9EA', '#F79A2E', '#E9468F'], fixed: false }, tfm([pz.x, pz.y, pz.z]), parent, folder);
    } else if (t === 'plano') {
      const c = pz.color || '#ffffff';
      poner(q, { id: nid('pla'), label: nom, type: 'shape', url: '', color: '#ffffff', shapeKind: 'rect', shapeCap: 'round', shapeCols: 8, shapeRows: 4, phys: true, reflect: +pz.reflejo || 0, shapeGrad: pz.color2 ? 'linear' : 'none', rough: 0.85, metal: 0, litBase: 0.19, shRecv: true, shCast: true },
        tfm([pz.x, pz.y, pz.z], 1, giro3(pz.giro)[1], 0, 0, { sh: { w: pz.ancho || 10, h: pz.largo || 10, radius: pz.redondeo != null ? pz.redondeo : 0.5, fillColor: c, fillAlpha: 1, strokeColor: '#ffffff', strokeAlpha: 0, strokeW: 0.012, dash: 0, gap: 0, shift: 0, dotSize: 0.5, rot: 0, fill2Color: pz.color2 || c, fill2Alpha: 1, gradAmt: pz.color2 ? 1 : 0, gradAngle: 90, tilt: -90 } }), parent, folder);
    } else if (t === 'confeti') {
      poner(q, { id: nid('cnf'), type: 'confetti', label: nom, cfFrom: q.stages[0].id, cfTo: '', cfCount: 200, cfSize: 0.2, cfPos: [pz.x || 0, pz.y || 4, pz.z || 0], cfRotY: 0, cfW: pz.ancho || 8, cfH: pz.alto || 4, cfFloor: 0, cfColors: pz.colores || ['#7343C4', '#3FB9EA', '#F79A2E', '#E9468F'] }, tfm([0, 0, 0]), null, folder);
    }
  }
  function aplicar(q0, R) {
    const q = JSON.parse(JSON.stringify(q0)), s = q.stages[0].id, T = q.objectTransformsByKf;
    const hijos = {}; q.objects.forEach(o => { if (o.parent) (hijos[o.parent] = hijos[o.parent] || []).push(o.id) });
    const familia = i => [i].concat(...(hijos[i] || []).map(familia));
    let hechos = 0, borrar = new Set(); acomodados = 0;
    for (const c of (R.cambios || [])) {
      const o = q.objects.find(x => x.id === c.id); if (!o) continue; hechos++;
      if (c.borrar) { familia(o.id).forEach(i => borrar.add(i)); continue }
      const t = (T[o.id] = T[o.id] || {})[s] = (T[o.id][s] || tfm([0, 0, 0]));
      if (['x', 'y', 'z'].some(k => c[k] != null)) t.position = [c.x != null ? +c.x : t.position[0], c.y != null ? +c.y : t.position[1], c.z != null ? +c.z : t.position[2]];
      if (c.giro != null) t.rotationY = +c.giro;
      if (c.escala != null) t.scale = +c.escala;
      if (c.oculto != null) t.hidden = !!c.oculto;
      if (o.type === 'bricks' && Array.isArray(c.bloques)) { const L = asentar(c.bloques); if (L.length) { o.brList = L; o.brCol = L[0][5] } }
      if (c.color && !(o.type === 'bricks' && c.bloques)) { if (o.type === 'shape' && t.sh) t.sh.fillColor = c.color; else if (o.type === 'light') o.lightColor = c.color; else if (o.type === 'bricks') { o.brList = (o.brList || []).map(b => (b[5] = c.color, b)); o.brCol = c.color } else if (o.type === 'balloons') o.bColors = [c.color]; else o.matColor = c.color }
    }
    if (borrar.size) { q.objects = q.objects.filter(o => !borrar.has(o.id)); borrar.forEach(i => delete T[i]) }
    if (!q.folders.find(f => f.id === 'fld-cambios')) q.folders.push({ id: 'fld-cambios', name: 'Agregado por el diseñador', parent: null });
    for (const pz of (R.agregar || [])) { const g = pz.grupo && q.objects.find(o => o.id === pz.grupo); pieza(q, pz, g ? g.id : null, g ? g.folder : 'fld-cambios'); hechos++ }
    const am = R.ambiente;
    if (am) {
      const bg = q.fxByKf[s].background; if (am.cielo_arriba) bg.from = am.cielo_arriba; if (am.cielo_abajo) bg.to = am.cielo_abajo;
      const pf = q.postFx, sol = am.sol || {};
      const map = { dirIntensity: sol.intensidad, dirElevation: sol.altura, dirAzimuth: sol.direccion, hemiSky: am.luz_cielo, hemiGround: am.luz_suelo, hemiIntensity: am.intensidad_cielo, ambIntensity: am.ambiente, exposure: am.exposicion };
      for (const k in map) if (map[k] != null) pf[k] = map[k];
      if (am.sombras_contacto != null) pf.contactShadow = !!am.sombras_contacto;
      if (am.oclusion != null) pf.aoEnabled = !!am.oclusion;
      if (am.reflejo_piso != null) { pf.floorReflect = +am.reflejo_piso > 0; pf.floorReflectStrength = +am.reflejo_piso || pf.floorReflectStrength }
      if (am.brillo != null) pf.bloomEnabled = !!am.brillo;
      hechos++;
    }
    for (const L of (R.luces || [])) { poner(q, { id: nid('luz'), label: 'Spot', type: 'light', url: '', color: '#ffffff', lightKind: 'spot', lightColor: L.color || '#fff4e0', lightIntensity: L.intensidad || 200, lightAngle: L.angulo || 35, lightPenumbra: 0.45, lightDistance: 0, lightDecay: 2, lightShadow: true }, tfm([L.x || 0, L.y || 5, L.z || 8], 1, 0, 0, 0, { lt: L.mira || [0, 1, 0], li: 1 }), null, 'fld-cambios'); hechos++ }
    q.savedAt = new Date().toISOString();
    return { q, hechos, acomodados };
  }


  function r1(v){return Math.round(v*100)/100}
  function resumen(q){const s=q.stages[0].id,T=q.objectTransformsByKf,L=[];
    for(const o of q.objects){const t=(T[o.id]||{})[s]||{};const p=t.position||[0,0,0];let col=o.matColor||(t.sh&&t.sh.fillColor)||o.lightColor||'';if(o.type==='balloons')col=(o.bColors||[]).join(' ');
      const bl=o.type==='bricks'?' | bloques '+JSON.stringify((o.brList||[]).slice(0,160).map(b=>[b[0],b[1],b[2],b[3],b[4],b[5]])):'';
      L.push(`${o.id} | ${o.label||''} | ${o.type}${o.rev?' girado':''}${o.parent?' | padre '+o.parent:''} | x${r1(p[0])} y${r1(p[1])} z${r1(p[2])} | giro ${r1(t.rotationY||0)} | escala ${r1(t.scale||1)}${t.hidden?' | oculto':''}${col&&o.type!=='bricks'?' | color '+col:''}${bl}`)}
    const pf=q.postFx||{},bg=((q.fxByKf||{})[s]||{}).background||{};
    return `ESCENA: ${q.projectName||''} · ${q.stages.length} pose(s)\nAMBIENTE: cielo ${bg.from}→${bg.to} · sol ${pf.dirIntensity} (altura ${pf.dirElevation}, dirección ${pf.dirAzimuth}) · luz de cielo ${pf.hemiIntensity} · ambiente ${pf.ambIntensity} · exposición ${pf.exposure}\nOBJETOS (id | nombre | tipo | padre | posición | giro | escala | color):\n`+L.join('\n')}
  return {aplicar,resumen};
})();
