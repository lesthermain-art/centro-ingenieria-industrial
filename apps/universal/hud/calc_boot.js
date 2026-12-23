/* aviso de que la página corre dentro de la app */
if(window.parent!==window)document.documentElement.classList.add('en-app');
/* marca cada sección de la hoja por su título para ordenarla en hud.css: no mueve ni cambia contenido */
(()=>{const T=[['datos',/^\W*\d*\W*(datos|entradas)/i],['res',/^\W*\d*\W*resultados/i],['ver',/^\W*\d*\W*verificaci/i],['graf',/^\W*\d*\W*gr[aá]fica/i],['para',/^\W*\d*\W*para qu/i],['form',/^\W*\d*\W*f[oó]rmula/i],['esq',/^\W*\d*\W*esquema/i]];
const m=()=>{document.querySelectorAll('.card:not(.ord)').forEach(c=>{const s=[...c.children].filter(e=>e.matches('section.sec'));let d=0;s.forEach(e=>{const h=e.querySelector('.sec-t,h2');const t=T.find(x=>x[1].test(h?h.textContent.trim():''));if(t&&!c.querySelector(':scope>[data-s='+t[0]+']')){e.dataset.s=t[0];if(t[0]==='datos')d=1}});if(d)c.classList.add('ord')});
document.querySelectorAll('.ph small').forEach(e=>{if(/celdas azules/.test(e.textContent))e.textContent=e.textContent.replace('celdas azules','celdas de datos')});
/* rótulos sin número: el orden lo da la hoja */
document.querySelectorAll('h2.sec:not([data-n])').forEach(h=>{h.dataset.n=1;const t=h.firstChild;if(t&&t.nodeType===3)t.nodeValue=t.nodeValue.replace(/^\s*\d+\s*·\s*/,'')})};
new MutationObserver(m).observe(document.documentElement,{childList:true,subtree:true});addEventListener('DOMContentLoaded',m)})();
/* paquete sin internet (file://): el navegador no deja que la app lea esta página, así que se hablan por mensajes. En el enlace esto no se usa */
if(window.parent!==window&&location.protocol==='file:'){const aApp=m=>window.parent.postMessage(Object.assign({ciu:1},m),'*');
const cargarS=u=>new Promise((ok,mal)=>{const e=document.createElement('script');e.src=u;e.onload=ok;e.onerror=mal;document.head.appendChild(e)});
const modulo=/\/mod\//.test(location.pathname);
if(modulo){window.CIU_HUB_MSG={toast:t=>aApp({fn:'toast',a:[t]}),informe:o=>aApp({fn:'informe',a:[JSON.parse(JSON.stringify(o))]}),irCalc:(c,k)=>aApp({fn:'irCalc',a:[c,k]}),irLibro:(b,p)=>aApp({fn:'irLibro',a:[b,p]})};addEventListener('load',()=>aApp({modulo:1,inf:!!(window.CIU&&typeof window.CIU.alInforme==='function')}))}
addEventListener('message',async e=>{const m=e.data;if(e.source!==window.parent||!m||m.ciu!=='pide')return;try{
if(modulo){aApp({id:m.id,inf:JSON.parse(JSON.stringify(window.CIU.alInforme()||null))});return}
if(!window.CIU_INFORME)await cargarS('../informe.js');if(!window.CIU_XL){await cargarS('../motor_hoja.js');await cargarS('../excel_vivo.js')}
const inf=JSON.parse(JSON.stringify(CIU_INFORME.extraer(window,m.meta)));try{inf.graficas=await CIU_INFORME.graficas(window)}catch(x){}
aApp({id:m.id,inf,valores:CIU_XL.leer(window)})}catch(x){aApp({id:m.id,error:String(x)})}})}
