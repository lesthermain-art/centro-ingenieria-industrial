/* Calculadora convertida: valores guía, rango cómodo de cada control y corrida completa con sus revisiones. No toca la pantalla. */
const CALC = (() => {
  const bon = x => { if (!(x > 0)) return 0; const p = 10 ** Math.floor(Math.log10(x)), m = x / p; return +((m <= 1 ? 1 : m <= 1.5 ? 1.5 : m <= 2 ? 2 : m <= 3 ? 3 : m <= 4 ? 4 : m <= 5 ? 5 : m <= 6 ? 6 : m <= 8 ? 8 : 10) * p).toPrecision(6); };
  const opciones = e => e.op || (e.ot ? FXE.tablas['TAB_' + e.ot].map(f => String(f[0])) : null);
  /* rango del control: respeta los límites del dato y se queda cerca del valor de trabajo para que arrastrar sea útil */
  function rango(e, v = e.v) {
    let a = e.a ?? null, z = e.z ?? null; const g = Math.max(Math.abs(e.v || 0), Math.abs(v || 0)), pct = /%/.test(e.u) && e.v <= 100 && e.v >= 0;
    if (z !== null && a !== null && (z - a <= 6 * Math.max(g, 1e-9) || z - a <= 12 && e.i || pct && z <= 100 && z - a >= 0 && g > 4)) return [a, z];
    let hi = g ? bon(g * 2.5) : e.u === '%' ? 20 : e.i ? 10 : 10, lo = a !== null && a >= 0 ? Math.min(a, 0) : v < 0 || e.v < 0 ? -hi : 0; if (pct && g <= 100 && hi > 100 && (z === null || z <= 100)) hi = 100;
    if (e.v < 0 && (z === null || z <= 0)) hi = z ?? 0; if (a !== null) lo = Math.max(lo, a); if (z !== null) hi = Math.min(hi, z); if (hi <= lo) hi = lo + (Math.abs(lo) || 1); return [lo, hi];
  }
  const paso = (e, a, z) => { if (e.i) return 1; const s = (z - a) / 200, p = 10 ** Math.floor(Math.log10(s || 1)), m = s / p; return +((m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p).toPrecision(3); };
  const valores = c => { const v = {}; for (const e of c.e) v[e.k] = e.v; if (c.tab) v._t = c.tab.f.map(f => [...f]); return v; };
  /* contexto con los datos como los ve la fórmula: el número de la opción o su valor, y las columnas de la tabla */
  function contexto(c, v) {
    const x = { _orden: c._ord || (c._ord = [...c.e.map(e => e.k), ...c.r.map(r => r.k)]) };
    for (const e of c.e) { const q = v[e.k]; x[e.k] = e.w ? e.w[q - 1] : q === undefined || q === null ? '' : e.fu ? q * e.fu : q; if (e.et) x[e.k + '_txt'] = opciones(e)[q - 1]; }
    if (c.tab) { const T = v._t || [], I = c.tab.col.filter(q => !q.x); I.forEach((q, j) => x[q.k] = Array.from({ length: c.tab.n }, (_, i) => { const z = T[i] && T[i][j]; return z === undefined || z === '' ? null : z; })); for (const q of c.tab.col) if (q.x) perezosa(x, c, q); }
    return x;
  }
  function perezosa(x, c, q) { let m = null; Object.defineProperty(x, q.k, { configurable: true, enumerable: true, get() { if (m) return m; const us = [...FXE.usa(q.x)].filter(k => c.tab.col.some(z => z.k === k)); m = []; for (let i = 0; i < c.tab.n; i++) { const y = Object.create(x); for (const k of us) Object.defineProperty(y, k, { value: x[k][i] }); const w = FXE.ev(q.x, y); m.push(w); } return m; } }); }
  const estado = t => { t = String(t); return /^NO CUMPLE/.test(t) ? 'no' : /^REVISAR/.test(t) ? 're' : /^CUMPLE/.test(t) ? 'ok' : t ? 'na' : ''; };
  function corre(c, v) { if (c.mo) return MOTOR.corre(c, v); const x = contexto(c, v); for (const r of c.r) { const y = FXE.ev(r.x, x); x[r.k] = y && y.re !== undefined ? y : Array.isArray(y) ? y[0] : y; } return { c: x, sem: c.s.map(s => { const t = FXE.ev(s.x, x); return { t, e: estado(t) }; }) }; }
  /* solo un resultado, para curvas y mapas: calcula lo necesario */
  function depende(c, k) { c._dep = c._dep || {}; if (c._dep[k]) return c._dep[k]; const s = new Set(), R = Object.fromEntries(c.r.map(r => [r.k, r])), col = c.tab ? Object.fromEntries(c.tab.col.map(q => [q.k, q])) : {}, an = (z, x) => { for (const u of FXE.tokens(x)) if (u in R || u in col) z(u); }, mete = q => { if (s.has(q)) return; s.add(q); const r = R[q] || col[q]; if (r && r.x) { an(mete, r.x); if (/:/.test(r.x)) for (const m of r.x.matchAll(/([\w]+):([\w]+)/g)) { const o = c.r.map(z => z.k), a = o.indexOf(m[1]), b = o.indexOf(m[2]); for (let i = Math.max(a, 0); i <= b; i++) mete(o[i]); } } }; mete(k); return c._dep[k] = c.r.filter(r => s.has(r.k)); }
  function uno(c, v, k) { if (c.mo) return MOTOR.corre(c, v).c[k]; const x = contexto(c, v); for (const r of depende(c, k)) x[r.k] = FXE.ev(r.x, x); return x[k]; }
  return { valores, rango, paso, contexto, corre, uno, estado, opciones, bon };
})();
