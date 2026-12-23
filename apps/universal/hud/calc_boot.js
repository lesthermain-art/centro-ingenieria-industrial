/* aviso de que la página corre dentro de la app */
if(window.parent!==window)document.documentElement.classList.add('en-app');
/* marca cada sección de la hoja por su título para ordenarla en hud.css: no mueve ni cambia contenido */
(()=>{const T=[['datos',/^\W*\d*\W*(datos|entradas)/i],['res',/^\W*\d*\W*resultados/i],['ver',/^\W*\d*\W*verificaci/i],['graf',/^\W*\d*\W*gr[aá]fica/i],['para',/^\W*\d*\W*para qu/i],['form',/^\W*\d*\W*f[oó]rmula/i],['esq',/^\W*\d*\W*esquema/i]];
const m=()=>{document.querySelectorAll('.card:not(.ord)').forEach(c=>{const s=[...c.children].filter(e=>e.matches('section.sec'));let d=0;s.forEach(e=>{const h=e.querySelector('.sec-t,h2');const t=T.find(x=>x[1].test(h?h.textContent.trim():''));if(t&&!c.querySelector(':scope>[data-s='+t[0]+']')){e.dataset.s=t[0];if(t[0]==='datos')d=1}});if(d)c.classList.add('ord')});
document.querySelectorAll('.ph small').forEach(e=>{if(/celdas azules/.test(e.textContent))e.textContent=e.textContent.replace('celdas azules','celdas de datos')});
/* rótulos sin número: el orden lo da la hoja */
document.querySelectorAll('h2.sec:not([data-n])').forEach(h=>{h.dataset.n=1;const t=h.firstChild;if(t&&t.nodeType===3)t.nodeValue=t.nodeValue.replace(/^\s*\d+\s*·\s*/,'')})};
new MutationObserver(m).observe(document.documentElement,{childList:true,subtree:true});addEventListener('DOMContentLoaded',m)})();
