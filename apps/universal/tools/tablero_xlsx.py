"""Genera TP-01_Tablero_planta_diario.xlsx (copia Excel del módulo Tablero de planta).
Uso: python3 tools/tablero_xlsx.py salida.xlsx [--prueba]   (--prueba llena datos de ensayo)"""
import sys
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.comments import Comment
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.formatting.rule import FormulaRule
from openpyxl.chart import BarChart, LineChart, Reference
from openpyxl.chart.shapes import GraphicalProperties
from openpyxl.drawing.line import LineProperties

NEGRO, NEGRO2, ORO, ORO2, CREMA, GRIS = '0B0B0B', '1D1B17', 'D9B45A', 'B8892B', 'FFF8E6', 'F3F1EC'
F_TIT = Font(name='Calibri', size=18, bold=True, color=ORO)
F_SUB = Font(name='Calibri', size=11, color='E6DCC4')
F_HDR = Font(name='Calibri', size=11, bold=True, color=ORO)
F_TXT = Font(name='Calibri', size=11, color='1A1A1A')
F_B = Font(name='Calibri', size=11, bold=True, color='1A1A1A')
F_FX = Font(name='Consolas', size=10, color='5A4A1E')
F_SEC = Font(name='Calibri', size=13, bold=True, color=NEGRO)
P_NEG, P_NEG2 = PatternFill('solid', fgColor=NEGRO), PatternFill('solid', fgColor=NEGRO2)
P_IN, P_CAL, P_ORO = PatternFill('solid', fgColor=CREMA), PatternFill('solid', fgColor=GRIS), PatternFill('solid', fgColor='F6E7BE')
fino = Side(style='thin', color='C9B27A'); BORDE = Border(left=fino, right=fino, top=fino, bottom=fino)
CEN = Alignment(horizontal='center', vertical='center', wrap_text=True)
IZQ = Alignment(horizontal='left', vertical='center', wrap_text=True)
SEM = [('Cumple', 'C6EFCE', '006100'), ('Cerca', 'FFEB9C', '9C5700'), ('No cumple', 'FFC7CE', '9C0006'), ('Revisar', 'FFC7CE', '9C0006'), ('Incompleto', 'EDEDED', '595959')]

wb = Workbook()
def hoja(nombre, titulo, sub, anchos):
    ws = wb.create_sheet(nombre)
    ws.sheet_view.showGridLines = False
    for col, w in anchos.items(): ws.column_dimensions[col].width = w
    ultima = max(anchos, key=lambda c: (len(c), c))
    for r in (1, 2):
        for c in range(1, ws[ultima + '1'].column + 1): ws.cell(r, c).fill = P_NEG
    ws['B1'] = titulo; ws['B1'].font = F_TIT; ws.row_dimensions[1].height = 34
    ws['B2'] = sub; ws['B2'].font = F_SUB; ws.row_dimensions[2].height = 20
    return ws
def hdr(ws, fila, col, textos, alto=32):
    for i, t in enumerate(textos):
        c = ws.cell(fila, col + i, t); c.font = F_HDR; c.fill = P_NEG2; c.alignment = CEN; c.border = BORDE
    ws.row_dimensions[fila].height = alto
def entrada(c, fmt=None):
    c.fill = P_IN; c.border = BORDE; c.font = F_TXT; c.alignment = CEN
    if fmt: c.number_format = fmt
def calculo(c, fmt=None, neg=False):
    c.fill = P_CAL; c.border = BORDE; c.font = F_B if neg else F_TXT; c.alignment = CEN
    if fmt: c.number_format = fmt
def dv(ws, tipo, rango, titulo, msg, err, **kw):
    assert len(titulo) <= 32 and len(msg) <= 255 and len(err) <= 225
    d = DataValidation(type=tipo, allow_blank=True, showInputMessage=True, showErrorMessage=True,
                       promptTitle=titulo, prompt=msg, errorTitle='Dato no válido', error=err, **kw)
    ws.add_data_validation(d); d.add(rango); return d
def nota(c, txt): c.comment = Comment(txt, 'Tablero'); c.comment.width = 260; c.comment.height = 110
def sem_cf(ws, rango, celda):
    for t, bg, fg in SEM:
        ws.conditional_formatting.add(rango, FormulaRule(formula=[f'{celda}="{t}"'], fill=PatternFill('solid', fgColor=bg, bgColor=bg), font=Font(color=fg, bold=True)))
def meta_cf(ws, rango, celda, fila_meta):
    m, t = f'Configuracion!$J${fila_meta}', 'Configuracion!$J$12'
    ws.conditional_formatting.add(rango, FormulaRule(formula=[f'AND(ISNUMBER({celda}),{m}<>"",{celda}>={m}/100)'], fill=PatternFill('solid', fgColor='C6EFCE', bgColor='C6EFCE'), font=Font(color='006100', bold=True)))
    ws.conditional_formatting.add(rango, FormulaRule(formula=[f'AND(ISNUMBER({celda}),{m}<>"",{celda}>=({m}-{t})/100)'], fill=PatternFill('solid', fgColor='FFEB9C', bgColor='FFEB9C'), font=Font(color='9C5700', bold=True)))
    ws.conditional_formatting.add(rango, FormulaRule(formula=[f'AND(ISNUMBER({celda}),{m}<>"")'], fill=PatternFill('solid', fgColor='FFC7CE', bgColor='FFC7CE'), font=Font(color='9C0006', bold=True)))

