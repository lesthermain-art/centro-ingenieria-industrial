/* pasa las partes de un libro por las mismas correcciones que los demás Excel (sin protección, notas) */
const M = require('../mejora_excel.js'); let s = ''; process.stdin.on('data', d => s += d).on('end', () => { const p = JSON.parse(s); (M.mejorar || M)(p, {pagina:'l22', codigo:process.argv[2], hoja:'xl/worksheets/sheet1.xml'}); process.stdout.write(JSON.stringify(p)); });
