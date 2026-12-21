# -*- coding: utf-8 -*-
"""Genera un Excel por plantilla a partir de spec.py.  Uso: python3 gen_xlsx.py <salida_dir> [--lleno]
--lleno escribe el valor guía en cada entrada (solo para pruebas, nunca para entregar)."""
import sys, os, re, math, datetime
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from spec import spec
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side, Protection
from openpyxl.comments import Comment
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.formatting.rule import FormulaRule
from openpyxl.chart import BarChart, Reference
from openpyxl.chart.label import DataLabelList
from openpyxl.utils import get_column_letter as L
from openpyxl.worksheet.properties import PageSetupProperties

NEGRO, DOR, DOR2, DORC, GRIS = '111111', 'B8892B', 'D9B45A', 'FBF5E6', '6B6455'
OK, WARN, BAD = '1E7B34', 'B26A00', 'C62828'
FONT = 'Calibri'
thin = Side(style='thin', color='D8CCAE'); BOX = Border(left=thin, right=thin, top=thin, bottom=thin)
FMT = {'pct': '0.0%', 'q': '"Q" #,##0.00', 'num': '#,##0.00', 'ent': '#,##0', 'fecha': 'dd/mm/yyyy', 'txt': '@'}
W0, WN, WM = 42, 15, 5.6   # ancho col A, B..H, columnas extra
NCOL = 8

def fill(c): return PatternFill('solid', start_color=c, end_color=c)
def guia_num(g):
    s = str(g).replace(' ', '').replace(',', '')
    try: return float(s)
    except ValueError: return None
def guia_val(f):
    g, t = f.get('g', ''), f['tipo']
    if t == 'fecha':
        d, m, y = map(int, g.split('/')); return datetime.date(y, m, d)
    if t == 'hora':
        h, mi = map(int, g.split(':')); return datetime.time(h, mi)
    if t in ('num', 'ent'): return guia_num(g)
    return g

REF = re.compile(r'\{(\?)?([A-Za-z0-9_]*)(?:\.([A-Za-z0-9_]+))?\}')
def split_str(expr):
    """Separa literales de texto para no tocar su contenido."""
    return re.split(r'("[^"]*")', expr)