# ------------------------------------------------------------------ Inicio
ws = hoja('Inicio', 'Tablero de planta diario · TP-01', 'OEE, producción contra plan, paros y semáforos por turno y línea', {'A': 3, 'B': 30, 'C': 92})
filas = [
    ('¿Para qué sirve?', 'Registrar cada turno de cada línea y ver al instante la eficiencia global del equipo (OEE), el cumplimiento del plan, el Pareto de paros no planificados y los indicadores MTTR y MTBF, con semáforos contra metas.'),
    ('Paso 1 · Configuracion', 'Escriba el nombre de la planta, sus líneas con el tiempo de ciclo ideal (s/pieza), los turnos, las metas y revise el catálogo de causas de paro.'),
    ('Paso 2 · Registro', 'Una fila por línea y turno: fecha, turno, línea, duración del turno, plan, piezas producidas y defectuosas. Los cálculos grises se llenan solos.'),
    ('Paso 3 · Paros', 'Una fila por paro: fecha, turno, línea, causa y minutos. El tipo (planificado o no) sale del catálogo.'),
    ('Paso 4 · Tablero', 'Elija el periodo (fecha inicial y final), la línea y el turno; vea indicadores, semáforos, Pareto y gráficas.'),
    ('Celdas', 'Crema = dato que usted escribe (cada una trae nota con dato, unidad y valor guía). Gris = cálculo protegido por fórmula; queda en blanco si falta un dato.'),
    ('Base teórica', 'Nakajima, S. (1988) Introduction to TPM; ISO 22400-2:2014 (indicadores clave de manufactura). Para varios turnos se suman tiempos y piezas antes de dividir.'),
    ('TPO = TT − PP', 'Donde: TPO tiempo planificado de operación (min); TT duración total del turno (min); PP paros planificados: comida, mantenimiento programado, limpieza (min).'),
    ('TO = TPO − PNP', 'Donde: TO tiempo de operación (min); PNP paros no planificados: averías, preparación, esperas (min).'),
    ('A = TO ÷ TPO', 'Donde: A disponibilidad (%).'),
    ('P = (Ci × N ÷ 60) ÷ TO', 'Donde: P rendimiento (%); Ci tiempo de ciclo ideal (s/pieza); N piezas producidas en total (piezas); 60 conversión s/min.'),
    ('Q = B ÷ N ;  B = N − D', 'Donde: Q calidad (%); B piezas buenas (piezas); D piezas defectuosas, rechazo y reproceso (piezas).'),
    ('OEE = A × P × Q', 'Donde: OEE eficiencia global del equipo (%). Equivale a (Ci × B ÷ 60) ÷ TPO.'),
    ('CP = B ÷ Plan', 'Donde: CP cumplimiento del plan (%); Plan piezas programadas (piezas).'),
    ('MTTR = PNP ÷ nf ;  MTBF = TO ÷ nf', 'Donde: MTTR tiempo medio para reparar (min); MTBF tiempo medio entre paros (min); nf número de paros no planificados.'),
    ('Semáforos', 'Cumple: alcanza la meta. Cerca: debajo de la meta dentro de la tolerancia. No cumple: debajo de la meta menos la tolerancia. Metas de clase mundial: OEE 85 %, A 90 %, P 95 %, Q 99,9 %.'),
]
for i, (a, b) in enumerate(filas):
    r = 4 + i
    ca, cb = ws.cell(r, 2, a), ws.cell(r, 3, b)
    ca.font = Font(name='Consolas' if '=' in a else 'Calibri', bold=True, size=11, color='5A4A1E' if '=' in a else NEGRO)
    cb.font = F_TXT; ca.alignment = IZQ; cb.alignment = IZQ
    ca.fill = P_ORO if '=' in a else PatternFill(None); ca.border = cb.border = Border(bottom=Side(style='thin', color='E2D3A8'))
    ws.row_dimensions[r].height = 34 if len(b) > 95 else 20
del wb['Sheet']

# ------------------------------------------------------------------ Configuracion
ws = hoja('Configuracion', 'Configuración de la planta', 'Líneas, turnos, metas de los semáforos y catálogo de causas de paro',
          {'A': 3, 'B': 40, 'C': 18, 'D': 18, 'E': 18, 'F': 3, 'G': 20, 'H': 3, 'I': 32, 'J': 12, 'K': 24})
ws['B4'] = 'Nombre de la planta o área'; ws['B4'].font = F_B
entrada(ws['C4']); ws.merge_cells('C4:E4'); nota(ws['C4'], 'Dato: nombre de la planta o área.\nUnidad: texto.\nGuía: Planta de envasado, nave 2.')
dv(ws, 'textLength', 'C4', 'Nombre de la planta', 'Escriba el nombre de la planta o área (máximo 60 caracteres). Guía: Planta de envasado.', 'Máximo 60 caracteres.', operator='lessThanOrEqual', formula1='60')
hdr(ws, 6, 2, ['Línea o máquina', 'Ciclo ideal\n(s/pieza)', 'Turno habitual\n(min)', 'Capacidad ideal\n(piezas/h)'])
for r in range(7, 27):
    for c in 'BCD': entrada(ws[f'{c}{r}'], '0.000' if c == 'C' else ('0' if c == 'D' else None))
    ws[f'E{r}'] = f'=IF(AND(ISNUMBER(C{r}),C{r}>0),3600/C{r},"")'; calculo(ws[f'E{r}'], '#,##0')
nota(ws['B6'], 'Dato: nombre de cada línea o máquina.\nUnidad: texto.\nGuía: Llenadora 1.'); nota(ws['C6'], 'Dato: tiempo de ciclo ideal de diseño.\nUnidad: segundos por pieza.\nGuía: 1,5 s = 2 400 piezas/h.')
nota(ws['D6'], 'Dato: duración habitual del turno de la línea.\nUnidad: min.\nGuía: 480 (8 h).')
dv(ws, 'textLength', 'B7:B26', 'Línea o máquina', 'Nombre de la línea o máquina (máximo 40 caracteres). Guía: Llenadora 1.', 'Máximo 40 caracteres.', operator='lessThanOrEqual', formula1='40')
dv(ws, 'decimal', 'C7:C26', 'Ciclo ideal (s/pieza)', 'Tiempo de ciclo ideal de diseño en segundos por pieza. Guía: 1,5', 'Escriba un número mayor de 0 y hasta 86 400 s.', operator='between', formula1='0.0001', formula2='86400')
dv(ws, 'decimal', 'D7:D26', 'Turno habitual (min)', 'Duración habitual del turno en minutos. Guía: 480', 'Escriba un número entre 1 y 1 440 min.', operator='between', formula1='1', formula2='1440')
hdr(ws, 6, 7, ['Turnos'])
for r in range(7, 13): entrada(ws[f'G{r}'])
nota(ws['G6'], 'Dato: nombre de cada turno.\nUnidad: texto.\nGuía: Mañana, Tarde, Noche.')
dv(ws, 'textLength', 'G7:G12', 'Nombre del turno', 'Nombre del turno (máximo 20 caracteres). Guía: Mañana.', 'Máximo 20 caracteres.', operator='lessThanOrEqual', formula1='20')
hdr(ws, 6, 9, ['Meta del semáforo', 'Meta (%)', 'Referencia'])
METAS = [('OEE', 85, 'Clase mundial 85 %'), ('Disponibilidad (A)', 90, 'Clase mundial 90 %'), ('Rendimiento (P)', 95, 'Clase mundial 95 %'),
         ('Calidad (Q)', 99.9, 'Clase mundial 99,9 %'), ('Cumplimiento del plan (CP)', 95, 'Referencia usual 95 %'), ('Tolerancia ámbar (puntos %)', 5, 'Referencia 5 puntos')]
