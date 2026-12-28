/* Armazón: menú, controles, resultados, diseños guardados, informe y Excel. Cada simulador se registra con SIM({...}). */
const SIMS = [], SIM = s => SIMS.push(s);
const $ = (s, r = document) => r.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const ICO = { fav: '<path d="M12 4l2.4 5 5.6.7-4.1 3.8 1 5.5-4.9-2.7L7.1 19l1-5.5L4 9.7 9.6 9z"/>', atras: '<path d="M15 5l-7 7 7 7"/>', pdf: '<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h6"/>', xls: '<path d="M4 4h16v16H4zM4 10h16M10 4v16"/>', des: '<path d="M9 7H4V2M4.5 7a9 9 0 1 1-1.4 6"/>', gua: '<path d="M6 3h12v18l-6-5-6 5z"/>', rei: '<path d="M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5"/>' };
const ico = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICO[k]}</svg>`;
const AREAS = ['Estructuras', 'Fluidos', 'Producción', 'Control'];
const APP = {
  s: null, v: null, h: null, vis: null, hist: [], dis: [], dl: null, db: null, col: null,
  valores(s) { return Object.fromEntries(s.campos.filter(c => c.k).map(c => [c.k, c.v])); },
  lee(k, d) { try { return JSON.parse(localStorage.getItem('simuladores.' + k)) ?? d; } catch (e) { return d; } }, pon(k, x) { try { localStorage.setItem('simuladores.' + k, JSON.stringify(x)); } catch (e) { } },
  limpios(s, x) { if (s.uni) return APP.limpiosU(s, x); const v = APP.valores(s); if (x) for (const c of s.campos) if (c.k && x[c.k] !== undefined) { if (c.op) { if (c.op.some(o => (Array.isArray(o) ? o[0] : o) === x[c.k])) v[c.k] = x[c.k]; else if (c.dep) v[c.k] = x[c.k]; } else if (isFinite(+x[c.k]) && x[c.k] !== null && x[c.k] !== '') v[c.k] = Math.min(c.max, Math.max(c.min, +x[c.k])); } if (s.extra) v._ = x && x._ ? structuredClone(x._) : s.extra(); return v; },
  limpiosU(s, x) { const v = CALC.valores(s.uni); if (x) for (const c of s.campos) { if (!c.k || !(c.k in x)) continue; const y = x[c.k]; if (c.tabla) { if (Array.isArray(y)) v._t = y.map(f => [...f]); } else if (y === null || y === '') { if (c.q) v[c.k] = ''; } else if (isFinite(+y)) { const n = +y; if (c.op ? n >= 1 && n <= c.op.length : n >= c.min && n <= c.max) v[c.k] = n; } } return v; },
  busca: id => SIMS.find(s => s.id === id) || (m => m && INDICE.c.some(c => c[0] === m[1] && c[1] === m[2]) ? UNI.sim(m[1], m[2]) : null)(/^(l\d\d|u00)-(.+)$/.exec(id)),
  toast(t) { let e = $('.toast'); if (e) e.remove(); e = document.createElement('div'); e.className = 'toast'; e.setAttribute('role', 'status'); e.textContent = t; document.body.append(e); setTimeout(() => e.remove(), 3200); },

  /* ---- navegación ---- */
  va(id) { if (decodeURIComponent(location.hash.slice(1)) === id) APP.ruta(); else location.hash = id; },
  ruta() { const h = decodeURIComponent(location.hash.slice(1)), s = h && APP.busca(h); if (s) return APP.abre(s); const m = /^area-(\w+)$/.exec(h), i = m ? INDICE.areas.findIndex(a => a[0] === m[1]) : -1; if (i >= 0) MENU.area(i); else if (h === 'sistemas') MENU.area(-1); else MENU.inicio(); },
  cierra() { cancelAnimationFrame(APP.raf); if (APP.vis && APP.vis.fin) APP.vis.fin(); APP.vis = null; APP.s = null; MENU.cierra(); const A = $('#app'); A.onclick = A.onkeydown = A.onpointerover = A.oninput = A.onchange = null; },

  /* ---- simulador ---- */
  abre(s, inicial) {
    APP.cierra(); APP.s = s; APP.ult = s.id; { const u = APP.lee('ult', []).filter(x => x !== s.id); u.unshift(s.id); APP.pon('ult', u.slice(0, 12)); } APP.hist = []; document.title = s.n; APP.v = APP.limpios(s, inicial || APP.lee('v.' + s.id)); APP.vista = (s.vistas || [])[0];
    const A = $('#app'), V = s.vistas || [], AC = s.acciones || [];
    A.innerHTML = `<header class="barra"><button class="ib" data-a="inicio" aria-label="Volver al menú">${ico('atras')}</button><h1>${esc(s.n)}</h1>${s.uni ? `<button class="ib" data-a="fav" aria-pressed="${APP.lee('fav', []).includes(s.id)}" title="Favorito" aria-label="Favorito">${ico('fav')}</button>` : ''}<button class="ib" data-a="deshacer" title="Deshacer" aria-label="Deshacer">${ico('des')}</button><button class="ib" data-a="guardar" title="Guardar este diseño" aria-label="Guardar diseño">${ico('gua')}<span>Guardar</span></button><button class="ib" data-a="pdf" aria-label="Informe PDF">${ico('pdf')}<span>Informe</span></button><button class="ib" data-a="xls" aria-label="Excel">${ico('xls')}<span>Excel</span></button></header>
