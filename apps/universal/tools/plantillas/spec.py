# -*- coding: utf-8 -*-
"""Especificación única de las plantillas de trabajo industrial.
De aquí salen: el Excel (gen_xlsx.py), el Word (gen_docx.py) y el módulo web (gen_web.py).

Referencias en las expresiones (sintaxis de Excel):
  {id}     campo o resultado (si está vacío, el resultado queda en blanco)
  {?id}    campo opcional (no deja el resultado en blanco)
  {t.c}    columna c de la tabla t (rango)
  {.c}     columna c de la misma fila (solo en columnas calculadas)
Funciones admitidas: SUM SUMIF COUNT COUNTA COUNTIF COUNTIFS MAX MIN ABS IF AND OR ROUND MOD AVERAGE EDATE INDEX MATCH
"""
import json

def F(id, l, tipo='texto', u='', g='', op=None, **k):
    d = dict(id=id, l=l, tipo=tipo, u=u, g=g)
    if op: d['op'] = op
    d.update(k); return d
def C(id, l, tipo='texto', u='', g='', op=None, f=None, fmt=None, w=None, **k):
    d = dict(id=id, l=l, tipo=tipo, u=u, g=g)
    if op: d['op'] = op
    if f: d['f'] = f; d['tipo'] = 'calc'; d['fmt'] = fmt or 'num'
    if w: d['w'] = w
    d.update(k); return d
def R(id, l, expr, fmt='num', u='', fx='', sem=None, crit='', vac=None, si=None):
    if si: expr = f'IF({{?{si}}}="","",{expr})'
    if vac: expr = f'IF(COUNTIF({vac},"?*")+COUNT({vac})=0,"",{expr})'
    d = dict(id=id, l=l, e=expr, fmt=fmt, u=u, fx=fx)
    if sem: d['sem'] = sem; d['crit'] = crit
    return d
def campos(t, *fs): return dict(k='campos', t=t, campos=list(fs))
def tabla(id, t, cols, filas=10, etiquetas=None, nota=''):
    d = dict(k='tabla', id=id, t=t, cols=cols, filas=filas, nota=nota)
    if etiquetas: d['etq'] = etiquetas; d['filas'] = len(etiquetas)
    return d
EST = ['C', 'NC', 'N/A']
def check(id, t, items, crit=()):
    d = tabla(id, t, [C('est', 'Estado (C cumple · NC no cumple · N/A no aplica)', 'lista', '', 'C', op=EST, w=14),
                      C('obs', 'Observación o hallazgo', 'texto', '', 'Describa lo encontrado')], etiquetas=items)
    d['check'] = True
    if crit: d['crit'] = list(crit)
    return d
def puntos(id, t, items):
    d = tabla(id, t, [C('pts', 'Puntaje (0 nada · 1 malo · 2 regular · 3 bueno · 4 excelente)', 'ent', 'pts', '3', min=0, max=4, w=14),
                      C('obs', 'Evidencia u observación', 'texto', '', 'Qué se observó')], etiquetas=items)
    d['puntaje'] = True; return d
def firmas(*roles): return dict(k='firmas', t='Firmas', roles=list(roles))
def chk_res(sid, nombre):
    """Resultados estándar de una sección de checklist."""
    return [R(f'{sid}_pct', f'Cumplimiento · {nombre}', f'IF(COUNTIF({{{sid}.est}},"C")+COUNTIF({{{sid}.est}},"NC")=0,"",COUNTIF({{{sid}.est}},"C")/(COUNTIF({{{sid}.est}},"C")+COUNTIF({{{sid}.est}},"NC")))',
              'pct', '%', f'% = ítems C ÷ (ítems C + ítems NC)', sem=('x>=0.9', 'x>=0.75'), crit='≥ 90 % cumple · ≥ 75 % revisar · < 75 % no cumple')]
SEMQ = ('x>=0.9', 'x>=0.75')
DEPTOS = ['Producción', 'Mantenimiento', 'Calidad', 'Seguridad', 'Logística', 'Bodega', 'Administración', 'Ventas', 'Compras', 'Proyectos', 'Otro']
TURNOS = ['Mañana', 'Tarde', 'Noche', 'Mixto']
SN = ['Sí', 'No']
MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']

AREAS = [
 ('rep', 'Reportes de operación', 'Producción, fallas, inspecciones, no conformidades y accidentes'),
 ('chk', 'Checklists e inspecciones', 'Seguridad, 5S, montacargas, tableros, pozos y extintores'),
 ('man', 'Mantenimiento', 'Órdenes de trabajo, plan preventivo, repuestos e historial de fallas'),
 ('act', 'Actas y registros', 'Reuniones, entrega y recepción, capacitaciones'),
 ('com', 'Cotizaciones y compras', 'Cotización, orden de compra, presupuesto y comparación de proveedores'),
 ('mej', 'Mejora continua', 'Plan de acción 5W2H y análisis de causa raíz'),
]

P = []
# ------------------------------------------------------------------ REPORTES
P.append(dict(id='R-01', a='rep', n='Reporte diario de producción por turno', arch='R-01_reporte_produccion_turno',
 para='Registra lo producido en un turno y calcula al instante la disponibilidad, el rendimiento, la calidad, el OEE, el cumplimiento del plan y el ausentismo. Se llena al cerrar el turno y se entrega al jefe de producción.',
 base='OEE = Disponibilidad × Rendimiento × Calidad (Nakajima, TPM). Clase mundial: OEE ≥ 85 %. Libro 9 Lean Manufacturing y Libro 17 Planeación de la producción.',
 calc=[('l09','L-09'),('l14','K-01')], libro=('b09', 1),
 sec=[
  campos('Datos del turno',
   F('fecha', 'Fecha del turno', 'fecha', '', '15/01/2027'),
   F('turno', 'Turno trabajado', 'lista', '', 'Mañana', op=TURNOS),
   F('linea', 'Línea, máquina o área de producción', 'texto', '', 'Línea 2 de envasado'),
   F('prod', 'Producto o referencia fabricada', 'texto', '', 'Botella 600 ml'),
   F('sup', 'Nombre del supervisor del turno', 'texto', '', 'Juan Pérez')),
  campos('Tiempos y producción',
   F('tt', 'Duración total del turno', 'num', 'min', '480', min=1),
   F('pp', 'Paros planificados (comida, reunión, limpieza programada)', 'num', 'min', '30', min=0),
   F('ciclo', 'Tiempo de ciclo ideal por unidad', 'num', 's/u', '2.5', min=0.0001),
   F('meta', 'Meta de producción del turno', 'num', 'u', '9 500', min=1),
   F('ptot', 'Unidades producidas en total (buenas y malas)', 'num', 'u', '9 000', min=0),
   F('pmal', 'Unidades defectuosas o rechazadas', 'num', 'u', '150', min=0)),
  campos('Personal',
   F('pprog', 'Operarios programados para el turno', 'ent', 'personas', '12', min=1),
   F('ppres', 'Operarios que se presentaron', 'ent', 'personas', '11', min=0)),
  tabla('paros', 'Registro de paros no planificados', [
   C('hora', 'Hora de inicio del paro', 'hora', '', '09:40', w=12),
   C('dur', 'Duración del paro', 'num', 'min', '15', min=0, w=12),
   C('maq', 'Máquina o equipo detenido', 'texto', '', 'Llenadora', w=20),
   C('causa', 'Causa del paro', 'lista', '', 'Falla mecánica', op=['Falla mecánica', 'Falla eléctrica', 'Falta de material', 'Cambio de formato', 'Problema de calidad', 'Falta de personal', 'Falta de energía', 'Otro'], w=20),
   C('acc', 'Acción tomada', 'texto', '', 'Cambio de rodamiento', w=28)], filas=10),
  campos('Observaciones del turno',
   F('obs', 'Novedades, incidentes y pendientes para el siguiente turno', 'largo', '', 'Escriba las novedades')),
  firmas('Supervisor del turno', 'Jefe de producción'),
 ],
 res=[
  R('tpp', 'Tiempo planificado de producción', '{tt}-{pp}', 'num', 'min', 'TPP = Duración del turno − Paros planificados'),
  R('pnp', 'Paros no planificados (suma del registro)', 'SUM({paros.dur})', 'num', 'min', 'PNP = Σ duración de los paros registrados', si='tt'),
  R('top', 'Tiempo operativo', '{tpp}-{pnp}', 'num', 'min', 'TO = TPP − PNP'),
  R('disp', 'Disponibilidad', '{top}/{tpp}', 'pct', '%', 'D = TO ÷ TPP', sem=('x>=0.9', 'x>=0.8'), crit='≥ 90 % cumple · ≥ 80 % revisar'),
  R('rend', 'Rendimiento', '({ciclo}*{ptot}/60)/{top}', 'pct', '%', 'R = (Ciclo ideal × Unidades totales ÷ 60) ÷ TO', sem=('x>=0.95', 'x>=0.85'), crit='≥ 95 % cumple · ≥ 85 % revisar'),
  R('cal', 'Calidad', '({ptot}-{pmal})/{ptot}', 'pct', '%', 'C = (Unidades totales − Defectuosas) ÷ Unidades totales', sem=('x>=0.99', 'x>=0.95'), crit='≥ 99 % cumple · ≥ 95 % revisar'),
  R('oee', 'OEE del turno', '{disp}*{rend}*{cal}', 'pct', '%', 'OEE = D × R × C', sem=('x>=0.85', 'x>=0.6'), crit='≥ 85 % clase mundial · ≥ 60 % revisar · < 60 % no cumple'),
  R('buenas', 'Unidades buenas', '{ptot}-{pmal}', 'num', 'u', 'Buenas = Unidades totales − Defectuosas'),
  R('cplan', 'Cumplimiento del plan', '{buenas}/{meta}', 'pct', '%', 'CP = Unidades buenas ÷ Meta del turno', sem=('x>=1', 'x>=0.9'), crit='≥ 100 % cumple · ≥ 90 % revisar'),
  R('aus', 'Ausentismo', '1-{ppres}/{pprog}', 'pct', '%', 'Aus = 1 − Operarios presentes ÷ Operarios programados', sem=('x<=0.03', 'x<=0.05'), crit='≤ 3 % cumple · ≤ 5 % revisar'),
  R('prodh', 'Productividad de mano de obra', '{buenas}/({ppres}*{tt}/60)', 'num', 'u/h-h', 'PMO = Unidades buenas ÷ (Presentes × Duración ÷ 60)'),
 ],
 graf=dict(t='Componentes del OEE del turno', cats=['Disponibilidad', 'Rendimiento', 'Calidad', 'OEE'], vals=['{disp}', '{rend}', '{cal}', '{oee}'], fmt='pct'),
))

P.append(dict(id='R-02', a='rep', n='Reporte de falla y paro de equipo', arch='R-02_reporte_falla_equipo',
 para='Documenta una falla de equipo desde que se detiene hasta que vuelve a operar: duración del paro, producción perdida, costo total de la falla y análisis de los 5 porqués. Alimenta el historial del equipo y el cálculo de MTBF y MTTR.',
 base='Costo de falla = producción perdida + repuestos + mano de obra + servicios. Tiempo de reparación comparado con la meta de MTTR. Libro 7 Mantenimiento industrial.',
 calc=[('l07','G-01'),('l07','M-01')], libro=('b07', 1),
 sec=[
  campos('Identificación del equipo',
   F('equipo', 'Nombre del equipo que falló', 'texto', '', 'Compresor de tornillo 50 HP'),
   F('cod', 'Código o número de activo del equipo', 'texto', '', 'CMP-02'),
   F('area', 'Área o línea donde está instalado', 'texto', '', 'Sala de compresores'),
   F('rep', 'Nombre de quien reporta la falla', 'texto', '', 'Operador de turno')),
  campos('Tiempos del paro',
   F('fi', 'Fecha en que se detuvo el equipo', 'fecha', '', '15/01/2027'),
   F('hi', 'Hora en que se detuvo el equipo', 'hora', '', '08:30'),
   F('ff', 'Fecha en que el equipo volvió a operar', 'fecha', '', '15/01/2027'),
   F('hf', 'Hora en que el equipo volvió a operar', 'hora', '', '12:45'),
   F('mttr', 'Meta de tiempo de reparación (MTTR objetivo)', 'num', 'h', '4', min=0.01)),
  campos('Descripción de la falla',
   F('tipo', 'Tipo de falla', 'lista', '', 'Mecánica', op=['Mecánica', 'Eléctrica', 'Electrónica / control', 'Hidráulica', 'Neumática', 'Instrumentación', 'Operación incorrecta', 'Otra']),
   F('sint', 'Síntoma observado (qué se vio, oyó o midió)', 'largo', '', 'Disparo por alta temperatura'),
   F('p1', '¿Por qué ocurrió? (1)', 'texto', '', 'Alta temperatura de aceite'),
   F('p2', '¿Por qué ocurrió? (2)', 'texto', '', 'Enfriador obstruido'),
   F('p3', '¿Por qué ocurrió? (3)', 'texto', '', 'Polvo acumulado en el panal'),
   F('p4', '¿Por qué ocurrió? (4)', 'texto', '', 'Limpieza no programada'),
   F('p5', '¿Por qué ocurrió? (5) · causa raíz', 'texto', '', 'Plan preventivo incompleto'),
   F('acc', 'Acción correctiva realizada', 'largo', '', 'Limpieza del enfriador y cambio de filtro'),
   F('prev', 'Acción para que no se repita', 'largo', '', 'Agregar limpieza mensual al plan preventivo')),
  campos('Costos de la falla',
   F('uph', 'Producción que se pierde por hora de paro', 'num', 'u/h', '1 200', min=0),
   F('cu', 'Margen o costo por unidad no producida', 'num', 'Q/u', '0.80', min=0),
   F('crep', 'Costo de repuestos y materiales usados', 'num', 'Q', '1 500', min=0),
   F('hh', 'Horas-hombre de los técnicos en la reparación', 'num', 'h', '8', min=0),
   F('tar', 'Tarifa por hora del técnico (con prestaciones)', 'num', 'Q/h', '45', min=0),
   F('cext', 'Costo de servicios externos o contratistas', 'num', 'Q', '0', min=0)),
  firmas('Reportó', 'Técnico responsable', 'Jefe de mantenimiento'),
 ],
 res=[
  R('hp', 'Duración del paro', '(({ff}+{hf})-({fi}+{hi}))*24', 'num', 'h', 'Paro = (Fecha y hora fin − Fecha y hora inicio) × 24'),
  R('cperd', 'Costo de producción perdida', '{hp}*{uph}*{cu}', 'q', 'Q', 'CPP = Paro × Producción por hora × Costo por unidad'),
  R('cmo', 'Costo de mano de obra', '{hh}*{tar}', 'q', 'Q', 'CMO = Horas-hombre × Tarifa'),
  R('ctot', 'Costo total de la falla', '{cperd}+{crep}+{cmo}+{cext}', 'q', 'Q', 'CT = CPP + Repuestos + CMO + Externos'),
  R('vs', 'Tiempo de reparación contra la meta', '{hp}/{mttr}', 'pct', '%', 'Índice = Paro ÷ MTTR objetivo', sem=('x<=1', 'x<=1.5'), crit='≤ 100 % de la meta cumple · ≤ 150 % revisar'),
 ],
 graf=dict(t='Composición del costo de la falla (Q)', cats=['Producción perdida', 'Repuestos', 'Mano de obra', 'Externos'], vals=['{cperd}', '{crep}', '{cmo}', '{cext}'], fmt='q'),
))

