// Extrae el índice de calculadoras de cada página (mismo criterio que la capa suprema)
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const dir=path.join(__dirname,'../src/calc');
(async()=>{const b=await chromium.launch();const out={};
for(const f of fs.readdirSync(dir).filter(x=>x.endsWith('.html')).sort()){
 const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+path.join(dir,f));await p.waitForTimeout(800);
 const r=await p.evaluate(()=>{const W=window,D=document;const t=s=>String(s||'').replace(/\s+/g,' ').trim();
  if(W.DATA&&W.DATA.calcs) return {motor:1,calcs:W.DATA.calcs.map(c=>({c:c.code,n:t(c.name),a:t(c.area_t),m:t(c.tema_t),p:t(c.para).slice(0,220),k:t((c.forms||[]).join(' ')+' '+(c.inputs||[]).map(i=>i.l).join(' ')).slice(0,400),h:'#'+c.code}))};
  const side=D.getElementById('side')||D.querySelector('nav, aside');const seen={},out=[];
  if(side)side.querySelectorAll('a[href^="#"], [data-code], [data-id]').forEach(a=>{const href=a.getAttribute('href')||('#'+(a.dataset.code||a.dataset.id));if(!href||href==='#'||href==='#/'||seen[href])return;seen[href]=1;let grp='';const g=a.closest('details, .area, .tema, li, section');if(g){const h=g.querySelector('summary, h3, h4, b');if(h&&h!==a)grp=h.textContent}
   const tx=t(a.textContent);const cm=tx.match(/^([A-Z]{1,3}[-.][\d.]+|[IVX]+\.[\d.]+)\s*(.*)$/);out.push({c:cm?cm[1]:'',n:cm?cm[2]:tx,a:t(grp),m:'',p:t(a.title).slice(0,220),k:'',h:href})});
  return {motor:0,calcs:out,title:D.title}});
 r.title=await p.title();r.errs=errs;out[f]=r;console.log(f,r.motor,r.calcs.length,errs.length?errs[0]:'');await p.close()}
fs.writeFileSync(path.join(__dirname,'../src/indice_raw.json'),JSON.stringify(out));await b.close()})();
