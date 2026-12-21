// Prueba del módulo Tablero de planta: node tests/tablero.js [carpeta_capturas]
// Sirve src/, llena líneas y turnos como un usuario, compara el OEE con el cálculo a mano y busca desbordes.
const {chromium,devices}=require('playwright');const http=require('http');const fs=require('fs');const path=require('path');
const root=path.join(__dirname,'../src');const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0].split('#')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(8766);
const out=process.argv[2]||'/tmp/claude-0/shots_tablero';fs.mkdirSync(out,{recursive:true});
const U='http://localhost:8766/mod/tablero/index.html';
let fallos=0;const ok=(c,m)=>{if(!c){fallos++;console.log('FALLA',m)}};
(async()=>{const b=await chromium.launch();
for(const [nom,ctxo] of [['iphone',devices['iPhone 13']],['pixel',devices['Pixel 7']],['pc',{viewport:{width:1366,height:850}}],['angosto',{viewport:{width:360,height:740},isMobile:true,hasTouch:true}]]){
 const c=await b.newContext({...ctxo,deviceScaleFactor:1});const p=await c.newPage();const errs=[];
 p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});p.on('dialog',d=>{errs.push('dialogo '+d.type());d.dismiss()});
 const ow=async(t)=>{const w=await p.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]);if(w[0]>w[1]){errs.push(t+' desborde '+w)}};
 await p.goto(U+'#tablero');await p.waitForTimeout(400);await ow('vacio');await p.screenshot({path:`${out}/${nom}_0_vacio.png`});
 // Ajustes: dos líneas
 await p.goto(U+'#ajustes');await p.waitForTimeout(200);
 await p.fill('#a-planta','Planta de envasado');await p.dispatchEvent('#a-planta','change');
 for(const [n,ci,tt] of [['Llenadora 1','1.5','480'],['Etiquetadora 2','2','480']]){await p.fill('#a-lnom',n);await p.fill('#a-lci',ci);await p.fill('#a-ltt',tt);await p.click('#a-ladd');}
 await ow('ajustes');await p.screenshot({path:`${out}/${nom}_1_ajustes.png`,fullPage:true});
 // Registrar: Llenadora 1, hoy, turno 1
 await p.goto(U+'#registrar');await p.waitForTimeout(300);
 await p.fill('#c-pl','16000');await p.fill('#c-n','15000');await p.fill('#c-d','300');
 await p.click('#r-addparo');await p.selectOption('#p-c0',{label:'Comida y pausas programadas'});await p.fill('#p-m0','30');
 await p.click('#r-addparo');await p.fill('#p-m1','45');
 await p.click('#r-addparo');await p.selectOption('#p-c2',{label:'Falta de material o insumos'});await p.fill('#p-m2','15');
 const oeeTxt=await p.$eval('#r-res',e=>e.innerText);
 // a mano: TPO=450, TO=390, A=0.8667, P=(1.5*15000/60)/390=0.9615, Q=0.98, OEE=0.8167
 ok(/81\.7 %/.test(oeeTxt),'OEE esperado 81,7 % en '+nom);ok(/86\.7 %/.test(oeeTxt),'A 86,7 %');ok(/96\.2 %/.test(oeeTxt),'P 96,2 %');ok(/91\.9 %/.test(oeeTxt),'CP 14700/16000=91,9 %');
 await ow('registro');await p.screenshot({path:`${out}/${nom}_2_registro.png`,fullPage:true});
 await p.click('#r-guardar');await p.waitForTimeout(200);
 // Etiquetadora, turno 1, datos con D en blanco (incompleto) y luego completo
 await p.selectOption('#r-linea',{label:'Etiquetadora 2'});await p.waitForTimeout(100);
 await p.fill('#c-pl','14000');await p.fill('#c-n','13000');
 ok(/Falta dato/.test(await p.$eval('#r-res',e=>e.innerText)),'sin defectuosas debe quedar en blanco');
 await p.fill('#c-d','0');await p.fill('#c-n','16000');
 ok(/Revisar/.test(await p.$eval('#r-res',e=>e.innerText)),'P>100% debe marcar Revisar');
 await p.fill('#c-n','12000');await p.click('#r-guardar');
 // días anteriores para tendencia
 await p.evaluate(()=>{for(let k=1;k<10;k++){const f=addDias(F.fecha,-k);D.cfg.lineas.forEach((l,j)=>D.reg.push({id:uid(),f,l:l.id,t:D.cfg.turnos[0],tt:480,pl:15000-j*2000,n:13000+((k*977)%2500)-j*2000,d:100+k*20,ci:l.ci,resp:'',obs:'',paros:[{c:D.cfg.causas[k%9].id,m:10+k*3,x:''},{c:D.cfg.causas[11].id,m:30,x:''}]}))}guardar()});
 await p.goto(U+'#tablero');await p.reload();await p.waitForTimeout(400);
 const t1=await p.$eval('#tab-cuerpo',e=>e.innerText);
 // agregado del día: TPO=450+480=930, TO=390+480=870, ideal=375+400=775, N=27000,B=26700 → OEE=(1.5*14700/60+2*12000/60)/930
 const esp=((1.5*14700/60+2*12000/60)/930*100).toFixed(1);ok(t1.includes(esp),'OEE agregado del día '+esp+' en '+nom);
 await ow('tablero');await p.screenshot({path:`${out}/${nom}_3_tablero.png`,fullPage:true});
 await p.click('#periodo [data-p="30"]');await p.waitForTimeout(300);await ow('tablero30');await p.screenshot({path:`${out}/${nom}_4_tablero30.png`,fullPage:true});
 await p.click('[data-tabla="g-par"]');await p.waitForTimeout(100);const tp=await p.$eval("#g-par-t",e=>[e.hidden,e.querySelectorAll("tr").length]);ok(!tp[0]&&tp[1]>3,"tabla Pareto "+tp);
 await p.selectOption('#g-met','a');await p.waitForTimeout(100);
 await p.goto(U+'#historial');await p.waitForTimeout(300);await ow('historial');await p.screenshot({path:`${out}/${nom}_5_historial.png`,fullPage:true});
 ok((await p.$$eval('#h-tabla tr.click',x=>x.length))===20,'historial 20 turnos');
 await p.click('#h-tabla tr.click');await p.waitForTimeout(300);ok(/Editando/.test(await p.$eval('#r-estado',e=>e.innerText)),'abrir desde historial');
 await p.goto(U+'#guia');await p.waitForTimeout(200);await ow('guia');await p.screenshot({path:`${out}/${nom}_6_guia.png`,fullPage:true});
 await p.goto(U+'#oee');await p.waitForTimeout(200);ok(await p.$eval('#v-registrar',e=>e.classList.contains('on')),'ancla #oee');
 console.log(nom,'errores',errs.length,errs.slice(0,5));fallos+=errs.length;await c.close()}
await b.close();srv.close();console.log(fallos?'FALLOS '+fallos:'TODO OK');process.exit(fallos?1:0)})();
