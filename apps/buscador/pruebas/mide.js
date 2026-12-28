// node mide.js <url de la app>  -> aciertos entre las 3 primeras
const {chromium} = require('playwright'), P = require('./preguntas.js');
(async () => { const b = await chromium.launch(), p = await b.newPage(); await p.goto(process.argv[2]); await p.waitForTimeout(3000);
 const t0 = Date.now(), r = await p.evaluate(Q => Q.map(q => { const t = performance.now(), x = buscar(q).c; return [x.slice(0, 3).map(y => y.c.name), x.length, performance.now() - t]; }), P.map(x => x[0]));
 let ok = 0; r.forEach(([n, l], i) => { const e = P[i][1], v = e ? n.some(y => e.test(y)) : l === 0; ok += v; if (!v) console.log('  ✖', P[i][0], '=>', n.join(' ; ').slice(0, 170)); });
 console.log(`${ok} de ${P.length}; ms por búsqueda: máx ${Math.max(...r.map(x => x[2])).toFixed(0)}, media ${(r.reduce((a, x) => a + x[2], 0) / r.length).toFixed(1)}`); await b.close(); })();
