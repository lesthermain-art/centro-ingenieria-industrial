/* Excel de las calculadoras de tablas: llena la plantilla ya aprobada de cada una con los datos en pantalla.
   Sin internet las plantillas van dentro del archivo; en el enlace se bajan una por una de la carpeta xl. */
const XLT = (() => {
  let img = null; const memo = {};
  const trae = async n => { const d = document.getElementById('xl-' + n); if (d) return JSON.parse(d.textContent); const j = (window.XLG || {})[n], a = j === undefined ? n : 'g' + String(j).padStart(2, '0'), r = await fetch('xl/' + a + '.json'); if (!r.ok) throw Error('sin plantilla ' + n); const w = await r.json(); return j === undefined ? w : w[n]; };
  function valores(c, v, paq) {
    const o = {}, pon = (k, x) => { if (k in paq.c) o[k] = x; }; let n = 0;
    for (const e of c.e) { let x = v[e.k]; x = e.op ? x === '' || x == null ? '' : e.op[x - 1] ?? '' : x === '' || x == null ? '' : e.fe ? APP.iso(x) : String(x); if (c.mo === 'hoja') { pon('@' + e.k, x); pon('i_' + e.k, x); } else { const m = /^(rn|cn):(.+)$/.exec(e.k), g = /^(.+)_x:(\d+):(\d+)$/.exec(e.k); pon(JSON.stringify(m ? { [m[1]]: m[2] } : g ? { gx: `${g[1]}:${g[2]}:${g[3]}` } : e.rj !== undefined ? { gc: e.k } : { s: e.k }), x); } }
    return o;
  }
  async function excel(s, v, cab = {}) { const n = s.lib + '-' + s.cod, paq = memo[n] || (memo[n] = await trae(n)); if (paq.m && Object.keys(paq.m).length && !img) img = await trae('imagenes'); return CIU_XL.armar(paq, img || {}, valores(s.uni, v, paq), fflate, { cab }); }
  return { excel, valores };
})();
