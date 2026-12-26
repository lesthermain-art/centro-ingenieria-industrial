"""Motor único: especificación -> Excel (openpyxl) + datos JS para la página HTML.
Paleta negro y dorado. Un archivo por calculadora."""
import json, math, os, re
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side, Protection
from openpyxl.comments import Comment
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.formatting.rule import FormulaRule
from openpyxl.chart import ScatterChart, Reference, Series
from openpyxl.drawing.image import Image as XLImage
from openpyxl.chart.marker import Marker
from openpyxl.chart.shapes import GraphicalProperties
from openpyxl.drawing.line import LineProperties
from openpyxl.chart.layout import Layout, ManualLayout
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.pagebreak import Break
from expr import parse, to_excel, to_js, vars_in, subst

NEGRO, NEGRO2, DORADO, DORADO2, CREMA = '111111', '2B2B2B', 'B8892B', 'D9B45A', 'FBF5E6'
VERDE, AMBAR, ROJO = '1E7B34', 'B26A00', 'C62828'
GRIS = '6B6B6B'
FONT = 'Calibri'
FMATH = 'Cambria Math'
WIDTHS = {'A': 2.5, 'B': 44, 'C': 11, 'D': 19, 'E': 13, 'F': 62, 'G': 2.5}
TEXT_W = sum(WIDTHS[c] for c in 'BCDEF')

TABLES = {}  # nombre -> dict(cols=[...], rows=[[...]]) para hoja 'Tablas'

def fill(c): return PatternFill('solid', fgColor=c)


def short_title(t, n=32):
    t = t.split(':')[0].split(' (')[0]
    if len(t) <= n: return t
    w = t[:n + 1].rsplit(' ', 1)[0]
    return w[:n]
thin_g = Side(style='thin', color=DORADO2)
thin_l = Side(style='thin', color='D9D9D9')
med_g = Side(style='medium', color=DORADO)
B_IN = Border(left=med_g, right=med_g, top=med_g, bottom=med_g)
B_ROW = Border(bottom=thin_l)

def lines_needed(text, width_chars, font_size=11):
    cpl = max(10, int(width_chars * 1.15 * 11 / font_size))
    n = 0
    for para in str(text).split('\n'):
        n += max(1, math.ceil(len(para) / cpl))
    return n

def row_h(text, width_chars, font_size=11, minh=18):
    return max(minh, lines_needed(text, width_chars, font_size) * (font_size * 1.38) + 6)


class Calc:
    def __init__(s, spec):
        s.s = spec
        s.inputs = spec['inputs']
        s.aux = spec.get('aux', [])
        s.res = spec['res']
        s.checks = spec.get('checks', [])
        s.ivars = [i['v'] for i in s.inputs]
        s.byv = {i['v']: i for i in s.inputs}
        items = s.aux + s.res
        s.ast = {it['v']: parse(it['e']) for it in items}
        allv = set(s.ivars) | set(s.ast)
        for it in items:
            miss = vars_in(s.ast[it['v']]) - allv
            if miss: raise ValueError(f"{spec['code']}: {it['v']} usa variables no definidas: {miss}")
        defined = set(s.ivars); order = []; pend = list(items)
        while pend:
            prog = False
            for it in list(pend):
                if vars_in(s.ast[it['v']]) <= defined:
                    order.append(it); defined.add(it['v']); pend.remove(it); prog = True
            if not prog: raise ValueError(f"{spec['code']}: dependencia circular en {[i['v'] for i in pend]}")
        s.calc_items = order
        for ch in s.checks:
            a = parse(ch['e'])
            miss = vars_in(a) - defined
            if miss: raise ValueError(f"{spec['code']}: verificación usa {miss}")
            ch['_ast'] = a
        ch = spec.get('chart')
        if ch and ch.get('curve'):
            defined2 = defined | {'X'}
            for k in ('ye', 'x0', 'x1', 'px', 'py') + (('lim',) if ch.get('lim') else ()):
                a = parse(ch[k]); miss = vars_in(a) - defined2
                if miss: raise ValueError(f"{spec['code']}: chart {k} usa {miss}")
                ch['_' + k] = a
        elif ch:
            for k in ('x', 'y'):
                if ch[k] not in defined: raise ValueError(f"{spec['code']}: chart {k} {ch[k]}")
            if ch['x'] not in s.ivars: raise ValueError('chart x debe ser entrada')
            if ch.get('lim'):
                ch['_lim'] = parse(ch['lim'])

    def expand(s, a, keep=()):
        """Sustituye aux/res hasta dejar sólo entradas."""
        for _ in range(60):
            vs = vars_in(a) - set(s.ivars) - set(keep)
            if not vs: return a
            a = subst(a, {v: s.ast[v] for v in vs})
        raise ValueError('expansión circular')


def _deps(c, v, memo):
    if v in memo: return memo[v]
    if v in c.ivars: memo[v] = {v}; return memo[v]
    out = set()
    for w in vars_in(c.ast[v]): out |= _deps(c, w, memo)
    memo[v] = out | {v}; return memo[v]


def _expand_dep(c, a, x):
    memo = {}
    for _ in range(80):
        vs = {v for v in vars_in(a) - set(c.ivars) if v in c.ast and x in _deps(c, v, memo)}
        if not vs: return a
        a = subst(a, {v: c.ast[v] for v in vs})
    raise ValueError('expansión circular')
Calc.expand_dep = _expand_dep


def tab_ref(name):
    t = TABLES[name]
    return t


