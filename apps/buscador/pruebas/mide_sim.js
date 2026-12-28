// node mide_sim.js <url de los simuladores>  -> aciertos entre las 3 primeras fichas, escribiendo en su buscador
const {chromium, devices} = require('playwright'), P = require('./preguntas.js');
(async () => { const b = await chromium.launch(), o = {...devices['iPhone 13']}; delete o.defaultBrowserType; const p = await (await b.newContext(o)).newPage(), er = []; p.on('pageerror', e => er.push(e.message)); await p.goto(process.argv[2]); await p.waitForSelector('.busca');
 const r = await p.evaluate(Q => { const B = document.querySelector('.busca'); return Q.map(q => { B.value = q; const t = performance.now(); B.oninput(); return [[...document.querySelectorAll('.halla .fic b')].slice(0, 3).map(x => x.textContent), document.querySelectorAll('.halla .fic').length, performance.now() - t]; }); }, P.map(x => x[0]));
 let ok = 0; r.forEach(([n, l], i) => { const e = P[i][1], v = e ? n.some(y => e.test(y)) : l === 0; ok += v; if (!v) console.log('  ✖', P[i][0], '=>', n.join(' ; ').slice(0, 150)); });
 console.log(ok, 'de', P.length, '| ms máx', Math.max(...r.map(x => x[2])).toFixed(0), '| errores', er.length);
 await p.fill('.busca', 'que breaker necesito'); await p.waitForTimeout(600); if (process.argv[3]) await p.screenshot({path:process.argv[3]}); await p.click('.halla .fic').catch(() => {}); await p.waitForTimeout(1200); console.log('abre', p.url()); await b.close(); })();
