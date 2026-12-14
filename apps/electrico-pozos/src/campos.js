/* Datos de entrada del proyecto. Cada campo se redacta como instrucción, con unidad y valor guía.
   mod: tipos de proyecto donde aparece (mec = pozo mecánico, art = pozo artesanal, ele = instalación eléctrica).
   opt: opcional; si queda vacío se usa dflt (y la app lo indica). Sin opt, el dato es obligatorio. */
(function (root) {
  'use strict';
  var EP = root.EP;
  var POZOS = ['mec', 'art'], TODOS = ['mec', 'art', 'ele'];
  function N(id, l, u, n, g, o) { var f = { id: id, l: l, u: u, n: n, g: g, t: 'num' }; for (var k in o || {}) f[k] = o[k]; return f; }
  function S(id, l, ops, n, g, o) { var f = { id: id, l: l, u: '', n: n, g: g, t: 'sel', ops: ops }; for (var k in o || {}) f[k] = o[k]; return f; }
  function T(id, l, n, g, o) { var f = { id: id, l: l, u: '', n: n, g: g, t: 'txt' }; for (var k in o || {}) f[k] = o[k]; return f; }

  EP.TIPOS_PROYECTO = [
    { id: 'mec', t: 'Pozo mecánico (perforado, 5 a 300 hp)', ico: 'pozo' },
    { id: 'art', t: 'Pozo artesanal (excavado a mano)', ico: 'artesanal' },
    { id: 'ele', t: 'Instalación eléctrica industrial (sin pozo)', ico: 'rayo' }
  ];
  EP.TRABAJOS = ['Pozo sumergible a tanque (control por nivel)', 'Pozo sumergible a presión constante',
    'Bomba de superficie a presión constante (booster)', 'Rebombeo de tanque a tanque', 'Riego presurizado (goteo o aspersión)',
    'Cárcamo de bombeo a nivel constante', 'Turbina vertical de pozo (motor en superficie)'];
  EP.ARRANQUES = ['Automático (según la potencia, Libro 5)', 'Directo a la línea', 'Arrancador suave', 'Variador de frecuencia'];
  EP.TRANSDUCTORES = ['100 psi', '150 psi', '200 psi', '300 psi'];
  EP.TRANSD_PSI = [100, 150, 200, 300];
  EP.CANAL = ['Tubo EMT visible', 'Tubo PVC cédula 40 (visible o empotrado)', 'Escalerilla (bandeja tipo escalera)', 'Ducto PVC subterráneo'];
  EP.TIPO_CARGA = ['Motor', 'Iluminación', 'Tomacorrientes', 'Resistencia o calefactor', 'Equipo electrónico', 'Otra carga continua'];
  EP.UNI_POT = ['hp', 'kW', 'W'];
  EP.FASES = ['Trifásica', 'Monofásica (fase-fase 240 o 208 V)', 'Monofásica (fase-neutro 120 o 277 V)'];
  EP.ACOMETIDA = ['Subterránea en ducto PVC', 'Aérea en cable (con poste o mufa)'];
  EP.MAT_BANDEJA = ['Acero galvanizado en caliente', 'Aluminio'];

  EP.GRUPOS = [
    { id: 'A', t: 'Datos generales del proyecto', mod: TODOS, img: 'portada', campos: [
      T('nombre', 'Nombre del proyecto', 'Cómo lo identificará en la lista (ej. «Pozo n.º 3 Finca El Rosario»).', 'Pozo Finca El Rosario'),
      T('cliente', 'Cliente o propietario', 'Persona, empresa o municipalidad.', 'Municipalidad de …', { opt: true }),
      S('depto', 'Departamento donde está la obra', EP.DEPTOS, 'Para el informe y la referencia de tarifas.', 'Guatemala', { opt: true }),
      T('lugar', 'Aldea, finca o dirección', 'Referencia del sitio.', 'Aldea …, km …', { opt: true }),
      N('alt', 'Altitud del sitio sobre el nivel del mar', 'm', 'GPS o mapa. Reduce la succión de bombas de superficie y la capacidad del variador sobre 1 000 m.', 1500, { min: 0, max: 4500, opt: true, dflt: 1500 }),
      T('resp', 'Ingeniero responsable', 'Aparece en el informe.', 'Ing. …', { opt: true })
    ] },
    { id: 'B', t: 'Red eléctrica y acometida', mod: TODOS, img: 'transf_poste', campos: [
      S('red', 'Red eléctrica disponible en el sitio', EP.REDES.map(function (r) { return r.t; }), 'Lo que entrega la distribuidora (EEGSA, Energuate u otra) en el punto más cercano; véalo en la placa del transformador o pregúntelo.', EP.REDES[0].t),
      N('Lt', 'Distancia del transformador al tablero principal', 'm', 'Recorrido real de la acometida en baja tensión; si solo hay media tensión, distancia del poste más cercano al sitio del transformador.', 60, { min: 1, max: 5000 }),
      N('Tk', 'Capacidad del transformador existente', 'kVA', 'Placa del transformador o banco (suma de las unidades). Escriba 0 si no existe o no se conoce.', 0, { min: 0, max: 10000, opt: true, dflt: 0 }),
      S('acom', 'Tipo de acometida', EP.ACOMETIDA, 'Subterránea: ducto PVC con cajas de registro. Aérea: cable con mufa y poste.', EP.ACOMETIDA[0], { opt: true, dflt: EP.ACOMETIDA[0] }),
      N('dVa', 'Caída de tensión máxima permitida en la acometida', '%', 'Buena práctica NEC 215.2: 3 % en alimentadores, 5 % en total hasta la carga.', 3, { min: 1, max: 5, opt: true, dflt: 3 }),
      N('Tamb', 'Temperatura ambiente máxima donde pasan los conductores', '°C', 'Corrige la ampacidad (NEC 310.15(B)(1)); costa sur 35–40 °C, altiplano 25–30 °C.', 30, { min: 10, max: 60, opt: true, dflt: 30 }),
      N('FD', 'Factor de demanda de las cargas adicionales', '—', 'Fracción de la carga instalada que trabaja a la vez: 0.6–0.8 en industria; 1.0 si todo trabaja junto.', 0.8, { min: 0.1, max: 1, opt: true, dflt: 1 }),
      N('res', 'Reserva para crecimiento del transformador', '%', 'Guía 20–25 % para ampliaciones futuras.', 20, { min: 0, max: 200, opt: true, dflt: 20 }),
      N('Zt', 'Impedancia del transformador', '%', 'Placa del transformador; guía 2–4 % en transformadores de poste, 5.75 % en subestaciones. Sirve para la corriente de cortocircuito.', 3, { min: 1, max: 15, opt: true, dflt: 3 })
    ] },
    { id: 'C', t: 'Pozo mecánico: acuífero y construcción', mod: ['mec'], img: 'perforadora', campos: [
      N('Q', 'Caudal de diseño que debe dar el pozo', 'L/s', 'Resultado de la demanda (P-01) y no mayor que el caudal seguro de la prueba de bombeo.', 15, { min: 0.05, max: 110 }),
      N('NE', 'Nivel estático de diseño (profundidad del agua en reposo)', 'm', 'Medido desde el brocal; sume el descenso regional esperado en la vida útil.', 105, { min: 0, max: 1000 }),
      N('Cs', 'Caudal específico del pozo', 'L/s/m', 'De la prueba de bombeo: caudal entre abatimiento (B-05).', 1.1, { min: 0.001, max: 100 }),
      N('P', 'Profundidad total del pozo', 'm', 'Profundidad del ademe instalado.', 180, { min: 5, max: 1500 }),
      N('Lr', 'Longitud total de rejilla', 'm', 'Suma de los tramos frente a los acuíferos.', 54, { min: 0, max: 1000 }),
      N('Da', 'Diámetro nominal del ademe', 'in', '6, 8, 10, 12 o 14 in.', 10, { min: 4, max: 30 }),
      N('Lb', 'Profundidad vertical a la que se instala la bomba', 'm', 'Nivel dinámico + 3 a 10 m y por encima de la primera rejilla.', 125, { min: 1, max: 1000 }),
      N('dev', 'Desviación del pozo respecto de la vertical', '°', 'Del registro de verticalidad (E-06); 0 si el pozo es vertical.', 0, { min: 0, max: 30, opt: true, dflt: 0 })
    ] },
    { id: 'D', t: 'Pozo artesanal: excavación y obra sanitaria', mod: ['art'], img: 'pozo_excavado', campos: [
      N('Q', 'Caudal de bombeo', 'L/s', 'Pozo artesanal típico 0.2–2 L/s.', 0.8, { min: 0.05, max: 5 }),
      N('P', 'Profundidad del pozo', 'm', 'Hasta el fondo excavado.', 18, { min: 1, max: 60 }),
      N('D', 'Diámetro interior del pozo', 'm', 'Guía 1.0–1.5 m (espacio para trabajar dentro).', 1.2, { min: 0.6, max: 4 }),
      N('e', 'Espesor del revestimiento', 'm', 'Anillo prefabricado 0.075–0.10 m; mampostería de ladrillo o piedra 0.15–0.25 m.', 0.08, { min: 0.03, max: 0.4, opt: true, dflt: 0.08 }),
      N('ha', 'Altura de cada anillo de concreto', 'm', 'Guía 0.50 m (0.5–1.0 m según el molde).', 0.5, { min: 0.2, max: 2, opt: true, dflt: 0.5 }),
      N('NE', 'Nivel estático (profundidad del agua en reposo)', 'm', 'Medido desde el brocal.', 9, { min: 0, max: 60 }),
      N('sd', 'Abatimiento esperado al bombear', 'm', 'Prueba de vaciado y recuperación (guía 1–4 m).', 2.5, { min: 0, max: 50 }),
      N('Lb', 'Profundidad de la bomba o de la válvula de pie', 'm', '0.5 m sobre el fondo.', 17, { min: 0.5, max: 60 }),
      N('dl', 'Distancia a la letrina, fosa séptica o corral más cercano', 'm', 'OMS y MSPAS: al menos 30 m.', 35, { min: 0, max: 1000 }),
      N('hbr', 'Altura del brocal sobre el terreno', 'm', 'OMS y WEDC: 0.5–1.0 m; 0 si no lleva brocal.', 0.8, { min: 0, max: 2, opt: true, dflt: 0.8 }),
      N('ebr', 'Espesor del brocal', 'm', 'Concreto 0.10–0.15 m; mampostería 0.20 m.', 0.15, { min: 0.05, max: 0.5, opt: true, dflt: 0.15 }),
      N('rl', 'Radio exterior de la losa sanitaria desde el eje del pozo', 'm', 'Al menos 1 m más allá del brocal; 0 sin losa.', 1.8, { min: 0, max: 5, opt: true, dflt: 1.6 }),
      N('el', 'Espesor de la losa', 'm', 'Guía 0.075–0.10 m con malla o varilla.', 0.1, { min: 0.05, max: 0.3, opt: true, dflt: 0.1 }),
      N('Lcan', 'Longitud del canal de drenaje', 'm', 'Canal de concreto hacia un pozo de absorción (0.025 m³/m); 0 si no hay.', 3, { min: 0, max: 100, opt: true, dflt: 0 }),
      N('egr', 'Espesor de la capa de grava del fondo', 'm', 'Filtro de 0.2–0.3 m contra los finos; 0 si no lleva.', 0.3, { min: 0, max: 2, opt: true, dflt: 0 }),
      N('rend', 'Rendimiento de excavación de la cuadrilla', 'm/día', 'Cuadrilla de 3 o 4 personas: 0.5–1.5 m/día según el suelo.', 1, { min: 0.1, max: 5, opt: true, dflt: 1 }),
      N('ccl', 'Dosis de cloro para desinfectar el pozo', 'mg/L', 'OMS: 50 mg/L durante 12 a 24 h al terminar y tras cada reparación.', 50, { min: 1, max: 500, opt: true, dflt: 50 }),
      N('pcl', 'Cloro disponible del producto', '%', 'Hipoclorito de calcio (HTH) 65–70 %; cloro líquido 5–10 %.', 65, { min: 1, max: 100, opt: true, dflt: 65 }),
      N('Qsr', 'Caudal seguro de la prueba de recuperación', 'L/s', 'Resultado de B-06; vacío si aún no se hizo la prueba.', 1.2, { min: 0, max: 10, opt: true, dflt: 0 })
    ] },
    { id: 'E', t: 'Terreno y línea de conducción del pozo (A) al tanque (B)', mod: POZOS, img: 'linea_zanja', campos: [
      N('zA', 'Cota del brocal (punto A)', 'm', 'Altura sobre el nivel del mar (GPS o plano).', 1500, { min: -500, max: 9000 }),
      N('D1', 'Distancia horizontal de A al quiebre del terreno', 'm', 'Punto alto o bajo intermedio; si no hay, la mitad del recorrido.', 200, { min: 0, max: 50000 }),
      N('z1', 'Cota del quiebre intermedio', 'm', 'Cota del terreno en ese punto.', 1515, { min: -500, max: 9000 }),
      N('D2', 'Distancia horizontal del quiebre a B', 'm', 'Hasta el tanque o punto de entrega.', 250, { min: 0.01, max: 50000 }),
      N('zB', 'Cota de llegada (rebalse del tanque, punto B)', 'm', 'Incluya la altura de la torre si el tanque es elevado.', 1530, { min: -500, max: 9000 }),
      N('PB', 'Presión requerida a la llegada en B', 'm', '0 si descarga libre al tanque; 14–28 m (20–40 psi) si entrega a una red.', 0, { min: 0, max: 300, opt: true, dflt: 0 }),
      S('matl', 'Material de la línea de conducción', EP.TUBO.mats, 'PVC SDR 26 es el más común; acero en pasos expuestos o de alta presión.', EP.TUBO.mats[1])
    ] },
    { id: 'F', t: 'Accesorios hidráulicos (pérdidas menores)', mod: POZOS, img: 'cabezal_foto', campos: [
      N('nck', 'Cantidad de válvulas check (retención)', 'n.º', 'K = 2.5 c/u. Incluya la de la bomba y la del cabezal.', 2, { min: 0, max: 50, int: true, opt: true, dflt: 2 }),
      N('ncc', 'Cantidad de codos de 90° en el cabezal', 'n.º', 'K = 0.75 c/u.', 1, { min: 0, max: 50, int: true, opt: true, dflt: 1 }),
      N('nvc', 'Cantidad de válvulas de compuerta en el cabezal', 'n.º', 'K = 0.2 c/u abierta (mariposa: cuente 2).', 1, { min: 0, max: 50, int: true, opt: true, dflt: 1 }),
      N('nmd', 'Cantidad de medidores de caudal', 'n.º', 'K = 5 c/u (hélice o turbina; electromagnético: 0).', 1, { min: 0, max: 10, int: true, opt: true, dflt: 1 }),
      N('n90', 'Cantidad de codos de 90° en la línea', 'n.º', 'K = 0.75 c/u; radio largo: cuente la mitad.', 2, { min: 0, max: 200, int: true, opt: true, dflt: 2 }),
      N('n45', 'Cantidad de codos de 45° y curvas en la línea', 'n.º', 'K = 0.35 c/u.', 4, { min: 0, max: 500, int: true, opt: true, dflt: 4 }),
      N('nte', 'Cantidad de tees en la línea (paso directo)', 'n.º', 'K = 0.4 c/u; si sale por la derivación cuente 4.', 1, { min: 0, max: 200, int: true, opt: true, dflt: 1 }),
      N('nvl', 'Cantidad de válvulas de compuerta en la línea', 'n.º', 'K = 0.2 c/u abierta.', 1, { min: 0, max: 200, int: true, opt: true, dflt: 1 }),
      N('nsal', 'Salida libre al tanque (1 = sí, 0 = entrega a presión)', 'n.º', 'K = 1.0 por la salida libre.', 1, { min: 0, max: 1, int: true, opt: true, dflt: 1 }),
      N('fK', 'Factor de ajuste de los coeficientes K', '—', '1.0 bridados de 3 a 8 in; 1.3 roscados ≤ 2 in; 0.8 de 10 in o más.', 1, { min: 0.3, max: 3, opt: true, dflt: 1 })
    ] },
    { id: 'G', t: 'Equipo de bombeo, arranque y variador', mod: POZOS, img: 'equipo_sumergible', campos: [
      N('Lh', 'Tramo horizontal del brocal al tablero', 'm', 'Recorrido del cable sumergible en ducto.', 15, { min: 0, max: 2000 }),
      N('eb', 'Eficiencia de la bomba', '%', 'Catálogo: 70–80 % en pozos mecánicos; 45–65 % en bombas pequeñas.', 74, { min: 20, max: 92 }),
      N('em', 'Eficiencia del motor', '%', 'Sumergibles grandes 84–88 %; pequeños 70–80 %.', 85, { min: 40, max: 98 }),
      S('arrq', 'Tipo de arranque que desea', EP.ARRANQUES, 'Automático aplica la regla del Libro 5: directo ≤ 7.5 hp; arrancador suave ≤ 25 hp; variador o arrancador suave arriba.', EP.ARRANQUES[0], { opt: true, dflt: EP.ARRANQUES[0] }),
      S('trab', 'Qué debe hacer la bomba', EP.TRABAJOS, 'Define si el variador trabaja con lazo PID (presión o nivel constante) o a velocidad fija.', EP.TRABAJOS[0], { opt: true, dflt: EP.TRABAJOS[0] }),
      N('Pc', 'Presión que debe mantener el PID (consigna)', 'psi', 'Solo con presión constante: 40–60 psi casa o edificio; 30–45 psi goteo. 0 si llena un tanque.', 50, { min: 0, max: 1000, opt: true, dflt: 0 }),
      S('trx', 'Rango del transductor de presión (4–20 mA)', EP.TRANSDUCTORES, 'La consigna debe quedar entre el 30 % y el 80 % del rango.', EP.TRANSDUCTORES[0], { opt: true, dflt: EP.TRANSDUCTORES[0] }),
      S('marca', 'Marca del variador que va a programar', null, 'Si su marca no está, elija «Otra marca»: recibirá cada función con su valor universal.', 'Powtran PI500 / PI150 (Ket Plus)', { opt: true, dflt: 'Powtran PI500 / PI150 (Ket Plus)', opsFuente: 'MARCAS' }),
      N('Tab', 'Temperatura máxima dentro del tablero', '°C', 'Hora más caliente con el tablero cerrado (35–45 °C). Sobre 40 °C el variador pierde capacidad.', 40, { min: -10, max: 60, opt: true, dflt: 40 })
    ] },
    { id: 'H', t: 'Operación y energía', mod: TODOS, img: 'medidor_foto', campos: [
      N('hb', 'Horas de trabajo por día', 'h/día', 'Pozo: 16–20 h; artesanal 4–8 h; planta según turnos.', 18, { min: 0.5, max: 24 }),
      N('dm', 'Días de trabajo por mes', 'días', 'Guía 30 para pozos; 22–26 para plantas.', 30, { min: 1, max: 31, opt: true, dflt: 30 }),
      N('tar', 'Costo medio de la energía con todos los cargos', 'Q/kWh', 'Factura total ÷ kWh; guía 1.40–2.00 Q/kWh en baja tensión (2026).', 1.45, { min: 0, max: 20 }),
      N('fp1', 'Factor de potencia actual de la instalación', '—', 'De la factura o del analizador; vacío si es nueva (se toma 0.85).', 0.85, { min: 0.3, max: 1, opt: true, dflt: 0.85 }),
      N('fp2', 'Factor de potencia que desea alcanzar', '—', 'NTSD: mínimo 0.90 sobre 11 kW; recomendado 0.95.', 0.95, { min: 0.8, max: 1, opt: true, dflt: 0.95 })
    ] },
    { id: 'J', t: 'Canalización, escalerilla y recorridos', mod: TODOS, img: 'bandeja_cables', campos: [
      S('canP', 'Canalización del circuito del motor de la bomba (tablero al brocal)', EP.CANAL, 'El tramo horizontal del cable sumergible suele ir en ducto PVC subterráneo.', EP.CANAL[3], { opt: true, dflt: EP.CANAL[3], mod: POZOS }),
      N('Lesc', 'Longitud del recorrido de escalerilla', 'm', 'Tramo común por donde van los cables marcados «escalerilla»; 0 si no hay escalerilla.', 0, { min: 0, max: 5000, opt: true, dflt: 0 }),
      N('cHor', 'Cantidad de curvas horizontales de 90° en la escalerilla', 'n.º', 'Cambios de dirección en planta.', 2, { min: 0, max: 200, int: true, opt: true, dflt: 0 }),
      N('cVer', 'Cantidad de curvas verticales (subidas o bajadas) en la escalerilla', 'n.º', 'Cuente las de 90° interiores y exteriores.', 2, { min: 0, max: 200, int: true, opt: true, dflt: 0 }),
      N('tees', 'Cantidad de tees o derivaciones en la escalerilla', 'n.º', 'Puntos donde la escalerilla se divide.', 1, { min: 0, max: 200, int: true, opt: true, dflt: 0 }),
      N('sSop', 'Separación entre soportes de la escalerilla', 'm', 'Guía 1.5 m (NEMA VE 2: según la carga y la clase); máximo 3 m.', 1.5, { min: 0.5, max: 6, opt: true, dflt: 1.5 }),
      N('hSop', 'Altura de cuelgue de los soportes (techo a escalerilla)', 'm', 'Largo de cada varilla roscada; 0 si va sobre ménsulas de pared.', 1, { min: 0, max: 10, opt: true, dflt: 1 }),
      S('matE', 'Material de la escalerilla', EP.MAT_BANDEJA, 'Galvanizado en caliente en industria; aluminio en ambientes corrosivos o costeros.', EP.MAT_BANDEJA[0], { opt: true, dflt: EP.MAT_BANDEJA[0] }),
      N('sCaja', 'Separación máxima entre cajas de registro en tubería', 'm', 'Buena práctica 30 m en recta; además una caja cada 360° de curvas (NEC 358.26).', 30, { min: 5, max: 100, opt: true, dflt: 30 })
    ] },
    { id: 'K', t: 'Puesta a tierra', mod: TODOS, img: 'varilla_tierra', campos: [
      N('rho', 'Resistividad del terreno', 'Ω·m', 'Medida con el método de Wenner (EL-18). Arcilla húmeda 20–100; arena seca 500–2 000.', 100, { min: 1, max: 20000 }),
      N('nv', 'Cantidad de varillas de tierra en línea', 'n.º', 'Guía 1 a 6; empiece con 3 y suba hasta cumplir la resistencia exigida.', 5, { min: 1, max: 24, int: true }),
      N('Lv', 'Longitud de cada varilla', 'm', '2.44 m (8 ft) o 3.05 m (10 ft).', 2.44, { min: 0.3, max: 6, opt: true, dflt: 2.44 }),
      N('dv', 'Diámetro de la varilla', 'mm', '15.9 mm (5/8 in) o 19.1 mm (3/4 in).', 15.9, { min: 5, max: 30, opt: true, dflt: 15.9 }),
      N('sv', 'Separación entre varillas', 'm', 'Al menos la longitud de la varilla; ideal 2 L.', 5, { min: 0.5, max: 50, opt: true, dflt: 5 }),
      N('Rmax', 'Resistencia máxima que exige el proyecto', 'Ω', 'NTDOID: 25 Ω un electrodo en época seca; 5–10 Ω con electrónica o variadores.', 10, { min: 0.5, max: 100, opt: true, dflt: 25 })
    ] },
    { id: 'M', t: 'Costos de obra, mano de obra e impuestos', mod: TODOS, img: 'ccm_foto', campos: [
      N('mo', 'Mano de obra de la instalación eléctrica', '% materiales', 'Guía 30–40 % del costo de los materiales eléctricos.', 35, { min: 0, max: 200, opt: true, dflt: 0 }),
      N('imp', 'Imprevistos', '%', 'Guía 10 %.', 10, { min: 0, max: 50, opt: true, dflt: 0 }),
      N('iva', 'IVA aplicado al presupuesto', '%', 'Guatemala: 12 %. Escriba 0 si los precios ya lo incluyen.', 12, { min: 0, max: 30, opt: true, dflt: 0 })
    ] }
  ];

  /** Campos de una carga adicional (lista). */
  EP.CAMPOS_CARGA = [
    T('nom', 'Descripción de la carga', 'Ej. «Compresor de 10 hp», «Iluminación de bodega».', 'Compresor de aire'),
    S('tipo', 'Tipo de carga', EP.TIPO_CARGA, 'Los motores se protegen según NEC 430; las demás cargas continuas al 125 %.', EP.TIPO_CARGA[0]),
    N('pot', 'Potencia de cada unidad', '', 'Placa del equipo.', 10, { min: 0.01, max: 100000 }),
    S('up', 'Unidad de la potencia', EP.UNI_POT, 'hp para motores; kW o W para lo demás.', 'hp'),
    N('cant', 'Cantidad de unidades iguales en el mismo circuito', 'n.º', 'Normalmente 1 por circuito.', 1, { min: 1, max: 500, int: true }),
    S('fas', 'Fases del circuito', EP.FASES, 'Motores grandes: trifásica.', EP.FASES[0]),
    N('fp', 'Factor de potencia de la carga', '—', 'Motor 0.80–0.88; LED 0.90–0.95; resistencias 1.0.', 0.85, { min: 0.3, max: 1, opt: true, dflt: 0.85 }),
    N('L', 'Distancia del tablero a la carga', 'm', 'Recorrido real del conductor (no en línea recta).', 40, { min: 1, max: 5000 }),
    S('can', 'Canalización del circuito', EP.CANAL, 'Los circuitos en escalerilla usan cable multiconductor tipo TC.', EP.CANAL[0]),
    N('codos', 'Cantidad de codos de 90° en la tubería del circuito', 'n.º', 'Guía: 2 (bajada y llegada al equipo).', 2, { min: 0, max: 50, int: true, opt: true, dflt: 2 })
  ];
})(typeof window !== 'undefined' ? window : globalThis);