def build_xlsx(spec, path, book_title):
    c = Calc(spec)
    wb = Workbook()
    ws = wb.active
    ws.title = 'Calculadora'
    ws.sheet_view.showGridLines = False
    ws.sheet_view.zoomScale = 100
    for col, w in WIDTHS.items():
        ws.column_dimensions[col].width = w
    for col in 'HIJKLMNOP':
        ws.column_dimensions[col].hidden = True
    # Tablas
    used_tabs = set()
    for it in c.inputs:
        if it.get('seltab'): used_tabs.add(it['seltab'])
    for e in [x['e'] for x in c.calc_items] + [x['e'] for x in c.checks]:
        for m in re.finditer(r'TAB2\("([A-Z0-9_]+)"', e): used_tabs.add(m.group(1))
    for n_ in spec.get('fuente') or []: used_tabs.add(n_)
    tab_order = [n_ for n_ in (spec.get('fuente') or []) if n_ in used_tabs] + sorted(used_tabs - set(spec.get('fuente') or []))
    tabpos = {}
    LST = {'ws': None, 'col': 0, 'cache': {}}
    def list_range(opts):
        key = tuple(opts)
        if key in LST['cache']: return LST['cache'][key]
        if LST['ws'] is None:
            LST['ws'] = wb.create_sheet('Listas'); LST['ws'].sheet_state = 'hidden'; LST['ws'].protection.sheet = True
        LST['col'] += 1; cl = get_column_letter(LST['col'])
        for i, o in enumerate(opts): LST['ws'].cell(i + 1, LST['col'], o)
        rg = f"Listas!${cl}$1:${cl}${len(opts)}"
        LST['cache'][key] = rg; return rg
    if used_tabs:
        show = any(TABLES[n].get('show') for n in used_tabs)
        hidden_ws = None; hcol = 1
        for name in tab_order:
            t = TABLES[name]
            if show and t.get('show'):
                sname = t.get('sheet', name.title())
                wt = wb.create_sheet(sname); wt.sheet_view.showGridLines = False
                ncol = max(8, len(t['cols']))
                wt.merge_cells(start_row=1, start_column=1, end_row=1, end_column=ncol)
                wt['A1'] = f"{spec['code']}  ·  {t.get('title', name)}"
                wt['A1'].font = Font(name=FONT, size=15, bold=True, color=DORADO2); wt.row_dimensions[1].height = 28
                wt.merge_cells(start_row=2, start_column=1, end_row=2, end_column=ncol)
                wt['A2'] = t.get('desc', 'Tabla de referencia que la hoja Calculadora lee para recomendar el equipo. No se edita.')
                wt['A2'].font = Font(name=FONT, size=10, color='E8E1CF', italic=True); wt.row_dimensions[2].height = 30
                wt['A2'].alignment = Alignment(wrap_text=True, vertical='center')
                for rr_ in (1, 2):
                    for cc in range(1, ncol + 1): wt.cell(rr_, cc).fill = fill(NEGRO)
                r0, col = 4, 1
                for j, h in enumerate(t['cols']):
                    x = wt.cell(r0, col + j, h); x.font = Font(name=FONT, bold=True, color='FFFFFF', size=10)
                    x.fill = fill(NEGRO2); x.alignment = Alignment(wrap_text=True, horizontal='center', vertical='center')
                    wt.column_dimensions[get_column_letter(col + j)].width = t.get('widths', {}).get(j, 14)
                wt.row_dimensions[r0].height = 58
                for i, rw_ in enumerate(t['rows']):
                    for j, v in enumerate(rw_):
                        x = wt.cell(r0 + 1 + i, col + j, v)
                        x.font = Font(name=FONT, size=10); x.alignment = Alignment(wrap_text=True, vertical='center', horizontal='left' if isinstance(v, str) else 'center')
                        x.border = Border(bottom=thin_l)
                        if i % 2: x.fill = fill('FBF8F0')
                    hmax = max(row_h(str(v), t.get('widths', {}).get(j, 14), 10) for j, v in enumerate(rw_))
                    wt.row_dimensions[r0 + 1 + i].height = max(18, hmax * 1.25)
                wt.freeze_panes = 'B5'
                wt.page_setup.orientation = 'landscape'; wt.page_setup.paperSize = wt.PAPERSIZE_LEGAL
                wt.page_setup.fitToWidth = 1; wt.page_setup.fitToHeight = 0
                wt.sheet_properties.pageSetUpPr.fitToPage = True
                wt.page_margins.left = wt.page_margins.right = 0.3
                wt.print_title_rows = '4:4'
                wt.protection.sheet = True
                a = r0 + 1
            else:
                if hidden_ws is None:
                    hidden_ws = wb.create_sheet('Tablas'); hidden_ws.sheet_state = 'hidden'; hidden_ws.protection.sheet = True
                wt = hidden_ws; sname = 'Tablas'; col = hcol; r0 = 1
                wt.cell(r0, col, t.get('title', name)).font = Font(name=FONT, bold=True, size=12, color=DORADO)
                for j, h in enumerate(t['cols']):
                    wt.cell(r0 + 1, col + j, h).font = Font(name=FONT, bold=True, size=10)
                for i, rw_ in enumerate(t['rows']):
                    for j, v in enumerate(rw_): wt.cell(r0 + 2 + i, col + j, v)
                a = r0 + 2
                hcol += len(t['cols']) + 1
            n = len(t['rows'])
            c1, c2 = get_column_letter(col), get_column_letter(col + len(t['cols']) - 1)
            b = a + n - 1
            tabpos[name] = dict(rng=f"{sname}!${c1}${a}:${c2}${b}", first=f"{sname}!${c1}${a}:${c1}${b}",
                                labcol=t.get('labcol', 0), n=n, col=col)

    r = 1
    ws.row_dimensions[1].height = 34
    ws.merge_cells('B1:F1')
    h = ws['B1']; h.value = f"{spec['code']}  ·  {spec['name']}"
    h.font = Font(name=FONT, size=18, bold=True, color=DORADO2)
    h.alignment = Alignment(vertical='center', horizontal='left', indent=1)
    ws.merge_cells('B2:F2')
    h2 = ws['B2']; h2.value = f"{spec['area_t']}  ›  {spec['tema_t']}  ·  {book_title}  ·  {spec['sec']}"
    h2.font = Font(name=FONT, size=10, color='E8E1CF'); h2.alignment = Alignment(vertical='center', indent=1, wrap_text=True)
    ws.row_dimensions[2].height = max(28, row_h(h2.value, TEXT_W - 12, 10, 20))
    for rr in (1, 2):
        for cc in 'ABCDEFG':
            ws[f'{cc}{rr}'].fill = fill(NEGRO)
    for cc in 'ABCDEFG':
        ws[f'{cc}3'].fill = fill(DORADO)
    ws.row_dimensions[3].height = 4
    KPI = 5   # tablero resumen (se llena al final, cuando se conocen las filas)
    r = 8

    def section(title):
        nonlocal r
        ws.row_dimensions[r].height = 24
        for cc in 'BCDEF':
            ws[f'{cc}{r}'].fill = fill(NEGRO)
        ws.merge_cells(f'B{r}:F{r}')
        x = ws[f'B{r}']; x.value = title
        x.font = Font(name=FONT, size=12, bold=True, color=DORADO2)
        x.alignment = Alignment(vertical='center', indent=1)
        r += 1

    def textrow(txt, size=11, color='222222', italic=False, bg=None, bold=False, fname=FONT):
        nonlocal r
        ws.merge_cells(f'B{r}:F{r}')
        x = ws[f'B{r}']; x.value = txt
        x.font = Font(name=fname, size=size, color=color, italic=italic, bold=bold)
        x.alignment = Alignment(wrap_text=True, vertical='top', indent=1)
        if bg:
            for cc in 'BCDEF': ws[f'{cc}{r}'].fill = fill(bg)
        ws.row_dimensions[r].height = row_h(txt, TEXT_W - 6, size)
        r += 1

    def header(cols, merges=()):
        nonlocal r
        for cc, t in cols:
            x = ws[f'{cc}{r}']; x.value = t
            x.font = Font(name=FONT, size=10, bold=True, color='FFFFFF')
            x.fill = fill(NEGRO2)
            x.alignment = Alignment(horizontal='center' if cc != 'B' else 'left', vertical='center', indent=1 if cc == 'B' else 0)
        for m in merges: ws.merge_cells(m.format(r=r))
        ws.row_dimensions[r].height = 20
        r += 1

    # 0 · PARA QUÉ SIRVE
    section('0 · PARA QUÉ SIRVE')
    textrow(spec['para'])
    textrow('Base del cálculo: ' + spec['base'], size=10, color='444444')
    textrow(f"Sección del libro: {spec['sec']}", size=10, color=GRIS, italic=True)
    r += 1

    # 1 · DATOS
    section('1 · DATOS DE ENTRADA')
    header([('B', 'Dato'), ('C', 'Símbolo'), ('D', 'Valor'), ('E', 'Unidad'), ('F', 'Qué dato va y valor guía')])
    ref = {}
    in_rows = {}
    dvs = {}
    for it in c.inputs:
        if it.get('grp'):
            ws.merge_cells(f'B{r}:F{r}')
            gx = ws[f'B{r}']; gx.value = it['grp']
            gx.font = Font(name=FONT, size=11, bold=True, color=NEGRO)
            gx.alignment = Alignment(vertical='center', indent=1)
            for cc in 'BCDEF':
                ws[f'{cc}{r}'].fill = fill('EADFC2'); ws[f'{cc}{r}'].border = Border(bottom=Side(style='thin', color=DORADO))
            ws[f'I{r}'] = 'grupo'
            ws.row_dimensions[r].height = 20
            r += 1
        in_rows[it['v']] = r
        ws[f'B{r}'] = it['l']; ws[f'B{r}'].font = Font(name=FONT, size=11)
        ws[f'B{r}'].alignment = Alignment(wrap_text=True, vertical='center', indent=1)
        ws[f'C{r}'] = it.get('sym', it['v'])
        ws[f'C{r}'].font = Font(name=FMATH, size=12, bold=True, color=NEGRO)
        ws[f'C{r}'].alignment = Alignment(horizontal='center', vertical='center')
        d = ws[f'D{r}']
        d.fill = fill(CREMA); d.border = B_IN
        d.protection = Protection(locked=False)
        d.alignment = Alignment(horizontal='center', vertical='center')
        d.font = Font(name=FONT, size=12, bold=True, color='1A1A1A')
        guide = it.get('g')
        note = it['n']
        if it.get('sel') or it.get('seltab'):
            opts = it.get('sel')
            if opts and any(('"' in o) or (',' in o) for o in opts): raise ValueError(f"{spec['code']}: opción con comillas o coma: {opts}")
            if opts:
                lrg = list_range(opts)
                dv = DataValidation(type='list', formula1=lrg, allow_blank=True, showDropDown=False)
                ws[f'I{r}'] = f'=IF(D{r}="","",IFERROR(MATCH(D{r},{lrg},0),""))'
            else:
                tp = tabpos[it['seltab']]
                dv = DataValidation(type='list', formula1=tp['first'], allow_blank=True)
                ws[f'I{r}'] = f'=IF(D{r}="","",IFERROR(MATCH(D{r},{tp["first"]},0),""))'
            dv.showErrorMessage = True; dv.showInputMessage = True
            dv.error = 'Elija una opción de la lista.'; dv.errorTitle = 'Valor no válido'
            dv.prompt = note[:250]; dv.promptTitle = short_title(it['l'])
            ws.add_data_validation(dv); dv.add(d)
            ws.merge_cells(f'D{r}:E{r}')
            d.alignment = Alignment(horizontal='left', vertical='center', indent=1, wrap_text=True)
            longest = max([len(str(o)) for o in (opts or [])] + [len(str(guide or ''))] + [28])
            sel_h = row_h('x' * longest, WIDTHS['D'] + WIDTHS['E'] - 3, 12)
            gtxt = f"Elija de la lista. Guía: {guide}" if guide is not None else 'Elija de la lista.'
        else:
            mn = it.get('min', 0); mx = it.get('max', 1e12)
            dv = DataValidation(type='whole' if it.get('int') else 'decimal', operator='between',
                                formula1=str(mn), formula2=str(mx), allow_blank=True)
            dv.showErrorMessage = True; dv.showInputMessage = True
            dv.error = f'Ingrese un número entre {mn:g} y {mx:g}.'; dv.errorTitle = 'Dato fuera de rango'
            dv.prompt = (note + (f' Guía: {guide:g}' if isinstance(guide, (int, float)) else ''))[:250]
            dv.promptTitle = short_title(it['l'])
            ws.add_data_validation(dv); dv.add(d)
            units = it.get('units')
            if units:
                ws[f'E{r}'] = units[0][0]
                urg = list_range([u[0] for u in units])
                udv = DataValidation(type='list', formula1=urg, allow_blank=False,
                                     showErrorMessage=True, showInputMessage=True)
                udv.error = 'Elija una unidad de la lista.'; udv.errorTitle = 'Unidad no válida'
                udv.promptTitle = 'Unidad'[:32]; udv.prompt = ('Elija la unidad en que escribió «' + it['l'] + '». La conversión es automática.')[:250]
                ws.add_data_validation(udv); udv.add(ws[f'E{r}'])
                ucm = Comment(f"Unidad de «{it['l']}»\nElija la unidad en la lista; la hoja convierte sola a {it.get('u', '')}.", 'Calculadora')
                ucm.width, ucm.height = 240, 90; ws[f'E{r}'].comment = ucm
                ws[f'E{r}'].protection = Protection(locked=False)
                ws[f'E{r}'].fill = fill('F3EBD3'); ws[f'E{r}'].border = Border(left=thin_g, right=thin_g, top=thin_g, bottom=thin_g)
                fcol = list_range([repr(float(u[1])) for u in units])
                fl = LST['ws']; fc = fcol.split('!')[1].split(':')[0].replace('$', '')[:-1]
                for k_, u_ in enumerate(units): fl[f'{fc}{k_ + 1}'] = float(u_[1])
                ws[f'I{r}'] = f'=IF(D{r}="","",IFERROR(D{r}*INDEX({fcol},MATCH(E{r},{urg},0)),D{r}))'
            else:
                ws[f'E{r}'] = it.get('u', '—')
                ws[f'I{r}'] = f'=IF(D{r}="","",D{r})'
            gu = it.get('u', '')
            gtxt = f"Guía: {guide:g} {gu}".strip() if isinstance(guide, (int, float)) else ''
            if it.get('int'): d.number_format = '0'
            else: d.number_format = 'General'
        if not (it.get('sel') or it.get('seltab')):
            ws[f'E{r}'].font = Font(name=FONT, size=11, color='333333')
            ws[f'E{r}'].alignment = Alignment(horizontal='center', vertical='center')
        ftxt = note + ('  ·  ' + gtxt if gtxt else '')
        ws[f'F{r}'] = ftxt
        ws[f'F{r}'].font = Font(name=FONT, size=10, color=GRIS, italic=True)
        ws[f'F{r}'].alignment = Alignment(wrap_text=True, vertical='center', indent=1)
        cm = Comment(f"{it['l']}\nUnidad: {it.get('u', '—')}\n{note}" + (f"\nValor guía: {guide}" if guide is not None else ''), 'Calculadora')
        cm.width, cm.height = 260, 130
        d.comment = cm
        ws.row_dimensions[r].height = max(24, row_h(ftxt, WIDTHS['F'] - 2, 10), row_h(it['l'], WIDTHS['B'] - 2, 11),
                                          sel_h if (it.get('sel') or it.get('seltab')) else 0)
        for cc in ('BCF' if (it.get('sel') or it.get('seltab')) else 'BCEF'): ws[f'{cc}{r}'].border = B_ROW
        if it.get('sel') or it.get('seltab'): ws[f'E{r}'].border = B_IN
        ref[it['v']] = f'$I${r}'
        r += 1
    n_in = len(c.inputs)
    first_in, last_in = in_rows[c.ivars[0]], in_rows[c.ivars[-1]]
    st = r
    ws[f'B{st}'] = 'Estado de los datos'
    ws[f'B{st}'].font = Font(name=FONT, size=11, bold=True); ws[f'B{st}'].alignment = Alignment(indent=1, vertical='center')
    ws[f'I{st}'] = f'=COUNTBLANK(I{first_in}:I{last_in})'
    MISS = f'$I${st}'
    ws.merge_cells(f'C{st}:F{st}')
    ws[f'C{st}'] = f'=IF({MISS}=0,"✔ Datos completos: resultados calculados","Faltan "&{MISS}&IF({MISS}=1," dato"," datos")&" por llenar")'
    ws[f'C{st}'].font = Font(name=FONT, size=11, bold=True, color='FFFFFF')
    ws[f'C{st}'].alignment = Alignment(horizontal='center', vertical='center')
    ws.conditional_formatting.add(f'C{st}:F{st}', FormulaRule(formula=[f'{MISS}=0'], fill=fill(VERDE), font=Font(color='FFFFFF', bold=True)))
    ws.conditional_formatting.add(f'C{st}:F{st}', FormulaRule(formula=[f'{MISS}>0'], fill=fill(AMBAR), font=Font(color='FFFFFF', bold=True)))
    ws.row_dimensions[st].height = 24
    r += 2

    # referencias de aux/res (se ubican después; primero asignamos filas)
    res_start = r + 2  # sección + encabezado
    rows_res = {}
    rr = res_start
    for it in c.res:
        rows_res[it['v']] = rr; rr += 1
    aux_start = rr + 1 + 2 if c.aux else rr
    rows_aux = {}
    ra = aux_start
    for it in c.aux:
        rows_aux[it['v']] = ra; ra += 1
    _txt = {it['v'] for it in c.res + c.aux if it.get('txt')}
    for v, rw in {**rows_res, **rows_aux}.items():
        ref[v] = f'$D${rw}' if v in _txt else f'(0+$D${rw})'

    def R(v): return ref[v]

    def excel_expr(a):
        return to_excel_raw(walk_tab(a, tabpos, R), R)

    def put_calc(it, rw):
        ws[f'B{rw}'] = it['l']
        ws[f'B{rw}'].font = Font(name=FONT, size=11, bold=it in c.res)
        ws[f'B{rw}'].alignment = Alignment(wrap_text=True, vertical='center', indent=1)
        ws[f'C{rw}'] = it.get('sym', it['v'])
        ws[f'C{rw}'].font = Font(name=FMATH, size=12, bold=True)
        ws[f'C{rw}'].alignment = Alignment(horizontal='center', vertical='center')
        f = excel_expr(c.ast[it['v']])
        d = ws[f'D{rw}']
        d.value = f'=IF({MISS}>0,"",IFERROR({f},""))'
        dg = it.get('d', 2)
        if it.get('txt'):
            d.number_format = '@'
        else:
            d.number_format = '#,##0' + ('.' + '0' * dg if dg > 0 else '')
        isres = it in c.res
        d.font = Font(name=FONT, size=12 if isres else 11, bold=True, color=NEGRO if isres else '333333')
        d.fill = fill('F1ECDD' if isres else 'F6F6F6')
        d.alignment = Alignment(horizontal='center', vertical='center')
        d.border = Border(left=thin_g, right=thin_g, top=thin_g, bottom=thin_g) if isres else Border()
        ws[f'E{rw}'] = it.get('u', '—'); ws[f'E{rw}'].alignment = Alignment(horizontal='center', vertical='center')
        ws[f'E{rw}'].font = Font(name=FONT, size=11, color='333333')
        ws[f'F{rw}'] = it['f']
        ws[f'F{rw}'].font = Font(name=FMATH, size=11, color='1A1A1A')
        ws[f'F{rw}'].alignment = Alignment(wrap_text=True, vertical='center', indent=1)
        hh = max(24, row_h(it['f'], WIDTHS['F'] - 3, 11), row_h(it['l'], WIDTHS['B'] - 2, 11))
        if it.get('txt'):
            lits = re.findall(r'"([^"]*)"', it['e'])
            est = max([len(x) for x in lits] + [0]) + (14 if '&' in it['e'] else 0)
            ws[f'E{rw}'] = None
            ws.merge_cells(f'D{rw}:E{rw}')
            d.alignment = Alignment(horizontal='left', vertical='center', wrap_text=True, indent=1)
            d.font = Font(name=FONT, size=11, bold=True, color=NEGRO if isres else '333333')
            hh = max(hh, row_h('x' * est, WIDTHS['D'] + WIDTHS['E'] - 4, 11))
        ws.row_dimensions[rw].height = hh
        for cc in 'BCEF': ws[f'{cc}{rw}'].border = B_ROW

    section('2 · RESULTADOS')
    header([('B', 'Resultado'), ('C', 'Símbolo'), ('D', 'Valor'), ('E', 'Unidad'), ('F', 'Fórmula escrita con las variables')])
    assert r == res_start, (r, res_start)
    for it in c.res:
        put_calc(it, r); r += 1
    if c.aux:
        r += 1
        section('3 · CÁLCULOS INTERMEDIOS')
        header([('B', 'Cálculo'), ('C', 'Símbolo'), ('D', 'Valor'), ('E', 'Unidad'), ('F', 'Fórmula escrita con las variables')])
        assert r == aux_start, (r, aux_start)
        for it in c.aux:
            put_calc(it, r); r += 1
    r += 1
    # VERIFICACIÓN
    section(('4' if c.aux else '3') + ' · VERIFICACIÓN (SEMÁFORO)')
    header([('B', 'Verificación'), ('C', 'Estado'), ('E', 'Condición y criterio de referencia')], merges=('C{r}:D{r}', 'E{r}:F{r}'))
    chk_rows = []
    for ch in c.checks:
        chk_rows.append(r)
        ws[f'B{r}'] = ch['l']; ws[f'B{r}'].font = Font(name=FONT, size=11, bold=True)
        ws[f'B{r}'].alignment = Alignment(wrap_text=True, vertical='center', indent=1)
        ws.merge_cells(f'C{r}:D{r}')
        f = excel_expr(ch['_ast'])
        ws[f'C{r}'] = f'=IF({MISS}>0,"",IFERROR({f},""))'
        ws[f'C{r}'].font = Font(name=FONT, size=11, bold=True, color='FFFFFF')
        ws[f'C{r}'].alignment = Alignment(horizontal='center', vertical='center', wrap_text=True)
        ws.merge_cells(f'E{r}:F{r}')
        txt = ch['c'] + ('  →  ' + ch['a'] if ch.get('a') and ch['a'].strip() not in ('—', '-') else '')
        ws[f'E{r}'] = txt
        ws[f'E{r}'].font = Font(name=FONT, size=10, color='333333')
        ws[f'E{r}'].alignment = Alignment(wrap_text=True, vertical='center', indent=1)
        ws.row_dimensions[r].height = max(28, row_h(txt, WIDTHS['E'] + WIDTHS['F'] - 3, 10), row_h(ch['l'], WIDTHS['B'] - 2, 11))
        rng = f'C{r}:D{r}'
        for key, col in (('NO CUMPLE', ROJO), ('REVISAR', AMBAR), ('CUMPLE', VERDE)):
            ws.conditional_formatting.add(rng, FormulaRule(formula=[f'LEFT($C${r},{len(key)})="{key}"'], fill=fill(col), font=Font(color='FFFFFF', bold=True), stopIfTrue=True))
        ws.conditional_formatting.add(rng, FormulaRule(formula=[f'LEFT($C${r},4)="NOTA"'], fill=fill(DORADO), font=Font(color=NEGRO, bold=True), stopIfTrue=True))
        ws.conditional_formatting.add(rng, FormulaRule(formula=[f'AND($C${r}<>"",LEFT($C${r},4)<>"NOTA",LEFT($C${r},2)<>"NO",LEFT($C${r},3)<>"REV",LEFT($C${r},3)<>"CUM")'], fill=fill(DORADO2), font=Font(color=NEGRO, bold=True), stopIfTrue=True))
        for cc in 'BEF': ws[f'{cc}{r}'].border = B_ROW
        r += 1
    r += 1
    # FÓRMULAS DEL TEMA
    section(('5' if c.aux else '4') + ' · FÓRMULAS DEL TEMA')
    from donde import donde as _donde
    for ftxt in spec['forms']:
        textrow(ftxt, size=12, fname=FMATH, bg='FBF8F0', color='111111')
        dd = _donde(spec, ftxt)
        if dd: textrow(dd, size=9.5, color='5B5240', bg='FBF8F0')
    r += 1
    # GRÁFICA
    ch = spec.get('chart')
    if ch:
        section(('6' if c.aux else '5') + ' · GRÁFICA')
        textrow(ch.get('t', 'Sensibilidad del resultado principal al dato que más lo mueve (50 % a 150 % de su valor). El punto dorado es tu caso.'), size=10, color=GRIS, italic=True)
        # datos ocultos K/L/M
        kr0 = 5
        npts = ch.get('n', 41) if ch.get('curve') else 21
        ws['K4'] = 'x'; ws['L4'] = 'y'; ws['M4'] = 'lim'; ws['N4'] = 'x caso'; ws['O4'] = 'y caso'
        if ch.get('curve'):
            X0 = to_excel_raw(walk_tab(ch['_x0'], tabpos, R), R)
            X1 = to_excel_raw(walk_tab(ch['_x1'], tabpos, R), R)
            ws['P4'] = f'=IF({MISS}>0,NA(),IFERROR({X0},NA()))'
            ws['P5'] = f'=IF({MISS}>0,NA(),IFERROR({X1},NA()))'
            for i in range(npts):
                rw = kr0 + i
                ws[f'K{rw}'] = f'=IF({MISS}>0,NA(),$P$4+($P$5-$P$4)*{i}/{npts - 1})'
                R2 = lambda v, rw=rw: f'$K${rw}' if v == 'X' else ref[v]
                ya = ch['_ye']
                fy = to_excel_raw(walk_tab(ya, tabpos, R2), R2)
                ws[f'L{rw}'] = f'=IF({MISS}>0,NA(),IFERROR({fy},NA()))'
                if ch.get('_lim'):
                    fl = to_excel_raw(walk_tab(ch['_lim'], tabpos, R2), R2)
                    ws[f'M{rw}'] = f'=IF({MISS}>0,NA(),IFERROR({fl},NA()))'
            PX = to_excel_raw(walk_tab(ch['_px'], tabpos, R), R)
            PY = to_excel_raw(walk_tab(ch['_py'], tabpos, R), R)
            ws['N5'] = f'=IF({MISS}>0,NA(),IFERROR({PX},NA()))'
            ws['O5'] = f'=IF({MISS}>0,NA(),IFERROR({PY},NA()))'
        else:
            ya = c.expand_dep(c.ast[ch['y']] if ch['y'] in c.ast else parse(ch['y']), ch['x'])
            x0 = ref[ch['x']]
            lo, hi = ch.get('lo', 0.5), ch.get('hi', 1.5)
            for i in range(npts):
                rw = kr0 + i
                ws[f'K{rw}'] = f'=IF({MISS}>0,NA(),{x0}*({lo}+{(hi - lo) / (npts - 1)}*{i}))'
                mp = {ch['x']: ('var', '__X__')}
                ya2 = subst(ya, mp)
                R2 = lambda v, rw=rw: f'$K${rw}' if v == '__X__' else ref[v]
                fy = to_excel_raw(walk_tab(ya2, tabpos, R2), R2)
                ws[f'L{rw}'] = f'=IF({MISS}>0,NA(),IFERROR({fy},NA()))'
                if ch.get('_lim'):
                    la = subst(c.expand_dep(ch['_lim'], ch['x']), mp)
                    fl = to_excel_raw(walk_tab(la, tabpos, R2), R2)
                    ws[f'M{rw}'] = f'=IF({MISS}>0,NA(),IFERROR({fl},NA()))'
            ws['N5'] = f'=IF({MISS}>0,NA(),{x0})'
            ws['O5'] = f'=IF({MISS}>0,NA(),IFERROR({ref[ch["y"]]}*1,NA()))'
        for rw in range(4, kr0 + npts):
            for cc in 'KLMNOP':
                ws[f'{cc}{rw}'].font = Font(color='FFFFFF')
        sc = ScatterChart(scatterStyle="lineMarker")
        sc.title = None
        sc.style = 13
        sc.visible_cells_only = False
        sc.height, sc.width = 9.5, 25
        sc.x_axis.title = ch['xl']; sc.y_axis.title = ch['yl']
        sc.x_axis.delete = False; sc.y_axis.delete = False
        sc.legend.position = 'b'
        xs = Reference(ws, min_col=11, min_row=kr0, max_row=kr0 + npts - 1)
        ys = Reference(ws, min_col=12, min_row=kr0, max_row=kr0 + npts - 1)
        s1 = Series(ys, xs, title=ch.get('yname', ch['yl']))
        s1.marker = Marker(symbol='none'); s1.smooth = not bool(ch.get('curve'))
        s1.graphicalProperties = GraphicalProperties(ln=LineProperties(solidFill=NEGRO, w=28575))
        sc.series.append(s1)
        if ch.get('_lim'):
            ms = Reference(ws, min_col=13, min_row=kr0, max_row=kr0 + npts - 1)
            s3 = Series(ms, xs, title=ch.get('liml', 'Límite'))
            s3.marker = Marker(symbol='none'); s3.smooth = False
            s3.graphicalProperties = GraphicalProperties(ln=LineProperties(solidFill=ROJO, w=19050, prstDash='dash'))
            sc.series.append(s3)
        s2 = Series(Reference(ws, min_col=15, min_row=5, max_row=5), Reference(ws, min_col=14, min_row=5, max_row=5), title='Tu caso')
        s2.marker = Marker(symbol='circle', size=11)
        s2.marker.graphicalProperties = GraphicalProperties(solidFill=DORADO, ln=LineProperties(solidFill=NEGRO, w=12700))
        s2.graphicalProperties = GraphicalProperties(ln=LineProperties(noFill=True))
        sc.series.append(s2)
        sc.x_axis.majorGridlines = None
        sc.x_axis.number_format = 'General'; sc.y_axis.number_format = 'General'
        ws.add_chart(sc, f'B{r}')
        for i in range(20):
            ws.row_dimensions[r + i].height = 15
        r += 21
    # ILUSTRACIONES (esquemas del libro y fotos reales anotadas)
    from imgmap import images
    ims = images(spec['code'])
    if ims:
        ws.row_breaks.append(Break(id=r - 1))
        section(f"{(6 if c.aux else 5) + (1 if ch else 0)} · ILUSTRACIONES")
        for n_, (path_, w_, h_, cap_) in enumerate(ims):
            if n_ and n_ % 2 == 0: ws.row_breaks.append(Break(id=r - 1))
            im_ = XLImage(path_); im_.width, im_.height = w_, h_
            ws.add_image(im_, f'B{r}')
            nrows = int(h_ / 20) + 1
            for i in range(nrows): ws.row_dimensions[r + i].height = 15
            r += nrows
            textrow(f'Lámina {n_ + 1}. ' + cap_, size=9, color=GRIS, italic=True)
            r += 1
    r -= 1
    # tablero resumen
    k1, k2 = KPI, KPI + 1
    for rr_ in (k1, k2): ws.row_dimensions[rr_].height = 21
    ws.merge_cells(f'B{k1}:C{k1}'); ws.merge_cells(f'B{k2}:C{k2}')
    ws.merge_cells(f'D{k1}:D{k2}'); ws.merge_cells(f'E{k1}:E{k2}'); ws.merge_cells(f'F{k1}:F{k2}')
    r0 = c.res[0]
    ws[f'B{k1}'] = 'RESULTADO CLAVE'
    ws[f'B{k1}'].font = Font(name=FONT, size=9, bold=True, color=DORADO)
    ws[f'B{k2}'] = r0['l']
    ws[f'B{k2}'].font = Font(name=FONT, size=11, bold=True, color='FFFFFF')
    for x in (ws[f'B{k1}'], ws[f'B{k2}']): x.alignment = Alignment(indent=1, vertical='center', shrink_to_fit=True)
    kv = ws[f'D{k1}']; kv.value = f'=IF({MISS}>0,"—",D{rows_res[r0["v"]]})'
    kv.number_format = ws[f'D{rows_res[r0["v"]]}'].number_format
    kv.font = Font(name=FONT, size=18, bold=True, color=DORADO2); kv.alignment = Alignment(horizontal='center', vertical='center', shrink_to_fit=True)
    ku = ws[f'E{k1}']; ku.value = r0.get('u', '')
    ku.font = Font(name=FONT, size=11, bold=True, color='E8E1CF'); ku.alignment = Alignment(horizontal='left', vertical='center', shrink_to_fit=True)
    if chk_rows:
        rng = f'$C${chk_rows[0]}:$C${chk_rows[-1]}'; n = len(chk_rows)
        nn, nr, nc = f'COUNTIF({rng},"NO CUMPLE*")', f'COUNTIF({rng},"REVISAR*")', f'COUNTIF({rng},"CUMPLE")'
        ws[f'F{k1}'] = (f'=IF({MISS}>0,"Complete los datos para ver la verificación",IF({nn}>0,"✖  "&{nn}&" de {n} no cumple"&IF({nn}>1,"n",""),'
                        f'IF({nr}>0,"▲  "&{nr}&" de {n} por revisar · "&{nc}&" cumple"&IF({nc}>1,"n",""),"✔  "&{nc}&" de {n} verificaciones cumplen")))')
    else:
        ws[f'F{k1}'] = f'=IF({MISS}>0,"Complete los datos","✔  Resultados calculados")'
    kf = ws[f'F{k1}']
    kf.font = Font(name=FONT, size=12, bold=True, color='FFFFFF'); kf.alignment = Alignment(horizontal='center', vertical='center', wrap_text=True)
    for rr_ in (k1, k2):
        for cc in 'BCDE': ws[f'{cc}{rr_}'].fill = fill(NEGRO2)
        ws[f'F{rr_}'].fill = fill('555555')
    for cc in 'BCDEF': ws[f'{cc}{k2}'].border = Border(bottom=Side(style='medium', color=DORADO))
    fr = f'F{k1}:F{k2}'
    for key, col in (('✖', ROJO), ('▲', AMBAR), ('✔', VERDE)):
        ws.conditional_formatting.add(fr, FormulaRule(formula=[f'LEFT($F${k1},1)="{key}"'], fill=fill(col), font=Font(color='FFFFFF', bold=True), stopIfTrue=True))
    ws.row_dimensions[KPI + 2].height = 8
    ws.oddFooter.left.text = 'Celdas doradas: datos de entrada · hoja protegida sin contraseña'
    ws.oddFooter.left.size = 8
    # formato hoja
    ws.freeze_panes = 'A4'
    ws.print_area = f'A1:G{r}'
    ws.page_setup.orientation = 'portrait'
    ws.page_setup.paperSize = ws.PAPERSIZE_LETTER
    ws.page_setup.fitToWidth = 1; ws.page_setup.fitToHeight = 0
    ws.sheet_properties.pageSetUpPr.fitToPage = True
    ws.print_options.horizontalCentered = True
    ws.page_margins.left = ws.page_margins.right = 0.4
    ws.oddFooter.center.text = f"{spec['code']} · Página &P de &N"
    ws.protection.sheet = True
    ws.protection.formatColumns = False
    ws.protection.formatRows = False
    ws.protection.selectLockedCells = False
    ws.protection.selectUnlockedCells = False
    richify(ws)
    for wt_ in wb.worksheets:
        if wt_.sheet_state == 'visible' and wt_ is not ws: richify(wt_)
    wb.properties.title = f"{spec['code']} {spec['name']}"
    wb.properties.creator = book_title
    wb.active = 0
    os.makedirs(os.path.dirname(path), exist_ok=True)
    wb.save(path)
    return dict(inputs={v: in_rows[v] for v in c.ivars}, res=rows_res, aux=rows_aux, status=st,
                checks_first=None)