for i, (n, v, ref) in enumerate(METAS):
    r = 7 + i; ws[f'I{r}'] = n; ws[f'I{r}'].font = F_B; ws[f'I{r}'].border = BORDE
    ws[f'J{r}'] = v; entrada(ws[f'J{r}'], '0.0'); ws[f'K{r}'] = ref; ws[f'K{r}'].font = F_TXT; ws[f'K{r}'].border = BORDE
nota(ws['J6'], 'Dato: meta de cada indicador.\nUnidad: % (la tolerancia en puntos %).\nGuía: valores de clase mundial ya escritos; ajústelos a su planta.')
dv(ws, 'decimal', 'J7:J12', 'Meta (%)', 'Meta del indicador en % (0 a 100). Guía: OEE 85, disponibilidad 90, rendimiento 95, calidad 99,9.', 'Escriba un número entre 0 y 100.', operator='between', formula1='0', formula2='100')
ws['B28'] = 'Catálogo de causas de paro'; ws['B28'].font = F_SEC
hdr(ws, 29, 2, ['Causa de paro', 'Tipo de paro'])
CAUSAS = [('Falla mecánica', 'No planificado'), ('Falla eléctrica o de control', 'No planificado'), ('Cambio de formato o preparación', 'No planificado'),
          ('Ajustes y arranque', 'No planificado'), ('Falta de material o insumos', 'No planificado'), ('Falta de personal', 'No planificado'),
          ('Falta de servicios: energía, aire, agua', 'No planificado'), ('Problema de calidad en línea', 'No planificado'), ('Microparos y atascos', 'No planificado'),
          ('Mantenimiento preventivo programado', 'Planificado'), ('Limpieza o sanitización programada', 'Planificado'), ('Comida y pausas programadas', 'Planificado'),
          ('Reunión, capacitación o prueba', 'Planificado'), ('Sin pedido o sin programa', 'Planificado')]
for i in range(30):
    r = 30 + i; entrada(ws[f'B{r}']); entrada(ws[f'C{r}'])
    if i < len(CAUSAS): ws[f'B{r}'], ws[f'C{r}'] = CAUSAS[i]
nota(ws['B29'], 'Dato: causa de paro.\nUnidad: texto.\nGuía: Atasco en etiquetadora. Agregue las suyas en las filas libres.')
nota(ws['C29'], 'Dato: tipo de paro.\nPlanificado: se resta del turno y no baja la disponibilidad.\nNo planificado: baja la disponibilidad.')
dv(ws, 'textLength', 'B30:B59', 'Causa de paro', 'Nombre de la causa de paro (máximo 60 caracteres). Guía: Atasco en etiquetadora.', 'Máximo 60 caracteres.', operator='lessThanOrEqual', formula1='60')
dv(ws, 'list', 'C30:C59', 'Tipo de paro', 'Elija Planificado o No planificado.', 'Elija un valor de la lista.', formula1='Listas!$C$1:$C$2')
ws.freeze_panes = 'A4'

# ------------------------------------------------------------------ Listas (oculta)
wl = wb.create_sheet('Listas')
wl['A1'] = 'Todas las líneas'; wl['B1'] = 'Todos los turnos'; wl['C1'] = 'Planificado'; wl['C2'] = 'No planificado'
for i in range(20): wl[f'A{i + 2}'] = f'=IF(Configuracion!B{7 + i}="","",Configuracion!B{7 + i})'
for i in range(6): wl[f'B{i + 2}'] = f'=IF(Configuracion!G{7 + i}="","",Configuracion!G{7 + i})'

# ------------------------------------------------------------------ Registro
NR, R0 = 500, 6; R1 = R0 + NR - 1
ws = hoja('Registro', 'Registro de turnos', 'Una fila por línea y turno. Crema: escriba. Gris: cálculo automático (en blanco si falta un dato).',
          {'A': 3, 'B': 12, 'C': 13, 'D': 20, 'E': 11, 'F': 11, 'G': 11, 'H': 11, 'I': 11, 'J': 18, 'K': 10, 'L': 9, 'M': 10, 'N': 8, 'O': 10, 'P': 10,
           'Q': 10, 'R': 11, 'S': 11, 'T': 9, 'U': 10, 'V': 12, 'W': 12, 'X': 12, 'Y': 12, 'Z': 11, 'AA': 11, 'AB': 6})
H = ['Fecha', 'Turno', 'Línea o máquina', 'TT\nturno (min)', 'Plan\n(piezas)', 'N total\n(piezas)', 'D defect.\n(piezas)', 'Ci propio\n(s/pieza)', 'Responsable',
     'Ci usado\n(s/pieza)', 'PP\n(min)', 'PNP\n(min)', 'nf\n(paros)', 'TPO\n(min)', 'TO\n(min)', 'A', 'P', 'B buenas\n(piezas)', 'Q', 'OEE', 'CP', 'Semáforo\nOEE', 'Semáforo\nplan', 'Estado',
     'Ci·N÷60\n(min)', 'Ci·B÷60\n(min)', 'Incl.']
hdr(ws, 5, 2, H, 44)
ws['B4'] = 'Fórmulas: TPO = TT − PP · TO = TPO − PNP · A = TO ÷ TPO · P = (Ci × N ÷ 60) ÷ TO · B = N − D · Q = B ÷ N · OEE = A × P × Q · CP = B ÷ Plan'
ws['B4'].font = F_FX
NOTAS = {'B': 'Dato: fecha del turno.\nUnidad: fecha (dd/mm/aaaa).\nGuía: 20/12/2026.', 'C': 'Dato: turno (de la lista de Configuracion).\nGuía: Mañana.',
         'D': 'Dato: línea o máquina (de la lista).\nGuía: Llenadora 1.', 'E': 'Dato: duración total del turno.\nUnidad: min.\nGuía: 480.',
         'F': 'Dato: piezas programadas para el turno.\nUnidad: piezas.\nGuía: la cantidad del programa del día.', 'G': 'Dato: piezas producidas en total, buenas y defectuosas.\nUnidad: piezas.\nGuía: lectura del contador al cierre.',
         'H': 'Dato: piezas defectuosas (rechazo + reproceso).\nUnidad: piezas.\nGuía: 0 si no hubo.', 'I': 'Dato opcional: ciclo ideal si difiere del de la línea.\nUnidad: s/pieza.\nGuía: déjelo vacío para usar el de Configuracion.',
         'J': 'Dato opcional: responsable del turno.\nUnidad: texto.\nGuía: nombre del supervisor.'}
