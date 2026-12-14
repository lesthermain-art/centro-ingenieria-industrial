"""Exporta las tablas de los Libros 5 (pozos) y 6 (variadores) a src/datos_fuente.js.
Uso: python3 tools/exportar_datos.py RUTA_POZOS_CALC_SPECS RUTA_VFD_CALC_SPECS
(las carpetas calc/specs de pozos_src.tgz y vfd_src.tgz)."""
import json, sys, os
pz, vf = sys.argv[1], sys.argv[2]
sys.path.insert(0, pz); import s7_proyecto_campo as s; sys.path.pop(0)
for k in [k for k in sys.modules if k in ('_u', '_h')]: del sys.modules[k]
sys.path.insert(0, vf); import _pw as w; import _marcas as m
D = dict(
 HP=s.HPL, I460=s.I460, I230=s.I230, I1F=s.I1F,
 EQ=[dict(hp=r[0], kw=r[1], i460=r[2], i230=r[3], i1f=r[4], brk460=r[5], brk230=r[6], nema460=r[7], nema230=r[8], arranque=r[9], tablero=r[10], variador=r[11], series=r[12], kva=r[13], gen=r[14]) for r in s.rows],
 BOMB=[dict(fam=r[0], qmin=r[1], qmax=r[2], hEt=r[3], ademe=r[4], ademeMin=r[5], columna=r[6], motores=r[7], uso=r[8]) for r in s.BOMB],
 BIB=s.BIB,
 PW=dict(G1=w.G1, G2=w.G2, G3=w.G3, F3=w.F3, IN_G1=w.IN_G1, IN_G2=w.IN_G2, IN_G3=w.IN_G3, IN_F3=w.IN_F3),
 MARCAS=m.MARCAS, FUN=m.FUN, PARAM=m.P, GLOS_COLS=m.GLOS_COLS, GLOS=m.GLOS)
out = os.path.join(os.path.dirname(__file__), '..', 'src', 'datos_fuente.js')
open(out, 'w').write('/* Datos de las fuentes de los Libros 5 y 6 (generado por tools/exportar_datos.py). */\nEP.FUENTE = ' + json.dumps(D, ensure_ascii=False) + ';\n')
