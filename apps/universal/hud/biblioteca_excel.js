// node biblioteca_excel.js <01_LIBROS> <app con xl/, datos.js y vendor/> [filtro]
// Pasa cada Excel de la biblioteca a la plantilla superior (Panel, Junta directiva, Calculadora, Escenarios) con las entradas vacías y las fotos originales. Conserva nombre y carpeta.
const fs = require('fs'), path = require('path'), zlib = require('zlib'); const [,, B, A, fi] = process.argv, re = new RegExp(fi || '.');
const F = require(path.resolve(A, 'vendor/fflate.js')), XL = require('./excel_vivo.js'), M = require('./motor_hoja.js'), KL = require('./claves.js');
global.window = {}; require(path.resolve(A, 'datos.js')); const D = window.DATOS; delete global.window;
const andar = d => fs.readdirSync(d, {withFileTypes:true}).flatMap(e => e.isDirectory() ? andar(path.join(d, e.name)) : [path.join(d, e.name)]), J = {}, jl = f => J[f] || (J[f] = JSON.parse(fs.readFileSync(A + '/xl/' + f)));
const carpetas = fs.readdirSync(B), archivos = {}, n = {}, malos = []; const colN = c => [...c].reduce((k, s) => k * 26 + s.charCodeAt(0) - 64, 0);
for (const c of D.calcs) { const [k, code] = c; if (k === 'titan' || k === 'app' || !re.test(k + '|' + code)) continue;
  try { const num = k === 'u00' ? '04' : k.slice(1), dir = carpetas.find(x => x.startsWith(num + '_')); const L = archivos[num] || (archivos[num] = andar(path.join(B, dir)).filter(f => /\.xlsx$/.test(f))); const suyos = L.filter(f => path.basename(f).split('_')[0] === code && /[\\/]Excel[\\/]/.test(f));
    if (suyos.length !== 1) { malos.push(k + ' ' + code + ': ' + suyos.length + ' archivos'); continue; }
    const paq = jl(k + '.json')[code], im = {}; const orig = F.unzipSync(new Uint8Array(fs.readFileSync(suyos[0]))); if (orig['xl/worksheets/sheet1.xml'] && F.strFromU8(orig['xl/workbook.xml']).includes('name="Panel"')) { n['ya estaba'] = (n['ya estaba'] || 0) + 1; continue; }
    for (const p in paq.m || {}) im[paq.m[p]] = Buffer.from(orig[p]).toString('base64');
    const partes = JSON.parse(zlib.inflateRawSync(Buffer.from(paq.z, 'base64')).toString()), h = M.abrir(partes).lista.find(x => x.p === paq.h), v = {};
    for (const q in paq.c) { const m = paq.c[q].match(/([A-Z]+)(\d+)/), x = (h.c[+m[2]] || [])[colN(m[1])]; v[q] = x && x.v !== null && x.v !== undefined && x.f === undefined ? String(x.v) : ''; }
    const a = XL.armar(paq, im, v, F, {partes:1, clave:(KL[k] || {})[code], titulo:code + ' · ' + c[2], subtitulo:[c[3], c[4]].filter(Boolean).join(' · '), cab:{}});
    if (!a.calc) malos.push(k + ' ' + code + ': no calculó'); for (const p in a.partes) if (/^xl\/worksheets\//.test(p) && /<v>#(REF|DIV|VALUE|NAME|N\/A|NUM)/.test(a.partes[p])) { const e = M.abrir(a.partes).lista.find(x => x.p === p); if (!/^(Panel|Junta directiva|Proyecto)/.test(e.n) && p !== paq.h) continue;
      /* las columnas ocultas guardan los puntos de las gráficas: allí #N/A significa «sin punto» */
      const oc = [...a.partes[p].matchAll(/<col [^>]*>/g)].map(x => x[0]).filter(x => /hidden="(1|true)"/.test(x)).map(x => [+x.match(/min="(\d+)"/)[1], +x.match(/max="(\d+)"/)[1]]);
      const ve = [...a.partes[p].matchAll(/<c r="([A-Z]+)\d+"[^>]*[^/]>(?:(?!<\/c>).)*?<v>#(REF|DIV|VALUE|NAME|N\/A|NUM)/gs)].filter(x => !oc.some(o => colN(x[1]) >= o[0] && colN(x[1]) <= o[1])); if (ve.length) malos.push(k + ' ' + code + ': error visible en ' + e.n + ' ' + ve[0][0].slice(0, 14)); }
    fs.writeFileSync(suyos[0], a.datos); n[a.sup.modo] = (n[a.sup.modo] || 0) + 1;  if (a.sup.modo !== 'completo') console.log(k, code, a.sup.modo);
  } catch (e) { malos.push(k + ' ' + code + ': ' + e.stack.slice(0, 200)); } }
console.log(JSON.stringify(n), 'con problema', malos.length); malos.slice(0, 40).forEach(x => console.log(' ', x));
