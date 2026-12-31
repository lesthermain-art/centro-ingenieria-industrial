/* Registro de niveles y lecciones */
const NIVELES=[],LEC=[],LID={};
function NIVEL(n,t,d){NIVELES.push({n,t,d})}
const TIPOS={o:'Ordenar',c:'Completar',e:'Elegir',x:'Corregir',t:'Transformar'};
function LECCION(l){
  l.n=NIVELES.length;l.i=LEC.length;
  l.x=l.x.trim().split('\n').map((z,i)=>{const p=z.split('|'),k=p[0],e={id:l.id+'.'+i,l:l.id,k};
    if(k==='x'){e.p=p[1];e.es=p[2];e.ok=p[3].split(';');e.w=p[4]}else{e.p=p[1];e.ok=p[2].split(';');e.w=p[3]}
    if(k==='e'){e.op=e.ok;e.ok=[e.op[0]]}
    return e});
  if(l.irr)l.irr=l.irr.split(';').map(v=>v.split(':'));
  LEC.push(l);LID[l.id]=l}
const bloques=t=>t.split('|').map(b=>{const m=b.match(/^(\w):([^=]+)=(.+)$/);return[m[1],m[2],m[3]]});
