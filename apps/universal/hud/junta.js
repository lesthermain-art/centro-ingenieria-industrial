/* Apartado «Compartir resultados»: vista previa, casos para comparar y reporte ejecutivo para junta directiva.
   Trabaja sobre el informe que arma informe.js; sirve igual para una calculadora (con Excel y sensibilidad) y para un módulo. */
(function () {
'use strict';
const I = window.CIU_INFORME, U = I && I.util, $ = s => document.querySelector(s); if (!U || !$('#p-inf')) return;
const {H, liso, EST, SIN, ls, hoy, cargar, guardar, numero} = U;
const CEL = [53, 195, 243], AZUL = [11, 95, 133], GRIS = [94, 116, 126], TINTA = [16, 32, 40], SUAVE = [232, 246, 252], LINEA = [196, 219, 229], NEGRO = [4, 8, 11];
const SEM = {ok:{f:[218, 243, 225], t:[20, 92, 45]}, mal:{f:[251, 222, 219], t:[150, 28, 20]}, alerta:{f:[253, 240, 211], t:[122, 78, 0]}, nota:{f:[230, 238, 242], t:[61, 82, 92]}};
let A = null; /* lo que está abierto: {inf, vivo, id, valores} */

/* ---------- lectura común ---------- */
const sinEstrella = t => liso(t).replace(/\s*★\s*$/, '').trim(), corto = (t, n) => t.length > n ? t.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : t;
const norma = t => sinEstrella(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
/* un solo resultado lleva la estrella: el que responde la pregunta de la calculadora */
function ordena(inf) {
  const R = inf.resultados || [], m = R.findIndex(r => /★\s*$/.test(r[0])); let k = inf.clave ? R.findIndex(r => sinEstrella(r[0]).startsWith(inf.clave)) : -1; if (k < 0) k = m < 0 ? 0 : m;
  const prin = R.map(r => /★\s*$/.test(r[0])); R.forEach((r, i) => { r[0] = r[0].replace(/\s*★\s*$/, '') + (i === k ? ' ★' : ''); });
  const enVer = R.map(r => { const a = norma(r[0]); return (inf.verificacion || []).some(v => { const b = norma(v[0]); return a.length > 3 && (b.startsWith(a) || a.startsWith(b)); }); });
  const o = R.map((_, i) => i).sort((a, b) => (b === k) - (a === k) || enVer[b] - enVer[a] || prin[b] - prin[a] || a - b); inf.fichas = o.slice(0, 4); return inf;
}
const estadoGlobal = inf => { const V = (inf.verificacion || []).filter(v => v[1]), n = V.length, mal = V.filter(v => v[1] === 'mal').length, al = V.filter(v => v[1] === 'alerta').length;
  if (!n) return null; return mal ? ['mal', `No cumple ${mal} de ${n} criterios`] : al ? ['alerta', `${al} de ${n} criterios por revisar`] : ['ok', n === 1 ? 'Cumple el criterio de verificación' : `Cumple los ${n} criterios`]; };
const hecho = inf => { const r = (inf.resultados || [])[(inf.fichas || [])[0]], e = estadoGlobal(inf); return r ? `${sinEstrella(r[0])}: ${liso(r[2])}${r[3] ? ' ' + liso(r[3]) : ''}.` + (e ? ' ' + e[1] + '.' : '') : 'Complete los datos de la calculadora para ver el resultado.'; };
const casos = () => (A && A.id && ls('casos:' + A.id)) || [];
const deCaso = (c, r) => { const x = (c.resultados || []).find(q => norma(q[0]) === norma(r[0])); return x ? liso(x[2]) : ''; };
const cambio = (a, b) => { const x = numero(a), y = numero(b); return x === null || y === null || x === 0 ? '' : ((y - x) / Math.abs(x) * 100).toFixed(1).replace(/^(?!-)/, '+').replace(/^\+0\.0$|^-0\.0$/, '0.0') + ' %'; };

/* ---------- apartado ---------- */
const equis = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
$('#p-inf').innerHTML = `<div class="jt-cab"><div><h2 id="inf-tt" tabindex="-1">Compartir resultados</h2><p id="jt-sub"></p></div><button class="ib" data-cinf aria-label="Cerrar">${equis}</button></div>
<div class="jt-cuerpo"><div class="jt-izq"><div id="jt-hoja" aria-live="polite"></div>
 <section id="jt-casos"><h3>Comparar casos</h3><p class="nota">Guarde el caso que tiene en pantalla, cambie los datos y vuelva aquí: el reporte y el Excel muestran los dos lado a lado.</p><div id="jt-lista"></div><button class="btn s" id="jt-guardar" type="button">Guardar este caso para comparar</button></section></div>
<form class="jt-form" autocomplete="off"><h3>Qué quiere decirle a la junta</h3>
 <label class="full">Mensaje principal<textarea id="jt-mensaje" maxlength="260"></textarea></label>
 <label class="full">Decisión que se solicita<textarea id="jt-decision" maxlength="260" placeholder="Qué debe aprobar o definir la junta"></textarea></label>
 <fieldset class="full"><legend>Próximos pasos</legend>${[0, 1, 2].map(i => `<div class="jt-paso"><input data-paso="${i}" data-c="0" aria-label="Paso ${i + 1}: acción" placeholder="Acción ${i + 1}" maxlength="70"><input data-paso="${i}" data-c="1" aria-label="Paso ${i + 1}: responsable" placeholder="Responsable" maxlength="32"><input data-paso="${i}" data-c="2" type="date" aria-label="Paso ${i + 1}: fecha"></div>`).join('')}</fieldset>
 <h3>Datos del reporte</h3>
 <label>Proyecto<input id="inf-proyecto" placeholder="Nombre de la obra o estudio"></label><label>Cliente o empresa<input id="inf-cliente" placeholder="Empresa o persona"></label>
 <label class="full">Responsable<input id="inf-responsable" autocomplete="name" placeholder="Quien firma el cálculo"></label>
 <label class="full">Notas del cálculo (opcional)<textarea id="inf-notas" placeholder="Observaciones para el informe de cálculo"></textarea></label></form></div>
<div class="inf-b"><button class="btn" data-sale="junta" type="button">PDF para junta</button><button class="btn" data-sale="xlsx" type="button">Excel</button><button class="btn s" data-sale="compartir" type="button">Compartir</button><button class="btn s" data-sale="pdf" type="button">Cálculo completo</button><button class="btn s" data-sale="txt" type="button">Copiar texto</button></div>`;

const cab = () => { const c = {}; ['proyecto', 'cliente', 'responsable'].forEach(k => { c[k] = $('#inf-' + k).value.trim(); }); ls('cab', c); c.notas = $('#inf-notas').value.trim(); return c; };
const fechaDe = t => t ? t.split('-').reverse().join('/') : '';
const junta = () => { const p = [[], [], []]; document.querySelectorAll('#p-inf [data-paso]').forEach(e => { p[+e.dataset.paso][+e.dataset.c] = e.value.trim(); }); const j = {mensaje:$('#jt-mensaje').value.trim(), decision:$('#jt-decision').value.trim(), pasos:p}; if (A && A.id) ls('junta:' + A.id, j); return j; };
const pasosLlenos = j => (j.pasos || []).filter(p => p.some(Boolean)).map(p => [p[0] || '', p[1] || '', fechaDe(p[2])]);

function hoja() {
  if (!A) return; const inf = A.inf, j = junta(), c = cab(), e = estadoGlobal(inf), K = casos(), R = inf.resultados;
  $('#jt-hoja').innerHTML = `<div class="hoja"><div class="h-cab"><b>${H(inf.titulo)}</b><span>${H([c.proyecto, c.cliente].filter(Boolean).join(' · ') || 'Reporte para junta directiva')}</span></div><p class="h-msj">${H(j.mensaje || hecho(inf))}</p>`
    + (R.length ? `<div class="h-kpi">${inf.fichas.map(i => { const r = R[i]; return `<div><span>${H(corto(sinEstrella(r[0]), 46))}</span><b>${H(liso(r[2]))}${r[3] ? `<small>${H(liso(r[3]))}</small>` : ''}</b>${K.map(k => { const v = deCaso(k, r); return v ? `<small class="h-comp">${H(corto(k.nombre, 18))}: ${H(v)}</small>` : ''; }).join('')}</div>`; }).join('')}</div>` : '')
    + (e ? `<p class="h-est ${e[0]}">${H(e[1])}</p>` : '') + (inf.verificacion || []).slice(0, 4).map(v => `<div class="h-ver"><span>${H(corto(liso(v[0]), 70))}</span><i class="${v[1]}">${H(EST[v[1]] || v[1])}</i></div>`).join('') + (j.decision ? `<p class="h-dec"><b>Decisión que se solicita</b>${H(j.decision)}</p>` : '') + '</div>';
  $('#jt-lista').innerHTML = K.map((k, i) => `<div class="jt-caso"><input data-ncaso="${i}" value="${H(k.nombre)}" aria-label="Nombre del caso guardado ${i + 1}" maxlength="24"><span>${H(k.resumen || '')}</span><button class="ib" type="button" data-qcaso="${i}" aria-label="Quitar ${H(k.nombre)}">${equis}</button></div>`).join('');
  $('#jt-guardar').hidden = K.length >= 2;
}
async function abrir(inf) {
  inf = ordena(Object.assign({datos:[], resultados:[], verificacion:[], pasos:[], tablas:[], formulas:[]}, inf)); const vivo = inf.vivo || null, id = vivo ? vivo.k + '|' + vivo.code : '';
  A = {inf, vivo, id, valores:vivo && vivo.valores || null}; const c = ls('cab') || {}, j = (id && ls('junta:' + id)) || {}, p = $('#p-inf');
  ['proyecto', 'cliente', 'responsable'].forEach(k => { $('#inf-' + k).value = c[k] || ''; }); $('#inf-notas').value = ''; $('#jt-mensaje').value = j.mensaje || ''; $('#jt-mensaje').placeholder = hecho(inf); $('#jt-decision').value = j.decision || '';
  document.querySelectorAll('#p-inf [data-paso]').forEach(e => { e.value = ((j.pasos || [])[+e.dataset.paso] || [])[+e.dataset.c] || ''; });
  const sin = inf.datos.filter(d => d[2] === SIN).length, listo = inf.resultados.length > 0; $('#jt-sub').textContent = inf.titulo + (!listo && sin ? `. Faltan ${sin} de ${inf.datos.length} datos.` : ''); $('#jt-casos').hidden = !vivo || !listo; A.listo = null; $('[data-sale=compartir]').textContent = 'Compartir';
  hoja(); p.classList.add('on'); p.setAttribute('aria-hidden', 'false'); p.scrollTop = 0; setTimeout(() => $('#inf-tt').focus({preventScroll:true}), 60);
  if (vivo) { await excelVivo(); if (!A.valores) A.valores = window.CIU_XL.leer(vivo.win); }
}
const excelVivo = async () => { for (const f of ['vendor/fflate.js', 'motor_hoja.js', 'excel_superior.js', 'excel_vivo.js']) await cargar(f); };
const cerrar = () => { const p = $('#p-inf'); p.classList.remove('on'); p.setAttribute('aria-hidden', 'true'); const b = $('#c-inf'); if (b && !b.hidden) b.focus({preventScroll:true}); };

/* ---------- Excel superior ---------- */
const opciones = (mas) => { const j = junta(), K = casos(), inf = A.inf, k = inf.resultados[inf.fichas[0]]; return Object.assign({titulo:inf.titulo, subtitulo:inf.subtitulo || '', clave:inf.clave || (k ? sinEstrella(k[0]) : ''), fichas:inf.fichas.map(i => sinEstrella(inf.resultados[i][0])), junta:{mensaje:j.mensaje, decision:j.decision, pasos:pasosLlenos(j)}, esc:Object.fromEntries(K.slice(0, 2).map((c, i) => ['BC'[i], {nombre:c.nombre, valores:c.valores}]))}, mas); };
const superior = async mas => { await excelVivo(); if (!A.valores) A.valores = window.CIU_XL.leer(A.vivo.win); await new Promise(r => setTimeout(r, 30)); return window.CIU_XL.generar(A.vivo.k, A.vivo.code, A.valores, Object.assign({fecha:hoy()}, cab()), opciones(mas)); };

/* ---------- PDF ejecutivo: una hoja horizontal para decidir y las siguientes con el respaldo ---------- */
async function pdfJunta(inf, c, j, K, an) {
  await cargar('vendor/jspdf.umd.min.js'); await cargar('vendor/jspdf.plugin.autotable.min.js'); let F = 'helvetica'; try { await cargar('vendor/fuente_pdf.js'); } catch (e) {}
  const doc = new window.jspdf.jsPDF({unit:'pt', format:'letter', orientation:'landscape', compress:true}); if (window.__FUENTE) { doc.addFileToVFS('DV.ttf', window.__FUENTE.r); doc.addFont('DV.ttf', 'DV', 'normal'); doc.addFileToVFS('DVB.ttf', window.__FUENTE.b); doc.addFont('DVB.ttf', 'DV', 'bold'); F = 'DV'; }
  doc.setProperties({title:inf.titulo, subject:'Reporte para junta directiva', author:c.responsable || 'Centro de Ingeniería Industrial'}); if (doc.setLanguage) doc.setLanguage('es');
  const W = 792, M = 36, an0 = W - 2 * M; const T = (t, x, y, z, col, b, o) => { doc.setFont(F, b ? 'bold' : 'normal'); doc.setFontSize(z); doc.setTextColor(...col); doc.text(t, x, y, o); };
  const corta = (t, w, z, b, n) => { doc.setFont(F, b ? 'bold' : 'normal'); doc.setFontSize(z); const L = doc.splitTextToSize(String(t), w); if (L.length > n) { L.length = n; let u = L[n - 1]; while (u && doc.getTextWidth(u + '…') > w) u = u.slice(0, -1); L[n - 1] = u.replace(/\s+$/, '') + '…'; } return L; };
  const cabe = (t, w, z, b) => { doc.setFont(F, b ? 'bold' : 'normal'); doc.setFontSize(z); while (z > 9 && doc.getTextWidth(t) > w) doc.setFontSize(--z); return z; };
  const reactor = (x, y, r) => { doc.setDrawColor(...CEL); doc.setLineWidth(1); doc.circle(x, y, r, 'S'); doc.setLineWidth(r * .24); const k = r * .68; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .1, b = a + Math.PI / 4 - .2; let q = a; const P = []; for (let n = 0; n <= 6; n++) P.push([x + k * Math.cos(a + (b - a) * n / 6), y + k * Math.sin(a + (b - a) * n / 6)]); for (let n = 1; n < P.length; n++) doc.line(...P[n - 1], ...P[n]); } doc.setFillColor(222, 247, 255); doc.circle(x, y, r * .3, 'F'); };
  const banda = (t, s) => { doc.setFillColor(...NEGRO); doc.rect(0, 0, W, 72, 'F'); doc.setFillColor(...CEL); doc.rect(0, 72, W, 2, 'F'); reactor(M + 20, 36, 20); const z = cabe(t, 440, 18, true); T(corta(t, 440, z, true, 2), M + 54, s ? 31 : 40, z, [255, 255, 255], true); if (s) T(corta(s, 440, 9, false, 1), M + 54, 52, 9, [165, 233, 255]);
    [[c.proyecto, 'Proyecto'], [c.cliente, 'Cliente'], [c.responsable, 'Responsable'], [hoy(), 'Fecha']].filter(x => x[0]).forEach(([v, n], i, L) => { const y = 36 - (L.length - 1) * 6.5 + i * 13 + 3; T(n, W - M - 170, y, 7.5, [140, 160, 170]); T(corta(v, 112, 8.5, false, 1), W - M, y, 8.5, [255, 255, 255], false, {align:'right'}); }); };
  const caja = (x, y, w, h, f, l) => { doc.setLineWidth(.6); if (l) doc.setDrawColor(...l); if (f) doc.setFillColor(...f); doc.rect(x, y, w, h, f && l ? 'FD' : f ? 'F' : 'S'); }; const rot = (t, x, y) => T(t, x, y, 10.5, AZUL, true);
  const icono = (e, x, y) => { const q = SEM[e] || SEM.nota; doc.setDrawColor(...q.t); doc.setFillColor(...q.t); doc.setLineWidth(1.4); if (e === 'ok') { doc.line(x - 3, y, x - .8, y + 2.6); doc.line(x - .8, y + 2.6, x + 3.4, y - 3); } else if (e === 'mal') { doc.line(x - 2.8, y - 2.8, x + 2.8, y + 2.8); doc.line(x + 2.8, y - 2.8, x - 2.8, y + 2.8); } else if (e === 'alerta') doc.triangle(x, y - 3.6, x - 3.8, y + 3, x + 3.8, y + 3, 'F'); else doc.circle(x, y, 2.2, 'F'); };
  /* hoja 1 */
  banda(inf.titulo, inf.subtitulo || ''); let y = 98; const msj = corta(j.mensaje || hecho(inf), an0, 14, true, 3); T(msj, M, y, 14, TINTA, true); y += (msj.length - 1) * 16.1 + 14;
  const R = inf.resultados, fi = inf.fichas.map(i => R[i]), n = fi.length; if (n) { const w = (an0 - (n - 1) * 10) / n, h = K.length ? 60 + 12 * K.length : 62; fi.forEach((r, i) => { const x = M + i * (w + 10); caja(x, y, w, h, SUAVE); doc.setFillColor(...CEL); doc.rect(x, y, i ? 1.5 : 4, h, 'F'); T(corta(sinEstrella(r[0]), w - 22, 8.5, false, 2), x + 12, y + 14, 8.5, GRIS); const v = liso(r[2]), u = liso(r[3]), z = cabe(v, w - 24 - (u ? Math.min(60, u.length * 5) : 0), 23, true); T(v, x + 12, y + 47, z, AZUL, true); const a = doc.getTextWidth(v); if (u) T(corta(u, Math.max(20, w - a - 26), 9, false, 1), x + 16 + a, y + 47, 9, GRIS);
      K.forEach((k, q) => { const b = deCaso(k, r); if (b) T(corta(`${k.nombre}: ${b}` + (cambio(v, b) ? ` (${cambio(v, b)})` : ''), w - 22, 8, false, 1), x + 12, y + 61 + q * 12, 8, TINTA); }); }); y += h + 14; }
  /* gráficas: la de la calculadora y la sensibilidad o la comparación */
  const G = [], alto = Math.max(140, 424 - y); if ((inf.graficas || []).length) G.push(['Gráfica del caso', (x, y0, w, h) => { const g = inf.graficas[0], e = Math.min(w / g.w, h / g.h); doc.addImage(g.src, 'JPEG', x + (w - g.w * e) / 2, y0 + (h - g.h * e) / 2, g.w * e, g.h * e); }]);
  const to = an && an.tornado.filter(t => Math.max(Math.abs(t[1]), Math.abs(t[2])) >= .0005).slice(0, 7); if (to && to.length) G.push([`Qué dato mueve más: ${an.titulo}`, (x, y0, w, h) => { const mx = Math.max(...to.map(t => Math.max(Math.abs(t[1]), Math.abs(t[2])))), lw = w * .42, cx = x + lw + (w - lw) / 2, md = (w - lw) / 2 - 34, ah = Math.min(24, (h - 26) / to.length); doc.setDrawColor(...LINEA); doc.setLineWidth(.8); to.forEach((t, i) => { const yy = y0 + i * ah; const L = corta(t[0], lw - 8, 8, false, ah > 21 ? 2 : 1); T(L, x + lw - 6, yy + ah / 2 + 3 - (L.length - 1) * 4.6, 8, TINTA, false, {align:'right'}); [[t[1], GRIS], [t[2], [15, 110, 153]]].sort((a, b) => Math.abs(b[0]) - Math.abs(a[0])).forEach(([v, col]) => { const l = Math.abs(v) / mx * md; doc.setFillColor(...col); if (l > .3) doc.rect(v < 0 ? cx - l : cx, yy + 3, l, ah - 6, 'F'); });
        const izq = Math.min(t[1], t[2], 0), der = Math.max(t[1], t[2], 0), p = v => { const s = (Math.abs(v) * 100).toFixed(1); return (s === '0.0' ? '' : v > 0 ? '+' : '−') + s + ' %'; }; if (izq < 0) T(p(izq), cx - Math.abs(izq) / mx * md - 3, yy + ah / 2 + 2.5, 7, TINTA, false, {align:'right'}); if (der > 0) T(p(der), cx + der / mx * md + 3, yy + ah / 2 + 2.5, 7, TINTA); });
      doc.setDrawColor(...GRIS); doc.line(cx, y0, cx, y0 + ah * to.length); const ly = y0 + h - 6; doc.setFillColor(15, 110, 153); doc.rect(x + 4, ly - 6, 8, 8, 'F'); T('Si el dato sube 10 %', x + 16, ly + 1, 7.5, GRIS); doc.setFillColor(...GRIS); doc.rect(x + 112, ly - 6, 8, 8, 'F'); T('Si el dato baja 10 %', x + 124, ly + 1, 7.5, GRIS); }]);
  else if (K.length && fi.length && numero(fi[0][2]) !== null) G.push([`Comparación: ${sinEstrella(fi[0][0])}`, (x, y0, w, h) => { const D = [['Caso actual', numero(liso(fi[0][2]))]].concat(K.map(k => [k.nombre, numero(deCaso(k, fi[0]))])).filter(d => d[1] !== null), mx = Math.max(...D.map(d => Math.abs(d[1]))) || 1, ah = Math.min(40, h / D.length); D.forEach((d, i) => { const yy = y0 + i * ah; T(corta(d[0], 96, 9, false, 1), x + 4, yy + ah / 2 + 3, 9, TINTA); doc.setFillColor(...(i ? GRIS : [15, 110, 153])); const l = Math.abs(d[1]) / mx * (w - 190); doc.rect(x + 104, yy + 6, Math.max(1, l), ah - 12, 'F'); T(String(d[1]), x + 110 + l, yy + ah / 2 + 3, 9, TINTA, true); }); }]);
  if (!G.length && R.length > n) G.push(['Otros resultados', (x, y0, w, h) => { const o = R.filter(r => !fi.includes(r)).slice(0, Math.floor(h / 17) * 2), m = Math.ceil(o.length / 2), cw = w / 2 - 10; o.forEach((r, i) => { const X = x + (i >= m ? cw + 20 : 0), Y = y0 + (i % m) * 17 + 10; T(corta(sinEstrella(r[0]), cw * .62, 8.5, false, 1), X, Y, 8.5, TINTA); T(corta(liso(r[2]) + ' ' + liso(r[3]), cw * .36, 8.5, true, 1), X + cw, Y, 8.5, AZUL, true, {align:'right'}); doc.setDrawColor(...LINEA); doc.setLineWidth(.4); doc.line(X, Y + 5, X + cw, Y + 5); }); }]);
  if (G.length) { const w = (an0 - (G.length - 1) * 18) / G.length; G.forEach(([t, f], i) => { const x = M + i * (w + 18); rot(corta(t, w, 10.5, true, 1), x, y + 8); f(x, y + 16, w, alto - 18); }); y += alto + 14; }
  /* verificación, decisión y próximos pasos */
  const w2 = (an0 - 18) / 2, x2 = M + w2 + 18, V = (inf.verificacion || []).slice().sort((a, b) => 'mal,alerta,ok,nota'.indexOf(a[1]) - 'mal,alerta,ok,nota'.indexOf(b[1])), cab_ = Math.floor((576 - y - 14) / 19), P = pasosLlenos(j); let yv = y + 8;
  if (V.length) { rot('Verificación', M, yv); const ver = V.length > cab_ ? cab_ - 1 : V.length; V.slice(0, ver).forEach((v, i) => { const Y = yv + 8 + i * 19, q = SEM[v[1]] || SEM.nota; T(corta(liso(v[0]), w2 - 98, 8.5, false, 1), M, Y + 11, 8.5, TINTA); caja(M + w2 - 90, Y, 90, 16, q.f); icono(v[1], M + w2 - 79, Y + 8); T(EST[v[1]] || v[1], M + w2 - 69, Y + 11, 7.5, q.t, true); }); if (ver < V.length) T(`${V.length - ver} criterios más en el respaldo`, M, yv + 8 + ver * 19 + 11, 8, GRIS); }
  const wd = V.length ? w2 : an0, xd = V.length ? x2 : M; rot('Decisión que se solicita', xd, yv); const de = corta(j.decision, wd - 16, 9.5, false, 3); caja(xd, yv + 8, wd, 40, null, LINEA); if (j.decision) T(de, xd + 8, yv + 21, 9.5, TINTA); const yp = yv + 62; T('Próximo paso', xd, yp, 8, AZUL, true); T('Responsable', xd + wd * .56, yp, 8, AZUL, true); T('Fecha', xd + wd, yp, 8, AZUL, true, {align:'right'}); for (let i = 0; i < 3; i++) { const Y = yp + 14 + i * 16, p = P[i] || []; if (Y > 578) break; if (p[0]) T(corta(p[0], wd * .54, 8.5, false, 1), xd, Y, 8.5, TINTA); if (p[1]) T(corta(p[1], wd * .28, 8.5, false, 1), xd + wd * .56, Y, 8.5, TINTA); if (p[2]) T(p[2], xd + wd, Y, 8.5, TINTA, false, {align:'right'}); doc.setDrawColor(...LINEA); doc.setLineWidth(.6); doc.line(xd, Y + 4, xd + wd, Y + 4); }
  /* respaldo */
  const nk = K.map(k => corto(k.nombre, 18)), st = {font:F, fontSize:8, cellPadding:4, lineColor:LINEA, lineWidth:.4, textColor:TINTA, overflow:'linebreak'}, he = {fillColor:NEGRO, textColor:CEL, fontStyle:'bold', font:F}; let yt = 98; doc.addPage(); banda('Respaldo del cálculo', inf.titulo);
  const tabla = (t, co, fs, o) => { if (!fs.length) return; if (yt > 520) { doc.addPage(); yt = 44; } rot(t, M, yt); doc.autoTable(Object.assign({startY:yt + 7, head:[co], body:fs, margin:{left:M, right:M, top:40, bottom:34}, styles:st, headStyles:he, alternateRowStyles:{fillColor:[246, 251, 253]}, theme:'grid', rowPageBreak:'avoid'}, o)); yt = doc.lastAutoTable.finalY + 22; };
  const de2 = (k, d) => { const x = (k.datos || []).find(q => norma(q[0]) === norma(d[0])); return x ? liso(x[2]) : ''; }, der = {halign:'right'}, cd = {2:Object.assign({fontStyle:'bold'}, der)}; nk.forEach((_, i) => { cd[4 + i] = der; }); const cabDer = o => ({didParseCell:d => { if (d.section === 'head' && (d.column.index === 2 || (d.column.index > 3 && d.column.index < 4 + nk.length))) d.cell.styles.halign = 'right'; if (o) o(d); }});
  tabla('Datos usados', ['Dato', 'Símbolo', 'Caso actual', 'Unidad'].concat(nk), inf.datos.map(d => [liso(d[0]), liso(d[1]), liso(d[2]), liso(d[3])].concat(K.map(k => de2(k, d)))), Object.assign({columnStyles:cd}, cabDer(d => { if (d.section === 'body' && d.column.index > 3 && String(d.cell.raw) !== String(d.row.raw[2])) d.cell.styles.fillColor = SUAVE; })));
  (inf.tablas || []).filter(t => t.entrada).forEach(t => tabla(liso(t.titulo), t.columnas.map(liso), t.filas.map(f => f.map(liso)), t.columnas.length > 9 ? {styles:Object.assign({}, st, {fontSize:Math.max(5.5, 8 - (t.columnas.length - 9) * .3), cellPadding:2.5})} : {}));
  tabla('Resultados', ['Resultado', 'Símbolo', 'Caso actual', 'Unidad'].concat(nk, 'Fórmula'), R.map(r => [sinEstrella(r[0]), liso(r[1]), liso(r[2]), liso(r[3])].concat(K.map(k => { const b = deCaso(k, r); return b && cambio(r[2], b) ? `${b} (${cambio(r[2], b)})` : b; }), liso(r[4]))), Object.assign({columnStyles:Object.assign({0:{cellWidth:170}}, cd)}, cabDer()));
  (inf.tablas || []).filter(t => !t.entrada).forEach(t => tabla(liso(t.titulo || 'Tabla'), (t.columnas || []).map(liso), (t.filas || []).map(f => f.map(liso)), (t.columnas || []).length > 9 ? {styles:Object.assign({}, st, {fontSize:Math.max(5.5, 8 - (t.columnas.length - 9) * .3), cellPadding:2.5})} : {}));
  tabla('Verificación', ['Criterio', 'Estado', 'Condición y referencia'], (inf.verificacion || []).map(v => [liso(v[0]), EST[v[1]] || v[1], liso(v[2]).replace(/^(NO CUMPLE|CUMPLE|REVISAR|NOTA)\s*(·|:|$)\s*/, '')]), {columnStyles:{0:{cellWidth:250}, 1:{cellWidth:80, halign:'center', fontStyle:'bold'}}, didParseCell:d => { if (d.section === 'body' && d.column.index === 1) { const q = SEM[inf.verificacion[d.row.index][1]] || SEM.nota; d.cell.styles.fillColor = q.f; d.cell.styles.textColor = q.t; } }});
  const N = doc.internal.getNumberOfPages(); for (let i = 1; i <= N; i++) { doc.setPage(i); T('Desarrollado por el Ing. Industrial Lesther Carrera · Centro de Ingeniería Industrial', M, 598, 7.5, GRIS); T(`${i} de ${N}`, W - M, 598, 7.5, GRIS, false, {align:'right'}); }
  return doc.output('blob');
}

/* ---------- salidas ---------- */
const TIPO = {pdf:'application/pdf', xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'};
const nombre = (s, e) => (A.inf.titulo || 'Reporte').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 52) + s + '_' + hoy().replace(/\//g, '-') + '.' + e;
const conGraficas = async () => { if (A.vivo && A.vivo.win && !A.inf.graficas && A.inf.resultados.length) try { A.inf.graficas = await I.graficas(A.vivo.win); } catch (e) {} };
async function hacerJunta() { await conGraficas(); let an = null; if (A.vivo && A.inf.resultados.length) try { an = (await superior({soloAnalisis:true})).analisis; } catch (e) {} return pdfJunta(A.inf, cab(), junta(), A.id ? casos().slice(0, 2) : [], an); }
const aviso = (r, bien) => window.CIU_HUB.toast(r === 'ok' ? bien : r === 'no' ? 'Descarga cancelada' : r === 'host' ? 'Esta app no guarda archivos: ábrala en el navegador' : 'No se pudo guardar el archivo');
async function sale(tipo, b) {
  if (!A) return; const t0 = b.textContent; b.disabled = true; b.textContent = 'Preparando…'; let t1 = t0;
  try {
    if (tipo === 'txt') { const t = (junta().mensaje || hecho(A.inf)) + '\n\n' + I.texto(A.inf, cab()); try { await navigator.clipboard.writeText(t); } catch (e) { const a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); document.execCommand('copy'); a.remove(); } window.CIU_HUB.toast('Resultados copiados como texto'); }
    else if (tipo === 'junta') aviso(await guardar(nombre('_Junta', 'pdf'), await hacerJunta()), 'Reporte para junta listo');
    else if (tipo === 'pdf') { await conGraficas(); aviso(await guardar(nombre('_Calculo', 'pdf'), await I.pdf(A.inf, cab())), 'Cálculo completo listo'); }
    else if (tipo === 'xlsx') { if (A.vivo) { const x = await superior(); aviso(await guardar(x.nombre + '_' + hoy().replace(/\//g, '-') + '.xlsx', new Blob([x.datos], {type:TIPO.xlsx})), 'Excel listo. Al abrirlo, toque «Habilitar edición»'); } else aviso(await guardar(nombre('', 'xlsx'), await I.excel(A.inf, cab())), 'Excel listo'); }
    else { /* el teléfono solo deja compartir justo después de tocar: si el PDF tardó, queda listo para el segundo toque */
      const f = A.listo || new File([await hacerJunta()], nombre('_Junta', 'pdf'), {type:TIPO.pdf}), D = {files:[f], title:A.inf.titulo}; if (!(navigator.canShare && navigator.canShare(D))) aviso(await guardar(f.name, f), 'Reporte guardado: compártalo desde sus archivos');
      else try { await navigator.share(D); A.listo = null; } catch (e) { if (e.name === 'NotAllowedError' && !A.listo) { A.listo = f; t1 = 'Compartir ahora'; window.CIU_HUB.toast('El reporte está listo: toque «Compartir ahora»'); } else if (e.name !== 'AbortError') { A.listo = null; aviso(await guardar(f.name, f), 'Reporte guardado: compártalo desde sus archivos'); } } }
  } catch (e) { console.warn('compartir', e); window.CIU_HUB.toast('No se pudo preparar el archivo. Intente otra vez.'); }
  finally { b.disabled = false; b.textContent = t1 === t0 && tipo === 'compartir' ? 'Compartir' : t1; }
}
document.addEventListener('click', e => { const b = e.target.closest('[data-sale]'), q = e.target.closest('[data-qcaso]'); if (b) return sale(b.dataset.sale, b); if (e.target.closest('[data-cinf]')) return cerrar();
  if (q) { const K = casos(); K.splice(+q.dataset.qcaso, 1); ls('casos:' + A.id, K); A.listo = null; hoja(); }
  if (e.target.closest('#jt-guardar')) { if (!A.valores) return; const K = casos(), r = A.inf.resultados[A.inf.fichas[0]]; K.push({nombre:'Caso ' + (K.length && K[0].nombre === 'Caso 1' ? 2 : K.length + 1), valores:A.valores, datos:A.inf.datos, resultados:A.inf.resultados.map(x => [sinEstrella(x[0]), '', x[2]]), resumen:r ? liso(r[2]) + ' ' + liso(r[3]) : ''}); ls('casos:' + A.id, K); A.listo = null; hoja(); window.CIU_HUB.toast('Caso guardado. Cambie los datos y toque «Compartir» otra vez.'); } });
$('#p-inf').addEventListener('input', e => { if (!A) return; A.listo = null; $('[data-sale=compartir]').textContent = 'Compartir'; if (e.target.dataset.ncaso !== undefined) { const K = casos(); K[+e.target.dataset.ncaso].nombre = e.target.value.trim() || 'Caso ' + (+e.target.dataset.ncaso + 1); ls('casos:' + A.id, K); return; } clearTimeout(hoja.t); hoja.t = setTimeout(hoja, 180); });
$('#p-inf').addEventListener('change', e => { if (e.target.dataset.ncaso !== undefined) hoja(); }); $('#p-inf form').addEventListener('submit', e => e.preventDefault());
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#p-inf').classList.contains('on')) { e.stopPropagation(); cerrar(); } }, true);
Object.assign(I, {abrir, pdfJunta, ordena, _sup:superior});
})();
