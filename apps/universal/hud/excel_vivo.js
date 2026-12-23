/* Excel vivo: toma la calculadora Excel original (fórmulas, gráficas, validaciones y fotos intactas) y escribe en sus
   celdas de entrada los datos de la pantalla. Funciona en el navegador y en Node (pruebas). Necesita fflate. */
(function (g) {
'use strict';
const SEL = 'main input, main select, main textarea';
const clave = e => e.id || e.name || (e.dataset.cell ? '@' + e.dataset.cell : JSON.stringify(Object.assign({}, e.dataset)));
/* datos tal como están en la calculadora: {clave: texto o número} */
function leer(win) {
  const o = {}; win.document.querySelectorAll(SEL).forEach(e => {
    if (e.type === 'search' || e.id === 'msearch') return; let v = e.value;
    if (e.tagName === 'SELECT') v = v === '' ? '' : (e.selectedOptions[0] ? e.selectedOptions[0].textContent.trim() : v);
    else if (e.type === 'checkbox') v = e.checked ? 'Sí' : 'No';
    v = String(v == null ? '' : v).trim(); let k = clave(e); while (k in o) k += '+'; o[k] = v; });
  return o;
}
const num = v => { const s = v.replace(/\s/g, ''); if (/^[-+]?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) return +s.replace(/,/g, ''); if (/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(s)) return +s; return null; };
const fecha = v => { const m = v.match(/^(\d{4})-(\d\d)-(\d\d)$/); return m ? Math.round(Date.UTC(+m[1], m[2] - 1, +m[3]) / 864e5) + 25569 : null; };
const X = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');
const b64 = s => { if (g.Buffer) return new Uint8Array(g.Buffer.from(s, 'base64')); const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
/* paq: {z: partes comprimidas, m: {ruta: huella de imagen}, h: ruta de la hoja, c: {clave: celda}}; img: {huella: base64} */
function armar(paq, img, valores, F) {
  F = F || g.fflate; const partes = JSON.parse(F.strFromU8(F.inflateSync(b64(paq.z)))), z = {}; let hoja = partes[paq.h], puestos = 0;
  /* un solo recorrido de la hoja, para que las de miles de celdas salgan rápido */
  const poner = {}; for (const k in paq.c) if (valores[k] !== undefined) poner[paq.c[k]] = valores[k];
  hoja = hoja.replace(/<c r="([A-Z]+\d+)"([^>]*?)(\/>|>[\s\S]*?<\/c>)/g, (t, r, at) => {
    if (!(r in poner)) return t; const v = poner[r], a = `<c r="${r}"${at.replace(/\s+t="[^"]*"/, '').replace(/\s*\/$/, '')}`; if (v === '') return a + '/>'; puestos++;
    const n = paq.t && paq.t.includes(r) ? null : num(v) === null ? fecha(v) : num(v); return n === null ? `${a} t="inlineStr"><is><t xml:space="preserve">${X(v)}</t></is></c>` : `${a}><v>${n}</v></c>`; });
  partes[paq.h] = hoja;
  let w = partes['xl/workbook.xml'].replace(/<calcPr[^>]*?(\/>|>\s*<\/calcPr>)/, ''); const cp = '<calcPr calcId="191029" fullCalcOnLoad="1"/>';
  const sig = w.search(/<(oleSize|customWorkbookViews|pivotCaches|extLst)\b|<\/workbook>/); w = w.slice(0, sig) + cp + w.slice(sig);
  if (paq.a !== undefined) { w = w.replace(/(<workbookView\b[^>]*?)\s+activeTab="\d+"/, '$1').replace(/\s+firstSheet="\d+"/, '').replace(/<workbookView\b/, `<workbookView activeTab="${paq.a}" firstSheet="${Math.max(0, paq.a - 2)}"`);
    for (const p in partes) if (/^xl\/worksheets\/[^/]+\.xml$/.test(p)) { partes[p] = partes[p].replace(/(<sheetView\b[^>]*?)\s+tabSelected="[^"]*"/, '$1'); if (p === paq.h) partes[p] = partes[p].replace(/<sheetView\b/, '<sheetView tabSelected="1"'); } }
  partes['xl/workbook.xml'] = w;
  Object.keys(partes).sort((a, b) => (b === '[Content_Types].xml') - (a === '[Content_Types].xml')).forEach(p => { z[p] = [F.strToU8(partes[p]), {level:6}]; });
  for (const p in paq.m) z[p] = [b64(img[paq.m[p]]), {level:0}];
  return {datos:F.zipSync(z), puestos};
}
const memo = {}; const traer = u => memo[u] || (memo[u] = fetch(u).then(r => { if (!r.ok) throw new Error(u); return r.json(); }).catch(e => { delete memo[u]; throw e; }));
/* desde la app: página y código de la calculadora abierta */
async function generar(k, code, valores) { const p = await traer('xl/' + k + '.json'), q = p[code]; if (!q) throw new Error('sin Excel: ' + code);
  const tit = p['*']; const paq = tit ? Object.assign({}, tit, q) : q; const im = Object.assign({}, ...await Promise.all((paq.i || []).map(n => traer('xl/' + k + '_i' + n + '.json')))); return Object.assign(armar(paq, im, valores), {nombre:paq.f}); }
g.CIU_XL = {leer, armar, generar, traer}; if (typeof module !== 'undefined') module.exports = g.CIU_XL;
})(typeof window !== 'undefined' ? window : globalThis);
