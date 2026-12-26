/* Cálculo eléctrico del proyecto: circuitos (motores y cargas), canalizaciones, escalerilla,
   acometida, transformador, cortocircuito, factor de potencia y puesta a tierra.
   Base: NEC (NFPA 70) arts. 215, 220, 240, 250, 310, 352, 358, 392 y 430; CNEE NTSD y NTDOID;
   mismas tablas y criterios de las calculadoras EL-08 a EL-19 del Libro 3. */
(function (root) {
  'use strict';
  var EP = root.EP, C = EP.COND;
  var ESCALAS_KA = [10, 14, 18, 22, 25, 35, 42, 65, 100];
  var KVAR = [2.5, 5, 7.5, 10, 12.5, 15, 20, 25, 30, 40, 50, 60, 75, 100, 125, 150, 200, 250, 300, 400, 500];

  /** Diámetro exterior estimado de un cable multiconductor tipo TC (mm). */
  function odTC(n, i) {
    var f = n <= 2 ? 2.0 : (n === 3 ? 2.16 : 2.42);
    return C.diam[i] * f + 3.0; // ensamble geométrico + cubierta de 1.5 mm
  }
  /** Primer calibre que cumple ampacidad corregida y caída de tensión. */
  function selCond(Iamp, Idrop, L, V, k, dVmax, fp, ft, fa, tabla) {
    tabla = tabla || C.a75;
    var sn = Math.sin(Math.acos(fp)), iA = -1, iV = -1;
    for (var i = 0; i < C.n; i++) {
      if (iA < 0 && tabla[i] * ft * fa >= Iamp - 1e-9) iA = i;
      var dv = 100 * k * Idrop * L / 1000 * (C.R[i] * fp + C.X[i] * sn) / V;
      if (iV < 0 && dv <= dVmax + 1e-9) iV = i;
    }
    if (iA < 0 || iV < 0) return { i: -1, iA: iA, iV: iV };
    return { i: Math.max(iA, iV), iA: iA, iV: iV };
  }
  EP.selCond = selCond;
  /** NEC 240.4(D): cobre 14, 12 y 10 AWG con protección de hasta 15, 20 y 30 A en cargas que no son motor. */
  function min240D(ocpd) { return ocpd <= 15 ? 0 : (ocpd <= 20 ? 1 : (ocpd <= 30 ? 2 : 3)); }
  EP.min240D = min240D;

  /** Lee una carga adicional con sus valores por omisión. */
  function leeCarga(c) {
    var o = {}, falt = [];
    EP.CAMPOS_CARGA.forEach(function (f) {
      var x = c[f.id], v;
      if (f.t === 'sel') { v = f.ops.indexOf(x); if (v < 0) v = f.opt ? f.ops.indexOf(f.dflt) : (falt.push(f.l), 0); }
      else if (f.t === 'txt') v = x || '';
      else { v = (x === '' || x === undefined || x === null) ? NaN : Number(String(x).replace(',', '.')); if (!EP.ok(v)) { if (f.opt) v = f.dflt; else falt.push(f.l); } }
      o[f.id] = v;
    });
    o.faltan = falt; return o;
  }
  EP.leeCarga = leeCarga;

  /** Calcula un circuito derivado. */
  function circuito(c, RED, ft, matCan, sCaja) {
    var fas = c.fas, V, k, kI, mot = c.tipo === 0;
    if (RED.f === 1 && fas === 0) fas = 1;                       // red monofásica: no hay circuito trifásico
    if (fas === 0) { V = RED.V; k = Math.sqrt(3); kI = Math.sqrt(3); }
    else if (fas === 1) { V = RED.V; k = 2; kI = 1; }
    else { V = RED.Vfn; k = 2; kI = 1; }
    var hp = c.up === 0 ? c.pot : (c.up === 1 ? c.pot / 0.7457 : c.pot / 745.7);
    var kW = (c.up === 0 ? c.pot * 0.7457 : (c.up === 1 ? c.pot : c.pot / 1000)) * c.cant;
    var r = { nom: c.nom || 'Carga', mot: mot, fas: fas, V: V, kW: kW, cant: c.cant, L: c.L, can: c.can };
    var I, Icond, Iocp, flc = NaN;
    if (mot) {
      flc = EP.ok(c.flc) ? c.flc : EP.flcMotor(hp, V, fas === 0 ? 3 : 1);
      if (!EP.ok(flc)) { r.error = 'Motor monofásico de más de 10 hp: use circuito trifásico.'; flc = NaN; }
      I = flc * c.cant;
      Icond = 1.25 * flc + flc * (c.cant - 1);
      Iocp = EP.ok(c.ocpd) ? c.ocpd : EP.next(2.5 * flc + flc * (c.cant - 1), EP.BRK);
      r.hp = hp; r.flc = flc; r.ol = 1.25 * flc;
    } else {
      I = kW * 1000 / (kI * V * c.fp);
      Icond = 1.25 * I;
      Iocp = EP.next(Math.max(15, 1.25 * I), EP.BRK);
    }
    var nPort = fas === 0 ? 3 : 2;
    var neutro = !mot && fas !== 1 ? 1 : (fas === 2 ? 1 : 0);
    if (fas === 2) nPort = 2;
    var tray = c.can === 2;
    var sel = selCond(Icond, I, c.L, V, k, 3, mot ? 0.85 : c.fp, ft, 1, tray ? C.a75 : C.a75);
    if (!mot && sel.i >= 0) { sel.iA = Math.max(sel.iA, min240D(Iocp)); sel.i = Math.max(sel.iA, sel.i); }
    r.I = I; r.Icond = Icond; r.ocpd = Iocp; r.k = k; r.ix = sel.i; r.ixA = sel.iA;
    r.dV = sel.i >= 0 ? 100 * k * I * c.L / 1000 * (C.R[sel.i] * (mot ? 0.85 : c.fp) + C.X[sel.i] * Math.sin(Math.acos(mot ? 0.85 : c.fp))) / V : NaN;
    var eg = EP.egcIdx(Iocp);
    if (sel.i >= 0 && sel.iA >= 0 && sel.i > sel.iA) {                 // NEC 250.122(B): aumentar la tierra en proporción
      var aNew = C.mm2[eg] * C.mm2[sel.i] / C.mm2[sel.iA];
      eg = Math.min(sel.i, EP.nextIdx(aNew, C.mm2));
    }
    if (sel.i >= 0) eg = Math.min(eg, sel.i);
    r.egc = eg;
    var nFase = fas === 0 ? 3 : (fas === 1 ? 2 : 1);
    r.nFase = nFase; r.neutro = neutro;
    r.polos = fas === 0 ? 3 : (fas === 1 ? 2 : 1);
    var Lcable = (c.L + 3) * 1.05;
    r.Lcable = Lcable;
    // canalización
    if (sel.i >= 0) {
      var nCond = nFase + neutro;
      if (tray) {
        r.od = odTC(nCond + 1, sel.i); r.areaCable = Math.PI / 4 * r.od * r.od;
        r.canTxt = 'Cable multiconductor tipo TC ' + (nCond + 1) + ' × ' + C.cal[sel.i] + ' (con tierra ' + C.cal[eg] + ') en escalerilla';
      } else {
        var aTot = nCond * C.area[sel.i] + C.area[eg], nT = nCond + 1;
        var lim = EP.llenadoMax(nT) / 100;
        var T = c.can === 0 ? EP.EMT : EP.PVC, kt = EP.nextIdx(aTot / lim, T.area);
        if (kt >= T.nom.length) kt = T.nom.length - 1;
        r.tubo = { tipo: c.can === 0 ? 'emt' : 'pvc', k: kt, nom: T.nom[kt], llen: 100 * aTot / T.area[kt], aTot: aTot };
        var largoT = c.can === 0 ? 3.05 : 3;
        r.tubo.n = EP.roundup(c.L / largoT, 0);
        r.tubo.codos = c.codos;
        r.tubo.cajas = Math.max(0, EP.roundup(c.L / sCaja, 0) - 1) + Math.floor(c.codos / 4);
        var sep = c.can === 0 ? 3 : (EP.PVC.soporte[kt] || 1.5);
        r.tubo.abraz = c.can === 3 ? 0 : EP.roundup(c.L / sep, 0) + 2;
        r.canTxt = (c.can === 0 ? 'Tubo EMT ' : (c.can === 3 ? 'Ducto PVC subterráneo ' : 'Tubo PVC cédula 40 ')) + kt + '';
        r.canTxt = (c.can === 0 ? 'Tubo EMT de ' : (c.can === 3 ? 'Ducto PVC subterráneo de ' : 'Tubo PVC cédula 40 de ')) + T.nom[kt] + ' (llenado ' + EP.fmt(r.tubo.llen, 0) + ' %)';
      }
    }
    return r;
  }
  EP.circuito = circuito;

  /**
   * Cálculo eléctrico completo. P: resultados del pozo (o null). cargas: lista del proyecto.
   * Devuelve { secs, E } (E = datos para materiales y presupuesto).
   */
  EP.calcElectrico = function (rd, tipo, P, cargas) {
    var L = rd.lee, red = L('red'), RED = EP.REDES[EP.ok(red) ? red : 0];
    var mt = red === 4;
    if (mt) RED = { t: RED.t, V: P && P.V ? P.V : 480, f: 3, Vfn: P && P.V === 240 ? 120 : 277 };
    var Lt = L('Lt'), Tk = L('Tk'), acom = L('acom'), dVa = L('dVa'), Tamb = L('Tamb'), FD = L('FD'), res = L('res'), Zt = L('Zt');
    var hb = L('hb'), dm = L('dm'), tar = L('tar'), fp1 = L('fp1'), fp2 = L('fp2');
    var sCaja = L('sCaja'), Lesc = L('Lesc');
    var ft = EP.factorTemp75(Tamb);
    var secs = [], E = { circ: [], RED: RED, mt: mt };

    // ---------------------------------------------------------------- circuitos
    var cs = new EP.Sec('circuitos', 'Circuitos derivados: conductor, protección y canalización', 'tablero_dist');
    var circ = [];
    if (P && EP.ok(P.mot)) {
      var bomb = { nom: 'Bomba del pozo (' + EP.fmt(P.mot, P.mot < 1 ? 2 : (P.mot % 1 ? 1 : 0)) + ' hp)', tipo: 0, pot: P.mot, up: 0, cant: 1, fas: P.sis === 2 ? 1 : 0, fp: 0.85, L: 3, can: 0, codos: 2, flc: P.Ia, ocpd: P.brk };
      var rb = circuito(bomb, { V: P.V, f: P.sis === 2 ? 1 : 3, Vfn: P.V / Math.sqrt(3) }, ft, 0, sCaja);
      rb.esBomba = true; rb.nota = 'El cable sumergible al motor se calcula en «Bomba, motor y cable»; aquí la protección y el tramo del interruptor principal al arrancador.';
      circ.push(rb);
    }
    (cargas || []).forEach(function (c0) {
      var c = leeCarga(c0);
      if (c.faltan.length) { circ.push({ nom: c.nom || 'Carga sin datos', faltan: c.faltan }); return; }
      circ.push(circuito(c, RED, ft, 0, sCaja));
    });
    circ.forEach(function (r, j) {
      if (r.faltan) { cs.txt('c' + j, r.nom, 'Faltan datos: ' + r.faltan.join(', ')); return; }
      if (r.error) { cs.txt('c' + j, r.nom, r.error); return; }
      var t = (r.mot ? 'FLC ' + EP.fmt(r.flc, 1) + ' A (NEC 430.250)' : 'I = ' + EP.fmt(r.I, 1) + ' A') +
        ' · Conductor ' + (r.ix >= 0 ? r.nFase + (r.neutro ? '+1N' : '') + ' × ' + C.cal[r.ix] + ' + T ' + C.cal[r.egc] : 'ningún calibre cumple') +
        ' · Interruptor ' + r.polos + 'P-' + r.ocpd + ' A' + (r.mot ? ' · Relé térmico ' + EP.fmt(r.ol, 1) + ' A' : '') +
        (EP.ok(r.dV) && !r.esBomba ? ' · Caída ' + EP.fmt(r.dV, 2) + ' %' : '') + (r.canTxt && !r.esBomba ? ' · ' + r.canTxt : '');
      cs.txt('c' + j, r.nom + ' — ' + r.V + ' V' + (r.fas === 0 ? ' 3φ' : ' 1φ'), t, r.mot ? 'I_cond ≥ 1.25 FLC; I_n ≤ 2.5 FLC (430.52); ΔV ≤ 3 %' : 'I_cond ≥ 1.25 I; I_n ≥ 1.25 I; ΔV ≤ 3 %', { circ: r });
      if (!r.esBomba) {
        cs.chk(r.nom + ': caída de tensión', !EP.ok(r.dV) ? EP.NO : EP.leq(r.dV, 3, 5 / 3), 'ΔV ≤ 3 % en el circuito derivado (NEC 210.19 nota)', 'Subir el calibre o acortar el recorrido.');
        if (r.tubo) cs.chk(r.nom + ': llenado del tubo', r.tubo.llen <= 40 ? EP.CUMPLE : EP.NO, 'Llenado ≤ 40 % (NEC Cap. 9, Tabla 1)', 'Tubo mayor.');
      }
    });
    if (!circ.length) cs.nota('Agregue cargas en la pantalla Datos → «Cargas y circuitos» para calcular sus circuitos.');
    var ex = circ.filter(function (r) { return !r.faltan && !r.error && r.ix >= 0; });
    var ej = ex.filter(function (r) { return !r.esBomba; })[0];
    if (ej) {
      cs.num('ejI', 'Ejemplo paso a paso: ampacidad mínima de «' + ej.nom + '»', ej.Icond / ft, 'A', 1, 'I_tabla ≥ I_cond / f_T', { I_cond: [ej.Icond, 'A', ej.mot ? '1.25 · FLC' : '1.25 · I'], f_T: [ft, '—', 'Factor por temperatura NEC 310.15(B)(1)'] });
      cs.num('ejV', 'Ejemplo paso a paso: caída de tensión de «' + ej.nom + '»', ej.dV, '%', 2, 'ΔV = 100 k I L (R cos φ + X sen φ) / V', { k: [ej.k, '—', '√3 trifásico o 2 monofásico', 3], I: [ej.I, 'A', 'Corriente'], L: [ej.L / 1000, 'km', 'Longitud', 3], R: [C.R[ej.ix], 'Ω/km', 'Resistencia ' + C.cal[ej.ix], 4], X: [C.X[ej.ix], 'Ω/km', 'Reactancia', 4], V: [ej.V, 'V', 'Tensión', 0] });
    }
    secs.push(cs);
    E.circ = circ;

    // ---------------------------------------------------------------- escalerilla
    var enTray = ex.filter(function (r) { return r.can === 2 && r.areaCable; });
    var esc = new EP.Sec('escalerilla', 'Escalerilla portacables (bandeja tipo escalera)', 'bandeja_cables');
    if (enTray.length || Lesc > 0) {
      var aT = enTray.reduce(function (s, r) { return s + r.areaCable; }, 0);
      var sumD = enTray.reduce(function (s, r) { return s + r.od; }, 0);
      var kw = EP.nextIdx(aT, EP.BANDEJA.areaMulti); if (kw >= 7) kw = 6;
      var ancho = EP.BANDEJA.anchoMm[kw];
      var cH = L('cHor'), cV = L('cVer'), tees = L('tees'), sSop = L('sSop'), hSop = L('hSop'), matE = L('matE');
      esc.num('aT', 'Área total de los cables en la escalerilla', aT, 'mm²', 0, 'A_c = Σ π d_i² / 4', { 'Σ π d_i² / 4': [aT, 'mm²', 'Suma de las áreas de cada cable TC (diámetro exterior estimado)', 0] });
      esc.num('ancho', 'Ancho de escalerilla requerido', ancho, 'mm', 0, 'A_c ≤ A_perm(ancho)  NEC 392.22(A), Tabla 392.22(A) col. 1', null, { big: true });
      esc.num('ocup', 'Ocupación de la escalerilla', 100 * aT / EP.BANDEJA.areaMulti[kw], '%', 0, 'u = A_c / A_perm · 100', { A_c: [aT, 'mm²', 'Área de cables', 0], A_perm: [EP.BANDEJA.areaMulti[kw], 'mm²', 'Área permitida del ancho elegido', 0] });
      esc.num('sumD', 'Suma de diámetros (referencia para cables ≥ 4/0)', sumD, 'mm', 0, 'Σd ≤ ancho útil', null);
      var tramos = EP.roundup(Lesc / 3, 0), uniones = Math.max(0, tramos - 1 + cH + cV + tees * 2) * 2, sop = EP.roundup(Lesc / sSop, 0) + 1;
      esc.num('tramos', 'Tramos rectos de 3 m', tramos, 'u', 0, 'n = ⌈L_e / 3⌉', { L_e: [Lesc, 'm', 'Recorrido de escalerilla', 0] });
      esc.num('sop', 'Soportes (trapecio de canal unistrut)', sop, 'u', 0, 'n_s = ⌈L_e / s⌉ + 1', { L_e: [Lesc, 'm', 'Recorrido', 0], s: [sSop, 'm', 'Separación entre soportes'] });
      esc.num('uniones', 'Placas de unión (2 por empalme)', uniones, 'u', 0, 'n_u = 2 (n_t − 1 + curvas + 2 tees)', null);
      esc.num('varilla', 'Varilla roscada de 3/8 in', 2 * sop * Math.max(hSop, 0) , 'm', 1, 'L_v = 2 n_s h', { n_s: [sop, 'u', 'Soportes', 0], h: [hSop, 'm', 'Altura de cuelgue'] });
      var egMax = enTray.reduce(function (m, r) { return Math.max(m, r.egc); }, 3);
      esc.txt('tierraE', 'Conductor de tierra a lo largo de la escalerilla', C.cal[Math.max(egMax, 4)] + ' cobre desnudo · ' + EP.roundup(Lesc * 1.05 + 3, 0) + ' m, conectado a cada tramo (NEC 392.60)', 'Igual o mayor que el mayor conductor de tierra de los circuitos');
      esc.chk('Ocupación de la escalerilla', aT <= EP.BANDEJA.areaMulti[kw] ? EP.CUMPLE : EP.NO, 'A_c ≤ área permitida (NEC 392.22)', 'Dos escalerillas o una más ancha.');
      esc.chk('Separación de soportes', sSop <= 3 ? EP.CUMPLE : EP.REVISAR, 's ≤ 3 m (NEMA VE 2, según clase de carga)', 'Reducir la separación.');
      if (!enTray.length) esc.nota('No hay circuitos marcados «Escalerilla»: el ancho mínimo es 150 mm.');
      E.esc = { L: Lesc, kw: kw, ancho: ancho, tramos: tramos, cH: cH, cV: cV, tees: tees, sop: sop, uniones: uniones, hSop: hSop, al: matE === 1, eg: Math.max(egMax, 4) };
      secs.push(esc);
    }

    // ---------------------------------------------------------------- demanda, transformador y acometida
    var ac = new EP.Sec('acometida', 'Demanda, transformador y acometida', mt ? 'linea_mt' : 'transf_poste');
    var mots = ex.filter(function (r) { return r.mot; }), otros = ex.filter(function (r) { return !r.mot; });
    var imax = mots.reduce(function (m, r) { return Math.max(m, r.flc); }, 0);
    var V = RED.V, k3 = RED.f === 3 ? Math.sqrt(3) : 1, k3d = RED.f === 3 ? Math.sqrt(3) : 2;
    function aRed(r) { return (r.fas === 0 ? Math.sqrt(3) : 1) * r.V * r.I / (k3 * V); }  // corriente equivalente en la red (cargas 1φ repartidas entre fases)
    var sumM = mots.reduce(function (s, r) { return s + aRed(r); }, 0), sumO = otros.reduce(function (s, r) { return s + aRed(r); }, 0);
    var imaxR = mots.length ? Math.max.apply(null, mots.map(aRed)) : 0;
    var Idem = sumM + FD * sumO;
    var Iacom = (mots.length ? 1.25 * imaxR + (sumM - imaxR) : 0) + FD * 1.25 * sumO;
    var Sdem = k3 * V * Idem / 1000;
    ac.num('Idem', 'Corriente de demanda en la acometida', Idem, 'A', 1, 'I_D = Σ I_motores + FD · Σ I_otras', { 'Σ I_motores': [sumM, 'A', 'Suma de corrientes de motores referidas a la red'], FD: [FD, '—', 'Factor de demanda'], 'Σ I_otras': [sumO, 'A', 'Suma de las demás cargas'] });
    ac.num('Iacom', 'Corriente de diseño del alimentador principal', Iacom, 'A', 1, 'I_ac = 1.25 I_M,máx + (Σ I_M − I_M,máx) + 1.25 FD Σ I_otras', { 'I_M,máx': [imaxR, 'A', 'Mayor motor'], 'Σ I_M': [sumM, 'A', 'Suma de motores'], FD: [FD, '—', 'Factor de demanda'], 'Σ I_otras': [sumO, 'A', 'Demás cargas'] }, { big: true });
    ac.num('Sdem', 'Demanda en kVA', Sdem, 'kVA', 1, 'S_D = k V I_D / 1000', { k: [k3, '—', '√3 trifásico o 1 monofásico', 3], V: [V, 'V', 'Tensión de la red', 0], I_D: [Idem, 'A', 'Corriente de demanda'] });
    var Sdis = Sdem * (1 + res / 100), TRL = RED.f === 3 ? EP.TR3 : EP.TR1, ST = EP.next(Math.max(Sdis, 0.0001), TRL);
    if (P && P.EQ && EP.ok(P.EQ.kva)) ST = Math.max(ST, EP.next(P.EQ.kva + (Sdis - (P.Pin / 0.85 || 0)) , TRL));
    ac.num('Sdis', 'Capacidad de diseño con reserva', Sdis, 'kVA', 1, 'S_dis = S_D (1 + r)', { S_D: [Sdem, 'kVA', 'Demanda'], r: [res / 100, '—', 'Reserva'] });
    ac.num('ST', 'Transformador normalizado', ST, 'kVA', 1, 'S_T = primer normalizado ≥ S_dis (y ≥ mínimo de la bomba)', null, { big: true });
    var uT = 100 * Sdem / ST;
    ac.num('uT', 'Carga del transformador con la demanda', uT, '%', 0, 'u = S_D / S_T · 100', { S_D: [Sdem, 'kVA', 'Demanda'], S_T: [ST, 'kVA', 'Transformador', 1] });
    ac.txt('trafo', 'Transformador', mt ? 'Transformador propio de ' + ST + ' kVA, 13.8 kV / ' + V + ' V, ' + (RED.f === 3 ? 'trifásico (banco o pad-mounted)' : 'monofásico') + ', con cortacircuitos y pararrayos de media tensión'
      : (Tk === 0 ? 'Confirmar con la distribuidora que el transformador da al menos ' + ST + ' kVA' : (Tk >= ST ? 'El transformador existente de ' + Tk + ' kVA es suficiente' : 'Ampliar a ' + ST + ' kVA o instalar transformador propio')), 'S ≥ S_dis');
    // conductor de acometida (con paralelos)
    var selA = null, nPar = 1;
    for (nPar = 1; nPar <= 6; nPar++) { selA = selCond(Iacom / nPar, Idem / nPar, Lt, V, k3d, dVa, 0.85, ft, nPar > 1 ? 1 : 1); if (selA.i >= 0 && selA.i <= 17) break; }
    var ia = selA ? selA.i : -1;
    var dVac = ia >= 0 ? EP.caida(Idem / nPar, Lt, V, k3d, ia, 0.85) : NaN;
    var main = EP.next(Math.max(Iacom, 15), EP.BRK);
    var mayorOcp = ex.reduce(function (m, r) { return Math.max(m, r.mot ? r.ocpd : 0); }, 0);
    if (mots.length) main = Math.max(main, EP.next(mayorOcp + (sumM - imaxR) + FD * sumO, EP.BRK));
    ac.txt('cAcom', 'Conductor de la acometida', ia >= 0 ? (nPar > 1 ? nPar + ' juegos en paralelo de ' : '') + (RED.f === 3 ? '3' : '2') + ' fases + neutro × ' + C.cal[ia] + ' THHN cobre · ' + EP.roundup(Lt * 1.05 + 3, 0) + ' m · caída ' + EP.fmt(dVac, 2) + ' %' : 'Ningún arreglo cumple: acercar el transformador o subir la tensión', 'Ampacidad 75 °C · f_T ≥ I_ac y ΔV ≤ ' + EP.fmt(dVa, 1) + ' %', { big: true });
    ac.num('dVac', 'Caída de tensión en la acometida', dVac, '%', 2, 'ΔV = 100 k (I_D / n) L (R cos φ + X sen φ) / V', { k: [k3d, '—', '√3 o 2', 3], I_D: [Idem, 'A', 'Corriente de demanda'], n: [nPar, '', 'Juegos en paralelo', 0], L: [Lt / 1000, 'km', 'Longitud', 3], R: [ia >= 0 ? C.R[ia] : NaN, 'Ω/km', 'Resistencia', 4], X: [ia >= 0 ? C.X[ia] : NaN, 'Ω/km', 'Reactancia', 4], V: [V, 'V', 'Tensión', 0] });
    ac.num('main', 'Interruptor principal', main, 'A', 0, 'I_p = siguiente normalizado ≥ máx(I_ac, I_n,M,máx + Σ demás)  NEC 430.62 y 240.6', null, { big: true });
    var gecI = ia >= 0 ? EP.gecIdx(Math.min(19, EP.nextIdx(C.mm2[ia] * nPar, C.mm2))) : 3;
    var egcA = EP.egcIdx(main);
    ac.txt('gec', 'Conductor del electrodo de tierra (NEC 250.66)', C.cal[gecI] + ' cobre desnudo', 'Según el mayor conductor de acometida');
    ac.txt('egcA', 'Conductor de tierra del alimentador (NEC 250.122)', C.cal[egcA] + ' cobre', 'Según el interruptor principal');
    var Isc = ST * 1000 / (k3 * V * Zt / 100) / 1000;
    ac.num('Isc', 'Corriente de cortocircuito en el secundario (barra infinita)', Isc, 'kA', 2, 'I_cc = S_T / (k V Z)', { S_T: [ST * 1000, 'VA', 'Transformador', 0], k: [k3, '—', '√3 o 1', 3], V: [V, 'V', 'Tensión', 0], Z: [Zt / 100, '—', 'Impedancia del transformador'] });
    var kA = EP.next(Isc, ESCALAS_KA);
    ac.num('kA', 'Capacidad interruptiva mínima del tablero e interruptores', kA, 'kA', 0, 'kA_int ≥ I_cc', null);
    var esp = ex.reduce(function (s, r) { return s + r.polos; }, 0) + (RED.f === 3 ? 3 : 2);
    var panel = EP.next(esp * 1.25, [12, 24, 30, 42]);
    ac.num('panel', 'Tablero de distribución (espacios)', panel, 'polos', 0, 'n = siguiente ≥ 1.25 · Σ polos (25 % de reserva)', { 'Σ polos': [esp, '', 'Polos ocupados', 0] });
    var nMed = RED.f === 3 ? (main <= 200 ? 'Medidor trifásico autocontenido (clase 200)' : 'Medición indirecta con transformadores de corriente') : 'Medidor monofásico autocontenido';
    ac.txt('med', 'Medición', nMed, 'Autocontenido hasta 200 A; arriba con TC');
    // tubería de acometida
    var aAc = ia >= 0 ? ((RED.f === 3 ? 4 : 3) * C.area[ia] + C.area[egcA]) : NaN, kpa = EP.nextIdx(aAc / 0.4, EP.PVC.area); if (kpa >= 12) kpa = 11;
    if (acom === 0) ac.txt('ducto', 'Ducto de la acometida', nPar + ' ducto(s) PVC de ' + EP.PVC.nom[kpa] + ' · ' + EP.roundup(Lt, 0) + ' m · ' + Math.max(1, EP.roundup(Lt / sCaja, 0) - 1) + ' cajas de registro de concreto', 'Llenado ≤ 40 %');
    else ac.txt('ducto', 'Acometida aérea', EP.roundup(Lt / 30, 0) + ' postes intermedios (vano ≤ 30 m), mufa y tubo de bajada de ' + EP.PVC.nom[Math.min(kpa, 7)] + '', 'Vano típico 30 m en baja tensión');
    ac.chk('Caída en la acometida', !EP.ok(dVac) ? EP.NO : EP.leq(dVac, dVa, 5 / dVa), 'ΔV ≤ ' + dVa + ' % (con el circuito final, total ≤ 5 %)', 'Calibre mayor, paralelos o acercar el transformador.');
    ac.chk('Distancia al transformador', Lt <= 100 ? EP.CUMPLE : (Lt <= 250 ? EP.REVISAR : EP.NO), 'L_t ≤ 100 m en baja tensión', 'Extender la media tensión y poner el transformador junto a la carga.');
    ac.chk('Carga del transformador', uT <= 80 ? (uT >= 30 ? EP.CUMPLE : EP.REVISAR) : (uT <= 100 ? EP.REVISAR : EP.NO), '30 % ≤ u ≤ 80 %', 'Ajustar la capacidad.');
    ac.chk('Capacidad del transformador existente', mt ? EP.NOTA : (Tk === 0 ? EP.NOTA : (Tk >= ST ? EP.CUMPLE : EP.NO)), mt ? 'Se necesita transformador propio de ' + ST + ' kVA' : (Tk === 0 ? 'Confirmar la capacidad con la distribuidora' : 'S_ex ≥ S_T'), 'Ampliación o transformador propio.');
    ac.chk('Nivel de servicio', ST >= 225 ? EP.NOTA : EP.CUMPLE, ST >= 225 ? 'S_T ≥ 225 kVA: lo usual es servicio en media tensión con tarifa MTHD' : 'Servicio en baja tensión', '—');
    secs.push(ac);
    E.acom = { ia: ia, nPar: nPar, Lt: Lt, f: RED.f, main: main, gec: gecI, egc: egcA, kpa: kpa, aerea: acom === 1, panel: panel, medInd: RED.f === 3 && main > 200, ST: ST, Tk: Tk, V: V, sCaja: sCaja };

    // ---------------------------------------------------------------- factor de potencia y energía
    var fp = new EP.Sec('fp', 'Factor de potencia y energía (NTSD, CNEE)', 'capacitores');
    var Pkw = ex.reduce(function (s, r) { return s + (r.esBomba && P ? P.Pin : r.kW) * (r.mot || r.esBomba ? 1 : FD); }, 0);
    var Qk = Pkw * (Math.tan(Math.acos(fp1)) - Math.tan(Math.acos(fp2)));
    fp.num('Pkw', 'Potencia activa de demanda', Pkw, 'kW', 2, 'P = Σ P_i (motores) + FD Σ P_otras', null);
    fp.num('Qc', 'Potencia reactiva a compensar', Qk, 'kvar', 2, 'Q_c = P (tan φ_1 − tan φ_2)', { P: [Pkw, 'kW', 'Potencia activa'], 'φ_1': ['acos ' + fp1, '', 'Ángulo con el FP actual'], 'φ_2': ['acos ' + fp2, '', 'Ángulo con el FP deseado'] });
    var banco = Qk > 0.5 ? EP.next(Qk, KVAR) : 0;
    fp.num('banco', 'Banco de capacitores comercial', banco, 'kvar', 1, 'Primer tamaño comercial ≥ Q_c', null, { big: true });
    var Em = Pkw * hb * dm;
    fp.num('Em', 'Energía mensual estimada', Em, 'kWh/mes', 0, 'E = P · h · d', { P: [Pkw, 'kW', 'Potencia de demanda'], h: [hb, 'h/día', 'Horas'], d: [dm, 'días', 'Días', 0] });
    fp.num('Cm', 'Costo mensual estimado de la energía', Em * tar, 'Q/mes', 0, 'C = E · t', { E: [Em, 'kWh', 'Energía', 0], t: [tar, 'Q/kWh', 'Tarifa'] });
    var lim = Pkw > 11 ? 0.90 : 0.85;
    fp.chk('Factor de potencia actual', fp1 >= lim ? EP.CUMPLE : EP.NO, 'FP ≥ ' + lim + ' (NTSD: 0.85 hasta 11 kW; 0.90 arriba)', 'Instalar el banco de ' + banco + ' kvar.');
    if (fp1 < 0.90) fp.nota('Con FP menor de 0.90 la distribuidora aplica recargo (estudio tarifario 2024-2029: 3 % por cada centésima bajo 0.90). Con FP actual ' + fp1 + ' el recargo estimado es ' + EP.fmt(3 * (0.90 - fp1) * 100, 0) + ' %.');
    secs.push(fp);
    E.banco = banco; E.Pkw = Pkw;

    // ---------------------------------------------------------------- puesta a tierra
    var gt = new EP.Sec('tierra', 'Puesta a tierra (Dwight y BS 7430)', 'varilla_tierra');
    var rho = L('rho'), nv = L('nv'), Lv = L('Lv'), dv = L('dv'), sv = L('sv'), Rmax = L('Rmax');
    var R1 = rho / (2 * Math.PI * Lv) * (Math.log(8 * Lv / (dv / 1000)) - 1), al = rho / (2 * Math.PI * R1 * sv), lam = EP.lambdaVar(nv);
    var Rn = R1 * (1 + lam * al) / nv;
    gt.num('R1', 'Resistencia de una varilla', R1, 'Ω', 2, 'R_1 = ρ / (2π L) · [ln(8L / d) − 1]', { 'ρ': [rho, 'Ω·m', 'Resistividad del terreno', 0], L: [Lv, 'm', 'Longitud de la varilla'], d: [dv / 1000, 'm', 'Diámetro de la varilla', 4] });
    gt.num('al', 'Coeficiente de interacción', al, '—', 4, 'α = ρ / (2π R_1 s)', { 'ρ': [rho, 'Ω·m', 'Resistividad', 0], R_1: [R1, 'Ω', 'Una varilla'], s: [sv, 'm', 'Separación'] });
    gt.num('Rn', 'Resistencia del conjunto de varillas', Rn, 'Ω', 2, 'R_n = R_1 (1 + λ α) / n', { R_1: [R1, 'Ω', 'Una varilla'], 'λ': [lam, '—', 'Factor BS 7430 para n varillas'], 'α': [al, '—', 'Interacción', 4], n: [nv, '', 'Varillas', 0] }, { big: true });
    var nNec = nv;
    for (var q = nv; q <= 24; q++) { var lq = EP.lambdaVar(q); if (R1 * (1 + lq * al) / q <= Rmax) { nNec = q; break; } nNec = 25; }
    gt.num('nNec', 'Varillas necesarias para R ≤ R_máx (misma separación)', nNec > 24 ? NaN : nNec, 'u', 0, 'mín n con R_n ≤ R_máx', null);
    gt.chk('Electrodo según NTDOID / NEC 250.53', Rn <= 25 ? EP.CUMPLE : EP.NO, 'R_n ≤ 25 Ω (época seca)', 'Agregar varillas o mejorar el terreno.');
    gt.chk('Resistencia exigida por el proyecto', Rn <= Rmax ? EP.CUMPLE : (Rn <= 1.5 * Rmax ? EP.REVISAR : EP.NO), 'R_n ≤ ' + Rmax + ' Ω', nNec > 24 ? 'Use malla, electrodos químicos o relleno de bentonita.' : 'Usar ' + nNec + ' varillas.');
    gt.chk('Separación entre varillas', sv >= Lv ? EP.CUMPLE : EP.REVISAR, 's ≥ L', 'Separar las varillas al menos su longitud.');
    gt.graf = { tipo: 'curva', titulo: 'Resistencia contra el número de varillas', xl: 'Número de varillas n', yl: 'R (Ω)', px: nv, py: Rn, x0: 1, x1: Math.max(8, nv + 4), ent: true, lim: Rmax, liml: 'R máx',
      f: function (x) { var n = Math.round(x); return R1 * (1 + EP.lambdaVar(n) * al) / n; } };
    secs.push(gt);
    E.tierra = { nv: nv, Lv: Lv, sv: sv, gec: gecI, Rn: Rn };
    return { secs: secs, E: E };
  };
})(typeof window !== 'undefined' ? window : globalThis);