class Hoja:
    def __init__(s, p):
        s.p = p; s.wb = Workbook(); s.ws = s.wb.active; s.ws.title = 'Plantilla'
        s.ls = s.wb.create_sheet('Listas'); s.ls.sheet_state = 'hidden'; s.nlist = 0; s.listas = {}
        s.cell = {}; s.rng = {}; s.req = []; s.r = 1; s.maxcol = NCOL; s.dv = {}
        s.inputs = []  # (celda, campo)
        s.txtcols = []
        s.pre = {}

    # ---------- utilidades de formato
    def put(s, r, c, v=None, bold=False, color=NEGRO, size=11, bg=None, wrap=True, h='left', v_='center', italic=False, fmt=None, border=False):
        x = s.ws.cell(r, c)
        if v is not None: x.value = v
        x.font = Font(name=FONT, bold=bold, color=color, size=size, italic=italic)
        if bg: x.fill = fill(bg)
        x.alignment = Alignment(wrap_text=wrap, horizontal=h, vertical=v_)
        if fmt: x.number_format = fmt
        if border: x.border = BOX
        return x
    def merge(s, r, c1, c2, r2=None):
        if c2 > c1 or (r2 and r2 > r): s.ws.merge_cells(start_row=r, start_column=c1, end_row=r2 or r, end_column=c2)
    def cw(s, c):
        an = s.p.get('anchos', {})
        if L(c) in an: return an[L(c)]
        return W0 if c == 1 else (WN if c <= NCOL else WM)
    def width(s, c1, c2):
        return sum(s.cw(c) for c in range(c1, c2 + 1))
    def alto(s, r, texto, c1, c2, base=15.5, minimo=20):
        w = s.width(c1, c2) * 1.05
        lines = sum(max(1, math.ceil(len(t) / w)) for t in str(texto).split('\n'))
        h = max(minimo, lines * base + 5)
        cur = s.ws.row_dimensions[r].height or 0
        s.ws.row_dimensions[r].height = max(cur, h)
    def banda(s, texto):
        s.r += 1
        for c in range(1, s.maxcol + 1): s.put(s.r, c, bg=DOR)
        s.put(s.r, 1, texto.upper(), bold=True, color=NEGRO, size=11.5, bg=DOR, wrap=False)
        s.merge(s.r, 1, s.maxcol); s.ws.row_dimensions[s.r].height = 22; s.r += 1
    def lista(s, ops):
        k = '|'.join(ops)
        if k not in s.listas:
            s.nlist += 1; col = L(s.nlist)
            for i, o in enumerate(ops, 1): s.ls[f'{col}{i}'] = o
            s.listas[k] = f'Listas!${col}$1:${col}${len(ops)}'
        return s.listas[k]
    def validar(s, ref, f):
        t = f['tipo']; titulo = f['l'][:32]
        nota = f"{f['l']}." + (f" Unidad: {f['u']}." if f.get('u') else '') + (f" Valor guía: {f['g']}." if f.get('g') else '')
        if t == 'lista':
            dv = DataValidation(type='list', formula1=s.lista(f['op']), allow_blank=True)
            err = 'Elija una opción de la lista.'
        elif t in ('num', 'ent'):
            lo = f.get('min', -1e9); hi = f.get('max', 1e12)
            dv = DataValidation(type='decimal' if t == 'num' else 'whole', operator='between', formula1=str(lo), formula2=str(hi), allow_blank=True)
            err = f'Escriba un número entre {lo:g} y {hi:g}.' if 'max' in f else f'Escriba un número mayor o igual a {lo:g}.'
        elif t == 'fecha':
            dv = DataValidation(type='date', operator='between', formula1='36526', formula2='73415', allow_blank=True)
            err = 'Escriba una fecha válida (dd/mm/aaaa).'
        elif t == 'hora':
            dv = DataValidation(type='time', operator='between', formula1='0', formula2='0.999988', allow_blank=True)
            err = 'Escriba una hora válida (hh:mm).'
        else:
            dv = DataValidation(type='textLength', operator='lessThanOrEqual', formula1='2000' if t == 'largo' else '255', allow_blank=True)
            err = 'El texto es demasiado largo.'
        dv.promptTitle = titulo; dv.prompt = nota[:250]; dv.errorTitle = 'Dato no válido'; dv.error = err[:220]
        dv.showInputMessage = True; dv.showErrorMessage = True
        s.ws.add_data_validation(dv); dv.add(ref)
    def entrada(s, r, c, f, c2=None, comentario=True):
        x = s.put(r, c, bg=DORC, border=True, h='left' if f['tipo'] in ('texto', 'largo', 'lista') else 'center',
                  fmt={'fecha': 'dd/mm/yyyy', 'hora': 'hh:mm', 'num': '#,##0.####', 'ent': '0'}.get(f['tipo']))
        x.protection = Protection(locked=False)
        if c2:
            for cc in range(c + 1, c2 + 1):
                y = s.put(r, cc, bg=DORC, border=True); y.protection = Protection(locked=False)
            s.merge(r, c, c2)
        ref = f'{L(c)}{r}'
        s.validar(ref, f)
        if comentario:
            txt = f"DATO: {f['l']}\nUNIDAD: {f.get('u') or '—'}\nVALOR GUÍA: {f.get('g') or '—'}"
            cm = Comment(txt, 'Plantillas'); cm.width = 260; cm.height = 110; x.comment = cm
        if LLENO and f.get('g'):
            x.value = guia_val(f)
        s.inputs.append((ref, f))
        return ref

    # ---------- traducción de expresiones
    def xl(s, expr, fila=None, x=None):
        """Traduce {refs} a celdas. Devuelve (fórmula, celdas requeridas)."""
        req = []
        out = []
        for part in split_str(expr):
            if part.startswith('"'): out.append(part); continue
            def rep(m):
                opt, a, b = m.group(1), m.group(2), m.group(3)
                if a == '' and b:  # misma fila
                    ref = fila[b]
                    if not opt: req.append(ref)
                    return ref
                if b:
                    return s.rng.get((a, b)) or s.pre.get(('R', a, b)) or 'A1'
                ref = s.cell.get(a) or s.pre.get(a) or 'A1'
                if not opt: req.append(ref)
                return ref
            part = REF.sub(rep, part)
            if x: part = re.sub(r'\bx\b', x, part)
            out.append(part)
        return ''.join(out), req
    def formula(s, expr, fila=None):
        f, req = s.xl(expr, fila)
        req = list(dict.fromkeys(req))
        inner = f'IFERROR({f},"")'
        if req:
            cond = req[0] + '=""' if len(req) == 1 else 'OR(' + ','.join(r + '=""' for r in req) + ')'
            return f'=IF({cond},"",{inner})'
        return '=' + inner

    # ---------- secciones
    def cabecera(s, area):
        p = s.p; ws = s.ws
        for rr in (1, 2, 3):
            for c in range(1, s.maxcol + 1): s.put(rr, c, bg=NEGRO)
        s.put(1, 1, f"{p['id']} · {p['n']}", bold=True, color=DOR2, size=17, bg=NEGRO, wrap=False)
        s.merge(1, 1, s.maxcol); ws.row_dimensions[1].height = 32
        s.put(2, 1, f"Centro de Ingeniería Industrial · Plantillas de trabajo · {area}", color='E8DCC0', size=10.5, bg=NEGRO, wrap=False)
        s.merge(2, 1, s.maxcol); ws.row_dimensions[2].height = 18
        s.put(3, 1, 'Celdas en dorado claro: datos que usted escribe (vienen vacías; al seleccionar cada una aparece qué dato va, su unidad y un valor guía). Lo demás se calcula solo.', color='BFB49A', size=9.5, bg=NEGRO, italic=True)
        s.merge(3, 1, s.maxcol); s.alto(3, ws['A3'].value, 1, s.maxcol, base=13, minimo=18)
        s.r = 4
        s.banda('0 · Para qué sirve')
        s.put(s.r, 1, p['para'], size=11); s.merge(s.r, 1, s.maxcol); s.alto(s.r, p['para'], 1, s.maxcol); s.r += 1
        t = 'Base técnica: ' + p['base']
        s.put(s.r, 1, t, size=10, color=GRIS, italic=True); s.merge(s.r, 1, s.maxcol); s.alto(s.r, t, 1, s.maxcol, base=14); s.r += 1

    def campos(s, sec, n):
        s.banda(f'{n} · {sec["t"]}')
        for f in sec['campos']:
            r = s.r; t = f['tipo']
            lbl = f['l'] + (f" ({f['u']})" if f.get('u') else '')
            s.put(r, 1, lbl, size=11, border=True)
            if t in ('texto', 'largo'):
                ref = s.entrada(r, 2, f, NCOL)
                s.alto(r, lbl, 1, 1, minimo=48 if t == 'largo' else 21)
                if t == 'largo': s.ws.row_dimensions[r].height = max(s.ws.row_dimensions[r].height, 54)
                s.ws[ref].alignment = Alignment(wrap_text=True, vertical='top' if t == 'largo' else 'center')
            else:
                c2 = 4 if t == 'lista' else (3 if t == 'fecha' else None)
                ref = s.entrada(r, 2, f, c2)
                if t in ('num', 'ent') and f.get('u'): s.put(r, 3, f['u'], color=GRIS, size=10)
                gc = 5 if t == 'lista' else 4
                s.put(r, gc, f"Valor guía: {f['g']}" + (f" {f['u']}" if f.get('u') and t in ('num', 'ent') else ''), color='A09780', size=9.5, italic=True, wrap=False)
                s.merge(r, gc, NCOL)
                s.alto(r, lbl, 1, 1, minimo=21)
            s.cell[f['id']] = ref
            s.r += 1

    def tabla(s, sec, n, pre=False):
        """pre=True: solo reserva celdas (primera pasada)."""
        cols = sec['cols']; etq = sec.get('etq')
        # columnas de hoja
        mapa = []; c = 1
        if etq: c = 2
        for i, col in enumerate(cols):
            w = col.get('w', 14)
            if i == 0 and not etq: span = 1
            elif w >= 30: span = 2
            else: span = 1
            mapa.append((c, c + span - 1)); c += span
        last = mapa[-1]
        if c - 1 < NCOL and cols[-1]['tipo'] in ('texto', 'calc'): mapa[-1] = (last[0], NCOL)
        s.maxcol = max(s.maxcol, mapa[-1][1])
        if pre:
            r0 = s.r + 2 + (1 if sec.get('nota') else 0)
            filas = sec['filas']
            for (c1, _), col in zip(mapa, cols):
                s.rng[(sec['id'], col['id'])] = f'${L(c1)}${r0}:${L(c1)}${r0 + filas - 1}'
            if sec.get('crit'):
                cr = sec['crit']; c1 = mapa[0][0]
                s.rng[(sec['id'], 'crit')] = f'${L(c1)}${r0 + min(cr)}:${L(c1)}${r0 + max(cr)}'
            s.r = r0 + filas
            return mapa
        s.banda(f'{n} · {sec["t"]}')
        hr = s.r
        r0 = hr + 1; filas = sec['filas']
        for (c1, _), col in zip(mapa, cols):
            s.rng[(sec['id'], col['id'])] = f'${L(c1)}${r0}:${L(c1)}${r0 + filas - 1}'
        if sec.get('crit'):
            cr = sec['crit']; c1 = mapa[0][0]
            s.rng[(sec['id'], 'crit')] = f'${L(c1)}${r0 + min(cr)}:${L(c1)}${r0 + max(cr)}'
        if etq: s.put(hr, 1, 'Punto a verificar' if (sec.get('check') or sec.get('puntaje')) else 'Concepto', bold=True, color=DOR2, bg=NEGRO, border=True)
        for (c1, c2), col in zip(mapa, cols):
            t = col['l'] + (f" ({col['u']})" if col.get('u') and col['tipo'] != 'calc' else (f" ({col['u']})" if col.get('u') else ''))
            s.put(hr, c1, t, bold=True, color=DOR2, bg=NEGRO, border=True, h='center', size=10)
            for cc in range(c1 + 1, c2 + 1): s.put(hr, cc, bg=NEGRO, border=True)
            s.merge(hr, c1, c2)
            s.alto(hr, t, c1, c2, base=13.5, minimo=30)
        s.r += 1
        filas = sec['filas']
        for i in range(filas):
            r = s.r; fila = {}
            if etq:
                crit = i in sec.get('crit', [])
                s.put(r, 1, ('★ ' if crit else '') + etq[i], border=True, size=10.5, bold=crit)
                s.alto(r, etq[i], 1, 1, minimo=20)
            for (c1, c2), col in zip(mapa, cols): fila[col['id']] = f'{L(c1)}{r}'
            for (c1, c2), col in zip(mapa, cols):
                if col['tipo'] == 'calc':
                    x = s.put(r, c1, s.formula(col['f'], fila), border=True, fmt=FMT[col['fmt']], h='center', bg='F3EEE2', bold=col['fmt'] == 'txt')
                    for cc in range(c1 + 1, c2 + 1): s.put(r, cc, border=True, bg='F3EEE2')
                    s.merge(r, c1, c2)
                    if col['fmt'] == 'txt': s.txtcols.append(f'{L(c1)}{r}')
                else:
                    s.entrada(r, c1, col, c2 if c2 > c1 else None, comentario=(i == 0))
            if not etq: s.ws.row_dimensions[r].height = 20
            s.r += 1
        if sec.get('crit'):
            s.put(s.r, 1, '★ Punto crítico: si no cumple, el equipo no se opera.', italic=True, color=BAD, size=9.5); s.merge(s.r, 1, NCOL); s.r += 1

    def firmas(s, sec, n):
        s.banda(f'{n} · Firmas')
        roles = sec['roles']
        pos = {1: [(1, 1)], 2: [(1, 1), (3, 6)], 3: [(1, 1), (3, 5), (6, 8)]}[len(roles)]
        r = s.r; s.ws.row_dimensions[r].height = 46
        for (c1, c2), rol in zip(pos, roles):
            for cc in range(c1, c2 + 1):
                s.put(r, cc).border = Border(bottom=Side(style='medium', color=NEGRO))
                s.ws.cell(r, cc).protection = Protection(locked=False)
                s.put(r + 1, cc)
            s.merge(r, c1, c2)
            s.put(r + 1, c1, f'Nombre y firma · {rol}', size=9.5, color=GRIS, h='center'); s.merge(r + 1, c1, c2)
        s.r += 2

    def resultados(s, n, pre=False):
        p = s.p
        if pre:
            s.r += 3
            for rs in p['res']:
                s.cell[rs['id']] = f'$B${s.r}'; s.r += 1
            return
        s.banda(f'{n} · Resultados y verificación')
        for i, rs in enumerate(p['res']): s.cell[rs['id']] = f'$B${s.r + 2 + i}'
        # datos que faltan
        req = []
        for rs in p['res']:
            req += s.xl(rs['e'])[1]
            if rs.get('sem'): req += s.xl(rs['sem'][0], x='B1')[1]
        req = [x for x in dict.fromkeys(req) if x not in [s.cell[r['id']] for r in p['res']]]
        s.put(s.r, 1, 'Datos que faltan para completar los resultados', bold=True, border=True)
        fx = '=' + ('+'.join(f'({c}="")' for c in req) if req else '0')
        s.put(s.r, 2, fx, bold=True, border=True, h='center', fmt='0', color=BAD)
        s.put(s.r, 3, 'Los resultados quedan en blanco hasta que estén todos los datos que usan.', italic=True, color=GRIS, size=9.5); s.merge(s.r, 3, NCOL)
        s.r += 1
        hr = s.r
        for c, t in zip((1, 2, 3, 4, 5), ('Resultado', 'Valor', 'Unidad', 'Semáforo', 'Fórmula y criterio de referencia')):
            s.put(hr, c, t, bold=True, color=DOR2, bg=NEGRO, border=True, h='center' if c > 1 else 'left')
        for cc in range(6, NCOL + 1): s.put(hr, cc, bg=NEGRO, border=True)
        s.merge(hr, 5, NCOL); s.r += 1
        for rs in p['res']:
            r = s.r; ref = f'B{r}'
            s.put(r, 1, rs['l'], bold=True, border=True)
            s.put(r, 2, s.formula(rs['e']), bold=True, border=True, h='center', fmt=FMT[rs['fmt']], bg='F3EEE2', color='5A4410')
            s.put(r, 3, rs.get('u', ''), color=GRIS, border=True, h='center', size=10)
            if rs.get('sem'):
                ok, rev = rs['sem']
                okf, r1 = s.xl(ok, x=ref); revf, r2 = s.xl(rev, x=ref)
                rq = list(dict.fromkeys([ref] + r1 + r2))
                cond = 'OR(' + ','.join(x + '=""' for x in rq) + ')'
                s.put(r, 4, f'=IF({cond},"",IFERROR(IF({okf},"CUMPLE",IF({revf},"REVISAR","NO CUMPLE")),""))', bold=True, border=True, h='center')
                s.txtcols.append(f'D{r}')
            else:
                s.put(r, 4, '', border=True)
            t = rs['fx'] + (f"\nCriterio: {rs['crit']}" if rs.get('crit') else '')
            s.put(r, 5, t, size=10, border=True, color='3A3428')
            for cc in range(6, NCOL + 1): s.put(r, cc, border=True)
            s.merge(r, 5, NCOL); s.alto(r, t, 5, NCOL, base=14, minimo=22); s.alto(r, rs['l'], 1, 1, minimo=22)
            s.r += 1

    def grafica(s, n):
        g = s.p['graf']
        s.banda(f'{n} · Gráfica · {g["t"]}')
        r0 = s.r
        s.put(r0, 1, 'Concepto', bold=True, color=DOR2, bg=NEGRO, border=True); s.put(r0, 2, 'Valor', bold=True, color=DOR2, bg=NEGRO, border=True, h='center')
        for i, (cat, v) in enumerate(zip(g['cats'], g['vals'])):
            r = r0 + 1 + i
            s.put(r, 1, cat, border=True, size=10)
            f, req = s.xl(v); req = list(dict.fromkeys(req))
            fx = (f'=IF(OR({",".join(x + chr(61) + chr(34) * 2 for x in req)}),0,IFERROR(N({f}),0))' if req else f'=IFERROR(N({f}),0)')
            s.put(r, 2, fx, border=True, h='center', fmt=FMT[g['fmt']] if g['fmt'] != 'txt' else 'General')
        rN = r0 + len(g['cats'])
        ch = BarChart(); ch.type = 'col'; ch.style = 10; ch.title = g['t']; ch.legend = None
        ch.add_data(Reference(s.ws, min_col=2, min_row=r0, max_row=rN), titles_from_data=True)
        ch.set_categories(Reference(s.ws, min_col=1, min_row=r0 + 1, max_row=rN))
        ser = ch.series[0]; ser.graphicalProperties.solidFill = DOR; ser.graphicalProperties.line.solidFill = NEGRO
        ch.dataLabels = DataLabelList(); ch.dataLabels.showVal = True
        ch.dataLabels.showCatName = False; ch.dataLabels.showSerName = False; ch.dataLabels.showLegendKey = False; ch.dataLabels.showPercent = False
        ch.y_axis.numFmt = FMT[g['fmt']] if g['fmt'] != 'txt' else 'General'; ch.y_axis.majorGridlines = None
        ch.y_axis.delete = False; ch.x_axis.delete = False
        ch.height = 8.5; ch.width = max(12, min(30, (s.width(3, s.maxcol) - 4) * 0.2))
        s.ws.add_chart(ch, f'C{r0}')
        s.r = max(rN + 1, r0 + 18)

    def construir(s, area):
        p = s.p
        s.r = 1
        s.cabecera(area)
        n = 1
        for sec in p['sec']:
            if sec['k'] == 'campos': s.campos(sec, n)
            elif sec['k'] == 'tabla': s.tabla(sec, n)
            else: continue
            n += 1
        s.resultados(n); n += 1
        s.grafica(n); n += 1
        for sec in p['sec']:
            if sec['k'] == 'firmas': s.firmas(sec, n)
        s.terminar()

    def terminar(s):
        ws = s.ws
        ws.column_dimensions['A'].width = W0
        for c in range(2, s.maxcol + 1): ws.column_dimensions[L(c)].width = s.cw(c)
        # semáforos y estados de texto
        rngs = ' '.join(s.txtcols)
        if rngs:
            for palabra, color in (('CUMPLE', OK), ('OK', OK), ('APROBADO', OK), ('OPERAR', OK), ('REVISAR', WARN), ('OPERAR Y REPORTAR', WARN),
                                   ('NO CUMPLE', BAD), ('FALLA', BAD), ('VENCIDO', BAD), ('VENCIDA', BAD), ('REPROBADO', BAD), ('NO OPERAR', BAD), ('●', DOR)):
                for rg in s.txtcols:
                    pass
            # una regla por palabra sobre todas las celdas
            for palabra, color in (('NO CUMPLE', BAD), ('NO OPERAR', BAD), ('OPERAR Y REPORTAR', WARN), ('REVISAR', WARN), ('CUMPLE', OK), ('OPERAR', OK),
                                   ('FALLA', BAD), ('VENCIDO', BAD), ('VENCIDA', BAD), ('REPROBADO', BAD), ('APROBADO', OK), ('OK', OK)):
                first = s.txtcols[0].replace('$', '')
                ws.conditional_formatting.add(rngs, FormulaRule(formula=[f'{first}="{palabra}"'], stopIfTrue=True,
                                              fill=fill(color), font=Font(name=FONT, color='FFFFFF', bold=True)))
        ws.freeze_panes = 'A4'
        ws.sheet_view.showGridLines = False
        ws.sheet_view.zoomScale = 100
        ws.page_setup.orientation = 'landscape' if s.maxcol > NCOL else 'portrait'
        ws.page_setup.paperSize = ws.PAPERSIZE_LETTER
        ws.page_setup.fitToWidth = 1; ws.page_setup.fitToHeight = 0
        ws.sheet_properties.pageSetUpPr = PageSetupProperties(fitToPage=True)
        ws.print_options.horizontalCentered = True
        ws.page_margins.left = ws.page_margins.right = 0.4; ws.page_margins.top = ws.page_margins.bottom = 0.5
        ws.print_title_rows = '1:2'
        ws.print_area = f'A1:{L(s.maxcol)}{s.r}'
        ws.oddFooter.center.text = '&8Centro de Ingeniería Industrial · ' + s.p['id'] + ' · Página &P de &N'
        ws.protection.sheet = True; ws.protection.formatColumns = False; ws.protection.formatRows = False
        ws.protection.formatCells = False
        s.wb.properties.title = f"{s.p['id']} {s.p['n']}"; s.wb.properties.creator = 'Centro de Ingeniería Industrial'

