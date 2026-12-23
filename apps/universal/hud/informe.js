/* Generador de informes de la app universal: cada cálculo (o módulo) a PDF y Excel en negro y dorado.
   Lee la calculadora abierta en el marco (misma procedencia) o recibe el informe armado por un módulo (CIU.informe). */
(function(){
'use strict';
const $ = s => document.querySelector(s);
const H = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tx = e => { if (!e) return ''; const c = e.cloneNode(true); c.querySelectorAll('small,script,style,.sup-star,button').forEach(x => x.remove()); return c.textContent.replace(/[★☆]/g, '').replace(/\s+/g, ' ').trim(); };
const sub = e => { const s = e && e.querySelector('small'); return s ? s.textContent.replace(/\s+/g, ' ').trim() : ''; };
const estadoDe = (t, cls) => { const u = (t || '').toUpperCase() + ' ' + (cls || '');
  if (/NO CUMPLE|NO SE CUMPLE|FUERA|EXCEDE|INSUFICIENTE|\bbad\b|\bno\b|RIESGO ALTO|✗|✖/.test(u)) return 'mal';
  if (/REVISAR|ALERTA|LÍMITE|LIMITE|PRECAUCI|\bwa\b|\bwarn/.test(u)) return 'alerta';
  if (/CUMPLE|OK|ACEPTA|ADECUAD|✓|✔|\bok\b|SUFICIENTE|BIEN/.test(u)) return 'ok';
  return ''; };

/* ---------- lectura de una calculadora ---------- */
function extraer(win, meta){
  const D = win.document, m = D.getElementById('main') || D.querySelector('main') || D.body;
  const inf = {titulo:meta.titulo, subtitulo:meta.subtitulo, datos:[], resultados:[], verificacion:[], pasos:[], tablas:[], formulas:[]};
  const W = win;
  // 1) motor común (libros 4 a 19): datos estructurados con fórmulas
  const formulas = c => (c.forms || []).forEach(f => { const p = Array.isArray(f) ? f : [f, '']; if (p[0]) inf.formulas.push([plano(p[0]), plano(p[1])]); });
  const pasosDe = () => D.querySelectorAll('#sup-pasos > ol > li').forEach(li => inf.pasos.push(li.innerText.replace(/\n+/g, ' · ').replace(/\s+/g, ' ').trim()));
  // 1a) calculadoras con matrices (investigación de operaciones y planeación): datos sueltos, matrices y tablas de solución
  const cm = W.BYCODE && W.BYCODE[(win.location.hash || '#').replace(/^#\/?/, '')];
  if (cm && cm.kind === 'mx' && typeof W.mxInputs === 'function') {
    const st = W.mxState(cm), I = W.mxInputs(cm); let R = null; if (I.miss === 0) { try { R = W.KER[cm.code](I); } catch (e) {} }
    inf.titulo = cm.code + ' · ' + cm.name; inf.subtitulo = [cm.area_t, cm.tema_t].filter(Boolean).join(' · ') || meta.subtitulo; inf.para = cm.para || ''; inf.base = cm.base || '';
    const s = v => v === null || v === undefined || v === '' ? '' : String(v);
    cm.lay.forEach(L => {
      if (L.k === 'in') inf.datos.push([L.l, '', s(st.s[L.v]) || SIN, L.u && L.u !== '—' ? L.u : '']);
      else if (L.k === 'grid') { const nr = L.nrow ? (I.s[L.nrow] || 0) : L.nr, nc = L.ncol ? (I.s[L.ncol] || 0) : L.nc, G = st.g[L.id] || [], X = st.gx[L.id] || [], CN = st.cn[L.id] || [], RN = st.rn[L.id] || [], ex = L.extra || [], filas = [];
        const cab = j => { const e = D.getElementById('ch_' + L.id + '_' + j); return s(CN[j]) || (e && e.textContent.trim()) || (L.cl || [])[j] || String(j + 1); };
        const fil = i => { const e = D.getElementById('rh_' + L.id + '_' + i); return s(RN[i]) || (e && e.textContent.trim()) || (L.rl || [])[i] || String(i + 1); };
        for (let i = 0; i < nr; i++) { const f = [plano(fil(i))]; for (let j = 0; j < nc; j++) f.push(s((G[i] || [])[j]) || SIN); ex.forEach((e, q) => f.push(s((X[q] || [])[i]) || SIN)); filas.push(f); }
        const cols = [plano(L.rname || '')]; for (let j = 0; j < nc; j++) cols.push(plano(cab(j))); ex.forEach(e => cols.push(plano(e.l)));
        if (filas.length) inf.tablas.push({titulo:plano(L.t), columnas:cols, filas, entrada:true}); }
      else if (R && L.k === 'out') { const v = R.outs[L.key]; if (v !== '' && v != null) inf.resultados.push([L.l + (L.main ? ' ★' : ''), '', L.txt ? String(v) : W.mxFmt(v, L.d), L.u && L.u !== '—' ? L.u : '', L.fx || '']); }
      else if (R && L.k === 'tab') { const T = R.tabs[L.key]; if (T) inf.tablas.push({titulo:plano(L.t), columnas:[plano(L.corner || '')].concat((T.cols || L.cols).map(plano)), filas:T.data.map((f, i) => [plano(T.rows[i])].concat(f.map(v => typeof v === 'number' && !L.txt ? W.mxFmt(v, L.d) : s(v))))}); }
      else if (R && L.k === 'chk') { const t = String(R.checks[L.key] || ''); if (t) inf.verificacion.push([L.l, estadoDe(t) || 'alerta', t + (L.c ? ' · ' + L.c : '')]); }
    });
    formulas(cm); pasosDe(); return inf;
  }
  if (W.DATA && W.BYCODE && W.STATE && typeof W.runCalc === 'function') {
    const k = (win.location.hash || '#').replace(/^#\/?/, ''), c = W.BYCODE[k];
    if (c) {
      const st = W.STATE[c.code] || {raw:{}, units:{}}, raw = {};
      c.inputs.forEach(it => { raw[it.v] = st.raw[it.v] === undefined ? '' : st.raw[it.v]; });
      let r = null; try { r = W.runCalc(c, raw, st.units || {}); } catch (e) {}
      const fmt = (v, d) => typeof v === 'number' ? (typeof W.fmt === 'function' ? (() => { try { return W.fmt(v, d); } catch (e) { return String(v); } })() : String(Math.round(v * 1e6) / 1e6)) : String(v);
      inf.titulo = c.code + ' · ' + c.name; inf.subtitulo = [c.area_t, c.tema_t].filter(Boolean).join(' · ') || meta.subtitulo;
      inf.para = c.para || ''; inf.base = c.base || '';
      c.inputs.forEach(it => { const v = raw[it.v] === '' || raw[it.v] == null ? SIN : raw[it.v];
        const u = it.units ? it.units[(st.units && st.units[it.v]) || 0][0] : (it.u && it.u !== '—' ? it.u : '');
        inf.datos.push([it.l, it.sym || it.v, String(v), u]); });
      if (r && !(r.missing > 0)) {
        c.calc.slice().sort((a, b) => a.o - b.o).forEach(it => { const v = r.vals[it.v]; if (v === '' || v === undefined) return;
          inf.resultados.push([it.l + (it.res ? ' ★' : ''), it.sym || it.v, it.txt ? String(v) : fmt(v, it.d), it.u && it.u !== '—' ? it.u : '', it.f || '']); });
        (c.checks || []).forEach((ch, i) => { const t = r.checks[i] || ''; if (!t) return; inf.verificacion.push([ch.l, estadoDe(t) || 'alerta', t + (ch.c ? ' · ' + ch.c : '')]); });
      }
      formulas(c); pasosDe(); return inf;
    }
  }
  // 2) páginas propias (libros 1, 2, 3 y Suite Titán): lectura del formulario y de las tarjetas de resultado
  const h = m.querySelector('h1, .card-h h1, h2'); if (h && tx(h)) inf.titulo = (meta.codigo ? meta.codigo + ' · ' : '') + tx(h).replace(/^[A-Z]{1,3}[-.][\d.]+\s*/, '').replace(/^[IVX]+\.[\d.]+\s*/, '');
  const vis = e => e.offsetParent !== null || (e.getClientRects && e.getClientRects().length > 0);
  const fila = e => e.closest('.in') || e.closest('.irow, .row, tr, .campo, .fld, .field, .igrp, label') || e.parentElement;
  const tit = h => { const c = h.cloneNode(true), p = c.firstElementChild; if (p && p.textContent.trim().length < 3) p.remove(); return tx(c).replace(/^[−–—+\d\s]+/, ''); };
  const enTabla = new Set(), val = e => e.tagName === 'SELECT' ? (e.value === '' ? '' : (e.selectedOptions[0] || {}).textContent || '') : e.value;
  m.querySelectorAll('table').forEach(t => { if (!vis(t) || t.closest('#sup-prob, .card.res')) return; const fs = [...t.rows].filter(f => f.querySelectorAll('input, select').length > 1); if (!fs.length) return;
    const th = [...t.querySelectorAll('thead th')].map(tx); fs.forEach(f => f.querySelectorAll('input, select').forEach(e => enTabla.add(e)));
    const filas = fs.filter(f => [...f.querySelectorAll('input, select')].some(e => val(e) !== '')).map(f => [...f.cells].map(c => { const e = [...c.querySelectorAll('input, select')]; return e.length ? e.map(val).map(v => v.trim()).join(' ') : tx(c); }));
    const cj = t.closest('.card, section, .panel'), h = cj && cj.querySelector('.ph, h2, h3, .sec-t, .card-t, summary');
    if (filas.length) inf.tablas.push({titulo:(h && tit(h)) || 'Datos de la tabla', columnas:th.length ? th : filas[0].map((_, i) => String(i + 1)), filas, entrada:true}); });
  m.querySelectorAll('input:not([type=search]):not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=file]), select, textarea').forEach(e => {
    if (e.closest('#sup-prob, .sup-fab, nav, aside, .card.res') || !vis(e) || enTabla.has(e)) return;
    let v = e.tagName === 'SELECT' ? (e.value === '' ? '' : (e.selectedOptions[0] ? e.selectedOptions[0].textContent.trim() : e.value)) : e.value;
    if (v === '' || v == null) v = SIN;
    const f = fila(e); if (e.tagName === 'SELECT' && f && f.querySelector('input') && e.closest('.u, .u0, .un, .unit, .ufix')) return; // selector de unidad
    let lb = (e.labels && e.labels[0]) ? tx(e.labels[0]) : '';
    if (!lb && f) lb = tx(f.querySelector('.lab, label, th, .l, .t'));
    if (!lb && f && f.tagName === 'TR') lb = tx(f.cells[0]);
    if (!lb) lb = e.getAttribute('aria-label') || e.title || e.placeholder || '';
    const sym = f ? tx(f.querySelector('.sym')) : '';
    let u = ''; if (f) { const ue = f.querySelector('.u, .u0, .un, .unit, .ufix'); if (ue) { const s = ue.tagName === 'SELECT' ? ue : ue.querySelector('select'); u = s ? ((s.selectedOptions[0] || {}).textContent || '') : tx(ue); } }
    inf.datos.push([lb, sym, String(v), u === '—' ? '' : u.trim()]);
  });
  const vistos = new Set();
  // tabla de resultados con criterio y semáforo por fila (Libro 1)
  m.querySelectorAll('.card.res tbody tr').forEach(row => { if (!vis(row)) return; vistos.add(row);
    const c = row.cells, ve = row.querySelector('.v'); if (!ve || c.length < 4) return;
    const un = tx(row.querySelector('.un')); let v = tx(ve); if (!v || v === '—') return;
    if (un && v.endsWith(un)) v = v.slice(0, -un.length).trim();
    const lb = tx(c[1]), sym = tx(c[0]);
    inf.resultados.push([lb + (row.classList.contains('key') ? ' ★' : ''), sym, v, un, tx(row.querySelector('td.fx'))]);
    const pill = row.querySelector('.pill'); if (pill && tx(pill)) inf.verificacion.push([lb + (tx(row.querySelector('.cr')) ? ' (' + tx(row.querySelector('.cr')) + ')' : ''), estadoDe(tx(pill), pill.className) || 'alerta', tx(pill)]);
  });
  m.querySelectorAll('.orow, .res:not(.card), .rcard, .res-row, .r-row, td.out, .kres').forEach(n => {
    const row = n.matches('td') ? n.closest('tr') : n; if (!row || vistos.has(row) || !vis(row) || row.closest('.card.res')) return; vistos.add(row);
    const ve = n.matches('td') ? n : row.querySelector('.v, .val, .k-v, .num'); if (!ve) return;
    const vs = ve.cloneNode(true); vs.querySelectorAll('small').forEach(x => x.remove());
    const v = vs.textContent.replace(/\s+/g, ' ').trim(); if (!v || v === '—' || v === '-') return;
    let lb = tx(row.querySelector('.lab, .k-l, .t, th, .key')); if (!lb && row.tagName === 'TR') lb = tx(row.cells[0]);
    let u = tx(row.querySelector('.u, .un, .unit')) || sub(ve);
    const fx = tx(row.querySelector('.hf, .hand, .fx, .fxs, .f'));
    if (!lb && row.querySelector('input, select')) return; // columnas calculadas de una tabla de datos: ya salen con la tabla
    inf.resultados.push([lb, tx(row.querySelector('.sym')), v, u === '—' ? '' : u, fx]);
  });
  m.querySelectorAll('.chk').forEach(ch => { if (!vis(ch)) return;
    const p = ch.querySelector('.pill, .state') || ch.querySelector('b'), t = p ? tx(p) : ''; if (!t || t === '—' || t === '-') return;
    const b = ch.querySelector('b'), cc = tx(ch.querySelector('.cc'));
    let lb = tx(ch.querySelector('.lab')) || (b && b !== p ? tx(b) : '') || cc || tx(ch.querySelector('.cm'));
    if (!lb) { const k = ch.cloneNode(true); const q = k.querySelector(p.className ? '.' + p.className.trim().split(/\s+/)[0] : 'b') || k.querySelector('b'); if (q) q.remove(); lb = tx(k); }
    const ref = [tx(ch.querySelector('.cond')), cc !== lb ? cc : '', tx(ch.querySelector('.cm')) !== lb ? tx(ch.querySelector('.cm')) : ''].filter(Boolean).join(' · ');
    inf.verificacion.push([lb, estadoDe(t, ch.className + ' ' + p.className) || 'alerta', t + (ref ? ' · ' + ref : '')]);
  });
  const ps = D.querySelectorAll('#sup-pasos > ol > li'); if (ps.length) ps.forEach(li => inf.pasos.push(li.innerText.replace(/\n+/g, ' · ').replace(/\s+/g, ' ').trim()));
  else m.querySelectorAll('.steps .step').forEach(s => { if (vis(s)) inf.pasos.push(tx(s)); });
  // fórmulas y propósito, tal como los muestra la página
  const bloque = re => { const h = [...m.querySelectorAll('.ph, .sec-t, h2, h3, h4, summary, .t')].find(e => vis(e) && re.test(tx(e).replace(/^[−–—+·\d\s]+/, ''))); if (!h) return null; const c = h.closest('.panel, details, section, .card'); if (!c) return null;
    const t = c.innerText.split('\n').map(q => q.replace(/\s+/g, ' ').trim()).filter(Boolean), th = h.innerText.split('\n').map(q => q.replace(/\s+/g, ' ').trim()).filter(Boolean); return t.slice(t[0] === th[0] ? th.length : 0); };
  if (!inf.para) { const p = bloque(/^(para qué sirve|cuándo us|ficha técnica)/i); if (p && p.length) inf.para = p.filter(q => !/^(cuándo|dónde|base del cálculo|qué resuelve)/i.test(q)).slice(0, 4).join(' ').slice(0, 900); else { const l = m.querySelector('.lead, .desc, .sub, .intro'); if (l && vis(l)) inf.para = tx(l); } }
  const fm = bloque(/^f[óo]rmulas/i); if (fm) for (const q of fm.slice(0, 40)) { if (/=/.test(q) && q.length < 260 || !inf.formulas.length) inf.formulas.push([q, '']); else { const u = inf.formulas[inf.formulas.length - 1]; u[1] = (u[1] ? u[1] + ' ' : '') + q; } }
  inf.formulas = inf.formulas.filter(f => /[=≤≥]/.test(f[0]));
  if (!inf.resultados.length) { const r = m.querySelector('#res, .results, .resultados, #out, .outs'); if (r) r.innerText.split('\n').map(s => s.trim()).filter(Boolean).slice(0, 60).forEach(s => inf.resultados.push([s, '', '', '', ''])); }
  return inf;
}

/* ---------- librerías (archivos propios: funcionan también sin internet) ---------- */
const cargadas = {};
const cargar = src => cargadas[src] || (cargadas[src] = new Promise((ok, mal) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { delete cargadas[src]; mal(new Error(src)); }; document.head.appendChild(s); }));

/* ---------- guardar el archivo ---------- */
let dl = null; try { const c = window.claude; if (c && c.use) c.use('downloads').then(x => { dl = x; }).catch(() => {}); } catch (e) {}
async function guardar(nombre, datos){
  if (dl) { try { await dl.save({filename:nombre, data:datos}); return 'ok'; } catch (e) { if (e && e.code === 'declined') return 'no'; if (e && e.code === 'host_unavailable') return 'host'; } }
  try { const b = datos instanceof Blob ? datos : new Blob([datos]); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nombre; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); return 'ok'; } catch (e) { return 'error'; }
}

const ls = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem('ciu:inf:' + k) || 'null'); localStorage.setItem('ciu:inf:' + k, JSON.stringify(v)); } catch (e) { return null; } };
const nombreArchivo = (inf, ext) => (inf.titulo || 'Informe').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 60) + '_' + hoy().replace(/\//g, '-') + '.' + ext;
const hoy = () => { const d = new Date(); return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear(); };
const plano = h => { const d = document.createElement('div'); d.innerHTML = String(h == null ? '' : h); return d.textContent.replace(/\s+/g, ' ').trim(); };
const SIN = 'Sin dato';
const EST = {ok:'CUMPLE', mal:'NO CUMPLE', alerta:'REVISAR', '':'—'};
const numero = v => { const s = String(v).trim().replace(/\s/g, ''); if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) return +s.replace(/,/g, ''); if (/^-?\d+(\.\d+)?$/.test(s)) return +s; return null; };

