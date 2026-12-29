/* Funciones de Excel con la misma precisión que las calculadoras: matemáticas, estadística (Lanczos, West, fracción continua de la beta) y finanzas. */
const FE = (() => {
var ERR = { err: true };
function CHK(x) { if (typeof x === 'number' && !isFinite(x)) throw ERR; return x; }
var F = {
  AND: function(){ for (var i=0;i<arguments.length;i++) if(!arguments[i]) return false; return true; },
  OR: function(){ for (var i=0;i<arguments.length;i++) if(arguments[i]) return true; return false; },
  NOT: function(a){ return !a; },
  MIN: function(){ var a=[].slice.call(arguments).flat(); return Math.min.apply(null,a); },
  MAX: function(){ var a=[].slice.call(arguments).flat(); return Math.max.apply(null,a); },
  SUM: function(){ return [].slice.call(arguments).flat().reduce(function(s,x){return s+x;},0); },
  COUNT: function(){ return [].slice.call(arguments).flat().filter(function(x){return typeof x==='number';}).length; },
  ROUND: function(x,n){ var p=Math.pow(10,n||0); return Math.sign(x)*Math.round(Math.abs(x)*p+1e-9)/p; },
  ROUNDUP: function(x,n){ var p=Math.pow(10,n||0); var v=Math.abs(x)*p; var r=Math.ceil(v-1e-9); return Math.sign(x)*r/p; },
  ROUNDDOWN: function(x,n){ var p=Math.pow(10,n||0); var v=Math.abs(x)*p; return Math.sign(x)*Math.floor(v+1e-9)/p; },
  INT: function(x){ return Math.floor(x); },
  MOD: function(a,b){ if(b===0) throw ERR; return a - b*Math.floor(a/b); },
  CEILING: function(x,s){ if(!s) return 0; return Math.ceil(x/s-1e-9)*s; },
  INDEX: function(arr,i,j){ if (Array.isArray(arr[0])) { var row=arr[i-1]; if(!row) throw ERR; if(j===undefined||j===0) return row; var v=row[j-1]; if(v===undefined) throw ERR; return v; }
           i=Math.floor(i); if(i<1||i>arr.length) throw ERR; return arr[i-1]; },
  MATCH: function(x,arr,t){ if(t===0){ var k=arr.indexOf(x); if(k<0) throw ERR; return k+1; }
           var r=0; for(var i=0;i<arr.length;i++){ if(arr[i]<=x) r=i+1; else break; } if(r===0) throw ERR; return r; },
  CHOOSE: function(){ var k=arguments[0]; if(k<1||k>=arguments.length) throw ERR; return arguments[Math.floor(k)]; },
  POWER: function(a,b){ return CHK(Math.pow(a,b)); },
  RADIANS: function(d){ return d*Math.PI/180; },
  DEGREES: function(r){ return r*180/Math.PI; },
  PI: function(){ return Math.PI; },
  ATAN2: function(x,y){ return Math.atan2(y,x); },
  FIXED: function(x,n,nc){ n=(n===undefined)?2:n; var neg=x<0; var t=F.ROUND(Math.abs(x),n).toFixed(n); var p=t.split('.'); if(!nc) p[0]=p[0].replace(/\B(?=(\d{3})+(?!\d))/g,','); return (neg?'-':'')+p.join('.'); },
  ISNUMBER: function(x){ return typeof x==='number'; },
  SUBSTITUTE: function(t,a,b){ return String(t).split(String(a)).join(String(b)); },
};


function NUMS(args){ var a=[].slice.call(args).flat(Infinity); return a.filter(function(x){return typeof x==='number' && isFinite(x);}); }
function _gln(x){ var c=[76.18009172947146,-86.50532032941677,24.01409824083091,-1.231739572450155,0.1208650973866179e-2,-0.5395239384953e-5];
  var y=x, t=x+5.5; t-=(x+0.5)*Math.log(t); var s=1.000000000190015; for(var j=0;j<6;j++){ y+=1; s+=c[j]/y; } return -t+Math.log(2.5066282746310005*s/x); }
function _lgam(x){ // Lanczos g=7, n=9 (precisión ~1e-15)
  var g=7, p=[0.99999999999980993,676.5203681218851,-1259.1392167224028,771.32342877765313,-176.61502916214059,12.507343278686905,-0.13857109526572012,9.9843695780195716e-6,1.5056327351493116e-7];
  if(x<0.5) return Math.log(Math.PI/Math.abs(Math.sin(Math.PI*x)))-_lgam(1-x);
  x-=1; var a=p[0], t=x+g+0.5; for(var i=1;i<9;i++) a+=p[i]/(x+i); return 0.5*Math.log(2*Math.PI)+(x+0.5)*Math.log(t)-t+Math.log(a); }
function _ncdf(z){ // Hart / West (2005), doble precisión
  var x=Math.abs(z), c;
  if(x>37) c=0; else { var e=Math.exp(-x*x/2);
    if(x<7.07106781186547){ var b=3.52624965998911e-02*x+0.700383064443688; b=b*x+6.37396220353165; b=b*x+33.912866078383; b=b*x+112.079291497871; b=b*x+221.213596169931; b=b*x+220.206867912376;
      c=e*b; b=8.83883476483184e-02*x+1.75566716318264; b=b*x+16.064177579207; b=b*x+86.7807322029461; b=b*x+296.564248779674; b=b*x+637.333633378831; b=b*x+793.826512519948; b=b*x+440.413735824752; c=c/b; }
    else { var b2=x+0.65; b2=x+4/b2; b2=x+3/b2; b2=x+2/b2; b2=x+1/b2; c=e/b2/2.506628274631; } }
  return z>0?1-c:c; }
function _ninv(p){ if(p<=0||p>=1) throw ERR;
  var a=[-3.969683028665376e+01,2.209460984245205e+02,-2.759285104469687e+02,1.383577518672690e+02,-3.066479806614716e+01,2.506628277459239e+00],
      b=[-5.447609879822406e+01,1.615858368580409e+02,-1.556989798598866e+02,6.680131188771972e+01,-1.328068155288572e+01],
      c=[-7.784894002430293e-03,-3.223964580411365e-01,-2.400758277161838e+00,-2.549732539343734e+00,4.374664141464968e+00,2.938163982698783e+00],
      d=[7.784695709041462e-03,3.224671290700398e-01,2.445134137142996e+00,3.754408661907416e+00], q, r, x;
  if(p<0.02425){ q=Math.sqrt(-2*Math.log(p)); x=(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1); }
  else if(p<=1-0.02425){ q=p-0.5; r=q*q; x=(((((a[0]*r+a[1])*r+a[2])*r+a[3])*r+a[4])*r+a[5])*q/(((((b[0]*r+b[1])*r+b[2])*r+b[3])*r+b[4])*r+1); }
  else { q=Math.sqrt(-2*Math.log(1-p)); x=-(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1); }
  for(var k=0;k<2;k++){ var e=_ncdf(x)-p; var u=e*Math.sqrt(2*Math.PI)*Math.exp(x*x/2); x=x-u/(1+x*u/2); }
  return x; }
function _gser(a,x){ var ap=a, s=1/a, d=s; for(var n=0;n<500;n++){ ap+=1; d*=x/ap; s+=d; if(Math.abs(d)<Math.abs(s)*1e-16) break; } return s*Math.exp(-x+a*Math.log(x)-_lgam(a)); }
function _gcf(a,x){ var b=x+1-a, c=1/1e-300, d=1/b, h=d; for(var i=1;i<500;i++){ var an=-i*(i-a); b+=2; d=an*d+b; if(Math.abs(d)<1e-300) d=1e-300; c=b+an/c; if(Math.abs(c)<1e-300) c=1e-300; d=1/d; var de=d*c; h*=de; if(Math.abs(de-1)<1e-16) break; } return Math.exp(-x+a*Math.log(x)-_lgam(a))*h; }
function _gammp(a,x){ if(x<=0) return 0; return (x<a+1)?_gser(a,x):1-_gcf(a,x); }
function _betacf(a,b,x){ var qab=a+b, qap=a+1, qam=a-1, c=1, d=1-qab*x/qap; if(Math.abs(d)<1e-300) d=1e-300; d=1/d; var h=d;
  for(var m=1;m<=500;m++){ var m2=2*m, aa=m*(b-m)*x/((qam+m2)*(a+m2)); d=1+aa*d; if(Math.abs(d)<1e-300) d=1e-300; c=1+aa/c; if(Math.abs(c)<1e-300) c=1e-300; d=1/d; h*=d*c;
    aa=-(a+m)*(qab+m)*x/((a+m2)*(qap+m2)); d=1+aa*d; if(Math.abs(d)<1e-300) d=1e-300; c=1+aa/c; if(Math.abs(c)<1e-300) c=1e-300; d=1/d; var de=d*c; h*=de; if(Math.abs(de-1)<1e-16) break; } return h; }
function _ibeta(a,b,x){ if(x<=0) return 0; if(x>=1) return 1; var bt=Math.exp(_lgam(a+b)-_lgam(a)-_lgam(b)+a*Math.log(x)+b*Math.log(1-x));
  return (x<(a+1)/(a+b+2))? bt*_betacf(a,b,x)/a : 1-bt*_betacf(b,a,1-x)/b; }
function _tcdf2(t,df){ return _ibeta(df/2,0.5,df/(df+t*t)); }          // P(|T|>t)
function _fright(f,d1,d2){ if(f<=0) return 1; return _ibeta(d2/2,d1/2,d2/(d2+d1*f)); }
function _chiright(x,df){ return 1-_gammp(df/2,x/2); }
function _invert(fn,target,lo,hi){ // fn decreciente en [lo,hi]
  for(var k=0;k<200 && fn(hi)>target;k++) hi*=2;
  for(var i=0;i<300;i++){ var m=(lo+hi)/2; if(fn(m)>target) lo=m; else hi=m; if(hi-lo<1e-15*Math.max(1,hi)) break; } return (lo+hi)/2; }
F.NORMSDIST=function(z){ return _ncdf(z); };
F.NORMSINV=function(p){ return _ninv(p); };
F.GAMMALN=function(x){ if(x<=0) throw ERR; return _lgam(x); };
F.COMBIN=function(n,k){ n=Math.floor(n); k=Math.floor(k); if(k<0||n<k) throw ERR; return Math.round(Math.exp(_lgam(n+1)-_lgam(k+1)-_lgam(n-k+1))); };
F.FACT=function(n){ n=Math.floor(n); if(n<0) throw ERR; var r=1; for(var i=2;i<=n;i++) r*=i; return r; };
F.LOG=function(x,b){ if(x<=0) throw ERR; b=(b===undefined)?10:b; return Math.log(x)/Math.log(b); };
F.SIGN=function(x){ return x>0?1:(x<0?-1:0); };
F.BINOMDIST=function(k,n,p,cum){ k=Math.floor(k); n=Math.floor(n); if(k<0||k>n||p<0||p>1) throw ERR;
  function pmf(i){ if(p===0) return i===0?1:0; if(p===1) return i===n?1:0; return Math.exp(_lgam(n+1)-_lgam(i+1)-_lgam(n-i+1)+i*Math.log(p)+(n-i)*Math.log(1-p)); }
  if(!cum) return pmf(k); var s=0; for(var i=0;i<=k;i++) s+=pmf(i); return Math.min(1,s); };
F.POISSON=function(x,m,cum){ x=Math.floor(x); if(x<0||m<0) throw ERR; function pmf(i){ if(m===0) return i===0?1:0; return Math.exp(-m+i*Math.log(m)-_lgam(i+1)); }
  if(!cum) return pmf(x); var s=0; for(var i=0;i<=x;i++) s+=pmf(i); return Math.min(1,s); };
F.HYPGEOMDIST=function(x,n,M,N){ x=Math.floor(x); n=Math.floor(n); M=Math.floor(M); N=Math.floor(N);
  if(x<0||x>n||x>M||n-x>N-M||n>N) throw ERR; function lc(a,b){ return _lgam(a+1)-_lgam(b+1)-_lgam(a-b+1); } return Math.exp(lc(M,x)+lc(N-M,n-x)-lc(N,n)); };
F.CHIDIST=function(x,df){ if(x<0||df<1) throw ERR; return _chiright(x,Math.floor(df)); };
F.CHIINV=function(p,df){ if(p<=0||p>1||df<1) throw ERR; df=Math.floor(df); return _invert(function(x){return _chiright(x,df);},p,0,Math.max(10,df*4)); };
F.TDIST=function(t,df,tails){ if(t<0||df<1) throw ERR; df=Math.floor(df); var v=_tcdf2(t,df); return tails===1?v/2:v; };
F.TINV=function(p,df){ if(p<=0||p>1||df<1) throw ERR; df=Math.floor(df); return _invert(function(t){return _tcdf2(t,df);},p,0,10); };
F.FDIST=function(f,d1,d2){ if(f<0||d1<1||d2<1) throw ERR; return _fright(f,Math.floor(d1),Math.floor(d2)); };
F.FINV=function(p,d1,d2){ if(p<=0||p>1||d1<1||d2<1) throw ERR; d1=Math.floor(d1); d2=Math.floor(d2); return _invert(function(f){return _fright(f,d1,d2);},p,0,10); };
F.MID=function(t,a,n){ t=String(t); a=Math.floor(a); n=Math.floor(n); if(a<1||n<0) throw ERR; return t.substr(a-1,n); };
F.AVERAGE=function(){ var a=[].slice.call(arguments).flat(); if(!a.length) throw ERR; return a.reduce(function(s,x){return s+x;},0)/a.length; };
F.VAR=function(){ var a=[].slice.call(arguments).flat(); if(a.length<2) throw ERR; var m=F.AVERAGE(a); return a.reduce(function(s,x){return s+(x-m)*(x-m);},0)/(a.length-1); };
F.STDEV=function(){ return Math.sqrt(F.VAR.apply(null,arguments)); };
F.DEVSQ=function(){ var a=[].slice.call(arguments).flat(); var m=F.AVERAGE(a); return a.reduce(function(s,x){return s+(x-m)*(x-m);},0); };
F.SUMSQ=function(){ return [].slice.call(arguments).flat().reduce(function(s,x){return s+x*x;},0); };
F.MEDIAN=function(){ var a=[].slice.call(arguments).flat().slice().sort(function(x,y){return x-y;}); var n=a.length; if(!n) throw ERR; return n%2? a[(n-1)/2] : (a[n/2-1]+a[n/2])/2; };
F.LARGE=function(){ var a=[].slice.call(arguments); var k=a.pop(); a=a.flat().slice().sort(function(x,y){return y-x;}); k=Math.ceil(k); if(k<1||k>a.length) throw ERR; return a[k-1]; };
F.SMALL=function(){ var a=[].slice.call(arguments); var k=a.pop(); a=a.flat().slice().sort(function(x,y){return x-y;}); k=Math.ceil(k); if(k<1||k>a.length) throw ERR; return a[k-1]; };
function NPVA(r, a){ var s=0; for (var i=0;i<a.length;i++) s+=a[i]/Math.pow(1+r,i+1); return s; }
function FVF(r,n,pmt,pv,t){ pv=pv||0; t=t||0; if (r===0) return -(pv+pmt*n); var q=Math.pow(1+r,n); return -(pv*q + pmt*(1+r*t)*(q-1)/r); }
var FIN = {
  NPV: function(r){ var a=NUMS([].slice.call(arguments,1)); if (r===-1) throw ERR; return CHK(NPVA(r,a)); },
  IRR: function(v,g){ var a=NUMS([v]); var pos=a.some(function(x){return x>0;}), neg=a.some(function(x){return x<0;}); if(!(pos&&neg)) throw ERR;
        var x=(g===undefined)?0.1:g;
        for (var it=0; it<200; it++){ var f=0, df=0; for (var i=0;i<a.length;i++){ var q=Math.pow(1+x,i); f+=a[i]/q; df+=-i*a[i]/(q*(1+x)); }
          if (df===0 || !isFinite(df)) throw ERR; var x2=x-f/df; if (!isFinite(x2) || x2<=-1) throw ERR;
          if (Math.abs(x2-x) < 1e-13*Math.max(1,Math.abs(x2))) return x2; x=x2; }
        throw ERR; },
  MIRR: function(v,fr,rr){ var a=NUMS([v]); var n=a.length; var p=a.map(function(x){return x>0?x:0;}), m=a.map(function(x){return x<0?x:0;});
        var np=NPVA(rr,p)*(1+rr), nm=NPVA(fr,m)*(1+fr); if (nm===0||np===0) throw ERR;
        return CHK(Math.pow(-np*Math.pow(1+rr,n-1)/nm, 1/(n-1)) - 1); },
  PMT: function(r,n,pv,fv,t){ fv=fv||0; t=t||0; if (n===0) throw ERR; if (r===0) return -(pv+fv)/n; var q=Math.pow(1+r,n); return CHK(-(r*(pv*q+fv))/((1+r*t)*(q-1))); },
  PV: function(r,n,pmt,fv,t){ fv=fv||0; t=t||0; if (r===0) return -(fv+pmt*n); var q=Math.pow(1+r,n); return CHK(-(fv + pmt*(1+r*t)*(q-1)/r)/q); },
  FV: function(r,n,pmt,pv,t){ return CHK(FVF(r,n,pmt,pv,t)); },
  NPER: function(r,pmt,pv,fv,t){ fv=fv||0; t=t||0; if (r===0){ if(pmt===0) throw ERR; return -(pv+fv)/pmt; }
        var A=(pmt*(1+r*t)-fv*r), B=(pmt*(1+r*t)+pv*r); if (A/B<=0) throw ERR; return CHK(Math.log(A/B)/Math.log(1+r)); },
  RATE: function(n,pmt,pv,fv,t,g){ fv=fv||0; t=t||0; var x=(g===undefined)?0.1:g;
        for (var it=0; it<200; it++){ var f=function(r){ return pv*Math.pow(1+r,n) + pmt*(1+r*t)*(Math.abs(r)<1e-12? n : (Math.pow(1+r,n)-1)/r) + fv; };
          var h=1e-7*Math.max(1,Math.abs(x)); var y=f(x), d=(f(x+h)-f(x-h))/(2*h); if (d===0||!isFinite(d)) throw ERR;
          var x2=x-y/d; if (!isFinite(x2)||x2<=-1) throw ERR; if (Math.abs(x2-x)<1e-13) return x2; x=x2; }
        throw ERR; },
  IPMT: function(r,per,n,pv,fv,t){ fv=fv||0; if (per<1||per>n) throw ERR; var p=FIN.PMT(r,n,pv,fv,0); return CHK(FVF(r,per-1,p,pv,0)*r); },
  PPMT: function(r,per,n,pv,fv,t){ fv=fv||0; return CHK(FIN.PMT(r,n,pv,fv,0) - FIN.IPMT(r,per,n,pv,fv,0)); },
  SLN: function(c,s,l){ if (l===0) throw ERR; return (c-s)/l; },
  SYD: function(c,s,l,p){ if (l<=0||p<1||p>l) throw ERR; return (c-s)*(l-p+1)*2/(l*(l+1)); },
  DDB: function(c,s,l,p,fa){ fa=(fa===undefined)?2:fa; if (l<=0||p<1||p>l||c<0||s<0) throw ERR; var bv=c, d=0;
        for (var i=1;i<=Math.ceil(p);i++){ d=Math.min(bv*fa/l, Math.max(0,bv-s)); bv-=d; } return d; },
  EFFECT: function(nom,n){ n=Math.floor(n); if (nom<=0||n<1) throw ERR; return Math.pow(1+nom/n,n)-1; },
  NOMINAL: function(ef,n){ n=Math.floor(n); if (ef<=0||n<1) throw ERR; return n*(Math.pow(1+ef,1/n)-1); },
  SUMPRODUCT: function(a,b){ var s=0; for (var i=0;i<a.length;i++) s+=a[i]*b[i]; return s; },
  AVERAGE: function(){ var a=NUMS(arguments); if(!a.length) throw ERR; return a.reduce(function(s,x){return s+x;},0)/a.length; },
  STDEV: function(){ var a=NUMS(arguments); if(a.length<2) throw ERR; var m=a.reduce(function(s,x){return s+x;},0)/a.length; return Math.sqrt(a.reduce(function(s,x){return s+(x-m)*(x-m);},0)/(a.length-1)); },
  LARGE: function(a,k){ var b=NUMS([a]).sort(function(x,y){return y-x;}); if(k<1||k>b.length) throw ERR; return b[k-1]; },
  SMALL: function(a,k){ var b=NUMS([a]).sort(function(x,y){return x-y;}); if(k<1||k>b.length) throw ERR; return b[k-1]; },
  SIGN: function(x){ return x>0?1:(x<0?-1:0); }
};

for (var k in FIN) if (!F[k]) F[k] = FIN[k];
return { F, ERR };
})();
