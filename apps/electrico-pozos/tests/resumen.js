const EP=require('./cargar.js');
const tipos = process.argv.slice(2).length ? process.argv.slice(2) : ['mec','art','ele'];
for (const t of tipos) {
 const p=EP.llenarGuia(EP.nuevoProyecto(t)); const r=EP.calcular(p);
 console.log('==',t,'faltan',r.faltan.length,'avisos',r.avisos.length, JSON.stringify(r.cuenta));
 for(const s of r.secs){ for(const i of s.items){ const v = i.txt!==undefined? i.txt : EP.fmt(i.val,i.dec)+' '+i.unit; if(!i.param) console.log(' ',s.id+'.'+i.id, '|', String(v).slice(0,170)); } for(const c of s.checks) if(c.estado!=='CUMPLE') console.log('   !',c.estado,c.label); }
 console.log('  items',r.items.length,'total Q',EP.fmt(r.pres.total,0), 'sin precio', r.items.filter(x=>!x.pu).map(x=>x.key));
}