/* ---------- PDF ---------- */
async function pdf(inf, cab){
  await cargar('vendor/jspdf.umd.min.js'); await cargar('vendor/jspdf.plugin.autotable.min.js');
  let fuente = 'helvetica'; try { await cargar('vendor/fuente_pdf.js'); } catch (e) {}
  const {jsPDF} = window.jspdf; const doc = new jsPDF({unit:'pt', format:'letter'});
  if (window.__FUENTE) { doc.addFileToVFS('DV.ttf', window.__FUENTE.r); doc.addFont('DV.ttf', 'DV', 'normal'); doc.addFileToVFS('DVB.ttf', window.__FUENTE.b); doc.addFont('DVB.ttf', 'DV', 'bold'); fuente = 'DV'; }
  const W = doc.internal.pageSize.getWidth(), M = 40, ORO = [217, 180, 90], NEG = [12, 12, 12];
  doc.setFillColor(...NEG); doc.rect(0, 0, W, 96, 'F'); doc.setFillColor(...ORO); doc.rect(0, 96, W, 3, 'F');
  doc.setFont(fuente, 'bold'); doc.setTextColor(...ORO); doc.setFontSize(9); doc.text('CENTRO DE INGENIERÍA INDUSTRIAL · INFORME DE CÁLCULO', M, 28);
  doc.setTextColor(255, 255, 255); doc.setFontSize(16); doc.text(doc.splitTextToSize(inf.titulo || 'Informe', W - 2 * M).slice(0, 2), M, 52);
  doc.setFont(fuente, 'normal'); doc.setFontSize(9); doc.setTextColor(210, 198, 170); doc.text(doc.splitTextToSize(inf.subtitulo || '', W - 2 * M)[0] || '', M, 84);
  const meta = [['Proyecto', cab.proyecto], ['Cliente', cab.cliente], ['Responsable', cab.responsable], ['Fecha', hoy()]].filter(x => x[1]);
  let y = 112;
  const est = {font:fuente, fontSize:9, cellPadding:5, lineColor:[220, 210, 185], lineWidth:.5, textColor:[26, 26, 26], overflow:'linebreak'};
  const head = {fillColor:NEG, textColor:ORO, fontStyle:'bold', font:fuente};
  const tabla = (titulo, columnas, filas, extra) => { if (!filas.length) return;
    if (y > 700) { doc.addPage(); y = 50; }
    doc.setFont(fuente, 'bold'); doc.setFontSize(11); doc.setTextColor(140, 104, 32); const lt = doc.splitTextToSize(titulo.toUpperCase(), W - 2 * M); doc.text(lt, M, y + 10); y += 16 + (lt.length - 1) * 13;
    doc.autoTable(Object.assign({startY:y, head:[columnas], body:filas, margin:{left:M, right:M}, styles:est, headStyles:head, alternateRowStyles:{fillColor:[251, 248, 241]}, theme:'grid'}, extra || {}));
    y = doc.lastAutoTable.finalY + 18; };
  if (meta.length) tabla('Datos del informe', ['Campo', 'Detalle'], meta, {columnStyles:{0:{cellWidth:110, fontStyle:'bold'}}});
  if (inf.para) { doc.setFont(fuente, 'normal'); doc.setFontSize(9); doc.setTextColor(60, 60, 60); const l = doc.splitTextToSize('Para qué sirve: ' + inf.para, W - 2 * M); doc.text(l, M, y); y += l.length * 12 + 10; }
  if (inf.base) { doc.setFont(fuente, 'normal'); doc.setFontSize(9); doc.setTextColor(60, 60, 60); const l = doc.splitTextToSize('Base teórica: ' + inf.base, W - 2 * M); doc.text(l, M, y); y += l.length * 12 + 10; }
  tabla('Datos de entrada', ['Dato', 'Símbolo', 'Valor', 'Unidad'], inf.datos, {columnStyles:{0:{cellWidth:250}, 2:{halign:'right'}}, didParseCell: d => { if (d.section === 'body' && d.column.index === 2 && d.cell.raw === SIN) d.cell.styles.textColor = [165, 120, 40]; }});
  const anchas = t => { const n = (t.columnas || []).length; return n > 7 ? {styles:Object.assign({}, est, {fontSize:Math.max(5.5, 9 - (n - 6) * .35), cellPadding:2.5})} : {}; };
  (inf.tablas || []).filter(t => t.entrada).forEach(t => tabla(t.titulo, t.columnas, t.filas, anchas(t)));
  tabla('Resultados', ['Resultado', 'Símbolo', 'Valor', 'Unidad', 'Fórmula'], inf.resultados, {columnStyles:{0:{cellWidth:150}, 2:{halign:'right', fontStyle:'bold'}, 4:{cellWidth:170, textColor:[90, 80, 60]}}});
  tabla('Verificación (semáforo)', ['Criterio', 'Estado', 'Detalle'], inf.verificacion.map(v => [v[0], EST[v[1]] || v[1], v[2]]), {columnStyles:{1:{cellWidth:78, halign:'center', fontStyle:'bold'}},
    didParseCell: d => { if (d.section === 'body' && d.column.index === 1) { const e = inf.verificacion[d.row.index][1]; d.cell.styles.fillColor = e === 'ok' ? [205, 236, 212] : e === 'mal' ? [248, 207, 203] : [252, 232, 190]; } }});
  (inf.tablas || []).filter(t => !t.entrada).forEach(t => tabla(t.titulo || 'Tabla', t.columnas || [], t.filas || [], anchas(t)));
  if ((inf.formulas || []).length) tabla('Fórmulas del tema', ['Fórmula', 'Donde'], inf.formulas, {columnStyles:{0:{cellWidth:inf.formulas.some(f => f[1]) ? 250 : 532, fontStyle:'bold'}}});
  tabla('Solución paso a paso', ['#', 'Paso'], inf.pasos.map((p, i) => [i + 1, p]), {columnStyles:{0:{cellWidth:26, halign:'center'}}});
  if (cab.notas) tabla('Notas', ['Observaciones'], [[cab.notas]]);
  const n = doc.internal.getNumberOfPages();
  for (let i = 1; i <= n; i++) { doc.setPage(i); doc.setFont(fuente, 'normal'); doc.setFontSize(8); doc.setTextColor(120, 110, 90);
    doc.text('Desarrollado por el Ing. Industrial Lesther Carrera · Centro de Ingeniería Industrial', M, 772); doc.text('Página ' + i + ' de ' + n, W - M, 772, {align:'right'}); }
  return doc.output('blob');
}

