/* Página del libro donde está la teoría de cada calculadora: se decide al armar la app y queda en datos.js (DATOS.teo).
   Uso: node teoria.js <carpeta de la app>.  Entre las páginas que nombran el código gana la que más palabras del nombre contiene;
   los índices (páginas con muchos códigos) pierden. Si ningún libro nombra el código, decide el nombre contra el texto y los títulos. */
'use strict';
const fs = require('fs'), B = process.argv[2].replace(/\/?$/, '/'); global.window = {}; const L = {}; window.__LIB = (i, d) => { L[i] = d; };
let src = fs.readFileSync(B + 'datos.js', 'utf8').replace(/\nwindow\.DATOS\.teo=.*;\n?$/s, ''); new Function('window', src)(window); const D = window.DATOS;
for (const l of D.libros) new Function('window', '__LIB', fs.readFileSync(B + 'lib/' + l.id + '.js', 'utf8'))(window, window.__LIB);
const nz = t => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9ñ ]/g, ' ');
const pal = t => [...new Set(nz(t).split(/\s+/).filter(x => x.length > 1 && !/^(para|entre|desde|segun|sobre|como|calculo|metodo|por|con|del|los|las|una|sin|de|la|el|en|al|un|su|y)$/.test(x)).map(x => x.slice(0, 6)))];
const COD = /(?:^|[^A-Za-z0-9.])((?:[A-Z]{1,3}-\d{2})|(?:[IV]{1,3}\.\d+\.\d+))(?![0-9])/g, P = {};
for (const id in L) P[id] = L[id].pages.map(p => { const t = p.join(' '), c = new Set([...t.matchAll(COD)].map(m => m[1])); return {n:' ' + nz(t), c}; });
/* título de la sección que cubre cada página */
const T = {}; D.libros.forEach(l => { const e = D.toc.filter(x => x[0] === l.id).sort((a, b) => a[3] - b[3]), o = []; let k = -1; for (let i = 1; i <= l.np; i++) { while (k + 1 < e.length && e[k + 1][3] <= i) k++; o[i - 1] = (k >= 0 ? nz(e[k][2]) : '') + ' ' + e.filter(x => x[3] === i).map(x => nz(x[2])).join(' '); } T[l.id] = o; });
const libros = c => c[0] === 'u00' ? ['b04'] : c[0] === 'titan' ? (/^I-/.test(c[1]) ? ['titan2', 'b02'] : /^H-/.test(c[1]) ? ['b02', 'titan3'] : ['b02']) : D.libros.filter(l => l.c === c[0]).map(l => l.id);
const flojas = [], hecho = []; const teo = D.calcs.map((c, n) => hecho[n] = (() => { const w = pal(c[2]), w2 = pal(c[4] + ' ' + c[3]); const gem = c[0] === 'titan' && D.calcs.find(x => x[0] === 'l02' && x[1] === c[1] && pal(x[2]).some(q => w.includes(q))); if (gem) { const i = D.calcs.indexOf(gem); if (hecho[i]) return hecho[i]; } let best = null; libros(c).forEach((b, z) => P[b].forEach((p, i) => { if (i < 4) return; const f = (q, t) => q.length ? q.filter(x => t.includes(' ' + x)).length / q.length : 0;
  const a = f(w, p.n), h = f(w, T[b][i]), s = a + h * .9 + f(w2, p.n) * (c[0] === 'titan' ? .5 : .15) + (c[0] !== 'titan' && p.c.has(c[1]) ? .55 : 0) - (p.c.size > 5 ? .8 : 0) - (/indice|contenido general|calculadoras de este libro|glosario|diccionario|ecosistema|formulario/.test(T[b][i]) ? .5 : 0) - z * .05; if (!best || s > best.s + 1e-9) best = {b, p:i + 1, s, a}; }));
  if (!best || best.a < .5) flojas.push(c[0] + '|' + c[1] + ' ' + c[2] + ' -> ' + (best ? best.b + ' p' + best.p + ' ' + best.a.toFixed(2) : '-')); return best ? [best.b, best.p] : 0; })());
fs.writeFileSync(B + 'datos.js', src.replace(/\n?$/, '\n') + 'window.DATOS.teo=' + JSON.stringify(teo) + ';\n'); console.log('teoría ubicada:', teo.filter(Boolean).length, 'de', teo.length, '· poco seguras', flojas.length); if (process.argv[3]) flojas.forEach(x => console.log(x));
