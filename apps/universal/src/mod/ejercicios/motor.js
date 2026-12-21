/* Banco de ejercicios resueltos · motor común
   Cada ejercicio es una plantilla: con una semilla genera datos nuevos, el resultado exacto
   y la solución paso a paso (fórmula, «Donde:», sustitución y resultado). */
(function () {
  'use strict';
  var EJ = window.EJ = { lista: [], porId: {}, cursos: [] };

  /* ---------- cursos (libros de la biblioteca) ---------- */
  EJ.cursos = [
    { id: 'b01', n: '1', t: 'Solucionario del ingeniero industrial', a: 'fin' },
    { id: 'b02', n: '2', t: 'Física e ingeniería aplicada', a: 'fis' },
    { id: 'b03', n: '3', t: 'Energía eléctrica industrial', a: 'ene' },
    { id: 'b04', n: '4', t: 'Diseño de plantas industriales', a: 'pla' },
    { id: 'b05', n: '5', t: 'Pozos mecánicos y artesanales', a: 'ene' },
    { id: 'b06', n: '6', t: 'Variadores, tableros y PLC', a: 'ene' },
    { id: 'b07', n: '7', t: 'Mantenimiento industrial', a: 'pla' },
    { id: 'b08', n: '8', t: 'Calidad y Six Sigma', a: 'cal' },
    { id: 'b09', n: '9', t: 'Lean Manufacturing', a: 'pro' },
    { id: 'b10', n: '10', t: 'Seguridad e higiene industrial', a: 'cal' },
    { id: 'b11', n: '11', t: 'Logística y cadena de suministro', a: 'log' },
    { id: 'b12', n: '12', t: 'Ingeniería económica', a: 'fin' },
    { id: 'b13', n: '13', t: 'Investigación de operaciones', a: 'pro' },
    { id: 'b14', n: '14', t: 'Analítica de datos', a: 'dat' },
    { id: 'b15', n: '15', t: 'Gestión de proyectos', a: 'fin' },
    { id: 'b16', n: '16', t: 'Métodos y estudio del trabajo', a: 'pro' },
    { id: 'b17', n: '17', t: 'Planeación y control de la producción', a: 'pro' },
    { id: 'b18', n: '18', t: 'Costos industriales', a: 'fin' },
    { id: 'b19', n: '19', t: 'Comercio exterior y aduanas', a: 'log' }
  ];
  EJ.curso = {}; EJ.cursos.forEach(function (c) { EJ.curso[c.id] = c; });

  /* ---------- generador pseudoaleatorio con semilla (repetible) ---------- */
  EJ.rng = function (seed) {
    var s = seed >>> 0;
    function f() { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
    var r = {
      f: f,
      i: function (a, b) { return a + Math.floor(f() * (b - a + 1)); },
      n: function (a, b, p) { p = p || 1; var k = Math.round((b - a) / p); return +(a + p * Math.floor(f() * (k + 1))).toFixed(10); },
      pick: function (arr) { return arr[Math.floor(f() * arr.length)]; },
      mezcla: function (arr) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(f() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
    };
    return r;
  };
  EJ.semilla = function () { return (Math.random() * 2147483647) >>> 0; };

  /* ---------- formato numérico (1,234.56) ---------- */
  function dec(v) { var a = Math.abs(v); return a >= 1000 ? 2 : a >= 100 ? 2 : a >= 1 ? 3 : a >= 0.01 ? 4 : 6; }
  EJ.F = function (v, d, fijo) {
    if (v === null || v === undefined || !isFinite(v)) return '';
    if (d === undefined) d = dec(v);
    var s = Number(v).toLocaleString('en-US', { minimumFractionDigits: fijo ? d : 0, maximumFractionDigits: d });
    return s === '-0' ? '0' : s;
  };
  EJ.Q = function (v) { return 'Q ' + EJ.F(v, 2, true); };

  /* ---------- funciones matemáticas de apoyo ---------- */
  EJ.m = {
    phi: function (z) { var t = 1 / (1 + 0.2316419 * Math.abs(z)); var d = 0.3989422804 * Math.exp(-z * z / 2); var p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; },
    zinv: function (p) { /* Acklam */
      var a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239],
        b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572],
        c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783],
        d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416], q, r;
      if (p < 0.02425) { q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
      if (p > 1 - 0.02425) { q = Math.sqrt(-2 * Math.log(1 - p)); return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
      q = p - 0.5; r = q * q; return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
    },
    suma: function (a) { return a.reduce(function (s, x) { return s + x; }, 0); },
    media: function (a) { return EJ.m.suma(a) / a.length; },
    ds: function (a) { var m = EJ.m.media(a); return Math.sqrt(a.reduce(function (s, x) { return s + (x - m) * (x - m); }, 0) / (a.length - 1)); },
    rad: function (g) { return g * Math.PI / 180; },
    r: function (v, d) { var k = Math.pow(10, d); return Math.round(v * k) / k; }
  };

  /* ---------- registro ---------- */
  /* p = {id, c:'b08', tema, t:título, dif:1..3, gen:function(r){ return {
        enun, datos:[[símbolo, valor, unidad, decimales]], vars:{símbolo:[nombre, unidad]},
        res:[{s:símbolo, v:valor, u:unidad, d:decimales, tol:relativa, op:[opciones] }],
        pasos:[{t:título, f:fórmula, s:sustitución, v:valor, u:unidad, d:decimales, txt}] } } } */
  EJ.add = function (p) {
    if (EJ.porId[p.id]) throw new Error('id repetido ' + p.id);
    p.dif = p.dif || 1; EJ.lista.push(p); EJ.porId[p.id] = p;
  };

  /* Genera una instancia con su semilla y valida que todo sea finito */
  EJ.instancia = function (id, seed) {
    var p = EJ.porId[id]; if (!p) return null;
    for (var k = 0; k < 40; k++) {
      var s = (seed + k * 7919) >>> 0, o = p.gen(EJ.rng(s));
      if (o && o.res.every(function (x) { return x.op ? (x.v >= 0) : isFinite(x.v); })) { o.p = p; o.seed = s; o.vars = o.vars || {}; return o; }
    }
    throw new Error('Plantilla sin solución válida: ' + id);
  };

  /* Interpreta lo que escribe el usuario: 1,234.5 · 1234,5 · Q 1 234 · 12 % */
  EJ.leer = function (t) {
    if (t === null || t === undefined) return NaN;
    t = String(t).trim().replace(/^Q\s*/i, '').replace(/[%\s]/g, '').replace(/[−–]/g, '-');
    if (!t) return NaN;
    if (t.indexOf(',') >= 0 && t.indexOf('.') >= 0) t = t.replace(/,/g, '');
    else if (/^-?\d{1,3}(,\d{3})+$/.test(t)) t = t.replace(/,/g, '');
    else t = t.replace(',', '.');
    return /^-?(\d+\.?\d*|\.\d+)(e-?\d+)?$/i.test(t) ? parseFloat(t) : NaN;
  };
  /* ¿Respuesta correcta? tolerancia relativa (1 % por defecto) o redondeo a los decimales pedidos */
  EJ.revisar = function (r, txt) {
    if (r.op) return txt === '' || txt === null || txt === undefined ? null : (+txt === r.v);
    var x = EJ.leer(txt); if (isNaN(x)) return null;
    var tol = r.tol === undefined ? 0.01 : r.tol, d = r.d === undefined ? dec(r.v) : r.d;
    var lim = Math.max(Math.abs(r.v) * tol, 0.5 * Math.pow(10, -d) + 1e-12);
    return Math.abs(x - r.v) <= lim;
  };

  /* Símbolos que aparecen en una fórmula (para el «Donde:») */
  EJ.simbolos = function (f, vars) {
    var out = [];
    Object.keys(vars).forEach(function (k) {
      var e = k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      try { if (new RegExp('(^|[^\\p{L}\\p{N}_])' + e + '(?![\\p{L}\\p{N}_])', 'u').test(f)) out.push(k); } catch (er) { if (f.indexOf(k) >= 0) out.push(k); }
    });
    return out;
  };
})();
