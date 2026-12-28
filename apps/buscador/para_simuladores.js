// node para_simuladores.js : arma apps/simuladores/src/core/buscador.js con el mismo motor de buscador.js (una sola fuente)
const fs = require('fs'), s = fs.readFileSync(__dirname + '/buscador.js', 'utf8'), de = (a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw Error(a); return s.slice(i, j); };
const t = `/* Generado por apps/buscador/para_simuladores.js: no editar aquí. Mismo buscador que la app universal. */
const BUSCADOR = (filas, areas) => {
${de('const STOP', 'const IDX = ')}const IDX = filas.map(f => ({ f, id: f.s ? f.id : f.id.replace('-', '|'), n: nz((f.s ? '' : f.id.slice(4)) + ' ' + f.n), t: nz(f.s ? f.s.area : areas[f.a][2][f.t]), p: nz(f.d) })), TIDX = [];
${de('/* bolsa de raíces', 'window.CIU_MAS')}${de('/* una letra de más', 'function buscar(q){')}return q => {
 const Q = consulta(q); if (!Q.pal.length) return [];
 const qn = nz(q).replace(/\\s+/g, ' ').trim(), qc = qn.replace(/ /g, ''), plus = new Map();
 PREG.forEach(([r, ids]) => { const h = r.exec(qn); if (h) ids.forEach((id, i) => { if (id === 'l02|R-01') id = 'viga'; plus.set(id, Math.max(plus.get(id) || 0, 100 - i * 9 + Math.min(h[0].length, 30) / 3)); }); });
 let c = IDX.map(x => ({ f: x.f, x, s: puntuar(Q, x) + (plus.get(x.id) || 0) + (!x.f.s && nz(x.f.id.slice(4)).replace(/ /g, '') === qc ? 300 : 0) })).filter(x => x.s > 3).sort((a, b) => b.s - a.s);
 const piso = c.length ? Math.min(c[0].s, 90) * .16 : 0; c = c.filter(x => x.s >= piso);
 if (!plus.size && Q.ts.filter(u => !u).length >= Q.ts.length / 2) c = c.filter(x => x.s >= 300);
 const nor = (qn.match(/\\b(?:iso|iec|nfpa|coguanor|ntg|nom|ansi|astm|osha)\\s+(\\d{3,})/) || [])[1]; if (nor) c = c.filter(x => plus.has(x.x.id) || bolsa(x.x).some(b => b.has(nor)));
 return c.slice(0, 24).map(x => x.f);
}; };
`;
fs.writeFileSync(__dirname + '/../simuladores/src/core/buscador.js', t);