/* ---------- Excel ---------- */
async function excel(inf, cab){
  await cargar('vendor/exceljs.min.js');
  const wb = new window.ExcelJS.Workbook(); wb.creator = 'Ing. Industrial Lesther Carrera'; wb.created = new Date();
  const ws = wb.addWorksheet('Informe', {views:[{showGridLines:false}], pageSetup:{paperSize:1, orientation:'portrait', fitToPage:true, fitToWidth:1, fitToHeight:0, margins:{left:.5, right:.5, top:.6, bottom:.6, header:.3, footer:.3}}, headerFooter:{oddFooter:'&LIng. Industrial Lesther Carrera&RPágina &P de &N'}});
  ws.columns = [{width:46}, {width:12}, {width:18}, {width:14}, {width:52}];
  const NEG = 'FF0C0C0C', ORO = 'FFD9B45A', CREMA = 'FFFBF8F1', LIN = {style:'thin', color:{argb:'FFDCD2B9'}};
  const borde = c => { c.border = {top:LIN, bottom:LIN, left:LIN, right:LIN}; };
  let r = 1;
  const banda = (txt, size, color, fill, h) => { ws.mergeCells(r, 1, r, 5); const c = ws.getCell(r, 1); c.value = txt; c.font = {name:'Calibri', size, bold:true, color:{argb:color}}; c.fill = {type:'pattern', pattern:'solid', fgColor:{argb:fill}}; c.alignment = {vertical:'middle', wrapText:true, indent:1}; ws.getRow(r).height = h; r++; };
  banda('CENTRO DE INGENIERÍA INDUSTRIAL · INFORME DE CÁLCULO', 9, ORO, NEG, 20);
  banda(inf.titulo || 'Informe', 16, 'FFFFFFFF', NEG, Math.max(30, Math.ceil((inf.titulo || '').length / 60) * 22));
  banda(inf.subtitulo || '', 10, 'FFD2C6AA', NEG, 20);
  ws.mergeCells(r, 1, r, 5); ws.getCell(r, 1).fill = {type:'pattern', pattern:'solid', fgColor:{argb:ORO}}; ws.getRow(r).height = 4; r += 2;
  const seccion = (t, cols) => { ws.mergeCells(r, 1, r, 5); const c = ws.getCell(r, 1); c.value = t.toUpperCase(); c.font = {bold:true, size:11, color:{argb:'FF8C6820'}}; ws.getRow(r).height = 20; r++;
    if (cols) { cols.forEach((x, i) => { const c = ws.getCell(r, i + 1); c.value = x; c.font = {bold:true, color:{argb:ORO}}; c.fill = {type:'pattern', pattern:'solid', fgColor:{argb:NEG}}; c.alignment = {vertical:'middle', horizontal:i === 2 && x === 'Valor' ? 'right' : 'left', wrapText:true}; borde(c); }); ws.getRow(r).height = 20; r++; } };
  const filaT = (vals, opt) => { let max = 1; vals.forEach((v, i) => { const c = ws.getCell(r, i + 1); const n = i === 2 ? numero(v) : null; c.value = n != null ? n : (v == null ? '' : v);
      c.alignment = {vertical:'top', wrapText:true, horizontal:i === 2 ? 'right' : 'left'}; c.font = {size:10, bold:!!(opt && opt.bold && i === 2)}; if (r % 2) c.fill = {type:'pattern', pattern:'solid', fgColor:{argb:CREMA}}; borde(c);
      const w = ws.getColumn(i + 1).width || 12; max = Math.max(max, Math.ceil(String(v == null ? '' : v).length / (w * 1.05))); });
    ws.getRow(r).height = Math.max(18, max * 14); r++; return r - 1; };
  const meta = [['Proyecto', cab.proyecto], ['Cliente', cab.cliente], ['Responsable', cab.responsable], ['Fecha', hoy()]].filter(x => x[1]);
  if (meta.length) { seccion('Datos del informe'); meta.forEach(([a, b]) => { ws.getCell(r, 1).value = a; ws.getCell(r, 1).font = {bold:true}; ws.mergeCells(r, 2, r, 5); ws.getCell(r, 2).value = b; [1, 2].forEach(i => borde(ws.getCell(r, i))); r++; }); r++; }
  if (inf.para) { ws.mergeCells(r, 1, r, 5); const c = ws.getCell(r, 1); c.value = 'Para qué sirve: ' + inf.para; c.alignment = {wrapText:true, vertical:'top'}; c.font = {italic:true, size:10, color:{argb:'FF555555'}}; ws.getRow(r).height = Math.max(18, Math.ceil(inf.para.length / 130) * 14); r += 2; }
  if (inf.base) { ws.mergeCells(r, 1, r, 5); const c = ws.getCell(r, 1); c.value = 'Base teórica: ' + inf.base; c.alignment = {wrapText:true, vertical:'top'}; c.font = {italic:true, size:10, color:{argb:'FF555555'}}; ws.getRow(r).height = Math.max(18, Math.ceil(inf.base.length / 130) * 14); r += 2; }
  if (inf.datos.length) { seccion('Datos de entrada', ['Dato', 'Símbolo', 'Valor', 'Unidad', '']); inf.datos.forEach(d => filaT(d.concat(''))); r++; }
  if (inf.resultados.length) { seccion('Resultados', ['Resultado', 'Símbolo', 'Valor', 'Unidad', 'Fórmula']); inf.resultados.forEach(d => filaT(d, {bold:true})); r++; }
  if (inf.verificacion.length) { seccion('Verificación (semáforo)', ['Criterio', 'Estado', 'Detalle', '', '']);
    inf.verificacion.forEach(v => { ws.mergeCells(r, 3, r, 5); const row = r; ws.getCell(row, 1).value = v[0]; const e = ws.getCell(row, 2); e.value = EST[v[1]] || v[1]; ws.getCell(row, 3).value = v[2];
      e.font = {bold:true, color:{argb:v[1] === 'ok' ? 'FF1E7B34' : v[1] === 'mal' ? 'FFC62828' : 'FFB26A00'}}; e.fill = {type:'pattern', pattern:'solid', fgColor:{argb:v[1] === 'ok' ? 'FFCDECD4' : v[1] === 'mal' ? 'FFF8CFCB' : 'FFFCE8BE'}}; e.alignment = {horizontal:'center', vertical:'middle'};
      [1, 2, 3].forEach(i => { borde(ws.getCell(row, i)); ws.getCell(row, i).alignment = Object.assign({wrapText:true, vertical:'top'}, i === 2 ? {horizontal:'center'} : {}); });
      ws.getRow(row).height = Math.max(18, Math.ceil(String(v[2]).length / 80) * 14, Math.ceil(String(v[0]).length / 46) * 14); r++; }); r++; }
  (inf.tablas || []).forEach(t => { const cols = (t.columnas || []).slice(0, 5); seccion(t.titulo || 'Tabla', cols.concat(Array(5 - cols.length).fill(''))); (t.filas || []).forEach(f => filaT(f.slice(0, 5).concat(Array(Math.max(0, 5 - f.length)).fill('')))); r++; });
  if (inf.pasos.length) { seccion('Solución paso a paso'); inf.pasos.forEach((p, i) => { ws.mergeCells(r, 1, r, 5); const c = ws.getCell(r, 1); c.value = (i + 1) + '. ' + p; c.alignment = {wrapText:true, vertical:'top'}; c.font = {size:10}; borde(c); ws.getRow(r).height = Math.max(18, Math.ceil(p.length / 130) * 14); r++; }); r++; }
  if (cab.notas) { seccion('Notas'); ws.mergeCells(r, 1, r, 5); const c = ws.getCell(r, 1); c.value = cab.notas; c.alignment = {wrapText:true, vertical:'top'}; ws.getRow(r).height = Math.max(30, Math.ceil(cab.notas.length / 130) * 14); r++; }
  r++; ws.mergeCells(r, 1, r, 5); ws.getCell(r, 1).value = 'Desarrollado por el Ing. Industrial Lesther Carrera · Centro de Ingeniería Industrial'; ws.getCell(r, 1).font = {size:8, color:{argb:'FF8C8270'}};
  const buf = await wb.xlsx.writeBuffer(); return new Blob([buf]);
}

