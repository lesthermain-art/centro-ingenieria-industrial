/* Corrige RATE e IRR en las calculadoras web y en sus Excel (Libro 12: B-01, B-03, C-01, C-02, C-04, C-05, D-03, F-01; Libro 15: SP-02).
   El método original (Newton desde 10 %) se conserva: si converge a una raíz válida, el resultado no cambia. Si falla o cae en −100 %, se busca la raíz por cambio de signo.
   Uso: require('./corrige_tir.js').web(texto) y .hoja(xml) */
const SEG = `/* TIR segura */
function RAIZ_TIR(f, x0){ var p=[], a=null, best=null, i, r, y; for(i=0;i<=900;i++){ r=Math.exp(-9+i*0.02)-1; y=f(r); if(isFinite(y)){ if(y===0) return r; if(a&&a[1]*y<0){ var d=Math.abs((a[0]+r)/2-x0); if(!best||d<best[2]) best=[a[0],r,d]; } a=[r,y]; } }
  if(!best) throw ERR; var u=best[0], w=best[1], fu=f(u); for(i=0;i<200;i++){ var c=(u+w)/2, fc=f(c); if(fu*fc<=0) w=c; else { u=c; fu=fc; } } return (u+w)/2; }
function TIR_SEGURA(viejo, f, x0){ var x; try { x=viejo(); if(isFinite(x)&&x>-0.999){ var h=1e-6*Math.max(1,Math.abs(x)), a=f(x-h), b=f(x+h); if(a*b<=0) return x; } } catch(e){} return RAIZ_TIR(f, x0); }
function SEGURAS(O){ var R=O.RATE, I=O.IRR; if(R) O.RATE=function(n,pmt,pv,fv,t,g){ var A=arguments, V=fv||0, T=t||0; if(![n,pmt,pv,V].every(isFinite)||n<=0) throw ERR; return TIR_SEGURA(function(){ return R.apply(O,A); }, function(r){ var q=Math.pow(1+r,-n); return pv+pmt*(1+r*T)*(Math.abs(r)<1e-9?n:(1-q)/r)+V*q; }, g===undefined?0.1:g); };
  if(I) O.IRR=function(v,g){ var A=arguments, a=NUMS([v]); if(!a.some(function(x){return x>0;})||!a.some(function(x){return x<0;})) throw ERR; return TIR_SEGURA(function(){ return I.apply(O,A); }, function(r){ var s=0; for(var i=a.length-1;i>=0;i--) s=s/(1+r)+a[i]; return s; }, g===undefined?0.1:g); }; }
`;
function web(t) {
  if (t.includes('/* TIR segura */')) return t; let n = 0;
  const pon = (nom, ini) => { const i = t.indexOf(ini); if (i < 0) return; let p = 0, j = t.indexOf('{', i), q = ''; for (; j < t.length; j++) { const c = t[j]; if (q) { if (c === '\\') j++; else if (c === q) q = ''; } else if (c === "'" || c === '"') q = c; else if (c === '{') p++; else if (c === '}' && !--p) break; } while (t[j] !== ';') j++; t = t.slice(0, j + 1) + '\n' + SEG + 'SEGURAS(' + nom + ');\n' + t.slice(j + 1); n++; };
  if (/IRR: function\(v,g\)/.test(t)) pon('FIN', 'var FIN = {'); else pon('F', (t.match(/(?:var|const|let) F ?= ?\{/) || ['¿?'])[0]);
  if (n !== 1) throw Error('no encontré el motor'); return t;
}
/* parte los argumentos de una llamada respetando paréntesis */
function args(s, i) { let p = 0, a = [], k = i, j = i; for (; j < s.length; j++) { const c = s[j]; if (c === '(') p++; else if (c === ')') { if (!p) break; p--; } else if (c === ',' && !p) { a.push(s.slice(k, j)); k = j + 1; } } a.push(s.slice(k, j)); return [a, j]; }
function formula(f) {
  if (/>-0\.999,/.test(f)) return f; const m = /\b(RATE|IRR)\(/.exec(f); if (!m) return f; const [a, j] = args(f, m.index + m[0].length); let r;
  /* una raíz solo vale si es mayor que −99.9 %: IF(x>-0.999,x,NA()) descarta las que no tienen sentido */
  const vale = x => `IF(${x}>-0.999,${x},NA())`, cadena = l => l.map(vale).reduceRight((q, x) => q ? `IFERROR(${x},${q})` : x, '');
  if (m[1] === 'RATE') { const [n, p, v] = a, b = `${n},${p},${v},${a[3] || '0'}`; r = cadena([`RATE(${b})`, `RATE(${b},0,-(${p})/(${v}))`, `RATE(${b},0,(-((${p})*(${n})+(${a[3] || '0'}))/(${v}))^(1/(${n}))-1)`]); }
  else r = cadena(['', ',0.5', ',2', ',10', ',-0.2', ',-0.5', ',-0.8', ',-0.9', ',-0.97', ',-0.99'].map(g => `IRR(${a[0]}${g})`));
  return f.slice(0, m.index) + r + f.slice(j + 1);
}
const hoja = x => x.replace(/(<f[^>]*>)([^<]*\b(?:RATE|IRR)\([^<]*)(<\/f>)/g, (_, a, f, c) => a + formula(f.replace(/&gt;/g, '>')).replace(/>/g, '&gt;') + c);
const CUALES = { l12: ['B-01', 'B-03', 'C-01', 'C-02', 'C-04', 'C-05', 'D-03', 'F-01'], l15: ['SP-02'] };
module.exports = { web, hoja, formula, CUALES };
/* node tools/corrige_tir.js <APP_UNIVERSAL> <salida>: páginas calc/ y plantillas xl/ corregidas (js para el paquete, json para el enlace) */
if (require.main === module) { const fs = require('fs'), F = require('../datos/fflate.js'), [A, O] = process.argv.slice(2); for (const d of ['calc', 'xl']) fs.mkdirSync(O + '/' + d, { recursive: true });
  for (const f of ['l12_economia', 'l15_proyectos']) fs.writeFileSync(`${O}/calc/${f}.html`, web(fs.readFileSync(`${A}/calc/${f}.html`, 'utf8')));
  for (const l in CUALES) { const w = {}; new Function('window', fs.readFileSync(`${A}/xl/${l}.js`, 'utf8'))(w); const D = w.CIU_XLD[l], M = []; for (const c of CUALES[l]) { const z = JSON.parse(F.strFromU8(F.inflateSync(new Uint8Array(Buffer.from(D[c].z, 'base64'))))); let n = 0; for (const p in z) if (/worksheets\/sheet/.test(p)) { const x = hoja(z[p]); n += x !== z[p]; z[p] = x; } if (!n) throw Error('sin cambios ' + c); D[c].z = Buffer.from(F.deflateSync(F.strToU8(JSON.stringify(z)), { level: 9 })).toString('base64'); M.push(c); }
    const j = JSON.stringify(D); fs.writeFileSync(`${O}/xl/${l}.js`, `(window.CIU_XLD=window.CIU_XLD||{})["${l}"]=${j};`); fs.writeFileSync(`${O}/xl/${l}.json`, j); console.log(l, M.join(' '), j.length); } }
