// Motor de cálculo compartido (página HTML y verificación en Node)
var ERR = {err: true};
function isErr(x){ return x && x.err === true; }
function CHK(x){ if (typeof x === 'number' && !isFinite(x)) throw ERR; return x; }
function DIV(a,b){ if (b === 0 || b === '' ) throw ERR; var r = a/b; if (!isFinite(r)) throw ERR; return r; }
function TRUTH(x){ return !!x; }
function G(v,k){ var x=v[k]; if(x===''||x===undefined||x===null) throw ERR; return x; }
var TABLES = {};
var F = {
  IF: function(c,a,b){ return c ? a : b; },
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
  FIXED: function(x,n){ n=(n===undefined)?2:n; var neg=x<0; var t=F.ROUND(Math.abs(x),n).toFixed(n); var p=t.split('.'); p[0]=p[0].replace(/\B(?=(\d{3})+(?!\d))/g,','); return (neg?'-':'')+p.join('.'); },
  ISNUMBER: function(x){ return typeof x==='number'; },
  SUBSTITUTE: function(t,a,b){ return String(t).split(String(a)).join(String(b)); },
  TAB2: function(name,r,c){ var t=TABLES[name]; if(!t) throw ERR; var row=t.rows[Math.floor(r)-1]; if(!row) throw ERR; var v=row[Math.floor(c)-1]; if(v===undefined||v===null||v==='') throw ERR; return v; },
  INTERP: function(x,xs,ys){ var n=xs.length; if(x<=xs[0]) return ys[0]; var i=0; for(var k=0;k<n;k++){ if(xs[k]<=x) i=k; }
           var i2=Math.min(n-1,i+1); var dx=Math.max(1e-9,xs[i2]-xs[i]); var t=Math.min(1,Math.max(0,(x-xs[i])/dx)); return ys[i]+(ys[i2]-ys[i])*t; }
};
function compileCalc(c){
  c._fn = {};
  c.calc.forEach(function(it){ c._fn[it.v] = new Function('v','F','CHK','DIV','TRUTH','G','return ('+it.js+');'); });
  c._chk = c.checks.map(function(ch){ return new Function('v','F','CHK','DIV','TRUTH','G','return ('+ch.js+');'); });
  if (c.chart && c.chart.lim) c._lim = new Function('v','F','CHK','DIV','TRUTH','G','return ('+c.chart.lim+');');
}
// raw: {var: valor ingresado (número o texto de opción)}, units: {var: índice de unidad}
function inputValues(c, raw, units){
  var v = {}, missing = 0;
  c.inputs.forEach(function(it){
    var x = raw[it.v];
    if (x === undefined || x === null || x === '') { missing++; v[it.v] = ''; return; }
    if (it.sel) { var k = it.sel.indexOf(x); if (k < 0) { missing++; v[it.v]=''; return; } v[it.v] = k+1; return; }
    if (it.seltab) { var rows = TABLES[it.seltab].rows; var k2=-1; for (var i=0;i<rows.length;i++){ if(rows[i][0]===x){k2=i;break;} } if(k2<0){missing++; v[it.v]=''; return;} v[it.v]=k2+1; return; }
    var num = (typeof x === 'number') ? x : parseFloat(String(x).replace(',', '.'));
    if (!isFinite(num)) { missing++; v[it.v]=''; return; }
    var f = 1; if (it.units) { var ui = (units && units[it.v]) || 0; f = it.units[ui][1]; }
    v[it.v] = num * f;
  });
  return {v: v, missing: missing};
}
function evaluate(c, v){
  var out = {};
  c.calc.forEach(function(it){
    try { var r = c._fn[it.v](v, F, CHK, DIV, TRUTH, G); if (typeof r === 'number' && !isFinite(r)) r = ''; v[it.v] = r; out[it.v] = r; }
    catch(e){ v[it.v] = ''; out[it.v] = ''; }
  });
  var chk = c._chk.map(function(fn){ try { var r = fn(v, F, CHK, DIV, TRUTH, G); return (r===undefined||r===null)?'':r; } catch(e){ return ''; } });
  return {vals: out, checks: chk};
}
function runCalc(c, raw, units){
  var iv = inputValues(c, raw, units);
  if (iv.missing > 0) return {missing: iv.missing, vals: {}, checks: c.checks.map(function(){return '';})};
  var r = evaluate(c, iv.v); r.missing = 0; r.v = iv.v; return r;
}
if (typeof module !== 'undefined') module.exports = {F:F, TABLES:TABLES, compileCalc:compileCalc, runCalc:runCalc, evaluate:evaluate, inputValues:inputValues};
