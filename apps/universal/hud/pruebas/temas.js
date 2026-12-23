/* node pruebas/temas.js <datos.js>: toda calculadora tiene área y tema, y toda regla sirve para algo */
const fs = require('fs'), path = require('path'); global.window = {}; require(path.resolve(process.argv[2]));
const D = window.DATOS, src = fs.readFileSync(__dirname + '/../temas.js', 'utf8');
const {TEMAS, temaDe} = new Function('D', src + ';return {TEMAS, temaDe}')(D); let mal = 0; const n = {};
for (const c of D.calcs) { const t = temaDe(c[0], c[1]); if (!t) { mal++; console.log('SIN TEMA', c[0], c[1], c[2]); continue; } (n[t.a + ' ' + t.t] = n[t.a + ' ' + t.t] || []).push(c[0] + ' ' + c[1] + ' ' + c[2].slice(0, 40)); }
const cod = new Set(D.calcs.map(c => c[0] + '|' + c[1]));
Object.values(TEMAS).flat().forEach(([t, r]) => r.split(';').forEach(x => { const [p, ...cs] = x.trim().split(/\s+/); cs.forEach(c => { if (c.endsWith('*') ? ![...cod].some(z => z.startsWith(p + '|' + c.slice(0, -1))) : !cod.has(p + '|' + c)) { mal++; console.log('REGLA VACÍA', t, p, c); } }); }));
let tot = 0; Object.keys(TEMAS).forEach(a => TEMAS[a].forEach(([t]) => { const l = n[a + ' ' + t] || []; tot += l.length; if (!l.length) { mal++; console.log('TEMA VACÍO', a, t); } if (process.argv[3]) console.log('\n## ' + a + ' · ' + t + ' (' + l.length + ')\n' + l.join(' | ')); else console.log(a, l.length, t); }));
console.log('total', tot, 'de', D.calcs.length, 'problemas', mal); process.exit(mal ? 1 : 0);
