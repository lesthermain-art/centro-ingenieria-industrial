# Guías de bolsillo · libros 1 a 7
# Marcado de fórmulas: x_{i} subíndice, x^{2} superíndice, \f{num}{den} fracción, \r{x} raíz.
# «Donde»: entradas separadas por « | », cada una «símbolo: descripción [unidad]».
from comunes import F, S, L, C

LIBROS_A = [
L('1', 'b01', 'Solucionario del ingeniero industrial', 'Gestión, planilla, finanzas, producción, seguridad y logística · Guatemala', 'fin', [
 S('Planilla y prestaciones (Guatemala)', [
  F('Cuota patronal', 'C_{pat} = 0.1267 · S',
    'C_{pat}: cuota patronal mensual (IGSS 10.67 % + IRTRA 1 % + INTECAP 1 %) [Q/mes] | S: salario ordinario del mes, sin bonificación incentivo [Q/mes]',
    'La bonificación incentivo de Q250 (Decreto 37-2001) no cotiza.'),
  F('Cuota laboral IGSS', 'C_{lab} = 0.0483 · S',
    'C_{lab}: cuota que se descuenta al trabajador [Q/mes] | S: salario ordinario del mes [Q/mes]'),
  F('Aguinaldo o Bono 14 proporcional', 'P = S_{p} · \\f{d}{365}',
    'P: aguinaldo (dic-nov, Decreto 76-78) o Bono 14 (jul-jun, Decreto 42-92) proporcional [Q] | S_{p}: salario ordinario promedio del período [Q/mes] | d: días laborados en el período [días]',
    'Cada uno equivale a un salario completo por año trabajado.'),
  F('Indemnización por tiempo de servicio', 'I = S_{6} · \\left(1 + \\f{1}{12} + \\f{1}{12}\\right) · \\f{D}{365}',
    'I: indemnización (art. 82 del Código de Trabajo) [Q] | S_{6}: salario promedio de los últimos 6 meses [Q/mes] | D: días de la relación laboral [días]',
    'Un salario por año, más 1/12 por aguinaldo y 1/12 por Bono 14 (art. 4 Decreto 42-92 y art. 9 Decreto 76-78).'),
  F('Vacaciones pendientes', 'V = \\f{S}{30} · d_{v}',
    'V: pago de vacaciones no gozadas [Q] | S: salario mensual ordinario [Q/mes] | d_{v}: días de vacaciones pendientes (15 días hábiles por año, art. 130 CT) [días]'),
  F('Horas extra', 'HE = \\f{S}{30 · h_{j}} · 1.5 · h_{e}',
    'HE: pago por horas extraordinarias [Q] | S: salario mensual ordinario [Q/mes] | h_{j}: horas de la jornada diaria (diurna 8, mixta 7, nocturna 6) [h/día] | h_{e}: horas extra laboradas [h]',
    'Recargo mínimo de 50 % (art. 121 CT).'),
  F('ISR del asalariado (anual)', 'RI = Y − DP − IGSS − IVA_{pl}   ;   ISR = 0.05·RI  si RI ≤ 300 000;  15 000 + 0.07·(RI − 300 000)  si RI > 300 000',
    'RI: renta imponible [Q/año] | Y: ingresos gravados del año [Q/año] | DP: deducción personal (Q48 000 + Q3 024 extraordinaria en 2026) [Q/año] | IGSS: cuotas laborales pagadas [Q/año] | IVA_{pl}: IVA de la planilla de facturas, hasta Q12 000 [Q/año] | ISR: impuesto anual [Q/año]'),
 ]),
 S('Contabilidad y finanzas', [
  F('Liquidez corriente', 'LC = \\f{AC}{PC}', 'LC: razón corriente [veces] | AC: activo corriente [Q] | PC: pasivo corriente [Q]', 'Valor guía: 1.5 a 2.0.'),
  F('Prueba ácida', 'PA = \\f{AC − Inv}{PC}', 'PA: razón de liquidez inmediata [veces] | AC: activo corriente [Q] | Inv: inventarios [Q] | PC: pasivo corriente [Q]', 'Criterio: PA ≥ 1.0.'),
  F('Endeudamiento', 'E = \\f{PT}{AT} · 100', 'E: proporción del activo financiada con deuda [%] | PT: pasivo total [Q] | AT: activo total [Q]', 'Valor guía: 40 % a 60 %.'),
  F('Rentabilidad sobre patrimonio', 'ROE = \\f{UN}{PAT} · 100', 'ROE: rendimiento del capital propio [%] | UN: utilidad neta del año [Q] | PAT: patrimonio promedio [Q]', 'Debe superar la TMAR del inversionista.'),
  F('Punto de equilibrio', 'Q_{e} = \\f{CF}{P − CV_{u}}', 'Q_{e}: unidades de equilibrio [u] | CF: costos fijos del período [Q] | P: precio de venta unitario sin IVA [Q/u] | CV_{u}: costo variable unitario [Q/u]'),
  F('Valor futuro con interés compuesto', 'F = P · (1 + i)^{n}', 'F: valor futuro [Q] | P: valor presente [Q] | i: tasa de interés por período [decimal] | n: número de períodos'),
 ]),
 S('Producción, calidad y logística', [
  F('Productividad parcial', 'Pr = \\f{Producción}{Recurso empleado}', 'Pr: productividad [u/h-h, u/kWh, u/Q] | Producción: unidades buenas producidas [u] | Recurso empleado: horas-hombre, energía o costo usados [h-h, kWh, Q]'),
  F('Eficiencia general de los equipos', 'OEE = D · R · C', 'OEE: eficiencia general [%] | D: disponibilidad = tiempo operativo / tiempo planificado [%] | R: rendimiento = (tiempo ciclo ideal × piezas) / tiempo operativo [%] | C: calidad = piezas buenas / piezas totales [%]', 'Clase mundial ≥ 85 %.'),
  F('Tiempo estándar', 'TE = TO · \\f{V}{100} · (1 + S)', 'TE: tiempo estándar [min] | TO: tiempo observado promedio [min] | V: valoración del ritmo [%] | S: suplementos [decimal]'),
  F('Lote económico', 'EOQ = \\r{\\f{2 · D · S}{H}}', 'EOQ: cantidad económica de pedido [u] | D: demanda anual [u/año] | S: costo por pedido [Q/pedido] | H: costo anual de mantener una unidad [Q/u·año]'),
  F('Punto de reorden', 'ROP = d · L + SS', 'ROP: nivel de inventario que dispara el pedido [u] | d: demanda diaria promedio [u/día] | L: tiempo de entrega [días] | SS: stock de seguridad [u]'),
  F('Índice de frecuencia de accidentes', 'IF = \\f{N · 10^{6}}{HHT}', 'IF: accidentes por millón de horas trabajadas | N: accidentes con baja en el período | HHT: horas-hombre trabajadas en el período [h]'),
 ]),
]),

L('2', 'b02', 'Física e ingeniería aplicada', 'Mecánica, fluidos, calor, electricidad, materiales y máquinas con aplicación en planta', 'fis', [
 S('Mecánica y máquinas', [
  F('Segunda ley de Newton', 'F = m · a', 'F: fuerza neta [N] | m: masa [kg] | a: aceleración [m/s²]', 'Aplicación: arranque de bandas, montacargas, frenado de carros.'),
  F('Trabajo y potencia', 'W = F · d · cos θ   ;   P = \\f{W}{t}', 'W: trabajo [J] | F: fuerza aplicada [N] | d: desplazamiento [m] | θ: ángulo entre fuerza y desplazamiento [°] | P: potencia [W] | t: tiempo [s]'),
  F('Energía cinética y potencial', 'E_{c} = \\f{1}{2} m v^{2}   ;   E_{p} = m g h', 'E_{c}: energía cinética [J] | E_{p}: energía potencial [J] | m: masa [kg] | v: velocidad [m/s] | g: gravedad 9.81 [m/s²] | h: altura [m]'),
  F('Potencia en un eje', 'P = \\f{T · n}{9 550}', 'P: potencia mecánica [kW] | T: par o torque [N·m] | n: velocidad de giro [rpm]'),
  F('Relación de transmisión', 'i = \\f{n_{1}}{n_{2}} = \\f{D_{2}}{D_{1}} = \\f{Z_{2}}{Z_{1}}', 'i: relación de transmisión | n_{1}, n_{2}: velocidades del eje motriz y conducido [rpm] | D_{1}, D_{2}: diámetros de poleas [mm] | Z_{1}, Z_{2}: número de dientes'),
  F('Velocidad tangencial', 'v = \\f{π · D · n}{60}', 'v: velocidad periférica [m/s] | D: diámetro [m] | n: velocidad de giro [rpm]', 'Aplicación: velocidad de banda, de corte o de esmeril.'),
  F('Fricción', 'F_{r} = μ · N', 'F_{r}: fuerza de rozamiento [N] | μ: coeficiente de fricción (acero-acero 0.15-0.6, caucho-concreto 0.6-0.85) | N: fuerza normal [N]'),
 ]),
 S('Fluidos', [
  F('Presión hidrostática', 'p = ρ · g · h', 'p: presión manométrica [Pa] | ρ: densidad (agua 1 000) [kg/m³] | g: gravedad [m/s²] | h: profundidad [m]', '10 m de agua ≈ 98.1 kPa ≈ 14.2 psi.'),
  F('Continuidad', 'Q = A · v = A_{1}v_{1} = A_{2}v_{2}', 'Q: caudal [m³/s] | A: área de la sección [m²] | v: velocidad media [m/s]'),
  F('Bernoulli con pérdidas', '\\f{p_{1}}{ρg} + \\f{v_{1}^{2}}{2g} + z_{1} + H_{b} = \\f{p_{2}}{ρg} + \\f{v_{2}^{2}}{2g} + z_{2} + h_{f}', 'p: presión [Pa] | v: velocidad [m/s] | z: cota [m] | H_{b}: carga añadida por la bomba [m] | h_{f}: pérdidas por fricción y accesorios [m] | ρ: densidad [kg/m³] | g: gravedad [m/s²]'),
  F('Número de Reynolds', 'Re = \\f{ρ · v · D}{μ}', 'Re: número de Reynolds | ρ: densidad [kg/m³] | v: velocidad [m/s] | D: diámetro interior [m] | μ: viscosidad dinámica (agua 20 °C 0.001) [Pa·s]', 'Laminar < 2 300; turbulento > 4 000.'),
  F('Darcy-Weisbach', 'h_{f} = f · \\f{L}{D} · \\f{v^{2}}{2g}', 'h_{f}: pérdida de carga [m] | f: factor de fricción (Moody o Colebrook) | L: longitud de tubería [m] | D: diámetro interior [m] | v: velocidad [m/s] | g: gravedad [m/s²]'),
  F('Potencia hidráulica de una bomba', 'P = \\f{ρ · g · Q · H}{η}', 'P: potencia al eje [W] | ρ: densidad [kg/m³] | g: gravedad [m/s²] | Q: caudal [m³/s] | H: carga dinámica total [m] | η: eficiencia de la bomba [decimal]'),
 ]),
 S('Calor y termodinámica', [
  F('Calor sensible', 'Q = m · c · ΔT', 'Q: calor [kJ] | m: masa [kg] | c: calor específico (agua 4.186, acero 0.49) [kJ/kg·K] | ΔT: cambio de temperatura [K]'),
  F('Conducción (Fourier)', 'q = \\f{k · A · ΔT}{e}', 'q: flujo de calor [W] | k: conductividad (lana mineral 0.04, ladrillo 0.7, acero 50) [W/m·K] | A: área [m²] | ΔT: diferencia de temperatura [K] | e: espesor [m]'),
  F('Convección y radiación', 'q_{c} = h · A · ΔT   ;   q_{r} = ε · σ · A · (T_{s}^{4} − T_{a}^{4})', 'q_{c}, q_{r}: calor por convección y radiación [W] | h: coeficiente de convección (aire libre 5-25) [W/m²·K] | ε: emisividad | σ: 5.67×10⁻⁸ [W/m²·K⁴] | T_{s}, T_{a}: temperatura de superficie y ambiente [K]'),
  F('Dilatación lineal', 'ΔL = α · L_{0} · ΔT', 'ΔL: alargamiento [m] | α: coeficiente (acero 12×10⁻⁶, aluminio 23×10⁻⁶) [1/K] | L_{0}: longitud inicial [m] | ΔT: cambio de temperatura [K]', 'Aplicación: juntas de dilatación en tuberías de vapor.'),
  F('Gas ideal', 'p · V = n · R · T', 'p: presión absoluta [Pa] | V: volumen [m³] | n: cantidad de sustancia [mol] | R: 8.314 [J/mol·K] | T: temperatura absoluta [K]'),
  F('Eficiencia de Carnot y COP', 'η_{C} = 1 − \\f{T_{f}}{T_{c}}   ;   COP = \\f{Q_{f}}{W}', 'η_{C}: eficiencia máxima de una máquina térmica | T_{f}, T_{c}: temperaturas absolutas del foco frío y caliente [K] | COP: coeficiente de desempeño de un refrigerador | Q_{f}: calor extraído [kJ] | W: trabajo consumido [kJ]'),
 ]),
 S('Electricidad y materiales', [
  F('Ley de Ohm y potencia', 'V = I · R   ;   P = V · I = I^{2}R', 'V: tensión [V] | I: corriente [A] | R: resistencia [Ω] | P: potencia [W]'),
  F('Resistencia de un conductor', 'R = \\f{ρ · L}{A}', 'R: resistencia [Ω] | ρ: resistividad (cobre 0.0172 a 20 °C; 0.0209 a 75 °C) [Ω·mm²/m] | L: longitud [m] | A: sección [mm²]'),
  F('Resistencias en serie y en paralelo', 'R_{s} = ΣR_{i}   ;   \\f{1}{R_{p}} = Σ\\f{1}{R_{i}}', 'R_{s}: resistencia equivalente en serie [Ω] | R_{p}: equivalente en paralelo [Ω] | R_{i}: cada resistencia [Ω]'),
  F('Esfuerzo y deformación', 'σ = \\f{F}{A}   ;   ε = \\f{ΔL}{L}   ;   E = \\f{σ}{ε}', 'σ: esfuerzo normal [MPa] | F: carga axial [N] | A: área [mm²] | ε: deformación unitaria | ΔL: alargamiento [mm] | L: longitud [mm] | E: módulo de elasticidad (acero 200 000) [MPa]'),
  F('Factor de seguridad', 'FS = \\f{σ_{y}}{σ_{trabajo}}', 'FS: factor de seguridad | σ_{y}: esfuerzo de fluencia (A36: 250) [MPa] | σ_{trabajo}: esfuerzo actuante [MPa]', 'Valor guía: 1.5 a 3 según la incertidumbre de la carga.'),
  F('Flecha de viga simplemente apoyada', 'δ = \\f{P · L^{3}}{48 · E · I}', 'δ: deflexión al centro [mm] | P: carga puntual al centro [N] | L: claro [mm] | E: módulo de elasticidad [MPa] | I: momento de inercia [mm⁴]', 'Criterio usual: δ ≤ L/360.'),
 ]),
]),

L('3', 'b03', 'Energía eléctrica industrial', 'Tarifas, conductores, protecciones, tierra, motores, factor de potencia y solar · Guatemala', 'ene', [
 S('Potencia y corriente', [
  F('Potencia activa trifásica', 'P = \\r{3} · V_{L} · I · FP', 'P: potencia activa [W] | V_{L}: tensión de línea [V] | I: corriente de línea [A] | FP: factor de potencia (cos φ)'),
  F('Triángulo de potencias', 'S = \\r{P^{2} + Q^{2}}   ;   FP = \\f{P}{S}', 'S: potencia aparente [kVA] | P: potencia activa [kW] | Q: potencia reactiva [kVAR] | FP: factor de potencia'),
  F('Corriente de un motor trifásico', 'I = \\f{P_{hp} · 746}{\\r{3} · V · η · FP}', 'I: corriente a plena carga [A] | P_{hp}: potencia de placa [hp] | V: tensión de línea [V] | η: eficiencia [decimal] | FP: factor de potencia'),
  F('Demanda máxima', 'D_{máx} = Σ P_{inst} · FD', 'D_{máx}: demanda máxima esperada [kW] | P_{inst}: potencia instalada por grupo de cargas [kW] | FD: factor de demanda del grupo (alumbrado 1.0, tomas 0.5, motores 0.7-0.8)'),
  F('Capacidad del transformador', 'S_{T} = \\f{D_{máx}}{FP} · (1 + r)', 'S_{T}: capacidad requerida [kVA] | D_{máx}: demanda máxima [kW] | FP: factor de potencia | r: reserva para crecimiento (20 % a 25 %) [decimal]', 'Elegir el tamaño comercial inmediato superior.'),
 ]),
 S('Conductores y protecciones', [
  F('Corriente de diseño del circuito de un motor', 'I_{d} = 1.25 · I_{pc}', 'I_{d}: corriente para elegir el conductor [A] | I_{pc}: corriente a plena carga del motor (tabla NEC 430.250) [A]'),
  F('Caída de tensión trifásica', 'ΔV = \\r{3} · I · L · (R cos φ + X sen φ)   ;   ΔV_{%} = \\f{ΔV}{V_{L}} · 100', 'ΔV: caída de tensión [V] | I: corriente [A] | L: longitud del circuito [km] | R, X: resistencia y reactancia del conductor [Ω/km] | φ: ángulo del factor de potencia | V_{L}: tensión de línea [V]', 'Criterio: ≤ 3 % en el alimentador o el derivado y ≤ 5 % en total.'),
  F('Caída de tensión monofásica', 'ΔV = 2 · I · L · R', 'ΔV: caída de tensión [V] | I: corriente [A] | L: longitud de un sentido [km] | R: resistencia del conductor [Ω/km]'),
  F('Corriente de cortocircuito en el secundario', 'I_{cc} = \\f{S_{T} · 1 000}{\\r{3} · V_{L} · Z_{%}/100}', 'I_{cc}: corriente de falla trifásica [A] | S_{T}: potencia del transformador [kVA] | V_{L}: tensión secundaria de línea [V] | Z_{%}: impedancia del transformador (placa, 4 % a 6 %) [%]', 'La capacidad interruptiva de los breakers debe superar I_cc.'),
  F('Regulación de tensión (NTSD)', 'ΔV_{%} = \\f{V_{medida} − V_{nominal}}{V_{nominal}} · 100', 'ΔV_{%}: desviación de tensión [%] | V_{medida}: tensión registrada [V] | V_{nominal}: tensión nominal [V]', 'Tolerancia NTSD en BT: ±8 % urbano, ±10 % rural.'),
 ]),
 S('Factor de potencia, tierra y energía', [
  F('Banco de capacitores', 'Q_{c} = P · (tan φ_{1} − tan φ_{2})', 'Q_{c}: potencia reactiva a instalar [kVAR] | P: potencia activa [kW] | φ_{1}: ángulo con el FP actual | φ_{2}: ángulo con el FP deseado', 'NTSD: FP ≥ 0.90 (usuarios de más de 11 kW); ≥ 0.85 hasta 11 kW. Cada centésima por debajo recarga 3 % del cargo de distribución.'),
  F('Resistencia de una varilla de tierra (Dwight)', 'R = \\f{ρ}{2π L} · \\left[ln\\f{4L}{a} − 1\\right]', 'R: resistencia a tierra [Ω] | ρ: resistividad del suelo [Ω·m] | L: longitud enterrada de la varilla [m] | a: radio de la varilla [m]', 'Criterio NEC 250.53: un electrodo ≤ 25 Ω o agregar otro.'),
  F('Energía consumida', 'E = P · h · FC', 'E: energía [kWh/período] | P: potencia [kW] | h: horas de operación [h] | FC: factor de carga [decimal]'),
  F('Número de paneles solares', 'N = \\f{E_{d}}{HSP · P_{p} · PR}', 'N: paneles requeridos | E_{d}: energía diaria a cubrir [kWh/día] | HSP: horas sol pico (Guatemala 4.5-5.5) [h/día] | P_{p}: potencia de un panel [kW] | PR: rendimiento global del sistema (0.75-0.80)'),
  F('Alumbrado por el método de lúmenes', 'N = \\f{E · A}{Φ · CU · FM}', 'N: número de luminarias | E: iluminancia requerida [lux] | A: área del local [m²] | Φ: flujo de cada luminaria [lm] | CU: coeficiente de utilización | FM: factor de mantenimiento (0.7-0.8)'),
  F('Arranque estrella-triángulo', 'I_{Y} = \\f{I_{Δ}}{3}   ;   T_{Y} = \\f{T_{Δ}}{3}', 'I_{Y}, T_{Y}: corriente y par de arranque en estrella | I_{Δ}, T_{Δ}: corriente y par de arranque directo en triángulo'),
 ]),
]),

L('4', 'b04', 'Diseño de plantas industriales', 'Localización, distribución, almacenes, naves, servicios y evacuación', 'pla', [
 S('Localización', [
  F('Centro de gravedad', 'X = \\f{Σ x_{i} · V_{i}}{Σ V_{i}}   ;   Y = \\f{Σ y_{i} · V_{i}}{Σ V_{i}}', 'X, Y: coordenadas óptimas de la planta [km] | x_{i}, y_{i}: coordenadas de cada cliente o proveedor [km] | V_{i}: volumen o costo de transporte con cada punto [t/año]'),
  F('Factores ponderados', 'P_{j} = Σ w_{i} · c_{ij}', 'P_{j}: puntaje del sitio j | w_{i}: peso del factor i (suma 1.0) | c_{ij}: calificación del sitio j en el factor i (escala 1-10)', 'Se elige el sitio de mayor puntaje.'),
  F('Carga-distancia', 'LD = Σ l_{ij} · d_{ij}', 'LD: carga-distancia total [t·km] | l_{ij}: carga o viajes entre áreas i y j [t] | d_{ij}: distancia entre áreas [m o km]', 'Se busca la distribución con menor LD.'),
 ]),
 S('Distribución en planta (Guerchet)', [
  F('Superficie de gravitación', 'S_{g} = S_{s} · N', 'S_{g}: superficie para el operario y material en espera [m²] | S_{s}: superficie estática (proyección del equipo) [m²] | N: lados desde los que se opera el equipo'),
  F('Superficie de evolución', 'S_{e} = (S_{s} + S_{g}) · k   ;   k = \\f{h_{EM}}{2 · h_{EE}}', 'S_{e}: superficie de circulación [m²] | k: coeficiente de evolución | h_{EM}: altura media de los elementos móviles (personas y carros) [m] | h_{EE}: altura media de los elementos estáticos [m]'),
  F('Superficie total', 'S_{T} = n · (S_{s} + S_{g} + S_{e})', 'S_{T}: superficie total del grupo [m²] | n: número de equipos iguales'),
 ]),
 S('Almacenes, servicios y evacuación', [
  F('Posiciones de rack', 'N_{p} = \\f{I_{máx}}{u_{p}}', 'N_{p}: posiciones de tarima requeridas | I_{máx}: inventario máximo [u] | u_{p}: unidades por tarima [u/tarima]', 'Sumar 10 % a 15 % de holgura de ubicaciones.'),
  F('Número de andenes', 'N_{a} = \\f{C_{h} · t_{c}}{60 · η}', 'N_{a}: andenes de carga | C_{h}: camiones en la hora pico [camiones/h] | t_{c}: tiempo de carga o descarga por camión [min] | η: utilización aceptable (0.7-0.85)'),
  F('Ventilación por renovaciones', 'Q = \\f{V · ACH}{60}', 'Q: caudal de aire [m³/min] | V: volumen del local [m³] | ACH: renovaciones por hora (nave general 4-10, soldadura 15-20) [1/h]'),
  F('Escorrentía pluvial (método racional)', 'Q = \\f{C · I · A}{360}', 'Q: caudal pico [m³/s] | C: coeficiente de escorrentía (lámina 0.95, concreto 0.9, grama 0.3) | I: intensidad de lluvia [mm/h] | A: área drenada [ha]'),
  F('Carga de ocupantes', 'O = \\f{A}{f}', 'O: número de ocupantes de diseño | A: área del nivel [m²] | f: factor de ocupación según uso (NRD-2; industrial general 9.3) [m²/persona]'),
  F('Ancho de salidas', 'W = O · k_{s}', 'W: ancho libre total de salidas [mm] | O: ocupantes | k_{s}: factor de capacidad (puertas y rampas 5, escaleras 7.6) [mm/persona]', 'Mínimo de 2 salidas cuando la ocupación lo exige (NRD-2).'),
 ]),
]),

L('5', 'b05', 'Pozos mecánicos y artesanales', 'Demanda, hidrogeología, diseño, bomba, motor, cable y costos · Guatemala', 'ene', [
 S('Demanda y acuífero', [
  F('Caudal medio diario', 'Q_{m} = \\f{P · dot}{86 400}', 'Q_{m}: caudal medio [L/s] | P: población o usuarios servidos [hab] | dot: dotación [L/hab·día]', 'Dotación guía: 100-200 L/hab·día según clima y servicio.'),
  F('Caudal de bombeo', 'Q_{b} = Q_{m} · FMD · \\f{24}{t_{b}}', 'Q_{b}: caudal que debe dar el pozo [L/s] | FMD: factor de máximo diario (1.2-1.5) | t_{b}: horas de bombeo por día [h]'),
  F('Caudal específico', 'q = \\f{Q}{s}', 'q: rendimiento del pozo [L/s·m] | Q: caudal de la prueba [L/s] | s: abatimiento = nivel dinámico − nivel estático [m]'),
  F('Transmisividad (Cooper-Jacob)', 'T = \\f{2.3 · Q}{4π · Δs}', 'T: transmisividad del acuífero [m²/día] | Q: caudal constante de la prueba [m³/día] | Δs: abatimiento por ciclo logarítmico de tiempo [m]'),
 ]),
 S('Diseño del pozo', [
  F('Longitud mínima de rejilla', 'L_{r} = \\f{Q}{A_{a} · v_{e} · 0.5}', 'L_{r}: longitud mínima de rejilla [m] | Q: caudal [m³/s] | A_{a}: área abierta por metro de rejilla [m²/m] | v_{e}: velocidad de entrada máxima 0.03 [m/s] | 0.5: factor de obstrucción por la grava'),
  F('Velocidad de enfriamiento del motor', 'v = \\f{Q}{\\f{π}{4}(D_{c}^{2} − D_{m}^{2})}', 'v: velocidad del agua junto al motor [m/s] | Q: caudal [m³/s] | D_{c}: diámetro interior del ademe o camisa [m] | D_{m}: diámetro del motor [m]', 'Mínimo 0.08 m/s (motor 4") y 0.15 m/s (6" y mayores); si no se alcanza, usar camisa.'),
  F('Desinfección con cloro', 'm = \\f{V · C}{10 · %Cl}', 'm: producto clorado a agregar [kg] | V: volumen de agua en el pozo [m³] | C: concentración objetivo (50-100) [mg/L] | %Cl: cloro activo del producto (HTH 65-70) [%]'),
 ]),
 S('Hidráulica y equipo de bombeo', [
  F('Carga dinámica total', 'CDT = ND + h_{f} + h_{acc} + \\f{p_{d}}{9.81} + Δz', 'CDT: carga dinámica total [m] | ND: nivel dinámico [m] | h_{f}: pérdida en la columna y línea [m] | h_{acc}: pérdidas en accesorios [m] | p_{d}: presión requerida en la descarga [kPa] | Δz: altura del tanque sobre el brocal [m]'),
  F('Hazen-Williams', 'h_{f} = \\f{10.67 · L · Q^{1.852}}{C^{1.852} · D^{4.87}}', 'h_{f}: pérdida por fricción [m] | L: longitud [m] | Q: caudal [m³/s] | C: coeficiente (PVC 150, acero nuevo 120, acero usado 100) | D: diámetro interior [m]'),
  F('Potencia de la bomba', 'P = \\f{Q · CDT}{76 · η}', 'P: potencia al eje [hp] | Q: caudal [L/s] | CDT: carga dinámica total [m] | η: eficiencia de la bomba [decimal]', 'Elegir el motor comercial inmediato superior, con 10 % a 15 % de reserva.'),
  F('Caída de tensión en el cable sumergible', 'ΔV_{%} = \\f{\\r{3} · I · L · R}{V} · 100', 'ΔV_{%}: caída de tensión [%] | I: corriente del motor [A] | L: longitud del cable [km] | R: resistencia del conductor [Ω/km] | V: tensión de línea [V]', 'Criterio: ≤ 5 % hasta el motor.'),
  F('Costo de energía de bombeo', 'C_{E} = \\f{0.746 · P}{η_{m}} · h · t', 'C_{E}: costo de energía [Q/período] | P: potencia al eje [hp] | η_{m}: eficiencia del motor [decimal] | h: horas de bombeo [h/período] | t: tarifa de energía [Q/kWh]'),
 ]),
]),

L('6', 'b06', 'Variadores, tableros y PLC para bombeo', 'Motor a frecuencia variable, leyes de afinidad, PID, golpe de ariete y arranques', 'ene', [
 S('Motor de inducción', [
  F('Velocidad síncrona', 'n_{s} = \\f{120 · f}{p}', 'n_{s}: velocidad síncrona [rpm] | f: frecuencia [Hz] | p: número de polos'),
  F('Deslizamiento', 's = \\f{n_{s} − n}{n_{s}} · 100', 's: deslizamiento [%] | n_{s}: velocidad síncrona [rpm] | n: velocidad real del eje [rpm]', 'Valor guía a plena carga: 2 % a 5 %.'),
  F('Relación V/f constante', '\\f{V}{f} = \\f{V_{n}}{f_{n}}', 'V: tensión de salida del variador [V] | f: frecuencia de salida [Hz] | V_{n}, f_{n}: tensión y frecuencia de placa del motor [V, Hz]', '460 V / 60 Hz = 7.67 V/Hz.'),
  F('Par nominal', 'T_{n} = \\f{9 550 · P}{n}', 'T_{n}: par nominal [N·m] | P: potencia [kW] | n: velocidad nominal [rpm]'),
 ]),
 S('Bomba con variador', [
  F('Leyes de afinidad', '\\f{Q_{2}}{Q_{1}} = \\f{n_{2}}{n_{1}}   ;   \\f{H_{2}}{H_{1}} = \\left(\\f{n_{2}}{n_{1}}\\right)^{2}   ;   \\f{P_{2}}{P_{1}} = \\left(\\f{n_{2}}{n_{1}}\\right)^{3}', 'Q: caudal [L/s] | H: carga [m] | P: potencia [kW] | n: velocidad o frecuencia [rpm o Hz]; 1 condición inicial, 2 condición nueva'),
  F('Frecuencia mínima con carga estática', 'f_{mín} = f_{n} · \\r{\\f{H_{est}}{H_{0}}}', 'f_{mín}: frecuencia a la que la bomba deja de entregar agua [Hz] | f_{n}: frecuencia nominal [Hz] | H_{est}: carga estática del sistema [m] | H_{0}: carga a caudal cero a frecuencia nominal [m]', 'Programar la frecuencia mínima unos Hz por encima de f_mín y respetar el mínimo de enfriamiento del motor sumergible.'),
  F('Ahorro de energía con variador', 'AE = (P_{1} − P_{2}) · h · t', 'AE: ahorro [Q/año] | P_{1}: potencia con válvula o arranque directo [kW] | P_{2}: potencia con variador [kW] | h: horas de operación [h/año] | t: tarifa [Q/kWh]'),
 ]),
 S('Golpe de ariete, tanque y tablero', [
  F('Sobrepresión de Joukowsky', 'ΔH = \\f{a · Δv}{g}', 'ΔH: sobrepresión por cierre rápido [m] | a: celeridad de la onda (acero ≈ 1 000-1 200, PVC ≈ 300-450) [m/s] | Δv: cambio de velocidad [m/s] | g: gravedad [m/s²]'),
  F('Tiempo crítico de cierre', 'T_{c} = \\f{2 · L}{a}', 'T_{c}: tiempo de ida y vuelta de la onda [s] | L: longitud de la tubería [m] | a: celeridad [m/s]', 'Rampas de paro del variador mayores que T_c evitan el golpe.'),
  F('Volumen del tanque de presión', 'V_{T} = \\f{Q · t_{m}}{FA}   ;   FA = \\f{p_{off} − p_{on}}{p_{off} + p_{atm}}', 'V_{T}: volumen total del tanque [L] | Q: caudal de la bomba [L/min] | t_{m}: tiempo mínimo de marcha (≥ 1 min) [min] | FA: factor de aceptación (fracción útil del tanque) | p_{on}, p_{off}: presión manométrica de arranque y de paro [psi] | p_{atm}: presión atmosférica del lugar (14.7 al nivel del mar, ≈ 12.3 en la ciudad de Guatemala) [psi]', 'Verificar además los arranques por hora admitidos por el fabricante del motor.'),
  F('Selección del variador', 'I_{VFD} ≥ 1.1 · I_{n}', 'I_{VFD}: corriente nominal de salida del variador [A] | I_{n}: corriente de placa del motor (sumergible: corriente de factor de servicio) [A]', 'Bomba = par variable (servicio normal); con alimentación monofásica a variador trifásico, aumentar un tamaño.'),
 ]),
]),

L('7', 'b07', 'Mantenimiento industrial', 'Indicadores, confiabilidad, Weibull, rodamientos, vibraciones, aislamiento y costos', 'pla', [
 S('Indicadores', [
  F('Tiempo medio entre fallas', 'MTBF = \\f{TO}{N_{f}}', 'MTBF: tiempo medio entre fallas [h] | TO: tiempo de operación en el período [h] | N_{f}: número de fallas'),
  F('Tiempo medio para reparar', 'MTTR = \\f{Σ t_{r}}{N_{f}}', 'MTTR: tiempo medio de reparación [h] | t_{r}: duración de cada reparación [h] | N_{f}: número de fallas'),
  F('Disponibilidad inherente', 'A = \\f{MTBF}{MTBF + MTTR} · 100', 'A: disponibilidad [%] | MTBF: tiempo medio entre fallas [h] | MTTR: tiempo medio para reparar [h]', 'Equipos críticos: ≥ 95 %.'),
  F('Cumplimiento del preventivo', 'CP = \\f{OT_{ejec}}{OT_{prog}} · 100', 'CP: cumplimiento del programa [%] | OT_{ejec}: órdenes preventivas ejecutadas a tiempo | OT_{prog}: órdenes programadas', 'Meta ≥ 90 %.'),
  F('Backlog', 'B = \\f{HH_{pend}}{HH_{disp}}', 'B: carga atrasada [semanas] | HH_{pend}: horas-hombre de órdenes pendientes [h] | HH_{disp}: horas-hombre disponibles por semana [h/semana]', 'Sano: 2 a 4 semanas.'),
 ]),
 S('Confiabilidad', [
  F('Confiabilidad exponencial', 'R(t) = e^{−λt}   ;   λ = \\f{1}{MTBF}', 'R(t): probabilidad de operar sin falla hasta t | λ: tasa de fallas [fallas/h] | t: tiempo de misión [h]'),
  F('Confiabilidad de Weibull', 'R(t) = e^{−(t/η)^{β}}', 'R(t): confiabilidad | t: tiempo [h] | η: vida característica (63.2 % falla) [h] | β: parámetro de forma (< 1 mortalidad infantil, ≈ 1 aleatorio, > 1 desgaste)'),
  F('Sistemas en serie y en paralelo', 'R_{s} = Π R_{i}   ;   R_{p} = 1 − Π(1 − R_{i})', 'R_{s}: confiabilidad en serie | R_{p}: confiabilidad con redundancia en paralelo | R_{i}: confiabilidad de cada componente'),
  F('Número de prioridad de riesgo (AMEF)', 'NPR = S · O · D', 'NPR: prioridad del modo de falla (1-1 000) | S: severidad (1-10) | O: ocurrencia (1-10) | D: detección (1-10)', 'Actuar primero sobre S ≥ 9 y NPR altos.'),
 ]),
 S('Rodamientos, vibraciones y pruebas', [
  F('Vida nominal de un rodamiento', 'L_{10h} = \\f{10^{6}}{60 · n} · \\left(\\f{C}{P}\\right)^{p}', 'L_{10h}: vida con 90 % de confiabilidad [h] | n: velocidad [rpm] | C: capacidad dinámica [kN] | P: carga equivalente [kN] | p: 3 (bolas) o 10/3 (rodillos)'),
  F('Cantidad de grasa de reengrase', 'G = 0.005 · D · B', 'G: grasa por reengrase [g] | D: diámetro exterior del rodamiento [mm] | B: ancho [mm]'),
  F('Desbalance residual permitido', 'U = \\f{9 549 · G · m}{n}', 'U: desbalance residual [g·mm] | G: grado de balanceo ISO 21940 (G 2.5 motores, G 6.3 ventiladores y bombas) [mm/s] | m: masa del rotor [kg] | n: velocidad [rpm]'),
  F('Índice de polarización', 'IP = \\f{R_{10}}{R_{1}}', 'IP: índice de polarización | R_{10}: resistencia de aislamiento a 10 min [MΩ] | R_{1}: resistencia a 1 min [MΩ]', 'Criterio IEEE 43: IP ≥ 2.0; resistencia mínima R ≥ kV + 1 MΩ (a 40 °C).'),
  F('Severidad de vibración', 'v_{RMS} = \\f{v_{pico}}{\\r{2}}', 'v_{RMS}: velocidad eficaz [mm/s] | v_{pico}: velocidad pico [mm/s]', 'ISO 20816-3, máquina de 15-300 kW en base rígida: < 1.4 bueno, 1.4-2.8 aceptable, 2.8-4.5 alarma, > 4.5 inaceptable (en base flexible: 2.3 / 4.5 / 7.1).'),
 ]),
 S('Costos', [
  F('Costo de una falla', 'C_{f} = C_{MO} + C_{rep} + t_{p} · C_{p}', 'C_{f}: costo total de la falla [Q] | C_{MO}: mano de obra [Q] | C_{rep}: repuestos y servicios [Q] | t_{p}: horas de paro [h] | C_{p}: costo de producción perdida por hora [Q/h]'),
  F('Costo anual equivalente para reemplazo', 'CAE = (I − VR) · \\f{i(1+i)^{n}}{(1+i)^{n} − 1} + VR · i + CO', 'CAE: costo anual equivalente [Q/año] | I: inversión [Q] | VR: valor de rescate [Q] | i: tasa de descuento [decimal] | n: vida [años] | CO: costo de operación y mantenimiento anual [Q/año]', 'Se reemplaza cuando el CAE del equipo nuevo es menor que el costo marginal del actual.'),
 ]),
]),
]
