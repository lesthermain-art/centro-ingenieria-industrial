/* Lienzo 2D con nitidez de pantalla, puntero único para dedo y ratón, y piezas de dibujo comunes. */
const COL = { a: '#35c3f3', a2: '#a5e9ff', t: '#f1f3f5', t2: '#a8b0b8', ln: '#23272b', ln2: '#3a4148', no: '#ff6b5e', rev: '#ffc061', ok: '#5fd886', bg: '#000', met: '#8b99a3' };
const FNT = (z, w = 400) => `${w} ${z}px ${w > 450 ? 'Saira,' : ''}Inter,system-ui,sans-serif`;
/* azul → blanco → ámbar → rojo según el aprovechamiento 0..1+ */
function calor(r) { const P = [[0, 18, 74, 98], [.45, 53, 195, 243], [.75, 235, 245, 250], [.95, 255, 192, 97], [1.02, 255, 70, 55]]; r = Math.max(0, Math.min(1.02, r || 0)); let i = 0; while (i < 3 && r > P[i + 1][0]) i++; const a = P[i], b = P[i + 1], t = (r - a[0]) / (b[0] - a[0]); return [1, 2, 3].map(k => Math.round(a[k] + (b[k] - a[k]) * t)); }
const rgbc = c => `rgb(${c.join(',')})`;
class Lienzo {
  constructor(div, op = {}) {
    const cv = this.cv = document.createElement('canvas'); if (op.panY) cv.className = 'pan-y'; div.append(cv); this.div = div; this.x = cv.getContext('2d'); this.on = {};
    this.ro = new ResizeObserver(() => { this.mide(); this.on.dibuja && this.on.dibuja(); }); this.ro.observe(div); this.mide();
    const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.addEventListener('pointerdown', e => { if (this.on.baja && this.on.baja(...pos(e), e)) { cv.setPointerCapture(e.pointerId); this.ar = 1; e.preventDefault(); } });
    cv.addEventListener('pointermove', e => { const p = pos(e); if (this.ar) this.on.mueve && this.on.mueve(...p, e); else if (e.pointerType === 'mouse' && this.on.pasa) this.on.pasa(...p, e); });
    const f = e => { if (this.ar) { this.ar = 0; this.on.suelta && this.on.suelta(...pos(e), e); } }; cv.addEventListener('pointerup', f); cv.addEventListener('pointercancel', f);
  }
  mide() { const r = this.div.getBoundingClientRect(), d = Math.min(3, devicePixelRatio || 1); this.w = Math.max(50, r.width); this.h = Math.max(50, r.height); this.cv.width = this.w * d; this.cv.height = this.h * d; this.d = d; this.x.setTransform(d, 0, 0, d, 0, 0); }
  limpia() { const x = this.x; x.setTransform(this.d, 0, 0, this.d, 0, 0); x.fillStyle = '#000'; x.fillRect(0, 0, this.w, this.h); x.lineJoin = x.lineCap = 'round'; }
  L(p, c = COL.a, g = 1.5, d) { const x = this.x; x.beginPath(); p.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.strokeStyle = c; x.lineWidth = g; x.setLineDash(d || []); x.stroke(); x.setLineDash([]); }
  P(p, f, c, g = 1) { const x = this.x; x.beginPath(); p.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.closePath(); if (f) { x.fillStyle = f; x.fill(); } if (c) { x.strokeStyle = c; x.lineWidth = g; x.stroke(); } }
  R(a, b, w, h, f, c, g = 1, r = 0) { const x = this.x; x.beginPath(); r ? x.roundRect(a, b, w, h, r) : x.rect(a, b, w, h); if (f) { x.fillStyle = f; x.fill(); } if (c) { x.strokeStyle = c; x.lineWidth = g; x.stroke(); } }
  C(a, b, r, f, c, g = 1.5) { const x = this.x; x.beginPath(); x.arc(a, b, Math.max(0, r), 0, 7); if (f) { x.fillStyle = f; x.fill(); } if (c) { x.strokeStyle = c; x.lineWidth = g; x.stroke(); } }
  T(s, a, b, o = {}) { const x = this.x; x.font = FNT(o.z || 13, o.w || 400); x.textAlign = o.al || 'left'; x.textBaseline = o.b || 'middle'; const w = x.measureText(s).width; if (o.dentro) { const l = o.al === 'center' ? w / 2 : o.al === 'right' ? w : 0; a = Math.max(l + 4, Math.min(this.w - (w - l) - 4, a)); } if (o.f) { const l = o.al === 'center' ? w / 2 : o.al === 'right' ? w : 0, z = (o.z || 13); x.fillStyle = o.f; x.fillRect(a - l - 4, b - z * .75, w + 8, z * 1.5); } x.fillStyle = o.c || COL.t; x.fillText(s, a, b); return w; }
  flecha(a, b, c, d, col = COL.a, g = 2, k = 8) { const t = Math.atan2(d - b, c - a); this.L([[a, b], [c - Math.cos(t) * k * .7, d - Math.sin(t) * k * .7]], col, g); this.P([[c, d], [c - k * Math.cos(t - .42), d - k * Math.sin(t - .42)], [c - k * Math.cos(t + .42), d - k * Math.sin(t + .42)]], col); }
  cota(a, b, c, d, s) { this.L([[a, b], [c, d]], COL.ln2, 1); const v = Math.abs(d - b) > Math.abs(c - a); if (v) { this.L([[a - 4, b], [a + 4, b]], COL.ln2, 1); this.L([[c - 4, d], [c + 4, d]], COL.ln2, 1); } else { this.L([[a, b - 4], [a, b + 4]], COL.ln2, 1); this.L([[c, d - 4], [c, d + 4]], COL.ln2, 1); } this.T(s, (a + c) / 2, (b + d) / 2, { al: 'center', c: COL.t2, f: '#000', z: 12.5 }); }
  /* gráfica XY con ejes limpios. s: [{x,y,c,n,g,d,rel}] ; devuelve las escalas */
  graf(a, b, w, h, o) {
    const x = this.x, m = { l: o.ml ?? 48, r: 14, t: o.t ? 30 : 12, b: 38 }, X0 = a + m.l, Y0 = b + h - m.b, W = w - m.l - m.r, H = h - m.t - m.b;
    let [x0, x1] = o.rx || [Infinity, -Infinity], [y0, y1] = o.ry || [Infinity, -Infinity];
    if (!o.rx) for (const s of o.s) for (const q of s.x) { if (q < x0) x0 = q; if (q > x1) x1 = q; } if (!o.ry) { for (const s of o.s) for (const q of s.y) if (isFinite(q)) { if (q < y0) y0 = q; if (q > y1) y1 = q; } if (o.cero !== 0) y0 = Math.min(0, y0); y1 += (y1 - y0) * .06; } if (y1 - y0 < 1e-12) y1 = y0 + 1; if (x1 - x0 < 1e-12) x1 = x0 + 1;
    const lx = o.logx, ly = o.logy, fx = q => X0 + (lx ? Math.log(q / x0) / Math.log(x1 / x0) : (q - x0) / (x1 - x0)) * W, fy = q => Y0 - (ly ? Math.log(q / y0) / Math.log(y1 / y0) : (q - y0) / (y1 - y0)) * H;
    const paso = (r, n) => { const p = 10 ** Math.floor(Math.log10(r / n)), q = r / n / p; return p * (q < 1.5 ? 1 : q < 3.5 ? 2 : q < 7.5 ? 5 : 10); }, et = (q, p) => Math.abs(q) >= 1e12 || (q && Math.abs(q) < 1e-3) ? (Math.abs(q) < p * 1e-6 ? '0' : q.toExponential(1).replace('.0e', 'e').replace('e+', 'e')) : p >= 2e5 || Math.abs(q) >= 1e6 ? (Math.abs(q) < p * 1e-6 ? '0' : num(q / 1e6, Math.max(0, -Math.floor(Math.log10(p / 1e6) + 1e-9))) + ' M') : num(q, Math.max(0, -Math.floor(Math.log10(p) + 1e-9)));
    const tik = (v0, v1, lg, n) => { const r = []; if (lg) { for (let e = Math.ceil(Math.log10(v0) - 1e-9); 10 ** e <= v1 * 1.0001; e++) r.push([10 ** e, (10 ** e) >= 1 && 10 ** e < 1e4 ? num(10 ** e, 0) : (1e-3 <= 10 ** e && 10 ** e < 1) ? String(10 ** e).slice(0, 6) : '1e' + e]); return r; } const p = paso(v1 - v0, n); for (let q = Math.ceil(v0 / p - 1e-9) * p; q <= v1 + p * 1e-6; q += p) r.push([q, et(q, p)]); return r; };
    for (const [q, s] of tik(y0, y1, ly, H < 110 ? 3 : 5)) { this.L([[X0, fy(q)], [X0 + W, fy(q)]], COL.ln, 1); this.T(s, X0 - 6, fy(q), { al: 'right', c: COL.t2, z: 12 }); }
    for (const [q, s] of tik(x0, x1, lx, W < 260 ? 4 : 7)) this.T(s, fx(q), Y0 + 12, { al: 'center', c: COL.t2, z: 12 });
    this.L([[X0, Y0], [X0 + W, Y0]], COL.ln2, 1); if (o.xl) this.T(o.xl, X0 + W, Y0 + 28, { al: 'right', c: COL.t2, z: 12.5 }); if (o.t) this.T(o.t, a + 8, b + 14, { z: 15, w: 600, c: COL.a2 });
    x.save(); x.beginPath(); x.rect(X0 - 1, b + m.t - 4, W + 2, H + 8); x.clip();
    for (const s of o.s) { const p = []; for (let i = 0; i < s.x.length; i++) if (isFinite(s.y[i])) p.push([fx(s.x[i]), fy(s.y[i])]); if (!p.length) continue; if (s.rel) this.P([[p[0][0], fy(Math.max(y0, 0))], ...p, [p[p.length - 1][0], fy(Math.max(y0, 0))]], s.rel); if (s.puntos) p.forEach(q => this.C(q[0], q[1], s.puntos, s.c)); else this.L(p, s.c || COL.a, s.g || 2, s.d); }
    x.restore();
    let ex = a + w - m.r; for (const s of [...o.s].reverse()) if (s.n) { x.font = FNT(12.5); const q = x.measureText(s.n).width; if (ex - q - 20 < a + (o.t ? 120 : 0)) break; this.T(s.n, ex, b + 14, { al: 'right', c: COL.t2, z: 12.5 }); this.L([[ex - q - 18, b + 14], [ex - q - 6, b + 14]], s.c || COL.a, 2.5, s.d); ex -= q + 30; }
    return { fx, fy, X0, Y0, W, H, x0, x1, y0, y1, ix: p => x0 + (p - X0) / W * (x1 - x0), iy: p => y0 + (Y0 - p) / H * (y1 - y0) };
  }
  foto() { return this.cv; }
  fin() { this.ro.disconnect(); }
}