<div class="sim${s.alto ? ' alto' : ''}${s.uni ? ' uni' : ''}"><section class="esc">${V.length || AC.length ? `<div class="vistas">${s.uni ? '' : APP.botAc(AC)}${V.length > 1 ? V.map(x => `<button data-vi="${esc(x)}" aria-pressed="${x === APP.vista}">${esc(x)}</button>`).join('') : ''}${s.uni ? APP.botAc(AC) : ''}</div>` : ''}<div class="lienzo"></div><div class="claves"></div></section>
<div class="pest" role="tablist"><button role="tab" data-p="datos" aria-selected="true">Datos</button><button role="tab" data-p="resu" aria-selected="false">Resultados</button><button role="tab" data-p="teo" aria-selected="false">Teoría</button></div>
<section class="panel datos act"></section><section class="panel resu"></section></div>`;
    APP.campos(); const api = APP.api = { pon: (k, x, fin) => APP.cambia(k, x, 'api', fin), refresca: APP.calcula, v: () => APP.v, h: () => APP.h, marca: () => APP.marca(), vista: () => APP.vista, claves: APP.claves, resultados: APP.resultados };
    if (matchMedia('(min-width:1181px)').matches) $('.datos').insertAdjacentHTML('beforebegin', ''); $('.sim').insertBefore($('.datos'), $('.esc')); if (matchMedia('(max-width:820px)').matches) $('.sim').append($('.datos'), $('.resu'));
    APP.vis = s.monta($('.lienzo'), api); APP.calcula(); APP.bucle();
    A.onclick = APP.clic; A.oninput = e => { const t = e.target, k = t.dataset.k; if (!k) return; if (k === '_t') return APP.tabla(t); const c = s.campos.find(c => c.k === k); if (c.op) return; if (c.q && t.value === '' && t.type === 'number') { t.parentNode.classList.remove('mal'); APP.cambia(k, '', t); return; } const x = t.value === '' ? NaN : +t.value, mal = !(x >= c.min && x <= c.max && (!c.i || Number.isInteger(x))); if (t.type === 'number') t.parentNode.classList.toggle('mal', mal); if (!mal) APP.cambia(k, c.rg && t.type === 'range' ? APP.redondo(c, x) : x, t); };
    A.onchange = e => { const t = e.target, k = t.dataset.k; if (!k) return; if (k === '_t') { APP.grupo = null; return; } const c = s.campos.find(c => c.k === k); if (c.op) { APP.marca(); APP.v[k] = c.num ? +t.value : t.value; if (c.al) c.al(APP.v); APP.campos(); APP.calcula(); } else { t.parentNode.classList.remove('mal'); APP.sinc(k); APP.grupo = null; } };
  },
  botAc: l => l.map(a => `<button class="accion" data-ac="${a[0]}">${a[1]}</button>`).join(''),
  bucle() { let t0 = 0; const f = t => { if (!APP.vis) return; const dt = Math.min(.05, (t - t0) / 1000 || 0); t0 = t; if (APP.vis.anima && !document.hidden) APP.vis.anima(dt); APP.raf = requestAnimationFrame(f); }; APP.raf = requestAnimationFrame(f); },
  campos() {
    const s = APP.s, ab = new Set([...document.querySelectorAll('.datos details')].filter(d => d.open).map(d => d.dataset.g)), pr = !document.querySelector('.datos details'); let o = '', n = 0, ab1 = false;
    for (const c of s.campos) {
      if (c.g) { if (ab1) o += '</details>'; o += `<details class="gr" data-g="${esc(c.g)}" ${(pr ? n < (s.abiertos ?? 2) : ab.has(c.g)) ? 'open' : ''}><summary>${esc(c.g)}</summary>`; ab1 = true; n++; continue; }
      if (c.si && !c.si(APP.v)) continue; if (c.tabla) { o += APP.htmlTabla(c.tabla, APP.v._t); continue; } const v = APP.v[c.k], id = 'c_' + c.k, [ra, rz, rp] = APP.riel(c, v);
      o += `<div class="campo"><label for="${id}"><span>${esc(c.l)}</span><button class="q" type="button" tabindex="-1" aria-label="Qué es este dato">?</button></label>`;
      if (c.op) o += `<select id="${id}" data-k="${c.k}">${(c.dep ? c.dep(APP.v) : c.op).map(x => { const [k, t] = Array.isArray(x) ? x : [x, x]; return `<option value="${esc(k)}" ${k === v ? 'selected' : ''}>${esc(t)}</option>`; }).join('')}</select>`;
      else o += `<div class="fila"><input type="range" data-k="${c.k}" min="${ra}" max="${rz}" step="${c.rg ? 'any' : rp}" value="${v}" aria-label="${esc(c.l)}" style="--p:${Math.max(0, Math.min(100, (v - ra) / (rz - ra) * 100))}%"><span class="caja"><input id="${id}" type="number" inputmode="decimal" step="any" data-k="${c.k}" min="${c.min}" max="${c.max}" value="${v ?? ''}"${String(v).length > 7 ? ' class="xl"' : ''}><i${(c.u || '').length > 6 ? ' class="lg"' : ''}>${esc(/^[–—-]$/.test(c.u || '') ? '' : c.u || '')}</i></span></div>`;
      o += `<p class="nt">${esc(c.n || '')}${c.op ? '' : c.rg ? ` ${c.v === '' || c.v === undefined || c.v === null ? '' : `Guía: ${ESCENARIO.fmt(c.v)} ${esc(c.u || '')}. `}${APP.limites(c)}` : ` Guía: ${num(c.v, c.p < .01 ? 3 : c.p < 1 ? 2 : 0)} ${esc(c.u || '')}; admite de ${c.min} a ${c.max}.`}</p></div>`;
    }
    o += ab1 ? '</details>' : ''; const D = $('.datos'); const y = D.scrollTop; D.innerHTML = `${s.auto ? `<div class="botones"><button class="cta" data-a="auto">${esc(s.auto)}</button></div>` : ''}${o}<div class="botones"><button class="cta sec" data-a="rei">Volver a los valores guía</button></div><details class="gr" data-g="gd" ${ab.has('gd') ? 'open' : ''}><summary>Diseños guardados</summary><div class="gdos"></div></details>`; D.scrollTop = y; APP.guardados();
  },
  /* recorrido del control: fijo en los simuladores de sistema, cercano al valor de trabajo en los demás */
  riel(c, v) { if (!c.rg) return [c.min, c.max, c.p]; const [a, z] = c.rg(typeof v === 'number' ? v : undefined); return [a, z, c.pa(a, z)]; },
  limites: c => { const a = c.min > -1e12, z = c.max < 1e12, F = ESCENARIO.fmt; return (a && z ? `Admite de ${F(c.min)} a ${F(c.max)}.` : a ? `Mínimo ${F(c.min)}.` : z ? `Máximo ${F(c.max)}.` : '') + (c.q ? ' Puede quedar vacío.' : ''); },
  htmlTabla(t, d) { const I = t.col.filter(q => !q.x), n = Math.min(t.n, Math.max(d.length + 2, 4)); const tx = I.map((q, j) => t.f.some(f => typeof f[j] === 'string' && f[j] !== '')); return `<p class="nt ver1">${esc(plano(t.t))}. Las filas vacías no se cuentan.</p><div class="scroll"><table class="ed"><tr><th>#</th>${I.map(q => `<th>${esc(plano(q.l))}</th>`).join('')}</tr>${Array.from({ length: n }, (_, i) => `<tr><td>${i + 1}</td>${I.map((q, j) => `<td><input ${tx[j] ? 'type="text" class="tx"' : 'type="number" inputmode="decimal" step="any"'} data-k="_t" data-i="${i}" data-j="${j}" aria-label="${esc(plano(q.l))} fila ${i + 1}" value="${esc(d[i] && d[i][j] != null ? d[i][j] : '')}"></td>`).join('')}</tr>`).join('')}</table></div>`; },
  tabla(t) { const i = +t.dataset.i, j = +t.dataset.j; if (APP.grupo !== 't' + i + j) { APP.marca(); APP.grupo = 't' + i + j; } const T = APP.v._t; while (T.length <= i) T.push([]); T[i][j] = t.value === '' ? null : t.type === 'text' ? t.value : isFinite(+t.value) ? +t.value : null; APP.pide(); },
  redondo(c, x) { const [a, z, p] = APP.riel(c, APP.v[c.k]); return Math.max(c.min, Math.min(c.max, +(Math.round(x / p) * p).toPrecision(9))); },
  marca() { APP.hist.push(JSON.stringify(APP.v)); if (APP.hist.length > 60) APP.hist.shift(); },
  cambia(k, x, or, fin) { if (APP.v[k] === x) return; if (APP.grupo !== k && APP.grupo !== 'm') { APP.marca(); APP.grupo = k; } APP.v[k] = x; APP.sinc(k, or); APP.pide(); if (fin) APP.grupo = null; },
  sinc(k, or) { const c = APP.s.campos.find(c => c.k === k), v = APP.v[k], [a, z, p] = APP.riel(c, v); document.querySelectorAll(`[data-k="${k}"]`).forEach(e => { if (e.type === 'range') { if (e !== or) { e.min = a; e.max = z; } e.style.setProperty('--p', Math.max(0, Math.min(100, (v - e.min) / (e.max - e.min) * 100)) + '%'); } if (e.type === 'number') e.classList.toggle('xl', String(v).length > 7); if (e !== or) e.value = c.op || v === '' ? v : c.rg ? +(+v).toPrecision(9) : +(+v).toFixed(4); }); },
  pide() { if (APP.pend) return; APP.pend = requestAnimationFrame(() => { APP.pend = 0; if (APP.s) APP.calcula(); }); },
  calcula() {
    const s = APP.s; try { APP.h = s.calc(APP.v); } catch (e) { console.error(e); return; }
    APP.claves(); APP.resultados(); if (APP.vis) APP.vis.pinta(APP.v, APP.h, APP.vista); clearTimeout(APP.tg); APP.tg = setTimeout(() => APP.s === s && APP.pon('v.' + s.id, APP.v), 400); $('[data-a=deshacer]').disabled = !APP.hist.length;
  },
  /* número a la vista: respeta los decimales del cálculo y pasa a cifras significativas cuando es muy chico o muy grande */
  muestra(f) { const x = f.v; if (x === '' || x === null || x === undefined) return '–'; if (typeof x !== 'number' || !APP.s.uni) return num(x, f.d); const a = Math.abs(x); return a >= 1e12 || (a && a < .5 * 10 ** -(f.d ?? 2)) ? ESCENARIO.fmt(x) : num(x, f.d); },
  claves() { const h = APP.h; $('.claves').innerHTML = APP.s.claves.map(k => { const f = h.filas.find(f => f.k === k); const t = f && APP.muestra(f); return f ? `<div class="${f.cl || ''}" title="${esc(f.l)}"><b${String(t).length + String(f.u || "").length > 8 ? ' class="lg"' : ''}>${esc(t)} <small>${esc(/^[–—-]$/.test(f.u || '') ? '' : f.u || '')}</small></b><span>${esc(f.c || f.l)}</span></div>` : ''; }).join(''); },
  semU(h, mal, rev, val) {
    const E = { ok: ['✔ Cumple', ''], re: ['▲ Revisar', 'al'], no: ['✖ No cumple', 'no'], na: ['Nota', 'na'] }; if (!h.sem.length) return ''; const v = !val ? '' : mal ? (val > 1 ? `${mal} de ${val} revisiones no cumple${mal > 1 ? 'n' : ''}` : 'No cumple la revisión') : rev ? (val > 1 ? `${rev} de ${val} por revisar` : 'Por revisar') : val > 1 ? `Cumple las ${val} revisiones` : 'Cumple la revisión';
    return (v ? `<div class="veredicto ${mal ? 'no' : rev ? 'al' : ''}">${v}</div>` : '') + h.sem.map(x => `<div class="sem ${E[x.e][1]}"><div class="l"><span>${esc(x.l)}</span><span class="e">${E[x.e][0]}</span></div>${x.crit ? `<div class="cr">${formulaHTML(x.crit)}</div>` : ''}${x.t && x.t !== x.l ? `<div class="cr">${formulaHTML(x.t)}</div>` : ''}${x.av ? `<div class="cr av">${esc(x.av)}</div>` : ''}</div>`).join('');
  },
  resultados() {
    const h = APP.h, s = APP.s, U = !!s.uni, mal = h.sem.filter(x => U ? x.e === 'no' : !x.ok).length, rev = U ? h.sem.filter(x => x.e === 're').length : 0, val = h.sem.filter(x => x.e !== 'na').length, R = $('.resu'), y = R.scrollTop, cer = new Set([...R.querySelectorAll('details:not([open])')].map(d => d.dataset.g));
    let o = U ? APP.semU(h, mal, rev, val) : h.sem.length ? `<div class="veredicto ${mal ? 'no' : ''}">${mal ? h.sem.length > 1 ? `${mal} de ${h.sem.length} revisiones no cumple${mal > 1 ? 'n' : ''}` : 'No cumple la revisión' : h.sem.length > 1 ? `Cumple las ${h.sem.length} revisiones` : 'Cumple la revisión'}</div>` + h.sem.map(x => `<div class="sem ${x.ok ? x.rt > .95 ? 'al' : '' : 'no'}"><div class="l"><span>${esc(x.l)}</span><span class="e">${x.ok ? '✔ Cumple' : '✖ No cumple'}</span></div><div class="cr">${esc(x.crit)}</div>${x.rt != null && isFinite(x.rt) ? `<div class="uso"><i style="width:${Math.min(100, Math.max(0, x.rt * 100))}%"></i></div>` : ''}</div>`).join('') : '', ab = false;
    for (const f of h.filas) { if (f.g) { if (ab) o += '</details>'; o += `<details class="gr" data-g="${esc(f.g)}" ${cer.has(f.g) ? '' : 'open'}><summary>${esc(f.g)}</summary>`; ab = true; continue; } o += `<div class="res"><div class="l"><span>${esc(f.l)}</span><b class="${typeof f.v === 'string' ? 'tx' : ''}">${esc(APP.muestra(f))}${f.u && !/^[–—-]$/.test(f.u) ? ` <small>${esc(f.u)}</small>` : ''}</b></div>${f.mano ? `<div class="fm">${U ? formulaHTML(f.mano) : esc(f.mano)}</div>` : ''}</div>`; }
    if (ab) o += '</details>'; o += `<details class="gr teo" data-g="t" ${cer.has('t') || (!R.innerHTML && !APP.teo) ? '' : 'open'}><summary>Base teórica</summary>${s.teoria.map(t => t.length < 60 && !/[=.]/.test(t) ? `<h3>${esc(t)}</h3>` : `<p>${U ? formulaHTML(t) : esc(t)}</p>`).join('')}${U ? MENU.enlaces(s) : ''}</details>`;
    R.innerHTML = o; R.scrollTop = y;
  },
  clic(e) {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset, s = APP.s;
    if (b.className === 'q') { e.preventDefault(); b.closest('.campo').classList.toggle('ver'); return; }
    if (d.vi) { APP.vista = d.vi; b.scrollIntoView({ block: 'nearest', inline: 'center' }); document.querySelectorAll('[data-vi]').forEach(x => x.setAttribute('aria-pressed', x === b)); APP.vis.pinta(APP.v, APP.h, APP.vista); }
    else if (d.ac) { APP.vis.accion(d.ac, b); }
    else if (d.p) { document.querySelectorAll('.pest button').forEach(x => x.setAttribute('aria-selected', x === b)); $('.datos').classList.toggle('act', d.p === 'datos'); $('.resu').classList.toggle('act', d.p !== 'datos'); if (d.p === 'teo') { const t = $('.teo'); t.open = true; t.scrollIntoView(); } else if (d.p === 'resu') $('.resu').scrollTop = 0; }
    else if (d.a) ({
      inicio: () => { location.hash = s.uni ? 'area-' + INDICE.areas[INDICE.c.find(c => c[0] === s.lib && c[1] === s.cod)[4]][0] : 'sistemas'; }, fav: () => { const f = APP.lee('fav', []), i = f.indexOf(s.id); i < 0 ? f.push(s.id) : f.splice(i, 1); APP.pon('fav', f); b.setAttribute('aria-pressed', i < 0); APP.toast(i < 0 ? 'Agregado a favoritos' : 'Quitado de favoritos'); }, deshacer: () => { const u = APP.hist.pop(); if (u) { APP.v = JSON.parse(u); APP.grupo = null; APP.campos(); APP.calcula(); } },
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
    G.innerHTML = l.map(x => `<div class="dis"><b>${esc(x.n)}</b><button class="ib" data-a="cargar" data-id="${esc(x.id)}">Abrir</button><button class="ib" data-a="borrar" data-id="${esc(x.id)}">Borrar</button></div>`).join('') + (hs.length > 1 ? `<div class="scroll"><table><tr><th>Comparar</th>${hs.map(x => `<th>${esc(x[0].n)}</th>`).join('')}</tr>${(s.compara || s.claves).map(k => { const f = hs[0][1].filas.find(f => f.k === k); return f ? `<tr><td>${esc(f.l)} ${f.u && f.u !== '–' ? `(${esc(f.u)})` : ''}</td>${hs.map(x => { const q = x[1].filas.find(f => f.k === k); return `<td>${q ? esc(num(q.v, q.d)) : ''}</td>`; }).join('')}</tr>` : ''; }).join('')}<tr><td>No cumplen</td>${hs.map(x => `<td>${x[1].sem.filter(q => s.uni ? q.e === 'no' : !q.ok).length}</td>`).join('')}</tr></table></div>` : '');
  },
  async nube() {
    if (!(window.claude && claude.use)) return; claude.use('downloads').then(d => APP.dl = d).catch(() => { });
    try { const [db, us] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !us) return; const id = await us.id(); if (!id) return; APP.col = 'data/users/' + id; const q = await db.collection(APP.col).get(); APP.db = db; const hay = new Set(); q.docs.forEach(d => { const x = d.data(); if (!x || !x.sim || !x.v) return; hay.add(x.id); if (!APP.dis.some(y => y.id === x.id)) APP.dis.push(structuredClone(x)); }); for (const x of APP.dis) if (!hay.has(x.id)) await db.doc(APP.col + '/' + x.id).set(x); APP.pon('disenos', APP.dis); APP.guardados(); } catch (e) { }
  },
  arranca(d) {
    APP.dis = APP.lee('disenos', []); addEventListener('hashchange', APP.ruta); const s = d && d.sim && APP.busca(d.sim); if (s && s.id === decodeURIComponent(location.hash.slice(1))) APP.abre(s, d.v); else APP.ruta(); APP.nube();
    addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key === 'z' && APP.s && !/INPUT/.test(document.activeElement.tagName)) { e.preventDefault(); $('[data-a=deshacer]').click(); } });
  }
};
