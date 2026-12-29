"""empaca.py <ENTREGA_FINAL> <app> <simuladores.html> <LEEME app> <LEEME sim> <destino> : copia la app a la entrega, arma las 6 partes, el paquete de la app y las copias sueltas"""
import sys, os, shutil, zipfile, json, subprocess, re
R, W, SIM, LA, LS, O = sys.argv[1:7]; R = R.rstrip('/'); A = R + '/02_APPS/APP_UNIVERSAL'; shutil.rmtree(A, ignore_errors=True); shutil.copytree(W, A); shutil.copy(SIM, A + '/simuladores.html'); os.makedirs(O, exist_ok=True)
D = json.loads(subprocess.check_output(['node', '-e', "global.window={};require(process.argv[1]);const D=window.DATOS;console.log(JSON.stringify([D.calcs.length,D.libros.length,D.libros.reduce((a,l)=>a+l.np,0),D.libros.filter(l=>/^b2/.test(l.id)).map(l=>l.n)]))", os.path.abspath(W) + '/datos.js']))
mil = lambda v: f'{v:,}'.replace(',', ' '); FE = '29-dic-2026'
idx = open(os.path.dirname(os.path.abspath(__file__)) + '/../../simuladores/datos/indice.js', encoding='utf8').read(); nc = len(json.loads(idx[idx.index('=') + 1:].strip().rstrip(';'))['c']); ns = nc + 24
def cam(t, *R):
    for a, b in R:
        t, k = re.subn(a, b, t, count=1); assert k, a
    return t
# se puede repetir: el aviso de los libros 26 y 27 se quita y se vuelve a poner
sin = lambda t: re.sub(r'\n+LIBROS 26 Y 27 \(.*?(?=\n\n|\Z)', '', t.replace('\r\n', '\n'), flags=re.S).rstrip()
t = cam(sin(open(LA, encoding='utf8').read()), (r'\(actualizada [^)]*\)', f'(actualizada {FE})'), (r'- [\d ]+ calculadoras web de los libros 1 a [^\n]*?, la Suite', f'- {mil(D[0])} calculadoras web de los libros 1 a 27, la Suite'),
    (r'- \d+ libros y tomos \([\d ]+ paginas\)', f'- {D[1]} libros y tomos ({mil(D[2])} paginas)'), (r'los [\d,]+ simuladores interactivos', f'los {ns:,} simuladores interactivos'), (r'las \d+ paginas de calculadoras', f"las {len(os.listdir(W + '/calc')) - 1} paginas de calculadoras"))
t += f'\n\nLIBROS 26 Y 27 ({FE}): vapor, aire comprimido y refrigeracion industrial; mercadeo industrial y ventas tecnicas.\nCada uno con lector, calculadoras, Excel, buscador y simuladores.\n'
s = cam(sin(open(LS, encoding='utf8').read()), (r'- [\d,]+ simuladores: 24', f'- {ns:,} simuladores: 24'), (r'cada una de [\d,]+ calculadoras', f'cada una de {nc:,} calculadoras'))
s += f'\n\nLIBROS 26 Y 27 ({FE}): un simulador por cada calculadora de vapor, aire comprimido, refrigeración, mercadeo y ventas técnicas.\n'
open(O + '/APP_LEEME.txt', 'w', encoding='utf8').write(t); open(O + '/SIM_LEEME.txt', 'w', encoding='utf8').write(s)
ST = ('.pdf', '.png', '.jpg', '.jpeg', '.webp', '.zip', '.xlsx', '.docx', '.woff2', '.mp4')
def z(o, L):
    with zipfile.ZipFile(o, 'w', zipfile.ZIP_DEFLATED, compresslevel=6) as q:
        for f, n in L: q.write(f, n, compress_type=zipfile.ZIP_STORED if f.lower().endswith(ST) else zipfile.ZIP_DEFLATED)
    assert zipfile.ZipFile(o).testzip() is None; print(os.path.basename(o), len(L), round(os.path.getsize(o) / 1e6, 1), 'MB')
al = sorted(os.path.relpath(os.path.join(a, f), R) for a, _, c in os.walk(R) for f in c); top = [f for f in al if '/' not in f]; vis = set(top)
lib = lambda *n: tuple('01_LIBROS/' + d + '/' for d in os.listdir(R + '/01_LIBROS') if int(d[:2]) in n)
P = {'1_de_6_Libros_15_a_19_herramientas_y_auditoria': lib(15, 16, 17, 18, 19, 30) + ('03_HERRAMIENTAS/', '02_APPS/APP_ELECTRICO_POZOS/', '04_PROMPT_MAESTRO/', '05_AUDITORIA/'), '2_de_6_Libros_1_a_5': lib(1, 2, 3, 4, 5), '3_de_6_Libros_6_7_Titan_y_carrera': lib(6, 7, 28, 29), '4_de_6_Libros_8_a_14': lib(8, 9, 10, 11, 12, 13, 14), '5_de_6_App_universal_y_simuladores': ('02_APPS/APP_UNIVERSAL/',), '6_de_6_Libros_20_a_27': lib(20, 21, 22, 23, 24, 25, 26, 27)}
for n, ds in P.items():
    fs = [f for f in al if f.startswith(ds)]; assert not vis & set(fs); vis |= set(fs); z(f'{O}/INGENIERIA_FINAL_PARTE_{n}.zip', [(f'{R}/{f}', 'ENTREGA_FINAL/' + f) for f in top + fs])
assert vis == set(al), set(al) - vis
z(O + '/APP_UNIVERSAL_PAQUETE.zip', [(f'{R}/{f}', f.replace('02_APPS/', '', 1)) for f in al if f.startswith('02_APPS/APP_UNIVERSAL/')]); print('total', len(al))
