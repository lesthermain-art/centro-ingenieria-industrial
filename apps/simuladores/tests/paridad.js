/* Precisión: compara cada simulador convertido con el motor original de su calculadora, en su caso guardado y en N casos al azar dentro de los límites.
   Uso: node tests/paridad.js <3_DATOS_EJECUTABLES> [N=60] [libro] */
const fs = require('fs'), path = require('path'), vm = require('vm'), D = process.argv[2], N = +(process.argv[3] || 60), SOLO = process.argv[4], R = path.join(__dirname, '..');
const g = vm.createContext({ console, structuredClone }); vm.runInContext(['funciones', 'fxe', 'calculadora'].map(f => fs.readFileSync(R + '/src/core/' + f + '.js', 'utf8')).join('\n') + '\nglobalThis.FXE=FXE;globalThis.CALC=CALC;', g); const { FXE, CALC } = g;
let sem = 12345; const az = () => (sem = (sem * 1103515245 + 12345) % 2147483648) / 2147483648;
const igual = (a, b) => { const v = x => x === '' || x === null || x === undefined || x === '—' || x === false && 0; if (v(a) && v(b)) return true; if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b)); if (a && a.re !== undefined) return Math.abs(a.re - b.re) + Math.abs(a.im - b.im) < 1e-9; const q = s => String(s).replace(/["”]/g, '″'); return q(a) === q(b); };
const EST = { ok: 'CUMPLE', warn: 'REVISAR', bad: 'NO CUMPLE', na: '' }; let casos = 0, vals = 0, dif = [], tot = 0, blancos = 0, estricto = 0, tir = 0;
for (const f of fs.readdirSync(R + '/datos/calc').filter(f => /^(l0[2-9]|l1\d|[a-z]2\d)\.json$/.test(f) && (!SOLO || f.startsWith(SOLO)))) {
  const lib = f.slice(0, 3), P = JSON.parse(fs.readFileSync(R + '/datos/calc/' + f)), O = JSON.parse(fs.readFileSync(path.join(D, lib + '.json'))), M = require(path.join(D, 'motores', (lib[1] === '2' ? 'l12' : lib) + '.js')); Object.assign(FXE.tablas, P.T); if (O.tables && lib !== 'l03') Object.assign(M.TABLES, O.tables);
  for (const c of P.c) {
    const o = O.calcs.find(x => x.code === c.c && x.kind !== 'mx'); tot++; let malo = null; const id = (x, i) => x.o || x.k;
    const orig = lib === 'l02' ? (o.ins.map(i => i.id)) : lib === 'l03' ? o.ins.map(i => i.id) : o.inputs.filter(i => !i.text).map(i => i.v);
    if (lib === 'l03') M.compileCalc(o); else if (lib !== 'l02') M.compileCalc(o);
    for (let n = 0; n <= N && !malo; n++) {
      const v = CALC.valores(c); if (n) for (const e of c.e) { if (n % 3 === 0 && az() < .5) continue; if (e.op || e.ot) { const m = e.op ? e.op.length : P.T['TAB_' + e.ot].length; v[e.k] = 1 + Math.floor(az() * m); } else { const [a, z] = CALC.rango(e, e.v); let x = n % 5 === 0 ? (az() < .5 ? a : z) : a + (z - a) * az(); if (e.i) x = Math.round(x); v[e.k] = +x.toPrecision(6); if (e.a !== undefined) v[e.k] = Math.max(e.a, v[e.k]); if (e.z !== undefined) v[e.k] = Math.min(e.z, v[e.k]); } }
      let h; try { h = CALC.corre(c, v); } catch (e) { malo = 'falla ' + e.message.slice(0, 200); break; } let ref = {}, chk = [];
      if (lib === 'l02') { const V = {}, L = {}; o.ins.forEach((i, j) => { const e = c.e[j]; if (i.k === 'num') V[i.id] = v[e.k]; else { const q = i.opts[v[e.k] - 1]; V[i.id] = q[1]; L[i.id] = q[0]; } }); const r = M.run(o, O.NT, V, L, o.table && o.table.rows); [...(o.aux || []), ...o.outs].forEach(i => ref[i.id] = r.aux[i.id] ?? r.outs[i.id]); chk = r.checks.map(x => EST[x.st]); if (n === 0) o.outs.forEach(i => { if (!igual(o.caso.outs[i.id], ref[i.id])) malo = 'caso guardado ' + i.id; }); }
      else if (lib === 'l03') { const V = {}; o.ins.forEach((i, j) => { const e = c.e[j]; V[i.id] = i.kind === 'sel' ? i.opts[v[e.k] - 1][0] : v[e.k]; }); const r = M.evalCalc(o, M.toBase(o, { v: V, u: {} })); if (!r) continue; ref = r; chk = r._checks.map(x => ['', 'CUMPLE', 'REVISAR', 'NO CUMPLE'][x || 0]); }
      else { const V = {}; o.inputs.filter(i => !i.text).forEach((i, j) => { const e = c.e[j]; V[i.v] = i.sel ? i.sel[v[e.k] - 1] : i.seltab ? O.tables[i.seltab].rows[v[e.k] - 1][0] : v[e.k]; }); const r = M.runCalc(o, V, {}); ref = r.vals; chk = r.checks; }
      const LL = lib === 'l02' || lib === 'l03' ? [...(o.aux || []), ...o.outs].map(x => x.id) : o.calc.map(x => x.v); casos++;
      const Mn = {}; c.r.forEach(x => Mn[x.k] = x); for (const x of c.r) { const k0 = x.o || x.k; const a = h.c[x.k], b = ref[k0]; vals++; if (a === '') blancos++; if (a === '' && b !== '' && lib === 'l02') { estricto++; continue; } if (/RATE|IRR/.test(x.x) && typeof a === 'number' && (b === '' || b < -99.9)) { tir++; continue; } if (!igual(a, b)) { malo = `caso ${n} ${x.k}: simulador ${JSON.stringify(a)} original ${JSON.stringify(b)}  ${x.x.slice(0, 160)}  ${JSON.stringify(v).slice(0, 300)}`; break; } }
      if (!malo) h.sem.forEach((x, i) => { vals++; if (!igual(x.t, chk[i]) && !(lib === 'l02' && x.t === '')) malo = `caso ${n} criterio ${i}: ${x.t} / ${chk[i]}  ${c.s[i].x.slice(0, 200)}`; });
    }
    if (malo) dif.push(`${lib} ${c.c} ${malo}`);
  }
}
console.log(`${tot} simuladores, ${casos} casos, ${vals} valores (${blancos} en blanco por dato imposible; ${estricto} donde el original seguía con un dato en blanco; ${tir} tasas que el original no encontraba), ${dif.length} con diferencias`); dif.slice(0, 45).forEach(d => console.log(d)); process.exit(dif.length ? 1 : 0);
