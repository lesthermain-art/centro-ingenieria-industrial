// ---------- esquema en vivo ----------
function VV(r,k){ if(!k) return null; var x=r.vals[k]; if(x===undefined||x==='') x=r.v?r.v[k]:undefined; x=+x; return isFinite(x)?x:null; }
function vizHTML(c){
  if(!c.viz) return '';
  var cap = c.viz.t==='pozo' ? 'Perfil del pozo dibujado a escala con tus datos: niveles, bomba, columna y descarga. Cambia un dato y el esquema se mueve.'
    : 'Corte transversal frente al motor: el anillo azul es el paso del agua que lo enfría. Cambia el caudal o el diámetro y mira cómo responde.';
  return '<section class="sec"><div class="sec-t"><i>◉</i>Esquema en vivo</div><p class="chart-cap">'+cap+'</p><div class="viz-wrap" id="viz"></div></section>';
}
function drawViz(c,r){
  var box=document.getElementById('viz'); if(!box) return;
  if(r.missing>0){ box.innerHTML='<div class="empty-chart">El esquema aparece cuando los datos están completos.</div>'; return; }
  box.innerHTML = c.viz.t==='pozo' ? vizPozo(c.viz,r) : vizAnular(c.viz,r);
}
function f1(x,d){ return fmt(x,d==null?1:d); }
function vizPozo(z,r){
  var NE=VV(r,z.ne), ND=VV(r,z.nd), ZB=VV(r,z.zb), ZR=VV(r,z.zr), HZ=VV(r,z.hz), TDH=VV(r,z.tdh), Q=VV(r,z.q), MG=VV(r,z.mg), KW=VV(r,z.kw);
  if(NE==null||ND==null) return '<div class="empty-chart">Sin niveles para dibujar.</div>';
  var bx=document.getElementById('viz'), nar=bx&&bx.clientWidth<560;
  var W=nar?440:680,H=nar?520:470, top=96, bot=H-28, gx0=nar?20:40, gx1=W-(nar?120:150), wx=gx0+(gx1-gx0)*0.42, ww=26;
  var zmax=Math.max(ND,NE,ZB||0,ZR||0)*1.12+5; var k=(bot-top)/zmax; function y(d){ return top+d*k; }
  var g='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Esquema del pozo">';
  g+='<defs><linearGradient id="vzs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9DDBF"/><stop offset="1" stop-color="#C9B68A"/></linearGradient>'
    +'<linearGradient id="vzw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6FA8D8"/><stop offset="1" stop-color="#2F6EA8"/></linearGradient>'
    +'<pattern id="vzg" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.2" fill="#9C865A"/><circle cx="6" cy="6" r="1" fill="#9C865A"/></pattern></defs>';
  // cielo y terreno
  g+='<rect x="0" y="0" width="'+W+'" height="'+top+'" fill="#FBF5E6"/>';
  g+='<rect x="'+gx0+'" y="'+top+'" width="'+(gx1-gx0)+'" height="'+(bot-top)+'" fill="url(#vzs)"/>';
  g+='<rect x="'+gx0+'" y="'+top+'" width="'+(gx1-gx0)+'" height="'+(bot-top)+'" fill="url(#vzg)" opacity=".35"/>';
  // acuífero saturado con cono de abatimiento
  var cone='M'+gx0+','+y(NE)+' ';
  for(var i=0;i<=30;i++){ var xx=gx0+(wx-ww/2-gx0)*i/30; var rr=1-i/30; var dd=NE+(ND-NE)*Math.pow(1-rr,3.2); cone+='L'+xx.toFixed(1)+','+y(dd).toFixed(1)+' '; }
  cone+='L'+(wx+ww/2)+','+y(ND)+' ';
  for(var j=30;j>=0;j--){ var xx2=wx+ww/2+(gx1-wx-ww/2)*(30-j)/30; var rr2=1-j/30; var dd2=NE+(ND-NE)*Math.pow(1-rr2,3.2); cone+='L'+xx2.toFixed(1)+','+y(dd2).toFixed(1)+' '; }
  cone+='L'+gx1+','+bot+' L'+gx0+','+bot+' Z';
  g+='<path d="'+cone+'" fill="url(#vzw)" opacity=".55"/>';
  g+='<line x1="'+gx0+'" y1="'+y(NE)+'" x2="'+gx1+'" y2="'+y(NE)+'" stroke="#1F5C94" stroke-width="1.4" stroke-dasharray="6 4"/>';
  // rejilla
  if(ZR!=null){ g+='<rect x="'+(wx-ww/2-3)+'" y="'+y(ZR)+'" width="'+(ww+6)+'" height="'+(bot-y(ZR))+'" fill="none" stroke="#7A5A12" stroke-width="2" stroke-dasharray="2 3"/>';
    g+='<text x="'+(wx-ww/2-8)+'" y="'+(y(ZR)+14)+'" text-anchor="end" class="vzt">Rejilla '+f1(ZR)+' m</text>';
    if(MG!=null){ g+='<rect x="'+(wx-ww/2-3)+'" y="'+y(ZR-MG)+'" width="'+(ww+6)+'" height="'+(MG*k)+'" fill="#C62828" opacity=".18"/>'; } }
  // ademe y agua dentro
  g+='<rect x="'+(wx-ww/2)+'" y="'+(top-10)+'" width="'+ww+'" height="'+(bot-top+10)+'" fill="#F5F5F2" stroke="#555" stroke-width="2.5"/>';
  g+='<rect x="'+(wx-ww/2+2)+'" y="'+y(ND)+'" width="'+(ww-4)+'" height="'+(bot-y(ND))+'" fill="#3C7EBE"/>';
  g+='<rect x="'+(wx-ww/2-6)+'" y="'+(top-16)+'" width="'+(ww+12)+'" height="8" fill="#333"/>';
  // columna, bomba y motor
  var flow=Q?Math.max(0.6,Math.min(4,8/Math.sqrt(Q+1))):2;
  if(ZB!=null){
    var yb=y(ZB);
    g+='<line x1="'+wx+'" y1="'+(top-16)+'" x2="'+wx+'" y2="'+yb+'" stroke="#7A5A12" stroke-width="6"/>';
    g+='<line class="vzflow" x1="'+wx+'" y1="'+yb+'" x2="'+wx+'" y2="'+(top-16)+'" stroke="#D9B45A" stroke-width="2.5" stroke-dasharray="6 8" style="animation-duration:'+flow.toFixed(2)+'s"/>';
    g+='<rect x="'+(wx-7)+'" y="'+(yb-2)+'" width="14" height="24" rx="2" fill="#B8892B" stroke="#111"/>';
    g+='<rect x="'+(wx-6)+'" y="'+(yb+22)+'" width="12" height="20" rx="2" fill="#111"/>';
    for(var t=0;t<3;t++) g+='<line x1="'+(wx-7)+'" x2="'+(wx+7)+'" y1="'+(yb+4+t*6)+'" y2="'+(yb+4+t*6)+'" stroke="#111" stroke-width=".8"/>';
    // cable
    g+='<path d="M'+(wx+9)+','+(top-16)+' L'+(wx+9)+','+(yb+30)+'" stroke="#111" stroke-width="1.2" stroke-dasharray="1 3"/>';
  }
  // descarga y tanque
  var hzpx = HZ==null?0:Math.max(-40,Math.min(60,HZ*k*0.5+(HZ>0?18:0)));
  var ty=top-16-hzpx, tx=gx1+(nar?24:30), tw=nar?64:74;
  if(ZB!=null){
    g+='<path d="M'+wx+','+(top-16)+' L'+wx+','+(top-34)+' L'+(tx-6)+','+(top-34)+' L'+(tx-6)+','+(ty-22)+' L'+(tx+8)+','+(ty-22)+'" fill="none" stroke="#7A5A12" stroke-width="5"/>';
    g+='<path class="vzflow" d="M'+wx+','+(top-34)+' L'+(tx-6)+','+(top-34)+' L'+(tx-6)+','+(ty-22)+' L'+(tx+8)+','+(ty-22)+'" fill="none" stroke="#D9B45A" stroke-width="2" stroke-dasharray="6 8" style="animation-duration:'+flow.toFixed(2)+'s"/>';
    g+='<rect x="'+(tx)+'" y="'+(ty-28)+'" width="'+tw+'" height="46" rx="4" fill="#fff" stroke="#111" stroke-width="2"/><rect x="'+(tx+2)+'" y="'+(ty-10)+'" width="'+(tw-4)+'" height="26" fill="#6FA8D8"/>';
    g+='<text x="'+(tx+tw/2)+'" y="'+(ty+34)+'" text-anchor="middle" class="vzt">Tanque</text>';
    if(HZ!=null) g+='<text x="'+(tx+tw/2)+'" y="'+(ty-34)+'" text-anchor="middle" class="vzt b">Hz = '+f1(HZ)+' m</text>';
  }
  g+='<line x1="0" y1="'+top+'" x2="'+W+'" y2="'+top+'" stroke="#111" stroke-width="2"/>';
  g+='<text x="'+(gx0+4)+'" y="'+(top-6)+'" class="vzt">Brocal · 0 m</text>';
  // cotas a la izquierda
  function cota(d,txt,col,dy){ var yy=y(d); return '<line x1="8" x2="'+(wx-ww/2-4)+'" y1="'+yy+'" y2="'+yy+'" stroke="'+col+'" stroke-width="1" opacity=".55"/><rect x="6" y="'+(yy-11+(dy||0))+'" width="'+(txt.length*6.6+12)+'" height="20" rx="5" fill="'+col+'"/><text x="12" y="'+(yy+3+(dy||0))+'" class="vzl">'+txt+'</text>'; }
  var sep = Math.abs(y(ND)-y(NE))<22 ? 22 : 0;
  g+=cota(NE,'NE '+f1(NE)+' m','#1F5C94',-sep/2);
  g+=cota(ND,'ND '+f1(ND)+' m','#0E3D66',sep/2);
  if(ZB!=null) g+=cota(ZB,'Bomba '+f1(ZB)+' m','#7A5A12', Math.abs(y(ZB)-y(ND))<22?22:0);
  // sumergencia y TDH a la derecha
  var chips='';
  if(ZB!=null){ var sub=ZB-ND; var cls=sub>=6?'ok':(sub>=3?'rev':'no');
    var xs=wx+ww/2+14;
    g+='<line x1="'+xs+'" x2="'+xs+'" y1="'+y(ND)+'" y2="'+y(ZB)+'" stroke="#111" stroke-width="1.2" marker-end="url(#a)"/>';
    g+='<text x="'+(xs+6)+'" y="'+((y(ND)+y(ZB))/2+4)+'" class="vzt b">'+f1(sub)+' m</text>';
    chips+='<span class="pill '+cls+'">Sumergencia '+f1(sub)+' m · '+(cls==='ok'?'CUMPLE':(cls==='rev'?'REVISAR':'NO CUMPLE'))+'</span>'; }
  if(ZR!=null){ var hol=ZR-ND-(MG||0); var c2=hol>=0?'ok':'no'; chips+='<span class="pill '+c2+'">ND a la rejilla '+f1(ZR-ND)+' m · '+(hol>=0?'CUMPLE':'NO CUMPLE')+'</span>'; }
  if(TDH!=null){ var xt=gx1+12; g+='<line x1="'+xt+'" x2="'+xt+'" y1="'+(ty-22)+'" y2="'+y(ND)+'" stroke="#B8892B" stroke-width="3"/>'
    +'<line x1="'+(xt-6)+'" x2="'+(xt+6)+'" y1="'+(ty-22)+'" y2="'+(ty-22)+'" stroke="#B8892B" stroke-width="3"/><line x1="'+(xt-6)+'" x2="'+(xt+6)+'" y1="'+y(ND)+'" y2="'+y(ND)+'" stroke="#B8892B" stroke-width="3"/>'
    +'<rect x="'+(xt+6)+'" y="'+((ty-22+y(ND))/2-24)+'" width="'+(nar?96:118)+'" height="48" rx="8" fill="#111"/><text x="'+(xt+6+(nar?48:59))+'" y="'+((ty-22+y(ND))/2-6)+'" text-anchor="middle" class="vzg">TDH</text><text x="'+(xt+6+(nar?48:59))+'" y="'+((ty-22+y(ND))/2+15)+'" text-anchor="middle" class="vzw">'+f1(TDH)+' m</text>'; }
  if(Q!=null) chips+='<span class="pill nota">Q = '+f1(Q,2)+' L/s · '+f1(Q*15.850323,0)+' gpm</span>';
  if(KW!=null) chips+='<span class="pill nota">P_b = '+f1(KW,1)+' kW</span>';
  g+='</svg>';
  return g+'<div class="vzchips">'+chips+'</div><div class="vzleg"><span><i style="background:#3C7EBE"></i>Agua en el pozo y cono de abatimiento</span>'+(ZB!=null?'<span><i style="background:#B8892B"></i>Bomba, columna y descarga</span><span><i style="background:#111"></i>Motor y cable</span>':'<span><i style="background:#C62828;opacity:.4"></i>Margen sobre la rejilla</span>')+'<span><i class="dash"></i>Nivel estático</span></div>';
}
function vizAnular(z,r){
  var Di=VV(r,z.di), Dm=VV(r,z.dm), v=VV(r,z.v), vm=VV(r,z.vmin);
  if(Di==null||Dm==null) return '<div class="empty-chart">Sin diámetros para dibujar.</div>';
  var W=680,H=330,cx=200,cy=165,R=140, rm=R*Math.min(Dm/Di,0.98), ok=Dm<Di && v>=vm;
  var g='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Corte del motor dentro del ademe">';
  g+='<circle cx="'+cx+'" cy="'+cy+'" r="'+(R+8)+'" fill="#777"/><circle cx="'+cx+'" cy="'+cy+'" r="'+R+'" fill="'+(ok?'#6FA8D8':'#E9A3A3')+'"/>';
  for(var i=0;i<14;i++){ var a=i/14*2*Math.PI, rr=(R+rm)/2; g+='<circle class="vzpulse" cx="'+(cx+rr*Math.cos(a)).toFixed(1)+'" cy="'+(cy+rr*Math.sin(a)).toFixed(1)+'" r="3" fill="#fff" style="animation-delay:'+(i*0.09).toFixed(2)+'s"/>'; }
  g+='<circle cx="'+cx+'" cy="'+cy+'" r="'+rm+'" fill="#111" stroke="#B8892B" stroke-width="3"/><text x="'+cx+'" y="'+(cy+5)+'" text-anchor="middle" class="vzg">Motor '+f1(Dm,2)+' in</text>';
  g+='<text x="'+cx+'" y="'+(cy-R-14)+'" text-anchor="middle" class="vzt b">Ademe Di = '+f1(Di,2)+' in</text>';
  // barra de velocidad
  var bx=410,bw=230,by=120, vmax=Math.max(vm*3,(v||0)*1.2,0.1), px=function(x){return bx+bw*Math.min(x,vmax)/vmax;};
  g+='<text x="'+bx+'" y="'+(by-28)+'" class="vzt b">Velocidad junto al motor</text>';
  g+='<rect x="'+bx+'" y="'+by+'" width="'+bw+'" height="22" rx="11" fill="#EFE8D8"/>';
  g+='<rect x="'+bx+'" y="'+by+'" width="'+Math.max(0,px(v||0)-bx)+'" height="22" rx="11" fill="'+(ok?'#1E7B34':'#C62828')+'"/>';
  g+='<line x1="'+px(vm)+'" x2="'+px(vm)+'" y1="'+(by-8)+'" y2="'+(by+30)+'" stroke="#B8892B" stroke-width="3"/><text x="'+px(vm)+'" y="'+(by+46)+'" text-anchor="middle" class="vzt">mínimo '+f1(vm,2)+' ft/s</text>';
  g+='<text x="'+bx+'" y="'+(by-8)+'" class="vzt">'+f1(v,3)+' ft/s · '+f1(v*30.48,1)+' cm/s</text>';
  g+='<text x="'+bx+'" y="'+(by+90)+'" class="vzt">Holgura radial: '+f1((Di-Dm)/2,2)+' in</text>';
  g+='</svg>';
  return g+'<div class="vzchips"><span class="pill '+(ok?'ok':'no')+'">'+(ok?'Enfriamiento suficiente · CUMPLE':'Falta velocidad: usar camisa · NO CUMPLE')+'</span></div>';
}
