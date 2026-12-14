/* Cálculo del pozo (mecánico y artesanal): hidráulica A → B, bomba, motor, cable sumergible y obra.
   Fórmulas idénticas a los cuantificadores X-02 y X-03 del Libro 5 (Cap. 23). */
(function (root) {
  'use strict';
  var EP = root.EP, G = 9.81;

  /** Cable por caída de tensión y ampacidad (índice en EP.COND; -1 si ninguno cumple). */
  EP.cablePorCaida = function (I, L, V, k, dVmax, fp, Ireq, tabla) {
    tabla = tabla || EP.COND.a75; fp = fp || 0.85;
    var sn = Math.sin(Math.acos(fp));
    for (var i = 0; i < EP.COND.n; i++) {
      var dv = 100 * k * I * L / 1000 * (EP.COND.R[i] * fp + EP.COND.X[i] * sn) / V;
      if (dv <= dVmax + 1e-9 && tabla[i] >= Ireq - 1e-9) return i;
    }
    return -1;
  };
  EP.caida = function (I, L, V, k, i, fp) {
    fp = fp || 0.85;
    return 100 * k * I * L / 1000 * (EP.COND.R[i] * fp + EP.COND.X[i] * Math.sin(Math.acos(fp))) / V;
  };

  /**
   * Calcula el pozo. rd = lector, tipo 'mec' o 'art'. Devuelve { secs, P } con P = valores para los demás módulos.
   */
  EP.calcPozo = function (rd, tipo) {
    var L = rd.lee, art = tipo === 'art', P = {};
    var red = L('red'), RED = EP.REDES[EP.ok(red) ? red : 0];
    var Q = L('Q'), NE = L('NE'), Pz = L('P'), Lb = L('Lb');
    var zA = L('zA'), D1 = L('D1'), z1 = L('z1'), D2 = L('D2'), zB = L('zB'), PB = L('PB'), matl = L('matl');
    var nck = L('nck'), ncc = L('ncc'), nvc = L('nvc'), nmd = L('nmd'), n90 = L('n90'), n45 = L('n45'), nte = L('nte'), nvl = L('nvl'), nsal = L('nsal'), fK = L('fK');
    var Lh = L('Lh'), eb = L('eb'), em = L('em'), hb = L('hb'), dm = L('dm'), tar = L('tar'), alt = L('alt');
    var ND, Lc, dev = 0, Cs, Lr, Da;
    var hid = new EP.Sec('hid', 'Hidráulica del pozo al punto B', art ? 'pozo_excavado' : 'aforo_foto');

    // ---------------------------------------------------------------- niveles
    if (art) {
      var sd = L('sd');
      ND = NE + sd;
      hid.num('ND', 'Nivel dinámico', ND, 'm', 2, 'ND = NE + s', { NE: [NE, 'm', 'Nivel estático'], s: [sd, 'm', 'Abatimiento al bombear'] });
      Lc = Lb;
    } else {
      Cs = L('Cs'); Lr = L('Lr'); Da = L('Da'); dev = L('dev');
      ND = NE + Q / Cs;
      hid.num('ND', 'Nivel dinámico', ND, 'm', 1, 'ND = NE + Q / C_s', { NE: [NE, 'm', 'Nivel estático de diseño'], Q: [Q, 'L/s', 'Caudal de diseño'], C_s: [Cs, 'L/s/m', 'Caudal específico del pozo'] });
      Lc = Lb / Math.cos(EP.rad(dev));
      hid.num('Lc', 'Longitud real de la columna (por la desviación)', Lc, 'm', 1, 'L_c = L_b / cos θ', { L_b: [Lb, 'm', 'Profundidad vertical de la bomba'], 'θ': [dev, '°', 'Desviación del pozo'] });
    }
    // ---------------------------------------------------------------- diámetros
    var Dtc = 1000 * Math.sqrt(4 * Q / 1000 / (Math.PI * 2));
    var kc = EP.kDiam(Dtc, 4), Dic = EP.dInt(kc, 4);
    var Dtl = 1000 * Math.sqrt(4 * Q / 1000 / (Math.PI * 1.2));
    var kl = EP.ok(matl) ? EP.kDiam(Dtl, matl) : NaN, Dil = EP.ok(kl) ? EP.dInt(kl, matl) : NaN;
    hid.num('Dtc', 'Diámetro teórico de la columna (v = 2 m/s)', Dtc, 'mm', 1, 'D_t,c = √(4 Q / (π v_c))', { Q: [Q / 1000, 'm³/s', 'Caudal', 4], v_c: [2, 'm/s', 'Velocidad de diseño en la columna'] });
    hid.txt('col', 'Columna de bombeo (acero galvanizado cédula 40)', EP.ok(Q) ? EP.TUBO.nom[kc] + ' · D interior ' + EP.fmt(Dic, 1) + ' mm' : '', 'Primer diámetro con D_i ≥ D_t,c');
    hid.num('Dtl', 'Diámetro teórico de la línea (v = 1.2 m/s)', Dtl, 'mm', 1, 'D_t,l = √(4 Q / (π v_l))', { Q: [Q / 1000, 'm³/s', 'Caudal', 4], v_l: [1.2, 'm/s', 'Velocidad de diseño en la línea'] });
    hid.txt('lin', 'Línea de conducción', EP.ok(kl) ? EP.TUBO.nom[kl] + ' ' + EP.TUBO.matCorto[matl] + ' · D interior ' + EP.fmt(Dil, 1) + ' mm' : '', 'Primer diámetro comercial con D_i ≥ D_t,l');
    // ---------------------------------------------------------------- recorrido y pérdidas
    var L1 = Math.sqrt(D1 * D1 + Math.pow(z1 - zA, 2)), Ll = L1 + Math.sqrt(D2 * D2 + Math.pow(zB - z1, 2));
    var Hz = zB - zA;
    hid.num('Ll', 'Longitud real de la línea A → B', Ll, 'm', 1, 'L_l = √(D_1² + (z_1 − z_A)²) + √(D_2² + (z_B − z_1)²)', { D_1: [D1, 'm', 'Distancia horizontal A → quiebre'], z_1: [z1, 'm', 'Cota del quiebre'], z_A: [zA, 'm', 'Cota del brocal'], D_2: [D2, 'm', 'Distancia horizontal quiebre → B'], z_B: [zB, 'm', 'Cota de llegada'] });
    hid.num('Hz', 'Desnivel del brocal a la llegada', Hz, 'm', 2, 'H_z = z_B − z_A', { z_B: [zB, 'm', 'Cota de llegada'], z_A: [zA, 'm', 'Cota del brocal'] });
    var vc = Q / 1000 / (Math.PI / 4 * Math.pow(Dic / 1000, 2)), vl = Q / 1000 / (Math.PI / 4 * Math.pow(Dil / 1000, 2));
    hid.num('vc', 'Velocidad en la columna', vc, 'm/s', 2, 'v_c = Q / (π D_i,c² / 4)', { Q: [Q / 1000, 'm³/s', 'Caudal', 4], 'D_i,c': [Dic / 1000, 'm', 'Diámetro interior de la columna', 4] });
    hid.num('vl', 'Velocidad en la línea', vl, 'm/s', 2, 'v_l = Q / (π D_i,l² / 4)', { Q: [Q / 1000, 'm³/s', 'Caudal', 4], 'D_i,l': [Dil / 1000, 'm', 'Diámetro interior de la línea', 4] });
    var Cl = EP.ok(matl) ? EP.TUBO.chw[matl] : NaN;
    var hfc = EP.hw(Lc, Q, 120, Dic), hfl = EP.hw(Ll, Q, Cl, Dil);
    hid.num('hfc', 'Pérdida por fricción en la columna', hfc, 'm', 2, 'h_f,c = 10.67 L_c Q^1.852 / (C^1.852 D_i,c^4.87)', { L_c: [Lc, 'm', 'Longitud de la columna'], Q: [Q / 1000, 'm³/s', 'Caudal', 4], C: [120, '—', 'Coeficiente de Hazen-Williams del acero', 0], 'D_i,c': [Dic / 1000, 'm', 'Diámetro interior', 4] });
    hid.num('hfl', 'Pérdida por fricción en la línea', hfl, 'm', 2, 'h_f,l = 10.67 L_l Q^1.852 / (C^1.852 D_i,l^4.87)', { L_l: [Ll, 'm', 'Longitud de la línea'], Q: [Q / 1000, 'm³/s', 'Caudal', 4], C: [Cl, '—', 'Coeficiente de Hazen-Williams', 0], 'D_i,l': [Dil / 1000, 'm', 'Diámetro interior', 4] });
    var SKc = fK * (2.5 * nck + 0.75 * ncc + 0.2 * nvc + 5 * nmd), SKl = fK * (0.75 * n90 + 0.35 * n45 + 0.4 * nte + 0.2 * nvl + 1 * nsal);
    var hmc = SKc * vc * vc / (2 * G), hml = SKl * vl * vl / (2 * G), hm = hmc + hml;
    hid.num('SKc', 'Suma de coeficientes K del cabezal y la columna', SKc, '—', 2, 'ΣK_c = f_K (2.5 n_ck + 0.75 n_cc + 0.2 n_vc + 5 n_md)', { f_K: [fK, '—', 'Factor de ajuste de K'], n_ck: [nck, '', 'Válvulas check', 0], n_cc: [ncc, '', 'Codos 90° del cabezal', 0], n_vc: [nvc, '', 'Compuertas del cabezal', 0], n_md: [nmd, '', 'Medidores de caudal', 0] });
    hid.num('SKl', 'Suma de coeficientes K de la línea', SKl, '—', 2, 'ΣK_l = f_K (0.75 n_90 + 0.35 n_45 + 0.4 n_T + 0.2 n_vl + 1.0 n_sal)', { f_K: [fK, '—', 'Factor de ajuste de K'], n_90: [n90, '', 'Codos de 90°', 0], n_45: [n45, '', 'Codos de 45°', 0], n_T: [nte, '', 'Tees', 0], n_vl: [nvl, '', 'Compuertas de la línea', 0], n_sal: [nsal, '', 'Salida libre', 0] });
    hid.num('hm', 'Pérdidas en accesorios (total)', hm, 'm', 2, 'h_m = ΣK_c v_c² / (2g) + ΣK_l v_l² / (2g)', { 'ΣK_c': [SKc, '—', 'Suma de K del cabezal'], v_c: [vc, 'm/s', 'Velocidad en la columna'], 'ΣK_l': [SKl, '—', 'Suma de K de la línea'], v_l: [vl, 'm/s', 'Velocidad en la línea'], g: [G, 'm/s²', 'Gravedad'] });
    var TDH = ND + Hz + PB + hfc + hfl + hm;
    hid.num('TDH', 'Carga dinámica total', TDH, 'm', 1, 'TDH = ND + H_z + P_B + h_f,c + h_f,l + h_m', { ND: [ND, 'm', 'Nivel dinámico'], H_z: [Hz, 'm', 'Desnivel brocal → B'], P_B: [PB, 'm', 'Presión requerida en B'], 'h_f,c': [hfc, 'm', 'Fricción en la columna'], 'h_f,l': [hfl, 'm', 'Fricción en la línea'], h_m: [hm, 'm', 'Pérdidas en accesorios'] }, { big: true });
    var Pq = zA + (TDH - ND - hfc - hmc) - (hfl + hml) * L1 / Ll - z1;
    hid.num('Pq', 'Presión en el quiebre intermedio del terreno', Pq, 'm', 1, 'P_q = z_A + (TDH − ND − h_f,c − h_m,c) − (h_f,l + h_m,l) L_1 / L_l − z_1', { z_A: [zA, 'm', 'Cota del brocal'], TDH: [TDH, 'm', 'Carga dinámica total'], ND: [ND, 'm', 'Nivel dinámico'], 'h_f,c': [hfc, 'm', 'Fricción en la columna'], 'h_m,c': [hmc, 'm', 'Pérdidas del cabezal'], 'h_f,l': [hfl, 'm', 'Fricción en la línea'], 'h_m,l': [hml, 'm', 'Pérdidas en accesorios de la línea'], L_1: [L1, 'm', 'Longitud real A → quiebre'], L_l: [Ll, 'm', 'Longitud real de la línea'], z_1: [z1, 'm', 'Cota del quiebre'] });
    var pn = EP.ok(matl) ? EP.TUBO.pnPsi[matl] : NaN;
    var pBrocal = TDH - ND;
    hid.num('pBrocal', 'Presión de operación en el brocal', pBrocal / 0.70307, 'psi', 0, 'P_br = (TDH − ND) / 0.70307', { TDH: [TDH, 'm', 'Carga dinámica total'], ND: [ND, 'm', 'Nivel dinámico'] });
    // curva del sistema para la gráfica
    hid.graf = { tipo: 'curva', xl: 'Caudal Q (L/s)', yl: 'Carga H (m)', titulo: 'Curva del sistema A → B', px: Q, py: TDH,
      f: function (x) { return art ? ND + Hz + PB + (hfc + hfl) * Math.pow(x / Q, 1.852) + hm * Math.pow(x / Q, 2) : NE + x / Cs + Hz + PB + (hfc + hfl) * Math.pow(x / Q, 1.852) + hm * Math.pow(x / Q, 2); },
      x0: 0, x1: (art ? 2 : 1.5) * Q };

    // ---------------------------------------------------------------- bomba y motor
    var bm = new EP.Sec('bomba', 'Bomba, motor y cable', art ? 'bomba_centrifuga' : 'equipo_sumergible');
    var Pb = 9.81 * Q / 1000 * TDH / (eb / 100), Pbhp = Pb / 0.7457;
    bm.num('Pb', 'Potencia al freno de la bomba', Pb, 'kW', 2, 'P_b = ρ g Q TDH / η_b', { 'ρ': [1000, 'kg/m³', 'Densidad del agua', 0], g: [G, 'm/s²', 'Gravedad'], Q: [Q / 1000, 'm³/s', 'Caudal', 4], TDH: [TDH, 'm', 'Carga dinámica total'], 'η_b': [eb / 100, '—', 'Eficiencia de la bomba'] });
    bm.num('Pbhp', 'Potencia al freno en caballos', Pbhp, 'hp', 2, 'P_b,hp = P_b / 0.7457', { P_b: [Pb, 'kW', 'Potencia al freno'] });
    var mot = Pbhp <= 0.5 ? 0.5 : EP.next(Pbhp, EP.FUENTE.HP);
    var rr = EP.FUENTE.HP.indexOf(mot), EQ = EP.FUENTE.EQ[rr] || {};
    bm.num('mot', 'Motor estándar', mot, 'hp', 2, 'P_motor = primer estándar ≥ P_b,hp', null, { big: true });
    // tensión y sistema
    var V, sis, sup = false, sucm = NaN;
    if (art) {
      sis = (red === 3 || (red === 4 && Pbhp <= 3)) ? 2 : 1;
      V = [480, 240, 208, 240, 240][red];
      sucm = 7 - alt / 900;
      sup = ND + 0.5 <= sucm;
      bm.num('sucm', 'Succión máxima de una bomba de superficie', sucm, 'm', 2, 'h_s,máx = 7 − alt / 900', { alt: [alt, 'm', 'Altitud del sitio', 0] });
    } else {
      sis = 1;
      V = [480, 240, 208, 240, (Pbhp >= 12 ? 480 : 240)][red];
    }
    var fam = Q <= 3.5 ? 0 : Q <= 14 ? 1 : Q <= 35 ? 2 : Q <= 65 ? 3 : 4, B = EP.FUENTE.BOMB[fam];
    var etapas = EP.roundup(TDH / (art ? 7 : B.hEt), 0);
    var bombaTxt;
    if (art) bombaTxt = sup ? 'Centrífuga de superficie (o de chorro si la succión pasa de 6 m) para ' + EP.fmt(Q, 1) + ' L/s a ' + EP.fmt(TDH, 0) + ' m; succión de ' + EP.fmt(ND + 0.5, 1) + ' m dentro del límite de ' + EP.fmt(sucm, 1) + ' m'
      : 'Sumergible de 4 in de ' + etapas + ' etapas para ' + EP.fmt(Q, 1) + ' L/s a ' + EP.fmt(TDH, 0) + ' m: el agua está fuera del alcance de succión';
    else bombaTxt = B.fam + ' de ' + etapas + ' etapas para ' + EP.fmt(Q, 1) + ' L/s a ' + EP.fmt(TDH, 0) + ' m; ' + B.ademe;
    bm.txt('bomba', 'Bomba recomendada', EP.ok(TDH) ? bombaTxt : '', art ? 'Succión ≤ 7 − alt/900 → superficie; si no, sumergible con ⌈TDH / 7 m⌉ etapas' : 'Familia por caudal; etapas = ⌈TDH / carga por etapa⌉', { big: true });
    var Ia1 = EQ.i1f, Ia;
    if (sis === 2) Ia = (Ia1 > 0 ? Ia1 : EQ.i230) * 230 / V;
    else Ia = (V < 300 ? EQ.i230 : EQ.i460) * (V < 300 ? 230 : 460) / V;
    var kcab = sis === 2 ? 2 : Math.sqrt(3);
    bm.num('V', 'Tensión de servicio del motor', V, 'V', 0, '', null);
    bm.num('Ia', 'Corriente de plena carga del motor', Ia, 'A', 1, 'I = I_tabla · V_tabla / V', { I_tabla: [sis === 2 ? (Ia1 > 0 ? Ia1 : EQ.i230) : (V < 300 ? EQ.i230 : EQ.i460), 'A', 'Corriente de tabla NEC 430.248 / 430.250', 1], V_tabla: [sis === 2 || V < 300 ? 230 : 460, 'V', 'Tensión de la tabla', 0], V: [V, 'V', 'Tensión de servicio', 0] });
    var Lk = art ? ((sup ? 0 : Lb) + Lh + 3) * 1.05 : (Lc + Lh + 5) * 1.05;
    bm.num('Lk', 'Longitud del cable del tablero al motor', Lk, 'm', 0, art ? 'L_k = (L_b + L_h + 3) · 1.05' : 'L_k = (L_c + L_h + 5) · 1.05', art ? { L_b: [sup ? 0 : Lb, 'm', 'Profundidad de la bomba (0 si es de superficie)'], L_h: [Lh, 'm', 'Tramo horizontal al tablero'] } : { L_c: [Lc, 'm', 'Longitud de la columna'], L_h: [Lh, 'm', 'Tramo horizontal al tablero'] });
    var Isf = 1.15 * Ia;
    var Radm = (5 * V / (100 * kcab * Isf * Lk / 1000) - 0.12 * Math.sin(Math.acos(0.85))) / 0.85;
    var ix = EP.cablePorCaida(Isf, Lk, V, kcab, 5, 0.85, 1.25 * Isf);
    var dVk = ix >= 0 ? EP.caida(Isf, Lk, V, kcab, ix, 0.85) : NaN;
    bm.num('Isf', 'Corriente con factor de servicio', Isf, 'A', 1, 'I_SF = 1.15 · I', { I: [Ia, 'A', 'Corriente de plena carga'] });
    bm.num('Radm', 'Resistencia admisible del cable (ΔV = 5 %)', Radm, 'Ω/km', 4, 'R_adm = (ΔV V / (100 k I_SF L_k) − X sen φ) / cos φ', { 'ΔV': [5, '%', 'Caída máxima', 0], V: [V, 'V', 'Tensión', 0], k: [kcab, '—', '√3 trifásico o 2 monofásico', 3], I_SF: [Isf, 'A', 'Corriente con factor de servicio'], L_k: [Lk / 1000, 'km', 'Longitud del cable', 3], X: [0.12, 'Ω/km', 'Reactancia típica', 2], 'φ': ['acos 0.85', '', 'Ángulo del factor de potencia'] });
    bm.txt('cab', 'Cable sumergible (cobre, 3 conductores + tierra)', ix >= 0 ? EP.COND.cal[ix] + ' · ' + EP.roundup(Lk, 0) + ' m · caída ' + EP.fmt(dVk, 2) + ' %' : (EP.ok(Lk) ? 'Ningún calibre cumple: subir la tensión o acercar el tablero' : ''), 'Primer calibre con ΔV ≤ 5 % y ampacidad ≥ 1.25 · I_SF', { big: true });
    bm.num('dVk', 'Caída de tensión en el cable del motor', dVk, '%', 2, 'ΔV = 100 k I_SF L_k (R cos φ + X sen φ) / V', { k: [kcab, '—', '√3 o 2', 3], I_SF: [Isf, 'A', 'Corriente con factor de servicio'], L_k: [Lk / 1000, 'km', 'Longitud', 3], R: [ix >= 0 ? EP.COND.R[ix] : NaN, 'Ω/km', 'Resistencia del calibre', 4], X: [ix >= 0 ? EP.COND.X[ix] : NaN, 'Ω/km', 'Reactancia del calibre', 4], V: [V, 'V', 'Tensión', 0] });
    // arranque
    var arrq = L('arrq'), arrAuto = mot <= 7.5 ? 1 : (mot <= 25 ? 2 : 3);
    var arrSel = arrq > 0 ? arrq : arrAuto;
    var conVfd = arrSel === 3;
    bm.txt('arr', 'Arranque', arrq > 0 ? EP.ARRANQUES[arrq] + ' (elegido)' : EQ.arranque, 'Regla del Libro 5 según la potencia');
    var tabTxt = sis === 2 ? 'Caja de control del motor monofásico (capacitor y relevador de arranque), interruptor termomagnético, protector contra marcha en seco y bajo voltaje, pararrayos de baja tensión y control por nivel o por presión' : EQ.tablero;
    bm.txt('tab', 'Tablero eléctrico de la bomba', tabTxt, 'Equipo por potencia (Libro 5, hoja Equipo eléctrico)');
    var brk = V < 300 ? EQ.brk230 : EQ.brk460;
    bm.num('brk', 'Interruptor principal del motor', brk, 'A', 0, 'I_int ≈ 1.75 · I → tamaño comercial', null, { big: true });
    bm.txt('vfdTxt', 'Variador de frecuencia (si se usa)', '≥ ' + EP.fmt(1.1 * Isf, 0) + ' A a ' + V + ' V. ' + (EQ.variador || '') + ' Series: ' + (EQ.series || ''), 'I_VFD ≥ 1.1 · I_SF');
    bm.num('kva', 'Transformador mínimo para la bomba', EQ.kva, 'kVA', 1, 'S ≥ 1.25 P / (η FP), tamaño normalizado', null);
    bm.num('gen', 'Generador de respaldo', EQ.gen, 'kW', 0, 'P_gen = 2 a 3 veces la potencia del motor', null);
    var man = EP.next(2 * (TDH - ND) / 0.70307, [60, 100, 160, 200, 300, 400, 600]);
    bm.num('man', 'Escala del manómetro del cabezal', man, 'psi', 0, 'Escala = primera ≥ 2 (TDH − ND) / 0.70307', { TDH: [TDH, 'm', 'Carga dinámica total'], ND: [ND, 'm', 'Nivel dinámico'] });
    // energía
    var en = new EP.Sec('energia', 'Energía y costo de operación del bombeo', 'medidor_foto');
    var Pin = Pb / (em / 100), Em = Pin * hb * dm, cm3 = Em * tar / (3.6 * Q * hb * dm);
    en.num('Pin', 'Potencia eléctrica de entrada', Pin, 'kW', 2, 'P_e = P_b / η_m', { P_b: [Pb, 'kW', 'Potencia al freno'], 'η_m': [em / 100, '—', 'Eficiencia del motor'] });
    en.num('Em', 'Energía mensual del bombeo', Em, 'kWh/mes', 0, 'E = P_e · h_b · d', { P_e: [Pin, 'kW', 'Potencia de entrada'], h_b: [hb, 'h/día', 'Horas de bombeo'], d: [dm, 'días', 'Días por mes', 0] });
    en.num('Cm', 'Costo mensual de la energía del bombeo', Em * tar, 'Q/mes', 0, 'C_E = E · t', { E: [Em, 'kWh/mes', 'Energía mensual', 0], t: [tar, 'Q/kWh', 'Tarifa'] });
    en.num('cm3', 'Costo de energía por metro cúbico', cm3, 'Q/m³', 3, 'c = E · t / (3.6 Q h_b d)', { E: [Em, 'kWh/mes', 'Energía mensual', 0], t: [tar, 'Q/kWh', 'Tarifa'], Q: [Q, 'L/s', 'Caudal'], h_b: [hb, 'h/día', 'Horas'], d: [dm, 'días', 'Días', 0] });
    en.num('Vm', 'Volumen bombeado por mes', 3.6 * Q * hb * dm, 'm³/mes', 0, 'V = 3.6 Q h_b d', { Q: [Q, 'L/s', 'Caudal'], h_b: [hb, 'h/día', 'Horas'], d: [dm, 'días', 'Días', 0] });

    // ---------------------------------------------------------------- verificaciones hidráulicas
    hid.chk('Sumergencia de la bomba', art ? (Lb <= Pz - 0.3 ? EP.CUMPLE : EP.NO) : (Lb >= ND + 3 ? EP.CUMPLE : EP.NO), art ? 'L_b ≤ P − 0.3 m (no succionar lodo)' : 'L_b ≥ ND + 3 m', art ? 'Subir la bomba.' : 'Bajar la bomba o reducir el caudal.');
    hid.chk('Presión en el punto alto', Pq >= 5 ? EP.CUMPLE : (Pq >= 0 ? EP.REVISAR : EP.NO), 'P_q ≥ 5 m en el quiebre del terreno', 'Válvula de aire, mayor diámetro o cambiar el trazo.');
    hid.chk('Velocidad en la línea', vl >= 0.5 && vl <= 1.6 ? EP.CUMPLE : EP.REVISAR, '0.5 ≤ v_l ≤ 1.6 m/s', 'Cambiar el diámetro.');
    hid.chk('Clase de la tubería de la línea', pBrocal <= pn * 0.70307 * 0.8 ? EP.CUMPLE : (pBrocal <= pn * 0.70307 ? EP.REVISAR : EP.NO), 'Presión en el brocal ≤ 80 % de la presión nominal (margen para golpe de ariete)', 'Subir de clase o verificar el golpe de ariete.');
    bm.chk('Cable del motor', ix >= 0 ? EP.CUMPLE : EP.NO, 'Calibre disponible con ΔV ≤ 5 % (máximo 750 kcmil)', 'Subir la tensión o acercar el tablero.');
    if (!art) {
      bm.chk('Ademe para la bomba', Da >= B.ademeMin ? EP.CUMPLE : EP.NO, 'Ademe ≥ ' + B.ademeMin + ' in que pide la familia ' + B.fam, 'Ademe mayor o dos pozos de menor caudal.');
      bm.chk('Bomba sobre la rejilla', Lb <= Pz - Lr ? EP.CUMPLE : EP.REVISAR, 'L_b ≤ P − L_r (techo aproximado de la rejilla)', 'Usar camisa de enfriamiento si la bomba queda frente a la rejilla.');
      bm.chk('Red para el motor', red === 3 && mot > 10 ? EP.NO : EP.CUMPLE, 'Red monofásica solo hasta 10 hp con variador', 'Pedir red trifásica o transformador propio.');
    } else {
      bm.chk('Potencia para pozo artesanal', mot <= 5 ? EP.CUMPLE : EP.REVISAR, 'Motor ≤ 5 hp (más potencia pide pozo mecánico)', 'Evaluar un pozo perforado.');
    }

    var secs = [hid, bm];
    // ---------------------------------------------------------------- obra del pozo
    var ob = new EP.Sec('obra', art ? 'Obra del pozo artesanal' : 'Construcción del pozo mecánico', art ? 'brocal_pozo' : 'perforadora');
    var Q_ = {};
    if (!art) {
      var Van = Math.PI / 4 * (Math.pow((Da + 5) * 0.0254, 2) - Math.pow((Da + 0.75) * 0.0254, 2));
      var Vg = Van * (Pz - 23) * 1.25;
      ob.num('Dp', 'Diámetro de perforación', Da + 5, 'in', 1, 'D_p = D_a + 5 in', { D_a: [Da, 'in', 'Diámetro del ademe'] });
      ob.num('Van', 'Volumen anular por metro', Van, 'm³/m', 4, 'V_an = π/4 (D_p² − D_e²)', { D_p: [(Da + 5) * 0.0254, 'm', 'Diámetro de perforación', 4], D_e: [(Da + 0.75) * 0.0254, 'm', 'Diámetro exterior del ademe', 4] });
      ob.num('Vg', 'Grava del empaque', Vg, 'm³', 2, 'V_g = V_an (P − 23) · 1.25', { V_an: [Van, 'm³/m', 'Volumen anular por metro', 4], P: [Pz, 'm', 'Profundidad', 0] });
      ob.num('nAd', 'Tubos de ademe ciego de 6 m', EP.roundup((Pz - Lr) / 6, 0), 'u', 0, 'n = ⌈(P − L_r) / 6⌉', { P: [Pz, 'm', 'Profundidad', 0], L_r: [Lr, 'm', 'Longitud de rejilla', 0] });
      ob.num('nRej', 'Tramos de rejilla de 6 m', EP.roundup(Lr / 6, 0), 'u', 0, 'n = ⌈L_r / 6⌉', { L_r: [Lr, 'm', 'Longitud de rejilla', 0] });
      ob.num('sCem', 'Cemento del sello sanitario', EP.roundup(Van * 20 * 1.25 * 29.4, 0), 'sacos', 0, 'n = ⌈V_an · 20 m · 1.25 · 29.4⌉', { V_an: [Van, 'm³/m', 'Volumen anular', 4] });
      ob.num('sBen', 'Bentonita en pastillas del tapón', EP.roundup(Van * 3 * 1.25 * 53, 0), 'sacos', 0, 'n = ⌈V_an · 3 m · 1.25 · 53⌉', { V_an: [Van, 'm³/m', 'Volumen anular', 4] });
      ob.num('nCen', 'Centralizadores', EP.roundup(Pz / 12, 0) + 1, 'u', 0, 'n = ⌈P / 12⌉ + 1', { P: [Pz, 'm', 'Profundidad', 0] });
      Q_ = { Van: Van, Vg: Vg };
    } else {
      var D = L('D'), e = L('e'), ha = L('ha'), hbr = L('hbr'), ebr = L('ebr'), rl = L('rl'), el = L('el'), Lcan = L('Lcan'), egr = L('egr'), rend = L('rend'), ccl = L('ccl'), pcl = L('pcl'), dl = L('dl'), Qsr = L('Qsr');
      var Vex = Math.PI / 4 * Math.pow(D + 2 * e, 2) * Pz, nan = EP.roundup(Pz / ha, 0), nperf = Math.min(nan, EP.roundup(Math.max(0, Pz - NE) / ha, 0));
      var Vcc = Math.PI / 4 * (Math.pow(D + 2 * ebr, 2) - D * D) * hbr + (rl > 0 ? Math.PI / 4 * Math.max(0, Math.pow(2 * rl, 2) - Math.pow(D + 2 * ebr, 2)) * el : 0) + 0.025 * Lcan;
      var Vgr = Math.PI / 4 * D * D * egr, dias = EP.roundup(Pz / rend * 1.2, 0), gcl = Math.PI / 4 * D * D * Math.max(0, Pz - NE) * ccl / (pcl / 100);
      var scem = EP.roundup(Vcc * 8, 0), Vu = Math.max(0, Math.PI / 4 * D * D * (Pz - ND - 0.5)), tv = Vu * 1000 / Q / 60;
      ob.num('Vex', 'Volumen de excavación', Vex, 'm³', 2, 'V_ex = π/4 (D + 2e)² P', { D: [D, 'm', 'Diámetro interior'], e: [e, 'm', 'Espesor del revestimiento'], P: [Pz, 'm', 'Profundidad'] });
      ob.num('nan', 'Anillos de concreto', nan, 'u', 0, 'n_an = ⌈P / h_a⌉', { P: [Pz, 'm', 'Profundidad'], h_a: [ha, 'm', 'Altura del anillo'] });
      ob.num('nperf', 'Anillos porosos o perforados (zona con agua)', nperf, 'u', 0, 'n_p = ⌈(P − NE) / h_a⌉', { P: [Pz, 'm', 'Profundidad'], NE: [NE, 'm', 'Nivel estático'], h_a: [ha, 'm', 'Altura del anillo'] });
      ob.num('Vc', 'Concreto de brocal, losa y canal', Vcc, 'm³', 3, 'V_c = π/4((D + 2e_br)² − D²) h_br + π/4((2r_l)² − (D + 2e_br)²) e_l + 0.025 L_can', { D: [D, 'm', 'Diámetro interior'], e_br: [ebr, 'm', 'Espesor del brocal'], h_br: [hbr, 'm', 'Altura del brocal'], r_l: [rl, 'm', 'Radio de la losa'], e_l: [el, 'm', 'Espesor de la losa'], L_can: [Lcan, 'm', 'Canal de drenaje'] });
      ob.num('scem', 'Cemento (sacos de 42.5 kg)', scem, 'sacos', 0, 'n = ⌈8 V_c⌉', { V_c: [Vcc, 'm³', 'Concreto', 3] });
      ob.num('arena', 'Arena', Vcc * 0.55, 'm³', 2, 'V_ar = 0.55 V_c', { V_c: [Vcc, 'm³', 'Concreto', 3] });
      ob.num('piedrin', 'Piedrín y grava del fondo', Vcc * 0.8 + Vgr, 'm³', 2, 'V_pi = 0.80 V_c + V_gr', { V_c: [Vcc, 'm³', 'Concreto', 3], V_gr: [Vgr, 'm³', 'Grava del fondo'] });
      ob.num('dias', 'Días de excavación y revestimiento', dias, 'días', 0, 't = 1.2 P / r_exc', { P: [Pz, 'm', 'Profundidad'], r_exc: [rend, 'm/día', 'Rendimiento'] });
      ob.num('gcl', 'Cloro para desinfectar el pozo', gcl, 'g', 0, 'm_Cl = π/4 D² (P − NE) C_cl / %Cl', { D: [D, 'm', 'Diámetro'], P: [Pz, 'm', 'Profundidad'], NE: [NE, 'm', 'Nivel estático'], C_cl: [ccl, 'mg/L', 'Dosis', 0], '%Cl': [pcl / 100, '—', 'Cloro disponible'] });
      ob.num('Vu', 'Agua almacenada útil', Vu, 'm³', 2, 'V_u = π/4 D² (P − ND − 0.5)', { D: [D, 'm', 'Diámetro'], P: [Pz, 'm', 'Profundidad'], ND: [ND, 'm', 'Nivel dinámico'] });
      ob.num('tv', 'Tiempo para vaciar el agua útil', tv, 'min', 0, 't_v = V_u / Q', { V_u: [Vu * 1000, 'L', 'Agua útil', 0], Q: [Q * 60, 'L/min', 'Caudal', 1] });
      ob.chk('Distancia a fuentes de contaminación', dl >= 30 ? EP.CUMPLE : (dl >= 15 ? EP.REVISAR : EP.NO), 'd_c ≥ 30 m de letrinas y fosas (OMS, MSPAS)', 'Reubicar el pozo o la letrina, aguas arriba del flujo.');
      ob.chk('Seguridad de la excavación', Pz <= 10 ? EP.CUMPLE : EP.NOTA, 'P ≤ 10 m sin medidas especiales', 'Revestir mientras se excava, ventilar y vigilar gases a más de 10 m.');
      ob.chk('Agua útil', tv >= 30 ? EP.CUMPLE : EP.REVISAR, 'El agua útil dura ≥ 30 min de bombeo', 'Bajar el caudal, profundizar o ampliar el diámetro.');
      ob.chk('Caudal contra la prueba de recuperación', Qsr === 0 ? EP.NOTA : (Q <= Qsr ? EP.CUMPLE : (Q <= 1.2 * Qsr ? EP.REVISAR : EP.NO)), Qsr === 0 ? 'Haga la prueba de recuperación antes de comprar la bomba' : 'Q ≤ Q_s de la prueba', 'Bajar el caudal o bombear por ciclos con tanque.');
      ob.chk('Brocal sanitario', hbr >= 0.5 ? EP.CUMPLE : (hbr >= 0.3 ? EP.REVISAR : EP.NO), 'h_br ≥ 0.5 m (OMS, WEDC)', 'Subir el brocal.');
      ob.chk('Losa sanitaria', rl - D / 2 - ebr >= 1 ? EP.CUMPLE : (rl > 0 ? EP.REVISAR : EP.NO), 'Losa ≥ 1 m alrededor del brocal', 'Ampliar la losa con pendiente hacia el canal.');
      ob.chk('Revestimiento en la zona con agua', NE < Pz ? EP.CUMPLE : EP.REVISAR, 'Hay columna de agua: P > NE', 'Profundizar en el estiaje (marzo y abril).');
      Q_ = { D: D, Vex: Vex, nan: nan, nperf: nperf, Vc: Vcc, Vgr: Vgr, scem: scem, gcl: gcl, pcl: pcl, hbr: hbr, ebr: ebr, rl: rl, Lcan: Lcan };
    }
    secs.push(ob, en);

    P = { art: art, Q: Q, ND: ND, NE: NE, TDH: TDH, Pb: Pb, Pbhp: Pbhp, mot: mot, EQ: EQ, V: V, sis: sis, Ia: Ia, Isf: Isf, Lk: Lk, ix: ix, dVk: dVk, kcab: kcab,
      Lc: Lc, Lb: Lb, Lh: Lh, Pz: Pz, Lr: Lr, Da: Da, kc: kc, kl: kl, matl: matl, Ll: Ll, brk: brk, Pin: Pin, Em: Em, sup: sup, fam: fam, etapas: etapas, man: man,
      nck: nck, nvc: nvc, nvl: nvl, n90: n90, n45: n45, nte: nte, nmd: nmd, conVfd: conVfd, arrSel: arrSel, red: red, alt: alt, obra: Q_, hp: mot };
    return { secs: secs, P: P };
  };
})(typeof window !== 'undefined' ? window : globalThis);
