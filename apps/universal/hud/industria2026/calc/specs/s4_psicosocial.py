from _m import *
CALCS = []
UQ = U_Q_
def niv(x, a, b, c, d): return f'IF({x}<{a},"Nulo",IF({x}<{b},"Bajo",IF({x}<{c},"Medio",IF({x}<{d},"Alto","Muy alto"))))'
def sem(x, b, c): return f'IF({x}<{b},"CUMPLE",IF({x}<{c},"REVISAR","NO CUMPLE"))'
CALCS.append(C('PS-01', 'PSI', 'Desequilibrio entre esfuerzo y recompensa en el trabajo (modelo de Siegrist)', 'Riesgo psicosocial',
 'Mide si lo que una persona o un grupo pone en su trabajo se corresponde con lo que recibe: salario, reconocimiento, estabilidad y posibilidades de ascenso. Se usa para comparar áreas o turnos y para ver el cambio después de una mejora.',
 'Modelo de desequilibrio esfuerzo-recompensa (ERI), cuestionario corto de 16 preguntas, cada una de 1 a 4: esfuerzo, 3 preguntas (3 a 12 puntos); recompensa, 7 preguntas (7 a 28); sobrecompromiso, 6 preguntas (6 a 24). Razón ER = k · E / R, con k = preguntas de recompensa / preguntas de esfuerzo = 7/3 en la versión corta. ER = 1 significa un esfuerzo por cada recompensa; ER mayor que 1, más esfuerzo que recompensa. Los autores advierten que 1 no es un límite clínico: sirve para comparar grupos. Las preguntas negativas de recompensa se invierten antes de sumar.',
 [I('E', 'Puntaje total de esfuerzo', 'puntos', 'Suma o promedio del grupo de las 3 preguntas, de 1 a 4 cada una.', 9, min=3, max=60, sym='E', grp='A · Puntajes del cuestionario'),
  I('R', 'Puntaje total de recompensa', 'puntos', 'Suma o promedio del grupo de las 7 preguntas, ya invertidas las negativas.', 18, min=1, max=60, sym='R'),
  I('SC', 'Puntaje total de sobrecompromiso', 'puntos', 'Suma o promedio del grupo de las 6 preguntas.', 15, min=1, max=60, sym='S'),
  I('nE', 'Cantidad de preguntas de esfuerzo', 'preguntas', 'Versión corta: 3.', 3, min=1, max=10, int=True, sym='n_E', grp='B · Versión del cuestionario'),
  I('nR', 'Cantidad de preguntas de recompensa', 'preguntas', 'Versión corta: 7.', 7, min=1, max=15, int=True, sym='n_R'),
  I('nS', 'Cantidad de preguntas de sobrecompromiso', 'preguntas', 'Versión corta: 6.', 6, min=1, max=10, int=True, sym='n_S'),
  I('N', 'Personas que contestaron', 'personas', '', 40, min=1, int=True, sym='N', grp='C · Grupo'),
  I('Nd', 'Personas con más esfuerzo que recompensa', 'personas', 'Las que por separado tienen ER mayor que 1.', 12, min=0, int=True, sym='N_d')],
 [O('ER', 'Razón esfuerzo-recompensa', '—', 'E/R*nR/nE', 'ER = (E / R) (n_R / n_E)', d=2, sym='ER'),
  O('Pe', 'Esfuerzo en escala de 0 a 100', 'puntos', '(E/nE-1)/3*100', 'E_% = (E / n_E − 1) / 3 · 100', d=1, sym='E_%'),
  O('Pr', 'Recompensa en escala de 0 a 100', 'puntos', '(R/nR-1)/3*100', 'R_% = (R / n_R − 1) / 3 · 100', d=1, sym='R_%'),
  O('Ps', 'Sobrecompromiso en escala de 0 a 100', 'puntos', '(SC/nS-1)/3*100', 'S_% = (S / n_S − 1) / 3 · 100', d=1, sym='S_%'),
  O('Rm', 'Recompensa que equilibra el esfuerzo actual', 'puntos', 'E*nR/nE', 'R_eq = E n_R / n_E', d=1, sym='R_eq'),
  O('Pd', 'Parte del grupo con desequilibrio', '%', 'Nd/N*100', 'P_d = N_d / N', d=1, sym='P_d')],
 [],
 [K('Equilibrio del grupo', 'IF(ER<=1,"CUMPLE",IF(ER<=1.2,"REVISAR","NO CUMPLE"))', 'ER ≤ 1; de 1 a 1.2 se revisa (criterio de gestión, no clínico)'),
  K('Puntajes posibles', 'IF(AND(E>=nE,E<=4*nE,R>=nR,R<=4*nR,SC>=nS,SC<=4*nS),"CUMPLE","NO CUMPLE")', 'Entre 1 y 4 puntos por pregunta'),
  K('Personas con desequilibrio', 'IF(Nd<=N,"CUMPLE","NO CUMPLE")', 'N_d ≤ N')],
 ['ER = (E / R) · (n_R / n_E)', 'n_R / n_E = 7 / 3   (versión corta)'],
 dict(x='R', y='ER', lim='1+0*R', liml='Un esfuerzo por cada recompensa', xl='Puntaje de recompensa', yl='Razón ER', t='Subir la recompensa baja la razón; el punto es su caso.', lo=0.5, hi=1.5)))

