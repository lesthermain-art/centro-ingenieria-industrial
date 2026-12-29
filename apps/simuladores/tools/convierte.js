/* Convierte las calculadoras de los libros a la estructura única de los simuladores. Uso: node tools/convierte.js <carpeta 3_DATOS_EJECUTABLES> <l22.html>
   Una sola biblioteca (por ejemplo un libro nuevo): node tools/convierte.js <carpeta de trabajo> <página.html> <clave de 3 letras>
   Cada fórmula queda escrita una sola vez en sintaxis de Excel; tests/paridad.js la compara con el motor original. */
const fs = require('fs'), path = require('path'), D = process.argv[2], SAL = path.join(__dirname, '../datos/calc');
const lee = k => JSON.parse(fs.readFileSync(path.join(D, k + '.json'), 'utf8'));

/* ---------- JavaScript del motor original → Excel ---------- */
function parsea(s) {
  const T = [], RE = /\s*(\d+\.?\d*(?:[eE][-+]?\d+)?|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|[A-Za-z_$À-ɏͰ-Ͽ][\w$.À-ɏͰ-Ͽ]*|===|!==|==|!=|<=|>=|&&|\|\||[-+*\/%()\[\],?:<>!])/y; let p = 0; const n = s.trimEnd().length;
  while (p < n) { RE.lastIndex = p; const m = RE.exec(s); if (!m) throw Error('token ' + s.slice(p, p + 30)); T.push(m[1]); p = RE.lastIndex; }
  let i = 0; const eat = x => { if (T[i++] !== x) throw Error('esperaba ' + x + ' en ' + s.slice(0, 200)); };
  const lv = (sig, ops) => () => { let a = sig(); while (ops.includes(T[i])) { const o = T[i++]; a = ['op', o, a, sig()]; } return a; };
  function un() { if (T[i] === '-') { i++; return ['neg', un()]; } if (T[i] === '+') { i++; return un(); } if (T[i] === '!') { i++; return ['not', un()]; } return at(); }
  function at() {
    const k = T[i++]; let r;
    if (k === '(') { r = ter(); eat(')'); } else if (k === '[') { r = ['arr', []]; while (T[i] !== ']') { r[1].push(ter()); if (T[i] === ',') i++; } i++; }
    else if (/^\d/.test(k)) r = ['n', k]; else if (/^["']/.test(k)) r = ['s', k[0] === '"' ? JSON.parse(k) : k.slice(1, -1)];
    else if (T[i] === '(') { i++; const a = []; while (T[i] !== ')') { a.push(ter()); if (T[i] === ',') i++; } i++; r = ['f', k, a]; }
    else if (k === 'true' || k === 'false') r = ['b', k === 'true']; else if (k === 'Math.PI') r = ['f', 'F.PI', []]; else if (k === 'v') r = ['v', '']; else if (/^v\./.test(k)) r = ['v', k.slice(2)]; else throw Error('id ' + k);
    return r;
  }
  const mul = lv(un, ['*', '/', '%']), sum = lv(mul, ['+', '-']), rel = lv(sum, ['<', '>', '<=', '>=']), eq = lv(rel, ['===', '!==', '==', '!=']), y = lv(eq, ['&&']), o = lv(y, ['||']);
  function ter() { const c = o(); if (T[i] === '?') { i++; const a = ter(); eat(':'); return ['if', c, a, ter()]; } return c; }
  const r = ter(); if (i < T.length) throw Error('sobra ' + T.slice(i, i + 5)); return r;
}
/* árbol común: ['n',texto] ['s'] ['b'] ['v',id] ['arr',[...]] ['f',NOMBRE,[...]] ['op',o,a,b] ['neg',a] */
const TXTF = new Set(['FIXED', 'SUBSTITUTE', 'MID', 'LEFT', 'TEXT']);
function norma(n, K) {
  const N = x => norma(x, K), f = (k, ...a) => ['f', k, a], op = (o, a, b) => ['op', o, a, b];
  const esT = x => x[0] === 's' || x[0] === 'op' && x[1] === '&' || x[0] === 'f' && (TXTF.has(x[1]) || (x[1] === 'IF' || x[1] === 'CHOOSE') && x[2].slice(1).some(esT)) || x[0] === 'v' && K.txt.has(x[1]) || x[0] === 'cad';
  switch (n[0]) {
    case 'n': case 's': case 'b': return n;
    case 'v': return K.v(n[1]);
    case 'neg': return ['neg', N(n[1])];
    case 'not': return f('NOT', N(n[1]));
    case 'if': return f('IF', N(n[1]), N(n[2]), N(n[3]));
    case 'arr': return ['arr', n[1].map(N)];
    case 'op': { const a = N(n[2]), b = N(n[3]), o = { '===': '=', '==': '=', '!==': '<>', '!=': '<>' }[n[1]] || n[1]; if (o === '&&') return f('AND', a, b); if (o === '||') return f('OR', a, b); if (o === '%') return f('MOD', a, b); if (o === '+' && !K.NT && (esT(a) || esT(b))) return op('&', a, b); return op(o, a, b); }
    case 'f': {
      const k = n[1], A = n[2];
      if (k === 'G') return K.v(A[1][1]); if (k === 'TRUTH' || k === 'CHK') return N(A[0]); if (k === 'String') { const x = N(A[0]); return esT(x) ? x : ['cad', x]; }
      if (k === 'DIV' || k === 'R.div') return op('/', N(A[0]), N(A[1])); if (k === 'Math.pow' || k === 'R.pow' || k === 'F.POWER') return op('^', N(A[0]), N(A[1]));
      if (k === 'F.TAB2') { K.tablas.add(A[0][1]); return f('INDEX', ['v', 'TAB_' + A[0][1]], N(A[1]), N(A[2])); }
      if (k === 'F.INTERP' || k === 'R.tab') {
        let x, xs, ys, m = 'lin'; if (k === 'R.tab') { const T = K.T[A[0][1]]; xs = T[A[1][1]]; ys = T[A[3][1]]; x = N(A[2]); m = A[4][1]; } else { x = N(A[0]); if (A[2][0] === 'f' && A[2][1] === 'F.CHOOSE') return f('CHOOSE', N(A[2][2][0]), ...A[2][2].slice(1).map(q => N(['f', 'F.INTERP', [A[0], A[1], q]]))); xs = A[1][1].map(q => valor(N(q))); ys = A[2][1].map(q => valor(N(q))); }
        const L = q => ['arr', q.map(z => typeof z === 'number' ? (z < 0 ? ['neg', ['n', String(-z)]] : ['n', String(z)]) : ['s', z])];
        if (m === 'eq') return f('INDEX', L(ys), f('MATCH', x, L(xs), ['n', '0'])); if (m === 'le') return f('INDEX', L(ys), f('MATCH', op('+', x, ['n', '1e-12']), L(xs), ['n', '1']));
        if (m === 'ge') return f('INDEX', L(ys), op('+', f('SUMPRODUCT', op('*', op('<', L(xs), op('-', x, ['n', '1e-12'])), ['n', '1'])), ['n', '1']));
        /* interpolación por tramos: y₀ + Σ pendiente·máx(0; mín(x; x₂) − x₁) */
        const c = z => z < 0 ? ['neg', ['n', String(-z)]] : ['n', String(z)]; let r = c(ys[0]); for (let i = 0; i + 1 < xs.length; i++) { const d = ys[i + 1] - ys[i]; if (d) r = op('+', r, op('/', op('*', c(+d.toPrecision(12)), f('MAX', ['n', '0'], op('-', f('MIN', x, c(xs[i + 1])), c(xs[i])))), c(+(xs[i + 1] - xs[i]).toPrecision(12)))); } return r;
      }
      let g = k.replace(/^(F|Math|R)\./, '').toUpperCase(); if (k === 'Math.log') g = 'LN'; g = { DEG: 'DEGREES', RAD: 'RADIANS' }[g] || g; let a = A.map(N);
      /* listas de variables: rango si son filas seguidas; si no, argumentos sueltos */
      const va = q => q[0] === 'arr' && q[1].some(z => valor(z) === undefined);
      if (g === 'INDEX' && va(a[0]) && a.length === 2) return f('CHOOSE', a[1], ...a[0][1]);
      a = a.flatMap(q => { if (!va(q)) return [q]; if (q[1].every(z => z[0] === 'v')) { const o = q[1].map(z => K.orden.indexOf(z[1])); if (o.every((z, i) => z >= 0 && (!i || z === o[i - 1] + 1))) return [['rango', q[1][0][1], q[1][q[1].length - 1][1]]]; } if (['MAX', 'MIN', 'SUM', 'AVERAGE', 'MEDIAN', 'STDEV', 'COUNT', 'SUMSQ', 'NPV', 'VAR', 'DEVSQ'].includes(g)) return q[1]; if (g === 'IRR') return [f('CHOOSE', ['arr', q[1].map((_, i) => ['n', String(i + 1)])], ...q[1])]; throw Error('lista de variables en ' + g + ' ' + q[1].map(z => z[1])); });
      return ['f', g, a];
    }
  }
  throw Error('nodo ' + JSON.stringify(n).slice(0, 80));
}
const valor = n => n[0] === 'n' ? +n[1] : n[0] === 's' || n[0] === 'b' ? n[1] : n[0] === 'neg' ? (x => typeof x === 'number' ? -x : undefined)(valor(n[1])) : n[0] === 'op' && n[1] === '/' && valor(n[2]) !== undefined && valor(n[3]) ? valor(n[2]) / valor(n[3]) : undefined;
const PR = { '<': 1, '>': 1, '<=': 1, '>=': 1, '=': 1, '<>': 1, '&': 2, '+': 3, '-': 3, '*': 4, '/': 4, '^': 5 };
const txt = s => '"' + String(s).replace(/<[^>]*>/g, '').replace(/"/g, '”') + '"';
function esc(n) { /* → [texto, precedencia] */
  switch (n[0]) {
    case 'n': return [/^\d+\.0+$/.test(n[1]) ? String(parseInt(n[1])) : n[1], 7]; case 's': return [txt(n[1]), 7]; case 'b': return [n[1] ? 'TRUE' : 'FALSE', 7]; case 'v': return [n[1], 7]; case 'cad': return esc(n[1]); case 'rango': return [n[1] + ':' + n[2], 7];
    case 'neg': { const [a, p] = esc(n[1]); return ['-' + (p < 7 ? `(${a})` : a), 6]; }
    case 'arr': { const c = z => { const v = valor(z); if (v === undefined) throw Error('lista con variables ' + JSON.stringify(n).slice(0, 200)); return typeof v === 'string' ? txt(v) : typeof v === 'boolean' ? String(v).toUpperCase() : String(v); }; return ['{' + (n[1][0] && n[1][0][0] === 'arr' ? n[1].map(f => f[1].map(c).join(',')).join(';') : n[1].map(c).join(',')) + '}', 7]; }
    case 'f': return [n[1] + '(' + n[2].map(a => esc(a)[0]).join(',') + ')', 7];
    case 'op': { const p = PR[n[1]], [a, pa] = esc(n[2]), [b, pb] = esc(n[3]); if (!p) throw Error('op ' + n[1]); return [(pa < p || p === 5 && pa < 7 ? `(${a})` : a) + n[1] + (pb <= p || pb === 6 ? `(${b})` : b), p]; }
  }
  throw Error('esc ' + n[0]);
}
const FXs = (n, K) => esc(norma(n, K))[0];

/* ---------- árbol del Libro 2 → árbol común ---------- */
function arb2(n, K) {
  const A = x => arb2(x, K);
  switch (n[0]) {
    case 'n': return n[1] < 0 ? ['neg', ['n', String(-n[1])]] : ['n', String(n[1])]; case 's': case 'b': return n; case 'v': return ['v', n[1]]; case 'lbl': K.lbl.add(n[1]); return ['v', n[1] + '@']; case 't': case 'c': return ['v', 't:' + n[1]]; case 'x': return ['v', 'x@'];
    case 'nm': { const t = K.NT[n[1]]; if (t === undefined) throw Error('NT ' + n[1]); return Array.isArray(t) ? ['arr', t.map(z => typeof z === 'number' ? ['n', String(z)] : ['s', String(z)])] : ['n', String(t)]; }
    case 'arr': return ['arr', n[1].length === 1 ? n[1][0].map(A) : n[1].map(f => ['arr', f.map(A)])]; case 'neg': return ['neg', A(n[1])]; case 'op': return ['op', n[1], A(n[2]), A(n[3])]; case 'f': return ['f', n[1], n[2].map(A)];
  }
  throw Error('arb2 ' + n[0]);
}

/* ---------- textos ---------- */
const lim = s => String(s ?? '').replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&middot;/g, '·').replace(/<\/?(b|i|em|strong|span|br|p)[^>]*>/g, ' ').replace(/ {2,}/g, ' ').trim();
const sim = (s, k) => lim(s) || k;

/* nombres válidos y sin choque de mayúsculas, porque Excel no las distingue */
function nombres(ids) { const m = {}, us = new Set(['true', 'false', 'listo']); for (const id of ids) { let k = id.replace(/^t:/, '').replace(/[^\wÀ-ɏͰ-Ͽ]/g, '_').replace(/^(\d)/, 'n$1'), b = k, i = 2; while (us.has(k.toLowerCase())) k = b + '_' + i++; us.add(k.toLowerCase()); m[id] = k; } return m; }

const claves = {}; new Function('window', 'module', 'globalThis', fs.readFileSync(path.join(__dirname, '../datos/fuente/claves.js'), 'utf8'))(claves, undefined, claves);
const CL = claves.CIU_CLAVES || {};
const elige = (lib, c, r) => { const t = (CL[lib] || {})[c]; let i = t ? r.findIndex(x => x.l.startsWith(t)) : -1; if (i < 0) i = r.findIndex(x => x.p); return i < 0 ? 0 : i; };

const fallos = [], sal = {}, aviso = (l, c, e) => fallos.push(`${l} ${c}: ${e.message.slice(0, 260)}`);
function cierra(lib, x) { (sal[lib] = sal[lib] || { c: [], T: {} }).c.push(x); }

/* ---------- Libros 4 a 19 y 22 ---------- */
function comun(lib, c, TAB) {
  /* los textos libres (nombres opcionales) no cambian el cálculo: entran con su nombre por omisión */
  const LIB = Object.fromEntries(c.inputs.filter(i => i.text).map(i => [i.v, i.def])); c = { ...c, inputs: c.inputs.filter(i => !i.text) };
  const M = nombres([...c.inputs.map(i => i.v), ...c.calc.map(i => i.v)]), K = { v: k => { if (k in LIB) return ['s', LIB[k]]; if (!(k in M)) throw Error('sin variable ' + k); return ['v', M[k]]; }, txt: new Set(c.calc.filter(i => i.txt).map(i => M[i.v])), tablas: new Set(), orden: [...c.inputs, ...c.calc].map(i => M[i.v]) };
  const e = c.inputs.map(i => { const o = { k: M[i.v], l: lim(i.l), s: sim(i.sym, i.v), u: i.u === '—' ? '' : lim(i.u), n: lim(i.n), v: i.g }; if (M[i.v] !== i.v) o.o = i.v; if (i.min !== undefined) o.a = i.min; if (i.max !== undefined) o.z = i.max; if (i.int) o.i = 1; if (i.grp) o.g = lim(i.grp); if (i.sel) { o.op = i.sel; o.v = i.sel.indexOf(i.g) + 1 || 1; } if (i.seltab) { const f = TAB[i.seltab].rows.map(r => r[0]); o.ot = i.seltab; o.v = f.indexOf(i.g) + 1 || 1; } if (i.units && i.units[0][1] !== 1) { o.fu = i.units[0][1]; } if (i.opt) { o.q = 1; if (i.dflt) o.df = i.dflt; if (o.v === undefined || o.v === '' || o.v === null) o.v = i.dflt || 0; } if (!i.sel && !i.seltab && typeof o.v !== 'number') throw Error('sin guía ' + i.v); return o; });
  const r = c.calc.map(i => { const o = { k: M[i.v], l: lim(i.l), s: sim(i.sym, i.v), u: i.u === '—' ? '' : lim(i.u), m: lim(i.f), x: FXs(parsea(i.js), K), d: i.d }; if (M[i.v] !== i.v) o.o = i.v; if (i.txt) o.t = 1; if (i.res) o.p = 1 + (i.o ?? 0); return o; });
  const s = c.checks.map(i => ({ l: lim(i.l), c: lim(i.c), a: lim(i.a), x: FXs(parsea(i.js), K) }));
  for (const t of K.tablas) (sal[lib] = sal[lib] || { c: [], T: {} }).T['TAB_' + t] = TAB[t].rows; for (const i of c.inputs) if (i.seltab) (sal[lib] = sal[lib] || { c: [], T: {} }).T['TAB_' + i.seltab] = TAB[i.seltab].rows;
  cierra(lib, { c: c.code, n: lim(c.name), d: lim(c.para), b: lim(c.base), f: c.forms.map(x => lim(Array.isArray(x) ? x.join('. ') : x)), w: c.donde, sec: lim(c.sec), ar: lim(c.area_t), te: lim(c.tema_t), e, r, s });
}
const UNA = process.argv[4] || '';
if (!UNA) for (const lib of ['l04', 'l05', 'l06', 'l07', 'l08', 'l09', 'l10', 'l11', 'l12', 'l14', 'l15', 'l16', 'l18', 'l19', 'l13', 'l17']) { const P = lee(lib); for (const c of P.calcs) { if (c.kind === 'mx') continue; try { comun(lib, c, P.tables || {}); } catch (e) { aviso(lib, c.code, e); } } }
if (process.argv[3]) { const h = fs.readFileSync(process.argv[3], 'utf8'), i = h.indexOf('var DATA = ') < 0 ? h.indexOf('var DATA=') + 9 : h.indexOf('var DATA = ') + 11, P = JSON.parse(h.slice(i, h.indexOf('\n', i)).replace(/;\s*$/, '')); fs.writeFileSync(path.join(D, (UNA || 'l22') + '.json'), JSON.stringify(P)); for (const c of P.calcs) try { comun(UNA || 'l22', c, P.tables || {}); } catch (e) { aviso(UNA || 'l22', c.code, e); } }

/* ---------- Libro 3 ---------- */
if (!UNA) { const P = lee('l03'), T = require(path.join(D, 'motores/l03.js')).TABLES;
  for (const c of P.calcs) try {
    const L = [...c.aux, ...c.outs], M = nombres([...c.ins.map(i => i.id), ...L.map(i => i.id)]), K = { v: k => { if (!(k in M)) throw Error('sin variable ' + k); return ['v', M[k]]; }, txt: new Set(L.filter(i => i.dec == null || i.txt).map(i => M[i.id])), tablas: new Set(), orden: [...c.ins, ...L].map(i => M[i.id]), T };
    const G3 = { 'EL-10': { nf: 0, I: 180, L: 120, c1: '2/0 AWG', c2: '4/0 AWG', h: 4500, ce: 1.15, inv: 14000 }, 'EL-17': { rho: 100, L: 2.44, d: 15.9, n: 3, s: 4.88 }, 'EL-29': { Voc: 51.2, Vmp: 43, b: -0.27, g: -0.34, Tmin: 8, Tc: 68, Vmx: 1000, Vlo: 200, Vhi: 850 } };
    const q = Object.fromEntries(Object.entries((c.caso && c.caso.entradas) || G3[c.code] || {}).map(([k, x]) => [k, typeof x === 'string' && c.ins.find(i => i.id === k).kind !== 'sel' ? +x.replace(',', '.') : x])), e = c.ins.map(i => { const o = { k: M[i.id], l: lim(i.label), s: sim(i.sym, i.id), u: lim(i.unit), n: lim(i.guide), v: q[i.id] }; if (M[i.id] !== i.id) o.o = i.id; if (i.min != null) o.a = i.min; if (i.max != null) o.z = i.max; if (i.kind === 'sel') { o.op = i.opts.map(x => x[0]); if (i.opts.some((x, j) => x[1] !== j + 1)) o.w = i.opts.map(x => x[1]); o.v = o.op.indexOf(q[i.id]) + 1 || 1; } else if (typeof o.v !== 'number') throw Error('sin guía ' + i.id); return o; });
    const r = L.map((i, j) => { const o = { k: M[i.id], l: lim(i.label), s: sim(i.sym, i.id), u: lim(i.unit), m: lim(i.hand), x: FXs(parsea(i.js), K), d: i.dec ?? 2 }; if (M[i.id] !== i.id) o.o = i.id; if (i.dec == null) o.t = 1; if (j >= c.aux.length) o.p = i.big ? 1 : 2; if (i.hide) o.h = 1; return o; });
    cierra('l03', { c: c.code, n: lim(c.name), d: lim(c.desc), b: lim(c.base), f: (c.formulas || []).map(lim), sec: lim(c.sec), ar: '', te: '', cu: lim(c.when), do: lim(c.where), e, r, s: c.checks.map(i => ({ l: lim(i.label), c: lim(i.cond), x: 'CHOOSE(' + FXs(parsea(i.js), K) + ',"CUMPLE","REVISAR","NO CUMPLE")' })) });
  } catch (e) { aviso('l03', c.code, e); }
}

/* ---------- Libro 2 ---------- */
if (!UNA) { const P = lee('l02');
  for (const c of P.calcs) if (c.code !== 'R-01') try { /* R-01 es el simulador de vigas */
    const L = [...(c.aux || []), ...c.outs], cols = c.table ? c.table.cols : [], ids = [...c.ins.map(i => i.id), ...L.map(i => i.id), ...cols.map(i => 't:' + i.key)], M = nombres(ids), tx = c.ins.filter(i => i.k !== 'num' && i.opts.some(o => typeof o[1] === 'string')).map(i => i.id);
    const K = { NT: P.NT, lbl: new Set(), v: k => { if (k.endsWith('@')) return ['v', M[k.slice(0, -1)] + '_txt']; if (!(k in M)) throw Error('sin variable ' + k); return ['v', M[k]]; }, txt: new Set([...tx, ...L.filter(i => i.dec == null).map(i => i.id)].map(k => M[k])), tablas: new Set(), orden: [] }, X = f => FXs(arb2(f, K), K);
    const e = c.ins.map(i => { const o = { k: M[i.id], l: lim(i.label), s: sim(i.sym, i.id), u: lim(i.unit).replace(/^—$/, ''), n: lim(i.note), v: i.val }; if (M[i.id] !== i.id) o.o = i.id; if (i.k !== 'num') { o.op = i.opts.map(x => x[0]); if (i.opts.some((x, j) => x[1] !== j + 1)) o.w = i.opts.map(x => x[1]); o.v = o.op.indexOf(i.default) + 1 || 1; } return o; });
    /* orden de cálculo: el motor original evalúa por dependencias */
    const R = {}, ord = []; L.forEach((i, j) => { const o = { k: M[i.id], l: lim(i.label), s: sim(i.sym, i.id), u: lim(i.unit), m: lim(i.hand), x: X(i.f), d: i.dec ?? 2 }; if (M[i.id] !== i.id) o.o = i.id; if (i.dec == null) o.t = 1; if (j >= (c.aux || []).length) o.p = i.big ? 1 : 2; if (i.note) o.no = lim(i.note); R[o.k] = o; });
    const tab = c.table && { t: lim(c.table.title), n: c.table.n, f: c.table.rows, col: cols.map(q => { const o = { k: M['t:' + q.key], l: lim(q.head), d: q.dec }; if (q.kind !== 'in') o.x = X(q.f); return o; }) };
    const toks = s => s.match(/[A-Za-z_À-ɏͰ-Ͽ][\wÀ-ɏͰ-Ͽ]*/g) || [], pon = (k, pila) => { const o = R[k]; if (!o || ord.includes(o)) return; if (pila.includes(k)) throw Error('círculo ' + k); const dep = toks(o.x); for (const d of dep) { pon(d, [...pila, k]); if (tab) { const q = tab.col.find(z => z.k === d && z.x); if (q) toks(q.x).forEach(z => pon(z, [...pila, k])); } } ord.push(o); };
    L.forEach(i => pon(M[i.id], []));
    const info = {}; c.ins.forEach(i => info[i.id] = i.k === 'num' ? 3 : i.opts.some(o => typeof o[1] === 'string') ? 't' : 2); L.forEach(i => info[i.id] = i.dec == null ? 't' : i.dec);
    const pl = t => { const p = []; let u = 0; t = lim(t); t.replace(/\{([A-Za-z_]\w*(?:\.lbl)?)(?::(\d|e))?\}/g, (m, k, d, i) => { if (i > u) p.push(txt(t.slice(u, i))); u = i + m.length; if (k.endsWith('.lbl')) { K.lbl.add(k.slice(0, -4)); p.push(M[k.slice(0, -4)] + '_txt'); } else p.push(info[k] === 't' ? M[k] : `FIXED(${M[k]},${d !== undefined && d !== 'e' ? d : info[k]})`); return ''; }); if (u < t.length) p.push(txt(t.slice(u))); return p.join('&') || '""'; };
    const s = (c.checks || []).map(k => ({ l: lim(k.ok).replace(/\{[^}]*\}/g, '…'), lx: `IF(${X(k.c)},${pl(k.ok)},${pl(k.bad)})`, c: lim(k.cond), x: `IF(${X(k.c)},"CUMPLE","${k.lvl === 'warn' ? 'REVISAR' : k.lvl === 'ok' ? 'CUMPLE' : 'NO CUMPLE'}")` }));
    for (const k of K.lbl) e.find(i => i.k === M[k]).et = 1;
    const x = { c: c.code, n: lim(c.name), d: lim(c.desc), b: '', f: (c.fx || []).map(q => lim(q[0]) + (q[1] ? '  ·  ' + lim(q[1]) : '')), sec: lim(c.sec), ar: '', te: '', cu: lim(c.when), do: lim(c.where), no: lim(c.note), e, r: ord, s }; if (tab) x.tab = tab; cierra('l02', x);
  } catch (e) { aviso('l02', c.code, e); }
}
fs.mkdirSync(SAL, { recursive: true }); let tot = 0;
for (const l in sal) { for (const c of sal[l].c) c.p = elige(l, c.c, c.r); const s = JSON.stringify(sal[l]); fs.writeFileSync(path.join(SAL, l + '.json'), s); tot += sal[l].c.length; console.log(l, sal[l].c.length, (s.length / 1024 | 0) + ' KB', Object.keys(sal[l].T).join(' ')); }
console.log('TOTAL', tot, 'fallos', fallos.length); fallos.slice(0, 40).forEach(f => console.log(f));
