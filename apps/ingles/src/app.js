/* Interfaz. Orden: utilidades, estado, voz, vistas, sesión de ejercicios, arranque */
{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const H=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const app=$('#app'),av=$('#av');
const IC={casa:'M3 11.5 12 4l9 7.5M5.5 10v10h13V10',cons:'M4 5h7v6H4zM13 13h7v6h-7zM11 8h6v5M7 11v5h6',tiempo:'M3 12h18M7 9v6M12 5v14M17 9v6',lupa:'M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13ZM15.5 15.5 20 20',rep:'M4 12a8 8 0 1 1 2.6 5.9M4 20v-5h5',voz:'M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11',atras:'M15 5l-7 7 7 7',x:'M6 6l12 12M18 6 6 18',pdf:'M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h6',graf:'M4 20h16M7 20v-7M12 20V6M17 20v-10',lista:'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',ex:'M5 4h14v16H5zM8.5 12l2.5 2.5L15.5 9.5'};
const ic=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n]}"/></svg>`;
const conToque=t=>t.split(/([A-Za-z]+(?:['’][A-Za-z]+)?['’]?)/).map((w,i)=>{if(i%2===0)return H(w);const g=w.toLowerCase().replace(/’/g,"'"),k=GLOS[g]?g:GLOS[g.replace(/'$/,'')]?g.replace(/'$/,''):'';return k?`<span data-g="${H(k)}">${H(w)}</span>`:H(w)}).join('');
/* [texto]a marca el papel de la palabra: s sujeto, a ayudante, v verbo, c complemento */
const marca=t=>t.split(/(\[[^\]]+\][savcn](?![a-z]))/).map((p,i)=>{if(i%2===0)return p.split(/(\([^)]*\))/).map((q,j)=>j%2?`<span class="sub">${H(q)}</span>`:conToque(q)).join('');const m=p.match(/^\[(.+)\](.)$/);return `<m-${m[2]==='n'?'a':m[2]}>${conToque(m[1])}</m-${m[2]==='n'?'a':m[2]}>`}).join('');
const limpio=t=>t.replace(/\[([^\]]+)\][savcn](?![a-z])/g,'$1');
const bot=(t,x='')=>`<button class="oir" data-oir="${H(t)}" aria-label="Escuchar: ${H(t)}" ${x}>${ic('voz')}</button>`;
const bloq=b=>`<div class="bq">${b.map((q,i)=>`${i?'<i aria-hidden="true">+</i>':''}<span class="k ${q[0]}"><b>${H(q[2])}</b>${H(q[1])}</span>`).join('')}</div>`;
const mezcla=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const DIA=()=>{const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)};
let avT;const aviso=(h,ms=3200)=>{av.innerHTML=h;clearTimeout(avT);avT=setTimeout(()=>av.textContent='',ms)};

/* ---- estado ---- */
const CL='gramatica-ingles:v1',CLS='gramatica-ingles:sesion',PASOS=[1,3,7,14];
const vacio=()=>({v:1,reset:0,les:{},rev:{},ex:{},niv:[],cfg:{}});
const valido=s=>{if(!s||typeof s!=='object'||s.v!==1)return null;const o=vacio();o.reset=+s.reset||0;
  for(const k in s.les||{})if(LID[k]&&isFinite(s.les[k].b))o.les[k]={b:Math.max(0,Math.min(100,+s.les[k].b)),t:+s.les[k].t||0};
  for(const k in s.rev||{}){const r=s.rev[k];if(EJ[k]&&r&&isFinite(r.s)&&isFinite(r.d))o.rev[k]={s:+r.s,d:+r.d,t:+r.t||0}}
  for(const k in s.ex||{})if(NIVELES[k-1]&&isFinite(s.ex[k].b))o.ex[k]={b:+s.ex[k].b,u:+s.ex[k].u||0,t:+s.ex[k].t||0};
  if(Array.isArray(s.niv))o.niv=s.niv.filter(x=>x&&isFinite(x.t)&&EXN[x.v-1]&&(x.n===''||BANDAS.includes(x.n))&&Array.isArray(x.b)&&x.b.length===4&&Array.isArray(x.h)&&x.h.length===3).map(x=>({t:+x.t,v:+x.v,n:x.n,b:x.b.map(Number),h:x.h.map(y=>y==null?null:+y),m:+x.m||0})).slice(-60);
  o.cfg={lento:!!(s.cfg&&s.cfg.lento)};return o};
