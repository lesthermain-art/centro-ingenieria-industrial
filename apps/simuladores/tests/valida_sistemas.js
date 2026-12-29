/* Comprueba los sistemas nuevos contra soluciones conocidas, fórmulas cerradas o fuerza bruta. node tests/valida_sistemas.js */
const G=require('./carga.js'),S=Object.fromEntries(G.SIMS.map(s=>[s.id,s]));
{

const ft=[[2,1,0,3,1,6,3,7,5,3,4,6],[1,8,2,5,4,10,5,10,0,10,3,4],[2,5,3,4,5,8,0,9,1,1,4,7],[1,5,0,5,2,5,3,3,4,8,5,9],[2,9,1,3,4,5,5,4,0,3,3,1],[1,3,3,3,5,9,0,10,4,4,2,1]];
const s={m:[0,1,2,3,4,5],j:ft.map(r=>({d:99,o:[0,1,2,3,4,5].map(i=>[r[2*i],r[2*i+1]])}))},P=S.programa.motor;const q=P.optimiza(s,0,null,'Terminar antes');console.log('ft06',P.arma(s,q,0,null).C,'optimo 55, cota',P.cota(s));
// rutas: fuerza bruta 7 clientes
{const u=(a=>()=>(a=a*16807%2147483647)/2147483647)(99);let peor=0;for(let k=0;k<12;k++){const c=Array.from({length:7},()=>[u()*20-10,u()*20-10]),q=c.map(()=>1+Math.floor(u()*9)),cap=16,d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),n=7,D=[0,0];const f=Array(128).fill(1e9);for(let m=1;m<128;m++){const id=[...Array(7).keys()].filter(i=>m>>i&1);if(id.reduce((a,i)=>a+q[i],0)>cap)continue;const go=(p,r,l)=>{if(!r.length){f[m]=Math.min(f[m],l+d(p,D));return}r.forEach((i,z)=>go(c[i],r.filter((_,y)=>y!==z),l+d(p,c[i])))};go(D,id,0)}const g=Array(128).fill(1e9);g[0]=0;for(let m=1;m<128;m++)for(let s=m;s;s=(s-1)&m)g[m]=Math.min(g[m],g[m^s]+f[s]);const r=S.rutas.motor.rutas({d:D,c},q,cap,99,1,0,1);const t=r.L.reduce((a,b)=>a+b,0);peor=Math.max(peor,t/g[127]);if(r.Q.some(x=>x>cap))console.log('EXCEDE')}console.log('rutas peor/optimo',peor)}
{const u=(a=>()=>(a=a*16807%2147483647)/2147483647)(5),n=()=>Math.sqrt(-2*Math.log(u()))*Math.cos(6.2831853*u()),D=Array.from({length:200000},()=>100+10*n());for(const[L,p]of[[1,4],[3,5]]){const E=S.cadena.motor.corre(D,{L:[L,1,1,1],p,z:0,sd:0,al:1,neg:1});console.log('latigo',S.cadena.motor.va(E[0].q.slice(50))/S.cadena.motor.va(D),1+2*(L+1)/p+2*(L+1)**2/p/p)}}
}
{

const m=S.calidad.motor;console.log('ARL0',m.rl(0,1,'Solo límites'),'370.4  | d1 n5',m.rl(Math.sqrt(5),1,'Solo límites'),'4.5 | WE',m.rl(0,1,'Western Electric',20000,3),'91.75');
/* levantamiento: ejemplos del manual de NIOSH publicados por ErgoPlus (pulgadas y libras).
   La versión métrica oficial usa 23 kg y 25 cm en vez de 51 lb y 10 in: da de 1 a 3.5 % menos, del lado seguro */
for(const [n,W,H1,V1,A1,H2,V2,A2,f,dur,ag,r1,r2] of [['prensa',44,23,15,0,23,63,0,.2,'1','Regular',16.03,14.31],['rollos',35,15,27,0,20,10,0,.2,'1','Malo',27.69,18.06],['tolva',40,18,15,45,18,36,0,.2,'1','Regular',18.52,0],['inspección',26,10,22,0,20,59,0,3,'1','Regular',34.81,15.25],['lavaplatos',20,20,44,30,20,7,30,5,'1','Bueno',14.34,13.26],['empaque',25,14,24,90,14,40,0,1,'8','Regular',16.46,0]]){const i=2.54,v={...G.ini(S.levanta),kg:W/2.20462,f,dur,ag,H1:H1*i,V1:V1*i,A1,H2:H2*i,V2:V2*i,A2},c=S.levanta.calc(v).c,a=c.rwl1*2.20462,b=c.rwl2*2.20462;console.log('NIOSH',n,a.toFixed(2),r1,b.toFixed(2),r2||'–',a/r1>.965&&a/r1<.99&&(!r2||b/r2>.965&&b/r2<.99)?'bien':'MAL');}
let v,c;
}
{
const m=S.robot.motor;let e=0,n=0;for(let x=.8;x<2.4;x+=.2)for(let y=-1.8;y<2;y+=.3)for(let z=.2;z<1.9;z+=.3){const q=m.ik(x,y,z,1);if(!q)continue;n++;const p=m.fk(q,1);e=Math.max(e,Math.hypot(p[0]-x,p[1]-y,p[2]-z))}console.log('IK error',e,n,'capa 120x100 40x30',m.capa(1.2,1,.4,.3).length,'trap',m.tr(1,1,2),1.5);
}
{
const m=S.filas.motor;
// Erlang C clásico: a=8, c=10 → 0.4092 ; MM c simulada
console.log('EC(10,8)',m.EC(10,8),'0.409; M/M/1 .8:',m.EC(1,.8));const s={d:Array(400).fill(48),c:Array(400).fill(5)};let L=m.dia(s,5,1,7),W=L.reduce((a,p)=>a+p[1]-p[0],0)/L.length;console.log('M/M/5 a=4 sim',W,'teo',m.WQ(5,4,5));
const e=S.evacua,v={...G.ini(e),np:600,tr:1};v._={s:[{l:0,p:18,w:130}],o:[]};const r=e.motor.corre(v,3);console.log('evac puerta manda',r.T,'teo',600/1.32,' solo caminar:',(()=>{const u={...v,np:1};const q=e.motor.corre(u,3);return q.T})());
}
{

{const m=S.proyecto.motor;let mal=0;const u=(a=>()=>(a=a*16807%2147483647)/2147483647)(41);for(let k=0;k<40;k++){const n=5,a=Array.from({length:n},(_,i)=>{const d=2+Math.floor(u()*4),pre=[];for(let j=0;j<i;j++)if(u()<.45)pre.push(j+1);return['x',d,d,d+2,pre.join(','),Math.max(1,d-2),1+Math.floor(u()*9)]});const A=m.lee({a}),O=m.orden(A),T0=m.cpm(A,O,A.map(q=>q.m)).T,min=m.cpm(A,O,A.map(q=>q.mi)).T;for(let T=T0-.5;T>=min;T-=.5){let b=1e9;const r=(i,d,c)=>{if(c>=b)return;if(i===n){if(m.cpm(A,O,d).T<=T+1e-9)b=c;return}for(let x=0;A[i].m-x>=A[i].mi-1e-9;x+=.5)r(i+1,[...d,A[i].m-x],c+x*A[i].c)};r(0,[],0);const q=m.comprime(A,O,T),c=q.x.reduce((s,x,i)=>s+x*A[i].c,0);if(q.no||c>b+1e-6){mal++;if(mal<6)console.log('crash',T,c,b,q.no)}}}console.log('compresión: casos peores que el óptimo',mal);
const z=G.ctx?.AZAR;}
{const m=S.flota.motor;console.log('GA(1.5)',m.GA(1.5),.8862269,'IR exp',m.IR(1000,1,500),500*(1-Math.exp(-2)));const o=m.optimo(2,1000,1,5);let b=[0,1e9];for(let T=10;T<3000;T+=1){const c=m.tasa(T,2,1000,1,5);if(c<b[1])b=[T,c]}console.log('óptimo',o.T,b[0]);
const D=[93,34,16,120,53,75].map(x=>[x,0]);const a=m.ajuste(D);console.log('Weibull libro (ReliaSoft: β 1.4301 RRX? η 76.32)',a.b,a.e,a.r2)}
}
/* fábrica con un solo centro: cola M/G/1 de Pollaczek-Khinchine */
for(const [ro,cv] of [[.6,50],[.8,30],[.7,100]]){const s=S.fabrica,v=G.ini(s);v._={c:[{n:'Uno',t:'torno',m:1,x:0,y:0}],p:[{n:'P',d:24*60*ro/10,r:[10]}],e:[0,0],s:[0,0]};Object.assign(v,{hd:24,nt:8,vt:15,lu:5,lle:'Al azar',cv,su:0,mtbf:999,lim:0});let q=0,n=8;for(let k=0;k<n;k++)q+=s.motor.corre(v,17+k*991,90,3).C[0].q/n;const t=ro*ro*(1+(cv/100)**2)/(2*(1-ro));console.log('M/G/1 fábrica, ocupación',ro,'cv',cv,'cola',q.toFixed(3),'teoría',t.toFixed(3),Math.abs(q/t-1)<.06?'bien':'MAL');}
/* energía: balance de cada hora, batería cíclica y factura rehecha a mano */
for(const mod of ['Bajar la potencia','Mover la hora punta'])for(const kwh of [0,200,900]){const v={...G.ini(S.energia),mod,kwh,kwb:kwh/2.5},b=S.energia.motor.balance(v);let e=0,ca=0,de=0;b.L.forEach((l,h)=>{e=Math.max(e,Math.abs(l-b.G[h]-b.B.b[h]-b.im[h]+b.ex[h]));b.B.b[h]>0?de+=b.B.b[h]:ca-=b.B.b[h]});const c=S.energia.calc(v).c,pr=h=>h>=18&&h<22?v.tp:h>=6&&h<18?v.ti:v.tv,f=b.im.reduce((a,q,h)=>a+q*pr(h),0)*v.dm-b.xs*v.tx*v.dm+Math.max(...b.im)*v.td,sm=Math.max(...b.B.s),ok=e<1e-6&&Math.abs(de-ca*v.rte/100)<.02*Math.max(1,de)&&Math.abs(f-c.f1)<.01&&sm<=v.kwh*v.dod/100+1e-6&&Math.max(...b.B.b.map(Math.abs))<=v.kwb+1e-6;console.log('energía',mod,kwh,'balance',e.toExponential(1),'descarga/carga',ca?(de/ca).toFixed(3):'–','factura',f.toFixed(0),c.f1.toFixed(0),ok?'bien':'MAL');}
