// node un_archivo.js <carpeta app> <carpeta con calc/ reducidas y xli/*.json> <salida.html> : app completa en un solo HTML para teléfono
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const [,, A, S, OUT] = process.argv, R = f => fs.readFileSync(path.join(A, f), 'utf8'), Z = zlib.constants, partes = []; let tot = {};
const {promisify} = require('util'), comp = promisify(zlib.zstdCompress), cola = [];
(async () => {
const vivos = new Set(); const mete = async (id, t) => { while (vivos.size >= 3) await Promise.race(vivos); const n = partes.push('') - 1; const q = comp(Buffer.from(t), {params:{[Z.ZSTD_c_compressionLevel]:19, [Z.ZSTD_c_enableLongDistanceMatching]:1, [Z.ZSTD_c_windowLog]:23}}).then(b => { const s = b.toString('base64'); partes[n] = `<script type="text/zstd" id="z:${id}">${s}</script>`; const g = id.split('/')[0]; tot[g] = (tot[g] || 0) + s.length; vivos.delete(q); }); vivos.add(q); cola.push(q); };
const cambia = (t, a, b, n = 1) => { const c = t.split(a).length - 1; if (c < 1 || (n && c !== n)) throw new Error('no calza (' + c + '): ' + String(a).slice(0, 80)); return t.split(a).join(b); };
const esc = t => t.replace(/<\/script/gi, '<\\/script');
const local = t => t.replace(/location\.protocol\s*===\s*'file:'/g, 'true').replace(/(window\.|win\.)?location\.pathname/g, '(window.__RUTA||location.pathname)');
const js = f => { let t = R(f); if (f === 'excel_vivo.js') { t = cambia(t, "await traer('xl/' + k + '.json')", "await window.CIU_PACK.xl(k, code)"); t = cambia(t, "traer('xl/' + k + '_i' + n + '.json')", "window.CIU_PACK.img(k, n)"); t = cambia(t, 'JSON.parse(F.strFromU8(F.inflateSync(b64(paq.z))))', '(paq.zr ? JSON.parse(paq.zr) : JSON.parse(F.strFromU8(F.inflateSync(b64(paq.z)))))'); } return local(t); };
/* páginas: lo que traían de otros archivos queda dentro */
const ayuda = ['informe.js', 'motor_hoja.js', 'excel_superior.js', 'excel_vivo.js'];
const pagina = (rel, t) => { const d = path.posix.dirname(rel), g = u => path.posix.normalize(d + '/' + u);
  t = t.replace(/<link\b[^>]*fonts\.g[^>]*>/g, '');
  t = t.replace(/<link\b[^>]*rel="stylesheet"[^>]*href="([^":]+)"[^>]*>/g, (_, u) => '<style>' + R(g(u)) + '</style>');
  t = t.replace(/<script\b[^>]*\bsrc="([^":]+)"[^>]*><\/script>/g, (_, u) => '<script>' + esc(js(g(u))) + '</script>');
  if (t.includes("await cargarS('../informe.js')")) { t = t.replace(/const cargarS=u=>new Promise\([\s\S]*?document\.head\.appendChild\(e\)\}\);/, () => 'const cargarS=async u=>{const e=document.createElement("script");e.textContent=document.getElementById("ay:"+u).textContent;document.head.appendChild(e)};'); if (!t.includes('"ay:"+u')) throw new Error('cargarS ' + rel);
    const i = t.lastIndexOf('</body>'), x = ayuda.map(a => `<script type="text/plain" id="ay:../${a}">${esc(js(a))}</script>`).join(''); t = i < 0 ? t + x : t.slice(0, i) + x + t.slice(i); }
  const q = local(t); const m = q.match(/<(?:script|link|img)\b[^>]*(?:src|href)="(?!data:|https?:|#|')[^"$]*\.(?:js|css|png|webp|jpg)"/); if (m) throw new Error(rel + ' aún depende de ' + m[0]); return q; };