P.append(dict(id='R-03', a='rep', n='Informe técnico de visita o inspección', arch='R-03_informe_tecnico_visita',
 para='Formato para dejar por escrito una visita técnica a planta, obra o cliente: objetivo, hallazgos con su prioridad, recomendación y responsable. Cuenta cuántos hallazgos hay de cada prioridad para decidir qué atender primero.',
 base='Clasificación de hallazgos por prioridad (Alta: riesgo a personas o paro; Media: afecta costo o calidad; Baja: mejora). Libro 4 Plantas industriales y Libro 7 Mantenimiento.',
 calc=[], libro=('b04', 1),
 sec=[
  campos('Datos de la visita',
   F('cli', 'Cliente, planta u obra visitada', 'texto', '', 'Planta de alimentos, zona 12'),
   F('lugar', 'Dirección o ubicación de la visita', 'texto', '', 'Villa Nueva, Guatemala'),
   F('fecha', 'Fecha de la visita', 'fecha', '', '15/01/2027'),
   F('tec', 'Nombre del ingeniero o técnico que visita', 'texto', '', 'Ing. responsable'),
   F('acomp', 'Persona que atendió por parte del cliente', 'texto', '', 'Jefe de planta'),
   F('obj', 'Objetivo de la visita', 'largo', '', 'Evaluar el estado del sistema de bombeo')),
  tabla('hall', 'Hallazgos', [
   C('h', 'Hallazgo encontrado', 'texto', '', 'Tablero sin tapa de protección', w=34),
   C('pri', 'Prioridad', 'lista', '', 'Alta', op=['Alta', 'Media', 'Baja'], w=10),
   C('rec', 'Recomendación', 'texto', '', 'Instalar tapa y señalizar', w=30),
   C('resp', 'Responsable', 'texto', '', 'Mantenimiento', w=16),
   C('fl', 'Fecha límite', 'fecha', '', '30/01/2027', w=12)], filas=15),
  campos('Cierre',
   F('concl', 'Conclusiones de la visita', 'largo', '', 'Escriba sus conclusiones'),
   F('prox', 'Fecha propuesta para la próxima visita', 'fecha', '', '15/02/2027')),
  firmas('Ingeniero o técnico', 'Recibido por el cliente'),
 ],
 res=[
  R('nt', 'Total de hallazgos', 'COUNTIF({hall.h},"?*")', 'ent', 'hallazgos', 'N = cantidad de hallazgos escritos', vac='{hall.h}'),
  R('na', 'Hallazgos de prioridad alta', 'COUNTIF({hall.pri},"Alta")', 'ent', 'hallazgos', 'NA = hallazgos con prioridad Alta', sem=('x=0', 'x<=2'), crit='0 cumple · ≤ 2 revisar · > 2 no cumple', vac='{hall.h}'),
  R('nm', 'Hallazgos de prioridad media', 'COUNTIF({hall.pri},"Media")', 'ent', 'hallazgos', 'NM = hallazgos con prioridad Media', vac='{hall.h}'),
  R('nb', 'Hallazgos de prioridad baja', 'COUNTIF({hall.pri},"Baja")', 'ent', 'hallazgos', 'NB = hallazgos con prioridad Baja', vac='{hall.h}'),
 ],
 graf=dict(t='Hallazgos por prioridad', cats=['Alta', 'Media', 'Baja'], vals=['{na}', '{nm}', '{nb}'], fmt='ent'),
))

P.append(dict(id='R-04', a='rep', n='Reporte de no conformidad (RNC)', arch='R-04_reporte_no_conformidad',
 para='Registra un producto o lote que no cumple un requisito: qué se encontró, cuánto, qué se hará con él, su causa (6M) y la acción correctiva. Calcula el porcentaje defectuoso, las partes por millón y el costo de la no calidad.',
 base='ISO 9001:2015 cláusulas 8.7 (salidas no conformes) y 10.2 (no conformidad y acción correctiva). p = defectuosos ÷ inspeccionados; ppm = p × 1 000 000. Libro 8 Calidad y Six Sigma.',
 calc=[('l08','Q-01'),('l08','H-01')], libro=('b08', 1),
 sec=[
  campos('Identificación',
   F('num', 'Número correlativo del RNC', 'texto', '', 'RNC-2027-001'),
   F('fecha', 'Fecha de detección', 'fecha', '', '15/01/2027'),
   F('prod', 'Producto, pieza o material afectado', 'texto', '', 'Tapa rosca 28 mm'),
   F('lote', 'Número de lote, orden o factura', 'texto', '', 'L-27015'),
   F('origen', 'Dónde se detectó', 'lista', '', 'Inspección en proceso', op=['Recepción de materia prima', 'Inspección en proceso', 'Inspección final', 'Reclamo de cliente', 'Auditoría']),
   F('req', 'Requisito o especificación que no se cumple', 'largo', '', 'Torque de apertura entre 12 y 18 lb·in')),
  campos('Cantidades y costo',
   F('ninsp', 'Cantidad inspeccionada', 'num', 'u', '5 000', min=1),
   F('nnc', 'Cantidad no conforme encontrada', 'num', 'u', '85', min=0),
   F('cu', 'Costo unitario del producto', 'num', 'Q/u', '0.35', min=0),
   F('crep', 'Costo adicional de reproceso, flete o atención', 'num', 'Q', '250', min=0),
   F('meta', 'Meta de porcentaje defectuoso aceptable', 'num', '%', '1', min=0, max=100)),
  campos('Tratamiento y causa',
   F('disp', 'Disposición del producto no conforme', 'lista', '', 'Reprocesar', op=['Reprocesar', 'Desechar', 'Usar como está (concesión)', 'Reclasificar', 'Devolver al proveedor']),
   F('m6', 'Categoría de la causa (6M)', 'lista', '', 'Máquina', op=['Mano de obra', 'Máquina', 'Material', 'Método', 'Medición', 'Medio ambiente']),
   F('causa', 'Causa raíz encontrada', 'largo', '', 'Cabezal de roscado desajustado'),
   F('acc', 'Acción correctiva', 'largo', '', 'Calibrar cabezal y agregar control cada hora'),
   F('resp', 'Responsable de la acción', 'texto', '', 'Jefe de calidad'),
   F('fcierre', 'Fecha compromiso de cierre', 'fecha', '', '30/01/2027'),
   F('efic', '¿Se verificó que la acción fue eficaz?', 'lista', '', 'Sí', op=SN)),
  firmas('Detectó', 'Jefe de calidad', 'Responsable del área'),
 ],
 res=[
  R('pdef', 'Porcentaje defectuoso', '{nnc}/{ninsp}', 'pct', '%', 'p = No conformes ÷ Inspeccionados', sem=('x<={meta}/100', 'x<=2*{meta}/100'), crit='≤ meta cumple · ≤ 2 × meta revisar'),
  R('ppm', 'Partes por millón defectuosas', '{pdef}*1000000', 'ent', 'ppm', 'ppm = p × 1 000 000'),
  R('cnc', 'Costo de la no calidad', '{nnc}*{cu}+{?crep}', 'q', 'Q', 'CNC = No conformes × Costo unitario + Costos adicionales'),
  R('buenas', 'Cantidad conforme', '{ninsp}-{nnc}', 'num', 'u', 'Conformes = Inspeccionados − No conformes'),
 ],
 graf=dict(t='Producto conforme y no conforme', cats=['Conforme', 'No conforme'], vals=['{buenas}', '{nnc}'], fmt='num'),
))

P.append(dict(id='R-05', a='rep', n='Reporte de accidente o incidente de trabajo', arch='R-05_reporte_accidente_trabajo',
 para='Registra un accidente, incidente o casi accidente: a quién le pasó, dónde, cómo, sus causas y las medidas. Calcula los índices de frecuencia y de gravedad del mes para compararlos con la meta de la empresa.',
 base='Acuerdo Gubernativo 229-2014 y sus reformas (Reglamento de Salud y Seguridad Ocupacional, Guatemala) y aviso al IGSS. IF = Accidentes × 1 000 000 ÷ HHT; IG = Días perdidos × 1 000 000 ÷ HHT (OIT). Libro 10 Seguridad e higiene industrial.',
 calc=[('l10','G-01'),('l10','G-02')], libro=('b10', 1),
 sec=[
  campos('Datos de la persona',
   F('nom', 'Nombre completo de la persona afectada', 'texto', '', 'Nombre y apellidos'),
   F('puesto', 'Puesto de trabajo', 'texto', '', 'Operador de montacargas'),
   F('afil', 'Número de afiliación al IGSS', 'texto', '', '1234567890'),
   F('antig', 'Antigüedad en el puesto', 'num', 'meses', '18', min=0)),
  campos('Datos del evento',
   F('fecha', 'Fecha del evento', 'fecha', '', '15/01/2027'),
   F('hora', 'Hora del evento', 'hora', '', '10:15'),
   F('lugar', 'Lugar exacto donde ocurrió', 'texto', '', 'Bodega de producto terminado, pasillo 3'),
   F('tipo', 'Tipo de evento', 'lista', '', 'Accidente sin baja', op=['Accidente con baja', 'Accidente sin baja', 'Incidente o casi accidente', 'Enfermedad profesional', 'Daño material']),
   F('parte', 'Parte del cuerpo afectada', 'lista', '', 'Manos', op=['Cabeza', 'Ojos', 'Cuello', 'Tronco', 'Espalda', 'Brazos', 'Manos', 'Piernas', 'Pies', 'Varias partes', 'Ninguna']),
   F('lesion', 'Tipo de lesión', 'lista', '', 'Golpe o contusión', op=['Golpe o contusión', 'Herida o corte', 'Fractura', 'Esguince o torcedura', 'Quemadura', 'Atrapamiento', 'Intoxicación', 'Ninguna']),
   F('desc', 'Cómo ocurrió (relato de los hechos)', 'largo', '', 'Describa paso a paso'),
   F('ci', 'Causas inmediatas (actos y condiciones inseguras)', 'largo', '', 'Piso mojado sin señalizar'),
   F('cb', 'Causas básicas (factores personales y del trabajo)', 'largo', '', 'Falta de procedimiento de limpieza'),
   F('med', 'Medidas correctivas y preventivas', 'largo', '', 'Señalización y procedimiento'),
   F('igss', 'Fecha del aviso al IGSS', 'fecha', '', '15/01/2027')),
  campos('Datos para los índices del mes',
   F('dias', 'Días perdidos por este evento', 'num', 'días', '3', min=0),
   F('acm', 'Accidentes con baja en el mes (incluido este)', 'ent', 'accidentes', '1', min=0),
   F('dmes', 'Días perdidos en el mes (todos los accidentes)', 'num', 'días', '3', min=0),
   F('hht', 'Horas-hombre trabajadas en el mes por toda la planta', 'num', 'h', '52 000', min=1),
   F('mif', 'Meta de índice de frecuencia de la empresa', 'num', '', '10', min=0),
   F('mig', 'Meta de índice de gravedad de la empresa', 'num', '', '100', min=0)),
  firmas('Persona afectada', 'Testigo', 'Encargado de seguridad'),
 ],
 res=[
  R('if', 'Índice de frecuencia del mes', '{acm}*1000000/{hht}', 'num', '', 'IF = Accidentes × 1 000 000 ÷ HHT', sem=('x<={mif}', 'x<=1.2*{mif}'), crit='≤ meta cumple · ≤ 1.2 × meta revisar'),
  R('ig', 'Índice de gravedad del mes', '{dmes}*1000000/{hht}', 'num', '', 'IG = Días perdidos × 1 000 000 ÷ HHT', sem=('x<={mig}', 'x<=1.2*{mig}'), crit='≤ meta cumple · ≤ 1.2 × meta revisar'),
  R('ir', 'Índice de responsabilidad (días por accidente)', '{dmes}/{acm}', 'num', 'días', 'IR = Días perdidos ÷ Accidentes'),
  R('hrs', 'Horas laborales perdidas por este evento', '{dias}*8', 'num', 'h', 'HP = Días perdidos × 8 h'),
 ],
 graf=dict(t='Índices del mes contra la meta', cats=['IF', 'Meta IF', 'IG ÷ 10', 'Meta IG ÷ 10'], vals=['{if}', '{mif}', '{ig}/10', '{mig}/10'], fmt='num'),
))

