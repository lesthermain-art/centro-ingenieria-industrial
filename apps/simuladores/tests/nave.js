const G=require('./carga.js'),s=G.SIMS.find(s=>s.id==='nave');let v=G.ini(s);
const ver=(t)=>{const a=performance.now(),h=s.calc(v),ms=performance.now()-a;console.log('\n##',t,ms.toFixed(0)+'ms',v.col,v.vig,v.cos,v.va,v.pe2,[v.Bz,v.Lz,v.hz].join('x'));console.log(h.sem.map(x=>(x.ok?'+':'-')+x.l+' '+(x.rt||0).toFixed(2)).join(' | '));return h;};
let h=ver('guía');for(const f of h.filas)if(f.k)console.log(f.k.padEnd(6),G.num(f.v,f.d),f.u,'·',f.l);
const t=performance.now();console.log(s.disena(v),performance.now()-t);h=ver('auto');console.log('kg/m2',h.c.kgm);
for(const q of[{L:30,H:9,nv:8},{L:12,H:5},{Q:5,H:8,hg:6},{mun:'Escuintla',dep:'Escuintla',L:40,H:10},{base:'Empotrada'},{ab:'Permeable',pe:25},{cat:'IV',km:8},{du:'DI',ac:'A36'}]){v=G.ini(s);Object.assign(v,q);const a=performance.now();console.log(JSON.stringify(q),s.disena(v),(performance.now()-a).toFixed(0));h=ver('');console.log('kg/m2',h.c.kgm.toFixed(1));}
