# Guías de bolsillo · libros 14 a 19 (mismo marcado que datos_a.py)
from comunes import F, S, L

LIBROS_C = [
L('14', 'b14', 'Analítica de datos', 'Estadística, regresión, control y KPI con Excel, Power BI y Python', 'dat', [
 S('Estadística descriptiva', [
  F('Coeficiente de variación', 'CV = \\f{s}{x̄} · 100', 'CV: dispersión relativa [%] | s: desviación estándar | x̄: media', 'Excel: =DESVEST.M(r)/PROMEDIO(r) · Python: df[c].std()/df[c].mean().'),
  F('Puntaje z', 'z = \\f{x − x̄}{s}', 'z: distancia a la media en desviaciones estándar | x: valor', 'Atípico si |z| > 3.'),
  F('Atípicos por rango intercuartílico', 'RIC = Q_{3} − Q_{1}   ;   límites = Q_{1} − 1.5·RIC  y  Q_{3} + 1.5·RIC', 'Q_{1}, Q_{3}: primer y tercer cuartil | RIC: rango intercuartílico', 'Excel: =CUARTIL.INC(r;1) · Python: df[c].quantile(0.25).'),
  F('Percentil', 'P_{k} = x_{(k(n−1)/100 + 1)}', 'P_{k}: valor por debajo del cual queda el k % de los datos | n: número de datos ordenados', 'Excel: =PERCENTIL.INC(r;k/100).'),
 ]),
 S('Relación entre variables', [
  F('Correlación de Pearson', 'r = \\f{Σ(x − x̄)(y − ȳ)}{\\r{Σ(x − x̄)^{2} · Σ(y − ȳ)^{2}}}', 'r: correlación (−1 a 1) | x, y: pares de datos', '|r| ≥ 0.7 fuerte; correlación no prueba causa. Excel: =COEF.DE.CORREL().'),
  F('Regresión lineal simple', 'ŷ = a + b·x   ;   b = \\f{Σ(x − x̄)(y − ȳ)}{Σ(x − x̄)^{2}}   ;   a = ȳ − b·x̄', 'ŷ: valor estimado | a: intercepto | b: pendiente', 'Excel: =PENDIENTE() y =INTERSECCION.EJE().'),
  F('Coeficiente de determinación', 'R^{2} = 1 − \\f{Σ(y − ŷ)^{2}}{Σ(y − ȳ)^{2}}', 'R²: proporción de la variación explicada por el modelo (0 a 1)'),
  F('Error de un pronóstico', 'MAPE = \\f{100}{n} Σ \\f{|y − ŷ|}{y}', 'MAPE: error porcentual absoluto medio [%]', 'Guía: < 10 % muy bueno; 10-20 % bueno; > 50 % no confiable.'),
 ]),
 S('Indicadores de planta (KPI)', [
  F('OEE en DAX', 'OEE = DIVIDE([Piezas buenas] · [Ciclo ideal], [Tiempo planificado])', 'Piezas buenas: suma de piezas conformes | Ciclo ideal: tiempo de ciclo ideal [min/pieza] | Tiempo planificado: tiempo de producción planificado [min]', 'DIVIDE evita la división entre cero y deja en blanco si falta el dato.'),
  F('Rendimiento a la primera', 'FPY = \\f{Unidades buenas a la primera}{Unidades que entraron} · 100', 'FPY: rendimiento a la primera [%]'),
  F('Variación contra el período anterior', 'Δ% = \\f{V_{actual} − V_{anterior}}{V_{anterior}} · 100', 'Δ%: cambio porcentual | V: valor del indicador', 'DAX: DIVIDE([Actual] − [Anterior], [Anterior]).'),
  F('Límites de una carta de individuales', 'LC = x̄ ± 2.66 · \\overline{RM}', 'x̄: media de las lecturas | RM: rango móvil promedio entre lecturas consecutivas'),
 ]),
]),

L('15', 'b15', 'Gestión de proyectos', 'Cronograma, PERT, valor ganado, compresión, riesgos y precios unitarios · Guatemala', 'fin', [
 S('Cronograma', [
  F('Pase hacia adelante y hacia atrás', 'IT = máx(TT_{pred})   ;   TT = IT + d   ;   TL = mín(IL_{suc})   ;   IL = TL − d', 'IT, TT: inicio y término tempranos | IL, TL: inicio y término tardíos | d: duración [días]'),
  F('Holguras', 'HT = IL − IT   ;   HL = mín(IT_{suc}) − TT', 'HT: holgura total [días] | HL: holgura libre [días]', 'Ruta crítica: HT = 0.'),
  F('Duración PERT', 't_{e} = \\f{O + 4M + P}{6}   ;   σ = \\f{P − O}{6}', 'O: optimista | M: más probable | P: pesimista [días] | σ: desviación estándar [días]'),
  F('Pendiente de costo para comprimir', 'k = \\f{C_{c} − C_{n}}{T_{n} − T_{c}}', 'k: costo por día ahorrado [Q/día] | C_{n}, T_{n}: costo y duración normales | C_{c}, T_{c}: costo y duración acelerados', 'Comprimir primero la actividad crítica de menor k.'),
 ]),
 S('Valor ganado', [
  F('Variaciones', 'CV = EV − AC   ;   SV = EV − PV', 'CV: variación de costo [Q] | SV: variación de cronograma [Q] | EV: valor ganado [Q] | AC: costo real [Q] | PV: valor planificado [Q]', 'Negativo = sobrecosto o atraso.'),
  F('Índices de desempeño', 'CPI = \\f{EV}{AC}   ;   SPI = \\f{EV}{PV}', 'CPI: índice de costo | SPI: índice de cronograma', 'Sano: ≥ 0.95; < 0.90 exige acción correctiva.'),
  F('Pronóstico al término', 'EAC = \\f{BAC}{CPI}   ;   ETC = EAC − AC   ;   VAC = BAC − EAC', 'EAC: costo estimado al terminar [Q] | BAC: presupuesto total [Q] | ETC: costo para terminar [Q] | VAC: variación al terminar [Q]'),
  F('Índice para completar', 'TCPI = \\f{BAC − EV}{BAC − AC}', 'TCPI: eficiencia de costo que se necesita en el trabajo restante', 'Si TCPI > 1.10 el presupuesto ya no es realista.'),
 ]),
 S('Costos, riesgos y equipo', [
  F('Precio unitario', 'PU = CD · (1 + %Ind + %Util) · (1 + %Imp)', 'PU: precio unitario del renglón [Q/unidad] | CD: costo directo (materiales + mano de obra con prestaciones + equipo) [Q/unidad] | %Ind: indirectos (administración, imprevistos, fianzas) | %Util: utilidad | %Imp: impuestos que se trasladan (IVA 12 % si aplica)'),
  F('Valor monetario esperado del riesgo', 'VME = P · I', 'VME: exposición del riesgo [Q] | P: probabilidad [decimal] | I: impacto [Q]', 'Reserva de contingencia = Σ VME de los riesgos aceptados.'),
  F('Reajuste por fórmula polinómica', 'R = M_{0} · \\left(a\\f{M_{1}}{M_{0}} + b\\f{O_{1}}{O_{0}} + c\\f{E_{1}}{E_{0}} + d\\right) − M_{0}', 'R: reajuste [Q] | M_{0}: monto del avance a precios del contrato [Q] | a, b, c, d: coeficientes de materiales, mano de obra, equipo y fijo (suman 1) | M, O, E (subíndice 0 y 1): índices de precios de materiales, mano de obra y equipo en la fecha base (0) y en la del avance (1)'),
  F('Canales de comunicación', 'N_{c} = \\f{n(n − 1)}{2}', 'N_{c}: canales | n: personas o interesados'),
 ]),
]),

L('16', 'b16', 'Métodos, estudio del trabajo y ergonomía', 'Productividad, cronometraje, suplementos, muestreo, MTM, curvas de aprendizaje y balanceo', 'pro', [
 S('Productividad y tiempos', [
  F('Productividad', 'P = \\f{Unidades producidas}{Horas-hombre}', 'P: productividad de la mano de obra [u/h-h]'),
  F('Tiempo normal', 'TN = TO · \\f{V}{100}', 'TN: tiempo normal [min] | TO: tiempo observado promedio [min] | V: valoración del ritmo (100 = normal) [%]'),
  F('Tiempo estándar', 'TE = TN · (1 + S)', 'TE: tiempo estándar [min] | S: suplementos totales (necesidades personales 5 %, fatiga básica 4 % + variables) [decimal]'),
  F('Número de observaciones (Westinghouse)', 'n = \\left(\\f{40\\r{n\'Σx^{2} − (Σx)^{2}}}{Σx}\\right)^{2}', 'n: lecturas necesarias (95 % de confianza, ±5 % de precisión) | n\': lecturas preliminares | x: cada lectura [min]'),
  F('Eficiencia del operario', 'E = \\f{TE · Unidades producidas}{Tiempo trabajado} · 100', 'E: eficiencia [%] | TE: tiempo estándar [min/u] | Unidades producidas: unidades terminadas en el período [u] | Tiempo trabajado: tiempo pagado de presencia en el período [min]'),
 ]),
 S('Muestreo y tiempos predeterminados', [
  F('Tamaño del muestreo del trabajo', 'n = \\f{Z^{2} · p(1 − p)}{e^{2}}', 'n: observaciones | Z: valor normal (95 %: 1.96) | p: proporción estimada de la actividad | e: error absoluto aceptado [decimal]'),
  F('Tiempo estándar por muestreo', 'TE = \\f{T · p · \\f{V}{100}}{N} · (1 + S)', 'T: tiempo total del estudio [min] | p: proporción de tiempo productivo | V: valoración [%] | N: unidades producidas | S: suplementos'),
  F('Conversión MTM', '1 TMU = 0.000 01 h = 0.036 s', 'TMU: unidad de medida de tiempo del MTM', '1 minuto = 1 667 TMU.'),
 ]),
 S('Aprendizaje, máquinas y líneas', [
  F('Curva de aprendizaje', 'T_{n} = T_{1} · n^{b}   ;   b = \\f{log(r)}{log(2)}', 'T_{n}: tiempo de la unidad n [h] | T_{1}: tiempo de la primera unidad [h] | n: número de unidad | r: tasa de aprendizaje (80 % → 0.8)'),
  F('Máquinas por operario', 'N = \\f{l + m}{l + w}', 'N: máquinas que atiende un operario | l: tiempo de carga y descarga [min] | m: tiempo de máquina automático [min] | w: tiempo de caminar entre máquinas [min]'),
  F('Máquinas necesarias', 'N_{M} = \\f{TE · Q}{T_{disp} · η}', 'N_{M}: máquinas (redondear hacia arriba) | TE: tiempo estándar [min/u] | Q: producción requerida [u/período] | T_{disp}: tiempo disponible por máquina [min/período] | η: eficiencia o utilización'),
  F('Eficiencia del balanceo', 'E = \\f{Σ t_{i}}{N · C} · 100', 'E: eficiencia de la línea [%] | t_{i}: tiempo de cada elemento [min] | N: estaciones | C: tiempo de ciclo [min]', 'N mínimo teórico = Σt / C.'),
 ]),
]),

L('17', 'b17', 'Planeación y control de la producción', 'Pronósticos, capacidad, plan agregado, MPS, MRP y programación del taller', 'pro', [
 S('Capacidad', [
  F('Utilización y eficiencia', 'U = \\f{Producción real}{Capacidad de diseño}   ;   E = \\f{Producción real}{Capacidad efectiva}', 'U: utilización [%] | E: eficiencia [%]'),
  F('Capacidad requerida', 'CR = Σ (t_{prep,i} + p_{i} · Q_{i})', 'CR: horas de máquina requeridas [h] | t_{prep,i}: preparación del lote i [h] | p_{i}: tiempo por unidad [h/u] | Q_{i}: unidades del lote i'),
  F('Plan agregado (costo total)', 'CT = Σ (C_{r}R_{t} + C_{x}O_{t} + C_{c}H_{t} + C_{d}F_{t} + C_{i}I_{t} + C_{s}S_{t})', 'C: costos unitarios de producción regular (R), tiempo extra (O), contratar (H), despedir (F), inventario (I) y faltantes (S) | t: mes'),
 ]),
 S('Programa maestro y MRP', [
  F('Inventario proyectado del MPS', 'I_{t} = I_{t−1} + MPS_{t} − máx(Pronóstico_{t}, Pedidos_{t})', 'I_{t}: inventario disponible al final del período [u] | MPS_{t}: producción programada [u]'),
  F('Disponible para prometer', 'ATP = I_{0} + MPS_{1} − Σ Pedidos hasta el siguiente MPS', 'ATP: unidades que se pueden prometer a clientes nuevos [u]'),
  F('Necesidades netas (MRP)', 'NN_{t} = NB_{t} − RP_{t} − I_{t−1} + SS', 'NN: necesidades netas [u] | NB: necesidades brutas (explosión de la lista de materiales) [u] | RP: recepciones programadas [u] | I: inventario disponible [u] | SS: stock de seguridad [u]', 'Liberar la orden L períodos antes (tiempo de entrega).'),
  F('Cantidad periódica de pedido (POQ)', 'P = \\f{EOQ}{d̄}', 'P: períodos que cubre cada pedido (redondear) | EOQ: lote económico [u] | d̄: demanda promedio por período [u]'),
 ]),
 S('Programación del taller', [
  F('Regla de Johnson (2 máquinas)', 'Si mín(t_{1j}, t_{2j}) está en la máquina 1 → al inicio; si está en la 2 → al final', 't_{1j}, t_{2j}: tiempos del trabajo j en las máquinas 1 y 2 [h]', 'Minimiza el tiempo total (makespan).'),
  F('Medidas de una secuencia', 'TFP = \\f{Σ F_{j}}{n}   ;   RP = \\f{Σ máx(0, F_{j} − d_{j})}{n}', 'TFP: tiempo de flujo promedio [días] | F_{j}: tiempo de terminación del trabajo j | d_{j}: fecha de entrega | RP: retraso promedio [días] | n: trabajos', 'SPT minimiza el flujo promedio; EDD minimiza el retraso máximo.'),
  F('Razón crítica', 'RC = \\f{Fecha de entrega − Hoy}{Trabajo restante}', 'RC: prioridad (< 1 atrasado; se atiende primero el menor)'),
  F('Ley de Little en el taller', 'WIP = TH · CT', 'WIP: órdenes en proceso | TH: órdenes terminadas por día | CT: tiempo de ciclo [días]'),
 ]),
]),

L('18', 'b18', 'Costos industriales y contabilidad gerencial', 'Costeo, CIF, ABC, estándar, CVU, precios e impuestos · Guatemala', 'fin', [
 S('Costo de producción', [
  F('Costo primo y de conversión', 'CP = MD + MOD   ;   CC = MOD + CIF', 'CP: costo primo [Q] | CC: costo de conversión [Q] | MD: materiales directos [Q] | MOD: mano de obra directa [Q] | CIF: costos indirectos de fabricación [Q]'),
  F('Costo de lo vendido', 'CV = II_{PT} + CPT − IF_{PT}   ;   CPT = II_{PP} + (MD + MOD + CIF) − IF_{PP}', 'CV: costo de lo vendido [Q] | CPT: costo de producción terminada [Q] | II, IF: inventarios inicial y final de producto terminado (PT) y en proceso (PP) [Q]'),
  F('Tasa predeterminada de CIF', 'TP = \\f{CIF presupuestados}{Base presupuestada}', 'TP: tasa de aplicación [Q/h-MOD, Q/h-máquina o % del costo de MOD]', 'CIF aplicados = TP × base real; la diferencia es sub o sobreaplicación.'),
  F('Costo real de una hora de trabajo', 'C_{h} = \\f{S · (1 + 0.1267 + f_{prest}) + B}{h_{efectivas}}', 'C_{h}: costo por hora efectiva [Q/h] | S: salario mensual [Q] | 0.1267: cuota patronal IGSS-IRTRA-INTECAP | f_{prest}: provisión de aguinaldo, Bono 14, vacaciones e indemnización (≈ 0.3056) | B: bonificación incentivo Q250 [Q] | h_{efectivas}: horas productivas al mes [h]', 'Salario mínimo no agrícola 2026, circunscripción 1: Q4 002.28 + Q250.'),
 ]),
 S('Costeo por procesos, ABC y estándar', [
  F('Unidades equivalentes (promedio ponderado)', 'UE = UT + IF · %A', 'UE: unidades equivalentes | UT: unidades terminadas y transferidas | IF: unidades en proceso al final | %A: grado de avance del elemento de costo [decimal]'),
  F('Tasa de actividad (ABC)', 'TA = \\f{Costo del grupo de actividad}{Inductor total}', 'TA: costo por unidad de inductor [Q/inductor] (preparaciones, órdenes, inspecciones, horas-máquina)'),
  F('Variaciones de materiales', 'VP = (PR − PE) · CR   ;   VC = (CR − CE) · PE', 'VP: variación en precio [Q] | VC: variación en cantidad [Q] | PR, PE: precio real y estándar [Q/u] | CR: cantidad real usada | CE: cantidad estándar permitida', 'Positivo = desfavorable.'),
  F('Variaciones de mano de obra', 'VT = (TR − TE) · HR   ;   VE = (HR − HE) · TE', 'VT: variación de tarifa [Q] | VE: variación de eficiencia [Q] | TR, TE: tarifa real y estándar [Q/h] | HR: horas reales | HE: horas estándar permitidas'),
 ]),
 S('Costo-volumen-utilidad y precios', [
  F('Punto de equilibrio', 'PE_{u} = \\f{CF}{P − CV_{u}}   ;   PE_{Q} = \\f{CF}{RMC}', 'PE_{u}: unidades | PE_{Q}: ventas en quetzales | CF: costos fijos [Q] | P: precio sin IVA [Q/u] | CV_{u}: costo variable unitario [Q/u] | RMC: razón de margen de contribución = (P − CV_u)/P'),
  F('Ventas para una utilidad después de ISR', 'V_{u} = \\f{CF + \\f{UN}{1 − t}}{P − CV_{u}}', 'V_{u}: unidades a vender | UN: utilidad neta deseada [Q] | t: ISR sobre utilidades (25 %)'),
  F('Margen de seguridad y apalancamiento', 'MS = \\f{V − PE}{V} · 100   ;   GAO = \\f{MC}{UO}', 'MS: margen de seguridad [%] | V: ventas [Q] | GAO: grado de apalancamiento operativo | MC: margen de contribución total [Q] | UO: utilidad de operación [Q]'),
  F('Precio sobre costo con margen', 'P = \\f{C}{1 − m}   ;   P_{con IVA} = P · 1.12', 'P: precio sin IVA [Q/u] | C: costo total unitario [Q/u] | m: margen sobre el precio [decimal]'),
 ]),
 S('Impuestos de Guatemala', [
  F('IVA a pagar', 'IVA = 0.12 · Ventas − 0.12 · Compras', 'IVA: impuesto del mes [Q] | Ventas, Compras: montos sin IVA respaldados con factura [Q]', 'Exportaciones: tasa 0 %; pequeño contribuyente: 5 % sobre ingresos (hasta 125 salarios mínimos al año: Q500 285 en 2026).'),
  F('ISR sobre utilidades', 'ISR = 0.25 · Renta imponible', 'ISR: impuesto anual (régimen sobre utilidades, art. 36 LAT) [Q] | Renta imponible: ingresos gravados menos costos y gastos deducibles [Q]', 'Opcional simplificado: 5 % hasta Q30 000 mensuales y Q1 500 + 7 % del excedente. ISO 1 % acreditable al ISR.'),
 ]),
]),

L('19', 'b19', 'Comercio exterior y aduanas', 'Incoterms, valor en aduana, DAI e IVA, contenedores, fletes y precio de exportación · Guatemala', 'log', [
 S('Valor en aduana y tributos', [
  F('Valor CIF', 'CIF = FOB + Flete + Seguro', 'CIF: valor en aduana (costo, seguro y flete) [US$] | FOB: valor de la mercancía a bordo en origen [US$] | Flete, Seguro: internacional hasta el puerto de destino [US$]', 'Si no hay póliza, se usa la prima presunta del reglamento.'),
  F('Prima de seguro (base FOB más flete)', 'Seguro = (FOB + Flete) · (1 + m) · t_{s}', 't_{s}: tasa de la póliza (0.3-0.8 %) | m: sobreseguro usual 10 %'),
  F('Derechos arancelarios (DAI)', 'DAI = VA · TC · t_{DAI}', 'DAI: derecho arancelario a la importación [Q] | VA: valor en aduana CIF [US$] | TC: tipo de cambio de referencia [Q/US$] | t_{DAI}: tasa del SAC (0, 5, 10, 15 % o preferencial por TLC)'),
  F('IVA de importación', 'IVA = 0.12 · (VA · TC + DAI)', 'IVA: impuesto al valor agregado en la DUCA [Q]', 'Es crédito fiscal para el importador inscrito en el régimen general.'),
  F('Costo puesto en bodega', 'C_{u} = \\f{VA · TC + DAI + Gastos locales}{N}', 'C_{u}: costo unitario sin IVA [Q/u] | Gastos locales: agente, terminal, transporte interno, almacenaje [Q] | N: unidades importadas'),
 ]),
 S('Carga y transporte', [
  F('Peso volumétrico aéreo', 'P_{v} = \\f{L · A · H}{6 000}   ;   P_{c} = máx(P_{r}, P_{v})', 'P_{v}: peso volumétrico [kg] | L, A, H: dimensiones del bulto [cm] | P_{r}: peso real [kg] | P_{c}: peso cobrable [kg]', 'IATA: 6 000 cm³/kg (1 m³ = 166.7 kg).'),
  F('Tonelada flete marítima (LCL)', 'W/M = máx\\left(\\f{Peso}{1 000}, Volumen\\right)', 'W/M: unidades cobrables (tonelada o metro cúbico) | Peso: peso bruto de la carga [kg] | Volumen: volumen de la carga [m³]'),
  F('Cubicaje de contenedor', 'N = mín\\left(\\f{V_{útil}}{v_{u}}, \\f{P_{máx}}{p_{u}}\\right)', 'N: unidades que caben | V_{útil}: volumen útil (20 ft ≈ 33 m³; 40 ft ≈ 67 m³; 40 HC ≈ 76 m³) | v_{u}: volumen por unidad [m³] | P_{máx}: carga útil [kg] | p_{u}: peso por unidad [kg]', 'Ocupación práctica 85-90 % del volumen. VGM (SOLAS) obligatorio.'),
 ]),
 S('Precio y negociación', [
  F('Precio de exportación FOB', 'P_{FOB} = \\f{C_{u} + G_{exp}}{1 − m}', 'P_{FOB}: precio FOB unitario [US$/u] | C_{u}: costo de producción unitario [US$/u] | G_{exp}: gastos de exportación hasta bordo por unidad [US$/u] | m: margen sobre el precio [decimal]'),
  F('Precio CIF a partir de FOB', 'P_{CIF} = \\f{P_{FOB} + F}{1 − t_{s}(1 + m)}', 'F: flete por unidad [US$/u] | t_{s}: tasa de seguro | m: sobreseguro'),
  F('Costo financiero de la carta de crédito', 'C_{CC} = M · (c_{a} + c_{n}) + M · i · \\f{d}{360}', 'C_{CC}: costo de la carta de crédito [US$] | M: monto [US$] | c_{a}, c_{n}: comisiones de apertura y negociación [decimal] | i: tasa anual del financiamiento | d: días de plazo'),
  F('Diferencial cambiario', 'ΔQ = M · (TC_{pago} − TC_{factura})', 'ΔQ: ganancia (+) o pérdida (−) cambiaria [Q] | M: monto en dólares [US$] | TC: tipo de cambio [Q/US$]', 'Fórmula para quien cobra en dólares; para quien paga, el signo se invierte. Referencia Banguat nov-2026 ≈ Q7.64/US$.'),
 ]),
]),
]
