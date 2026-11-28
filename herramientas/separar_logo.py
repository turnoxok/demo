"""Separa el logo de la plantilla (logo-slogan.svg) de las piezas ya armadas:
   bk-full/bk-lite quedan sin el logo y el logo va a bk-full-logo / bk-lite-logo.
   En las demos el logo se reemplaza por el del salón, así que no se baja de más.
   uso: python3 herramientas/separar_logo.py   (desde la raíz del repo; se puede correr de nuevo sin problema)"""
import json, gzip, struct, os
TAMANO = {'p': 4, 'n': 4, 'u': 4}
def escribir(nombre, man_sel, buf):
    out, nuevo, off = bytearray(), {}, 0
    def copiar(rng, tam):
        nonlocal off
        o, n = rng
        pad = (4 - off % 4) % 4
        out.extend(b'\0' * pad); off += pad
        o2 = off; out.extend(buf[o:o + n * tam]); off += n * tam
        return [o2, n]
    for k, e in man_sel.items():
        partes = []
        for p in e['parts']:
            q = dict(p)
            for c in ('p', 'n', 'u'):
                if p.get(c): q[c] = copiar(p[c], 4)
            if p.get('i'): q['i'] = copiar(p['i'], 4 if p.get('big') else 2)
            partes.append(q)
        nuevo[k] = dict(e, parts=partes)
    json.dump(nuevo, open(nombre + '.json', 'w'), separators=(',', ':'))
    open(nombre + '.bin.gz', 'wb').write(gzip.compress(bytes(out), 9))
    return len(nuevo), os.path.getsize(nombre + '.bin.gz')
for t in ('full', 'lite'):
    man = json.load(open(f'bk-{t}.json'))
    buf = gzip.decompress(open(f'bk-{t}.bin.gz', 'rb').read())
    if os.path.exists(f'bk-{t}-logo.json'):   # ya separado antes: se junta de nuevo para volver a separar
        ml = json.load(open(f'bk-{t}-logo.json')); bl = gzip.decompress(open(f'bk-{t}-logo.bin.gz', 'rb').read())
        base = len(buf) + (4 - len(buf) % 4) % 4; buf = buf + b'\0' * (base - len(buf)) + bl
        for k, e in ml.items():
            for p in e['parts']:
                for c in ('p', 'n', 'u', 'i'):
                    if p.get(c): p[c] = [p[c][0] + base, p[c][1]]
            man[k] = e
    es_logo = lambda k: 'logo-slogan.svg' in k
    a = escribir(f'bk-{t}', {k: e for k, e in man.items() if not es_logo(k)}, buf)
    b = escribir(f'bk-{t}-logo', {k: e for k, e in man.items() if es_logo(k)}, buf)
    print(t, 'general:', a[0], 'piezas', round(a[1] / 1024), 'KB  | logo:', b[0], 'piezas', round(b[1] / 1024), 'KB')
