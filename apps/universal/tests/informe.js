// Prueba del generador de informes: llena calculadoras de cada tipo de página, abre el informe y descarga PDF y Excel.
const {chromium,devices}=require('playwright');const http=require('http');const fs=require('fs');const path=require('path');
const root=path.join(__dirname,'../dist');const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.json':'application/json'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0].split('#')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(8766);
const out=process.argv[2]||'/tmp/claude-0/inf';fs.mkdirSync(out,{recursive:true});
const PAGS=(process.argv[3]||'l01,l02,l03,titan,l05,l12,l18').split(',');
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13'],deviceScaleFactor:1,acceptDownloads:true});const p=await c.newPage();
 const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const U='http://localhost:8766/index.html';await p.goto(U+'#inicio');await p.waitForTimeout(800);
 for(const k of PAGS){
  const h=await p.evaluate(k=>{const r=DATOS.calcs.filter(x=>x[0]===k);const x=r[Math.min(2,r.length-1)];return 'c-'+x[0]+'-'+String(x[1]||x[7]).replace(/[^A-Za-z0-9]+/g,'-').replace(/^-|-$/g,'')},k);
  await p.goto(U+'#'+h);await p.waitForTimeout(2500);
  const fr=p.frames().find(f=>f.url().includes('/calc/'));
  // llenar todas las entradas numéricas visibles del cálculo abierto
  const n=await fr.evaluate(()=>{let n=0;const m=document.getElementById('main')||document.body;m.querySelectorAll('input').forEach(e=>{if(e.offsetParent===null||e.value!==''||/search|checkbox|radio|file|hidden/.test(e.type))return;const v=e.type==='text'&&!/num|decimal/.test(e.inputMode||'')&&!e.closest('.irow,.row,tr,.fld')?'Prueba':String(5+(n%7)*3);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));n++});m.querySelectorAll('select').forEach(e=>{if(e.offsetParent!==null&&e.value===''&&e.options.length>1){e.selectedIndex=1;e.dispatchEvent(new Event('change',{bubbles:true}))}});return n});
  await p.waitForTimeout(700);
  await p.click('#c-inf');await p.waitForTimeout(400);
  const inf=await p.evaluate(()=>{const w=document.getElementById('marco').contentWindow;const o=CIU_INFORME.extraer(w,{titulo:document.getElementById('c-tt').textContent,subtitulo:''});return {t:o.titulo,d:o.datos.length,r:o.resultados.length,v:o.verificacion.length,p:o.pasos.length,ej:o.resultados.slice(0,2),dj:o.datos.slice(0,2),vj:o.verificacion.slice(0,1),st:(w.document.querySelector('.status')||{}).textContent}});
  console.log(k,h,'llenadas',n,JSON.stringify(inf));
  await p.screenshot({path:`${out}/${k}_panel.png`});
  if(k===PAGS[0]||k==='l12'){await p.fill('#inf-proyecto','Planta Escuintla');await p.fill('#inf-cliente','Ingenio Demo');await p.fill('#inf-responsable','Ing. Lesther Carrera');}
  for(const t of ['pdf','xlsx']){const [d]=await Promise.all([p.waitForEvent('download',{timeout:20000}),p.click(`[data-exp="${t}"]`)]);const f=`${out}/${k}.${t}`;await d.saveAs(f);console.log('  ',t,d.suggestedFilename(),fs.statSync(f).size)}
  await p.click('[data-cinf]');
 }
 // módulo de prueba: informe pedido por el módulo
 if(fs.existsSync(path.join(root,'mod/prueba'))){await p.goto(U+'#m-prueba~oee');await p.waitForTimeout(1500);await p.screenshot({path:`${out}/mod_1.png`});
  const fr=p.frames().find(f=>f.url().includes('/mod/'));await fr.click('#exp');await p.waitForTimeout(400);await p.screenshot({path:`${out}/mod_2.png`});
  const [d]=await Promise.all([p.waitForEvent('download'),p.click('[data-exp="pdf"]')]);await d.saveAs(`${out}/mod.pdf`);console.log('mod pdf',fs.statSync(`${out}/mod.pdf`).size, 'hash', fr.url());
  await p.goto(U+'#buscar');await p.fill('#q','oee turno');await p.waitForTimeout(500);console.log('busca mod',await p.$$eval('#resultados .res-h',x=>x.map(e=>e.textContent)));}
 console.log('errores',errs);await b.close();srv.close()})();
