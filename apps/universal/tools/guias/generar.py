# Genera las guías de bolsillo: módulo web (src/mod/guias/datos.js) y PDF negro y dorado (WeasyPrint 70)
#   python3 generar.py            → módulo web y PDF
#   python3 generar.py web        → solo el módulo web
import sys, os, json, glob, html, base64, io, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comunes import fx, texto, donde, sub_txt
from datos_a import LIBROS_A; from datos_b import LIBROS_B; from datos_c import LIBROS_C

AQUI = os.path.dirname(os.path.abspath(__file__))
MOD = os.path.normpath(f'{AQUI}/../../src/mod/guias')
SALIDA = os.environ.get('SALIDA_GUIAS', '/mnt/project-files/HERRAMIENTAS_DIA_A_DIA/GUIAS_BOLSILLO')
PORTADAS = '/tmp/claude-0/cov'   # primera página de cada libro (pdftoppm -r 50 -f 1 -l 1 -jpeg)
LIBROS = LIBROS_A + LIBROS_B + LIBROS_C
PAG = json.load(open(f'{AQUI}/paginas_libro.json'))
CALC = json.load(open(f'{AQUI}/calc_enlaces.json'))
AREAS = {'fis': 'Física y ciencias base', 'ene': 'Energía, electricidad y bombeo', 'pla': 'Plantas y mantenimiento',
         'pro': 'Producción y operaciones', 'cal': 'Calidad y seguridad', 'log': 'Logística y comercio exterior',
         'fin': 'Finanzas, costos y proyectos', 'dat': 'Datos y carrera'}
ARCH_PORT = {'b01': 'Solucionario', 'b02': 'Libro-2-', 'b03': 'Libro-3-', 'b04': 'Libro-4-', 'b05': 'Libro-5-', 'b06': 'Libro-6-', 'b07': 'Libro-7-'}
NOMBRE = {'b01': 'Solucionario', 'b02': 'Fisica_e_ingenieria', 'b03': 'Energia_electrica', 'b04': 'Plantas_industriales', 'b05': 'Pozos',
          'b06': 'Variadores_PLC', 'b07': 'Mantenimiento', 'b08': 'Calidad_Six_Sigma', 'b09': 'Lean', 'b10': 'Seguridad_industrial',
          'b11': 'Logistica', 'b12': 'Ingenieria_economica', 'b13': 'Inv_operaciones', 'b14': 'Analitica_datos', 'b15': 'Gestion_proyectos',
          'b16': 'Metodos_trabajo', 'b17': 'Planeacion_produccion', 'b18': 'Costos_industriales', 'b19': 'Comercio_exterior'}
AUTOR = 'Desarrollado por el Ing. Industrial Lesther Carrera'
E = html.escape

def datos_web():
    out = []
    for l in LIBROS:
        secs = []
        for si, s in enumerate(l['sec']):
            fs = []
            for fi, x in enumerate(s['fs']):
                k = f"{l['id']}-{si}-{fi}"
                fs.append({'n': x['n'], 'h': fx(x['f']), 'x': texto(x['f']), 'd': donde(x['d']), 'g': fx(sub_txt(re.sub(r'^Criterio:\s*', '', x['g']))) if x['g'] else '', 'gt': x['g'],
                           'c': CALC.get(k), 'p': PAG.get(k)})
            secs.append({'t': s['t'], 'fs': fs})
        out.append({'num': l['num'], 'id': l['id'], 't': l['t'], 's': l['s'], 'a': l['a'], 'sec': secs})
    return out

