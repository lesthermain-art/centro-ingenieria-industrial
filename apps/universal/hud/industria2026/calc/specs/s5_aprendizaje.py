from _m import *
CALCS = []
UQ = U_Q_
Z = '(b0+b1*x1+b2*x2+b3*x3)'
CALCS.append(C('ML-01', 'MLM', 'Probabilidad de falla con regresión logística', 'Aprendizaje automático',
 'Aplica los coeficientes de un modelo logístico ya entrenado a las lecturas de una máquina y da la probabilidad de falla. La compara con el umbral que conviene según lo que cuesta una falsa alarma y una falla no avisada.',
 'Regresión logística: z = b_0 + b_1 · x_1 + b_2 · x_2 + b_3 · x_3; p = 1 / (1 + e^{−z}). La razón de momios de cada variable es e^{b}: cuánto se multiplican los momios al subir una unidad. Umbral económico p* = C_FA / (C_FA + C_FN), donde C_FA es el costo de una revisión innecesaria y C_FN lo que se pierde de más por una falla que no se avisó. Los coeficientes salen de Python, R o Excel Solver y solo valen para datos parecidos a los del entrenamiento.',
 [I('b0', 'Intercepto del modelo', '—', 'Coeficiente independiente.', -14, min=-1000000, sym='b_0', grp='A · Coeficientes del modelo'),
  I('b1', 'Coeficiente de la variable 1', '—', 'Por ejemplo, vibración.', 0.9, min=-1000000, sym='b_1'),
  I('b2', 'Coeficiente de la variable 2', '—', 'Por ejemplo, temperatura.', 0.08, min=-1000000, sym='b_2'),
  I('b3', 'Coeficiente de la variable 3', '—', 'Escriba 0 si no usa una tercera variable.', 0.0004, min=-1000000, sym='b_3'),
  I('x1', 'Lectura de la variable 1', 'unidad del modelo', 'En la misma unidad del entrenamiento. Ejemplo: 6.2 mm/s.', 6.2, min=-1000000000, sym='x_1', grp='B · Lectura actual'),
  I('x2', 'Lectura de la variable 2', 'unidad del modelo', 'Ejemplo: 78 °C.', 78, min=-1000000000, sym='x_2'),
  I('x3', 'Lectura de la variable 3', 'unidad del modelo', 'Ejemplo: 3 200 horas desde el último servicio.', 3200, min=-1000000000, sym='x_3'),
  I('CA', 'Costo de una falsa alarma', 'Q', 'Parar y revisar sin encontrar falla.', 1800, min=0.01, units=UQ, sym='C_FA', grp='C · Costos de equivocarse'),
  I('CN', 'Costo adicional de una falla no avisada', 'Q', 'Paro imprevisto menos lo que habría costado repararla a tiempo.', 24000, min=0.01, units=UQ, sym='C_FN')],
 [O('p', 'Probabilidad de falla', '%', f'100/(1+EXP(-MAX(-700,MIN(700,{Z}))))', 'p = 1 / (1 + e^{−z})', d=1, sym='p'),
  O('z', 'Valor lineal del modelo', '—', 'b0+b1*x1+b2*x2+b3*x3', 'z = b_0 + b_1 x_1 + b_2 x_2 + b_3 x_3', d=3, sym='z'),
  O('u', 'Umbral económico', '%', '100*CA/(CA+CN)', 'p* = C_FA / (C_FA + C_FN)', d=1, sym='p*'),
  O('Ac', 'Decisión', '—', f'IF(100/(1+EXP(-MAX(-700,MIN(700,{Z}))))>=100*CA/(CA+CN),"Programar revisión","Seguir operando")', 'revisar si p ≥ p*', sym='Dec', txt=True),
  O('o1', 'Efecto de una unidad más en la variable 1', 'veces', 'EXP(MAX(-700,MIN(700,b1)))', 'RM_1 = e^{b_1}', d=3, sym='RM_1'),
  O('o2', 'Efecto de una unidad más en la variable 2', 'veces', 'EXP(MAX(-700,MIN(700,b2)))', 'RM_2 = e^{b_2}', d=3, sym='RM_2'),
  O('xl', 'Lectura de la variable 1 que llega al umbral', 'unidad del modelo', 'IF(b1=0,"La variable 1 no influye",(LN(CA/CN)-b0-b2*x2-b3*x3)/b1)', 'x_1* = [ln(C_FA / C_FN) − b_0 − b_2 x_2 − b_3 x_3] / b_1', d=2, sym='x_1*')],
 [],
 [K('Probabilidad contra el umbral', f'IF(100/(1+EXP(-MAX(-700,MIN(700,{Z}))))<100*CA/(CA+CN),"CUMPLE","NO CUMPLE")', 'p < p*; si no cumple, revisar la máquina')],
 ['p = 1 / (1 + e^{−z})      z = b_0 + b_1 · x_1 + b_2 · x_2 + b_3 · x_3', 'p* = C_FA / (C_FA + C_FN)'],
 dict(x='x1', y='p', lim='100*CA/(CA+CN)+0*x1', liml='Umbral económico', xl='Variable 1', yl='Probabilidad de falla (%)', t='La curva en S cruza el umbral en la lectura de alerta; el punto es su caso.', lo=0.3, hi=1.7)))