# ------------------------------------------------------------------ CHECKLISTS
SEG = [
 ('s_ord', 'Orden y limpieza', ['Pasillos y salidas libres de obstáculos', 'Pisos secos, sin derrames ni aceite', 'Materiales apilados de forma estable y a la altura permitida', 'Basura y desechos en recipientes identificados', 'Áreas de trabajo ordenadas al final del turno']),
 ('s_inc', 'Prevención de incendios y emergencias', ['Extintores cargados, visibles y sin obstrucciones', 'Rutas de evacuación señalizadas e iluminadas', 'Puertas de emergencia abren hacia afuera y sin llave', 'Alarma de emergencia funcionando', 'Plan de emergencia y punto de reunión publicados']),
 ('s_ele', 'Instalaciones eléctricas', ['Tableros cerrados, identificados y con espacio libre al frente', 'Sin cables expuestos, empalmes con cinta o extensiones permanentes', 'Equipos y estructuras conectados a tierra', 'Tomacorrientes y enchufes en buen estado', 'Bloqueo y etiquetado disponible y en uso']),
 ('s_maq', 'Maquinaria y herramientas', ['Guardas y resguardos instalados en partes móviles', 'Paros de emergencia accesibles y funcionando', 'Herramientas manuales en buen estado', 'Mantenimiento de máquinas al día', 'Operadores capacitados y autorizados']),
 ('s_epp', 'Equipo de protección personal', ['Se usa el EPP indicado para cada puesto', 'EPP en buen estado y limpio', 'Protección auditiva en áreas con más de 85 dB(A)', 'Arnés y línea de vida para trabajos en altura', 'Registro de entrega de EPP al día']),
 ('s_quim', 'Sustancias químicas', ['Recipientes etiquetados con el nombre del producto', 'Hojas de datos de seguridad disponibles', 'Almacenamiento separado por compatibilidad', 'Ducha y lavaojos funcionando', 'Kit para derrames disponible']),
 ('s_aux', 'Primeros auxilios y servicios', ['Botiquín completo y con productos vigentes', 'Personal capacitado en primeros auxilios', 'Servicios sanitarios limpios y suficientes', 'Agua potable disponible para el personal', 'Comité bipartito de SSO conformado y activo']),
]
sec = [campos('Datos de la inspección',
   F('fecha', 'Fecha de la inspección', 'fecha', '', '15/01/2027'),
   F('area', 'Área o planta inspeccionada', 'texto', '', 'Planta de producción'),
   F('insp', 'Nombre del inspector', 'texto', '', 'Encargado de SSO'),
   F('acomp', 'Acompañante del área inspeccionada', 'texto', '', 'Supervisor de turno'))]
sec += [check(i, t, it) for i, t, it in SEG]
sec += [campos('Acciones', F('acc', 'Acciones correctivas acordadas y responsables', 'largo', '', 'Escriba las acciones')), firmas('Inspector', 'Responsable del área', 'Comité de SSO')]
res = []
for i, t, _ in SEG: res += chk_res(i, t)
glob_c = '+'.join(f'COUNTIF({{{i}.est}},"C")' for i, _, _ in SEG)
glob_n = '+'.join(f'COUNTIF({{{i}.est}},"NC")' for i, _, _ in SEG)
res += [R('gl', 'Cumplimiento global de la planta', f'IF(({glob_c})+({glob_n})=0,"",({glob_c})/(({glob_c})+({glob_n})))', 'pct', '%', '% global = Σ C ÷ (Σ C + Σ NC)', sem=SEMQ, crit='≥ 90 % cumple · ≥ 75 % revisar'),
        R('nnc', 'Total de no cumplimientos', f'IF(({glob_c})+({glob_n})=0,"",{glob_n})', 'ent', 'ítems', 'NC = Σ ítems marcados NC')]
P.append(dict(id='C-01', a='chk', n='Inspección de seguridad e higiene de planta', arch='C-01_inspeccion_seguridad_planta',
 para='Lista de verificación para recorrer la planta y revisar orden, incendios, electricidad, maquinaria, EPP, químicos y primeros auxilios. Calcula el cumplimiento de cada bloque y el global con semáforo.',
 base='Acuerdo Gubernativo 229-2014 y reformas 33-2016 (Reglamento de Salud y Seguridad Ocupacional, Guatemala); NFPA 10 para extintores. Libro 10 Seguridad e higiene industrial.',
 calc=[('l10','F-02')], libro=('b10', 1), sec=sec, res=res,
 graf=dict(t='Cumplimiento por bloque', cats=[t for _, t, _ in SEG], vals=[f'{{{i}_pct}}' for i, _, _ in SEG], fmt='pct')))

S5 = [
 ('c1', '1S Clasificar (Seiri)', ['Solo hay lo necesario para el trabajo del día', 'No hay equipos ni materiales en desuso', 'Se usan tarjetas rojas para lo innecesario', 'Los documentos en el puesto son vigentes']),
 ('c2', '2S Ordenar (Seiton)', ['Cada cosa tiene un lugar marcado', 'Herramientas identificadas y a la mano', 'Pasillos y zonas demarcados en el piso', 'Se encuentra cualquier objeto en menos de 30 s']),
 ('c3', '3S Limpiar (Seiso)', ['Pisos, paredes y máquinas limpios', 'Se eliminan las fuentes de suciedad', 'Existe un programa de limpieza con responsables', 'Utensilios de limpieza disponibles y ordenados']),
 ('c4', '4S Estandarizar (Seiketsu)', ['Hay estándares visuales del área (fotos, rótulos)', 'Las 3 primeras S se cumplen todos los días', 'Controles visuales de nivel, presión o estado', 'Los resultados de auditorías se publican']),
 ('c5', '5S Disciplina (Shitsuke)', ['El personal cumple los estándares sin supervisión', 'Las acciones de la auditoría anterior se cerraron', 'Se usa el uniforme y el EPP correctamente', 'Se realizan auditorías con la frecuencia definida']),
]
sec = [campos('Datos de la auditoría',
   F('fecha', 'Fecha de la auditoría', 'fecha', '', '15/01/2027'),
   F('area', 'Área auditada', 'texto', '', 'Taller de mantenimiento'),
   F('aud', 'Nombre del auditor', 'texto', '', 'Coordinador de mejora continua'),
   F('resp', 'Responsable del área', 'texto', '', 'Jefe de taller'),
   F('ant', 'Resultado de la auditoría anterior', 'num', '%', '62', min=0, max=100))]
sec += [puntos(i, t, it) for i, t, it in S5]
sec += [campos('Acciones', F('acc', 'Acciones de mejora acordadas', 'largo', '', 'Escriba las acciones')), firmas('Auditor', 'Responsable del área')]
res = [R(f'{i}_p', t, f'IF(COUNT({{{i}.pts}})=0,"",SUM({{{i}.pts}})/(4*COUNT({{{i}.pts}})))', 'pct', '%', f'% = Σ puntos ÷ (4 × ítems evaluados)', sem=('x>=0.8', 'x>=0.6'), crit='≥ 80 % cumple · ≥ 60 % revisar') for i, t, _ in S5]
allp = ','.join(f'{{{i}.pts}}' for i, _, _ in S5)
res += [R('tot', 'Calificación 5S del área', f'IF(COUNT({allp})=0,"",SUM({allp})/(4*COUNT({allp})))', 'pct', '%', '5S = Σ puntos ÷ (4 × ítems evaluados)', sem=('x>=0.8', 'x>=0.6'), crit='≥ 80 % cumple · ≥ 60 % revisar'),
        R('mej', 'Mejora contra la auditoría anterior', '{tot}-{ant}/100', 'pct', 'pp', 'Δ = Calificación actual − Calificación anterior', sem=('x>0', 'x>=0'), crit='> 0 mejora · = 0 revisar · < 0 empeoró')]
P.append(dict(id='C-02', a='chk', n='Auditoría 5S', arch='C-02_auditoria_5S',
 para='Califica de 0 a 4 cada punto de las 5S de un área y obtiene el porcentaje de cada S, la calificación total y la mejora contra la auditoría anterior.',
 base='Metodología 5S (Hirano). Escala de 0 a 4 por ítem. Libro 9 Lean Manufacturing.',
 calc=[('l09','L-31'),('l09','L-32')], libro=('b09', 1), sec=sec, res=res,
 graf=dict(t='Calificación por S', cats=['Clasificar', 'Ordenar', 'Limpiar', 'Estandarizar', 'Disciplina'], vals=[f'{{{i}_p}}' for i, _, _ in S5], fmt='pct')))

MC = ['Frenos de servicio y de estacionamiento', 'Dirección sin juego excesivo', 'Bocina y alarma de retroceso', 'Luces y torreta', 'Cinturón de seguridad', 'Horquillas sin fisuras ni deformaciones', 'Cadenas y mástil sin daños', 'Sin fugas de aceite hidráulico', 'Llantas en buen estado', 'Extintor del equipo cargado', 'Nivel de aceite del motor o carga de batería', 'Nivel de refrigerante o agua de batería', 'Indicadores del tablero funcionando', 'Placa de capacidad legible']
P.append(dict(id='C-03', a='chk', n='Checklist preoperacional de montacargas', arch='C-03_checklist_montacargas',
 para='Revisión que el operador hace antes de usar el montacargas. Si falla un punto crítico (frenos, dirección, bocina, cinturón, horquillas o mástil), el resultado indica NO OPERAR.',
 base='ANSI/ITSDF B56.1 (inspección diaria antes de usar) y Acuerdo Gubernativo 229-2014. Libro 10 Seguridad e higiene industrial y Libro 11 Logística.',
 calc=[('l10','IZ-02')], libro=('b10', 1),
 sec=[campos('Datos del equipo',
   F('fecha', 'Fecha de la revisión', 'fecha', '', '15/01/2027'),
   F('turno', 'Turno', 'lista', '', 'Mañana', op=TURNOS),
   F('eq', 'Código o número del montacargas', 'texto', '', 'MC-03'),
   F('tipo', 'Tipo de montacargas', 'lista', '', 'Combustión a gas', op=['Combustión a gas', 'Combustión diésel', 'Eléctrico', 'Patín eléctrico', 'Reach truck']),
   F('op', 'Nombre del operador', 'texto', '', 'Operador autorizado'),
   F('hor', 'Lectura del horómetro al iniciar', 'num', 'h', '5 230', min=0)),
  check('mc', 'Puntos de revisión (los primeros 7 son críticos)', MC, crit=range(7)),
  campos('Observaciones', F('obs', 'Fallas encontradas y a quién se reportaron', 'largo', '', 'Escriba las fallas')),
  firmas('Operador', 'Supervisor')],
 res=chk_res('mc', 'puntos revisados') + [
  R('ncrit', 'Puntos críticos que no cumplen', 'COUNTIF({mc.crit},"NC")', 'ent', 'puntos', 'NCc = ítems críticos marcados NC', vac='{mc.est}'),
  R('dec', 'Decisión', 'IF(COUNTIF({mc.est},"?*")=0,"",IF({ncrit}>0,"NO OPERAR",IF(COUNTIF({mc.est},"NC")>0,"OPERAR Y REPORTAR","OPERAR")))', 'txt', '', 'Si NCc > 0 → NO OPERAR; si hay NC no críticos → OPERAR Y REPORTAR', sem=('x="OPERAR"', 'x="OPERAR Y REPORTAR"'), crit='OPERAR cumple · OPERAR Y REPORTAR revisar · NO OPERAR no cumple')],
 graf=dict(t='Resultado de la revisión', cats=['Cumple', 'No cumple', 'No aplica'], vals=['COUNTIF({mc.est},"C")', 'COUNTIF({mc.est},"NC")', 'COUNTIF({mc.est},"N/A")'], fmt='ent')))

