// node mejora_calc.js <carpeta app>  : correcciones de texto de las calculadoras web (fórmulas escritas y símbolos), las mismas que mejora_excel.js hace en los Excel.
// Se puede correr dos veces: lo ya corregido se reconoce y se deja.
// Con «biblioteca» como segundo dato corrige las mismas páginas en 01_LIBROS de la entrega.
const fs = require('fs'), path = require('path'), BIB = process.argv[3] === 'biblioteca', A = BIB ? '' : process.argv[2] + '/calc/';
const enBib = n => { const L = path.join(process.argv[2], '01_LIBROS'), k = n.startsWith('titan') ? '20_' : n.slice(1, 3) + '_', d = path.join(L, fs.readdirSync(L).find(x => x.startsWith(k))); return path.join(d, fs.readdirSync(d).find(f => k === '20_' ? /WEB\.html$/.test(f) : /^Calculadoras.*\.html$/i.test(f))); };
const fallas = []; let n = 0;
/* cambia textos solo dentro de la ficha de un código */
function ficha(arch, code, pares) {
  arch = BIB ? enBib(arch) : arch;
  let s = fs.readFileSync(A + arch, 'utf8'); const i = s.search(new RegExp('"code": ?"' + code + '"')); if (i < 0) { fallas.push(arch + ' ' + code); return; }
  let j = s.indexOf('"code"', i + 8); if (j < 0) j = s.length; let t = s.slice(i, j);
  for (const [a, b] of pares) { const u = t.split(a).join(b); if (u === t) { if (!(typeof b === 'string' && t.includes(b))) fallas.push(code + ': ' + a); } else { t = u; n++; } }
  fs.writeFileSync(A + arch, s.slice(0, i) + t + s.slice(j));
}
function pagina(arch, pares) { arch = BIB ? enBib(arch) : arch; let s = fs.readFileSync(A + arch, 'utf8'); for (const [a, b] of pares) { if (s.includes(a)) { s = s.split(a).join(b); n++; } else if (!s.includes(b)) fallas.push(arch + ': ' + a.slice(0, 60)); } fs.writeFileSync(A + arch, s); }
ficha('l05_pozos.html', 'P-03', [['√(Q · t', '√(Q_d · t'], ['con Q en m³/día', 'con Q_d en m³/día']]);
ficha('l05_pozos.html', 'H-02', [['"f":"Q = 2π · T · s_w / ln(R / r_w)"', '"f":"Q = 2π · T · s_w / ln(R / r_w) / 86.4"'], ['"Q = 2π · T · s_w / ln(R / r_w)",', '"Q = 2π · T · s_w / ln(R / r_w)   [m³/d; ÷ 86.4 = L/s]",']]);
ficha('l05_pozos.html', 'H-03', [['"f":"Q = π K (H² − h_w²) / ln(R / r_w)"', '"f":"Q = π K (H² − h_w²) / ln(R / r_w) / 86.4"'], ['"Q = π · K · (H² − h_w²) / ln(R / r_w)",', '"Q = π · K · (H² − h_w²) / ln(R / r_w)   [m³/d; ÷ 86.4 = L/s]",']]);
ficha('l04_plantas.html', 'A-04', [['p en bar absolutos y', 'p en bar absolutos (manométrica + 1.013) y'], ['(Δp · p))', '(Δp · (p + 1.013)))'], ['/ (d<sup>5<\\/sup> p)"', '/ (d<sup>5<\\/sup> (p + 1.013))"'], ['(d<sup>5<\\/sup> · p)   [bar; L/s; m; mm; bar abs]', '(d<sup>5<\\/sup> · (p + 1.013))   [bar; L/s; m; mm; p en bar manométricos]'], ['· p<sub>atm<\\/sub> / p / A', '· p<sub>atm<\\/sub> / (p + p<sub>atm<\\/sub>) / A']]);
ficha('l08_calidad.html', 'E-02', [['"sym":"p","u":"%","f":"p = p_I + p_S"', '"sym":"p_T","u":"%","f":"p_T = p_I + p_S"'], ['"PPM = p × 10⁶"', '"PPM = p_T × 10⁶"'], ['percentil que quiere conocer o fracción total fuera de especificación', 'percentil que quiere conocer']]);
ficha('l19_comercio.html', 'AT-03', [['"sym":"c_t","u":"Q/t","f":"T / W"', '"sym":"c_u","u":"Q/t","f":"c_u = T / W"'], ['c_t = costo por tonelada transportada (Q/t)', 'c_t = trámites por frontera (Q/frontera)']]);
ficha('l12_economia.html', 'D-03', [['C_k = (R_k', 'F_k = (R_k'], ['C_n +=', 'F_n +='], ['Σ C_k/', 'Σ F_k/'], [' + C_0"', ' + F_0"'], ['"f":"C_0 = −', '"f":"F_0 = −'], ['donde: C_k = flujo neto del año k (Q)', 'donde: F_k = flujo neto del año k (Q); C_k = costos y gastos en efectivo del año k (Q)'], ['C_k = flujo neto del año k', 'F_k = flujo neto del año k'], ['C_n = flujo del año n', 'F_n = flujo del año n'],
  ...Array.from({length: 16}, (_, k) => k ? [[`"f":"C_${k} = (R_`, `"f":"F_${k} = (R_`]] : []).flat()]);
{ const f = BIB ? enBib('l12_economia.html') : 'l12_economia.html'; let s = fs.readFileSync(A + f, 'utf8'); const i = s.search(/"code": ?"D-03"/), j = s.indexOf('"code"', i + 8); const t = s.slice(i, j).replace(/("v":"E\d+","l":"[^"]*","sym":")C_/g, '$1F_'); fs.writeFileSync(A + f, s.slice(0, i) + t + s.slice(j)); }
/* resultado clave: la franja de arriba y el informe usan el que responde la pregunta del tema (claves.js) */
{ const C = require('./claves.js'); (BIB ? [] : fs.readdirSync(A)).filter(f => /^(l\d\d|titan)/.test(f)).forEach(f => { const k = f.startsWith('titan') ? 'titan' : f.slice(0, 3); if (!C[k]) return; let s = fs.readFileSync(A + f, 'utf8'); const T = '<script>window.CIU_KEY=' + JSON.stringify(C[k]).replace(/</g, '\\u003c') + '</script>'; s = /window\.CIU_KEY=/.test(s) ? s.replace(/<script>window\.CIU_KEY=.*?<\/script>/, () => T) : s.replace(/<head[^>]*>/, m => m + T);
    const a = 'r0=c.calc.filter(function(x){return x.res;})'; if (s.includes(a)) s = s.replace(a, "r0=c.calc.filter(function(x){return (window.CIU_KEY||{})[c.code]&&x.l.indexOf(window.CIU_KEY[c.code])===0;})[0]||c.calc.filter(function(x){return x.res;})"); fs.writeFileSync(A + f, s); n++; }); }