CALCS.append(C('ML-02', 'MLV', 'Datos necesarios para entrenar un modelo de clasificación', 'Aprendizaje automático',
 'Dice si el historial alcanza para entrenar un modelo que predice algo poco frecuente, como fallas o piezas malas. Reparte los registros entre entrenamiento, validación y prueba, y calcula los pesos para compensar que casi todo sea «bueno».',
 'Regla de eventos por variable (EPV): casos raros en el entrenamiento / variables del modelo. Con menos de 10 el modelo suele memorizar; 20 o más da un resultado más estable. Es una regla práctica, no un límite exacto. Pesos balanceados: w = n / (2 n_clase). La partición de prueba se aparta desde el inicio y se usa una sola vez.',
 [I('n', 'Registros disponibles', 'registros', 'Turnos, lotes o lecturas ya limpias.', 6000, min=1, int=True, sym='n', grp='A · Historial'),
  I('pe', 'Registros con el evento', '%', 'Fallas, rechazos o lo que se quiere predecir.', 3.5, min=0.0001, max=99.9999, sym='p_e'),
  I('k', 'Variables que usa el modelo', 'variables', 'Cuente cada categoría de una variable de texto como una variable.', 8, min=1, int=True, sym='k', grp='B · Modelo'),
  I('ep', 'Eventos por variable que quiere alcanzar', 'eventos', 'Guía: 10 como mínimo, 20 recomendado.', 20, min=1, sym='EPV_m'),
  I('fe', 'Parte para entrenamiento', '%', 'Guía: 70 %.', 70, min=1, max=98, sym='f_e', grp='C · Partición'),
  I('fv', 'Parte para validación', '%', 'Guía: 15 %. El resto queda para la prueba.', 15, min=1, max=98, sym='f_v'),
  I('rm', 'Registros nuevos por mes', 'registros', 'Para estimar cuánto falta esperar.', 500, min=0.001, sym='r_m')],
 [O('EP', 'Eventos por variable en el entrenamiento', 'eventos', 'n*pe/100*fe/100/k', 'EPV = n p_e f_e / k', d=1, sym='EPV'),
  O('nm', 'Registros necesarios', 'registros', 'ROUNDUP(ep*k/(pe/100*fe/100),0)', 'n_mín = EPV_m k / (p_e f_e)', d=0, sym='n_mín'),
  O('me', 'Meses de datos que faltan', 'meses', 'MAX(0,ep*k/(pe/100*fe/100)-n)/rm', 't = máx(0, n_mín − n) / r_m', d=1, sym='t'),
  O('kx', 'Variables que admite el historial actual', 'variables', 'INT(n*pe/100*fe/100/ep)', 'k_máx = n p_e f_e / EPV_m', d=0, sym='k_máx'),
  O('ne', 'Registros para entrenamiento', 'registros', 'ROUND(n*fe/100,0)', 'n_e = n f_e', d=0, sym='n_e'),
  O('nv', 'Registros para validación', 'registros', 'ROUND(n*fv/100,0)', 'n_v = n f_v', d=0, sym='n_v'),
  O('np', 'Registros para la prueba final', 'registros', 'n-ROUND(n*fe/100,0)-ROUND(n*fv/100,0)', 'n_p = n − n_e − n_v', d=0, sym='n_p'),
  O('w1', 'Peso de los registros con evento', '—', '1/(2*pe/100)', 'w_1 = 1 / (2 p_e)', d=2, sym='w_1'),
  O('w0', 'Peso de los registros sin evento', '—', '1/(2*(1-pe/100))', 'w_0 = 1 / [2 (1 − p_e)]', d=3, sym='w_0'),
  O('b', 'Exactitud de un modelo que siempre dice lo más común', '%', 'MAX(pe,100-pe)', 'E_0 = máx(p_e, 1 − p_e)', d=1, sym='E_0')],
 [],
 [K('Eventos por variable', 'IF(n*pe/100*fe/100/k>=ep,"CUMPLE",IF(n*pe/100*fe/100/k>=10,"REVISAR","NO CUMPLE"))', 'EPV ≥ meta; de 10 a la meta se revisa'),
  K('Partición', 'IF(fe+fv<=95,"CUMPLE","NO CUMPLE")', 'Al menos 5 % para la prueba final'),
  K('Eventos en la prueba final', 'IF(n*pe/100*(1-fe/100-fv/100)>=10,"CUMPLE","REVISAR")', 'Al menos 10 eventos en la prueba')],
 ['EPV = n · p_e · f_e / k', 'w_1 = 1 / (2 · p_e)      w_0 = 1 / [2 · (1 − p_e)]'],
 dict(x='k', y='EP', lim='ep+0*k', liml='Meta', xl='Variables del modelo', yl='Eventos por variable', t='Cada variable adicional pide más fallas registradas; el punto es su caso.', lo=0.3, hi=2.5)))