TB = ['Gabinete cerrado, con llave y sin corrosión', 'Rótulo de identificación y diagrama unifilar adentro', 'Señal de riesgo eléctrico en la puerta', 'Espacio libre de trabajo de 1 m al frente', 'Interruptores identificados por circuito', 'Sin conductores sobrecalentados ni aislamiento dañado', 'Barra y conductor de tierra conectados', 'Tornillería y terminales apretados', 'Sin polvo, humedad ni nidos en el interior', 'Ventilación y filtros limpios']
P.append(dict(id='C-04', a='chk', n='Inspección de tablero eléctrico con mediciones', arch='C-04_inspeccion_tablero_electrico',
 para='Revisión visual del tablero y registro de voltajes, corrientes y termografía. Calcula el desbalance de voltaje y de corriente y la diferencia de temperatura con semáforo según NEMA y NETA.',
 base='NEMA MG-1 (desbalance de voltaje: % = desviación máxima del promedio ÷ promedio × 100; reducir carga del motor arriba de 1 %), NETA MTS tabla 100.18 (ΔT entre componentes similares) y NFPA 70B. Libro 3 Energía eléctrica industrial.',
 calc=[('l03','EL-06'),('l07','E-02')], libro=('b03', 1),
 sec=[campos('Datos del tablero',
   F('fecha', 'Fecha de la inspección', 'fecha', '', '15/01/2027'),
   F('tab', 'Identificación del tablero', 'texto', '', 'TD-02 Producción'),
   F('ub', 'Ubicación del tablero', 'texto', '', 'Nave 1, columna B-4'),
   F('vn', 'Voltaje nominal del sistema', 'lista', '', '480 V', op=['120/240 V', '208/120 V', '240 V', '480 V', '480/277 V', '13.2 kV']),
   F('tec', 'Técnico que inspecciona', 'texto', '', 'Electricista de turno')),
  check('tb', 'Revisión visual', TB),
  campos('Mediciones de voltaje entre fases',
   F('v12', 'Voltaje medido entre L1 y L2', 'num', 'V', '478', min=0),
   F('v23', 'Voltaje medido entre L2 y L3', 'num', 'V', '482', min=0),
   F('v31', 'Voltaje medido entre L3 y L1', 'num', 'V', '475', min=0)),
  campos('Mediciones de corriente por fase',
   F('i1', 'Corriente medida en L1', 'num', 'A', '120', min=0),
   F('i2', 'Corriente medida en L2', 'num', 'A', '126', min=0),
   F('i3', 'Corriente medida en L3', 'num', 'A', '118', min=0),
   F('ib', 'Capacidad del interruptor principal', 'num', 'A', '200', min=1)),
  campos('Termografía',
   F('tmax', 'Temperatura del punto más caliente', 'num', '°C', '48', min=-20),
   F('tref', 'Temperatura de un componente similar con carga similar', 'num', '°C', '41', min=-20)),
  firmas('Técnico electricista', 'Jefe de mantenimiento')],
 res=chk_res('tb', 'revisión visual') + [
  R('vp', 'Voltaje promedio', '({v12}+{v23}+{v31})/3', 'num', 'V', 'Vp = (V12 + V23 + V31) ÷ 3'),
  R('dv', 'Desbalance de voltaje', 'MAX(ABS({v12}-{vp}),ABS({v23}-{vp}),ABS({v31}-{vp}))/{vp}', 'pct', '%', '%DV = máx |Vi − Vp| ÷ Vp', sem=('x<=0.01', 'x<=0.02'), crit='≤ 1 % cumple · ≤ 2 % revisar · > 2 % no cumple (NEMA MG-1)'),
  R('ip', 'Corriente promedio', '({i1}+{i2}+{i3})/3', 'num', 'A', 'Ip = (I1 + I2 + I3) ÷ 3'),
  R('di', 'Desbalance de corriente', 'MAX(ABS({i1}-{ip}),ABS({i2}-{ip}),ABS({i3}-{ip}))/{ip}', 'pct', '%', '%DI = máx |Ii − Ip| ÷ Ip', sem=('x<=0.1', 'x<=0.15'), crit='≤ 10 % cumple · ≤ 15 % revisar'),
  R('carga', 'Carga del interruptor principal', 'MAX({i1},{i2},{i3})/{ib}', 'pct', '%', 'Carga = I máx ÷ I interruptor', sem=('x<=0.8', 'x<=1'), crit='≤ 80 % cumple · ≤ 100 % revisar'),
  R('dt', 'Diferencia de temperatura ΔT', '{tmax}-{tref}', 'num', '°C', 'ΔT = T punto caliente − T componente similar', sem=('x<=3', 'x<=15'), crit='≤ 3 °C cumple · 4 a 15 °C revisar · > 15 °C no cumple (NETA)')],
 graf=dict(t='Corriente por fase (A)', cats=['L1', 'L2', 'L3', 'Promedio'], vals=['{i1}', '{i2}', '{i3}', '{ip}'], fmt='num')))

PZ = ['Sello sanitario y losa del pozo en buen estado', 'Tapa del pozo cerrada y sin filtraciones', 'Válvula de retención (check) funcionando', 'Manómetro instalado y legible', 'Medidor de caudal funcionando', 'Tubería de descarga sin fugas', 'Tablero de control cerrado y limpio', 'Variador o arrancador sin alarmas', 'Puesta a tierra conectada', 'Protección contra rayos y sobretensiones', 'Sistema de cloración funcionando', 'Caseta limpia, ventilada y con candado']
P.append(dict(id='C-05', a='chk', n='Inspección de pozo y equipo de bombeo', arch='C-05_inspeccion_pozo_bombeo',
 para='Revisión periódica de un pozo mecánico: estado de las instalaciones y mediciones de niveles, caudal, presión y corriente. Calcula el abatimiento, el caudal específico, el caudal contra el diseño y la carga del motor.',
 base='Abatimiento s = ND − NE; caudal específico q = Q ÷ s. Carga del motor = I medida ÷ I de placa (factor de servicio típico 1.15). AWWA A100 y AWWA E103. Libro 5 Pozos mecánicos.',
 calc=[('l05','B-01'),('l05','N-02')], libro=('b05', 1),
 sec=[campos('Datos del pozo',
   F('fecha', 'Fecha de la inspección', 'fecha', '', '15/01/2027'),
   F('pozo', 'Nombre o número del pozo', 'texto', '', 'Pozo 3 Las Flores'),
   F('ub', 'Ubicación del pozo', 'texto', '', 'Aldea, municipio, departamento'),
   F('tec', 'Técnico que inspecciona', 'texto', '', 'Técnico de bombeo')),
  check('pz', 'Revisión visual', PZ),
  campos('Mediciones hidráulicas',
   F('ne', 'Nivel estático (bomba apagada, medido desde el brocal)', 'num', 'm', '85', min=0),
   F('nd', 'Nivel dinámico (bomba operando)', 'num', 'm', '112', min=0),
   F('q', 'Caudal medido', 'num', 'L/s', '18', min=0),
   F('qd', 'Caudal de diseño del pozo', 'num', 'L/s', '20', min=0.01),
   F('p', 'Presión en la descarga', 'num', 'psi', '65', min=0),
   F('prof', 'Profundidad a la que está colocada la bomba', 'num', 'm', '150', min=0)),
  campos('Mediciones eléctricas',
   F('v', 'Voltaje promedio entre fases', 'num', 'V', '460', min=0),
   F('i', 'Corriente promedio medida', 'num', 'A', '52', min=0),
   F('in', 'Corriente nominal de placa del motor', 'num', 'A', '55', min=0.01)),
  firmas('Técnico', 'Encargado del sistema')],
 res=chk_res('pz', 'revisión visual') + [
  R('s', 'Abatimiento', '{nd}-{ne}', 'num', 'm', 's = ND − NE'),
  R('qe', 'Caudal específico', '{q}/{s}', 'num', 'L/s/m', 'q = Q ÷ s'),
  R('qq', 'Caudal contra el diseño', '{q}/{qd}', 'pct', '%', 'Q% = Q medido ÷ Q diseño', sem=('x>=0.9', 'x>=0.75'), crit='≥ 90 % cumple · ≥ 75 % revisar'),
  R('sum', 'Sumergencia de la bomba', '{prof}-{nd}', 'num', 'm', 'Sumergencia = Profundidad de la bomba − ND', sem=('x>=6', 'x>=3'), crit='≥ 6 m cumple · ≥ 3 m revisar'),
  R('ci', 'Carga del motor', '{i}/{in}', 'pct', '%', 'Carga = I medida ÷ I de placa', sem=('x<=1', 'x<=1.15'), crit='≤ 100 % cumple · ≤ 115 % (factor de servicio) revisar')],
 graf=dict(t='Indicadores del pozo (%)', cats=['Caudal vs diseño', 'Carga del motor', 'Revisión visual'], vals=['{qq}', '{ci}', '{pz_pct}'], fmt='pct')))

P.append(dict(id='C-06', a='chk', n='Inspección mensual de extintores', arch='C-06_inspeccion_extintores',
 para='Registro mensual de todos los extintores de la planta. Cada fila indica si el extintor está bien o tiene falla y si su recarga está vencida; al final da el cumplimiento total.',
 base='NFPA 10 (inspección mensual, mantenimiento anual y prueba hidrostática) y Acuerdo Gubernativo 229-2014. Libro 10 Seguridad e higiene industrial.',
 calc=[('l10','F-02')], libro=('b10', 1),
 sec=[campos('Datos de la inspección',
   F('fecha', 'Fecha de la inspección', 'fecha', '', '15/01/2027'),
   F('area', 'Planta o edificio', 'texto', '', 'Planta central'),
   F('insp', 'Nombre del inspector', 'texto', '', 'Brigada contra incendios')),
  tabla('ext', 'Extintores inspeccionados', [
   C('cod', 'Código', 'texto', '', 'EXT-01', w=10),
   C('ub', 'Ubicación', 'texto', '', 'Bodega 1', w=18),
   C('tipo', 'Tipo', 'lista', '', 'PQS ABC', op=['PQS ABC', 'CO2', 'Agua', 'Espuma AFFF', 'Clase K', 'Halotron'], w=11),
   C('cap', 'Capacidad', 'num', 'lb', '20', min=0, w=9),
   C('man', 'Manómetro en verde', 'lista', '', 'Sí', op=SN, w=9),
   C('sel', 'Pasador y sello', 'lista', '', 'Sí', op=SN, w=9),
   C('acc', 'Acceso libre y señal', 'lista', '', 'Sí', op=SN, w=9),
   C('venc', 'Vence la recarga', 'fecha', '', '30/06/2027', w=12),
   C('est', 'Estado', f='IF(OR({.man}="No",{.sel}="No",{.acc}="No"),"FALLA",IF({.venc}<{?fecha},"VENCIDO","OK"))', fmt='txt', w=10)], filas=20),
  campos('Acciones', F('acc', 'Extintores enviados a recarga o reemplazo', 'largo', '', 'Códigos y proveedor')),
  firmas('Inspector', 'Encargado de seguridad')],
 res=[
  R('n', 'Extintores inspeccionados', 'COUNTIF({ext.cod},"?*")', 'ent', 'u', 'N = filas con código', vac='{ext.cod}'),
  R('ok', 'Extintores en buen estado', 'COUNTIF({ext.est},"OK")', 'ent', 'u', 'OK = filas con estado OK', vac='{ext.cod}'),
  R('fal', 'Extintores con falla', 'COUNTIF({ext.est},"FALLA")', 'ent', 'u', 'Falla = manómetro, sello o acceso con No', vac='{ext.cod}'),
  R('ven', 'Extintores con recarga vencida', 'COUNTIF({ext.est},"VENCIDO")', 'ent', 'u', 'Vencido = fecha de recarga < fecha de inspección', vac='{ext.cod}'),
  R('pct', 'Cumplimiento de extintores', 'IF({n}=0,"",{ok}/{n})', 'pct', '%', '% = OK ÷ N', sem=('x>=1', 'x>=0.9'), crit='100 % cumple · ≥ 90 % revisar')],
 graf=dict(t='Estado de los extintores', cats=['OK', 'Falla', 'Vencido'], vals=['{ok}', '{fal}', '{ven}'], fmt='ent')))

