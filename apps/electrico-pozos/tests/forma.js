const EP=require('./cargar.js');const p=EP.llenarGuia(EP.nuevoProyecto('mec'));const r=EP.calcular(p);
console.log(r.secs.map(s=>s.id+':'+s.titulo+' img='+s.img+' n='+s.items.length).join('\n'));console.log(JSON.stringify(r.items[0]),r.items.length);console.log(Object.keys(r.pres.grupos));
const s=r.secs[0];console.log(JSON.stringify(s.items[3]).slice(0,600));console.log(JSON.stringify(s.checks[0]));
r.secs.forEach(s=>s.items.forEach(i=>{if(i.tabla)console.log('TABLA',s.id,JSON.stringify(i.tabla).slice(0,300))}));