/* ---------- texto para copiar ---------- */
function texto(inf, cab){
  const L = [inf.titulo, inf.subtitulo, ''];
  [['Proyecto', cab.proyecto], ['Cliente', cab.cliente], ['Responsable', cab.responsable]].forEach(([a, b]) => { if (b) L.push(a + ': ' + b); }); L.push('Fecha: ' + hoy(), '');
  if (inf.datos.length) { L.push('DATOS'); inf.datos.forEach(d => L.push('· ' + d[0] + (d[1] ? ' (' + d[1] + ')' : '') + ' = ' + d[2] + ' ' + d[3])); L.push(''); }
  if (inf.resultados.length) { L.push('RESULTADOS'); inf.resultados.forEach(d => L.push('· ' + d[0] + (d[1] ? ' (' + d[1] + ')' : '') + ' = ' + d[2] + ' ' + d[3] + (d[4] ? '   [' + d[4] + ']' : ''))); L.push(''); }
  if (inf.verificacion.length) { L.push('VERIFICACIÓN'); inf.verificacion.forEach(v => L.push('· ' + v[0] + ': ' + (EST[v[1]] || v[1]) + ' · ' + v[2])); L.push(''); }
  (inf.tablas || []).forEach(t => { L.push((t.titulo || 'Tabla').toUpperCase(), (t.columnas || []).join(' | ')); (t.filas || []).forEach(f => L.push(f.join(' | '))); L.push(''); });
  if (inf.pasos.length) { L.push('PASO A PASO'); inf.pasos.forEach((p, i) => L.push((i + 1) + '. ' + p)); L.push(''); }
  if (cab.notas) L.push('NOTAS', cab.notas, '');
  L.push('Ing. Industrial Lesther Carrera · Centro de Ingeniería Industrial'); return L.join('\n');
}

