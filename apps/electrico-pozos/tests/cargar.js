// Carga todos los módulos en Node para las pruebas.
const fs = require('fs'), path = require('path'), vm = require('vm');
const ORDEN = ['nucleo', 'datos_fuente', 'normas', 'campos', 'precios', 'entrada', 'calc_pozo', 'calc_electrico', 'calc_vfd', 'materiales', 'proyecto', 'solucionador'];
globalThis.window = undefined;
for (const m of ORDEN) { const f = path.join(__dirname, '..', 'src', m + '.js'); if (fs.existsSync(f)) vm.runInThisContext(fs.readFileSync(f, 'utf8'), { filename: f }); }
module.exports = globalThis.EP;
