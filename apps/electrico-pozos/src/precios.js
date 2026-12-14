/* Precios guía en quetzales (referencia de mercado en Guatemala, 2026, sin IVA).
   Son solo una guía para empezar: el usuario los reemplaza con sus cotizaciones en la pantalla Precios.
   Cada partida de materiales lleva una clave; la guía de la clave sale de esta tabla. */
(function (root) {
  'use strict';
  var EP = root.EP;
  var C = EP.COND;

  // Conductor THHN/THWN-2 de cobre, Q por metro (índice de EP.COND)
  var THHN = [3.5, 5, 8, 13, 20, 31, 39, 48, 62, 76, 95, 118, 148, 178, 212, 246, 280, 350, 420, 525];
  // Tubo EMT de 3.05 m y codo de 90°
  var EMT_T = [32, 48, 75, 120, 145, 190, 380, 470, 590, 680];
  var EMT_C = [12, 18, 30, 55, 70, 110, 260, 340, 450, 520];
  // Tubo PVC cédula 40 de 3 m
  var PVC_T = [22, 30, 45, 65, 80, 110, 175, 230, 300, 360, 560, 800];
  // Tubería hidráulica instalada (Q/m, PVC SDR 26 con zanja, cama y relleno) y columna de acero cédula 40 (Q/m)
  var LIN = [55, 70, 95, 120, 170, 230, 290, 450, 650, 900];
  var LIN_F = [0.85, 1, 1.2, 1.45, 2.6];
  var COL = [95, 130, 190, 250, 360, 520, 650, 980, 1400, 1800];
  // Cable sumergible plano o redondo 3 conductores + tierra, Q/m
  var SUM = [28, 38, 55, 85, 125, 190, 235, 290, 370, 450, 560, 700, 870, 1030, 1220, 1420, 1600, 1990, 2400, 3000];
  // Escalerilla de acero galvanizado, tramo de 3 m (por ancho)
  var ESC = [520, 600, 700, 880, 1050, 1250, 1400];
  var TRAFO = { 5: 7000, 10: 9500, 15: 12000, 25: 17000, 30: 19000, 37.5: 22000, 45: 26000, 50: 27000, 75: 36000, 100: 45000, 112.5: 52000,
    150: 65000, 167: 70000, 225: 90000, 250: 98000, 300: 115000, 500: 175000, 750: 250000, 1000: 320000, 1500: 450000, 2000: 580000 };

  function brk(A, p) {
    if (p === 1) return A <= 60 ? 65 : 250;
    if (p === 2) return A <= 60 ? 180 : (A <= 100 ? 450 : (A <= 225 ? 1400 : 3500));
    if (A <= 60) return 450; if (A <= 100) return 950; if (A <= 250) return 2600; if (A <= 400) return 5200;
    if (A <= 600) return 8500; if (A <= 1200) return 16000; return 30000;
  }

  /** Precio guía de una clave. Devuelve NaN si la clave no se reconoce. */
  EP.precioGuia = function (key) {
    var p = key.split('_'), n = function (i) { return parseFloat(p[i]); };
    switch (p[0]) {
      case 'thhn': return THHN[n(1)];
      case 'desnudo': return EP.round(THHN[n(1)] * 0.9, 2);
      case 'tc': return EP.round(THHN[n(2)] * n(1) * 1.35, 2);           // tc_<conductores>_<calibre>
      case 'sum': return SUM[n(1)];
      case 'emt': return p[1] === 'codo' ? EMT_C[n(2)] : (p[1] === 'copla' ? EP.round(EMT_T[n(2)] * 0.12, 2) : (p[1] === 'con' ? EP.round(EMT_T[n(2)] * 0.15, 2) : EMT_T[n(1)]));
      case 'pvc': return p[1] === 'codo' ? EP.round(PVC_T[n(2)] * 0.35, 2) : (p[1] === 'copla' ? EP.round(PVC_T[n(2)] * 0.12, 2) : (p[1] === 'adap' ? EP.round(PVC_T[n(2)] * 0.15, 2) : PVC_T[n(1)]));
      case 'abraz': return 3 + 1.5 * n(1);
      case 'caja': return { '4x4': 25, '6x6': 75, '8x8': 140, '12x12': 300, 'conc': 650 }[p[1]];
      case 'pegamento': return 85;
      case 'esc': {
        var w = n(2), base = ESC[w] || ESC[ESC.length - 1], f = p[3] === 'al' ? 1.4 : 1;
        return EP.round(base * f * ({ tramo: 1, curvaH: 2.2, curvaV: 2.0, tee: 2.6 }[p[1]] || 1), 2);
      }
      case 'escunion': return 45;
      case 'escconector': return 25;
      case 'unistrut': return 85;
      case 'varilla38': return 35;
      case 'ancla38': return 8;
      case 'tuercas': return 6;
      case 'brk': return brk(n(1), n(2));
      case 'panel': return { 12: 1800, 24: 3200, 30: 4100, 42: 5200 }[p[1]];
      case 'mufa': return 150;
      case 'poste': return 2500;
      case 'herraje': return 350;
      case 'contador1': return 450;
      case 'contador3': return 1800;
      case 'medct': return 6500;
      case 'trafo': return TRAFO[p[1]] || EP.round(320 * n(1), 0);
      case 'trafoinst': return 6000;
      case 'cortac': return 900;
      case 'pararrayosmt': return 1100;
      case 'varilla': return p[1] === '305' ? 380 : 160;
      case 'soldex': return 95;
      case 'cajatierra': return 180;
      case 'vfd': return EP.round(2500 + 1600 * n(1), 0);               // vfd_<kW>
      case 'filtrodvdt': return EP.round(0.35 * (2500 + 1600 * n(1)), 0);
      case 'filtrosen': return EP.round(0.8 * (2500 + 1600 * n(1)), 0);
      case 'transductor': return 1200;
      case 'arrdir': return EP.round(1500 + 250 * n(1), 0);              // arrdir_<hp>
      case 'arrsuave': return EP.round(5000 + 600 * n(1), 0);
      case 'gab': return { s: 2200, m: 4500, l: 9000, x: 18000 }[p[1]];
      case 'monfase': return 950;
      case 'spd': return 1100;
      case 'horometro': return 300;
      case 'selector': return 150;
      case 'piloto': return 75;
      case 'ampvolt': return 1200;
      case 'nivel': return 1200;
      case 'multimed': return 3500;
      case 'kvar': return 300;
      case 'gen': return EP.round(20000 + 3500 * n(1), 0);
      case 'bomba': return EP.round(9000 + 2600 * n(1), 0);              // bomba_<hp> (bomba y motor)
      case 'bombasup': return EP.round(2500 + 2200 * n(1), 0);
      case 'cajamono': return 1400;
      case 'perf': return 1800;
      case 'ademe': return 1100;
      case 'rejilla': return 3600;
      case 'grava': return 900;
      case 'desarrollo': return 60000;
      case 'cemento': return 85;
      case 'bentonita': return 110;
      case 'central': return 350;
      case 'col': return COL[n(1)];
      case 'lin': return EP.round(LIN[n(1)] * LIN_F[n(2)], 2);          // lin_<k>_<material>
      case 'cabezal': return EP.round(2500 + 900 * n(1), 0);
      case 'check': return EP.round(350 + 420 * n(1), 0);
      case 'compuerta': return EP.round(300 + 380 * n(1), 0);
      case 'manometro': return 250;
      case 'medidor': return EP.round(1500 + 1100 * n(1), 0);
      case 'vaire': return 900;
      case 'piezo': return 40;
      case 'sonda': return 2500;
      case 'cableacero': return 25;
      case 'fleje': return 12;
      case 'empalme': return 450;
      case 'codohid': return EP.round(40 + 90 * n(1), 0);
      case 'obracivil': return 60000;
      case 'excav': return 650;
      case 'anillo': return 380;
      case 'agregado': return 300;
      case 'cloro': return 75;
      case 'tapa': return 2500;
      case 'piedevalv': return 450;
      default: return NaN;
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
