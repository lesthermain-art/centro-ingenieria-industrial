// node celeste.js <carpeta app>  (o  --archivos <página> ...) : un solo acento. Pasa a celeste, con la misma claridad, los dorados que quedaban escritos en las páginas y sus gráficas. No toca el ámbar de los semáforos.
const fs = require('fs'), path = require('path'), {celeste} = require('./excel_superior.js'), O = process.argv[2];
const AMBAR = new Set(['33240C', '94661A', 'FFCB7A', 'FFC061', '8F5D00', 'FCF3E0', 'E3A72F', 'E7A83A', 'A1650C', 'FFF3C4', 'FBF1DF', '3D2F0A', '5A420A', '4A3410', 'FFD27A', 'FDF0D3', '7A4E00', 'FFB74D']);
const cambia = t => t.replace(/(#|%23)([0-9a-fA-F]{6})\b(?!\w)/g, (m, a, h) => AMBAR.has(h.toUpperCase()) ? m : a + celeste(h).toLowerCase()).replace(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/g, (m, r, g, b) => { if (m.includes('231,168,58')) return m; const x = [r, g, b].map(q => (+q).toString(16).padStart(2, '0')).join('').toUpperCase(), y = celeste(x); return y === x ? m : m.replace(/\d+\s*,\s*\d+\s*,\s*\d+/, [0, 2, 4].map(i => parseInt(y.substr(i, 2), 16)).join(',')); });
const anda = d => fs.readdirSync(d, {withFileTypes:true}).flatMap(e => e.isDirectory() ? anda(path.join(d, e.name)) : [path.join(d, e.name)]); let n = 0;
/* lo que el texto llamaba dorado ahora es celeste; las variables --dorado y los comentarios de estilo quedan igual */
const PROG = / Los programadores entregan cada parámetro con su código, su valor y la razón física que lo justifica\./g;
const textos = (f, t) => { t = t.replace(/(^|[^-\w])(D|d)orad([oa])(s?)(?![\w:;)-])/g, (m, a, d, g, s) => a + (d === 'D' ? 'Celeste' : 'celeste') + s);
  /* dos páginas heredaron el rótulo de otro libro */
  const L = /l11_|Calculadoras-Logistica/.test(f) ? 'Logística y cadena de suministro' : /l16_|Calculadoras-Metodos/.test(f) ? 'Métodos, estudio del trabajo y ergonomía' : ''; if (L) t = t.replace(/(<title>Calculadoras · |Calculadoras · <span>|ingeniero industrial · )Mantenimiento industrial/g, '$1' + L);
  return /l06_|Variadores/.test(f) ? t : t.replace(PROG, ''); };
const lista = O === '--archivos' ? process.argv.slice(3) : [O + '/index.html', ...anda(O + '/calc'), ...anda(O + '/mod')].filter(f => /\.(html|css|js)$/.test(f));
for (const f of lista) { const s = fs.readFileSync(f, 'utf8'); let t = cambia(s); if (/titan[^/]*\.html$/i.test(f)) t = t.replace(/const cols=\[[^\]]*\];?/, "const cols=['#35c3f3','#f0786c','#e9f6fb','#7d93a0'];"); t = textos(f, t); if (t !== s) { fs.writeFileSync(f, t); n++; } }
console.log('páginas en celeste', n);