for c, t in NOTAS.items(): nota(ws[f'{c}5'], t)
L = f'Paros!$B${R0}:$B$1505'
for r in range(R0, R1 + 1):
    for c in 'BCDEFGHIJ': entrada(ws[f'{c}{r}'], 'dd/mm/yyyy' if c == 'B' else ('#,##0' if c in 'EFGH' else ('0.000' if c == 'I' else None)))
    f = {
        'K': f'=IF(D{r}="","",IF(ISNUMBER(I{r}),I{r},IFERROR(INDEX(Configuracion!$C$7:$C$26,MATCH(D{r},Configuracion!$B$7:$B$26,0)),"")))',
        'L': f'=IF(OR(B{r}="",C{r}="",D{r}=""),"",SUMIFS(Paros!$G${R0}:$G$1505,{L},B{r},Paros!$C${R0}:$C$1505,C{r},Paros!$D${R0}:$D$1505,D{r},Paros!$F${R0}:$F$1505,"Planificado"))',
        'M': f'=IF(OR(B{r}="",C{r}="",D{r}=""),"",SUMIFS(Paros!$G${R0}:$G$1505,{L},B{r},Paros!$C${R0}:$C$1505,C{r},Paros!$D${R0}:$D$1505,D{r},Paros!$F${R0}:$F$1505,"No planificado"))',
        'N': f'=IF(OR(B{r}="",C{r}="",D{r}=""),"",COUNTIFS({L},B{r},Paros!$C${R0}:$C$1505,C{r},Paros!$D${R0}:$D$1505,D{r},Paros!$F${R0}:$F$1505,"No planificado",Paros!$G${R0}:$G$1505,">0"))',
        'O': f'=IF(OR(NOT(ISNUMBER(E{r})),L{r}=""),"",IF(E{r}-L{r}>0,E{r}-L{r},""))',
        'P': f'=IF(OR(O{r}="",M{r}=""),"",IF(O{r}-M{r}>=0,O{r}-M{r},""))',
        'Q': f'=IF(OR(O{r}="",P{r}=""),"",P{r}/O{r})',
        'R': f'=IF(OR(K{r}="",NOT(ISNUMBER(G{r})),P{r}=""),"",IF(P{r}>0,K{r}*G{r}/60/P{r},""))',
        'S': f'=IF(OR(NOT(ISNUMBER(G{r})),NOT(ISNUMBER(H{r}))),"",IF(H{r}>G{r},"",G{r}-H{r}))',
        'T': f'=IF(OR(S{r}="",G{r}=0),"",S{r}/G{r})',
        'U': f'=IF(OR(Q{r}="",R{r}="",T{r}=""),"",Q{r}*R{r}*T{r})',
        'V': f'=IF(OR(S{r}="",NOT(ISNUMBER(F{r}))),"",IF(F{r}>0,S{r}/F{r},""))',
        'W': f'=IF(OR(U{r}="",Configuracion!$J$7=""),"",IF(U{r}>=Configuracion!$J$7/100,"Cumple",IF(U{r}>=(Configuracion!$J$7-Configuracion!$J$12)/100,"Cerca","No cumple")))',
        'X': f'=IF(OR(V{r}="",Configuracion!$J$11=""),"",IF(V{r}>=Configuracion!$J$11/100,"Cumple",IF(V{r}>=(Configuracion!$J$11-Configuracion!$J$12)/100,"Cerca","No cumple")))',
        'Y': f'=IF(B{r}="","",IF(OR(AND(C{r}<>"",D{r}<>"",COUNTIFS($B${R0}:$B${R1},B{r},$C${R0}:$C${R1},C{r},$D${R0}:$D${R1},D{r})>1),AND(ISNUMBER(H{r}),ISNUMBER(G{r}),H{r}>G{r}),AND(ISNUMBER(E{r}),L{r}<>"",O{r}=""),AND(O{r}<>"",P{r}="")),"Revisar",IF(U{r}="","Incompleto",IF(R{r}>1.0001,"Revisar","OK"))))',
        'Z': f'=IF(Y{r}="OK",K{r}*G{r}/60,"")',
        'AA': f'=IF(Y{r}="OK",K{r}*S{r}/60,"")',
        'AB': f'=IF(AND(Y{r}="OK",ISNUMBER(Tablero!$C$5),ISNUMBER(Tablero!$C$6)),IF(AND(B{r}>=Tablero!$C$5,B{r}<=Tablero!$C$6,OR(Tablero!$C$7="",Tablero!$C$7="Todas las líneas",D{r}=Tablero!$C$7),OR(Tablero!$C$8="",Tablero!$C$8="Todos los turnos",C{r}=Tablero!$C$8)),1,0),0)',
    }
    for c, fx in f.items():
        ws[f'{c}{r}'] = fx
        calculo(ws[f'{c}{r}'], '0.0%' if c in ('Q', 'R', 'T', 'U', 'V') else ('#,##0' if c in ('L', 'M', 'N', 'O', 'P', 'S') else ('0.000' if c == 'K' else ('#,##0.0' if c in ('Z', 'AA') else None))), neg=c == 'U')
