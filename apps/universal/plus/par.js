/* Parámetros del año: valores base (2027) con los que están escritas las calculadoras y los que elige el usuario. Lo usan la app y cada calculadora. */
(function (g) {
'use strict';
const A = {
 2026:{n:'2026', ac:'Acuerdo Gubernativo 256-2025', c1n:4002.28, c1a:3791.20, c1m:3409.73, c2n:3816.90, c2a:3625.89, c2m:3221.10, isr:51024, pc:500285, tc:0},
 2027:{n:'2027', ac:'Acuerdo Gubernativo 244-2026', c1n:4322.46, c1a:4018.67, c1m:3614.31, c2n:4122.25, c2a:3843.44, c2m:3414.37, isr:54869.52, pc:540307.50, tc:0}};
const B = A[2027], r2 = x => Math.round(x * 100) / 100, dia = m => r2(m * 12 / 365);
const lee = () => { try { return JSON.parse(localStorage.getItem('ciu:param') || 'null'); } catch (e) { return null; } };
const vig = () => { const p = lee(); if (!p) return B; return p.a !== 'x' ? Object.assign({}, A[p.a] || B, {tc:+p.tc || 0}) : Object.assign({}, B, p.v, {n:p.v.n || 'propio'}); };
const V = vig(), W = ['c1n', 'c1a', 'c1m', 'c2n', 'c2a', 'c2m'];
/* pares [valor base, valor vigente]: mensual, diario, con bonificación, ISR y pequeño contribuyente */
const M = []; W.forEach(k => { if (B[k] !== V[k]) M.push([B[k], V[k]], [dia(B[k]), dia(V[k])], [r2(B[k] + 250), r2(V[k] + 250)]); });
if (B.isr !== V.isr) M.push([B.isr, V.isr]); if (B.pc !== V.pc) M.push([B.pc, V.pc]);
const num = n => { for (const [a, b] of M) if (Math.abs(n - a) < .006) return b; return n; };
const S = '[ ,\\u00a0\\u2009\\u202f]?', pat = n => { const [e, d] = n.toFixed(2).split('.'), q = e.length > 3 ? e.slice(0, -3) + '(' + S + ')' + e.slice(-3) : e + '()'; return q + '(?:\\.' + (d === '00' ? '00' : d.endsWith('0') ? d[0] + '0?' : d) + ')' + (d === '00' ? '?' : ''); };
const R = M.map(([a, b]) => [new RegExp('(?<![\\d.,])' + pat(a) + '(?!\\d)', 'g'), b]);
const cambiaNorma = V.ac !== B.ac || V.n !== B.n;
/* texto: conserva el separador con que estaba escrito cada monto */
function tx(s) { if (!R.length || typeof s !== 'string' || !/\d/.test(s)) return s; let h = false;
  for (const [re, b] of R) s = s.replace(re, (m, sep) => { h = true; const [e, d] = b.toFixed(2).split('.'); return (e.length > 3 ? e.slice(0, -3) + (sep || '') + e.slice(-3) : e) + (m.includes('.') || d !== '00' ? '.' + d : ''); });
  if (cambiaNorma) { if (/244-2026/.test(s)) { h = true; s = s.replace(/(Acuerdo Gubernativo|AG) 244-2026/g, (m, p) => V.ac ? (p === 'AG' ? V.ac.replace('Acuerdo Gubernativo', 'AG') : V.ac) : p + ' vigente'); } if (h || /m[ií]nimos?/i.test(s)) s = s.replace(/((?:salarios?|m[ií]nimos?|Gu[ií]a|para)[^.;:]{0,24}?)2027/gi, (m, p) => p + V.n).replace(/^2027(?=: Q)/, V.n); }
  return s; }
/* recorre los datos de una página de calculadoras y pone los valores vigentes (y el tipo de cambio de las unidades US$) */
function datos(o, n) { n = n || 0; if (!o || typeof o !== 'object' || n > 9) return; if (Array.isArray(o) && o.length === 2 && o[0] === 'US$' && typeof o[1] === 'number') { if (V.tc) o[1] = V.tc; return; }
  for (const k in o) { const v = o[k]; if (k === '_fn' || k === '_chk' || k === '_lim') { delete o[k]; continue; } if (typeof v === 'string') { const t = tx(v); if (t !== v) o[k] = t; } else if (typeof v === 'number') { if (k === 'g') { const t = num(v); if (t !== v) o[k] = t; } } else if (typeof v === 'object') datos(v, n + 1); } }
g.CIU_PAR = {A, B, V, W, lee, vig, dia, tx, num, datos, cambia:!!(R.length || V.tc)};
})(window);