import sys as _sys
_sys.path.insert(0, '/home/user/n/tools')
from xlpatch import segments as _segments
from openpyxl.cell.rich_text import CellRichText, TextBlock
from openpyxl.cell.text import InlineFont


def richify(ws):
    """Subíndices y superíndices reales (x_ab, x^2) como texto enriquecido de openpyxl."""
    for row in ws.iter_rows():
        for cell in row:
            v = cell.value
            if not isinstance(v, str) or v.startswith('='): continue
            segs = _segments(v)
            if not segs: continue
            f = cell.font
            col = f.color.rgb if (f.color is not None and isinstance(f.color.rgb, str)) else None
            parts = []
            for txt, va in segs:
                if not txt: continue
                if va is None:
                    parts.append(TextBlock(InlineFont(rFont=f.name, sz=f.sz, b=f.b, i=f.i, color=col), txt))
                else:
                    parts.append(TextBlock(InlineFont(rFont=f.name, sz=f.sz, b=f.b, i=f.i, color=col, vertAlign=va), txt))
            cell.value = CellRichText(parts)


def walk_tab(n, tabpos, R):
    W = lambda x: walk_tab(x, tabpos, R)
    E = lambda x: to_excel_raw(W(x), R)
    if n[0] == 'call' and n[1] == 'TAB2':
        name = n[2][0][1].strip('"')
        return ('raw', f'INDEX({tabpos[name]["rng"]},' + E(n[2][1]) + ',' + E(n[2][2]) + ')')
    if n[0] == 'call' and n[1] == 'INTERP':
        X, xs, ys = (E(a) for a in n[2])
        nn = len(n[2][1][1])
        i = f'MATCH({X},{xs},1)'
        i2 = f'MIN({nn},{i}+1)'
        y = (f'INDEX({ys},{i})+(INDEX({ys},{i2})-INDEX({ys},{i}))*MIN(1,MAX(0,({X}-INDEX({xs},{i}))/'
             f'MAX(0.000000001,INDEX({xs},{i2})-INDEX({xs},{i}))))')
        return ('raw', f'IFERROR({y},INDEX({ys},1))')
    if n[0] == 'call': return ('call', n[1], [W(x) for x in n[2]])
    if n[0] in ('par', 'neg'): return (n[0], W(n[1]))
    if n[0] == 'bin': return ('bin', n[1], W(n[2]), W(n[3]))
    if n[0] == 'arr': return ('arr', [W(x) for x in n[1]])
    return n