LLENO = False
CARPETAS = {'rep': '1_Reportes_de_operacion', 'chk': '2_Checklists_e_inspecciones', 'man': '3_Mantenimiento', 'act': '4_Actas_y_registros',
            'com': '5_Cotizaciones_y_compras', 'mej': '6_Mejora_continua'}
def generar(out):
    sp = spec(); areas = {a[0]: (i + 1, a[1]) for i, a in enumerate(sp['areas'])}
    rutas = []
    for p in sp['plantillas']:
        num, an = areas[p['a']]
        d = f"{out}/{CARPETAS[p['a']]}"
        os.makedirs(d, exist_ok=True)
        h0 = Hoja(p); h0.construir(an)
        h = Hoja(p); h.maxcol = h0.maxcol; h.pre = dict(h0.cell); h.pre.update({('R',) + k: v for k, v in h0.rng.items()}); h.construir(an)
        assert h.cell == h0.cell and h.rng == h0.rng, p['id']
        f = f'{d}/{p["arch"]}.xlsx'; h.wb.save(f); rutas.append((p, f, h))
    return rutas

if __name__ == '__main__':
    LLENO = '--lleno' in sys.argv
    out = sys.argv[1]
    mapa = {}
    for p, f, h in generar(out):
        print(f)
        mapa[p['id']] = dict(f=f, res={r['id']: h.cell[r['id']].replace('$', '') for r in p['res']})
    import json; json.dump(mapa, open(out + '/mapa.json', 'w'))