def gini(f, m): return f'(2*({f})/({m})*(1-({f})/({m})))'
def pl(x): return f'IF({x}<=0,0,-({x})*LN({x})/LN(2))'
def ent(f, m): return f'({pl(f"(({f})/({m}))")}+{pl(f"(1-({f})/({m}))")})'
def gan(nl, fl, g): return f'({g("F", "N")}-({nl})/N*{g(fl, nl)}-(N-({nl}))/N*{g(f"(F-({fl}))", f"(N-({nl}))")})'
CALCS.append(C('ML-03', 'MLM', 'Mejor división de un árbol de decisión (Gini y ganancia de información)', 'Aprendizaje automático',
 'Compara dos preguntas posibles para separar los registros con falla de los que no fallaron, como lo hace un árbol de decisión en cada nodo. Ayuda a entender por qué el modelo eligió una variable y a armar reglas simples de inspección.',
 'Impureza de Gini de un nodo con dos clases: G = 2 p (1 − p). Entropía: H = −p log2 p − (1 − p) log2 (1 − p). Ganancia de una división = impureza del nodo − Σ (n_i / N) · impureza de cada rama. Gana la división con mayor ganancia. Los árboles CART usan Gini.',
 [I('N', 'Registros en el nodo', 'registros', '', 400, min=2, int=True, sym='N', grp='A · Nodo'),
  I('F', 'Registros con falla en el nodo', 'registros', '', 60, min=0, int=True, sym='F'),
  I('na', 'Pregunta A: registros que dicen «sí»', 'registros', 'Ejemplo: vibración mayor que 4.5 mm/s.', 120, min=1, int=True, sym='n_A', grp='B · Pregunta A'),
  I('fa', 'Pregunta A: fallas entre los que dicen «sí»', 'registros', '', 48, min=0, int=True, sym='f_A'),
  I('nb', 'Pregunta B: registros que dicen «sí»', 'registros', 'Ejemplo: temperatura mayor que 80 °C.', 200, min=1, int=True, sym='n_B', grp='C · Pregunta B'),
  I('fb', 'Pregunta B: fallas entre los que dicen «sí»', 'registros', '', 42, min=0, int=True, sym='f_B')],
 [O('Mj', 'Pregunta que separa mejor', '—', f'IF(ABS({gan("na", "fa", gini)}-{gan("nb", "fb", gini)})<0.000000001,"Empate",IF({gan("na", "fa", gini)}>{gan("nb", "fb", gini)},"Pregunta A","Pregunta B"))', 'mayor ganancia de Gini', sym='Mejor', txt=True),
  O('GA', 'Ganancia de Gini de la pregunta A', '—', gan('na', 'fa', gini), 'ΔG_A = G − Σ (n_i / N) G_i', d=4, sym='ΔG_A'),
  O('GB', 'Ganancia de Gini de la pregunta B', '—', gan('nb', 'fb', gini), 'ΔG_B = G − Σ (n_i / N) G_i', d=4, sym='ΔG_B'),
  O('G0', 'Impureza de Gini del nodo', '—', gini('F', 'N'), 'G = 2 p (1 − p)', d=4, sym='G'),
  O('HA', 'Ganancia de información de la pregunta A', 'bits', gan('na', 'fa', ent), 'ΔH_A = H − Σ (n_i / N) H_i', d=4, sym='ΔH_A'),
  O('HB', 'Ganancia de información de la pregunta B', 'bits', gan('nb', 'fb', ent), 'ΔH_B = H − Σ (n_i / N) H_i', d=4, sym='ΔH_B'),
  O('pa', 'Fallas en la rama «sí» de A', '%', 'fa/na*100', 'p_A = f_A / n_A', d=1, sym='p_A'),
  O('ra', 'Fallas del nodo que encuentra A', '%', 'IF(F>0,fa/F*100,"Sin fallas en el nodo")', 'S_A = f_A / F', d=1, sym='S_A'),
  O('pb', 'Fallas en la rama «sí» de B', '%', 'fb/nb*100', 'p_B = f_B / n_B', d=1, sym='p_B'),
  O('rb', 'Fallas del nodo que encuentra B', '%', 'IF(F>0,fb/F*100,"Sin fallas en el nodo")', 'S_B = f_B / F', d=1, sym='S_B')],
 [],
 [K('Conteos de la pregunta A', 'IF(AND(F<=N,na<N,fa<=na,fa<=F,F-fa<=N-na),"CUMPLE","NO CUMPLE")', 'Las fallas y registros de cada rama caben en el nodo'),
  K('Conteos de la pregunta B', 'IF(AND(F<=N,nb<N,fb<=nb,fb<=F,F-fb<=N-nb),"CUMPLE","NO CUMPLE")', 'Las fallas y registros de cada rama caben en el nodo'),
  K('Tamaño de las ramas', 'IF(MIN(na,N-na,nb,N-nb)>=0.05*N,"CUMPLE","REVISAR")', 'Cada rama con al menos 5 % de los registros')],
 ['G = 2 · p · (1 − p)      ΔG = G − Σ (n_i / N) · G_i', 'H = −p · log_2 p − (1 − p) · log_2 (1 − p)'],
 dict(x='fa', y='GA', xl='Fallas en la rama «sí» de A', yl='Ganancia de Gini', t='Mientras más fallas junta la rama, mejor separa; el punto es su caso.', lo=0.3, hi=1.2)))