for (const f of fs.readdirSync(S + '/calc')) await mete('calc/' + f, pagina('calc/' + f, fs.readFileSync(S + '/calc/' + f, 'utf8')));
for (const m of fs.readdirSync(A + '/mod')) if (fs.existsSync(`${A}/mod/${m}/index.html`)) await mete(`mod/${m}/index.html`, pagina(`mod/${m}/index.html`, R(`mod/${m}/index.html`)));
await mete('simuladores.html', local(R('simuladores.html')).replace(/<link\b[^>]*fonts\.g[^>]*>/g, ''));
for (const f of fs.readdirSync(A + '/lib')) await mete('lib/' + f, R('lib/' + f));
for (const f of fs.readdirSync(A + '/vendor')) await mete('vendor/' + f, R('vendor/' + f));
for (const f of ['datos_mas.js', 'motor_hoja.js', 'excel_superior.js', 'excel_vivo.js']) await mete(f, js(f));
/* Excel: se guardan sin doble compresión y en grupos de unos 6 MB */
const indice = {};
for (const f of fs.readdirSync(A + '/xl')) { const k = f.slice(0, -3); if (/_i\d+$/.test(k)) continue; const s = R('xl/' + f), j = JSON.parse(s.slice(s.indexOf(']=') + 2, -1)); indice[k] = {}; if (j['*'] && j['*'].z) { j['*'].zr = zlib.inflateRawSync(Buffer.from(j['*'].z, 'base64')).toString('utf8'); delete j['*'].z; } let g = {}, n = 0, t = 0; const sale = async () => { if (Object.keys(g).length) { if (j['*']) g['*'] = j['*']; await await mete(`xl/${k}/${n}`, JSON.stringify(g)); g = {}; t = 0; n++; } };
  for (const c in j) { if (c === '*') continue; const q = Object.assign({}, j[c]); if (q.z) { q.zr = zlib.inflateRawSync(Buffer.from(q.z, 'base64')).toString('utf8'); delete q.z; } g[c] = q; indice[k][c] = n; t += (q.zr || '').length; if (t > 6e6) await sale(); } await sale(); }
await mete('xl-indice', JSON.stringify(indice));
for (const f of fs.readdirSync(S + '/xli')) await mete('xl/' + f.slice(0, -5), fs.readFileSync(S + '/xli/' + f, 'utf8'));
await Promise.all(cola);
/* portada */
let h = R('index.html'); const uri = f => 'data:image/' + path.extname(f).slice(1) + ';base64,' + fs.readFileSync(path.join(A, f)).toString('base64');
h = h.replace(/<link\b[^>]*(fonts\.g|rel="manifest"|artifact-thumbnail|rel="preload"|rel="preconnect")[^>]*>/g, '');
const cv = {}; for (const f of fs.readdirSync(A + '/cv')) cv[f.slice(0, -5)] = uri('cv/' + f);
h = cambia(h, 'src="cv/${l.id}.webp"', 'src="${CIU_CV[l.id]}"'); h = cambia(h, 'src="cv/${id}.webp"', 'src="${CIU_CV[id]}"'); h = cambia(h, 'src="cv/obra.webp"', `src="${cv.obra}"`); delete cv.obra; h = h.split('href="icon.png"').join(`href="${uri('icon.png')}"`);
h = h.replace(/<link\b[^>]*rel="stylesheet"[^>]*href="([^":]+)"[^>]*>/g, (_, u) => '<style>' + R(u) + '</style>');
h = h.replace(/<script\b[^>]*\bsrc="([^":]+)"[^>]*><\/script>/g, (_, u) => '<script>' + esc(js(u)) + '</script>');
/* la lectura es en texto: las láminas escaneadas pesan 236 MB y van en la versión de computadora */
h = cambia(h, "modo = ls('modo') || 'pg'", "modo = 'tx'");
h = h.replace(/\$\('#l-modo'\)\.onclick = \(\) => \{[^\n]*\};\n/, () => "$('#l-modo').onclick = () => toast('En esta edición los libros se leen como texto. Las páginas con láminas están en la versión de computadora y en el enlace de Claude.');\n"); if (!h.includes('En esta edición los libros')) throw new Error('l-modo');
h = local(h);
const boot = '<script>' + esc(fs.readFileSync(__dirname + '/fzstd.js', 'utf8')) + '</script><script>' + esc(fs.readFileSync(__dirname + '/boot.js', 'utf8')) + '</script><script>window.CIU_CV=' + JSON.stringify(cv) + '</script>';
const i = h.indexOf('<script'), j = h.indexOf('<body'), fin = h.indexOf('>', j) + 1; /* los paquetes van antes del código que los usa */
h = h.slice(0, fin) + '\n<div hidden id="paquetes">' + partes.join('\n') + '</div>\n' + boot + h.slice(fin);
fs.writeFileSync(OUT, h); console.log((h.length / 1e6).toFixed(1) + ' MB', Object.fromEntries(Object.entries(tot).map(([k, v]) => [k, (v / 1e6).toFixed(1)])));
})();
