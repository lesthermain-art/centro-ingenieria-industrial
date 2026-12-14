/* Cuantificación de materiales y presupuesto del proyecto.
   Cada partida lleva una clave de precio; el precio sale de proyecto.precios[clave] o de la guía. */
(function (root) {
  'use strict';
  var EP = root.EP, C = EP.COND;

  EP.cuantificar = function (tipo, rd, P, E, VF) {
    var it = [];
    function add(g, d, q, u, key) { if (EP.ok(q) && q > 0) it.push({ g: g, d: d, q: q, u: u, key: key }); }
    var L = rd.lee;

    // ------------------------------------------------------------ pozo
    if (P && EP.ok(P.TDH)) {
      if (!P.art) {
        var g = '1 · Perforación y construcción del pozo';
        add(g, 'Perforación a ' + EP.fmt(P.Da + 5, 0) + ' in (incluye lodo y registro eléctrico)', P.Pz, 'm', 'perf');
        add(g, 'Ademe ciego de ' + P.Da + ' in instalado', P.Pz - P.Lr, 'm', 'ademe');
        add(g, 'Rejilla de ranura continua de acero inoxidable de ' + P.Da + ' in', P.Lr, 'm', 'rejilla');
        add(g, 'Grava seleccionada del empaque', EP.round(P.obra.Vg, 2), 'm³', 'grava');
        add(g, 'Cemento del sello sanitario (42.5 kg)', EP.roundup(P.obra.Van * 20 * 1.25 * 29.4, 0), 'sacos', 'cemento');
        add(g, 'Bentonita en pastillas del tapón', EP.roundup(P.obra.Van * 3 * 1.25 * 53, 0), 'sacos', 'bentonita');
        add(g, 'Centralizadores del ademe', EP.roundup(P.Pz / 12, 0) + 1, 'u', 'central');
        add(g, 'Desarrollo, aforo de 72 h y análisis del agua', 1, 'global', 'desarrollo');
      } else {
        var o = P.obra, ga = '1 · Excavación y obra sanitaria del pozo';
        add(ga, 'Excavación a mano con extracción', P.Pz, 'm', 'excav');
        add(ga, 'Anillos de concreto puestos (' + o.nperf + ' porosos o perforados)', o.nan, 'u', 'anillo');
        add(ga, 'Cemento (42.5 kg) para brocal, losa y canal', o.scem, 'sacos', 'cemento');
        add(ga, 'Arena', EP.round(o.Vc * 0.55, 2), 'm³', 'agregado');
        add(ga, 'Piedrín y grava del fondo', EP.round(o.Vc * 0.8 + o.Vgr, 2), 'm³', 'agregado');
        add(ga, 'Hipoclorito para desinfección (' + o.pcl + ' %)', EP.roundup(o.gcl / 1000, 1), 'kg', 'cloro');
        add(ga, 'Tapa sanitaria de ' + EP.fmt(o.D + 2 * o.ebr, 2) + ' m', 1, 'u', 'tapa');
      }
      var gb = '2 · Equipo de bombeo e hidráulica';
      if (P.art && P.sup) {
        add(gb, 'Bomba centrífuga de superficie de ' + P.mot + ' hp', 1, 'u', 'bombasup_' + P.mot);
        add(gb, 'Válvula de pie con colador de ' + EP.TUBO.nom[P.kc], 1, 'u', 'piedevalv');
      } else add(gb, (P.art ? 'Bomba sumergible de 4 in' : EP.FUENTE.BOMB[P.fam].fam) + ' de ' + P.etapas + ' etapas con motor de ' + P.mot + ' hp', 1, 'u', 'bomba_' + P.mot);
      add(gb, 'Columna de acero galvanizado cédula 40 de ' + EP.TUBO.nom[P.kc] + ' (tubos de 6 m)', EP.roundup(P.Lc / 6, 0) * 6, 'm', 'col_' + P.kc);
      add(gb, 'Línea ' + EP.TUBO.nom[P.kl] + ' ' + EP.TUBO.matCorto[P.matl] + ' instalada (zanja, cama y relleno)', EP.roundup(P.Ll * 1.03, 0), 'm', 'lin_' + P.kl + '_' + P.matl);
      if (!P.art) add(gb, 'Cabezal de descarga de ' + EP.TUBO.nom[P.kc], 1, 'u', 'cabezal_' + P.kc);
      add(gb, 'Válvula check de ' + EP.TUBO.nom[P.kc], Math.max(1, P.nck), 'u', 'check_' + P.kc);
      add(gb, 'Válvula de compuerta de ' + EP.TUBO.nom[P.kl], Math.max(1, P.nvc + P.nvl), 'u', 'compuerta_' + P.kl);
      add(gb, 'Codos de 90° y 45° de ' + EP.TUBO.nom[P.kl], P.n90 + P.n45, 'u', 'codohid_' + P.kl);
      add(gb, 'Manómetro de glicerina 0–' + P.man + ' psi', 1, 'u', 'manometro');
      if (P.nmd > 0) add(gb, 'Medidor de caudal de ' + EP.TUBO.nom[P.kl], P.nmd, 'u', 'medidor_' + P.kl);
      add(gb, 'Válvula de aire en el punto alto', 1, 'u', 'vaire');
      if (!(P.art && P.sup)) {
        if (!P.art) { add(gb, 'Tubo piezométrico de 1 in', EP.round(P.Lb, 0), 'm', 'piezo'); add(gb, 'Sonda de nivel eléctrica', 1, 'u', 'sonda'); }
        add(gb, 'Cable de acero inoxidable de seguridad', EP.round(P.Lb + 5, 0), 'm', 'cableacero');
        add(gb, 'Flejes de acero inoxidable para el cable', EP.roundup(P.Lc / 3, 0) + 2, 'u', 'fleje');
        add(gb, 'Kit de empalme termocontráctil del motor', 1, 'u', 'empalme');
      }
      var ge = '3 · Eléctrico del motor';
      if (P.ix >= 0 && !(P.art && P.sup)) add(ge, 'Cable sumergible ' + C.cal[P.ix] + ' (3 conductores + tierra)', EP.roundup(P.Lk, 0), 'm', 'sum_' + P.ix);
      else if (P.ix >= 0) add(ge, 'Cable THHN ' + C.cal[P.ix] + ' (fases y tierra) al motor', EP.roundup(P.Lk, 0) * (P.sis === 2 ? 3 : 4), 'm', 'thhn_' + P.ix);
      if (P.sis === 2) add(ge, 'Caja de control del motor monofásico', 1, 'u', 'cajamono');
      var arr = P.arrSel, hp = P.mot;
      if (arr === 1) add(ge, 'Arrancador directo con relevador clase 10 (' + hp + ' hp)', 1, 'u', 'arrdir_' + hp);
      if (arr === 2) add(ge, 'Arrancador suave con by-pass (' + hp + ' hp)', 1, 'u', 'arrsuave_' + hp);
      if (arr === 3 && VF && VF.M) {
        add(ge, 'Variador Powtran ' + VF.M.nom + ' (' + VF.M.kw + ' kW)', 1, 'u', 'vfd_' + VF.M.kw);
        if (VF.filt === 2) add(ge, 'Filtro dV/dt o reactancia de salida', 1, 'u', 'filtrodvdt_' + VF.M.kw);
        if (VF.filt === 3) add(ge, 'Filtro senoidal de salida', 1, 'u', 'filtrosen_' + VF.M.kw);
        if (VF.pid) add(ge, 'Transductor de presión 4–20 mA', 1, 'u', 'transductor');
      }
      add(ge, 'Gabinete NEMA 4X del tablero de la bomba', 1, 'u', 'gab_' + (hp <= 10 ? 's' : (hp <= 40 ? 'm' : (hp <= 100 ? 'l' : 'x'))));
      add(ge, 'Interruptor termomagnético ' + P.brk + ' A del motor', 1, 'u', 'brk_' + P.brk + '_' + (P.sis === 2 ? 2 : 3));
      add(ge, 'Monitor de fase y tensión', 1, 'u', 'monfase');
      add(ge, 'Supresor de sobretensiones (pararrayos de baja tensión)', 1, 'u', 'spd');
      add(ge, 'Horómetro', 1, 'u', 'horometro');
      add(ge, 'Selector manual-0-automático y luces piloto', 1, 'jgo', 'selector');
      add(ge, 'Control de nivel (electrodos o transductor)', 1, 'u', 'nivel');
      if (hp >= 10) add(ge, 'Amperímetro y voltímetro con selector', 1, 'jgo', 'ampvolt');
      if (hp >= 30) add(ge, 'Medidor multifunción', 1, 'u', 'multimed');
    }

    // ------------------------------------------------------------ circuitos
    if (E) {
      var gc = '4 · Circuitos derivados y canalización';
      var cond = {}, egcs = {};
      function cnd(map, i, m) { map[i] = (map[i] || 0) + m; }
      E.circ.forEach(function (r) {
        if (r.faltan || r.error || r.ix < 0 || r.esBomba) return;
        if (r.can === 2) {
          var n = r.nFase + r.neutro + 1;
          add(gc, 'Cable TC ' + n + ' × ' + C.cal[r.ix] + ' para «' + r.nom + '»', EP.roundup(r.Lcable, 0), 'm', 'tc_' + n + '_' + r.ix);
          add(gc, 'Conector de cable a equipo ' + C.cal[r.ix], 2, 'u', 'escconector');
        } else {
          cnd(cond, r.ix, (r.nFase + r.neutro) * r.Lcable); cnd(egcs, r.egc, r.Lcable);
          var t = r.tubo; if (!t) return;
          var tn = t.tipo === 'emt' ? 'EMT' : 'PVC cédula 40';
          add(gc, 'Tubo ' + tn + ' de ' + t.nom + (t.tipo === 'emt' ? ' (3.05 m)' : ' (3 m)'), t.n, 'u', t.tipo + '_' + t.k);
          add(gc, 'Codo de 90° ' + tn + ' de ' + t.nom, t.codos, 'u', t.tipo + '_codo_' + t.k);
          add(gc, 'Copla ' + tn + ' de ' + t.nom, t.n, 'u', t.tipo + '_copla_' + t.k);
          add(gc, (t.tipo === 'emt' ? 'Conector EMT de ' : 'Adaptador macho PVC de ') + t.nom, 2, 'u', t.tipo === 'emt' ? 'emt_con_' + t.k : 'pvc_adap_' + t.k);
          if (t.abraz) add(gc, 'Abrazadera de un tornillo de ' + t.nom, t.abraz, 'u', 'abraz_' + t.k);
          if (t.cajas) add(gc, (r.can === 3 ? 'Caja de registro de concreto' : 'Caja de registro metálica de ' + (t.k >= 5 ? '8×8 in' : '6×6 in')), t.cajas, 'u', r.can === 3 ? 'caja_conc' : 'caja_' + (t.k >= 5 ? '8x8' : '6x6'));
        }
        add(gc, 'Interruptor ' + r.polos + 'P-' + r.ocpd + ' A para «' + r.nom + '»', 1, 'u', 'brk_' + r.ocpd + '_' + r.polos);
        if (r.mot) add(gc, 'Arrancador directo con relé térmico ajustado a ' + EP.fmt(r.ol, 1) + ' A para «' + r.nom + '»', 1, 'u', 'arrdir_' + EP.round(r.hp, 1));
      });
      Object.keys(cond).forEach(function (i) { add(gc, 'Conductor THHN/THWN-2 ' + C.cal[i] + ' (fases y neutros)', EP.roundup(cond[i], 0), 'm', 'thhn_' + i); });
      Object.keys(egcs).forEach(function (i) { add(gc, 'Conductor THHN verde ' + C.cal[i] + ' (tierra de equipos)', EP.roundup(egcs[i], 0), 'm', 'thhn_' + i); });
      if (E.circ.some(function (r) { return r.tubo && r.tubo.tipo === 'pvc'; })) add(gc, 'Pegamento para PVC (1/4 de galón)', 1, 'u', 'pegamento');

      if (E.esc) {
        var s = E.esc, gs = '5 · Escalerilla portacables', al = s.al ? '_al' : '_ga';
        var mat = s.al ? 'aluminio' : 'acero galvanizado';
        add(gs, 'Tramo recto de escalerilla de ' + s.ancho + ' mm × 3 m (' + mat + ')', s.tramos, 'u', 'esc_tramo_' + s.kw + al);
        add(gs, 'Curva horizontal de 90° de ' + s.ancho + ' mm', s.cH, 'u', 'esc_curvaH_' + s.kw + al);
        add(gs, 'Curva vertical de 90° de ' + s.ancho + ' mm', s.cV, 'u', 'esc_curvaV_' + s.kw + al);
        add(gs, 'Tee horizontal de ' + s.ancho + ' mm', s.tees, 'u', 'esc_tee_' + s.kw + al);
        add(gs, 'Placa de unión con tornillería', s.uniones, 'u', 'escunion');
        add(gs, 'Canal unistrut de 0.60 m para soporte trapecio', s.sop, 'u', 'unistrut');
        if (s.hSop > 0) add(gs, 'Varilla roscada de 3/8 in', EP.roundup(2 * s.sop * s.hSop, 0), 'm', 'varilla38');
        add(gs, 'Ancla de expansión de 3/8 in', 2 * s.sop, 'u', 'ancla38');
        add(gs, 'Tuercas y arandelas de 3/8 in', 8 * s.sop, 'jgo', 'tuercas');
        add(gs, 'Cobre desnudo ' + C.cal[s.eg] + ' de tierra a lo largo de la escalerilla', EP.roundup(s.L * 1.05 + 3, 0), 'm', 'desnudo_' + s.eg);
      }

      var A = E.acom, gq = '6 · Acometida, tablero y transformador';
      if (A.ia >= 0) {
        var nC = (A.f === 3 ? 4 : 3) * A.nPar, La = EP.roundup(A.Lt * 1.05 + 3, 0);
        add(gq, 'Conductor THHN ' + C.cal[A.ia] + ' de la acometida (fases y neutro' + (A.nPar > 1 ? ', ' + A.nPar + ' juegos' : '') + ')', nC * La, 'm', 'thhn_' + A.ia);
        add(gq, 'Conductor THHN verde ' + C.cal[A.egc] + ' de tierra del alimentador', La * A.nPar, 'm', 'thhn_' + A.egc);
        if (!A.aerea) {
          add(gq, 'Ducto PVC de ' + EP.PVC.nom[A.kpa] + ' (3 m) para la acometida', EP.roundup(A.Lt / 3, 0) * A.nPar, 'u', 'pvc_' + A.kpa);
          add(gq, 'Caja de registro de concreto de la acometida', Math.max(1, EP.roundup(A.Lt / A.sCaja, 0) - 1), 'u', 'caja_conc');
        } else {
          add(gq, 'Poste de concreto para vano de baja tensión', EP.roundup(A.Lt / 30, 0), 'u', 'poste');
          add(gq, 'Herraje y aislador para cada poste', EP.roundup(A.Lt / 30, 0), 'jgo', 'herraje');
          add(gq, 'Mufa de entrada', 1, 'u', 'mufa');
        }
      }
      add(gq, 'Interruptor principal ' + (A.f === 3 ? 3 : 2) + 'P-' + A.main + ' A', 1, 'u', 'brk_' + A.main + '_' + (A.f === 3 ? 3 : 2));
      add(gq, 'Tablero de distribución de ' + A.panel + ' polos', 1, 'u', 'panel_' + A.panel);
      add(gq, A.medInd ? 'Medición indirecta con transformadores de corriente' : (A.f === 3 ? 'Base y medidor trifásico autocontenido' : 'Base y medidor monofásico'), 1, 'u', A.medInd ? 'medct' : (A.f === 3 ? 'contador3' : 'contador1'));
      if (E.mt || (A.Tk > 0 && A.Tk < A.ST)) {
        add(gq, 'Transformador de ' + A.ST + ' kVA, 13.8 kV / ' + A.V + ' V', 1, 'u', 'trafo_' + A.ST);
        add(gq, 'Montaje y conexión del transformador', 1, 'global', 'trafoinst');
        add(gq, 'Cortacircuitos fusible de media tensión', A.f === 3 ? 3 : 1, 'u', 'cortac');
        add(gq, 'Pararrayos de media tensión', A.f === 3 ? 3 : 1, 'u', 'pararrayosmt');
        add(gq, 'Poste de concreto para el transformador', 1, 'u', 'poste');
      }
      if (E.banco > 0) add(gq, 'Banco de capacitores de ' + E.banco + ' kvar', E.banco, 'kvar', 'kvar');
      var T = E.tierra, gt = '7 · Puesta a tierra';
      add(gt, 'Varilla de cobre de ' + (T.Lv >= 3 ? '3.05 m × 5/8 in' : '2.44 m × 5/8 in'), T.nv, 'u', 'varilla_' + (T.Lv >= 3 ? '305' : '244'));
      add(gt, 'Soldadura exotérmica (carga y molde)', T.nv + 1, 'u', 'soldex');
      add(gt, 'Cobre desnudo ' + C.cal[T.gec] + ' del electrodo', EP.roundup((T.nv - 1) * T.sv + 6, 0), 'm', 'desnudo_' + T.gec);
      add(gt, 'Caja de registro de la varilla', 1, 'u', 'cajatierra');
    }
    return it;
  };

  /** Aplica precios y totales. */
  EP.presupuesto = function (items, precios, rd) {
    var L = rd.lee, mo = L('mo'), imp = L('imp'), iva = L('iva');
    var tot = 0, elec = 0, grupos = {};
    items.forEach(function (x) {
      var own = precios && precios[x.key] !== undefined && precios[x.key] !== '' && EP.ok(Number(precios[x.key]));
      var pu = own ? Number(precios[x.key]) : EP.precioGuia(x.key);
      x.guia = !own;
      x.pu = EP.ok(pu) ? pu : 0; x.sub = x.q * x.pu; tot += x.sub;
      grupos[x.g] = (grupos[x.g] || 0) + x.sub;
      if (/^[34567] /.test(x.g)) elec += x.sub;
    });
    var cMo = elec * mo / 100, base = tot + cMo, cImp = base * imp / 100, cIva = (base + cImp) * iva / 100;
    return { items: items, grupos: grupos, mat: tot, mo: cMo, imp: cImp, iva: cIva, total: base + cImp + cIva, pMo: mo, pImp: imp, pIva: iva };
  };
})(typeof window !== 'undefined' ? window : globalThis);
