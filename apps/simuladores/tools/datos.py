"""Genera src/datos.js: perfiles W y tubos (AISC), municipios (AGIES NSE 2-2024 Anexo A), letras para pantalla y PDF.
Uso: python3 tools/datos.py <W_shapes.csv> <anexoA.json> <saira500.woff2> <saira600.woff2>"""
import sys, csv, json, base64, io, os
from fontTools import subset
from fontTools.ttLib import TTFont
AQ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W = []
for r in csv.DictReader(open(sys.argv[1])):
    f = lambda k: float(r[k])
    if f('weight') > 200 or f('d') > 37 or r['shape'].startswith('W4') and False: continue
    cm = 2.54
    # nombre, masa kg/m, d, bf, tf, tw (mm), k (mm), A cm2, Ix, Zx, Sx, rx, Iy, Zy, ry, J, Cw(cm6), rts(cm), ho(mm)
    W.append([r['shape'].replace('X', '×'), round(f('weight')*1.48816, 1)] + [round(f(k)*25.4, 2) for k in ('d', 'bf', 'tf', 'tw', 'k')] +
             [round(f('area')*cm**2, 2), round(f('Ix')*cm**4), round(f('Zx')*cm**3, 1), round(f('Sx')*cm**3, 1), round(f('rx')*cm, 3), round(f('Iy')*cm**4, 1), round(f('Zy')*cm**3, 1), round(f('ry')*cm, 3), round(f('J')*cm**4, 2), round(f('Cw')*cm**6), round(f('rts')*cm, 3), round(f('ho')*25.4, 1)])
W.sort(key=lambda x: x[1])
A = json.load(open(sys.argv[2])); mun = {}
for a in A: mun.setdefault(a[0], []).append([a[1], a[2]] + a[3:27] + [a[27]])
def sub(path, chars, flavor=None, **k):
    o = subset.Options(); o.layout_features = ['kern', 'liga', 'tnum'] if flavor else []; o.flavor = flavor; o.hinting = False; o.notdef_outline = True
    f = TTFont(path); s = subset.Subsetter(o); s.populate(unicodes=chars); s.subset(f); f.flavor = flavor; b = io.BytesIO(); f.save(b); return b.getvalue(), f
base = list(range(32, 127)) + list(range(0xA0, 0x180)) + [ord(c) for c in 'αβγδεζηθικλμνξοπρστυφχψωΓΔΘΛΣΦΨΩ–—‘’“”•…′″√∞≈≠≤≥−±×÷·∑∫∂∠⌀°²³⁴⁰¹⁵⁶⁷⁸⁹⁻⁺₀₁₂₃₄₅₆₇₈₉ₐₑₓₕₖₗₘₙₚₛₜᵢᵤᵥ←→↑↓✔✖▲▼●○■□⇒']
D = '/usr/share/fonts/truetype/dejavu/'
fp = []
for n in ('DejaVuSansCondensed.ttf', 'DejaVuSansCondensed-Bold.ttf'):
    p = D + n
    if not os.path.exists(p): p = D + n.replace('Condensed', '')
    b, f = sub(p, base); cm_ = f.getBestCmap(); go = {g: i for i, g in enumerate(f.getGlyphOrder())}; em = f['head'].unitsPerEm
    fp.append(dict(b=base64.b64encode(b).decode(), m={k: go[g] for k, g in cm_.items()}, w=[round(f['hmtx'][g][0]*1000/em) for g in f.getGlyphOrder()]))
I = '/usr/share/fonts/opentype/inter/'
css = ''
for n, w in (('Inter-Regular', 400), ('Inter-SemiBold', 600)):
    b, _ = sub(I + n + '.otf', base, 'woff2'); css += "@font-face{font-family:Inter;font-weight:%d;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}\n" % (w, base64.b64encode(b).decode())
for p, w in ((sys.argv[3], 500), (sys.argv[4], 600)): css += "@font-face{font-family:Saira;font-weight:%d;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}\n" % (w, base64.b64encode(open(p, 'rb').read()).decode())
open(AQ + '/datos/letras.css', 'w').write(css)
open(AQ + '/datos/datos.js', 'w').write('/* Generado por tools/datos.py */\nconst PERFILES=' + json.dumps(W, ensure_ascii=False, separators=(',', ':')) + ';\nconst MUNICIPIOS=' + json.dumps(mun, ensure_ascii=False, separators=(',', ':')) + ';\n')
open(AQ + '/datos/fuentes_pdf.js', 'w').write('window.FUENTES_PDF=' + json.dumps(fp, separators=(',', ':')) + ';\n')
print(len(W), 'perfiles', len(mun), 'departamentos')
