/* node pruebas.js app.html [carpeta] [dispositivo] : revisa contenido, corrector, constructor, PDF e interfaz completa */
const {chromium,devices}=require('playwright'),fs=require('fs'),path=require('path');
const F=path.resolve(process.argv[2]),OUT=process.argv[3]||'/tmp';let mal=0;const no=(...a)=>{mal++;console.log('FALLA',...a)};
const src=n=>fs.readFileSync(__dirname+'/src/'+n,'utf8');
const M=new Function(['base.js','nivel1.js','nivel2.js','nivel3.js','nivel4.js','glosario.js','dudas.js','nivelacion.js','motor.js','anchos.js','pdf.js'].map(src).join('\n')+';return{LEC,LID,GLOS,DUDAS,TIEMPOS,DIFS,NIVELES,lecturas,acepta,ordenes,construir,SUJ,VERB,TENSE,permite,bloques,guiaPDF,TLEC,EXN,BANDAS,calificaNivel}')();
/* contenido */
const CON=[[/\bdo not\b/gi,"don't"],[/\bdoes not\b/gi,"doesn’t"],[/\bdid not\b/gi,"didn't"],[/\bcannot\b/gi,"can't"],[/\bwill not\b/gi,"won't"],[/\bis not\b/gi,"isn't"],[/\bare not\b/gi,"aren't"],[/\b(I|you|he|she|it|we|they) will\b/gi,"$1'll"],[/\bI am\b/g,"I'm"],[/\b(he|she|it) is\b/gi,"$1's"],[/\b(we|they|you) are\b/gi,"$1're"],[/\b(I|we|they|you) have (?=\w+(ed|en|ne|ought|ad|ound)\b)/gi,"$1've "],[/\b(I|he|she|we|they|you) would\b/gi,"$1'd"]];
let nE=0,sinG=new Set();
M.LEC.forEach(l=>{
  if(l.x.length!==10)no(l.id,'ejercicios',l.x.length);if(l.ej.length!==4)no(l.id,'ejemplos');if(l.tb.length!==4)no(l.id,'tabla');['q','er','r','k','d','f'].forEach(k=>l[k]||no(l.id,k));l.f.forEach(f=>M.bloques(f[1]));
  if(!M.acepta(l.er[1],[l.er[1]])||M.acepta(l.er[0],[l.er[1]]))no(l.id,'error típico no se distingue');
  l.x.forEach(e=>{nE++;if(!e.w||!e.ok[0])no(e.id,'incompleto');
    e.ok.forEach(a=>{if(e.k==='e')return;[a,a.toUpperCase(),a.replace(/[.?]$/,''),a.replace(/'/g,'’')].forEach(v=>M.acepta(v,e.ok)||no(e.id,'no acepta',v));CON.forEach(([r,c])=>{const v=a.replace(r,c);if(v!==a&&!M.acepta(v,e.ok))no(e.id,'no acepta contracción',v)});if(!/___/.test(e.p)&&/[a-z] [a-z]/i.test(a)&&M.acepta(a.split(' ').slice(1).join(' '),e.ok)&&e.id!=='plurales.7')no(e.id,'acepta incompleta')});
    if(e.k==='x'&&M.acepta(e.p,e.ok))no(e.id,'acepta la oración incorrecta');
    if(e.k==='t'&&M.acepta(e.p.split(': ').pop(),e.ok,/^Empiece/.test(e.p)))no(e.id,'acepta sin transformar');
    if(e.k==='e'&&(new Set(e.op).size!==3))no(e.id,'opciones');
    if((e.k==='c'||e.k==='e')&&/___/.test(e.p)===false&&e.k==='c')no(e.id,'sin espacio');
  });});
const ENv=[];M.LEC.forEach(l=>{l.ej.forEach(e=>ENv.push(e[0].replace(/\[([^\]]+)\][savcn](?![a-z])/g,'$1')));ENv.push(l.er[1]);l.x.forEach(e=>{if(e.k!=='c'&&e.k!=='e')e.ok.forEach(a=>ENv.push(a))})});
ENv.forEach(t=>t.toLowerCase().replace(/’/g,"'").split(/[^a-z']+/).forEach(w=>w&&!M.GLOS[w]&&!M.GLOS[w.replace(/'$/,'')]&&sinG.add(w)));if(sinG.size)no('sin traducción:',[...sinG].join(' '));
M.DUDAS.forEach(d=>M.LID[d.l]||no('duda',d.q));M.TIEMPOS.forEach(t=>M.LID[t.id]||no('tiempo',t.id));Object.keys(M.DIFS).forEach(k=>{const o=M.TIEMPOS.map(t=>t.id),[a,b]=k.split('+');if(!(o.indexOf(a)>=0&&o.indexOf(b)>o.indexOf(a)))no('orden de comparación',k)});
/* constructor: todas las combinaciones, contra un segundo conjugador escrito aparte */
let nC=0;const P3=new Set(['He','She','Ana']);
const segundo=(S,V,C,t,f)=>{const x=P3.has(S),I=S==='I',am=I?'am':x?'is':'are',wa=I||x?'was':'were',q=f==='pr',n=f==='ne',s=q?(I||S==='Ana'?S:S.toLowerCase()):S,be=V.b==='be';
  const j=(a,r)=>q?`${a[0].toUpperCase()+a.slice(1)} ${s} ${r}?`:n?`${s} ${a==='can'?'cannot':a+' not'} ${r}.`:`${s} ${a} ${r}.`,d=(a,b,af)=>f==='af'?`${s} ${af} ${C}.`:j(a,b+' '+C);
  if(be&&t==='presente')return j(am,C);if(be&&t==='pasado')return j(wa,C);
  return{presente:()=>d(x?'does':'do',V.b,x?V.s:V.b),pasado:()=>d('did',V.b,V.p),continuo:()=>j(am,V.g+' '+C),pascont:()=>j(wa,V.g+' '+C),will:()=>j('will',V.b+' '+C),going:()=>j(am,'going to '+V.b+' '+C),perfecto:()=>j(x?'has':'have',V.pp+' '+C),used:()=>d('did','use to '+V.b,'used to '+V.b),haveto:()=>d(x?'does':'do','have to '+V.b,(x?'has':'have')+' to '+V.b)}[t]?.()??j(t,V.b+' '+C)};
M.SUJ.forEach((S,s)=>M.VERB.forEach((V,v)=>V.c.forEach((c,ci)=>M.TENSE.forEach(([t])=>['af','ne','pr'].forEach(f=>{if(!M.permite(v,t))return;nC++;const o=M.construir({s,v,c:ci,t,f,w:0}),e=segundo(S[0],V,c[0],t,f);if(o.en!==e)no('constructor',o.en,'|',e);if(/undefined|  /.test(o.es+o.n+o.r+o.en))no('texto',o.en,o.es);if(!M.acepta(o.en,[o.en]))no('motor',o.en)})))));
/* examen de nivel */
{const vis=new Set();M.EXN.forEach((q,v)=>{if(q.length!==40)no('variante',v+1,q.length);M.BANDAS.forEach(b=>['g','w','L','E'].forEach((k,i)=>q.filter(e=>e.b===b&&e.k===k).length===[4,2,2,2][i]||no('reparto',v+1,b,k)));
  q.forEach(e=>{const u=e.k+e.p+(e.t||'');if(vis.has(u))no('repetida',u);vis.add(u);if(e.op&&new Set(e.op.map(o=>o.toLowerCase())).size!==e.op.length)no('opciones',e.id);if(e.l&&/^[a-z]+$/.test(e.l)&&!M.LID[e.l])no('tema',e.id,e.l);
    if(e.ok)e.ok.forEach(a=>{[a,a.toUpperCase()].forEach(x=>M.acepta(x,e.ok)||no(e.id,a));CON.forEach(([r,c])=>{const x=a.replace(r,c);if(x!==a&&!M.acepta(x,e.ok))no(e.id,x)});if(/: /.test(e.p)&&M.acepta(e.p.split(': ').pop(),e.ok))no(e.id,'sin transformar')})});
  /* perfiles simulados: domina hasta cierto nivel */
  ['','A1','A2','B1','B2'].forEach((n,k)=>{const r={};q.forEach(e=>r[e.id]=M.BANDAS.indexOf(e.b)<k?1:0);if(M.calificaNivel(q,r).niv!==n)no('califica',v+1,n)});
  const sinE={};q.filter(e=>e.k!=='E').forEach(e=>sinE[e.id]=e.b!=='B2'?1:0);const z=M.calificaNivel(q,sinE);if(z.niv!=='B1'||z.h[2]!==null)no('sin escucha');
  const hueco={};q.forEach(e=>hueco[e.id]=e.b==='A2'?0:1);if(M.calificaNivel(q,hueco).niv!=='A1')no('hueco en A2')});
  /* responder al azar no debe dar nivel */let az=0;for(let i=0;i<4000;i++){const q=M.EXN[i%5],r={};q.forEach(e=>r[e.id]=e.op&&Math.random()<1/e.op.length?1:0);if(M.calificaNivel(q,r).niv)az++}console.log('Al azar obtiene A1 o más:',(az/40).toFixed(2),'%');if(az>40)no('azar')}
const pdf=M.guiaPDF();fs.writeFileSync(OUT+'/guia.pdf',pdf);
console.log(`Contenido: ${M.LEC.length} lecciones, ${nE} ejercicios, ${nC} oraciones del constructor, PDF ${Math.round(pdf.length/1024)} KB, fallas ${mal}`);
/* interfaz */
(async()=>{const b=await chromium.launch();
for(const [nom,cx] of [['iPhone SE',devices['iPhone SE']],['iPhone 15',devices['iPhone 15']],['Pixel 7',devices['Pixel 7']],['Tableta',devices['iPad Mini']],['Computadora',{viewport:{width:1366,height:768}}]].filter(x=>!process.argv[4]||x[0]===process.argv[4])){
  const c=await b.newContext({...cx,defaultBrowserType:undefined,offline:true,acceptDownloads:true}),p=await c.newPage();p.on('pageerror',e=>no(nom,'error JS',e.message));p.on('console',m=>m.type()==='error'&&no(nom,m.text()));
  const U='file://'+F+'?prueba';await p.goto(U);
  const rev=async v=>{const r=await p.evaluate(()=>{const w=document.documentElement.clientWidth,o=[];if(document.documentElement.scrollWidth>w)o.push('desborde '+document.documentElement.scrollWidth);document.querySelectorAll('#app *,#nav *').forEach(e=>{if(e.closest('svg')||e.classList.contains('sr'))return;const r=e.getBoundingClientRect();if(r.width&&(r.right>w+1||r.left<-1))o.push('fuera '+e.className+' '+(e.textContent||'').slice(0,20));if(/^(BUTTON|A|INPUT)$/.test(e.tagName)&&r.width&&r.height<43&&!e.closest('.irr')&&e.type!=='checkbox')o.push('pequeño '+Math.round(r.height)+' '+e.textContent.slice(0,20));if(e.scrollWidth>e.clientWidth+1&&e.clientWidth&&getComputedStyle(e).display!=='inline'&&!/TEXTAREA|INPUT/.test(e.tagName)&&!e.classList.contains('cons'))o.push('recorte '+e.className+' '+e.textContent.slice(0,20));if(e.childNodes.length&&[...e.childNodes].some(n=>n.nodeType===3&&n.data.trim())&&parseFloat(getComputedStyle(e).fontSize)<12.4)o.push('letra '+getComputedStyle(e).fontSize)});return[...new Set(o)]});r.forEach(x=>no(nom,v,x))};
  const ve=async h=>{await p.evaluate(h=>location.hash=h,h);await p.waitForTimeout(30);await rev(h)};
  for(const h of ['inicio','constructor','tiempos','buscar','repaso','progreso','verbos','practica','examen-1','examen-4',...M.LEC.map(l=>'leccion-'+l.id)])await ve(h);
  /* responde los 390 ejercicios por la interfaz: 8 bien y 2 mal en cada lección */
  const responde=async bien=>{const e=await p.evaluate(()=>{const e=_p.S.q[_p.S.i];return{k:e.k,ok:e.ok,op:e.op,ops:_p.S.ops,pal:_p.S.pal,ord:_p.S.ord}});
    if(e.k==='o'){const o=bien?e.pal.map((_,i)=>i):e.pal.map((_,i)=>i).reverse();for(const i of o)await p.click(`[data-w="${i}"]`)}
    else if(e.k==='e'){const t=bien?e.ok[0]:e.op[1];await p.click(`[data-op="${e.ops.indexOf(t)}"]`)}
    else await p.fill('#ent',bien?e.ok[0]:'zzz');return e};
  const todas=nom==='iPhone 15'?M.LEC:M.LEC.filter((_,i)=>i%9===0);
  for(const l of todas){await p.evaluate(h=>location.hash=h,'leccion-'+l.id);await p.click('[data-a=lec]');
    for(let i=0;i<10;i++){const bien=i!==2&&i!==6;const e=await responde(bien);await rev(l.id+' ej '+i);await p.click('#comp');const f=await p.evaluate(()=>_p.S.fb.ok);if(f!==bien)no(nom,l.id,i,e.k,'se calificó',f);if(i%5===0)await rev(l.id+' resp '+i);await p.click('[data-a=sig]')}
    if(!/80 %/.test(await p.textContent('.fin')))no(nom,l.id,'nota');if(!/Dominado/.test(await p.textContent('.fin')))no(nom,'semáforo');await rev('resultado')}
  const q=await p.evaluate(()=>Object.keys(_p.st.rev).length);if(q!==todas.length*2)no(nom,'repaso',q);
  /* repaso: adelanta los días y comprueba 1, 3, 7, 14 */
  await p.evaluate(()=>{const s=JSON.parse(JSON.stringify(_p.st)),k=Object.keys(s.rev)[0];s.rev={[k]:{...s.rev[k],d:_p.DIA()}};_p.st=s;_p.guarda()});const seq=[];
  for(let i=0;i<4;i++){await p.evaluate(()=>location.hash='inicio');await p.evaluate(()=>location.hash='repaso');await p.waitForTimeout(30);await p.click('[data-a=rep]');await responde(true);await p.click('#comp');await p.click('[data-a=sig]');seq.push(await p.evaluate(()=>{const s=JSON.parse(JSON.stringify(_p.st)),k=Object.keys(s.rev)[0],r=s.rev[k],o=[r.s,r.d-_p.DIA()];r.d=_p.DIA();_p.st=s;return o.join(':')}))}
  if(seq.join(' ')!=='1:3 2:7 3:14 4:0')no(nom,'pasos de repaso',seq.join(' '));
  /* examen */
  for(const n of [1,2,3,4]){await p.evaluate(n=>location.hash='examen-'+n,n);await p.waitForTimeout(30);await p.click('[data-a=exam]');const L=await p.evaluate(()=>new Set(_p.S.q.map(e=>e.l)).size+'/'+new Set(_p.S.q.map(e=>e.id)).size);if(L!==M.LEC.filter(l=>l.n===n).length+'/20')no('examen reparto',L);for(let i=0;i<20;i++){await responde(i%(n+1)!==0);await p.click('#comp')}await p.waitForSelector('.fin');await rev('examen final')}
  /* examen de nivel: las 5 variantes, con salida a medias */
  await p.evaluate(()=>{window.di=0});await ve('nivel');const espera=['B1','A2','','B2','A1'];
  for(let n=0;n<5;n++){await p.click('[data-a=nivelar]');if(await p.evaluate(()=>_p.N.v)!==n+1)no('variante');
    for(let i=0;i<40;i++){if(n===0&&i===7){await p.click('[data-a=saleN]');await p.waitForTimeout(30);await rev('nivel a medias');await p.reload();await p.waitForTimeout(40);await p.click('[data-a=contN]');if(await p.evaluate(()=>_p.N.i)!==7)no('no continúa')}
      const e=await p.evaluate(()=>{const o=_p.N.o[_p.N.i],e=_p.itemN(_p.N.v,o[0]);return{b:e.b,k:e.k,ok:e.ok,op:o[1]}});const bien=M.BANDAS.indexOf(e.b)<=M.BANDAS.indexOf(espera[n]);
      if(n<2)await rev('nivel '+n+' '+i);if(e.k==='E'&&n===2){await p.click('[data-a=sinE]');await p.click('dialog button[value="1"]');break}
      if(!bien&&i%2){await p.click('[data-a=nose]');continue}
      if(e.op)await p.click('#on-'+(bien?e.op.indexOf(0):e.op.indexOf(1)));else await p.fill('#entN',bien?e.ok[0]:'zzz');await p.click('#sigN')}
    await p.waitForSelector('.nv');const u=await p.evaluate(()=>_p.st.niv[_p.st.niv.length-1]);if(u.n!==espera[n])no('nivel',n+1,u.n,espera[n]);if(n===2&&u.h[2]!==null)no('escucha omitida');const dt=await p.$('details');if(dt)await p.click('summary');await rev('resultado nivel '+n)}
  if(await p.evaluate(()=>_p.otraN())!==1)no('rotación');await p.reload();await p.waitForTimeout(40);if(!await p.$('details'))no('detalle tras recargar');await ve('inicio');if(!/Su nivel: A1/.test(await p.textContent('#app')))no('nivel en inicio');
  /* práctica, PDF, exportar, importar, borrar, salir del examen */
  await p.evaluate(()=>location.hash='practica');await p.waitForTimeout(30);for(const t of M.TENSE.slice(1))await p.click(`[data-pt="${t[0]}"]`);await p.click('[data-a=prac]');for(let i=0;i<10;i++){await responde(true);await p.click('#comp');if(!await p.evaluate(()=>_p.S.fb.ok))no('práctica');await p.click('[data-a=sig]')}
  await p.evaluate(()=>location.hash='inicio');await p.waitForTimeout(30);let [d]=await Promise.all([p.waitForEvent('download'),p.click('[data-a=pdf]')]);if(!fs.readFileSync(await d.path()).slice(0,5).equals(Buffer.from('%PDF-')))no('pdf');
  await p.evaluate(()=>location.hash='progreso');await p.waitForTimeout(30);[d]=await Promise.all([p.waitForEvent('download'),p.click('[data-a=exp]')]);const J=OUT+'/prog.json';await d.saveAs(J);const an=await p.evaluate(()=>Object.keys(_p.st.les).length);
  await p.click('[data-a=bor]');await p.click('dialog button[value="1"]');await p.waitForTimeout(50);if(await p.evaluate(()=>Object.keys(_p.st.les).length))no('borrar');await p.setInputFiles('#arch',J);await p.click('dialog button[value="1"]');await p.waitForTimeout(80);if(await p.evaluate(()=>Object.keys(_p.st.les).length)!==an||await p.evaluate(()=>_p.st.niv.length)!==5)no('importar');await p.reload();if(await p.evaluate(()=>Object.keys(_p.st.les).length)!==an)no('no persiste');
  await p.evaluate(()=>location.hash='examen-1');await p.waitForTimeout(30);await p.click('[data-a=exam]');await responde(true);await p.click('#comp');await p.evaluate(()=>location.hash='inicio');await p.waitForSelector('dialog[open]');await p.click('dialog button[value=""]');if(!await p.evaluate(()=>!!_p.S))no('cancelar salida');await p.click('[data-a=sale]');await p.click('dialog button[value="1"]');await p.waitForTimeout(60);if(await p.evaluate(()=>!!_p.S))no('salir');
  /* continuar lección a medias */
  await p.evaluate(()=>location.hash='leccion-tobe');await p.waitForTimeout(30);await p.click('[data-a=lec]');await responde(true);await p.click('#comp');await p.click('[data-a=sig]');await p.reload();if(!/ejercicio 2/.test(await p.textContent('[data-a=lec]')))no('continuar');await p.click('[data-a=lec]');if(await p.evaluate(()=>_p.S.i)!==1)no('continuar índice');await p.click('[data-a=sale]');
  /* buscador y constructor por clic */
  await p.evaluate(()=>location.hash='buscar');await p.waitForTimeout(30);
  for(const [t,l] of [['cuando uso do o does','dodoes'],['cuándo uso do y does','dodoes'],['since','forsince'],['como digo hay','thereis'],['para comparar','comparativos'],['futuro','will'],['tengo 30 años','tobe'],['much o many','cantidad'],['si tuviera dinero','cond2'],['plural','plurales'],['de quien es','posesivos'],['his her','posesivos'],['in on at','inonat'],['had','have'],['diferencia entre will y going to','goingto'],['orden de las palabras','orden'],['who o which','relativos'],['did','did'],['when o while','pasadocont'],['must o have to','modales'],['aunque','conectores'],['voz pasiva','pasiva'],['solia','usedto'],['imperativo','imperativo'],['him','objeto'],['the','articulos'],['pasado simple o presente perfecto','perfvspas'],['going to','goingto'],['cuando lleva s el verbo','presente'],['it','orden']]){await p.fill('#q',t);const h=await p.evaluate(()=>{const a=document.querySelector('#rb .top a')||document.querySelector('#rb a');return a?a.getAttribute('href').slice(9):'nada'});if(h!==l&&nom==='Computadora')console.log('  buscador:',t,'da',h,'esperado',l)}
  await p.fill('#q','xyzw');if(!/No encontré/.test(await p.textContent('#rb')))no('vacío');await rev('buscar');
  await p.evaluate(()=>location.hash='constructor');await p.waitForTimeout(30);for(const s of ['#ch-v-0','#ch-t-pasado','#ch-f-pr','#ch-s-7','#ch-t-going','#ch-v-9','#ch-t-perfecto','#ch-f-ne','#ch-v-1']){await p.click(s);await rev('constructor '+s)}
  await p.evaluate(()=>location.hash='tiempos');await p.waitForTimeout(30);for(const t of M.TIEMPOS){await p.click('#tl-'+t.id);await rev('tiempos '+t.id)}
  await p.evaluate(()=>location.hash='leccion-have');await p.waitForTimeout(30);await p.click('.eje [data-g]');if(!/:/.test(await p.textContent('#av')))no('traducción');await p.click('.oir');await p.waitForTimeout(50);if(!/voz en inglés/.test(await p.textContent('#av'))&&!await p.evaluate(()=>speechSynthesis.getVoices().length))no('aviso de voz');
  console.log(nom,'listo, fallas acumuladas',mal);await c.close()}
await b.close();process.exit(mal?1:0)})();
