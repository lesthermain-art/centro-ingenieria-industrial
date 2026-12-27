/* Armazón: menú, controles, resultados, diseños guardados, informe y Excel. Cada simulador se registra con SIM({...}). */
const SIMS = [], SIM = s => SIMS.push(s);
const $ = (s, r = document) => r.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const ICO = { atras: '<path d="M15 5l-7 7 7 7"/>', pdf: '<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h6"/>', xls: '<path d="M4 4h16v16H4zM4 10h16M10 4v16"/>', des: '<path d="M9 7H4V2M4.5 7a9 9 0 1 1-1.4 6"/>', gua: '<path d="M6 3h12v18l-6-5-6 5z"/>', rei: '<path d="M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5"/>' };
const ico = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICO[k]}</svg>`;
const AREAS = ['Estructuras', 'Fluidos', 'Producción', 'Control'];
const APP = {
  s: null, v: null, h: null, vis: null, hist: [], dis: [], dl: null, db: null, col: null,
  valores(s) { return Object.fromEntries(s.campos.filter(c => c.k).map(c => [c.k, c.v])); },
  lee(k, d) { try { return JSON.parse(localStorage.getItem('simuladores.' + k)) ?? d; } catch (e) { return d; } }, pon(k, x) { try { localStorage.setItem('simuladores.' + k, JSON.stringify(x)); } catch (e) { } },
  limpios(s, x) { const v = APP.valores(s); if (x) for (const c of s.campos) if (c.k && x[c.k] !== undefined) { if (c.op) { if (c.op.some(o => (Array.isArray(o) ? o[0] : o) === x[c.k])) v[c.k] = x[c.k]; else if (c.dep) v[c.k] = x[c.k]; } else if (isFinite(+x[c.k]) && x[c.k] !== null && x[c.k] !== '') v[c.k] = Math.min(c.max, Math.max(c.min, +x[c.k])); } if (s.extra) v._ = x && x._ ? structuredClone(x._) : s.extra(); return v; },
  toast(t) { let e = $('.toast'); if (e) e.remove(); e = document.createElement('div'); e.className = 'toast'; e.setAttribute('role', 'status'); e.textContent = t; document.body.append(e); setTimeout(() => e.remove(), 3200); },

  /* ---- inicio ---- */
  inicio() {
    APP.cierra(); document.title = 'Simuladores de ingeniería'; const n = SIMS.length, A = $('#app'), pol = (r, a) => [r * Math.sin(a), -r * Math.cos(a)].map(x => x.toFixed(1)).join(' ');
    const g = 2 * Math.PI / n, bob = SIMS.map((s, i) => { const a = i * g - g / 2 + .035, b = i * g + g / 2 - .035, [cx, cy] = [Math.sin(i * g) * 222, -Math.cos(i * g) * 222]; return `<g class="bob" data-s="${s.id}" role="button" tabindex="0" aria-label="${esc(s.n)}"><path class="f" d="M${pol(284, a)}A284 284 0 0 1 ${pol(284, b)}L${pol(160, b - .02)}A160 160 0 0 0 ${pol(160, a + .02)}Z"/><g class="di" transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)}) scale(1.42) translate(-24 -24)">${s.ico}</g></g>`; }).join('');
    const ray = (r, k, l) => Array.from({ length: k }, (_, i) => `<path d="M${pol(r, i * 6.2832 / k)}L${pol(r + l, i * 6.2832 / k)}"/>`).join('');
    A.innerHTML = `<main class="inicio"><section class="hero"><div><h1>Simuladores de ingeniería</h1><p>Mueve los datos y mira cómo responde el diseño al instante. Cada simulador entrega su informe en PDF y su Excel con las fórmulas.</p><div class="elige" aria-live="polite"></div></div>
<svg class="reactor" viewBox="-310 -310 620 620"><defs><radialGradient id="nu"><stop offset="0" stop-color="#fff"/><stop offset=".28" stop-color="#c9f2ff"/><stop offset=".62" stop-color="#35c3f3"/><stop offset="1" stop-color="#062634"/></radialGradient><radialGradient id="ha"><stop offset=".3" stop-color="#35c3f3" stop-opacity=".42"/><stop offset="1" stop-color="#35c3f3" stop-opacity="0"/></radialGradient></defs><circle r="305" fill="url(#ha)"/><g fill="none" stroke="#35c3f3"><circle r="300" stroke-width="2"/><g class="gira" stroke-opacity=".55">${ray(290, 90, 6)}</g><circle r="150" stroke-width="5" stroke-opacity=".8"/><g class="gira r" stroke-width="3" stroke-opacity=".7">${ray(118, 36, 22)}</g><circle r="110" stroke-opacity=".6"/></g>${bob}<circle r="86" fill="url(#nu)"/><path d="M0-62L54 31H-54Z" fill="none" stroke="#fff" stroke-width="7" stroke-linejoin="round" opacity=".85"/></svg></section>
<div class="areas">${AREAS.map(a => { const l = SIMS.filter(s => s.area === a); return l.length ? `<h2>${a}</h2><div class="lista">${l.map(s => `<button data-s="${s.id}"><svg class="ic" viewBox="0 0 48 48" aria-hidden="true">${s.ico}</svg><span><b>${esc(s.n)}</b><span>${esc(s.d)}</span></span></button>`).join('')}</div>` : ''; }).join('')}
<p class="nota">Los simuladores abren con valores guía para que se vean trabajando; cámbialos por los de tu proyecto. Los resultados son de prediseño: el diseño final de una obra lo revisa y firma un ingeniero colegiado con sus estudios de suelo y planos.</p></div></main>`;
    const marca = id => { const s = SIMS.find(s => s.id === id); document.querySelectorAll('.bob').forEach(b => b.classList.toggle('on', b.dataset.s === id)); $('.elige').innerHTML = `<b>${esc(s.n)}</b><span>${esc(s.d)}</span><button class="cta" data-s="${id}">Abrir simulador</button>`; };
    marca(APP.ult || SIMS[0].id);
    A.onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return; if (b.matches('.bob') && !b.classList.contains('on')) marca(b.dataset.s); else APP.va(b.dataset.s); };
    A.onkeydown = e => { const b = e.target.closest('.bob'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); APP.va(b.dataset.s); } }; A.onpointerover = e => { const b = e.pointerType === 'mouse' && e.target.closest('.bob'); if (b) marca(b.dataset.s); };
  },
  va(id) { if (location.hash === '#' + id) APP.ruta(); else location.hash = id; },
  ruta() { const s = SIMS.find(s => '#' + s.id === location.hash); s ? APP.abre(s) : APP.inicio(); },
  cierra() { cancelAnimationFrame(APP.raf); if (APP.vis && APP.vis.fin) APP.vis.fin(); APP.vis = null; APP.s = null; const A = $('#app'); A.onclick = A.onkeydown = A.onpointerover = A.oninput = A.onchange = null; },

  /* ---- simulador ---- */
  abre(s, inicial) {
    APP.cierra(); APP.s = s; APP.ult = s.id; APP.hist = []; document.title = s.n; APP.v = APP.limpios(s, inicial || APP.lee('v.' + s.id)); APP.vista = (s.vistas || [])[0];
    const A = $('#app'), V = s.vistas || [], AC = s.acciones || [];
    A.innerHTML = `<header class="barra"><button class="ib" data-a="inicio" aria-label="Volver al menú">${ico('atras')}</button><h1>${esc(s.n)}</h1><button class="ib" data-a="deshacer" title="Deshacer" aria-label="Deshacer">${ico('des')}</button><button class="ib" data-a="guardar" title="Guardar este diseño" aria-label="Guardar diseño">${ico('gua')}<span>Guardar</span></button><button class="ib" data-a="pdf" aria-label="Informe PDF">${ico('pdf')}<span>Informe</span></button><button class="ib" data-a="xls" aria-label="Excel">${ico('xls')}<span>Excel</span></button></header>
<div class="sim${s.alto ? ' alto' : ''}"><section class="esc">${V.length || AC.length ? `<div class="vistas">${AC.map(a => `<button class="accion" data-ac="${a[0]}">${a[1]}</button>`).join('')}${V.length > 1 ? V.map(x => `<button data-vi="${esc(x)}" aria-pressed="${x === APP.vista}">${esc(x)}</button>`).join('') : ''}</div>` : ''}<div class="lienzo"></div><div class="claves"></div></section>
<div class="pest" role="tablist"><button role="tab" data-p="datos" aria-selected="true">Datos</button><button role="tab" data-p="resu" aria-selected="false">Resultados</button><button role="tab" data-p="teo" aria-selected="false">Teoría</button></div>
<section class="panel datos act"></section><section class="panel resu"></section></div>`;
    APP.campos(); const api = APP.api = { pon: (k, x, fin) => APP.cambia(k, x, 'api', fin), refresca: APP.calcula, v: () => APP.v, h: () => APP.h, marca: () => APP.marca(), vista: () => APP.vista, claves: APP.claves, resultados: APP.resultados };
    if (matchMedia('(min-width:1181px)').matches) $('.datos').insertAdjacentHTML('beforebegin', ''); $('.sim').insertBefore($('.datos'), $('.esc')); if (matchMedia('(max-width:820px)').matches) $('.sim').append($('.datos'), $('.resu'));
    APP.vis = s.monta($('.lienzo'), api); APP.calcula(); APP.bucle();
    A.onclick = APP.clic; A.oninput = e => { const t = e.target, k = t.dataset.k; if (!k) return; const c = s.campos.find(c => c.k === k); if (c.op) return; const x = t.value === '' ? NaN : +t.value, mal = !(x >= c.min && x <= c.max); if (t.type === 'number') t.parentNode.classList.toggle('mal', mal); if (!mal) APP.cambia(k, x, t); };
    A.onchange = e => { const t = e.target, k = t.dataset.k; if (!k) return; const c = s.campos.find(c => c.k === k); if (c.op) { APP.marca(); APP.v[k] = t.value; if (c.al) c.al(APP.v); APP.campos(); APP.calcula(); } else { t.parentNode.classList.remove('mal'); APP.sinc(k); APP.grupo = null; } };
  },
  bucle() { let t0 = 0; const f = t => { if (!APP.vis) return; const dt = Math.min(.05, (t - t0) / 1000 || 0); t0 = t; if (APP.vis.anima && !document.hidden) APP.vis.anima(dt); APP.raf = requestAnimationFrame(f); }; APP.raf = requestAnimationFrame(f); },
  campos() {
    const s = APP.s, ab = new Set([...document.querySelectorAll('.datos details')].filter(d => d.open).map(d => d.dataset.g)), pr = !document.querySelector('.datos details'); let o = '', n = 0, ab1 = false;
    for (const c of s.campos) {
      if (c.g) { if (ab1) o += '</details>'; o += `<details class="gr" data-g="${esc(c.g)}" ${(pr ? n < (s.abiertos ?? 2) : ab.has(c.g)) ? 'open' : ''}><summary>${esc(c.g)}</summary>`; ab1 = true; n++; continue; }
      if (c.si && !c.si(APP.v)) continue; const v = APP.v[c.k], id = 'c_' + c.k;
      o += `<div class="campo"><label for="${id}"><span>${esc(c.l)}</span><button class="q" type="button" tabindex="-1" aria-label="Qué es este dato">?</button></label>`;
      if (c.op) o += `<select id="${id}" data-k="${c.k}">${(c.dep ? c.dep(APP.v) : c.op).map(x => { const [k, t] = Array.isArray(x) ? x : [x, x]; return `<option value="${esc(k)}" ${k === v ? 'selected' : ''}>${esc(t)}</option>`; }).join('')}</select>`;
      else o += `<div class="fila"><input type="range" data-k="${c.k}" min="${c.min}" max="${c.max}" step="${c.p}" value="${v}" aria-label="${esc(c.l)}" style="--p:${(v - c.min) / (c.max - c.min) * 100}%"><span class="caja"><input id="${id}" type="number" inputmode="decimal" step="any" data-k="${c.k}" min="${c.min}" max="${c.max}" value="${v}"><i>${esc(c.u || '')}</i></span></div>`;
      o += `<p class="nt">${esc(c.n || '')}${c.op ? '' : ` Guía: ${num(c.v, c.p < .01 ? 3 : c.p < 1 ? 2 : 0)} ${esc(c.u || '')}; admite de ${c.min} a ${c.max}.`}</p></div>`;
    }
    o += ab1 ? '</details>' : ''; const D = $('.datos'); const y = D.scrollTop; D.innerHTML = `${s.auto ? `<div class="botones"><button class="cta" data-a="auto">${esc(s.auto)}</button></div>` : ''}${o}<div class="botones"><button class="cta sec" data-a="rei">Volver a los valores guía</button></div><details class="gr" data-g="gd" ${ab.has('gd') ? 'open' : ''}><summary>Diseños guardados</summary><div class="gdos"></div></details>`; D.scrollTop = y; APP.guardados();
  },
  marca() { APP.hist.push(JSON.stringify(APP.v)); if (APP.hist.length > 60) APP.hist.shift(); },
  cambia(k, x, or, fin) { if (APP.v[k] === x) return; if (APP.grupo !== k) { APP.marca(); APP.grupo = k; } APP.v[k] = x; APP.sinc(k, or); APP.pide(); if (fin) APP.grupo = null; },
  sinc(k, or) { const c = APP.s.campos.find(c => c.k === k); document.querySelectorAll(`[data-k="${k}"]`).forEach(e => { if (e.type === 'range') e.style.setProperty('--p', (APP.v[k] - c.min) / (c.max - c.min) * 100 + '%'); if (e !== or) e.value = c.op ? APP.v[k] : +(+APP.v[k]).toFixed(4); }); },
  pide() { if (APP.pend) return; APP.pend = requestAnimationFrame(() => { APP.pend = 0; if (APP.s) APP.calcula(); }); },
  calcula() {
    const s = APP.s; try { APP.h = s.calc(APP.v); } catch (e) { console.error(e); return; }
    APP.claves(); APP.resultados(); if (APP.vis) APP.vis.pinta(APP.v, APP.h, APP.vista); clearTimeout(APP.tg); APP.tg = setTimeout(() => APP.s === s && APP.pon('v.' + s.id, APP.v), 400); $('[data-a=deshacer]').disabled = !APP.hist.length;
  },
  claves() { const h = APP.h; $('.claves').innerHTML = APP.s.claves.map(k => { const f = h.filas.find(f => f.k === k); const t = f && num(f.v, f.d); return f ? `<div class="${f.cl || ''}"><b${String(t).length + String(f.u || "").length > 8 ? ' class="lg"' : ''}>${esc(t)} <small>${esc(f.u === '–' ? '' : f.u)}</small></b><span>${esc(f.c || f.l)}</span></div>` : ''; }).join(''); },
  resultados() {
    const h = APP.h, s = APP.s, mal = h.sem.filter(x => !x.ok).length, R = $('.resu'), y = R.scrollTop, cer = new Set([...R.querySelectorAll('details:not([open])')].map(d => d.dataset.g));
    let o = h.sem.length ? `<div class="veredicto ${mal ? 'no' : ''}">${mal ? h.sem.length > 1 ? `${mal} de ${h.sem.length} revisiones no cumple${mal > 1 ? 'n' : ''}` : 'No cumple la revisión' : h.sem.length > 1 ? `Cumple las ${h.sem.length} revisiones` : 'Cumple la revisión'}</div>` + h.sem.map(x => `<div class="sem ${x.ok ? x.rt > .95 ? 'al' : '' : 'no'}"><div class="l"><span>${esc(x.l)}</span><span class="e">${x.ok ? '✔ Cumple' : '✖ No cumple'}</span></div><div class="cr">${esc(x.crit)}</div>${x.rt != null && isFinite(x.rt) ? `<div class="uso"><i style="width:${Math.min(100, Math.max(0, x.rt * 100))}%"></i></div>` : ''}</div>`).join('') : '', ab = false;
    for (const f of h.filas) { if (f.g) { if (ab) o += '</details>'; o += `<details class="gr" data-g="${esc(f.g)}" ${cer.has(f.g) ? '' : 'open'}><summary>${esc(f.g)}</summary>`; ab = true; continue; } o += `<div class="res"><div class="l"><span>${esc(f.l)}</span><b class="${typeof f.v === 'string' ? 'tx' : ''}">${esc(num(f.v, f.d))}${f.u && f.u !== '–' ? ` <small>${esc(f.u)}</small>` : ''}</b></div>${f.mano ? `<div class="fm">${esc(f.mano)}</div>` : ''}</div>`; }
    if (ab) o += '</details>'; o += `<details class="gr teo" data-g="t" ${cer.has('t') || (!R.innerHTML && !APP.teo) ? '' : 'open'}><summary>Base teórica</summary>${s.teoria.map(t => t.length < 60 && !/[=.]/.test(t) ? `<h3>${esc(t)}</h3>` : `<p>${esc(t)}</p>`).join('')}</details>`;
    R.innerHTML = o; R.scrollTop = y;
  },
  clic(e) {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset, s = APP.s;
    if (b.className === 'q') { e.preventDefault(); b.closest('.campo').classList.toggle('ver'); return; }
    if (d.vi) { APP.vista = d.vi; document.querySelectorAll('[data-vi]').forEach(x => x.setAttribute('aria-pressed', x === b)); APP.vis.pinta(APP.v, APP.h, APP.vista); }
    else if (d.ac) { APP.vis.accion(d.ac, b); }
    else if (d.p) { document.querySelectorAll('.pest button').forEach(x => x.setAttribute('aria-selected', x === b)); $('.datos').classList.toggle('act', d.p === 'datos'); $('.resu').classList.toggle('act', d.p !== 'datos'); if (d.p === 'teo') { const t = $('.teo'); t.open = true; t.scrollIntoView(); } else if (d.p === 'resu') $('.resu').scrollTop = 0; }
    else if (d.a) ({
      inicio: () => { if (location.hash) location.hash = ''; else APP.inicio(); }, deshacer: () => { const u = APP.hist.pop(); if (u) { APP.v = JSON.parse(u); APP.grupo = null; APP.campos(); APP.calcula(); } },
      rei: () => { APP.marca(); APP.v = APP.limpios(s); APP.campos(); APP.calcula(); APP.toast('Valores guía puestos'); }, auto: () => { APP.marca(); const r = s.disena(APP.v); APP.campos(); APP.calcula(); APP.toast(r); },
      guardar: APP.dialogo, pdf: () => APP.dialogo(0, true), xls: () => APP.baja(APP.nombre() + '.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', ARCH.excel(s, APP.v, APP.h)),
      cargar: () => { APP.marca(); APP.v = APP.limpios(s, APP.dis.find(x => x.id === d.id).v); APP.campos(); APP.calcula(); }, borrar: () => { APP.dis = APP.dis.filter(x => x.id !== d.id); APP.pon('disenos', APP.dis); if (APP.db) APP.db.doc(APP.col + '/' + d.id).delete().catch(() => { }); APP.guardados(); }
    })[d.a]();
  },
  nombre(t) { const f = new Date(); return (APP.s.n + (t ? '_' + t : '')).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '_').slice(0, 60) + `_${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`; },
  dialogo(_, pdf) {
    const D = $('#dlg'), m = APP.lee('meta', {}); D.innerHTML = pdf ? `<form method="dialog"><h2>Informe PDF</h2><label for="d1">Nombre del proyecto</label><input id="d1" maxlength="80" value="${esc(m.proyecto || '')}"><label for="d2">Elaborado por</label><input id="d2" maxlength="80" value="${esc(m.autor || '')}"><button class="cta" value="si">Crear informe</button> <button class="cta sec" value="no">Cancelar</button></form>` : `<form method="dialog"><h2>Guardar este diseño</h2><label for="d1">Nombre</label><input id="d1" maxlength="60" value="Diseño ${APP.dis.filter(x => x.sim === APP.s.id).length + 1}"><button class="cta" value="si">Guardar</button> <button class="cta sec" value="no">Cancelar</button></form>`;
    D.onclose = () => { if (D.returnValue !== 'si') return; if (pdf) { const meta = { proyecto: $('#d1').value.trim(), autor: $('#d2').value.trim() }; APP.pon('meta', meta); meta.fecha = new Date().toLocaleDateString('es-GT', { day: 'numeric', month: 'long', year: 'numeric' }); APP.informe(meta); } else { const x = { id: 'd' + Date.now().toString(36), sim: APP.s.id, n: $('#d1').value.trim() || 'Diseño', v: structuredClone(APP.v), t: Date.now() }; APP.dis.push(x); APP.pon('disenos', APP.dis); if (APP.db) APP.db.doc(APP.col + '/' + x.id).set(x).catch(() => { }); APP.guardados(); $('.gdos').parentNode.open = true; APP.toast('Diseño guardado'); } }; D.returnValue = ''; D.showModal();
  },
  async informe(meta) {
    let im = null; const cv = APP.vis.foto && APP.vis.foto(); if (cv && cv.width) { const k = Math.min(1, 1400 / cv.width), c = document.createElement('canvas'); c.width = cv.width * k; c.height = cv.height * k; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); x.drawImage(cv, 0, 0, c.width, c.height); im = { w: c.width, h: c.height, d: Uint8Array.from(atob(c.toDataURL('image/jpeg', .9).split(',')[1]), q => q.charCodeAt(0)) }; }
    APP.baja(APP.nombre('informe') + '.pdf', 'application/pdf', ARCH.pdf(APP.s, APP.v, APP.h, meta, im));
  },
  async baja(filename, tipo, data) {
    const b = new Blob([data], { type: tipo });
    if (window.claude && claude.use) { APP.dl = APP.dl || await claude.use('downloads'); if (!APP.dl) return APP.toast('Esta vista no permite descargar archivos'); try { await APP.dl.save({ filename, data: b }); } catch (e) { APP.toast('La descarga no se completó'); } return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 9e3); APP.toast('Archivo listo: ' + filename);
  },
  guardados() {
    const s = APP.s, G = $('.gdos'); if (!s || !G) return; const l = APP.dis.filter(x => x.sim === s.id).sort((a, b) => a.t - b.t);
    if (!l.length) { G.innerHTML = '<p class="vacio">Guarda varias opciones con el botón Guardar y aquí se comparan lado a lado.</p>'; return; }
    const hs = l.slice(-4).map(x => { try { return [x, s.calc(APP.limpios(s, x.v))]; } catch (e) { return null; } }).filter(Boolean);
    G.innerHTML = l.map(x => `<div class="dis"><b>${esc(x.n)}</b><button class="ib" data-a="cargar" data-id="${esc(x.id)}">Abrir</button><button class="ib" data-a="borrar" data-id="${esc(x.id)}">Borrar</button></div>`).join('') + (hs.length > 1 ? `<div class="scroll"><table><tr><th>Comparar</th>${hs.map(x => `<th>${esc(x[0].n)}</th>`).join('')}</tr>${(s.compara || s.claves).map(k => { const f = hs[0][1].filas.find(f => f.k === k); return f ? `<tr><td>${esc(f.l)} ${f.u && f.u !== '–' ? `(${esc(f.u)})` : ''}</td>${hs.map(x => { const q = x[1].filas.find(f => f.k === k); return `<td>${q ? esc(num(q.v, q.d)) : ''}</td>`; }).join('')}</tr>` : ''; }).join('')}<tr><td>No cumplen</td>${hs.map(x => `<td>${x[1].sem.filter(q => !q.ok).length}</td>`).join('')}</tr></table></div>` : '');
  },
  async nube() {
    if (!(window.claude && claude.use)) return; claude.use('downloads').then(d => APP.dl = d).catch(() => { });
    try { const [db, us] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !us) return; const id = await us.id(); if (!id) return; APP.col = 'data/users/' + id; const q = await db.collection(APP.col).get(); APP.db = db; const hay = new Set(); q.docs.forEach(d => { const x = d.data(); if (!x || !x.sim || !x.v) return; hay.add(x.id); if (!APP.dis.some(y => y.id === x.id)) APP.dis.push(structuredClone(x)); }); for (const x of APP.dis) if (!hay.has(x.id)) await db.doc(APP.col + '/' + x.id).set(x); APP.pon('disenos', APP.dis); APP.guardados(); } catch (e) { }
  },
  arranca(d) {
    APP.dis = APP.lee('disenos', []); addEventListener('hashchange', APP.ruta); const s = d && SIMS.find(s => s.id === d.sim); if (s && '#' + s.id === location.hash) APP.abre(s, d.v); else APP.ruta(); APP.nube();
    addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key === 'z' && APP.s && !/INPUT/.test(document.activeElement.tagName)) { e.preventDefault(); $('[data-a=deshacer]').click(); } });
  }
};
