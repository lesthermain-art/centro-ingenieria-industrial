const EP=require('./cargar.js'); let bad=0;
for (const h of EP.HERR){ const raw={}; h.ins.forEach(c=>raw[c.id]= c.t==='sel'? c.g : String(c.g));
 const r=EP.resolver(h,raw); const s=r.sec;
 const nan=s.items.filter(i=>i.txt===undefined && !EP.ok(i.val) && i.id!=='q');
 const sustBad=s.items.filter(i=>i.sust && /\?/.test(i.sust));
 if(r.faltan.length||nan.length||sustBad.length||s.notas.some(n=>/No se pudo/.test(n))){bad++;console.log('X',h.id,r.faltan,nan.map(i=>i.id),sustBad.map(i=>i.sust));}
 else console.log('ok',h.id, s.items.filter(i=>i.big).map(i=>i.label+': '+(i.txt!==undefined?i.txt:EP.fmt(i.val,i.dec)+' '+i.unit)).join(' | ').slice(0,150));
 // vacío
 const r0=EP.resolver(h,{}); if(!r0.faltan.length && h.ins.some(c=>!c.opt)) {bad++; console.log('vacio no falta',h.id);}
}
for (const q of ['se me cae la tension','que cable le pongo al motor','cuantas varillas de tierra','golpe de ariete','multa por factor de potencia','cuantos paneles solares','que variador compro','el breaker se bota','que bomba necesito']) console.log(q,'→',EP.buscar(q).slice(0,3).map(x=>x.h.id+':'+x.p).join(' '));
console.log('fallas',bad);
