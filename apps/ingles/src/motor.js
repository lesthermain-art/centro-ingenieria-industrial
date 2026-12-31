/* Motor de gramática: comparar respuestas y construir oraciones */
const PARTIC=new Set('been had done gone come seen eaten drunk bought made read written spoken slept taken given got gotten known thought said told found left paid met worked lived studied called opened needed wanted played helped finished visited sold'.split(' '));
const NUMS={1:'one',2:'two',3:'three',4:'four',5:'five',6:'six',7:'seven',8:'eight',9:'nine',10:'ten'};
const SIN_AP={dont:"don't",doesnt:"doesn't",didnt:"didn't",cant:"can't",isnt:"isn't",arent:"aren't",wasnt:"wasn't",werent:"weren't",wont:"won't",havent:"haven't",hasnt:"hasn't",shouldnt:"shouldn't",wouldnt:"wouldn't",mustnt:"mustn't",lets:"let's",im:"i'm"};
/* devuelve todas las lecturas equivalentes de un texto en inglés */
function lecturas(t){
  t=t.toLowerCase().replace(/[’‘`´]/g,"'").replace(/twenty[ -]five/g,'25').replace(/thirty/g,'30').replace(/[.,!?¿¡;:"“”()]/g,' ').replace(/-/g,' ').replace(/\s+/g,' ').trim();
  t=t.replace(/\bcan not\b/g,'cannot');
  let v=[''];const w=t.split(' ');
  w.forEach((x,i)=>{
    x=SIN_AP[x]||NUMS[x]||x;let o=[x],m;const sig=w.slice(i+1).find(y=>!/^(not|never|always|ever|just|already)$/.test(y))||'';
    if(x==="'s")o=['is','has'];else if(x==="can't")o=['cannot'];else if(x==="won't")o=['will not'];else if(x==="let's")o=['let us'];
    else if(m=x.match(/^(.+)n't$/))o=[m[1]+' not'];
    else if(m=x.match(/^(.*)'(m|re|ve|ll)$/))o=[(m[1]+' '+{m:'am',re:'are',ve:'have',ll:'will'}[m[2]]).trim()];
    else if(m=x.match(/^(.*)'d$/))o=PARTIC.has(sig)?[m[1]+' would',m[1]+' had']:[(m[1]+' would').trim()];
    else if(m=x.match(/^(.+)'s$/)){o=/^(he|she|it|that|there|who|what|where|when|how|here)$/.test(m[1])?[m[1]+' is']:[x,m[1]+' is'];if(PARTIC.has(sig))o.push(m[1]+' has')}
    v=v.flatMap(a=>o.map(b=>(a+' '+b).trim()));
  });
  return v;
}
const TFIN=['every day','every week','every night','yesterday','today','tomorrow','now','tonight','last night','last week','last year','two days ago','at night','in 2020','on monday','in the morning','at eight'];
/* mueve el tiempo o la condición: «Today I work» = «I work today» */
function ordenes(s){
  const o=[s],q=/\?\s*$/.test(s);let p=s.replace(/[.?!]\s*$/,'').trim(),m;
  if(!q){for(const t of TFIN){if(p.toLowerCase().endsWith(' '+t))o.push(t+' '+p.slice(0,-t.length-1));if(p.toLowerCase().startsWith(t+' '))o.push(p.slice(t.length+1)+' '+t)}}
  if(m=p.match(/^(if|when|while|because|although) ([^,]+), (.+)$/i))o.push(m[3]+' '+m[1]+' '+m[2]);
  else if(!q&&(m=p.match(/^(.+?),? (if|when|because|although) (.+)$/i)))o.push(m[2]+' '+m[3]+' '+m[1]);
  return o;
}
/* fijo: el orden importa (ejercicios que piden empezar con otra parte) */
function acepta(resp,ok,fijo){
  if(!resp||!resp.trim())return false;
  const L=new Set(lecturas(resp));
  return ok.some(a=>(fijo?[a]:ordenes(a)).some(b=>lecturas(b).some(c=>L.has(c))));
}

/* ---- Constructor ---- */
const SUJ=[['I','Yo',0,'you'],['You','Usted',1,'I'],['He','Él',1,'he'],['She','Ella',1,'she'],['We','Nosotros',2,'we'],['They','Ellos',3,'they'],['Ana','Ana',1,'she'],['My friends','Mis amigos',3,'they']];
/* base, s, pasado, participio, ing | español: infinitivo, gerundio, participio, presente ×4, pretérito ×4, raíz de futuro | tipo de tiempo | complementos */
const VERB=`
be|is|was|been|being|estar|estando|estado|estoy,está,estamos,están|estuve,estuvo,estuvimos,estuvieron|estar|s|here=aquí;at home=en casa;in the office=en la oficina
have|has|had|had|having|tener|teniendo|tenido|tengo,tiene,tenemos,tienen|tuve,tuvo,tuvimos,tuvieron|tendr|p|a car=un carro;a good job=un buen trabajo;two dogs=dos perros
work|works|worked|worked|working|trabajar|trabajando|trabajado|trabajo,trabaja,trabajamos,trabajan|trabajé,trabajó,trabajamos,trabajaron|trabajar|a|in the office=en la oficina;at home=en casa;with Luis=con Luis
live|lives|lived|lived|living|vivir|viviendo|vivido|vivo,vive,vivimos,viven|viví,vivió,vivimos,vivieron|vivir|p|here=aquí;in the city=en la ciudad;in a small house=en una casa pequeña
eat|eats|ate|eaten|eating|comer|comiendo|comido|como,come,comemos,comen|comí,comió,comimos,comieron|comer|a|an apple=una manzana;bread=pan;at home=en casa
drink|drinks|drank|drunk|drinking|tomar|tomando|tomado|tomo,toma,tomamos,toman|tomé,tomó,tomamos,tomaron|tomar|a|coffee=café;water=agua
read|reads|read|read|reading|leer|leyendo|leído|leo,lee,leemos,leen|leí,leyó,leímos,leyeron|leer|a|a book=un libro;an email=un correo
write|writes|wrote|written|writing|escribir|escribiendo|escrito|escribo,escribe,escribimos,escriben|escribí,escribió,escribimos,escribieron|escribir|a|an email=un correo;in the book=en el libro
buy|buys|bought|bought|buying|comprar|comprando|comprado|compro,compra,compramos,compran|compré,compró,compramos,compraron|comprar|a|bread=pan;a book=un libro;two coffees=dos cafés
go|goes|went|gone|going|ir|yendo|ido|voy,va,vamos,van|fui,fue,fuimos,fueron|ir|a|to the office=a la oficina;home=a casa;to the city=a la ciudad
study|studies|studied|studied|studying|estudiar|estudiando|estudiado|estudio,estudia,estudiamos,estudian|estudié,estudió,estudiamos,estudiaron|estudiar|a|English=inglés;at home=en casa
make|makes|made|made|making|preparar|preparando|preparado|preparo,prepara,preparamos,preparan|preparé,preparó,preparamos,prepararon|preparar|a|coffee=café;bread=pan
speak|speaks|spoke|spoken|speaking|hablar|hablando|hablado|hablo,habla,hablamos,hablan|hablé,habló,hablamos,hablaron|hablar|a|English=inglés;with Luis=con Luis
call|calls|called|called|calling|llamar|llamando|llamado|llamo,llama,llamamos,llaman|llamé,llamó,llamamos,llamaron|llamar|a|Luis=a Luis;the office=a la oficina
open|opens|opened|opened|opening|abrir|abriendo|abierto|abro,abre,abrimos,abren|abrí,abrió,abrimos,abrieron|abrir|a|the door=la puerta;the box=la caja
`.trim().split('\n').map(z=>{const p=z.split('|');return{b:p[0],s:p[1],p:p[2],pp:p[3],g:p[4],inf:p[5],ger:p[6],par:p[7],pr:p[8].split(','),pt:p[9].split(','),fu:p[10],k:p[11],c:p[12].split(';').map(q=>q.split('='))}});
const TENSE=[['presente','Presente simple'],['continuo','Presente continuo'],['pasado','Pasado simple'],['pascont','Pasado continuo'],['will','Futuro: will'],['going','Futuro: going to'],['perfecto','Presente perfecto'],['used','Used to'],['can','Can (poder)'],['should','Should (consejo)'],['must','Must (deber)'],['haveto','Have to (tener que)']];
const TLEC={presente:'presente',continuo:'continuo',pasado:'pasadoirr',pascont:'pasadocont',will:'will',going:'goingto',perfecto:'perfecto',used:'usedto',can:'can',should:'modales',must:'modales',haveto:'modales'};
const FORMA=[['af','Afirmativa'],['ne','Negativa'],['pr','Pregunta']];
/* tiempo por tipo de verbo: a acción, p posesión o residencia, s estar */
const CUANDO={
presente:{a:['every day','todos los días'],p:['now','ahora'],s:['every day','todos los días']},continuo:{a:['now','ahora'],p:['now','ahora']},
pasado:{a:['yesterday','ayer'],p:['last year','el año pasado'],s:['yesterday','ayer']},pascont:{a:['at eight','a las ocho'],p:['last year','el año pasado']},
will:{a:['tomorrow','mañana'],p:['next year','el próximo año'],s:['tomorrow','mañana']},going:{a:['tomorrow','mañana'],p:['next year','el próximo año'],s:['tomorrow','mañana']},
perfecto:{a:['today','hoy'],p:['for two years','durante dos años'],s:['for two years','durante dos años']},used:{a:['every day','todos los días'],s:['every day','todos los días']},
can:{a:['today','hoy'],s:['today','hoy']},should:{a:['today','hoy'],s:['today','hoy']},must:{a:['today','hoy'],s:['today','hoy']},haveto:{a:['today','hoy'],s:['today','hoy']}};
const cuando=(v,t)=>(CUANDO[t]||{})[VERB[v].k]||null;
const permite=(v,t)=>!((t==='continuo'||t==='pascont')&&(VERB[v].b==='be'||VERB[v].b==='have'));
const may=s=>s[0].toUpperCase()+s.slice(1);

function construir({s,v,c,t,f,w}){
  const S=SUJ[s],V=VERB[v],C=V.c[c],p=S[2],I=S[0]==='I',ter=/^(He|She|Ana)$/.test(S[0]);
  const be=I?'am':ter?'is':'are',was=I||ter?'was':'were',ne=f==='ne',pr=f==='pr',esBe=V.b==='be';
  let aux='',mid='',ver='',N=[],corta='',alt='';
  const per=`Con ${S[0]}`;
  const NEG='Not va justo después del ayudante.',PRE='El ayudante pasa antes del sujeto.';
  if(t==='presente'){
    if(esBe){aux=be;corta=be;N.push(`${per}, to be es ${be}.`);if(ne)N.push('To be se niega solo: basta con agregar not, sin do.');if(pr)N.push('To be pregunta solo: pasa antes del sujeto, sin do.')}
    else{const d=ter?'does':'do';corta=d;if(f==='af'){ver=ter?V.s:V.b;N.push(ter?`${per} el verbo lleva s: ${V.b} pasa a ${V.s}.`:`${per} el verbo queda en su forma base: ${V.b}.`)}
      else{aux=d;ver=V.b;N.push(`${per} el ayudante es ${d}.`);if(ter)N.push(`La s ya está en does: el verbo vuelve a ${V.b}.`);else N.push('El verbo queda en su forma base.')}}
  }else if(t==='pasado'){
    if(esBe){aux=was;corta=was;N.push(`${per}, el pasado de to be es ${was}.`);if(ne)N.push('To be se niega solo: basta con agregar not, sin did.');if(pr)N.push('To be pregunta solo: pasa antes del sujeto, sin did.')}
    else{corta='did';if(f==='af'){ver=V.p;N.push(/ed$/.test(V.p)?`Verbo regular: ${V.b} pasa a ${V.p}.`:V.p===V.b?`${may(V.b)} es irregular: se escribe igual en pasado, pero se pronuncia «red».`:`Verbo irregular: ${V.b} pasa a ${V.p}.`,'El pasado es igual para todas las personas.')}
      else{aux='did';ver=V.b;N.push('Did es el ayudante del pasado para todas las personas.',`Did ya marca el pasado: el verbo queda en su forma base, ${V.b}.`)}}
  }else if(t==='continuo'||t==='pascont'){aux=t==='continuo'?be:was;ver=V.g;corta=aux;N.push(`${per} el ayudante es ${aux}.`,`El verbo lleva ing: ${V.b} pasa a ${V.g}.`)}
  else if(t==='going'){aux=be;mid='going to';ver=V.b;corta=be;N.push(`${per} el ayudante es ${be}.`,'Going to no cambia y le sigue el verbo base.');if(V.b==='go')N.push('Con go se repite la palabra: going to go. Es correcto.')}
  else if(t==='perfecto'){aux=ter?'has':'have';ver=V.pp;corta=aux;N.push(`${per} el ayudante es ${aux}.`,`Va el participio, la tercera forma: ${V.b}, ${V.p}, ${V.pp}.`)}
  else if(t==='used'){corta='did';if(f==='af'){mid='used to';ver=V.b;N.push('Used to es igual para todas las personas y le sigue el verbo base.')}else{aux='did';mid='use to';ver=V.b;N.push('Did ya marca el pasado: used to pierde la d.')}}
  else if(t==='haveto'){const d=ter?'does':'do';corta=d;if(f==='af'){mid=ter?'has to':'have to';ver=V.b;N.push(`${per} se usa ${mid}, y le sigue el verbo base.`)}else{aux=d;mid='have to';ver=V.b;N.push(`${per} el ayudante es ${d}, y siempre queda have to.`);if(ne)N.push('En negativa significa «no es necesario».')}}
  else{aux=t;ver=V.b;corta=t;N.push(`${may(t)} es igual para todas las personas.`,'Le sigue el verbo base, sin to y sin s.');if(t==='must'&&ne)N.push('Must not significa que está prohibido.')}
  if(ne&&aux&&!(esBe&&(t==='presente'||t==='pasado')))N.push(t==='can'?'Can y not se escriben juntos: cannot.':NEG);
  if(pr&&aux&&!(esBe&&(t==='presente'||t==='pasado')))N.push(PRE);
  if(t==='will'&&ne)N.push('En el habla: won’t.');
  const B=[],suj=pr&&!I&&!/^(Ana)$/.test(S[0])?S[0].toLowerCase():S[0],beP=esBe&&(t==='presente'||t==='pasado');
  const rA=beP?'v':'a',lA=beP?'Verbo to be':'Ayudante',a2=ne&&t==='can'?'cannot':aux;
  if(pr){B.push([rA,lA,may(aux)],['s','Sujeto',suj])}else{B.push(['s','Sujeto',S[0]]);if(aux)B.push([rA,lA,a2]);if(ne&&t!=='can')B.push(['n','Negación','not'])}
  if(mid)B.push(['a',mid==='going to'?'Futuro':t==='used'?'Hábito pasado':'Obligación',mid]);
  if(ver)B.push(['v',t==='perfecto'?'Participio':/ing$/.test(ver)&&(t==='continuo'||t==='pascont')?'Verbo + ing':'Verbo',ver]);
  B.push(['c','Complemento',C[0]]);
  const W=w&&cuando(v,t);if(W)B.push(['c','Cuándo',W[0]]);
  const en=B.map(b=>b[2]).join(' ')+(pr?'?':'.');
  /* español */
  const inf=V.inf,F=['é','á','emos','án'];let e;
  if(t==='presente')e=V.pr[p];else if(t==='pasado')e=V.pt[p];
  else if(t==='continuo')e=['estoy','está','estamos','están'][p]+' '+V.ger;else if(t==='pascont')e=['estaba','estaba','estábamos','estaban'][p]+' '+V.ger;
  else if(t==='will')e=V.fu+F[p];else if(t==='going')e=['voy','va','vamos','van'][p]+' a '+inf;
  else if(t==='perfecto')e=['he','ha','hemos','han'][p]+' '+V.par;else if(t==='used')e=['solía','solía','solíamos','solían'][p]+' '+inf;
  else if(t==='can')e=['puedo','puede','podemos','pueden'][p]+' '+inf;else if(t==='should')e=['debería','debería','deberíamos','deberían'][p]+' '+inf;
  else if(t==='must')e=['debo','debe','debemos','deben'][p]+' '+inf;else e=['tengo','tiene','tenemos','tienen'][p]+' que '+inf;
  let es=(ne?'no ':'')+e+' '+C[1]+(W?' '+W[1]:'');const sj=S[1];
  es=pr?'¿'+sj+' '+es+'?':sj+' '+es+'.';
  let resp=null;
  if(pr){const r=S[3],R=r,rb=r==='I'?'am':/^(he|she)$/.test(r)?'is':'are',rw=/^(I|he|she)$/.test(r)?'was':'were',r3=/^(he|she)$/.test(r);
    const x=corta===be&&/^(am|is|are)$/.test(corta)?rb:/^(was|were)$/.test(corta)?rw:/^(do|does)$/.test(corta)?(r3?'does':'do'):/^(have|has)$/.test(corta)?(r3?'has':'have'):corta;
    resp=[`Yes, ${R} ${x}.`,t==='must'?`No, ${R} ${r3?'does':'do'} not have to.`:`No, ${R} ${x==='can'?'cannot':x+' not'}.`]}
  return{b:B,en,es,n:N,r:resp};
}
if(typeof module!=='undefined')module.exports={lecturas,ordenes,acepta,construir,SUJ,VERB,TENSE,permite,cuando};
