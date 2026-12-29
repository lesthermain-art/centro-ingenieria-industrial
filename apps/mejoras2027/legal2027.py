"""Datos legales de Guatemala 2027 (Acuerdo Gubernativo 244-2026 y Decreto 13-2026) en textos, páginas web, plantillas y Excel.
Uso: legal2027.py texto <archivo...> | xlsx <carpeta> | paquete <xl/*.js|*.json...>   (se puede repetir: no cambia lo ya cambiado)"""
import re, sys, os, json, zlib, base64, zipfile, io
NUM = {'4002.28': '4322.46', '3816.90': '4122.25', '3791.20': '4018.67', '3625.89': '3843.44', '3409.73': '3614.31', '3221.10': '3414.37',
       '131.58': '142.11', '125.49': '135.53', '124.64': '132.12', '119.21': '126.36', '112.10': '118.83', '105.90': '112.25'}
E = r'[ ,\u00a0\u2009\u202f]'
GU = [(r'unos Q 6 440\.', '5 ?980', '6440'), (r'unos Q 6 385\.', '5 ?930', '6385'), (r'Q 38 a Q 48 por hora con salario mínimo no agrícola\.', r'39\.3', '42.3'), (r'Q 18\.01/h\.', r'16\.68', '18.01'),
      (r'Q 205 a Q 345\.', '245', '265'), (r'≈ 45 % sobre el salario\)\.', '1 ?450', '1560'), (r'Para declarar 2026: Q 51 024\.', '51 ?024', '54869.52')]
def pat(k):
    e, d = k.split('.'); d2 = d.rstrip('0')
    ent = e[0] + E + '?' + e[1:] if len(e) == 4 else e
    return re.compile(r'(?<![\d.,])(?<!\d' + E + ')' + ent + r'\.(?:' + d + ('|' + d2 if d2 != d else '') + r')(?!\d)')
MENS = {k: pat(k) for k in NUM if len(k) > 6}; DIA = {k: pat(k) for k in NUM if len(k) <= 6}
def como(m, v):
    g = m.group(0); s = re.search(E, g); return v[0] + s.group(0) + v[1:] if s else v
SM = r'(?:[Ss]alarios?|[Mm]ínimos?|SALARIOS?|MÍNIMOS?)'
FR = [ # frases con la deducción del ISR y el límite de pequeño contribuyente
 ('2026: Q51,024 (Q48,000 del art. 72 más Q3,024 del Decreto 13-2026). Desde 2027: doce salarios mínimos no agrícolas con bonificación. Confírmalo con la SAT.', '2027: Q54,869.52, doce salarios mínimos no agrícolas con bonificación (Decreto 13-2026). Para declarar 2026: Q51,024. Confírmalo con la SAT.'),
 ('Q48 000 hasta 2025, Q51 024 en 2026 y, desde 2027, doce salarios mínimos no agrícolas según el Decreto 13-2026', 'Q48 000 hasta 2025, Q51 024 en 2026 y Q54 869.52 en 2027, doce salarios mínimos no agrícolas con bonificación según el Decreto 13-2026'),
 ('gastos personales sin comprobación (Q 48 000 más la deducción extraordinaria de Q 3 024 de 2026, Decreto 13-2026)', 'gastos personales sin comprobación (Q 54 869.52 en 2027, doce salarios mínimos no agrícolas con bonificación, Decreto 13-2026)'),
 ('Desde 2027 los gastos personales son 12 salarios mínimos no agrícolas con bonificación (Decreto 13-2026).', 'En 2027 los gastos personales son 12 salarios mínimos no agrícolas con bonificación: Q 54 869.52 (Decreto 13-2026); en 2026 fueron Q 51 024.'),
 ('Año 2026: Q 48 000 + Q 3 024 (Decreto 13-2026) = Q 51 024.', 'Año 2027: 12 × Q 4 572.46 (Decreto 13-2026) = Q 54 869.52. Para declarar 2026: Q 51 024.'),
 ('de Q 51,024 (Q 48,000 más Q 3,024 extraordinarios de 2026, Decreto 13-2026)', 'de Q 54,869.52 (doce salarios mínimos no agrícolas con bonificación en 2027, Decreto 13-2026)'),
 ('D = 51024,', 'D = 54869.52,'), ('"ex":"51,024"', '"ex":"54,869.52"'), ('"g":51024,', '"g":54869.52,'),
 ('unos Q 5 980.","g":5980', 'unos Q 6 440.","g":6440'), ('unos Q 5 930.","g":5930', 'unos Q 6 385.","g":6385'), ('unos Q 5 980', 'unos Q 6 440'), ('unos Q 5 930', 'unos Q 6 385'),
 ('Guía 2026: Q 35 a Q 45 por hora con salario mínimo no agrícola.","g":39.3', 'Guía 2027: Q 38 a Q 48 por hora con salario mínimo no agrícola.","g":42.3'), ('Guía 2026: Q 35 a Q 45 por hora con salario mínimo', 'Guía 2027: Q 38 a Q 48 por hora con salario mínimo'),
 ('(≈ 45 % sobre el salario).","g":1450', '(≈ 45 % sobre el salario).","g":1560'), ('Mínimo 2026 CE1 no agrícola: Q 16.68/h.","g":16.68', 'Mínimo 2027 CE1 no agrícola: Q 18.01/h.","g":18.01'), ('Mínimo 2026 CE1 no agrícola: Q 16.68/h', 'Mínimo 2027 CE1 no agrícola: Q 18.01/h'),
 ('Guía 2026: Q 190 a Q 320.","g":245', 'Guía 2027: Q 205 a Q 345.","g":265'), ('(PU-01). Guía 2026: Q 190 a Q 320', '(PU-01). Guía 2027: Q 205 a Q 345'),
 ('"ex":{"cs":1450,', '"ex":{"cs":1560,'),
]
def t(s):
    for a, b in FR:
        s = s.replace(a, b)
        a2, b2 = a.replace('"', '\\"'), b.replace('"', '\\"')
        if a2 != a: s = s.replace(a2, b2)
    lab = lambda a, b, x: re.sub(a, b, x)
    s = s.replace('256-2025', '244-2026').replace('256‑2025', '244‑2026')
    s = re.sub(r'500(' + E + r'?)285(?!\d)', lambda m: '540' + m[1] + '307.50', s)
    s = re.sub(r'(540' + E + r'?307\.50(?:/año)?(?: en |[^"<>.]{0,4}\())2026', r'\g<1>2027', s)
    s = s.replace('125 × Q 4 002.28 en 2026', '125 × Q 4 322.46 en 2027')
    for k, p in MENS.items(): s = p.sub(lambda m, k=k: como(m, NUM[k]), s)
    # los montos diarios son números comunes: solo cambian si a menos de 170 caracteres se habla de salario
    for k, p in DIA.items():
        def f(m, k=k):
            c = m.string[max(0, m.start() - 170):m.end() + 90]
            return NUM[k] if re.search(r'244-2026|s_d|\\?"sd\\?"|[Ss]alario|[Mm]ínimo 202|jornal|&gt;=125\.49|no agr', c) else m[0]
        s = p.sub(f, s)
    s = re.sub('(' + SM + r'(?: vigentes?)?(?: no agrícolas?)?(?: de| en)? )2026(?= *(?:no agr|\(|:|,|\.|"|<|&|\)|$| m[aá]s| · |;))', r'\g<1>2027', s)
    s = re.sub(r'(no agrícolas? )2026(?=[,:])', r'\g<1>2027', s)
    s = re.sub(r'Guía 2026(?= \((?:salario mínimo|AG 244)| con salario mínimo)', 'Guía 2027', s)
    s = re.sub(r'2026(?= \(AG 244-2026\)|: Q ?4.?322\.46)', '2027', s)
    # el valor guía que acompaña a cada frase ya cambiada
    for a, v, n in GU: s = re.sub('(' + a + r'[^<]{0,60}?(?:[Gg]uía|formato): ?)' + v + r'(?![\d.])', r'\g<1>' + n, s)
    s = s.replace('Referencia de formato: 51,024', 'Referencia de formato: 54,869.52')
    return s
