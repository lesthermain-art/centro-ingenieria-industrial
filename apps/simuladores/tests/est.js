const fs=require('fs'),vm=require('vm');const c=vm.createContext({console,Math,Float64Array});for(const f of['formulas','estructura'])vm.runInContext(fs.readFileSync(__dirname+'/../src/core/'+f+'.js','utf8').replace(/^const (FX|EST) =/m,'var $1 ='),c);
const {EST,FX}=c;const cerca=(n,a,b,t=1e-3)=>{const ok=Math.abs(a-b)<=t*Math.max(1e-9,Math.abs(b));console.log(ok?'ok ':'MAL',n,a.toFixed(5),b.toFixed(5));if(!ok)process.exitCode=1;};
const E=2e8,I=1e-4,A=1e-2,L=8,w=-10;
// viga simple 8 tramos
let n=[],b=[];for(let i=0;i<=8;i++)n.push({x:i,y:0});for(let i=0;i<8;i++)b.push({i,j:i+1,E,A,I});let dis={};b.forEach((_,i)=>dis[i]=[0,w]);
let r=EST.resuelve({nodos:n,barras:b,apoyos:{0:[1,1,0],8:[0,1,0]}},{dis});cerca('viga flecha',r.U[4*3+1],-5*10*L**4/384/E/I);cerca('viga M',r.el[3].M2,10*L*L/8);cerca('viga V',r.el[0].V1,40);cerca('reaccion',r.R[0][1],40);
r=EST.resuelve({nodos:n,barras:b,apoyos:{0:[1,1,1],8:[1,1,1]}},{dis});cerca('empotrada M',r.el[0].M1,-10*64/12);
// voladizo inclinado con articulación
// portal biarticulado rigido con carga lateral H: Mesquina = H h/2
let P={nodos:[{x:0,y:0},{x:0,y:4},{x:6,y:4},{x:6,y:0}],barras:[{i:0,j:1,E,A:10,I},{i:1,j:2,E,A:10,I},{i:2,j:3,E,A:10,I}],apoyos:{0:[1,1,0],3:[1,1,0]}};
r=EST.resuelve(P,{nod:{1:[20,0,0]}});cerca('portal M',Math.abs(r.el[1].M1),40,2e-3);cerca('portal Ry',r.R[3][1],20*4/6);cerca('portal Rx',r.R[0][0],-10,5e-3);
// Columna con P: Pcr segundo orden, voladizo amplificado: δ=H L3/3EI * tan(u)-u... 
n=[];b=[];for(let i=0;i<=8;i++)n.push({x:0,y:i*0.5});for(let i=0;i<8;i++)b.push({i,j:i+1,E,A,I});const Pc=Math.PI**2*E*I/4/16,Pp=.5*Pc,k=Math.sqrt(Pp/E/I),H=5;
r=EST.segundoOrden({nodos:n,barras:b,apoyos:{0:[1,1,1]}},{nod:{8:[H,-Pp,0]}},6);cerca('P-delta',r.U[8*3],H/(Pp*k)*(Math.tan(k*4)-k*4),1e-3);cerca('P-delta M',Math.abs(r.el[0].M1),H*Math.tan(k*4)/k,2e-3);
// pórtico a dos aguas articulado (Kleinlogel), carga vertical uniforme q en proyección: H = q L² (8h+5f) / (32 (h²(k+3)+f(3h+f)))  k=I2/I1*h/s
{const Lc=20,h=6,f=3,q=10,s=Math.hypot(10,3),kk=h/s,Hk=q*Lc*Lc*(8*h+5*f)/(32*(h*h*(kk+3)+f*(3*h+f)));
const nn=[{x:0,y:0},{x:0,y:h},{x:10,y:h+f},{x:20,y:h},{x:20,y:0}],bb=[0,1,2,3].map(i=>({i,j:i+1,E,A:100,I}));const wq=q*10/s;
r=EST.resuelve({nodos:nn,barras:bb,apoyos:{0:[1,1,0],4:[1,1,0]}},{dis:{1:[0,-wq],2:[0,-wq]}});cerca('dos aguas H',r.R[0][0],Hk);cerca('dos aguas M alero',Math.abs(r.el[1].M1),Hk*h);}
cerca('formula',FX.ev('IF(a>=2,ROUNDUP(a*1.01,1),0)-2^2/4',{a:2}),1.1);console.log(FX.aExcel('IF(expo="B",MAX(a,b1)*2,PI())'));
