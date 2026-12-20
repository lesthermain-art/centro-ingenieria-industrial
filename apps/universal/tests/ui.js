const {chromium,devices}=require('playwright');const http=require('http');const fs=require('fs');const path=require('path');
const root=path.join(__dirname,'../dist');const T={'.html':'text/html','.js':'text/javascript','.webp':'image/webp','.png':'image/png','.json':'application/json','.webmanifest':'application/manifest+json','.css':'text/css'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0].split('#')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(8765);
const out=process.argv[2]||'/tmp/claude-0/shots';fs.mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch();
for(const [nom,ctxo] of [['iphone',devices['iPhone 13']],['pixel',devices['Pixel 7']],['pc',{viewport:{width:1366,height:850}}]]){
 const c=await b.newContext({...ctxo,deviceScaleFactor:1});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 const U='http://localhost:8765/index.html';
 await p.goto(U+'#inicio');await p.waitForTimeout(1200);
 const ow=async(t)=>{const w=await p.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]);if(w[0]>w[1])errs.push(t+' desborde '+w)};
 await ow('inicio');await p.screenshot({path:`${out}/${nom}_1_inicio.png`});
 await p.fill('#q-ini','caudal de una bomba');await p.click('#f-ini button');await p.waitForTimeout(500);await ow('buscar');await p.screenshot({path:`${out}/${nom}_2_buscar.png`});
 const n=await p.$$eval('#resultados .it',x=>x.length);console.log(nom,'resultados',n);
 await p.click('#resultados .it');await p.waitForTimeout(2500);await p.screenshot({path:`${out}/${nom}_3_calc.png`});
 const fr=p.frames().find(f=>f.url().includes('/calc/'));console.log(nom,'iframe',fr&&fr.url());
 await p.click('#c-libro');await p.waitForTimeout(2500);await p.screenshot({path:`${out}/${nom}_4_libro.png`});console.log(nom,'hash',await p.evaluate(()=>location.hash));
 await p.click('#l-modo');await p.waitForTimeout(800);await p.screenshot({path:`${out}/${nom}_5_texto.png`});await p.click('#l-modo');
 await p.click('#c-lib [data-cerrar]');await p.waitForTimeout(500);
 await p.goto(U+'#calculadoras');await p.waitForTimeout(600);await ow('calcs');await p.screenshot({path:`${out}/${nom}_6_calcs.png`});
 await p.goto(U+'#libro-b12');await p.waitForTimeout(800);await ow('ficha');await p.screenshot({path:`${out}/${nom}_7_ficha.png`});
 await p.goto(U+'#libros');await p.waitForTimeout(800);await ow('libros');await p.screenshot({path:`${out}/${nom}_8_libros.png`});
 await p.goto(U+'#mis');await p.waitForTimeout(500);await p.screenshot({path:`${out}/${nom}_9_mis.png`});
 await p.goto(U+'#app-proyectos');await p.waitForTimeout(2500);await p.screenshot({path:`${out}/${nom}_10_app.png`});
 console.log(nom,'errores',errs.length,errs.slice(0,5));await c.close()}
await b.close();srv.close()})();