CALCS.append(C('PS-02', 'PSI', 'Tensión laboral: demanda, control y apoyo social (modelo de Karasek)', 'Riesgo psicosocial',
 'Ubica un puesto o un grupo en uno de los cuatro cuadrantes del modelo demanda-control y agrega el apoyo de jefes y compañeros. Indica si conviene bajar la carga, dar más margen de decisión o reforzar el apoyo.',
 'Modelo demanda-control-apoyo (Karasek y Theorell). Cada escala se lleva al promedio por pregunta (1 a 4) y se compara con una referencia: la mediana de su empresa o la de un estudio de su país. Alta tensión: demanda sobre la referencia y control bajo la referencia. Activo: ambos altos. Pasivo: ambos bajos. Baja tensión: demanda baja y control alto. Tensión con aislamiento (iso-strain): alta tensión y apoyo bajo la referencia. Razón de tensión = (D / D_ref) / (C / C_ref).',
 [I('D', 'Promedio de demanda psicológica', 'puntos', 'Promedio por pregunta, de 1 a 4: ritmo, volumen, exigencias contradictorias.', 3.1, min=1, max=4, sym='D', grp='A · Resultados del grupo'),
  I('Co', 'Promedio de control sobre el trabajo', 'puntos', 'Promedio por pregunta, de 1 a 4: decidir cómo hacer la tarea y usar habilidades.', 2.3, min=1, max=4, sym='C'),
  I('Ap', 'Promedio de apoyo de jefes y compañeros', 'puntos', 'Promedio por pregunta, de 1 a 4.', 2.6, min=1, max=4, sym='A'),
  I('Dr', 'Referencia de demanda', 'puntos', 'Mediana de toda la empresa. Punto medio de la escala: 2.5.', 2.5, min=1, max=4, sym='D_ref', grp='B · Referencia'),
  I('Cr', 'Referencia de control', 'puntos', 'Mediana de toda la empresa. Punto medio de la escala: 2.5.', 2.5, min=1, max=4, sym='C_ref'),
  I('Ar', 'Referencia de apoyo', 'puntos', 'Mediana de toda la empresa. Punto medio de la escala: 2.5.', 2.5, min=1, max=4, sym='A_ref')],
 [O('RT', 'Razón de tensión laboral', '—', '(D/Dr)/(Co/Cr)', 'RT = (D / D_ref) / (C / C_ref)', d=2, sym='RT'),
  O('Q', 'Cuadrante del puesto', '—', 'IF(D>Dr,IF(Co<Cr,"Alta tensión","Activo"),IF(Co<Cr,"Pasivo","Baja tensión"))', 'según D frente a D_ref y C frente a C_ref', sym='Q', txt=True),
  O('Is', 'Tensión con aislamiento', '—', 'IF(AND(D>Dr,Co<Cr,Ap<Ar),"Sí","No")', 'alta tensión y A < A_ref', sym='IS', txt=True),
  O('dD', 'Demanda que hay que bajar para llegar a la referencia', 'puntos', 'MAX(0,D-Dr)', 'ΔD = máx(0, D − D_ref)', d=2, sym='ΔD'),
  O('dC', 'Control que hay que subir para llegar a la referencia', 'puntos', 'MAX(0,Cr-Co)', 'ΔC = máx(0, C_ref − C)', d=2, sym='ΔC'),
  O('dA', 'Apoyo que hay que subir para llegar a la referencia', 'puntos', 'MAX(0,Ar-Ap)', 'ΔA = máx(0, A_ref − A)', d=2, sym='ΔA')],
 [],
 [K('Alta tensión', 'IF(AND(D>Dr,Co<Cr),"NO CUMPLE",IF((D/Dr)/(Co/Cr)<=1,"CUMPLE","REVISAR"))', 'No estar en el cuadrante de alta tensión; RT ≤ 1'),
  K('Apoyo social', 'IF(Ap>=Ar,"CUMPLE","REVISAR")', 'A ≥ A_ref')],
 ['RT = (D / D_ref) / (C / C_ref)'],
 dict(x='Co', y='RT', lim='1+0*Co', liml='Equilibrio', xl='Control sobre el trabajo (1 a 4)', yl='Razón de tensión', t='Más control baja la tensión sin quitar carga; el punto es su caso.', lo=0.5, hi=1.5)))

