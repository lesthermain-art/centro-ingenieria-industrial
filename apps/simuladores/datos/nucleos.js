/* Núcleos de las calculadoras de matrices, tal como están en la app universal (tools/extrae.js) */
const NUC = {};
NUC.l13 = (() => {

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
if (false) module.exports = {F:F, TABLES:TABLES, compileCalc:compileCalc, runCalc:runCalc, evaluate:evaluate, inputValues:inputValues};

/* Simplex Gran M (objetivo en dos renglones: parte M y constante), Dantzig y luego Bland; igual que la hoja de Excel. */
var LP = (function(){
  var EPS = 1e-9, INF = 1e30;
  function tableau(c, A, b, types, maximize, prune){
    var m = A.length, n = c.length, i, j;
    var T = [], rhs = [], t = types.slice(), sg = [], cols = [];
    for (i=0;i<m;i++){ sg[i] = b[i] < 0 ? -1 : 1; if (sg[i]<0 && t[i] !== '=') t[i] = (t[i]==='≤'?'≥':'≤'); }
    for (j=0;j<n;j++) cols.push({k:'x', i:j});
    for (i=0;i<m;i++) if (!prune || t[i] !== '=') cols.push({k:'s', i:i});
    for (i=0;i<m;i++) if (!prune || t[i] !== '≤') cols.push({k:'a', i:i});
    var N = cols.length, sc = {}, ac = {};
    cols.forEach(function(cc, k){ if (cc.k==='s') sc[cc.i] = k; if (cc.k==='a') ac[cc.i] = k; });
    for (i=0;i<m;i++){ var row = new Array(N).fill(0); for (j=0;j<n;j++) row[j] = sg[i]*A[i][j];
      if (sc[i] != null) row[sc[i]] = t[i]==='≤'?1:(t[i]==='≥'?-1:0); if (ac[i] != null) row[ac[i]] = t[i]==='≤'?0:1; T.push(row); rhs.push(sg[i]*b[i]); }
    var c0 = new Array(N).fill(0), cM = new Array(N).fill(0);
    for (j=0;j<n;j++) c0[j] = maximize ? c[j] : -c[j];
    for (i=0;i<m;i++) if (ac[i] != null) cM[ac[i]] = -1;
    var B = []; for (i=0;i<m;i++) B.push(t[i]==='≤' ? sc[i] : ac[i]);
    var dM = [], d0 = [];
    for (j=0;j<N;j++){ var sM=0, s0=0; for (i=0;i<m;i++){ sM += cM[B[i]]*T[i][j]; s0 += c0[B[i]]*T[i][j]; } dM.push(sM - cM[j]); d0.push(s0 - c0[j]); }
    var zM = 0; for (i=0;i<m;i++) zM += cM[B[i]]*rhs[i];
    return {T:T, rhs:rhs, B:B, dM:dM, d0:d0, z0:0, zM:zM, n:n, m:m, N:N, types:t, sg:sg, maximize:maximize, hist:[], cols:cols, sc:sc, ac:ac};
  }
  function snapshot(s, info){ s.hist.push({T:s.T.map(function(r){return r.slice();}), rhs:s.rhs.slice(), B:s.B.slice(), dM:s.dM.slice(), d0:s.d0.slice(), z0:s.z0, zM:s.zM, info:info||null}); }
  function step(s, dantzig){
    var N = s.N, m = s.m, j, i, e = -1, phase1 = false;
    for (j=0;j<N;j++) if (s.dM[j] < -EPS) { phase1 = true; break; }
    var best = 0;
    for (j=0;j<N;j++){
      var el = phase1 ? (s.dM[j] < -EPS) : (Math.abs(s.dM[j]) <= EPS && s.d0[j] < -EPS);
      if (!el) continue;
      var key = phase1 ? s.dM[j] : s.d0[j];
      if (!dantzig){ e = j; break; }
      if (e < 0 || key < best){ e = j; best = key; }
    }
    if (e < 0) return 'OPTIMO';
    var mr = Infinity, ratios = [];
    for (i=0;i<m;i++){ var a = s.T[i][e]; ratios.push(a > EPS ? s.rhs[i]/a : Infinity); if (ratios[i] < mr) mr = ratios[i]; }
    if (!isFinite(mr)) return {st:'NO ACOTADO', e:e};
    var l = -1; for (i=0;i<m;i++) if (ratios[i] <= mr + 1e-9*(1+Math.abs(mr))) { if (l < 0 || s.B[i] < s.B[l]) l = i; }
    var piv = s.T[l][e], Tl = s.T[l].map(function(v){return v/piv;}), rl = s.rhs[l]/piv;
    for (i=0;i<m;i++){ if (i===l) continue; var f = s.T[i][e]; if (f===0) continue;
      for (j=0;j<N;j++) s.T[i][j] -= f*Tl[j]; s.rhs[i] -= f*rl; }
    s.T[l] = Tl; s.rhs[l] = rl;
    var fM = s.dM[e], f0 = s.d0[e];
    for (j=0;j<N;j++){ s.dM[j] -= fM*Tl[j]; s.d0[j] -= f0*Tl[j]; }
    s.zM -= fM*rl; s.z0 -= f0*rl; s.B[l] = e;
    return {e:e, l:l, piv:piv};
  }
  function solve(c, A, b, types, maximize, opt){
    opt = opt || {}; var K = opt.K == null ? 14 : opt.K, maxit = opt.maxit || 500;
    var s = tableau(c, A, b, types, maximize, opt.prune), it = 0, st = null; if (opt.hist !== false) snapshot(s);
    while (it < maxit){ var r = step(s, it < K); if (r === 'OPTIMO') { st = 'OPTIMO'; break; } if (r.st) { st = r.st; break; } it++; if (opt.hist !== false) snapshot(s, r); }
    var n = s.n, m = s.m, x = new Array(s.N).fill(0), i;
    for (i=0;i<m;i++) x[s.B[i]] = s.rhs[i];
    var art = 0; for (i in s.ac) art += x[s.ac[i]];
    if ((st==='OPTIMO' || st==='NO ACOTADO') && art > 1e-7) st = 'INFACTIBLE';
    s.status = st || 'SIN CONVERGER'; s.iters = it; s.x = x.slice(0, n); s.xall = x; s.z = maximize ? s.z0 : -s.z0;
    return s;
  }
  /* sensibilidad (mismas fórmulas que la hoja Calculo de PL-02) */
  function sens(s, A, b, nAct, mAct){
    var n = s.n, m = s.m, N = s.N, i, j, k, r;
    var sgn = s.maximize ? 1 : -1, isb = new Array(N).fill(false);
    for (i=0;i<m;i++) isb[s.B[i]] = true;
    var y = [], incb = [], decb = [], incc = [], decc = [], rc = [];
    for (i=0;i<m;i++){
      var t = s.types[i], yp = t==='≤' ? s.d0[n+i] : (t==='≥' ? -s.d0[n+i] : s.d0[n+m+i]);
      y.push(sgn*s.sg[i]*yp);
      var g = t==='≤' ? n+i : n+m+i, up = INF, dn = INF;
      for (r=0;r<m;r++){ var v = s.T[r][g]; if (v < -EPS) up = Math.min(up, s.rhs[r]/(-v)); if (v > EPS) dn = Math.min(dn, s.rhs[r]/v); }
      incb.push(s.sg[i]===1?up:dn); decb.push(s.sg[i]===1?dn:up);
    }
    for (j=0;j<n;j++){
      rc.push(s.maximize ? -s.d0[j] : s.d0[j]);
      var row = s.B.indexOf(j), up2, dn2;
      if (row < 0){ up2 = s.maximize ? s.d0[j] : INF; dn2 = s.maximize ? INF : s.d0[j]; incc.push(up2); decc.push(dn2); continue; }
      up2 = INF; dn2 = INF;
      for (k=0;k<n+m;k++){
        if (isb[k]) continue;
        if (k < n ? (k >= nAct) : (k-n >= mAct)) continue;
        var a = s.T[row][k];
        if (a < -EPS) up2 = Math.min(up2, s.d0[k]/(-a));
        if (a > EPS) dn2 = Math.min(dn2, s.d0[k]/a);
      }
      incc.push(s.maximize ? up2 : dn2); decc.push(s.maximize ? dn2 : up2);
    }
    var multi = 0, dege = 0;
    for (k=0;k<n+m;k++){ if (isb[k]) continue; if (k < n ? k >= nAct : k-n >= mAct) continue; if (Math.abs(s.d0[k])<EPS && Math.abs(s.dM[k])<EPS) multi++; }
    for (i=0;i<mAct;i++) if (s.B[i] < n+m && Math.abs(s.rhs[i]) < EPS) dege++;
    return {y:y, incb:incb, decb:decb, incc:incc, decc:decc, rc:rc, multi:multi, dege:dege};
  }
  /* precios sombra con el signo del problema original (b ≥ 0) */
  function duals(s){ var y = [], sgn = s.maximize ? 1 : -1;
    for (var i=0;i<s.m;i++){ var t = s.types[i], v = t==='≤' ? s.d0[s.sc[i]] : (t==='≥' ? -s.d0[s.sc[i]] : s.d0[s.ac[i]]); y.push(sgn*s.sg[i]*v); }
    return y; }
  function status(s){ return {OPTIMO:'ÓPTIMO'}[s.status] || s.status; }
  return {solve:solve, sens:sens, duals:duals, status:status, INF:INF, EPS:EPS};
})();
if (false) module.exports = LP;

/* Calculadoras matriciales: dibuja la misma estructura que la hoja de Excel (datos, resultados, tablas, semáforo,
   fórmulas y gráfica) a partir del diseño guardado en DATA.mx[code].lay y resuelve con KER[code]. */
var KER = {};
var MXST = {};
function mxFmt(v, d){
  if (v === '' || v === null || v === undefined) return '';
  if (typeof v !== 'number') return String(v);
  if (!isFinite(v) || Math.abs(v) >= 1e29) return '∞';
  if (Math.abs(v) < 0.5*Math.pow(10,-(d==null?2:d))) v = 0;
  return v.toLocaleString('es-GT', {minimumFractionDigits: d==null?2:d, maximumFractionDigits: d==null?2:d});
}
function mxNum(s){ if (s===undefined||s===null) return null; s = String(s).trim().replace(/\s/g,''); if (s==='') return null;
  if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g,''); else s = s.replace(',', '.');
  var v = Number(s); return isFinite(v) ? v : NaN; }
/* lee el estado, cuenta datos faltantes como la hoja de Excel y corre el núcleo */
/* ---------- gráficas SVG (barras y XY) ---------- */
function mxNice(lo, hi){ if (lo === hi){ hi = lo + 1; } var span = hi - lo, p = Math.pow(10, Math.floor(Math.log10(span/5))), st = [1,2,2.5,5,10].map(function(k){return k*p;}).filter(function(s){return span/s <= 7;})[0] || 10*p;
  return {lo: Math.floor(lo/st)*st, hi: Math.ceil(hi/st)*st, st: st}; }
/* tablero del simplex en HTML */
function mxTableaux(s, names, maxShow){
  var h = '', n = s.n, m = s.m, N = s.N, i, j, cn = [], keep = [];
  s.cols.forEach(function(cc, k){ cn.push(cc.k === 'x' ? (names[cc.i] || 'x'+(cc.i+1)) : cc.k + (cc.i+1));
    var t = s.types[cc.i]; if (cc.k === 'x' || (cc.k === 's' && t !== '=') || (cc.k === 'a' && t !== '≤')) keep.push(k); });
  var hist = s.hist.slice(0, maxShow || 40);
  hist.forEach(function(T, k){
    h += '<div class="tab-t">'+(k===0?'Tablero inicial':'Iteración '+k+': entra '+esc(cn[T.info.e])+', sale '+esc(cn[s.hist[k-1].B[T.info.l]])+', pivote '+mxFmt(T.info.piv, 4))+'</div>';
    h += '<div class="tscroll"><table class="ftab tabx"><thead><tr><th>Base</th>'+keep.map(function(j){return '<th>'+esc(cn[j])+'</th>';}).join('')+'<th>Solución</th></tr></thead><tbody>';
    for (i=0;i<m;i++) h += '<tr><td><b>'+esc(cn[T.B[i]])+'</b></td>'+keep.map(function(j){return '<td class="n">'+mxFmt(T.T[i][j], 3)+'</td>';}).join('')+'<td class="n"><b>'+mxFmt(T.rhs[i], 3)+'</b></td></tr>';
    var zrow = function(lab, arr, z){ return '<tr class="zr"><td><b>'+lab+'</b></td>'+keep.map(function(j){return '<td class="n">'+mxFmt(arr[j], 3)+'</td>';}).join('')+'<td class="n"><b>'+mxFmt(z, 3)+'</b></td></tr>'; };
    h += zrow('z (parte M)', T.dM, T.zM) + zrow('z (constante)', T.d0, T.z0) + '</tbody></table></div>';
  });
  return h;
}

// Teoría de colas (CO-04, CO-06)
function coFin(N, s, lam, mu){
  var w = [1], Z = 1, L = 0, Lq = 0, n;
  for (n=1;n<=40;n++){ w.push(n <= N ? w[n-1]*(N-n+1)*lam/(Math.min(n, s)*mu) : 0); Z += w[n]; }
  for (n=1;n<=40;n++){ L += n*w[n]; Lq += Math.max(0, n-s)*w[n]; }
  return {L: L/Z, Lq: Lq/Z};
}
KER['CO-04'] = function(I){
  var N = I.s.N, s = I.s.s, lam = I.s.lam, mu = I.s.mu, Ct = I.s.Ct, Cm = I.s.Cm, R = {outs:{}, tabs:{}, checks:{}}, k;
  var ok = s <= N;
  R.checks.sN = ok ? 'CUMPLE' : 'NO CUMPLE';
  var comp = [], rows = [];
  for (k=1;k<=8;k++){ var M = coFin(N, k, lam, mu), lk = lam*(N - M.L); comp.push({act: k <= N, L: M.L, Wq: lk > 0 ? M.Lq/lk : 0, disp: 100*(N - M.L)/N, CT: k*Ct + M.L*Cm}); }
  var cmin = Math.min.apply(null, comp.map(function(c){ return c.act ? c.CT : 1e30; })), kb = 1;
  for (k=0;k<8;k++) if (comp[k].act && comp[k].CT <= cmin + 1e-6){ kb = k+1; break; }
  var data = [];
  for (k=0;k<8;k++){ rows.push((k+1) + ' técnico' + (k ? 's' : '')); var c = comp[k]; data.push(c.act ? [c.L, c.Wq, c.disp, c.CT, kb === k+1 ? '● mínimo costo' : ''] : ['', '', '', '', '']); }
  R.tabs.comp = {rows: rows, data: data};
  R.chart = {type:'bar', cats:['1','2','3','4','5','6','7','8'], xl:'Cantidad de técnicos', yl:'Q/h', series:[{name:'Costo total CT (Q/h)', vals: comp.map(function(c){ return ok && c.act ? c.CT : null; })}]};
  if (!ok){ R.outs = {L:'', Lq:'', disp:'', W:'', Wq:'', lef:'', ut:'', CT:'', best:''}; R.checks.disp = ''; R.checks.opt = ''; R.checks.ocup = ''; return R; }
  var M0 = coFin(N, s, lam, mu), lef = lam*(N - M0.L), disp = 100*(N - M0.L)/N, ut = 100*(M0.L - M0.Lq)/s;
  R.outs = {L: M0.L, Lq: M0.Lq, disp: disp, W: lef > 0 ? M0.L/lef : 0, Wq: lef > 0 ? M0.Lq/lef : 0, lef: lef, ut: ut, CT: s*Ct + M0.L*Cm, best: kb};
  R.checks.disp = disp >= 95 ? 'CUMPLE' : (disp >= 90 ? 'REVISAR' : 'NO CUMPLE');
  R.checks.opt = s === kb ? 'CUMPLE' : 'REVISAR';
  R.checks.ocup = ut <= 85 ? 'CUMPLE' : 'REVISAR';
  return R;
};
KER['CO-06'] = function(I){
  var lam = I.s.lam, mu = I.s.mu, a = mu > 0 ? lam/mu : 0, R = {outs:{}, tabs:{}, checks:{}}, k, i, NB = 70, NR = 10;
  var ok = a < NB - NR;
  R.checks.rango = ok ? 'CUMPLE' : 'NO CUMPLE';
  if (!ok){ R.outs = {sb:'', cb:'', sm:'', smin:'', a:''}; R.tabs.alt = {rows:[], data:[]}; R.checks.meta = ''; R.checks.opt = ''; return R; }
  var B = [1]; for (k=1;k<=NB;k++) B.push(a*B[k-1]/(k + a*B[k-1]));
  var s0 = Math.floor(a) + 1, rows = [];
  for (i=0;i<NR;i++){ var s = s0 + i, b = s <= NB ? B[s] : 0, pw = s*b/(s - a*(1-b)), wq = pw/(s*mu - lam);
    rows.push({s: s, pw: pw, wq: wq, ns: 100*(1 - pw*Math.exp(-(s*mu - lam)*I.s.tm/60)), ct: s*I.s.Cs + I.s.Cw*(lam*wq + a), rho: 100*a/s}); }
  var cmin = Math.min.apply(null, rows.map(function(r){ return r.ct; })), ib = 1, im = 0;
  for (i=0;i<NR;i++) if (rows[i].ct <= cmin + 1e-6){ ib = i+1; break; }
  for (i=0;i<NR;i++) if (rows[i].ns >= I.s.ns){ im = i+1; break; }
  R.outs = {sb: s0 + ib - 1, cb: cmin, sm: im > 0 ? s0 + im - 1 : 'más de ' + (s0 + NR - 1), smin: s0, a: a};
  R.tabs.alt = {rows: rows.map(function(r){ return r.s + ' servidores'; }), data: rows.map(function(r, i){
    return [r.rho, 100*r.pw, 60*r.wq, r.ns, r.ct, ib === i+1 ? '● menor costo' : (im === i+1 ? '● mínimo con meta' : '')]; })};
  R.checks.meta = im > 0 ? 'CUMPLE' : 'NO CUMPLE';
  R.checks.opt = im > 0 ? (ib >= im ? 'CUMPLE' : 'NOTA: la más barata no cumple la meta; use la mínima con meta') : '';
  R.chart = {type:'bar', cats: rows.map(function(r){ return String(r.s); }), xl:'Cantidad de servidores', yl:'Q/h', series:[{name:'Costo total CT (Q/h)', vals: rows.map(function(r){ return r.ct; })}]};
  return R;
};

/* Núcleos de decisiones, juegos y Markov */
function xlR(v, d){ var f = Math.pow(10, d || 0), a = Math.abs(v)*f; a = Math.round(a + 1e-9*a); return (v < 0 && a ? -1 : 1)*a/f; }
function xlText2(v){ var r = xlR(v, 2), s = Math.abs(r).toFixed(2).split('.'); return (r < 0 ? '-' : '') + s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '.' + s[1]; }
KER['DE-01'] = function(I){
  var NA = 6, NS = 6, m = I.s.m, n = I.s.n, al = I.s.alfa, sg = String(I.s.tipo).slice(0,5) === 'Costo' ? -1 : 1, i, j, k;
  var u = []; for (i=0;i<m;i++){ u.push([]); for (j=0;j<n;j++) u[i].push(sg*I.g.v.cells[i][j]); }
  var best = u.map(function(r){ return Math.max.apply(null, r); }), worst = u.map(function(r){ return Math.min.apply(null, r); });
  var hur = best.map(function(b, i){ return al*b + (1-al)*worst[i]; }), lap = u.map(function(r){ return r.reduce(function(a, b){ return a + b; }, 0)/n; });
  var cb = []; for (j=0;j<n;j++){ var mx = -1e300; for (i=0;i<m;i++) mx = Math.max(mx, u[i][j]); cb.push(mx); }
  var reg = u.map(function(r){ return r.map(function(v, j){ return cb[j] - v; }); }), mreg = reg.map(function(r){ return -Math.max.apply(null, r); });
  var crit = {opt:best, pes:worst, hur:hur, sav:mreg, lap:lap}, pick = {}, val = {}, nm = I.g.v.rn, sn = I.g.v.cn, R = {outs:{}, tabs:{}, checks:{}};
  Object.keys(crit).forEach(function(c){ var arr = crit[c], mx = Math.max.apply(null, arr), p = 0;
    for (i=0;i<m;i++) if (arr[i] >= mx - 1e-9*(1+Math.abs(mx))){ p = i+1; break; }
    pick[c] = p; val[c] = c === 'sav' ? -mx : sg*mx;
    R.outs[c] = nm[p-1] + '  →  ' + (c === 'sav' ? 'arrepentimiento máx. ' : '') + 'Q ' + xlText2(val[c]); });
  var votes = []; for (i=0;i<m;i++){ var v = 0; for (k in pick) if (pick[k] === i+1) v++; votes.push(v); }
  var vmax = Math.max.apply(null, votes), top = votes.indexOf(vmax) + 1;
  R.outs.top = nm[top-1] + ' (' + vmax + ' de 5 criterios)';
  var rows = nm.slice(0, m);
  R.tabs.res = {rows: rows, data: rows.map(function(_, i){ return [sg*best[i], sg*worst[i], sg*hur[i], -mreg[i], sg*lap[i], votes[i]]; })};
  R.tabs.reg = {rows: rows, cols: sn.slice(0, n), data: reg};
  var nd = 0; for (i=0;i<m;i++){ var dmn = false; for (k=0;k<m;k++){ if (k === i) continue; var ge = true, gt = false;
      for (j=0;j<n;j++){ if (!(u[k][j] >= u[i][j])) ge = false; if (u[k][j] > u[i][j]) gt = true; } if (ge && gt) dmn = true; } if (dmn) nd++; }
  R.checks.dom = nd === 0 ? 'CUMPLE' : 'NOTA: hay alternativas dominadas';
  R.checks.cons = vmax === 5 ? 'CUMPLE' : (vmax >= 3 ? 'NOTA: los criterios no coinciden del todo' : 'REVISAR');
  var s3 = function(arr){ return arr.map(function(v){ return sg*v; }); };
  R.chart = {type:'bar', cats: rows, xl:'Alternativa', yl:'Q', series:[{name:'Peor resultado', vals: s3(worst), color:'#555555'}, {name:'Promedio', vals: s3(lap), color:'#50b9e3'}, {name:'Mejor resultado', vals: s3(best), color:'#1b7aa0'}]};
  return R;
};
KER['DE-02'] = function(I){
  var m = I.s.m, n = I.s.n, sg = String(I.s.tipo).slice(0,5) === 'Costo' ? -1 : 1, i, j;
  var p = I.g.p.cells[0].slice(0, n), ps = p.reduce(function(a, b){ return a + b; }, 0), good = Math.abs(ps - 1) <= 1e-4, R = {outs:{}, tabs:{}, checks:{}};
  R.checks.psum = good ? 'CUMPLE' : 'NO CUMPLE';
  if (!good){ R.outs = {alt:'', vme:'', vecip:'', veip:'', sd:''}; R.checks.veip = ''; R.checks.riesgo = ''; R.tabs.evs = {rows: [], data: []}; return R; }
  var V = []; for (i=0;i<m;i++) V.push(I.g.v.cells[i].slice(0, n));
  var ev = V.map(function(r){ return r.reduce(function(a, v, j){ return a + p[j]*v; }, 0); });
  var sd = V.map(function(r, i){ return Math.sqrt(r.reduce(function(a, v, j){ return a + p[j]*Math.pow(v - ev[i], 2); }, 0)); });
  var key = ev.map(function(e){ return sg*e; }), kmax = Math.max.apply(null, key), pick = 0;
  for (i=0;i<m;i++) if (key[i] >= kmax - 1e-9*(1+Math.abs(kmax))){ pick = i; break; }
  var evs = sg*kmax, cb = []; for (j=0;j<n;j++){ var mx = -1e300; for (i=0;i<m;i++) mx = Math.max(mx, sg*V[i][j]); cb.push(sg*mx); }
  var vecip = 0; for (j=0;j<n;j++) vecip += p[j]*cb[j]; var veip = sg*(vecip - evs);
  var eol = V.map(function(r){ return r.reduce(function(a, v, j){ return a + p[j]*sg*(cb[j] - v); }, 0); }), eolmin = Math.min.apply(null, eol);
  var nm = I.g.v.rn, rows = nm.slice(0, m);
  R.outs = {alt: nm[pick], vme: evs, vecip: vecip, veip: veip, sd: sd[pick]};
  R.tabs.evs = {rows: rows, data: rows.map(function(_, i){ var wc = sg*Math.min.apply(null, V[i].map(function(v){ return sg*v; }));
    return [ev[i], sd[i], ev[i] !== 0 ? sd[i]/Math.abs(ev[i]) : '—', eol[i], wc, i === pick ? '● VME*' : '']; })};
  R.checks.veip = Math.abs(veip - eolmin) <= 1e-6*(1+Math.abs(veip)) ? 'CUMPLE' : 'NO CUMPLE';
  var sdmax = Math.max.apply(null, sd.concat([0]));
  R.checks.riesgo = (sdmax <= 1e-6 || sd[pick] < sdmax - 1e-6*(1+sdmax)) ? 'CUMPLE' : 'NOTA: la mejor en VME es también la de mayor riesgo';
  R.chart = {type:'bar', cats: rows, xl:'Alternativa', yl:'Q', series:[{name:'VME (Q)', vals: ev}, {name:'Desviación estándar σ (Q)', vals: sd}]};
  return R;
};
KER['DE-03'] = function(I){
  var m = I.s.m, n = I.s.n, k = I.s.k, cost = I.s.cost, i, j, q;
  var V = []; for (i=0;i<m;i++) V.push(I.g.v.cells[i].slice(0, n));
  var p = I.g.p.cells[0].slice(0, n), L = []; for (j=0;j<n;j++) L.push(I.g.L.cells[j].slice(0, k));
  var ps = p.reduce(function(a, b){ return a + b; }, 0), lok = L.every(function(r){ return Math.abs(r.reduce(function(a, b){ return a + b; }, 0) - 1) <= 1e-4; });
  var good = Math.abs(ps - 1) <= 1e-4 && lok, R = {outs:{}, tabs:{}, checks:{}}, nm = I.g.v.rn, sn = I.g.v.cn, kn = I.g.L.cn;
  R.checks.pp = Math.abs(ps - 1) <= 1e-4 ? 'CUMPLE' : 'NO CUMPLE'; R.checks.lr = lok ? 'CUMPLE' : 'NO CUMPLE';
  var argmax = function(arr){ var b = Math.max.apply(null, arr); for (var t=0;t<arr.length;t++) if (arr[t] >= b - 1e-9*(1+Math.abs(b))) return [t, b]; };
  var ev0 = V.map(function(r){ return r.reduce(function(a, v, j){ return a + p[j]*v; }, 0); }), A0 = argmax(ev0);
  var pI = [], post = [], best = [];
  for (q=0;q<k;q++){ var s = 0; for (j=0;j<n;j++) s += L[j][q]*p[j]; pI.push(s);
    var po = p.map(function(pj, j){ return s > 0 ? L[j][q]*pj/s : 0; }); post.push(po);
    best.push(argmax(V.map(function(r){ return r.reduce(function(a, v, j){ return a + po[j]*v; }, 0); }))); }
  var vecim = 0; for (q=0;q<k;q++) vecim += pI[q]*best[q][1];
  var veim = Math.abs(vecim - A0[1]) <= 1e-9*(1+Math.abs(A0[1])) ? 0 : vecim - A0[1], vecip = 0; for (j=0;j<n;j++){ var mx = -1e300; for (i=0;i<m;i++) mx = Math.max(mx, V[i][j]); vecip += p[j]*mx; }
  var veip = vecip - A0[1];
  if (!good){ R.outs = {sin:'', veim:'', neto:'', veip:'', ef:''}; R.tabs.bay = {rows:[], data:[]}; R.checks.conv = ''; R.checks.cota = ''; return R; }
  R.outs.sin = nm[A0[0]] + '  →  VME = Q ' + xlText2(A0[1]); R.outs.veim = veim; R.outs.neto = veim - cost; R.outs.veip = veip; R.outs.ef = veip > 0 ? 100*veim/veip : '';
  var cols = ['P(I_k)'], xcols = [0]; for (j=0;j<n;j++){ cols.push('P(' + sn[j] + ' | I)'); xcols.push(j+1); } cols.push('Mejor decisión', 'VME*_k (Q)'); xcols.push(5, 6);
  R.tabs.bay = {rows: kn.slice(0, k), cols: cols, xcols: xcols, data: kn.slice(0, k).map(function(_, q){ return [pI[q]].concat(post[q], [pI[q] > 0 ? nm[best[q][0]] : '—', best[q][1]]); })};
  R.checks.conv = veim - cost > 0 ? 'CUMPLE' : (veim > 0 ? 'NO CUMPLE' : 'NOTA: el estudio no cambiaría ninguna decisión');
  R.checks.cota = veim <= veip + 1e-6*(1+Math.abs(veip)) ? 'CUMPLE' : 'NO CUMPLE';
  R.chart = {type:'bar', cats:['VEIM', 'Costo del estudio', 'VEIP (tope)'], xl:'Concepto', yl:'Q', series:[{name:'Q', vals:[veim, cost, veip]}]};
  return R;
};
KER['DE-04'] = function(I){
  var m = I.s.m, n = I.s.n, N = 5, i, j, a = [], R = {outs:{}, tabs:{}, checks:{}};
  for (i=0;i<N;i++){ a.push([]); for (j=0;j<N;j++) a[i].push(i<m && j<n ? I.g.a.cells[i][j] : 0); }
  var rmin = [], cmax = [];
  for (i=0;i<N;i++) rmin.push(i<m ? Math.min.apply(null, a[i].slice(0, n)) : -1e30);
  for (j=0;j<N;j++){ var mx = -1e30; for (i=0;i<m;i++) mx = Math.max(mx, a[i][j]); cmax.push(j<n ? mx : 1e30); }
  var lo = Math.max.apply(null, rmin), hi = Math.min.apply(null, cmax), sad = Math.abs(hi - lo) <= 1e-9*(1+Math.abs(lo));
  var amin = 1e30; for (i=0;i<m;i++) for (j=0;j<n;j++) amin = Math.min(amin, a[i][j]);
  var k = amin <= 0 ? 1 - amin : 0, c = [], A = [], b = [], t = [];
  for (i=0;i<N;i++) c.push(i<m ? 1 : 0);
  for (j=0;j<N;j++){ var r = []; for (i=0;i<N;i++) r.push(i<m && j<n ? a[i][j] + k : 0); A.push(r); b.push(j<n ? 1 : 0); t.push('≥'); }
  var s = LP.solve(c, A, b, t, false, {prune:true, K:14, maxit:20}), st = LP.status(s), ok = st === 'ÓPTIMO', y = LP.duals(s);
  var rn = I.g.a.rn, cn = I.g.a.cn;
  if (!ok){ R.outs = {v:'', silla:'', lo:'', hi:''}; R.tabs.pa = {rows:[], data:[]}; R.tabs.qb = {rows:[], data:[]}; R.checks = {sum:'', cota:'', eq:''}; return R; }
  var sx = 0; for (i=0;i<N;i++) sx += s.x[i]; var vp = sx > 0 ? 1/sx : 0, val = vp - k;
  var pA = [], qB = []; for (i=0;i<N;i++) pA.push(i<m ? s.x[i]*vp : 0); for (j=0;j<N;j++) qB.push(j<n ? y[j]*vp : 0);
  var payA = [], payB = [];
  for (i=0;i<N;i++){ var sa = 0; for (j=0;j<N;j++) sa += a[i][j]*qB[j]; payA.push(sa); }
  for (j=0;j<N;j++){ var sb = 0; for (i=0;i<N;i++) sb += a[i][j]*pA[i]; payB.push(sb); }
  var ri = rmin.indexOf(lo), cj = cmax.indexOf(hi);
  R.outs = {v: val, silla: sad ? 'Sí: A juega ' + rn[ri] + ' y B juega ' + cn[cj] : 'No: hay que mezclar estrategias', lo: lo, hi: hi};
  R.tabs.pa = {rows: rn.slice(0, m), data: rn.slice(0, m).map(function(_, i){ return [pA[i], rmin[i], payA[i]]; })};
  R.tabs.qb = {rows: cn.slice(0, n), data: cn.slice(0, n).map(function(_, j){ return [qB[j], cmax[j], payB[j]]; })};
  var sp = pA.reduce(function(x, z){ return x + z; }, 0), sq = qB.reduce(function(x, z){ return x + z; }, 0), tv = 1e-6*(1+Math.abs(val));
  R.checks.sum = Math.abs(sp - 1) <= 1e-6 && Math.abs(sq - 1) <= 1e-6 ? 'CUMPLE' : 'NO CUMPLE';
  R.checks.cota = val >= lo - 1e-6*(1+Math.abs(lo)) && val <= hi + 1e-6*(1+Math.abs(hi)) ? 'CUMPLE' : 'NO CUMPLE';
  var eq = true; for (j=0;j<n;j++) if (payB[j] < val - tv) eq = false; for (i=0;i<m;i++) if (payA[i] > val + tv) eq = false;
  R.checks.eq = eq ? 'CUMPLE' : 'NO CUMPLE';
  R.chart = {type:'bar', cats:['1','2','3','4','5'], xl:'Estrategia número', yl:'Probabilidad', series:[{name:'Jugador A: p_i', vals: pA.map(function(v, i){ return i<m ? v : null; })}, {name:'Jugador B: q_j', vals: qB.map(function(v, j){ return j<n ? v : null; })}]};
  return R;
};
KER['DE-02'].heads = function(I){ return {p: I.g.v.cn}; };
KER['DE-03'].heads = function(I){ return {p: I.g.v.cn}; };
KER['DE-03'].rheads = function(I){ return {L: I.g.v.cn}; };

// Cadenas de Markov (MK-01, MK-02)
function mkGJ(M, b, tol){
  // Gauss-Jordan con pivoteo parcial, igual que las fórmulas de Excel (_gj.py)
  var n = b.length, A = M.map(function(r, i){ return r.concat([b[i]]); }), sing = 0, k, r, c;
  for (k=0;k<n;k++){
    var mx = -1, p = k;
    for (r=k;r<n;r++) mx = Math.max(mx, Math.abs(A[r][k]));
    for (r=k;r<n;r++) if (Math.abs(A[r][k]) === mx){ p = r; break; }
    if (mx < tol) sing++;
    var t = A[k]; A[k] = A[p]; A[p] = t;
    var piv = A[k][k], Pk = A[k].map(function(v){ return Math.abs(piv) < tol ? 0 : v/piv; });
    for (r=0;r<n;r++){ if (r === k) continue; var f = A[r][k]; A[r] = A[r].map(function(v, c){ return v - f*Pk[c]; }); }
    A[k] = Pk;
  }
  return {x: A.map(function(r){ return r[n]; }), sing: sing};
}
KER['MK-01'] = function(I){
  var s = I.s.s, n = I.s.n, tg = I.s.meta <= s ? I.s.meta : 0, NS = 6, i, j, t, R = {outs:{}, tabs:{}, checks:{}};
  var P = []; for (i=0;i<NS;i++){ P.push([]); for (j=0;j<NS;j++) P[i].push(i<s && j<s ? I.g.P.cells[i][j] : 0); }
  var okP = true; for (i=0;i<s;i++){ var rs = P[i].reduce(function(a, v){ return a + v; }, 0); if (Math.abs(rs - 1) > 1e-4) okP = false; }
  var p0 = []; for (j=0;j<NS;j++) p0.push(j<s ? I.g.pi0.cells[0][j] : 0);
  var okp0 = Math.abs(p0.reduce(function(a, v){ return a + v; }, 0) - 1) <= 1e-4;
  var c = []; for (j=0;j<NS;j++) c.push(j<s ? I.g.c.cells[0][j] : 0);
  var cn = I.g.P.cn, rows = cn.slice(0, s);
  R.checks.filas = okP ? 'CUMPLE' : 'NO CUMPLE'; R.checks.ini = okp0 ? 'CUMPLE' : 'NO CUMPLE';
  if (!okP || !okp0){ R.outs = {cinf:'', cn:'', cum:'', mx:''}; R.checks.unico = ''; R.checks.conv = ''; R.checks.meta = ''; R.tabs.est = {rows:[], data:[]}; R.tabs.evo = {rows:[], data:[]}; return R; }
  var D = [p0];
  for (t=1;t<=100;t++){ var d = []; for (j=0;j<NS;j++){ var v = 0; for (i=0;i<NS;i++) v += D[t-1][i]*P[i][j]; d.push(v); } D.push(d); }
  var ct = [0], cum = [0]; for (t=1;t<=100;t++){ var z = 0; for (j=0;j<NS;j++) z += D[t][j]*c[j]; ct.push(z); cum.push(cum[t-1] + z); }
  var M = [], b = [];
  for (j=0;j<NS;j++){ var row = []; for (i=0;i<NS;i++){ var dd = i === j ? 1 : 0; row.push(j+1 < s ? (i<s ? dd - P[i][j] : 0) : (j+1 === s ? (i<s ? 1 : 0) : dd)); } M.push(row); b.push(j+1 === s ? 1 : 0); }
  var S1 = mkGJ(M, b, 1e-10), pis = S1.x, uni = S1.sing === 0;
  var M2 = [], b2 = [];
  for (i=0;i<NS;i++){ var row2 = []; for (var k=0;k<NS;k++){ var d2 = i === k ? 1 : 0; row2.push((i >= s || tg === i+1) ? d2 : d2 - ((k >= s || tg === k+1) ? 0 : P[i][k])); } M2.push(row2); b2.push((i >= s || tg === i+1) ? 0 : 1); }
  var S2 = mkGJ(M2, b2, 1e-10), okf = tg > 0 && S2.sing === 0;
  var pn = D[n], mxv = Math.max.apply(null, pn), im = pn.indexOf(mxv);
  R.outs = {cinf: uni ? pis.reduce(function(a, v, j){ return a + v*c[j]; }, 0) : '', cn: ct[n], cum: cum[n], mx: cn[im]};
  R.tabs.est = {rows: rows, data: rows.map(function(_, j){
    var rec = uni ? (pis[j] > 1e-9 ? 1/pis[j] : 'nunca vuelve') : '';
    var fp = okf ? (tg === j+1 ? (uni && pis[j] > 1e-9 ? 1/pis[j] : '—') : S2.x[j]) : '';
    return [p0[j], pn[j], uni ? pis[j] : '', rec, fp, c[j]]; })};
  var er = []; for (t=0;t<=10;t++) er.push('t = ' + t);
  R.tabs.evo = {rows: er, cols: rows, data: er.map(function(_, t){ return D[t].slice(0, s); })};
  R.checks.unico = uni ? 'CUMPLE' : 'NOTA: hay más de una clase cerrada; el largo plazo depende del estado inicial';
  var dev = 0; for (j=0;j<NS;j++) dev = Math.max(dev, Math.abs(D[100][j] - pis[j]));
  R.checks.conv = uni ? (dev <= 1e-6 ? 'CUMPLE' : 'NOTA: la cadena es periódica: π⁽ⁿ⁾ oscila y no converge') : '';
  R.checks.meta = tg === 0 ? 'NO CUMPLE' : (S2.sing === 0 ? 'CUMPLE' : 'NOTA: desde algún estado nunca se llega a la meta');
  var xs = []; for (t=0;t<=20;t++) xs.push(t);
  var CL = ['#111111', '#1b7aa0', '#7a7a7a', '#50b9e3', '#1e7b34', '#c62828'], ser = [];
  rows.forEach(function(nm, j){ var pts = xs.map(function(t){ return [t, D[t][j]]; });
    ser.push({name: nm, pts: pts, kind:'line', color: CL[j]}); ser.push({name:'', pts: pts, kind:'pts', r:3, color: CL[j]}); });
  R.chart = {type:'xy', x0:0, y0:0, x1:20, xl:'Periodo t', yl:'Probabilidad π_j⁽ᵗ⁾', series: ser};
  return R;
};
KER['MK-01'].heads = function(I){ return {pi0: I.g.P.cn, c: I.g.P.cn}; };
KER['MK-02'] = function(I){
  var t = I.s.t, r = I.s.r, fc = I.s.foco <= r ? I.s.foco : 0, NT = 6, NA = 4, i, j, k, R = {outs:{}, tabs:{}, checks:{}};
  var Q = [], Rm = [], b0 = [];
  for (i=0;i<NT;i++){ Q.push([]); Rm.push([]); for (k=0;k<NT;k++) Q[i].push(i<t && k<t ? I.g.Q.cells[i][k] : 0); for (j=0;j<NA;j++) Rm[i].push(i<t && j<r ? I.g.R.cells[i][j] : 0); b0.push(i<t ? I.g.b.cells[0][i] : 0); }
  var okP = true; for (i=0;i<t;i++){ var rs = Q[i].concat(Rm[i]).reduce(function(a, v){ return a + v; }, 0); if (Math.abs(rs - 1) > 1e-4) okP = false; }
  var tn = I.g.Q.cn, an = I.g.R.cn;
  R.checks.filas = okP ? 'CUMPLE' : 'NO CUMPLE'; R.checks.foco = fc > 0 ? 'CUMPLE' : 'NO CUMPLE';
  var blank = function(){ R.outs = {mf:'', pf:'', t1:'', tm:''}; R.tabs.abs = {rows:[], data:[]}; R.tabs.fund = {rows:[], data:[]}; R.tabs.fin = {rows:[], data:[]}; R.checks.bsum = ''; return R; };
  if (!okP){ R.checks.abs = ''; return blank(); }
  var IQ = [], Id = [];
  for (i=0;i<NT;i++){ IQ.push([]); Id.push([]); for (k=0;k<NT;k++){ IQ[i].push((i === k ? 1 : 0) - Q[i][k]); Id[i].push(i === k ? 1 : 0); } }
  // N = (I − Q)⁻¹ con el mismo Gauss-Jordan de varias columnas
  var n = NT, A = IQ.map(function(row, i){ return row.concat(Id[i]); }), sing = 0;
  for (k=0;k<n;k++){
    var mxv = -1, p = k; for (i=k;i<n;i++) mxv = Math.max(mxv, Math.abs(A[i][k]));
    for (i=k;i<n;i++) if (Math.abs(A[i][k]) === mxv){ p = i; break; }
    if (mxv < 1e-10) sing++;
    var tmp = A[k]; A[k] = A[p]; A[p] = tmp;
    var piv = A[k][k], Pk = A[k].map(function(v){ return Math.abs(piv) < 1e-10 ? 0 : v/piv; });
    for (i=0;i<n;i++){ if (i === k) continue; var f = A[i][k]; A[i] = A[i].map(function(v, c){ return v - f*Pk[c]; }); }
    A[k] = Pk;
  }
  R.checks.abs = sing === 0 ? 'CUMPLE' : 'NO CUMPLE';
  if (sing) return blank();
  var N = A.map(function(row){ return row.slice(n); });
  var tt = []; for (i=0;i<NT;i++){ var z = 0; if (i<t) for (k=0;k<NT;k++) z += N[i][k]*(k<t ? 1 : 0); tt.push(z); }
  var vr = []; for (i=0;i<NT;i++){ var w = 0; for (k=0;k<NT;k++) w += N[i][k]*tt[k]; vr.push(i<t ? Math.max(0, 2*w - tt[i] - tt[i]*tt[i]) : 0); }
  var B = []; for (i=0;i<NT;i++){ B.push([]); for (j=0;j<NA;j++){ var v = 0; for (k=0;k<NT;k++) v += N[i][k]*Rm[k][j]; B[i].push(v); } }
  var M = []; for (j=0;j<NA;j++){ var mm = 0; for (i=0;i<NT;i++) mm += b0[i]*B[i][j]; M.push(mm); }
  var bt = b0.reduce(function(a, v){ return a + v; }, 0), tw = 0; for (i=0;i<NT;i++) tw += b0[i]*tt[i];
  R.outs = {mf: fc ? M[fc-1] : '', pf: fc && bt > 0 ? 100*M[fc-1]/bt : '', t1: tt[0], tm: bt > 0 ? tw/bt : ''};
  var rows = tn.slice(0, t);
  R.tabs.abs = {rows: rows, cols: ['Periodos esperados t_i', 'Desviación estándar de T'].concat(an.slice(0, r).map(function(a){ return 'P(termina en ' + a + ')'; })), data: rows.map(function(_, i){ return [tt[i], Math.sqrt(vr[i])].concat(B[i].slice(0, r)); })};
  R.tabs.fund = {rows: rows, cols: rows, data: rows.map(function(_, i){ return N[i].slice(0, t); })};
  R.tabs.fin = {rows: an.slice(0, r), data: an.slice(0, r).map(function(_, j){ return [M[j], bt > 0 ? 100*M[j]/bt : '']; })};
  var bs = true; for (i=0;i<t;i++) if (Math.abs(B[i].reduce(function(a, v){ return a + v; }, 0) - 1) > 1e-6) bs = false;
  R.checks.bsum = bs ? 'CUMPLE' : 'NO CUMPLE';
  var CL = ['#1e7b34', '#c62828', '#1b7aa0', '#7a7a7a'];
  R.chart = {type:'bar', stacked:true, cats: rows, xl:'Estado transitorio de salida', yl:'Probabilidad', series: an.slice(0, r).map(function(nm, j){ return {name: nm, color: CL[j], vals: rows.map(function(_, i){ return B[i][j]; })}; })};
  return R;
};
KER['MK-02'].heads = function(I){ return {b: I.g.Q.cn}; };
KER['MK-02'].rheads = function(I){ return {R: I.g.Q.cn}; };

/* Núcleos de programación entera y dinámica */
function xlRound(v, d){ var f = Math.pow(10, d || 0), a = Math.abs(v)*f; a = Math.round(a + 1e-9*a); return (v < 0 && a ? -1 : 1)*a/f; } // ROUND de Excel (mitades lejos de cero)
function peR(v){ return String(xlRound(v, 3)); }
KER['PE-01'] = function(I){
  var NR = 5, NX = 201, m = I.s.m, mx = I.s.sense !== 'Minimizar', xint = String(I.s.tipo).slice(0,5) === 'Ambas', i, k, EPS = 1e-9;
  var c = I.g.c.cells[0].slice(0, 2), A = [], b = [], t = [];
  for (i=0;i<NR;i++){ A.push(i < m ? I.g.A.cells[i].slice(0, 2) : [0, 0]); b.push(i < m ? I.g.A.extra[1][i] : 0); t.push(i < m ? (I.g.A.extra[0][i] || '≤') : '≤'); }
  var s = LP.solve(c, A, b, t, mx, {K:8, maxit:12}), st = {OPTIMO:'ÓPTIMO'}[s.status] || s.status;
  var s2 = LP.solve([1, 0], A, b, t, true, {K:8, maxit:12}), st2 = {OPTIMO:'ÓPTIMO'}[s2.status] || s2.status;
  var U1 = st2 === 'ÓPTIMO' ? s2.z : (st2 === 'NO ACOTADO' ? 1e30 : -1);
  var up = (mx && c[1] > 0) || (!mx && c[1] < 0);
  var L2 = [], U2 = [], fe = [], x2 = [], Z = [], nfe = 0;
  for (k=0;k<NX;k++){ var lo = 0, hi = 1e30, rok = true;
    for (i=0;i<NR;i++){ if (i >= m) continue; var a1 = A[i][0], a2 = A[i][1], tol = 1e-6*(1+Math.abs(b[i]));
      if (a2 === 0){ var lhs = a1*k; if (t[i] === '≤' ? !(lhs <= b[i]+tol) : (t[i] === '≥' ? !(lhs >= b[i]-tol) : !(Math.abs(lhs-b[i]) <= tol))) rok = false; continue; }
      var v = (b[i] - a1*k)/a2;
      if ((t[i] === '≤' && a2 < 0) || (t[i] === '≥' && a2 > 0) || t[i] === '=') lo = Math.max(lo, v);
      if ((t[i] === '≤' && a2 > 0) || (t[i] === '≥' && a2 < 0) || t[i] === '=') hi = Math.min(hi, v); }
    var l2 = xint ? -Math.floor(-(lo - EPS)) : lo, u2 = hi >= 1e29 ? 1e30 : (xint ? Math.floor(hi + EPS) : hi);
    var f = k <= U1 + 1e-6 && l2 <= u2 + 1e-6 && rok;
    L2.push(l2); U2.push(u2); fe.push(f ? 1 : 0);
    var xv = f ? (up ? u2 : l2) : ''; x2.push(xv);
    Z.push(f ? (xv >= 1e29 ? 1e30*(mx ? 1 : -1) : c[0]*k + c[1]*xv) : ''); if (f) nfe++; }
  var zb = '', kb = '';
  if (nfe){ for (k=0;k<NX;k++) if (fe[k] && (zb === '' || (mx ? Z[k] > zb : Z[k] < zb))) zb = Z[k];
    for (k=0;k<NX;k++) if (fe[k] && Z[k] === zb){ kb = k; break; } }
  var big = st === 'NO ACOTADO' || U1 >= NX-1 + 1e-6;
  var est = st === 'INFACTIBLE' ? 'INFACTIBLE' : (big ? 'FUERA DEL RANGO (x₁ > 200) O NO ACOTADO' : (nfe === 0 ? 'SIN SOLUCIÓN ENTERA' : (Math.abs(zb) >= 1e29 ? 'NO ACOTADO' : 'ÓPTIMO')));
  var ok = est === 'ÓPTIMO', lpok = st === 'ÓPTIMO', zlp = lpok ? s.z : '', R = {outs:{}, tabs:{}, checks:{}};
  var rx = [xlRound(s.x[0]), xlRound(s.x[1])], rfe = true, zr = c[0]*rx[0] + c[1]*rx[1];
  for (i=0;i<m;i++){ var lh = A[i][0]*rx[0] + A[i][1]*rx[1]; if (t[i] === '≤' ? !(lh <= b[i]+1e-6) : (t[i] === '≥' ? !(lh >= b[i]-1e-6) : !(Math.abs(lh-b[i]) <= 1e-6))) rfe = false; }
  R.outs.estado = est; R.outs.z = ok ? zb : ''; R.outs.x1 = ok ? kb : ''; R.outs.x2 = ok ? x2[kb] : '';
  R.outs.zlp = lpok ? zlp : ''; R.outs.xlp = lpok ? 'x₁ = ' + peR(s.x[0]) + ' ;  x₂ = ' + peR(s.x[1]) : '';
  R.outs.gap = ok && lpok ? (Math.abs(zlp) > 0 ? 100*Math.abs(zlp - zb)/Math.abs(zlp) : 0) : '';
  R.outs.red = ok && lpok ? '(' + rx[0] + '; ' + rx[1] + ') → ' + (rfe ? 'factible, Z = ' + String(xlRound(zr, 2)) : 'NO factible') : '';
  var rows = [], data = [];
  if (ok){ var k0 = Math.max(0, Math.min(NX-1, kb - 5));
    for (var q=0;q<11;q++){ var kk = k0 + q; rows.push('x₁ = ' + kk);
      data.push(kk < NX && fe[kk] ? [L2[kk], U2[kk], x2[kk], Z[kk], kk === kb ? '◆ ÓPTIMO' : 'Sí'] : ['—', '—', '—', '—', 'No']); } }
  R.tabs.vec = {rows: rows, data: data};
  R.checks.fact = ok ? 'CUMPLE' : (est === 'INFACTIBLE' || nfe === 0 ? 'NO CUMPLE' : 'REVISAR');
  R.checks.rango = big ? 'REVISAR' : 'CUMPLE';
  R.checks.cota = ok && lpok ? ((mx ? zb <= zlp + 1e-6*(1+Math.abs(zlp)) : zb >= zlp - 1e-6*(1+Math.abs(zlp))) ? 'CUMPLE' : 'NO CUMPLE') : '';
  R.checks.round = ok && lpok ? (rfe && Math.abs(zr - zb) <= 1e-6*(1+Math.abs(zb)) ? 'CUMPLE' : 'NOTA: redondear no basta') : '';
  var pts = []; if (ok) for (k=0;k<NX;k++) if (fe[k] && Math.abs(Z[k]) < 1e29) pts.push([k, Z[k]]);
  R.chart = {type:'xy', xl:'x₁', yl:'Z', series:[{name:'Mejor Z con x₁ fijo', pts: pts, kind:'line', color:'#1b7aa0'}, {name:'', pts: pts, kind:'pts', r:3, color:'#1b7aa0'},
             {name:'Óptimo entero', pts: ok ? [[kb, zb]] : [], kind:'pts', r:7, color:'#111111'}]};
  return R;
};
KER['PE-02'] = function(I){
  var NP = 10, NR = 3, n = I.s.n, r = I.s.r, j, k, s;
  var Rk = [], a = [], b = [], dep = [], exc = [];
  for (k=0;k<NR;k++) Rk.push(k < r ? I.g.R.cells[0][k] : 1e30);
  for (j=0;j<NP;j++){ var ac = j < n; a.push([0,1,2].map(function(k){ return ac && k < r ? I.g.p.cells[j][k] : 0; }));
    b.push(ac ? I.g.p.extra[0][j] : 0); dep.push(ac && I.g.p.extra[1][j] != null ? I.g.p.extra[1][j] : 0); exc.push(ac && I.g.p.extra[2][j] != null ? I.g.p.extra[2][j] : 0); }
  var vr = function(v, j){ return v === 0 || (v >= 1 && v <= n && v !== j+1 && v === Math.floor(v)); }, lok = true;
  for (j=0;j<NP;j++) if (!vr(dep[j], j) || !vr(exc[j], j)) lok = false;
  var best = -1e30, sb = 0, nfe = 0;
  for (s=0;s<(1<<NP);s++){ if (s >> n) continue; var ok = true, v = 0;
    for (k=0;k<NR && ok;k++){ var u = 0; for (j=0;j<NP;j++) if ((s>>j)&1) u += a[j][k]; if (!(u <= Rk[k]*(1+1e-9))) ok = false; }
    for (j=0;j<NP && ok;j++) if ((s>>j)&1){ if (dep[j] && !((s>>(Math.max(1,dep[j])-1))&1)) ok = false; if (exc[j] && ((s>>(Math.max(1,exc[j])-1))&1)) ok = false; }
    if (!ok) continue; nfe++; for (j=0;j<NP;j++) if ((s>>j)&1) v += b[j];
    if (v > best){ best = v; sb = s; } }
  var xs = []; for (j=0;j<NP;j++) xs.push((sb>>j)&1);
  var rat = []; for (j=0;j<NP;j++) rat.push(j < n ? (a[j][0] > 0 ? b[j]/a[j][0] : (b[j] > 0 ? 1e30 : -1e30)) : -1e31);
  var rank = rat.map(function(rj, j){ var q = 1; for (var i=0;i<NP;i++) if (i !== j && (rat[i] > rj || (rat[i] === rj && i < j))) q++; return q; });
  var cum = [0, 0, 0], gsel = new Array(NP).fill(0);
  for (var p=1;p<=NP;p++){ var it = rank.indexOf(p); if (it < 0) continue;
    var fits = it < n && b[it] > 0; for (k=0;k<NR;k++) if (!(cum[k] + a[it][k] <= Rk[k]*(1+1e-9))) fits = false;
    if (fits){ for (k=0;k<NR;k++) cum[k] += a[it][k]; gsel[it] = 1; } }
  var gval = 0; for (j=0;j<NP;j++) gval += gsel[j]*b[j];
  var st = !lok ? 'REGLAS LÓGICAS MAL CAPTURADAS' : (nfe === 0 ? 'INFACTIBLE' : 'ÓPTIMO'), ok2 = st === 'ÓPTIMO', R = {outs:{}, tabs:{}, checks:{}};
  R.outs.estado = st; R.outs.B = ok2 ? best : ''; R.outs.np = ok2 ? xs.reduce(function(x, y){ return x + y; }, 0) : '';
  R.outs.greedy = ok2 ? gval : ''; R.outs.perd = ok2 && best > 0 ? 100*(best - gval)/best : ''; R.outs.ncomb = lok ? nfe : '';
  var nm = I.g.p.rn, rows = []; for (j=0;j<n;j++) rows.push((j+1) + '. ' + nm[j]);
  R.tabs.sel = {rows: rows, data: rows.map(function(_, j){ return ok2 ? [xs[j] ? '● Sí' : 'No', b[j], Math.abs(rat[j]) < 1e29 ? rat[j] : '—', rank[j], gsel[j] ? 'Sí' : 'No'] : ['', '', '', '', '']; })};
  var rn = I.g.R.cn, rr = []; for (k=0;k<r;k++) rr.push(rn[k]);
  R.tabs.rec = {rows: rr, data: rr.map(function(_, k){ var u = 0; for (j=0;j<NP;j++) u += xs[j]*a[j][k]; return ok2 ? [u, Rk[k], Rk[k] - u, Rk[k] > 0 ? 100*u/Rk[k] : ''] : ['', '', '', '']; })};
  R.checks.log = lok ? 'CUMPLE' : 'NO CUMPLE';
  R.checks.fact = lok ? (nfe > 0 ? 'CUMPLE' : 'NO CUMPLE') : '';
  R.checks.reg = ok2 ? (gval >= best - 1e-6*(1+Math.abs(best)) ? 'CUMPLE' : 'NOTA: la regla práctica se queda corta') : '';
  R.chart = {type:'bar', cats: nm.slice(0, n), xl:'Proyecto', yl:'Q', series:[{name:'Elegido', vals: nm.slice(0, n).map(function(_, j){ return ok2 && xs[j] ? b[j] : null; })},
             {name:'No elegido', color:'#9a9a9a', vals: nm.slice(0, n).map(function(_, j){ return ok2 && !xs[j] ? b[j] : null; })}]};
  return R;
};
KER['PE-03'] = function(I){
  var NI = 8, NZ = 10, n = I.s.n, z = I.s.z, p = I.s.p, mc = String(I.s.modo).slice(0,5) === 'Cubri', i, j, s;
  var A = [], f = [], d = [];
  for (i=0;i<NI;i++){ A.push([]); for (j=0;j<NZ;j++) A[i].push(i < n && j < z ? I.g.a.cells[i][j] : 0); f.push(i < n ? I.g.a.extra[0][i] : 0); }
  for (j=0;j<NZ;j++) d.push(j < z ? I.g.dm.cells[0][j] : 0);
  var best = null, sb = 0, nfe = 0;
  for (s=0;s<(1<<NI);s++){ if (s >> n) continue; var cnt = 0, c = 0, nc = 0, dm = 0;
    for (i=0;i<NI;i++) if ((s>>i)&1){ cnt++; c += f[i]; }
    for (j=0;j<NZ;j++){ var cv = false; for (i=0;i<NI;i++) if (((s>>i)&1) && A[i][j] > 0) cv = true; if (cv){ if (j < z) nc++; dm += d[j]; } }
    var fe = mc ? nc === z : cnt <= p; if (!fe) continue; nfe++;
    var k1 = mc ? -c : dm, k2 = mc ? -cnt : -c;
    if (best === null || k1 > best[0] || (k1 === best[0] && k2 > best[1])){ best = [k1, k2]; sb = s; } }
  var y = []; for (i=0;i<NI;i++) y.push((sb>>i)&1);
  var covz = [], who = [], ncz = [], C = 0, Dc = 0, Dt = 0, zc = 0;
  for (i=0;i<NI;i++) C += y[i]*f[i];
  for (j=0;j<NZ;j++){ var w = 0, q = 0; for (i=0;i<NI;i++) if (y[i] && A[i][j] === 1){ if (!w) w = i+1; } for (i=0;i<NI;i++) q += y[i]*A[i][j];
    covz.push(q > 0 ? 1 : 0); who.push(w); ncz.push(q); Dt += d[j]; if (q > 0){ Dc += d[j]; if (j < z) zc++; } }
  var st = nfe === 0 ? 'INFACTIBLE: alguna zona no la cubre ningún sitio' : 'ÓPTIMO', ok = st === 'ÓPTIMO', nm = I.g.a.rn, zn = I.g.a.cn, R = {outs:{}, tabs:{}, checks:{}};
  R.outs.estado = st; R.outs.C = ok ? C : ''; R.outs.ns = ok ? y.reduce(function(a, b){ return a + b; }, 0) : ''; R.outs.zc = ok ? zc + ' de ' + z : '';
  R.outs.pd = ok && Dt > 0 ? 100*Dc/Dt : ''; R.outs.abiertos = ok ? nm.filter(function(_, i){ return y[i]; }).join(' · ') : '';
  var rows = zn.slice(0, z);
  R.tabs.zon = {rows: rows, data: rows.map(function(_, j){ return ok ? [covz[j] ? '● Sí' : 'No', who[j] ? nm[who[j]-1] : '—', ncz[j], d[j]] : ['', '', '', '']; })};
  var fact = true; for (j=0;j<z;j++){ var t = 0; for (i=0;i<NI;i++) t += A[i][j]; if (!(t > 0)) fact = false; }
  R.checks.fact = fact ? 'CUMPLE' : 'NO CUMPLE';
  R.checks.todo = ok ? (zc === z ? 'CUMPLE' : (mc ? 'NO CUMPLE' : 'NOTA: con p sitios quedan zonas sin cubrir')) : '';
  R.checks.dup = ok ? (ncz.filter(function(q){ return q > 1; }).length === 0 ? 'CUMPLE' : 'NOTA: hay zonas con respaldo de dos o más sitios') : '';
  R.chart = {type:'bar', cats: rows, xl:'Zona', yl:'Demanda', series:[{name:'Cubierta', vals: rows.map(function(_, j){ return ok && covz[j] ? d[j] : null; })},
             {name:'Sin cubrir', color:'#9a9a9a', vals: rows.map(function(_, j){ return ok && !covz[j] ? d[j] : null; })}]};
  return R;
};
KER['PE-04'] = function(I){
  var NA = 5, NU = 10, n = I.s.n, Rt = I.s.R, j, s, x;
  var rr = function(j, x){ return x === 0 ? 0 : (j < n && x <= Rt ? I.g.r.cells[j][x-1] : 0); };
  var F = [], Xs = [], fn = new Array(NU+1).fill(0);
  for (j=NA-1;j>=0;j--){ var fj = [], xj = [];
    for (s=0;s<=NU;s++){ if (j+1 > n){ fj.push(fn[s]); xj.push(0); continue; }
      var t = []; for (x=0;x<=s;x++) t.push(rr(j, x) + fn[s-x]);
      var v = Math.max.apply(null, t), xb = 0; for (x=0;x<=s;x++) if (t[x] >= v - 1e-9*(1+Math.abs(v))){ xb = x; break; }
      fj.push(v); xj.push(xb); }
    F[j] = fj; Xs[j] = xj; fn = fj; }
  var sres = [Rt], xo = [], rv = [];
  for (j=0;j<NA;j++){ var xx = j+1 > n ? 0 : Xs[j][sres[j]]; xo.push(xx); sres.push(sres[j] - xx); rv.push(j+1 > n ? 0 : rr(j, xx)); }
  var nm = I.g.r.rn, R = {outs:{}, tabs:{}, checks:{}};
  R.outs.B = F[0][Rt];
  R.outs.asig = nm.slice(0, n).map(function(nn, j){ return nn + ': ' + xo[j]; }).join('  ·  ');
  R.outs.sobra = sres[NA];
  var rows = nm.slice(0, n), acc = 0;
  R.tabs.asg = {rows: rows, data: rows.map(function(_, j){ acc += rv[j]; return [sres[j], xo[j], rv[j], acc]; })};
  R.tabs.dp = {rows: rows.map(function(nn, j){ return 'Etapa ' + (j+1) + ': ' + nn; }), cols: Array.from({length: Rt}, function(_, k){ return 's = ' + (k+1); }),
               data: rows.map(function(_, j){ var r = []; for (s=1;s<=Rt;s++) r.push(String(xlRound(F[j][s], 4)) + ' / ' + Xs[j][s]); return r; })};
  R.checks.suma = xo.reduce(function(a, b){ return a + b; }, 0) <= Rt ? 'CUMPLE' : 'NO CUMPLE';
  var dec = true; for (j=0;j<n;j++) for (x=1;x<NU;x++){ if (x >= Rt) continue; if (!(rr(j, x+1) - rr(j, x) <= rr(j, x) - rr(j, x-1) + 1e-9)) dec = false; }
  R.checks.dec = dec ? 'CUMPLE' : 'NOTA: hay rendimientos crecientes';
  R.chart = {type:'bar', cats: rows, xl:'Actividad', yl:'Unidades', series:[{name:'Unidades asignadas', vals: xo.slice(0, n)}]};
  return R;
};
KER['PE-05'] = function(I){
  var NY = 10, NK = 10, N = I.s.N, K = I.s.K, t0 = I.s.t0, P = I.s.P, a = 1/(1 + I.s.i/100), y, t;
  var cc = function(t){ return t < K && t < NK ? I.g.c.cells[0][t] : 0; }, vv = function(t){ return t === 0 ? 0 : (t <= K ? I.g.v.cells[0][t-1] : 0); };
  var fn = []; for (t=0;t<=NK;t++) fn.push(-vv(t));
  var F = [], D = [];
  for (y=NY-1;y>=0;y--){ var fy = [], dy = [];
    for (t=0;t<=NK;t++){ if (y+1 > N){ fy.push(fn[t]); dy.push(''); continue; }
      var kv = t < K ? cc(t) + a*(t < NK ? fn[t+1] : 0) : 1e30, rv = t === 0 ? 1e30 : P - vv(t) + cc(0) + a*fn[1];
      fy.push(Math.min(kv, rv)); dy.push(kv <= rv ? 'C' : 'R'); }
    F[y] = fy; D[y] = dy; fn = fy; }
  var age = [t0], dec = [], cost = [];
  for (y=0;y<NY;y++){ if (y+1 > N){ dec.push(''); cost.push(0); age.push(age[y]); continue; }
    var d = D[y][age[y]]; dec.push(d); cost.push(d === 'C' ? cc(age[y]) : P - vv(age[y]) + cc(0)); age.push(d === 'C' ? age[y] + 1 : 1); }
  var good = t0 <= K, R = {outs:{}, tabs:{}, checks:{}};
  R.outs.Z = good ? F[0][t0] : '';
  R.outs.plan = good ? dec.slice(0, N).map(function(d, y){ return 'Año ' + (y+1) + ': ' + d; }).join('  ·  ') : '';
  R.outs.nrep = good ? dec.filter(function(d){ return d === 'R'; }).length : '';
  R.outs.vend = good ? vv(Math.min(age[NY], NK)) : '';
  var rows = []; for (y=0;y<N;y++) rows.push('Año ' + (y+1));
  R.tabs.anual = {rows: rows, data: rows.map(function(_, y){ return good ? [age[y], dec[y] === 'C' ? 'Conservar' : '● Reemplazar', cost[y], Math.pow(a, y), cost[y]*Math.pow(a, y)] : ['', '', '', '', '']; })};
  R.tabs.dp = {rows: rows, cols: Array.from({length: K}, function(_, k){ return 't = ' + (k+1); }),
               data: rows.map(function(_, y){ var r = []; for (t=1;t<=K;t++) r.push(good ? String(xlRound(F[y][t], 0)) + ' / ' + D[y][t] : ''); return r; })};
  R.checks.edad = good ? 'CUMPLE' : 'NO CUMPLE';
  var cm = true, vm = vv(1) <= P; for (t=0;t<NK-1;t++){ if (t+1 < K && !(cc(t+1) >= cc(t))) cm = false; if (t+2 <= K && !(vv(t+2) <= vv(t+1))) vm = false; }
  R.checks.cmon = good ? (cm ? 'CUMPLE' : 'REVISAR') : ''; R.checks.vmon = good ? (vm ? 'CUMPLE' : 'REVISAR') : '';
  R.chart = {type:'bar', cats: rows, xl:'Año', yl:'Q', series:[{name:'Costo del año (Q)', vals: good ? cost.slice(0, N) : rows.map(function(){ return null; })}]};
  return R;
};

/* Núcleos de programación lineal */
function plRead(I){
  var n = I.s.n, m = I.s.m, c = [], A = [], b = [], t = [], j, i;
  for (j=0;j<n;j++) c.push(I.g.c.cells[0][j]);
  for (i=0;i<m;i++){ A.push(I.g.A.cells[i].slice(0, n)); t.push(I.g.A.extra[0][i]); b.push(I.g.A.extra[1][i]); }
  return {n:n, m:m, c:c, A:A, b:b, t:t, mx: I.s.sense !== 'Minimizar', vn: I.g.c.cn.slice(0, n), rn: I.g.A.rn.slice(0, m)};
}
KER['PL-02'] = function(I){
  var P = plRead(I), s = LP.solve(P.c, P.A, P.b, P.t, P.mx, {K:14, maxit:20});
  var st = {OPTIMO:'ÓPTIMO'}[s.status] || s.status, ok = st === 'ÓPTIMO', R = {outs:{}, tabs:{}, checks:{}};
  var S = LP.sens(s, P.A, P.b, P.n, P.m);
  R.outs.estado = st; R.outs.z = ok ? s.z : ''; R.outs.it = s.iters;
  var lhs = P.A.map(function(r){ return r.reduce(function(a, v, j){ return a + v*s.x[j]; }, 0); });
  R.tabs['var'] = {rows: P.vn, data: P.vn.map(function(_, j){ return ok ? [s.x[j], S.rc[j], P.c[j], S.incc[j], S.decc[j]] : ['', '', P.c[j], '', '']; })};
  R.tabs.res = {rows: P.rn, data: P.rn.map(function(_, i){ return ok ? [lhs[i], P.t[i], P.b[i], Math.abs(P.b[i]-lhs[i]), S.y[i], S.incb[i], S.decb[i]] : ['', P.t[i], P.b[i], '', '', '', '']; })};
  R.checks.fact = st === 'INFACTIBLE' ? 'NO CUMPLE' : (st === 'SIN CONVERGER' ? 'REVISAR' : 'CUMPLE');
  R.checks.acot = st === 'NO ACOTADO' ? 'NO CUMPLE' : (ok ? 'CUMPLE' : 'REVISAR');
  R.checks.multi = ok ? (S.multi > 0 ? 'NOTA: hay óptimos alternos' : 'CUMPLE') : '';
  R.checks.dege = ok ? (S.dege > 0 ? 'NOTA: solución degenerada' : 'CUMPLE') : '';
  R.checks.conv = st === 'SIN CONVERGER' ? 'REVISAR' : 'CUMPLE';
  R.chart = {type:'bar', cats: P.rn, xl:'Restricción', yl:'Cantidad', series:[{name:'Usado en el óptimo', vals: ok ? lhs : P.rn.map(function(){return null;})}, {name:'Lado derecho b_i', vals:P.b}]};
  R.extra = mxTableaux(s, P.vn);
  return R;
};
KER['PL-02'].heads = function(I){ return {A: I.g.c.cn}; };
/* PL-01 método gráfico */
KER['PL-01'] = function(I){
  var m = I.s.m, mxz = I.s.sense !== 'Minimizar', c = I.g.c.cells[0].slice(0,2), A = [], b = [], t = [], i, j, R = {outs:{}, tabs:{}, checks:{}};
  for (i=0;i<m;i++){ A.push(I.g.A.cells[i].slice(0,2)); t.push(I.g.A.extra[0][i]); b.push(I.g.A.extra[1][i]); }
  var rn = I.g.A.rn.slice(0, m), vn = I.g.c.cn.slice(0, 2);
  var s = LP.solve(c, A, b, t, mxz, {K:8, maxit:12}), st = {OPTIMO:'ÓPTIMO'}[s.status] || s.status, ok = st === 'ÓPTIMO';
  var L = [], E = 1e-7; for (i=0;i<5;i++) L.push(i < m ? [A[i][0], A[i][1], b[i], rn[i]] : null);
  L.push([1,0,0,'x₁ = 0']); L.push([0,1,0,'x₂ = 0']);
  var V = [];
  for (var p=0;p<7;p++) for (var q=p+1;q<7;q++){ if (!L[p] || !L[q]) continue;
    var D = L[p][0]*L[q][1] - L[p][1]*L[q][0]; if (Math.abs(D) <= E) continue;
    var x = (L[p][2]*L[q][1] - L[p][1]*L[q][2])/D, y = (L[p][0]*L[q][2] - L[p][2]*L[q][0])/D;
    if (x < -E || y < -E) continue; var f = true;
    for (i=0;i<m;i++){ var lhs = A[i][0]*x + A[i][1]*y, tol = 1e-6*(1+Math.abs(b[i]));
      if (t[i]==='≤' && lhs > b[i]+tol) f = false; if (t[i]==='≥' && lhs < b[i]-tol) f = false; if (t[i]==='=' && Math.abs(lhs-b[i]) > tol) f = false; }
    if (!f) continue;
    if (V.some(function(v){ return Math.abs(v[0]-x) < 1e-6 && Math.abs(v[1]-y) < 1e-6; })) continue;
    V.push([x, y, c[0]*x + c[1]*y, L[p][3] + ' ∩ ' + L[q][3]]); }
  V = V.slice(0, 10);
  var nopt = 0; V.forEach(function(v){ v.opt = ok && Math.abs(v[2]-s.z) <= 1e-6*(1+Math.abs(s.z)); if (v.opt) nopt++; });
  R.outs = {estado: st, z: ok ? s.z : '', x1: ok ? s.x[0] : '', x2: ok ? s.x[1] : '', nv: st === 'INFACTIBLE' ? 0 : V.length};
  R.tabs.vert = {rows: V.map(function(v, k){ return 'V'+(k+1)+':  '+v[3]; }), data: V.map(function(v){ return [v[0], v[1], v[2], v.opt ? '◆ ÓPTIMO' : '']; })};
  R.checks.fact = st === 'INFACTIBLE' ? 'NO CUMPLE' : 'CUMPLE';
  R.checks.acot = st === 'NO ACOTADO' ? 'NO CUMPLE' : (ok ? 'CUMPLE' : 'REVISAR');
  R.checks.alt = ok ? (nopt > 1 ? 'NOTA: ' + nopt + ' vértices dan el mismo Z*' : 'CUMPLE') : '';
  // gráfica
  var XM = 1, YM = 1; for (i=0;i<m;i++){ if (Math.abs(A[i][0]) > E) XM = Math.max(XM, b[i]/A[i][0]); if (Math.abs(A[i][1]) > E) YM = Math.max(YM, b[i]/A[i][1]); }
  V.forEach(function(v){ XM = Math.max(XM, v[0]); YM = Math.max(YM, v[1]); }); XM *= 1.15; YM *= 1.15;
  function clip(a1, a2, bb){ var cand = [], P = [];
    if (Math.abs(a2) > E){ cand.push([0, bb/a2]); cand.push([XM, (bb - a1*XM)/a2]); } else { cand.push(null); cand.push(null); }
    if (Math.abs(a1) > E){ cand.push([bb/a1, 0]); cand.push([(bb - a2*YM)/a1, YM]); } else { cand.push(null); cand.push(null); }
    cand.forEach(function(p){ if (p && p[0] >= -E && p[0] <= XM+E && p[1] >= -E && p[1] <= YM+E) P.push(p); });
    return P.length >= 2 ? [P[0], P[P.length-1]] : []; }
  var cx = 0, cy = 0; V.forEach(function(v){ cx += v[0]; cy += v[1]; }); if (V.length){ cx /= V.length; cy /= V.length; }
  var poly = V.map(function(v){ return [v[0], v[1], Math.atan2(v[0]-cx+1e-10, v[1]-cy)]; }).sort(function(a, b2){ return a[2]-b2[2]; }).map(function(v){ return [v[0], v[1]]; });
  var ser = [];
  if (st !== 'INFACTIBLE' && poly.length) ser.push({name:'Región factible', kind:'area', pts: poly, color:'#1b7aa0'});
  var lc = ['#111111','#555555','#0a6082','#8a8a8a','#333333'];
  for (i=0;i<m;i++) ser.push({name: rn[i], kind:'line', pts: clip(A[i][0], A[i][1], b[i]), color: lc[i]});
  if (ok){ ser.push({name:'Isoutilidad Z = Z*', kind:'line', dash:true, pts: clip(c[0], c[1], s.z), color:'#c62828'});
    ser.push({name:'Óptimo', kind:'pts', pts:[[s.x[0], s.x[1]]], color:'#1b7aa0', r:7, labels:['Z* = '+mxFmt(s.z,2)]}); }
  ser.push({name:'Vértices', kind:'pts', pts: V.map(function(v){ return [v[0], v[1]]; }), labels: V.map(function(v, k){ return 'V'+(k+1)+' · Z = '+mxFmt(v[2],2); }), color:'#fff', r:4});
  R.chart = {type:'xy', x0:0, y0:0, x1:XM, y1:YM, xl: vn[0] + ' (x₁)', yl: vn[1] + ' (x₂)', series: ser};
  return R;
};
/* PL-03 mezcla de producción */
KER['PL-03'] = function(I){
  var n = I.s.n, m = I.s.m, NP = 5, NR = 5, j, i, k;
  var pc = I.g.p.cells[0], rr = I.g.r.cells, av = I.g.r.extra[0], dmin = I.g.d.cells[0], dmax = I.g.d.cells[1];
  var c = [], A = [], b = [], t = [];
  for (j=0;j<NP;j++) c.push(j < n ? pc[j] : 0);
  for (i=0;i<NR;i++){ A.push([]); for (j=0;j<NP;j++) A[i].push(i < m && j < n ? rr[i][j] : 0); b.push(i < m ? av[i] : 0); t.push('≤'); }
  for (k=0;k<NP;k++){ var h = k < n && dmax[k] != null; A.push([]); for (j=0;j<NP;j++) A[A.length-1].push(j===k && h ? 1 : 0); b.push(h ? dmax[k] : 0); t.push('≤'); }
  for (k=0;k<NP;k++){ var h2 = k < n && dmin[k] != null; A.push([]); for (j=0;j<NP;j++) A[A.length-1].push(j===k && h2 ? 1 : 0); b.push(h2 ? dmin[k] : 0); t.push('≥'); }
  var s = LP.solve(c, A, b, t, true, {prune:true, K:20, maxit:30}), st = LP.status(s), ok = st === 'ÓPTIMO', y = LP.duals(s);
  var pn = I.g.p.cn.slice(0, n), rn = I.g.r.rn.slice(0, m), use = [], bott = 0, inc = 0;
  for (i=0;i<NR;i++){ var u = 0; for (j=0;j<NP;j++) u += A[i][j]*s.x[j]; use.push(u); if (i < m && ok && Math.abs(b[i]-u) <= 1e-6*(1+b[i])) bott++; }
  for (j=0;j<n;j++) if (dmin[j] != null && dmax[j] != null && dmin[j] > dmax[j]) inc++;
  var R = {outs:{estado:st, z: ok ? s.z : '', bott: ok ? bott : ''}, tabs:{}, checks:{}};
  R.tabs.plan = {rows: pn, data: pn.map(function(_, j){ return [ok ? s.x[j] : '', ok ? c[j]*s.x[j] : '', dmin[j]==null?'—':dmin[j], dmax[j]==null?'sin límite':dmax[j], ok ? (-s.d0[j]) : '']; })};
  R.tabs.rec = {rows: rn, data: rn.map(function(_, i){ return [ok ? use[i] : '', b[i], ok ? b[i]-use[i] : '', ok && b[i] > 0 ? 100*use[i]/b[i] : '', ok ? y[i] : '']; })};
  R.checks.fact = st === 'INFACTIBLE' ? 'NO CUMPLE' : (st === 'SIN CONVERGER' ? 'REVISAR' : 'CUMPLE');
  R.checks.conv = st === 'SIN CONVERGER' ? 'REVISAR' : 'CUMPLE';
  R.checks.dem = inc > 0 ? 'NO CUMPLE' : 'CUMPLE';
  R.checks.cuello = ok ? (bott > 0 ? 'NOTA: ' + bott + ' recurso(s) al 100 %' : 'CUMPLE') : '';
  R.chart = {type:'bar', cats: pn, xl:'Producto', yl:'Unidades', series:[{name:'Unidades a producir', vals: pn.map(function(_, j){ return ok ? s.x[j] : null; })}]};
  R.extra = mxTableaux(s, I.g.p.cn.slice(0, NP));
  return R;
};
KER['PL-03'].heads = function(I){ return {r: I.g.p.cn, d: I.g.p.cn}; };
/* PL-04 mezcla a mínimo costo */
KER['PL-04'] = function(I){
  var n = I.s.n, k = I.s.k, L = I.s.L, NI = 6, NN = 5, i, j;
  var cc = I.g.c.cells[0], a = I.g.a.cells, mn = I.g.a.extra[0], mx = I.g.a.extra[1], u = I.g.u.cells[0];
  var c = [], A = [], b = [], t = [];
  for (j=0;j<NI;j++) c.push(j < n ? cc[j] : 0);
  for (i=0;i<NN;i++){ var h = i < k && mn[i] != null; A.push([]); for (j=0;j<NI;j++) A[A.length-1].push(h && j < n ? a[i][j] : 0); b.push(h ? mn[i] : 0); t.push('≥'); }
  for (i=0;i<NN;i++){ var h2 = i < k && mx[i] != null; A.push([]); for (j=0;j<NI;j++) A[A.length-1].push(h2 && j < n ? a[i][j] : 0); b.push(h2 ? mx[i] : 0); t.push('≤'); }
  A.push([]); for (j=0;j<NI;j++) A[A.length-1].push(j < n ? 1 : 0); b.push(1); t.push('=');
  for (var j0=0;j0<NI;j0++){ var h3 = j0 < n && u[j0] != null; A.push([]); for (j=0;j<NI;j++) A[A.length-1].push(j===j0 && h3 ? 1 : 0); b.push(h3 ? u[j0]/100 : 0); t.push('≤'); }
  var s = LP.solve(c, A, b, t, false, {prune:true, K:20, maxit:30}), st = LP.status(s), ok = st === 'ÓPTIMO', y = LP.duals(s), z = s.z;
  var nm = I.g.c.cn.slice(0, n), rn = I.g.a.rn.slice(0, k), bad = 0, nos = 0, sum = 0;
  for (i=0;i<k;i++){ if (mn[i] != null && mx[i] != null && mn[i] > mx[i]) bad++; if (mn[i] == null && mx[i] == null) nos++; }
  for (j=0;j<NI;j++) sum += s.x[j];
  var R = {outs:{estado:st, ckg: ok ? z : '', clote: ok ? z*L : '', cqq: ok ? z*46 : ''}, tabs:{}, checks:{}};
  R.tabs.form = {rows:nm, data: nm.map(function(_, j){ return ok ? [100*s.x[j], L*s.x[j], L*s.x[j]*c[j], z > 0 ? 100*s.x[j]*c[j]/z : ''] : ['', '', '', '']; })};
  R.tabs.nut = {rows:rn, data: rn.map(function(_, i){ var ct = 0; for (j=0;j<n;j++) ct += a[i][j]*s.x[j];
    return [ok ? ct : '', mn[i]==null?'—':mn[i], mx[i]==null?'—':mx[i], ok && mn[i] != null ? y[i] : '']; })};
  R.checks.fact = st === 'INFACTIBLE' ? 'NO CUMPLE' : (st === 'SIN CONVERGER' ? 'REVISAR' : 'CUMPLE');
  R.checks.conv = st === 'SIN CONVERGER' ? 'REVISAR' : 'CUMPLE';
  R.checks.esp = bad > 0 ? 'NO CUMPLE' : (nos > 0 ? 'REVISAR' : 'CUMPLE');
  R.checks.suma = ok ? (Math.abs(sum-1) < 1e-6 ? 'CUMPLE' : 'NO CUMPLE') : '';
  R.chart = {type:'bar', cats:nm, xl:'Ingrediente', yl:'Porcentaje de la mezcla', series:[{name:'Inclusión (%)', vals: nm.map(function(_, j){ return ok ? 100*s.x[j] : null; })}]};
  R.extra = mxTableaux(s, I.g.c.cn);
  return R;
};
KER['PL-04'].heads = function(I){ return {a: I.g.c.cn, u: I.g.c.cn}; };
/* PL-05 planeación agregada */
KER['PL-05'] = function(I){
  var T = I.s.T, NT = 6, t, k, p = I.g.p.cells, nv = 4*NT, A = [], b = [], tp = [], sg = [];
  var D = [], KR = [], KE = [], KS = [];
  for (t=0;t<NT;t++){ D.push(t<T?p[0][t]:0); KR.push(t<T?p[1][t]:0); KE.push(t<T?p[2][t]:0); KS.push(t<T?p[3][t]:0); }
  var c = []; for (t=0;t<NT;t++) c.push(I.s.cR); for (t=0;t<NT;t++) c.push(I.s.cE); for (t=0;t<NT;t++) c.push(I.s.cS); for (t=0;t<NT;t++) c.push(I.s.h);
  for (t=0;t<NT;t++){ var rhs = t<T ? D[t] - (t===0 ? I.s.I0 : 0) : 0, s_ = rhs < 0 ? -1 : 1; sg.push(s_);
    var row = new Array(nv).fill(0); if (t<T){ row[t] = s_; row[NT+t] = s_; row[2*NT+t] = s_; row[3*NT+t] = -s_; if (t>0) row[3*NT+t-1] = s_; }
    A.push(row); b.push(s_*rhs); tp.push('='); }
  [KR, KE, KS].forEach(function(cap, q){ for (t=0;t<NT;t++){ var row = new Array(nv).fill(0); row[q*NT+t] = 1; A.push(row); b.push(cap[t]); tp.push('≤'); } });
  var rowF = new Array(nv).fill(0); for (t=0;t<NT;t++) rowF[3*NT+t] = (t+1===T) ? 1 : 0; A.push(rowF); b.push(I.s.If); tp.push('≥');
  var s = LP.solve(c, A, b, tp, false, {prune:true, K:35, maxit:50}), st = LP.status(s), ok = st === 'ÓPTIMO', y = LP.duals(s), x = s.x;
  var pn = I.g.p.cn.slice(0, T), sum = function(off){ var v = 0; for (t=0;t<NT;t++) v += x[off+t]; return v; };
  var capT = I.s.I0, demT = I.s.If; for (t=0;t<T;t++){ capT += KR[t]+KE[t]+KS[t]; demT += D[t]; }
  var R = {outs:{estado:st, z: ok ? s.z : '', ext: ok ? sum(NT) : '', maq: ok ? sum(2*NT) : '', inv: ok ? sum(3*NT)/T : ''}, tabs:{}, checks:{}};
  R.tabs.plan = {rows: pn, data: pn.map(function(_, t){ var ct = I.s.cR*x[t] + I.s.cE*x[NT+t] + I.s.cS*x[2*NT+t] + I.s.h*x[3*NT+t];
    return ok ? [D[t], x[t], x[NT+t], x[2*NT+t], x[3*NT+t], ct, sg[t]*y[t]] : [D[t], '', '', '', '', '', '']; })};
  R.checks.fact = st === 'INFACTIBLE' ? 'NO CUMPLE' : (st === 'SIN CONVERGER' ? 'REVISAR' : 'CUMPLE');
  R.checks.conv = st === 'SIN CONVERGER' ? 'REVISAR' : 'CUMPLE';
  R.checks.cap = capT >= demT ? 'CUMPLE' : 'NO CUMPLE';
  R.checks.ord = (I.s.cR <= I.s.cE && I.s.cE <= I.s.cS) ? 'CUMPLE' : 'REVISAR';
  var v = function(off){ return pn.map(function(_, t){ return ok ? x[off+t] : null; }); };
  R.chart = {type:'bar', cats: pn, xl:'Periodo', yl:'Unidades', series:[{name:'Tiempo normal', vals:v(0)}, {name:'Horas extra', vals:v(NT)}, {name:'Maquila', vals:v(2*NT)}, {name:'Inventario final', vals:v(3*NT), color:'#50b9e3'}]};
  var nm = []; ['R','E','S','I'].forEach(function(q){ for (t=0;t<NT;t++) nm.push(q+(t+1)); });
  R.extra = mxTableaux(s, nm, 6) + '<p class="chart-cap">Se muestran los primeros tableros; el resto está en la hoja «Simplex» del Excel.</p>';
  return R;
};

/* Núcleos de redes y proyectos */
function rdSvgNet(nn, names, arcs, und, hl, opt){ // arcs: [u,v,c,label?]; hl: set 'u-v' de arcos resaltados
  opt = opt || {}; var W = 640, H = 420, cx = W/2, cy = H/2, R = 160, P = [], i, s = '';
  for (i=0;i<nn;i++){ var a = -Math.PI/2 + 2*Math.PI*i/nn; P.push([cx + 1.45*R*Math.cos(a), cy + R*Math.sin(a)]); }
  s += '<svg viewBox="0 0 '+W+' '+H+'" class="net" style="width:100%;max-width:720px;background:#e4f6fd;border:1px solid #50b9e3;border-radius:10px">';
  s += '<defs><marker id="ar" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0L10,5L0,10z" fill="#555"/></marker>'
     + '<marker id="arg" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0L10,5L0,10z" fill="#1b7aa0"/></marker></defs>';
  arcs.forEach(function(A){ var u = A[0]-1, v = A[1]-1; if (u<0||v<0||u>=nn||v>=nn||u===v) return;
    var x1 = P[u][0], y1 = P[u][1], x2 = P[v][0], y2 = P[v][1], dx = x2-x1, dy = y2-y1, L = Math.sqrt(dx*dx+dy*dy), r = 17;
    var on = hl && (hl[A[0]+'-'+A[1]] || (und && hl[A[1]+'-'+A[0]]));
    s += '<line x1="'+(x1+dx/L*r)+'" y1="'+(y1+dy/L*r)+'" x2="'+(x2-dx/L*r)+'" y2="'+(y2-dy/L*r)+'" stroke="'+(on?'#1b7aa0':'#777')+'" stroke-width="'+(on?4:1.4)+'"'+(und?'':' marker-end="url(#'+(on?'arg':'ar')+')"')+'/>';
    var mx_ = (x1+x2)/2, my = (y1+y2)/2;
    s += '<rect x="'+(mx_-17)+'" y="'+(my-9)+'" width="34" height="16" rx="4" fill="#fff" stroke="'+(on?'#1b7aa0':'#ccc')+'"/><text x="'+mx_+'" y="'+(my+3)+'" font-size="10" text-anchor="middle" fill="#111">'+esc(A[3]!=null?A[3]:mxFmt(A[2],0))+'</text>'; });
  for (i=0;i<nn;i++){ var sp = opt.mark && opt.mark[i+1];
    s += '<circle cx="'+P[i][0]+'" cy="'+P[i][1]+'" r="16" fill="'+(sp?'#1b7aa0':'#111')+'" stroke="#50b9e3" stroke-width="2"/><text x="'+P[i][0]+'" y="'+(P[i][1]+4)+'" font-size="12" font-weight="700" text-anchor="middle" fill="#fff">'+(i+1)+'</text>';
    var lx = P[i][0] + (P[i][0] >= cx ? 22 : -22), anc = P[i][0] >= cx ? 'start' : 'end';
    s += '<text x="'+lx+'" y="'+(P[i][1]-12)+'" font-size="10.5" text-anchor="'+anc+'" fill="#333">'+esc(names[i]||'')+'</text>'; }
  return s + '</svg>';
}
KER['RD-01'] = function(I){
  var NN = 10, NA = 20, nn = I.s.nn, na = I.s.na, und = String(I.s.dir).slice(0,2) === 'No' ? 1 : 0, src = I.s.s, dst = I.s.t, BIG = 1e30, a, v, k;
  var fr = [], to = [], cc = [], use = [], nbad = 0, nneg = 0;
  for (a=0;a<NA;a++){ var act = a < na; fr.push(act ? I.g.arc.cells[a][0] : 0); to.push(act ? I.g.arc.cells[a][1] : 0); cc.push(act ? I.g.arc.extra[0][a] : 0);
    var okA = !act || (fr[a] >= 1 && fr[a] <= nn && to[a] >= 1 && to[a] <= nn && fr[a] !== to[a]); if (!okA) nbad++; use.push(act && okA); if (act && cc[a] < 0) nneg++; }
  var d = [], p = []; for (v=0;v<NN;v++){ d.push(v+1 === src ? 0 : BIG); p.push(0); }
  var hist = [d.slice()], chg = 0;
  for (k=0;k<NN;k++){
    var cf = [], cr = [];
    for (a=0;a<NA;a++){ var df = use[a] ? d[fr[a]-1] : BIG, dt = use[a] ? d[to[a]-1] : BIG;
      cf.push(use[a] && df < 1e29 ? df + cc[a] : BIG); cr.push(use[a] && und && dt < 1e29 ? dt + cc[a] : BIG); }
    var nd = [], np = [];
    for (v=0;v<NN;v++){ var best = BIG, key = 999;
      for (a=0;a<NA;a++){ if (to[a] === v+1) best = Math.min(best, cf[a]); if (fr[a] === v+1) best = Math.min(best, cr[a]); }
      for (a=0;a<NA;a++){ if (to[a] === v+1 && cf[a] <= best) key = Math.min(key, a+1); }
      if (key === 999) for (a=0;a<NA;a++){ if (fr[a] === v+1 && cr[a] <= best) key = Math.min(key, 100+a+1); }
      var nw = v+1 > nn ? BIG : Math.min(d[v], best);
      nd.push(nw); np.push(nw < d[v] ? (key < 100 ? fr[key-1] : to[key-101]) : p[v]); }
    if (k < NN-1){ d = nd; p = np; hist.push(d.slice()); }
    else for (v=0;v<NN;v++) if (nd[v] < d[v]) chg++;
  }
  var neg = chg > 0 ? 1 : 0, good = nbad === 0 && !neg && src <= nn && dst <= nn, nm = I.g.nd.rn;
  var seq = [], paths = [], narc = [];
  for (v=0;v<NN;v++){ var q = [v+1]; for (k=0;k<NN-1;k++){ var l = q[q.length-1]; q.push((l === 0 || l === src) ? 0 : p[l-1]); }
    var reach = v+1 <= nn && d[v] < 1e29, parts = [];
    for (k=NN-1;k>=0;k--) if (q[k] > 0) parts.push(nm[q[k]-1]);
    seq.push(q); paths.push(reach ? parts.join(' → ') : 'sin ruta'); narc.push(reach ? q.filter(function(x){ return x > 0; }).length - 1 : 0); }
  var dT = good ? d[dst-1] : '', reachT = good && dT < 1e29;
  var R = {outs:{}, tabs:{}, checks:{}};
  R.outs.estado = nbad > 0 ? 'ARCOS CON NODOS NO VÁLIDOS' : (neg ? 'CICLO DE COSTO NEGATIVO' : (!reachT ? 'EL DESTINO NO ES ALCANZABLE' : 'ÓPTIMO'));
  R.outs.dist = reachT ? dT : ''; R.outs.ruta = reachT ? paths[dst-1] : ''; R.outs.narc = reachT ? narc[dst-1] : '';
  var rows = nm.slice(0, nn);
  R.tabs.dnod = {rows: rows, cols:['Distancia mínima d(v)','Predecesor p(v)','Ruta desde el origen'], data: rows.map(function(_, v){ return good ? [d[v] < 1e29 ? d[v] : '∞', p[v] === 0 ? '—' : nm[Math.max(1, p[v])-1], paths[v]] : ['', '', '']; })};
  R.tabs.bf = {rows: rows, data: rows.map(function(_, v){ return hist.map(function(h){ return good ? (h[v] < 1e29 ? h[v] : '∞') : ''; }); })};
  R.checks.arcs = nbad === 0 ? 'CUMPLE' : 'NO CUMPLE';
  R.checks.od = (src <= nn && dst <= nn) ? 'CUMPLE' : 'NO CUMPLE';
  R.checks.neg = neg ? 'NO CUMPLE' : 'CUMPLE';
  R.checks.alc = good ? (reachT ? 'CUMPLE' : 'NO CUMPLE') : '';
  R.checks.cneg = nneg === 0 ? 'CUMPLE' : (und ? 'REVISAR' : 'NOTA: hay arcos con costo negativo');
  R.chart = {type:'bar', cats: rows, xl:'Nodo', yl:'km, Q o min', series:[{name:'Distancia mínima desde el origen', vals: rows.map(function(_, v){ return good && d[v] < 1e29 ? d[v] : null; })}]};
  var hl = {}, mark = {}; if (reachT){ var q2 = seq[dst-1]; for (k=0;k<NN-1;k++) if (q2[k+1] > 0){ hl[q2[k+1]+'-'+q2[k]] = 1; } mark[src] = 1; mark[dst] = 1; }
  var arcs = []; for (a=0;a<na;a++) arcs.push([fr[a], to[a], cc[a]]);
  R.extra = '<p class="chart-cap">Red capturada (nodos numerados); en celeste, la ruta más corta del origen al destino.</p>' + rdSvgNet(nn, nm, arcs, und, hl, {mark:mark});
  return R;
};
KER['RD-02'] = function(I){
  var NN = 10, NA = 20, nn = I.s.nn, na = I.s.na, s0 = I.s.s0, a, k, j, BIG = 1e30;
  var u = [], v = [], cc = [], ok = [], nbad = 0;
  for (a=0;a<NA;a++){ var act = a < na; u.push(act ? I.g.arc.cells[a][0] : 0); v.push(act ? I.g.arc.cells[a][1] : 0); cc.push(act ? I.g.arc.extra[0][a] : 0);
    var o = !act || (u[a] >= 1 && u[a] <= nn && v[a] >= 1 && v[a] <= nn && u[a] !== v[a]); ok.push(act && o); if (!o) nbad++; }
  var good = nbad === 0 && s0 <= nn, inT = []; for (j=0;j<NN;j++) inT.push(j+1 === s0 ? 1 : 0);
  var steps = [];
  for (k=0;k<NN-1;k++){
    var mn = BIG, e = 0, cand = [];
    for (a=0;a<NA;a++){ var c = ok[a] && (inT[u[a]-1] + inT[v[a]-1] === 1) ? cc[a] : BIG; cand.push(c); if (c < mn) mn = c; }
    if (mn < 1e29) for (a=0;a<NA;a++) if (cand[a] <= mn){ e = a+1; break; }
    var nw = 0, fr = 0, ce = 0;
    if (e){ var iu = inT[u[e-1]-1] === 1; nw = iu ? v[e-1] : u[e-1]; fr = iu ? u[e-1] : v[e-1]; ce = cc[e-1]; inT[nw-1] = 1; }
    steps.push([e, fr, nw, ce]); }
  var nsel = 0, tot = 0; for (k=0;k<NN-1;k++) if (k+1 < nn){ if (steps[k][0] > 0) nsel++; tot += steps[k][3]; }
  var conn = nsel === nn-1, nm = I.g.nd.rn, R = {outs:{}, tabs:{}, checks:{}};
  R.outs.estado = nbad > 0 ? 'ARISTAS CON NODOS NO VÁLIDOS' : (conn ? 'ÓPTIMO' : 'LA RED NO ES CONEXA');
  R.outs.L = good && conn ? tot : ''; R.outs.ne = good ? nsel : '';
  var rows = [], data = [], acc = 0;
  for (k=0;k<nn-1;k++){ rows.push('Paso ' + (k+1)); acc += steps[k][3];
    data.push(good && steps[k][0] > 0 ? [nm[steps[k][1]-1], nm[steps[k][2]-1], steps[k][3], acc] : ['', '', '', '']); }
  R.tabs.tree = {rows:rows, data:data};
  R.checks.arcs = nbad === 0 ? 'CUMPLE' : 'NO CUMPLE';
  R.checks.conn = good ? (conn ? 'CUMPLE' : 'NO CUMPLE') : '';
  R.chart = {type:'bar', cats: rows, xl:'Paso de Prim', yl:'m, km o Q', series:[{name:'Longitud o costo de la arista', vals: rows.map(function(_, k){ return good && steps[k][0] > 0 ? steps[k][3] : null; })}]};
  var hl = {}; steps.forEach(function(s, k){ if (s[0] && k+1 < nn){ hl[u[s[0]-1]+'-'+v[s[0]-1]] = 1; } });
  var arcs = []; for (a=0;a<na;a++) arcs.push([u[a], v[a], cc[a]]);
  var mark = {}; mark[s0] = 1;
  R.extra = '<p class="chart-cap">Red capturada; en celeste, las aristas del árbol de expansión mínima (nodo inicial resaltado).</p>' + rdSvgNet(nn, nm, arcs, 1, hl, {mark:mark});
  return R;
};
KER['RD-03'] = function(I){
  var NN = 10, NA = 20, NAUG = 16, nn = I.s.nn, na = I.s.na, src = I.s.s, dst = I.s.t, a, v, k, eps = 1e-9;
  var fr = [], to = [], cap = [], use = [], nbad = 0;
  for (a=0;a<NA;a++){ var act = a < na; fr.push(act ? I.g.arc.cells[a][0] : 0); to.push(act ? I.g.arc.cells[a][1] : 0);
    var o = !act || (fr[a] >= 1 && fr[a] <= nn && to[a] >= 1 && to[a] <= nn && fr[a] !== to[a]); if (!o) nbad++; use.push(act && o); cap.push(act && o ? I.g.arc.extra[0][a] : 0); }
  var good = nbad === 0 && src <= nn && dst <= nn && src !== dst, nm = I.g.nd.rn;
  var f = new Array(NA).fill(0), augs = [];
  function bfs(){ var reach = [], pred = []; for (v=0;v<NN;v++){ reach.push(v+1 === src ? 1 : 0); pred.push(0); }
    for (var L=0;L<NN-1;L++){ var nr = reach.slice(), np = pred.slice();
      for (v=0;v<NN;v++){ if (reach[v]) continue; var key = 999;
        for (a=0;a<NA;a++){ if (to[a] === v+1 && use[a] && cap[a]-f[a] > eps && reach[Math.max(1, fr[a])-1] === 1) key = Math.min(key, a+1);
          if (fr[a] === v+1 && use[a] && f[a] > eps && reach[Math.max(1, to[a])-1] === 1) key = Math.min(key, 101+a); }
        if (key < 999 && v+1 <= nn){ nr[v] = 1; np[v] = key; } }
      reach = nr; pred = np; }
    return {reach:reach, pred:pred}; }
  for (k=0;k<NAUG;k++){ var B = bfs(), found = good && B.reach[dst-1] === 1;
    if (!found){ augs.push(null); continue; }
    var nodes = [dst], keys = [], n0 = dst;
    while (n0 !== src && n0 !== 0){ var kk = B.pred[n0-1]; keys.push(kk); n0 = kk === 0 ? 0 : (kk < 100 ? fr[kk-1] : to[kk-101]); nodes.push(n0); }
    var delta = Math.min.apply(null, keys.map(function(kk){ return kk < 100 ? cap[kk-1]-f[kk-1] : f[kk-101]; }));
    keys.forEach(function(kk){ if (kk < 100) f[kk-1] += delta; else f[kk-101] -= delta; });
    augs.push([nodes.slice().reverse().map(function(x){ return nm[x-1]; }).join(' → '), delta]); }
  var B2 = bfs(), more = good && B2.reach[dst-1] === 1, F = 0, cut = 0, inS = [];
  for (a=0;a<NA;a++){ if (fr[a] === src) F += f[a]; if (to[a] === src) F -= f[a];
    var c = fr[a] > 0 && to[a] > 0 && B2.reach[Math.max(1, fr[a])-1] === 1 && B2.reach[Math.max(1, to[a])-1] === 0; inS.push(c); if (c) cut += cap[a]; }
  var st = !good ? '' : (more ? 'SIN CONVERGER' : 'ÓPTIMO'), ok = st === 'ÓPTIMO', R = {outs:{}, tabs:{}, checks:{}};
  R.outs.estado = nbad > 0 ? 'ARCOS CON NODOS NO VÁLIDOS' : (src === dst ? 'FUENTE Y DESTINO IGUALES' : st);
  R.outs.F = ok ? F : ''; R.outs.cut = ok ? cut : ''; R.outs.naug = ok ? augs.filter(function(x){ return x; }).length : '';
  var side = []; for (v=0;v<nn;v++) if (B2.reach[v]) side.push(nm[v]); R.outs.lado = ok ? side.join(' · ') : '';
  var rows = []; for (a=0;a<na;a++) rows.push('Arco ' + (a+1) + ': ' + (use[a] ? nm[fr[a]-1] + ' → ' + nm[to[a]-1] : ''));
  R.tabs.flujo = {rows: rows, data: rows.map(function(_, a){ return ok ? [f[a], cap[a], cap[a] > 0 ? 100*f[a]/cap[a] : '', inS[a] ? 'Saturado · corte mínimo' : (f[a] >= cap[a]-eps ? 'Saturado' : 'Con holgura')] : ['', '', '', '']; })};
  var ar = [], ad = [], acc = 0; augs.forEach(function(x, k){ if (!x) return; acc += x[1]; ar.push(String(k+1)); ad.push(ok ? [x[0], x[1], acc] : ['', '', '']); });
  R.tabs.aug = {rows: ar, data: ad};
  R.checks.arcs = nbad === 0 ? 'CUMPLE' : 'NO CUMPLE';
  R.checks.conv = good ? (more ? 'REVISAR' : 'CUMPLE') : '';
  R.checks.mfmc = ok ? (Math.abs(F - cut) <= 1e-6*(1+F) ? 'CUMPLE' : 'NO CUMPLE') : '';
  var cons = 0; for (v=1;v<=nn;v++){ if (v === src || v === dst) continue; var bal = 0; for (a=0;a<NA;a++){ if (to[a] === v) bal += f[a]; if (fr[a] === v) bal -= f[a]; } cons += Math.abs(bal); }
  R.checks.cons = ok ? (cons <= 1e-6 ? 'CUMPLE' : 'NO CUMPLE') : '';
  var cats = []; for (a=0;a<na;a++) cats.push('A' + (a+1));
  R.chart = {type:'bar', cats: cats, xl:'Arco', yl:'unidades/h', series:[{name:'Flujo f_a', vals: cats.map(function(_, a){ return ok ? f[a] : null; })}, {name:'Capacidad u_a', vals: cats.map(function(_, a){ return ok ? cap[a] : null; })}]};
  var hl = {}, arcs = [], mark = {}; mark[src] = 1; mark[dst] = 1;
  for (a=0;a<na;a++){ arcs.push([fr[a], to[a], cap[a], ok ? mxFmt(f[a], 0) + '/' + mxFmt(cap[a], 0) : mxFmt(cap[a], 0)]); if (ok && inS[a]) hl[fr[a]+'-'+to[a]] = 1; }
  R.extra = '<p class="chart-cap">Red con flujo/capacidad en cada arco; en celeste, los arcos del corte mínimo (el cuello de botella).</p>' + rdSvgNet(nn, nm, arcs, 0, hl, {mark:mark});
  return R;
};
function rdCpm(I, dur){
  var NT = 15, na = I.s.na, i, j, k, eps = 1e-6, P = [[], [], []], nbad = 0;
  for (k=0;k<3;k++) for (i=0;i<NT;i++){ var v = i < na ? I.g.act.extra[k][i] : 0; P[k].push(v == null ? 0 : v); }
  for (i=0;i<na;i++) for (k=0;k<3;k++){ var p = P[k][i]; if (!(p === 0 || (p >= 1 && p < i+1 && p === Math.floor(p)))){ nbad++; break; } }
  var good = nbad === 0, ES = [], EF = [];
  for (i=0;i<NT;i++){ var es = 0; if (i < na) for (k=0;k<3;k++){ var q = P[k][i]; if (q >= 1 && q < i+1) es = Math.max(es, EF[q-1]); }
    ES.push(i < na ? es : 0); EF.push(ES[i] + (i < na ? dur[i] : 0)); }
  var T = 0; for (i=0;i<na;i++) T = Math.max(T, EF[i]);
  var succ = function(j, i){ return j < na && (P[0][j] === i+1 || P[1][j] === i+1 || P[2][j] === i+1); };
  var LS = new Array(NT), LF = new Array(NT), FF = new Array(NT);
  for (i=NT-1;i>=0;i--){ var lf = T, mes = T; for (j=i+1;j<NT;j++) if (succ(j, i)){ lf = Math.min(lf, LS[j]); mes = Math.min(mes, ES[j]); }
    LF[i] = lf; LS[i] = lf - (i < na ? dur[i] : 0); FF[i] = mes - EF[i]; }
  var TF = [], crit = []; for (i=0;i<NT;i++){ TF.push(LS[i] - ES[i]); crit.push(i < na && Math.abs(TF[i]) <= eps ? 1 : 0); }
  var cur = [99]; for (i=0;i<NT;i++) if (crit[i] && Math.abs(EF[i] - T) <= eps){ cur = [i+1]; break; }
  for (var q=0;q<NT-1;q++){ var c = cur[cur.length-1], nx = 99;
    if (c !== 99 && c !== 0) for (k=0;k<3;k++){ var pp = P[k][c-1]; if (pp > 0 && crit[Math.max(1, pp)-1] === 1 && Math.abs(EF[Math.max(1, pp)-1] - ES[c-1]) <= eps) nx = Math.min(nx, pp); }
    cur.push(nx); }
  var nm = I.g.act.rn, path = cur.filter(function(x){ return x < 99; }).reverse(), on = new Array(NT).fill(0);
  path.forEach(function(x){ on[x-1] = 1; });
  var ncrit = crit.reduce(function(a, b){ return a + b; }, 0);
  return {na:na, P:P, nbad:nbad, good:good, ES:ES, EF:EF, LS:LS, LF:LF, TF:TF, FF:FF, crit:crit, T:T, path:path, on:on, ncrit:ncrit,
          route: path.map(function(x){ return nm[x-1]; }).join(' → ')};
}
function rdCpmOut(I, dur, S, R, pert){
  var na = S.na, nm = I.g.act.rn, rows = [];
  for (var i=0;i<na;i++) rows.push((i+1) + '. ' + nm[i]);
  R.outs.T = S.good ? S.T : ''; R.outs.ruta = S.good ? S.route : ''; R.outs.ncrit = S.good ? S.ncrit : '';
  R.tabs.cpm = {rows: rows, data: rows.map(function(_, i){ return S.good ? [dur[i], S.ES[i], S.EF[i], S.LS[i], S.LF[i], S.TF[i], S.FF[i], S.crit[i] ? '● Crítica' : ''] : ['', '', '', '', '', '', '', '']; })};
  R.checks.pred = S.nbad === 0 ? 'CUMPLE' : 'NO CUMPLE';
  var sp = 0; S.path.forEach(function(x){ sp += S.EF[x-1] - S.ES[x-1]; });
  R.checks.path = S.good ? (Math.abs(sp - S.T) <= 1e-6 ? 'CUMPLE' : 'REVISAR') : '';
  R.checks.par = S.good ? (S.ncrit === S.path.length ? 'CUMPLE' : 'NOTA: hay más de una ruta crítica') : '';
  R.chart = {type:'gantt', cats: nm.slice(0, na), xl:'Tiempo (días)', start: nm.slice(0, na).map(function(_, i){ return S.good ? S.ES[i] : null; }),
             dur: dur.slice(0, na), crit: S.crit.slice(0, na), slack: S.TF.slice(0, na)};
}
KER['RD-04'] = function(I){
  var dur = []; for (var i=0;i<15;i++) dur.push(i < I.s.na ? I.g.act.cells[i][0] : 0);
  var S = rdCpm(I, dur), R = {outs:{}, tabs:{}, checks:{}}; rdCpmOut(I, dur, S, R, false); return R;
};
function normCdf(z){ // Φ(z), serie de Marsaglia (2004): Φ = 0.5 + φ(z)·(z + z³/3 + z⁵/15 + …); error < 1e-15
  if (z < -8.5) return 0; if (z > 8.5) return 1;
  var sum = z, term = z, k = 1; while (Math.abs(term) > 1e-17*Math.abs(sum) && k < 500){ term *= z*z/(2*k + 1); sum += term; k++; }
  return 0.5 + sum*Math.exp(-0.5*z*z - 0.91893853320467274178);
}
KER['RD-05'] = function(I){
  var NT = 15, na = I.s.na, i, dur = [], vr = [], nord = 0, A = I.g.act.cells;
  for (i=0;i<NT;i++){ var a = i < na ? A[i][0] : 0, m = i < na ? A[i][1] : 0, b = i < na ? A[i][2] : 0;
    dur.push((a + 4*m + b)/6); vr.push(Math.pow((b - a)/6, 2)); if (i < na && (a > m || m > b)) nord++; }
  var S = rdCpm(I, dur), R = {outs:{}, tabs:{}, checks:{}}; rdCpmOut(I, dur, S, R, true);
  var vT = 0; S.path.forEach(function(x){ vT += vr[x-1]; }); var sT = Math.sqrt(vT), T0 = I.s.T0;
  var Z = sT > 0 ? (T0 - S.T)/sT : '', P = sT > 0 ? normCdf(Z) : (T0 >= S.T ? 1 : 0);
  R.outs.sT = S.good ? sT : ''; R.outs.Z = S.good && sT > 0 ? Z : ''; R.outs.P = S.good ? 100*P : '';
  R.outs.T90 = S.good ? S.T + 1.2816*sT : ''; R.outs.T95 = S.good ? S.T + 1.6449*sT : '';
  var nm = I.g.act.rn, rows = []; for (i=0;i<na;i++) rows.push((i+1) + '. ' + nm[i]);
  R.tabs.pert = {rows: rows, data: rows.map(function(_, i){ return S.good ? [A[i][0], A[i][1], A[i][2], dur[i], vr[i], Math.sqrt(vr[i]), S.on[i] ? '● Sí' : ''] : ['', '', '', '', '', '', '']; })};
  R.checks.abm = nord === 0 ? 'CUMPLE' : 'NO CUMPLE';
  R.checks.plazo = S.good ? (P >= 0.9 ? 'CUMPLE' : (P >= 0.5 ? 'REVISAR' : 'NO CUMPLE')) : '';
  return R;
};

// Simulación (SI-01 a SI-04): mismo generador de Park y Miller que las hojas de Excel
function siR0(v){ var a = Math.round(Math.abs(v)); return v < 0 ? -a : a; }
function siStream(seed, n){ var M = 2147483647, x = Math.max(1, Math.min(M-1, siR0(seed))), out = [];
  for (var k=0;k<n;k++){ x = 16807*x - M*Math.floor(16807*x/M); out.push(x/M); } return out; }
function siZinv(p){ var q = p < 0.5 ? p : 1 - p, t = Math.sqrt(-2*Math.log(q));
  var z0 = t - (2.515517 + 0.802853*t + 0.010328*t*t)/(1 + 1.432788*t + 0.189269*t*t + 0.001308*t*t*t); return p < 0.5 ? -z0 : z0; }
KER['SI-01'] = function(I){
  var S = I.s, n = S.n, k = S.k, R = {outs:{}, tabs:{}, checks:{}}, i, j;
  var ok = S.b > S.a; R.checks.ab = ok ? 'CUMPLE' : 'NO CUMPLE';
  if (!ok){ R.outs = {chi:'', crit:'', mean:'', 'var':'', zm:''}; R.tabs.gen = {rows:[], data:[]}; R.tabs.frec = {rows:[], data:[]}; R.checks.chi = ''; R.checks.media = ''; R.checks.ej = ''; return R; }
  var M = 2147483647, x = Math.max(1, Math.min(M-1, siR0(S.seed))), X = [], U = [];
  for (i=0;i<500;i++){ x = 16807*x - M*Math.floor(16807*x/M); X.push(x); U.push(x/M); }
  var O = []; for (j=0;j<20;j++) O.push(0);
  var sum = 0, sq = 0; for (i=0;i<n;i++){ var c = Math.min(k, Math.floor(U[i]*k) + 1); O[c-1]++; sum += U[i]; sq += U[i]*U[i]; }
  var E = n/k, chi = 0, ch = []; for (j=0;j<k;j++){ ch.push(Math.pow(O[j]-E, 2)/E); chi += ch[j]; }
  var df = k - 1, z1 = siZinv(1 - S.alfa/100), crit = df*Math.pow(1 - 2/(9*df) + z1*Math.sqrt(2/(9*df)), 3);
  var mean = sum/n, vr = sq/n - mean*mean, zm = (mean - 0.5)/Math.sqrt(1/(12*n)), z2 = siZinv(1 - S.alfa/200);
  R.outs = {chi: chi, crit: crit, mean: mean, 'var': vr, zm: zm};
  var gr = []; for (i=0;i<15;i++) gr.push('k = ' + (i+1));
  R.tabs.gen = {rows: gr, data: gr.map(function(_, i){ return [X[i], U[i], -S.be*Math.log(1 - U[i]), S.a + (S.b - S.a)*U[i], S.mu + S.sd*Math.sqrt(-2*Math.log(U[2*i]))*Math.cos(2*Math.PI*U[2*i+1])]; })};
  var fr = []; for (j=0;j<k;j++) fr.push('Clase ' + (j+1));
  R.tabs.frec = {rows: fr, data: fr.map(function(_, j){ return [j/k, (j+1)/k, O[j], E, ch[j]]; })};
  R.checks.chi = chi <= crit ? 'CUMPLE' : 'NO CUMPLE'; R.checks.media = Math.abs(zm) <= z2 ? 'CUMPLE' : 'NO CUMPLE'; R.checks.ej = E >= 5 ? 'CUMPLE' : 'REVISAR';
  R.chart = {type:'bar', cats: fr.map(function(_, j){ return String(j+1); }), xl:'Clase', yl:'Cantidad de números', series:[{name:'Observados O_j', vals: O.slice(0, k)}, {name:'Esperados E_j', vals: fr.map(function(){ return E; })}]};
  return R;
};
KER['SI-02'] = function(I){
  var S = I.s, ND = 60, u = siStream(S.seed, 2*ND), R = {outs:{}, tabs:{}, checks:{}}, t;
  var inv = S.I0, due = 0, rows = [], data = [], sD = 0, sV = 0, sP = 0, sI = 0, no = 0, df = 0, sR = 0, fin = [];
  for (t=1;t<=ND;t++){
    var z = S.mu + S.sd*Math.sqrt(-2*Math.log(u[2*t-2]))*Math.cos(2*Math.PI*u[2*t-1]), d = Math.max(0, siR0(z));
    var rc = due === t ? S.Q : 0, ii = inv + rc, v = Math.min(ii, d), p = d - v, iff = ii - v, pend = due > t ? 1 : 0, ps = iff + pend*S.Q;
    var o = (ps <= S.R && pend === 0) ? 1 : 0; due = o ? t + S.L : (due > t ? due : 0); inv = iff;
    sD += d; sV += v; sP += p; sI += iff; no += o; sR += rc; if (p > 0) df++; fin.push(iff);
    rows.push('Día ' + t); data.push([d, ii, v, p, iff, ps, o ? 'Sí' : '', o ? due : '']);
  }
  var Ch = S.h*sI, Co = S.S*no, Cp = S.p*sP;
  R.outs = {CT: Ch + Co + Cp, Cd: (Ch + Co + Cp)/ND, Ch: Ch, Co: Co, Cp: Cp, fr: sD > 0 ? 100*sV/sD : 100, Im: sI/ND, np: no, df: df};
  R.tabs.sim = {rows: rows, data: data};
  R.checks.ns = sV >= 0.98*sD ? 'CUMPLE' : (sV >= 0.95*sD ? 'REVISAR' : 'NO CUMPLE');
  R.checks.bal = S.I0 + sR - sV === inv ? 'CUMPLE' : 'NO CUMPLE';
  R.checks.rq = S.R < S.Q + S.mu*S.L ? 'CUMPLE' : 'REVISAR';
  R.checks.rep = 'NOTA: repita con varias semillas y promedie (SI-05 dice cuántas réplicas)';
  var pts = fin.map(function(v, i){ return [i+1, v]; });
  R.chart = {type:'xy', x0:0, y0:0, xl:'Día', yl:'Unidades', series:[{name:'Inventario final', pts: pts, kind:'line', color:'#1b7aa0'}, {name:'', pts: pts, kind:'pts', r:3, color:'#1b7aa0'},
    {name:'Punto de reorden R', pts:[[1, S.R], [ND, S.R]], kind:'line', color:'#c62828', dash:true}]};
  return R;
};
KER['SI-03'] = function(I){
  var S = I.s, NC = 100, u = siStream(S.seed, 3*NC), R = {outs:{}, tabs:{}, checks:{}}, i;
  var k = ['Exponencial', 'Normal', 'Uniforme', 'Constante'].indexOf(S.dist) + 1, sg = [S.ts, S.sds, S.sds, 0][k-1];
  var t = 0, f = 0, sW = 0, sS = 0, nw = 0, mxw = -1e300, rows = [], data = [], W = [];
  for (i=0;i<NC;i++){
    var u1 = u[3*i], u2 = u[3*i+1], u3 = u[3*i+2];
    t += -S.beta*Math.log(1 - u1);
    var sv = [-S.ts*Math.log(1 - u2), Math.max(0, S.ts + S.sds*Math.sqrt(-2*Math.log(u2))*Math.cos(2*Math.PI*u3)), S.ts + Math.sqrt(3)*S.sds*(2*u2 - 1), S.ts][k-1];
    var st = Math.max(t, f), wq = st - t; f = st + sv;
    sW += wq; sS += sv; if (wq > 1e-7) nw++; mxw = Math.max(mxw, wq); W.push(wq);
    if (i < 25){ rows.push('Cliente ' + (i+1)); data.push([t, sv, st, f, wq]); }
  }
  var rho = S.ts/S.beta, wth = rho < 1 ? (1/S.beta)*(sg*sg + S.ts*S.ts)/(2*(1 - rho)) : '';
  R.outs = {Wq: sW/NC, W: (sW + sS)/NC, Wth: wth, pw: 100*nw/NC, mx: mxw, u: 100*sS/f, Lq: sW/f, fin: f};
  R.tabs.sim = {rows: rows, data: data};
  R.checks.est = rho < 1 ? 'CUMPLE' : 'NO CUMPLE';
  R.checks.teo = rho < 1 ? (Math.abs(sW/NC - wth) <= 0.35*wth + 0.05*S.ts ? 'CUMPLE' : 'NOTA: 100 clientes es una muestra corta; aumente réplicas (SI-05)') : '';
  R.checks.neg = (k !== 3 || S.sds <= S.ts/Math.sqrt(3)) ? 'CUMPLE' : 'NO CUMPLE';
  var pts = W.map(function(w, i){ return [i+1, w]; }), ser = [{name:'Espera de cada cliente', pts: pts, kind:'line', color:'#1b7aa0', w:1.4}, {name:'', pts: pts, kind:'pts', r:2.5, color:'#1b7aa0'}];
  if (rho < 1) ser.push({name:'Teoría M/G/1', pts:[[1, wth], [NC, wth]], kind:'line', color:'#c62828', dash:true});
  R.chart = {type:'xy', x0:0, y0:0, xl:'Cliente', yl:'Espera en fila (min)', series: ser};
  return R;
};
function siPct(a, p){ var s = a.slice().sort(function(x, y){ return x - y; }), h = (s.length - 1)*p, l = Math.floor(h); return l + 1 < s.length ? s[l] + (h - l)*(s[l+1] - s[l]) : s[l]; }
KER['SI-04'] = function(I){
  var S = I.s, NI = 500, NB = 12, R = {outs:{}, tabs:{}, checks:{}}, i, j;
  var ok = S.cmax >= S.cmin && S.fb > S.fa && S.fm >= S.fa && S.fm <= S.fb;
  R.checks.dat = ok ? 'CUMPLE' : 'NO CUMPLE';
  if (!ok){ R.outs = {mean:'', sd:'', pl:'', p5:'', p95:'', ic1:'', ic2:'', det:''}; R.tabs.hist = {rows:[], data:[]}; R.checks.perd = ''; R.checks.prec = ''; return R; }
  var u = siStream(S.seed, 4*NI), fc = (S.fm - S.fa)/(S.fb - S.fa), U = [];
  for (i=0;i<NI;i++){ var u1 = u[4*i], u2 = u[4*i+1], u3 = u[4*i+2], u4 = u[4*i+3];
    var d = Math.max(0, S.muD + S.sdD*Math.sqrt(-2*Math.log(u1))*Math.cos(2*Math.PI*u2)), c = S.cmin + (S.cmax - S.cmin)*u3;
    var F = u4 <= fc ? S.fa + Math.sqrt(u4*(S.fb - S.fa)*(S.fm - S.fa)) : S.fb - Math.sqrt((1 - u4)*(S.fb - S.fa)*(S.fb - S.fm));
    U.push((S.p - c)*d - F); }
  var mean = U.reduce(function(a, b){ return a + b; }, 0)/NI, sd = Math.sqrt(U.reduce(function(a, b){ return a + (b - mean)*(b - mean); }, 0)/(NI - 1));
  var pl = U.filter(function(x){ return x < 0; }).length/NI, mn = Math.min.apply(null, U), mx = Math.max.apply(null, U), w = mx > mn ? (mx - mn)/NB : 1;
  var det = (S.p - (S.cmin + S.cmax)/2)*S.muD - (S.fa + S.fm + S.fb)/3;
  R.outs = {mean: mean, sd: sd, pl: 100*pl, p5: siPct(U, 0.05), p95: siPct(U, 0.95), ic1: mean - 1.96*sd/Math.sqrt(NI), ic2: mean + 1.96*sd/Math.sqrt(NI), det: det};
  var rows = [], data = [], cats = [], cnts = [];
  for (j=0;j<NB;j++){ var lo = mn + j*w, hi = lo + w, cnt = U.filter(function(x){ return j < NB - 1 ? (x >= lo && x < hi) : x >= lo; }).length;
    rows.push('Clase ' + (j+1)); data.push([lo, hi, cnt, 100*cnt/NI]); cats.push(Math.round(lo + w/2).toLocaleString('en-US')); cnts.push(cnt); }
  R.tabs.hist = {rows: rows, data: data};
  R.checks.perd = pl <= 0.05 ? 'CUMPLE' : (pl <= 0.2 ? 'REVISAR' : 'NO CUMPLE');
  R.checks.prec = 1.96*sd/Math.sqrt(NI) <= 0.05*Math.abs(mean) ? 'CUMPLE' : 'NOTA: use más iteraciones o réplicas (SI-05)';
  R.chart = {type:'bar', cats: cats, xl:'Utilidad (marca de clase, Q)', yl:'Iteraciones', series:[{name:'Iteraciones', vals: cnts, color:'#1b7aa0'}]};
  return R;
};

/* Núcleos de transporte y asignación */
function taNum0(v){ var s = String(Math.round(Math.abs(v))).replace(/\B(?=(\d{3})+(?!\d))/g, ','); return (v < -0.5 ? '-' : '') + s; }
function taRead(I, E){
  var m = I.s.m, n = I.s.n, i, j, C = [], a = [], b = [], ra = [], ca = [], S = 0, D = 0;
  for (i=0;i<E;i++){ C.push([]); for (j=0;j<E;j++) C[i].push(i<m && j<n ? +I.g.c.cells[i][j] : 0); }
  for (i=0;i<E;i++){ a.push(i<m ? +I.g.c.extra[0][i] : 0); ra.push(i<m ? 1 : 0); S += a[i]; }
  for (j=0;j<E;j++){ b.push(j<n ? +I.g.d.cells[0][j] : 0); ca.push(j<n ? 1 : 0); D += b[j]; }
  if (S > D){ b[n] = S - D; ca[n] = 1; } if (D > S){ a[m] = D - S; ra[m] = 1; }
  var rn = [], cn = []; for (i=0;i<E;i++) rn.push(i<m ? I.g.c.rn[i] : 'Ficticio'); for (j=0;j<E;j++) cn.push(j<n ? I.g.c.cn[j] : 'Ficticio');
  return {m:m, n:n, C:C, a:a, b:b, ra:ra, ca:ca, S:S, D:D, rn:rn, cn:cn};
}
function taInit(P, kind, E){
  var rs = P.a.slice(), rd = P.b.slice(), ar = P.ra.slice(), ac = P.ca.slice(), BIG = 1e30, i, j;
  var X = [], B = []; for (i=0;i<E;i++){ X.push(new Array(E).fill(0)); B.push(new Array(E).fill(0)); }
  var sum = function(v){ return v.reduce(function(s, x){ return s + x; }, 0); };
  while (sum(ar) > 0 && sum(ac) > 0){
    var nar = sum(ar), nac = sum(ac), i0, j0, Mk = [];
    for (i=0;i<E;i++){ Mk.push([]); for (j=0;j<E;j++) Mk[i].push(ar[i] && ac[j] ? P.C[i][j] : BIG); }
    if (kind === 'nw'){ i0 = ar.indexOf(1); j0 = ac.indexOf(1); }
    else {
      var cand = Mk;
      if (kind === 'vo'){
        var pen = function(v, cnt){ v = v.slice().sort(function(x, y){ return x - y; }); return cnt >= 2 ? v[1] - v[0] : v[0]; };
        var pp = [];
        for (i=0;i<E;i++) pp.push(ar[i] ? pen(Mk[i], nac) : -1);
        for (j=0;j<E;j++) pp.push(ac[j] ? pen(Mk.map(function(r){ return r[j]; }), nar) : -1);
        var pm = Math.max.apply(null, pp), line = pp.indexOf(pm);
        cand = Mk.map(function(r, ii){ return r.map(function(v, jj){ return (line === ii || line === E + jj) ? v : BIG; }); });
      }
      var mn = BIG, k = 999;
      for (i=0;i<E;i++) for (j=0;j<E;j++) if (cand[i][j] < mn) mn = cand[i][j];
      for (i=0;i<E && k === 999;i++) for (j=0;j<E;j++) if (cand[i][j] <= mn){ k = i*E + j; break; }
      i0 = Math.floor(k/E); j0 = k % E;
    }
    var q = Math.min(rs[i0], rd[j0]); X[i0][j0] += q; B[i0][j0] = 1;
    var rowout = nac === 1 ? 1 : (nar === 1 ? 0 : (rs[i0] - q <= 0 ? 1 : 0));
    rs[i0] -= q; rd[j0] -= q; if (rowout) ar[i0] = 0; else ac[j0] = 0;
  }
  var z = 0, nb = 0; for (i=0;i<E;i++) for (j=0;j<E;j++){ z += X[i][j]*P.C[i][j]; nb += B[i][j]; }
  return {X:X, B:B, z:z, nb:nb};
}
function taTable(P, Rk, E){
  var rows = [], data = [], xrows = [], xcols = [], i, j, cols = [];
  for (j=0;j<E;j++) if (P.ca[j]){ cols.push(P.cn[j]); xcols.push(j); }
  cols.push('Oferta'); xcols.push(E);
  for (i=0;i<E;i++) if (P.ra[i]){ rows.push(P.rn[i]); xrows.push(i);
    var r = []; for (j=0;j<E;j++) if (P.ca[j]) r.push(Rk.B[i][j] ? Rk.X[i][j] : ''); r.push(P.a[i]); data.push(r); }
  return {rows:rows, cols:cols, data:data, xrows:xrows, xcols:xcols};
}
KER['TA-01'] = function(I){
  var E = 6, P = taRead(I, E), R = {outs:{}, tabs:{}, checks:{}}, M = {};
  ['nw','mc','vo'].forEach(function(k){ M[k] = taInit(P, k, E); R.tabs[k] = taTable(P, M[k], E); });
  var nr = P.ra.reduce(function(s, x){ return s + x; }, 0), nc = P.ca.reduce(function(s, x){ return s + x; }, 0);
  R.outs.bal = P.S === P.D ? 'Balanceado: oferta = demanda = ' + taNum0(P.S) : (P.S > P.D ? 'Oferta mayor: destino ficticio de ' + taNum0(P.S - P.D) + ' unidades' : 'Demanda mayor: origen ficticio de ' + taNum0(P.D - P.S) + ' unidades');
  R.outs.znw = M.nw.z; R.outs.zmc = M.mc.z; R.outs.zvo = M.vo.z;
  R.outs.best = M.vo.z <= Math.min(M.nw.z, M.mc.z) ? 'Vogel' : (M.mc.z <= M.nw.z ? 'Costo mínimo' : 'Esquina noroeste');
  ['nw','mc','vo'].forEach(function(k){ R.checks['b'+k] = M[k].nb === nr + nc - 1 ? 'CUMPLE' : 'REVISAR'; });
  R.checks.bal = P.S === P.D ? 'CUMPLE' : 'NOTA: se agregó un ficticio';
  R.chart = {type:'bar', cats:['Esquina noroeste','Costo mínimo','Vogel'], xl:'Método', yl:'Q', series:[{name:'Costo total (Q)', vals:[M.nw.z, M.mc.z, M.vo.z]}]};
  return R;
};
KER['TA-02'] = function(I){
  var NS = 5, ND = 5, E = 6, m = I.s.m, n = I.s.n, i, j, eps = 1e-7;
  var act = function(i, j){ return i < m && j < n; };
  var a = [], b = [], S = 0, D = 0;
  for (i=0;i<NS;i++){ a.push(i<m ? +I.g.c.extra[0][i] : 0); S += a[i]; }
  for (j=0;j<ND;j++){ b.push(j<n ? +I.g.d.cells[0][j] : 0); D += b[j]; }
  var nv = NS*ND + ND, c = [], A = [], rhs = [], tp = [], xi = function(i, j){ return i*ND + j; };
  for (i=0;i<NS;i++) for (j=0;j<ND;j++) c.push(act(i, j) ? +I.g.c.cells[i][j] : 0);
  for (j=0;j<ND;j++) c.push(0);
  for (i=0;i<NS;i++){ var r = new Array(nv).fill(0); for (j=0;j<ND;j++) r[xi(i, j)] = act(i, j) ? 1 : 0; A.push(r); rhs.push(a[i]); tp.push('≤'); }
  for (j=0;j<ND;j++){ var r2 = new Array(nv).fill(0); for (i=0;i<NS;i++) r2[xi(i, j)] = act(i, j) ? 1 : 0; r2[NS*ND + j] = j < n ? 1 : 0; A.push(r2); rhs.push(b[j]); tp.push('≥'); }
  var r3 = new Array(nv).fill(0); for (j=0;j<ND;j++) r3[NS*ND + j] = 1; A.push(r3); rhs.push(Math.max(0, D - S)); tp.push('≤');
  var s = LP.solve(c, A, rhs, tp, false, {prune:true, K:45, maxit:50}), st = LP.status(s), ok = st === 'ÓPTIMO', y = LP.duals(s), x = s.x;
  var isb = function(k){ return s.B.indexOf(k) >= 0 ? 1 : 0; };
  var dr = D > S ? 1 : 0, dc = S > D ? 1 : 0;
  var slack = [], u = [], v = [];
  for (i=0;i<NS;i++){ var t = 0; for (j=0;j<ND;j++) t += x[xi(i, j)]; slack.push(a[i] - t); u.push(y[i] - y[0]); }
  for (j=0;j<ND;j++) v.push(y[NS + j] + y[0]);
  var ud = y[NS + ND] - y[0], vd = y[0];
  var rows = [], xrows = [], cols = [], xcols = [], ri = [], cj = [];
  for (i=0;i<E;i++){ if (i < m){ ri.push({i:i, f:false}); rows.push(I.g.c.rn[i]); xrows.push(i); } else if (i === m && dr){ ri.push({i:i, f:true}); rows.push('Ficticio'); xrows.push(i); } }
  for (j=0;j<E;j++){ if (j < n){ cj.push({j:j, f:false}); cols.push(I.g.c.cn[j]); xcols.push(j); } else if (j === n && dc){ cj.push({j:j, f:true}); cols.push('Ficticio'); xcols.push(j); } }
  function cell(R, C){ // devuelve [x, d, básica]
    if (!R.f && !C.f) return [x[xi(R.i, C.j)], +I.g.c.cells[R.i][C.j] - u[R.i] - v[C.j], isb(xi(R.i, C.j))];
    if (!R.f && C.f) return [slack[R.i], -u[R.i] - vd, isb(s.sc[R.i])];
    if (R.f && !C.f) return [x[NS*ND + C.j], -ud - v[C.j], isb(NS*ND + C.j)];
    return null; }
  var dmin = 1e30, nzero = 0, npos = 0, nrut = 0;
  var tx = [], td = [];
  ri.forEach(function(R){ var rx = [], rd = [];
    cj.forEach(function(C){ var q = cell(R, C);
      if (!q){ rx.push(''); rd.push(''); return; }
      if (q[2] === 0){ dmin = Math.min(dmin, q[1]); if (Math.abs(q[1]) <= eps) nzero++; }
      if (q[0] > eps) npos++;
      rx.push(ok ? q[0] : ''); rd.push(ok ? (q[2] ? 'básica' : q[1]) : ''); });
    rx.push(R.f ? D - S : a[R.i]); rd.push(ok ? (R.f ? ud : u[R.i]) : '');
    tx.push(rx); td.push(rd); });
  for (i=0;i<NS;i++) for (j=0;j<ND;j++) if (act(i, j) && x[xi(i, j)] > eps) nrut++;
  var R = {outs:{}, tabs:{}, checks:{}};
  R.outs.estado = st; R.outs.z = ok ? s.z : '';
  R.outs.bal = S === D ? 'Balanceado: oferta = demanda = ' + taNum0(S) : (S > D ? 'Sobra oferta: ' + taNum0(S - D) + ' unidades quedan en origen (destino ficticio)' : 'Falta oferta: ' + taNum0(D - S) + ' unidades sin atender (origen ficticio)');
  R.outs.nrut = ok ? nrut : ''; R.outs.it = s.iters;
  R.tabs.x = {rows:rows, cols:cols.concat(['Oferta a_i']), data:tx, xrows:xrows, xcols:xcols.concat([E])};
  R.tabs.d = {rows:rows, cols:cols.concat(['u_i']), data:td, xrows:xrows, xcols:xcols.concat([E])};
  R.tabs.v = {rows:['v_j'], cols:cols, data:[cj.map(function(C){ return ok ? (C.f ? vd : v[C.j]) : ''; })], xcols:xcols};
  R.checks.fact = st === 'INFACTIBLE' ? 'NO CUMPLE' : (st === 'SIN CONVERGER' ? 'REVISAR' : 'CUMPLE');
  R.checks.conv = st === 'SIN CONVERGER' ? 'REVISAR' : 'CUMPLE';
  R.checks.opt = ok ? (dmin >= -1e-6 ? 'CUMPLE' : 'NO CUMPLE') : '';
  R.checks.alt = ok ? (nzero > 0 ? 'NOTA: hay planes alternos con el mismo costo' : 'CUMPLE') : '';
  R.checks.dege = ok ? (npos < (m + dr) + (n + dc) - 1 ? 'NOTA: solución degenerada' : 'CUMPLE') : '';
  R.checks.balc = S === D ? 'CUMPLE' : 'NOTA: se usó un ficticio';
  var cn = I.g.c.cn.slice(0, n);
  R.chart = {type:'bar', cats:cn, xl:'Destino', yl:'Unidades', series:[{name:'Recibido en el plan óptimo', vals:cn.map(function(_, j){ var t = 0; for (i=0;i<NS;i++) t += x[xi(i, j)]; return ok ? t : null; })}, {name:'Demanda b_j', vals:b.slice(0, n)}]};
  var nm = []; for (i=0;i<NS;i++) for (j=0;j<ND;j++) nm.push('x' + (i+1) + (j+1)); for (j=0;j<ND;j++) nm.push('f' + (j+1));
  R.extra = mxTableaux(s, nm, 4) + '<p class="chart-cap">Se muestran los primeros tableros; el resto está en la hoja «Simplex» del Excel.</p>';
  return R;
};
KER['TA-03'] = function(I){
  var N = 6, m = I.s.m, n = I.s.n, mx = I.s.sense === 'Maximizar', i, j, k, eps = 1e-6;
  var act = function(i, j){ return i < m && j < n; }, xi = function(i, j){ return i*N + j; }, Cg = I.g.c.cells;
  var c = [], A = [], b = [], tp = [];
  for (i=0;i<N;i++) for (j=0;j<N;j++) c.push(act(i, j) ? +Cg[i][j] : 0);
  for (i=0;i<N;i++){ var r = new Array(N*N).fill(0); for (j=0;j<N;j++) r[xi(i, j)] = act(i, j) ? 1 : 0; A.push(r); b.push(i < m ? 1 : 0); tp.push('≤'); }
  for (j=0;j<N;j++){ var r2 = new Array(N*N).fill(0); for (i=0;i<N;i++) r2[xi(i, j)] = act(i, j) ? 1 : 0; A.push(r2); b.push(j < n ? 1 : 0); tp.push('≤'); }
  var r3 = []; for (i=0;i<N;i++) for (j=0;j<N;j++) r3.push(act(i, j) ? 1 : 0); A.push(r3); b.push(Math.min(m, n)); tp.push('≥');
  var s = LP.solve(c, A, b, tp, mx, {prune:true, K:48, maxit:48}), st = LP.status(s), ok = st === 'ÓPTIMO', x = s.x;
  var tk = [], nint = 0;
  for (i=0;i<N;i++){ var t = 0; for (j=0;j<N;j++) if (x[xi(i, j)] > 0.5) t += j + 1; tk.push(t); }
  for (k=0;k<N*N;k++) if (Math.abs(x[k] - Math.round(x[k])) > eps) nint++;
  var K = Math.max(m, n), cmax = -1e30; for (i=0;i<m;i++) for (j=0;j<n;j++) cmax = Math.max(cmax, +Cg[i][j]);
  var H = []; for (i=0;i<K;i++){ H.push([]); for (j=0;j<K;j++) H[i].push(act(i, j) ? (mx ? cmax - Cg[i][j] : +Cg[i][j]) : 0); }
  var rr = H.map(function(row){ return Math.min.apply(null, row); }), lb = 0;
  H = H.map(function(row, i){ return row.map(function(v){ return v - rr[i]; }); });
  var kc = []; for (j=0;j<K;j++){ var mn = 1e30; for (i=0;i<K;i++) mn = Math.min(mn, H[i][j]); kc.push(mn); }
  H = H.map(function(row){ return row.map(function(v, j){ return v - kc[j]; }); });
  rr.forEach(function(v){ lb += v; }); kc.forEach(function(v){ lb += v; });
  var rn = I.g.c.rn, cn = I.g.c.cn, lab = function(arr, q, lim){ return q < lim ? arr[q] : 'Ficticio'; };
  var R = {outs:{}, tabs:{}, checks:{}};
  R.outs.estado = st; R.outs.z = ok ? s.z : ''; R.outs.nasg = ok ? Math.min(m, n) : ''; R.outs.lb = mx ? '' : lb;
  R.tabs.asg = {rows: rn.slice(0, m), data: rn.slice(0, m).map(function(_, i){ return ok ? (tk[i] === 0 ? ['— sin tarea (agente sobrante) —', ''] : [cn[tk[i]-1], +Cg[i][tk[i]-1]]) : ['', '']; })};
  var rl = [], cl = []; for (i=0;i<K;i++) rl.push(lab(rn, i, m)); for (j=0;j<K;j++) cl.push(lab(cn, j, n));
  R.tabs.red = {rows: rl, cols: cl, data: H};
  R.checks.fact = st === 'INFACTIBLE' ? 'NO CUMPLE' : (st === 'SIN CONVERGER' ? 'REVISAR' : 'CUMPLE');
  R.checks.conv = st === 'SIN CONVERGER' ? 'REVISAR' : 'CUMPLE';
  R.checks.ent = ok ? (nint === 0 ? 'CUMPLE' : 'REVISAR') : '';
  R.checks.bal = m === n ? 'CUMPLE' : 'NOTA: se agregaron ficticios';
  R.chart = {type:'bar', cats: rn.slice(0, m), xl:'Agente', yl:'Q, h o puntos', series:[{name:'Costo o valor asignado', vals: rn.slice(0, m).map(function(_, i){ return ok && tk[i] > 0 ? +Cg[i][tk[i]-1] : null; })}]};
  var nm = []; for (i=0;i<N;i++) for (j=0;j<N;j++) nm.push('x' + (i+1) + (j+1));
  R.extra = mxTableaux(s, nm, 4) + '<p class="chart-cap">Se muestran los primeros tableros; el resto está en la hoja «Simplex» del Excel.</p>';
  return R;
};



return { KER, mxNum };
})();
NUC.l17 = (() => {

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
if (false) module.exports = {F:F, TABLES:TABLES, compileCalc:compileCalc, runCalc:runCalc, evaluate:evaluate, inputValues:inputValues};

/* Simplex Gran M (objetivo en dos renglones: parte M y constante), Dantzig y luego Bland; igual que la hoja de Excel. */
var LP = (function(){
  var EPS = 1e-9, INF = 1e30;
  function tableau(c, A, b, types, maximize, prune){
    var m = A.length, n = c.length, i, j;
    var T = [], rhs = [], t = types.slice(), sg = [], cols = [];
    for (i=0;i<m;i++){ sg[i] = b[i] < 0 ? -1 : 1; if (sg[i]<0 && t[i] !== '=') t[i] = (t[i]==='≤'?'≥':'≤'); }
    for (j=0;j<n;j++) cols.push({k:'x', i:j});
    for (i=0;i<m;i++) if (!prune || t[i] !== '=') cols.push({k:'s', i:i});
    for (i=0;i<m;i++) if (!prune || t[i] !== '≤') cols.push({k:'a', i:i});
    var N = cols.length, sc = {}, ac = {};
    cols.forEach(function(cc, k){ if (cc.k==='s') sc[cc.i] = k; if (cc.k==='a') ac[cc.i] = k; });
    for (i=0;i<m;i++){ var row = new Array(N).fill(0); for (j=0;j<n;j++) row[j] = sg[i]*A[i][j];
      if (sc[i] != null) row[sc[i]] = t[i]==='≤'?1:(t[i]==='≥'?-1:0); if (ac[i] != null) row[ac[i]] = t[i]==='≤'?0:1; T.push(row); rhs.push(sg[i]*b[i]); }
    var c0 = new Array(N).fill(0), cM = new Array(N).fill(0);
    for (j=0;j<n;j++) c0[j] = maximize ? c[j] : -c[j];
    for (i=0;i<m;i++) if (ac[i] != null) cM[ac[i]] = -1;
    var B = []; for (i=0;i<m;i++) B.push(t[i]==='≤' ? sc[i] : ac[i]);
    var dM = [], d0 = [];
    for (j=0;j<N;j++){ var sM=0, s0=0; for (i=0;i<m;i++){ sM += cM[B[i]]*T[i][j]; s0 += c0[B[i]]*T[i][j]; } dM.push(sM - cM[j]); d0.push(s0 - c0[j]); }
    var zM = 0; for (i=0;i<m;i++) zM += cM[B[i]]*rhs[i];
    return {T:T, rhs:rhs, B:B, dM:dM, d0:d0, z0:0, zM:zM, n:n, m:m, N:N, types:t, sg:sg, maximize:maximize, hist:[], cols:cols, sc:sc, ac:ac};
  }
  function snapshot(s, info){ s.hist.push({T:s.T.map(function(r){return r.slice();}), rhs:s.rhs.slice(), B:s.B.slice(), dM:s.dM.slice(), d0:s.d0.slice(), z0:s.z0, zM:s.zM, info:info||null}); }
  function step(s, dantzig){
    var N = s.N, m = s.m, j, i, e = -1, phase1 = false;
    for (j=0;j<N;j++) if (s.dM[j] < -EPS) { phase1 = true; break; }
    var best = 0;
    for (j=0;j<N;j++){
      var el = phase1 ? (s.dM[j] < -EPS) : (Math.abs(s.dM[j]) <= EPS && s.d0[j] < -EPS);
      if (!el) continue;
      var key = phase1 ? s.dM[j] : s.d0[j];
      if (!dantzig){ e = j; break; }
      if (e < 0 || key < best){ e = j; best = key; }
    }
    if (e < 0) return 'OPTIMO';
    var mr = Infinity, ratios = [];
    for (i=0;i<m;i++){ var a = s.T[i][e]; ratios.push(a > EPS ? s.rhs[i]/a : Infinity); if (ratios[i] < mr) mr = ratios[i]; }
    if (!isFinite(mr)) return {st:'NO ACOTADO', e:e};
    var l = -1; for (i=0;i<m;i++) if (ratios[i] <= mr + 1e-9*(1+Math.abs(mr))) { if (l < 0 || s.B[i] < s.B[l]) l = i; }
    var piv = s.T[l][e], Tl = s.T[l].map(function(v){return v/piv;}), rl = s.rhs[l]/piv;
    for (i=0;i<m;i++){ if (i===l) continue; var f = s.T[i][e]; if (f===0) continue;
      for (j=0;j<N;j++) s.T[i][j] -= f*Tl[j]; s.rhs[i] -= f*rl; }
    s.T[l] = Tl; s.rhs[l] = rl;
    var fM = s.dM[e], f0 = s.d0[e];
    for (j=0;j<N;j++){ s.dM[j] -= fM*Tl[j]; s.d0[j] -= f0*Tl[j]; }
    s.zM -= fM*rl; s.z0 -= f0*rl; s.B[l] = e;
    return {e:e, l:l, piv:piv};
  }
  function solve(c, A, b, types, maximize, opt){
    opt = opt || {}; var K = opt.K == null ? 14 : opt.K, maxit = opt.maxit || 500;
    var s = tableau(c, A, b, types, maximize, opt.prune), it = 0, st = null; if (opt.hist !== false) snapshot(s);
    while (it < maxit){ var r = step(s, it < K); if (r === 'OPTIMO') { st = 'OPTIMO'; break; } if (r.st) { st = r.st; break; } it++; if (opt.hist !== false) snapshot(s, r); }
    var n = s.n, m = s.m, x = new Array(s.N).fill(0), i;
    for (i=0;i<m;i++) x[s.B[i]] = s.rhs[i];
    var art = 0; for (i in s.ac) art += x[s.ac[i]];
    if ((st==='OPTIMO' || st==='NO ACOTADO') && art > 1e-7) st = 'INFACTIBLE';
    s.status = st || 'SIN CONVERGER'; s.iters = it; s.x = x.slice(0, n); s.xall = x; s.z = maximize ? s.z0 : -s.z0;
    return s;
  }
  /* sensibilidad (mismas fórmulas que la hoja Calculo de PL-02) */
  function sens(s, A, b, nAct, mAct){
    var n = s.n, m = s.m, N = s.N, i, j, k, r;
    var sgn = s.maximize ? 1 : -1, isb = new Array(N).fill(false);
    for (i=0;i<m;i++) isb[s.B[i]] = true;
    var y = [], incb = [], decb = [], incc = [], decc = [], rc = [];
    for (i=0;i<m;i++){
      var t = s.types[i], yp = t==='≤' ? s.d0[n+i] : (t==='≥' ? -s.d0[n+i] : s.d0[n+m+i]);
      y.push(sgn*s.sg[i]*yp);
      var g = t==='≤' ? n+i : n+m+i, up = INF, dn = INF;
      for (r=0;r<m;r++){ var v = s.T[r][g]; if (v < -EPS) up = Math.min(up, s.rhs[r]/(-v)); if (v > EPS) dn = Math.min(dn, s.rhs[r]/v); }
      incb.push(s.sg[i]===1?up:dn); decb.push(s.sg[i]===1?dn:up);
    }
    for (j=0;j<n;j++){
      rc.push(s.maximize ? -s.d0[j] : s.d0[j]);
      var row = s.B.indexOf(j), up2, dn2;
      if (row < 0){ up2 = s.maximize ? s.d0[j] : INF; dn2 = s.maximize ? INF : s.d0[j]; incc.push(up2); decc.push(dn2); continue; }
      up2 = INF; dn2 = INF;
      for (k=0;k<n+m;k++){
        if (isb[k]) continue;
        if (k < n ? (k >= nAct) : (k-n >= mAct)) continue;
        var a = s.T[row][k];
        if (a < -EPS) up2 = Math.min(up2, s.d0[k]/(-a));
        if (a > EPS) dn2 = Math.min(dn2, s.d0[k]/a);
      }
      incc.push(s.maximize ? up2 : dn2); decc.push(s.maximize ? dn2 : up2);
    }
    var multi = 0, dege = 0;
    for (k=0;k<n+m;k++){ if (isb[k]) continue; if (k < n ? k >= nAct : k-n >= mAct) continue; if (Math.abs(s.d0[k])<EPS && Math.abs(s.dM[k])<EPS) multi++; }
    for (i=0;i<mAct;i++) if (s.B[i] < n+m && Math.abs(s.rhs[i]) < EPS) dege++;
    return {y:y, incb:incb, decb:decb, incc:incc, decc:decc, rc:rc, multi:multi, dege:dege};
  }
  /* precios sombra con el signo del problema original (b ≥ 0) */
  function duals(s){ var y = [], sgn = s.maximize ? 1 : -1;
    for (var i=0;i<s.m;i++){ var t = s.types[i], v = t==='≤' ? s.d0[s.sc[i]] : (t==='≥' ? -s.d0[s.sc[i]] : s.d0[s.ac[i]]); y.push(sgn*s.sg[i]*v); }
    return y; }
  function status(s){ return {OPTIMO:'ÓPTIMO'}[s.status] || s.status; }
  return {solve:solve, sens:sens, duals:duals, status:status, INF:INF, EPS:EPS};
})();
if (false) module.exports = LP;

/* Intérprete de fórmulas de Excel para las calculadoras matriciales.
   La página web evalúa EXACTAMENTE las mismas fórmulas que contiene el archivo de Excel (exportadas al JSON),
   de modo que la hoja y la página dan el mismo resultado por construcción.
   Soporta: números, textos, lógicos, referencias y rangos entre hojas, operadores + - * / ^ & = <> < > <= >= y % ,
   matrices dentro de SUMPRODUCT y las funciones de la tabla FN. Errores: #DIV/0!, #N/A, #VALUE!, #NUM!, #REF!. */
var XLI = (function(){
  function E(c){ return {err: c}; }
  function isE(v){ return v !== null && typeof v === 'object' && v.err !== undefined; }
  function isA(v){ return v !== null && typeof v === 'object' && v.arr !== undefined; }
  /* ---------- analizador ---------- */
  function tok(s){
    var t = [], i = 0, n = s.length, m;
    while (i < n){
      var ch = s[i];
      if (ch === ' ' || ch === '\n'){ i++; continue; }
      if (ch === '"'){ var j = i+1, str = ''; while (j < n){ if (s[j] === '"'){ if (s[j+1] === '"'){ str += '"'; j += 2; continue; } break; } str += s[j]; j++; }
        t.push({t:'s', v:str}); i = j+1; continue; }
      m = /^(?:'([^']+)'|([A-Za-z_][A-Za-z0-9_\.]*))!\$?([A-Z]{1,3})\$?(\d+)(?::\$?([A-Z]{1,3})\$?(\d+))?/.exec(s.slice(i));
      if (m){ t.push({t:'r', sh:m[1]||m[2], c1:m[3], r1:+m[4], c2:m[5], r2:m[6]?+m[6]:null}); i += m[0].length; continue; }
      m = /^\$?([A-Z]{1,3})\$?(\d+)(?::\$?([A-Z]{1,3})\$?(\d+))?(?![A-Za-z0-9_(])/.exec(s.slice(i));
      if (m){ t.push({t:'r', sh:null, c1:m[1], r1:+m[2], c2:m[3], r2:m[4]?+m[4]:null}); i += m[0].length; continue; }
      m = /^(\d+\.?\d*(?:[Ee][+-]?\d+)?|\.\d+(?:[Ee][+-]?\d+)?)/.exec(s.slice(i));
      if (m){ t.push({t:'n', v:parseFloat(m[1])}); i += m[0].length; continue; }
      m = /^([A-Za-z_][A-Za-z0-9_\.]*)\s*\(/.exec(s.slice(i));
      if (m){ t.push({t:'f', v:m[1].toUpperCase()}); i += m[0].length; continue; }
      m = /^(TRUE|FALSE)(?![A-Za-z0-9_])/i.exec(s.slice(i));
      if (m){ t.push({t:'b', v:m[1].toUpperCase() === 'TRUE'}); i += m[0].length; continue; }
      m = /^(<=|>=|<>|[-+*\/^&=<>(),%;])/.exec(s.slice(i));
      if (m){ t.push({t:'o', v:m[1] === ';' ? ',' : m[1]}); i += m[0].length; continue; }
      throw new Error('XLI: símbolo no reconocido en «' + s.slice(i, i+20) + '»');
    }
    return t;
  }
  function parse(s, sheet){
    var T = tok(s), p = 0;
    function pk(){ return T[p]; }
    function isop(v){ var x = T[p]; return x && x.t === 'o' && x.v === v; }
    function expr(){ return cmp(); }
    function cmp(){ var a = cat(); while (T[p] && T[p].t === 'o' && /^(=|<>|<|>|<=|>=)$/.test(T[p].v)){ var o = T[p++].v; a = {k:'bin', o:o, a:a, b:cat()}; } return a; }
    function cat(){ var a = add(); while (isop('&')){ p++; a = {k:'bin', o:'&', a:a, b:add()}; } return a; }
    function add(){ var a = mul(); while (isop('+') || isop('-')){ var o = T[p++].v; a = {k:'bin', o:o, a:a, b:mul()}; } return a; }
    function mul(){ var a = pw(); while (isop('*') || isop('/')){ var o = T[p++].v; a = {k:'bin', o:o, a:a, b:pw()}; } return a; }
    function pw(){ var a = un(); while (isop('^')){ p++; a = {k:'bin', o:'^', a:a, b:un()}; } return a; }
    function un(){ if (isop('-')){ p++; return {k:'neg', a:un()}; } if (isop('+')){ p++; return un(); } return pct(); }
    function pct(){ var a = prim(); while (isop('%')){ p++; a = {k:'bin', o:'/', a:a, b:{k:'n', v:100}}; } return a; }
    function prim(){
      var x = T[p++];
      if (!x) throw new Error('XLI: fórmula incompleta');
      if (x.t === 'n') return {k:'n', v:x.v};
      if (x.t === 's') return {k:'s', v:x.v};
      if (x.t === 'b') return {k:'b', v:x.v};
      if (x.t === 'r') return {k:'r', sh:x.sh || sheet, c1:col(x.c1), r1:x.r1, c2:x.c2 ? col(x.c2) : null, r2:x.r2};
      if (x.t === 'f'){ var args = []; if (isop(')')){ p++; return {k:'f', f:x.v, a:args}; }
        while (true){ if (isop(',') ){ args.push({k:'miss'}); p++; continue; } args.push(expr()); if (isop(',')){ p++; if (isop(')')){ args.push({k:'miss'}); } continue; } if (isop(')')){ p++; break; } throw new Error('XLI: falta ) en ' + x.v); }
        return {k:'f', f:x.v, a:args}; }
      if (x.t === 'o' && x.v === '('){ var e = expr(); if (!isop(')')) throw new Error('XLI: falta )'); p++; return e; }
      throw new Error('XLI: inesperado ' + JSON.stringify(x));
    }
    var e = expr(); if (p < T.length) throw new Error('XLI: sobra texto en ' + s.slice(0, 60));
    return e;
  }
  function col(c){ var n = 0; for (var i=0;i<c.length;i++) n = n*26 + (c.charCodeAt(i)-64); return n; }
  function cname(n){ var s = ''; while (n > 0){ var m = (n-1)%26; s = String.fromCharCode(65+m) + s; n = Math.floor((n-1)/26); } return s; }

  /* ---------- libro ---------- */
  function Book(cells){ this.F = cells; this.ast = {}; this.inp = {}; this.memo = {}; this.stack = 0; }
  Book.prototype.set = function(key, v){ this.inp[key] = v; };
  Book.prototype.reset = function(){ this.inp = {}; this.memo = {}; };
  Book.prototype.get = function(key){
    if (key in this.memo) return this.memo[key];
    var v;
    if (key in this.inp) v = this.inp[key];
    else if (key in this.F){
      var f = this.F[key];
      if (typeof f === 'string' && f.charAt(0) === '='){
        var a = this.ast[key]; if (!a){ a = this.ast[key] = parse(f.slice(1), key.split('!')[0]); }
        this.memo[key] = E('#CIRC!');
        v = this.ev(a); if (isA(v)) v = v.arr[0][0]; if (isRef(v)) v = this.deref1(v);
        if (v === null) v = 0;   // una fórmula que apunta a una celda vacía devuelve 0
      } else v = f;
    } else v = null;
    this.memo[key] = v; return v;
  };
  function isRef(v){ return v !== null && typeof v === 'object' && v.ref !== undefined; }
  Book.prototype.deref1 = function(r){ return this.get(r.sh + '!' + cname(r.c1) + r.r1); };
  Book.prototype.rangeArr = function(r){ var out = [], r2 = r.r2 || r.r1, c2 = r.c2 || r.c1;
    for (var i=r.r1;i<=r2;i++){ var row = []; for (var j=r.c1;j<=c2;j++) row.push(this.get(r.sh + '!' + cname(j) + i)); out.push(row); } return {arr: out}; };
  Book.prototype.ev = function(a){
    var me = this;
    switch (a.k){
      case 'n': case 's': case 'b': return a.v;
      case 'miss': return null;
      case 'r': if (!a.c2 && !a.r2) return me.get(a.sh + '!' + cname(a.c1) + a.r1); return {ref:true, sh:a.sh, c1:a.c1, r1:a.r1, c2:a.c2, r2:a.r2};
      case 'neg': return map1(me.val(a.a), function(x){ var n = toN(x); return isE(n) ? n : -n; });
      case 'bin': return binop(a.o, me.val(a.a), me.val(a.b));
      case 'f': var fn = FN[a.f]; if (!fn) throw new Error('XLI: función no soportada ' + a.f); return fn(me, a.a);
    }
  };
  Book.prototype.val = function(a){ var v = this.ev(a); if (isRef(v)) return this.rangeArr(v); return v; };
  Book.prototype.scal = function(a){ var v = this.val(a); if (isA(v)) return v.arr[0][0]; return v; };

  /* ---------- semántica ---------- */
  function toN(v){ if (isE(v)) return v; if (v === null || v === '') return v === '' ? E('#VALUE!') : 0; if (typeof v === 'boolean') return v ? 1 : 0;
    if (typeof v === 'number') return v; var s = String(v).trim(); if (s !== '' && isFinite(Number(s))) return Number(s); return E('#VALUE!'); }
  function toS(v){ if (v === null) return ''; if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE'; if (typeof v === 'number') return numStr(v); return String(v); }
  function numStr(v){ if (v === 0) return '0'; var s = Number(v.toPrecision(15)); var t = String(s);
    if (/e/.test(t)){ var a = Math.abs(s); if (a >= 1e-5 && a < 1e15) t = s.toFixed(20).replace(/\.?0+$/, ''); else t = t.replace(/e\+?/, 'E+').replace('E+-', 'E-'); }
    return t; }
  function toB(v){ if (isE(v)) return v; if (v === null) return false; if (typeof v === 'boolean') return v; if (typeof v === 'number') return v !== 0;
    var s = String(v).toUpperCase(); if (s === 'TRUE') return true; if (s === 'FALSE') return false; return E('#VALUE!'); }
  function typ(v){ return v === null ? 0 : (typeof v === 'number' ? 1 : (typeof v === 'string' ? 2 : 3)); }
  function cmpv(a, b){ // -1,0,1 como Excel
    if (a === null) a = (typeof b === 'string') ? '' : (typeof b === 'boolean' ? false : 0);
    if (b === null) b = (typeof a === 'string') ? '' : (typeof a === 'boolean' ? false : 0);
    var ta = typ(a), tb = typ(b);
    if (ta !== tb) return ta < tb ? -1 : 1;
    if (ta === 2){ a = a.toLowerCase(); b = b.toLowerCase(); }
    if (ta === 1){ if (Math.abs(a - b) <= 1e-15*Math.max(Math.abs(a), Math.abs(b))) return 0; }
    return a < b ? -1 : (a > b ? 1 : 0);
  }
  function map1(v, f){ if (isA(v)) return {arr: v.arr.map(function(r){ return r.map(f); })}; return f(v); }
  function map2(a, b, f){
    if (!isA(a) && !isA(b)) return f(a, b);
    var A = isA(a) ? a.arr : null, B = isA(b) ? b.arr : null;
    var nr = Math.max(A ? A.length : 1, B ? B.length : 1), nc = Math.max(A ? A[0].length : 1, B ? B[0].length : 1), out = [];
    for (var i=0;i<nr;i++){ var row = []; for (var j=0;j<nc;j++){
      var x = A ? (A[A.length === 1 ? 0 : i] || [])[A[0].length === 1 ? 0 : j] : a, y = B ? (B[B.length === 1 ? 0 : i] || [])[B[0].length === 1 ? 0 : j] : b;
      row.push(x === undefined || y === undefined ? E('#N/A') : f(x, y)); } out.push(row); }
    return {arr: out};
  }
  function fix(x){ return Math.abs(x) < 1e-300 ? 0 : x; }
  function binop(o, a, b){
    return map2(a, b, function(x, y){
      if (o === '&'){ if (isE(x)) return x; if (isE(y)) return y; return toS(x) + toS(y); }
      if (o === '=' || o === '<>' || o === '<' || o === '>' || o === '<=' || o === '>='){
        if (isE(x)) return x; if (isE(y)) return y; var c = cmpv(x, y);
        return o === '=' ? c === 0 : o === '<>' ? c !== 0 : o === '<' ? c < 0 : o === '>' ? c > 0 : o === '<=' ? c <= 0 : c >= 0; }
      var p = toN(x), q = toN(y); if (isE(p)) return p; if (isE(q)) return q;
      switch (o){
        case '+': return p + q; case '-': return p - q; case '*': return p * q;
        case '/': return q === 0 ? E('#DIV/0!') : p / q;
        case '^': if (p === 0 && q < 0) return E('#DIV/0!'); var r = Math.pow(p, q); return isFinite(r) ? r : E('#NUM!');
      }
    });
  }
  function flat(B, args, keepText){ // valores de argumentos (rangos: solo números; escalares directos: convertidos)
    var out = [];
    args.forEach(function(a){ var v = B.ev(a);
      if (isRef(v)) v = B.rangeArr(v);
      if (isA(v)) v.arr.forEach(function(r){ r.forEach(function(x){ if (isE(x)) out.push(x); else if (typeof x === 'number') out.push(x); else if (keepText && x !== null) out.push(x); }); });
      else if (v !== null || a.k !== 'miss'){ var n = (typeof v === 'string' || typeof v === 'boolean' || v === null) ? toN(v) : v; out.push(n); }
    });
    return out;
  }
  function firstErr(L){ for (var i=0;i<L.length;i++) if (isE(L[i])) return L[i]; return null; }
  function rnd(v, d, mode){ var f = Math.pow(10, d), a = Math.abs(v)*f, s = v < 0 ? -1 : 1;
    a = Number(a.toPrecision(15));
    var r = mode === 0 ? Math.round(a) : (mode > 0 ? Math.ceil(a) : Math.floor(a));
    if (mode === 0 && Math.abs(a - Math.floor(a) - 0.5) < 1e-9) r = Math.floor(a) + 1;
    return s*r/f; }
  function N1(B, a){ return toN(B.scal(a)); }
  function crit(c){ // criterio de COUNTIF/SUMIF
    var m = /^(<=|>=|<>|<|>|=)?(.*)$/.exec(toS(c)), op = m[1] || '=', rhs = m[2], num = rhs !== '' && isFinite(Number(rhs)) ? Number(rhs) : null;
    if (typeof c === 'number'){ op = '='; num = c; rhs = String(c); }
    var re = null; if (num === null && /[*?]/.test(rhs)) re = new RegExp('^' + rhs.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$', 'i');
    return function(x){
      if (re){ var ok = typeof x === 'string' && re.test(x); return op === '<>' ? !ok : ok; }
      if (num !== null){ if (typeof x !== 'number') return op === '<>'; var c2 = Math.abs(x - num) <= 5e-15*Math.max(Math.abs(x), Math.abs(num)) ? 0 : (x < num ? -1 : 1);
        return op === '=' ? c2 === 0 : op === '<>' ? c2 !== 0 : op === '<' ? c2 < 0 : op === '>' ? c2 > 0 : op === '<=' ? c2 <= 0 : c2 >= 0; }
      var xs = x === null ? '' : toS(x), c3 = xs.toLowerCase() === rhs.toLowerCase();
      if (op === '=') return x !== null && typeof x === 'string' ? c3 : (rhs === '' && x === null);
      if (op === '<>') return !c3;
      return false; };
  }
  function lgam(z){ var c = [676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
    if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - lgam(1 - z); z -= 1; var x = 0.99999999999980993; for (var i = 0; i < 8; i++) x += c[i] / (z + i + 1); var t = z + 7.5;
    return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x); }
  function betaCF(x, a, b){ var T = 1e-300, c = 1, d = 1 - (a + b) * x / (a + 1); if (Math.abs(d) < T) d = T; d = 1 / d; var h = d;
    for (var m = 1; m <= 500; m++){ var q = m * (b - m) * x / ((a + 2*m - 1) * (a + 2*m)); d = 1 + q * d; if (Math.abs(d) < T) d = T; c = 1 + q / c; if (Math.abs(c) < T) c = T; d = 1 / d; h *= d * c;
      q = -(a + m) * (a + b + m) * x / ((a + 2*m) * (a + 2*m + 1)); d = 1 + q * d; if (Math.abs(d) < T) d = T; c = 1 + q / c; if (Math.abs(c) < T) c = T; d = 1 / d; var e = d * c; h *= e; if (Math.abs(e - 1) < 1e-15) break; } return h; }
  function betaI(x, a, b){ if (x <= 0) return 0; if (x >= 1) return 1; var k = Math.exp(lgam(a + b) - lgam(a) - lgam(b) + a * Math.log(x) + b * Math.log(1 - x));
    return x < (a + 1) / (a + b + 2) ? k * betaCF(x, a, b) / a : 1 - k * betaCF(1 - x, b, a) / b; }
  var FN = {
    IF: function(B, a){ var c = toB(B.scal(a[0])); if (isE(c)) return c; if (c) return a.length > 1 ? B.ev(a[1]) : true; return a.length > 2 ? B.ev(a[2]) : false; },
    IFERROR: function(B, a){ var v = B.scal(a[0]); return isE(v) ? B.scal(a[1]) : v; },
    ISERROR: function(B, a){ return isE(B.scal(a[0])); },
    ISNA: function(B, a){ var v = B.scal(a[0]); return isE(v) && v.err === '#N/A'; },
    ISNUMBER: function(B, a){ return typeof B.scal(a[0]) === 'number'; },
    ISTEXT: function(B, a){ return typeof B.scal(a[0]) === 'string'; },
    ISBLANK: function(B, a){ return B.scal(a[0]) === null; },
    NA: function(){ return E('#N/A'); },
    AND: function(B, a){ var r = true; for (var i=0;i<a.length;i++){ var v = B.val(a[i]); var L = isA(v) ? [].concat.apply([], v.arr).filter(function(x){ return x !== null && typeof x !== 'string'; }) : [v];
        for (var k=0;k<L.length;k++){ var b = toB(L[k]); if (isE(b)) return b; if (!b) r = false; } } return r; },
    OR: function(B, a){ var r = false; for (var i=0;i<a.length;i++){ var v = B.val(a[i]); var L = isA(v) ? [].concat.apply([], v.arr).filter(function(x){ return x !== null && typeof x !== 'string'; }) : [v];
        for (var k=0;k<L.length;k++){ var b = toB(L[k]); if (isE(b)) return b; if (b) r = true; } } return r; },
    NOT: function(B, a){ var b = toB(B.scal(a[0])); return isE(b) ? b : !b; },
    N: function(B, a){ var v = B.scal(a[0]); return typeof v === 'number' ? v : (typeof v === 'boolean' ? (v ? 1 : 0) : (isE(v) ? v : 0)); },
    SUM: function(B, a){ var L = flat(B, a); var e = firstErr(L); if (e) return e; return L.reduce(function(s, x){ return s + x; }, 0); },
    SUMSQ: function(B, a){ var L = flat(B, a); var e = firstErr(L); if (e) return e; return L.reduce(function(s, x){ return s + x*x; }, 0); },
    AVERAGE: function(B, a){ var L = flat(B, a); var e = firstErr(L); if (e) return e; return L.length ? L.reduce(function(s, x){ return s + x; }, 0)/L.length : E('#DIV/0!'); },
    MIN: function(B, a){ var L = flat(B, a); var e = firstErr(L); if (e) return e; return L.length ? Math.min.apply(null, L) : 0; },
    MAX: function(B, a){ var L = flat(B, a); var e = firstErr(L); if (e) return e; return L.length ? Math.max.apply(null, L) : 0; },
    COUNT: function(B, a){ var n = 0; a.forEach(function(x){ var v = B.val(x); if (isA(v)) v.arr.forEach(function(r){ r.forEach(function(y){ if (typeof y === 'number') n++; }); }); else if (typeof v === 'number') n++; }); return n; },
    COUNTA: function(B, a){ var n = 0; a.forEach(function(x){ var v = B.val(x); if (isA(v)) v.arr.forEach(function(r){ r.forEach(function(y){ if (y !== null) n++; }); }); else if (v !== null) n++; }); return n; },
    COUNTIF: function(B, a){ var v = B.val(a[0]), f = crit(B.scal(a[1])), n = 0; (isA(v) ? v.arr : [[v]]).forEach(function(r){ r.forEach(function(x){ if (f(x)) n++; }); }); return n; },
    SUMIF: function(B, a){ var v = B.val(a[0]), s = a.length > 2 ? B.val(a[2]) : v, f = crit(B.scal(a[1])), t = 0;
      var V = isA(v) ? v.arr : [[v]], S = isA(s) ? s.arr : [[s]];
      V.forEach(function(r, i){ r.forEach(function(x, j){ if (f(x)){ var y = S[i] && S[i][j]; if (typeof y === 'number') t += y; } }); }); return t; },
    SUMPRODUCT: function(B, a){ var M = a.map(function(x){ var v = B.val(x); return isA(v) ? v.arr : [[v]]; });
      var t = 0, nr = M[0].length, nc = M[0][0].length;
      for (var k=1;k<M.length;k++) if (M[k].length !== nr || M[k][0].length !== nc) return E('#VALUE!');
      for (var i=0;i<nr;i++) for (var j=0;j<nc;j++){ var p = 1; for (k=0;k<M.length;k++){ var x = M[k][i][j]; if (isE(x)) return x; p *= (typeof x === 'number') ? x : (typeof x === 'boolean' && M.length === 1 ? 0 : (typeof x === 'boolean' ? 0 : 0)); } t += p; }
      return t; },
    ABS: function(B, a){ var x = N1(B, a[0]); return isE(x) ? x : Math.abs(x); },
    SQRT: function(B, a){ var x = N1(B, a[0]); return isE(x) ? x : (x < 0 ? E('#NUM!') : Math.sqrt(x)); },
    EXP: function(B, a){ var x = N1(B, a[0]); return isE(x) ? x : Math.exp(x); },
    LN: function(B, a){ var x = N1(B, a[0]); return isE(x) ? x : (x <= 0 ? E('#NUM!') : Math.log(x)); },
    LOG10: function(B, a){ var x = N1(B, a[0]); return isE(x) ? x : (x <= 0 ? E('#NUM!') : Math.log(x)/Math.LN10); },
    LOG: function(B, a){ var x = N1(B, a[0]), b = a.length > 1 ? N1(B, a[1]) : 10; if (isE(x)) return x; if (isE(b)) return b; return x <= 0 || b <= 0 ? E('#NUM!') : Math.log(x)/Math.log(b); },
    POWER: function(B, a){ return binop('^', B.scal(a[0]), B.scal(a[1])); },
    SIGN: function(B, a){ var x = N1(B, a[0]); return isE(x) ? x : (x > 0 ? 1 : (x < 0 ? -1 : 0)); },
    INT: function(B, a){ var x = N1(B, a[0]); return isE(x) ? x : Math.floor(Number(x.toPrecision(15))); },
    MOD: function(B, a){ var x = N1(B, a[0]), y = N1(B, a[1]); if (isE(x)) return x; if (isE(y)) return y; if (y === 0) return E('#DIV/0!'); var r = x - y*Math.floor(x/y); return Math.abs(r - y) < 1e-12*Math.abs(y) ? 0 : r; },
    ROUND: function(B, a){ var x = N1(B, a[0]), d = a.length > 1 ? N1(B, a[1]) : 0; if (isE(x)) return x; return rnd(x, Math.trunc(d), 0); },
    ROUNDUP: function(B, a){ var x = N1(B, a[0]), d = a.length > 1 ? N1(B, a[1]) : 0; if (isE(x)) return x; return rnd(x, Math.trunc(d), 1); },
    ROUNDDOWN: function(B, a){ var x = N1(B, a[0]), d = a.length > 1 ? N1(B, a[1]) : 0; if (isE(x)) return x; return rnd(x, Math.trunc(d), -1); },
    CEILING: function(B, a){ var x = N1(B, a[0]), s = a.length > 1 ? N1(B, a[1]) : 1; if (isE(x)) return x; if (s === 0) return 0; return Math.ceil(x/s - 1e-9)*s; },
    FLOOR: function(B, a){ var x = N1(B, a[0]), s = a.length > 1 ? N1(B, a[1]) : 1; if (isE(x)) return x; if (s === 0) return E('#DIV/0!'); return Math.floor(x/s + 1e-9)*s; },
    PI: function(){ return Math.PI; },
    LEN: function(B, a){ var v = B.val(a[0]); return map1(v, function(x){ return isE(x) ? x : toS(x).length; }); },
    LEFT: function(B, a){ var v = B.scal(a[0]), n = a.length > 1 ? N1(B, a[1]) : 1; if (isE(v)) return v; return toS(v).slice(0, n); },
    RIGHT: function(B, a){ var v = B.scal(a[0]), n = a.length > 1 ? N1(B, a[1]) : 1; if (isE(v)) return v; var s = toS(v); return n >= s.length ? s : s.slice(s.length - n); },
    MID: function(B, a){ var v = B.scal(a[0]), st = N1(B, a[1]), n = N1(B, a[2]); if (isE(v)) return v; return toS(v).substr(st - 1, n); },
    TRIM: function(B, a){ return toS(B.scal(a[0])).trim().replace(/\s+/g, ' '); },
    UPPER: function(B, a){ return toS(B.scal(a[0])).toUpperCase(); },
    REPT: function(B, a){ var s = toS(B.scal(a[0])), n = N1(B, a[1]); return n > 0 ? new Array(Math.floor(n) + 1).join(s) : ''; },
    VALUE: function(B, a){ return toN(B.scal(a[0])); },
    CHOOSE: function(B, a){ var k = N1(B, a[0]); if (isE(k)) return k; k = Math.floor(k); if (k < 1 || k >= a.length) return E('#VALUE!'); return B.ev(a[k]); },
    ROW: function(B, a){ var v = B.ev(a[0]); if (isRef(v)){ var r2 = v.r2 || v.r1, out = []; for (var i=v.r1;i<=r2;i++) out.push([i]); return r2 === v.r1 ? v.r1 : {arr: out}; }
      if (a[0].k === 'r') return a[0].r1; return E('#VALUE!'); },
    COLUMN: function(B, a){ var v = B.ev(a[0]); if (isRef(v)){ var c2 = v.c2 || v.c1, out = []; for (var j=v.c1;j<=c2;j++) out.push(j); return c2 === v.c1 ? v.c1 : {arr: [out]}; }
      if (a[0].k === 'r') return a[0].c1; return E('#VALUE!'); },
    INDEX: function(B, a){ var v = B.ev(a[0]);
      if (isRef(v)){ var nr = (v.r2 || v.r1) - v.r1 + 1, nc = (v.c2 || v.c1) - v.c1 + 1, r0 = N1(B, a[1]), c0 = a.length > 2 ? N1(B, a[2]) : null;
        if (isE(r0)) return r0; if (isE(c0)) return c0;
        if (c0 === null || c0 === undefined){ if (nr === 1){ c0 = r0; r0 = 1; } else c0 = 1; }
        r0 = Math.floor(r0); c0 = Math.floor(c0); if (r0 < 1 || c0 < 1 || r0 > nr || c0 > nc) return E('#REF!');
        var y = B.get(v.sh + '!' + cname(v.c1 + c0 - 1) + (v.r1 + r0 - 1)); return y === null ? 0 : y; }
      var A = isA(v) ? v.arr : [[v]];
      var r = N1(B, a[1]), c = a.length > 2 ? N1(B, a[2]) : null; if (isE(r)) return r; if (isE(c)) return c;
      if (c === null || c === undefined){ if (A.length === 1){ c = r; r = 1; } else c = 1; }
      r = Math.floor(r); c = Math.floor(c);
      if (r < 1 || c < 1 || r > A.length || c > A[0].length) return E('#REF!');
      var x = A[r-1][c-1]; return x === null ? 0 : x; },
    MATCH: function(B, a){ var v = B.scal(a[0]), R = B.val(a[1]), t = a.length > 2 ? N1(B, a[2]) : 1; if (isE(v)) return v;
      var L = isA(R) ? (R.arr.length === 1 ? R.arr[0] : R.arr.map(function(r){ return r[0]; })) : [R];
      if (t === 0){ for (var i=0;i<L.length;i++){ if (L[i] !== null && !isE(L[i]) && typ(L[i]) === typ(v) && cmpv(L[i], v) === 0) return i+1; } return E('#N/A'); }
      var best = -1; for (var k=0;k<L.length;k++){ if (L[k] === null || isE(L[k]) || typ(L[k]) !== typ(v)) continue; var c = cmpv(L[k], v); if (t > 0 ? c <= 0 : c >= 0) best = k; else break; }
      return best < 0 ? E('#N/A') : best + 1; },
    SMALL: function(B, a){ var L = flat(B, [a[0]]), k = N1(B, a[1]); var e = firstErr(L); if (e) return e; L.sort(function(x, y){ return x - y; }); k = Math.ceil(k); return k < 1 || k > L.length ? E('#NUM!') : L[k-1]; },
    LARGE: function(B, a){ var L = flat(B, [a[0]]), k = N1(B, a[1]); var e = firstErr(L); if (e) return e; L.sort(function(x, y){ return y - x; }); k = Math.ceil(k); return k < 1 || k > L.length ? E('#NUM!') : L[k-1]; },
    FDIST: function(B, a){ var x = N1(B, a[0]), d1 = N1(B, a[1]), d2 = N1(B, a[2]); if (isE(x)) return x; if (isE(d1)) return d1; if (isE(d2)) return d2;
      d1 = Math.floor(d1); d2 = Math.floor(d2); if (x < 0 || d1 < 1 || d2 < 1) return E('#NUM!'); return betaI(d2 / (d2 + d1 * x), d2 / 2, d1 / 2); },
    TRUE: function(){ return true; }, FALSE: function(){ return false; }
  };
  function fmt(v){ return isE(v) ? v.err : v; }
  return {Book: Book, parse: parse, isE: isE, FN: FN, cname: cname, col: col, fmt: fmt, toS: toS};
})();
if (false) module.exports = XLI;

/* Calculadoras matriciales: dibuja la misma estructura que la hoja de Excel (datos, resultados, tablas, semáforo,
   fórmulas y gráfica) a partir del diseño guardado en DATA.mx[code].lay y resuelve con KER[code]. */
var KER = {};
var MXST = {};
function mxFmt(v, d){
  if (v === '' || v === null || v === undefined) return '';
  if (typeof v !== 'number') return String(v);
  if (!isFinite(v) || Math.abs(v) >= 1e29) return '∞';
  if (Math.abs(v) < 0.5*Math.pow(10,-(d==null?2:d))) v = 0;
  return v.toLocaleString('es-GT', {minimumFractionDigits: d==null?2:d, maximumFractionDigits: d==null?2:d});
}
function mxNum(s){ if (s===undefined||s===null) return null; s = String(s).trim().replace(/\s/g,''); if (s==='') return null;
  if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g,''); else s = s.replace(',', '.');
  var v = Number(s); return isFinite(v) ? v : NaN; }
/* lee el estado, cuenta datos faltantes como la hoja de Excel y corre el núcleo */
/* ---------- gráficas SVG (barras y XY) ---------- */
function mxNice(lo, hi){ if (lo === hi){ hi = lo + 1; } var span = hi - lo, p = Math.pow(10, Math.floor(Math.log10(span/5))), st = [1,2,2.5,5,10].map(function(k){return k*p;}).filter(function(s){return span/s <= 7;})[0] || 10*p;
  return {lo: Math.floor(lo/st)*st, hi: Math.ceil(hi/st)*st, st: st}; }
/* tablero del simplex en HTML */
function mxTableaux(s, names, maxShow){
  var h = '', n = s.n, m = s.m, N = s.N, i, j, cn = [], keep = [];
  s.cols.forEach(function(cc, k){ cn.push(cc.k === 'x' ? (names[cc.i] || 'x'+(cc.i+1)) : cc.k + (cc.i+1));
    var t = s.types[cc.i]; if (cc.k === 'x' || (cc.k === 's' && t !== '=') || (cc.k === 'a' && t !== '≤')) keep.push(k); });
  var hist = s.hist.slice(0, maxShow || 40);
  hist.forEach(function(T, k){
    h += '<div class="tab-t">'+(k===0?'Tablero inicial':'Iteración '+k+': entra '+esc(cn[T.info.e])+', sale '+esc(cn[s.hist[k-1].B[T.info.l]])+', pivote '+mxFmt(T.info.piv, 4))+'</div>';
    h += '<div class="tscroll"><table class="ftab tabx"><thead><tr><th>Base</th>'+keep.map(function(j){return '<th>'+esc(cn[j])+'</th>';}).join('')+'<th>Solución</th></tr></thead><tbody>';
    for (i=0;i<m;i++) h += '<tr><td><b>'+esc(cn[T.B[i]])+'</b></td>'+keep.map(function(j){return '<td class="n">'+mxFmt(T.T[i][j], 3)+'</td>';}).join('')+'<td class="n"><b>'+mxFmt(T.rhs[i], 3)+'</b></td></tr>';
    var zrow = function(lab, arr, z){ return '<tr class="zr"><td><b>'+lab+'</b></td>'+keep.map(function(j){return '<td class="n">'+mxFmt(arr[j], 3)+'</td>';}).join('')+'<td class="n"><b>'+mxFmt(z, 3)+'</b></td></tr>'; };
    h += zrow('z (parte M)', T.dM, T.zM) + zrow('z (constante)', T.d0, T.z0) + '</tbody></table></div>';
  });
  return h;
}

/* Núcleo genérico: alimenta el intérprete XLI con los datos de la página y lee las mismas celdas que la hoja de Excel. */
function mxGen(c){
  var B = new XLI.Book(c.xl), M = c.cells;
  function v(x){ return (x === undefined || XLI.isE(x)) ? '' : x; }
  function feed(I){
    B.reset();
    for (var k in M.inputs){ var x = I.s[k]; B.set('Calculadora!' + M.inputs[k].cell, x === undefined || x === '' ? null : x); }
    for (var g in M.grids){ var G = M.grids[g], D = I.g[g]; if (!D) continue;
      for (var i=0;i<G.nr;i++){
        for (var j=0;j<G.nc;j++){ var x = D.cells[i][j]; B.set('Calculadora!' + XLI.cname(G.c + j) + (G.r + i), x == null ? null : x); }
        D.extra.forEach(function(col, k){ var x = col[i]; B.set('Calculadora!' + XLI.cname(G.c + G.nc + k) + (G.r + i), x == null || x === '' ? null : x); });
        if (G.names) B.set('Calculadora!B' + (G.r + i), D.rnRaw ? (D.rnRaw[i] || null) : null);
      }
      if (G.cnames) for (var j2=0;j2<G.nc;j2++) B.set('Calculadora!' + XLI.cname(G.c + j2) + G.namerow, D.cnRaw ? (D.cnRaw[j2] || null) : null);
    }
  }
  function cell(a){ return B.get(a.indexOf('!') < 0 ? 'Calculadora!' + a : a); }
  function num(x){ x = cell(x); return (typeof x === 'number' && isFinite(x)) ? x : null; }
  var K = function(I){
    feed(I);
    var R = {outs:{}, tabs:{}, checks:{}};
    for (var k in M.outs) R.outs[k] = v(cell(M.outs[k].cell));
    for (var t in M.tabs){ var T = M.tabs[t], rows = [], data = [], cols = [], hl = [];
      for (var j=0;j<T.nc;j++) cols.push(String(v(cell(XLI.cname(T.c + j) + (T.r - 1)))));
      for (var i=0;i<T.nr;i++){ rows.push(String(v(cell('B' + (T.r + i))))); var row = [], hr = [];
        for (j=0;j<T.nc;j++){ row.push(v(cell(XLI.cname(T.c + j) + (T.r + i))));
          var h = T.hl && T.hl[i + ',' + j]; if (h){ var key = '__hl' + t + i + '_' + j; if (!(key in B.F)) B.F[key] = '=AND(' + M.okref + '=1,' + h + ')'; hr.push(B.get(key) === true); } else hr.push(false); }
        data.push(row); hl.push(hr); }
      var xr = []; rows.forEach(function(r, i){ if (r !== '' || data[i].some(function(x){ return x !== ''; })) xr.push(i); });
      R.tabs[t] = {rows: xr.map(function(i){ return rows[i]; }), data: xr.map(function(i){ return data[i]; }), cols: cols, hl: xr.map(function(i){ return hl[i]; }), xrows: xr}; }
    for (var q in M.checks) R.checks[q] = v(cell(M.checks[q]));
    var C = M.chart;
    if (C){
      if (C.type === 'xy'){ var S = [];
        C.series.forEach(function(se){ var pts = [];
          for (var i=0;i<se.x.length;i++){ var a = num(se.x[i]), b = num(se.y[i]); if (a !== null && b !== null) pts.push([a, b]); }
          if (se.line) S.push({name: se.marker ? '' : se.name, pts: pts, kind: se.area ? 'area' : 'line', color: se.color, dash: se.dash});
          if (se.marker) S.push({name: se.name, pts: pts, kind: 'pts', r: Math.max(3, Math.min(8, (se.size || 8)*0.6)), color: se.color}); });
        S.forEach(function(s2){ if (s2.kind !== 'pts' && !s2.name){ var m = S.filter(function(z){ return z.kind === 'pts' && z.pts === s2.pts; })[0]; } });
        R.chart = {type:'xy', xl:C.xl, yl:C.yl, series:S};
      } else if (C.type === 'bar'){
        var cats = C.cats.map(function(a){ return String(v(cell(a))); }), keep = cats.map(function(x){ return x !== ''; });
        R.chart = {type:'bar', xl:C.xl, yl:C.yl, stacked:C.stacked, cats: cats.filter(function(_, i){ return keep[i]; }),
          series: C.series.map(function(se){ return {name: se.name, color: se.color, vals: se.vals.map(num).filter(function(_, i){ return keep[i]; })}; })};
      } else if (C.type === 'mgantt'){
        var mn = C.mach.map(function(a){ return String(v(cell(a))); }), jn = C.jobs.map(function(a){ return String(v(cell(a))); }), rows2 = [];
        mn.forEach(function(m, i){ if (m === '' || m === '#N/A') return; var bars = [];
          jn.forEach(function(j, q){ var a = num(C.start[q][i]), b = num(C.dur[q][i]); if (j !== '' && a !== null && b !== null && b > 0) bars.push({j: j, s: a, d: b, q: q}); });
          rows2.push({m: m, bars: bars}); });
        R.chart = {type:'mgantt', xl:C.xl, rows: rows2};
      } else if (C.type === 'gantt'){
        var cg = C.cats.map(function(a){ return String(v(cell(a))); }), st = C.series[0].vals.map(num), du = C.series[1].vals.map(num), kp = [];
        cg.forEach(function(x, i){ if (x !== '' && st[i] !== null && du[i] !== null) kp.push(i); });
        R.chart = {type:'gantt', xl:C.xl, yl:C.yl, cats: kp.map(function(i){ return cg[i]; }), start: kp.map(function(i){ return st[i]; }), dur: kp.map(function(i){ return du[i]; }),
          crit: kp.map(function(i){ return C.series[2] ? num(C.series[2].vals[i]) === 1 : false; }), slack: null, legend: C.legend};
      }
    }
    return R;
  };
  K.heads = function(I){ feed(I); var o = {};
    for (var g in M.grids){ var G = M.grids[g]; if (!G.chead) continue; o[g] = [];
      for (var j=0;j<G.nc;j++) o[g].push(String(v(cell(XLI.cname(G.c + j) + (G.r - 1))))); }
    return o; };
  K.rheads = function(I){ feed(I); var o = {};
    for (var g in M.grids){ var G = M.grids[g]; if (!G.rhead) continue; o[g] = [];
      for (var i=0;i<G.nr;i++) o[g].push(String(v(cell('B' + (G.r + i))))); }
    return o; };
  return K;
}
function mxK(c){ if (!KER[c.code] && c.xl) KER[c.code] = mxGen(c); return KER[c.code]; }
/* las fórmulas viajan comprimidas (gzip + base64) para que la página pese poco; se descomprimen al abrir la calculadora */
return { KER, mxNum, mxGen };
})();
