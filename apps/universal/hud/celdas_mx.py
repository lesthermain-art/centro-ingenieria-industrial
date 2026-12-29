"""Celda de Excel de cada dato de una calculadora de matrices (motor de los Libros 13, 15, 17 y 25)."""
import json
from openpyxl.utils import get_column_letter as L_
J = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
def celdas_mx(c):
    R = {}; ce = c['cells']
    for L in c['lay']:
        if L['k'] == 'in': R[J({'s': L['v']})] = ce['inputs'][L['v']]['cell']
        if L['k'] != 'grid': continue
        g = ce['grids'][L['id']]; r, k = g['r'], g['c']; i_ = L['id']; redit = L['redit'] if L.get('redit') is not None else L.get('names')
        if L.get('cedit'):
            for j in range(L['nc']): R[J({'cn': f'{i_}:{j}'})] = f"{L_(k + j)}{g['namerow']}"
        for i in range(L['nr']):
            if redit: R[J({'rn': f'{i_}:{i}'})] = f'B{r + i}'
            for j in range(L['nc']): R[J({'gc': f'{i_}:{i}:{j}'})] = f'{L_(k + j)}{r + i}'
            for m, e in enumerate(L.get('extra') or []): R[J({'gx': f'{i_}:{m}:{i}'})] = f"{L_(k + L['nc'] + m)}{r + i}"
    return R
