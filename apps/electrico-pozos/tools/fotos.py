"""Copia y reduce las fotos reales que usa la app (de los Libros 3, 5 y 6) a img/, con créditos en img/creditos.json.
Uso: python3 tools/fotos.py  (requiere las carpetas de fuentes de los libros)."""
import json, os
from PIL import Image
AQUI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FU = {'pz': '/home/user/src/pozos/pozos/book/img/web', 'el': '/mnt/project-files/libro-energia-electrica/_fuente/img/web', 'vf': '/home/user/src/vfd/vfd/book/img/web'}
SEL = {'pz': ['portada', 'perforadora', 'pozo_excavado', 'linea_zanja', 'cabezal_foto', 'equipo_sumergible', 'medidor_foto', 'ccm_foto', 'aforo_foto', 'brocal_pozo', 'motor_foto'],
       'el': ['transf_poste', 'bandeja_cables', 'varilla_tierra', 'tablero_dist', 'capacitores', 'vfd', 'subestacion', 'linea_mt', 'generador_diesel', 'solar_techo', 'megger', 'motor_placa'],
       'vf': ['variador_panel', 'plc', 'tablero_interior', 'transmisor_presion', 'bomba_sumergible', 'booster', 'estacion_bombeo', 'variador_teclado']}
cred = {}
for src, keys in SEL.items():
    meta = json.load(open(os.path.join(FU[src], 'meta.json')))
    for k in keys:
        f = next((os.path.join(FU[src], k + e) for e in ('.jpg', '.png', '.jpeg') if os.path.exists(os.path.join(FU[src], k + e))), None)
        if not f: print('FALTA', k); continue
        im = Image.open(f).convert('RGB'); w = 720 if k == 'portada' else 560
        if im.width > w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
        im.save(os.path.join(AQUI, 'img', k + '.jpg'), quality=68, optimize=True, progressive=True)
        m = meta.get(k, {})
        cred[k] = {'t': m.get('title', ''), 'a': m.get('artist', ''), 'l': m.get('lic', ''), 'u': m.get('url') or m.get('page', ''), 's': m.get('source', 'Wikimedia Commons')}
json.dump(cred, open(os.path.join(AQUI, 'img', 'creditos.json'), 'w'), ensure_ascii=False, indent=0)
print(len(cred), 'fotos', sum(os.path.getsize(os.path.join(AQUI, 'img', k + '.jpg')) for k in cred) // 1024, 'KB')