/* el paso a paso mostraba las etiquetas <sub> y <sup> como texto */
pagina('l04_plantas.html', [["replace(/>/g,'&gt;'); }\n  function num(v, d)", "replace(/>/g,'&gt;').replace(/&lt;(\\/?su[bp])&gt;/g,'<$1>'); }\n  function num(v, d)"]]);
/* gráfica: con resultados casi nulos el margen fijo 1e-9 era mayor que el paso y el eje no terminaba nunca */
pagina('l03_energia.html', [['v<=ny.hi+1e-9', 'v<=ny.hi+ny.step/2'], ['v<=nx.hi+1e-9', 'v<=nx.hi+nx.step/2'], ["replace(/^Guía:\\s*/,'');const k=", "replace(/^Guía:\\s*/,'').replace(/−/g,'-').replace(/\\([^)]*\\)/g,'').replace(/\\b[A-Z]{2,3}-\\d+/g,'');const k="]]);
/* Proyecto Titán en negro y dorado */
pagina('titan.html', [["#1f4f99", "#b8892b"], ["const cols=[col(c.cat),'#b4372a','#1f5fa8','#b8891e']", "const cols=['#b8892b','#b4372a','#35a9d3','#8a7a55']"]]);
/* descripción de cada calculadora de energía (el índice la traía vacía) */
if (!BIB) { const w = {}; global.window = w; const F = process.argv[2] + '/datos.js'; delete require.cache[require.resolve(require('path').resolve(F))]; require(require('path').resolve(F)); const D = w.DATOS, h = fs.readFileSync(A + 'l03_energia.html', 'utf8'); let c = 0;
  D.calcs.forEach(x => { if (x[0] !== 'l03' || x[5]) return; const m = h.match(new RegExp('"code": ?"' + x[1] + '".*?"desc": ?("(?:[^"\\\\]|\\\\.)*")')); if (m) { x[5] = JSON.parse(m[1]); c++; } });
  if (c) fs.writeFileSync(F, 'window.DATOS=' + JSON.stringify(D) + ';'); console.log('descripciones añadidas', c); }
console.log('cambios', n, 'sin encontrar', fallas);
