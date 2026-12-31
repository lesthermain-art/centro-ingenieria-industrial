/* PDF de bolsillo hecho a mano, sin librerías: tamaño carta, dos columnas, letra Helvetica */
const CP={'’':0x92,'‘':0x91,'“':0x93,'”':0x94,'…':0x85,'–':0x96,'—':0x97,'•':0x95};
const aBytes=t=>[...t].map(c=>CP[c]||(c.charCodeAt(0)<256?c.charCodeAt(0):63));
function guiaPDF(){
  const W=612,H=792,M=40,GAP=22,CW=(W-2*M-GAP)/2,BOT=46;
  const AZ='0.106 0.478 0.627',OS='0.04 0.09 0.11',GR='0.33 0.40 0.43',RO='0.70 0.18 0.13',VE='0.13 0.45 0.22';
  const ancho=(t,z,b)=>aBytes(t).reduce((s,c)=>s+(ANCHOS[b?'b':'n'][c-32]||0),0)*z/1000;
  const esc=t=>aBytes(t).map(c=>c===40||c===41||c===92?'\\'+String.fromCharCode(c):String.fromCharCode(c)).join('');
  const pag=[];let P,x,y,col;
  const nueva=()=>{P=[];pag.push(P);col=0;x=M;y=H-M+8};
  const salto=()=>{if(col===0){col=1;x=M+CW+GAP;y=H-M+8}else nueva()};
  const cabe=h=>{if(y-h<BOT)salto()};
  const txt=(t,px,py,z,b,c)=>P.push(`BT /F${b?2:1} ${z} Tf ${c} rg ${px.toFixed(1)} ${py.toFixed(1)} Td (${esc(t)}) Tj ET`);
  const caja=(px,py,w,h,c)=>P.push(`${c} rg ${px.toFixed(1)} ${py.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)} re f`);
  const linea=(px,py,w,c)=>P.push(`${c} RG 0.7 w ${px.toFixed(1)} ${py.toFixed(1)} m ${(px+w).toFixed(1)} ${py.toFixed(1)} l S`);
  const parte=(t,z,b,w)=>{const o=[];let l='';t.split(' ').forEach(p=>{const n=l?l+' '+p:p;if(ancho(n,z,b)>w&&l){o.push(l);l=p}else l=n});if(l)o.push(l);return o};
  const parrafo=(t,z,b,c,sang=0)=>{parte(t,z,b,CW-sang).forEach(l=>{y-=z*1.32;txt(l,x+sang,y,z,b,c)})};
  const alto=(t,z,b,sang=0)=>parte(t,z,b,CW-sang).length*z*1.32;
  const formula=bl=>{ /* bloques con su rótulo debajo; pasa a otro renglón si no cabe */
    let cx=x;y-=17;
    bl.forEach((q,i)=>{const w=Math.max(ancho(q[2],9,1),ancho(q[1],6.5,0))+10;
      if(cx+w>x+CW){cx=x;y-=29}
      const v=q[0]==='v'||q[0]==='a';caja(cx,y-3,w,14,q[0]==='v'?AZ:q[0]==='a'?'0.21 0.76 0.95':q[0]==='s'?'0.85 0.95 0.99':'0.92 0.94 0.95');
      txt(q[2],cx+5,y+1,9,1,q[0]==='v'?'1 1 1':OS);txt(q[1],cx+5,y-10,6.5,0,GR);cx+=w+4});
    y-=13};
  nueva();y=H-M;
  /* portada en la primera columna */
  y-=8;parrafo('Gramática esencial del inglés',19,1,OS);y-=3;parrafo('Guía de bolsillo: todas las fórmulas, del nivel 1 al 4',9.5,0,GR);y-=8;
  NIVELES.forEach(N=>{
    cabe(250);y-=22;caja(x,y-5,CW,18,AZ);txt(`Nivel ${N.n}. ${N.t}`,x+7,y,11,1,'1 1 1');y-=8;
    LEC.filter(l=>l.n===N.n).forEach(l=>{
      const F=l.f.map(f=>[f[0],bloques(f[1])]);
      let h=20+alto(l.q,8,0)+F.length*42+l.r.reduce((s,r)=>s+alto('• '+r,8.5,0,0),0)+alto('No: '+l.er[0],8.5,0)+alto('Sí: '+l.er[1],8.5,1)+12;
      cabe(Math.min(h,H-2*M-60));
      y-=8;linea(x,y,CW,'0.80 0.86 0.89');y-=3;parrafo(l.t,11.5,1,AZ);parrafo(l.q,8,0,GR);y-=2;
      F.forEach(f=>{cabe(45);y-=10;txt(f[0],x,y,7.5,1,GR);y+=2;formula(f[1])});
      l.r.forEach(r=>{cabe(24);parrafo('• '+r,8.5,0,OS)});y-=2;
      cabe(30);parrafo('No: '+l.er[0],8.5,0,RO);parrafo('Sí: '+l.er[1],8.5,1,VE);y-=6;
      if(l.irr){cabe(40);y-=8;parrafo('Verbos irregulares: base, pasado, participio',9,1,OS);y-=3;
        l.irr.forEach(v=>{cabe(12);y-=10.5;const c=[0,40,104,158];v.forEach((q,i)=>txt(i===1&&q.startsWith('read')?'read («red»)':q,x+c[i],y,8,i===0,i===3?GR:OS))});y-=6}
    })});
  const o=[],off=[];let s='%PDF-1.4\n%\xe2\xe3\xcf\xd3\n';
  const n=pag.length,obj=(i,t)=>{off[i]=s.length;s+=`${i} 0 obj\n${t}\nendobj\n`};
  obj(1,'<</Type/Catalog/Pages 2 0 R/Lang(es)>>');
  obj(2,`<</Type/Pages/Count ${n}/Kids[${pag.map((_,i)=>`${6+i*2} 0 R`).join(' ')}]>>`);
  obj(3,'<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>');
  obj(4,'<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold/Encoding/WinAnsiEncoding>>');
  obj(5,`<</Title(${esc('Gramática esencial del inglés. Guía de bolsillo')})>>`);
  pag.forEach((p,i)=>{P=p;txt(`Gramática esencial del inglés`,M,26,7.5,0,GR);const t=`Página ${i+1} de ${n}`;txt(t,W-M-ancho(t,7.5,0),26,7.5,0,GR);
    const c=p.join('\n');obj(6+i*2,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/Resources<</Font<</F1 3 0 R/F2 4 0 R>>>>/Contents ${7+i*2} 0 R>>`);
    obj(7+i*2,`<</Length ${c.length}>>\nstream\n${c}\nendstream`)});
  const T=6+n*2,xr=s.length;s+=`xref\n0 ${T}\n0000000000 65535 f \n`;for(let i=1;i<T;i++)s+=String(off[i]).padStart(10,'0')+' 00000 n \n';
  s+=`trailer\n<</Size ${T}/Root 1 0 R/Info 5 0 R>>\nstartxref\n${xr}\n%%EOF`;
  return Uint8Array.from(s,c=>c.charCodeAt(0)&255);
}