dv(ws, 'date', f'B{R0}:B{R1}', 'Fecha del turno', 'Fecha del turno (dd/mm/aaaa). Guía: 20/12/2026.', 'Escriba una fecha válida entre 2020 y 2100.', operator='between', formula1='43831', formula2='73051')
dv(ws, 'list', f'C{R0}:C{R1}', 'Turno', 'Elija el turno de la lista (se define en Configuracion).', 'Elija un turno de la lista.', formula1='Configuracion!$G$7:$G$12')
dv(ws, 'list', f'D{R0}:D{R1}', 'Línea o máquina', 'Elija la línea o máquina (se define en Configuracion).', 'Elija una línea de la lista.', formula1='Configuracion!$B$7:$B$26')
dv(ws, 'decimal', f'E{R0}:E{R1}', 'Duración del turno (min)', 'Duración total del turno en minutos. Guía: 480.', 'Escriba un número entre 1 y 1 440 min.', operator='between', formula1='1', formula2='1440')
dv(ws, 'whole', f'F{R0}:H{R1}', 'Piezas', 'Cantidad de piezas, número entero mayor o igual a 0. Guía: lectura del contador.', 'Escriba un número entero mayor o igual a 0.', operator='greaterThanOrEqual', formula1='0')
dv(ws, 'decimal', f'I{R0}:I{R1}', 'Ciclo ideal propio (s/pieza)', 'Opcional. Solo si este turno trabajó con otro ciclo ideal. Guía: 1,5', 'Escriba un número mayor de 0.', operator='between', formula1='0.0001', formula2='86400')
dv(ws, 'textLength', f'J{R0}:J{R1}', 'Responsable', 'Nombre del responsable del turno (máximo 50 caracteres).', 'Máximo 50 caracteres.', operator='lessThanOrEqual', formula1='50')
meta_cf(ws, f'Q{R0}:Q{R1}', f'Q{R0}', 8); meta_cf(ws, f'R{R0}:R{R1}', f'R{R0}', 9); meta_cf(ws, f'T{R0}:T{R1}', f'T{R0}', 10); meta_cf(ws, f'U{R0}:U{R1}', f'U{R0}', 7); meta_cf(ws, f'V{R0}:V{R1}', f'V{R0}', 11)
sem_cf(ws, f'W{R0}:Y{R1}', f'W{R0}')
ws.freeze_panes = 'E6'

# ------------------------------------------------------------------ Paros
ws = hoja('Paros', 'Registro de paros', 'Una fila por paro. El tipo sale del catálogo de Configuracion.', {'A': 3, 'B': 12, 'C': 14, 'D': 22, 'E': 40, 'F': 16, 'G': 12, 'H': 44})
hdr(ws, 5, 2, ['Fecha', 'Turno', 'Línea o máquina', 'Causa del paro', 'Tipo', 'Duración\n(min)', 'Nota'], 36)
for c, t in {'B': 'Dato: fecha del paro (la del turno).\nGuía: 20/12/2026.', 'C': 'Dato: turno del paro.\nGuía: Mañana.', 'D': 'Dato: línea que paró.\nGuía: Llenadora 1.',
             'E': 'Dato: causa del paro (del catálogo).\nGuía: Falla mecánica.', 'G': 'Dato: duración del paro.\nUnidad: min.\nGuía: 15.', 'H': 'Dato opcional: equipo afectado o acción tomada.\nUnidad: texto.'}.items():
    nota(ws[f'{c}5'], t)
for r in range(R0, 1506):
    for c in 'BCDEGH': entrada(ws[f'{c}{r}'], 'dd/mm/yyyy' if c == 'B' else ('#,##0.0' if c == 'G' else None))
    ws[f'F{r}'] = f'=IF(E{r}="","",IFERROR(INDEX(Configuracion!$C$30:$C$59,MATCH(E{r},Configuracion!$B$30:$B$59,0)),"Causa no está en catálogo"))'; calculo(ws[f'F{r}'])
    ws[f'H{r}'].alignment = IZQ
dv(ws, 'date', f'B{R0}:B1505', 'Fecha del paro', 'Fecha del turno en que ocurrió el paro (dd/mm/aaaa).', 'Escriba una fecha válida entre 2020 y 2100.', operator='between', formula1='43831', formula2='73051')
dv(ws, 'list', f'C{R0}:C1505', 'Turno', 'Elija el turno de la lista.', 'Elija un turno de la lista.', formula1='Configuracion!$G$7:$G$12')
dv(ws, 'list', f'D{R0}:D1505', 'Línea o máquina', 'Elija la línea que paró.', 'Elija una línea de la lista.', formula1='Configuracion!$B$7:$B$26')
dv(ws, 'list', f'E{R0}:E1505', 'Causa del paro', 'Elija la causa del catálogo de Configuracion.', 'Elija una causa de la lista.', formula1='Configuracion!$B$30:$B$59')
dv(ws, 'decimal', f'G{R0}:G1505', 'Duración del paro (min)', 'Duración del paro en minutos. Guía: 15.', 'Escriba un número entre 0 y 1 440 min.', operator='between', formula1='0', formula2='1440')
dv(ws, 'textLength', f'H{R0}:H1505', 'Nota del paro', 'Opcional: equipo afectado o acción tomada (máximo 80 caracteres).', 'Máximo 80 caracteres.', operator='lessThanOrEqual', formula1='80')
ws.freeze_panes = 'A6'

# ------------------------------------------------------------------ Tablero
ws = hoja('Tablero', 'Tablero de planta', 'Elija el periodo, la línea y el turno. Semáforos contra las metas de Configuracion.',
          {'A': 3, 'B': 36, 'C': 13, 'D': 14, 'E': 11, 'F': 13, 'G': 44, 'H': 22, 'I': 3, 'J': 12, 'K': 12, 'L': 12, 'M': 12, 'N': 12, 'O': 12, 'P': 12, 'Q': 12, 'R': 12})
ws['B4'] = 'Filtros'; ws['B4'].font = F_SEC
for r, (t, n) in enumerate([('Fecha inicial del periodo', 'Dato: primer día del periodo.\nGuía: el 1 del mes.'), ('Fecha final del periodo', 'Dato: último día del periodo (las gráficas muestran hasta 31 días antes).\nGuía: la fecha de hoy.'),
                            ('Línea (vacío = todas)', 'Dato: línea a mostrar.\nGuía: Todas las líneas.'), ('Turno (vacío = todos)', 'Dato: turno a mostrar.\nGuía: Todos los turnos.')]):
    ws[f'B{5 + r}'] = t; ws[f'B{5 + r}'].font = F_B; entrada(ws[f'C{5 + r}'], 'dd/mm/yyyy' if r < 2 else None); ws.merge_cells(f'C{5 + r}:D{5 + r}'); nota(ws[f'C{5 + r}'], t + '\n' + n)
