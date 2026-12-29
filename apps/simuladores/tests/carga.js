/* carga el motor y los simuladores sin pantalla */
const fs=require('fs'),vm=require('vm'),R=__dirname+'/../';const w={console,Math,structuredClone,Float64Array,Uint32Array,Uint8Array,TextEncoder,atob,performance,setTimeout};w.window=w;const c=vm.createContext(w);
let t='';for(const f of['datos/datos.js','datos/fuentes_pdf.js','src/core/formulas.js','src/core/estructura.js','src/core/acero.js','src/core/piezas.js','src/core/archivos.js'])t+=fs.readFileSync(R+f,'utf8')+'\n';
t+='const SIMS=[];const SIM=s=>SIMS.push(s);const APP={complejo:x=>x};const plano=x=>String(x??"").replace(/<[^>]*>/g,"");\n';for(const f of fs.readdirSync(R+'src/sims'))t+=fs.readFileSync(R+'src/sims/'+f,'utf8')+'\n';
t+='\nwindow.G={SIMS,FX,EST,ACERO,ARCH,Hoja,num,calor:0,ini:s=>{const v=Object.fromEntries(s.campos.filter(c=>c.k).map(c=>[c.k,c.v]));if(s.extra)v._=s.extra();return v;}};';vm.runInContext(t,c);module.exports=c.G;