cat = [('Am', 'Ambiente de trabajo', (5, 9, 11, 14), 20, 8), ('Fa', 'Factores propios de la actividad', (15, 30, 45, 60), 100, 36), ('Ot', 'Organización del tiempo de trabajo', (5, 7, 10, 13), 24, 8), ('Li', 'Liderazgo y relaciones en el trabajo', (14, 29, 42, 58), 104, 26), ('En', 'Entorno organizacional', (10, 14, 18, 23), 40, 12)]
tot = '+'.join(c[0] for c in cat)
CALCS.append(C('PS-03', 'PSI', 'Nivel de riesgo psicosocial por categorías (guía III de la NOM-035)', 'Riesgo psicosocial',
 'Convierte los puntajes del cuestionario de riesgo psicosocial de 72 preguntas en un nivel de riesgo por categoría y uno final. Sirve para saber por dónde empezar el programa de intervención.',
 'NOM-035-STPS-2018 de México, guía de referencia III, pensada para centros con más de 50 trabajadores. Cada respuesta vale de 0 a 4 y la calificación es la suma de las preguntas. Límites de la calificación final: 50, 75, 99 y 140. Límites por categoría: ambiente 5, 9, 11 y 14; factores propios de la actividad 15, 30, 45 y 60; organización del tiempo 5, 7, 10 y 13; liderazgo y relaciones 14, 29, 42 y 58; entorno organizacional 10, 14, 18 y 23. En Guatemala no es obligatoria: se usa como método de referencia para la gestión que pide el Acuerdo Gubernativo 229-2014.',
 [I(v, f'Calificación de la categoría: {n[0].lower() + n[1:]}', 'puntos', f'Promedio del grupo. Límites: {", ".join(map(str, l))}.', g, min=0, max=mx, sym=v, **(dict(grp='A · Calificación por categoría') if i == 0 else {})) for i, (v, n, l, mx, g) in enumerate(cat)] +
 [I('Nt', 'Trabajadores del centro de trabajo', 'personas', '', 120, min=1, int=True, sym='N_t', grp='B · Participación'),
  I('Nc', 'Trabajadores que contestaron', 'personas', '', 98, min=1, int=True, sym='N_c')],
 [O('CF', 'Calificación final del cuestionario', 'puntos', tot, 'C_final = Σ C_cat', d=1, sym='C_final'),
  O('NF', 'Nivel de riesgo final', '—', niv(f'({tot})', 50, 75, 99, 140), 'límites 50 · 75 · 99 · 140', sym='N_final', txt=True)] +
 [O('N' + v, f'Nivel de la categoría: {n[0].lower() + n[1:]}', '—', niv(v, *l), 'límites ' + ' · '.join(map(str, l)), sym='N_' + v, txt=True) for v, n, l, mx, g in cat] +
 [O('Mu', 'Muestra mínima que pide la norma', 'personas', 'ROUNDUP(0.9604*Nt/(0.0025*(Nt-1)+0.9604),0)', 'n = 0.9604 N / [0.0025 (N − 1) + 0.9604]', d=0, sym='n')],
 [],
 [K('Nivel final', sem(f'({tot})', 75, 99), 'Nulo o bajo cumple; medio se revisa; alto o muy alto no cumple')] +
 [K(n, sem(v, l[1], l[2]), f'Menos de {l[1]} puntos') for v, n, l, mx, g in cat] +
 [K('Participación', 'IF(Nc>Nt,"NO CUMPLE",IF(Nc>=0.9604*Nt/(0.0025*(Nt-1)+0.9604),"CUMPLE","NO CUMPLE"))', 'N_c ≥ n y N_c ≤ N_t')],
 ['C_final = Σ C_cat', 'n = 0.9604 · N / [0.0025 · (N − 1) + 0.9604]'],
 dict(x='Fa', y='CF', lim='99+0*Fa', liml='Riesgo alto', xl='Factores propios de la actividad (puntos)', yl='Calificación final', t='Pasar la línea lleva el riesgo final a alto; el punto es su caso.', lo=0.3, hi=2.0)))

