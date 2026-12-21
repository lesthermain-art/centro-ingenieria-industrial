// Calcula cada plantilla con los valores guía (igual que gen_xlsx.py --lleno) usando el motor web. Uso: node plantillas_motor.js spec.json > js.json
const M = require('../src/mod/plantillas/motor.js');
const S = JSON.parse(require('fs').readFileSync(process.argv[2], 'utf8'));
function conv(f){
  const g = f.g || '';
  if (!g) return null;
  if (f.tipo === 'fecha') return M.fechaASerial(g);
  if (f.tipo === 'hora') return M.horaAFraccion(g);
  if (f.tipo === 'num' || f.tipo === 'ent') { const n = parseFloat(String(g).replace(/[ ,]/g, '')); return isNaN(n) ? null : n; }
  return g;
}
const out = {};
for (const P of S.plantillas) {
  const d = {campos:{}, tablas:{}};
  for (const s of P.sec) {
    if (s.k === 'campos') s.campos.forEach(f => d.campos[f.id] = conv(f));
    if (s.k === 'tabla') { const rows = []; for (let i = 0; i < s.filas; i++) { const r = {}; s.cols.forEach(c => { if (c.tipo !== 'calc') r[c.id] = conv(c); }); rows.push(r); } d.tablas[s.id] = rows; }
  }
  const r = M.resolver(P, d);
  out[P.id] = {res:r.res, sem:r.sem, faltan:r.faltan.length, graf:r.graf};
}
console.log(JSON.stringify(out));
