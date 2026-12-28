/* node tests/salidas.js <carpeta>: escribe los Excel sin valores guardados y los valores esperados, y los PDF */
const fs=require('fs'),G=require('./carga.js'),O=process.argv[2];const esp={};
for(const s of G.SIMS){const n=s.campos.filter(c=>c.k&&!c.op),V=[['guia',G.ini(s)]];for(const [t,f] of[['mas',1.18],['menos',.86]]){const v=G.ini(s);for(const c of n)v[c.k]=Math.min(c.max,Math.max(c.min,+(c.min+Math.round((v[c.k]*f-c.min)/c.p)*c.p).toFixed(6)));V.push([t,v]);}
for(const c of s.campos.filter(c=>c.k&&c.op))for(const o of c.op.slice(0,8)){const v=G.ini(s);v[c.k]=Array.isArray(o)?o[0]:o;if(c.al)c.al(v);if(V.length<14)V.push([c.k+c.op.indexOf(o),v]);}
for(const [t,v] of V){let h;try{h=s.calc(v)}catch(e){console.log('ERROR',s.id,t,e.stack.split('\n').slice(0,3).join('|'));continue}const x=G.ARCH.excel(s,v,h,{});const id=s.id+'__'+t;fs.writeFileSync(`${O}/${id}.xlsx`,Buffer.from(x));esp[id]=[...h.filas.filter(f=>!f.g).map(f=>[f.l,f.v,!!f.x]),...h.sem.map(q=>[q.l,q.ok?'✔ Cumple':'✖ No cumple',true])];
if(t==='guia')fs.writeFileSync(`${O}/${s.id}.pdf`,Buffer.from(G.ARCH.pdf(s,v,h,{proyecto:'Prueba',autor:'Ingeniería',fecha:'27/12/2026'},null)));}}
fs.writeFileSync(O+'/esperado.json',JSON.stringify(esp));console.log(Object.keys(esp).length,'libros');
