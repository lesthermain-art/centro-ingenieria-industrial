/* Excel de los simuladores convertidos: misma plantilla, con listas por nombre, conversiones, tablas de referencia y fórmulas vivas en cada celda. */
const XLSU = (() => {
  const X = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), COLU = i => { let s = ''; for (i++; i; i = Math.floor((i - 1) / 26)) s = String.fromCharCode(65 + (i - 1) % 26) + s; return s; };
  const esId = (k, s) => /^[A-Za-zÁ-úñ_Α-ω]/.test(k) && s !== '(' && k !== 'TRUE' && k !== 'FALSE';
  /* tasas de retorno: si la búsqueda no encuentra solución con el punto de partida normal, prueba otros */
  function tasas(x) { for (const [f, n] of [['IRR', 1], ['RATE', 4]]) { let i = -1; while ((i = x.indexOf(f + '(', i + 1)) >= 0) { if (/[A-Z]/.test(x[i - 1] || '')) continue; let p = 1, j = i + f.length + 1, a = [], q = j, ll = 0; for (; p; j++) { const k = x[j]; if (k === '(') p++; else if (k === ')') { if (!--p) a.push(x.slice(q, j)); } else if (k === '{') ll++; else if (k === '}') ll--; else if (k === ',' && p === 1 && !ll) { a.push(x.slice(q, j)); q = j + 1; } } if (a.length > n) continue; const b = a.concat(f === 'RATE' ? Array(4 - a.length).fill('0').concat('0') : []).join(','), r = [.5, 1.5, 4, -.3].reduceRight((z, g) => z ? `IFERROR(${f}(${b},${g}),${z})` : `${f}(${b},${g})`, ''), y = `IFERROR(${f}(${a.join(',')}),${r})`; x = x.slice(0, i) + y + x.slice(j); i += y.length; } } return x; }
  function modelo(sim, v, h) {
    const c = sim.uni, usados = new Map(), ocup = new Set(['listo_']);
    /* Excel no distingue mayúsculas en los nombres: si dos variables chocan, la segunda lleva número */
    const nom = k => { if (usados.has(k)) return usados.get(k); let n = k + '_', i = 2; while (ocup.has(n.toLowerCase())) n = k + '_' + i++ + '_'; ocup.add(n.toLowerCase()); usados.set(k, n); return n; };
    /* un resultado en blanco debe dejar en blanco lo que depende de él: «+0» lo convierte en error en vez de compararlo como texto */
    const numR = new Set(c.r.filter(r => typeof h.c[r.k] === 'number' || h.c[r.k] === '' && !r.t).map(r => r.k)), AR = new Set(['+', '-', '*', '/', '^']), CMP = new Set(['=', '<>', '<', '>', '<=', '>=']);
    const tabs = new Set(), cols = c.tab ? new Set(c.tab.col.map(q => q.k)) : new Set();
    const fx = (x, fila) => { const t = FXE.tokens(x); let o = ''; for (let i = 0; i < t.length; i++) { const k = t[i]; if (!esId(k, t[i + 1])) { o += k; continue; } if (/^TAB_/.test(k)) tabs.add(k); if (t[i + 1] === ':' && t[i + 2]) { o += `@@${k}:${t[i + 2]}@@`; i += 2; continue; } o += fila && cols.has(k) ? fila(k) : numR.has(k) && !AR.has(t[i - 1]) && !AR.has(t[i + 1]) && !(/^"/.test(t[i + 2] || '') && CMP.has(t[i + 1])) && !(/^"/.test(t[i - 2] || '') && CMP.has(t[i - 1])) ? `(${nom(k)}+0)` : nom(k); } return tasas(o); };
    const D = [], pon = (a, b, x) => { (D[a] = D[a] || [])[b] = x; }, names = []; let col = 0; const ref = (a, b) => `Datos!$${COLU(a)}$${b}`, celda = {};
    const listas = {};
    for (const e of c.e) {
      const op = CALC.opciones(e); if (op) {
        const vis = {}, l = op.map(o => { o = plano(o); vis[o] = (vis[o] || 0) + 1; return vis[o] > 1 ? `${o} (${vis[o]})` : o; }), a = col, b = col + 1, n = l.length; col += 3; pon(1, a, { t: e.l, s: 4 }); pon(1, b, { t: 'Valor', s: 4 }); l.forEach((o, i) => { pon(3 + i, a, { t: o, s: 5 }); pon(3 + i, b, { t: e.w ? e.w[i] : i + 1, s: 8 }); });
        const R = `${ref(a, 4)}:$${COLU(a)}$${n + 3}`, V = `${ref(b, 4)}:$${COLU(b)}$${n + 3}`; listas[e.k] = { l, R }; const q = v[e.k]; pon(2, a, { t: 'Elegido', s: 8 }); pon(2, b, { f: z => `IF(${z[e.k]}="","",INDEX(${V},SUMPRODUCT((${R}=${z[e.k]})*(ROW(${R})-3))))`, v: q ? (e.w ? e.w[q - 1] : q) : '', s: 10 }); names.push([nom(e.k), ref(b, 3)]); celda[e.k] = 1;
      } else if (e.fu || e.q) { const a = col; col += 2; pon(1, a, { t: e.l, s: 4 }); const x = v[e.k]; pon(2, a, { f: z => `IF(${z[e.k]}="","",${z[e.k]}${e.fu ? '*' + e.fu : ''})`, v: typeof x === 'number' ? x * (e.fu || 1) : '', s: 10 }); names.push([nom(e.k), ref(a, 3)]); celda[e.k] = 1; }
    }
    const rev = col; if (c.s.length) { pon(1, rev, { t: 'Texto de cada revisión', s: 4 }); c.s.forEach((s, i) => pon(2 + i, rev, { f: () => `IF(listo_="Completo",IFERROR(${fx(s.x)},""),"")`, v: h.crudo[i].t, s: 5 })); col += 2; }
    const orden = c.r.filter(r => r.p).sort((a, b) => a.p - b.p), resto = c.r.filter(r => !r.p); let filas = []; const m = r => { const x = h.c[r.k]; return { k: r.k, l: r.l || r.k, u: r.u, mano: plano(r.m), v: x && x.re !== undefined ? FXE.ctx(x) : x, d: r.d ?? 2, x: r.x }; }; const rango = c.r.some(r => /\w:\w/.test(r.x.replace(/"[^"]*"/g, ''))); if (rango) { filas = [{ g: 'Resultados' }, ...c.r.map(m)]; } else { if (orden.length) filas.push({ g: 'Resultados' }, ...orden.map(m)); if (resto.length) filas.push({ g: orden.length ? 'Desarrollo del cálculo' : 'Resultados' }, ...resto.map(m)); }
    return { c, nom, fx, listas, celda, D, names, filas, rev: i => ref(rev, 3 + i), tabs, COLU, orden };
  }
  function hojas(U, v, CAB, NS, cf) {
    const c = U.c, out = [], hoja = (nombre, F, anchos, extra = '') => out.push([nombre, `${CAB}<worksheet ${NS}><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView showGridLines="0" workbookViewId="0"/></sheetViews><sheetFormatPr defaultRowHeight="18"/><cols>${anchos.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${F.map((f, i) => f ? `<row r="${i + 1}">${f.map((q, j) => q ? cel(U.COLU(j) + (i + 1), q) : '').join('')}</row>` : '').join('')}</sheetData>${extra}<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/><pageSetup orientation="landscape" fitToHeight="0"/></worksheet>`]);
    const cel = (r, q) => { const val = q.f ? q.v : q.t; if (q.f) { const f = X(typeof q.f === 'function' ? q.f(U.z) : q.f); return typeof val === 'number' && isFinite(val) ? `<c r="${r}" s="${q.s}"><f>${f}</f><v>${val}</v></c>` : `<c r="${r}" s="${q.s}" t="str"><f>${f}</f><v>${X(val ?? '')}</v></c>`; } return val === '' || val == null ? `<c r="${r}" s="${q.s}"/>` : typeof val === 'number' ? `<c r="${r}" s="${q.s}"><v>${val}</v></c>` : `<c r="${r}" s="${q.s}" t="inlineStr"><is><t xml:space="preserve">${X(plano(val))}</t></is></c>`; };
    if (c.tab) {
      const T = c.tab, F = [[null, { t: plano(T.t), s: 1 }], [], [null, ...T.col.map(q => ({ t: q.l, s: 4 }))]], x = CALC.corre(c, v).c, I = T.col.filter(q => !q.x), n = T.n;
      T.col.forEach((q, j) => U.names.push([U.nom(q.k), `Tabla!$${U.COLU(j + 1)}$4:$${U.COLU(j + 1)}$${n + 3}`])); const J = Object.fromEntries(T.col.map((q, j) => [q.k, j + 1]));
      for (let i = 0; i < n; i++) F[3 + i] = [null, ...T.col.map(q => { if (!q.x) { const y = (v._t[i] || [])[I.indexOf(q)]; return { t: y ?? '', s: typeof (T.f[0] || [])[I.indexOf(q)] === 'string' ? 7 : 6 }; } return { f: `IFERROR(${U.fx(q.x, k => '$' + U.COLU(J[k]) + (i + 4))},"")`, v: x[q.k][i], s: 10 }; })];
      hoja('Tabla', F, [2.5, ...T.col.map(q => q.x ? 18 : 24)]);
    }
    if (U.D.length) { const w = []; U.D.forEach(f => f && f.forEach((q, i) => { if (q) w[i] = Math.min(60, Math.max(w[i] || 14, String(q.t ?? '').length * .95 + 3)); })); for (let i = 0; i < w.length; i++) w[i] = w[i] || 3; U.D[0] = [{ t: 'Listas, conversiones y revisiones que usan las fórmulas', s: 3 }]; for (let i = 0; i < U.D.length; i++) U.D[i] = U.D[i] || []; hoja('Datos', U.D, w); }
    if (U.tabs.size) { const F = [[{ t: 'Tablas de referencia', s: 3 }], [], []]; let a = 0; const w = []; for (const k of U.tabs) { const T = FXE.tablas[k], nc = Math.max(...T.map(f => f.length)); F[1][a] = { t: k, s: 5 }; T.forEach((f, i) => { F[i + 2] = F[i + 2] || []; f.forEach((y, j) => F[i + 2][a + j] = { t: y, s: 8 }); }); U.names.push([U.nom(k), `Tablas!$${U.COLU(a)}$3:$${U.COLU(a + nc - 1)}$${T.length + 2}`]); for (let j = 0; j < nc; j++) w[a + j] = 14; w[a + nc] = 3; a += nc + 1; } hoja('Tablas', F, w); }
    return out;
  }
  return { modelo, hojas };
})();
