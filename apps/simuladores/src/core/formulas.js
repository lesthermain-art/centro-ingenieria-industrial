/* Motor de fórmulas con la sintaxis de Excel. La misma expresión calcula en la pantalla y se escribe en el Excel,
   así los dos dan siempre el mismo número. Los nombres de variables son los de los campos y resultados. */
const FX = (() => {
  const NI = p => { if (!(p > 0 && p < 1)) return NaN; const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239], b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572], c = [-.007784894002430293, -.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783], d = [.007784695709041462, .3224671290700398, 2.445134137142996, 3.754408661907416]; if (p < .02425 || p > .97575) { const s = p < .5 ? 1 : -1, q = Math.sqrt(-2 * Math.log(p < .5 ? p : 1 - p)); return s * (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); } const q = p - .5, r = q * q; return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1); };
  const FN = {
    NORMSINV: NI,
    IF: (c, a, b) => c ? a : b, MAX: (...a) => Math.max(...a), MIN: (...a) => Math.min(...a), SQRT: Math.sqrt, ABS: Math.abs, PI: () => Math.PI,
    ROUNDUP: (x, n) => { const p = 10 ** n, y = x * p; return Math.sign(y) * Math.ceil(Math.abs(y) - 1e-9) / p; },
    ROUND: (x, n) => { const p = 10 ** n; return Math.sign(x) * Math.round(Math.abs(x) * p) / p; }, INT: Math.floor,
    AND: (...a) => a.every(Boolean), OR: (...a) => a.some(Boolean), SIN: Math.sin, COS: Math.cos, TAN: Math.tan, ATAN: Math.atan, EXP: Math.exp, LN: Math.log, LOG10: Math.log10
  };
  const RE = /\s*(\d+\.?\d*(?:[eE][-+]?\d+)?|"[^"]*"|[A-Za-zÁ-úñ_][\wÁ-úñ]*|<=|>=|<>|[-+*/^(),<>=&])/y;
  const cache = new Map();
  function tokens(s) { const t = []; RE.lastIndex = 0; let p = 0; while (p < s.trimEnd().length) { RE.lastIndex = p; const m = RE.exec(s); if (!m) throw Error('Fórmula: ' + s + ' @' + p); t.push(m[1]); p = RE.lastIndex; } return t; }
  function compila(s) {
    if (cache.has(s)) return cache.get(s);
    const t = tokens(s); let i = 0;
    const bin = (sig, ops) => () => { let a = sig(); while (ops[t[i]]) { const f = ops[t[i++]], x = a, y = sig(); a = c => f(x(c), y(c)); } return a; };
    function base() {
      const k = t[i++];
      if (k === '-') { const x = base(); return c => -x(c); }
      if (k === '(') { const x = comp(); i++; return x; }
      if (/^\d/.test(k)) { const n = +k; return () => n; }
      if (k[0] === '"') { const n = k.slice(1, -1); return () => n; }
      if (t[i] === '(') { i++; const a = []; while (t[i] !== ')') { a.push(comp()); if (t[i] === ',') i++; } i++; const f = FN[k]; if (!f) throw Error('Función ' + k); if (k === 'IF') return c => a[0](c) ? a[1](c) : a[2](c); return c => f(...a.map(x => x(c))); }
      return c => { if (!(k in c)) throw Error('Falta ' + k + ' en ' + s); return c[k]; };
    }
    const pot = bin(base, { '^': (a, b) => a ** b }), mul = bin(pot, { '*': (a, b) => a * b, '/': (a, b) => a / b }), sum = bin(mul, { '+': (a, b) => a + b, '-': (a, b) => a - b }),
      cat = bin(sum, { '&': (a, b) => '' + a + b }), comp = bin(cat, { '<=': (a, b) => a <= b, '>=': (a, b) => a >= b, '<': (a, b) => a < b, '>': (a, b) => a > b, '=': (a, b) => a === b, '<>': (a, b) => a !== b });
    const f = comp(); if (i < t.length) throw Error('Sobra texto en: ' + s); cache.set(s, f); return f;
  }
  /* En Excel cada variable es un nombre definido con guion bajo al final (L_ , qs_), para que no choque con celdas. */
  const aExcel = s => tokens(s).map((k, i, t) => /^[A-Za-zÁ-úñ_]/.test(k) && t[i + 1] !== '(' ? k + '_' : k).join('');
  return { ev: (s, c) => compila(s)(c), aExcel };
})();

/* Hoja de cálculo de un simulador: filas con fórmula, valores del análisis y semáforos. */
function Hoja(v) {
  const c = { ...v }, filas = [], sem = [];
  const h = {
    c, filas, sem, series: [],
    g(t) { filas.push({ g: t }); },
    /* r: resultado con fórmula viva; mano = fórmula escrita con los nombres; x = la misma en sintaxis de Excel */
    r(k, l, u, mano, x, d = 2, cl) { const val = FX.ev(x, c); c[k] = val; filas.push({ k, l, u, mano, x, v: val, d, cl }); return val; },
    /* d: valor que sale del análisis o de la simulación (no es una fórmula de una línea) */
    d(k, l, u, mano, val, d = 2, cl) { c[k] = val; filas.push({ k, l, u, mano, v: val, d, cl }); return val; },
    /* s: semáforo cumple / no cumple; ratio opcional para la barra de aprovechamiento */
    s(l, x, crit, ratio) { const ok = !!FX.ev(x, c), rt = ratio ? FX.ev(ratio, c) : null; sem.push({ l, ok, crit, x, ratio, rt }); return ok; }
  };
  return h;
}
