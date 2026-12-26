/* ---------- menú principal: reactor de áreas. Bobina = área, marca exterior = calculadora, conductos = libros del área ---------- */
const HT = H;
const RED = (() => {
 const COR = {fis:'Física', ene:'Energía y bombeo', pla:'Plantas', pro:'Producción', cal:'Calidad y datos', seg:'Seguridad', log:'Logística', fin:'Finanzas'};
 const areas = D.areas.map(([k, t], i) => { const gr = TEMAS[k].map(([n], j) => ({n, cs:CALCS.filter(c => c.a === k && c.j === j)})); return {k, t, ang:-90 + i * 45, gr, n:gr.reduce((s, g) => s + g.cs.length, 0)}; });
 /* libros que participan en un tema, del que más aporta al que menos */
 const librosDe = g => { const m = {}; g.cs.forEach(c => { m[c.k] = (m[c.k] || 0) + 1; }); return Object.keys(m).sort((a, b) => m[b] - m[a]); }, corto = k => { const l = k !== 'titan' && libroDe(k); return l ? l.n : k === 'titan' ? 'Titán' : k === 'l22' ? '2026' : 'Planta'; };
 const lineaLibros = g => { const n = librosDe(g).map(corto), u = n.filter(x => /^\d/.test(x)), o = n.filter(x => !/^\d/.test(x)); return [u.length ? (u.length > 1 ? 'Libros ' : 'Libro ') + u.join(', ') : ''].concat(o).filter(Boolean).join(' · '); };
 const R = Math.PI / 180, P = (r, a) => (r * Math.cos(a * R)).toFixed(1) + ' ' + (r * Math.sin(a * R)).toFixed(1);
 const arco = (r, a, b) => `M${P(r, a)}A${r} ${r} 0 ${Math.abs(b - a) > 180 ? 1 : 0} ${b > a ? 1 : 0} ${P(r, b)}`;
 const sector = (r1, r2, a, w1, w2) => `M${P(r2, a - w2)}A${r2} ${r2} 0 0 1 ${P(r2, a + w2)}L${P(r1, a + w1)}A${r1} ${r1} 0 0 0 ${P(r1, a - w1)}Z`;
 let rot = 0, aSel = null, gSel = null, tRot = 0;
 const box = $('#mapa'), ancho = matchMedia('(min-width:900px)');
 /* marcas exteriores: una por calculadora, con un respiro entre libros */
 const marcas = a => { const tot = a.n + (a.gr.length - 1) * 2, paso = 40 / tot; let q = a.ang - 20, h = ''; a.gr.forEach((g, j) => { let d = ''; g.cs.forEach((c, i) => { d += `M${P(438, q)}L${P(i % 5 ? 456 : 468, q)}`; q += paso; }); h += `<path class="mk" data-g="${j}" d="${d}" style="stroke-width:${Math.min(4, paso * 4.2).toFixed(2)}"/>`; q += paso * 2; }); return h; };
 const bobina = (a, i) => { let v = ''; for (let j = -5; j <= 5; j++) if (Math.abs(j) > 1) v += `M${P(262, a.ang + j * 2.75)}L${P(336, a.ang + j * 2.95)}`;
  return `<g class="bob" data-n="a${i}" role="button" tabindex="0" aria-label="${H(a.t)}: ${a.n} calculadoras" style="--i:${i}"><path class="toque" d="${sector(236, 480, a.ang, 22, 22)}"/><path class="halo" d="${sector(250, 348, a.ang, 17.5, 18)}"/><path class="cu" d="${sector(250, 348, a.ang, 17.5, 18)}"/><path class="dev" d="${v}"/><g transform="translate(${P(299, a.ang).replace(' ', ',')})"><g class="ico"><circle r="35"/><g transform="translate(-24,-24) scale(2)">${ICO[a.k] || ''}</g></g></g>${marcas(a)}</g>`; };
 let sop = ''; for (let i = 0; i < 8; i++) { const a = -67.5 + i * 45; sop += `<path d="${sector(268, 330, a, 2.6, 2.6)}"/>`; }
 let ray = ''; for (let i = 0; i < 48; i++) ray += `M${P(196, i * 7.5)}L${P(i % 2 ? 210 : 220, i * 7.5)}`;
 box.innerHTML = `<svg id="reactor" viewBox="-500 -500 1000 1000" role="group" aria-label="Áreas de la app">
  <defs><radialGradient id="nuc"><stop offset="0" stop-color="#0a2b3a"/><stop offset=".62" stop-color="#0c4358"/><stop offset=".86" stop-color="#38c5f2"/><stop offset="1" stop-color="#effcff"/></radialGradient>
  <radialGradient id="aura"><stop offset="0" stop-color="#4bd3ff" stop-opacity=".55"/><stop offset=".45" stop-color="#1ca9de" stop-opacity=".22"/><stop offset="1" stop-color="#0a6f98" stop-opacity="0"/></radialGradient></defs>
  <circle class="aura" r="430" fill="url(#aura)"/>
  <circle class="an f" r="482"/><circle class="an" r="424"/><circle class="an f" r="362"/><circle class="an" r="240"/>
  <g class="giro">${`<g class="sop">${sop}</g>`}${areas.map(bobina).join('')}</g>
  <path class="ray" d="${ray}"/><g class="lento"><path class="seg" d="${arco(228, 0, 70)}${arco(228, 120, 190)}${arco(228, 240, 310)}"/></g>
  <g class="nucleo" data-n="0" role="button" tabindex="0"><circle class="brillo" r="186"/><circle class="disco" r="172" fill="url(#nuc)"/><circle class="borde" r="172"/><circle class="tapa" r="142"/><text class="num" y="8"></text><text class="pie" y="52"></text></g>
  <g id="rot-tx"></g></svg>`;
 const sv = $('#reactor'), num = sv.querySelector('.num'), pie = sv.querySelector('.pie'), tx = $('#rot-tx');
 function rotulos(){ tx.innerHTML = areas.map((a, i) => { let q = ((a.ang + rot) % 360 + 540) % 360 - 180; const ab = q > 5 && q < 175; const r = ab ? 405 : 381;
   return `<path id="rt${i}" fill="none" d="${ab ? arco(r, q + 24, q - 24) : arco(r, q - 24, q + 24)}"/><text class="${aSel === a ? 'on' : aSel ? 'no' : ''}"><textPath href="#rt${i}" startOffset="50%" text-anchor="middle">${H(COR[a.k])}</textPath></text>`; }).join(''); tx.style.opacity = 1; }
 let cuenta = 0, rafN = 0; function numero(n, t){ cancelAnimationFrame(rafN); const d = cuenta, t0 = performance.now(), dur = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 650; pie.textContent = t; cuenta = n;
  const f = z => { const u = Math.min(1, (z - t0) / dur); num.textContent = Math.round(d + (n - d) * (1 - Math.pow(1 - u, 3))).toLocaleString('es-GT'); if (u < 1) rafN = requestAnimationFrame(f); }; rafN = requestAnimationFrame(f); }
 function girar(){ if (aSel) { const meta = ancho.matches ? 0 : 90; let d = ((meta - aSel.ang - rot) % 360 + 540) % 360 - 180; rot += d; if (Math.abs(d) > 1) tx.style.opacity = 0; } sv.style.setProperty('--rot', rot + 'deg'); clearTimeout(tRot); tRot = setTimeout(() => { rotulos(); conductos(); }, tx.style.opacity === '0' ? 720 : 0); }
 function ir_(a, g){ aSel = a; gSel = g || null; sv.classList.toggle('sel', !!a);
  areas.forEach((x, i) => { const e = sv.querySelector(`[data-n=a${i}]`); e.classList.toggle('on', x === a); e.setAttribute('aria-pressed', x === a); e.querySelectorAll('.mk').forEach((m, j) => m.classList.toggle('ap', !!g && x === a && a.gr[j] !== g)); });
  sv.querySelector('.nucleo').setAttribute('aria-label', a ? 'Volver a todas las áreas' : CALCS.length.toLocaleString('en-US') + ' calculadoras. Buscar');
  numero(g ? g.cs.length : a ? a.n : CALCS.length, 'calculadoras'); $('#conductos').innerHTML = ''; panel(); girar(); setTimeout(subir, g ? 0 : 450); }
 const volver = t => `<div class="tit"><button class="vol" data-volver aria-label="Volver"><svg viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"/></svg></button><h2>${H(t)}</h2></div>`;
 function panel(){ const p = $('#lectura');
  if (!aSel) { const v = new Set(), l = favs().map(porId).concat(recs().filter(r => r.t === 'c').map(r => porId(r.id))).filter(c => c && !v.has(c) && v.add(c)).slice(0, 4);
   const ini = [['l14', 'K-01'], ['l05', 'T-01'], ['l03', 'EL-05'], ['l18', 'V-01']].map(([k, c]) => CALCS.find(x => x.k === k && x.code === c)).filter(Boolean);
   p.innerHTML = `<h2>${l.length ? 'Continuar' : 'Para empezar'}</h2><div class="lista">${(l.length ? l : ini).map(c => itCalc(c, c.t)).join('')}</div>`; return; }
  p.innerHTML = gSel ? volver(gSel.n) + `<div class="lista rueda">${librosDe(gSel).map(k => { const l = libroDe(k); return (l ? `<a class="it lib" href="#libro-${l.id}"><code class="lb">${svg('libros')}</code><span class="tx"><b>${H(PAG[k][1])}</b><span>${H('Abrir ' + (/^\d/.test(l.n) ? 'el Libro ' + l.n : 'el Tomo ' + l.n.replace('T-', '')))}</span></span>${flecha}</a>` : `<div class="sub">${H(PAG[k][1])}</div>`) + gSel.cs.filter(c => c.k === k).map(c => itCalc(c, c.para || c.tema)).join(''); }).join('')}</div>`
   : volver(AREA[aSel.k]) + `<div class="ramas" style="--n:${aSel.gr.length}">${aSel.gr.map((g, j) => `<button class="rama" data-g="${j}"><i></i><span><b>${H(g.n)}</b><small>${H(lineaLibros(g))}</small></span><em>${g.cs.length}</em></button>`).join('')}</div>`; }
 /* conductos: de la bobina elegida a cada libro, medidos sobre la pantalla real */
 function conductos(){ const c = $('#conductos'), b = $('#puesto').getBoundingClientRect(), s = sv.getBoundingClientRect(); if (!b.width || !aSel || !s.width) { c.innerHTML = ''; return; }
  c.setAttribute('viewBox', `0 0 ${b.width} ${b.height}`); const u = s.width / 1000, cx_ = s.left - b.left + s.width / 2, cy_ = s.top - b.top + s.height / 2, nod = [...document.querySelectorAll('#lectura .rama i')].map(e => { const r = e.getBoundingClientRect(); return [r.left - b.left + r.width / 2, r.top - b.top + r.height / 2]; });
  if (!nod.length) { c.innerHTML = ''; return; } let h = '', L = [];
  if (ancho.matches) { const x0 = cx_ + 484 * u, y0 = cy_, bx = nod[0][0] - 34; nod.forEach(([x, y]) => { const q = Math.min(14, Math.abs(y - y0) / 2), g = y > y0 ? 1 : -1; L.push(Math.abs(y - y0) < 3 ? `M${x0} ${y0}H${x}` : `M${x0} ${y0}H${bx - q}L${bx} ${y0 + g * q}V${y - g * q}L${bx + q} ${y}H${x}`); }); }
  else { const x0 = cx_, y0 = cy_ + 484 * u, bx = 9, yy = y0 + 10; nod.forEach(([x, y]) => L.push(`M${x0} ${y0}V${yy - 6}L${x0 - 6} ${yy}H${bx + 10}L${bx} ${yy + 10}V${y - 8}L${bx + 8} ${y}H${x}`)); }
  L.forEach((d, i) => { h += `<path class="co" pathLength="1" d="${d}"/><path class="pu" pathLength="1" d="${d}" style="animation-delay:${(.5 + i * .35).toFixed(2)}s"/>`; }); c.innerHTML = h; }
 function tocar(n){ if (n === '0') { if (aSel) ir_(gSel ? aSel : null); else $('#q-ini').focus(); return; } const a = areas[+n.slice(1)]; ir_(a === aSel && !gSel ? null : a); }
 sv.addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (b) tocar(b.dataset.n); });
 sv.addEventListener('keydown', e => { if (e.key !== 'Enter' && e.key !== ' ') return; const b = e.target.closest('[data-n]'); if (b) { e.preventDefault(); tocar(b.dataset.n); } });
 $('#lectura').addEventListener('click', e => { if (e.target.closest('[data-volver]')) { ir_(gSel ? aSel : null); return; } const b = e.target.closest('[data-g]'); if (b) ir_(aSel, aSel.gr[+b.dataset.g]); });
 /* en celular la lista queda debajo del reactor: se sube para que se vean la bobina y los libros */
 const subir = () => { if (ancho.matches || !aSel) return; const y = $('#lectura').getBoundingClientRect().top + scrollY - (gSel ? 90 : 250); scrollTo({top:Math.max(0, y), behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'}); };
 let ult = ''; new ResizeObserver(() => { const m = ancho.matches + '|' + box.clientWidth; if (m !== ult) { ult = m; girar(); } else conductos(); }).observe($('#puesto'));
 const color = () => { document.documentElement.dataset.v = $('#v-inicio').classList.contains('on') ? 'inicio' : ''; }; new MutationObserver(() => { color(); if (!aSel && $('#v-inicio').classList.contains('on') && !$('#q-ini').value) panel(); }).observe($('#v-inicio'), {attributes:true, attributeFilter:['class']}); color();
 return {panel:() => ir_(aSel, gSel)};
})();
RED.panel();
/* respuestas mientras se escribe, sin salir del inicio */
let tqi; $('#q-ini').addEventListener('input', () => { clearTimeout(tqi); tqi = setTimeout(() => { const q = $('#q-ini').value; $('#puesto').classList.toggle('buscando', !!q.trim()); if (!q.trim()) { RED.panel(); return; } $('#conductos').innerHTML = ''; const r = buscar(q);
 $('#lectura').innerHTML = `<h2>${r.c.length ? 'Se resuelve con' : 'Sin calculadoras para «' + H(q) + '»'}</h2><div class="lista">${r.c.slice(0, 6).map(x => itCalc(x.c, x.c.t)).join('')}${(r.m || []).slice(0, 2).map(x => itMod(x.x)).join('')}</div>` + (r.c.length > 6 || r.t.length ? `<button class="btn s" data-ej="${H(q)}">Ver todo, con la teoría en los libros</button>` : ''); }, 140); });