# ------------------------------------------------------------------ MANTENIMIENTO
P.append(dict(id='M-01', a='man', n='Orden de trabajo de mantenimiento', arch='M-01_orden_trabajo_mantenimiento',
 para='Orden para pedir, asignar, ejecutar y cerrar un trabajo de mantenimiento. Lleva las actividades, los repuestos y la mano de obra, y calcula la duración real, el costo total y el cumplimiento contra las horas estimadas.',
 base='Gestión de órdenes de trabajo (EN 13306 y prácticas de CMMS). Costo = repuestos + mano de obra + servicios externos. Libro 7 Mantenimiento industrial.',
 calc=[('l07','M-01')], libro=('b07', 1),
 sec=[campos('Solicitud',
   F('num', 'Número de la orden de trabajo', 'texto', '', 'OT-2027-0001'),
   F('fsol', 'Fecha de la solicitud', 'fecha', '', '15/01/2027'),
   F('sol', 'Nombre de quien solicita', 'texto', '', 'Jefe de producción'),
   F('equipo', 'Equipo o instalación a intervenir', 'texto', '', 'Bomba centrífuga de 25 HP'),
   F('cod', 'Código del equipo', 'texto', '', 'BC-05'),
   F('area', 'Área o ubicación', 'texto', '', 'Cuarto de bombas'),
   F('tipo', 'Tipo de mantenimiento', 'lista', '', 'Correctivo', op=['Correctivo', 'Preventivo', 'Predictivo', 'Mejora', 'Inspección']),
   F('pri', 'Prioridad', 'lista', '', '2 Urgente', op=['1 Emergencia', '2 Urgente', '3 Normal', '4 Programable']),
   F('desc', 'Trabajo que se pide realizar', 'largo', '', 'Cambiar sello mecánico con fuga')),
  campos('Ejecución',
   F('tec', 'Técnico responsable asignado', 'texto', '', 'Técnico mecánico'),
   F('hest', 'Horas estimadas para el trabajo', 'num', 'h', '3', min=0.01),
   F('fi', 'Fecha de inicio del trabajo', 'fecha', '', '15/01/2027'),
   F('hi', 'Hora de inicio del trabajo', 'hora', '', '09:00'),
   F('ff', 'Fecha de fin del trabajo', 'fecha', '', '15/01/2027'),
   F('hf', 'Hora de fin del trabajo', 'hora', '', '12:30')),
  tabla('act', 'Actividades realizadas', [
   C('a', 'Actividad', 'texto', '', 'Bloquear y etiquetar la bomba', w=48),
   C('ok', '¿Realizada?', 'lista', '', 'Sí', op=SN, w=12)], filas=8),
  tabla('rep', 'Repuestos y materiales', [
   C('cod', 'Código', 'texto', '', 'SM-1.5', w=12),
   C('d', 'Descripción', 'texto', '', 'Sello mecánico 1.5 in', w=34),
   C('cant', 'Cantidad', 'num', 'u', '1', min=0, w=10),
   C('cu', 'Costo unitario', 'num', 'Q', '850', min=0, w=12),
   C('sub', 'Subtotal', f='{.cant}*{.cu}', fmt='q', w=13)], filas=8),
  tabla('mo', 'Mano de obra', [
   C('n', 'Técnico', 'texto', '', 'Técnico mecánico', w=30),
   C('h', 'Horas trabajadas', 'num', 'h', '3.5', min=0, w=12),
   C('t', 'Tarifa por hora', 'num', 'Q/h', '45', min=0, w=12),
   C('sub', 'Subtotal', f='{.h}*{.t}', fmt='q', w=13)], filas=5),
  campos('Cierre',
   F('ext', 'Costo de servicios externos', 'num', 'Q', '0', min=0),
   F('obs', 'Observaciones y recomendaciones del técnico', 'largo', '', 'Revisar alineación en 30 días'),
   F('estado', 'Estado final del equipo', 'lista', '', 'Operando', op=['Operando', 'Operando con restricción', 'Fuera de servicio'])),
  firmas('Solicitó', 'Ejecutó', 'Recibió conforme')],
 res=[
  R('dur', 'Duración real del trabajo', '(({ff}+{hf})-({fi}+{hi}))*24', 'num', 'h', 'Duración = (Fecha y hora fin − Fecha y hora inicio) × 24'),
  R('crep', 'Costo de repuestos', 'SUM({rep.sub})', 'q', 'Q', 'CR = Σ Cantidad × Costo unitario', si='equipo'),
  R('cmo', 'Costo de mano de obra', 'SUM({mo.sub})', 'q', 'Q', 'CMO = Σ Horas × Tarifa', si='equipo'),
  R('ctot', 'Costo total de la orden', '{crep}+{cmo}+{?ext}', 'q', 'Q', 'CT = CR + CMO + Externos'),
  R('cumpl', 'Horas reales contra estimadas', '{dur}/{hest}', 'pct', '%', 'Índice = Duración real ÷ Horas estimadas', sem=('x<=1', 'x<=1.2'), crit='≤ 100 % cumple · ≤ 120 % revisar'),
  R('pact', 'Actividades realizadas', 'IF(COUNTIF({act.ok},"?*")=0,"",COUNTIF({act.ok},"Sí")/COUNTIF({act.ok},"?*"))', 'pct', '%', '% = Actividades con Sí ÷ Actividades marcadas', sem=('x>=1', 'x>=0.8'), crit='100 % cumple · ≥ 80 % revisar')],
 graf=dict(t='Costo de la orden (Q)', cats=['Repuestos', 'Mano de obra', 'Externos'], vals=['{crep}', '{cmo}', '{?ext}'], fmt='q')))

KF = 'IF({.f}="Bimestral",2,IF({.f}="Trimestral",3,IF({.f}="Semestral",6,IF({.f}="Anual",12,1))))'
mcols = [C(f'm{m}', MESES[m - 1], f=f'IF(OR({{.ini}}="",{{.f}}=""),"",IF(MOD({m}-{{.ini}}+12,{KF})=0,"●",""))', fmt='txt', w=5.2) for m in range(1, 13)]
P.append(dict(id='M-02', a='man', anchos=dict({'B': 30, 'C': 12, 'D': 10, 'E': 10, 'F': 10, 'G': 10}, **{chr(72 + i): 5.6 for i in range(12)}), n='Plan anual de mantenimiento preventivo', arch='M-02_plan_anual_preventivo',
 para='Programa del año: para cada equipo y actividad se da la frecuencia, la duración y el mes de inicio, y la plantilla marca con ● los meses en que toca y suma las horas de trabajo de cada mes para ver la carga del taller.',
 base='Programación de mantenimiento preventivo por frecuencia (semanal 4.33 veces al mes, quincenal 2.17, mensual 1; bimestral, trimestral, semestral y anual según su ciclo). Libro 7 Mantenimiento industrial.',
 calc=[('l07','M-02')], libro=('b07', 1),
 sec=[campos('Datos del plan',
   F('anio', 'Año del plan', 'ent', '', '2027', min=2020, max=2100),
   F('planta', 'Planta o área', 'texto', '', 'Planta de producción'),
   F('resp', 'Responsable del plan', 'texto', '', 'Jefe de mantenimiento'),
   F('hdisp', 'Horas de taller disponibles por mes', 'num', 'h', '320', min=1)),
  tabla('pl', 'Actividades del plan', [
   C('eq', 'Equipo', 'texto', '', 'Compresor 1', w=20),
   C('a', 'Actividad', 'texto', '', 'Cambio de aceite y filtros', w=26),
   C('f', 'Frecuencia', 'lista', '', 'Trimestral', op=['Semanal', 'Quincenal', 'Mensual', 'Bimestral', 'Trimestral', 'Semestral', 'Anual'], w=12),
   C('d', 'Duración', 'num', 'h', '2', min=0, w=9),
   C('ini', 'Mes de inicio (1 a 12)', 'ent', '', '1', min=1, max=12, w=9),
   C('hm', 'Horas por mes que toca', f='{.d}*IF({.f}="Semanal",4.33,IF({.f}="Quincenal",2.17,1))', fmt='num', w=9),
   C('ha', 'Horas al año', f='{.d}*IF({.f}="Semanal",52,IF({.f}="Quincenal",26,12/' + KF + '))', fmt='num', w=9)] + mcols, filas=25),
  firmas('Elaboró', 'Aprobó')],
 res=[R(f'h{m}', f'Horas programadas en {MESES[m - 1]}', f'SUMIF({{pl.m{m}}},"●",{{pl.hm}})', 'num', 'h', f'H{m} = Σ horas por mes de las actividades marcadas en {MESES[m - 1]}', vac='{pl.f}') for m in range(1, 13)] + [
  R('hanual', 'Horas programadas en el año', 'SUM({pl.ha})', 'num', 'h', 'H año = Σ horas al año', vac='{pl.f}'),
  R('hmax', 'Mes con más carga', 'MAX(' + ','.join(f'{{h{m}}}' for m in range(1, 13)) + ')', 'num', 'h', 'H máx = máx (H1 … H12)'),
  R('ocup', 'Ocupación del taller en el mes más cargado', '{hmax}/{hdisp}', 'pct', '%', 'Ocupación = H máx ÷ Horas disponibles por mes', sem=('x<=0.8', 'x<=1'), crit='≤ 80 % cumple · ≤ 100 % revisar · > 100 % no cumple')],
 graf=dict(t='Horas de mantenimiento preventivo por mes', cats=MESES, vals=[f'{{h{m}}}' for m in range(1, 13)], fmt='num')))

P.append(dict(id='M-03', a='man', n='Requisición de repuestos y materiales', arch='M-03_requisicion_repuestos',
 para='Pide a bodega o a compras los repuestos y materiales. Descuenta lo que hay en existencia, calcula cuánto hay que comprar y su costo, y avisa si el tiempo de entrega del proveedor no alcanza para la fecha requerida.',
 base='Cantidad a comprar = máx(0, cantidad requerida − existencia). Holgura = (fecha requerida − fecha de solicitud) − tiempo de entrega. Libro 11 Logística y Libro 7 Mantenimiento.',
 calc=[('l07','G-05'),('l11','IN-02')], libro=('b11', 1),
 sec=[campos('Datos de la requisición',
   F('num', 'Número de requisición', 'texto', '', 'REQ-2027-015'),
   F('fecha', 'Fecha de la solicitud', 'fecha', '', '15/01/2027'),
   F('freq', 'Fecha en que se necesita el material', 'fecha', '', '25/01/2027'),
   F('lt', 'Tiempo de entrega del proveedor', 'num', 'días', '7', min=0),
   F('sol', 'Nombre de quien solicita', 'texto', '', 'Técnico de mantenimiento'),
   F('dep', 'Departamento', 'lista', '', 'Mantenimiento', op=DEPTOS),
   F('cc', 'Centro de costo o equipo destino', 'texto', '', 'BC-05 bomba de agua'),
   F('pres', 'Presupuesto disponible para la compra', 'num', 'Q', '5 000', min=0)),
  tabla('it', 'Artículos solicitados', [
   C('cod', 'Código', 'texto', '', 'ROD-6205', w=12),
   C('d', 'Descripción', 'texto', '', 'Rodamiento 6205 2RS', w=30),
   C('u', 'Unidad', 'lista', '', 'Unidad', op=['Unidad', 'Par', 'Juego', 'Caja', 'Metro', 'Litro', 'Galón', 'Kilogramo', 'Libra', 'Rollo'], w=10),
   C('cant', 'Cantidad requerida', 'num', '', '4', min=0, w=10),
   C('ex', 'Existencia en bodega', 'num', '', '1', min=0, w=10),
   C('cu', 'Costo unitario', 'num', 'Q', '65', min=0, w=11),
   C('comp', 'A comprar', f='MAX(0,{.cant}-{?.ex})', fmt='num', w=10),
   C('sub', 'Subtotal', f='{.comp}*{.cu}', fmt='q', w=12)], filas=15),
  campos('Justificación', F('just', 'Para qué se necesita el material', 'largo', '', 'Mantenimiento preventivo de bombas')),
  firmas('Solicitó', 'Autorizó', 'Bodega')],
 res=[
  R('nit', 'Artículos solicitados', 'COUNTIF({it.d},"?*")', 'ent', 'artículos', 'N = filas con descripción', vac='{it.d}'),
  R('tot', 'Costo total de la compra', 'SUM({it.sub})', 'q', 'Q', 'CT = Σ A comprar × Costo unitario', vac='{it.d}'),
  R('vsp', 'Uso del presupuesto disponible', '{tot}/{pres}', 'pct', '%', 'Uso = CT ÷ Presupuesto', sem=('x<=1', 'x<=1.1'), crit='≤ 100 % cumple · ≤ 110 % revisar'),
  R('hol', 'Holgura para la entrega', '({freq}-{fecha})-{lt}', 'num', 'días', 'Holgura = (Fecha requerida − Fecha de solicitud) − Tiempo de entrega', sem=('x>=2', 'x>=0'), crit='≥ 2 días cumple · ≥ 0 revisar · < 0 no llega a tiempo')],
 graf=dict(t='Costo de la compra contra el presupuesto (Q)', cats=['Costo de la compra', 'Presupuesto'], vals=['{tot}', '{pres}'], fmt='q')))