def to_excel_raw(n, ref):
    t = n[0]
    if t == 'raw': return n[1]
    if t == 'num' or t == 'str': return n[1]
    if t == 'var': return ref(n[1])
    if t == 'par': return '(' + to_excel_raw(n[1], ref) + ')'
    if t == 'neg': return '-' + to_excel_raw(n[1], ref)
    if t == 'arr': return '{' + ','.join(to_excel_raw(x, ref) for x in n[1]) + '}'
    if t == 'bin': return to_excel_raw(n[2], ref) + n[1] + to_excel_raw(n[3], ref)
    if t == 'call': return n[1] + '(' + ','.join(to_excel_raw(a, ref) for a in n[2]) + ')'
    raise ValueError(n)


def js_spec(spec):
    """Datos para la página HTML: expresiones compiladas a JS."""
    c = Calc(spec)
    def R(v): return f'G(v,"{v}")'
    def J(a): return to_js(a, R)
    out = dict(code=spec['code'], name=spec['name'], area=spec['area'], area_t=spec['area_t'], tema=spec['tema'],
               tema_t=spec['tema_t'], sec=spec['sec'], para=spec['para'], base=spec['base'], forms=spec['forms'],
               file=spec['file'],
               inputs=[{k: it.get(k) for k in ('v', 'l', 'sym', 'u', 'n', 'g', 'min', 'max', 'units', 'sel', 'seltab', 'int', 'grp') if it.get(k) is not None} for it in c.inputs],
               calc=[dict(v=it['v'], l=it['l'], sym=it.get('sym', it['v']), u=it.get('u', '—'), f=it['f'], d=it.get('d', 2),
                          txt=bool(it.get('txt')), res=it in c.res, o=(c.res.index(it) if it in c.res else 1000 + (c.aux.index(it) if it in c.aux else 0)), js=J(c.ast[it['v']])) for it in c.calc_items],
               checks=[dict(l=ch['l'], c=ch['c'], a=ch.get('a', ''), js=J(ch['_ast'])) for ch in c.checks])
    from donde import donde as _donde
    out['donde'] = [_donde(spec, f) for f in spec['forms']]
    if spec.get('fuente'): out['fuente'] = spec['fuente']
    if spec.get('viz'): out['viz'] = spec['viz']
    ch = spec.get('chart')
    if ch and ch.get('curve'):
        RX = lambda v: 'X' if v == 'X' else f'G(v,"{v}")'
        JX = lambda a: to_js(a, RX)
        out['chart'] = dict(curve=True, xl=ch['xl'], yl=ch['yl'], ye=JX(ch['_ye']), x0=J(ch['_x0']), x1=J(ch['_x1']),
                            px=J(ch['_px']), py=J(ch['_py']), lim=JX(ch['_lim']) if ch.get('_lim') else None,
                            liml=ch.get('liml', 'Límite'), t=ch.get('t', ''), yname=ch.get('yname', ''), n=ch.get('n', 121))
    elif ch:
        out['chart'] = dict(x=ch['x'], y=ch['y'], xl=ch['xl'], yl=ch['yl'], lo=ch.get('lo', 0.5), hi=ch.get('hi', 1.5),
                            lim=J(ch['_lim']) if ch.get('_lim') else None, liml=ch.get('liml', 'Límite'),
                            t=ch.get('t', ''), yname=ch.get('yname', ''))
    return out
