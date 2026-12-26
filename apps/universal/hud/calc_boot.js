/* aviso de que la página corre dentro de la app */
if(window.parent!==window)document.documentElement.classList.add('en-app');
/* marca cada sección de la hoja por su título para ordenarla en hud.css: no mueve ni cambia contenido */
(()=>{const T=[['datos',/^\W*\d*\W*(datos|entradas)/i],['res',/^\W*\d*\W*resultados/i],['ver',/^\W*\d*\W*verificaci/i],['graf',/^\W*\d*\W*gr[aá]fica/i],['para',/^\W*\d*\W*para qu/i],['form',/^\W*\d*\W*f[oó]rmula/i],['esq',/^\W*\d*\W*esquema/i]];
const m=()=>{document.querySelectorAll('.card:not(.ord)').forEach(c=>{const s=[...c.children].filter(e=>e.matches('section.sec'));let d=0;s.forEach(e=>{const h=e.querySelector('.sec-t,h2');const t=T.find(x=>x[1].test(h?h.textContent.trim():''));if(t&&!c.querySelector(':scope>[data-s='+t[0]+']')){e.dataset.s=t[0];if(t[0]==='datos')d=1}});if(d)c.classList.add('ord')});
document.querySelectorAll('.ph small').forEach(e=>{if(/celdas azules/.test(e.textContent))e.textContent=e.textContent.replace('celdas azules','celdas de datos')});
/* rótulos sin número: el orden lo da la hoja */
document.querySelectorAll('h2.sec:not([data-n])').forEach(h=>{h.dataset.n=1;const t=h.firstChild;if(t&&t.nodeType===3)t.nodeValue=t.nodeValue.replace(/^\s*\d+\s*·\s*/,'')})};
/* nombres para el lector de pantalla y el teclado: selectores de unidad, casillas de tablas, gráficas y tablas que se desplazan */
const T1=e=>e?e.textContent.replace(/\s+/g,' ').trim():'';const nombra=()=>{
document.querySelectorAll('select:not([aria-label]):not([data-nm])').forEach(e=>{e.dataset.nm=1;if((e.labels&&e.labels.length)||e.getAttribute('aria-labelledby')||e.title)return;const f=e.closest('.inp,.in,.irow,.row,tr,.campo,.fld,.field,label')||e.parentElement;const l=f&&f.querySelector('label,.lab,.l,.t,th,td');const t=l?T1(l):'';e.setAttribute('aria-label',(e.dataset.u!==undefined||e.classList.contains('unit')?'Unidad de ':'')+(t||'esta entrada'))});
document.querySelectorAll('input[title]:not([aria-label])').forEach(e=>{if(!(e.labels&&e.labels.length))e.setAttribute('aria-label',e.title)});
document.querySelectorAll('svg[role=img]:not([aria-label]):not([aria-labelledby])').forEach(e=>{if(e.querySelector('title'))return;const s=e.closest('section,.card,.panel,details'),h=s&&s.querySelector('.sec-t,.ph,h2,h3,summary');e.setAttribute('aria-label',T1(h)||'Gráfica de la calculadora')});
document.querySelectorAll('.tscroll:not([tabindex]),.tbl:not([tabindex]),.tw:not([tabindex])').forEach(e=>{if(e.scrollWidth>e.clientWidth+1&&!e.querySelector('input,select,a,button')){e.tabIndex=0;e.setAttribute('role','region');const s=e.closest('section,.card,.panel'),h=s&&s.querySelector('.sec-t,.ph,h2,h3');e.setAttribute('aria-label',T1(h)||'Tabla')}});
document.querySelectorAll('[role=tooltip]:empty').forEach(e=>e.setAttribute('aria-hidden','true'));
if(document.body&&!document.querySelector('main,[role=main]')){const c=[...document.body.children].filter(e=>e.matches('div,section'));if(c.length){const g=c.length>1?null:c[0];if(g)g.setAttribute('role','main');else{const q=c.sort((a,b)=>b.innerHTML.length-a.innerHTML.length)[0];q.setAttribute('role','main')}}}};
/* dentro de la app: acceso a compartir al pie de los resultados, y el botón flotante se aparta mientras se baja */
const comparte=()=>{if(window.parent===window||/\/mod\//.test(location.pathname)||document.querySelector('.ciu-comp'))return;const s=document.querySelector('[data-s=res]')||document.querySelector('.card.res')||(e=>e&&(e.closest('section,.card,.panel')||e))(document.querySelector('#res,.results,.resultados,.res-row,.orow,td.out'));if(!s)return;const b=document.createElement('button');b.type='button';b.className='ciu-comp';b.textContent='Compartir: reporte para junta y Excel';b.onclick=()=>{try{parent.document.querySelector('#c-inf').click()}catch(e){parent.postMessage({ciu:1,fn:'abrirInforme'},'*')}};s.appendChild(b)};
let yA=0;addEventListener('scroll',()=>{const y=scrollY;if(Math.abs(y-yA)<8)return;document.documentElement.classList.toggle('baja',y>yA&&y>40);yA=y},{passive:true});
let esp=0;new MutationObserver(()=>{if(esp)return;esp=setTimeout(()=>{esp=0;try{nombra();comparte()}catch(e){}},250)}).observe(document.documentElement,{childList:true,subtree:true});addEventListener('load',()=>{nombra();comparte()});
new MutationObserver(m).observe(document.documentElement,{childList:true,subtree:true});addEventListener('DOMContentLoaded',m)})();
/* paquete sin internet (file://): el navegador no deja que la app lea esta página, así que se hablan por mensajes. En el enlace esto no se usa */
if(window.parent!==window&&location.protocol==='file:'){const aApp=m=>window.parent.postMessage(Object.assign({ciu:1},m),'*');
const cargarS=u=>new Promise((ok,mal)=>{const e=document.createElement('script');e.src=u;e.onload=ok;e.onerror=mal;document.head.appendChild(e)});
const modulo=/\/mod\//.test(location.pathname);
if(modulo){window.CIU_HUB_MSG={toast:t=>aApp({fn:'toast',a:[t]}),informe:o=>aApp({fn:'informe',a:[JSON.parse(JSON.stringify(o))]}),irCalc:(c,k)=>aApp({fn:'irCalc',a:[c,k]}),irLibro:(b,p)=>aApp({fn:'irLibro',a:[b,p]})};addEventListener('load',()=>aApp({modulo:1,inf:!!(window.CIU&&typeof window.CIU.alInforme==='function')}))}
addEventListener('message',async e=>{const m=e.data;if(e.source!==window.parent||!m||m.ciu!=='pide')return;try{
if(modulo){aApp({id:m.id,inf:JSON.parse(JSON.stringify(window.CIU.alInforme()||null))});return}
if(!window.CIU_INFORME)await cargarS('../informe.js');if(!window.CIU_XL){await cargarS('../motor_hoja.js');await cargarS('../excel_superior.js');await cargarS('../excel_vivo.js')}
const inf=JSON.parse(JSON.stringify(CIU_INFORME.extraer(window,m.meta)));try{inf.graficas=await CIU_INFORME.graficas(window)}catch(x){}
aApp({id:m.id,inf,valores:CIU_XL.leer(window)})}catch(x){aApp({id:m.id,error:String(x)})}})}