P.append(dict(id='M-04', a='man', n='Historial de fallas del equipo (MTBF y MTTR)', arch='M-04_historial_fallas_MTBF_MTTR',
 para='Hoja de vida de un equipo: cada falla del período con su fecha, tipo, horas de paro y costo. Calcula el tiempo medio entre fallas (MTBF), el tiempo medio de reparación (MTTR), la disponibilidad y el costo total.',
 base='MTBF = Tiempo de operación ÷ Número de fallas; MTTR = Tiempo total de reparación ÷ Número de fallas; Disponibilidad = MTBF ÷ (MTBF + MTTR). Libro 7 Mantenimiento industrial.',
 calc=[('l07','G-01')], libro=('b07', 1),
 sec=[campos('Datos del equipo y del período',
   F('equipo', 'Nombre del equipo', 'texto', '', 'Compresor de tornillo 50 HP'),
   F('cod', 'Código del equipo', 'texto', '', 'CMP-02'),
   F('fab', 'Marca y modelo', 'texto', '', 'Marca, modelo y serie'),
   F('fi', 'Inicio del período analizado', 'fecha', '', '01/01/2026'),
   F('ff', 'Fin del período analizado', 'fecha', '', '31/12/2026'),
   F('hop', 'Horas programadas de operación en el período', 'num', 'h', '6 000', min=1),
   F('meta', 'Meta de disponibilidad del equipo', 'num', '%', '95', min=0, max=100)),
  tabla('fl', 'Fallas del período', [
   C('f', 'Fecha', 'fecha', '', '12/03/2026', w=12),
   C('t', 'Tipo de falla', 'lista', '', 'Mecánica', op=['Mecánica', 'Eléctrica', 'Electrónica / control', 'Hidráulica', 'Neumática', 'Operación', 'Otra'], w=14),
   C('d', 'Descripción y causa', 'texto', '', 'Rodamiento del motor dañado', w=34),
   C('h', 'Horas de paro', 'num', 'h', '6', min=0, w=10),
   C('c', 'Costo de la reparación', 'num', 'Q', '2 400', min=0, w=12),
   C('ot', 'N.º de OT', 'texto', '', 'OT-0123', w=12)], filas=20),
  firmas('Elaboró', 'Jefe de mantenimiento')],
 res=[
  R('nf', 'Número de fallas', 'COUNT({fl.h})', 'ent', 'fallas', 'N = filas con horas de paro', vac='{fl.h}'),
  R('hp', 'Horas totales de paro', 'SUM({fl.h})', 'num', 'h', 'HP = Σ horas de paro', vac='{fl.h}'),
  R('mtbf', 'Tiempo medio entre fallas (MTBF)', '({hop}-{hp})/{nf}', 'num', 'h', 'MTBF = (Horas programadas − Horas de paro) ÷ N'),
  R('mttr', 'Tiempo medio de reparación (MTTR)', '{hp}/{nf}', 'num', 'h', 'MTTR = HP ÷ N'),
  R('disp', 'Disponibilidad del equipo', '{mtbf}/({mtbf}+{mttr})', 'pct', '%', 'D = MTBF ÷ (MTBF + MTTR)', sem=('x>={meta}/100', 'x>={meta}/100-0.05'), crit='≥ meta cumple · hasta 5 puntos debajo revisar'),
  R('ct', 'Costo total de las fallas', 'SUM({fl.c})', 'q', 'Q', 'CT = Σ costo de reparación', vac='{fl.h}'),
  R('cf', 'Costo promedio por falla', '{ct}/{nf}', 'q', 'Q', 'CF = CT ÷ N')],
 graf=dict(t='Horas de paro por tipo de falla', cats=['Mecánica', 'Eléctrica', 'Electrónica / control', 'Hidráulica', 'Neumática', 'Operación', 'Otra'],
           vals=[f'SUMIF({{fl.t}},"{t}",{{fl.h}})' for t in ['Mecánica', 'Eléctrica', 'Electrónica / control', 'Hidráulica', 'Neumática', 'Operación', 'Otra']], fmt='num')))

# ------------------------------------------------------------------ ACTAS
EST3 = ['Pendiente', 'En curso', 'Cumplido']
P.append(dict(id='A-01', a='act', n='Acta de reunión y compromisos', arch='A-01_acta_reunion',
 para='Deja constancia de una reunión: quiénes asistieron, qué se trató y qué compromisos quedaron, con responsable, fecha y estado. Calcula la duración y el avance de los compromisos.',
 base='Minuta de reunión con seguimiento de acuerdos (responsable, fecha, estado). Libro 15 Gestión de proyectos.',
 calc=[], libro=('b15', 1),
 sec=[campos('Datos de la reunión',
   F('num', 'Número del acta', 'texto', '', 'ACT-2027-004'),
   F('fecha', 'Fecha de la reunión', 'fecha', '', '15/01/2027'),
   F('hi', 'Hora de inicio', 'hora', '', '08:00'),
   F('hf', 'Hora de finalización', 'hora', '', '09:15'),
   F('lugar', 'Lugar o enlace de la reunión', 'texto', '', 'Sala de juntas'),
   F('conv', 'Quién convocó', 'texto', '', 'Gerente de planta'),
   F('obj', 'Objetivo de la reunión', 'largo', '', 'Revisar resultados de producción de diciembre')),
  tabla('asis', 'Asistentes', [
   C('n', 'Nombre', 'texto', '', 'Nombre y apellido', w=30),
   C('p', 'Puesto o empresa', 'texto', '', 'Jefe de calidad', w=26),
   C('f', 'Firma', 'texto', '', '(firma al imprimir)', w=22)], filas=12),
  tabla('pts', 'Puntos tratados', [
   C('p', 'Tema', 'texto', '', 'Resultados de OEE', w=28),
   C('r', 'Resumen de lo tratado', 'texto', '', 'El OEE bajó a 71 % por paros de llenadora', w=52)], filas=8),
  tabla('acu', 'Acuerdos y compromisos', [
   C('a', 'Acuerdo o compromiso', 'texto', '', 'Revisar plan preventivo de la llenadora', w=36),
   C('r', 'Responsable', 'texto', '', 'Jefe de mantenimiento', w=20),
   C('f', 'Fecha límite', 'fecha', '', '30/01/2027', w=12),
   C('e', 'Estado', 'lista', '', 'Pendiente', op=EST3, w=12)], filas=10),
  campos('Próxima reunión', F('prox', 'Fecha de la próxima reunión', 'fecha', '', '29/01/2027')),
  firmas('Convocó', 'Secretario de la reunión')],
 res=[
  R('dur', 'Duración de la reunión', '({hf}-{hi})*24*60', 'ent', 'min', 'Duración = (Hora fin − Hora inicio) × 1 440'),
  R('nas', 'Asistentes', 'COUNTIF({asis.n},"?*")', 'ent', 'personas', 'N = nombres escritos', vac='{asis.n}'),
  R('nac', 'Compromisos', 'COUNTIF({acu.a},"?*")', 'ent', 'compromisos', 'NC = acuerdos escritos', vac='{acu.a}'),
  R('pc', 'Compromisos cumplidos', 'IF({nac}=0,"",COUNTIF({acu.e},"Cumplido")/{nac})', 'pct', '%', '% = Cumplidos ÷ Compromisos', sem=('x>=0.9', 'x>=0.6'), crit='≥ 90 % cumple · ≥ 60 % revisar'),
  R('hh', 'Horas-hombre invertidas', '{dur}/60*{nas}', 'num', 'h-h', 'HH = Duración ÷ 60 × Asistentes')],
 graf=dict(t='Estado de los compromisos', cats=EST3, vals=[f'COUNTIF({{acu.e}},"{e}")' for e in EST3], fmt='ent')))

P.append(dict(id='A-02', a='act', n='Acta de entrega y recepción de obra, equipo o servicio', arch='A-02_acta_entrega_recepcion',
 para='Formaliza la entrega de una obra, equipo o servicio: quién entrega, quién recibe, qué se entregó contra lo contratado, pendientes y garantía. Calcula el avance físico, la diferencia de monto y la fecha en que vence la garantía.',
 base='Acta de recepción con verificación de cantidades contra contrato u orden de compra; garantía contada desde la fecha de recepción. Libro 15 Gestión de proyectos y Libro 4 Plantas industriales.',
 calc=[], libro=('b15', 1),
 sec=[campos('Datos del acta',
   F('num', 'Número del acta', 'texto', '', 'AER-2027-002'),
   F('lugar', 'Lugar donde se firma', 'texto', '', 'Planta, municipio y departamento'),
   F('fecha', 'Fecha de la entrega', 'fecha', '', '15/01/2027'),
   F('hora', 'Hora de la entrega', 'hora', '', '10:00'),
   F('obj', 'Obra, equipo o servicio que se entrega', 'largo', '', 'Instalación del sistema de bombeo del pozo 3'),
   F('contr', 'Número de contrato u orden de compra', 'texto', '', 'OC-2026-118')),
  campos('Comparecientes',
   F('en', 'Nombre de quien entrega', 'texto', '', 'Contratista'),
   F('ec', 'Cargo y empresa de quien entrega', 'texto', '', 'Gerente técnico, empresa contratista'),
   F('ed', 'DPI de quien entrega', 'texto', '', '0000 00000 0000'),
   F('rn', 'Nombre de quien recibe', 'texto', '', 'Representante del cliente'),
   F('rc', 'Cargo de quien recibe', 'texto', '', 'Jefe de mantenimiento'),
   F('rd', 'DPI de quien recibe', 'texto', '', '0000 00000 0000')),
  tabla('it', 'Detalle de lo entregado', [
   C('d', 'Descripción', 'texto', '', 'Bomba sumergible 30 HP', w=34),
   C('u', 'Unidad', 'texto', '', 'Unidad', w=10),
   C('cc', 'Cantidad contratada', 'num', '', '1', min=0, w=11),
   C('ce', 'Cantidad entregada', 'num', '', '1', min=0, w=11),
   C('ok', '¿Conforme?', 'lista', '', 'Sí', op=SN, w=10),
   C('av', 'Avance', f='MIN(1,{.ce}/{.cc})', fmt='pct', w=10)], filas=15),
  campos('Montos y garantía',
   F('mc', 'Monto contratado', 'num', 'Q', '185 000', min=0),
   F('me', 'Monto ejecutado o facturado', 'num', 'Q', '185 000', min=0),
   F('gar', 'Meses de garantía', 'ent', 'meses', '12', min=0),
   F('pend', 'Pendientes y observaciones', 'largo', '', 'Entregar manuales en español')),
  firmas('Entrega', 'Recibe', 'Testigo')],
 res=[
  R('av', 'Avance físico entregado', 'IF(SUM({it.cc})=0,"",MIN(1,SUM({it.ce})/SUM({it.cc})))', 'pct', '%', 'Avance = Σ Cantidad entregada ÷ Σ Cantidad contratada', sem=('x>=1', 'x>=0.95'), crit='100 % cumple · ≥ 95 % revisar'),
  R('nc', 'Renglones no conformes', 'COUNTIF({it.ok},"No")', 'ent', 'renglones', 'NC = renglones con No', sem=('x=0', 'x<=1'), crit='0 cumple · 1 revisar · > 1 no cumple', vac='{it.ok}'),
  R('dm', 'Diferencia de monto', '{me}-{mc}', 'q', 'Q', 'ΔM = Monto ejecutado − Monto contratado', sem=('x<=0', 'x<=0.05*{mc}'), crit='≤ 0 cumple · ≤ 5 % del contrato revisar'),
  R('fg', 'Vencimiento de la garantía', 'EDATE({fecha},{gar})', 'fecha', '', 'Vence = Fecha de entrega + Meses de garantía')],
 graf=dict(t='Monto contratado y ejecutado (Q)', cats=['Contratado', 'Ejecutado'], vals=['{mc}', '{me}'], fmt='q')))

P.append(dict(id='A-03', a='act', n='Registro de capacitación y asistencia', arch='A-03_registro_capacitacion',
 para='Lista de asistencia y notas de una capacitación. Calcula el promedio del grupo, el porcentaje de aprobados con la nota mínima que usted defina y las horas-hombre de capacitación.',
 base='Registro de capacitación exigido por el Acuerdo Gubernativo 229-2014 (formación en SSO) y por ISO 9001 cláusula 7.2 (competencia). Libro 10 y Libro 16.',
 calc=[], libro=('b10', 1),
 sec=[campos('Datos de la capacitación',
   F('tema', 'Tema de la capacitación', 'texto', '', 'Bloqueo y etiquetado de energías'),
   F('inst', 'Nombre del instructor', 'texto', '', 'Encargado de SSO'),
   F('fecha', 'Fecha', 'fecha', '', '15/01/2027'),
   F('dur', 'Duración', 'num', 'h', '2', min=0.1),
   F('lugar', 'Lugar', 'texto', '', 'Sala de capacitación'),
   F('mod', 'Modalidad', 'lista', '', 'Presencial', op=['Presencial', 'Virtual', 'En el puesto de trabajo']),
   F('nmin', 'Nota mínima para aprobar', 'num', 'pts', '70', min=0, max=100)),
  tabla('par', 'Participantes', [
   C('n', 'Nombre', 'texto', '', 'Nombre y apellido', w=30),
   C('p', 'Puesto', 'texto', '', 'Operador', w=20),
   C('c', 'Código o DPI', 'texto', '', 'E-0158', w=14),
   C('nota', 'Nota', 'num', 'pts', '85', min=0, max=100, w=9),
   C('ap', 'Resultado', f='IF({.nota}>={nmin},"APROBADO","REPROBADO")', fmt='txt', w=12),
   C('f', 'Firma', 'texto', '', '(firma al imprimir)', w=18)], filas=25),
  firmas('Instructor', 'Recursos humanos')],
 res=[
  R('np', 'Participantes', 'COUNTIF({par.n},"?*")', 'ent', 'personas', 'N = nombres escritos', vac='{par.n}'),
  R('prom', 'Nota promedio del grupo', 'AVERAGE({par.nota})', 'num', 'pts', 'Promedio = Σ notas ÷ notas registradas'),
  R('pap', 'Participantes aprobados', 'IF(COUNT({par.nota})=0,"",COUNTIF({par.ap},"APROBADO")/COUNT({par.nota}))', 'pct', '%', '% = Aprobados ÷ Evaluados', sem=('x>=0.8', 'x>=0.6'), crit='≥ 80 % cumple · ≥ 60 % revisar'),
  R('hh', 'Horas-hombre de capacitación', '{dur}*{np}', 'num', 'h-h', 'HHC = Duración × Participantes')],
 graf=dict(t='Resultado de la evaluación', cats=['Aprobados', 'Reprobados'], vals=['COUNTIF({par.ap},"APROBADO")', 'COUNTIF({par.ap},"REPROBADO")'], fmt='ent')))

