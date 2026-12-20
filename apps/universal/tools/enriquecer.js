// Para páginas sin motor DATA: área desde el menú y texto de la calculadora (descripción + datos) para el buscador
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const raw=JSON.parse(fs.readFileSync(path.join(__dirname,'../src/indice_raw.json')));
(async()=>{const b=await chromium.launch();
for(const f of ['l01_ingenieria_industrial.html','l02_fisica.html','l03_energia.html','titan.html']){
 const p=await b.newPage();await p.goto('file://'+path.join(__dirname,'../src/calc',f));await p.waitForTimeout(600);
 const areas=await p.evaluate(()=>{const s=document.getElementById('side')||document.querySelector('nav, aside');const o={};let cur='';
  s.querySelectorAll('*').forEach(e=>{if(e.closest('#sup-mis'))return;
   if(e.matches('.area,.grp>h3,.grp>h4,.grp>summary,.grp>b,.grp>div:first-child,.cat>h3,.cat>h4,.cat>summary,.cat>b,.cat>div:first-child,.cat>button,.grp>button'))cur=e.textContent.replace(/\s+/g,' ').trim();
   if(e.matches('a[href^="#"]'))o[e.getAttribute('href')]=cur});return o});
 for(const c of raw[f].calcs){c.a=(areas[c.h]||'').replace(/\s*\d+\s*$/,'');
  await p.evaluate(h=>{location.hash=h},c.h);await p.waitForTimeout(40);
  const tx=await p.evaluate(()=>{const m=document.getElementById('main')||document.querySelector('main');if(!m)return['',''];const t=s=>s.replace(/\s+/g,' ').trim();
   const lb=[...m.querySelectorAll('label, .lbl, th')].map(e=>t(e.textContent)).join(' ');const ps=[...m.querySelectorAll('p')].map(e=>t(e.textContent)).filter(x=>x.length>40);return [ps[0]||'',lb]});
  c.p=tx[0].slice(0,220);c.k=tx[1].slice(0,400)}
 const sa=[...new Set(raw[f].calcs.map(c=>c.a))];console.log(f,sa.length,sa.slice(0,6).join(' | '));console.log('  ',JSON.stringify(raw[f].calcs[3]).slice(0,400));await p.close()}
fs.writeFileSync(path.join(__dirname,'../src/indice_raw.json'),JSON.stringify(raw));await b.close()})();