dv(ws, 'date', 'C5:C6', 'Fecha del periodo', 'Fecha (dd/mm/aaaa). La final debe ser igual o posterior a la inicial.', 'Escriba una fecha válida entre 2020 y 2100.', operator='between', formula1='43831', formula2='73051')
dv(ws, 'list', 'C7', 'Línea', 'Elija una línea o Todas las líneas.', 'Elija un valor de la lista.', formula1='Listas!$A$1:$A$21')
dv(ws, 'list', 'C8', 'Turno', 'Elija un turno o Todos los turnos.', 'Elija un valor de la lista.', formula1='Listas!$B$1:$B$7')
ws['F5'] = '=IF(AND(ISNUMBER(C5),ISNUMBER(C6)),IF(C6<C5,"Revisar","Turnos contados: "&COUNTIF(Registro!$AB$6:$AB$505,1)),"")'
ws['F5'].font = F_B; ws.merge_cells('F5:G5')
ws.conditional_formatting.add('F5', FormulaRule(formula=['F5="Revisar"'], fill=PatternFill('solid', fgColor='FFC7CE', bgColor='FFC7CE'), font=Font(color='9C0006', bold=True)))
ws['F6'] = '=IF(AND(ISNUMBER(C5),ISNUMBER(C6)),IF(COUNTIFS(Registro!$B$6:$B$505,">="&C5,Registro!$B$6:$B$505,"<="&C6,Registro!$Y$6:$Y$505,"<>OK")>0,"Turnos incompletos o por revisar: "&COUNTIFS(Registro!$B$6:$B$505,">="&C5,Registro!$B$6:$B$505,"<="&C6,Registro!$Y$6:$Y$505,"<>OK"),""),"")'
ws['F6'].font = Font(color='9C5700', bold=True); ws.merge_cells('F6:G6')
hdr(ws, 10, 2, ['Indicador', 'Símbolo', 'Valor', 'Unidad', 'Semáforo', 'Fórmula', 'Criterio'])
RG = lambda col: f'Registro!${col}$6:${col}$505'
S = lambda col, extra='': f'SUMIFS({RG(col)},{RG("AB")},1{extra})'
ok = 'COUNTIF(Registro!$AB$6:$AB$505,1)>0'
K = [  # (nombre, símbolo, fórmula, formato, unidad, semáforo fila meta, texto fórmula)
    ('Turnos contados', 'n', f'=IF(AND(ISNUMBER(C5),ISNUMBER(C6)),COUNTIF(Registro!$AB$6:$AB$505,1),"")', '0', 'turnos', None, 'Turnos completos en el periodo y filtro'),
    ('Tiempo planificado de operación', 'TPO', f'=IF({ok},{S("O")},"")', '#,##0', 'min', None, 'TPO = Σ(TT − PP)'),
    ('Paros planificados', 'PP', f'=IF({ok},{S("L")},"")', '#,##0', 'min', None, 'PP = Σ paros planificados'),
    ('Paros no planificados', 'PNP', f'=IF({ok},{S("M")},"")', '#,##0', 'min', None, 'PNP = Σ paros no planificados'),
    ('Número de paros no planificados', 'nf', f'=IF({ok},{S("N")},"")', '0', 'paros', None, 'nf = conteo de paros no planificados'),
    ('Tiempo de operación', 'TO', f'=IF({ok},{S("P")},"")', '#,##0', 'min', None, 'TO = TPO − PNP'),
    ('Tiempo ideal de las piezas producidas', 'Σ Ci·N/60', f'=IF({ok},{S("Z")},"")', '#,##0.0', 'min', None, 'Σ(Ci × N ÷ 60)'),
    ('Tiempo ideal de las piezas buenas', 'Σ Ci·B/60', f'=IF({ok},{S("AA")},"")', '#,##0.0', 'min', None, 'Σ(Ci × B ÷ 60)'),
    ('Piezas producidas', 'N', f'=IF({ok},{S("G")},"")', '#,##0', 'piezas', None, 'N = Σ piezas producidas'),
    ('Piezas defectuosas', 'D', f'=IF({ok},{S("H")},"")', '#,##0', 'piezas', None, 'D = Σ piezas defectuosas'),
    ('Piezas buenas', 'B', f'=IF({ok},{S("S")},"")', '#,##0', 'piezas', None, 'B = N − D'),
    ('Plan de producción', 'Plan', f'=IF({ok},{S("F", ","+RG("F")+",\">0\"")},"")', '#,##0', 'piezas', None, 'Plan = Σ plan de los turnos con plan'),
    ('Piezas buenas de turnos con plan', 'B plan', f'=IF({ok},{S("S", ","+RG("F")+",\">0\"")},"")', '#,##0', 'piezas', None, 'Σ B de turnos con plan'),
    ('Disponibilidad', 'A', '=IF(AND(ISNUMBER(D12),ISNUMBER(D16)),IF(D12>0,D16/D12,""),"")', '0.0%', '%', 8, 'A = TO ÷ TPO'),
    ('Rendimiento', 'P', '=IF(AND(ISNUMBER(D17),ISNUMBER(D16)),IF(D16>0,D17/D16,""),"")', '0.0%', '%', 9, 'P = Σ(Ci × N ÷ 60) ÷ TO'),
    ('Calidad', 'Q', '=IF(AND(ISNUMBER(D18),ISNUMBER(D17)),IF(D17>0,D18/D17,""),"")', '0.0%', '%', 10, 'Q = Σ(Ci × B ÷ 60) ÷ Σ(Ci × N ÷ 60)  (= B ÷ N en una línea)'),
    ('Eficiencia global del equipo', 'OEE', '=IF(AND(ISNUMBER(D24),ISNUMBER(D25),ISNUMBER(D26)),D24*D25*D26,"")', '0.0%', '%', 7, 'OEE = A × P × Q'),
    ('Cumplimiento del plan', 'CP', '=IF(AND(ISNUMBER(D22),ISNUMBER(D23)),IF(D22>0,D23/D22,""),"")', '0.0%', '%', 11, 'CP = B ÷ Plan'),
    ('Desperdicio', 'Desp', '=IF(AND(ISNUMBER(D19),ISNUMBER(D20)),IF(D19>0,D20/D19,""),"")', '0.00%', '%', None, 'Desp = D ÷ N'),
    ('Tiempo medio para reparar', 'MTTR', '=IF(AND(ISNUMBER(D14),ISNUMBER(D15)),IF(D15>0,D14/D15,""),"")', '#,##0.0', 'min', None, 'MTTR = PNP ÷ nf'),
    ('Tiempo medio entre paros', 'MTBF', '=IF(AND(ISNUMBER(D16),ISNUMBER(D15)),IF(D15>0,D16/D15,""),"")', '#,##0.0', 'min', None, 'MTBF = TO ÷ nf'),
]
for i, (n, sym, fx, fmt, u, fm, tx) in enumerate(K):
    r = 11 + i
    ws[f'B{r}'] = n; ws[f'B{r}'].font = F_B if fm else F_TXT; ws[f'B{r}'].border = BORDE
    ws[f'C{r}'] = sym; ws[f'C{r}'].font = F_FX; ws[f'C{r}'].alignment = CEN; ws[f'C{r}'].border = BORDE
    ws[f'D{r}'] = fx; calculo(ws[f'D{r}'], fmt, neg=bool(fm))
    ws[f'E{r}'] = u; ws[f'E{r}'].alignment = CEN; ws[f'E{r}'].border = BORDE; ws[f'E{r}'].font = F_TXT
    ws[f'G{r}'] = tx; ws[f'G{r}'].font = F_FX; ws[f'G{r}'].border = BORDE; ws[f'G{r}'].alignment = IZQ
    if fm:
        m = f'Configuracion!$J${fm}'
        ws[f'F{r}'] = f'=IF(OR(D{r}="",{m}=""),"",IF(D{r}>={m}/100,"Cumple",IF(D{r}>=({m}-Configuracion!$J$12)/100,"Cerca","No cumple")))'
        ws[f'H{r}'] = f'=IF({m}="","","Meta ≥ "&TEXT({m},"0.0")&" %")'
        calculo(ws[f'F{r}']); calculo(ws[f'H{r}'])
        if sym == 'OEE':
            for c in 'BCDEFGH': ws[f'{c}{r}'].font = Font(bold=True, size=12, color='1A1A1A' if c != 'G' else '5A4A1E', name='Consolas' if c in 'CG' else 'Calibri')
            ws.row_dimensions[r].height = 24
    else:
        ws[f'F{r}'].border = ws[f'H{r}'].border = BORDE