# ------------------------------------------------------------------ COMERCIAL
UNI = ['Unidad', 'Servicio', 'Global', 'Hora', 'Día', 'Metro', 'Metro²', 'Metro³', 'Kilogramo', 'Galón', 'Juego', 'Lote']
P.append(dict(id='Q-01', a='com', n='Cotización de productos o servicios', arch='Q-01_cotizacion',
 para='Cotización lista para enviar al cliente: renglones con cantidad y precio, descuento, IVA según el régimen de la empresa y condiciones comerciales. Aparte, un bloque de control interno compara el precio con su costo para ver el margen.',
 base='Ley del IVA de Guatemala (Decreto 27-92): régimen general 12 %; el pequeño contribuyente no desglosa IVA (factura con 5 % sobre ingresos brutos). Libro 18 Costos industriales.',
 calc=[('l18','R-01')], libro=('b18', 1),
 sec=[campos('Datos de la cotización',
   F('num', 'Número de cotización', 'texto', '', 'COT-2027-031'),
   F('fecha', 'Fecha de emisión', 'fecha', '', '15/01/2027'),
   F('val', 'Días de validez de la oferta', 'ent', 'días', '15', min=1),
   F('reg', 'Régimen del IVA de su empresa', 'lista', '', 'General (IVA 12 %)', op=['General (IVA 12 %)', 'Pequeño contribuyente']),
   F('inc', 'Los precios que va a escribir', 'lista', '', 'No incluyen IVA', op=['No incluyen IVA', 'Ya incluyen IVA'])),
  campos('Datos del cliente',
   F('cli', 'Nombre o razón social del cliente', 'texto', '', 'Empresa cliente, S.A.'),
   F('nitc', 'NIT del cliente', 'texto', '', '1234567-8'),
   F('dirc', 'Dirección del cliente', 'texto', '', 'Zona 10, Ciudad de Guatemala'),
   F('cont', 'Persona de contacto y teléfono', 'texto', '', 'Ing. compras · 5555-5555')),
  tabla('it', 'Detalle de la oferta', [
   C('d', 'Descripción', 'texto', '', 'Mantenimiento preventivo de tablero', w=38),
   C('u', 'Unidad', 'lista', '', 'Servicio', op=UNI, w=11),
   C('cant', 'Cantidad', 'num', '', '2', min=0, w=10),
   C('pu', 'Precio unitario', 'num', 'Q', '1 500', min=0, w=13),
   C('sub', 'Total del renglón', f='{.cant}*{.pu}', fmt='q', w=14)], filas=15),
  campos('Condiciones comerciales',
   F('desc', 'Descuento sobre el total', 'num', '%', '0', min=0, max=100),
   F('pago', 'Forma de pago', 'lista', '', 'Crédito 30 días', op=['Contado', 'Anticipo 50 % y saldo contra entrega', 'Crédito 15 días', 'Crédito 30 días', 'Crédito 60 días']),
   F('ent', 'Tiempo de entrega o ejecución', 'texto', '', '10 días hábiles'),
   F('gar', 'Garantía ofrecida', 'texto', '', '6 meses en mano de obra'),
   F('notas', 'Notas y exclusiones', 'largo', '', 'No incluye obra civil')),
  dict(interno=True, **campos('Control interno (no se envía al cliente)',
   F('costo', 'Costo total estimado de lo cotizado (sin IVA)', 'num', 'Q', '2 100', min=0),
   F('mmin', 'Margen mínimo aceptable', 'num', '%', '25', min=0, max=100))),
  firmas('Elaboró', 'Aceptación del cliente')],
 res=[
  R('st', 'Suma de renglones', 'SUM({it.sub})', 'q', 'Q', 'Suma = Σ Cantidad × Precio unitario', vac='{it.d}'),
  R('dsc', 'Descuento', '{st}*{?desc}/100', 'q', 'Q', 'Desc = Suma × % descuento'),
  R('base', 'Subtotal sin IVA', 'IF({reg}="Pequeño contribuyente",{st}-{dsc},IF({inc}="Ya incluyen IVA",({st}-{dsc})/1.12,{st}-{dsc}))', 'q', 'Q', 'Base = (Suma − Desc), o (Suma − Desc) ÷ 1.12 si ya incluye IVA'),
  R('iva', 'IVA 12 %', 'IF({reg}="Pequeño contribuyente",0,{base}*0.12)', 'q', 'Q', 'IVA = Base × 0.12 (0 si es pequeño contribuyente)'),
  R('tot', 'Total de la cotización', '{base}+{iva}', 'q', 'Q', 'Total = Base + IVA'),
  R('venc', 'Oferta válida hasta', '{fecha}+{val}', 'fecha', '', 'Vence = Fecha de emisión + Días de validez'),
  R('mg', 'Margen sobre el precio sin IVA (interno)', '({base}-{costo})/{base}', 'pct', '%', 'Margen = (Base − Costo) ÷ Base', sem=('x>={mmin}/100', 'x>=0'), crit='≥ margen mínimo cumple · ≥ 0 revisar · < 0 pérdida') | {'interno': True}],
 graf=dict(t='Composición del total (Q)', cats=['Subtotal sin IVA', 'IVA', 'Costo estimado'], vals=['{base}', '{iva}', '{?costo}'], fmt='q')))

P.append(dict(id='Q-02', a='com', n='Orden de compra', arch='Q-02_orden_compra',
 para='Orden formal al proveedor con los artículos, precios, IVA, condiciones y lugar de entrega. Verifica que el total no pase del presupuesto autorizado.',
 base='Ley del IVA (Decreto 27-92): crédito fiscal del 12 % con factura del régimen general. Libro 11 Logística y Libro 18 Costos.',
 calc=[('l11','IN-02')], libro=('b11', 1),
 sec=[campos('Datos de la orden',
   F('num', 'Número de orden de compra', 'texto', '', 'OC-2027-045'),
   F('fecha', 'Fecha de emisión', 'fecha', '', '15/01/2027'),
   F('fent', 'Fecha de entrega solicitada', 'fecha', '', '22/01/2027'),
   F('lent', 'Lugar de entrega', 'texto', '', 'Bodega central, km 15 carretera al Pacífico'),
   F('req', 'Requisición o cotización de referencia', 'texto', '', 'REQ-2027-015 / COT proveedor 889'),
   F('inc', 'Los precios que va a escribir', 'lista', '', 'No incluyen IVA', op=['No incluyen IVA', 'Ya incluyen IVA'])),
  campos('Datos del proveedor',
   F('prov', 'Nombre o razón social del proveedor', 'texto', '', 'Proveedor, S.A.'),
   F('nitp', 'NIT del proveedor', 'texto', '', '7654321-0'),
   F('contp', 'Contacto y teléfono del proveedor', 'texto', '', 'Ventas · 2222-2222'),
   F('pago', 'Condición de pago', 'lista', '', 'Crédito 30 días', op=['Contado', 'Anticipo 50 %', 'Crédito 15 días', 'Crédito 30 días', 'Crédito 60 días'])),
  tabla('it', 'Artículos', [
   C('cod', 'Código', 'texto', '', 'ROD-6205', w=12),
   C('d', 'Descripción', 'texto', '', 'Rodamiento 6205 2RS', w=32),
   C('u', 'Unidad', 'lista', '', 'Unidad', op=UNI, w=11),
   C('cant', 'Cantidad', 'num', '', '4', min=0, w=10),
   C('pu', 'Precio unitario', 'num', 'Q', '65', min=0, w=12),
   C('sub', 'Total del renglón', f='{.cant}*{.pu}', fmt='q', w=14)], filas=15),
  campos('Control', F('pres', 'Presupuesto autorizado para esta compra', 'num', 'Q', '5 000', min=0),
   F('obs', 'Instrucciones al proveedor', 'largo', '', 'Entregar con factura y certificado de calidad')),
  firmas('Elaboró', 'Autorizó', 'Aceptación del proveedor')],
 res=[
  R('st', 'Suma de renglones', 'SUM({it.sub})', 'q', 'Q', 'Suma = Σ Cantidad × Precio unitario', vac='{it.d}'),
  R('base', 'Subtotal sin IVA', 'IF({inc}="Ya incluyen IVA",{st}/1.12,{st})', 'q', 'Q', 'Base = Suma, o Suma ÷ 1.12 si ya incluye IVA'),
  R('iva', 'IVA 12 %', '{base}*0.12', 'q', 'Q', 'IVA = Base × 0.12'),
  R('tot', 'Total de la orden', '{base}+{iva}', 'q', 'Q', 'Total = Base + IVA'),
  R('vp', 'Total contra presupuesto', '{tot}/{pres}', 'pct', '%', 'Uso = Total ÷ Presupuesto', sem=('x<=1', 'x<=1.05'), crit='≤ 100 % cumple · ≤ 105 % revisar'),
  R('dias', 'Días para la entrega', '{fent}-{fecha}', 'ent', 'días', 'Días = Fecha de entrega − Fecha de emisión')],
 graf=dict(t='Total de la orden contra el presupuesto (Q)', cats=['Total con IVA', 'Presupuesto'], vals=['{tot}', '{pres}'], fmt='q')))

P.append(dict(id='Q-03', a='com', n='Presupuesto de proyecto u obra', arch='Q-03_presupuesto_proyecto',
 para='Arma el precio de un proyecto desde sus costos directos (materiales, mano de obra, equipo y subcontratos) más indirectos, imprevistos, utilidad e IVA. Muestra cuánto pesa cada parte del precio.',
 base='Integración de precio: Costo directo + Indirectos (% CD) + Imprevistos (% CD) + Utilidad (% del costo total) + IVA 12 %. Libro 15 Gestión de proyectos y Libro 18 Costos.',
 calc=[('l15','PR-02'),('l12','G-04')], libro=('b15', 1),
 sec=[campos('Datos del proyecto',
   F('proy', 'Nombre del proyecto u obra', 'texto', '', 'Instalación eléctrica nave 2'),
   F('cli', 'Cliente', 'texto', '', 'Empresa cliente, S.A.'),
   F('ub', 'Ubicación', 'texto', '', 'Escuintla'),
   F('fecha', 'Fecha del presupuesto', 'fecha', '', '15/01/2027'),
   F('plazo', 'Plazo de ejecución', 'num', 'días', '45', min=0)),
  tabla('mat', 'Materiales', [
   C('d', 'Material', 'texto', '', 'Cable THHN 2 AWG', w=34),
   C('u', 'Unidad', 'lista', '', 'Metro', op=UNI, w=11),
   C('cant', 'Cantidad', 'num', '', '300', min=0, w=10),
   C('pu', 'Costo unitario', 'num', 'Q', '28', min=0, w=12),
   C('sub', 'Subtotal', f='{.cant}*{.pu}', fmt='q', w=14)], filas=15),
  tabla('mo', 'Mano de obra', [
   C('d', 'Puesto o actividad', 'texto', '', 'Electricista', w=34),
   C('u', 'Unidad', 'lista', '', 'Día', op=UNI, w=11),
   C('cant', 'Cantidad', 'num', '', '40', min=0, w=10),
   C('pu', 'Costo unitario con prestaciones', 'num', 'Q', '350', min=0, w=12),
   C('sub', 'Subtotal', f='{.cant}*{.pu}', fmt='q', w=14)], filas=8),
  tabla('eq', 'Equipo, herramienta y subcontratos', [
   C('d', 'Descripción', 'texto', '', 'Alquiler de andamio', w=34),
   C('u', 'Unidad', 'lista', '', 'Día', op=UNI, w=11),
   C('cant', 'Cantidad', 'num', '', '20', min=0, w=10),
   C('pu', 'Costo unitario', 'num', 'Q', '75', min=0, w=12),
   C('sub', 'Subtotal', f='{.cant}*{.pu}', fmt='q', w=14)], filas=8),
  campos('Porcentajes',
   F('pind', 'Costos indirectos (administración, supervisión, fianzas)', 'num', '%', '12', min=0, max=100),
   F('pimp', 'Imprevistos', 'num', '%', '5', min=0, max=100),
   F('putil', 'Utilidad deseada', 'num', '%', '15', min=0, max=100),
   F('techo', 'Precio máximo que acepta el cliente con IVA (si lo conoce)', 'num', 'Q', '150 000', min=0)),
  firmas('Elaboró', 'Revisó')],
 res=[
  R('cm', 'Costo de materiales', 'SUM({mat.sub})', 'q', 'Q', 'CM = Σ materiales', si='proy'),
  R('cmo', 'Costo de mano de obra', 'SUM({mo.sub})', 'q', 'Q', 'CMO = Σ mano de obra', si='proy'),
  R('ce', 'Costo de equipo y subcontratos', 'SUM({eq.sub})', 'q', 'Q', 'CE = Σ equipo y subcontratos', si='proy'),
  R('cd', 'Costo directo', '{cm}+{cmo}+{ce}', 'q', 'Q', 'CD = CM + CMO + CE'),
  R('ci', 'Costos indirectos', '{cd}*{pind}/100', 'q', 'Q', 'CI = CD × % indirectos'),
  R('cimp', 'Imprevistos', '{cd}*{pimp}/100', 'q', 'Q', 'Imp = CD × % imprevistos'),
  R('ct', 'Costo total', '{cd}+{ci}+{cimp}', 'q', 'Q', 'CT = CD + CI + Imp'),
  R('ut', 'Utilidad', '{ct}*{putil}/100', 'q', 'Q', 'U = CT × % utilidad'),
  R('pv', 'Precio de venta sin IVA', '{ct}+{ut}', 'q', 'Q', 'PV = CT + U'),
  R('iva', 'IVA 12 %', '{pv}*0.12', 'q', 'Q', 'IVA = PV × 0.12'),
  R('tot', 'Precio total con IVA', '{pv}+{iva}', 'q', 'Q', 'Total = PV + IVA'),
  R('vt', 'Precio contra el máximo del cliente', '{tot}/{techo}', 'pct', '%', 'Índice = Total ÷ Precio máximo', sem=('x<=1', 'x<=1.05'), crit='≤ 100 % cumple · ≤ 105 % revisar (negociar)')],
 graf=dict(t='Integración del precio (Q)', cats=['Materiales', 'Mano de obra', 'Equipo y subcontratos', 'Indirectos', 'Imprevistos', 'Utilidad', 'IVA'], vals=['{cm}', '{cmo}', '{ce}', '{ci}', '{cimp}', '{ut}', '{iva}'], fmt='q')))

