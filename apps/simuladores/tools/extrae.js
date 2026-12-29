/* node tools/extrae.js <APP_UNIVERSAL>: pasa a datos/ las 116 calculadoras del Libro 1 (hojas con fórmulas) y las 63 de matrices (Libros 13, 15 y 17), con sus motores y plantillas de Excel. */
const fs = require('fs'), SOLO = process.argv[3], A = process.argv[2], D = __dirname + '/../datos/', guion = f => [...fs.readFileSync(`${A}/calc/${f}.html`, 'utf8').matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const pl = s => String(s ?? '').replace(/\s+/g, ' ').trim(), nv = x => x === null || x === undefined || x === '' ? '' : x, U = u => /^[—–-]$/.test(pl(u)) ? '' : pl(u), tex = {}; fs.mkdirSync(D + 'xl', { recursive: true });

/* ---- Libro 1 ---- */
if (!SOLO) { const S = guion('l01_ingenieria_industrial'), [M, Z] = new Function(S[4] + ';return [META,DATA]')(), G = require('./guia_l01.js'), out = [];
  fs.writeFileSync(D + 'hf.js', S[1]); fs.writeFileSync(D + 'hf_ext.js', S[3]);
  for (const c of M) {
    const e = [], g = [], fe = s => { const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(s || ''); return m ? Math.round(Date.UTC(+m[1], m[2] - 1, +m[3]) / 864e5) + 25569 : ''; };
    const V151 = { E11: 42000, E12: .35, E13: 180, E14: 260, E15: 90, E16: 60000, E17: 12, E18: 1.45, E19: 95000 };
    for (const i of c.ins) { const op = i.list ? i.list.replace(/^"|"$/g, '').split(',') : null, q = { k: i.cell, sy: i.sym || '', l: pl(i.lab), u: U(i.unit), n: pl(i.hint) }; if (op) { q.op = op; q.v = Math.max(0, op.indexOf(i.ex)) + 1; } else if (i.date) { q.fe = 1; q.v = fe(i.ex); q.a = 1; q.z = 80000; q.i = 1; } else { const n = +String(i.ex ?? '').replace(/,/g, ''); q.v = i.ex == null || i.ex === '' || !isFinite(n) ? c.code === 'V.15.1' ? V151[i.cell] : '' : n; if (i.mn != null) q.a = i.mn; if (i.mx != null) q.z = i.mx; if (i.int) q.i = 1; } e.push(q); }
    c.grids.forEach((t, k) => { const dat = (G[c.code] || [])[k] || [], fil = t.rows.map((r, i) => { let j = 0; return r.map((x, col) => { if (x.t === 'lab') return { l: pl(x.v) }; if (x.t === 'nil') return {}; if (x.t === 'out') return { o: x.cell, nf: x.nf }; const y = nv((dat[i] || [])[j++]), ot = r.find(z => z.t === 'lab'), q = { k: x.cell, l: `${ot ? pl(ot.v) : (dat[i] && typeof dat[i][0] === 'string' && !x.txt ? dat[i][0] : 'Fila ' + (i + 1))} · ${pl(t.heads[col])}`, u: '', v: y, rj: k, q: 1 }; if (x.txt) q.tx = 1; e.push(q); return { k: x.cell }; }); }); g.push({ t: pl(t.title), n: pl(t.sub), op: t.optional ? 1 : 0, h: t.heads.map(pl), f: fil }); });
    const r = c.res.map((x, i) => { const pc = /%/.test(x.nf.replace(/"[^"]*"/g, '')), m = /[#0]\.([0#]+)/.exec(x.nf); return { k: 'R' + i, ce: x.cell, sy: x.sym, l: pl(x.lab), u: pc ? '%' : U(x.unit), m: pl(x.fx), d: m ? m[1].length : x.nf === 'General' || /^@/.test(x.nf) ? 2 : 0, ...(pc ? { pc: 1 } : {}), ...(/^d+[\/-]m/i.test(x.nf) ? { fe: 1 } : {}) }; });
    const P = Object.fromEntries((c.portada || []).map(p => [p[0], p[1]]));
    out.push({ mo: 'hoja', c: c.code, n: pl(c.name), d: pl(c.desc), b: pl(P.Fundamento), cu: pl(c.cuando), do: pl(c.donde), f: [...new Set(c.res.map(x => pl(x.fx)).filter(Boolean))], w: c.vars.map(v => `${v[0]}: ${v[1]}${v[2] ? ' (' + v[2] + ')' : ''}`), no: pl(P['Criterio profesional']), e, r, p: Math.max(0, c.res.findIndex(x => x.key)), s: c.res.map((x, i) => x.st ? { ce: x.st, l: pl(x.lab), c: pl(x.crit), a: '' } : null).filter(Boolean), g, tb: c.tables.map(t => ({ t: pl(t.title), h: t.heads.map(pl), f: t.rows.map(f => f.map(x => [x.cell, x.nf])) })), ch: c.charts, est: c.status, z: Z[c.code] });
  }
  fs.writeFileSync(D + 'calc/l01.json', JSON.stringify({ T: {}, c: out })); console.log('l01', out.length); }

/* ---- matrices ---- */
const fuera = /^(renderMat|mxLoadEx|mxInputs|mxUpdate|mxKpi|mxChart|mxChartTips|mxUnzip|mxState)$/;
/* quita funciones que dibujan la página: se corta desde «function nombre(» hasta la siguiente declaración de primer nivel */
function limpia(t) { const l = t.split('\n'), o = []; let q = false; for (const x of l) { const m = /^function (\w+)/.exec(x); if (m) q = fuera.test(m[1]); else if (/^(var|KER|\/\*)/.test(x)) q = false; if (!q) o.push(x); } return o.join('\n'); }
/* con un libro como segundo argumento solo se extrae ese; el Libro 25 usa el motor del 17 ampliado, que se renueva en nucleos.js */
let motor = '/* Núcleos de las calculadoras de matrices, tal como están en la app universal (tools/extrae.js) */\nconst NUC = {};\n';
for (const [l, f] of [['l13', 'l13_inv_operaciones'], ['l15', 'l15_proyectos'], ['l17', 'l17_planeacion'], ['l25', 'l25_decisiones']]) { if (SOLO && l !== SOLO) continue;
  const t = guion(f).find(x => /var DATA\s*=/.test(x)), i = t.search(/var DATA\s*=/), DA = new Function(t.slice(i).split('\n')[0] + ';return DATA')(), C = DA.calcs.filter(c => c.kind === 'mx');
  if (l === 'l25') { const nu = `NUC.l17 = (() => {\n${limpia(t.slice(0, i))}\nreturn { KER, mxNum, mxGen };\n})();\n`; if (SOLO) motor = fs.readFileSync(D + 'nucleos.js', 'utf8'); motor = motor.slice(0, motor.indexOf('NUC.l17 = ')) + nu; } else if (l !== 'l15') motor += `NUC.${l} = (() => {\n${limpia(t.slice(0, i))}\nreturn { KER, mxNum${l === 'l17' ? ', mxGen' : ''} };\n})();\n`;
  const out = C.map(c => { const e = [], g = [], r = [], s = [], X = c.ex; let gr = 'Datos';
    for (const L of c.lay) {
      if (L.k === 'in') { const q = { k: L.v, l: pl(L.l), u: U(L.u), n: pl(L.n) }; if (L.opts) { q.op = L.opts; q.v = Math.max(0, L.opts.indexOf(X[L.v])) + 1; } else { q.v = nv(X[L.v]); q.a = L.mn; q.z = L.mx; if (L.int) q.i = 1; } if (L.req === false) q.q = 1; e.push(q); }
      if (L.k === 'grid') { const k = g.length, fil = [], rn = X[L.id + '_rn'] || [], cn = X[L.id + '_cn'] || [], xx = X[L.id + '_x'] || [], da = X[L.id] || [], NR = L.rl, NC = L.cl; const nomF = i => pl(rn[i] || NR[i]), nomC = j => pl(cn[j] || NC[j]);
        if (L.names) { fil.push({ cn: 1, f: [{ l: pl(L.rname) || 'Nombre' }, ...NC.map((x, j) => { const q = { k: `cn:${L.id}:${j}`, l: `Nombre de ${pl(x)}`, u: '', v: nv(cn[j]), rj: k, tx: 1, q: 1, nm: 1 }; e.push(q); return { k: q.k, ph: pl(x) }; }), ...L.extra.map(() => ({}))] }); }
        for (let i = 0; i < L.nr; i++) { const f = []; if (L.redit) { const q = { k: `rn:${L.id}:${i}`, l: `Nombre de ${pl(NR[i])}`, u: '', v: nv(rn[i]), rj: k, tx: 1, q: 1, nm: 1 }; e.push(q); f.push({ k: q.k, ph: pl(NR[i]) }); } else f.push({ l: pl(NR[i]) });
          for (let j = 0; j < L.nc; j++) { const q = { k: `${L.id}:${i}:${j}`, l: `${nomF(i)} · ${nomC(j)}`, u: U(L.u), n: pl((L.notes[i] || [])[j]), v: nv((da[i] || [])[j]), a: L.mn, z: L.mx, rj: k, i_: i, j_: j }; if (L.int) q.i = 1; if (L.req === false) q.q = 1; e.push(q); f.push({ k: q.k }); }
          L.extra.forEach((x, m) => { const q = { k: `${L.id}_x:${m}:${i}`, l: `${nomF(i)} · ${pl(x.l)}`, u: '', n: pl(x.n), rj: k, i_: i }; const y = nv((xx[m] || [])[i]); if (x.opts) { q.op = x.opts; q.v = y === '' ? '' : x.opts.indexOf(y) + 1; } else { q.v = y; q.a = x.mn; q.z = x.mx; } if (x.req === false) q.q = 1; e.push(q); f.push({ k: q.k }); }); fil.push({ f }); }
        g.push({ id: L.id, t: pl(L.t).replace(/^[A-Z] · /, ''), n: '', h: [pl(L.rname && L.redit ? L.rname : ''), ...NC.map(pl), ...L.extra.map(x => pl(x.l))], f: fil.map(x => x.f), cn: L.names ? 1 : 0, nr: L.nrow, nc: L.ncol, NC: L.nc }); }
      if (L.k === 'out') r.push({ k: L.key, l: pl(L.l), u: U(L.u), m: pl(L.fx), d: L.d, ...(L.txt ? { t: 1 } : {}), ...(L.main ? { p: 1 } : {}) });
      if (L.k === 'chk') s.push({ k: L.key, l: pl(L.l), c: pl(L.c), a: pl(L.a) });
    }
    return { mo: 'mx', c: c.code, n: pl(c.name), d: pl(c.para), b: pl(c.base), f: c.forms.map(x => pl(x[0])), w: c.forms.map(x => pl(x[1])), e, r, p: Math.max(0, r.findIndex(x => x.p)), s, g, tb: c.lay.filter(L => L.k === 'tab').map(L => ({ k: L.key, t: pl(L.t), n: pl(L.note), e: pl(L.corner), h: L.cols.map(pl), d: L.d, tx: L.txt })), lay: c.lay.filter(L => /^(in|grid)$/.test(L.k)).map(({ notes, g, n, t, l: _, extra, ...L }) => ({ ...L, l: _, ...(extra ? { extra: extra.map(({ n, g, ...x }) => x) } : {}) })), caso: c.caso || null, ce: c.cells, z: c.xlz }; });
  fs.writeFileSync(D + `calc/${/l17|l25/.test(l) ? l : l + 'x'}.json`, JSON.stringify({ T: {}, c: out })); console.log(l, out.length);
}
fs.writeFileSync(D + 'nucleos.js', motor);

/* ---- plantillas de Excel: solo de estas calculadoras ---- */
for (const l of ['l01', 'l13', 'l15', 'l17', 'l25']) { if (SOLO && l !== SOLO) continue; const w = {}; new Function('window', fs.readFileSync(`${A}/xl/${l}.js`, 'utf8'))(w); const O = w.CIU_XLD[l]; for (const c of JSON.parse(fs.readFileSync(D + `calc/${/l01|l17|l25/.test(l) ? l : l + 'x'}.json`)).c) { const p = O[c.c]; if (!p) { console.log('sin plantilla', l, c.c); continue; } fs.writeFileSync(D + `xl/${l}-${c.c}.json`, JSON.stringify(p)); } }
for (const f of ['excel_superior.js', 'excel_vivo.js', 'motor_hoja.js']) fs.copyFileSync(`${A}/${f}`, D + f);
