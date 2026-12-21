# Guías de bolsillo · libros 8 a 13 (mismo marcado que datos_a.py)
from comunes import F, S, L

LIBROS_B = [
L('8', 'b08', 'Calidad y Six Sigma', 'Estadística, control estadístico, capacidad, Six Sigma, medición y muestreo', 'cal', [
 S('Estadística básica', [
  F('Media y desviación estándar', 'x̄ = \\f{Σ x_{i}}{n}   ;   s = \\r{\\f{Σ(x_{i} − x̄)^{2}}{n − 1}}', 'x̄: media muestral | x_{i}: cada lectura | n: tamaño de muestra | s: desviación estándar muestral (mismas unidades de x)', 'Excel: =PROMEDIO(rango) y =DESVEST.M(rango).'),
  F('Tamaño de muestra para estimar una media', 'n = \\left(\\f{Z · σ}{E}\\right)^{2}', 'n: tamaño de muestra | Z: valor normal (95 %: 1.96; 99 %: 2.576) | σ: desviación estándar estimada | E: error máximo aceptado (mismas unidades)'),
  F('Intervalo de confianza de la media', 'x̄ ± t_{α/2, n−1} · \\f{s}{\\r{n}}', 'x̄: media | t: valor t de Student | s: desviación estándar | n: tamaño de muestra'),
 ]),
 S('Cartas de control', [
  F('Carta X̄-R', 'LC_{X̄} = X̿ ± A_{2} · R̄   ;   LCS_{R} = D_{4} · R̄   ;   LCI_{R} = D_{3} · R̄', 'X̿: gran media de los subgrupos | R̄: rango promedio | A_{2}, D_{3}, D_{4}: constantes según el tamaño del subgrupo (n = 5: 0.577, 0, 2.114)'),
  F('Desviación estándar estimada', 'σ̂ = \\f{R̄}{d_{2}}', 'σ̂: desviación estándar del proceso | R̄: rango promedio | d_{2}: constante (n = 4: 2.059; n = 5: 2.326)'),
  F('Carta p (fracción defectuosa)', 'LC = p̄ ± 3 · \\r{\\f{p̄(1 − p̄)}{n}}', 'p̄: fracción defectuosa promedio | n: tamaño del subgrupo', 'Si LCI < 0 se toma 0.'),
  F('Carta c (defectos por unidad)', 'LC = c̄ ± 3 · \\r{c̄}', 'c̄: número promedio de defectos por unidad de inspección'),
 ]),
 S('Capacidad del proceso', [
  F('Índice Cp', 'C_{p} = \\f{LES − LEI}{6σ}', 'C_{p}: capacidad potencial | LES, LEI: límites de especificación superior e inferior | σ: desviación estándar del proceso', 'Criterio: ≥ 1.33 capaz; 1.00-1.33 marginal; < 1.00 no capaz.'),
  F('Índice Cpk', 'C_{pk} = mín\\left(\\f{LES − μ}{3σ}, \\f{μ − LEI}{3σ}\\right)', 'C_{pk}: capacidad real considerando el centrado | μ: media del proceso', 'Six Sigma de corto plazo: C_pk = 2.0.'),
  F('Defectos por millón de oportunidades', 'DPMO = \\f{D · 10^{6}}{N · O}', 'DPMO: defectos por millón de oportunidades | D: defectos encontrados | N: unidades inspeccionadas | O: oportunidades de defecto por unidad'),
  F('Nivel sigma', 'Z_{c} = Z_{(1 − DPMO/10^{6})} + 1.5', 'Z_{c}: nivel sigma de corto plazo | Z: valor normal estándar | 1.5: desplazamiento de largo plazo', 'Excel: =DISTR.NORM.ESTAND.INV(1−DPMO/1E6)+1.5. 3.4 DPMO = 6 σ.'),
  F('Rendimiento encadenado', 'RTY = Π Y_{i}', 'RTY: rendimiento a la primera de todo el proceso | Y_{i}: rendimiento a la primera de cada etapa [decimal]'),
 ]),
 S('Medición, costos y muestreo', [
  F('Repetibilidad y reproducibilidad', '%GRR = \\f{σ_{GRR}}{σ_{total}} · 100   ;   σ_{GRR} = \\r{σ_{EV}^{2} + σ_{AV}^{2}}', '%GRR: variación del sistema de medición | σ_{EV}: repetibilidad (equipo) | σ_{AV}: reproducibilidad (evaluadores) | σ_{total}: variación total', 'AIAG: < 10 % aceptable; 10-30 % condicional; > 30 % inaceptable.'),
  F('Costo total de la calidad', 'COQ = C_{P} + C_{E} + C_{FI} + C_{FE}', 'COQ: costo de la calidad [Q/año] | C_{P}: prevención | C_{E}: evaluación | C_{FI}: fallas internas | C_{FE}: fallas externas [Q/año]', 'Las fallas no deberían superar el 50 % del COQ.'),
  F('Probabilidad de aceptación de un lote', 'P_{a} = Σ_{d=0}^{c} \\f{n!}{d!(n − d)!} p^{d}(1 − p)^{n−d}', 'P_{a}: probabilidad de aceptar el lote | n: tamaño de muestra | c: número de aceptación | p: fracción defectuosa del lote | d: defectuosos en la muestra'),
 ]),
]),

L('9', 'b09', 'Lean Manufacturing', 'Takt, Little, VSM, OEE, balanceo, kanban, SMED y flujo', 'pro', [
 S('Ritmo y flujo', [
  F('Takt time', 'T_{takt} = \\f{TD}{D}', 'T_{takt}: ritmo de la demanda [s/u] | TD: tiempo disponible por turno sin paros planeados [s] | D: demanda del turno [u]'),
  F('Ley de Little', 'WIP = TH · LT', 'WIP: inventario en proceso [u] | TH: tasa de salida [u/día] | LT: tiempo de entrega o de flujo [días]'),
  F('Eficiencia del ciclo del proceso', 'PCE = \\f{T_{VA}}{LT} · 100', 'PCE: eficiencia del ciclo [%] | T_{VA}: tiempo que agrega valor [min] | LT: tiempo total de entrega [min]', 'Típico en manufactura < 10 %; lean > 25 %.'),
  F('Pitch', 'Pitch = T_{takt} · n_{emp}', 'Pitch: intervalo de retiro de material [min] | T_{takt}: takt time [min/u] | n_{emp}: unidades por empaque'),
 ]),
 S('Equipos y trabajo', [
  F('OEE', 'OEE = D · R · C', 'OEE: eficiencia general [%] | D: disponibilidad = tiempo de operación / tiempo planificado | R: rendimiento = (ciclo ideal × piezas) / tiempo de operación | C: calidad = piezas buenas / piezas totales', 'Clase mundial ≥ 85 % (D 90 %, R 95 %, C 99.9 %).'),
  F('Operadores necesarios', 'N = \\f{Σ TC}{T_{takt}}', 'N: operadores (redondear hacia arriba) | Σ TC: suma de tiempos de ciclo del trabajo estándar [s] | T_{takt}: takt time [s]'),
  F('Eficiencia del balanceo', 'E_{b} = \\f{Σ t_{i}}{N · TC_{máx}} · 100', 'E_{b}: eficiencia de la línea [%] | t_{i}: tiempo de cada tarea [s] | N: estaciones | TC_{máx}: tiempo de la estación más cargada [s]'),
  F('Reducción del cambio (SMED)', '%R = \\f{T_{antes} − T_{después}}{T_{antes}} · 100', '%R: reducción del tiempo de cambio [%] | T: tiempo de cambio de la última pieza buena a la primera buena [min]', 'Meta SMED: cambio en menos de 10 minutos.'),
 ]),
 S('Sistema pull', [
  F('Número de kanbans', 'N = \\f{D · L · (1 + α)}{C}', 'N: tarjetas o contenedores | D: demanda [u/día] | L: tiempo de reposición [días] | α: factor de seguridad (0.1-0.3) | C: capacidad del contenedor [u]'),
  F('Intervalo de lote (EPEI)', 'EPEI = \\f{Σ t_{cambio}}{T_{disp} − Σ (D_{i} · TC_{i})}', 'EPEI: tiempo para producir cada número de parte una vez [días] | t_{cambio}: tiempo de cada cambio [min] | T_{disp}: tiempo disponible por día [min] | D_{i}: demanda diaria [u] | TC_{i}: tiempo de ciclo [min/u]'),
  F('Inventario de supermercado', 'I_{s} = D · (L + EPEI) + SS', 'I_{s}: inventario del supermercado [u] | D: demanda [u/día] | L: tiempo de reposición [días] | EPEI: intervalo de lote [días] | SS: inventario de seguridad [u]'),
 ]),
]),

L('10', 'b10', 'Seguridad e higiene industrial', 'AG 229-2014: siniestralidad, ruido, iluminación, estrés térmico, ventilación y carga', 'cal', [
 S('Indicadores de siniestralidad', [
  F('Índice de frecuencia', 'IF = \\f{N_{a} · 10^{6}}{HHT}', 'IF: accidentes por millón de horas | N_{a}: accidentes con baja | HHT: horas-hombre trabajadas [h]'),
  F('Índice de gravedad', 'IG = \\f{DP · 10^{3}}{HHT}', 'IG: días perdidos por mil horas-hombre | DP: días perdidos (incluye cargos por incapacidad permanente) | HHT: horas-hombre trabajadas [h]'),
  F('Índice de incidencia', 'II = \\f{N_{a} · 10^{3}}{N_{t}}', 'II: accidentes por mil trabajadores | N_{a}: accidentes con baja | N_{t}: número promedio de trabajadores'),
  F('Tasa de casos registrables (OSHA)', 'TRIR = \\f{N_{c} · 200 000}{HHT}', 'TRIR: casos por 100 trabajadores de tiempo completo al año | N_{c}: casos registrables | HHT: horas trabajadas [h]'),
  F('Nivel de riesgo', 'NR = P · C', 'NR: nivel de riesgo | P: probabilidad (1-5) | C: consecuencia (1-5)', 'Matriz: 1-4 tolerable, 5-12 moderado, 15-25 intolerable (ajustar a la matriz de la empresa).'),
 ]),
 S('Ruido', [
  F('Tiempo permitido de exposición', 'T = \\f{8}{2^{(L − 85)/3}}', 'T: horas permitidas | L: nivel de ruido [dB(A)]', 'AG 229-2014: 85 dB(A) en 8 h con intercambio de 3 dB.'),
  F('Dosis de ruido', 'D = Σ \\f{C_{i}}{T_{i}} · 100', 'D: dosis diaria [%] | C_{i}: horas reales a cada nivel [h] | T_{i}: horas permitidas a ese nivel [h]', 'Criterio: D ≤ 100 %; acción preventiva desde 50 %.'),
  F('Suma de niveles sonoros', 'L_{T} = 10 · log\\left(Σ 10^{L_{i}/10}\\right)', 'L_{T}: nivel total [dB] | L_{i}: nivel de cada fuente [dB]'),
  F('Nivel equivalente de 8 h', 'L_{EX,8h} = 10 · log\\left(\\f{1}{8} Σ t_{i} · 10^{L_{i}/10}\\right)', 'L_{EX,8h}: nivel diario equivalente [dB(A)] | t_{i}: horas a cada nivel [h] | L_{i}: nivel en cada período [dB(A)]'),
 ]),
 S('Ambiente térmico, iluminación y aire', [
  F('WBGT interior y exterior', 'WBGT_{int} = 0.7 T_{bh} + 0.3 T_{g}   ;   WBGT_{ext} = 0.7 T_{bh} + 0.2 T_{g} + 0.1 T_{bs}', 'WBGT: índice de temperatura de globo y bulbo húmedo [°C] | T_{bh}: bulbo húmedo natural [°C] | T_{g}: temperatura de globo [°C] | T_{bs}: bulbo seco [°C]', 'Comparar con el límite según la carga metabólica y el régimen trabajo-descanso (ISO 7243).'),
  F('Iluminancia media', 'E_{m} = \\f{N · Φ · CU · FM}{A}', 'E_{m}: iluminancia media [lux] | N: luminarias | Φ: flujo por luminaria [lm] | CU: coeficiente de utilización | FM: factor de mantenimiento | A: área [m²]', 'Comparar con el art. 167 del AG 229-2014 según la tarea.'),
  F('Ventilación por dilución', 'Q = \\f{G · K}{C_{lím}}', 'Q: caudal de aire limpio [m³/h] | G: generación del contaminante [mg/h] | K: factor de mezcla (1 buena, 3-10 deficiente) | C_{lím}: concentración admisible (fracción del TLV) [mg/m³]'),
  F('Exposición a mezclas químicas', 'E_{m} = Σ \\f{C_{i}}{TLV_{i}}', 'E_{m}: índice de exposición combinada | C_{i}: concentración medida de cada agente | TLV_{i}: valor límite del agente (mismas unidades)', 'Criterio: E_m ≤ 1.'),
 ]),
 S('Carga física y emergencias', [
  F('Límite de peso recomendado (NIOSH)', 'RWL = LC · HM · VM · DM · AM · FM · CM', 'RWL: peso límite recomendado [kg] | LC: 23 kg | HM: 25/H (distancia horizontal en cm) | VM: 1 − 0.003·|V − 75| | DM: 0.82 + 4.5/D | AM: 1 − 0.0032·A (asimetría en °) | FM: factor de frecuencia | CM: factor de agarre'),
  F('Índice de levantamiento', 'LI = \\f{L}{RWL}', 'LI: índice de levantamiento | L: peso real de la carga [kg] | RWL: peso límite recomendado [kg]', 'LI ≤ 1 aceptable; 1-3 rediseñar; > 3 riesgo alto.'),
  F('Tiempo de evacuación', 't_{e} = t_{d} + \\f{d}{v} + \\f{O}{W · F_{s}}', 't_{e}: tiempo total de salida [s] | t_{d}: tiempo de detección y alarma [s] | d: recorrido más largo [m] | v: velocidad de marcha (≈ 1.0-1.2) [m/s] | O: ocupantes | W: ancho de salida [m] | F_{s}: flujo específico (≈ 1.3) [personas/m·s]'),
 ]),
]),

L('11', 'b11', 'Logística y cadena de suministro', 'Pronósticos, inventarios, almacenes, transporte e indicadores', 'log', [
 S('Pronósticos', [
  F('Promedio móvil', 'F_{t+1} = \\f{Σ_{i=0}^{n−1} A_{t−i}}{n}', 'F_{t+1}: pronóstico del próximo período | A: demanda real | n: períodos promediados'),
  F('Suavizamiento exponencial', 'F_{t+1} = α · A_{t} + (1 − α) · F_{t}', 'α: constante de suavizamiento (0.1-0.3) | A_{t}: demanda real del período | F_{t}: pronóstico del período'),
  F('Errores de pronóstico', 'MAD = \\f{Σ|A_{t} − F_{t}|}{n}   ;   MAPE = \\f{100}{n} Σ\\f{|A_{t} − F_{t}|}{A_{t}}', 'MAD: desviación absoluta media [u] | MAPE: error porcentual absoluto medio [%] | n: períodos'),
  F('Señal de rastreo', 'TS = \\f{Σ(A_{t} − F_{t})}{MAD}', 'TS: señal de rastreo', 'Criterio: −4 ≤ TS ≤ 4; fuera de ese rango el pronóstico está sesgado.'),
 ]),
 S('Inventarios', [
  F('Lote económico (EOQ)', 'EOQ = \\r{\\f{2DS}{H}}   ;   H = i · C', 'D: demanda anual [u] | S: costo por pedido [Q] | H: costo de mantener [Q/u·año] | i: tasa de mantener (20-30 %) | C: costo unitario [Q/u]'),
  F('Costo total anual', 'CT = D · C + \\f{D}{Q} · S + \\f{Q}{2} · H', 'CT: costo total del inventario [Q/año] | Q: tamaño del lote [u]'),
  F('Stock de seguridad', 'SS = Z · σ_{d} · \\r{L}', 'SS: stock de seguridad [u] | Z: factor de nivel de servicio (95 %: 1.65; 98 %: 2.05) | σ_{d}: desviación de la demanda diaria [u] | L: tiempo de entrega [días]'),
  F('Rotación y cobertura', 'R = \\f{CMV}{Ī}   ;   DI = \\f{365}{R}', 'R: rotación [veces/año] | CMV: costo de lo vendido [Q/año] | Ī: inventario promedio a costo [Q] | DI: días de inventario [días]'),
  F('Clasificación ABC', '%Acum_{k} = \\f{Σ_{i≤k} V_{i}}{Σ V_{i}} · 100', 'V_{i}: valor anual de consumo del artículo i (ordenado de mayor a menor) [Q]', 'A ≈ 80 % del valor, B ≈ 15 %, C ≈ 5 %.'),
 ]),
 S('Almacén, transporte e indicadores', [
  F('Peso cobrable aéreo', 'P_{v} = \\f{L · A · H}{6 000}   ;   P_{c} = máx(P_{real}, P_{v})', 'P_{v}: peso volumétrico [kg] | L, A, H: dimensiones del bulto [cm] | P_{c}: peso cobrable [kg]', 'Marítimo LCL: 1 t = 1 m³ (W/M).'),
  F('Costo por tonelada-kilómetro', 'C_{tkm} = \\f{C_{viaje}}{t · km}', 'C_{tkm}: costo unitario de transporte [Q/t·km] | C_{viaje}: costo total del viaje [Q] | t: carga transportada [t] | km: distancia [km]'),
  F('Entregas perfectas (OTIF)', 'OTIF = \\f{Pedidos a tiempo y completos}{Pedidos totales} · 100', 'OTIF: entregas a tiempo y completas [%]', 'Meta típica ≥ 95 %.'),
  F('Nivel de servicio por unidades (fill rate)', 'FR = \\f{Unidades despachadas}{Unidades pedidas} · 100', 'FR: tasa de cumplimiento [%]'),
 ]),
]),

L('12', 'b12', 'Ingeniería económica', 'Valor del dinero, VAN, TIR, WACC, depreciación LAT, inflación y reemplazo · Guatemala', 'fin', [
 S('Interés y equivalencia', [
  F('Valor futuro y presente', 'F = P(1 + i)^{n}   ;   P = \\f{F}{(1 + i)^{n}}', 'F: valor futuro [Q] | P: valor presente [Q] | i: tasa por período [decimal] | n: períodos'),
  F('Tasa efectiva', 'i_{ef} = \\left(1 + \\f{r}{m}\\right)^{m} − 1', 'i_{ef}: tasa efectiva anual | r: tasa nominal anual | m: capitalizaciones por año (mensual 12)'),
  F('Cuota de un crédito (anualidad)', 'A = P · \\f{i(1 + i)^{n}}{(1 + i)^{n} − 1}', 'A: cuota por período [Q] | P: monto del préstamo [Q] | i: tasa por período | n: número de cuotas', 'Tasa activa promedio en quetzales oct-2026: 13.04 % anual.'),
  F('Tasa real (Fisher)', '(1 + i) = (1 + i_{r}) · (1 + π)', 'i: tasa nominal | i_{r}: tasa real | π: inflación (nov-2026: 3.75 %)'),
 ]),
 S('Evaluación de proyectos', [
  F('Valor actual neto', 'VAN = −I_{0} + Σ_{t=1}^{n} \\f{FC_{t}}{(1 + TMAR)^{t}}', 'VAN: valor actual neto [Q] | I_{0}: inversión inicial [Q] | FC_{t}: flujo de caja neto del año t [Q] | TMAR: tasa mínima atractiva de rendimiento', 'Aceptar si VAN ≥ 0.'),
  F('Tasa interna de retorno', '0 = −I_{0} + Σ_{t=1}^{n} \\f{FC_{t}}{(1 + TIR)^{t}}', 'TIR: tasa que hace cero el VAN', 'Aceptar si TIR ≥ TMAR. Excel: =TIR(flujos).'),
  F('Relación beneficio/costo', 'B/C = \\f{VP(beneficios)}{VP(costos)}', 'VP: valor presente a la TMAR [Q]', 'Aceptar si B/C ≥ 1.'),
  F('Costo de capital promedio ponderado', 'WACC = \\f{E}{V}K_{e} + \\f{D}{V}K_{d}(1 − t)', 'E: capital propio [Q] | D: deuda [Q] | V: E + D [Q] | K_{e}: costo del capital propio | K_{d}: tasa de la deuda | t: tasa de ISR (25 %)'),
  F('Periodo de recuperación descontado', 'Σ_{t=1}^{PR} \\f{FC_{t}}{(1 + i)^{t}} ≥ I_{0}', 'PR: primer año en que los flujos descontados acumulados igualan la inversión [años]'),
 ]),
 S('Impuestos, depreciación y reemplazo', [
  F('Depreciación en línea recta', 'D = \\f{C − VR}{n}   o   D = C · %LAT', 'D: depreciación anual [Q/año] | C: costo del activo [Q] | VR: valor residual [Q] | n: vida útil [años] | %LAT: porcentaje máximo del art. 28 LAT', 'Edificios 5 %; maquinaria y vehículos 20 %; mobiliario 20 %; herramientas 25 %; cómputo 33.33 %.'),
  F('Flujo de caja después de impuestos', 'FCDI = (I − C − D) · (1 − t) + D', 'FCDI: flujo neto [Q] | I: ingresos [Q] | C: costos en efectivo [Q] | D: depreciación [Q] | t: ISR sobre utilidades (25 %)', 'D · t es el escudo fiscal de la depreciación.'),
  F('Costo anual uniforme equivalente', 'CAUE = I_{0} · (A/P, i, n) − VR · (A/F, i, n) + CO', 'CAUE: costo anual equivalente [Q/año] | (A/P, i, n): factor de recuperación de capital | (A/F, i, n): factor de fondo de amortización = i / ((1+i)^n − 1) | VR: valor de rescate [Q] | CO: costo anual de operación [Q/año]', 'Se elige la alternativa de menor CAUE; vida económica = n de CAUE mínimo.'),
 ]),
]),

L('13', 'b13', 'Investigación de operaciones y simulación', 'Programación lineal, redes, colas, decisiones, inventarios y simulación', 'pro', [
 S('Programación lineal', [
  F('Modelo general', 'Máx (o mín) Z = Σ c_{j} x_{j}   s.a.  Σ a_{ij} x_{j} ≤ b_{i};  x_{j} ≥ 0', 'Z: función objetivo | c_{j}: utilidad o costo por unidad de x_{j} | x_{j}: variables de decisión | a_{ij}: uso del recurso i por unidad de j | b_{i}: disponibilidad del recurso i', 'Excel: Solver, método Simplex LP.'),
  F('Precio sombra', 'y_{i} = \\f{ΔZ}{Δb_{i}}', 'y_{i}: cambio de Z por unidad adicional del recurso i (dentro del rango de factibilidad)'),
 ]),
 S('Redes y proyectos', [
  F('Holgura total (CPM)', 'HT = IL − IP = TL − TP', 'HT: holgura total [días] | IP, TP: inicio y término más próximos | IL, TL: inicio y término más lejanos [días]', 'Ruta crítica: actividades con HT = 0.'),
  F('Tiempo esperado PERT', 't_{e} = \\f{a + 4m + b}{6}   ;   σ^{2} = \\left(\\f{b − a}{6}\\right)^{2}', 't_{e}: duración esperada | a: optimista | m: más probable | b: pesimista | σ²: varianza [días²]'),
  F('Probabilidad de terminar a tiempo', 'Z = \\f{T − Σ t_{e}}{\\r{Σ σ^{2}}}', 'Z: valor normal | T: plazo objetivo [días] | Σ t_{e}, Σ σ²: suma sobre la ruta crítica'),
 ]),
 S('Teoría de colas', [
  F('Cola M/M/1', 'ρ = \\f{λ}{μ}   ;   L = \\f{ρ}{1 − ρ}   ;   L_{q} = \\f{ρ^{2}}{1 − ρ}', 'ρ: utilización (< 1) | λ: tasa de llegadas [clientes/h] | μ: tasa de servicio [clientes/h] | L: clientes en el sistema | L_{q}: clientes en cola'),
  F('Tiempos en M/M/1', 'W = \\f{1}{μ − λ}   ;   W_{q} = \\f{λ}{μ(μ − λ)}', 'W: tiempo en el sistema [h] | W_{q}: tiempo en cola [h]', 'Little: L = λW y L_q = λW_q.'),
  F('Utilización con s servidores', 'ρ = \\f{λ}{s · μ}', 'ρ: utilización por servidor | s: número de servidores', 'Requisito de estabilidad: ρ < 1.'),
 ]),
 S('Decisiones, inventarios y simulación', [
  F('Valor esperado', 'VE_{k} = Σ p_{j} · v_{kj}', 'VE_{k}: valor esperado de la alternativa k | p_{j}: probabilidad del estado j | v_{kj}: resultado de k en el estado j'),
  F('Valor esperado de la información perfecta', 'VEIP = VE_{c/IP} − VE_{máx}', 'VE_{c/IP}: valor esperado eligiendo lo mejor en cada estado | VE_{máx}: mejor valor esperado sin información'),
  F('Modelo del vendedor de periódicos', 'P(D ≤ Q^{*}) = \\f{C_{u}}{C_{u} + C_{o}}', 'Q^{*}: cantidad óptima | C_{u}: costo de faltar una unidad (utilidad perdida) [Q] | C_{o}: costo de sobrar una unidad [Q]'),
  F('Estado estable de Markov', 'π = π · P   ;   Σ π_{i} = 1', 'π: vector de probabilidades de largo plazo | P: matriz de transición'),
  F('Réplicas de simulación', 'n = \\left(\\f{Z · s}{E}\\right)^{2}', 'n: réplicas necesarias | Z: valor normal | s: desviación de la salida en réplicas piloto | E: precisión deseada', 'Excel: =ALEATORIO(); inversa: x = −ln(1−r)/λ para exponencial.'),
 ]),
]),
]
