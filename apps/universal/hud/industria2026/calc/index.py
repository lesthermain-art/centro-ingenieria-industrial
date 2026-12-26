"""00_INDICE_GENERAL.xlsx con vínculos relativos ABRIR › a cada calculadora."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
import build
from catalog import BOOK
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.page import PageMargins

NEG, ORO, ORO2, CREMA = '111111', 'B8892B', 'D9B45A', 'FBF5E6'
thin = Side(style='thin', color='D9C9A0')
B = Border(left=thin, right=thin, top=thin, bottom=thin)

build.load_tables()
specs = build.load_specs()
wb = Workbook(); ws = wb.active; ws.title = 'Índice'
ws.sheet_view.showGridLines = False
widths = dict(A=2.5, B=9, C=30, D=46, E=70, F=17, G=11, H=2.5)
for k, v in widths.items(): ws.column_dimensions[k].width = v
for r in (1, 2, 3):
    for c in range(1, 9): ws.cell(r, c).fill = PatternFill('solid', fgColor=NEG)
ws.merge_cells('B1:G1'); ws.merge_cells('B2:G2'); ws.merge_cells('B3:G3')
ws['B1'] = 'GUÍA DEFINITIVA DEL INGENIERO INDUSTRIAL'
ws['B1'].font = Font(name='Calibri', size=10, bold=True, color=ORO2)
ws['B2'] = f'{BOOK.upper()} · ÍNDICE GENERAL DE CALCULADORAS'
ws['B2'].font = Font(name='Calibri', size=18, bold=True, color='FFFFFF')
ws['B3'] = (f'{len(specs)} calculadoras en Excel, una por tema o problema, ordenadas por área. Cada archivo explica para qué sirve, su base teórica, '
            'las fórmulas, la verificación contra la norma y una gráfica. Las mismas calculadoras están en la página HTML del paquete.')
ws['B3'].font = Font(name='Calibri', size=10, color='E8DDBF'); ws['B3'].alignment = Alignment(wrap_text=True, vertical='top')
ws.row_dimensions[1].height = 20; ws.row_dimensions[2].height = 30; ws.row_dimensions[3].height = 32
r = 5
hdr = ['Código', 'Tema', 'Calculadora', 'Para qué sirve', 'Libro', 'Archivo']
for i, h in enumerate(hdr):
    c = ws.cell(r, 2 + i, h); c.font = Font(bold=True, color=NEG, size=10); c.fill = PatternFill('solid', fgColor=ORO2)
    c.alignment = Alignment(horizontal='center', vertical='center'); c.border = B
ws.row_dimensions[r].height = 20
ws.freeze_panes = 'B6'
r += 1
area = None
for s in specs:
    if s['area'] != area:
        area = s['area']
        ws.merge_cells(start_row=r, start_column=2, end_row=r, end_column=7)
        c = ws.cell(r, 2, f"ÁREA {s['area'][0]} · {s['area_t'].upper()}")
        for k in range(2, 8): ws.cell(r, k).fill = PatternFill('solid', fgColor=NEG)
        c.font = Font(bold=True, color=ORO2, size=11); c.alignment = Alignment(vertical='center', indent=1)
        ws.row_dimensions[r].height = 22; r += 1
    para = s['para'].split('. ')[0].rstrip('.') + '.'
    vals = [s['code'], s['tema_t'], s['name'], para, s['sec'], 'ABRIR ›']
    for i, v in enumerate(vals):
        c = ws.cell(r, 2 + i, v); c.border = B
        c.alignment = Alignment(wrap_text=True, vertical='center', horizontal='center' if i in (0, 4, 5) else 'left')
        c.font = Font(size=10, bold=(i in (0, 2)), color=NEG)
        c.fill = PatternFill('solid', fgColor=CREMA if r % 2 else 'FFFFFF')
    lk = ws.cell(r, 7); lk.hyperlink = s['file']; lk.font = Font(size=10, bold=True, color=ORO, underline='single')
    lines = max(len(para) / 68, len(s['name']) / 44, len(s['tema_t']) / 28)
    ws.row_dimensions[r].height = max(30, 14 * (int(lines) + 1) + 4)
    r += 1
r += 1
ws.merge_cells(start_row=r, start_column=2, end_row=r, end_column=7)
c = ws.cell(r, 2, 'Cómo usar: abra el archivo con ABRIR ›, llene solo las celdas doradas (cada una tiene una nota con el dato, la unidad y un valor guía). '
              'Los resultados aparecen cuando están completos todos los datos. Mantenga la estructura de carpetas para que los vínculos funcionen.')
c.font = Font(size=9, italic=True, color='555555'); c.alignment = Alignment(wrap_text=True); ws.row_dimensions[r].height = 30
r += 1
ws.merge_cells(start_row=r, start_column=2, end_row=r, end_column=7)
c = ws.cell(r, 2, 'Desarrollado por el Ing. Industrial Lesther Carrera'); c.font = Font(size=9, bold=True, color=ORO)
ws.page_setup.orientation = 'landscape'; ws.page_setup.fitToWidth = 1; ws.page_setup.fitToHeight = 0
ws.sheet_properties.pageSetUpPr.fitToPage = True
ws.print_title_rows = '5:5'; ws.page_margins = PageMargins(left=0.4, right=0.4, top=0.5, bottom=0.5)
ws.protection.sheet = True
out = os.path.join(build.OUT, '00_INDICE_GENERAL.xlsx')
wb.save(out); print('ok', out, len(specs))