W6 = [('M', 'Exigencia mental', 70, 4), ('F', 'Exigencia física', 25, 1), ('T', 'Exigencia de tiempo', 75, 4), ('R', 'Rendimiento', 40, 2), ('E', 'Esfuerzo', 60, 3), ('X', 'Frustración', 45, 1)]
sw = '(' + '+'.join('w' + k for k, *_ in W6) + ')'; pt = '(' + '+'.join(f'w{k}*{k}q' for k, *_ in W6) + ')'
CALCS.append(C('PS-04', 'CMN', 'Carga mental de una tarea por el método NASA-TLX', 'Carga mental',
 'Calcula la carga de trabajo que percibe quien hace una tarea: operar un cuarto de control, inspeccionar piezas, atender varias máquinas o conducir un montacargas. Muestra qué dimensión pesa más para rediseñar la tarea.',
 'NASA Task Load Index (Hart y Staveland, 1988). Seis dimensiones de 0 a 100; en rendimiento, 0 es excelente y 100 es fracaso. El peso de cada una es la cantidad de veces que la persona la elige en 15 comparaciones por pares, así que los pesos suman 15. Índice ponderado = Σ w · puntaje / 15. Índice simple = promedio de las seis. El método no fija un límite oficial. Como comparación, en la revisión de Grier (2015) sobre más de mil puntajes publicados, 60 puntos es el percentil 75 y 68 el percentil 90.',
 [I(k + 'q', f'Puntaje: {n.lower()}', 'puntos', 'De 0 a 100, en pasos de 5.' + (' 0 = excelente, 100 = fracaso.' if k == 'R' else ''), g, min=0, max=100, sym=k, **(dict(grp='A · Puntajes de 0 a 100') if k == 'M' else {})) for k, n, g, w in W6] +
 [I('w' + k, f'Peso: {n.lower()}', 'veces', 'Veces que la eligió en las 15 comparaciones, de 0 a 5.', w, min=0, max=5, int=True, sym='w_' + k, **(dict(grp='B · Pesos (suman 15)') if k == 'M' else {})) for k, n, g, w in W6],
 [O('TL', 'Índice ponderado de carga', 'puntos', f'{pt}/{sw}', 'TLX = Σ (w · puntaje) / Σ w', d=1, sym='TLX'),
  O('RT', 'Índice simple, sin pesos', 'puntos', '(' + '+'.join(k + 'q' for k, *_ in W6) + ')/6', 'RTLX = Σ puntajes / 6', d=1, sym='RTLX'),
  O('SW', 'Suma de los pesos', 'veces', sw, 'Σ w', d=0, sym='Σw'),
  O('Mx', 'Dimensión que más aporta', '—', 'INDEX({' + ','.join(f'"{n}"' for _, n, *_ in W6) + '},MATCH(MAX(' + ','.join(f'w{k}*{k}q' for k, *_ in W6) + '),{' + ','.join('0' for _ in W6) + '},0))', 'mayor w · puntaje', sym='Dim', txt=True),
  O('Pm', 'Parte del índice que viene de esa dimensión', '%', 'MAX(' + ','.join(f'w{k}*{k}q' for k, *_ in W6) + f')/{pt}*100', 'P = máx(w · puntaje) / Σ (w · puntaje)', d=1, sym='P')],
 [],
 [K('Suma de los pesos', f'IF({sw}=15,"CUMPLE","NO CUMPLE")', 'Σ w = 15 comparaciones'),
  K('Carga frente a los estudios publicados', f'IF({pt}/{sw}<60,"CUMPLE",IF({pt}/{sw}<68,"REVISAR","NO CUMPLE"))', 'Menos de 60 (percentil 75); 68 o más es el 10 % más alto')],
 ['TLX = Σ (w_i · puntaje_i) / 15', 'RTLX = Σ puntaje_i / 6'],
 dict(x='Tq', y='TL', lim='60+0*Tq', liml='Percentil 75 de los estudios', xl='Exigencia de tiempo (puntos)', yl='Índice ponderado', t='Quitar presión de tiempo baja el índice según su peso; el punto es su caso.', lo=0.2, hi=1.3)))
# la dimensión dominante se busca con comparaciones: las matrices con celdas no son válidas en Excel
_mx = 'MAX(' + ','.join(f'w{k}*{k}q' for k, *_ in W6) + ')'; _e = '"Frustración"'
for k, n, *_ in reversed(W6[:-1]): _e = f'IF(w{k}*{k}q={_mx},"{n}",{_e})'
next(o for o in CALCS[-1]['res'] if o['v'] == 'Mx')['e'] = _e