sem_cf(ws, 'F11:F31', 'F11')
# Donde
ws['B33'] = 'Donde:'; ws['B33'].font = F_SEC
DONDE = ['TT: duración total del turno (min) · PP: paros planificados (min) · PNP: paros no planificados (min) · nf: número de paros no planificados',
         'TPO: tiempo planificado de operación (min) · TO: tiempo de operación (min) · Ci: tiempo de ciclo ideal (s/pieza) · 60: conversión s/min',
         'N: piezas producidas (piezas) · D: piezas defectuosas (piezas) · B: piezas buenas (piezas) · Plan: piezas programadas (piezas)',
         'A, P, Q: disponibilidad, rendimiento y calidad (%) · OEE: eficiencia global del equipo (%) · CP: cumplimiento del plan (%) · MTTR, MTBF (min)']
for i, t in enumerate(DONDE): ws[f'B{34 + i}'] = t; ws[f'B{34 + i}'].font = F_TXT; ws.merge_cells(f'B{34 + i}:H{34 + i}')

# Pareto (cálculos en Listas, columnas E-H)
for i in range(30):
    r = i + 1; cr = 30 + i
    wl[f'E{r}'] = f'=IF(OR(Configuracion!B{cr}="",Configuracion!C{cr}<>"No planificado",NOT(ISNUMBER(Tablero!$C$5)),NOT(ISNUMBER(Tablero!$C$6))),0,SUMIFS(Paros!$G$6:$G$1505,Paros!$E$6:$E$1505,Configuracion!B{cr},Paros!$B$6:$B$1505,">="&Tablero!$C$5,Paros!$B$6:$B$1505,"<="&Tablero!$C$6,Paros!$D$6:$D$1505,IF(OR(Tablero!$C$7="",Tablero!$C$7="Todas las líneas"),"*",Tablero!$C$7),Paros!$C$6:$C$1505,IF(OR(Tablero!$C$8="",Tablero!$C$8="Todos los turnos"),"*",Tablero!$C$8)))'
    wl[f'F{r}'] = f'=E{r}-ROW()/1000000'
    wl[f'G{r}'] = f'=LARGE($F$1:$F$30,ROW())'
    wl[f'H{r}'] = f'=MATCH(G{r},$F$1:$F$30,0)'
ws['B40'] = 'Pareto de paros no planificados del periodo'; ws['B40'].font = F_SEC
hdr(ws, 41, 2, ['Causa', 'Minutos', '% del total', '% acumulado', 'Pocas vitales', 'Criterio'])
for k in range(10):
    r = 42 + k; i = k + 1
    ws[f'B{r}'] = f'=IF(INDEX(Listas!$E$1:$E$30,Listas!H{i})>0,INDEX(Configuracion!$B$30:$B$59,Listas!H{i}),"")'
    ws[f'C{r}'] = f'=IF(B{r}="","",INDEX(Listas!$E$1:$E$30,Listas!H{i}))'
    ws[f'D{r}'] = f'=IF(B{r}="","",C{r}/SUM(Listas!$E$1:$E$30))'
    ws[f'E{r}'] = f'=IF(B{r}="","",SUM($C$42:C{r})/SUM(Listas!$E$1:$E$30))'
    ws[f'F{r}'] = f'=IF(B{r}="","",IF(OR(ROW()=42,{"E"+str(r-1) if k else "0"}<0.8),"Sí",""))'
    ws[f'G{r}'] = 'Causas que suman el 80 %' if k == 0 else None
    for c, fmt in zip('BCDEF', [None, '#,##0', '0.0%', '0.0%', None]): calculo(ws[f'{c}{r}'], fmt)
    ws[f'B{r}'].alignment = IZQ
ws.conditional_formatting.add('F42:F51', FormulaRule(formula=['F42="Sí"'], fill=PatternFill('solid', fgColor='F6E7BE', bgColor='F6E7BE'), font=Font(color='5A4A1E', bold=True)))