const EJ={};LEC.forEach(l=>l.x.forEach(e=>EJ[e.id]=e));
const lee=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
const pon=(k,v)=>{try{v===null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
let st=valido(lee(CL))||vacio(),hayDisco=true;
const une=(a,b)=>{if(a.reset!==b.reset)return a.reset>b.reset?a:b;const o=vacio();o.reset=a.reset;o.cfg=a.cfg;
  for(const k of new Set([...Object.keys(a.les),...Object.keys(b.les)])){const p=a.les[k],q=b.les[k];o.les[k]=!p?q:!q?p:{b:Math.max(p.b,q.b),t:Math.max(p.t,q.t)}}
  for(const k of new Set([...Object.keys(a.rev),...Object.keys(b.rev)])){const p=a.rev[k],q=b.rev[k];o.rev[k]=!p?q:!q?p:p.t>=q.t?p:q}
  for(const k of new Set([...Object.keys(a.ex),...Object.keys(b.ex)])){const p=a.ex[k],q=b.ex[k];o.ex[k]=!p?q:!q?p:{b:Math.max(p.b,q.b),u:p.t>=q.t?p.u:q.u,t:Math.max(p.t,q.t)}}
  o.niv=[...new Map([...(a.niv||[]),...(b.niv||[])].map(x=>[x.t,x])).values()].sort((x,y)=>x.t-y.t).slice(-60);
  return o};
let nube=null,nuT,nuOcupada=false,nuOtra=false;
const guarda=()=>{hayDisco=pon(CL,st);if(nube){clearTimeout(nuT);nuT=setTimeout(sube,900)}};
/* una escritura a la vez; la copia en la cuenta solo existe cuando se abre desde el enlace */
async function sube(){if(nuOcupada){nuOtra=true;return}nuOcupada=true;try{await nube.set(JSON.parse(JSON.stringify(st)))}catch(e){}nuOcupada=false;if(nuOtra){nuOtra=false;sube()}}
let descargas=null,vozC=null;
async function conecta(){
  if(!window.claude||!claude.use)return;
  claude.use('downloads').then(d=>descargas=d,()=>{});claude.use('tts').then(d=>vozC=d,()=>{});
  try{const [db,u]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!u)return;const id=await u.id();if(!id)return;
    const doc=db.doc('data/users/'+id+'/progreso');const s=await doc.get();if(s.metadata&&s.metadata.fromCache&&!s.exists)return;
    const r=s.exists?valido(JSON.parse(JSON.stringify(s.data()))):null;const antes=JSON.stringify(st);if(r)st=une(st,r);nube=doc;
    if(JSON.stringify(st)!==antes){hayDisco=pon(CL,st);if(!S&&!N)pinta(true)}
    if(!r||JSON.stringify(r)!==JSON.stringify(st))sube();
  }catch(e){}
}
const cls=p=>p==null?'':p>=80?'ok':p>=60?'rev':'mal';
const PAL={ok:'Dominado',rev:'Repasar',mal:'Volver a ver','':'Nueva'};
const est=p=>`<span class="est ${cls(p)}">${PAL[cls(p)]}${p==null?'':` ${Math.round(p)} %`}</span>`;
const notaL=id=>st.les[id]?st.les[id].b:null;
const pend=()=>Object.keys(st.rev).filter(k=>st.rev[k].s<4);
const toca=()=>pend().filter(k=>st.rev[k].d<=DIA());
const fallo=id=>{st.rev[id]={s:0,d:DIA()+1,t:Date.now()}};
const acierto=id=>{const r=st.rev[id];if(!r||r.s>3)return;const s=r.s+1;st.rev[id]={s,d:DIA()+(PASOS[s]||0),t:Date.now()}};
const sigue=()=>LEC.find(l=>!((notaL(l.id)??0)>=80))||null;

/* ---- voz ---- */
let voces=[];const SS=window.speechSynthesis,cargaV=()=>{try{voces=SS?SS.getVoices():[]}catch(e){voces=[]}};cargaV();if(SS&&SS.addEventListener)SS.addEventListener('voiceschanged',cargaV);
const vozEn=()=>{const e=voces.filter(v=>/^en([-_]|$)/i.test(v.lang));return e.find(v=>/en[-_]US/i.test(v.lang)&&v.localService)||e.find(v=>/en[-_]US/i.test(v.lang))||e[0]};
async function di(t,b,exa){
  t=t.replace(/’/g,"'");$$('.oir.on').forEach(x=>x.classList.remove('on'));const fin=()=>b&&b.classList.remove('on');if(b)b.classList.add('on');
  cargaV();const v=vozEn();
  if(SS&&v){try{SS.cancel();const u=new SpeechSynthesisUtterance(t);u.voice=v;u.lang=v.lang;u.rate=st.cfg.lento&&!exa?.65:.92;u.onend=u.onerror=fin;SS.speak(u);window._u=u;return true}catch(e){}}
  if(vozC){try{await vozC.speak(t,{language:'en',rate:st.cfg.lento&&!exa?.7:1});fin();return true}catch(e){fin();if(e&&/stop|interrupt|replaced/.test(e.code||''))return}}
  fin();aviso('Este dispositivo no tiene voz en inglés, así que no hay audio. Todo lo demás funciona igual.',5000);return false;
}

/* ---- vistas ---- */
let nivelV=0;
const cab=(t,atras)=>`<header class="cab">${atras?`<a class="vol" href="${atras}" aria-label="Volver">${ic('atras')}</a>`:''}<h1 tabindex="-1">${t}</h1></header>`;
function arco(r,a,b){const p=x=>{const q=(x-90)*Math.PI/180;return (180+r*Math.cos(q)).toFixed(2)+' '+(180+r*Math.sin(q)).toFixed(2)};return `M${p(a)}A${r} ${r} 0 ${b-a>180?1:0} 1 ${p(b)}`}
function reactor(){
  const D=[270,0,90,180];let g='';
  NIVELES.forEach((N,i)=>{const L=LEC.filter(l=>l.n===N.n),a=D[i]+7,w=76/L.length;
    g+=`<g class="co" data-niv="${N.n}" data-on="${N.n===nivelV?1:0}"><path class="mar" d="${arco(150,a-1.5,a+77.5)}"/><path class="mar" d="${arco(117,a-1.5,a+77.5)}"/>${L.map((l,j)=>`<path class="seg ${cls(notaL(l.id))}" d="${arco(133.5,a+j*w+.7,a+(j+1)*w-.7)}"/>`).join('')}</g>`});
  const tic=(r1,r2,n,c)=>`<path d="${Array.from({length:n},(_,i)=>{const q=i*2*Math.PI/n;return `M${(180+r1*Math.cos(q)).toFixed(1)} ${(180+r1*Math.sin(q)).toFixed(1)}L${(180+r2*Math.cos(q)).toFixed(1)} ${(180+r2*Math.sin(q)).toFixed(1)}`}).join('')}" stroke="${c}" stroke-width="1.2" fill="none"/>`;
  return `<svg viewBox="0 0 360 360" aria-hidden="true"><defs><radialGradient id="gl"><stop offset="0" stop-color="#1b7aa0" stop-opacity=".85"/><stop offset=".45" stop-color="#1b7aa0" stop-opacity=".34"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>
  <circle cx="180" cy="180" r="112" fill="url(#gl)"/><g class="gira">${tic(160,166,90,'#2c4650')}<path d="${arco(163,20,70)}" stroke="#35c3f3" stroke-width="1.6" fill="none"/><path d="${arco(163,200,236)}" stroke="#35c3f3" stroke-width="1.6" fill="none"/></g>
  <path d="M46 46 20 22M314 46 340 22M314 314 340 338M46 314 20 338" stroke="#35c3f3" stroke-width="1.2"/>${[[46,46],[314,46],[314,314],[46,314]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="3.4" fill="#000" stroke="#35c3f3" stroke-width="1.4"/>`).join('')}
  ${g}<g class="gira r">${tic(97,105,36,'#35c3f3')}</g><circle cx="180" cy="180" r="88" fill="none" stroke="#1b7aa0" stroke-width="5"/><circle cx="180" cy="180" r="80" fill="none" stroke="#a5e9ff" stroke-width="1.4"/><circle cx="180" cy="180" r="73" fill="#02090d" fill-opacity=".72" stroke="#1f292d"/></svg>`;
}
function vInicio(){
  const s=sigue();if(!nivelV)nivelV=s?s.n:1;
  const n=toca().length,dom=n2=>LEC.filter(l=>l.n===n2&&notaL(l.id)>=80).length,tot=n2=>LEC.filter(l=>l.n===n2).length,N=NIVELES[nivelV-1];
  const em=Object.keys(st.les).length;
  app.innerHTML=`<header class="cab"><h1 tabindex="-1">Gramática esencial del inglés</h1></header><div class="ini"><div class="izq">
  <div class="reac">${NIVELES.map(x=>`<button class="niv" data-niv="${x.n}" aria-pressed="${x.n===nivelV}"><b>${x.t}</b>Nivel ${x.n}: ${dom(x.n)} de ${tot(x.n)}</button>`).join('')}${reactor()}
  <a class="nuc" href="#${s?'leccion-'+s.id:'examen-4'}"><b>${s?(em?'Continuar':'Empezar'):'Completo'}</b><span>${s?s.t.split(':')[0]:'Haga el examen final'}</span></a></div></div>
  <div class="der">${n?`<a class="hoy" href="#repaso" style="margin-bottom:22px">${ic('rep')}<span><b>Hoy toca repasar ${n} ${n===1?'ejercicio':'ejercicios'}</b><br><span class="sub peq">Son los que falló antes</span></span></a>`:''}
  <a class="hoy" href="#nivel" style="margin-bottom:26px">${ic('ex')}<span><b>${ultN()?`Su nivel: ${ultN().n||'antes de A1'}`:'Examen de nivel'}</b><br><span class="sub peq">${leeN()?'Tiene un examen a medias':ultN()?'Ver el resultado o hacer otra variante':'Calcule su nivel, de A1 a B2'}</span></span></a>
  <h2>Nivel ${N.n}. ${N.t}</h2><p class="sub" style="margin:2px 0 12px">${N.d}.</p>
  <ul class="lis">${LEC.filter(l=>l.n===N.n).map((l,i)=>`<li><a href="#leccion-${l.id}"><span class="n">${i+1}</span><span class="tt">${H(l.t)}</span>${est(notaL(l.id))}</a></li>`).join('')}</ul>
  <a class="b w exm" href="#examen-${N.n}">${ic('ex')}Examen del nivel ${N.n}${st.ex[N.n]?`: mejor nota ${st.ex[N.n].b} %`:''}</a>
  <h2 style="margin:30px 0 12px">Herramientas</h2><div class="her"><button data-a="pdf">${ic('pdf')}Guía de bolsillo en PDF</button><a href="#verbos">${ic('lista')}25 verbos irregulares</a><a href="#practica">${ic('cons')}Práctica sin fin</a><a href="#progreso">${ic('graf')}Mi progreso</a></div></div></div>`;
}
const FM=['Afirmativa','Negativa','Pregunta','Respuesta corta'];
const tabIrr=l=>`<table class="irr"><thead><tr><th>Base</th><th>Pasado</th><th>Participio</th><th>Español</th></tr></thead><tbody>${l.map(v=>`<tr><td><button data-oir="${H([v[0],v[1],v[2]].join(', ').replace(/ \(se lee «red»\)/,'').replace(/ \/ /g,', '))}" aria-label="Escuchar ${v[0]}">${v[0]}</button></td><td>${v[1]}</td><td>${v[2]}</td><td class="sub">${v[3]}</td></tr>`).join('')}</tbody></table>`;
const tarjeta=l=>`<div class="tarj"><h3>${H(l.t)}</h3><ul>${l.r.map(r=>`<li>${H(r)}</li>`).join('')}</ul></div>`;
function vLeccion(id){
  const l=LID[id];if(!l)return ir('inicio');nivelV=l.n;const g=lee(CLS),mitad=g&&g.k==='lec'&&g.l===id&&g.i>0&&g.i<10,nx=LEC[l.i+1];
  app.innerHTML=`<article class="lec">${cab(H(l.t),'#inicio')}
  <section><p class="para">${H(l.q)}</p></section>
  <section><h2>Fórmula</h2>${l.f.map(f=>`<div class="fml"><h3>${H(f[0])}</h3>${bloq(bloques(f[1]))}</div>`).join('')}
  <dl class="don"><div><dt style="color:var(--t2);font-weight:400">Donde:</dt><dd></dd></div>${l.d.map(d=>`<div><dt>${H(d[0])}</dt><dd>${H(d[1])}</dd></div>`).join('')}</dl></section>
  ${l.irr?`<section><h2>Los 25 verbos</h2><p class="sub peq" style="margin-bottom:8px">Toque un verbo para escuchar sus tres formas.</p>${tabIrr(l.irr)}</section>`:''}
  <section><h2>Las cuatro formas</h2><table class="tab"><tbody>${l.tb.map((c,i)=>`<tr><th scope="row">${FM[i]}</th><td>${c.map(t=>`<p>${marca(t)}</p>`).join('')}</td></tr>`).join('')}</tbody></table>${l.nt?`<p class="sub" style="margin-top:12px">${H(l.nt)}</p>`:''}</section>
  <section><h2>Ejemplos</h2><ul class="eje">${l.ej.map(e=>`<li>${bot(limpio(e[0]))}<div><p class="en">${marca(e[0])}</p><p class="sub">${H(e[1])}</p></div></li>`).join('')}</ul><p class="sub peq" style="margin-top:8px">Toque una palabra en inglés para ver qué significa.</p></section>
  <section><h2>Error típico</h2><div class="err"><p class="no"><small>Incorrecto</small><span>${H(l.er[0])}</span></p><p class="si"><small>Correcto</small>${conToque(l.er[1])}</p></div><p style="margin-top:12px">${H(l.er[2])}</p></section>
  <section><h2>Ejercicios</h2><p class="sub" style="margin-bottom:14px">Son diez. ${notaL(id)==null?'Con 80 % la lección queda dominada.':`Su mejor nota: ${Math.round(notaL(id))} %.`}</p><button class="b p w" data-a="lec" data-l="${id}">${mitad?`Continuar en el ejercicio ${g.i+1}`:notaL(id)==null?'Empezar los ejercicios':'Hacerlos otra vez'}</button></section>
  <section><h2>Resumen</h2>${tarjeta(l)}</section>
  ${nx?`<a class="b w" href="#leccion-${nx.id}">Siguiente: ${H(nx.t)}</a>`:`<a class="b w" href="#examen-4">Ir al examen del nivel 4</a>`}</article>`;
}
/* constructor */
let K=Object.assign({s:3,v:2,c:0,t:'presente',f:'af',w:true},lee('gramatica-ingles:cons')||{});if(!VERB[K.v]||!SUJ[K.s]||!TENSE.some(t=>t[0]===K.t))K={s:3,v:2,c:0,t:'presente',f:'af',w:true};
function vCons(){
  if(!VERB[K.v].c[K.c])K.c=0;if(!permite(K.v,K.t))K.t='presente';pon('gramatica-ingles:cons',K);
  const o=construir(K),ch=(k,v,t,d)=>`<button class="ch" id="ch-${k}-${v}" data-k="${k}" data-v="${v}" aria-pressed="${String(K[k])===String(v)}" ${d?'disabled':''}>${H(t)}</button>`,V=VERB[K.v];
  app.innerHTML=cab('Constructor de oraciones')+`<div class="cons"><div class="sal0" aria-live="polite"><p class="gr">${bot(o.en)}<span>${conToque(o.en)}</span></p><p class="sub" style="padding-left:48px">${H(o.es)}</p></div><div class="ctl">
  <fieldset class="gru"><legend>Sujeto</legend><div class="chs">${SUJ.map((s,i)=>ch('s',i,s[0])).join('')}</div></fieldset>
  <fieldset class="gru"><legend>Forma</legend><div class="chs">${FORMA.map(f=>ch('f',f[0],f[1])).join('')}</div></fieldset>
  <fieldset class="gru"><legend>Tiempo</legend><div class="chs">${TENSE.map(t=>ch('t',t[0],t[1],!permite(K.v,t[0]))).join('')}</div>${permite(K.v,'continuo')?'':`<p class="sub peq" style="margin-top:8px">${may(V.b)} no se usa en continuo con este significado.</p>`}</fieldset>
  <fieldset class="gru"><legend>Verbo</legend><div class="chs">${VERB.map((v,i)=>ch('v',i,v.b)).join('')}</div></fieldset>
  <fieldset class="gru"><legend>Complemento</legend><div class="chs">${V.c.map((c,i)=>ch('c',i,c[0])).join('')}</div></fieldset>
  ${cuando(K.v,K.t)?`<label class="sw"><input type="checkbox" id="cons-w" ${K.w?'checked':''}>Agregar cuándo: ${cuando(K.v,K.t)[0]}</label>`:''}</div>
  <div class="sal">${bloq(o.b)}
  <h2 style="margin-top:24px">Qué cambió y por qué</h2><ul class="not" style="margin-top:10px">${o.n.map(n=>`<li>${H(n)}</li>`).join('')}</ul>
  ${o.r?`<p style="margin-top:16px"><span class="sub">Respuestas cortas:</span> ${o.r.map(conToque).join(' ')}</p>`:''}
  <div class="fila" style="margin-top:20px"><a class="b" href="#leccion-${K.v===0&&K.t==='presente'?'tobe':K.v===0&&K.t==='pasado'?'waswere':K.t==='presente'&&K.f!=='af'?'dodoes':K.t==='pasado'&&K.f!=='af'?'did':K.t==='pasado'&&/ed$/.test(V.p)?'pasadoreg':TLEC[K.t]}">Ver la lección</a><a class="b" href="#practica">Práctica sin fin</a></div></div></div>`;
}
/* línea de tiempo */
let T2=['pasadoreg','perfecto'];
function vTiempos(){
  const pista=m=>m.map(k=>k[0]==='p'?`<i class="p" style="left:${k[1]}%"></i>`:k[0]==='x'?`<i class="x" style="left:${k[1]}%"></i>`:k[0]==='r'?Array.from({length:k[3]},(_,i)=>`<i style="left:${k[1]+(k[2]-k[1])*i/(k[3]-1)}%"></i>`).join(''):`<i class="${k[0]==='b'?'dur':k[0]}" style="left:${k[1]}%;width:${k[2]-k[1]}%"></i>`).join('');
  const sel=TIEMPOS.filter(t=>T2.includes(t.id)),dif=sel.length===2&&DIFS[sel.map(s=>s.id).join('+')]||'';
  app.innerHTML=cab('Línea de tiempo')+`<p class="sub">Toque dos tiempos verbales para compararlos.</p>
  <div class="eje-t"><span>Pasado</span><span>Ahora</span><span>Futuro</span></div>
  <div class="tl">${TIEMPOS.map(t=>`<button id="tl-${t.id}" data-t2="${t.id}" aria-pressed="${T2.includes(t.id)}"><span>${t.t}</span><span class="pis" aria-hidden="true" style="display:block;background:none;padding:0">${pista(t.m)}</span></button>`).join('')}</div>
  <p class="sub peq" style="margin-top:10px">Puntos pequeños: se repite. Barra: dura. Punto grande: un momento. Línea cortada: ya estaba planeado. Raya vertical: terminó.</p>
  <div aria-live="polite">${dif?`<p class="dif">${H(dif)}</p>`:''}<div class="cmp">${sel.map(t=>`<article><h2>${t.t}</h2><p class="fx">${t.f}</p><p>${H(t.u)}</p><div class="lin">${bot(t.e)}<p>${conToque(t.e)}<br><span class="sub">${H(t.s)}</span></p></div><a class="b" href="#leccion-${t.id}">Ver la lección</a></article>`).join('')}</div></div>`;
}
/* buscador */
const sinT=t=>t.toLowerCase().replace(/[’‘]/g,"'").replace(/n't/g,'nt').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9' ]/g,' ').split(/\s+/).filter(Boolean);
const VACIAS=new Set('de la el los las un una y que se es en como cuando cual cuales uso usar usa usan utilizo digo decir dice diferencia entre para con por mi si no lo al del porque hay ingles son'.split(' '));
const DOCS=[...DUDAS.map(d=>({d,k:sinT(d.q+' '+d.k),kx:new Set(sinT(d.k))})),...LEC.map(l=>({l,k:sinT(l.t+' '+l.k+' '+l.t),kx:new Set(sinT(l.t+' '+l.k))}))];
const DF={};DOCS.forEach(d=>new Set(d.k).forEach(w=>DF[w]=(DF[w]||0)+1));
function busca(q){
  let w=sinT(q);const f=w.filter(x=>!VACIAS.has(x));if(f.length)w=f;w=[...new Set(w)];if(!w.length)return[];
  return DOCS.map(d=>{let s=0,n=0;w.forEach(x=>{let m=0;if(d.k.includes(x))m=(d.kx.has(x)?1.35:1)*Math.log(1+DOCS.length/DF[x]);else if(x.length>3){const y=d.k.find(z=>z.length>3&&(z.startsWith(x)||x.startsWith(z)));if(y)m=.6*Math.log(1+DOCS.length/DF[y])}if(m){s+=m;n++}});return{d,s:s*(n/w.length)*(d.d?1.3:1)}}).filter(r=>r.s>1).sort((a,b)=>b.s-a.s).slice(0,7).map(r=>r.d);
}
const IRR=LID.pasadoirr.irr;let ultQ='';
const SUG=['¿Cuándo uso do y cuándo does?','¿Cómo digo «hay»?','¿Cuándo uso in, on, at?','¿Cuál es la diferencia entre will y going to?','¿Cuándo uso presente perfecto y cuándo pasado simple?','¿Cómo digo «si tuviera… compraría»?'];
function vBuscar(){
  app.innerHTML=cab('Resolver una duda')+`<div class="lec"><div class="bus"><input id="q" type="search" autocomplete="off" enterkeyhint="search" placeholder="Ejemplo: cuándo uso do o does" aria-label="Escriba su duda" value="${H(ultQ)}"><button data-a="borraq" aria-label="Borrar">${ic('x')}</button></div><div id="rb" aria-live="polite"></div></div>`;resB();
}
function resB(){
  const r=$('#rb');if(!r)return;const q=ultQ.trim();
  if(!q){r.innerHTML=`<h2 style="margin-top:24px">Preguntas frecuentes</h2><div class="sug">${SUG.map(s=>`<button data-sug="${H(s)}">${H(s)}</button>`).join('')}</div>`;return}
  const L=busca(q),w=sinT(q),v=IRR.find(v=>w.some(x=>v.slice(0,3).join(' ').replace(/[()«»\/]/g,' ').split(/\s+/).includes(x)&&!['be','do','did','have','had','was','were','se','lee','done','been'].includes(x))||w.some(x=>sinT(v[3]).includes(x)&&!VACIAS.has(x))),g=w.length===1&&GLOS[w[0]];
  const irr=v?`<div><h2>${v[0]}, ${v[1]}, ${v[2]}</h2><p class="sub">${v[3]}. Verbo irregular: base, pasado y participio.</p><a class="ir" href="#verbos">Ver los 25 verbos</a></div>`:'';
  const glo=g?`<div><h2>${H(q)}</h2><p>${H(g)}</p></div>`:'';let prim=true;
  const h=L.map(d=>{const t=prim;prim=false;return d.d?`<div class="${t?'top':''}"><h2>${H(d.d.q)}</h2><p>${H(d.d.r)}</p><a class="ir" href="#leccion-${d.d.l}">Lección: ${H(LID[d.d.l].t)}</a></div>`:`<div class="${t?'top':''}"><h2>${H(d.l.t)}</h2><p>${H(d.l.q)}</p><a class="ir" href="#leccion-${d.l.id}">Abrir la lección</a></div>`}).join('');
  r.innerHTML=h||irr||glo?`<div class="rb">${w.length<=2?glo+irr+h:h+irr}</div>`:`<p style="margin-top:24px">No encontré esa duda. Pruebe con la palabra en inglés, por ejemplo «since», o con el tema: «futuro», «plurales», «comparar».</p>`;
}
/* repaso y progreso */
function vRepaso(){
  const p=pend(),h=toca(),D=DIA(),c=[0,1,2,3].map(s=>p.filter(k=>st.rev[k].s===s).length),pr=p.length&&!h.length?Math.min(...p.map(k=>st.rev[k].d))-D:0;
  app.innerHTML=cab('Repaso')+`<div class="lec"><p class="para">${h.length?`Hoy tiene ${h.length} ${h.length===1?'ejercicio':'ejercicios'} por repasar.`:p.length?`Hoy no toca nada. Vuelva ${pr===1?'mañana':`en ${pr} días`}.`:'Aquí aparecerán los ejercicios que falle en las lecciones y exámenes.'}</p>
  ${p.length?`<div class="cal">${PASOS.map((d,i)=>`<div><b>${c[i]}</b><span class="sub peq">${d===1?'1 día':d+' días'}</span></div>`).join('')}</div>`:''}
  <p class="sub" style="margin:14px 0 20px">Cada ejercicio vuelve al día siguiente de fallarlo. Si acierta, regresa a los 3, 7 y 14 días, y después sale de la lista. Si vuelve a fallar, empieza de nuevo.</p>
  ${h.length?`<button class="b p w" data-a="rep">Repasar ahora</button>`:p.length?`<button class="b w" data-a="adel">Practicarlos ya, sin cambiar las fechas</button>`:`<a class="b w" href="#practica">Práctica sin fin</a>`}</div>`;
}
function vProgreso(){
  app.innerHTML=cab('Mi progreso','#inicio')+`<div class="lec">${NIVELES.map(N=>{const L=LEC.filter(l=>l.n===N.n),d=L.filter(l=>notaL(l.id)>=80).length,e=st.ex[N.n];return `<div class="blo"><h2>Nivel ${N.n}. ${N.t}</h2><p class="sub">${d} de ${L.length} lecciones dominadas.</p><div style="display:flex;flex-wrap:wrap;gap:6px 18px;align-items:center"><span>Examen:</span>${e?est(e.b)+`<span class="sub peq">último intento ${e.u} %</span>`:'<span class="sub">sin hacer</span>'}</div></div>`}).join('')}
  <div class="blo"><h2>Nivel de inglés</h2><p class="sub">${ultN()?`Último resultado: ${ultN().n||'antes de A1'}, ${fechaN(ultN().t)}.`:'Todavía no ha hecho el examen de nivel.'}</p><a class="b" href="#nivel">${ultN()?'Ver mi nivel':'Ir al examen de nivel'}</a></div>
  <div class="blo"><h2>Audio</h2><label class="sw"><input type="checkbox" id="cfg-lento" ${st.cfg.lento?'checked':''}>Voz lenta</label></div>
  <div class="blo"><h2>Guardar o pasar a otro dispositivo</h2><p class="sub">${nube?'El progreso se guarda en este dispositivo y también en su cuenta de Claude, así que lo verá igual en el teléfono y en la computadora.':hayDisco?'El progreso se guarda en este dispositivo. Exporte una copia para llevarlo a otro.':'Este navegador no permite guardar. Exporte una copia antes de cerrar.'}</p>
  <div class="fila"><button class="b" data-a="exp">Exportar</button><button class="b" data-a="imp">Importar</button><button class="b d" data-a="bor">Borrar todo</button></div><input type="file" id="arch" accept=".json,application/json" hidden></div></div>`;
}
function vVerbos(){app.innerHTML=cab('25 verbos irregulares','#inicio')+`<div class="lec"><p class="sub" style="margin-bottom:14px">Toque un verbo para escuchar sus tres formas.</p>${tabIrr(IRR)}</div>`}
/* práctica sin fin */
let PT=lee('gramatica-ingles:prac')||['presente'];
function vPractica(){
  PT=PT.filter(t=>TENSE.some(x=>x[0]===t));
  app.innerHTML=cab('Práctica sin fin','#inicio')+`<div class="lec"><p class="para">Diez oraciones nuevas cada vez. Elija qué tiempos practicar.</p><div class="chs" style="margin:18px 0 24px">${TENSE.map(t=>`<button class="ch" id="pt-${t[0]}" data-pt="${t[0]}" aria-pressed="${PT.includes(t[0])}">${t[1]}</button>`).join('')}</div><button class="b p w" data-a="prac" ${PT.length?'':'disabled'}>Empezar</button><p class="sub peq" style="margin-top:14px">Esta práctica no cambia sus notas ni el repaso.</p></div>`;
}
const azar=n=>Math.floor(Math.random()*n);
function genera(i){
  let t,v;do{t=PT[azar(PT.length)];v=azar(VERB.length)}while(!permite(v,t));
  const s=azar(SUJ.length),c=azar(VERB[v].c.length),b={s,v,c,t,w:Math.random()<.5},A=construir({...b,f:'af'}),x=i%3,id='g'+i;
  const nom=TENSE.find(q=>q[0]===t)[1];
  if(x===0){const o=construir({...b,f:'ne'});return{id,k:'t',p:'Pase a negativa: '+A.en,ok:[o.en],w:o.n.join(' ')}}
  if(x===1){const o=construir({...b,f:'pr'});return{id,k:'t',p:'Pase a pregunta: '+A.en,ok:[o.en],w:o.n.join(' ')}}
  const f=FORMA[azar(3)][0],o=construir({...b,f});return{id,k:'o',p:o.es,ok:[o.en],w:nom+'. '+o.n.join(' ')};
}

/* ---- sesión de ejercicios (lección, repaso, práctica, examen) ---- */
let S=null;const INS={o:'Ordene las palabras',c:'Complete la oración',e:'Elija la opción correcta',x:'Corrija la oración',t:'Transforme la oración'};
const exam=()=>S.k==='ex';
function abre(o){S=Object.assign({i:0,r:[],falta:[]},o);document.body.classList.add('sesion');prep();window.scrollTo(0,0)}
function prep(){const e=S.q[S.i];S.fb=null;S.arm=[];S.sel=null;S.txt='';if(e.k==='o'){const w=e.ok[0].replace(/[.?!]$/,'').split(' ');S.fin=(e.ok[0].match(/[.?!]$/)||[''])[0];if(!/^(I|I'm|Ana|Ana's|Luis|My|English)$/.test(w[0])||w[0]==='My')w[0]=w[0].toLowerCase();let m;do m=mezcla(w.map((_,i)=>i));while(w.length>2&&m.every((x,i)=>x===i));S.pal=w;S.ord=m}if(e.k==='e')S.ops=mezcla(e.op);dib(true)}
function guardaS(){if(S&&S.k==='lec')pon(CLS,{k:'lec',l:S.l,i:S.i+(S.fb?1:0),r:S.r,falta:S.falta})}
function dib(nuevo){
  const e=S.q[S.i],f=S.fb;let z='',p='';
  if(e.k==='x'){p=`<p class="preg">${conToque(e.p)}</p><p class="sub" style="margin-top:6px">Debe decir: ${H(e.es)}</p>`}
  else if(e.k==='t'){const j=e.p.lastIndexOf(': ');p=`<p>${H(e.p.slice(0,j))}</p><p class="preg" style="margin-top:6px">${conT(e.p.slice(j+2))}</p>`}
  else if(e.k==='o')p=`<p class="preg">${H(e.p)}</p>`;
  else p=`<p class="preg">${conT(e.p).replace('___','<span class="hue"><span class="sr">espacio</span>&nbsp;</span>')}</p>`;
  if(e.k==='o')z=`<div class="arm" aria-label="Su oración">${S.arm.map((k,i)=>`<button data-q="${i}" ${f?'disabled':''}>${H(S.pal[k])}</button>`).join('')||'<span class="sub">Toque las palabras en orden</span>'}${S.arm.length===S.pal.length?`<span>${S.fin}</span>`:''}</div><div class="fic">${S.ord.map(k=>`<button data-w="${k}" ${S.arm.includes(k)||f?'disabled':''}>${H(S.pal[k])}</button>`).join('')}</div>`;
  else if(e.k==='e')z=`<div class="op">${S.ops.map((o,i)=>`<button data-op="${i}" aria-pressed="${S.sel===i}" class="${f&&!exam()?(e.ok.includes(o)?'si':S.sel===i?'no':''):''}" ${f?'disabled':''}>${H(o)}</button>`).join('')}</div>`;
  else z=`<textarea class="ent" id="ent" rows="${e.k==='c'?1:2}" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="${e.k==='c'?'Escriba lo que falta':'Escriba la oración completa'}" aria-label="Su respuesta" ${f?'readonly':''}>${H(S.txt)}</textarea>`;
  const listo=e.k==='o'?S.arm.length===S.pal.length:e.k==='e'?S.sel!=null:S.txt.trim();
  const ul=S.i===S.q.length-1;
  app.innerHTML=`<div class="ses"><header class="cab"><button class="vol" data-a="sale" aria-label="Salir">${ic('x')}</button><div class="pro" role="img" aria-label="Ejercicio ${S.i+1} de ${S.q.length}">${S.q.map((_,i)=>`<i class="${S.r[i]!=null?(exam()?'ya':S.r[i]?'ok':'mal'):i===S.i?'on':''}"></i>`).join('')}</div><span class="sub peq">${S.i+1} de ${S.q.length}</span></header>
  <p class="enu">${INS[e.k]}</p>${p}<div class="res">${z}</div>
  <div class="pie">${f?`<div class="fb ${f.ok?'':'no'}" role="status"><h2>${f.ok?'Correcto':'Todavía no'}</h2><p class="rs">${bot(comp(e))}<span>${conToque(comp(e))}</span></p><p style="margin-top:4px">${H(e.w)}</p></div><button class="b p w" data-a="sig">${ul?'Ver el resultado':'Continuar'}</button>`:`<button class="b p w" id="comp" data-a="comp" ${listo?'':'disabled'}>${exam()?(ul?'Terminar el examen':'Siguiente'):'Comprobar'}</button>`}</div></div>`;
  if(nuevo){const t=$('#ent');if(t&&matchMedia('(hover:hover)').matches)t.focus()}else if(f){const b=$('[data-a=sig]');b&&b.focus({preventScroll:true});b&&b.scrollIntoView({block:'nearest'})}
}
/* la pista entre paréntesis va en gris y sin traducción */
const conT=t=>t.split(/(\([^)]*\))/).map((q,i)=>i%2?`<span class="sub" style="font-weight:400">${H(q)}</span>`:/[áéíóúñ¿«]/i.test(q)?H(q):conToque(q)).join('');
const comp=e=>e.k!=='c'&&e.k!=='e'?e.ok[0]:/___/.test(e.p)?llena(e,e.ok[0]):e.ok[0];
const llena=(e,a)=>{const s=e.p.replace(/\s*\([^)]*\)/g,'').trim();if(/^No falta/.test(a))a='';return s.replace(/ ?___/,m=>/^'/.test(a)?a:m.replace('___',a)).replace(/^ /,'')};
function juzga(e,r){return e.k==='e'?e.ok.includes(r):acepta(r,e.ok,e.k==='t'&&/^Empiece/.test(e.p))||(e.k==='c'&&acepta(r,e.ok.map(a=>llena(e,a))))}
function comprueba(){
  const e=S.q[S.i],r=e.k==='o'?S.arm.map(k=>S.pal[k]).join(' '):e.k==='e'?S.ops[S.sel]:S.txt;if(r==null||!String(r).trim())return;
  const ok=juzga(e,r);S.r[S.i]=ok?1:0;if(!ok)S.falta.push({id:e.id,r,i:S.i});
  if(S.k==='lec'||exam()){if(!ok){fallo(e.id);guarda()}}else if(S.k==='rep'){ok?acierto(e.id):fallo(e.id);guarda()}
  if(exam())return avanza();S.fb={ok};guardaS();dib();
}
function avanza(){if(S.i<S.q.length-1){S.i++;S.fb=null;guardaS();prep();window.scrollTo(0,0)}else termina()}
function termina(){
  const ok=S.r.filter(Boolean).length,n=S.q.length,p=Math.round(ok*100/n),c=cls(p),o=S;
  if(o.k==='lec'){const a=st.les[o.l];st.les[o.l]={b:Math.max(a?a.b:0,p),t:Date.now()};pon(CLS,null)}
  if(o.k==='ex'){const a=st.ex[o.n];st.ex[o.n]={b:Math.max(a?a.b:0,p),u:p,t:Date.now()}}
  guarda();const l=o.l&&LID[o.l],nx=l&&LEC[l.i+1],q=2*Math.PI*70;S=null;document.body.classList.remove('sesion');
  const txt={ok:o.k==='ex'?'Nivel dominado':'Dominado',rev:'Repasar',mal:'Volver a ver'}[c],vuelve=o.k==='lec'?'#leccion-'+o.l:o.k==='rep'?'#repaso':o.k==='prac'?'#practica':'#inicio';
  const lecs=o.k==='ex'?[...new Set(o.falta.map(f=>o.q[f.i].l))]:[];
  app.innerHTML=`<div class="lec">${cab(o.k==='ex'?`Examen del nivel ${o.n}`:l?H(l.t):o.k==='rep'?'Repaso':'Práctica sin fin',vuelve)}<div class="fin"><svg class="aro" viewBox="0 0 170 170" role="img" aria-label="${p} por ciento"><circle cx="85" cy="85" r="70" fill="none" stroke="#171b1d" stroke-width="12"/><circle cx="85" cy="85" r="70" fill="none" stroke="var(--${c})" stroke-width="12" stroke-dasharray="${q*p/100} ${q}" transform="rotate(-90 85 85)"/><text x="85" y="97" text-anchor="middle" font-size="36" font-weight="600" fill="#f3f5f7">${p} %</text></svg><p>${ok} de ${n} correctas</p><span class="est ${c}">${txt}</span></div>
  ${l?tarjeta(l):''}<div class="fila" style="margin:18px 0 26px">${o.k==='lec'&&o.falta.length?`<button class="b w" data-a="fallos">Repetir los que fallé</button>`:''}${nx?`<a class="b p w" href="#leccion-${nx.id}">Siguiente: ${H(nx.t)}</a>`:o.k==='prac'?`<button class="b p w" data-a="prac">Diez oraciones más</button>`:`<a class="b p w" href="#inicio">Volver al inicio</a>`}</div>
  ${lecs.length?`<h2>Lecciones para repasar</h2><ul class="lis" style="margin:10px 0 28px">${lecs.map(x=>`<li><a href="#leccion-${x}"><span class="n">${o.falta.filter(f=>o.q[f.i].l===x).length}</span><span class="tt">${H(LID[x].t)}</span><span class="sub peq">fallos</span></a></li>`).join('')}</ul>`:''}
  ${o.falta.length?`<h2>Sus errores</h2><ul class="fal" style="margin-top:10px">${o.falta.map(f=>{const e=o.q[f.i];return `<li><p class="sub">${H(e.p.replace('___','____'))}</p><p class="tu">Usted: ${H(f.r)}</p><p class="bi">Correcto: ${H(comp(e))}</p><p>${H(e.w)}</p></li>`}).join('')}</ul>${o.k==='prac'?'':'<p class="sub peq" style="margin-top:12px">Estos ejercicios quedaron en el repaso.</p>'}`:''}</div>`;
  ult=o;window.scrollTo(0,0);$('h1').focus({preventScroll:true});insignia();
}
let ult=null;
function examen(n){
  const L=mezcla(LEC.filter(l=>l.n===n)),q=[];let r=0;const P=L.map(l=>mezcla(l.x));
  while(q.length<20){for(const p of P)if(q.length<20&&p[r])q.push(p[r]);r++}
  abre({k:'ex',n,q:mezcla(q)});
}
function vExamen(n){const N=NIVELES[n-1];if(!N)return ir('inicio');nivelV=n;const e=st.ex[n];
  app.innerHTML=`<div class="lec">${cab(`Examen del nivel ${n}`,'#inicio')}<p class="para">Veinte ejercicios de las lecciones de «${N.t}», elegidos al azar. Las respuestas se muestran al final.</p><ul style="margin:20px 0;display:grid;gap:8px"><li><span class="est ok">Dominado</span> <span class="sub">desde 80 %</span></li><li><span class="est rev">Repasar</span> <span class="sub">de 60 a 79 %</span></li><li><span class="est mal">Volver a ver</span> <span class="sub">menos de 60 %</span></li></ul>${e?`<p class="sub" style="margin-bottom:16px">Mejor nota ${e.b} %, último intento ${e.u} %.</p>`:''}<button class="b p w" data-a="exam" data-n="${n}">Empezar el examen</button></div>`}

/* ---- examen de nivel ---- */
const CLN='gramatica-ingles:nivel',CLU='gramatica-ingles:nivel-ultimo',CADA=[['gw','Gramática'],['L','Lectura'],['E','Escucha']];let N=null;
const ultN=()=>st.niv[st.niv.length-1]||null;
const itemN=(v,id)=>EXN[v-1].find(q=>q.id===id);
function leeN(){const g=lee(CLN);return g&&EXN[g.v-1]&&Array.isArray(g.o)&&g.o.length===40&&g.o.every(x=>itemN(g.v,x[0]))&&g.i>=0&&g.i<40&&g.r&&typeof g.r==='object'?g:null}
/* la variante que nunca hizo, o la que hizo hace más tiempo */
function otraN(){const u=v=>Math.max(0,...st.niv.filter(x=>x.v===v).map(x=>x.t));return EXN.map((_,i)=>i+1).sort((a,b)=>u(a)-u(b)||a-b)[0]}
function nuevoN(){const v=otraN(),q=EXN[v-1],o=[];CADA.forEach(c=>BANDAS.forEach(b=>{let x=q.filter(e=>e.b===b&&c[0].includes(e.k));if(c[0]==='gw')x=mezcla(x);x.forEach(e=>o.push([e.id,e.op?mezcla(e.op.map((_,i)=>i)):null]))}));
  N={v,o,i:0,r:{},m:0};entraN()}
function entraN(){N.sel=null;N.txt='';N.oye=0;N.ini=Date.now();document.body.classList.add('sesion');pon(CLN,{v:N.v,o:N.o,i:N.i,r:N.r,m:N.m});dibN(true);window.scrollTo(0,0)}
function dibN(nuevo){
  const [id,op]=N.o[N.i],e=itemN(N.v,id),sec=CADA.findIndex(c=>c[0].includes(e.k)),dela=N.o.filter(x=>CADA[sec][0].includes(itemN(N.v,x[0]).k)),j=dela.findIndex(x=>x[0]===id);
  const ini=CADA.map(c=>N.o.filter(x=>c[0].includes(itemN(N.v,x[0]).k)).length),hechos=CADA.map((c,s)=>s<sec?ini[s]:s===sec?j:0);
  const enun={g:'Elija la opción correcta',w:/^Escriba|^Cambie/.test(e.p)?'Escriba la oración completa':'Escriba lo que falta',L:'Lea y responda',E:'Escuche y responda'}[e.k];
  const k=e.p.indexOf(': '),pg=e.k==='w'&&/^(Escriba|Cambie)/.test(e.p)?`<p>${H(e.p.slice(0,k))}</p><p class="preg" style="margin-top:6px">${H(e.p.slice(k+2))}</p>`:`<p class="preg">${conP(e.p)}</p>`;
  app.innerHTML=`<div class="ses"><header class="cab"><button class="vol" data-a="saleN" aria-label="Salir">${ic('x')}</button><div class="pro" role="img" aria-label="Pregunta ${N.i+1} de ${N.o.length}">${ini.map((n,s)=>`<i style="flex:${n};background:linear-gradient(90deg,var(--c) ${100*hechos[s]/n}%,var(--p2) 0)"></i>`).join('')}</div><span class="sec-n">${CADA[sec][1]} ${j+1}/${dela.length}</span></header>
  <p class="enu">${enun}</p>${e.k==='L'?`<p class="pas" lang="en">${H(e.t)}</p>`:''}${e.k==='E'?`<button class="esc" id="esc" data-a="oyeN" ${N.oye>1?'disabled':''}>${ic('voz')}<span>${N.oye>1?'Ya lo escuchó dos veces':N.oye?'Escuchar otra vez':'Escuchar'}<small>${N.oye>1?'Responda con lo que entendió':`Puede oírlo ${N.oye?'una vez más':'dos veces'}`}</small></span></button>`:''}${pg}
  <div class="res">${e.op?`<div class="op">${op.map((n,i)=>`<button id="on-${i}" data-on="${i}" lang="en" aria-pressed="${N.sel===i}">${H(e.op[n])}</button>`).join('')}</div>`:`<textarea class="ent" id="entN" rows="${/^(Escriba|Cambie)/.test(e.p)?2:1}" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Escriba en inglés" aria-label="Su respuesta"></textarea>`}</div>
  <div class="pie"><button class="b p w" id="sigN" data-a="sigN" ${N.sel!=null?'':'disabled'}>${N.i===N.o.length-1?'Ver mi nivel':'Siguiente'}</button><button class="lk" data-a="nose">No lo sé</button>${e.k==='E'?'<button class="lk" data-a="sinE" style="margin-top:0">No puedo oír: omitir la escucha</button>':''}</div></div>`;
  if(nuevo){const t=$('#entN');if(t&&matchMedia('(hover:hover)').matches)t.focus()}
}
const conP=t=>t.split(/(\([^)]*\))/).map((q,i)=>i%2?`<span class="sub" style="font-weight:400">${H(q)}</span>`:H(q).replace('___','<span class="hue"><span class="sr">espacio</span>&nbsp;</span>')).join('');
/* r[id] = [acierto, respuesta] ; sin respuesta queda '' */
function sigueN(ns){
  SS&&SS.cancel();const [id,op]=N.o[N.i],e=itemN(N.v,id);let x='',ok=false;
  if(!ns){if(e.op){if(N.sel==null)return;x=e.op[op[N.sel]];ok=op[N.sel]===0}else{x=N.txt.trim();if(!x)return;ok=acepta(x,e.ok)||(/___/.test(e.p)&&acepta(x,e.ok.map(a=>llena(e,a))))}}
  N.r[id]=[ok?1:0,x];N.m+=Math.min(600,(Date.now()-N.ini)/1000);if(N.i<N.o.length-1){N.i++;entraN()}else finN();
}
function finN(){
  SS&&SS.cancel();const r={};for(const k in N.r)r[k]=N.r[k][0];const c=calificaNivel(EXN[N.v-1],r);
  st.niv=[...st.niv,{t:Date.now(),v:N.v,n:c.niv,b:c.b,h:c.h,m:Math.max(1,Math.round(N.m/60))}].slice(-60);guarda();pon(CLU,{t:ultN().t,v:N.v,r:N.r});detN={t:ultN().t,v:N.v,r:N.r};pon(CLN,null);N=null;document.body.classList.remove('sesion');
  if(location.hash==='#nivel')pinta();else ir('nivel');
}
let detN=lee(CLU);
const fechaN=t=>new Date(t).toLocaleDateString('es-GT',{day:'numeric',month:'short',year:'numeric'});
const temaN=l=>LID[l]?LID[l].t:l;
function anillo(n){const k=BANDAS.indexOf(n);return `<svg viewBox="0 0 220 220" role="img" aria-label="Nivel ${n||'antes de A1'}">${BANDAS.map((b,i)=>{const a=-135+i*68;const p=(r,x)=>{const q=(x-90)*Math.PI/180;return (110+r*Math.cos(q)).toFixed(1)+' '+(110+r*Math.sin(q)).toFixed(1)};return `<path d="M${p(88,a)}A88 88 0 0 1 ${p(88,a+64)}" fill="none" stroke="${i<=k?'#35c3f3':'#26343a'}" stroke-width="15"/><text x="${p(65,a+32).split(' ')[0]}" y="${+p(65,a+32).split(' ')[1]+5}" text-anchor="middle" font-size="13" fill="${i<=k?'#a5e9ff':'#88a1ab'}">${b}</text>`}).join('')}<text x="110" y="${n?128:118}" text-anchor="middle" font-size="${n?48:22}" font-weight="600" fill="#f3f5f7">${n||'Antes'}</text>${n?'':'<text x="110" y="142" text-anchor="middle" font-size="22" font-weight="600" fill="#f3f5f7">de A1</text>'}</svg>`}
const barra=(t,p,m)=>`<div class="bar"><b>${t}</b><span class="r ${m?'m':''} ${m&&p>=70?'ok':''}"><i style="width:${p||0}%"></i></span><span>${p==null?'–':p+' %'}</span></div>`;
function vNivel(){
  const u=ultN(),g=leeN(),hechas=new Set(st.niv.map(x=>x.v)).size;let z='';
  if(u){const k=BANDAS.indexOf(u.n),sg=BANDAS[k+1],d=DESC[u.n],det=detN&&detN.t===u.t&&EXN[detN.v-1]?detN:null,mal=det?EXN[det.v-1].filter(e=>det.r[e.id]&&!det.r[e.id][0]):[];
    const tm={};mal.filter(e=>e.l).forEach(e=>{const t=tm[e.l]=tm[e.l]||{l:e.l,b:BANDAS.indexOf(e.b),n:0};t.n++;t.b=Math.min(t.b,BANDAS.indexOf(e.b))});const T=Object.values(tm).sort((a,b)=>a.b-b.b||b.n-a.n).slice(0,6);
    z=`<div class="nv">${anillo(u.n)}<h2>${d[0]}</h2><p>${d[1]}</p><p class="sub peq">Variante ${u.v}, ${fechaN(u.t)}, ${u.m} min</p></div>
    <div class="blo"><h2>Resultado por nivel</h2>${BANDAS.map((b,i)=>barra(b,u.b[i],1)).join('')}<p class="sub peq" style="margin-top:8px">La línea marca el 70 % que se necesita. ${sg?(u.b[k+1]>=70?`Aprobó ${sg}, pero quedó bajo 60 % en un nivel anterior: refuerce esa base primero.`:`Para llegar a ${sg} le ${70-u.b[k+1]===1?'falta 1 punto':`faltan ${70-u.b[k+1]} puntos`}.`):'Alcanzó el nivel más alto que mide este examen.'}</p></div>
    <div class="blo"><h2>Resultado por habilidad</h2>${HABS.map((h,i)=>barra(h[0],u.h[i])).join('')}${u.h[2]==null?'<p class="sub peq" style="margin-top:8px">Omitió la escucha, así que este resultado se basa solo en gramática y lectura.</p>':''}</div>
    ${T.length?`<div class="blo"><h2>Qué estudiar primero</h2><ul class="lis">${T.map(t=>LID[t.l]?`<li><a href="#leccion-${t.l}"><span class="n">${BANDAS[t.b]}</span><span class="tt">${H(temaN(t.l))}</span><span class="sub peq">Lección</span></a></li>`:`<li style="display:grid;grid-template-columns:30px 1fr auto;gap:10px;align-items:center;min-height:54px"><span class="n">${BANDAS[t.b]}</span><span>${H(t.l)}</span><span class="sub peq">Tema avanzado</span></li>`).join('')}</ul></div>`:''}
    ${det?(mal.length?`<details><summary>Revisar mis ${mal.length} ${mal.length===1?'error':'errores'}</summary><ul class="fal">${mal.map(e=>`<li><p class="sub peq">${e.b}, ${HABS.find(h=>h[1].includes(e.k))[0].toLowerCase()}</p>${e.k==='E'?`<p class="sub">Se oyó: ${H(e.t)}</p>`:''}<p>${H(e.p.replace('___','____'))}</p><p class="tu">${det.r[e.id][1]?'Usted: '+H(det.r[e.id][1]):'Sin responder'}</p><p class="bi">Correcto: ${H(e.op?e.op[0]:e.ok[0])}</p></li>`).join('')}</ul></details>`:'<p class="sub">No tuvo errores en esta variante.</p>'):''}`}
  const intro=u?'':`<p class="para">Cuarenta preguntas de gramática, lectura y escucha. Al terminar sabrá si está en A1, A2, B1 o B2.</p>`;
  app.innerHTML=`<div class="lec">${cab(u?'Mi nivel de inglés':'Examen de nivel','#inicio')}${intro}${z}
  <div class="blo" ${u?'':'style="border:0"'}>${u?`<h2>${g?'Examen a medias':'Medirse otra vez'}</h2>`:''}${g?`<p class="sub">Va en la pregunta ${g.i+1} de 40.</p><button class="b p w" data-a="contN">Continuar el examen</button><button class="lk" data-a="tiraN">Descartarlo</button>`:`<p class="sub">Hay cinco variantes con preguntas distintas. ${hechas?`Ha hecho ${hechas} de 5; ahora`:'Ahora'} le toca la ${otraN()}. ${hechas>=5?'Ya las hizo todas: le toca la que hizo hace más tiempo.':''}</p><button class="b p w" data-a="nivelar">${u?'Hacer otra variante':'Empezar el examen'}</button>`}
  <ul class="not"><li>Toma unos 30 minutos. Puede salir y seguir después.</li><li>Si no sabe una respuesta, toque «No lo sé»: adivinar infla el resultado.</li><li>Use audífonos para la escucha. Si no puede oír, se omite.</li><li>Es una estimación basada en los niveles europeos (MCER). No mide hablar ni redactar, y no reemplaza un certificado oficial.</li></ul></div>
  ${st.niv.length>1?`<div class="blo"><h2>Historial</h2><ul class="his">${[...st.niv].reverse().slice(0,12).map(x=>`<li><span>${fechaN(x.t)}</span><span class="sub">Variante ${x.v}</span><b>${x.n||'–'}</b></li>`).join('')}</ul></div>`:''}</div>`;
}

/* ---- archivos y diálogos ---- */
const dlg=$('#dlg');
function pide(t,p,si,cl){return new Promise(r=>{dlg.innerHTML=`<h2>${t}</h2><p>${p}</p><div class="fila"><button class="b ${cl||'p'}" value="1">${si}</button><button class="b" value="">Cancelar</button></div>`;dlg.returnValue='';dlg.onclick=e=>{const b=e.target.closest('button');if(b)dlg.close(b.value)};dlg.onclose=()=>r(!!dlg.returnValue);dlg.showModal()})}
async function baja(nom,blob){
  if(window.claude&&claude.use){if(!descargas)return'no';try{await descargas.save({filename:nom,data:blob});return'si'}catch(e){return/declin|cancel|denied/i.test((e&&e.code)||'')?'cancela':'no'}}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=nom;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),20000);return'si'}
async function hazPDF(){let b;try{b=new Blob([guiaPDF()],{type:'application/pdf'})}catch(e){return aviso('No se pudo crear el PDF.')}const r=await baja('Guia_de_bolsillo_gramatica_inglesa.pdf',b);if(r==='si')aviso('Guía de bolsillo lista.');else if(r==='no')aviso('Esta vista no permite descargar. Abra la app con su cuenta de Claude o use el archivo HTML.',6000)}
async function exporta(){const t=JSON.stringify(st),r=await baja('progreso_gramatica_ingles.json',new Blob([t],{type:'application/json'}));if(r==='si')return aviso('Progreso exportado.');if(r==='cancela')return;
  dlg.innerHTML=`<h2>Copie su progreso</h2><p>Esta vista no permite descargar. Copie el texto y guárdelo.</p><textarea readonly id="copia">${H(t)}</textarea><div class="fila"><button class="b p" value="c">Copiar</button><button class="b" value="">Cerrar</button></div>`;dlg.onclose=null;dlg.onclick=async e=>{const b=e.target.closest('button');if(!b)return;if(b.value==='c'){try{await navigator.clipboard.writeText(t);b.textContent='Copiado'}catch(x){$('#copia').select()}}else dlg.close()};dlg.showModal()}
async function importa(f){try{const n=valido(JSON.parse(await f.text()));if(!n)throw 0;if(!await pide('Importar progreso','Se combinará con el que ya tiene: queda la mejor nota de cada lección.','Importar'))return;n.reset=st.reset;st=une(st,n);guarda();pinta();aviso('Progreso importado.')}catch(e){aviso('Ese archivo no es una copia de progreso de esta app. No se cambió nada.',5000)}}
async function borra(){if(!await pide('Borrar todo el progreso','Se eliminan sus notas, exámenes y repasos. No se puede deshacer. Si quiere conservarlos, exporte una copia antes.','Borrar todo','d'))return;const c=st.cfg;st=vacio();st.cfg=c;st.reset=Date.now();pon(CLS,null);pon(CLN,null);pon(CLU,null);detN=null;guarda();nivelV=0;pinta();aviso('Progreso borrado.')}

/* ---- navegación ---- */
const ir=h=>{location.hash=h};
const NAV=[['inicio','Inicio','casa'],['constructor','Construir','cons'],['tiempos','Tiempos','tiempo'],['buscar','Dudas','lupa'],['repaso','Repaso','rep']];
function insignia(){const h=(location.hash.slice(1)||'inicio').split('-')[0],n=toca().length,a=NAV.some(x=>x[0]===h)?h:'inicio';$('#nav').innerHTML=NAV.map(x=>`<a href="#${x[0]}" ${x[0]===a?'aria-current="page"':''}>${ic(x[2])}${x[1]}${x[0]==='repaso'&&n?`<b aria-label="${n} por repasar">${n}</b>`:''}</a>`).join('')}
function pinta(mismo){
  const h=location.hash.slice(1)||'inicio',[v,a]=[h.split('-')[0],h.split('-').slice(1).join('-')];if(S||N){S=N=null;SS&&SS.cancel();document.body.classList.remove('sesion')}
  const y=scrollY;({inicio:vInicio,leccion:()=>vLeccion(a),constructor:vCons,tiempos:vTiempos,buscar:vBuscar,repaso:vRepaso,progreso:vProgreso,verbos:vVerbos,practica:vPractica,examen:()=>vExamen(+a),nivel:vNivel}[v]||vInicio)();
  insignia();if(mismo)window.scrollTo(0,y);else{window.scrollTo(0,0);const t=$('h1');t&&arr&&t.focus({preventScroll:true})}arr=true;
}
let arr=false,hashS='';
const redib=(f)=>{const id=document.activeElement&&document.activeElement.id,y=scrollY;f();insignia();const e=id&&document.getElementById(id);e&&e.focus({preventScroll:true});window.scrollTo(0,y)};
addEventListener('hashchange',async()=>{if(S&&exam()&&S.i>0){const o=S,d=location.hash;history.replaceState(null,'','#examen-'+o.n);if(!await pide('Salir del examen','Este intento no se guardará.','Salir'))return;S=null;document.body.classList.remove('sesion');if(location.hash===d)pinta();else location.hash=d;return}pinta()});
const ACC={
  lec(b){const id=b.dataset.l,g=lee(CLS),q=LID[id].x;if(g&&g.k==='lec'&&g.l===id&&g.i>0&&g.i<10&&Array.isArray(g.r)&&g.r.length===g.i)abre({k:'lec',l:id,q,i:g.i,r:g.r,falta:g.falta||[]});else abre({k:'lec',l:id,q})},
  rep(){abre({k:'rep',q:mezcla(toca()).slice(0,20).map(k=>EJ[k])})},adel(){abre({k:'prac0',q:mezcla(pend()).slice(0,20).map(k=>EJ[k])})},
  prac(){abre({k:'prac',q:Array.from({length:10},(_,i)=>genera(i))})},exam(b){examen(+b.dataset.n)},fallos(){abre({k:'prac0',q:ult.falta.map(f=>ult.q[f.i])})},
  comp:comprueba,sig:()=>avanza(),
  nivelar:nuevoN,contN(){N=leeN();N?entraN():pinta()},async tiraN(){if(await pide('Descartar el examen','Se pierden las respuestas de este intento.','Descartar','d')){pon(CLN,null);pinta()}},
  sigN:()=>sigueN(),nose:()=>sigueN(true),saleN(){pinta();if(leeN())aviso('Guardado. Puede continuar cuando quiera.')},
  async oyeN(b){const n=N,i=N.i;if(n.oye>1||b.dataset.oc)return;b.dataset.oc=1;const ok=await di(itemN(n.v,n.o[i][0]).t,null,true);if(N!==n||n.i!==i)return;if(ok)n.oye++;const y=scrollY;dibN();window.scrollTo(0,y);const e=$('#esc');e&&!e.disabled&&e.focus({preventScroll:true})},
  async sinE(){const n=N;if(!await pide('Omitir la escucha','El nivel se calculará solo con gramática y lectura.','Omitir')||N!==n)return;for(let i=0;i<n.o.length;i++){const e=itemN(n.v,n.o[i][0]);if(e.k==='E')delete n.r[e.id]}finN()},
  async sale(){if(exam()&&S.i>0&&!await pide('Salir del examen','Este intento no se guardará.','Salir'))return;S=null;document.body.classList.remove('sesion');pinta()},
  pdf:hazPDF,exp:exporta,imp(){$('#arch').click()},bor:borra,borraq(){ultQ='';$('#q').value='';resB();$('#q').focus()}};
document.addEventListener('click',e=>{
  const g=e.target.closest('[data-g]');if(g&&!e.target.closest('button,a')){aviso(`<b>${H(g.textContent)}</b>: ${H(GLOS[g.dataset.g])}`);return}
  const b=e.target.closest('button,.co');if(!b||b.disabled)return;const d=b.dataset;
  if(d.oir){di(d.oir,b.classList.contains('oir')?b:null);return}
  if(d.a){ACC[d.a](b);return}
  if(d.on!=null&&N){N.sel=+d.on;$$('[data-on]').forEach(x=>x.setAttribute('aria-pressed',x===b));$('#sigN').disabled=false;return}
  if(d.niv){nivelV=+d.niv;redib(vInicio);$$('.niv')[nivelV-1].focus({preventScroll:true});return}
  if(d.k){K[d.k]=/^\d+$/.test(d.v)?+d.v:d.v;if(d.k==='v')K.c=0;redib(vCons);return}
  if(d.t2){T2=T2.includes(d.t2)?T2.filter(x=>x!==d.t2):[...T2,d.t2].slice(-2);redib(vTiempos);return}
  if(d.pt){PT=PT.includes(d.pt)?PT.filter(x=>x!==d.pt):[...PT,d.pt];pon('gramatica-ingles:prac',PT);redib(vPractica);return}
  if(d.sug){ultQ=d.sug;$('#q').value=ultQ;resB();return}
  if(S&&!S.fb){if(d.w){S.arm.push(+d.w);dib()}else if(d.q){S.arm.splice(+d.q,1);dib()}else if(d.op){S.sel=+d.op;dib()}}
});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='entN'&&N){N.txt=t.value.replace(/\n/g,' ');N.sel=N.txt.trim()?0:null;$('#sigN').disabled=N.sel==null}else if(t.id==='ent'&&S){S.txt=t.value.replace(/\n/g,' ');$('#comp').disabled=!S.txt.trim()}else if(t.id==='q'){ultQ=t.value;resB()}});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='cons-w'){K.w=t.checked;redib(vCons)}else if(t.id==='cfg-lento'){st.cfg.lento=t.checked;guarda()}else if(t.id==='arch'&&t.files[0]){importa(t.files[0]);t.value=''}});
document.addEventListener('keydown',e=>{if(e.key!=='Enter'||e.isComposing||dlg.open)return;if(e.target.id==='entN'){e.preventDefault();if(N)sigueN()}else if(e.target.id==='ent'){e.preventDefault();if(S&&!S.fb)comprueba()}else if(e.target.id==='q')e.target.blur()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!S&&!N)insignia()});
pinta();conecta();
if(/[?&]prueba/.test(location.search))window._p={get S(){return S},get N(){return N},itemN,leeN,otraN,get st(){return st},set st(v){st=v},comp,juzga,busca,genera,guarda,pinta,une,valido,DIA,EJ};
}