CALCS.append(C('PS-05', 'PSI', 'Costo del estrés laboral y retorno de un programa de prevención', 'Riesgo psicosocial',
 'Pone en quetzales lo que cuesta el riesgo psicosocial: ausencias, trabajo a media capacidad (presentismo) y renuncias. Compara ese costo con el de un programa de prevención para presentarlo a la gerencia.',
 'Costo anual = ausentismo + presentismo + rotación. Ausentismo = N · días perdidos · costo diario. Presentismo = N · parte afectada · pérdida de productividad · días · costo diario. Rotación = N · tasa atribuible · costo de reemplazo. Ahorro = costo × reducción esperada; retorno = (ahorro − costo del programa) / costo del programa. Use los datos de su planilla: los valores guía son solo un ejemplo.',
 [I('N', 'Trabajadores del área', 'personas', '', 150, min=1, int=True, sym='N', grp='A · Personal'),
  I('cd', 'Costo diario de un trabajador con prestaciones', 'Q/día', 'Salario más cuotas y prestaciones, entre los días trabajados.', 270, min=0, sym='c_d'),
  I('Dt', 'Días de trabajo al año', 'días', '', 285, min=1, max=366, sym='D_t'),
  I('da', 'Días de ausencia por persona al año atribuibles al estrés', 'días', 'De los registros de suspensiones y permisos.', 1.5, min=0, max=366, sym='d_a', grp='B · Pérdidas'),
  I('pp', 'Personas que trabajan afectadas', '%', 'De la encuesta: parte del grupo en riesgo alto.', 18, min=0, max=100, sym='p_p'),
  I('pl', 'Productividad que pierde una persona afectada', '%', 'Estimación propia o de estudios de su sector.', 12, min=0, max=100, sym='p_l'),
  I('tr', 'Renuncias al año atribuibles al estrés', '%', 'Parte del personal, según entrevistas de salida.', 4, min=0, max=100, sym='t_r'),
  I('cr', 'Costo de reemplazar a una persona', 'Q', 'Reclutar, capacitar y curva de aprendizaje. Calculadora TL-01.', 12000, min=0, units=UQ, sym='c_r'),
  I('Cp', 'Costo anual del programa de prevención', 'Q/año', 'Diagnóstico, capacitación de jefes, cambios de turnos y seguimiento.', 90000, min=0.01, sym='C_p', grp='C · Programa'),
  I('rd', 'Reducción esperada de las pérdidas', '%', 'Sea prudente en el primer año.', 25, min=0, max=100, sym='r')],
 [O('CT', 'Costo anual del estrés laboral', 'Q/año', 'N*da*cd+N*pp/100*pl/100*Dt*cd+N*tr/100*cr', 'C = C_a + C_s + C_v', sym='C'),
  O('Ca', 'Costo del ausentismo', 'Q/año', 'N*da*cd', 'C_a = N d_a c_d', sym='C_a'),
  O('Cs', 'Costo del presentismo', 'Q/año', 'N*pp/100*pl/100*Dt*cd', 'C_s = N p_p p_l D_t c_d', sym='C_s'),
  O('Cv', 'Costo de la rotación', 'Q/año', 'N*tr/100*cr', 'C_v = N t_r c_r', sym='C_v'),
  O('Pc', 'Costo por trabajador', 'Q/año', 'CT/N', 'C / N', sym='C/N'),
  O('Ah', 'Ahorro anual esperado', 'Q/año', 'CT*rd/100', 'A = C r', sym='A'),
  O('BN', 'Beneficio neto del programa', 'Q/año', 'Ah-Cp', 'B = A − C_p', sym='B'),
  O('RO', 'Retorno del programa', '%', '(Ah-Cp)/Cp*100', 'ROI = (A − C_p) / C_p', d=1, sym='ROI'),
  O('rm', 'Reducción mínima para pagar el programa', '%', 'IF(CT>0,Cp/CT*100,"No hay costo que reducir")', 'r_mín = C_p / C', d=1, sym='r_mín')],
 [],
 [K('Beneficio del programa', 'IF(Ah>=Cp,"CUMPLE","NO CUMPLE")', 'A ≥ C_p'),
  K('Reducción esperada', 'IF(rd<=40,"CUMPLE","REVISAR")', 'Hasta 40 %; una meta mayor necesita respaldo')],
 ['C = N · d_a · c_d + N · p_p · p_l · D_t · c_d + N · t_r · c_r', 'ROI = (C · r − C_p) / C_p'],
 dict(x='rd', y='BN', lim='0*rd', liml='Punto de equilibrio', xl='Reducción de las pérdidas (%)', yl='Beneficio neto (Q/año)', t='Donde la recta cruza cero el programa se paga solo; el punto es su caso.', lo=0.1, hi=2.0)))
