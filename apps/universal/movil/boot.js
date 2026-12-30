/* edición de un solo archivo: todo viaja comprimido dentro del HTML y se abre a pedido (sin carpetas ni internet) */
(() => {
const memoria = {}; let LS = null; try { LS = window.localStorage; LS.setItem('ciu:_', '1'); LS.removeItem('ciu:_'); } catch (e) { LS = null; }
if (!LS) { /* el navegador no deja guardar en este tipo de archivo: se conserva mientras la app esté abierta */
  const p = {getItem(k){ return Object.prototype.hasOwnProperty.call(this, k) ? this[k] : null; }, setItem(k, v){ this[k] = String(v); }, removeItem(k){ delete this[k]; }, clear(){ for (const k of Object.keys(this)) delete this[k]; }, key(i){ return Object.keys(this)[i] ?? null; }};
  LS = Object.create(p); try { Object.defineProperty(window, 'localStorage', {value:LS, configurable:true}); } catch (e) {} window.CIU_SIN_GUARDAR = true; }
for (const n of ['pushState', 'replaceState']) { const f = history[n].bind(history); history[n] = (...a) => { try { return f(...a); } catch (e) { try { return f(a[0], a[1]); } catch (x) {} } }; }
const crudo = id => { const e = document.getElementById('z:' + id); if (!e) return null; const s = atob(e.textContent), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return fzstd.decompress(u); };
const texto = id => { const u = crudo(id); return u ? new TextDecoder().decode(u) : null; };
const hay = id => !!document.getElementById('z:' + id);
/* scripts pedidos por ruta */
const ds = Object.getOwnPropertyDescriptor(HTMLScriptElement.prototype, 'src');
Object.defineProperty(HTMLScriptElement.prototype, 'src', {configurable:true, enumerable:true, get(){ return ds.get.call(this); }, set(v){ if (hay(v)) { this.textContent = texto(v); setTimeout(() => this.dispatchEvent(new Event('load')), 0); } else ds.set.call(this, v); }});
/* plantillas de Excel por grupos */
const ix = () => ix.v || (ix.v = JSON.parse(texto('xl-indice'))), cab = {};
window.CIU_PACK = {
  async xl(k, code) { const g = (ix()[k] || {})[code]; if (g === undefined) return {}; if (cab.k !== k + g) { cab.k = k + g; cab.v = JSON.parse(texto('xl/' + k + '/' + g)); } return cab.v; },
  async img(k, n) { return JSON.parse(texto('xl/' + k + '_i' + n)); }
};
/* páginas dentro de marcos: cada una recibe lo guardado y devuelve lo que guarda */
const marcos = new Map();
const hacer = (ruta) => { const g = {}; for (const k of Object.keys(LS)) if (/^ciu|^lc|^sim|^CIU/i.test(k) || LS.length < 60) g[k] = LS.getItem(k);
  const pre = '<script>window.__RUTA=' + JSON.stringify('/' + ruta) + ';(()=>{const p={getItem(k){return Object.prototype.hasOwnProperty.call(this,k)?this[k]:null},setItem(k,v){this[k]=String(v);av({k,v:String(v)})},removeItem(k){delete this[k];av({k})},clear(){for(const k of Object.keys(this))this.removeItem(k)},key(i){return Object.keys(this)[i]??null}},av=m=>parent.postMessage(Object.assign({ciu:"ls"},m),"*");for(const n of Object.keys(p))Object.defineProperty(p,n,{enumerable:false});const s=Object.assign(Object.create(p),' + JSON.stringify(g).replace(/</g, '\\u003c') + ');Object.defineProperty(window,"localStorage",{value:s,configurable:true});for(const n of ["pushState","replaceState"]){const f=history[n].bind(history);history[n]=(...a)=>{try{return f(...a)}catch(e){}}}})()</' + 'script>';
  const t = texto(ruta), i = t.search(/<head[^>]*>/i), j = i < 0 ? 0 : t.indexOf('>', i) + 1; return URL.createObjectURL(new Blob([t.slice(0, j), pre, t.slice(j)], {type:'text/html;charset=utf-8'})); };
addEventListener('message', e => { const m = e.data; if (!m || m.ciu !== 'ls' || typeof m.k !== 'string') return; if (![...document.querySelectorAll('iframe')].some(f => f.contentWindow === e.source)) return; try { m.v === undefined ? LS.removeItem(m.k) : LS.setItem(m.k, m.v); } catch (x) {} });
const sa = Element.prototype.setAttribute, ga = Element.prototype.getAttribute;
HTMLIFrameElement.prototype.setAttribute = function (n, v) { if (n !== 'src') return sa.call(this, n, v); const [r, h] = String(v).split(/#(.*)/s); if (!hay(r)) return sa.call(this, n, v);
  const m = marcos.get(this) || {}; if (m.r !== r) { if (m.u) URL.revokeObjectURL(m.u); m.r = r; m.u = hacer(r); } m.l = String(v); marcos.set(this, m); sa.call(this, 'src', m.u + (h ? '#' + h : '')); };
HTMLIFrameElement.prototype.getAttribute = function (n) { const m = marcos.get(this); return n === 'src' && m ? m.l : ga.call(this, n); };
/* simuladores: capa propia con botón para volver */
let capa = null; const cierra = () => { if (!capa) return; const f = capa.querySelector('iframe'); const m = marcos.get(f); if (m) URL.revokeObjectURL(m.u); marcos.delete(f); capa.remove(); capa = null; };
const abreSim = h => { cierra(); capa = document.createElement('div'); capa.id = 'c-simu'; capa.innerHTML = '<div class="b"><button type="button" aria-label="Volver a la calculadora">← Volver</button><span>Simulador</span></div><p role="status">Abriendo el simulador…</p>'; document.body.appendChild(capa); capa.querySelector('button').onclick = cierra; const c = capa;
  setTimeout(() => { if (capa !== c) return; const f = document.createElement('iframe'); f.title = 'Simulador interactivo'; f.allow = 'fullscreen'; f.setAttribute('src', 'simuladores.html#' + h); f.onload = () => { const p = c.querySelector('p'); if (p) p.remove(); }; c.appendChild(f); }, 60); };
document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href^="simuladores.html"]'); if (!a) return; e.preventDefault(); e.stopPropagation(); abreSim((a.getAttribute('href').split('#')[1]) || ''); }, true);
addEventListener('hashchange', cierra); document.addEventListener('keydown', e => { if (e.key === 'Escape') cierra(); });
const css = document.createElement('style'); css.textContent = '#c-simu{position:fixed;inset:0;z-index:999;background:#000;display:flex;flex-direction:column}#c-simu .b{display:flex;align-items:center;gap:12px;padding:calc(6px + env(safe-area-inset-top)) 10px 6px;border-bottom:1px solid #1f292d;color:#88a1ab;font-size:14px}#c-simu button{min-height:44px;padding:0 16px;border-radius:12px;border:1px solid #1b7aa0;background:#111314;color:#82d6f8;font-weight:600}#c-simu iframe{flex:1;border:0;width:100%}#c-simu p{color:#88a1ab;text-align:center;margin:40px 16px}'; document.head.appendChild(css);
})();
