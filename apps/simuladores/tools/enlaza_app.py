"""python3 tools/enlaza_app.py <index.html de la app universal> <salida> [ediciones.json]
Agrega a la app universal el botón «Simular» (en cada calculadora y en cada libro). Volver a pasarlo si esa app se rearma."""
import sys, json
IC = '<svg viewBox="0 0 24 24"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></svg>'
X = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>'
ED = [
('#c-inf{display:inline-flex;', '#c-sim{width:auto;padding:0 12px;gap:6px;font-size:14px;font-weight:600;display:inline-flex;align-items:center;justify-content:center;white-space:nowrap;color:var(--a2)}#c-sim[hidden],#l-sim[hidden]{display:none}@media(max-width:600px){#c-sim span,#c-inf span{display:none}#c-sim,#c-inf{padding:0;width:44px}}\n#c-inf{display:inline-flex;'),
('  <button class="ib" id="c-inf" aria-label="Compartir', '  <button class="ib" id="c-sim" aria-label="Abrir su simulador interactivo">' + IC + '<span>Simular</span></button>\n  <button class="ib" id="c-inf" aria-label="Compartir'),
('  <button class="ib" id="l-toc" aria-label', '  <button class="ib" id="l-sim" aria-label="Simuladores de este tema">' + IC + '</button>\n  <button class="ib" id="l-toc" aria-label'),
('  <div class="panel" id="p-bus">', '  <div class="panel" id="p-sim"><h3>Simuladores de este tema<button class="ib" data-cpanel aria-label="Cerrar">' + X + '</button></h3><div class="lista" id="sim-l"></div></div>\n  <div class="panel" id="p-bus">'),
('/* ---------- visor de calculadora ---------- */\n', r'''/* ---------- simuladores ---------- */
const SIM_TITAN = {'R-01':'viga', 'H-03':'l01-III.13.5', 'I-01':'l01-II.11.5', 'I-02':'l01-II.10.2', 'I-03':'l01-II.10.4', 'I-04':'l01-II.7.2', 'I-05':'l18-V-01', 'I-06':'l01-I.6.1', 'I-07':'l01-II.11.4', 'I-08':'l01-II.8.1', 'I-09':'l01-II.10.3', 'I-10':'l01-V.15.1'};
const simDe = c => !c || !c.code || c.k === 'app' || c.k === 'u00' ? '' : c.k === 'titan' ? SIM_TITAN[c.code] || 'l02-' + c.code : c.k === 'l02' && c.code === 'R-01' ? 'viga' : c.k + '-' + c.code;
const urlSim = id => (location.protocol === 'file:' ? 'simuladores.html#' : 'https://claude.ai/artifact/Faa47R8VGi4i3DNMM4Sf5z#') + encodeURIComponent(id);
$('#c-sim').onclick = () => { const id = simDe(actual); if (id) open(urlSim(id), '_blank', 'noopener'); };
const simsLibro = (id, p) => CALCS.filter(c => c.teo && c.teo[0] === id && simDe(c)).sort((a, b) => Math.abs(a.teo[1] - p) - Math.abs(b.teo[1] - p)).slice(0, 12);
$('#l-sim').onclick = () => { $('#p-toc').classList.remove('on'); $('#p-bus').classList.remove('on'); $('#sim-l').innerHTML = simsLibro(L.id, pAct).map(c => `<a class="it" href="${urlSim(simDe(c))}" target="_blank" rel="noopener"><code>${H(c.code)}</code><span class="tx"><b>${H(c.name)}</b><span>Tema en la p. ${c.teo[1]}</span></span>${flecha}</a>`).join(''); $('#p-sim').classList.toggle('on'); };

/* ---------- visor de calculadora ---------- */
'''),
("abrirCapa('#c-calc'); $('#c-inf').hidden = false; reciente(", "abrirCapa('#c-calc'); $('#c-inf').hidden = false; $('#c-sim').hidden = !simDe(c); reciente("),
("abrirCapa('#c-calc'); $('#c-fav').hidden = true; $('#c-inf').hidden = true;", "abrirCapa('#c-calc'); $('#c-fav').hidden = true; $('#c-sim').hidden = true; $('#c-inf').hidden = true;"),
("actual = null; modAct = null; $('#c-inf').hidden = true;", "actual = null; modAct = null; $('#c-sim').hidden = true; $('#c-inf').hidden = true;"),
(" const l = LIB[id]; abrirCapa('#c-lib');", " const l = LIB[id]; abrirCapa('#c-lib'); $('#l-sim').hidden = !simsLibro(id, 1).length;"),
("$('#l-toc').onclick = () => { $('#p-bus').classList.remove('on');", "$('#l-toc').onclick = () => { $('#p-bus').classList.remove('on'); $('#p-sim').classList.remove('on');"),
("$('#l-bus').onclick = () => { $('#p-toc').classList.remove('on');", "$('#l-bus').onclick = () => { $('#p-toc').classList.remove('on'); $('#p-sim').classList.remove('on');"),
]
s = open(sys.argv[1], encoding='utf-8').read()
for a, b in ED:
    assert s.count(a) == 1, (s.count(a), a[:90]); s = s.replace(a, b)
open(sys.argv[2], 'w', encoding='utf-8').write(s)
if len(sys.argv) > 3: json.dump([{'old_text': a, 'new_text': b} for a, b in ED], open(sys.argv[3], 'w'), ensure_ascii=False)