_ok = {'na': 'AND(F<=N,na<N,fa<=na,fa<=F,F-fa<=N-na)', 'nb': 'AND(F<=N,nb<N,fb<=nb,fb<=F,F-fb<=N-nb)'}
for o in CALCS[-1]['res']:
    q = [v for v in ('na', 'nb') if v in o['e'] and o['v'] not in ('pa', 'pb')]
    if q: o['e'] = f'IF({"AND(" + ",".join(_ok[v] for v in q) + ")" if len(q) > 1 else _ok[q[0]]},{o["e"]},"Revise los conteos")'

B5 = range(1, 6); sa = '(' + '+'.join(f'a{i}' for i in B5) + ')'; sc = '(' + '+'.join(f'c{i}' for i in B5) + ')'
qa = lambda i: f'MAX(0.0001,a{i}/{sa})'; qc = lambda i: f'MAX(0.0001,c{i}/{sc})'
te = lambda i: f'(({qc(i)}-{qa(i)})*LN({qc(i)}/{qa(i)}))'; ps = '(' + '+'.join(te(i) for i in B5) + ')'
_m = 'MAX(' + ','.join(te(i) for i in B5) + ')'; _t = '5'
for i in (4, 3, 2, 1): _t = f'IF({te(i)}={_m},{i},{_t})'
CALCS.append(C('ML-04', 'MLV', 'Cambio en los datos de un modelo en uso (índice de estabilidad PSI)', 'Aprendizaje automático',
 'Avisa si los datos que llegan hoy ya no se parecen a los que se usaron para entrenar el modelo: cambió el producto, el sensor o el operador. Es la revisión mensual mínima de un modelo en uso.',
 'Índice de estabilidad de la población: PSI = Σ (A_i − E_i) · ln(A_i / E_i), donde E_i es la fracción de registros de cada intervalo en el entrenamiento y A_i la fracción actual. Regla de uso común: menos de 0.10, sin cambio importante; de 0.10 a 0.25, cambio moderado; más de 0.25, cambio fuerte y conviene reentrenar. Es una convención, no una prueba estadística, y con pocos registros el índice sube solo por azar. Los intervalos vacíos se toman como 0.01 %.',
 [I(f'a{i}', f'Entrenamiento: registros en el intervalo {i}', 'registros', 'Use los mismos cortes en ambos períodos.' if i == 1 else '', g, min=0, sym=f'e_{i}', **(dict(grp='A · Datos de entrenamiento') if i == 1 else {})) for i, g in zip(B5, (200, 200, 200, 200, 200))] +
 [I(f'c{i}', f'Período actual: registros en el intervalo {i}', 'registros', '', g, min=0, sym=f'a_{i}', **(dict(grp='B · Datos actuales') if i == 1 else {})) for i, g in zip(B5, (70, 85, 95, 115, 135))],
 [O('PS', 'Índice de estabilidad PSI', '—', f'IF(OR({sa}=0,{sc}=0),"Escriba registros en ambos períodos",{ps})', 'PSI = Σ (A_i − E_i) ln(A_i / E_i)', d=4, sym='PSI'),
  O('Es', 'Situación de los datos', '—', f'IF(OR({sa}=0,{sc}=0),"Sin datos",IF({ps}<0.1,"Estables",IF({ps}<=0.25,"Cambio moderado","Cambio fuerte")))', 'límites 0.10 y 0.25', sym='Sit', txt=True),
  O('Iv', 'Intervalo que más cambió', 'intervalo', f'IF(OR({sa}=0,{sc}=0),"Sin datos",{_t})', 'mayor término de la suma', d=0, sym='i*'),
  O('sE', 'Registros de entrenamiento', 'registros', sa, 'Σ e_i', d=0, sym='Σe'),
  O('sA', 'Registros actuales', 'registros', sc, 'Σ a_i', d=0, sym='Σa')],
 [],
 [K('Estabilidad de los datos', f'IF(OR({sa}=0,{sc}=0),"REVISAR",IF({ps}<0.1,"CUMPLE",IF({ps}<=0.25,"REVISAR","NO CUMPLE")))', 'PSI < 0.10; más de 0.25 pide reentrenar'),
  K('Cantidad de registros', f'IF(MIN({sa},{sc})>=250,"CUMPLE","REVISAR")', 'Al menos 250 registros por período (50 por intervalo)')],
 ['PSI = Σ (A_i − E_i) · ln(A_i / E_i)', 'E_i = e_i / Σ e      A_i = a_i / Σ a'],
 dict(x='c5', y='PS', lim='0.25+0*c5', liml='Reentrenar', xl='Registros actuales en el intervalo 5', yl='PSI', t='El índice crece cuando un intervalo se aleja del entrenamiento; el punto es su caso.', lo=0.2, hi=3.0)))

