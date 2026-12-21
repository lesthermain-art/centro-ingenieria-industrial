# -*- coding: utf-8 -*-
"""Índice general (00_INDICE_GENERAL.xlsx) y LEEME de la carpeta de plantillas.  Uso: python3 gen_indice.py <carpeta PLANTILLAS>"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from spec import spec
from gen_xlsx import CARPETAS
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.properties import PageSetupProperties
out = sys.argv[1]; S = spec()
wb = Workbook(); ws = wb.active; ws.title = 'Indice'
NEG, DOR, DOR2 = '111111', 'B8892B', 'D9B45A'
f = lambda c: PatternFill('solid', start_color=c, end_color=c)
b = Side(style='thin', color='D8CCAE'); BX = Border(left=b, right=b, top=b, bottom=b)
for c, w in zip('ABCDE', (9, 52, 70, 12, 12)): ws.column_dimensions[c].width = w
for r in (1, 2):
    for c in range(1, 6): ws.cell(r, c).fill = f(NEG)
ws['A1'] = 'Plantillas de trabajo industrial · Índice general'; ws['A1'].font = Font(bold=True, size=17, color=DOR2); ws.row_dimensions[1].height = 32
ws['A2'] = f"Centro de Ingeniería Industrial · {len(S['plantillas'])} plantillas en Excel (calculan y dan semáforo) y en Word (para imprimir). Toque ABRIR para ir al archivo."
ws['A2'].font = Font(size=10.5, color='E8DCC0'); ws.merge_cells('A1:E1'); ws.merge_cells('A2:E2')
r = 4
for a in S['areas']:
    for c in range(1, 6): ws.cell(r, c).fill = f(DOR)
    ws.cell(r, 1, f"{a[1].upper()} · {a[2]}").font = Font(bold=True, size=11.5); ws.merge_cells(start_row=r, start_column=1, end_row=r, end_column=5); ws.row_dimensions[r].height = 22; r += 1
    for j, t in enumerate(('Código', 'Plantilla', 'Para qué sirve', 'Excel', 'Word'), 1):
        x = ws.cell(r, j, t); x.font = Font(bold=True, color=DOR2); x.fill = f(NEG); x.border = BX; x.alignment = Alignment(horizontal='center' if j != 2 and j != 3 else 'left')
    r += 1
    for p in [p for p in S['plantillas'] if p['a'] == a[0]]:
        ws.cell(r, 1, p['id']).font = Font(bold=True); ws.cell(r, 2, p['n']).font = Font(bold=True)
        ws.cell(r, 3, p['para'].split('. ')[0] + '.').font = Font(size=10, color='3A3428')
        for j, ext in ((4, 'xlsx'), (5, 'docx')):
            x = ws.cell(r, j, 'ABRIR ›'); x.hyperlink = f"{CARPETAS[p['a']]}/{p['arch']}.{ext}"; x.font = Font(bold=True, color='8A6414', underline='single'); x.alignment = Alignment(horizontal='center', vertical='center')
        for j in range(1, 6): ws.cell(r, j).border = BX; ws.cell(r, j).alignment = Alignment(wrap_text=True, vertical='center', horizontal=ws.cell(r, j).alignment.horizontal)
        ws.row_dimensions[r].height = max(20, 15 * (len(ws.cell(r, 3).value) // 66 + 1) + 4)
        r += 1
    r += 1
ws.freeze_panes = 'A3'; ws.sheet_view.showGridLines = False
ws.page_setup.fitToWidth = 1; ws.page_setup.fitToHeight = 0; ws.sheet_properties.pageSetUpPr = PageSetupProperties(fitToPage=True); ws.page_setup.orientation = 'landscape'
wb.save(f'{out}/00_INDICE_GENERAL.xlsx')
L = ['PLANTILLAS DE TRABAJO INDUSTRIAL · Centro de Ingeniería Industrial', '',
     'CÓMO USARLAS', '1. Descomprima el zip completo en una carpeta (no abra los archivos desde dentro del zip).',
     '2. Abra 00_INDICE_GENERAL.xlsx y toque ABRIR junto a la plantilla que necesita.',
     '3. En Excel, si aparece la barra amarilla "Vista protegida", toque "Habilitar edición" para que calcule.',
     '4. Escriba solo en las celdas dorado claro. Al seleccionar cada una aparece qué dato va, su unidad y un valor guía.',
     '   Los resultados, el semáforo (CUMPLE / REVISAR / NO CUMPLE) y la gráfica se llenan solos; quedan en blanco si falta un dato.',
     '5. La versión Word (.docx) es el mismo formato para imprimir y llenar a mano.',
     '6. En el celular use el módulo "Plantillas de trabajo" de la app universal: guarda cada documento y saca el informe en PDF o Excel.', '',
     'CONTENIDO']
for a in S['areas']:
    L.append(f"  {CARPETAS[a[0]]}/  ({a[1]})")
    for p in [p for p in S['plantillas'] if p['a'] == a[0]]: L.append(f"     {p['id']}  {p['n']}")
open(f'{out}/00_LEEME.txt', 'w', encoding='utf-8').write('\r\n'.join(L) + '\r\n')
print('índice y LEEME listos')
