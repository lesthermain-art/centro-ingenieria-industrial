function pintarCalcs(){
 $$('#f-areas .chip').forEach(b => b.classList.toggle('on', b.dataset.fa === filtroArea));
 const f = nz($('#cf').value).trim().split(/\s+/).filter(Boolean), pasa = c => { if (!f.length) return true; const t = nz(c.code + ' ' + c.name + ' ' + c.t + ' ' + c.area + ' ' + c.tema); return f.every(w => t.includes(w)); };
 /* por área: un grupo por tema. «Por libro»: un grupo por libro */
 const G = filtroArea ? TEMAS[filtroArea].map(([n], j) => ({id:filtroArea + j, n, ic:filtroArea, cs:CALCS.filter(c => c.a === filtroArea && c.j === j && pasa(c))}))
  : Object.keys(PAG).filter(k => k !== 'app').map(k => { const l = libroDe(k); return {id:k, n:PAG[k][1], s:l && k !== 'titan' ? 'Libro ' + l.n + ' · ' + l.t : k === 'titan' ? 'Suite de cálculo del Proyecto Titán' : k === 'l22' ? 'Robots, IA, energía, carbono, suministro y talento' : 'Calculadora integral', ic:PAG[k][2], cs:CALCS.filter(c => c.k === k && pasa(c))}; });
 const V = G.filter(g => g.cs.length), orden = Object.keys(PAG);
 const app = !f.length && (!filtroArea || filtroArea === 'ene') ? `<div class="app-card" style="margin-bottom:10px"><div><h3>${H(PAG.app[1])}</h3><p>Proyecto completo de campo: eléctrico, bomba, variador, PLC, materiales y presupuesto.</p></div><div class="btns"><button class="btn" data-abrir-app>Abrir</button></div></div>` : '';
 $('#grupos').innerHTML = (app + V.map((g, i) => `<details class="grupo" data-i="${i}" data-k="${g.id}"${f.length || V.length < 4 ? ' open' : ''}><summary><i class="area" style="padding:0;border:0;background:none;min-height:0"><i>${svg(g.ic)}</i></i><span><b>${H(g.n)}</b>${g.s ? `<span>${H(g.s)}</span>` : ''}</span><span class="n">${g.cs.length}</span></summary><div class="lista"></div></details>`).join('')) || '<div class="vacio">Ninguna calculadora coincide con el filtro.</div>';
 $$('#grupos details').forEach(d => {
  const llenar = () => { if (d.dataset.ok) return; d.dataset.ok = 1; const g = V[+d.dataset.i]; let a = '';
   const cs = filtroArea ? g.cs.slice().sort((x, y) => orden.indexOf(x.k) - orden.indexOf(y.k) || x.i - y.i) : g.cs;
   d.querySelector('.lista').innerHTML = cs.map(c => { const q = filtroArea ? deLibro(c) : c.area, s = q && q !== a ? `<div class="sub">${H(a = q)}</div>` : ''; return s + itCalc(c, c.para || c.tema); }).join(''); };
  if (d.open) llenar(); d.addEventListener('toggle', llenar); });
}
