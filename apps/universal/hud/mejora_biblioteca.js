// node mejora_biblioteca.js <ENTREGA_FINAL> <D.json> : aplica mejora_excel.js a cada .xlsx de la entrega y corrige los avisos de «hojas protegidas» en LEEME, HTML y guías.
const fs = require('fs'), path = require('path'), F = require('./vendor/fflate.js'), M = require('./mejora_excel.js'); const [,, R, DJ] = process.argv;
const D = JSON.parse(fs.readFileSync(DJ, 'utf8')), de = {}; D.products.forEach(P => P.areas.forEach(a => a.temas.forEach(t => t.calcs.forEach(c => { de[c.xl] = ['l' + String(P.n).padStart(2, '0'), c.code]; }))));
const andar = d => fs.readdirSync(d, {withFileTypes:true}).flatMap(e => e.isDirectory() ? andar(path.join(d, e.name)) : [path.join(d, e.name)]);
const hojaUno = p => { const id = p['xl/workbook.xml'].match(/<sheet\b[^>]*r:id="([^"]+)"/)[1], t = p['xl/_rels/workbook.xml.rels'].match(new RegExp('<Relationship\\b[^>]*Id="' + id + '"[^>]*>'))[0].match(/Target="([^"]+)"/)[1]; return t[0] === '/' ? t.slice(1) : 'xl/' + t; };
const T = {}, malos = []; let n = 0;
for (const f of andar(R)) { if (!/\.xlsx$/.test(f) || /02_APPS/.test(f)) continue; const rel = path.relative(R, f).split(path.sep).join('/'); let [pagina, codigo] = de[rel] || ['', '']; if (/20_Proyecto_Titan/.test(rel)) pagina = 'titan';
  try { const z = F.unzipSync(new Uint8Array(fs.readFileSync(f))), p = {}; for (const x in z) if (/\.(xml|rels|vml)$/.test(x)) p[x] = F.strFromU8(z[x]);
    const a = Object.assign({}, p), k = M.mejorar(p, {pagina, codigo, hoja:hojaUno(p)}); for (const x in k) T[x] = (T[x] || 0) + k[x];
    if (Object.keys(p).some(x => p[x] !== a[x])) { const o = {}; for (const x in z) o[x] = p[x] !== undefined ? [F.strToU8(p[x]), {level:6}] : [z[x], {level:/\.(png|jpe?g|gif)$/i.test(x) ? 0 : 6}]; fs.writeFileSync(f, F.zipSync(o)); n++; }
    for (const x in p) if (/sheetProtection|workbookProtection/.test(p[x])) malos.push(rel + ' ' + x);
  } catch (e) { malos.push(rel + ' ' + e.message); } }
console.log('Excel cambiados', n, JSON.stringify(T), 'con problema', malos.length, malos.slice(0, 10));