d = [f'(b{i}-a{i})' for i in B5]; md = '((' + '+'.join(d) + ')/5)'; vd = '((' + '+'.join(f'({x}-{md})^2' for x in d) + ')/4)'
def med(k): return '((' + '+'.join(f'{k}{i}' for i in B5) + ')/5)'
def des(k): return 'SQRT((' + '+'.join(f'({k}{i}-{med(k)})^2' for i in B5) + ')/4)'
tt = f'({md}/SQRT(0.45*{vd}))'
CALCS.append(C('ML-05', 'MLV', 'Comparar dos modelos con validación cruzada de cinco partes', 'Aprendizaje automático',
 'Dice si un modelo nuevo es de verdad mejor que el actual o si la diferencia puede ser casualidad. Se usa antes de cambiar el modelo que ya trabaja en la planta.',
 'Validación cruzada de k = 5 partes: ambos modelos se miden en las mismas cinco particiones y se comparan por pares. Como los entrenamientos comparten datos, se usa la prueba t corregida de Nadeau y Bengio: t = d / √[(1/k + n2/n1) s²], con n2/n1 = 1/(k − 1) = 0.25, es decir 0.45 s². Con 4 grados de libertad el valor crítico al 95 % es 2.776.',
 [I(f'a{i}', f'Modelo actual: resultado en la parte {i}', '%', 'Exactitud, F1 o la métrica que use; la misma en los dos modelos.' if i == 1 else '', g, min=0, max=100, sym=f'a_{i}', **(dict(grp='A · Modelo actual') if i == 1 else {})) for i, g in zip(B5, (81.2, 79.5, 83.0, 80.4, 82.1))] +
 [I(f'b{i}', f'Modelo nuevo: resultado en la parte {i}', '%', '', g, min=0, max=100, sym=f'b_{i}', **(dict(grp='B · Modelo nuevo') if i == 1 else {})) for i, g in zip(B5, (84.6, 82.9, 85.1, 84.8, 84.9))] +
 [I('mn', 'Mejora mínima que justifica el cambio', 'puntos', 'Lo que compensa el trabajo de cambiar el modelo.', 2, min=0, max=100, sym='d_mín', grp='C · Decisión')],
 [O('dm', 'Mejora promedio del modelo nuevo', 'puntos', md, 'd = Σ (b_i − a_i) / 5', d=2, sym='d'),
  O('De', 'Conclusión', '—', f'IF({vd}<0.000000000001,"Diferencia constante",IF(ABS({tt})<2.776,"La diferencia puede ser casualidad",IF({md}>0,"El modelo nuevo es mejor","El modelo actual es mejor")))', '|t| ≥ 2.776', sym='Concl', txt=True),
  O('ma', 'Promedio del modelo actual', '%', med('a'), 'ā = Σ a_i / 5', d=2, sym='ā'),
  O('mb', 'Promedio del modelo nuevo', '%', med('b'), 'b̄ = Σ b_i / 5', d=2, sym='b̄'),
  O('sa', 'Variación del modelo actual entre partes', 'puntos', des('a'), 's_a', d=2, sym='s_a'),
  O('sb', 'Variación del modelo nuevo entre partes', 'puntos', des('b'), 's_b', d=2, sym='s_b'),
  O('t', 'Estadístico t corregido', '—', f'IF({vd}<0.000000000001,"No aplica",{tt})', 't = d / √(0.45 s_d²)', d=3, sym='t'),
  O('li', 'Mejora: límite inferior al 95 %', 'puntos', f'{md}-2.776*SQRT(0.45*{vd})', 'd − 2.776 √(0.45 s_d²)', d=2, sym='LI'),
  O('ls', 'Mejora: límite superior al 95 %', 'puntos', f'{md}+2.776*SQRT(0.45*{vd})', 'd + 2.776 √(0.45 s_d²)', d=2, sym='LS')],
 [],
 [K('Diferencia real', f'IF({md}-2.776*SQRT(0.45*{vd})>0,"CUMPLE","NO CUMPLE")', 'LI > 0'),
  K('Mejora suficiente', f'IF({md}>=mn,"CUMPLE","REVISAR")', 'd ≥ d_mín')],
 ['t = d / √[(1/k + 1/(k − 1)) · s_d²]      k = 5', 's_d² = Σ (d_i − d)² / 4'],
 dict(x='b1', y='dm', lim='mn+0*b1', liml='Mejora mínima', xl='Modelo nuevo en la parte 1 (%)', yl='Mejora promedio (puntos)', t='Una sola parte buena mueve poco el promedio; el punto es su caso.', lo=0.85, hi=1.1)))

