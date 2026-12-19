/* Variador de frecuencia, parámetros por marca y PLC de la estación de bombeo.
   Misma lógica que V-00 (Programador exprés Powtran) y V-04 (multimarca) del Libro 6.
   Reglas Franklin Electric AIM para sumergibles: 30 Hz en ≤ 1 s, mínimo 30 Hz, parada libre,
   sobrecarga al 115 % sin pasar de los amperes máximos, filtros por longitud de cable. */
(function (root) {
  'use strict';
  var EP = root.EP;
  var BRKV = [6, 10, 15, 20, 25, 30, 32, 40, 50, 63, 70, 80, 100, 125, 150, 160, 175, 200, 225, 250, 300, 315, 350, 400, 500, 600, 630, 700, 800, 1000, 1200, 1600, 2000, 2500];
  var TI = [1, 1, 0.5, 1, 1.5, 5, 1];

  /** Serie Powtran según la red: 1 = G1 (1φ 220–240), 2 = G2 (3φ 208–240), 3 = G3 (3φ 380–480). */
  EP.seriePowtran = function (V, fasesRed) { return fasesRed === 1 ? 1 : (V < 300 ? 2 : 3); };
  /** Modelo Powtran con corriente de salida ≥ Ireq. */
  EP.modeloPowtran = function (s, Ireq) {
    var PW = EP.FUENTE.PW, L = s === 1 ? PW.G1 : (s === 2 ? PW.G2 : PW.G3), IN = s === 1 ? PW.IN_G1 : (s === 2 ? PW.IN_G2 : PW.IN_G3);
    for (var i = 0; i < L.length; i++) if (L[i][2] >= Ireq - 1e-6) {
      return { kw: L[i][0], cod: L[i][1], Iout: L[i][2], Iin: IN[i], nom: (L[i][0] <= 3.7 ? 'PI150-' : 'PI500-') + L[i][1] + (s === 1 ? 'G1' : (s === 2 ? 'G2' : 'G3')) };
    }
    return null;
  };

  /** Valores derivados de la programación (reglas Franklin AIM y Libro 6). filt: 1 ninguno, 2 dV/dt, 3 senoidal. */
  EP.vfdDerivados = function (o) {
    var sub = o.sub, pid = o.pid, fn = o.fn || 60, LL = sub ? 30 : 25;
    var fsl = pid ? (o.trab === 5 ? LL : Math.max(LL + 5, 40)) : 0, fwk = Math.min(fn, fsl + 5);
    var tacc = sub ? Math.floor(fn / 30 * 10) / 10 : (pid ? 5 : 10), tdec = sub ? tacc : (pid ? 5 : 20);
    var khz = o.filt === 3 ? 5 : (sub ? (o.filt === 1 ? 2 : 2.5) : (o.filt === 1 ? 4 : 2.5));
    var Ip = sub ? Math.min(1.15 * o.In, o.Isf) : o.In;
    return { LL: LL, fsl: fsl, fwk: fwk, tacc: tacc, tdec: tdec, khz: khz, Ip: Ip };
  };

  /** Sección «Parámetros del variador» de una marca, con los valores ya sustituidos. */
  EP.paramSec = function (x) {
    var marca = x.marca, Vm = x.Vm, In = x.In, nm = x.nm, LL = x.LL, tacc = x.tacc, tdec = x.tdec, khz = x.khz, Ip = x.Ip, Psp = x.Psp, Ptr = x.Ptr,
      trab = x.trab, pid = x.pid, sub = x.sub, fsl = x.fsl, fwk = x.fwk, fn = x.fn, P = { mot: x.mot };
    var pm = new EP.Sec('param', 'Parámetros del variador · ' + EP.FUENTE.MARCAS[marca], 'vfd');
    var PH = { '{V}': EP.fmt(Vm, 0), '{A}': EP.fmt(In, 1), '{KW}': EP.fmt(P.mot * 0.7457, 2), '{HP}': EP.fmt(P.mot, 1), '{HZ}': '60.00', '{RPM}': String(nm),
      '{FMAX}': '60.00', '{FINF}': EP.fmt(LL, 2), '{FSET}': '60.0', '{TA}': EP.fmt(tacc, 1), '{TD}': EP.fmt(tdec, 1), '{KHZ}': EP.fmt(khz, 1),
      '{IP}': EP.fmt(Ip, 1), '{IPCT}': EP.fmt(100 * Ip / In, 0), '{G}': EP.fmt(Ip / In, 2), '{UL}': '50', '{SP}': EP.fmt(100 * Psp / Ptr, 1),
      '{SPU}': trab === 5 ? EP.fmt(Psp * 0.70307, 2) + ' m' : EP.fmt(Psp, 1) + ' psi', '{RNG}': String(Ptr), '{TI}': EP.fmt(TI[trab] || 1, 2),
      '{FSL}': EP.fmt(fsl, 2), '{FWK}': EP.fmt(fwk, 2), '{FSLP}': EP.fmt(100 * fsl / fn, 1), '{WKP}': EP.fmt(10 * Psp / Ptr, 1), '{LLP}': EP.fmt(100 * LL / fn, 1), '{FMAXP}': '100' };
    var rows = EP.FUENTE.PARAM[EP.FUENTE.MARCAS[marca]] || [];
    var orden = [0, 1, 2, 3, pid ? 4 : 5, 6, 7, sub ? 8 : 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19];
    orden.forEach(function (i, n) {
      if (!pid && i >= 15 && i <= 18) return;
      var t = (rows[i] || '').replace(/\{[A-Z]+\}/g, function (m) { return PH[m] !== undefined ? PH[m] : m; });
      pm.txt('p' + i, (n + 1) + '. ' + EP.FUENTE.FUN[i], t, '', { param: true });
    });
    if (marca === 8 || marca === 9) pm.chk('Índices de la marca', EP.REVISAR, 'ABB y Shihlin: algunos índices vienen de consulta parcial del manual', 'Confirmar en el manual los marcados «confirmar».');
    pm.nota(pid ? 'Ajuste en sitio (5 min): 1) con la válvula de servicio cerrada ponga el variador en manual y baje la frecuencia hasta que la presión caiga 3 psi bajo la consigna; anote f₀. 2) Frecuencia de dormir = f₀ + 2 Hz. 3) Abra la válvula y verifique que el PID sostiene la presión sin oscilar; si oscila, baje la ganancia; si responde lento, bájele el tiempo integral.'
      : 'Ajuste en sitio: arranque a 60 Hz; si sobra caudal frente al medidor, baje la frecuencia fija en pasos de 1 Hz sin pasar de ' + LL + ' Hz. Mida la corriente con pinza y verifique que no pasa de ' + EP.fmt(Ip, 1) + ' A.');
    return pm;
  };

  EP.calcVfd = function (rd, tipo, P) {
    var L = rd.lee, secs = [];
    var v = new EP.Sec('vfd', 'Variador de frecuencia del pozo', 'vfd');
    if (!P || !EP.ok(P.mot)) { v.nota('Complete los datos del pozo para seleccionar y programar el variador.'); return { secs: [v], V: null }; }
    var trab = L('trab'), Pc = L('Pc'), trx = L('trx'), marca = L('marca'), Ta = L('Tab'), alt = L('alt');
    var sub = !(P.art && P.sup) && trab !== 2 && trab !== 6;            // sumergible salvo booster, turbina o bomba de superficie
    var pid = [1, 2, 4, 5].indexOf(trab) >= 0 ? 1 : 0;
    var Vm = P.V, In = P.Ia, Isf = sub ? P.Isf : P.Isf, fn = 60, nm = sub ? 3450 : 1750;
    var fasesRed = P.red === 3 ? 1 : 3;
    var kd = (1 - Math.max(0, alt - 1000) / 10000) * (1 - Math.max(0, Ta - 40) / 100);
    var Ireq = (sub ? Isf : In) / kd;
    v.num('kd', 'Factor de reducción por altitud y temperatura', kd, '—', 3, 'k_d = (1 − (z − 1 000) / 10 000) · (1 − (T_a − 40) / 100)', { z: [Math.max(alt, 1000), 'm', 'Altitud (mínimo 1 000)', 0], T_a: [Math.max(Ta, 40), '°C', 'Temperatura del tablero (mínimo 40)', 0] });
    v.num('Ireq', 'Corriente que debe dar el variador', Ireq, 'A', 2, sub ? 'I_req = I_SF / k_d' : 'I_req = I_n / k_d', sub ? { I_SF: [Isf, 'A', 'Amperes máximos del motor (1.15 I)'], k_d: [kd, '—', 'Reducción', 3] } : { I_n: [In, 'A', 'Corriente de placa'], k_d: [kd, '—', 'Reducción', 3] });
    var s = EP.seriePowtran(Vm, fasesRed), M = EP.modeloPowtran(s, Ireq);
    v.txt('modelo', 'Variador Powtran (Ket Plus) que cumple', M ? M.nom + ' · ' + M.kw + ' kW · salida ' + M.Iout + ' A · entrada ' + M.Iin + ' A' + (s === 3 && Vm > 460 ? ' (clase 380–440 V +10 %: hasta 484 V; en 480 V plena use la línea PI550 G4)' : '') : 'No hay un solo variador de esa corriente: usar dos o subir la tensión', 'Primer modelo con I_salida ≥ I_req', { big: true });
    var Lc_ft = P.Lk / 0.3048, filt;
    if (sub) filt = Vm >= 380 ? (Lc_ft < 50 ? 1 : (Lc_ft <= 800 ? 2 : 3)) : (Lc_ft < 50 ? 1 : (Lc_ft <= 1000 ? 2 : 3));
    else filt = P.Lk <= 30 ? 1 : (P.Lk <= 150 ? 2 : 3);
    v.txt('filtro', 'Filtro de salida', ['Ninguno', 'dV/dt o reactancia de salida', 'Senoidal'][filt - 1] + ' (cable de ' + EP.fmt(P.Lk, 0) + ' m = ' + EP.fmt(Lc_ft, 0) + ' ft)', sub ? 'Franklin AIM: < 50 ft ninguno; hasta ' + (Vm >= 380 ? '800' : '1 000') + ' ft dV/dt; más, senoidal' : '≤ 30 m ninguno; ≤ 150 m dV/dt; más, senoidal');
    var Ib = M ? EP.next(1.5 * M.Iin, BRKV) : NaN;
    v.num('Ib', 'Interruptor de entrada del variador', Ib, 'A', 0, 'I_b = 1.5 · I_i → siguiente comercial', { I_i: [M ? M.Iin : NaN, 'A', 'Corriente de entrada del variador'] });
    var D = EP.vfdDerivados({ sub: sub, pid: pid, trab: trab, fn: fn, filt: filt, In: In, Isf: Isf });
    var LL = D.LL, fsl = D.fsl, fwk = D.fwk, tacc = D.tacc, tdec = D.tdec, khz = D.khz, Ip = D.Ip;
    var Ptr = EP.TRANSD_PSI[trx] || 100, Psp = Pc;
    var PLL = P.mot * 0.7457 * Math.pow(LL / fn, 3);
    v.num('LL', 'Frecuencia mínima', LL, 'Hz', 0, sub ? 'f_inf = 30 Hz (Franklin: cojinetes y enfriamiento)' : 'f_inf = 25 Hz (motor de superficie)', null);
    v.num('tacc', 'Rampa de aceleración (0 a 60 Hz)', tacc, 's', 1, sub ? 't_a = f_máx / (30 Hz/s)' : 't_a = 5 s con PID; 10 s hacia tanque', sub ? { 'f_máx': [fn, 'Hz', 'Frecuencia máxima', 0] } : null);
    v.num('Ip', 'Corriente de disparo de la protección térmica', Ip, 'A', 2, sub ? 'I_p = mín(1.15 I_n, I_SF)' : 'I_p = I_n', sub ? { I_n: [In, 'A', 'Corriente de plena carga'], I_SF: [Isf, 'A', 'Amperes máximos'] } : { I_n: [In, 'A', 'Corriente de plena carga'] });
    if (pid) {
      v.num('E', 'Consigna del PID en % del transductor', 100 * Psp / Ptr, '%', 1, 'E = 100 · P_sp / P_tr', { P_sp: [Psp, 'psi', 'Presión deseada', 0], P_tr: [Ptr, 'psi', 'Rango del transductor', 0] });
      v.num('fsl', 'Frecuencia inicial de dormir', fsl, 'Hz', 0, 'f_dormir = máx(f_inf + 5, 40 Hz); se afina con la prueba de válvula cerrada', null);
    }
    v.num('PLL', 'Potencia que pide la bomba a la frecuencia mínima', PLL, 'kW', 2, 'P = P_m (f / f_n)³', { P_m: [P.mot * 0.7457, 'kW', 'Potencia del motor'], f: [LL, 'Hz', 'Frecuencia mínima', 0], f_n: [fn, 'Hz', 'Frecuencia nominal', 0] });
    v.graf = { tipo: 'curva', titulo: 'Potencia de la bomba contra la frecuencia (leyes de afinidad)', xl: 'Frecuencia f (Hz)', yl: 'Potencia (kW)', x0: 0, x1: 60, px: LL, py: PLL, lim: P.mot * 0.7457, liml: 'Potencia del motor', f: function (x) { return P.mot * 0.7457 * Math.pow(x / 60, 3); } };
    v.chk('Corriente del variador', M ? EP.CUMPLE : EP.NO, 'I_VFD ≥ I_req (Franklin: por amperes máximos, no por hp)', 'Dos variadores o red de mayor tensión.');
    v.chk('Red monofásica y potencia', fasesRed === 1 ? (P.mot <= 10 ? (P.mot <= 7.5 ? EP.CUMPLE : EP.REVISAR) : EP.NO) : EP.CUMPLE, 'Entrada monofásica: hasta 10 hp', 'Pida servicio trifásico.');
    if (pid) {
      v.chk('Consigna dentro de la escala del transductor', Psp >= 0.3 * Ptr && Psp <= 0.8 * Ptr ? EP.CUMPLE : EP.REVISAR, '30 % ≤ P_sp / P_tr ≤ 80 %', 'Elegir el transductor que deje la consigna en la zona media.');
      v.chk('Consigna escrita', Psp > 0 ? EP.CUMPLE : EP.NO, 'Con PID: P_sp > 0', 'Escriba la presión que debe mantener.');
    }
    secs.push(v);

    // ---------------------------------------------------------------- parámetros por marca
    var pm = EP.paramSec({ marca: marca, Vm: Vm, In: In, mot: P.mot, nm: nm, LL: LL, tacc: tacc, tdec: tdec, khz: khz, Ip: Ip, Psp: Psp, Ptr: Ptr, trab: trab, pid: pid, sub: sub, fsl: fsl, fwk: fwk, fn: fn });
    secs.push(pm);

    // ---------------------------------------------------------------- PLC / control
    var pl = new EP.Sec('plc', 'Control y PLC de la estación de bombeo', 'ccm_foto');
    var DI = [['Selector manual-0-automático (2 entradas)', 2], ['Botón de marcha', 1], ['Botón de paro y paro de emergencia', 2], ['Falla del variador o del relevador térmico', 1], ['Variador en marcha (retroalimentación)', 1], ['Nivel bajo del pozo o electrodo de marcha en seco', 1], ['Nivel alto del tanque (flotador o electrodo)', 1], ['Nivel bajo del tanque', 1], ['Monitor de fase y tensión', 1], ['Interruptor de flujo o presostato de baja', 1]];
    var DO = [['Marcha del variador o contactor', 1], ['Reset de fallas del variador', 1], ['Luz piloto de marcha', 1], ['Luz piloto de falla', 1], ['Alarma sonora o baliza', 1]];
    var AI = pid ? [['Transductor de presión 4–20 mA', 1], ['Transductor de nivel del pozo 4–20 mA', 1], ['Corriente o potencia del variador (salida analógica)', 1]] : [['Transductor de nivel del pozo 4–20 mA', 1], ['Corriente del variador (salida analógica)', 1]];
    var AO = [['Referencia de frecuencia al variador 4–20 mA o 0–10 V', pid ? 0 : 1]];
    function suma(a) { return a.reduce(function (s, x) { return s + x[1]; }, 0); }
    var nDI = suma(DI), nDO = suma(DO), nAI = suma(AI), nAO = suma(AO);
    pl.txt('io', 'Lista de entradas y salidas', 'DI: ' + DI.map(function (x) { return x[0] + (x[1] > 1 ? ' (' + x[1] + ')' : ''); }).join('; ') + ' · DO: ' + DO.map(function (x) { return x[0]; }).join('; ') + ' · AI: ' + AI.map(function (x) { return x[0]; }).join('; ') + (nAO ? ' · AO: ' + AO[0][0] : ''), 'Lista base de un pozo con variador (Libro 6, Cap. 15)');
    var r20 = function (n) { return Math.ceil(n * 1.2); };
    pl.num('nDI', 'Entradas digitales con 20 % de reserva', r20(nDI), 'u', 0, 'n = ⌈1.2 · ' + nDI + '⌉', null);
    pl.num('nDO', 'Salidas digitales (relé) con reserva', r20(nDO), 'u', 0, 'n = ⌈1.2 · ' + nDO + '⌉', null);
    pl.num('nAI', 'Entradas analógicas con reserva', r20(nAI), 'u', 0, 'n = ⌈1.2 · ' + nAI + '⌉', null);
    pl.txt('plcSel', 'PLC recomendado', 'PLC compacto 24 V CD con al menos ' + r20(nDI) + ' DI, ' + r20(nDO) + ' DO a relé, ' + r20(nAI) + ' AI 4–20 mA' + (nAO ? ' y 1 AO' : '') + ' (ej. Siemens S7-1200 1214C + SM 1231, Delta DVP-SX2, Schneider M221, Wecon o Kinco con módulo analógico) y comunicación Modbus RTU con el variador', 'Tamaño por la lista de E/S');
    pl.txt('logica', 'Lógica básica de control', '1) Arranca en automático si el tanque no está lleno y el pozo tiene nivel. 2) Para con nivel alto, falla, falta de fase o marcha en seco. 3) Retardo de 10 min entre arranques (≤ 200 arranques/día, Franklin). 4) Tras falla, 3 reintentos con 60 s; luego bloqueo y alarma. 5) Horómetro y conteo de arranques para mantenimiento.', 'Secuencia de bombeo pozo → tanque');
    pl.txt('fuente', 'Fuente de control', 'Fuente 24 V CD de ' + (nDI + nDO > 16 ? '5' : '2.5') + ' A, interruptor de 6 A para control y supresor de sobretensiones en la alimentación del PLC', '');
    secs.push(pl);
    return { secs: secs, V: { M: M, filt: filt, Ib: Ib, pid: pid, sub: sub, kw: M ? M.kw : NaN, nDI: r20(nDI), nDO: r20(nDO), nAI: r20(nAI) } };
  };
})(typeof window !== 'undefined' ? window : globalThis);
