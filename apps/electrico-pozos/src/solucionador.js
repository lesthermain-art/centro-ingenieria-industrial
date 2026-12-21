/* Solucionador de problemas: herramientas rápidas que se buscan escribiendo el problema con palabras
   comunes («se me cae la tensión», «qué cable le pongo», «cuántas varillas», «golpe de ariete»).
   Cada herramienta pide sus datos, resuelve y muestra la fórmula, la sustitución y el «donde». */
(function (root) {
  'use strict';
  var EP = root.EP, C = EP.COND, G = 9.81;
  function N(id, l, u, n, g, o) { var f = { id: id, l: l, u: u, n: n, g: g, t: 'num' }; for (var k in o || {}) f[k] = o[k]; return f; }
  function S(id, l, ops, n, g) { return { id: id, l: l, u: '', n: n, g: g, t: 'sel', ops: ops }; }
  var FAS = ['Trifásico', 'Monofásico'];
  var CAL = C.cal;
  EP.AREAS_H = ['Eléctrica', 'Pozos e hidráulica', 'Variadores y motores', 'Energía y respaldo'];

  EP.HERR = [
    { id: 'E01', a: 0, t: 'Potencia, corriente y factor de potencia', kw: 'corriente amperios amperaje potencia kva kw kvar factor potencia cuantos amperes consume calcular corriente carga trifasica monofasica',
      para: 'Saber cuántos amperios consume una carga, su potencia aparente y reactiva.', base: 'Trifásico: P = √3 V I FP. Monofásico: P = V I FP. S = P / FP; Q = √(S² − P²).',
      ins: [N('P', 'Potencia activa de la carga', 'kW', 'Placa o medición.', 30), N('V', 'Tensión entre líneas', 'V', '480, 240, 208 o 120.', 480), N('fp', 'Factor de potencia', '—', 'Motor 0.85; resistencias 1.0.', 0.85, { min: 0.1, max: 1 }), S('f', 'Sistema', FAS, 'Fases del circuito.', FAS[0])],
      calc: function (v, s) {
        var k = v.f === 0 ? Math.sqrt(3) : 1, I = v.P * 1000 / (k * v.V * v.fp), S = v.P / v.fp, Q = Math.sqrt(S * S - v.P * v.P);
        s.num('I', 'Corriente de línea', I, 'A', 1, 'I = P / (k V FP)', { P: [v.P * 1000, 'W', 'Potencia activa', 0], k: [k, '—', '√3 trifásico o 1 monofásico', 3], V: [v.V, 'V', 'Tensión', 0], FP: [v.fp, '—', 'Factor de potencia'] }, { big: true });
        s.num('S', 'Potencia aparente', S, 'kVA', 2, 'S = P / FP', { P: [v.P, 'kW', 'Potencia activa'], FP: [v.fp, '—', 'Factor de potencia'] });
        s.num('Q', 'Potencia reactiva', Q, 'kvar', 2, 'Q = √(S² − P²)', { S: [S, 'kVA', 'Potencia aparente'], P: [v.P, 'kW', 'Potencia activa'] });
      } },
    { id: 'E02', a: 0, t: 'Corrección del factor de potencia (banco de capacitores)', kw: 'factor potencia bajo multa recargo penalizacion capacitores banco kvar compensar reactiva eegsa energuate ntsd',
      para: 'Dimensionar el banco de capacitores para evitar el recargo por bajo factor de potencia.', base: 'Q_c = P (tan φ₁ − tan φ₂). NTSD: FP mínimo 0.85 hasta 11 kW y 0.90 arriba.',
      ins: [N('P', 'Potencia activa de demanda', 'kW', 'De la factura o del analizador.', 120), N('f1', 'Factor de potencia actual', '—', 'Factura o medición.', 0.78, { min: 0.3, max: 1 }), N('f2', 'Factor de potencia deseado', '—', 'Recomendado 0.95.', 0.95, { min: 0.8, max: 1 }), N('V', 'Tensión entre líneas', 'V', '480 o 240 V.', 480)],
      calc: function (v, s) {
        var Q = v.P * (Math.tan(Math.acos(v.f1)) - Math.tan(Math.acos(v.f2))), b = EP.next(Q, [2.5, 5, 7.5, 10, 12.5, 15, 20, 25, 30, 40, 50, 60, 75, 100, 125, 150, 200, 250, 300, 400, 500]);
        var I1 = v.P * 1000 / (Math.sqrt(3) * v.V * v.f1), I2 = v.P * 1000 / (Math.sqrt(3) * v.V * v.f2);
        s.num('Q', 'Potencia reactiva a compensar', Q, 'kvar', 2, 'Q_c = P (tan φ_1 − tan φ_2)', { P: [v.P, 'kW', 'Potencia activa'], 'φ_1': ['acos ' + v.f1, '', 'Ángulo con el FP actual'], 'φ_2': ['acos ' + v.f2, '', 'Ángulo con el FP deseado'] }, { big: true });
        s.num('b', 'Banco comercial', b, 'kvar', 1, 'Primer tamaño ≥ Q_c', null, { big: true });
        s.num('Ic', 'Corriente del banco', b * 1000 / (Math.sqrt(3) * v.V), 'A', 1, 'I_c = Q / (√3 V)', { Q: [b * 1000, 'var', 'Banco', 0], V: [v.V, 'V', 'Tensión', 0] });
        s.num('dI', 'Reducción de corriente en la acometida', 100 * (1 - I2 / I1), '%', 1, 'ΔI = 1 − FP_1 / FP_2', { FP_1: [v.f1, '—', 'FP actual'], FP_2: [v.f2, '—', 'FP deseado'] });
        s.chk('FP actual (NTSD)', v.f1 >= (v.P > 11 ? 0.9 : 0.85) ? EP.CUMPLE : EP.NO, 'FP ≥ ' + (v.P > 11 ? '0.90' : '0.85'), 'Instalar el banco.');
        if (v.f1 < 0.9) s.nota('Recargo estimado: 3 % por cada centésima bajo 0.90 → ' + EP.fmt(3 * (0.9 - v.f1) * 100, 0) + ' %.');
      } },
    { id: 'E03', a: 0, t: 'Caída de tensión en un conductor', kw: 'caida tension voltaje baja se cae el voltaje llega bajo distancia larga conductor cable calibre porcentaje motor no arranca',
      para: 'Revisar si un cable existente es suficiente para la distancia y la corriente.', base: 'ΔV % = 100 k I L (R cos φ + X sen φ) / V; k = √3 trifásico, 2 monofásico (NEC Cap. 9, Tabla 9).',
      ins: [N('I', 'Corriente de la carga', 'A', 'Medida o de placa.', 60), N('L', 'Longitud del recorrido (una vía)', 'm', 'Del tablero a la carga.', 120), N('V', 'Tensión del circuito', 'V', '480, 240, 208 o 120.', 480), S('f', 'Sistema', FAS, '', FAS[0]), S('c', 'Calibre del conductor de cobre', CAL, 'El que está instalado o el que piensa usar.', '4 AWG'), N('fp', 'Factor de potencia', '—', '0.85 motores.', 0.85, { min: 0.1, max: 1 })],
      calc: function (v, s) {
        var k = v.f === 0 ? Math.sqrt(3) : 2, R = C.R[v.c], X = C.X[v.c], sn = Math.sin(Math.acos(v.fp));
        var dv = 100 * k * v.I * v.L / 1000 * (R * v.fp + X * sn) / v.V;
        s.num('dv', 'Caída de tensión', dv, '%', 2, 'ΔV = 100 k I L (R cos φ + X sen φ) / V', { k: [k, '—', '√3 o 2', 3], I: [v.I, 'A', 'Corriente'], L: [v.L / 1000, 'km', 'Longitud', 3], R: [R, 'Ω/km', 'Resistencia ' + CAL[v.c], 4], X: [X, 'Ω/km', 'Reactancia', 4], 'cos φ': [v.fp, '—', 'FP'], 'sen φ': [sn, '—', ''], V: [v.V, 'V', 'Tensión', 0] }, { big: true });
        s.num('Vl', 'Tensión que llega a la carga', v.V * (1 - dv / 100), 'V', 1, 'V_c = V (1 − ΔV)', { V: [v.V, 'V', 'Tensión de salida', 0], 'ΔV': [dv / 100, '—', 'Caída', 4] });
        s.num('Lmax', 'Longitud máxima con 3 %', 3 * v.V / (100 * k * v.I * (R * v.fp + X * sn)) * 1000, 'm', 0, 'L_máx = 3 V / (100 k I (R cos φ + X sen φ))', null);
        s.chk('Caída en el circuito', EP.leq(dv, 3, 5 / 3), 'ΔV ≤ 3 % circuito; ≤ 5 % total', 'Calibre mayor o tensión más alta.');
        s.chk('Ampacidad del calibre', C.a75[v.c] >= 1.25 * v.I ? EP.CUMPLE : EP.NO, 'I_75°C ≥ 1.25 I (' + C.a75[v.c] + ' A)', 'Calibre mayor.');
      } },
    { id: 'E04', a: 0, t: '¿Qué calibre de cable le pongo? (ampacidad y caída)', kw: 'que cable calibre conductor seleccionar elegir awg kcmil alimentador circuito ampacidad cuanto aguanta cable grosor numero de cable',
      para: 'Elegir el conductor de cobre que cumple corriente, temperatura, agrupamiento y caída de tensión.', base: 'I_tabla · f_T · f_A ≥ 1.25 I (NEC 310.16, 310.15) y ΔV ≤ límite. En cargas que no son motor, 14, 12 y 10 AWG llevan protección de 15, 20 y 30 A como máximo (NEC 240.4(D)).',
      ins: [N('I', 'Corriente de la carga', 'A', 'Motores: FLC de tabla NEC.', 80), N('L', 'Longitud del recorrido', 'm', 'Una vía.', 90), N('V', 'Tensión', 'V', '', 480), S('f', 'Sistema', FAS, '', FAS[0]), N('T', 'Temperatura ambiente', '°C', '30 °C base.', 35), N('n', 'Conductores portadores en el mismo tubo', 'n.º', '3 en un circuito trifásico.', 3, { int: true }), N('dv', 'Caída máxima permitida', '%', '3 % circuito.', 3), S('tc', 'Tipo de carga', ['General (alumbrado, tomas o equipo)', 'Motor (NEC 430)'], 'En motores no aplica el límite de NEC 240.4(D).', 'General (alumbrado, tomas o equipo)')],
      calc: function (v, s) {
        var k = v.f === 0 ? Math.sqrt(3) : 2, ft = EP.factorTemp75(v.T), fa = EP.factorAgrup(v.n), sel = EP.selCond(1.25 * v.I, v.I, v.L, v.V, k, v.dv, 0.85, ft, fa);
        if (v.tc === 0 && sel.i >= 0) { sel.iA = Math.max(sel.iA, EP.min240D(EP.next(1.25 * v.I, EP.BRK))); sel.i = Math.max(sel.i, sel.iA); }
        s.num('Ic', 'Ampacidad requerida corregida', 1.25 * v.I / (ft * fa), 'A', 1, 'I_tabla ≥ 1.25 I / (f_T f_A)', { I: [v.I, 'A', 'Corriente'], f_T: [ft, '—', 'Factor por temperatura'], f_A: [fa, '—', 'Factor por agrupamiento'] });
        s.txt('cal', 'Calibre que cumple', sel.i >= 0 ? CAL[sel.i] + ' cobre THHN (por ampacidad: ' + CAL[sel.iA] + '; por caída: ' + CAL[sel.iV] + ')' : 'Ninguno hasta 750 kcmil: use conductores en paralelo', 'máx(calibre por ampacidad, calibre por caída)', { big: true });
        if (sel.i >= 0) s.num('dvr', 'Caída con ese calibre', EP.caida(v.I, v.L, v.V, k, sel.i, 0.85), '%', 2, 'ΔV = 100 k I L (R cos φ + X sen φ) / V', null);
        if (sel.i >= 0) s.txt('egc', 'Tierra de equipos sugerida', CAL[EP.egcIdx(EP.next(1.25 * v.I, EP.BRK))] + ' (NEC 250.122 con interruptor de ' + EP.next(1.25 * v.I, EP.BRK) + ' A)', '');
      } },
    { id: 'E05', a: 0, t: 'Llenado de tubería (EMT o PVC)', kw: 'tubo tuberia ducto canalizacion cuantos cables caben llenado conduit emt pvc diametro tubo poliducto',
      para: 'Saber cuántos conductores caben o qué diámetro de tubo usar.', base: 'NEC Cap. 9, Tabla 1: 53 % un conductor, 31 % dos, 40 % tres o más.',
      ins: [N('n1', 'Cantidad de conductores del grupo 1 (fases y neutro)', 'n.º', '', 4, { int: true }), S('c1', 'Calibre del grupo 1', CAL, '', '1/0 AWG'), N('n2', 'Cantidad de conductores del grupo 2 (tierra)', 'n.º', '', 1, { int: true, min: 0 }), S('c2', 'Calibre del grupo 2', CAL, '', '6 AWG'), S('tt', 'Tipo de tubo', ['EMT', 'PVC cédula 40'], '', 'EMT')],
      calc: function (v, s) {
        var A = v.n1 * C.area[v.c1] + v.n2 * C.area[v.c2], n = v.n1 + v.n2, lim = EP.llenadoMax(n), T = v.tt === 0 ? EP.EMT : EP.PVC, k = Math.min(EP.nextIdx(A / (lim / 100), T.area), T.nom.length - 1);
        s.num('A', 'Área total de conductores', A, 'mm²', 1, 'A_c = n_1 a_1 + n_2 a_2', { n_1: [v.n1, '', 'Conductores grupo 1', 0], a_1: [C.area[v.c1], 'mm²', 'Área ' + CAL[v.c1], 1], n_2: [v.n2, '', 'Conductores grupo 2', 0], a_2: [C.area[v.c2], 'mm²', 'Área ' + CAL[v.c2], 1] });
        s.txt('t', 'Tubo mínimo', T.nom[k] + ' (llenado ' + EP.fmt(100 * A / T.area[k], 1) + ' % de ' + lim + ' % permitido)', 'Primer tubo con A_tubo · ' + lim + ' % ≥ A_c', { big: true });
      } },
    { id: 'E06', a: 2, t: 'Protección, conductor y relé térmico de un motor (NEC 430)', kw: 'motor proteccion breaker interruptor flipon guardamotor rele termico sobrecarga disparo se bota el breaker arrancador motor hp nec 430',
      para: 'Elegir el conductor, el interruptor y el ajuste del relé de sobrecarga de un motor.', base: 'NEC 430.250 (FLC), 430.22 (1.25 FLC), 430.52 (protección), 430.32 (sobrecarga), 250.122.',
      ins: [N('hp', 'Potencia del motor', 'hp', 'Placa.', 20), N('V', 'Tensión del motor', 'V', '460, 230 o 208.', 460), S('f', 'Sistema', FAS, '', FAS[0]), S('d', 'Dispositivo de protección', EP.PROT_MOTOR.map(function (x) { return x.t; }), 'Lo usual: interruptor de tiempo inverso.', EP.PROT_MOTOR[0].t), N('fla', 'Corriente de placa (FLA)', 'A', 'Dato de placa.', 26), S('fs', 'Factor de servicio', ['FS ≥ 1.15 (ajuste 125 %)', 'FS = 1.0 (ajuste 115 %)'], '', 'FS ≥ 1.15 (ajuste 125 %)')],
      calc: function (v, s) {
        var flc = EP.flcMotor(v.hp, v.V, v.f === 0 ? 3 : 1), kp = EP.PROT_MOTOR[v.d].k, ic = 1.25 * flc, i = EP.nextIdx(ic, C.a75), oc = EP.next(kp * flc, EP.BRK), ol = (v.fs === 0 ? 1.25 : 1.15) * v.fla;
        s.num('flc', 'Corriente de tabla (FLC)', flc, 'A', 1, 'FLC = NEC 430.250 / 430.248', null);
        s.num('ic', 'Ampacidad mínima del conductor', ic, 'A', 1, 'I_cond = 1.25 · FLC', { FLC: [flc, 'A', 'Corriente de tabla'] });
        s.txt('cal', 'Conductor mínimo (75 °C)', CAL[i] || '—', 'Primer calibre con I_75 ≥ I_cond', { big: true });
        s.num('oc', 'Protección contra cortocircuito', oc, 'A', 0, 'I_n = siguiente normalizado ≥ k · FLC', { k: [kp, '—', '% de la Tabla 430.52'], FLC: [flc, 'A', 'Corriente de tabla'] }, { big: true });
        s.num('ol', 'Ajuste del relé de sobrecarga', ol, 'A', 2, 'I_OL = ' + (v.fs === 0 ? '1.25' : '1.15') + ' · FLA', { FLA: [v.fla, 'A', 'Corriente de placa'] }, { big: true });
        s.txt('egc', 'Tierra del circuito', CAL[EP.egcIdx(oc)], 'NEC 250.122');
        s.chk('Placa frente a tabla', Math.abs(v.fla - flc) / flc <= 0.15 ? EP.CUMPLE : EP.REVISAR, '|FLA − FLC| ≤ 15 %', 'Verificar hp y tensión.');
        s.nota('Si el motor es sumergible, el relé debe ser clase 10 y ajustarse a la corriente de operación medida sin pasar de los amperes máximos (Franklin AIM).');
      } },
    { id: 'E07', a: 0, t: 'Demanda máxima y tamaño del transformador', kw: 'transformador kva tamaño capacidad demanda cuantos kva necesito subestacion carga instalada factor demanda',
      para: 'Elegir el transformador a partir de la carga instalada.', base: 'D = P_inst · FD; S = D / FP; S_dis = S (1 + r) → normalizado.',
      ins: [N('Pi', 'Carga instalada total', 'kW', 'Suma de placas.', 300), N('FD', 'Factor de demanda', '—', '0.5–0.8 industria.', 0.7, { min: 0.05, max: 1 }), N('fp', 'Factor de potencia', '—', '0.9 con capacitores.', 0.9, { min: 0.5, max: 1 }), N('r', 'Reserva', '%', '20–25 %.', 25), N('V', 'Tensión secundaria', 'V', '480 o 208.', 480)],
      calc: function (v, s) {
        var D = v.Pi * v.FD, S = D / v.fp, Sd = S * (1 + v.r / 100), T = EP.next(Sd, EP.TR3);
        s.num('D', 'Demanda máxima', D, 'kW', 1, 'D = P_inst · FD', { P_inst: [v.Pi, 'kW', 'Carga instalada'], FD: [v.FD, '—', 'Factor de demanda'] });
        s.num('S', 'Demanda en kVA', S, 'kVA', 1, 'S = D / FP', { D: [D, 'kW', 'Demanda'], FP: [v.fp, '—', 'Factor de potencia'] });
        s.num('Sd', 'Capacidad de diseño', Sd, 'kVA', 1, 'S_dis = S (1 + r)', { S: [S, 'kVA', 'Demanda'], r: [v.r / 100, '—', 'Reserva'] });
        s.num('T', 'Transformador normalizado', T, 'kVA', 1, 'Primer normalizado ≥ S_dis', null, { big: true });
        s.num('I2', 'Corriente secundaria nominal', T * 1000 / (Math.sqrt(3) * v.V), 'A', 1, 'I_2 = S_T / (√3 V)', { S_T: [T * 1000, 'VA', 'Transformador', 0], V: [v.V, 'V', 'Tensión', 0] });
        s.chk('Carga del transformador', EP.ok(S / T) && S / T <= 0.8 && S / T >= 0.3 ? EP.CUMPLE : EP.REVISAR, '30–80 % de carga', '—');
        if (T >= 225) s.nota('Con 225 kVA o más lo usual es servicio en media tensión con tarifa MTHD.');
      } },
    { id: 'E08', a: 0, t: 'Corriente de cortocircuito', kw: 'cortocircuito corto circuito falla capacidad interruptiva ka kaic breaker aguanta icc',
      para: 'Saber la corriente de falla en el secundario y al final de un cable, para elegir la capacidad interruptiva.', base: 'I_cc = S / (√3 V Z%) (barra infinita); al final del cable se suma su impedancia Z_c = L · √(R² + X²) (método punto a punto).',
      ins: [N('S', 'Capacidad del transformador', 'kVA', '', 150), N('V', 'Tensión secundaria', 'V', '', 480), N('Z', 'Impedancia del transformador', '%', 'Placa: 2–5.75 %.', 3), N('L', 'Longitud del cable hasta el tablero', 'm', '0 en bornes del transformador.', 30, { min: 0 }), S('c', 'Calibre del cable', CAL, '', '4/0 AWG')],
      calc: function (v, s) {
        var Zb = v.V * v.V / (v.S * 1000), Zt = Zb * v.Z / 100, Zc = Math.sqrt(Math.pow(C.R[v.c] * v.L / 1000, 2) + Math.pow(C.X[v.c] * v.L / 1000, 2));
        var I0 = v.V / (Math.sqrt(3) * Zt) / 1000, I1 = v.V / (Math.sqrt(3) * (Zt + Zc)) / 1000;
        s.num('Zt', 'Impedancia del transformador', Zt, 'Ω', 5, 'Z_T = (V² / S) · Z%', { V: [v.V, 'V', 'Tensión', 0], S: [v.S * 1000, 'VA', 'Transformador', 0], 'Z%': [v.Z / 100, '—', 'Impedancia'] });
        s.num('I0', 'Cortocircuito en bornes del transformador', I0, 'kA', 2, 'I_cc = V / (√3 Z_T)', { V: [v.V, 'V', 'Tensión', 0], Z_T: [Zt, 'Ω', 'Impedancia', 5] }, { big: true });
        s.num('I1', 'Cortocircuito al final del cable', I1, 'kA', 2, 'I_cc,L = V / (√3 (Z_T + Z_c))', { V: [v.V, 'V', 'Tensión', 0], Z_T: [Zt, 'Ω', 'Transformador', 5], Z_c: [Zc, 'Ω', 'Cable', 5] }, { big: true });
        s.num('kA', 'Capacidad interruptiva mínima', EP.next(I1, [10, 14, 18, 22, 25, 35, 42, 65, 100]), 'kA', 0, 'kA ≥ I_cc,L', null);
      } },
    { id: 'E09', a: 0, t: 'Varillas de puesta a tierra (cuántas varillas)', kw: 'tierra varillas cuantas varillas resistencia ohm ohmios puesta a tierra electrodo pozo de tierra malla ntdoid 25 ohm',
      para: 'Calcular la resistencia de varias varillas y cuántas hacen falta.', base: 'Dwight: R₁ = ρ/(2πL)[ln(8L/d) − 1]; en línea R_n = R₁(1 + λα)/n, α = ρ/(2πR₁s) (BS 7430).',
      ins: [N('rho', 'Resistividad del terreno', 'Ω·m', 'Wenner.', 100), N('L', 'Longitud de la varilla', 'm', '2.44 o 3.05.', 2.44), N('d', 'Diámetro de la varilla', 'mm', '15.9 (5/8 in).', 15.9), N('n', 'Cantidad de varillas', 'n.º', '', 3, { int: true }), N('sp', 'Separación entre varillas', 'm', '≥ L.', 5), N('R', 'Resistencia objetivo', 'Ω', '25 NTDOID; 5–10 con electrónica.', 10)],
      calc: function (v, s) {
        var R1 = v.rho / (2 * Math.PI * v.L) * (Math.log(8 * v.L / (v.d / 1000)) - 1), al = v.rho / (2 * Math.PI * R1 * v.sp), lam = EP.lambdaVar(v.n), Rn = R1 * (1 + lam * al) / v.n;
        s.num('R1', 'Resistencia de una varilla', R1, 'Ω', 2, 'R_1 = ρ / (2π L) · [ln(8L / d) − 1]', { 'ρ': [v.rho, 'Ω·m', 'Resistividad', 0], L: [v.L, 'm', 'Longitud'], d: [v.d / 1000, 'm', 'Diámetro', 4] });
        s.num('Rn', 'Resistencia del conjunto', Rn, 'Ω', 2, 'R_n = R_1 (1 + λ α) / n', { R_1: [R1, 'Ω', 'Una varilla'], 'λ': [lam, '—', 'Factor BS 7430'], 'α': [al, '—', 'ρ / (2π R_1 s)', 4], n: [v.n, '', 'Varillas', 0] }, { big: true });
        var q = v.n; while (q < 40 && R1 * (1 + EP.lambdaVar(q) * v.rho / (2 * Math.PI * R1 * v.sp)) / q > v.R) q++;
        s.num('q', 'Varillas necesarias para el objetivo', q >= 40 ? NaN : q, 'u', 0, 'mín n con R_n ≤ R_obj', null, { big: true });
        s.chk('NTDOID', Rn <= 25 ? EP.CUMPLE : EP.NO, 'R ≤ 25 Ω', 'Más varillas.');
        s.chk('Objetivo', Rn <= v.R ? EP.CUMPLE : EP.NO, 'R ≤ ' + v.R + ' Ω', q >= 40 ? 'Malla o relleno químico.' : 'Usar ' + q + ' varillas.');
      } },
    { id: 'E10', a: 0, t: 'Resistividad del terreno (método de Wenner)', kw: 'resistividad terreno wenner telurometro medir suelo ohm metro',
      para: 'Convertir la lectura del telurómetro en resistividad.', base: 'ρ = 2π a R (cuatro picas a la misma separación a, profundidad ≤ a/20).',
      ins: [N('a', 'Separación entre picas', 'm', '2, 4, 6 u 8 m.', 4), N('R', 'Lectura del telurómetro', 'Ω', '', 6)],
      calc: function (v, s) { s.num('rho', 'Resistividad aparente', 2 * Math.PI * v.a * v.R, 'Ω·m', 1, 'ρ = 2π a R', { a: [v.a, 'm', 'Separación'], R: [v.R, 'Ω', 'Lectura'] }, { big: true }); s.nota('La resistividad a la separación a representa el suelo hasta una profundidad aproximada de a.'); } },
    { id: 'E11', a: 0, t: 'Arranque de motor y caída de tensión en el transformador', kw: 'arranque motor caida tension al arrancar parpadeo luces se baja el voltaje al arrancar arranque directo suave variador corriente de arranque',
      para: 'Saber cuánto cae la tensión al arrancar un motor y si conviene arrancador suave o variador.', base: 'ΔV ≈ S_arr / (S_arr + S_cc) con S_arr = √3 V I_LR y S_cc = S_T / Z%.',
      ins: [N('hp', 'Potencia del motor', 'hp', '', 50), N('V', 'Tensión', 'V', '', 480), N('k', 'Múltiplo de la corriente de arranque', '× FLC', 'Directo 6; arrancador suave 3; variador 1.5.', 6), N('S', 'Transformador', 'kVA', '', 112.5), N('Z', 'Impedancia del transformador', '%', '', 3)],
      calc: function (v, s) {
        var flc = EP.flcMotor(v.hp, v.V, 3), Ilr = v.k * flc, Sa = Math.sqrt(3) * v.V * Ilr / 1000, Scc = v.S / (v.Z / 100), dv = 100 * Sa / (Sa + Scc);
        s.num('Ilr', 'Corriente de arranque', Ilr, 'A', 0, 'I_LR = k · FLC', { k: [v.k, '—', 'Múltiplo'], FLC: [flc, 'A', 'Corriente de tabla'] });
        s.num('Sa', 'Potencia de arranque', Sa, 'kVA', 1, 'S_arr = √3 V I_LR', { V: [v.V, 'V', 'Tensión', 0], I_LR: [Ilr, 'A', 'Arranque', 0] });
        s.num('Scc', 'Potencia de cortocircuito del transformador', Scc, 'kVA', 0, 'S_cc = S_T / Z%', { S_T: [v.S, 'kVA', 'Transformador'], 'Z%': [v.Z / 100, '—', 'Impedancia'] });
        s.num('dv', 'Caída de tensión al arrancar', dv, '%', 1, 'ΔV = S_arr / (S_arr + S_cc)', { S_arr: [Sa, 'kVA', 'Arranque'], S_cc: [Scc, 'kVA', 'Cortocircuito'] }, { big: true });
        s.chk('Caída al arrancar', dv <= 10 ? EP.CUMPLE : (dv <= 15 ? EP.REVISAR : EP.NO), 'ΔV ≤ 10 % (parpadeo y contactores)', 'Arrancador suave, variador o transformador mayor.');
      } },
    { id: 'E12', a: 3, t: 'Planta eléctrica de emergencia (generador)', kw: 'planta electrica generador emergencia respaldo diesel kw cuantos kw de planta',
      para: 'Elegir el generador para las cargas y el arranque del mayor motor.', base: 'kW_gen ≥ 1.25 Σ kW; el mayor motor arrancando pide ≈ 2–3 veces su potencia (Franklin: W = I_máx · 1.5 · √3 · V).',
      ins: [N('P', 'Cargas en marcha (sin el mayor motor)', 'kW', '', 40), N('hp', 'Mayor motor que arranca', 'hp', '', 30), S('m', 'Arranque del mayor motor', ['Directo', 'Arrancador suave', 'Variador'], '', 'Directo')],
      calc: function (v, s) {
        var f = [3, 2, 1.5][v.m], Pm = v.hp * 0.7457, kw = 1.25 * (v.P + f * Pm), g = EP.next(kw, EP.GEN);
        s.num('kw', 'Potencia requerida', kw, 'kW', 1, 'P_gen = 1.25 (P + f P_m)', { P: [v.P, 'kW', 'Cargas'], f: [f, '—', 'Factor de arranque'], P_m: [Pm, 'kW', 'Mayor motor'] });
        s.num('g', 'Generador comercial (FP 0.8)', g, 'kW', 0, 'Primer tamaño ≥ P_gen', null, { big: true });
      } },
    { id: 'E13', a: 3, t: 'UPS y banco de baterías', kw: 'ups baterias autonomia respaldo banco de baterias amperios hora ah inversor',
      para: 'Saber los Ah de baterías para una autonomía.', base: 'Ah = P · t / (V_banco · η · DoD).',
      ins: [N('S', 'Carga a respaldar', 'kVA', '', 10), N('fp', 'Factor de potencia', '—', '', 0.9), N('t', 'Autonomía', 'min', '', 30), N('Vb', 'Tensión del banco', 'V', '48, 192, 240.', 192), N('e', 'Eficiencia del inversor', '%', '90–95.', 92), N('dod', 'Profundidad de descarga', '%', 'Plomo 50–80; litio 90.', 80)],
      calc: function (v, s) {
        var P = v.S * v.fp * 1000, Ah = P * v.t / 60 / (v.Vb * v.e / 100 * v.dod / 100);
        s.num('Ah', 'Capacidad del banco', Ah, 'Ah', 0, 'Ah = P t / (V_b η DoD)', { P: [P, 'W', 'Potencia', 0], t: [v.t / 60, 'h', 'Autonomía'], V_b: [v.Vb, 'V', 'Tensión del banco', 0], 'η': [v.e / 100, '—', 'Eficiencia'], DoD: [v.dod / 100, '—', 'Descarga'] }, { big: true });
        s.num('n12', 'Baterías de 12 V en serie', Math.ceil(v.Vb / 12), 'u', 0, 'n = V_b / 12', null);
      } },
    { id: 'E14', a: 3, t: 'Sistema solar fotovoltaico conectado a la red', kw: 'solar paneles fotovoltaico cuantos paneles kwp placas solares ahorro sol energia renovable',
      para: 'Dimensionar paneles para cubrir un consumo mensual.', base: 'kWp = E / (30 · HSP · PR); n = kWp / Wp.',
      ins: [N('E', 'Consumo a cubrir', 'kWh/mes', 'De la factura.', 3000), N('hsp', 'Horas solares pico', 'h/día', 'Guatemala 4.5–5.5.', 5), N('pr', 'Rendimiento del sistema', '%', '75–82.', 78), N('wp', 'Potencia de cada panel', 'Wp', '550–600.', 580), N('tar', 'Tarifa', 'Q/kWh', '', 1.6)],
      calc: function (v, s) {
        var kwp = v.E / (30 * v.hsp * v.pr / 100), n = Math.ceil(kwp * 1000 / v.wp);
        s.num('kwp', 'Potencia pico', kwp, 'kWp', 2, 'kWp = E / (30 HSP PR)', { E: [v.E, 'kWh/mes', 'Consumo', 0], HSP: [v.hsp, 'h', 'Horas solares'], PR: [v.pr / 100, '—', 'Rendimiento'] }, { big: true });
        s.num('n', 'Cantidad de paneles', n, 'u', 0, 'n = ⌈kWp / Wp⌉', { kWp: [kwp * 1000, 'W', 'Potencia pico', 0], Wp: [v.wp, 'W', 'Panel', 0] }, { big: true });
        s.num('A', 'Área aproximada', n * 2.6, 'm²', 0, 'A ≈ 2.6 m² por panel', null);
        s.num('Ah', 'Ahorro mensual estimado', v.E * v.tar, 'Q/mes', 0, 'Ahorro = E · t', null);
      } },
    { id: 'E15', a: 0, t: 'Iluminación de una nave (método de lúmenes)', kw: 'iluminacion luminarias lamparas luz lux cuantas lamparas led nave bodega lumenes',
      para: 'Calcular cuántas luminarias necesita un área.', base: 'n = E · A / (Φ · CU · FM).',
      ins: [N('l', 'Largo del local', 'm', '', 40), N('w', 'Ancho del local', 'm', '', 20), N('E', 'Iluminancia requerida', 'lux', 'Bodega 150–200; taller 300–500.', 300), N('f', 'Flujo de cada luminaria', 'lm', 'Campana LED 150 W ≈ 21 000.', 21000), N('cu', 'Coeficiente de utilización', '—', '0.6–0.8.', 0.7), N('fm', 'Factor de mantenimiento', '—', '0.7–0.8.', 0.8), N('W', 'Potencia de cada luminaria', 'W', '', 150)],
      calc: function (v, s) {
        var A = v.l * v.w, n = Math.ceil(v.E * A / (v.f * v.cu * v.fm));
        s.num('n', 'Luminarias', n, 'u', 0, 'n = E A / (Φ CU FM)', { E: [v.E, 'lux', 'Iluminancia', 0], A: [A, 'm²', 'Área', 0], 'Φ': [v.f, 'lm', 'Flujo', 0], CU: [v.cu, '—', 'Utilización'], FM: [v.fm, '—', 'Mantenimiento'] }, { big: true });
        s.num('dpe', 'Densidad de potencia', n * v.W / A, 'W/m²', 2, 'DP = n W / A', null);
        s.num('kw', 'Carga de iluminación', n * v.W / 1000, 'kW', 2, 'P = n W', null);
      } },
    { id: 'E16', a: 0, t: 'Regulación de tensión (NTSD)', kw: 'tension fuera de rango voltaje alto bajo regulacion ntsd cnee reclamo distribuidora tolerancia',
      para: 'Saber si la tensión que entrega la distribuidora está dentro de la norma.', base: 'ΔV = (V_med − V_nom) / V_nom; NTSD: ±8 % urbano y ±10 % rural en BT.',
      ins: [N('Vn', 'Tensión nominal', 'V', '', 240), N('Vm', 'Tensión medida', 'V', '', 222), S('z', 'Zona', ['Urbana', 'Rural'], '', 'Urbana')],
      calc: function (v, s) { var d = 100 * (v.Vm - v.Vn) / v.Vn, t = v.z === 0 ? 8 : 10; s.num('d', 'Desviación', d, '%', 2, 'ΔV = (V_med − V_nom) / V_nom · 100', { V_med: [v.Vm, 'V', 'Medida'], V_nom: [v.Vn, 'V', 'Nominal'] }, { big: true }); s.chk('Tolerancia NTSD', Math.abs(d) <= t ? EP.CUMPLE : EP.NO, '|ΔV| ≤ ' + t + ' %', 'Reclamo a la distribuidora con registro de 7 días.'); } },
    { id: 'E17', a: 2, t: 'Desbalance de tensión y derrateo del motor', kw: 'desbalance voltajes desbalanceados fases diferentes motor se calienta nema derrateo',
      para: 'Calcular el desbalance y cuánto pierde el motor.', base: 'Desb = máx|V_i − V_prom| / V_prom (NEMA MG 1). Derrateo según Fig. 14-1.',
      ins: [N('a', 'Tensión A-B', 'V', '', 478), N('b', 'Tensión B-C', 'V', '', 470), N('c', 'Tensión C-A', 'V', '', 486)],
      calc: function (v, s) {
        var p = (v.a + v.b + v.c) / 3, d = 100 * Math.max(Math.abs(v.a - p), Math.abs(v.b - p), Math.abs(v.c - p)) / p;
        var F = d <= 1 ? 1 : (d <= 2 ? 1 - 0.05 * (d - 1) : (d <= 3 ? 0.95 - 0.07 * (d - 2) : (d <= 4 ? 0.88 - 0.06 * (d - 3) : (d <= 5 ? 0.82 - 0.07 * (d - 4) : 0.75))));
        s.num('d', 'Desbalance de tensión', d, '%', 2, 'D = máx|V_i − V_p| / V_p · 100', { V_p: [p, 'V', 'Promedio'] }, { big: true });
        s.num('F', 'Factor de derrateo del motor', F, '—', 2, 'NEMA MG 1, Fig. 14-1', null);
        s.chk('NTSD / NEMA', d <= 3 ? (d <= 1 ? EP.CUMPLE : EP.REVISAR) : EP.NO, 'D ≤ 3 % NTSD; ≤ 1 % NEMA sin derrateo', 'Redistribuir cargas monofásicas o reclamar a la distribuidora.');
        s.nota('El desbalance de corriente en un motor sumergible debe ser ≤ 5 % (Franklin AIM): pruebe rotando las conexiones.');
      } },
    { id: 'E18', a: 2, t: 'Resistencia de aislamiento (megger, IEEE 43)', kw: 'megger megohmetro aislamiento motor humedad prueba aislamiento megaohm cable sumergible',
      para: 'Evaluar el aislamiento de un motor o cable con la lectura del megóhmetro.', base: 'R₄₀ = R_T · 0.5^((40 − T)/10). Mínimo IEEE 43: kV + 1 MΩ (antiguos), 100 MΩ (devanado moderno).',
      ins: [N('R', 'Lectura a 1 minuto', 'MΩ', '', 120), N('T', 'Temperatura del devanado', '°C', '', 30), N('kv', 'Tensión nominal del motor', 'kV', '0.46', 0.46), N('R10', 'Lectura a 10 minutos (opcional)', 'MΩ', 'Para el índice de polarización.', 0, { opt: true, dflt: 0 })],
      calc: function (v, s) {
        var R40 = v.R * Math.pow(0.5, (40 - v.T) / 10), Rmin = 100;
        s.num('R40', 'Resistencia corregida a 40 °C', R40, 'MΩ', 1, 'R_40 = R_T · 0.5^((40 − T) / 10)', { R_T: [v.R, 'MΩ', 'Lectura'], T: [v.T, '°C', 'Temperatura', 0] }, { big: true });
        s.chk('IEEE 43', R40 >= Rmin ? EP.CUMPLE : (R40 >= v.kv + 1 ? EP.REVISAR : EP.NO), 'R_40 ≥ 100 MΩ (devanado moderno); ≥ kV + 1 mínimo', 'Secar el motor o revisar el empalme del cable.');
        if (v.R10 > 0) { var PI = v.R10 / v.R; s.num('PI', 'Índice de polarización', PI, '—', 2, 'PI = R_10 / R_1', null); s.chk('Índice de polarización', PI >= 2 ? EP.CUMPLE : EP.NO, 'PI ≥ 2 (clase F)', 'Aislamiento húmedo o sucio.'); }
        s.nota('Franklin AIM, motor sumergible nuevo instalado con cable: ≥ 2 MΩ; usado en buen estado: ≥ 0.5 MΩ.');
      } },
    { id: 'E19', a: 0, t: 'Ancho de escalerilla (bandeja portacables)', kw: 'escalerilla bandeja portacables charola ancho cuantos cables caben bandeja tipo escalera',
      para: 'Elegir el ancho de la escalerilla para un grupo de cables.', base: 'NEC 392.22(A): suma de áreas ≤ área permitida del ancho (multiconductores < 4/0).',
      ins: [N('n', 'Cantidad de cables', 'n.º', '', 12, { int: true }), N('d', 'Diámetro exterior promedio del cable', 'mm', 'Cable TC 4 × 8 AWG ≈ 18 mm.', 18)],
      calc: function (v, s) {
        var A = v.n * Math.PI / 4 * v.d * v.d, k = Math.min(EP.nextIdx(A, EP.BANDEJA.areaMulti), 6);
        s.num('A', 'Área total de cables', A, 'mm²', 0, 'A = n π d² / 4', { n: [v.n, '', 'Cables', 0], d: [v.d, 'mm', 'Diámetro'] });
        s.num('w', 'Ancho de escalerilla', EP.BANDEJA.anchoMm[k], 'mm', 0, 'A ≤ A_perm (Tabla 392.22(A))', null, { big: true });
        s.chk('Ocupación', A <= EP.BANDEJA.areaMulti[k] ? EP.CUMPLE : EP.NO, 'A ≤ ' + EP.fmt(EP.BANDEJA.areaMulti[k], 0) + ' mm²', 'Dos escalerillas.');
      } },
    // ---------------------------------------------------------------- pozos e hidráulica
    { id: 'H01', a: 1, t: 'Pérdida por fricción en tubería (Hazen-Williams)', kw: 'perdida friccion tuberia hazen williams perdidas de carga tubo pvc presion baja metros de columna',
      para: 'Calcular cuánta carga se pierde en una tubería.', base: 'h_f = 10.67 L Q^1.852 / (C^1.852 D^4.87).',
      ins: [N('L', 'Longitud de la tubería', 'm', '', 500), N('Q', 'Caudal', 'L/s', '', 10), N('D', 'Diámetro interior', 'mm', '4 in PVC SDR 26 ≈ 105.5 mm.', 105.5), N('C', 'Coeficiente de Hazen-Williams', '—', 'PVC 150; acero nuevo 120; acero viejo 100.', 150)],
      calc: function (v, s) { var h = EP.hw(v.L, v.Q, v.C, v.D), vel = v.Q / 1000 / (Math.PI / 4 * Math.pow(v.D / 1000, 2));
        s.num('h', 'Pérdida por fricción', h, 'm', 2, 'h_f = 10.67 L Q^1.852 / (C^1.852 D^4.87)', { L: [v.L, 'm', 'Longitud'], Q: [v.Q / 1000, 'm³/s', 'Caudal', 4], C: [v.C, '—', 'Hazen-Williams', 0], D: [v.D / 1000, 'm', 'Diámetro', 4] }, { big: true });
        s.num('v', 'Velocidad', vel, 'm/s', 2, 'v = Q / A', null); s.num('psi', 'Pérdida en psi', h / 0.70307, 'psi', 1, 'psi = m / 0.70307', null);
        s.chk('Velocidad', vel >= 0.5 && vel <= 2 ? EP.CUMPLE : EP.REVISAR, '0.5 ≤ v ≤ 2 m/s', 'Cambiar el diámetro.'); } },
    { id: 'H02', a: 1, t: 'Diámetro de tubería por velocidad', kw: 'diametro tuberia que tubo uso que diametro de tubo caudal velocidad continuidad',
      para: 'Elegir el diámetro para un caudal.', base: 'Continuidad: D = √(4Q / (π v)).',
      ins: [N('Q', 'Caudal', 'L/s', '', 12), N('v', 'Velocidad de diseño', 'm/s', 'Línea 1.0–1.5; columna 2.', 1.2), S('m', 'Material', EP.TUBO.mats, '', EP.TUBO.mats[1])],
      calc: function (v, s) { var D = 1000 * Math.sqrt(4 * v.Q / 1000 / (Math.PI * v.v)), k = EP.kDiam(D, v.m);
        s.num('D', 'Diámetro teórico', D, 'mm', 1, 'D = √(4Q / (π v))', { Q: [v.Q / 1000, 'm³/s', 'Caudal', 4], v: [v.v, 'm/s', 'Velocidad'] });
        s.txt('k', 'Diámetro comercial', EP.TUBO.nom[k] + ' ' + EP.TUBO.matCorto[v.m] + ' (D_i = ' + EP.fmt(EP.dInt(k, v.m), 1) + ' mm)', 'Primer D_i ≥ D', { big: true }); } },
    { id: 'H03', a: 1, t: 'Carga dinámica total y potencia de la bomba', kw: 'bomba potencia hp que bomba necesito carga dinamica total tdh altura caballos bombear agua tanque elevado',
      para: 'Calcular la carga total y los hp de la bomba.', base: 'TDH = H_s + Δz + P + h_f + h_m; P = ρ g Q TDH / η.',
      ins: [N('Q', 'Caudal', 'L/s', '', 8), N('Hs', 'Nivel dinámico o altura de succión', 'm', '', 40), N('dz', 'Desnivel a la descarga', 'm', '', 20), N('P', 'Presión requerida en la descarga', 'm', '0 a tanque.', 0, { min: 0 }), N('hf', 'Pérdidas por fricción y accesorios', 'm', 'De H01.', 6), N('e', 'Eficiencia de la bomba', '%', '65–78.', 70)],
      calc: function (v, s) { var T = v.Hs + v.dz + v.P + v.hf, Pk = 9.81 * v.Q / 1000 * T / (v.e / 100);
        s.num('T', 'Carga dinámica total', T, 'm', 1, 'TDH = H_s + Δz + P + h_f', { H_s: [v.Hs, 'm', 'Nivel o succión'], 'Δz': [v.dz, 'm', 'Desnivel'], P: [v.P, 'm', 'Presión'], h_f: [v.hf, 'm', 'Pérdidas'] }, { big: true });
        s.num('Pk', 'Potencia al freno', Pk, 'kW', 2, 'P = ρ g Q TDH / η', { 'ρ': [1000, 'kg/m³', 'Densidad', 0], g: [G, 'm/s²', 'Gravedad'], Q: [v.Q / 1000, 'm³/s', 'Caudal', 4], TDH: [T, 'm', 'Carga'], 'η': [v.e / 100, '—', 'Eficiencia'] });
        s.num('hp', 'Motor estándar', EP.next(Pk / 0.7457, EP.FUENTE.HP), 'hp', 1, 'Primer estándar ≥ P / 0.7457', null, { big: true }); } },
    { id: 'H04', a: 1, t: 'Leyes de afinidad (cambio de velocidad o frecuencia)', kw: 'afinidad frecuencia velocidad bajar hz caudal presion potencia a 50 hz ahorro bomba rpm',
      para: 'Saber cómo cambian caudal, carga y potencia al cambiar la frecuencia.', base: 'Q₂ = Q₁ (f₂/f₁); H₂ = H₁ (f₂/f₁)²; P₂ = P₁ (f₂/f₁)³.',
      ins: [N('Q', 'Caudal a la frecuencia actual', 'L/s', '', 15), N('H', 'Carga a la frecuencia actual', 'm', '', 120), N('P', 'Potencia a la frecuencia actual', 'kW', '', 30), N('f1', 'Frecuencia actual', 'Hz', '', 60), N('f2', 'Frecuencia nueva', 'Hz', '', 50)],
      calc: function (v, s) { var r = v.f2 / v.f1;
        s.num('Q2', 'Caudal nuevo', v.Q * r, 'L/s', 2, 'Q_2 = Q_1 (f_2 / f_1)', { Q_1: [v.Q, 'L/s', 'Caudal'], f_2: [v.f2, 'Hz', 'Nueva', 0], f_1: [v.f1, 'Hz', 'Actual', 0] });
        s.num('H2', 'Carga nueva', v.H * r * r, 'm', 1, 'H_2 = H_1 (f_2 / f_1)²', { H_1: [v.H, 'm', 'Carga'], f_2: [v.f2, 'Hz', 'Nueva', 0], f_1: [v.f1, 'Hz', 'Actual', 0] });
        s.num('P2', 'Potencia nueva', v.P * r * r * r, 'kW', 2, 'P_2 = P_1 (f_2 / f_1)³', { P_1: [v.P, 'kW', 'Potencia'], f_2: [v.f2, 'Hz', 'Nueva', 0], f_1: [v.f1, 'Hz', 'Actual', 0] }, { big: true });
        s.num('ah', 'Ahorro de potencia', 100 * (1 - r * r * r), '%', 1, 'ahorro = 1 − (f_2 / f_1)³', null);
        s.chk('Frecuencia mínima de un sumergible', v.f2 >= 30 ? EP.CUMPLE : EP.NO, 'f ≥ 30 Hz (Franklin)', 'No bajar de 30 Hz.'); } },
    { id: 'H05', a: 1, t: 'Golpe de ariete (Joukowsky)', kw: 'golpe de ariete sobrepresion tuberia revienta valvula cierre rapido paro de bomba transitorio celeridad',
      para: 'Calcular la sobrepresión al parar la bomba o cerrar una válvula.', base: 'a = 1420 / √(1 + K D / (E e)); ΔH = a Δv / g; T_c = 2L / a.',
      ins: [N('v', 'Velocidad del agua', 'm/s', '', 1.2), N('D', 'Diámetro interior', 'mm', '', 105), N('e', 'Espesor de la pared', 'mm', 'SDR 26 de 4 in ≈ 4.4 mm.', 4.4), S('m', 'Material', EP.TUBO.mats, '', EP.TUBO.mats[1]), N('L', 'Longitud de la línea', 'm', '', 800), N('H', 'Presión de operación', 'm', '', 60)],
      calc: function (v, s) { var E = EP.TUBO.emod[v.m] * 1e6, K = 2.19e9, a = 1420 / Math.sqrt(1 + K * v.D / (E * v.e)), dH = a * v.v / G, pn = EP.TUBO.pnPsi[v.m] * 0.70307;
        s.num('a', 'Celeridad de la onda', a, 'm/s', 0, 'a = 1420 / √(1 + K D / (E e))', { K: [K / 1e9, 'GPa', 'Módulo del agua'], D: [v.D, 'mm', 'Diámetro'], E: [E / 1e9, 'GPa', 'Módulo del tubo'], e: [v.e, 'mm', 'Espesor'] });
        s.num('dH', 'Sobrepresión máxima', dH, 'm', 1, 'ΔH = a v / g', { a: [a, 'm/s', 'Celeridad', 0], v: [v.v, 'm/s', 'Velocidad'], g: [G, 'm/s²', 'Gravedad'] }, { big: true });
        s.num('Tc', 'Tiempo crítico de cierre', 2 * v.L / a, 's', 2, 'T_c = 2 L / a', { L: [v.L, 'm', 'Longitud'], a: [a, 'm/s', 'Celeridad', 0] });
        s.chk('Clase de la tubería', v.H + dH <= pn ? EP.CUMPLE : EP.NO, 'H + ΔH ≤ PN (' + EP.fmt(pn, 0) + ' m)', 'Válvula anticipadora, cierre lento, rampa del variador o clase mayor.'); } },
    { id: 'H06', a: 1, t: 'Tanque hidroneumático (presurizado)', kw: 'hidroneumatico tanque presion precarga galones ciclos bomba prende y apaga mucho presostato',
      para: 'Elegir el tamaño del tanque para que la bomba no cicle demasiado.', base: 'V_t = Q · t_c / 4 / f_a; f_a = (P_off − P_on) / (P_off + 14.7) (Boyle).',
      ins: [N('Q', 'Caudal de la bomba', 'gpm', '', 20), N('c', 'Arranques máximos por hora', 'n.º', '6 a 10.', 6), N('on', 'Presión de arranque', 'psi', '', 40), N('off', 'Presión de paro', 'psi', '', 60)],
      calc: function (v, s) { var tc = 60 / v.c, fa = (v.off - v.on) / (v.off + 14.7), dd = v.Q * tc / 4, Vt = dd / fa;
        s.num('fa', 'Factor de aprovechamiento', fa, '—', 3, 'f_a = (P_off − P_on) / (P_off + 14.7)', { P_off: [v.off, 'psi', 'Paro', 0], P_on: [v.on, 'psi', 'Arranque', 0] });
        s.num('dd', 'Volumen útil requerido', dd, 'gal', 1, 'V_u = Q t_c / 4', { Q: [v.Q, 'gpm', 'Caudal'], t_c: [tc, 'min', 'Duración del ciclo'] });
        s.num('Vt', 'Volumen del tanque', Vt, 'gal', 0, 'V_t = V_u / f_a', { V_u: [dd, 'gal', 'Útil'], f_a: [fa, '—', 'Aprovechamiento', 3] }, { big: true });
        s.num('pre', 'Precarga de aire', v.on - 2, 'psi', 0, 'P_pre = P_on − 2 psi', null); } },
    { id: 'H07', a: 1, t: 'Pendiente, desnivel y distancia inclinada', kw: 'pendiente desnivel topografia distancia inclinada cota terreno subida acceso',
      para: 'Calcular pendiente y longitud real entre dos puntos.', base: 'S = Δh / D; L = √(D² + Δh²).',
      ins: [N('a', 'Cota del punto A', 'm', '', 1500), N('b', 'Cota del punto B', 'm', '', 1524), N('D', 'Distancia horizontal', 'm', '', 320)],
      calc: function (v, s) { var dh = v.b - v.a; s.num('S', 'Pendiente', 100 * dh / v.D, '%', 2, 'S = 100 Δh / D', { 'Δh': [dh, 'm', 'Desnivel'], D: [v.D, 'm', 'Distancia'] }, { big: true }); s.num('L', 'Distancia inclinada', Math.sqrt(v.D * v.D + dh * dh), 'm', 2, 'L = √(D² + Δh²)', { D: [v.D, 'm', 'Horizontal'], 'Δh': [dh, 'm', 'Desnivel'] }); s.num('th', 'Ángulo', EP.deg(Math.atan(dh / v.D)), '°', 2, 'θ = arctan(Δh / D)', null);
        s.chk('Acceso de la perforadora', Math.abs(100 * dh / v.D) <= 10 ? EP.CUMPLE : EP.REVISAR, '|S| ≤ 10 %', 'Camino en zigzag.'); } },
    { id: 'H08', a: 1, t: 'Nivel dinámico y caudal específico', kw: 'nivel dinamico abatimiento caudal especifico prueba de bombeo aforo cuanto da el pozo nivel estatico',
      para: 'Estimar el nivel dinámico para otro caudal con la prueba de bombeo.', base: 'C_s = Q / s; ND = NE + Q / C_s.',
      ins: [N('Qp', 'Caudal de la prueba', 'L/s', '', 12), N('sp', 'Abatimiento en la prueba', 'm', '', 10), N('NE', 'Nivel estático', 'm', '', 80), N('Q', 'Caudal de diseño', 'L/s', '', 15)],
      calc: function (v, s) { var Cs = v.Qp / v.sp; s.num('Cs', 'Caudal específico', Cs, 'L/s/m', 3, 'C_s = Q_p / s_p', { Q_p: [v.Qp, 'L/s', 'Prueba'], s_p: [v.sp, 'm', 'Abatimiento'] }); s.num('ND', 'Nivel dinámico al caudal de diseño', v.NE + v.Q / Cs, 'm', 1, 'ND = NE + Q / C_s', { NE: [v.NE, 'm', 'Estático'], Q: [v.Q, 'L/s', 'Diseño'], C_s: [Cs, 'L/s/m', 'Específico', 3] }, { big: true });
        s.chk('Caudal respecto de la prueba', v.Q <= 1.2 * v.Qp ? EP.CUMPLE : EP.REVISAR, 'Q ≤ 1.2 Q_prueba (extrapolación lineal)', 'Hacer prueba escalonada.'); } },
    { id: 'H09', a: 1, t: 'NPSH disponible (cavitación de bomba de superficie)', kw: 'npsh cavitacion succion bomba de superficie ruido bomba no succiona altura maxima de succion',
      para: 'Revisar si una bomba de superficie cavita.', base: 'NPSH_d = P_atm/γ − h_s − h_f,s − P_v/γ; P_atm ≈ 10.33 − alt/900.',
      ins: [N('alt', 'Altitud', 'm', '', 1500), N('hs', 'Altura de succión (bomba sobre el agua)', 'm', 'Negativo si el agua está arriba.', 4), N('hf', 'Pérdidas en la succión', 'm', '', 0.8), N('T', 'Temperatura del agua', '°C', '', 25), N('nr', 'NPSH requerido de la bomba', 'm', 'Curva del fabricante.', 3)],
      calc: function (v, s) { var Pa = 10.33 - v.alt / 900, Pv = 0.0061 * Math.exp(17.27 * v.T / (v.T + 237.3)) * 10.2, N_ = Pa - v.hs - v.hf - Pv;
        s.num('Pa', 'Presión atmosférica', Pa, 'm', 2, 'P_atm = 10.33 − alt / 900', { alt: [v.alt, 'm', 'Altitud', 0] }); s.num('Pv', 'Presión de vapor', Pv, 'm', 3, 'P_v (Tetens)', null);
        s.num('N', 'NPSH disponible', N_, 'm', 2, 'NPSH_d = P_atm − h_s − h_f − P_v', { P_atm: [Pa, 'm', 'Atmosférica'], h_s: [v.hs, 'm', 'Succión'], h_f: [v.hf, 'm', 'Pérdidas'], P_v: [Pv, 'm', 'Vapor', 3] }, { big: true });
        s.chk('Cavitación', N_ >= v.nr + 0.5 ? EP.CUMPLE : EP.NO, 'NPSH_d ≥ NPSH_r + 0.5 m', 'Bajar la bomba, ampliar la succión o usar sumergible.'); } },
    { id: 'H10', a: 1, t: 'Desinfección con cloro (pozo o tanque)', kw: 'cloro clorar desinfectar pozo tanque hipoclorito hth cuanto cloro',
      para: 'Calcular el cloro para desinfectar un volumen de agua.', base: 'm = V · C / %Cl.',
      ins: [N('V', 'Volumen de agua', 'm³', '', 10), N('C', 'Dosis', 'mg/L', '50 desinfección; 1–2 residual.', 50), N('p', 'Cloro disponible del producto', '%', 'HTH 65–70; líquido 5–10.', 65)],
      calc: function (v, s) { var m = v.V * v.C / (v.p / 100); s.num('m', 'Producto necesario', m, 'g', 0, 'm = V · C / %Cl', { V: [v.V, 'm³', 'Volumen'], C: [v.C, 'mg/L', 'Dosis', 0], '%Cl': [v.p / 100, '—', 'Cloro disponible'] }, { big: true }); s.num('ml', 'Si es cloro líquido (densidad 1.1)', m / 1.1, 'mL', 0, 'vol = m / 1.1', null); } },
    // ---------------------------------------------------------------- variadores
    { id: 'V01', a: 2, t: 'Seleccionar variador Powtran (Ket Plus) para una bomba', kw: 'variador vfd que variador compro powtran ket plus pi500 pi150 seleccionar variador hp filtro dv dt senoidal',
      para: 'Elegir el modelo de variador, el filtro y el interruptor.', base: 'I_VFD ≥ I_máx / k_d (Franklin: por amperes, no por hp); filtros por longitud de cable.',
      ins: [N('hp', 'Potencia del motor', 'hp', '', 15), S('red', 'Alimentación', ['Monofásica 220–240 V', 'Trifásica 208–240 V', 'Trifásica 440–480 V'], '', 'Trifásica 440–480 V'), S('m', 'Tipo de motor', ['Sumergible', 'De superficie'], '', 'Sumergible'), N('L', 'Longitud del cable al motor', 'm', '', 120), N('alt', 'Altitud', 'm', '', 1500), N('T', 'Temperatura del tablero', '°C', '', 40)],
      calc: function (v, s) {
        var V = [230, 230, 460][v.red], In = EP.flcMotor(v.hp, V, 3), Is = 1.15 * In, kd = (1 - Math.max(0, v.alt - 1000) / 10000) * (1 - Math.max(0, v.T - 40) / 100), Ir = (v.m === 0 ? Is : In) / kd;
        var M = EP.modeloPowtran(v.red + 1, Ir), ft = v.L / 0.3048, f = v.m === 0 ? (V >= 380 ? (ft < 50 ? 0 : (ft <= 800 ? 1 : 2)) : (ft < 50 ? 0 : (ft <= 1000 ? 1 : 2))) : (v.L <= 30 ? 0 : (v.L <= 150 ? 1 : 2));
        s.num('Ir', 'Corriente requerida', Ir, 'A', 2, 'I_req = I_máx / k_d', { 'I_máx': [v.m === 0 ? Is : In, 'A', v.m === 0 ? '1.15 FLC (amperes máximos)' : 'FLC'], k_d: [kd, '—', 'Altitud y temperatura', 3] });
        s.txt('M', 'Modelo', M ? M.nom + ' · ' + M.kw + ' kW · ' + M.Iout + ' A' : 'Fuera de rango: dos variadores o más tensión', 'Primer modelo con I ≥ I_req', { big: true });
        s.txt('f', 'Filtro de salida', ['Ninguno', 'dV/dt o reactancia', 'Senoidal'][f], 'Franklin AIM por longitud');
        if (M) s.num('Ib', 'Interruptor de entrada', EP.next(1.5 * M.Iin, [6, 10, 15, 20, 25, 30, 32, 40, 50, 63, 70, 80, 100, 125, 150, 160, 175, 200, 225, 250, 300, 350, 400, 500, 600, 800, 1000, 1200]), 'A', 0, 'I_b = 1.5 I_entrada', null);
        s.chk('Red monofásica', v.red === 0 && v.hp > 10 ? EP.NO : EP.CUMPLE, 'Monofásica hasta 10 hp', 'Servicio trifásico.');
        s.nota('Para la programación completa por marca cree un proyecto de pozo: la pestaña Variador entrega cada parámetro.');
      } },
    { id: 'V02', a: 3, t: 'Ahorro de energía con variador en una bomba', kw: 'ahorro energia variador recuperacion inversion retorno payback cuanto ahorro con variador valvula estrangulada',
      para: 'Estimar el ahorro de controlar el caudal con variador en vez de válvula.', base: 'Con variador P ∝ (Q/Q_n)³ (más carga estática); con válvula P ≈ P_n (0.6 + 0.4 Q/Q_n).',
      ins: [N('P', 'Potencia del motor a plena carga', 'kW', '', 30), N('q', 'Caudal promedio requerido', '% del nominal', '', 75), N('hs', 'Carga estática', '% de la carga total', 'Pozo profundo 60–80 %; recirculación 0–20 %.', 50), N('h', 'Horas por año', 'h', '', 6000), N('t', 'Tarifa', 'Q/kWh', '', 1.45), N('c', 'Costo del variador instalado', 'Q', '', 45000)],
      calc: function (v, s) {
        var x = v.q / 100, hs = v.hs / 100, Pv = v.P * x * (hs + (1 - hs) * x * x) / 0.96, Pa = v.P * (0.6 + 0.4 * x), A = (Pa - Pv) * v.h * v.t;
        s.num('Pa', 'Potencia con válvula', Pa, 'kW', 2, 'P_v = P_n (0.6 + 0.4 q)', { P_n: [v.P, 'kW', 'Nominal'], q: [x, '—', 'Fracción de caudal'] });
        s.num('Pv', 'Potencia con variador', Pv, 'kW', 2, 'P_VFD = P_n q (h_s + (1 − h_s) q²) / 0.96', { P_n: [v.P, 'kW', 'Nominal'], q: [x, '—', 'Fracción de caudal'], h_s: [hs, '—', 'Fracción estática'] });
        s.num('A', 'Ahorro anual', A, 'Q/año', 0, 'A = (P_v − P_VFD) h t', null, { big: true });
        s.num('pb', 'Recuperación de la inversión', A > 0 ? v.c / A * 12 : NaN, 'meses', 1, 'n = C / A', null);
        if (hs > 0.7) s.nota('Con carga estática alta el ahorro baja: no reduzca la frecuencia por debajo de la que vence la carga estática.');
      } }
  ];

  /** Sinónimos para el buscador (palabra del usuario → palabra de las herramientas). */
  var SIN = { breaker: 'interruptor', flipon: 'interruptor', taco: 'interruptor', pastilla: 'interruptor', alambre: 'cable', conductor: 'cable', voltaje: 'tension', amperaje: 'corriente', amperios: 'corriente', amperes: 'corriente',
    trafo: 'transformador', planta: 'generador', bajo: 'caida', motobomba: 'bomba', hp: 'potencia', caballos: 'potencia', tubo: 'tuberia', ducto: 'tuberia', charola: 'escalerilla', bandeja: 'escalerilla',
    multa: 'recargo', penalizacion: 'recargo', vfd: 'variador', inversor: 'variador', drive: 'variador', ohm: 'resistencia', megger: 'aislamiento', luz: 'iluminacion', lampara: 'iluminacion' };
  EP.norm = function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ ]/g, ' '); };
  var STOP = { de: 1, la: 1, el: 1, en: 1, un: 1, una: 1, que: 1, y: 1, a: 1, para: 1, con: 1, mi: 1, me: 1, se: 1, los: 1, las: 1, por: 1, del: 1, al: 1, es: 1, como: 1, hay: 1, no: 1, muy: 1, cuanto: 0 };
  function raiz(w) { return w.length > 5 ? w.replace(/(es|s)$/, '').slice(0, Math.max(5, w.length - 2)) : w.replace(/s$/, ''); }
  /** Busca herramientas por el problema escrito con palabras comunes. Devuelve [{h, p}] ordenado. */
  EP.buscar = function (q, extra) {
    var ws = EP.norm(q).split(/\s+/).filter(function (w) { return w && !STOP[w]; }).map(function (w) { return raiz(SIN[w] || w); });
    if (!ws.length) return [];
    var lista = EP.HERR.concat(extra || []);
    return lista.map(function (h) {
      var tt = EP.norm(h.t), body = EP.norm(h.kw + ' ' + h.para + ' ' + (h.base || '')), p = 0;
      ws.forEach(function (w) {
        if (tt.indexOf(w) >= 0) p += 3;
        if (body.indexOf(w) >= 0) p += 2;
      });
      if (EP.norm(h.kw).indexOf(EP.norm(q).trim()) >= 0) p += 5;
      return { h: h, p: p };
    }).filter(function (x) { return x.p > 0; }).sort(function (a, b) { return b.p - a.p; });
  };

  /** Ejecuta una herramienta con los valores crudos (texto) del formulario. */
  EP.resolver = function (h, raw) {
    var v = {}, faltan = [];
    h.ins.forEach(function (c) {
      var x = raw[c.id];
      if (c.t === 'sel') { var i = c.ops.indexOf(x); if (i < 0) { if (x === undefined || x === '') faltan.push(c.l); } v[c.id] = i; return; }
      var n = (x === undefined || x === '') ? NaN : Number(String(x).replace(',', '.'));
      if (!EP.ok(n)) { if (c.opt) n = c.dflt; else faltan.push(c.l); }
      v[c.id] = n;
    });
    var s = new EP.Sec(h.id, h.t);
    if (faltan.length) return { sec: s, faltan: faltan };
    try { h.calc(v, s); } catch (e) { s.nota('No se pudo calcular con esos datos: revise que sean coherentes.'); }
    return { sec: s, faltan: [] };
  };
})(typeof window !== 'undefined' ? window : globalThis);
