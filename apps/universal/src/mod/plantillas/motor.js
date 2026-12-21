/* Motor de fórmulas de las plantillas: evalúa la misma sintaxis de Excel que usan los archivos .xlsx,
   con las mismas reglas (celda vacía, "" de fórmula, errores que IFERROR deja en blanco). */
(function(raiz){
'use strict';
function ERR(t){ var e = new Error(t || '#VALOR'); e.xl = true; return e; }
// ---------- análisis léxico y sintáctico
function lexer(s){
  var t = [], i = 0, m;
  var re = /\s*(?:(\d+(?:\.\d+)?)|("(?:[^"])*")|(\{\??[A-Za-z0-9_]*(?:\.[A-Za-z0-9_]+)?\})|([A-Z][A-Z0-9]*)(?=\()|(<=|>=|<>|[-+*\/^&=<>(),]))/y;
  while (i < s.length) {
    re.lastIndex = i; m = re.exec(s);
    if (!m || m[0].length === 0) { if (/^\s+$/.test(s.slice(i))) break; throw new Error('No se entiende: ' + s.slice(i)); }
    i = re.lastIndex;
    if (m[1]) t.push({k:'n', v:parseFloat(m[1])});
    else if (m[2]) t.push({k:'s', v:m[2].slice(1, -1)});
    else if (m[3]) t.push({k:'r', v:m[3]});
    else if (m[4]) t.push({k:'f', v:m[4]});
    else t.push({k:'o', v:m[5]});
  }
  return t;
}
function parse(s){
  var t = lexer(s), p = 0;
  function pk(){ return t[p]; }
  function op(v){ return t[p] && t[p].k === 'o' && t[p].v === v; }
  function cmp(){ var a = cat(); while (t[p] && t[p].k === 'o' && /^(=|<>|<|>|<=|>=)$/.test(t[p].v)) { var o = t[p++].v; a = {k:'b', o:o, a:a, b:cat()}; } return a; }
  function cat(){ var a = add(); while (op('&')) { p++; a = {k:'b', o:'&', a:a, b:add()}; } return a; }
  function add(){ var a = mul(); while (op('+') || op('-')) { var o = t[p++].v; a = {k:'b', o:o, a:a, b:mul()}; } return a; }
  function mul(){ var a = pw(); while (op('*') || op('/')) { var o = t[p++].v; a = {k:'b', o:o, a:a, b:pw()}; } return a; }
  function pw(){ var a = un(); while (op('^')) { p++; a = {k:'b', o:'^', a:a, b:un()}; } return a; }
  function un(){ if (op('-')) { p++; return {k:'neg', a:un()}; } if (op('+')) { p++; return un(); } return at(); }
  function at(){
    var x = t[p++]; if (!x) throw new Error('Fórmula incompleta: ' + s);
    if (x.k === 'n') return {k:'n', v:x.v};
    if (x.k === 's') return {k:'s', v:x.v};
    if (x.k === 'r') { var m = x.v.match(/^\{(\?)?([A-Za-z0-9_]*)(?:\.([A-Za-z0-9_]+))?\}$/); return {k:'ref', opt:!!m[1], a:m[2], b:m[3] || null}; }
    if (x.k === 'f') { p++; var args = []; if (!op(')')) { args.push(cmp()); while (op(',')) { p++; args.push(cmp()); } } if (!op(')')) throw new Error('Falta ) en ' + s); p++; return {k:'fn', f:x.v, args:args}; }
    if (x.k === 'o' && x.v === '(') { var e = cmp(); if (!op(')')) throw new Error('Falta ) en ' + s); p++; return e; }
    throw new Error('Inesperado ' + x.v + ' en ' + s);
  }
  var e = cmp(); if (p < t.length) throw new Error('Sobra texto en ' + s); return e;
}
// referencias simples obligatorias (para dejar en blanco si falta un dato)
function refs(ast, out){
  out = out || {req:[], row:[]};
  (function w(n){
    if (!n) return;
    if (n.k === 'ref') { if (!n.opt && !n.b) out.req.push(n.a); if (!n.opt && n.a === '' && n.b) out.row.push(n.b); }
    if (n.a && typeof n.a === 'object') w(n.a); if (n.b && typeof n.b === 'object') w(n.b);
    if (n.args) n.args.forEach(w);
  })(ast);
  return out;
}
// ---------- semántica de Excel
function num(v){ if (v === null || v === undefined) return 0; if (typeof v === 'number') return v; if (typeof v === 'boolean') return v ? 1 : 0; throw ERR('#VALOR'); }
function rango(v){ return Array.isArray(v); }
function plano(args){ var o = []; args.forEach(function(a){ if (rango(a)) o.push.apply(o, a); else o.push({__s:a}); }); return o; }
function nums(args){ var o = []; args.forEach(function(a){ if (rango(a)) a.forEach(function(x){ if (typeof x === 'number') o.push(x); }); else o.push(num(a)); }); return o; }
function tipo(v){ return typeof v === 'number' ? 0 : typeof v === 'string' ? 1 : 2; }
function comparar(a, b){
  if (a === null || a === undefined) a = (typeof b === 'string') ? '' : (typeof b === 'boolean' ? false : 0);
  if (b === null || b === undefined) b = (typeof a === 'string') ? '' : (typeof a === 'boolean' ? false : 0);
  var ta = tipo(a), tb = tipo(b);
  if (ta !== tb) return ta - tb;
  if (ta === 1) { a = a.toLowerCase(); b = b.toLowerCase(); }
  if (ta === 2) { a = a ? 1 : 0; b = b ? 1 : 0; }
  return a < b ? -1 : a > b ? 1 : 0;
}
function criterio(c){
  if (c === null || c === undefined) c = '';
  if (typeof c === 'number') return function(x){ return typeof x === 'number' && Math.abs(x - c) < 1e-12; };
  var m = String(c).match(/^(<=|>=|<>|<|>|=)?(.*)$/), o = m[1] || '=', v = m[2];
  if (!m[1] && v === '?*') return function(x){ return typeof x === 'string' && x.length > 0; };
  var n = v !== '' && !isNaN(+v) ? +v : null;
  return function(x){
    if (x === null || x === undefined) { if (o === '=' && v === '') return true; if (o === '<>' && v !== '') return true; return false; }
    var y = n !== null ? n : v; if (n !== null && typeof x !== 'number') return o === '<>';
    if (n === null && typeof x !== 'string') return o === '<>';
    var r = comparar(x, y);
    return o === '=' ? r === 0 : o === '<>' ? r !== 0 : o === '<' ? r < 0 : o === '>' ? r > 0 : o === '<=' ? r <= 0 : r >= 0;
  };
}
function edate(s, m){ var d = new Date(Date.UTC(1899, 11, 30) + Math.floor(num(s)) * 864e5); var y = d.getUTCFullYear(), mo = d.getUTCMonth() + Math.trunc(num(m)), dd = d.getUTCDate();
  var u = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate(); var r = Date.UTC(y, mo, Math.min(dd, u)); return Math.round((r - Date.UTC(1899, 11, 30)) / 864e5); }
var FN = {
  SUM: function(a){ return nums(a).reduce(function(s, x){ return s + x; }, 0); },
  COUNT: function(a){ var n = 0; a.forEach(function(x){ if (rango(x)) x.forEach(function(y){ if (typeof y === 'number') n++; }); else if (typeof x === 'number') n++; }); return n; },
  COUNTA: function(a){ var n = 0; a.forEach(function(x){ if (rango(x)) x.forEach(function(y){ if (y !== null && y !== undefined) n++; }); else n++; }); return n; },
  COUNTIF: function(a){ var f = criterio(a[1]), r = rango(a[0]) ? a[0] : [a[0]]; return r.filter(f).length; },
  SUMIF: function(a){ var f = criterio(a[1]), r = a[0], s = a[2] || a[0], t = 0; r.forEach(function(x, i){ if (f(x) && typeof s[i] === 'number') t += s[i]; }); return t; },
  MAX: function(a){ var v = nums(a); return v.length ? Math.max.apply(null, v) : 0; },
  MIN: function(a){ var v = nums(a); return v.length ? Math.min.apply(null, v) : 0; },
  AVERAGE: function(a){ var v = nums(a); if (!v.length) throw ERR('#DIV/0'); return v.reduce(function(s, x){ return s + x; }, 0) / v.length; },
  ABS: function(a){ return Math.abs(num(a[0])); },
  ROUND: function(a){ var f = Math.pow(10, num(a[1])); var x = num(a[0]) * f; return (x < 0 ? -Math.round(-x) : Math.round(x)) / f; },
  MOD: function(a){ var n = num(a[0]), d = num(a[1]); if (d === 0) throw ERR('#DIV/0'); return n - d * Math.floor(n / d); },
  AND: function(a){ return nums(a).every(function(x){ return x !== 0; }); },
  OR: function(a){ return nums(a).some(function(x){ return x !== 0; }); },
  N: function(a){ return typeof a[0] === 'number' ? a[0] : typeof a[0] === 'boolean' ? (a[0] ? 1 : 0) : 0; },
  EDATE: function(a){ return edate(a[0], a[1]); }
};
function ev(n, ctx){
  switch (n.k) {
    case 'n': case 's': return n.v;
    case 'ref': return ctx.ref(n);
    case 'neg': return -num(ev(n.a, ctx));
    case 'b':
      var a = ev(n.a, ctx), b = ev(n.b, ctx);
      if (rango(a) || rango(b)) throw ERR('#VALOR');
      switch (n.o) {
        case '+': return num(a) + num(b);
        case '-': return num(a) - num(b);
        case '*': return num(a) * num(b);
        case '/': var d = num(b); if (d === 0) throw ERR('#DIV/0'); return num(a) / d;
        case '^': return Math.pow(num(a), num(b));
        case '&': return String(a === null ? '' : a) + String(b === null ? '' : b);
        case '=': return comparar(a, b) === 0; case '<>': return comparar(a, b) !== 0;
        case '<': return comparar(a, b) < 0; case '>': return comparar(a, b) > 0;
        case '<=': return comparar(a, b) <= 0; case '>=': return comparar(a, b) >= 0;
      }
    case 'fn':
      if (n.f === 'IF') { var c = ev(n.args[0], ctx); if (rango(c)) throw ERR(); return (typeof c === 'string' ? (function(){ throw ERR(); })() : num(c) !== 0) ? ev(n.args[1], ctx) : (n.args.length > 2 ? ev(n.args[2], ctx) : false); }
      if (n.f === 'IFERROR') { try { var v = ev(n.args[0], ctx); if (typeof v === 'number' && !isFinite(v)) throw ERR(); return v; } catch (e) { if (!e.xl) throw e; return ev(n.args[1], ctx); } }
      var f = FN[n.f]; if (!f) throw new Error('Función no admitida: ' + n.f);
      var RG = /^(SUM|COUNT|COUNTA|COUNTIF|SUMIF|MAX|MIN|AVERAGE|AND|OR)$/.test(n.f);
      return f(n.args.map(function(x){ var v = ev(x, ctx); return (RG && x.k === 'ref' && !rango(v)) ? [v] : v; }));
  }
  throw new Error('nodo ' + n.k);
}
var cache = {};
function compilar(expr){ if (!cache[expr]) { var ast = parse(expr); cache[expr] = {ast:ast, r:refs(ast)}; } return cache[expr]; }
// Evalúa como en el Excel: =IF(OR(req=""),"",IFERROR(expr,""))
function blanco(v){ return v === null || v === undefined || v === ''; }
function calcular(expr, ctx, extra){
  var c = compilar(expr), i;
  for (i = 0; i < c.r.req.length; i++) if (blanco(ctx.ref({a:c.r.req[i], b:null}))) return '';
  for (i = 0; i < c.r.row.length; i++) if (blanco(ctx.ref({a:'', b:c.r.row[i]}))) return '';
  if (extra) for (i = 0; i < extra.length; i++) if (blanco(extra[i])) return '';
  try { var v = ev(c.ast, ctx); if (typeof v === 'number' && !isFinite(v)) return ''; if (rango(v)) return ''; return v; }
  catch (e) { if (e.xl) return ''; throw e; }
}
// ---------- plantilla completa
// datos: {campos:{id:valor}, tablas:{tid:[{col:valor}]}} con valores ya convertidos (número, texto, serial de fecha, fracción de hora) o null
function resolver(P, datos){
  var res = {}, calc = {}, tdef = {};
  P.sec.forEach(function(s){ if (s.k === 'tabla') tdef[s.id] = s; });
  function filas(tid){ var t = tdef[tid]; var f = (datos.tablas && datos.tablas[tid]) || []; var n = t.etq ? t.etq.length : Math.max(f.length, 0); var o = []; for (var i = 0; i < n; i++) o.push(f[i] || {}); return o; }
  // columnas calculadas por fila
  var celdas = {};
  Object.keys(tdef).forEach(function(tid){
    var t = tdef[tid]; var fs = filas(tid);
    celdas[tid] = fs.map(function(row){
      var r = {}; t.cols.forEach(function(c){ if (c.tipo !== 'calc') r[c.id] = val(row[c.id]); });
      return r;
    });
  });
  function val(v){ return (v === undefined || v === '') ? null : v; }
  var resIds = {}; P.res.forEach(function(r){ resIds[r.id] = 1; });
  function refGlobal(n){
    if (n.b) {
      var t = tdef[n.a]; if (!t) throw new Error('Tabla ' + n.a);
      if (n.b === 'crit') { var cr = t.crit; return celdas[n.a].slice(Math.min.apply(null, cr), Math.max.apply(null, cr) + 1).map(function(r){ return r.est === undefined ? null : r.est; }); }
      return celdas[n.a].map(function(r){ return r[n.b] === undefined ? null : r[n.b]; });
    }
    if (resIds[n.a]) { if (!(n.a in res)) evalRes(n.a); return res[n.a]; }
    var v = datos.campos[n.a]; return val(v);
  }
  Object.keys(tdef).forEach(function(tid){
    var t = tdef[tid];
    t.cols.forEach(function(c){ if (c.tipo !== 'calc') return;
      celdas[tid].forEach(function(row){
        row[c.id] = calcular(c.f, {ref:function(n){ if (n.a === '' && n.b) { var v = row[n.b]; return v === undefined ? null : v; } return refGlobal(n); }});
      });
    });
  });
  var enCurso = {};
  function evalRes(id){
    if (enCurso[id]) throw new Error('Ciclo en ' + id); enCurso[id] = 1;
    var r = P.res.filter(function(x){ return x.id === id; })[0];
    res[id] = calcular(r.e, {ref:refGlobal});
  }
  P.res.forEach(function(r){ if (!(r.id in res)) evalRes(r.id); });
  var sem = {};
  P.res.forEach(function(r){ if (!r.sem) return; var x = res[r.id];
    if (blanco(x)) { sem[r.id] = ''; return; }
    var ctx = {ref:function(n){ return n.a === 'x' && !n.b ? x : refGlobal(n); }};
    var okE = r.sem[0].replace(/\bx\b/g, '{x}'), rvE = r.sem[1].replace(/\bx\b/g, '{x}');
    var a = calcular('IF(' + okE + ',"CUMPLE",IF(' + rvE + ',"REVISAR","NO CUMPLE"))', ctx);
    sem[r.id] = a;
  });
  // datos que faltan
  var falt = {};
  P.res.forEach(function(r){ var c = compilar(r.e); c.r.req.forEach(function(id){ if (!resIds[id]) falt[id] = 1; });
    if (r.sem) [r.sem[0], r.sem[1]].forEach(function(e){ compilar(e.replace(/\bx\b/g, '{x}')).r.req.forEach(function(id){ if (id !== 'x' && !resIds[id]) falt[id] = 1; }); }); });
  var faltan = Object.keys(falt).filter(function(id){ return blanco(datos.campos[id]); });
  var graf = P.graf.vals.map(function(v){ var c = calcular('N(' + v + ')', {ref:refGlobal}); return c === '' ? 0 : c; });
  return {res:res, sem:sem, celdas:celdas, faltan:faltan, graf:graf};
}
function fechaASerial(s){ if (!s) return null; var m = String(s).match(/^(\d{4})-(\d{2})-(\d{2})$/) || null; if (!m) { var k = String(s).match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/); if (!k) return null; m = [0, k[3], k[2], k[1]]; }
  return Math.round((Date.UTC(+m[1], +m[2] - 1, +m[3]) - Date.UTC(1899, 11, 30)) / 864e5); }
function serialAFecha(n){ var d = new Date(Date.UTC(1899, 11, 30) + Math.round(n) * 864e5); return d.toISOString().slice(0, 10); }
function horaAFraccion(s){ var m = String(s || '').match(/^(\d{1,2}):(\d{2})/); return m ? (+m[1] * 60 + +m[2]) / 1440 : null; }
var API = {parse:parse, calcular:calcular, resolver:resolver, fechaASerial:fechaASerial, serialAFecha:serialAFecha, horaAFraccion:horaAFraccion};
if (typeof module !== 'undefined' && module.exports) module.exports = API; else raiz.MOTOR = API;
})(this);
