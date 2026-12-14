/* Núcleo: espacio de nombres, utilidades numéricas y de formato.
   Todo el código es JavaScript clásico (sin módulos) para que el archivo HTML único
   funcione abierto desde el teléfono o la computadora sin servidor. */
(function (root) {
  'use strict';
  var EP = root.EP = root.EP || {};

  /** Número válido (finito). */
  EP.ok = function (x) { return typeof x === 'number' && isFinite(x); };

  /** Todos los argumentos son números válidos. */
  EP.okAll = function () {
    for (var i = 0; i < arguments.length; i++) if (!EP.ok(arguments[i])) return false;
    return true;
  };

  /** Primer valor de la lista que es ≥ x (o el último si ninguno alcanza). */
  EP.next = function (x, arr) {
    for (var i = 0; i < arr.length; i++) if (arr[i] >= x - 1e-9) return arr[i];
    return arr[arr.length - 1];
  };

  /** Índice (0..n-1) del primer valor ≥ x; n si ninguno alcanza. */
  EP.nextIdx = function (x, arr) {
    for (var i = 0; i < arr.length; i++) if (arr[i] >= x - 1e-9) return i;
    return arr.length;
  };

  EP.roundup = function (x, d) { var f = Math.pow(10, d || 0); return Math.ceil(x * f - 1e-9) / f; };
  EP.round = function (x, d) { var f = Math.pow(10, d || 0); return Math.round(x * f) / f; };
  EP.clamp = function (x, a, b) { return Math.max(a, Math.min(b, x)); };
  EP.rad = function (g) { return g * Math.PI / 180; };
  EP.deg = function (r) { return r * 180 / Math.PI; };

  /** Formato numérico en español de Guatemala: miles con coma fina, decimales con punto. */
  EP.fmt = function (x, d) {
    if (!EP.ok(x)) return '—';
    d = (d === undefined) ? 2 : d;
    var neg = x < 0; x = Math.abs(x);
    var s = x.toFixed(d);
    var p = s.split('.');
    p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return (neg ? '−' : '') + p.join('.');
  };
  EP.fmtQ = function (x) { return EP.ok(x) ? 'Q ' + EP.fmt(x, 2) : '—'; };

  /** Escapa texto para HTML. */
  EP.esc = function (s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  };

  /** Estados de semáforo. */
  EP.CUMPLE = 'CUMPLE'; EP.REVISAR = 'REVISAR'; EP.NO = 'NO CUMPLE'; EP.NOTA = 'NOTA';
  EP.leq = function (v, lim, tol) { tol = tol || 1.10; return v <= lim ? EP.CUMPLE : (v <= tol * lim ? EP.REVISAR : EP.NO); };
  EP.geq = function (v, lim, tol) { tol = tol || 0.90; return v >= lim ? EP.CUMPLE : (v >= tol * lim ? EP.REVISAR : EP.NO); };


  /**
   * Sección de resultados. Cada resultado guarda su fórmula escrita, la lista «donde»
   * (símbolo, nombre, unidad) y la sustitución numérica paso a paso.
   *   v: { símbolo: [valor, unidad, nombre, decimales] }
   */
  EP.Sec = function (id, titulo, img) {
    this.id = id; this.titulo = titulo; this.img = img; this.items = []; this.checks = []; this.notas = []; this.graf = null;
  };
  EP.Sec.prototype.num = function (id, label, val, unit, dec, f, v, o) {
    var it = { id: id, label: label, val: EP.ok(val) ? val : NaN, unit: unit || '', dec: dec === undefined ? 2 : dec, f: f || '' };
    if (v) { it.donde = EP.donde(v); it.sust = EP.sustituye(f, v, it.val, unit, it.dec); }
    for (var k in o || {}) it[k] = o[k];
    this.items.push(it); return it;
  };
  EP.Sec.prototype.txt = function (id, label, text, f, o) {
    var it = { id: id, label: label, txt: text === undefined || text === null ? '' : String(text), f: f || '' };
    for (var k in o || {}) it[k] = o[k];
    this.items.push(it); return it;
  };
  EP.Sec.prototype.chk = function (label, estado, criterio, accion) {
    this.checks.push({ label: label, estado: estado || '', criterio: criterio || '', accion: accion || '' }); return this;
  };
  EP.Sec.prototype.nota = function (t) { this.notas.push(t); return this; };

  /** Lista «donde» a partir del mapa de variables. */
  EP.donde = function (v) {
    var out = [];
    for (var s in v) if (Object.prototype.hasOwnProperty.call(v, s)) out.push({ s: s, n: v[s][2] || '', u: v[s][1] || '', x: v[s][0], d: v[s][3] });
    return out;
  };
  /** Sustituye los símbolos del lado derecho de la fórmula por sus valores. */
  EP.sustituye = function (f, v, res, unit, dec) {
    if (!f) return '';
    var i = f.indexOf('='), lhs = i >= 0 ? f.slice(0, i).trim() : '', rhs = i >= 0 ? f.slice(i + 1) : f;
    var syms = Object.keys(v).sort(function (a, b) { return b.length - a.length; });
    var marks = [];
    syms.forEach(function (s, k) {
      var esc = s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      var re = new RegExp('(^|[^A-Za-zÀ-ÿα-ωΑ-Ω_0-9,])' + esc + '(?![A-Za-zÀ-ÿα-ωΑ-Ω_0-9])', 'g');
      rhs = rhs.replace(re, function (m, pre) { marks.push(k); return pre + '\u0001' + (marks.length - 1) + '\u0002'; });
    });
    rhs = rhs.replace(/\u0001(\d+)\u0002/g, function (m, j) {
      var s = syms[marks[+j]], x = v[s][0];
      var dd = v[s][3] !== undefined ? v[s][3] : (x === 0 || (Math.abs(x) >= 1000 && x % 1 === 0) ? 0 : Math.abs(x) >= 100 ? 1 : (Math.abs(x) >= 1 ? 2 : 4));
      return typeof x === 'number' ? (EP.ok(x) ? (x < 0 ? '(' + EP.fmt(x, dd) + ')' : EP.fmt(x, dd)) : '?') : String(x);
    });
    return (lhs ? lhs + ' = ' : '') + rhs.trim() + ' = ' + (EP.ok(res) ? EP.fmt(res, dec) : '—') + (unit && unit !== '—' ? ' ' + unit : '');
  };

  /** Identificador corto. */
  EP.uid = function () { return 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); };

  /** Copia profunda de datos JSON. */
  EP.clone = function (o) { return JSON.parse(JSON.stringify(o)); };
})(typeof window !== 'undefined' ? window : globalThis);