# Tendencia diaria (31 días hasta la fecha final)
ws['B55'] = 'Tendencia diaria (hasta 31 días antes de la fecha final)'; ws['B55'].font = F_SEC
hdr(ws, 56, 2, ['Fecha', 'OEE', 'Meta OEE', 'Piezas buenas', 'Plan', 'Cumplimiento'])
for k in range(31):
    r = 57 + k; i = k + 1
    ws[f'B{r}'] = f'=IF(AND(ISNUMBER($C$5),ISNUMBER($C$6)),IF($C$6-30+{k}>=$C$5,$C$6-30+{k},""),"")'
    wl[f'J{i}'] = f'=IF(Tablero!B{r}="",0,SUMIFS({RG("O")},{RG("B")},Tablero!B{r},{RG("AB")},1))'   # TPO del día
    wl[f'K{i}'] = f'=IF(Tablero!B{r}="",0,SUMIFS({RG("AA")},{RG("B")},Tablero!B{r},{RG("AB")},1))'  # Ci·B/60 del día
    ws[f'C{r}'] = f'=IF(B{r}="","",IF(Listas!J{i}>0,Listas!K{i}/Listas!J{i},""))'
    ws[f'D{r}'] = f'=IF(OR(B{r}="",Configuracion!$J$7=""),"",Configuracion!$J$7/100)'
    ws[f'E{r}'] = f'=IF(B{r}="","",SUMIFS({RG("S")},{RG("B")},B{r},{RG("AB")},1))'
    ws[f'F{r}'] = f'=IF(B{r}="","",SUMIFS({RG("F")},{RG("B")},B{r},{RG("AB")},1))'
    ws[f'G{r}'] = f'=IF(B{r}="","",IF(AND(ISNUMBER(F{r}),F{r}>0),SUMIFS({RG("S")},{RG("B")},B{r},{RG("AB")},1,{RG("F")},">0")/F{r},""))'
    for c, fmt in zip('BCDEFG', ['dd/mm', '0.0%', '0.0%', '#,##0', '#,##0', '0.0%']): calculo(ws[f'{c}{r}'], fmt)
meta_cf(ws, 'C57:C87', 'C57', 7); meta_cf(ws, 'G57:G87', 'G57', 11)
ws.column_dimensions['G'].width = 44

def estilo(ch, tit, ytit):
    ch.title = tit; ch.y_axis.title = ytit; ch.style = 2; ch.height = 7.5; ch.width = 19; ch.legend.position = 'b'
    ch.y_axis.majorGridlines.spPr = GraphicalProperties(ln=LineProperties(solidFill='E5E0D5'))
    ch.x_axis.delete = False; ch.y_axis.delete = False
# Pareto
ch = BarChart(); ch.type = 'bar'; ch.gapWidth = 60
ch.add_data(Reference(ws, min_col=3, min_row=41, max_row=51), titles_from_data=True); ch.set_categories(Reference(ws, min_col=2, min_row=42, max_row=51))
ch.series[0].graphicalProperties = GraphicalProperties(solidFill=ORO, ln=LineProperties(solidFill=ORO2))
estilo(ch, 'Pareto de paros no planificados (min)', 'min'); ch.x_axis.scaling.orientation = 'maxMin'; ch.legend = None
ws.add_chart(ch, 'J4')
# OEE diario: barras + línea de meta
b = BarChart(); b.gapWidth = 40
b.add_data(Reference(ws, min_col=3, min_row=56, max_row=87), titles_from_data=True); b.set_categories(Reference(ws, min_col=2, min_row=57, max_row=87))
b.series[0].graphicalProperties = GraphicalProperties(solidFill=ORO, ln=LineProperties(solidFill=ORO2))
ln = LineChart(); ln.add_data(Reference(ws, min_col=4, min_row=56, max_row=87), titles_from_data=True)
ln.series[0].graphicalProperties = GraphicalProperties(ln=LineProperties(solidFill='1A1A1A', w=19050, prstDash='dash')); ln.series[0].smooth = False
estilo(b, 'OEE diario contra meta', 'OEE'); b.y_axis.number_format = '0%'; b.y_axis.scaling.min = 0
b += ln
ws.add_chart(b, 'J21')
# Producción contra plan
p = BarChart(); p.gapWidth = 50
p.add_data(Reference(ws, min_col=5, min_row=56, max_col=6, max_row=87), titles_from_data=True); p.set_categories(Reference(ws, min_col=2, min_row=57, max_row=87))
p.series[0].graphicalProperties = GraphicalProperties(solidFill=ORO, ln=LineProperties(solidFill=ORO2))
p.series[1].graphicalProperties = GraphicalProperties(solidFill='3A352A', ln=LineProperties(solidFill='1A1A1A'))
estilo(p, 'Piezas buenas contra plan por día', 'piezas')
ws.add_chart(p, 'J38')
ws.freeze_panes = 'A10'

wl.sheet_state = 'hidden'
wb.move_sheet('Listas', offset=10)
wb.active = wb.sheetnames.index('Inicio')
for s in wb.worksheets:
    s.page_setup.orientation = 'landscape'; s.page_setup.fitToWidth = 1; s.page_setup.fitToHeight = 0; s.sheet_properties.pageSetUpPr.fitToPage = True
    s.sheet_properties.tabColor = ORO if s.title != 'Listas' else NEGRO

if '--prueba' in sys.argv:
    import datetime as dt
    c = wb['Configuracion']; c['C4'] = 'Planta de prueba'
    c['B7'], c['C7'], c['D7'] = 'Llenadora 1', 1.5, 480; c['B8'], c['C8'], c['D8'] = 'Etiquetadora 2', 2, 480; c['G7'] = 'Turno 1'
    hoy = dt.date(2026, 12, 20); r = wb['Registro']; pa = wb['Paros']
    r['B6'], r['C6'], r['D6'], r['E6'], r['F6'], r['G6'], r['H6'] = hoy, 'Turno 1', 'Llenadora 1', 480, 16000, 15000, 300
    r['B7'], r['C7'], r['D7'], r['E7'], r['F7'], r['G7'], r['H7'] = hoy, 'Turno 1', 'Etiquetadora 2', 480, 14000, 12000, 0
    r['B8'], r['C8'], r['D8'], r['E8'], r['F8'], r['G8'] = hoy, 'Turno 1', 'Llenadora 1', 480, 100, 50  # incompleto (sin D) y duplicado
    for i, (cz, m) in enumerate([('Comida y pausas programadas', 30), ('Falla mecánica', 45), ('Falta de material o insumos', 15)]):
        pa[f'B{6 + i}'], pa[f'C{6 + i}'], pa[f'D{6 + i}'], pa[f'E{6 + i}'], pa[f'G{6 + i}'] = hoy, 'Turno 1', 'Llenadora 1', cz, m
    t = wb['Tablero']; t['C5'], t['C6'] = dt.date(2026, 12, 1), hoy
wb.save(sys.argv[1])
print('ok', sys.argv[1])
