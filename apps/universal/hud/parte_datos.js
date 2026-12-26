// node parte_datos.js <app> : deja en datos.js lo que pide la primera pantalla y pasa a datos_mas.js las palabras clave del buscador y los contenidos de los libros.
const fs = require('fs'), O = process.argv[2], F = O + '/datos.js'; global.window = {}; new Function('window', fs.readFileSync(F, 'utf8'))(window); const D = window.DATOS;
if (D.toc.length) { fs.writeFileSync(O + '/datos_mas.js', 'CIU_MAS(' + JSON.stringify({kw:D.calcs.map(c => c[6]), toc:D.toc}) + ');'); D.calcs.forEach(c => { c[6] = ''; }); D.toc = []; fs.writeFileSync(F, 'window.DATOS=' + JSON.stringify(D) + ';'); }
console.log('datos.js', fs.statSync(F).size, 'datos_mas.js', fs.statSync(O + '/datos_mas.js').size);
