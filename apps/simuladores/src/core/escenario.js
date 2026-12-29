/* Escenario universal: dibuja una escena del tema con los datos reales de la calculadora. Lo que tiene borde celeste se arrastra y cambia el cálculo.
   Las escenas usan un espacio de 400 × 240 que se ajusta a cualquier pantalla; los rótulos se colocan después, sin encimarse. */
const ESCENAS = {};
const ESCENARIO = (() => {
  const TAU = Math.PI * 2, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), fr = x => x - Math.floor(x);
  const corto = (s, n = 30) => { s = String(s).replace(/\s*\(.*$/, '').split(/[:;,]/)[0].replace(/^(Cantidad de|Número de|Valor de(l)?|Total de) /i, '').trim(); if (s.length > n) { const p = s.slice(0, n).replace(/\s+\S*$/, ''); s = (p || s.slice(0, n)).replace(/\s+(de|del|la|el|los|las|por|para|con|en|y|a|que|al|un|una|se)$/i, '') + '…'; } return /^[a-zà-ÿ]/.test(s) ? s.charAt(0).toUpperCase() + s.slice(1) : s; };
  /* nombre corto propio dentro de la calculadora: si dos datos quedarían iguales, conserva la parte que los distingue */
  function nombre(c, q, n = 46) { const N = c._nom || (c._nom = {}), id = q.k + n; if (N[id]) return N[id]; const s = corto(q.l, n), K = corto(q.l, 24), ig = [...c.e, ...c.r.filter(r => r.p)].filter(o => o !== q && o.l !== q.l && corto(o.l, 24) === K); if (!ig.length) return N[id] = s; const w = String(q.l).split(/\s+/); let i = 0; while (i < w.length && ig.some(o => { const z = String(o.l).split(/\s+/); return w.slice(0, i + 1).every((x, j) => x === z[j]); })) i++; while (i && /^(de|del|la|el|los|las|por|para|con|en|y|a|que|al)$/i.test(w[i - 1] || '')) i--; const r = w.slice(i).join(' ').replace(/^[\s:;,·—–-]+/, ''); return N[id] = r.length < 3 || !i ? corto(String(q.l).replace(/[:;,]/g, ' '), n + 10) : i > 1 ? corto(w.slice(0, 1).join(' '), 14) + '… ' + r.slice(0, n) : s; }
  /* rótulo en una o dos líneas: usa el nombre más completo que quepa y solo recorta si ninguno cabe */
  const RL = new Map();
  function lineas(X, c, q, w) {
    const id = c.c + '|' + q.k + '|' + Math.round(w), y = RL.get(id); if (y) return y; const may = s => /^[a-zà-ÿ]/.test(s) ? s.charAt(0).toUpperCase() + s.slice(1) : s;
    const parte = (s, n) => { const p = s.split(' '), o = []; let a = ''; for (const k of p) { const z = a ? a + ' ' + k : k; if (!a || X.measureText(z).width <= w) a = z; else { o.push(a); a = k; } } o.push(a); return o.length <= n && o.every(z => X.measureText(z).width <= w) ? o : null; };
    const L = [may(String(q.l).replace(/\s*\([^)]*\)/g, '').trim()), nombre(c, q, 80), nombre(c, q)], dp = /:\s/.test(q.l) && may(L[0].replace(/^[^:]*:\s*/, '')); let o = parte(L[0], 2) || dp && parte(dp, 2) || parte(L[1], 2) || parte(L[0], 3) || dp && parte(dp, 3) || parte(L[2], 3);
    if (!o) { const p = L[0].split(' '); o = ['', '', '']; for (let i = 0; i < 3; i++) while (p.length && X.measureText((o[i] ? o[i] + ' ' : '') + p[0] + (i > 1 ? '…' : '')).width <= w) o[i] += (o[i] ? ' ' : '') + p.shift(); o[2] += '…'; o = o.filter(Boolean); }
    if (document.fonts && document.fonts.status !== 'loaded') return o; RL.set(id, o); return o;
  }
  const dec = (x, d) => { const a = Math.abs(x); return a >= 1e3 ? 0 : a >= 100 ? Math.min(d ?? 1, 1) : a >= 1 || !a ? Math.min(d ?? 2, 2) : Math.min(4, Math.max(2, d ?? 3)); };
  const fmt = (x, d) => typeof x !== 'number' ? (x === '' || x == null ? '–' : x.re !== undefined ? APP.complejo(FXE.ctx(x), 2) : String(x)) : !isFinite(x) ? '–' : Math.abs(x) >= 1e7 ? num(x / 1e6, 1) + ' M' : Math.abs(x) > 0 && Math.abs(x) < 1e-4 ? x.toExponential(2).replace('.', '.') : num(x, dec(x, d));

  /* ---- lápiz en coordenadas de escena ---- */
  function lapiz(x) {
    const g = {
      x, l(p, c = '#8b99a3', w = 1.6, d) { x.beginPath(); p.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.strokeStyle = c; x.lineWidth = w; x.lineJoin = x.lineCap = 'round'; x.setLineDash(d || []); x.stroke(); x.setLineDash([]); },
      p(p, f, c, w = 1.2) { x.beginPath(); p.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.closePath(); if (f) { x.fillStyle = f; x.fill(); } if (c) { x.strokeStyle = c; x.lineWidth = w; x.lineJoin = 'round'; x.stroke(); } },
      r(a, b, w, h, f, c, g = 1.2, r = 0) { if (w < 0) { a += w; w = -w; } if (h < 0) { b += h; h = -h; } x.beginPath(); r ? x.roundRect(a, b, w, h, Math.min(r, w / 2, h / 2)) : x.rect(a, b, w, h); if (f) { x.fillStyle = f; x.fill(); } if (c) { x.strokeStyle = c; x.lineWidth = g; x.stroke(); } },
      c(a, b, r, f, c, g = 1.4) { x.beginPath(); x.arc(a, b, Math.max(0, r), 0, TAU); if (f) { x.fillStyle = f; x.fill(); } if (c) { x.strokeStyle = c; x.lineWidth = g; x.stroke(); } },
      e(a, b, r, s, f, c, g = 1.4) { x.beginPath(); x.ellipse(a, b, Math.max(0, r), Math.max(0, s), 0, 0, TAU); if (f) { x.fillStyle = f; x.fill(); } if (c) { x.strokeStyle = c; x.lineWidth = g; x.stroke(); } },
      a(a, b, r, i, j, c = '#35c3f3', w = 2) { x.beginPath(); x.arc(a, b, Math.max(0, r), i, j); x.strokeStyle = c; x.lineWidth = w; x.lineCap = 'round'; x.stroke(); },
      f(a, b, c, d, col = '#35c3f3', w = 2, k = 7) { const t = Math.atan2(d - b, c - a); if (Math.hypot(c - a, d - b) < 2) return; g.l([[a, b], [c - Math.cos(t) * k * .7, d - Math.sin(t) * k * .7]], col, w); g.p([[c, d], [c - k * Math.cos(t - .45), d - k * Math.sin(t - .45)], [c - k * Math.cos(t + .45), d - k * Math.sin(t + .45)]], col); },
      t(s, a, b, z = 10, c = '#a8b0b8', al = 'center', w = 500) { x.font = `${w} ${z}px Saira,Inter,sans-serif`; x.textAlign = al; x.textBaseline = 'middle'; x.fillStyle = c; x.fillText(s, a, b); },
      gr(a, b, c, d, ...p) { const q = x.createLinearGradient(a, b, c, d); p.forEach((k, i) => q.addColorStop(i / (p.length - 1), k)); return q; }, rd(a, b, r, ...p) { const q = x.createRadialGradient(a, b, 0, a, b, Math.max(.1, r)); p.forEach((k, i) => q.addColorStop(i / (p.length - 1), k)); return q; },
      met: (a, b, w, h, v) => v ? g.gr(a, 0, a + w, 0, '#1c252b', '#6d7f8a', '#c2d0d8', '#5b6a74', '#161d22') : g.gr(0, b, 0, b + h, '#1c252b', '#6d7f8a', '#c2d0d8', '#5b6a74', '#161d22'),
      osc: (a, b, w, h) => g.gr(a, b, a, b + h, '#1a2229', '#0b1014'), agua: (y, h) => g.gr(0, y, 0, y + h, 'rgba(90,214,255,.85)', 'rgba(8,72,110,.9)'),
      luz(a, b, r, c = '53,195,243', o = .5) { x.save(); x.globalCompositeOperation = 'lighter'; g.c(a, b, r, g.rd(a, b, r, `rgba(${c},${o})`, `rgba(${c},0)`)); x.restore(); },
      giro(a, b, t, f) { x.save(); x.translate(a, b); x.rotate(t); f(); x.restore(); }, en(a, b, k, f) { x.save(); x.translate(a, b); x.scale(k, k); f(); x.restore(); }, rec(a, b, w, h, f) { x.save(); x.beginPath(); x.rect(a, b, w, h); x.clip(); f(); x.restore(); },
      suelo(y = 214, a = 8, b = 392) { g.l([[a, y], [b, y]], '#4a5a65', 1.6); g.rec(a, y, b - a, 7, () => { for (let i = a - 8; i < b; i += 9) g.l([[i + 8, y], [i, y + 8]], '#27323a', 1); }); },
      /* persona: h = altura; o.b = mano [x,y] relativa a los hombros; o.i = inclinación del tronco; o.c casco */
      per(a, y, h = 60, o = {}) { const k = h / 60, i = o.i || 0, cx = a + Math.sin(i) * 26 * k * (o.d || 1), hy = y - 27 * k, sy = hy - Math.cos(i) * 20 * k, col = o.c || '#cfe3ec', p = o.p || 0, d = o.d || 1; g.l([[a - 6 * k + p * 7 * k, y], [a - 2 * k, y - 14 * k], [a, hy], [a + 3 * k, y - 14 * k], [a + 6 * k - p * 7 * k, y]], col, 4.4 * k); g.l([[a, hy], [cx, sy]], o.r || '#2f9cc4', 9 * k); const m = o.b || [6 * d, 20]; g.l([[cx, sy + 2 * k], [cx + (m[0] * .5 + 2 * d) * k, sy + (m[1] * .5 + 5) * k], [cx + m[0] * k, sy + m[1] * k]], col, 3.6 * k); const zx = cx + Math.sin(i) * 7 * d * k; g.c(zx, sy - 9 * k, 5.4 * k, '#f1d9c4'); if (!o.sc) { x.beginPath(); x.arc(zx, sy - 10 * k, 6.2 * k, Math.PI, 0); x.fillStyle = o.k || '#ffc061'; x.fill(); g.r(zx - 7.6 * k, sy - 10.6 * k, 15.2 * k, 1.8 * k, o.k || '#ffc061'); } return [cx + m[0] * k, sy + m[1] * k]; },
      caja(a, y, w, h, c = '#a87a45') { g.r(a, y - h, w, h, g.gr(0, y - h, 0, y, c, '#5e4325'), '#d9b27c', .8); g.l([[a + w / 2, y - h], [a + w / 2, y - h * .62]], '#e6cfa6', Math.max(.8, w * .08)); },
      tar(a, y, w, n, alt = 9) { g.r(a, y - 4, w, 1.8, '#b98d56'); for (let i = 0; i < 3; i++) g.r(a + i * (w - 4) / 2, y - 2.4, 4, 2.4, '#8a6436'); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) g.caja(a + 1 + j * (w - 2) / 3, y - 4 - i * alt, (w - 2) / 3 - .6, alt - .6); },
      rueda(a, y, r, t = 0) { g.c(a, y, r, '#0a0d10', '#5d6a73', r * .22); g.c(a, y, r * .45, '#8ea0ab'); g.giro(a, y, t, () => { for (let i = 0; i < 5; i++) g.c(Math.cos(i * TAU / 5) * r * .28, Math.sin(i * TAU / 5) * r * .28, r * .07, '#1c252b'); }); },
      camion(a, y, k, t, carga = 1) { g.en(a, y, k, () => { g.r(0, -46, 92, 34, g.gr(0, -46, 0, -12, '#1b5c78', '#0b2a38'), '#35c3f3', 1.2, 2); g.rec(0, -46, 92, 34, () => g.r(1.5, -13.5 - 31 * carga, 89, 31 * carga, 'rgba(165,233,255,.24)')); g.p([[96, -12], [96, -38], [112, -38], [122, -25], [122, -12]], g.gr(0, -38, 0, -12, '#d6e4eb', '#6d7f8a')); g.p([[104, -35], [111, -35], [118, -25], [104, -25]], '#0d2a38'); g.r(0, -12, 122, 4, '#28323a'); for (const q of [12, 26, 78, 108]) g.rueda(q, -5, 6, t * 3); }); },
      sol(a, b, r, t) { g.luz(a, b, r * 2.6, '255,192,97', .5); g.c(a, b, r, g.rd(a, b, r, '#fff6dc', '#ffc061')); for (let i = 0; i < 12; i++) { const q = i * TAU / 12 + t * .15; g.l([[a + Math.cos(q) * r * 1.3, b + Math.sin(q) * r * 1.3], [a + Math.cos(q) * r * 1.6, b + Math.sin(q) * r * 1.6]], '#ffc061', 1.6); } },
      llama(a, y, h, t, o = 0) { for (let i = 0; i < 3; i++) { const k = 1 - i * .3, H = h * k * (1 + .12 * Math.sin(t * 9 + i * 2 + o)), w = h * .32 * k, s = Math.sin(t * 6 + o + i) * w * .3; x.beginPath(); x.moveTo(a - w, y); x.quadraticCurveTo(a - w * 1.2, y - H * .5, a + s, y - H); x.quadraticCurveTo(a + w * 1.2, y - H * .5, a + w, y); x.closePath(); x.fillStyle = ['rgba(255,98,60,.75)', 'rgba(255,176,72,.85)', 'rgba(255,240,196,.95)'][i]; x.fill(); } },
      man(a, b, r, v, c = '#35c3f3') { g.c(a, b, r, '#0a1014', '#8ea0ab', 1.6); g.a(a, b, r * .74, 2.36, 2.36 + 4.71, '#27323a', r * .16); g.a(a, b, r * .74, 2.36, 2.36 + 4.71 * cl(v), c, r * .16); const q = 2.36 + 4.71 * cl(v); g.l([[a, b], [a + Math.cos(q) * r * .62, b + Math.sin(q) * r * .62]], '#f1f3f5', r * .09); g.c(a, b, r * .12, '#f1f3f5'); },
      term(a, b, h, v, c = '#ff6b5e') { g.r(a - 4, b, 8, h, '#0a1014', '#8ea0ab', 1.2, 4); g.c(a, b + h + 3, 7.5, c, '#8ea0ab', 1.2); g.r(a - 1.8, b + h * (1 - cl(v)) + 2, 3.6, h * cl(v) + 2, c); for (let i = 1; i < 6; i++) g.l([[a + 5, b + h * i / 6], [a + 8, b + h * i / 6]], '#5d6a73', 1); },
      motor(a, b, k, t) { g.en(a, b, k, () => { g.r(-34, -20, 58, 40, g.met(-34, -20, 58, 40), '#8ea0ab', 1, 4); for (let i = 0; i < 9; i++) g.l([[-28 + i * 6, -18], [-28 + i * 6, 18]], 'rgba(10,16,20,.55)', 1.4); g.r(-40, -15, 7, 30, '#27323a', '#8ea0ab', 1, 2); g.r(-16, -29, 22, 10, '#17627f', '#35c3f3', 1, 2); g.r(24, -13, 7, 26, '#44525c'); g.r(31, -4, 18, 8, g.met(31, -4, 18, 8)); g.l([[33 + 0, -4 + 8 * fr(t)], [48, -4 + 8 * fr(t)]], '#0a1014', 1.2); g.r(-28, 20, 12, 5, '#27323a'); g.r(6, 20, 12, 5, '#27323a'); }); },
      gota(p, c, n, t, v, r = 1.8) { let L = 0; const s = []; for (let i = 1; i < p.length; i++) { const d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); s.push(d); L += d; } for (let i = 0; i < n; i++) { let q = fr(i / n + t * v) * L, j = 0; while (j < s.length - 1 && q > s[j]) q -= s[j++]; const k = q / (s[j] || 1); g.c(p[j][0] + (p[j + 1][0] - p[j][0]) * k, p[j][1] + (p[j + 1][1] - p[j][1]) * k, r, c); } },
      onda(a, b, w, h, t, c, f = 2, n = 60) { const p = []; for (let i = 0; i <= n; i++) p.push([a + w * i / n, b - h * Math.sin(i / n * f * TAU - t)]); g.l(p, c, 2); }
    };
    return g;
  }

  /* ---- enlace entre la escena y la calculadora ---- */
  function liga(c, esc, fijo = {}) {
    const R = {}, us = new Set(), todo = [...c.e.filter(e => !e.op && !e.ot && !e.tx && !e.fe && e.rj === undefined).map(e => ({ e: 1, ...e })), ...c.r.filter(r => !r.t).map(r => ({ ...r }))], pr = c.r[c.p];
    for (const [rol, k] of Object.entries(fijo)) { const q = todo.find(x => x.k === k); if (q) { R[rol] = q; us.add(q.k); } }
    for (const [rol, re, u] of esc.r || []) { if (R[rol]) continue; const ok = q => !us.has(q.k) && re.test(q.l) && (!u || u.test(q.u)); const q = todo.find(q => q.e && ok(q)) || (pr && !pr.t && ok(pr) && todo.find(x => x.k === pr.k && !x.e)) || todo.find(q => ok(q)); if (q) { R[rol] = q; us.add(q.k); } }
    return R;
  }
  /* series de datos: x1…x12 con el mismo nombre base son una lista y se dibujan como puntos o barras que se arrastran */
  function series(c) { if (c._se) return c._se; if (c.mo) return c._se = []; const m = {}; for (const e of c.e) { if (e.op || e.ot) continue; const q = (e.o || e.k).match(/^(.*?)(\d+)$/); if (q) (m[q[1]] = m[q[1]] || []).push([+q[2], e]); } return c._se = Object.values(m).map(l => l.sort((a, b) => a[0] - b[0]).map(x => x[1])).filter(l => l.length >= 3 && new Set(l.map(e => e.u)).size === 1).sort((a, b) => b.length - a.length); }

  /* modelo que ve cada escena: valores, fracciones suaves, rótulos y asas */
  function crea(c) {
    const esc = ESCENAS[c.esc] || ESCENAS.medidor, R = liga(c, esc, c.lig), SE = series(c), base = CALC.corre(c, CALC.valores(c)).c, suave = {}; let v = {}, h = null;
    const val = q => c._esE[q.k] ? v[q.k] * (q.fu || 1) : h.c[q.k], tope = q => { if (c._esE[q.k]) { const [a, z] = CALC.rango(q); return Math.max(Math.abs(a), Math.abs(z)) || 1; } const b = base[q.k]; return typeof b === 'number' && b ? Math.abs(b) * 2 : 1; };
    c._esE = c._esE || Object.fromEntries(c.e.map(e => [e.k, 1]));
    const m = {
      c, R, SE, esc, vivo: true, ar: 0, pon(a, b) { v = a; h = b; }, get X() { return h.R; }, dato: k => v[k], zonas: [], get v() { return v; }, get h() { return h.c; }, get mal() { return h.sem.some(s => s.e === 'no'); }, get rev() { return h.sem.some(s => s.e === 're'); }, cl, fr, TAU, fmt, corto,
      hay: r => !!R[r], q: r => R[r] ? (x => typeof x === 'number' && isFinite(x) ? x : undefined)(val(R[r])) : undefined,
      /* fracción 0…1 con transición suave para que el dibujo se mueva y no salte */
      f(r, d = .5) { const q = R[r]; if (!q) return d; const x = val(q); if (typeof x !== 'number' || !isFinite(x)) return suave[r] ?? d; const y = cl(Math.abs(x) / tope(q)); return suave[r] = suave[r] === undefined || m.ar || !m.vivo ? y : suave[r] + (y - suave[r]) * .18; },
      et(r, x, y, o = {}) { if (R[r]) m.ch.push({ q: R[r], x, y, ...o }); }, asa(r, x, y, o = {}) { const q = R[r]; if (q && c._esE[q.k]) m.as.push({ q, x, y, ...o }); }, etq: (q, x, y, o = {}) => m.ch.push({ q, x, y, ...o }), asaq: (q, x, y, o = {}) => m.as.push({ q, x, y, ...o }),
      grupo(ru, n = 6, rl) { return c.e.filter(e => !e.op && !e.ot && ru.test(e.u || '') && (!rl || rl.test(e.l))).slice(0, n); }, num(q) { const x = val(q); return typeof x === 'number' && isFinite(x) ? x : 0; }, lista: () => SE[0], valor: val, tope, clave: c.r[c.p], ch: [], as: []
    };
    return m;
  }
  /* dibujo pequeño para el menú */
  function mini(cv, c, t = 1.3) { const d = Math.min(2, devicePixelRatio || 1), W = cv.clientWidth || 160, H = cv.clientHeight || 96; if (cv.width !== W * d) { cv.width = W * d; cv.height = H * d; } const x = cv.getContext('2d'), k = Math.max(W / 400, H / 226); x.setTransform(d, 0, 0, d, 0, 0); x.fillStyle = '#000'; x.fillRect(0, 0, W, H); if (!c._m) { const v = CALC.valores(c); c._m = crea(c); c._m.pon(v, CALC.corre(c, v)); } const m = c._m; m.ch = []; m.as = []; m.zonas = []; x.save(); if (m.esc.libre) { const e = Math.min(W / 400, H / 226); m.mini = 1; m.w = W / e; m.h2 = H / e; x.scale(e, e); } else { x.translate((W - 400 * k) / 2, (H - 226 * k) / 2 - 8 * k); x.scale(k, k); } m.esc.d(lapiz(x), m, t); x.restore(); }

  /* ---- montaje ---- */
  function monta(c, div, api) {
    const m = crea(c), { R } = m, Z = new Lienzo(div); let esc = m.esc, v, h, t = 0, asas = [], ar = null, us = null;
    const span = q => { const [a, z] = CALC.rango(q, v[q.k]); return z - a; }, mueve = (q, x, fin) => { const [a, z] = [q.a ?? -Infinity, q.z ?? Infinity]; let n = Math.max(a, Math.min(z, x)); if (q.a === undefined && q.v >= 0) n = Math.max(0, n); const [ra, rz] = CALC.rango(q, v[q.k]), p = CALC.paso(q, ra, rz); n = +(Math.round(n / p) * p).toPrecision(9); api.pon(q.k, Math.max(a, Math.min(z, n)), fin); };
    Z.on = {
      dibuja: () => pinta(), baja(x, y) { let b = null, bd = 1e9; for (const a of asas) { const d = a.w ? (x > a.x - 6 && x < a.x + a.w + 6 && y > a.y - 6 && y < a.y + a.h + 6 ? 0 : 1e9) : Math.hypot(x - a.x, y - a.y) - (a.r || 26); if (d < bd && d <= 0) { bd = d; b = a; } } if (!b) return false; api.marca(); ar = { a: b, x, y, v0: v[b.q.k], s: span(b.q) }; m.ar = 1; return true; },
      mueve(x, y) { const a = ar.a, k = a.dir === 'y' ? -(y - ar.y) / (a.px || 160) : a.dir === '-x' ? -(x - ar.x) / (a.px || 220) : (x - ar.x) / (a.px || 220) + (a.dir === 'x' ? 0 : -(y - ar.y) / 400); mueve(a.q, ar.v0 + ar.s * k); }, suelta() { ar = null; m.ar = 0; APP.grupo = null; }, pasa(x, y) { const s = asas.some(a => a.w ? x > a.x && x < a.x + a.w && y > a.y && y < a.y + a.h : Math.hypot(x - a.x, y - a.y) < 22); Z.cv.style.cursor = s ? 'ew-resize' : 'default'; }
    };
    function pinta() {
      if (!h) return; const { w, h: H, x } = Z; Z.limpia(); m.ch = []; m.as = []; m.zonas = []; asas = [];
      /* fondo: retícula tenue */
      if (!us) { us = new Set(Object.values(R).map(r => r.k)); try { m.w = w; m.h2 = H - 46; esc.d(lapiz(x), m, t); [...m.ch, ...m.as, ...m.zonas].forEach(q => us.add(q.q.k)); } catch (er) { } m.ch = []; m.as = []; m.zonas = []; Z.limpia(); }
      let libres = c.e.filter(e => !e.op && !e.ot && !e.tx && !e.fe && e.rj === undefined && !us.has(e.k)); if (!libres.length && c.mo && c.e.some(e => e.rj !== undefined) && c.e.every(e => e.rj === undefined || !us.has(e.k))) libres = UNI.numericas(c).slice(0, 6); const movil = w < 520, nt = Math.min(libres.length, movil ? 3 : Math.min(6, Math.floor(w / 150))), al0 = nt ? (x.font = FNT(11), [40, 52, 64][Math.max(...libres.slice(0, nt).map(q => lineas(x, c, q, w / nt - 23).length)) - 1] || 64) : 40, tira = nt ? al0 + 6 : 0, HH = H - tira;
      x.save(); x.strokeStyle = 'rgba(53,195,243,.055)'; x.lineWidth = 1; const pz = 34; x.beginPath(); for (let i = (w % pz) / 2; i < w; i += pz) { x.moveTo(i, 0); x.lineTo(i, HH); } for (let i = (HH % pz) / 2; i < HH; i += pz) { x.moveTo(0, i); x.lineTo(w, i); } x.stroke(); x.restore();
      m.w = w; m.h2 = HH; m.movil = movil;
      if (esc.libre) { x.save(); esc.d(lapiz(x), m, t); x.restore(); for (const z of m.zonas) asas.push(z); } else { const k = Math.min(w / 408, HH / 246), ox = (w - 400 * k) / 2, oy = (HH - 240 * k) / 2; x.save(); x.translate(ox, oy); x.scale(k, k); esc.d(lapiz(x), m, t); x.restore(); for (const q of [...m.ch, ...m.as]) { q.x = ox + q.x * k; q.y = oy + q.y * k; } }
      if (!esc.libre && m.clave && !m.ch.some(q => q.q.k === m.clave.k)) { const k0 = esc.k || [200, 14], kk = Math.min(w / 408, HH / 246), ch = { q: m.clave, x: (w - 400 * kk) / 2 + k0[0] * kk, y: (HH - 240 * kk) / 2 + k0[1] * kk }; m.ch.unshift(ch); }
      for (const a of m.as) { Z.C(a.x, a.y, 8, 'rgba(4,33,44,.9)', '#a5e9ff', 2); Z.C(a.x, a.y, 3, '#35c3f3'); asas.push({ q: a.q, x: a.x, y: a.y, dir: a.dir, px: a.px, r: 24 }); }
      if (ar && esc.libre) { const e = asas.find(q => q.q.k === ar.a.q.k && !(q.w > 0 && q.y >= HH)); if (e) { const X = cl(e.x + (e.w || 0) / 2 - 80, 4, w - 164), Y = e.y > 84 ? e.y - 78 : e.y + (e.h || 0) + 16; ficha(ar.a.q, X, Y, 160, 64); } } rotulos(w, HH); if (nt) for (let i = 0; i < nt; i++) { const a = w / nt; ficha(libres[i], i * a + 5, HH + 2, a - 10, al0); }
    }
    function ficha(q, x, y, w, h2, ancla) {
      const e = c._esE[q.k], val0 = e ? v[q.k] : h.c[q.k], u = q.u && q.u !== '–' && q.u !== '—' ? ' ' + q.u : ''; if (e) { Z.R(x, y, w, h2, ar && ar.a.q.k === q.k ? 'rgba(53,195,243,.26)' : 'rgba(6,24,32,.9)', 'rgba(53,195,243,.65)', 1, 4); asas.push({ q, x, y, w, h: h2, dir: 'x' }); } else Z.R(x, y, w, h2, 'rgba(0,0,0,.72)', null, 1, 4);
      const X = Z.x; X.save(); X.beginPath(); X.rect(x, y, w, h2); X.clip(); const s = e ? fmt(val0).replace(/(\.\d*?)0+(?=$| M)/, '$1').replace(/\.(?=$| M)/, '') : fmt(val0, q.d); X.font = FNT(14.5, 600); let ws = X.measureText(s).width, z = 14.5; if (ws > w - 14) { z = Math.max(11, 14.5 * (w - 14) / ws); X.font = FNT(z, 600); ws = X.measureText(s).width; } X.font = FNT(11); const nl = lineas(X, c, q, w - 13); nl.slice(0, h2 < 48 ? 1 : h2 < 60 ? 2 : 3).forEach((n, i) => Z.T(n, x + 7, y + 11.5 + i * 12, { z: 11, c: '#a8b0b8' })); Z.T(s, x + 7, y + h2 - 12, { z, w: 600, c: e ? '#fff' : COL.a2 }); if (u && ws + X.measureText(u).width < w - 10) { X.font = FNT(11); if (ws + X.measureText(u).width < w - 14) Z.T(u, x + 7 + ws, y + h2 - 11.5, { z: 11, c: '#a8b0b8' }); } X.restore();
    }
    function rotulos(w, H) {
      const puestos = m.as.map(a => ({ x: a.x - 10, y: a.y - 10, w: 20, h: 20 })), mx = w < 420 ? 6 : w < 700 ? 8 : 12, X = Z.x;
      const ya = new Set(); for (const c0 of m.ch.filter(q => !ya.has(q.q.k) && ya.add(q.q.k)).slice(0, mx)) {
        const q = c0.q; X.font = FNT(11); const an = Math.min(w < 420 ? 118 : w < 640 ? 160 : 214, Math.max(78, X.measureText(nombre(c, q)).width + 16, (X.font = FNT(14.5, 600), X.measureText((c._esE[q.k] ? fmt(v[q.k]) : fmt(h.c[q.k], q.d))).width) + (q.u ? q.u.length * 6 + 6 : 0) + 18)), al = [38, 51, 63][(X.font = FNT(11), lineas(X, c, q, an - 13)).length - 1] || 63; let x = c0.al === 'd' ? c0.x : c0.al === 'i' ? c0.x - an : c0.x - an / 2, y = c0.y - al / 2; x = cl(x, 4, w - an - 4); y = cl(y, 3, H - al - 3);
        const choca = (a, b) => puestos.some(p => a < p.x + p.w + 4 && a + an + 4 > p.x && b < p.y + p.h + 3 && b + al + 3 > p.y); let mejor = null;
        if (choca(x, y)) { for (let r = 1; r < 12 && !mejor; r++) for (const [dx, dy] of [[0, 1], [0, -1], [.45, 0], [-.45, 0], [.45, 1], [-.45, 1], [.45, -1], [-.45, -1]]) { const a = cl(x + dx * r * 34, 4, w - an - 4), b = cl(y + dy * r * 21, 3, H - al - 3); if (!choca(a, b)) { mejor = [a, b]; break; } } if (!mejor) continue; [x, y] = mejor; }
        puestos.push({ x, y, w: an, h: al }); const cx = cl(c0.x, x, x + an), cy = cl(c0.y, y, y + al); if (Math.hypot(cx - c0.x, cy - c0.y) > 6) Z.L([[c0.x, c0.y], [cx, cy]], 'rgba(165,233,255,.4)', 1, [2, 3]); ficha(q, x, y, an, al);
      }
    }
    return { escena(e) { if (ESCENAS[e] === esc) return; esc = m.esc = ESCENAS[e]; us = null; m._su = {}; m._au = null; }, pinta(a, b) { v = a; h = b; m.pon(a, b); m.vivo = false; pinta(); m.vivo = true; }, anima(dt) { t += dt; pinta(); }, foto() { pinta(); return Z.foto(); }, fin: () => Z.fin(), m, Z };
  }
  return { nombre, monta, crea, mini, liga, series, lapiz, corto, fmt };
})();
