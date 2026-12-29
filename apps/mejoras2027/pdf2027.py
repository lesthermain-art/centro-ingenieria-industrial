"""Cambia dentro de los PDF de los libros los montos y normas de 2026 por los de 2027, glifo por glifo (misma letra y posición, texto real).
Los ejemplos resueltos no se tocan: conservan su año y sus resultados; el anexo «Actualización 2027» trae los recalculados.
Uso: pdf2027.py <entrada.pdf> <salida.pdf|-> """
import sys, re, os
import pikepdf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from legal2027 import NUM
def cmap(f):
    s = f.ToUnicode.read_bytes().decode('latin1'); m = {}
    for b in re.findall(r'beginbfchar(.*?)endbfchar', s, re.S):
        for a, c in re.findall(r'<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]+)>', b): m[int(a, 16)] = bytes.fromhex(c).decode('utf-16-be', 'ignore')
    for b in re.findall(r'beginbfrange(.*?)endbfrange', s, re.S):
        for a, z, c in re.findall(r'<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]+)>', b):
            for i in range(int(a, 16), int(z, 16) + 1): m[i] = chr(int(c, 16) + i - int(a, 16)) if len(c) == 4 else ''
        for a, z, L in re.findall(r'<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]+)>\s*\[(.*?)\]', b, re.S):
            for i, c in enumerate(re.findall(r'<([0-9a-fA-F]+)>', L)): m[int(a, 16) + i] = bytes.fromhex(c).decode('utf-16-be', 'ignore')
    return m
SEP = r'[ \u00a0\u2009\u202f,]?'
def reglas():
    R = []
    for k, v in NUM.items():
        e, d = k.split('.'); a = (e[0] + SEP + e[1:] if len(e) == 4 else e) + r'\.' + d; R.append((a, v))
    # b15 imprime 3 409 sin decimales en una celda angosta
    R += [(r'256[-‐‑]2025', '244-2026'), (r'500' + SEP + '285', '540307'), (r'(?<=Q)51,024(?= en 2026\))', '54869'), (r'4 252\.28', '4572.46'), (r'4 066\.90', '4372.25'), (r'4 041\.20', '4268.67'), (r'3 875\.89', '4093.44'), (r'3 659\.73', '3864.31'), (r'3 471\.10', '3664.37')]
    return R
DEJAR = ['40 operarios', 'Bloomberg', 'albañil gana', 'UN ALBAÑIL', 'casi el doble', 'otros beneficios Q 300 al mes', 'DIEZ HORAS EXTRA', '380 piezas', 'procedimiento de fijación', '15 días de vacaciones', 'Operario no agrícola', 'Un operario que recibe', 'Doce mecánicos',
         'D I E Z H O R A S', 'A L B A Ñ I L', 'operario que recibe', 'horas extra en la semana']
# montos calculados que acompañan a esas tablas, por libro (mismo número de cifras)
EXTRA = {'11': [(r'333\.52', '360.20'), (r'166\.76', '180.10'), (r'389\.11', '420.24'), (r'507\.09', '547.66'), (r'5 982', '6441')], '12': [(r'5 982\.29', '6440.87'), (r'34\.78', '37.45')],
         '15': [(r'(?<=112\.10 Q )3 409(?!\.)', '3614')], '18': [(r'51 027\.36', '54869.52')]}
