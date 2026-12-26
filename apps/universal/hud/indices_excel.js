// node indices_excel.js <01_LIBROS> <app con vendor/> : índices 00_INDICE_GENERAL.xlsx en celeste, sin bloqueo de hojas y con el texto al día.
const fs = require('fs'), path = require('path'), F = require(path.resolve(process.argv[3], 'vendor/fflate.js')), {recolorar} = require('./excel_superior.js'), B = process.argv[2]; let n = 0;
for (const d of fs.readdirSync(B)) { const f = path.join(B, d, 'Excel/00_INDICE_GENERAL.xlsx'); if (!fs.existsSync(f)) continue; const z = F.unzipSync(new Uint8Array(fs.readFileSync(f))), t = {}; for (const p in z) if (/\.(xml|rels|vml)$/.test(p)) t[p] = F.strFromU8(z[p]);
  recolorar(t); for (const p in t) { if (/^xl\/worksheets\//.test(p)) t[p] = t[p].replace(/<sheetProtection\b[^>]*\/>/g, ''); z[p] = F.strToU8(t[p]); } fs.writeFileSync(f, F.zipSync(z, {level:6})); n++; }
console.log('índices', n);