def escribir_web(G):
    os.makedirs(MOD, exist_ok=True)
    js = '/* Guías de bolsillo: generado por tools/guias/generar.py, no editar a mano */\nwindow.GUIAS=' + \
         json.dumps(G, ensure_ascii=False, separators=(',', ':')) + ';\n'
    open(f'{MOD}/datos.js', 'w', encoding='utf-8').write(js)
    buscar = [{'t': 'Guías de bolsillo: todas las fórmulas clave', 'k': 'formulario resumen formulas donde variables unidades', 'h': '#inicio'}]
    for g in G:
        buscar.append({'t': f"Guía de bolsillo · Libro {g['num']} · {g['t']}", 'k': 'formulas ' + g['s'], 'h': f"#{g['id']}"})
        for si, s in enumerate(g['sec']):
            for fi, f in enumerate(s['fs']):
                buscar.append({'t': f"{f['n']} (fórmula, Libro {g['num']})", 'k': f"{f['x']} {s['t']}"[:160], 'h': f"#{g['id']}-{si}-{fi}"})
    mod = {'id': 'guias', 't': 'Guías de bolsillo', 's': f"{sum(len(s['fs']) for g in G for s in g['sec'])} fórmulas clave de los 19 libros, con «donde» y valores guía",
           'icono': 'M6 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6zM6 3v18M9 7h6M9 11h6', 'orden': 4, 'buscar': buscar}
    json.dump(mod, open(f'{MOD}/modulo.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('web:', len(js) // 1024, 'KB datos,', len(buscar), 'entradas del buscador')

# ------------------------------------------------------------------ PDF
CSS = """
@page{size:148mm 210mm;margin:14mm 11mm 15mm 11mm;
 @bottom-left{content:"GUÍA DE BOLSILLO · " string(libro);font:600 6.2pt Inter;color:#8a7440;letter-spacing:.06em}
 @bottom-right{content:counter(page);font:700 7pt Inter;color:#111;background:#d9b45a;padding:1.2mm 2.4mm;border-radius:1mm}
 @top-right{content:"__AUTOR__";font:500 5.8pt Inter;color:#9a8f78}}
@page portada{margin:0;@bottom-left{content:none}@bottom-right{content:none}@top-right{content:none}}
html{font:8.4pt/1.42 Inter,'DejaVu Sans',sans-serif;color:#1b1914}
h1,h2,h3{font-family:'Inter Display',Inter,sans-serif;margin:0}
.portada{page:portada;background:#0b0b0b;color:#f3ecdc;height:210mm;position:relative;break-after:page;overflow:hidden}
.portada .foto{height:92mm;background-size:cover;background-position:center top;position:relative}
.portada .foto:after{content:"";position:absolute;inset:0;background:linear-gradient(to bottom,rgba(11,11,11,.15),#0b0b0b)}
.portada .cab{position:absolute;top:8mm;left:11mm;right:11mm;font:600 6.4pt Inter;letter-spacing:.24em;color:#d9b45a;display:flex;justify-content:space-between}
.portada .tx{padding:0 11mm}
.portada .k{font:700 7pt Inter;letter-spacing:.28em;color:#d9b45a;margin:2mm 0 3mm}
.portada h1{font-size:21pt;line-height:1.08;color:#fff;letter-spacing:-.01em}
.portada h1 span{color:#d9b45a}
.portada .sub{color:#c9bfa8;font-size:8.6pt;margin:4mm 0 6mm;line-height:1.45}
.portada ul{list-style:none;padding:0;margin:0;columns:2;column-gap:5mm}
.portada li{font-size:7.4pt;color:#e9dfc8;padding:1.3mm 0;border-bottom:.3mm solid #2c2820;break-inside:avoid}
.portada li b{color:#d9b45a;font-weight:700;margin-right:1.5mm}
.portada .pie{position:absolute;left:11mm;right:11mm;bottom:9mm;border-top:.4mm solid #d9b45a;padding-top:3mm;display:flex;justify-content:space-between;align-items:center}
.portada .pie b{font:800 7.4pt Inter;letter-spacing:.1em;color:#fff}.portada .pie small{display:block;color:#a99f8a;font-size:6.4pt;margin-top:.6mm}
.portada .sello{border:.4mm solid #d9b45a;color:#0b0b0b;background:#d9b45a;font:800 6.4pt Inter;letter-spacing:.12em;padding:1.8mm 3mm;border-radius:1mm;text-align:center}
.libro{string-set:libro attr(data-l)}
h2.sec{font-size:11pt;color:#0b0b0b;border-bottom:.6mm solid #d9b45a;padding:0 0 1.6mm;margin:0 0 3mm;break-after:avoid;display:flex;gap:2.4mm;align-items:baseline}
h2.sec i{font-style:normal;font:800 8pt Inter;color:#b8892b;letter-spacing:.08em}
.f{border:.3mm solid #e3d6b3;border-left:1.2mm solid #d9b45a;border-radius:1.4mm;padding:2.2mm 3mm 2.4mm;margin:0 0 3mm;background:#fff;box-decoration-break:clone}
.f h3,.f .fx,.dn b.t{break-after:avoid}.f .fx,.dn div,.g{break-inside:avoid}
.f h3{font-size:8.8pt;color:#0b0b0b;margin-bottom:1.6mm;display:flex;justify-content:space-between;gap:3mm}
.f h3 small{font:600 6.2pt Inter;color:#8a7440;white-space:nowrap;letter-spacing:.04em}
.fx{background:#faf5e7;border-radius:1mm;padding:2.4mm 2.6mm;font:10pt/1.5 'DejaVu Serif',serif;color:#111;text-align:center;margin-bottom:1.8mm}
.fr{display:inline-block;vertical-align:middle;text-align:center;margin:0 .6mm}
.fr .nu,.fr .de{display:block;padding:0 .8mm;line-height:1.2}.fr .nu{border-bottom:.25mm solid #111}
.rt .ri{display:inline-block;border-top:.25mm solid #111;padding:.3mm .4mm 0}.rt .rs{margin-right:.2mm}
.ov{text-decoration:overline}.pg{font-size:1.15em}
.sep{display:inline-block;width:5mm}
sub,sup{font-size:.68em;line-height:0}
.dn{font-size:7.2pt;color:#3a352b}.dn b.t{display:block;font:800 6.4pt Inter;letter-spacing:.12em;color:#b8892b;margin-bottom:.6mm}
.dn div{padding:.35mm 0 .35mm 2mm;text-indent:-2mm}.dn .s{font:600 7.6pt 'DejaVu Serif',serif;color:#0b0b0b}.dn .u{color:#8a7440;white-space:nowrap}
.g{margin-top:1.4mm;font-size:7pt;color:#4a3a12;background:#fbf1d3;border-radius:1mm;padding:1.2mm 2mm}
.g:before{content:"▸ Valor guía y criterio: ";font-weight:700;color:#8a6510}
.cal{margin-top:1.2mm;font-size:6.5pt;color:#8a7440}
.idx h2{font-size:14pt;color:#0b0b0b;border-bottom:.8mm solid #d9b45a;padding-bottom:2mm;margin-bottom:4mm}
.idx table{width:100%;border-collapse:collapse;font-size:8pt}.idx td{padding:1.6mm 1mm;border-bottom:.25mm solid #e6dcc4}
.idx td.n{font:800 8pt Inter;color:#b8892b;width:9mm}.idx td.p{text-align:right;color:#8a7440;width:12mm}
.uso{font-size:7.6pt;color:#3a352b;margin:0 0 4mm}.uso b{color:#0b0b0b}
.libro{break-before:page}
""".replace("__AUTOR__", AUTOR)

def portada_img(bid):
    if bid == 'b01':   # la portada del Solucionario no tiene fotografía: línea de envasado (fotografía del Libro 18)
        return 'data:image/jpeg;base64,' + base64.b64encode(open(f'{AQUI}/portada_b01.jpg', 'rb').read()).decode()
    pre = ARCH_PORT.get(bid) or f"LIBRO_{int(bid[1:])}_"
    f = sorted(glob.glob(f'{PORTADAS}/{pre}*.jpg'))
    if not f: return ''
    from PIL import Image
    im = Image.open(f[0]); w, h = im.size
    im = im.crop((0, int(h * .07), w, int(h * .42)))   # solo la fotografía, sin los rótulos de la portada del libro
    b = io.BytesIO(); im.convert('RGB').save(b, 'JPEG', quality=82)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()

def html_portada(titulo1, titulo2, kicker, sub, items, img, cab_der):
    lis = ''.join(f'<li><b>{E(a)}</b>{E(b)}</li>' for a, b in items)
    foto = f'<div class="foto" style="background-image:url({img})"></div>' if img else '<div class="foto" style="height:40mm"></div>'
    return f'''<section class="portada">{foto}<div class="cab"><span>GUÍA DEFINITIVA DEL INGENIERO INDUSTRIAL</span><span>{E(cab_der)}</span></div>
<div class="tx"><div class="k">{E(kicker)}</div><h1>{E(titulo1)}<br><span>{E(titulo2)}</span></h1><div class="sub">{E(sub)}</div><ul>{lis}</ul></div>
<div class="pie"><div><b>{E(AUTOR.upper())}</b><small>Guatemala · Edición 2026 · Fórmulas con «Donde:», unidades y valores guía</small></div><div class="sello">GUÍA DE<br>BOLSILLO</div></div></section>'''

def html_libro(g, con_portada=True):
    n_f = sum(len(s['fs']) for s in g['sec'])
    partes = []
    if con_portada:
        items = [(f"{i + 1:02d}", s['t']) for i, s in enumerate(g['sec'])] + [('Σ', f'{n_f} fórmulas clave')]
        partes.append(html_portada('Guía de bolsillo', g['t'], f"LIBRO {g['num']} · {AREAS[g['a']].upper()}", g['s'], items, portada_img(g['id']), f"LIBRO {g['num']}"))
    cuerpo = [f'<div class="libro" data-l="LIBRO {E(g["num"])} · {E(g["t"].upper())}">']
    if con_portada:
        cuerpo.append('<p class="uso">Cada fórmula trae su lista <b>Donde:</b> con el nombre y la unidad de cada variable, el '
                      '<b>valor guía o criterio</b> de referencia cuando aplica, la <b>calculadora</b> de la app que la resuelve y la '
                      '<b>página del libro</b> donde se explica. Las mismas fórmulas están en la app universal, en Herramientas › Guías de bolsillo.</p>')
    for si, s in enumerate(g['sec']):
        cuerpo.append(f'<h2 class="sec"><i>{si + 1:02d}</i>{E(s["t"])}</h2>')
        for f in s['fs']:
            dn = ''.join(f'<div><span class="s">{d[0]}</span>: {d[2]}' + (f' <span class="u">[{E(d[3])}]</span>' if d[3] else '') + '</div>' for d in f['d'])
            ref = []
            if f['c']: ref.append(f'Calculadora {E(f["c"][1])} · {E(f["c"][2])}')
            if f['p']: ref.append(f'Libro {E(g["num"])}, pág. {f["p"]}')
            cuerpo.append(f'<div class="f"><h3>{E(f["n"])}</h3><div class="fx">{f["h"]}</div><div class="dn"><b class="t">DONDE:</b>{dn}</div>'
                          + (f'<div class="g">{f["g"]}</div>' if f['g'] else '') + (f'<div class="cal">{" · ".join(ref)}</div>' if ref else '') + '</div>')
    cuerpo.append('</div>')
    return ''.join(partes) + ''.join(cuerpo)

def documento(cuerpo, titulo):
    return f'<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>{E(titulo)}</title><style>{CSS}</style></head><body>{cuerpo}</body></html>'

def escribir_pdf(G):
    from weasyprint import HTML
    os.makedirs(SALIDA, exist_ok=True)
    hechos = []
    for g in G:
        nom = f"Guia_bolsillo_L{int(g['num']):02d}_{NOMBRE[g['id']]}.pdf"
        doc = HTML(string=documento(html_libro(g), f"Guía de bolsillo · Libro {g['num']} · {g['t']}")).render()
        doc.metadata.title = f"Guía de bolsillo · Libro {g['num']} · {g['t']}"; doc.metadata.authors = ['Ing. Industrial Lesther Carrera']
        doc.write_pdf(f'{SALIDA}/{nom}'); hechos.append((g, nom, len(doc.pages)))
        print(nom, len(doc.pages), 'págs')
    # tomo con las 19 guías: portada, índice y cada guía con su portada
    total = sum(len(s['fs']) for g in G for s in g['sec'])
    items = [(g['num'], g['t']) for g in G[:10]]
    port = html_portada('Guías de bolsillo', 'de los 19 libros', 'FORMULARIO COMPLETO · NEGRO Y DORADO',
                        f'{total} fórmulas clave de la carrera, cada una con «Donde:», unidades, valores guía, calculadora y página del libro.',
                        [(g['num'], g['t']) for g in G], portada_img('b12'), '19 LIBROS')
    filas, pag = [], 3
    for g, nom, np in hechos:
        filas.append(f'<tr><td class="n">{E(g["num"])}</td><td>{E(g["t"])}</td><td class="p">{pag}</td></tr>'); pag += np
    idx = f'<section class="idx libro" data-l="ÍNDICE"><h2>Contenido</h2><table>{"".join(filas)}</table></section>'
    cuerpo = port + idx + ''.join(html_libro(g) for g in G)
    doc = HTML(string=documento(cuerpo, 'Guías de bolsillo de los 19 libros')).render()
    doc.metadata.title = 'Guías de bolsillo de los 19 libros'; doc.metadata.authors = ['Ing. Industrial Lesther Carrera']
    doc.write_pdf(f'{SALIDA}/00_GUIAS_DE_BOLSILLO_19_LIBROS.pdf'); print('tomo completo', len(doc.pages), 'págs')

if __name__ == '__main__':
    G = datos_web(); escribir_web(G)
    if 'web' not in sys.argv[1:]: escribir_pdf(G)