def cambios(s, lib, n, log):
    """posiciones y texto nuevo (del mismo largo, sin contar separadores) para la página s"""
    pl = lambda a, b: re.sub(r'\s+', ' ', s[max(0, a):b]); R = []
    def pon(a, nuevo, que):
        c = pl(a - 150, a + 130)
        if any(d in c for d in DEJAR): log.append((n, 'DEJA', que, pl(a - 70, a + 60))); return
        z = a; q = []
        for x in nuevo:
            while s[z] != x and re.match(r'[ \u00a0\u2009\u202f,\u200b]', s[z]): z += 1
            if s[z] != x: q.append((z, x))
            z += 1
        R.append((a, q)); log.append((n, 'ok', que + '>' + nuevo, pl(a - 70, a + 60)))
    for a, v in reglas() + EXTRA.get(lib, []):
        for m in re.finditer(r'(?<![\d.])' + a + r'(?!\d)', s): pon(m.start(), v, m[0])
    for m in re.finditer(r'2026', s):
        a = re.sub(r' ?[‐] ?', '', pl(m.start() - 75, m.start())); d = pl(m.end(), m.end() + 45); g = pl(m.start() - 12, m.start())
        if g.endswith(('244-', '13-', '‑')): continue
        if (re.search(r'(salarios? mínimos?|mínimos?|mínimo) (vigentes? )?(no agrícolas? )?(de |en |para |y |\()*$', a, re.I) or re.search(r'(500.?285|51,024)\)? en $', a) or re.search(r'^\W{0,3}(rige|el Acuerdo|el AG |\)? ?el salario mínimo)', d)
            or (re.search(r'desde el 1 de enero de $', a) and 'salario' in pl(m.start() - 400, m.end())) or re.search(r'^, (circunscripción|departa|resto)', d) or re.search(r'(Actividad \(|Valor de referencia \(|cuotas y prestaciones \(|para costos, |circunscripción 1 en |Costo laboral en Guatemala, )$', a)):
            pon(m.start(), '2027', 'año')
    return [x for _, q in R for x in q]
def pagina(pdf, pg, n, lib, log):
    F = pg.Resources.get('/Font', {}); C = {}
    ops = list(pikepdf.parse_content_stream(pg)); T = []; P = []; f = None
    for i, o in enumerate(ops):
        k = str(o.operator)
        if k == 'Tf':
            f = str(o.operands[0])
            if f not in C and '/ToUnicode' in F[f] and F[f].Subtype == '/Type0': m = cmap(F[f]); C[f] = (m, {c: g for g, c in reversed(list(m.items()))})
        elif k in ('TJ', 'Tj') and f in C:
            L = o.operands[0] if k == 'TJ' else [o.operands[0]]
            for j, e in enumerate(L):
                if isinstance(e, pikepdf.String):
                    b = bytes(e)
                    for q in range(0, len(b) - 1, 2):
                        c = C[f][0].get(b[q] * 256 + b[q + 1], '?') or '?'
                        for h in c: T.append(h); P.append((i, j, q, f))
            T.append(' '); P.append(None)
    s = ''.join(T); cam = {}
    for z, x in cambios(s, lib, n, log):
        g = P[z] and C[P[z][3]][1].get(x)
        if g is None and s[max(0, z - 16):z].endswith('para costos, 202'):  # el encabezado no tiene el 7 en su letra: queda sin año
            for y in range(z - 5, z + 1):
                if P[y]: cam[P[y][:3]] = C[P[y][3]][1][' ']
            continue
        if g is None: log.append((n, 'SIN GLIFO', x, s[max(0, z - 50):z + 40])); continue
        cam[P[z][:3]] = g
    if cam:
        for (i, j, q), g in cam.items():
            o = ops[i]; L = o.operands[0]; tj = str(o.operator) == 'TJ'; e = L[j] if tj else L; b = bytearray(bytes(e)); b[q] = g >> 8; b[q + 1] = g & 255
            if tj: L[j] = pikepdf.String(bytes(b))
            else: ops[i] = pikepdf.ContentStreamInstruction([pikepdf.String(bytes(b))], o.operator)
        pg.Contents = pdf.make_stream(pikepdf.unparse_content_stream(ops))
    return bool(cam)
def libro(a, b, lib=''):
    pdf = pikepdf.open(a); log = []; H = []
    import subprocess
    tx = subprocess.run(['pdftotext', '-layout', a, '-'], capture_output=True, text=True).stdout.split('\f')
    for n, pg in enumerate(pdf.pages, 1):
        if not re.search(r'2026|002|256|51.024|500.285|112\.10|124\.64', tx[n - 1]) or not re.search(r'salario|contribuyente|jornal|deducci|mínimo|256-2025', tx[n - 1], re.I): continue
        if pagina(pdf, pg, n, lib, log): H.append(n)
    if b != '-':
        with pdf.open_outline() as o:
            def r(L):
                for i in L:
                    i.title = re.sub(r'(salarios? mínimos? (?:de )?|para costos, )2026', r'\g<1>2027', i.title, flags=re.I).replace('256-2025', '244-2026'); r(i.children)
            r(o.root)
        pdf.save(b)
    return H, log
if __name__ == '__main__':
    H, log = libro(sys.argv[1], sys.argv[2], (sys.argv + [''])[3]); print(H)
    for l in log: print(*l, sep=' | ')