def xlsx(b):
    zi = zipfile.ZipFile(io.BytesIO(b)); o = io.BytesIO(); n = 0; zo = zipfile.ZipFile(o, 'w', zipfile.ZIP_DEFLATED)
    for i in zi.infolist():
        d = zi.read(i)
        if i.filename.endswith(('.xml', '.vml')):
            x = d.decode('utf8'); y = t(x)
            if y != x: d = y.encode(); n += 1
        zo.writestr(i, d)
    zo.close(); return (o.getvalue(), n)
def paquete(j):
    n = []
    for c, p in j.items():
        if not isinstance(p, dict) or 'z' not in p: continue
        x = zlib.decompress(base64.b64decode(p['z']), -15).decode(); y = t(x)
        if x != y:
            k = zlib.compressobj(9, zlib.DEFLATED, -15); p['z'] = base64.b64encode(k.compress(y.encode()) + k.flush()).decode(); n.append(c)
    return n
if __name__ == '__main__':
    modo, A = sys.argv[1], sys.argv[2:]
    if modo == 'texto':
        for f in A:
            s = open(f, encoding='utf8', newline='').read(); y = t(s)
            if y != s: open(f, 'w', encoding='utf8', newline='').write(y); print('texto', f)
    if modo == 'paquete':
        for f in A:
            s = open(f, encoding='utf8').read()
            if f.endswith('.js'): m = re.match(r'(.*?\]=)(\{.*\});?\s*$', s, re.S); pre, cu, fin = m[1], m[2], ';'
            else: pre, cu, fin = '', s, ''
            j = json.loads(cu); u = {'x': j} if 'z' in j else j; n = paquete(u)
            if n: open(f, 'w', encoding='utf8').write(pre + json.dumps(j, ensure_ascii=False, separators=(',', ':')) + fin); print('paquete', f, n)
    if modo == 'xlsx':
        from concurrent.futures import ProcessPoolExecutor
        L = [os.path.join(d, f) for d, _, F in os.walk(A[0]) for f in F if f.endswith('.xlsx')]
        with ProcessPoolExecutor() as ex:
            for f, (b, n) in zip(L, ex.map(xlsx, (open(f, 'rb').read() for f in L), chunksize=8)):
                if n: open(f, 'wb').write(b); print('xlsx', f.split('/')[-1], n)
