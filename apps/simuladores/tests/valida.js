/* comprueba los simuladores contra soluciones numéricas independientes y valores de libro */
const G=require('./carga.js'),{EST,ini}=G,S=Object.fromEntries(G.SIMS.map(s=>[s.id,s]));let nm=0,nn=0;
const ce=(n,a,b,t=1e-3)=>{nn++;if(!(Math.abs(a-b)<=t*Math.max(1e-9,Math.abs(b)))){nm++;console.log('MAL',n,a,b);}else console.log('ok',n,(+a).toPrecision(6),(+b).toPrecision(6));};
// vigas: matriz de rigidez con 60 tramos
for(const apo of['Apoyada','Voladizo','Empotrada','Mixta']){const v={...ini(S.viga),apo,P1:1500,x1:1.2,P2:800,x2:3.3,P3:2200,x3:5.1},c=S.viga.calc(v).c,N=60,L=v.L,E=c.Emo*1e4,I=c.Inx/1e8;
const sol=(w,q)=>{const n=[],b=[],dis={},nod={};for(let i=0;i<=N;i++)n.push({x:i*L/N,y:0});for(let i=0;i<N;i++){b.push({i,j:i+1,E,A:1,I});dis[i]=[0,-w];}[1,2,3].forEach(i=>{nod[Math.round(v['x'+i]/L*N)]=[0,-c[q+i],0];});const ap={Apoyada:{0:[1,1,0],[N]:[0,1,0]},Voladizo:{0:[1,1,1]},Empotrada:{0:[1,1,1],[N]:[1,1,1]},Mixta:{0:[1,1,1],[N]:[0,1,0]}}[apo];return EST.resuelve({nodos:n,barras:b,apoyos:ap},{dis,nod});};
c.P1=v.P1;let r=sol(c.wu,'Q'),m=0;r.el.forEach(e=>m=Math.max(m,Math.abs(e.M1),Math.abs(e.M2)));ce('viga '+apo+' M',c.Mu,m,3e-3);ce('viga '+apo+' RA',c.RA,r.R[0][1]);r=sol(c.ws,'P');let y=0;for(let i=0;i<=N;i++)y=Math.max(y,Math.abs(r.U[i*3+1]));ce('viga '+apo+' flecha',c.fl,y*1000,6e-3);}
// tubería: Colebrook por iteración completa y Darcy
{const v=ini(S.tuberia),c=S.tuberia.calc(v).c;let x=6;for(let i=0;i<80;i++)x=-2*Math.log10(c.eps/c.Di/3.7+2.51*x/c.Rey);ce('Colebrook',c.fr,1/x/x,1e-4);const ve=4*v.Q/1000/Math.PI/(c.Di/1000)**2;ce('Darcy',c.hf,c.fr*v.L/(c.Di/1000)*ve*ve/2/9.80665);
const w=G.SIMS.find(s=>s.id==='tuberia').calc({...v,te:20}).c;ce('agua 20 °C ν',w.nu,1.004,.01);ce('agua 20 °C ρ',w.ro,998.2,.002);}
// bombeo: intersección por bisección, NPSH de libro
{const v=ini(S.bombeo),c=S.bombeo.calc(v).c;let a=0,b=500;for(let i=0;i<90;i++){const q=(a+b)/2;(c.ser*c.H0*c.nn**2-c.kp*q*q>v.He+c.ks*q*q)?a=q:b=q;}ce('punto de operación',c.Qo,a);const k=S.bombeo.calc({...v,te:20,alt:0}).c;ce('presión de vapor 20 °C',k.Hv,.2383,.01);ce('atmósfera 1500 m',S.bombeo.calc({...v,alt:1500}).c.Hat,8.62,.005);ce('potencia',c.Pej,998.2*9.80665*c.Qo/1000*c.Ho/(c.eta/100)/1000,2e-3);}
// línea sin variación ni fallas = cuello de botella
{const v={...ini(S.linea),cv:0,mtbf:999},c=S.linea.calc(v).c;ce('línea determinista',c.ptu,c.cap,.01);const u={...ini(S.linea)},d=S.linea.calc(u).c;ce('línea ≤ teórica',Math.max(d.ptu/d.cap,1),1);}
// inventario: Nahmias/Heizer: D=1000 S=10 H=.5 → 200
{const v={...ini(S.inventario),dm:4,dia:250,cp:10,cu:2,ta:25},c=S.inventario.calc(v).c;ce('EOQ de libro',c.eoq,200);ce('z 95 %',S.inventario.calc({...v,ns:95}).c.zz,1.6449,1e-3);}
// PID: margen de ganancia contra Ku teórico de FOPDT con control P: tan(wθ)=-wT
{const v={...ini(S.pid),met:'Manual',K:1,Ti0:10,Lm:2,Kp:1,Ti:1e9,Td:0};let a=Math.PI/2/2,b=Math.PI/2;for(let i=0;i<80;i++){const w=(a+b)/2;w*2+Math.atan(w*10)<Math.PI?a=w:b=w;}const Ku=Math.hypot(1,a*10);const c=S.pid.calc(v).c;ce('ganancia última',c.mga,Ku,.02);
const e=S.pid.calc({...v,Kp:Ku*1.15,Ti:1e6}).c;ce('inestable detectado',e.mga<1?1:0,1);
const z=S.pid.calc({...ini(S.pid),met:'ZN',K:2,Ti0:10,Lm:2}).c;ce('ZN Kp',z.Kc,1.2*10/2/2);ce('ZN Ti',z.Tin,4);}
// PLC: quitar el enclavamiento debe detectarse, y el paro también
{const p=S.plc,v={...ini(p),pro:'Inversión de giro'};p.campos[1].al(v);ce('PLC con enclavamiento',p.calc(v).c.jun,0);v._.r[0].s.pop();v._.r[1].s.pop();ce('PLC sin enclavamiento detectado',Math.sign(p.calc(v).c.jun),1);const u=ini(p);u._.r[0].s.splice(1,1);ce('PLC sin paro detectado',Math.sign(p.calc(u).c.ign),1);
for(const a of p.campos[1].op){const w={...ini(p),pro:a};p.campos[1].al(w);const h=p.calc(w);ce('PLC '+a,h.sem.every(s=>s.ok)?1:0,1);}const c=p.calc({...ini(p),hp:10,vo:220,em:90,fp:.85}).c;ce('motor 10 HP',c.In,7460/(1.73205*220*.9*.85));}
// sismo: período de un piso k/m por fórmula
{const v={...ini(S.sismo),np:1},h=S.sismo.calc(v);console.log('sismo 1 piso',JSON.stringify(Object.fromEntries(Object.entries(h.c).filter(([k,x])=>typeof x==='number').slice(-30))).slice(0,900));}
{const v=ini(S.armadura),h=S.armadura.calc(v);console.log('armadura',JSON.stringify(h.c).slice(0,900));}
console.log(nn,'comprobaciones',nm,'malas');process.exitCode=nm?1:0;