CRI = [('Precio', 'precio total ofertado (10 = el más barato)', '35'), ('Tiempo de entrega', 'días hasta entregar (10 = el más rápido)', '15'), ('Calidad del producto', 'certificados, marca, muestras', '20'),
       ('Garantía', 'meses y alcance', '10'), ('Condiciones de pago', 'crédito y anticipo', '10'), ('Servicio y soporte', 'respuesta, repuestos, visitas', '10')]
P.append(dict(id='Q-04', a='com', n='Cuadro comparativo de proveedores', arch='Q-04_cuadro_comparativo_proveedores',
 para='Compara hasta tres ofertas con criterios ponderados (precio, entrega, calidad, garantía, pago y servicio). Calcula la nota ponderada de cada proveedor y señala el ganador; verifica que los pesos sumen 100 %.',
 base='Evaluación multicriterio por suma ponderada: Nota = Σ (peso × calificación de 1 a 10). Libro 11 Logística y Libro 13 Investigación de operaciones.',
 calc=[('l11','KP-02'),('l08','Q-04')], libro=('b11', 1),
 sec=[campos('Datos de la compra',
   F('obj', 'Bien o servicio que se compra', 'texto', '', 'Variador de frecuencia 30 HP'),
   F('fecha', 'Fecha de la evaluación', 'fecha', '', '15/01/2027'),
   F('p1', 'Nombre del proveedor 1', 'texto', '', 'Proveedor A'),
   F('p2', 'Nombre del proveedor 2', 'texto', '', 'Proveedor B'),
   F('p3', 'Nombre del proveedor 3', 'texto', '', 'Proveedor C')),
  campos('Precios ofertados (con IVA)',
   F('pr1', 'Precio total del proveedor 1', 'num', 'Q', '24 500', min=0),
   F('pr2', 'Precio total del proveedor 2', 'num', 'Q', '26 800', min=0),
   F('pr3', 'Precio total del proveedor 3', 'num', 'Q', '23 900', min=0)),
  tabla('cr', 'Criterios y calificaciones (1 a 10)', [
   C('w', 'Peso del criterio', 'num', '%', '35', min=0, max=100, w=11),
   C('c1', 'Proveedor 1', 'num', 'pts', '8', min=1, max=10, w=11),
   C('c2', 'Proveedor 2', 'num', 'pts', '7', min=1, max=10, w=11),
   C('c3', 'Proveedor 3', 'num', 'pts', '9', min=1, max=10, w=11),
   C('n1', 'Ponderado 1', f='{.w}/100*{.c1}', fmt='num', w=11),
   C('n2', 'Ponderado 2', f='{.w}/100*{.c2}', fmt='num', w=11),
   C('n3', 'Ponderado 3', f='{.w}/100*{.c3}', fmt='num', w=11)], etiquetas=[f'{a} · {b}' for a, b, _ in CRI]),
  campos('Decisión', F('just', 'Justificación de la decisión', 'largo', '', 'Escriba la justificación')),
  firmas('Evaluó', 'Aprobó')],
 res=[
  R('sw', 'Suma de los pesos', 'SUM({cr.w})/100', 'pct', '%', 'Σ pesos', sem=('x=1', 'x>=0.95'), crit='= 100 % cumple', vac='{cr.w}'),
  R('t1', 'Nota ponderada del proveedor 1', 'IF(COUNT({cr.c1})=0,"",SUM({cr.n1}))', 'num', 'pts', 'N1 = Σ peso × calificación'),
  R('t2', 'Nota ponderada del proveedor 2', 'IF(COUNT({cr.c2})=0,"",SUM({cr.n2}))', 'num', 'pts', 'N2 = Σ peso × calificación'),
  R('t3', 'Nota ponderada del proveedor 3', 'IF(COUNT({cr.c3})=0,"",SUM({cr.n3}))', 'num', 'pts', 'N3 = Σ peso × calificación'),
  R('gan', 'Proveedor recomendado', 'IF(MAX({?t1},{?t2},{?t3})=0,"",IF({?t1}=MAX({?t1},{?t2},{?t3}),{?p1},IF({?t2}=MAX({?t1},{?t2},{?t3}),{?p2},{?p3})))', 'txt', '', 'Ganador = proveedor con la mayor nota ponderada'),
  R('nmax', 'Nota del proveedor recomendado', 'MAX({?t1},{?t2},{?t3})', 'num', 'pts', 'N máx = máx (N1, N2, N3)', sem=('x>=7', 'x>=6'), crit='≥ 7 cumple · ≥ 6 revisar · < 6 buscar más ofertas', vac='{cr.w}')],
 graf=dict(t='Nota ponderada por proveedor', cats=['Proveedor 1', 'Proveedor 2', 'Proveedor 3'], vals=['{?t1}', '{?t2}', '{?t3}'], fmt='num')))

# ------------------------------------------------------------------ MEJORA
EST4 = ['Pendiente', 'En curso', 'Cumplido', 'Cancelado']
P.append(dict(id='K-01', a='mej', n='Plan de acción 5W2H', arch='K-01_plan_accion_5W2H',
 para='Plan de acción con las 7 preguntas: qué, por qué, dónde, quién, cuándo, cómo y cuánto. Calcula el costo total del plan, el avance y cuántas acciones están vencidas a la fecha de revisión.',
 base='Herramienta 5W2H (What, Why, Where, Who, When, How, How much). Libro 8 Calidad y Libro 9 Lean.',
 calc=[('l08','H-01')], libro=('b08', 1),
 sec=[campos('Datos del plan',
   F('obj', 'Objetivo o problema que atiende el plan', 'largo', '', 'Reducir paros de la llenadora 30 %'),
   F('resp', 'Responsable general del plan', 'texto', '', 'Jefe de producción'),
   F('fecha', 'Fecha de elaboración', 'fecha', '', '15/01/2027'),
   F('frev', 'Fecha de esta revisión', 'fecha', '', '15/02/2027')),
  tabla('pl', 'Acciones', [
   C('que', 'Qué (acción)', 'texto', '', 'Cambiar boquillas desgastadas', w=26),
   C('pq', 'Por qué', 'texto', '', 'Causan derrames y paros', w=20),
   C('donde', 'Dónde', 'texto', '', 'Llenadora L2', w=12),
   C('quien', 'Quién', 'texto', '', 'Mantenimiento', w=14),
   C('cuando', 'Cuándo (fecha límite)', 'fecha', '', '31/01/2027', w=12),
   C('como', 'Cómo', 'texto', '', 'Con kit del fabricante', w=20),
   C('cuanto', 'Cuánto', 'num', 'Q', '3 500', min=0, w=11),
   C('e', 'Estado', 'lista', '', 'Pendiente', op=EST4, w=11),
   C('venc', 'Alerta', f='IF(OR({.e}="Cumplido",{.e}="Cancelado"),"",IF({.cuando}<{?frev},"VENCIDA",""))', fmt='txt', w=10)], filas=15),
  firmas('Responsable del plan', 'Aprobó')],
 res=[
  R('na', 'Acciones del plan', 'COUNTIF({pl.que},"?*")', 'ent', 'acciones', 'N = acciones escritas', vac='{pl.que}'),
  R('ct', 'Costo total del plan', 'SUM({pl.cuanto})', 'q', 'Q', 'CT = Σ cuánto', vac='{pl.que}'),
  R('av', 'Avance del plan', 'IF({na}-COUNTIF({pl.e},"Cancelado")<=0,"",COUNTIF({pl.e},"Cumplido")/({na}-COUNTIF({pl.e},"Cancelado")))', 'pct', '%', 'Avance = Cumplidas ÷ (Acciones − Canceladas)', sem=('x>=0.9', 'x>=0.5'), crit='≥ 90 % cumple · ≥ 50 % revisar'),
  R('nv', 'Acciones vencidas', 'COUNTIF({pl.venc},"VENCIDA")', 'ent', 'acciones', 'Vencidas = fecha límite < fecha de revisión y no cumplidas', sem=('x=0', 'x<=2'), crit='0 cumple · ≤ 2 revisar', vac='{pl.que}')],
 graf=dict(t='Estado de las acciones', cats=EST4, vals=[f'COUNTIF({{pl.e}},"{e}")' for e in EST4], fmt='ent')))

M6 = ['Mano de obra', 'Máquina', 'Material', 'Método', 'Medición', 'Medio ambiente']
P.append(dict(id='K-02', a='mej', n='Análisis de causa raíz (Ishikawa y 5 porqués)', arch='K-02_analisis_causa_raiz',
 para='Ordena las causas posibles de un problema en las 6M del diagrama de Ishikawa, marca cuáles se comprobaron y sigue la cadena de los 5 porqués hasta la causa raíz. Cuenta las causas por categoría para ver dónde se concentra el problema.',
 base='Diagrama causa-efecto de Ishikawa (6M) y técnica de los 5 porqués (Toyota). Libro 8 Calidad y Six Sigma.',
 calc=[('l08','H-01')], libro=('b08', 1),
 sec=[campos('Problema',
   F('prob', 'Problema o efecto a analizar (qué, dónde, cuándo, cuánto)', 'largo', '', 'Botellas con nivel bajo en L2, 2.3 % en enero'),
   F('fecha', 'Fecha del análisis', 'fecha', '', '15/01/2027'),
   F('eq', 'Equipo de trabajo', 'texto', '', 'Producción, calidad y mantenimiento')),
  tabla('ca', 'Causas posibles (Ishikawa 6M)', [
   C('m', 'Categoría 6M', 'lista', '', 'Máquina', op=M6, w=16),
   C('c', 'Causa posible', 'texto', '', 'Boquilla de llenado desgastada', w=40),
   C('v', '¿Se comprobó con datos?', 'lista', '', 'Sí', op=SN, w=14)], filas=18),
  campos('5 porqués de la causa principal',
   F('w1', '¿Por qué ocurre el problema? (1)', 'texto', '', 'La boquilla no cierra bien'),
   F('w2', '¿Por qué? (2)', 'texto', '', 'El empaque está desgastado'),
   F('w3', '¿Por qué? (3)', 'texto', '', 'No se cambia desde hace 8 meses'),
   F('w4', '¿Por qué? (4)', 'texto', '', 'No está en el plan preventivo'),
   F('w5', '¿Por qué? (5) · causa raíz', 'texto', '', 'El plan se hizo sin el manual del fabricante'),
   F('acc', 'Acciones para eliminar la causa raíz', 'largo', '', 'Actualizar el plan con el manual')),
  firmas('Facilitador', 'Jefe del área')],
 res=[R(f'n{i}', f'Causas en {m}', f'COUNTIF({{ca.m}},"{m}")', 'ent', 'causas', f'N = causas de la categoría {m}', vac='{ca.c}') for i, m in enumerate(M6)] + [
  R('nt', 'Total de causas', 'COUNTIF({ca.c},"?*")', 'ent', 'causas', 'N = causas escritas', vac='{ca.c}'),
  R('nv', 'Causas comprobadas con datos', 'COUNTIF({ca.v},"Sí")', 'ent', 'causas', 'NV = causas con Sí', sem=('x>=1', 'x>=1'), crit='≥ 1 cumple · 0 no cumple (falta comprobar)', vac='{ca.c}'),
  R('nw', 'Porqués respondidos', 'IF(COUNTIF({?w1},"?*")+COUNTIF({?w2},"?*")+COUNTIF({?w3},"?*")+COUNTIF({?w4},"?*")+COUNTIF({?w5},"?*")=0,"",COUNTIF({?w1},"?*")+COUNTIF({?w2},"?*")+COUNTIF({?w3},"?*")+COUNTIF({?w4},"?*")+COUNTIF({?w5},"?*"))', 'ent', 'de 5', 'N = porqués escritos', sem=('x>=4', 'x>=3'), crit='≥ 4 cumple · 3 revisar')],
 graf=dict(t='Causas por categoría 6M', cats=M6, vals=[f'{{n{i}}}' for i in range(6)], fmt='ent')))

EMPRESA = campos('Datos de la empresa',
  F('emp', 'Nombre de su empresa', 'texto', '', 'Su empresa, S.A.'),
  F('nit', 'NIT de su empresa', 'texto', '', '1234567-8'),
  F('dir', 'Dirección de su empresa', 'texto', '', 'Ciudad de Guatemala'),
  F('tel', 'Teléfono y correo', 'texto', '', '2222-2222 · correo@empresa.com'))
for p in P:
    p['sec'] = [dict(EMPRESA, emp=True)] + p['sec']

def spec():
    return dict(areas=AREAS, plantillas=P)

if __name__ == '__main__':
    import sys
    s = spec(); print(len(P), 'plantillas')
    json.dump(s, open(sys.argv[1] if len(sys.argv) > 1 else '/dev/stdout', 'w'), ensure_ascii=False, indent=0)
