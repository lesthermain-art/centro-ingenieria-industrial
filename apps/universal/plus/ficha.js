/* Se carga al final de cada calculadora: parámetros del año, recuerda los últimos datos y habla con la app (Mis proyectos y rutas guiadas) */
(() => {
'use strict';
const P = window.CIU_PAR, D = document, SEL = 'main input, main select, main textarea', PAG = location.pathname.split('/').pop().replace(/\.html$/, '');
const PROPIA = /^(l01_|l02_|titan|l04_u00|app_)/.test(PAG) || /\/mod\//.test(location.pathname); /* estas ya guardan por su cuenta */
/* ---- parámetros del año ---- */
if (P && P.cambia) {
  if (window.DATA) { P.datos(window.DATA); if (window.BYCODE) P.datos(window.BYCODE); dispatchEvent(new HashChangeEvent('hashchange')); }
  const nodo = n => { if (n.nodeType === 3) { const t = P.tx(n.nodeValue); if (t !== n.nodeValue) n.nodeValue = t; return; } if (n.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(n.tagName)) return;
    for (const a of ['placeholder', 'title', 'aria-label']) if (n.hasAttribute(a)) { const v = n.getAttribute(a), t = P.tx(v); if (t !== v) n.setAttribute(a, t); } n.childNodes.forEach(nodo); };
  nodo(D.body); new MutationObserver(L => L.forEach(m => m.type === 'characterData' ? nodo(m.target) : m.addedNodes.forEach(nodo))).observe(D.body, {childList:true, subtree:true, characterData:true});
}
/* ---- leer y poner los campos, sin importar de qué familia es la calculadora ---- */
const campos = () => { const o = {}; D.querySelectorAll(SEL).forEach(e => { if (e.type === 'search' || e.id === 'msearch' || e.type === 'file' || e.closest('[data-nosave]')) return;
  let k = e.id || e.name || (e.dataset.cell ? '@' + e.dataset.cell : JSON.stringify(Object.assign({}, e.dataset))); if (e.type === 'radio') k += '=' + e.value; while (k in o) k += '+'; o[k] = e; }); return o; };
const val = e => e.type === 'checkbox' || e.type === 'radio' ? (e.checked ? 1 : 0) : e.value;
const leer = () => { const c = campos(), o = {}; for (const k in c) o[k] = val(c[k]); return o; };
const pon1 = (e, v) => { if (e.type === 'checkbox' || e.type === 'radio') { if (!!v !== e.checked) e.click(); return; } const p = e.tagName === 'SELECT' ? HTMLSelectElement : e.tagName === 'TEXTAREA' ? HTMLTextAreaElement : HTMLInputElement;
  if (e.tagName === 'SELECT' && ![...e.options].some(o => o.value === String(v))) return; Object.getOwnPropertyDescriptor(p.prototype, 'value').set.call(e, v); e.dispatchEvent(new Event('input', {bubbles:true})); e.dispatchEvent(new Event('change', {bubbles:true})); };
let lista = Promise.resolve(); const espera = t => new Promise(r => setTimeout(r, t)); let poniendo = 0;
/* varias vueltas: hay campos que aparecen al escribir otros (tamaño de una tabla, unidad, método) */
async function poner(v, soloVacios) { poniendo++; try { const hecho = new Set(); for (let n = 0; n < 6; n++) { let h = 0; for (const k of Object.keys(campos())) { const e = campos()[k]; if (!e || hecho.has(k) || !(k in v)) continue; hecho.add(k); if (String(val(e)) === String(v[k]) || (soloVacios && String(val(e)) !== '')) continue; pon1(e, v[k]); h++; } if (!h && n) break; await espera(90); } } finally { poniendo--; } }
/* ---- los últimos datos se recuerdan en este dispositivo ---- */
const llave = () => 'ciu:v:' + PAG + ':' + location.hash.replace(/^#\/?/, ''); let ini = {}, tG = 0, yaG = null;
const guarda = () => { if (PROPIA || poniendo) return; const k = llave(); clearTimeout(tG); yaG = () => { clearTimeout(tG); yaG = null; if (k !== llave() || poniendo) return; const o = leer(), d = {}; let n = 0; for (const q in o) if (o[q] !== ini[q]) { d[q] = o[q]; n++; } try { if (n) localStorage.setItem(k, JSON.stringify(d)); else localStorage.removeItem(k); } catch (e) { limpiaViejos(); } }; tG = setTimeout(() => yaG && yaG(), 500); };
/* al cerrar o cambiar de aplicación se guarda sin esperar */
const antes = () => { if (yaG) yaG(); }; addEventListener('pagehide', antes); D.addEventListener('visibilitychange', () => { if (D.hidden) antes(); });
const limpiaViejos = () => { try { const L = Object.keys(localStorage).filter(k => k.startsWith('ciu:v:')); L.slice(0, Math.ceil(L.length / 2)).forEach(k => localStorage.removeItem(k)); } catch (e) {} };
const vacia = async () => { try { localStorage.removeItem(llave()); } catch (e) {} const c = {}, o = leer(); for (const k in o) c[k] = ini[k] === undefined ? '' : ini[k]; await poner(c); };
async function entra() { if (PROPIA) return; await espera(60); ini = leer(); let d = null; try { d = JSON.parse(localStorage.getItem(llave()) || 'null'); } catch (e) {} D.querySelectorAll('.ciu-rec').forEach(e => e.remove()); if (!d) return; await poner(d);
  const m = D.querySelector('main [data-s=datos]') || D.querySelector('main .card-h, main .chead') || D.querySelector('main'); if (!m) return; const b = D.createElement('p'); b.className = 'ciu-rec'; b.innerHTML = '<span>Están los últimos datos que escribió.</span><button type="button">Empezar en blanco</button>';
  b.lastChild.onclick = () => { vacia(); b.remove(); }; const t = m.dataset.s ? m.querySelector('.sec-t,h2') : null; t ? t.after(b) : m.after(b); }
if (!PROPIA) { D.addEventListener('input', guarda, true); D.addEventListener('change', guarda, true); D.addEventListener('click', e => { if (e.target.closest('main button, .sup-fab, .btnclr')) guarda(); }, true); const va = () => { lista = entra(); }; addEventListener('hashchange', va); if (D.readyState === 'complete') va(); else { lista = new Promise(r => addEventListener('load', () => entra().then(r, r))); } }
/* ---- valores para la ruta guiada: entradas en su unidad base y resultados, por variable ---- */
function valores() { const o = {}, k = location.hash.replace(/^#\/?/, ''), c = window.BYCODE && BYCODE[k]; if (!c || !c.inputs || typeof runCalc !== 'function') return o; const st = (window.STATE && STATE[c.code]) || {raw:{}, units:{}};
  c.inputs.forEach(i => { const x = parseFloat(String(st.raw[i.v] == null ? '' : st.raw[i.v]).replace(/,/g, '')); if (isFinite(x)) o[i.v] = x * (i.units ? i.units[(st.units || {})[i.v] || 0][1] : 1); });
  try { const r = runCalc(c, st.raw, st.units || {}); if (r && !(r.missing > 0)) for (const i of c.calc) if (typeof r.vals[i.v] === 'number' && isFinite(r.vals[i.v])) o[i.v] = r.vals[i.v]; } catch (e) {} return o; }
const dec = h => { try { return decodeURIComponent(h).replace(/^#\/?/, ''); } catch (e) { return h; } };
const carga = u => new Promise((ok, mal) => { const e = D.createElement('script'); e.src = u; e.onload = ok; e.onerror = mal; D.head.appendChild(e); });
addEventListener('message', async e => { const m = e.data; if (e.source !== window.parent || !m || m.ciu !== 'ficha') return; if (m.h !== undefined && dec(m.h) !== dec(location.hash)) return; const r = x => window.parent.postMessage(Object.assign({ciu:'ficha-r', id:m.id}, x), '*');
  try { if (m.op === 'leer') { if (!window.CIU_INFORME) await carga('../informe.js'); let inf = null; try { inf = JSON.parse(JSON.stringify(CIU_INFORME.extraer(window, m.meta || {}))); } catch (x) {} r({vals:leer(), inf, vars:valores()}); }
    else if (m.op === 'poner') { await espera(120); await lista; D.querySelectorAll('.ciu-rec').forEach(x => x.remove()); await poner(m.vals, m.soloVacios); guarda(); r({ok:1}); }
    else if (m.op === 'vars') { await espera(120); await lista; const v = {}; for (const k in m.vals) v['in_' + k] = m.vals[k]; await poner(v, m.soloVacios); guarda(); r({ok:1}); } }
  catch (x) { r({error:String(x)}); } });
if (window.parent !== window) window.parent.postMessage({ciu:'ficha-r', listo:1, h:location.hash}, '*');
})();

/* nombre accesible: los campos sin etiqueta toman el texto de su renglón (o fila y columna si están en una tabla) */
(() => {
  const tx = e => e ? e.textContent.replace(/\s+/g, ' ').trim() : '';
  const nombre = c => {
    const td = c.closest('td,th'), tr = td && td.parentElement;
    if (tr) { const tb = tr.closest('table'), h = tb && tb.querySelector('tr'), i = [...tr.children].indexOf(td), f = tr.children[0] === td ? tr.rowIndex + '' : tx(tr.children[0]) || (tr.children[0].querySelector('input') || {}).value || tr.rowIndex + '', col = h && h !== tr && h.children.length === tr.children.length ? tx(h.children[i]) : ''; return [col, 'fila ' + f].filter(Boolean).join(', '); }
    for (let p = c.parentElement, n = 0; p && n < 4; p = p.parentElement, n++) { const l = p.querySelector('label,.lab,.lb,.l,.nm,b'); if (l && !l.contains(c) && tx(l)) return tx(l); }
    return c.placeholder || '';
  };
  const pasa = () => document.querySelectorAll('input:not([type=hidden]):not([aria-label]),select:not([aria-label]),textarea:not([aria-label])').forEach(c => { if ((c.labels && c.labels.length) || c.title || c.hasAttribute('aria-labelledby')) return; const t = (c.id === 'q' || c.type === 'search' ? c.placeholder : nombre(c)) || c.placeholder; if (t) c.setAttribute('aria-label', t.slice(0, 120)); });
  let w = 0; const luego = () => { if (!w) w = setTimeout(() => { w = 0; pasa(); }, 250); };
  pasa(); new MutationObserver(luego).observe(document.body, {childList: true, subtree: true});
})();
