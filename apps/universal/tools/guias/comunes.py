# Estructuras y conversión del marcado de fórmulas a HTML (compartido por el PDF y el módulo web)
import re, html

def F(nombre, formula, donde, guia=''):
    return {'n': nombre, 'f': formula, 'd': donde, 'g': guia}

def S(titulo, formulas):
    return {'t': titulo, 'fs': formulas}

def L(num, bid, titulo, sub, area, secciones):
    return {'num': num, 'id': bid, 't': titulo, 's': sub, 'a': area, 'sec': secciones}

C = None  # reservado

def _grupo(s, i):
    """Lee {…} balanceado desde s[i] == '{'; devuelve (contenido, índice siguiente)."""
    assert s[i] == '{', s[i:i + 20]
    n, j = 0, i
    while j < len(s):
        if s[j] == '{': n += 1
        elif s[j] == '}':
            n -= 1
            if n == 0: return s[i + 1:j], j + 1
        j += 1
    raise ValueError('llave sin cerrar: ' + s)

def fx(s):
    """Marcado → HTML. _{} ^{} \\f{}{} \\r{} \\left( \\right) \\overline{}"""
    out, i = [], 0
    while i < len(s):
        c = s[i]
        if s.startswith('\\f{', i):
            a, j = _grupo(s, i + 2); b, j = _grupo(s, j)
            out.append(f'<span class="fr"><span class="nu">{fx(a)}</span><span class="de">{fx(b)}</span></span>'); i = j
        elif s.startswith('\\r{', i):
            a, j = _grupo(s, i + 2)
            out.append(f'<span class="rt"><span class="rs">√</span><span class="ri">{fx(a)}</span></span>'); i = j
        elif s.startswith('\\overline{', i):
            a, j = _grupo(s, i + 9)
            out.append(f'<span class="ov">{fx(a)}</span>'); i = j
        elif s.startswith('\\left', i):
            out.append(f'<span class="pg">{html.escape(s[i + 5])}</span>'); i += 6
        elif s.startswith('\\right', i):
            out.append(f'<span class="pg">{html.escape(s[i + 6])}</span>'); i += 7
        elif c in '_^' and i + 1 < len(s) and s[i + 1] == '{':
            a, j = _grupo(s, i + 1)
            t = 'sub' if c == '_' else 'sup'
            out.append(f'<{t}>{fx(a)}</{t}>'); i = j
        elif s.startswith('   ;   ', i):
            out.append('<span class="sep"></span>'); i += 7
        else:
            out.append(html.escape(c)); i += 1
    return ''.join(out)

def texto(s):
    """Marcado → texto plano legible (para copiar, buscar y exportar)."""
    s = s.replace('   ;   ', ' ; ')
    for _ in range(6):
        s2 = re.sub(r'\\f\{([^{}]*)\}\{([^{}]*)\}', lambda m: f'({m.group(1)})/({m.group(2)})', s)
        s2 = re.sub(r'\\r\{([^{}]*)\}', r'√(\1)', s2)
        s2 = re.sub(r'\\overline\{([^{}]*)\}', r'\1̄', s2)
        s2 = re.sub(r'_\{([^{}]*)\}', lambda m: m.group(1) if len(m.group(1)) <= 1 else '_' + m.group(1), s2)
        s2 = re.sub(r'\^\{([^{}]*)\}', lambda m: '^' + (m.group(1) if len(m.group(1)) <= 1 else '(' + m.group(1) + ')'), s2)
        if s2 == s: break
        s = s2
    s = s.replace('\\left', '').replace('\\right', '')
    s = re.sub(r'(?<![A-Za-zα-ω])\(([A-Za-zα-ωΑ-Ω0-9.]+)\)/', r'\1/', s)
    s = re.sub(r'/\(([A-Za-zα-ωΑ-Ω0-9.]+)\)', r'/\1', s)
    return s

def sub_txt(t):
    """Texto con subíndices sueltos (I_cc, f_mín) → marcado _{…}"""
    return re.sub(r'(?<=[A-Za-zλ])_([A-Za-z0-9áéíóú]+)', r'_{\1}', t)

def donde(d):
    """'sím: desc [u] | …' → [[sím_html, sím_texto, desc_html, unidad, desc_texto]]"""
    r = []
    for e in d.split(' | '):
        sym, _, rest = e.partition(': ')
        if not rest: raise ValueError('entrada «donde» sin «: » → ' + e)
        m = re.match(r'^(.*?)\s*\[([^\[\]]+)\]$', rest)
        desc, u = (m.group(1), m.group(2)) if m else (rest, '')
        r.append([fx(sym), texto(sym), fx(sub_txt(desc)), u, desc])
    return r
