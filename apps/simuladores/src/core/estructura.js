/* Análisis matricial de marcos planos con segundo orden (P-Δ y P-δ por rigidez geométrica).
   nodos [{x,y}], barras [{i,j,E,A,I,art?}] (art: 'i','j','ij' articulada), apoyos {n:[ux,uy,rz]}.
   Cargas: nodales {n:[Fx,Fy,M]}, distribuidas uniformes por barra en ejes globales {b:[wx,wy]} por metro de barra. Unidades coherentes (kN, m). */
const EST = (() => {
  function kLocal(E, A, I, L, N) {
    const a = E * A / L, b = E * I, k = Array.from({ length: 6 }, () => new Float64Array(6));
    k[0][0] = k[3][3] = a; k[0][3] = k[3][0] = -a;
    const p = 12 * b / L ** 3, q = 6 * b / L ** 2, r = 4 * b / L, s = 2 * b / L;
    const S = (i, j, x) => { k[i][j] += x; if (i !== j) k[j][i] += x; };
    S(1, 1, p); S(1, 2, q); S(1, 4, -p); S(1, 5, q); S(2, 2, r); S(2, 4, -q); S(2, 5, s); S(4, 4, p); S(4, 5, -q); S(5, 5, r);
    if (N) { const n = N / L; S(1, 1, 1.2 * n); S(1, 2, N / 10); S(1, 4, -1.2 * n); S(1, 5, N / 10); S(2, 2, 2 * N * L / 15); S(2, 4, -N / 10); S(2, 5, -N * L / 30); S(4, 4, 1.2 * n); S(4, 5, -N / 10); S(5, 5, 2 * N * L / 15); }
    return k;
  }
  function condensa(k, f, g) { /* libera el giro g de la barra */
    const p = k[g][g]; if (Math.abs(p) < 1e-12) return;
    const col = k.map(r => r[g]);
    for (let i = 0; i < 6; i++) { if (i === g) continue; const m = col[i] / p; f[i] -= m * f[g]; for (let j = 0; j < 6; j++) k[i][j] -= m * k[g][j]; }
    for (let i = 0; i < 6; i++) k[g][i] = k[i][g] = 0; f[g] = 0;
  }
  const arma = (m, N) => {
    const { nodos, barras, apoyos } = m, nd = nodos.length * 3; let hb = 0; barras.forEach(b => { hb = Math.max(hb, Math.abs(b.i - b.j) * 3 + 2); });
    const w = hb + 1, K = new Float64Array(nd * w), G = [];
    barras.forEach((b, e) => {
      const dx = nodos[b.j].x - nodos[b.i].x, dy = nodos[b.j].y - nodos[b.i].y, L = Math.hypot(dx, dy); G.push({ L, c: dx / L, s: dy / L });
    });
    return { nd, hb, w, K, G };
  };
  const T = (v, c, s) => [c * v[0] + s * v[1], -s * v[0] + c * v[1], v[2], c * v[3] + s * v[4], -s * v[3] + c * v[4], v[5]];
  const Tt = (v, c, s) => [c * v[0] - s * v[1], s * v[0] + c * v[1], v[2], c * v[3] - s * v[4], s * v[3] + c * v[4], v[5]];
  function resuelve(m, cargas, Nprev) {
    const S = arma(m), { nd, hb, w, K, G } = S, F = new Float64Array(nd), { nodos, barras, apoyos } = m;
    for (const n in cargas.nod || {}) for (let q = 0; q < 3; q++) F[n * 3 + q] += cargas.nod[n][q] || 0;
    const guarda = [];
    barras.forEach((b, e) => {
      const { L, c, s } = G[e], k = kLocal(b.E, b.A, b.I, L, Nprev ? Nprev[e] : 0), wg = (cargas.dis || {})[e] || [0, 0], wx = c * wg[0] + s * wg[1], wy = -s * wg[0] + c * wg[1];
      const fe = [wx * L / 2, wy * L / 2, wy * L * L / 12, wx * L / 2, wy * L / 2, -wy * L * L / 12];
      if (b.art) { if (b.art.includes('i')) condensa(k, fe, 2); if (b.art.includes('j')) condensa(k, fe, 5); }
      guarda.push({ k, fe, wy, wx });
      const gdl = [b.i * 3, b.i * 3 + 1, b.i * 3 + 2, b.j * 3, b.j * 3 + 1, b.j * 3 + 2];
      /* T^t k T */
      const kg = []; for (let r = 0; r < 6; r++) kg.push(Tt(k[r], c, s)); /* k·T por filas */
      const kk = Array.from({ length: 6 }, () => new Array(6)); for (let q = 0; q < 6; q++) { const col = Tt(kg.map(r => r[q]), c, s); for (let r = 0; r < 6; r++) kk[r][q] = col[r]; }
      const fg = Tt(fe, c, s);
      for (let r = 0; r < 6; r++) { F[gdl[r]] += fg[r]; for (let q = 0; q < 6; q++) { const I = gdl[r], J = gdl[q]; if (J >= I) K[I * w + J - I] += kk[r][q]; } }
    });
    const F0 = F.slice();
    for (const n in apoyos) apoyos[n].forEach((a, q) => { if (a) { const I = n * 3 + q; K[I * w] = 1e15; F[I] = 0; } });
    for (let i = 0; i < nd; i++) if (Math.abs(K[i * w]) < 1e-9) K[i * w] = 1; /* giro libre de nodo articulado */
    /* Cholesky-LDLt en banda */
    let ok = true;
    for (let i = 0; i < nd; i++) {
      const d = K[i * w]; if (d <= 0) ok = false;
      for (let j = 1; j <= hb && i + j < nd; j++) { const l = K[i * w + j] / d; if (!l) continue; const I = i + j; for (let q = j; q <= hb && i + q < nd; q++) K[I * w + q - j] -= l * K[i * w + q]; F[I] -= l * F[i]; }
    }
    const U = new Float64Array(nd);
    for (let i = nd - 1; i >= 0; i--) { let x = F[i]; for (let j = 1; j <= hb && i + j < nd; j++) x -= K[i * w + j] * U[i + j]; U[i] = x / K[i * w]; }
    const R = {}; for (const n in apoyos) R[n] = [0, 0, 0].map((_, q) => -((cargas.nod || {})[n] || [])[q] || 0);
    const el = barras.map((b, e) => {
      const { L, c, s } = G[e], { k, fe, wx, wy } = guarda[e], u = T([U[b.i * 3], U[b.i * 3 + 1], U[b.i * 3 + 2], U[b.j * 3], U[b.j * 3 + 1], U[b.j * 3 + 2]], c, s), f = [];
      for (let r = 0; r < 6; r++) { let x = -fe[r]; for (let q = 0; q < 6; q++) x += k[r][q] * u[q]; f.push(x); }
      const fg = Tt(f, c, s); [b.i, b.j].forEach((n, p) => { if (R[n]) for (let q = 0; q < 3; q++) R[n][q] += fg[p * 3 + q]; });
      /* convención: N + tracción; M + tracciona la fibra inferior (local) */
      return { L, c, s, wx, wy, N1: -f[0], V1: f[1], M1: -f[2], N2: f[3], V2: -f[4], M2: f[5], u };
    });
    return { U, R, el, ok };
  }
  /* segundo orden: itera con la fuerza axial del paso anterior */
  function segundoOrden(m, cargas, it = 3) { let r = resuelve(m, cargas); for (let i = 0; i < it; i++) { const N = r.el.map(e => (e.N1 + e.N2) / 2); r = resuelve(m, cargas, N); } return r; }
  const enBarra = (e, x) => ({ N: e.N1 - e.wx * x, V: e.V1 + e.wy * x, M: e.M1 + e.V1 * x + e.wy * x * x / 2 });
  return { resuelve, segundoOrden, enBarra };
})();
