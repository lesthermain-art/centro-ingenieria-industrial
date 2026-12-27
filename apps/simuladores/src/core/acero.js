/* Resistencia de perfiles de acero según AISC 360-22 (LRFD). Entradas en mm, cm y MPa; salidas en kN y kN·m. */
const ACERO = (() => {
  const E = 200000, K = ['n', 'kg', 'd', 'bf', 'tf', 'tw', 'k', 'A', 'Ix', 'Zx', 'Sx', 'rx', 'Iy', 'Zy', 'ry', 'J', 'Cw', 'rts', 'ho'];
  const W = PERFILES.map(a => Object.fromEntries(K.map((k, i) => [k, a[i]]))), de = n => W.find(w => w.n === n);
  const FY = { 'A36': 250, 'A572 Gr. 50': 345 };
  /* flexión en el eje fuerte: fluencia, pandeo lateral torsional (F2) y pandeo local del patín (F3) */
  function Mn(s, Fy, Lb, Cb = 1) {
    const Mp = Fy * s.Zx / 1e3, Lp = 1.76 * s.ry / 100 * Math.sqrt(E / Fy), c = s.J * 1e4 / (s.Sx * 1e3 * s.ho), rts = s.rts * 10;
    const q = .7 * Fy / E, Lr = 1.95 * rts * (1 / q) * Math.sqrt(c + Math.sqrt(c * c + 6.76 * q * q)) / 1e3; let M;
    if (Lb <= Lp) M = Mp; else if (Lb <= Lr) M = Math.min(Mp, Cb * (Mp - (Mp - .7 * Fy * s.Sx / 1e3) * (Lb - Lp) / (Lr - Lp)));
    else { const r = Lb * 1e3 / rts; M = Math.min(Mp, Cb * Math.PI ** 2 * E / r ** 2 * Math.sqrt(1 + .078 * c * r * r) * s.Sx / 1e3); }
    const l = s.bf / 2 / s.tf, lp = .38 * Math.sqrt(E / Fy), lr = Math.sqrt(E / Fy); if (l > lp) M = Math.min(M, l <= lr ? Mp - (Mp - .7 * Fy * s.Sx / 1e3) * (l - lp) / (lr - lp) : .9 * E * Math.max(.35, Math.min(.76, 4 / Math.sqrt((s.d - 2 * s.k) / s.tw))) * s.Sx / l ** 2 / 1e3);
    return { M: .9 * M, Mp: .9 * Mp, Lp, Lr };
  }
  /* compresión: pandeo por flexión (E3) con ancho efectivo del alma esbelta (E7) */
  function Pn(s, Fy, Lx, Ly) {
    const r = Math.max(Lx * 100 / s.rx, Ly * 100 / s.ry), Fe = Math.PI ** 2 * E / r ** 2, Fcr = r <= 4.71 * Math.sqrt(E / Fy) ? .658 ** (Fy / Fe) * Fy : .877 * Fe; let Ae = s.A * 100;
    const h = s.d - 2 * s.k, l = h / s.tw, lr = 1.49 * Math.sqrt(E / Fy); if (l > lr * Math.sqrt(Fy / Fcr)) { const Fel = (1.31 * lr / l) ** 2 * Fy, q = Math.sqrt(Fel / Fcr); Ae -= (h - h * (1 - .18 * q) * q) * s.tw; }
    return { P: .9 * Fcr * Ae / 1e3, Fcr, r };
  }
  function Vn(s, Fy) { const l = (s.d - 2 * s.k) / s.tw; if (l <= 2.24 * Math.sqrt(E / Fy)) return .6 * Fy * s.d * s.tw / 1e3; const c = 1.1 * Math.sqrt(5.34 * E / Fy); return .9 * .6 * Fy * s.d * s.tw * Math.min(1, c / l) / 1e3; }
  const inter = (Pr, Pc, M, Mc) => { const a = Math.abs(Pr) / Pc, b = Math.abs(M) / Mc; return a >= .2 ? a + 8 / 9 * b : a / 2 + b; };
  /* costanera C con labio: propiedades de la sección bruta (cm) */
  const COST = []; for (const h of [4, 5, 6, 7, 8, 9, 10]) for (const [e, t] of [['1/16', 1.5], ['3/32', 2.3], ['1/8', 3]]) COST.push(cee(`C ${h}×2×${e}`, h * 25.4, 50.8, 15, t));
  function cee(n, h, b, l, t) {
    const H = h - t, B = b - t, L = l - t / 2, p = [[H, 0, 0, H ** 3 / 12, 0], [B, B / 2, H / 2, 0, B ** 3 / 12], [B, B / 2, -H / 2, 0, B ** 3 / 12], [L, B, H / 2 - L / 2, L ** 3 / 12, 0], [L, B, -H / 2 + L / 2, L ** 3 / 12, 0]];
    const S = p.reduce((s, q) => s + q[0], 0), xc = p.reduce((s, q) => s + q[0] * q[1], 0) / S, Ix = t * p.reduce((s, q) => s + q[3] + q[0] * q[2] ** 2, 0), Iy = t * p.reduce((s, q) => s + q[4] + q[0] * (q[1] - xc) ** 2, 0);
    return { n, h, b, l, t, A: S * t / 100, kg: S * t * 7.85e-3, Ix: Ix / 1e4, Iy: Iy / 1e4, Sx: Ix / (h / 2) / 1e3, Sy: Iy / (b - xc - t / 2) / 1e3 };
  }
  return { E, W, de, FY, Mn, Pn, Vn, inter, COST, c: n => COST.find(c => c.n === n) };
})();
/* tubo estructural cuadrado (lado en pulgadas × pared), propiedades por geometría */
ACERO.TUBO = []; for (const b of [1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 8]) for (const [e, t] of [['1/16', 1.5], ['3/32', 2.3], ['1/8', 3], ['3/16', 4.75], ['1/4', 6.35]]) { const B = b * 25.4, l = B / t; if (l < 9 || l > 62) continue; const i = B - 2 * t, A = B * B - i * i, I = (B ** 4 - i ** 4) / 12; const f = { 1.25: '1¼', 1.5: '1½', 2.5: '2½' }[b] || b; ACERO.TUBO.push({ n: `${f}×${f}×${e}`, b: B, t, A: A / 100, I: I / 1e4, r: Math.sqrt(I / A) / 10, kg: A * 7.85e-3 }); }
ACERO.TUBO.sort((a, b) => a.kg - b.kg); ACERO.t = n => ACERO.TUBO.find(t => t.n === n);
/* compresión del tubo con ancho efectivo (AISC E7) ; L en m → kN */
ACERO.PnT = (s, Fy, L) => { const r = L * 100 / s.r, Fe = Math.PI ** 2 * 2e5 / r ** 2, F = r <= 4.71 * Math.sqrt(2e5 / Fy) ? .658 ** (Fy / Fe) * Fy : .877 * Fe, h = s.b - 3 * s.t, l = h / s.t, lr = 1.4 * Math.sqrt(2e5 / Fy); let A = s.A * 100; if (l > lr * Math.sqrt(Fy / F)) { const q = Math.sqrt((1.38 * lr / l) ** 2 * Fy / F); A -= 4 * (h - h * (1 - .2 * q) * q) * s.t; } return .9 * F * A / 1e3; };
