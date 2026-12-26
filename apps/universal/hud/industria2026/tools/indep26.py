import json, numpy as np
from math import sqrt
R={k:(v,s) for k,v,s in json.load(open('/home/user/n/out/verif_report.json'))}
def npv(r,fl): return sum(f/(1+r)**t for t,f in enumerate(fl))
bad=0
def ck(c,k,v,tol=1e-6):
    global bad
    x=R[c][0][k]; ok=abs(x-v)<=tol*max(1,abs(v)); bad+=not ok
    if not ok: print('MAL',c,k,x,v)
# RB-01
inv=520000; hl=1.5*2*7.5*290*.8; b=hl*31+12000*5+15000; ca=inv*.05+.8*15*290*1.35; bn=b-ca
ck('RB-01','BN',bn); ck('RB-01','VP',npv(.14,[-inv]+[bn]*7+[bn+50000])); ck('RB-01','Pr',inv/bn)
an=np.linalg.solve([[sum(1/1.14**t for t in range(1,9))]],[inv])[0]; ck('RB-01','Kh',(an+ca)/(15*290))
# RB-02
S=1600*.4+500*.1+90+(1200-80)+100+10; ck('RB-02','So',S); ck('RB-02','Vm',(2200-(S-50))/.1)
# IA-01
F=30;tp=22.5;fp=tp/.6-tp; c0=F*24000; c1=7.5*24000+tp*(5000+4500)+fp*900+90000
ck('IA-01','Ah',c0-c1); ck('IA-01','FP',fp)
P=R['IA-01'][0]['Pm']/100; ck('IA-01','F',30); assert abs(c0-(7.5*24000+tp*9500+(tp/P-tp)*900+90000))<1e-3,'Pmin'
# IA-02
N=1.2e6;bd=N*.015
def T(D,f,K): return K+bd*(1-D)*60+bd*D*6+(N-bd)*f*1.5
ck('IA-02','Ah',T(.8,.02,210000)-T(.97,.01,95000)); ck('IA-02','M2',1e6*bd*.03/(bd*.03+(N-bd)*.99))
# IA-03
hh=25*.6*(12*.25-.75)*48; ck('IA-03','Ne',hh*85*.5-25*230*12); ck('IA-03','RO',100*(hh*42.5-69000-60000)/129000); ck('IA-03','Am',100*69000/(25*2.25*48*42.5))
# GD-01
B=320*3500*.12+1.8e6*.04+24*12000*.4; ck('GD-01','VP',npv(.15,[-650000]+[B*.65-90000]*5)); p=R['GD-01'][0]['Pm']/100; assert abs(npv(.15,[-650000]+[B*p-90000]*5))<1e-3
# VD-01
ho=18000*.13; ck('VD-01','Ne',ho*600*.35*.35+12*90*38-85000); ck('VD-01','Oq',61+13*.35)
# EN-01
x=np.array([410,385,440,402,455,470,430,398,415,462,448,372.]);y=np.array([63100,58900,66300,60200,65800,69400,62900,61700,61300,68600,64500,58800.])
m,a=np.polyfit(x,y,1); res=y-(a+m*x)
ck('EN-01','b',m);ck('EN-01','Ef',a);ck('EN-01','R2',np.corrcoef(x,y)[0,1]**2);ck('EN-01','CV',100*sqrt((res**2).sum()/10)/y.mean(),1e-5);ck('EN-01','Ah',a+m*436-61200)
# EN-02
I=1.15e6;eu=450;ed=eu*300;om=I*.015;ad=12*200*65;m0=1.45-1.05/.88
ck('EN-02','VP',npv(.12,[-I]+[ad-om+ed*.98**(t-1)*m0 for t in range(1,13)])); ck('EN-02','Pr',200)
dc=I+sum(om/1.12**t for t in range(1,13));de=sum(ed*.98**(t-1)/1.12**t for t in range(1,13));ck('EN-02','Lc',dc/de+1.05/.88)
# CB-01
def ruta(t): return 1200*(1-(t-2025)/25)+800*(1-.984*(t-2025)/20)+5400*(1-.92*(t-2025)/25)
ck('CB-01','Mt',ruta(2030));ck('CB-01','Ma',ruta(2026));ck('CB-01','Rq',(7150-ruta(2030))/4)
# CB-02  ejemplo de IISD: 1153 certificados y 86 890 EUR con 75.36
n=1000*(2.607-1.491*.975);ck('CB-02','Ce',n);ck('CB-02','Ct',n*82.32);print('IISD',round(n),round(n*75.36))
# CB-03
dc=(60000*.35+2500*10.2)/1000;s=60000*1.35+2500*27;an=480000*.12/(1-1.12**-12);ck('CB-03','MA',(an+12000-s)/dc);ck('CB-03','V1',npv(.12,[-480000]+[s-12000+dc*400]*12))
# SC-01: simulación día por día
st=8000;fal=0
for d in range(45):
    if d>=20: st+=120
    st-=400
fal=max(0,-st);ck('SC-01','Fa',fal);ck('SC-01','Pe',.08*(fal*60+50000))
# SC-02
def tt(p,f,a,L,s,q):
    c=(p*(1+a)+f)/(1-q);d=60000/365;return 60000*c+(1.645*sqrt(L*45**2+(d*s)**2)+d*L)*c*.24
t1,t2=tt(42,6.5,.1,75,14,.02),tt(49,2.2,0,15,3,.01);ck('SC-02','T1',t1);ck('SC-02','T2',t2);ck('SC-02','Pq',np.interp(0,[tt(p,2.2,0,15,3,.01)-t1 for p in(10,90)],[10,90]))
# TL-01
K=1200+90*31+40*8*.3*31+900+18*4*31*.5;ck('TL-01','Kr',K);ck('TL-01','Bn',15*K-60000)
print('malas',bad)
for k in R: print(k,{a:(round(b,2) if not isinstance(b,str) else b) for a,b in R[k][0].items()},R[k][1])
