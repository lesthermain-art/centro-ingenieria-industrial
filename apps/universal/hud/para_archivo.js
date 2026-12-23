// node para_archivo.js <carpeta app> : para el paquete que se descarga, cambia xl/*.json por xl/*.js (el navegador no lee .json desde el disco)
const fs = require('fs'), X = process.argv[2] + '/xl/'; let n = 0;
for (const f of fs.readdirSync(X)) if (f.endsWith('.json')) { const k = f.slice(0, -5); fs.writeFileSync(X + k + '.js', '(window.CIU_XLD=window.CIU_XLD||{})[' + JSON.stringify(k) + ']=' + fs.readFileSync(X + f, 'utf8') + ';'); fs.unlinkSync(X + f); n++; }
console.log(n, 'archivos');
