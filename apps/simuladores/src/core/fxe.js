/* Motor de fórmulas estricto para las calculadoras convertidas: sintaxis de Excel, listas {1,2,3}, columnas de tablas y rangos.
   Igual que en las calculadoras, una división entre cero o un dato que falta deja el resultado en blanco en vez de dar un número falso. */
const FXE = (() => {
  const { F: E } = FE, FALTA = { falta: true }, HUECO = { falta: true, hueco: true }, no = () => { throw FALTA; }, arr = Array.isArray;
  const nu = x => { if (typeof x === 'number') return x; if (typeof x === 'boolean') return +x; if (x === null || x === undefined) return 0; if (typeof x === 'string' && x.trim() !== '' && isFinite(+x)) return +x; return no(); };
  const fin = x => typeof x === 'number' && !isFinite(x) ? no() : x;
  const m2 = (a, b, f) => { if (!arr(a) && !arr(b)) return f(a, b); const n = Math.max(arr(a) ? a.length : 1, arr(b) ? b.length : 1), r = Array(n); for (let i = 0; i < n; i++) r[i] = f(arr(a) ? a[i] : a, arr(b) ? b[i] : b); return r; }, m1 = (a, f) => arr(a) ? a.map(x => arr(x) ? x.map(f) : f(x)) : f(a);
  const plano = a => a.flat(Infinity), nums = a => plano(a).filter(x => typeof x === 'number'), st = x => x === null || x === undefined ? '' : typeof x === 'boolean' ? (x ? 'TRUE' : 'FALSE') : typeof x === 'number' ? String(+x.toPrecision(15)) : x.re !== undefined ? ctx(x) : String(x);
  /* números complejos, para impedancias y fasores */
  const C = (re, im) => ({ re, im }), cx = x => { if (x && x.re !== undefined) return x; if (typeof x === 'number') return C(x, 0); const m = String(x).replace(/\s/g, '').match(/^([+-]?[\d.]+(?:[eE][+-]?\d+)?)?(?:([+-][\d.]*(?:[eE][+-]?\d+)?)[ij])?$/); if (!m) return no(); return C(m[1] ? +m[1] : 0, m[2] === undefined ? 0 : m[2] === '+' ? 1 : m[2] === '-' ? -1 : +m[2]); };
  function ctx(z) { const r = +z.re.toPrecision(12), i = +z.im.toPrecision(12); return i === 0 ? String(r) : (r !== 0 ? String(r) : '') + (i < 0 ? '-' : r !== 0 ? '+' : '') + (Math.abs(i) === 1 ? '' : Math.abs(i)) + 'i'; }
  const cmp = (a, b) => { if (a === null || a === undefined) a = typeof b === 'string' ? '' : 0; if (b === null || b === undefined) b = typeof a === 'string' ? '' : 0; const s = typeof a === 'string', t = typeof b === 'string'; if (s && t) { a = a.toLowerCase(); b = b.toLowerCase(); return a < b ? -1 : a > b ? 1 : 0; } return s ? 1 : t ? -1 : +a - +b; };
  const u1 = f => a => m1(a, x => { const r = f(nu(x)); return Number.isNaN(r) ? no() : fin(r); }), F = Object.assign({}, E, {
    SQRT: u1(Math.sqrt), ABS: u1(Math.abs), EXP: u1(Math.exp), LN: u1(x => x > 0 ? Math.log(x) : NaN), LOG10: u1(x => x > 0 ? Math.log10(x) : NaN), SIN: u1(Math.sin), COS: u1(Math.cos), TAN: u1(Math.tan), ASIN: u1(Math.asin), ACOS: u1(Math.acos), ATAN: u1(Math.atan), SINH: u1(Math.sinh), COSH: u1(Math.cosh), TANH: u1(Math.tanh),
    RADIANS: u1(x => x * Math.PI / 180), NORMSDIST: u1(E.NORMSDIST), ATAN2: (x, y) => { x = nu(x); y = nu(y); return x === 0 && y === 0 ? no() : Math.atan2(y, x); },
    MAX: (...a) => { const v = nums(a); return v.length ? Math.max(...v) : 0; }, MIN: (...a) => { const v = nums(a); return v.length ? Math.min(...v) : 0; }, SUM: (...a) => nums(a).reduce((s, x) => s + x, 0), AND: (...a) => plano(a).every(x => !!x), OR: (...a) => plano(a).some(x => !!x), COUNT: (...a) => nums(a).length,
    COUNTA: (...a) => plano(a).filter(x => x !== null && x !== undefined).length, SUMPRODUCT: (...a) => { const n = Math.max(...a.map(x => arr(x) ? x.flat().length : 1)); a = a.map(x => arr(x) ? x.flat() : [x]); let s = 0; for (let i = 0; i < n; i++) { let p = 1; for (const x of a) { const v = x.length === 1 ? x[0] : x[i]; p *= typeof v === 'number' ? v : v === true ? 1 : 0; } s += p; } return s; },
    INDEX: (a, i, j) => { a = arr(a) ? a : [a]; if (arr(i)) return i.map(k => a[nu(k) - 1]); i = Math.floor(nu(i)); if (arr(a[0])) { if (j === undefined) { if (a.length === 1) { j = i; i = 1; } else j = 1; } j = Math.floor(nu(j)); const f = a[i - 1]; if (!f) return no(); if (j === 0) return f; const v = f[j - 1]; return v === undefined || v === null || v === '' ? no() : v; } if (i < 1 || i > a.length) return no(); const v = a[i - 1]; return v === undefined || v === '' ? no() : v; },
    MATCH: (x, a, t = 1) => { a = a.flat(); if (nu(t) === 0) { const k = a.findIndex(y => y !== null && y !== undefined && typeof y === typeof x && cmp(y, x) === 0); return k < 0 ? no() : k + 1; } let r = 0; for (let i = 0; i < a.length; i++) { if (a[i] === null || a[i] === undefined) continue; if (cmp(a[i], x) <= 0) r = i + 1; else break; } return r || no(); },
    COUNTIF: (a, c) => { const m = String(c).match(/^(<=|>=|<>|<|>|=)?(.*)$/), o = m[1] || '=', s = m[2], n = +s, es = s.trim() !== '' && isFinite(n); return plano([a]).filter(x => { if (x === null || x === undefined || x === '') return false; if (es && typeof x === 'number') { const d = x - n; return o === '<' ? d < 0 : o === '<=' ? d <= 0 : o === '>' ? d > 0 : o === '>=' ? d >= 0 : o === '<>' ? d !== 0 : d === 0; } if (!es && typeof x === 'string') { const e = x.toLowerCase() === s.toLowerCase(); return o === '<>' ? !e : o === '=' && e; } return o === '<>'; }).length; },
    MOD: (a, b) => m2(a, b, (x, y) => E.MOD(nu(x), nu(y))), INT: u1(E.INT), ROUND: (a, n = 0) => m1(a, x => E.ROUND(nu(x), nu(n))),
    RATE: (n, p, v, f, t, g) => { try { const r = E.RATE(n, p, v, f, t, g); if (r > -.99) return r; } catch (e) { } return raiz(r => (v || 0) * (1 + r) ** n + p * (1 + r * (t || 0)) * (Math.abs(r) < 1e-12 ? n : ((1 + r) ** n - 1) / r) + (f || 0)); },
    IRR: (a, g) => { const q = nums([a]); if (!(q.some(x => x > 0) && q.some(x => x < 0))) return no(); try { const r = E.IRR(q, g); if (r > -.99) return r; } catch (e) { } return raiz(r => q.reduce((s, x, i) => s + x / (1 + r) ** i, 0)); },
    ISNUMBER: x => m1(x, y => typeof y === 'number'), LEFT: (s, n = 1) => st(s).slice(0, n), LEN: s => st(s).length, NA: no, FIXED: (x, d = 2, s) => E.FIXED(nu(x), nu(d), s),
    COMPLEX: (a, b) => C(nu(a), nu(b)), IMSUM: (...a) => a.map(cx).reduce((s, z) => C(s.re + z.re, s.im + z.im), C(0, 0)), IMPRODUCT: (...a) => a.map(cx).reduce((s, z) => C(s.re * z.re - s.im * z.im, s.re * z.im + s.im * z.re), C(1, 0)), IMDIV: (a, b) => { a = cx(a); b = cx(b); const d = b.re * b.re + b.im * b.im; return d ? C((a.re * b.re + a.im * b.im) / d, (a.im * b.re - a.re * b.im) / d) : no(); }, IMCONJUGATE: a => { a = cx(a); return C(a.re, -a.im); }, IMABS: a => { a = cx(a); return Math.hypot(a.re, a.im); }, IMARGUMENT: a => { a = cx(a); return Math.atan2(a.im, a.re); }, IMREAL: a => cx(a).re, IMAGINARY: a => cx(a).im
  });
  /* tasa por bisección cuando Newton no llega: busca el cambio de signo más cercano a cero */
  function raiz(f) { const m = [-.9, -.8, -.6, -.4, -.2, -.1, -.05, -.01, 0, .01, .05, .1, .2, .4, .7, 1, 1.5, 2.5, 5, 10, 50]; let r; for (let i = 0; i + 1 < m.length; i++) { let a = m[i], b = m[i + 1], x = f(a), y = f(b); if (x === 0) return a; if (x * y < 0) { for (let k = 0; k < 200; k++) { const c = (a + b) / 2, z = f(c); if (x * z <= 0) b = c; else { a = c; x = z; } } const w = (a + b) / 2; if (r === undefined || Math.abs(w) < Math.abs(r)) r = w; } } return r === undefined ? no() : r; }
  const PEREZA = {
    IF: a => c => { const q = a[0](c), f = (g, i) => { if (!g) return false; const v = g(c); return arr(v) ? v[i] : v; }; return arr(q) ? q.map((x, i) => x ? f(a[1], i) : f(a[2], i)) : q ? a[1](c) : a[2] ? a[2](c) : false; },
    IFERROR: a => c => { try { return fin(a[0](c)); } catch (e) { if (e === HUECO) throw e; return a[1](c); } }, CHOOSE: a => c => { const q = a[0](c); if (arr(q)) return q.map(i => a[i](c)); const i = Math.floor(nu(q)); return i < 1 || i >= a.length ? no() : a[i](c); }
  };
  const RE = /\s*(\d+\.?\d*(?:[eE][-+]?\d+)?|\.\d+|"[^"]*"|[A-Za-zÀ-ɏͰ-Ͽ_][\wÀ-ɏͰ-Ͽ.]*|<=|>=|<>|[-+*/^(){},;:<>=&])/y, esId = k => /^[A-Za-zÀ-ɏͰ-Ͽ_]/.test(k), cache = new Map();
  function tokens(s) { const t = [], n = s.trimEnd().length; let p = 0; while (p < n) { RE.lastIndex = p; const m = RE.exec(s); if (!m) throw Error('Fórmula: ' + s + ' @' + p); t.push(m[1]); p = RE.lastIndex; } return t; }
  const ar = f => (a, b) => m2(a, b, (x, y) => fin(f(nu(x), nu(y)))), co = f => (a, b) => m2(a, b, (x, y) => f(cmp(x, y)));
  function compila(s) {
    let g = cache.get(s); if (g) return g; const t = tokens(s); let i = 0;
    const bin = (sig, ops) => () => { let a = sig(); while (ops[t[i]]) { const f = ops[t[i++]], x = a, y = sig(); a = c => f(x(c), y(c)); } return a; };
    function base() {
      const k = t[i++];
      if (k === '-') { const x = base(); return c => m1(x(c), y => -nu(y)); }
      if (k === '(') { const x = comp(); if (t[i++] !== ')') throw Error('Paréntesis en ' + s); return x; }
      if (k === '{') { const f = [[]]; while (t[i] !== '}') { if (t[i] === ',') i++; else if (t[i] === ';') { i++; f.push([]); } else { let q = 1; if (t[i] === '-') { q = -1; i++; } const x = t[i++]; f[f.length - 1].push(x[0] === '"' ? x.slice(1, -1) : x === 'TRUE' ? true : x === 'FALSE' ? false : q * +x); } } i++; const r = f.length > 1 ? f : f[0]; return () => r; }
      if (/^[\d.]/.test(k)) { const n = +k; return () => n; } if (k[0] === '"') { const n = k.slice(1, -1); return () => n; }
      if (t[i] === '(') { i++; const a = []; while (t[i] !== ')') { a.push(comp()); if (t[i] === ',') i++; else if (t[i] !== ')') throw Error('Coma en ' + s); } i++; if (PEREZA[k]) return PEREZA[k](a); const f = F[k]; if (!f) throw Error('Función ' + k); return a.length === 1 ? c => fin(f(a[0](c))) : a.length === 2 ? c => fin(f(a[0](c), a[1](c))) : c => fin(f(...a.map(x => x(c)))); }
      if (k === 'TRUE' || k === 'FALSE') return () => k === 'TRUE';
      if (t[i] === ':') { i++; const b = t[i++]; return c => { const o = c._orden, x = o.indexOf(k), y = o.indexOf(b); return o.slice(x, y + 1).map(q => c[q]); }; }
      return c => { const v = c[k]; if (v === undefined) { const T = FXE.tablas[k]; if (T) return T; throw Error('Falta ' + k + ' en ' + s); } if (v === '') throw HUECO; return v; };
    }
    const pot = bin(base, { '^': ar((a, b) => { const r = a ** b; return Number.isNaN(r) ? no() : r; }) }), mul = bin(pot, { '*': ar((a, b) => a * b), '/': ar((a, b) => b === 0 ? no() : a / b) }), sum = bin(mul, { '+': ar((a, b) => a + b), '-': ar((a, b) => a - b) }),
      cat = bin(sum, { '&': (a, b) => m2(a, b, (x, y) => st(x) + st(y)) }), comp = bin(cat, { '<=': co(d => d <= 0), '>=': co(d => d >= 0), '<': co(d => d < 0), '>': co(d => d > 0), '=': co(d => d === 0), '<>': co(d => d !== 0) });
    g = comp(); if (i < t.length) throw Error('Sobra texto en: ' + s + ' @' + t[i]); cache.set(s, g); return g;
  }
  /* valor o '' si falta algo; los fallos de programación sí se avisan */
  const ev = (s, c) => { try { return fin(compila(s)(c)); } catch (e) { if (e.falta || e.err) return ''; throw e; } };
  const aExcel = s => tokens(s).map((k, i, t) => esId(k) && t[i + 1] !== '(' && k !== 'TRUE' && k !== 'FALSE' ? k + '_' : k).join('');
  const usa = s => new Set(tokens(s).filter((k, i, t) => esId(k) && t[i + 1] !== '(' && k !== 'TRUE' && k !== 'FALSE'));
  return { ev, aExcel, usa, tokens, compila, tablas: {}, ctx, FALTA };
})();