G3 = [('A', 'normal con carga alta', (2.8, 71, 92)), ('B', 'normal con carga baja', (1.6, 58, 48)), ('C', 'desbalance incipiente', (5.4, 74, 90))]
def dis(k): return 'SQRT(' + '+'.join(f'((y{j}-c{k}{j})/s{j})^2' for j in (1, 2, 3)) + ')'
D3 = [dis(k) for k, *_ in G3]; mi = f'MIN({",".join(D3)})'
CALCS.append(C('ML-06', 'MLM', 'Régimen de operación de una máquina por el grupo más cercano (k-medias)', 'Aprendizaje automático',
 'Compara una lectura nueva con los grupos que encontró un análisis de k-medias y dice a cuál se parece. Si queda lejos de todos, la lectura es rara y conviene revisarla aunque ningún valor pase de su límite por separado.',
 'Distancia euclidiana con las variables divididas entre su desviación estándar, para que ninguna domine por su unidad: d = √Σ [(x_j − c_j) / s_j]². La lectura se asigna al centro más cercano. El límite de rareza se toma de sus datos: el percentil 99 de las distancias del entrenamiento; 3 es una guía para tres variables. Confianza = 1 − d₁ / d₂, con la distancia al segundo grupo.',
 [I('y1', 'Lectura de vibración', 'mm/s', 'O la variable 1 de su modelo.', 4.6, min=-1000000, sym='x_1', grp='A · Lectura nueva'),
  I('y2', 'Lectura de temperatura', '°C', 'O la variable 2 de su modelo.', 73, min=-1000000, sym='x_2'),
  I('y3', 'Lectura de carga', '%', 'O la variable 3 de su modelo.', 88, min=-1000000, sym='x_3'),
  I('s1', 'Desviación estándar de la vibración', 'mm/s', 'De los datos de entrenamiento.', 1.1, min=0.000001, sym='s_1', grp='B · Escala de cada variable'),
  I('s2', 'Desviación estándar de la temperatura', '°C', '', 6, min=0.000001, sym='s_2'),
  I('s3', 'Desviación estándar de la carga', '%', '', 15, min=0.000001, sym='s_3')] +
 [I(f'c{k}{j}', f'Centro del grupo {k}: {n}', u, (f'Ejemplo: {t}.' if j == 1 else ''), g[j - 1], min=-1000000, sym=f'c_{k}{j}', **(dict(grp=f'C · Grupo {k}') if j == 1 else {})) for k, t, g in G3 for j, n, u in ((1, 'vibración', 'mm/s'), (2, 'temperatura', '°C'), (3, 'carga', '%'))] +
 [I('Lm', 'Distancia máxima para considerarla conocida', '—', 'Percentil 99 de las distancias del entrenamiento. Guía: 3.', 3, min=0.01, sym='d_máx', grp='D · Límite')],
 [O('Gr', 'Grupo más cercano', '—', f'IF({D3[0]}={mi},"Grupo A",IF({D3[1]}={mi},"Grupo B","Grupo C"))', 'menor distancia', sym='Grupo', txt=True),
  O('dn', 'Distancia al grupo más cercano', '—', mi, 'd₁ = mín(d_A, d_B, d_C)', d=2, sym='d_1')] +
 [O('d' + k, f'Distancia al grupo {k}', '—', D3[i], f'd_{k} = √Σ [(x_j − c_{k}j) / s_j]²', d=2, sym='d_' + k) for i, (k, *_) in enumerate(G3)] +
 [O('cf', 'Confianza de la asignación', '%', f'IF({D3[0]}+{D3[1]}+{D3[2]}-MAX({",".join(D3)})-{mi}<=0,0,(1-{mi}/({D3[0]}+{D3[1]}+{D3[2]}-MAX({",".join(D3)})-{mi}))*100)', 'Conf = 1 − d_1 / d_2', d=1, sym='Conf')],
 [],
 [K('Lectura conocida', f'IF({mi}<=Lm,"CUMPLE","NO CUMPLE")', 'd₁ ≤ d_máx; si no cumple, la lectura es rara'),
  K('Asignación clara', f'IF({D3[0]}+{D3[1]}+{D3[2]}-MAX({",".join(D3)})-{mi}>=1.5*{mi},"CUMPLE","REVISAR")', 'd₂ ≥ 1.5 d₁')],
 ['d_g = √{ Σ [(x_j − c_gj) / s_j]² }'],
 dict(x='y1', y='dn', lim='Lm+0*y1', liml='Límite de rareza', xl='Vibración (mm/s)', yl='Distancia al grupo más cercano', t='Cada valle es un régimen conocido; sobre la línea la lectura es rara. El punto es su caso.', lo=0.2, hi=2.2)))