/* ---------- panel ---------- */
let actual = null;
function abrir(inf){
  actual = Object.assign({datos:[], resultados:[], verificacion:[], pasos:[], tablas:[]}, inf);
  const p = $('#p-inf'), cab = ls('cab') || {};
  ['proyecto', 'cliente', 'responsable'].forEach(k => { $('#inf-' + k).value = cab[k] || ''; }); $('#inf-notas').value = '';
  const n = actual.datos.length, r = actual.resultados.length, sin = actual.datos.filter(d => d[2] === SIN).length;
  $('#p-inf [data-exp=xlsx]').textContent = actual.vivo ? 'Excel con fórmulas' : 'Excel'; $('#p-inf [data-exp=pdf]').textContent = 'Informe PDF';
  $('#inf-tt').textContent = actual.titulo || 'Informe';
  $('#inf-res').innerHTML = (r ? `<p class="nota">${n} datos${sin ? ' (' + sin + ' sin llenar)' : ''} · ${r} resultados · ${actual.verificacion.length} verificaciones · ${actual.pasos.length} pasos</p>` : '<p class="nota" style="color:var(--goldt)">Todavía no hay resultados. Puede descargar así o completar los datos y volver a tocar Informe.</p>')
    + (actual.resultados.slice(0, 6).map(x => `<div class="inf-r"><span>${H(x[0])}</span><b>${H(x[2])} ${H(x[3])}</b></div>`).join(''))
    + actual.verificacion.slice(0, 4).map(v => `<div class="inf-r"><span>${H(v[0])}</span><i class="sem ${v[1]}">${H(EST[v[1]] || v[1])}</i></div>`).join('');
  p.classList.add('on'); p.setAttribute('aria-hidden', 'false'); setTimeout(() => $('#inf-proyecto').focus({preventScroll:true}), 60);
}
const cabecera = () => { const c = {}; ['proyecto', 'cliente', 'responsable'].forEach(k => { c[k] = $('#inf-' + k).value.trim(); }); ls('cab', c); c.notas = $('#inf-notas').value.trim(); return c; };
async function exportar(tipo, btn){
  if (!actual) return; const cab = cabecera(); const t0 = btn.textContent; btn.disabled = true; btn.textContent = 'Preparando…';
  try {
    if (tipo === 'txt') { const t = texto(actual, cab); try { await navigator.clipboard.writeText(t); window.CIU_HUB.toast('Informe copiado como texto'); } catch (e) { const a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); window.CIU_HUB.toast('Informe copiado como texto'); } catch (e2) { window.CIU_HUB.toast('No se pudo copiar'); } a.remove(); } return; }
    let nombre = nombreArchivo(actual, tipo === 'pdf' ? 'pdf' : 'xlsx'), data;
    if (tipo === 'pdf') data = await pdf(actual, cab);
    else if (actual.vivo) { await cargar('vendor/fflate.js'); await cargar('excel_vivo.js'); const x = await window.CIU_XL.generar(actual.vivo.k, actual.vivo.code, window.CIU_XL.leer(actual.vivo.win));
      data = new Blob([x.datos], {type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}); nombre = x.nombre + '_' + hoy().replace(/\//g, '-') + '.xlsx'; }
    else data = await excel(actual, cab);
    const r = await guardar(nombre, data);
    window.CIU_HUB.toast(r === 'ok' ? (tipo === 'pdf' ? 'PDF listo' : (actual.vivo ? 'Excel listo. Al abrirlo, toque «Habilitar edición»' : 'Excel listo')) : r === 'no' ? 'Descarga cancelada' : r === 'host' ? 'Esta app no guarda archivos: ábrala en el navegador' : 'No se pudo guardar el archivo');
  } catch (e) { window.CIU_HUB.toast('No se pudo preparar el archivo'); }
  finally { btn.disabled = false; btn.textContent = t0; }
}
window.CIU_INFORME = {extraer, abrir, pdf, excel, texto};
document.addEventListener('click', e => { const b = e.target.closest('[data-exp]'); if (b) exportar(b.dataset.exp, b); if (e.target.closest('[data-cinf]')) { $('#p-inf').classList.remove('on'); $('#p-inf').setAttribute('aria-hidden', 'true'); } });
})();
