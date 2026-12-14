/* Tablas normativas: NEC (NFPA 70), CNEE Guatemala (NTSD, NTDOID), IEEE, BS 7430.
   Fuentes y tablas iguales a las calculadoras EL-08 a EL-19 del Libro 3. */
(function (root) {
  'use strict';
  var EP = root.EP;
  var k = 3.28084; // Ω/1000 ft → Ω/km

  /** Conductores de cobre THHN/THWN-2. */
  EP.COND = {
    cal: ['14 AWG', '12 AWG', '10 AWG', '8 AWG', '6 AWG', '4 AWG', '3 AWG', '2 AWG', '1 AWG', '1/0 AWG', '2/0 AWG',
      '3/0 AWG', '4/0 AWG', '250 kcmil', '300 kcmil', '350 kcmil', '400 kcmil', '500 kcmil', '600 kcmil', '750 kcmil'],
    mm2: [2.08, 3.31, 5.26, 8.37, 13.3, 21.2, 26.7, 33.6, 42.4, 53.5, 67.4, 85.0, 107.2, 127, 152, 177, 203, 253, 304, 380],
    // NEC 310.16 (≤ 3 portadores en canalización, 30 °C)
    a60: [15, 20, 30, 40, 55, 70, 85, 95, 110, 125, 145, 165, 195, 215, 240, 260, 280, 320, 350, 400],
    a75: [20, 25, 35, 50, 65, 85, 100, 115, 130, 150, 175, 200, 230, 255, 285, 310, 335, 380, 420, 475],
    a90: [25, 30, 40, 55, 75, 95, 115, 130, 145, 170, 195, 225, 260, 290, 320, 350, 380, 430, 475, 535],
    // NEC 310.17 (conductores individuales al aire libre, 75 °C)
    aAire75: [30, 35, 50, 70, 95, 125, 145, 170, 195, 230, 265, 310, 360, 405, 445, 505, 545, 620, 690, 785],
    // NEC Cap. 9, Tabla 9 (cobre, tubo de PVC), Ω/km
    R: [3.1, 2.0, 1.2, 0.78, 0.49, 0.31, 0.25, 0.19, 0.15, 0.12, 0.10, 0.077, 0.062, 0.052, 0.044, 0.038, 0.033, 0.027, 0.023, 0.019].map(function (x) { return x * k; }),
    X: [0.058, 0.054, 0.050, 0.052, 0.051, 0.048, 0.047, 0.045, 0.046, 0.044, 0.043, 0.042, 0.041, 0.041, 0.041, 0.040, 0.040, 0.039, 0.039, 0.038].map(function (x) { return x * k; }),
    // NEC Cap. 9, Tabla 5 (área con aislamiento THHN), mm²
    area: [0.0097, 0.0133, 0.0211, 0.0366, 0.0507, 0.0824, 0.0973, 0.1158, 0.1562, 0.1855, 0.2223, 0.2679, 0.3237, 0.3970, 0.4608, 0.5242, 0.5863, 0.7073, 0.8676, 1.0496].map(function (x) { return x * 645.16; })
  };
  EP.COND.diam = EP.COND.area.map(function (a) { return Math.sqrt(4 * a / Math.PI); }); // mm
  EP.COND.n = EP.COND.cal.length;

  /** Factor de agrupamiento NEC 310.15(C)(1). */
  EP.factorAgrup = function (n) {
    if (n <= 3) return 1; if (n <= 6) return 0.8; if (n <= 9) return 0.7; if (n <= 20) return 0.5;
    if (n <= 30) return 0.45; if (n <= 40) return 0.40; return 0.35;
  };
  /** Factor por temperatura ambiente NEC 310.15(B)(1), columna 75 °C. */
  EP.factorTemp75 = function (t) {
    if (!EP.ok(t) || t <= 30 && t > 25) return 1;
    if (t <= 10) return 1.20; if (t <= 15) return 1.15; if (t <= 20) return 1.11; if (t <= 25) return 1.05;
    if (t <= 35) return 0.94; if (t <= 40) return 0.88; if (t <= 45) return 0.82; if (t <= 50) return 0.75;
    if (t <= 55) return 0.67; if (t <= 60) return 0.58; if (t <= 70) return 0.33; return 0;
  };

  /** Interruptores y fusibles normalizados NEC 240.6(A). */
  EP.BRK = [15, 20, 25, 30, 35, 40, 45, 50, 60, 70, 80, 90, 100, 110, 125, 150, 175, 200, 225, 250, 300, 350, 400, 450,
    500, 600, 700, 800, 1000, 1200, 1600, 2000, 2500, 3000, 4000, 5000, 6000];

  /** Conductor de tierra de equipos NEC 250.122 (índice en EP.COND). */
  EP.EGC = { hasta: [15, 20, 60, 100, 200, 300, 400, 500, 600, 800, 1000, 1200, 1600, 2000, 2500, 3000, 4000],
    idx: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 16, 17] };
  EP.egcIdx = function (ocpd) { var i = EP.nextIdx(ocpd, EP.EGC.hasta); return EP.EGC.idx[Math.min(i, EP.EGC.idx.length - 1)]; };

  /** Conductor del electrodo de puesta a tierra NEC 250.66 (según el mayor conductor de acometida). */
  EP.gecIdx = function (iAcom) {
    if (iAcom <= 7) return 3;      // hasta 2 AWG → 8 AWG
    if (iAcom <= 9) return 4;      // 1 y 1/0 → 6 AWG
    if (iAcom <= 11) return 5;     // 2/0, 3/0 → 4 AWG
    if (iAcom <= 15) return 7;     // 4/0 a 350 kcmil → 2 AWG
    if (iAcom <= 18) return 9;     // 400 a 600 kcmil → 1/0
    return 10;                     // 750 kcmil → 2/0
  };

  /** Tubo EMT (NEC Cap. 9, Tabla 4), área interior total en mm². */
  EP.EMT = { nom: ['1/2"', '3/4"', '1"', '1 1/4"', '1 1/2"', '2"', '2 1/2"', '3"', '3 1/2"', '4"'],
    area: [196, 343, 556, 968, 1314, 2165, 3779, 5707, 7449, 9518] };
  /** Tubo PVC cédula 40 (NEC Cap. 9, Tabla 4). */
  EP.PVC = { nom: ['1/2"', '3/4"', '1"', '1 1/4"', '1 1/2"', '2"', '2 1/2"', '3"', '3 1/2"', '4"', '5"', '6"'],
    area: [184, 327, 537, 937, 1281, 2123, 3029, 4693, 6277, 8091, 12748, 18433],
    // Separación máxima de soportes NEC 352.30 (m)
    soporte: [0.9, 0.9, 0.9, 1.5, 1.5, 1.5, 1.8, 1.8, 2.1, 2.1, 2.1, 2.4] };
  /** Ocupación máxima del tubo NEC Cap. 9, Tabla 1. */
  EP.llenadoMax = function (n) { return n === 1 ? 53 : (n === 2 ? 31 : 40); };

  /** Bandeja portacables tipo escalera (escalerilla), NEC 392.22. Anchos en mm y en pulgadas. */
  EP.BANDEJA = {
    anchoMm: [150, 225, 300, 450, 600, 750, 900],
    anchoIn: [6, 9, 12, 18, 24, 30, 36],
    // Tabla 392.22(A), columna 1: cables multiconductores menores de 4/0 (in² → mm²)
    areaMulti: [7, 10.5, 14, 21, 28, 35, 42].map(function (x) { return x * 645.16; }),
    // Tabla 392.22(B)(1), columna 1: monoconductores de 250 a 900 kcmil (in² → mm²)
    areaMono: [6.5, 9.5, 13, 19.5, 26, 32.5, 39].map(function (x) { return x * 645.16; })
  };

  /** Transformadores normalizados (kVA). */
  EP.TR3 = [15, 30, 45, 75, 112.5, 150, 225, 300, 500, 750, 1000, 1500, 2000, 2500, 3000, 3750, 5000];
  EP.TR1 = [5, 10, 15, 25, 37.5, 50, 75, 100, 167, 250];
  /** Grupos electrógenos comerciales (kW a FP 0.8). */
  EP.GEN = [20, 30, 40, 50, 60, 80, 100, 125, 150, 175, 200, 250, 300, 350, 400, 450, 500, 600, 750, 800, 1000, 1250, 1500, 1750, 2000];

  /** Factor λ de varillas en línea recta (BS 7430). */
  EP.lambdaVar = function (n) {
    var N = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 16, 18, 20, 24];
    var L = [0, 1.00, 1.66, 2.15, 2.54, 2.87, 3.15, 3.39, 3.61, 3.81, 4.15, 4.43, 4.71, 4.96, 5.16, 5.55];
    var r = 0; for (var i = 0; i < N.length; i++) if (n >= N[i]) r = L[i];
    return r;
  };

  /** Corriente a plena carga de motores: NEC 430.250 (3φ) y 430.248 (1φ). */
  EP.FLC = {
    hp: [0.5, 0.75, 1, 1.5, 2, 3, 5, 7.5, 10, 15, 20, 25, 30, 40, 50, 60, 75, 100, 125, 150, 200, 250, 300],
    v208: [2.4, 3.5, 4.6, 6.6, 7.5, 10.6, 16.7, 24.2, 30.8, 46.2, 59.4, 74.8, 88, 114, 143, 169, 211, 273, 343, 396, 528, 661, 792],
    v230: [2.2, 3.2, 4.2, 6.0, 6.8, 9.6, 15.2, 22, 28, 42, 54, 68, 80, 104, 130, 154, 192, 248, 312, 360, 480, 604, 722],
    v460: [1.1, 1.6, 2.1, 3.0, 3.4, 4.8, 7.6, 11, 14, 21, 27, 34, 40, 52, 65, 77, 96, 124, 156, 180, 240, 302, 361],
    m115: [9.8, 13.8, 16, 20, 24, 34, 56, 80, 100],
    m230: [4.9, 6.9, 8, 10, 12, 17, 28, 40, 50]
  };
  /** FLC de un motor según hp, tensión y fases (interpola por tensión como el NEC 430.6). */
  EP.flcMotor = function (hp, V, fases) {
    var i = EP.FLC.hp.indexOf(EP.next(hp, EP.FLC.hp));
    if (fases === 1) {
      if (i > 8) return NaN;
      return V <= 130 ? EP.FLC.m115[i] : EP.FLC.m230[i] * (V < 220 ? 230 / V : 1);
    }
    // NEC 430.6(A)(1): se usa la columna de tabla del rango de tensión (200–208, 220–240, 440–480 V)
    if (V <= 215) return EP.FLC.v208[i] * (V < 200 ? 208 / V : 1);
    if (V <= 300) return EP.FLC.v230[i] * (V < 220 ? 230 / V : 1);
    return EP.FLC.v460[i] * (V < 440 ? 460 / V : 1);
  };

  /** Tabla 430.52: % de FLC para la protección del circuito derivado del motor. */
  EP.PROT_MOTOR = [
    { t: 'Interruptor de tiempo inverso (250 %)', k: 2.5 },
    { t: 'Fusible de doble elemento con retardo (175 %)', k: 1.75 },
    { t: 'Fusible sin retardo (300 %)', k: 3.0 },
    { t: 'Interruptor solo instantáneo (800 %)', k: 8.0 }
  ];

  /** Redes de suministro típicas en Guatemala. */
  EP.REDES = [
    { t: 'Trifásica 480/277 V', V: 480, f: 3, Vfn: 277 },
    { t: 'Trifásica 240/120 V (delta con derivación central)', V: 240, f: 3, Vfn: 120 },
    { t: 'Trifásica 208/120 V (estrella)', V: 208, f: 3, Vfn: 120 },
    { t: 'Monofásica 240/120 V', V: 240, f: 1, Vfn: 120 },
    { t: 'Solo media tensión 13.8 kV (requiere transformador propio)', V: 0, f: 3, Vfn: 0 }
  ];

  /** Departamentos de Guatemala. */
  EP.DEPTOS = ['Alta Verapaz', 'Baja Verapaz', 'Chimaltenango', 'Chiquimula', 'El Progreso', 'Escuintla', 'Guatemala',
    'Huehuetenango', 'Izabal', 'Jalapa', 'Jutiapa', 'Petén', 'Quetzaltenango', 'Quiché', 'Retalhuleu', 'Sacatepéquez',
    'San Marcos', 'Santa Rosa', 'Sololá', 'Suchitepéquez', 'Totonicapán', 'Zacapa', 'Otro país'];

  /** Criterios NTSD (CNEE) que usa la app. */
  EP.NTSD = {
    tolTensionBT: 8, tolTensionBTRural: 10, desbalance: 3, fpMin11: 0.90, fpMinMenor: 0.85,
    ntdoidElectrodo: 25, ntdoidSubterraneo: 5
  };

  /** Tuberías hidráulicas (Libro 5). */
  EP.TUBO = {
    nom: ['1 1/2 in', '2 in', '2 1/2 in', '3 in', '4 in', '5 in', '6 in', '8 in', '10 in', '12 in'],
    od: [1.9, 2.375, 2.875, 3.5, 4.5, 5.563, 6.625, 8.625, 10.75, 12.75],
    hgId: [1.61, 2.067, 2.469, 3.068, 4.026, 5.047, 6.065, 7.981, 10.02, 11.938],
    mats: ['PVC SDR 32.5 (125 psi)', 'PVC SDR 26 (160 psi)', 'PVC SDR 21 (200 psi)', 'PVC SDR 17 (250 psi)', 'Acero galvanizado cédula 40'],
    matCorto: ['PVC SDR 32.5', 'PVC SDR 26', 'PVC SDR 21', 'PVC SDR 17', 'acero galvanizado cédula 40'],
    fac: [0.93846, 0.92308, 0.90476, 0.88235, 1],
    pnPsi: [125, 160, 200, 250, 600],
    chw: [150, 150, 150, 150, 120],
    emod: [2750, 2750, 2750, 2750, 207000],
    sdr: [32.5, 26, 21, 17, 1]
  };
  /** Diámetro interior (mm) del tamaño k con el material m (0..4). */
  EP.dInt = function (k, m) { return 25.4 * (m === 4 ? EP.TUBO.hgId[k] : EP.TUBO.od[k] * EP.TUBO.fac[m]); };
  /** Primer tamaño comercial con diámetro interior ≥ Dt (mm). */
  EP.kDiam = function (Dt, m) {
    for (var k = 0; k < 10; k++) if (EP.dInt(k, m) >= Dt - 1e-6) return k;
    return 9;
  };
  /** Pérdida por fricción de Hazen-Williams (m). L m, Q L/s, D mm. */
  EP.hw = function (L, Q, C, D) { return 10.67 * L * Math.pow(Q / 1000, 1.852) / (Math.pow(C, 1.852) * Math.pow(D / 1000, 4.87)); };
})(typeof window !== 'undefined' ? window : globalThis);
