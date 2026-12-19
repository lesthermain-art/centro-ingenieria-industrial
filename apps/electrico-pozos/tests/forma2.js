const EP=require('./cargar.js');const p=EP.llenarGuia(EP.nuevoProyecto('ele'));const r=EP.calcular(p);
console.log(r.secs.map(s=>s.id+' '+s.items.length).join(','));
const c=r.secs.find(s=>s.id==='circuitos');console.log(Object.keys(c));c.items.forEach(i=>console.log(JSON.stringify(i).slice(0,400)));
console.log(c.filas? JSON.stringify(c.filas[0]):'nofilas', JSON.stringify(c.tabla||'').slice(0,600));
