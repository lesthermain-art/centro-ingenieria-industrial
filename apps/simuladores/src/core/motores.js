/* Motores de las calculadoras que no caben en una lista de fórmulas: hojas completas del Libro 1 y matrices de los Libros 13, 15 y 17.
   Usan los mismos núcleos de la app universal, así que dan el mismo resultado por construcción. */
const MOTOR = (() => {
  const A1 = a => { const m = /^([A-Z]+)(\d+)$/.exec(a); let c = 0; for (const k of m[1]) c = c * 26 + k.charCodeAt(0) - 64; return { row: +m[2] - 1, col: c - 1 }; };
  const des = z => { const b = atob(z), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return JSON.parse(fflate.strFromU8(fflate.gunzipSync(u))); };
  const num1 = x => typeof x === 'number' && isFinite(x), H = () => { const h = globalThis.HyperFormula; return h.HyperFormula || h; };

  /* ---- hoja con fórmulas ---- */
  function abre(c) {
    if (c._hf) return c._hf; const S = {}; for (const [n, cel] of Object.entries(des(c.z))) { const a = []; for (const [r, k, v] of cel) (a[r] = a[r] || [])[k] = v; for (let r = 0; r < a.length; r++) { a[r] = a[r] || []; for (let k = 0; k < a[r].length; k++) if (a[r][k] === undefined) a[r][k] = null; } S[n] = a; }
    const hf = H().buildFromSheets(S, { licenseKey: 'gpl-v3', useArrayArithmetic: true, smartRounding: false }); return c._hf = { hf, cs: hf.getSheetId('Calculadora'), ms: hf.getSheetId('motor'), act: {} };
  }
  const saca = v => v && typeof v === 'object' ? 'val' in v ? v.val : null : v;
  function pone(c, v) {
    const m = abre(c), cam = []; for (const e of c.e) { let x = v[e.k]; if (e.op) x = e.op[x - 1]; if (x === undefined || x === '') x = null; if (typeof x === 'string' && /^[=']/.test(x)) x = "'" + x; if (m.act[e.k] !== x) { m.act[e.k] = x; cam.push([{ sheet: m.cs, ...A1(e.k) }, x]); } }
    if (cam.length) m.hf.batch(() => { for (const [a, x] of cam) m.hf.setCellContents(a, [[x]]); }); return m;
  }
  function hoja(c, v) {
    const m = pone(c, v), lee = a => saca(m.hf.getCellValue({ sheet: m.cs, ...A1(a) })), x = {}; for (const e of c.e) x[e.k] = e.op ? e.op[v[e.k] - 1] : v[e.k];
    for (const r of c.r) { let y = lee(r.ce); if (y === null || y === undefined || y === '—') y = ''; if (num1(y) && r.pc) y *= 100; if (num1(y) && r.fe) { const d = new Date(Date.UTC(1899, 11, 30) + Math.round(y) * 864e5); y = `${String(d.getUTCDate()).padStart(2, '0')}/${String(d.getUTCMonth() + 1).padStart(2, '0')}/${d.getUTCFullYear()}`; } if (typeof y === 'boolean') y = y ? 'Sí' : 'No'; x[r.k] = y; }
    for (const t of c.g) for (const f of t.f) for (const q of f) if (q.o) { const y = lee(q.o); x[q.o] = y === null || y === '—' ? '' : y; }
    let g = null; const w = { ...v }, R = () => { if (g) return g; pone(c, w); return g = { falta: !/^✔/.test(String(lee(c.est) ?? '')), est: String(lee(c.est) ?? ''), tabs: c.tb.map(t => ({ t: t.t, h: t.h, f: t.f.map(f => f.map(q => [lee(q[0]), q[1]])).filter(f => f.some((q, i) => i && q[0] !== null && q[0] !== '')) })).filter(t => t.f.length), chart: c.ch.map(x => grafica(m, x)) }; };
    return { c: x, get R() { return R(); }, sem: c.s.map(s => { const t = String(lee(s.ce) ?? ''); return { t: '', e: /^✔/.test(t) ? 'ok' : /^▲/.test(t) ? 're' : /^✖/.test(t) ? 'no' : '' }; }) };
  }
  function rango(m, ref) { const q = /^'?(.*?)'?!\$?([A-Z]+)\$?(\d+)(?::\$?([A-Z]+)\$?(\d+))?$/.exec(ref || ''); if (!q) return []; const a = A1(q[2] + q[3]), b = A1((q[4] || q[2]) + (q[5] || q[3])), o = []; for (let r = a.row; r <= b.row; r++) for (let k = a.col; k <= b.col; k++) o.push(saca(m.hf.getCellValue({ sheet: m.ms, row: r, col: k }))); return o; }
  /* gráfica de la hoja en el formato común: barras por categoría, nube x-y o anillo */
  function grafica(m, g) {
    const no = s => { const t = s.tx ?? s.name ?? ''; return /!/.test(t) ? String(rango(m, t)[0] ?? '') : String(t); };
    if (g.type === 'scatterChart') return { type: 'xy', t: g.title || '', xl: g.xt || '', yl: g.yt || '', nf: g.ynf, series: g.series.map(s => { const X = rango(m, s.x), Y = rango(m, s.y); return { name: no(s), pts: X.map((x, i) => [x, Y[i]]).filter(p => num1(p[0]) && num1(p[1])), kind: s.nolines || g.nolines ? 'pts' : 'line', pt: !g.nomark }; }).filter(s => s.pts.length) };
    const S = g.series.map(s => ({ name: no(s), cat: rango(m, s.cat || s.x || s.cats), vals: rango(m, s.val || s.y || s.vals) })), K = (S.find(s => s.cat.length) || { cat: [] }).cat, n = Math.max(0, ...S.map(s => s.vals.length)), I = Array.from({ length: n }, (_, i) => i).filter(i => S.some(s => num1(s.vals[i])) && (!K.length || K[i] !== null && K[i] !== ''));
    return { type: g.type === 'doughnutChart' ? 'anillo' : g.type === 'lineChart' ? 'linea' : 'bar', t: g.title || '', xl: g.xt || '', yl: g.yt || '', nf: g.ynf, stacked: g.grouping === 'stacked' || g.stacked, hor: g.dir === 'bar', cats: I.map(i => K[i] ?? i + 1), series: S.map(s => ({ name: s.name, vals: I.map(i => num1(s.vals[i]) ? s.vals[i] : null) })) };
  }

  /* ---- matrices ---- */
  function nucleo(c) { if (c._k) return c._k; const l = c.lib || 'l13', N = NUC[l === 'l17' || l === 'l25' ? 'l17' : 'l13']; if (c.z) { c.xl = des(c.z); return c._k = N.mxGen({ code: c.c, xl: c.xl, cells: c.ce }); } return c._k = N.KER[{ 'CR-01': 'RD-04', 'CR-02': 'RD-05' }[c.c] || c.c]; }
  /* arma la entrada del núcleo y cuenta los datos que faltan, igual que la página original */
  function entrada(c, v) {
    const I = { s: {}, g: {}, miss: 0, bad: [] }, n = (k, q, act) => { const x = v[k]; if (x === '' || x === undefined || x === null) { if (act && q.req !== false) I.miss++; return null; } if (!(x >= q.mn && x <= q.mx) || q.int && Math.round(x) !== x) { if (act) { I.miss++; I.bad.push(q.l || q.t); } return null; } return x; };
    for (const L of c.lay) if (L.k === 'in') { if (L.opts) { I.s[L.v] = L.opts[v[L.v] - 1] || ''; if (!I.s[L.v] && L.req !== false) I.miss++; } else I.s[L.v] = n(L.v, L, true); }
    for (const L of c.lay) if (L.k === 'grid') {
      const tn = L.tri ? I.s[L.tri] || 0 : 0, nr = L.tri ? tn * (tn - 1) / 2 : L.nrow ? I.s[L.nrow] || 0 : L.nr, nc = L.ncol1 ? (I.s[L.ncol1] || 0) + 1 : L.ncol ? I.s[L.ncol] || 0 : L.nc, cells = [], ex = L.extra.map(() => []); for (let i = 0; i < L.nr; i++) { cells.push([]); for (let j = 0; j < L.nc; j++) cells[i].push(n(`${L.id}:${i}:${j}`, L, i < nr && j < nc)); L.extra.forEach((e, k) => { const q = `${L.id}_x:${k}:${i}`; if (e.opts) { const x = e.opts[v[q] - 1] || ''; ex[k].push(x); if (!x && i < nr && e.req !== false) I.miss++; } else ex[k].push(n(q, e, i < nr)); }); }
      const RN = L.rl.map((_, i) => String(v[`rn:${L.id}:${i}`] ?? '').trim()), CN = L.cl.map((_, j) => String(v[`cn:${L.id}:${j}`] ?? '').trim()); I.g[L.id] = { cnRaw: CN, rnRaw: RN, cells, extra: ex, nr, nc, cn: L.cl.map((x, j) => CN[j] || x), rn: L.rl.map((x, i) => RN[i] || x) };
    }
    return I;
  }
  function matriz(c, v) {
    const K = nucleo(c), I = entrada(c, v), x = {}; let R = null; for (const e of c.e) x[e.k] = e.op ? e.op[v[e.k] - 1] || '' : v[e.k]; if (!I.miss) try { R = K(I); } catch (e) { R = null; if (typeof console !== 'undefined') console.error(c.c, e); }
    for (const r of c.r) { const y = R ? R.outs[r.k] : ''; x[r.k] = y === undefined || y === null || typeof y === 'number' && !isFinite(y) ? '' : y; }
    const T = R || { tabs: {}, checks: {} }; return { c: x, sem: c.s.map(s => { const t = String(T.checks[s.k] || ''); return { t, e: CALC.estado(t) }; }), R: { I, miss: I.miss, bad: I.bad, K, crudo: R, tabs: c.tb.map(t => { const q = T.tabs[t.k]; return q ? { t: t.t, n: t.n, h: [t.e, ...(q.cols || t.h)], f: q.data.map((f, i) => [[q.rows[i], '@'], ...f.map((y, j) => [y, t.tx ? '@' : Array.isArray(t.d) ? t.d[j] : t.d])]), hl: q.hl } : null; }).filter(Boolean), chart: R && R.chart ? [R.chart] : [] } };
  }
  /* recuerda las últimas corridas: varias vistas piden el mismo caso en el mismo cuadro */
  const firma = (c, v) => c.e.map(e => v[e.k]).join('\u0001');
  function corre(c, v) { const f = firma(c, v), M = c._mem || (c._mem = new Map()); if (M.has(f)) return M.get(f); const r = c.mo === 'hoja' ? hoja(c, v) : matriz(c, v); M.set(f, r); if (M.size > 6) M.delete(M.keys().next().value); return r; }
  return { corre, entrada, nucleo, abre };
})();
