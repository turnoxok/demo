// Comprime las piezas 3D ya armadas (bk-*.json + bk-*.bin.gz) como hacen las webs 3D grandes:
// posiciones y UV pasan a números de 16 bits y las normales a 8 bits. A la vista queda igual y pesa mucho menos.
// Uso: node herramientas/comprimir-bk.mjs <carpeta de la web armada>
// Solo comprime si el app.js de esa carpeta ya sabe leer piezas comprimidas (si no, no toca nada).
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';

const dir = process.argv[2] || '.';
const app = fs.readFileSync(path.join(dir, 'app.js'), 'utf8');
if (!/["']dz["']/.test(app) || !/["']q16["']/.test(app)) { console.log('app.js todavía no lee piezas comprimidas: no comprimo nada'); process.exit(0); }

const paquetes = fs.readdirSync(dir).filter((f) => /^bk-.*\.json$/.test(f)).map((f) => f.replace(/\.json$/, ''));
for (const nom of paquetes) {
  const man = JSON.parse(fs.readFileSync(path.join(dir, nom + '.json'), 'utf8'));
  const raw = zlib.gunzipSync(fs.readFileSync(path.join(dir, nom + '.bin.gz')));
  const buf = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength);
  const trozos = []; let off = 0;
  const poner = (u8) => { const pad = (4 - (off % 4)) % 4; if (pad) { trozos.push(new Uint8Array(pad)); off += pad; } const at = off; trozos.push(u8); off += u8.byteLength; return at; };
  const q16 = (x, comp) => {
    if (!x || x[2]) return x;
    const f = new Float32Array(buf, x[0], x[1]), mn = [], ex = [];
    for (let c = 0; c < comp; c++) { let a = Infinity, b = -Infinity; for (let i = c; i < f.length; i += comp) { if (f[i] < a) a = f[i]; if (f[i] > b) b = f[i]; } if (!isFinite(a)) { a = 0; b = 0; } mn.push(a); ex.push(b - a || 1e-9); }
    const q = new Int16Array(f.length);
    for (let i = 0; i < f.length; i++) { const c = i % comp; q[i] = Math.round((f[i] - mn[c]) / ex[c] * 65534) - 32767; }
    const u = new Uint8Array(q.buffer), pl = new Uint8Array(u.length), h = f.length;   // bytes en dos tiras: se comprimen mejor
    for (let i = 0; i < h; i++) { pl[i] = u[2 * i]; pl[h + i] = u[2 * i + 1]; }
    return [poner(pl), f.length, 'q16', mn, ex];
  };
  const q8 = (x) => {
    if (!x || x[2]) return x;
    const f = new Float32Array(buf, x[0], x[1]), q = new Int8Array(f.length);
    for (let i = 0; i < f.length; i++) q[i] = Math.max(-127, Math.min(127, Math.round(f[i] * 127)));
    return [poner(new Uint8Array(q.buffer)), f.length, 'q8'];
  };
  const dz = (x, big) => {   // índices: diferencia con el anterior (zigzag) en 4 tiras de bytes
    if (!x || x[2]) return x;
    const a = big ? new Uint32Array(buf, x[0], x[1]) : new Uint16Array(buf, x[0], x[1]), n = a.length, pl = new Uint8Array(n * 4);
    let prev = 0;
    for (let i = 0; i < n; i++) { const d = a[i] - prev; prev = a[i]; const z = ((d << 1) ^ (d >> 31)) >>> 0; pl[i] = z & 255; pl[n + i] = (z >>> 8) & 255; pl[2 * n + i] = (z >>> 16) & 255; pl[3 * n + i] = z >>> 24; }
    return [poner(pl), n, 'dz'];
  };
  let antes = 0;
  for (const k of Object.keys(man)) {
    for (const p of man[k].parts) {
      p.p = q16(p.p, 3);
      if (p.n) p.n = q8(p.n);
      if (p.u) p.u = q16(p.u, 2);
      if (p.i) p.i = dz(p.i, p.big);
    }
  }
  antes = raw.byteLength;
  const out = new Uint8Array(off); let o = 0; for (const t of trozos) { out.set(t, o); o += t.byteLength; }
  const gz = zlib.gzipSync(out, { level: 9 });
  const viejo = fs.statSync(path.join(dir, nom + '.bin.gz')).size;
  fs.writeFileSync(path.join(dir, nom + '.json'), JSON.stringify(man));
  fs.writeFileSync(path.join(dir, nom + '.bin.gz'), gz);
  console.log(nom + ': ' + (viejo / 1e6).toFixed(2) + ' MB → ' + (gz.length / 1e6).toFixed(2) + ' MB (sin comprimir ' + (antes / 1e6).toFixed(1) + ' → ' + (off / 1e6).toFixed(1) + ' MB)');
}
