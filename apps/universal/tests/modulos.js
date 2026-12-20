// Abre cada módulo de Herramientas dentro de la app (celular y PC): errores, desbordes, búsqueda y enlaces a libros.
const {chromium,devices}=require('playwright');const http=require('http');const fs=require('fs');const path=require('path');
const root=path.join(__dirname,'../dist');const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.json':'application/json'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0].split('#')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(8768);
const out=process.argv[2]||'/tmp/claude-0/mods';fs.mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch();
for(const [nom,o] of [['iphone',devices['iPhone 13']],['pc',{viewport:{width:1366,height:850}}]]){
 const c=await b.newContext({...o,deviceScaleFactor:1});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 const U='http://localhost:8768/index.html';await p.goto(U+'#herramientas');await p.waitForTimeout(800);await p.screenshot({path:`${out}/${nom}_herr.png`});
 const mods=await p.evaluate(()=>DATOS.modulos);
 for(const m of mods){for(const e of [null,...(m.buscar||[])].slice(0,6)){
  const h='m-'+m.id+(e&&e.h?'~'+e.h.replace(/^#/,''):'');await p.goto(U+'#'+h);await p.waitForTimeout(1500);
  const fr=p.frames().find(f=>f.url().includes('/mod/'+m.id));
  const ow=fr?await fr.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1?document.documentElement.scrollWidth:0):'sin marco';if(ow)errs.push(h+' desborde '+ow);
  await p.screenshot({path:`${out}/${nom}_${h.replace(/[^a-z0-9-]/gi,'_')}.png`});}
  const q=(m.buscar&&m.buscar[0]&&m.buscar[0].t)||m.t;await p.goto(U+'#buscar');await p.fill('#q',q);await p.waitForTimeout(500);
  console.log(nom,m.id,'busca «'+q+'» →',await p.$$eval('#resultados .res-h',x=>x.map(e=>e.textContent).join(' | ')));}
 console.log(nom,'errores',errs.length,errs.slice(0,6));await c.close()}
await b.close();srv.close()})();
