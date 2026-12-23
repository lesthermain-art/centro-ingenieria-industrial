/* ---------- red de conocimiento: área > libro > calculadora ---------- */
const HT = H;
const RED = (() => {
 const cv = $('#red'), cx = cv.getContext('2d'), box = $('#mapa'), caja = $('#nodos'), quieto = matchMedia('(prefers-reduced-motion: reduce)');
 const T = Math.PI * 2, areas = D.areas.map(([k, t], i) => ({k, t, ang:-T / 4 + i * T / 8}));
 const COR = {fis:'Física', ene:'Energía y bombeo', pla:'Plantas', pro:'Producción', cal:'Calidad y seguridad', log:'Logística', fin:'Finanzas', dat:'Datos'};
 /* cada página de calculadoras es un racimo de su área; cada punto es una calculadora real */
 areas.forEach(a => {
  a.x = Math.cos(a.ang) * .47; a.y = Math.sin(a.ang) * .47; a.pags = Object.keys(PAG).filter(k => k !== 'app' && PAG[k][2] === a.k && CALCS.some(c => c.k === k));
  const n = a.pags.length, RR = a.pags.map(k => .0125 * Math.sqrt(CALCS.filter(c => c.k === k).length) + .02), pos = [0]; RR.forEach((q, i) => { if (i) pos[i] = pos[i - 1] + (RR[i - 1] + q) / .82 * (n > 2 ? .86 : 1); });
  const med = (pos[0] - RR[0] / .82 + pos[n - 1] + RR[n - 1] / .82) / 2;
  a.gr = a.pags.map((k, i) => { const an = a.ang + pos[i] - med, r = .79 + (n > 2 && i % 2 ? .1 : 0);
   const cs = CALCS.filter(c => c.k === k), R = .012 * Math.sqrt(cs.length); 
   return {k, x:Math.cos(an) * r, y:Math.sin(an) * r, R, cs, pt:cs.map((c, j) => { const q = j * 2.39996, d = .0125 * Math.sqrt(j + .6); return [Math.cos(an) * r + Math.cos(q) * d, Math.sin(an) * r + Math.sin(q) * d]; })}; });
  a.n = a.gr.reduce((s, g) => s + g.cs.length, 0);
 });
 let W = 0, H = 0, esc = 1, cam = {x:0, y:0, z:1}, meta = {x:0, y:0, z:1}, nivel = 0, aSel = null, gSel = null, vivo = false, raf = 0, t0 = 0, col = {};
 const colores = () => { const s = getComputedStyle(document.documentElement); col = {a:s.getPropertyValue('--ar').trim().replace(/ /g, ','), t:s.getPropertyValue('--a2').trim()}; };
 const X = x => W / 2 + (x - cam.x) * esc * cam.z, Y = y => H / 2 + (y - cam.y) * esc * cam.z, C = o => `rgba(${col.a},${o})`;
 function medir(){ const r = box.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (!r.width) return; W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0); esc = Math.min(W, H) / 2 * 1; if (W > H * 1.25) esc *= 1.02; pintar(performance.now()); etiquetas(); }
 function arco(r, a, b, w, o){ cx.beginPath(); cx.arc(X(0), Y(0), r * esc * cam.z, a, b); cx.lineWidth = w; cx.strokeStyle = C(o); cx.stroke(); }
 function pintar(t){
  cx.clearRect(0, 0, W, H); const s = quieto.matches ? 0 : t / 1000;
  /* anillos de medida alrededor del núcleo */
  arco(.2, 0, T, 1, .5); for (let i = 0; i < 48; i++) { const a = i * T / 48 + s * .05; arco(.225, a, a + .05, i % 6 ? 3 : 8, i % 6 ? .35 : .85); }
  arco(.255, s * -.18, s * -.18 + 1.9, 1.5, .9); arco(.255, s * -.18 + 3.1, s * -.18 + 4.2, 1.5, .55); arco(.47, 0, T, 1, .12); arco(.98, 0, T, 1, .14);
  for (let i = 0; i < 120; i++) { const a = i * T / 120; const r1 = (i % 5 ? .985 : .97) * esc * cam.z, r2 = 1 * esc * cam.z; cx.beginPath(); cx.moveTo(X(0) + Math.cos(a) * r1, Y(0) + Math.sin(a) * r1); cx.lineTo(X(0) + Math.cos(a) * r2, Y(0) + Math.sin(a) * r2); cx.strokeStyle = C(.28); cx.lineWidth = 1; cx.stroke(); }
  areas.forEach((a, i) => { const on = !aSel || aSel === a, o = on ? 1 : .22;
   const c = Math.cos(a.ang), q = Math.sin(a.ang); cx.lineWidth = aSel === a ? 2 : 1; cx.strokeStyle = C(.55 * o); cx.beginPath(); cx.moveTo(X(c * .255), Y(q * .255)); cx.lineTo(X(a.x), Y(a.y)); cx.stroke();
   if (on && !quieto.matches) { const f = (s * .28 + i * .37) % 1, r = .255 + f * .215; cx.fillStyle = col.t; cx.globalAlpha = Math.sin(f * Math.PI); cx.beginPath(); cx.arc(X(c * r), Y(q * r), 2.2, 0, T); cx.fill(); cx.globalAlpha = 1; }
   a.gr.forEach(g => { const og = o * (gSel && gSel !== g ? .35 : 1); cx.strokeStyle = C(.42 * og); cx.lineWidth = 1; cx.beginPath(); cx.moveTo(X(a.x), Y(a.y)); const mx = (a.x + g.x) / 2 * 1.04, my = (a.y + g.y) / 2 * 1.04; cx.quadraticCurveTo(X(mx), Y(my), X(g.x), Y(g.y)); cx.stroke();
    if (cam.z > 1.4 && on) { cx.strokeStyle = C(.16 * og); cx.beginPath(); g.pt.forEach(p => { cx.moveTo(X(g.x), Y(g.y)); cx.lineTo(X(p[0]), Y(p[1])); }); cx.stroke(); }
    cx.fillStyle = C(.95 * og); const r = Math.max(1, Math.min(4, .0032 * esc * cam.z)); g.pt.forEach(p => { cx.beginPath(); cx.arc(X(p[0]), Y(p[1]), r, 0, T); cx.fill(); });
    if (gSel === g) { cx.strokeStyle = col.t; cx.lineWidth = 1.5; cx.beginPath(); cx.arc(X(g.x), Y(g.y), (g.R + .035) * esc * cam.z, s * .4, s * .4 + 4.6); cx.stroke(); } }); });
 }
 function paso(t){ raf = 0; const dt = Math.min(1, (t - t0) / 260); t0 = t; const k = quieto.matches ? 1 : dt < .001 ? 0 : 1 - Math.pow(.02, dt); ['x', 'y', 'z'].forEach(q => { cam[q] += (meta[q] - cam[q]) * k; }); const mueve = Math.abs(meta.z - cam.z) + Math.abs(meta.x - cam.x) + Math.abs(meta.y - cam.y) > .002;
  pintar(t); if (mueve) etiquetas(); else if (cam.z !== meta.z) { Object.assign(cam, meta); etiquetas(); } if (vivo && (!quieto.matches || mueve)) raf = requestAnimationFrame(paso); }
 const correr = () => { if (!raf && vivo) { t0 = performance.now(); raf = requestAnimationFrame(paso); } };
 function hacer(){ /* botones reales sobre el dibujo: se pueden tocar y recorrer con teclado */
  let h = `<button class="nucleo" data-n="0" aria-label="Buscar en las ${CALCS.length} calculadoras"><b>${CALCS.length.toLocaleString('es-GT')}</b><span>calculadoras</span></button>`;
  h += areas.map((a, i) => `<button class="nodo" data-n="a${i}"><i>${svg(a.k)}</i><b>${H_(COR[a.k])}</b><span>${a.n}</span></button>`).join('');
  areas.forEach((a, i) => a.gr.forEach((g, j) => { h += `<button class="nodo g" data-n="g${i}-${j}" hidden><b>${H_(PAG[g.k][1])}</b><span>${g.cs.length}</span></button>`; }));
  caja.innerHTML = h; }
 const H_ = x => HT(x);
 function pon(e, x, y){ e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; }
 function etiquetas(){ if (!W) return; const e0 = caja.querySelector('.nucleo'); pon(e0, X(0), Y(0)); e0.style.width = e0.style.height = (.37 * esc * cam.z) + 'px'; e0.hidden = !!aSel;
  areas.forEach((a, i) => { const e = caja.querySelector(`[data-n=a${i}]`); pon(e, X(a.x), Y(a.y)); e.hidden = !!aSel && aSel !== a; e.classList.toggle('on', aSel === a);
   a.gr.forEach((g, j) => { const q = caja.querySelector(`[data-n=g${i}-${j}]`); q.hidden = aSel !== a; if (aSel === a) { const m = 62, d = (g.R + .05) * esc * cam.z; let x = X(g.x), y = Y(g.y) + (g.y >= cam.y ? 1 : -1) * (d + 12); pon(q, Math.max(m, Math.min(W - m, x)), Math.max(16, Math.min(H - 16, y))); q.classList.toggle('on', gSel === g); } }); }); 
  separar(); }
 function separar(){ if (!aSel) return; const v = [...caja.querySelectorAll('.nodo.g:not([hidden])')], pr = []; v.forEach(e => { const m = e.style.transform.match(/translate\(([-\d.]+)px,\s*([-\d.]+)px\)/); let x = +m[1], y = +m[2], w = e.offsetWidth, h = e.offsetHeight; for (let i = 0; i < 12; i++) { const q = pr.find(p => Math.abs(p.x - x) < (p.w + w) / 2 + 4 && Math.abs(p.y - y) < (p.h + h) / 2 + 3); if (!q) break; y = q.y + (y >= q.y ? 1 : -1) * ((q.h + h) / 2 + 4); if (y > H - 14 || y < 14) { y = q.y - ((q.h + h) / 2 + 4) * (y > H - 14 ? 1 : -1); } } pr.push({x, y, w, h}); pon(e, x, y); }); }
 function ir_(a, g){ aSel = a; gSel = g || null; nivel = a ? (g ? 2 : 1) : 0;
  if (!a) meta = {x:0, y:0, z:1}; else { const pts = [[a.x, a.y]].concat(a.gr.map(q => [q.x, q.y])), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs) - .1, x1 = Math.max(...xs) + .1, y0 = Math.min(...ys) - .14, y1 = Math.max(...ys) + .14; meta = {x:(x0 + x1) / 2, y:(y0 + y1) / 2, z:Math.min(2.6, W / ((x1 - x0) * esc), H / ((y1 - y0) * esc))}; }
  $('#r-volver').hidden = !a; $('#r-volver span').textContent = g ? COR[a.k] : 'Toda la red'; panel(); etiquetas(); correr(); if (!vivo) { Object.assign(cam, meta); pintar(0); } }
 function panel(){ const p = $('#lectura'); if (!aSel) { const f = favs().map(porId).filter(Boolean).slice(0, 4);
   p.innerHTML = `<div class="pista">${EJ.slice(0, 6).map(e => `<button class="chip" data-ej="${HT(e)}">${HT(e)}</button>`).join('')}</div>` + (f.length ? `<h2>Favoritas</h2><div class="lista">${f.map(c => itCalc(c)).join('')}</div>` : `<h2>Para empezar</h2><div class="lista">${[['l14', 'K-01'], ['l05', 'T-01'], ['l03', 'EL-05'], ['l18', 'V-01']].map(([k, c]) => CALCS.find(x => x.k === k && x.code === c)).filter(Boolean).map(c => itCalc(c)).join('')}</div>`); return; }
  const gs = gSel ? [gSel] : aSel.gr, cs = gSel ? gSel.cs : [];
  p.innerHTML = `<h2>${HT(gSel ? PAG[gSel.k][1] : AREA[aSel.k])}</h2>` + (gSel ? '' : `<div class="lista">${gs.map((g, j) => { const l = libroDe(g.k); return `<button class="it" data-g="${j}"><code>${g.cs.length}</code><span class="tx"><b>${HT(PAG[g.k][1])}</b><span>${l ? 'Libro ' + HT(l.n) + ', ' + HT(l.t) : 'Calculadora de planta completa'}</span></span>${flecha}</button>`; }).join('')}</div>`)
   + (gSel ? `${libroDe(gSel.k) ? `<a class="btn s" href="#libro-${libroDe(gSel.k).id}">Abrir el libro</a>` : ''}<div class="lista rueda">${cs.map(c => itCalc(c, c.tema || c.para)).join('')}</div>` : ''); }
 function tocar(n){ if (n === '0') { $('#q-ini').focus(); return; } if (n[0] === 'a') { const a = areas[+n.slice(1)]; ir_(a === aSel && !gSel ? null : a); } else { const [i, j] = n.slice(1).split('-').map(Number); ir_(areas[i], areas[i].gr[j]); } }
 caja.onclick = e => { const b = e.target.closest('[data-n]'); if (b) tocar(b.dataset.n); };
 cv.onclick = e => { const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let m = null, md = 26; areas.forEach((a, i) => a.gr.forEach((g, j) => g.pt.forEach((p, k) => { const d = Math.hypot(X(p[0]) - x, Y(p[1]) - y); if (d < md) { md = d; m = [a, g, g.cs[k]]; } })));
  if (!m) { if (aSel) ir_(gSel ? aSel : null); return; } if (gSel === m[1] && md < 12) abrirCalc(m[2]); else if (aSel === m[0]) ir_(m[0], m[1]); else ir_(m[0]); };
 $('#r-volver').onclick = () => ir_(gSel ? aSel : null);
 $('#lectura').onclick = e => { const b = e.target.closest('[data-g]'); if (b) ir_(aSel, aSel.gr[+b.dataset.g]); };
 colores(); hacer(); new ResizeObserver(() => { medir(); if (aSel) { ir_(aSel, gSel); } }).observe(box);
 new IntersectionObserver(es => { vivo = es[0].isIntersecting && !document.hidden; correr(); }).observe(box); document.addEventListener('visibilitychange', () => { vivo = !document.hidden && $('#v-inicio').classList.contains('on'); correr(); });
 return {colores:() => { colores(); pintar(performance.now()); }, panel, sel:k => ir_(areas.find(a => a.k === k) || null)};
})();
RED.panel();
$('#b-acento').onclick = () => { const r = document.documentElement, a = r.dataset.acento === 'celeste' ? 'dorado' : 'celeste'; r.dataset.acento = a; ls('acento', a); RED.colores(); try { $('#marco').contentWindow.postMessage({ciuAcento:a}, '*'); } catch (e) {} toast(a === 'celeste' ? 'Interfaz en celeste' : 'Interfaz en dorado'); };
/* respuestas mientras se escribe, sin salir del inicio */
let tqi; $('#q-ini').addEventListener('input', () => { clearTimeout(tqi); tqi = setTimeout(() => { const q = $('#q-ini').value; $('.puesto').classList.toggle('buscando', !!q.trim()); if (!q.trim()) { RED.panel(); return; } const r = buscar(q);
 $('#lectura').innerHTML = `<h2>${r.c.length ? 'Se resuelve con' : 'Sin calculadoras para «' + HT(q) + '»'}</h2><div class="lista">${r.c.slice(0, 6).map(x => itCalc(x.c)).join('')}${(r.m || []).slice(0, 2).map(x => itMod(x.x)).join('')}</div>` + (r.c.length > 6 || r.t.length ? `<button class="btn s" data-ej="${HT(q)}">Ver todo, con la teoría en los libros</button>` : ''); }, 140); });
