/* Banco 3 · Libros 14 a 19 (analítica, proyectos, métodos, planeación de la producción, costos, comercio exterior) */
(function () {
  'use strict';
  var F = EJ.F, Q = EJ.Q, add = EJ.add, M = EJ.m;
  function P(t, f, s, v, u, d) { return { t: t, f: f, s: s, v: v, u: u, d: d }; }
  function crit(ok, txt) { return { t: 'Criterio', txt: txt + (ok ? ' → cumple' : ' → no cumple'), ok: ok }; }

  /* =================== LIBRO 14 · Analítica de datos =================== */
  add({ id: 'b14-desc', c: 'b14', tema: 'Estadística descriptiva', t: 'Media, desviación estándar y coeficiente de variación', dif: 1, gen: function (r) {
    var x = [0, 1, 2, 3, 4, 5].map(function () { return r.n(40, 60, 0.5); }), m = M.media(x), s = M.ds(x), cv = s / m * 100;
    return { enun: 'Tiempos de ciclo (s) medidos en una estación: ' + x.map(function (v) { return F(v); }).join(', ') + '. Calcule la media, la desviación estándar muestral y el coeficiente de variación.',
      vars: { x_i: ['Cada observación', 's'], n: ['Número de observaciones (6)', ''], 'x̄': ['Media', 's'], s: ['Desviación estándar muestral', 's'], CV: ['Coeficiente de variación', '%'] },
      res: [{ s: 'x̄', v: m, u: 's', d: 3 }, { s: 's', v: s, u: 's', d: 3 }, { s: 'CV', v: cv, u: '%', d: 2 }],
      pasos: [P('Media', 'x̄ = Σx_i ÷ n', F(M.suma(x)) + ' ÷ 6', m, 's', 3), P('Desviación muestral', 's = √(Σ(x_i − x̄)² ÷ (n − 1))', '√(' + F(x.reduce(function (a, v) { return a + (v - m) * (v - m); }, 0), 4) + ' ÷ 5)', s, 's', 3), P('Coeficiente de variación', 'CV = s ÷ x̄ × 100', F(s, 4) + ' ÷ ' + F(m, 4) + ' × 100', cv, '%', 2)] };
  } });
  add({ id: 'b14-regresion', c: 'b14', tema: 'Regresión', t: 'Recta de regresión por mínimos cuadrados', dif: 2, gen: function (r) {
    var b0 = r.n(50, 300, 5), b1 = r.n(2, 15, 0.5), x = [1, 2, 3, 4, 5], y = x.map(function (v) { return Math.round(b0 + b1 * v * 10 + r.n(-15, 15, 1)); }), X = x.map(function (v) { return v * 10; });
    var n = 5, Sx = M.suma(X), Sy = M.suma(y), Sxy = X.reduce(function (a, v, i) { return a + v * y[i]; }, 0), Sxx = X.reduce(function (a, v) { return a + v * v; }, 0), m = (n * Sxy - Sx * Sy) / (n * Sxx - Sx * Sx), b = (Sy - m * Sx) / n, xp = 60;
    return { enun: 'Costo de energía (Q) contra unidades producidas (×1): x = ' + X.join(', ') + '; y = ' + y.join(', ') + '. Calcule la pendiente, el intercepto y el costo estimado para ' + xp + ' unidades.',
      vars: { n: ['Número de pares (5)', ''], x: ['Unidades producidas', 'u'], y: ['Costo de energía', 'Q'], b: ['Pendiente', 'Q/u'], a: ['Intercepto', 'Q'], 'ŷ': ['Costo estimado', 'Q'] },
      res: [{ s: 'b', v: m, u: 'Q/u', d: 4 }, { s: 'a', v: b, u: 'Q', d: 2 }, { s: 'ŷ', v: b + m * xp, u: 'Q', d: 2 }],
      pasos: [{ t: 'Sumas', txt: 'Σx = ' + Sx + ' · Σy = ' + Sy + ' · Σxy = ' + Sxy + ' · Σx² = ' + Sxx },
        P('Pendiente', 'b = (n × Σxy − Σx × Σy) ÷ (n × Σx² − (Σx)²)', '(5 × ' + Sxy + ' − ' + Sx + ' × ' + Sy + ') ÷ (5 × ' + Sxx + ' − ' + Sx + '²)', m, 'Q/u', 4), P('Intercepto', 'a = (Σy − b × Σx) ÷ n', '(' + Sy + ' − ' + F(m, 4) + ' × ' + Sx + ') ÷ 5', b, 'Q', 2), P('Estimación', 'ŷ = a + b × x', F(b, 3) + ' + ' + F(m, 4) + ' × ' + xp, b + m * xp, 'Q', 2)] };
  } });
  add({ id: 'b14-ic', c: 'b14', tema: 'Inferencia', t: 'Intervalo de confianza para la media', dif: 2, gen: function (r) {
    var n = r.pick([36, 40, 50, 64, 100]), m = r.n(95, 105, 0.1), s = r.n(1, 6, 0.1), c = r.pick([[90, 1.645], [95, 1.96], [99, 2.576]]), e = c[1] * s / Math.sqrt(n);
    return { enun: 'Una muestra de ' + n + ' bolsas de producto tuvo peso medio de ' + F(m) + ' g con desviación estándar de ' + F(s) + ' g. Construya el intervalo de confianza de ' + c[0] + ' % (Z = ' + c[1] + ') para la media.',
      datos: [['n', n, 'bolsas', 0], ['x̄', m, 'g'], ['s', s, 'g'], ['Z', c[1], '', 3]],
      vars: { n: ['Tamaño de muestra', ''], 'x̄': ['Media muestral', 'g'], s: ['Desviación estándar', 'g'], Z: ['Valor crítico', ''], E: ['Margen de error', 'g'], LI: ['Límite inferior', 'g'], LS: ['Límite superior', 'g'] },
      res: [{ s: 'E', v: e, u: 'g', d: 3 }, { s: 'LI', v: m - e, u: 'g', d: 3, tol: 0.001 }, { s: 'LS', v: m + e, u: 'g', d: 3, tol: 0.001 }],
      pasos: [P('Margen de error', 'E = Z × s ÷ √n', c[1] + ' × ' + F(s) + ' ÷ √' + n, e, 'g', 3), P('Límite inferior', 'LI = x̄ − E', F(m) + ' − ' + F(e, 3), m - e, 'g', 3), P('Límite superior', 'LS = x̄ + E', F(m) + ' + ' + F(e, 3), m + e, 'g', 3)] };
  } });
  add({ id: 'b14-z', c: 'b14', tema: 'Distribución normal', t: 'Porcentaje fuera de especificación', dif: 2, gen: function (r) {
    var mu = r.n(495, 505, 0.5), s = r.n(2, 6, 0.1), LIE = 490, LSE = 510, z1 = (LIE - mu) / s, z2 = (LSE - mu) / s, fuera = (M.phi(z1) + 1 - M.phi(z2)) * 100;
    return { enun: 'El llenado de botellas sigue una normal con media ' + F(mu) + ' mL y desviación ' + F(s) + ' mL. La especificación es 490 – 510 mL. Calcule los valores Z de cada límite y el porcentaje fuera de especificación.',
      datos: [['μ', mu, 'mL'], ['σ', s, 'mL'], ['LIE', LIE, 'mL', 0], ['LSE', LSE, 'mL', 0]],
      vars: { 'μ': ['Media', 'mL'], 'σ': ['Desviación estándar', 'mL'], LIE: ['Límite inferior', 'mL'], LSE: ['Límite superior', 'mL'], 'Z₁': ['Z del límite inferior', ''], 'Z₂': ['Z del límite superior', ''], PF: ['Porcentaje fuera', '%'] },
      res: [{ s: 'Z₁', v: z1, u: '', d: 3 }, { s: 'Z₂', v: z2, u: '', d: 3 }, { s: 'PF', v: fuera, u: '%', d: 3, tol: 0.03 }],
      pasos: [P('Z inferior', 'Z₁ = (LIE − μ) ÷ σ', '(490 − ' + F(mu) + ') ÷ ' + F(s), z1, '', 3), P('Z superior', 'Z₂ = (LSE − μ) ÷ σ', '(510 − ' + F(mu) + ') ÷ ' + F(s), z2, '', 3), P('Fuera de especificación', 'PF = [Φ(Z₁) + 1 − Φ(Z₂)] × 100', '[' + F(M.phi(z1), 5) + ' + 1 − ' + F(M.phi(z2), 5) + '] × 100', fuera, '%', 3)] };
  } });
  add({ id: 'b14-correlacion', c: 'b14', tema: 'Regresión', t: 'Coeficiente de correlación de Pearson', dif: 2, gen: function (r) {
    var x = [0, 1, 2, 3, 4].map(function () { return r.i(10, 50); }), k = r.n(-3, 3, 0.5) || 1, y = x.map(function (v) { return Math.round(100 + k * v + r.n(-12, 12, 1)); }), mx = M.media(x), my = M.media(y);
    var sxy = x.reduce(function (a, v, i) { return a + (v - mx) * (y[i] - my); }, 0), sxx = x.reduce(function (a, v) { return a + (v - mx) * (v - mx); }, 0), syy = y.reduce(function (a, v) { return a + (v - my) * (v - my); }, 0), rr = sxy / Math.sqrt(sxx * syy);
    return { enun: 'Horas de capacitación (x) y defectos por semana (y) de 5 operarios: x = ' + x.join(', ') + '; y = ' + y.join(', ') + '. Calcule el coeficiente de correlación de Pearson y el coeficiente de determinación.',
      vars: { 'x̄': ['Media de x', 'h'], 'ȳ': ['Media de y', 'defectos'], r: ['Coeficiente de correlación', ''], 'R²': ['Coeficiente de determinación', ''] },
      res: [{ s: 'r', v: rr, u: '', d: 4, tol: 0.01 }, { s: 'R²', v: rr * rr, u: '', d: 4, tol: 0.02 }],
      pasos: [{ t: 'Medias', txt: 'x̄ = ' + F(mx, 2) + ' · ȳ = ' + F(my, 2) }, P('Correlación', 'r = Σ(x − x̄)(y − ȳ) ÷ √(Σ(x − x̄)² × Σ(y − ȳ)²)', F(sxy, 2) + ' ÷ √(' + F(sxx, 2) + ' × ' + F(syy, 2) + ')', rr, '', 4), P('Determinación', 'R² = r²', F(rr, 4) + '²', rr * rr, '', 4)] };
  } });

  /* =================== LIBRO 15 · Gestión de proyectos =================== */
  add({ id: 'b15-cpm', c: 'b15', tema: 'Programación de proyectos', t: 'Ruta crítica y holgura (CPM)', dif: 2, gen: function (r) {
    var d = { A: r.i(2, 8), B: r.i(3, 10), C: r.i(2, 7), D: r.i(2, 9), E: r.i(1, 6) };
    var ESA = 0, EFA = d.A, EFB = d.B, ESC = EFA, EFC = ESC + d.C, ESD = Math.max(EFA, EFB), EFD = ESD + d.D, ESE = Math.max(EFC, EFD), EFE = ESE + d.E, T = EFE;
    var LFE = T, LSE = T - d.E, LFC = LSE, LSC = LFC - d.C, LFD = LSE, LSD = LFD - d.D, LFB = LSD, LSB = LFB - d.B, LFA = Math.min(LSC, LSD), LSA = LFA - d.A;
    var hC = LSC - ESC, hB = LSB;
    var ruta = ['A', 'B', 'C', 'D', 'E'].filter(function (k) { return { A: LSA - ESA, B: hB, C: hC, D: LSD - ESD, E: LSE - ESE }[k] === 0; }).join('-');
    return { enun: 'Instalación de una línea: A (' + d.A + ' sem, sin predecesora), B (' + d.B + ' sem, sin predecesora), C (' + d.C + ' sem, después de A), D (' + d.D + ' sem, después de A y B), E (' + d.E + ' sem, después de C y D). Calcule la duración del proyecto y las holguras totales de B y C.',
      vars: { IC: ['Inicio más cercano', 'sem'], TC: ['Terminación más cercana = IC + d', 'sem'], IL: ['Inicio más lejano = TL − d', 'sem'], TL: ['Terminación más lejana', 'sem'], d: ['Duración de la actividad', 'sem'], HT: ['Holgura total = IL − IC', 'sem'], T: ['Duración del proyecto', 'sem'], HT_B: ['Holgura total de B', 'sem'], HT_C: ['Holgura total de C', 'sem'] },
      res: [{ s: 'T', v: T, u: 'sem', d: 0, tol: 0 }, { s: 'HT_B', v: hB, u: 'sem', d: 0, tol: 0 }, { s: 'HT_C', v: hC, u: 'sem', d: 0, tol: 0 }],
      pasos: [{ t: 'Pasada hacia adelante', f: 'TC = IC + d', txt: 'A: 0–' + EFA + ' · B: 0–' + EFB + ' · C: ' + ESC + '–' + EFC + ' · D: ' + ESD + '–' + EFD + ' · E: ' + ESE + '–' + EFE },
        { t: 'Pasada hacia atrás', f: 'IL = TL − d', txt: 'E: ' + LSE + '–' + LFE + ' · D: ' + LSD + '–' + LFD + ' · C: ' + LSC + '–' + LFC + ' · B: ' + LSB + '–' + LFB + ' · A: ' + LSA + '–' + LFA },
        P('Duración del proyecto', 'T = TC de E', 'T = ' + EFE, T, 'sem', 0), P('Holgura de B', 'HT_B = IL_B − IC_B', LSB + ' − 0', hB, 'sem', 0), P('Holgura de C', 'HT_C = IL_C − IC_C', LSC + ' − ' + ESC, hC, 'sem', 0), { t: 'Ruta crítica', txt: 'Actividades con holgura 0: ' + ruta }]};
  } });
  add({ id: 'b15-pert', c: 'b15', tema: 'Programación de proyectos', t: 'PERT: tiempo esperado y probabilidad de cumplir', dif: 2, gen: function (r) {
    var act = [0, 1, 2].map(function () { var a = r.i(2, 6), m = a + r.i(1, 4), b = m + r.i(2, 8); return [a, m, b]; }), te = act.map(function (x) { return (x[0] + 4 * x[1] + x[2]) / 6; }), v = act.map(function (x) { return Math.pow((x[2] - x[0]) / 6, 2); });
    var Te = M.suma(te), s = Math.sqrt(M.suma(v)), Tobj = Math.round(Te + r.n(-1, 3, 1)), z = (Tobj - Te) / s, pr = M.phi(z) * 100;
    return { enun: 'La ruta crítica de un montaje tiene 3 actividades con tiempos (optimista, más probable, pesimista) en semanas: ' + act.map(function (x) { return '(' + x.join(', ') + ')'; }).join(', ') + '. Calcule la duración esperada, la desviación estándar de la ruta y la probabilidad de terminar en ' + Tobj + ' semanas.',
      vars: { a: ['Tiempo optimista', 'sem'], m: ['Tiempo más probable', 'sem'], b: ['Tiempo pesimista', 'sem'], t_e: ['Tiempo esperado de la actividad', 'sem'], T_e: ['Duración esperada de la ruta', 'sem'], 'σ': ['Desviación estándar de la ruta', 'sem'], Z: ['Valor normal estándar', ''], P: ['Probabilidad de cumplir', '%'] },
      res: [{ s: 'T_e', v: Te, u: 'sem', d: 2 }, { s: 'σ', v: s, u: 'sem', d: 3 }, { s: 'P', v: pr, u: '%', d: 1, tol: 0.03 }],
      pasos: [P('Tiempos esperados', 't_e = (a + 4m + b) ÷ 6', te.map(function (x) { return F(x, 3); }).join(' + '), Te, 'sem', 2), P('Desviación de la ruta', 'σ = √Σ((b − a) ÷ 6)²', '√(' + v.map(function (x) { return F(x, 4); }).join(' + ') + ')', s, 'sem', 3), P('Valor Z', 'Z = (T − T_e) ÷ σ', '(' + Tobj + ' − ' + F(Te, 3) + ') ÷ ' + F(s, 3), z, '', 3), P('Probabilidad', 'P = Φ(Z) × 100', 'Φ(' + F(z, 3) + ') × 100', pr, '%', 1)] };
  } });
  add({ id: 'b15-ev', c: 'b15', tema: 'Control de costos', t: 'Valor ganado: CPI, SPI y EAC', dif: 2, gen: function (r) {
    var BAC = r.n(200000, 3000000, 10000), PV = r.n(BAC * 0.3, BAC * 0.7, 1000), EV = r.n(PV * 0.75, PV * 1.05, 1000), AC = r.n(EV * 0.85, EV * 1.25, 1000), CPI = EV / AC, SPI = EV / PV, EAC = BAC / CPI;
    return { enun: 'Un proyecto con presupuesto total (BAC) de ' + Q(BAC) + ' tiene a la fecha valor planificado ' + Q(PV) + ', valor ganado ' + Q(EV) + ' y costo real ' + Q(AC) + '. Calcule CPI, SPI y la estimación a la conclusión (EAC = BAC ÷ CPI). Criterio: índices ≥ 1.',
      datos: [['BAC', BAC, 'Q', 2], ['PV', PV, 'Q', 2], ['EV', EV, 'Q', 2], ['AC', AC, 'Q', 2]],
      vars: { BAC: ['Presupuesto a la conclusión', 'Q'], PV: ['Valor planificado', 'Q'], EV: ['Valor ganado', 'Q'], AC: ['Costo real', 'Q'], CPI: ['Índice de desempeño del costo', ''], SPI: ['Índice de desempeño del cronograma', ''], EAC: ['Estimación a la conclusión', 'Q'] },
      res: [{ s: 'CPI', v: CPI, u: '', d: 3 }, { s: 'SPI', v: SPI, u: '', d: 3 }, { s: 'EAC', v: EAC, u: 'Q', d: 2 }],
      pasos: [P('CPI', 'CPI = EV ÷ AC', F(EV, 2) + ' ÷ ' + F(AC, 2), CPI, '', 3), P('SPI', 'SPI = EV ÷ PV', F(EV, 2) + ' ÷ ' + F(PV, 2), SPI, '', 3), P('EAC', 'EAC = BAC ÷ CPI', F(BAC, 2) + ' ÷ ' + F(CPI, 4), EAC, 'Q', 2), crit(CPI >= 1, 'CPI = ' + F(CPI, 3)), crit(SPI >= 1, 'SPI = ' + F(SPI, 3))] };
  } });
  add({ id: 'b15-crash', c: 'b15', tema: 'Compresión del cronograma', t: 'Costo de acelerar una actividad', dif: 1, gen: function (r) {
    var Tn = r.i(6, 14), Tc = Tn - r.i(2, 4), Cn = r.n(20000, 120000, 1000), Cc = Cn + r.n(5000, 60000, 1000), k = (Cc - Cn) / (Tn - Tc), red = r.i(1, Tn - Tc), Ct = Cn + k * red;
    return { enun: 'Una actividad dura normalmente ' + Tn + ' días con costo ' + Q(Cn) + '; acelerada al máximo dura ' + Tc + ' días con costo ' + Q(Cc) + '. Calcule el costo de acelerar por día y el costo de la actividad si se reduce ' + red + ' día(s).',
      datos: [['T_n', Tn, 'días', 0], ['T_c', Tc, 'días', 0], ['C_n', Cn, 'Q', 2], ['C_c', Cc, 'Q', 2], ['Δt', red, 'días', 0]],
      vars: { T_n: ['Duración normal', 'días'], T_c: ['Duración acelerada', 'días'], C_n: ['Costo normal', 'Q'], C_c: ['Costo acelerado', 'Q'], k: ['Costo de acelerar por día', 'Q/día'], 'Δt': ['Días a reducir', 'días'], C: ['Costo de la actividad reducida', 'Q'] },
      res: [{ s: 'k', v: k, u: 'Q/día', d: 2 }, { s: 'C', v: Ct, u: 'Q', d: 2 }],
      pasos: [P('Pendiente de costo', 'k = (C_c − C_n) ÷ (T_n − T_c)', '(' + F(Cc, 2) + ' − ' + F(Cn, 2) + ') ÷ (' + Tn + ' − ' + Tc + ')', k, 'Q/día', 2), P('Costo con reducción', 'C = C_n + k × Δt', F(Cn, 2) + ' + ' + F(k, 2) + ' × ' + red, Ct, 'Q', 2)] };
  } });

  /* =================== LIBRO 16 · Métodos y estudio del trabajo =================== */
  add({ id: 'b16-estandar', c: 'b16', tema: 'Estudio de tiempos', t: 'Tiempo normal, estándar y producción por turno', dif: 1, gen: function (r) {
    var TO = r.n(0.6, 4, 0.05), C = r.n(85, 120, 5), S = r.n(10, 20, 1), TN = TO * C / 100, TE = TN * (1 + S / 100), Pt = 480 / TE;
    return { enun: 'Un estudio de tiempos dio un tiempo observado promedio de ' + F(TO) + ' min por pieza con calificación de ' + C + ' % y suplementos de ' + S + ' %. Calcule el tiempo normal, el tiempo estándar y la producción estándar en un turno de 480 min.',
      datos: [['TO', TO, 'min'], ['C', C, '%', 0], ['S', S, '%', 0]],
      vars: { TO: ['Tiempo observado promedio', 'min'], C: ['Calificación del desempeño', '%'], TN: ['Tiempo normal', 'min'], S: ['Suplementos', '%'], TE: ['Tiempo estándar', 'min'], P: ['Producción estándar por turno', 'piezas'] },
      res: [{ s: 'TN', v: TN, u: 'min', d: 3 }, { s: 'TE', v: TE, u: 'min', d: 3 }, { s: 'P', v: Pt, u: 'piezas', d: 0 }],
      pasos: [P('Tiempo normal', 'TN = TO × C ÷ 100', F(TO) + ' × ' + C + ' ÷ 100', TN, 'min', 3), P('Tiempo estándar', 'TE = TN × (1 + S ÷ 100)', F(TN, 4) + ' × (1 + ' + S + ' ÷ 100)', TE, 'min', 3), P('Producción por turno', 'P = 480 ÷ TE', '480 ÷ ' + F(TE, 4), Pt, 'piezas', 1)] };
  } });
  add({ id: 'b16-observaciones', c: 'b16', tema: 'Estudio de tiempos', t: 'Número de observaciones necesarias', dif: 2, gen: function (r) {
    var x = r.n(1, 5, 0.05), s = r.n(x * 0.05, x * 0.2, 0.01), z = r.pick([[95, 1.96], [90, 1.645]]), k = r.pick([0.05, 0.1]), n0 = Math.pow(z[1] * s / (k * x), 2), n = Math.ceil(n0 - 1e-9);
    return { enun: 'Un estudio piloto dio una media de ' + F(x) + ' min con desviación estándar de ' + F(s) + ' min. Para ' + z[0] + ' % de confianza (Z = ' + z[1] + ') y precisión de ± ' + F(k * 100) + ' %, calcule el número de observaciones.',
      datos: [['x̄', x, 'min'], ['s', s, 'min'], ['Z', z[1], '', 3], ['k', k, '', 2]],
      vars: { 'x̄': ['Media del estudio piloto', 'min'], s: ['Desviación estándar', 'min'], Z: ['Valor de confianza', ''], k: ['Precisión deseada', ''], n: ['Observaciones necesarias', ''] },
      res: [{ s: 'n', v: n, u: 'observaciones', d: 0, tol: 0.02 }],
      pasos: [P('Observaciones (redondear hacia arriba)', 'n = (Z × s ÷ (k × x̄))²', '(' + z[1] + ' × ' + F(s) + ' ÷ (' + k + ' × ' + F(x) + '))² = ' + F(n0, 2), n, 'observaciones', 0)] };
  } });
  add({ id: 'b16-muestreo', c: 'b16', tema: 'Muestreo del trabajo', t: 'Observaciones para muestreo del trabajo', dif: 1, gen: function (r) {
    var p = r.n(0.1, 0.4, 0.01), e = r.pick([0.03, 0.05]), z = 1.96, n0 = z * z * p * (1 - p) / (e * e), n = Math.ceil(n0 - 1e-9);
    return { enun: 'Un muestreo preliminar indica que una máquina está inactiva el ' + F(p * 100) + ' % del tiempo. Con 95 % de confianza (Z = 1.96) y error absoluto de ± ' + F(e * 100) + ' %, calcule las observaciones aleatorias necesarias.',
      datos: [['p', p, '', 2], ['e', e, '', 2], ['Z', z, '', 2]],
      vars: { p: ['Proporción de inactividad', ''], e: ['Error absoluto', ''], Z: ['Valor de confianza', ''], n: ['Observaciones necesarias', ''] },
      res: [{ s: 'n', v: n, u: 'observaciones', d: 0, tol: 0.005 }],
      pasos: [P('Observaciones (redondear hacia arriba)', 'n = Z² × p × (1 − p) ÷ e²', '1.96² × ' + F(p, 2) + ' × ' + F(1 - p, 2) + ' ÷ ' + e + '² = ' + F(n0, 2), n, 'observaciones', 0)] };
  } });
  add({ id: 'b16-aprendizaje', c: 'b16', tema: 'Curva de aprendizaje', t: 'Tiempo de la unidad n con curva de aprendizaje', dif: 2, gen: function (r) {
    var T1 = r.n(20, 120, 1), tasa = r.pick([0.75, 0.8, 0.85, 0.9]), n = r.pick([4, 8, 10, 16, 20, 25, 32, 50]), b = Math.log(tasa) / Math.log(2), Tn = T1 * Math.pow(n, b);
    return { enun: 'Armar el primer tablero eléctrico tomó ' + T1 + ' h. Con una curva de aprendizaje de ' + F(tasa * 100) + ' %, calcule el exponente b y el tiempo para armar el tablero número ' + n + '.',
      datos: [['T₁', T1, 'h'], ['r', tasa, '', 2], ['n', n, '', 0]],
      vars: { 'T₁': ['Tiempo de la primera unidad', 'h'], r: ['Tasa de aprendizaje', ''], b: ['Exponente de aprendizaje', ''], n: ['Número de la unidad', ''], T_n: ['Tiempo de la unidad n', 'h'] },
      res: [{ s: 'b', v: b, u: '', d: 4 }, { s: 'T_n', v: Tn, u: 'h', d: 2 }],
      pasos: [P('Exponente', 'b = log r ÷ log 2', 'log ' + tasa + ' ÷ log 2', b, '', 4), P('Tiempo de la unidad n', 'T_n = T₁ × n^b', T1 + ' × ' + n + '^' + F(b, 4), Tn, 'h', 2)] };
  } });
  add({ id: 'b16-niosh', c: 'b16', tema: 'Ergonomía', t: 'Ecuación NIOSH: límite de peso recomendado', dif: 3, gen: function (r) {
    var H = r.n(25, 60, 1), V = r.n(20, 150, 5), D = r.n(25, 120, 5), A = r.pick([0, 15, 30, 45, 60]), FM = r.pick([0.94, 0.88, 0.84, 0.75, 0.72]), CM = r.pick([1, 0.95, 0.9]), L = r.n(8, 25, 0.5);
    var HM = 25 / H, VM = 1 - 0.003 * Math.abs(V - 75), DM = 0.82 + 4.5 / D, AM = 1 - 0.0032 * A, RWL = 23 * HM * VM * DM * AM * FM * CM, LI = L / RWL;
    return { enun: 'Un operario levanta cajas de ' + F(L) + ' kg. Distancia horizontal H = ' + H + ' cm, altura de origen V = ' + V + ' cm, desplazamiento vertical D = ' + D + ' cm, asimetría A = ' + A + '°, factor de frecuencia FM = ' + FM + ' y de agarre CM = ' + CM + '. Calcule el límite de peso recomendado (RWL) y el índice de levantamiento. Criterio: LI ≤ 1.',
      datos: [['L', L, 'kg'], ['H', H, 'cm'], ['V', V, 'cm'], ['D', D, 'cm'], ['A', A, '°', 0], ['FM', FM, ''], ['CM', CM, '']],
      vars: { LC: ['Constante de carga (23)', 'kg'], H: ['Distancia horizontal', 'cm'], V: ['Altura de origen', 'cm'], D: ['Desplazamiento vertical', 'cm'], A: ['Ángulo de asimetría', '°'], HM: ['Factor horizontal = 25 ÷ H', ''], VM: ['Factor vertical', ''], DM: ['Factor de desplazamiento', ''], AM: ['Factor de asimetría', ''], FM: ['Factor de frecuencia', ''], CM: ['Factor de agarre', ''], RWL: ['Límite de peso recomendado', 'kg'], L: ['Peso levantado', 'kg'], LI: ['Índice de levantamiento', ''] },
      res: [{ s: 'RWL', v: RWL, u: 'kg', d: 2, tol: 0.015 }, { s: 'LI', v: LI, u: '', d: 2, tol: 0.015 }, { s: 'LI', n: '¿Cumple LI ≤ 1?', op: ['Cumple', 'No cumple'], v: LI <= 1 ? 0 : 1 }],
      pasos: [{ t: 'Factores', txt: 'HM = 25 ÷ ' + H + ' = ' + F(HM, 3) + ' · VM = 1 − 0.003 × |' + V + ' − 75| = ' + F(VM, 3) + ' · DM = 0.82 + 4.5 ÷ ' + D + ' = ' + F(DM, 3) + ' · AM = 1 − 0.0032 × ' + A + ' = ' + F(AM, 3) },
        P('Límite de peso recomendado', 'RWL = LC × HM × VM × DM × AM × FM × CM', '23 × ' + [HM, VM, DM, AM].map(function (x) { return F(x, 3); }).join(' × ') + ' × ' + FM + ' × ' + CM, RWL, 'kg', 2), P('Índice de levantamiento', 'LI = L ÷ RWL', F(L) + ' ÷ ' + F(RWL, 3), LI, '', 2), crit(LI <= 1, 'LI = ' + F(LI, 2))] };
  } });

  /* =================== LIBRO 17 · Planeación y control de la producción =================== */
  add({ id: 'b17-mrp', c: 'b17', tema: 'MRP', t: 'Necesidades netas y lote a ordenar', dif: 2, gen: function (r) {
    var NB = r.n(200, 3000, 10), I = r.n(0, NB * 0.5, 10), RP = r.n(0, NB * 0.3, 10), SS = r.n(0, 200, 10), Lm = r.pick([50, 100, 250]), NN = Math.max(0, NB + SS - I - RP), Lt = Math.ceil(NN / Lm - 1e-9) * Lm;
    return { enun: 'Para la semana 6 un componente tiene necesidad bruta de ' + F(NB) + ' u, inventario disponible de ' + F(I) + ' u, recepción programada de ' + F(RP) + ' u e inventario de seguridad de ' + F(SS) + ' u. El proveedor vende en múltiplos de ' + Lm + '. Calcule la necesidad neta y la liberación de orden.',
      datos: [['NB', NB, 'u'], ['I_d', I, 'u'], ['RP', RP, 'u'], ['SS', SS, 'u'], ['m', Lm, 'u', 0]],
      vars: { NB: ['Necesidad bruta', 'u'], I_d: ['Inventario disponible', 'u'], RP: ['Recepciones programadas', 'u'], SS: ['Inventario de seguridad', 'u'], NN: ['Necesidad neta', 'u'], m: ['Múltiplo de compra', 'u'], LO: ['Liberación de orden', 'u'] },
      res: [{ s: 'NN', v: NN, u: 'u', d: 0, tol: 0 }, { s: 'LO', v: Lt, u: 'u', d: 0, tol: 0 }],
      pasos: [P('Necesidad neta', 'NN = máx(0, NB + SS − I_d − RP)', F(NB) + ' + ' + F(SS) + ' − ' + F(I) + ' − ' + F(RP), NN, 'u', 0), P('Lote a ordenar', 'LO = ⌈NN ÷ m⌉ × m', '⌈' + F(NN) + ' ÷ ' + Lm + '⌉ × ' + Lm, Lt, 'u', 0)] };
  } });
  add({ id: 'b17-epq', c: 'b17', tema: 'Tamaño de lote', t: 'Lote económico de producción (EPQ)', dif: 2, gen: function (r) {
    var D = r.n(5000, 50000, 500), pd = r.n(80, 400, 5), d = D / 250, p = d * r.n(2, 6, 0.5), S = r.n(300, 3000, 50), H = r.n(2, 25, 0.5), Q0 = Math.sqrt(2 * D * S / (H * (1 - d / p))), Imax = Q0 * (1 - d / p);
    return { enun: 'Una línea produce un artículo con demanda anual de ' + F(D) + ' u (250 días, d = ' + F(d, 2) + ' u/día) y tasa de producción de ' + F(p, 2) + ' u/día. El costo de preparación es ' + Q(S) + ' y el de mantener ' + Q(H) + ' por u-año. Calcule el lote económico de producción y el inventario máximo.',
      datos: [['D', D, 'u/año'], ['d', d, 'u/día', 2], ['p', p, 'u/día', 2], ['S', S, 'Q', 2], ['H', H, 'Q/u·año', 2]],
      vars: { D: ['Demanda anual', 'u'], d: ['Demanda diaria', 'u/día'], p: ['Producción diaria', 'u/día'], S: ['Costo de preparación', 'Q'], H: ['Costo de mantener', 'Q/u·año'], EPQ: ['Lote económico de producción', 'u'], I_máx: ['Inventario máximo', 'u'] },
      res: [{ s: 'EPQ', v: Q0, u: 'u', d: 0 }, { s: 'I_máx', v: Imax, u: 'u', d: 0 }],
      pasos: [P('Lote económico', 'EPQ = √(2 × D × S ÷ (H × (1 − d ÷ p)))', '√(2 × ' + F(D) + ' × ' + F(S, 2) + ' ÷ (' + F(H, 2) + ' × (1 − ' + F(d, 2) + ' ÷ ' + F(p, 2) + ')))', Q0, 'u', 1), P('Inventario máximo', 'I_máx = EPQ × (1 − d ÷ p)', F(Q0, 2) + ' × (1 − ' + F(d / p, 4) + ')', Imax, 'u', 1)] };
  } });
  add({ id: 'b17-spt', c: 'b17', tema: 'Programación de operaciones', t: 'Secuencia SPT y tiempo medio de flujo', dif: 2, gen: function (r) {
    var t = [0, 1, 2, 3].map(function () { return r.i(2, 15); }), nom = ['A', 'B', 'C', 'D'], idx = [0, 1, 2, 3].sort(function (a, b) { return t[a] - t[b] || a - b; }), acc = 0, flj = idx.map(function (k) { acc += t[k]; return acc; }), Fm = M.media(flj);
    return { enun: 'Cuatro órdenes esperan en un torno con tiempos de proceso A = ' + t[0] + ', B = ' + t[1] + ', C = ' + t[2] + ', D = ' + t[3] + ' h. Programe con la regla del tiempo de proceso más corto (SPT) y calcule el tiempo medio de flujo y el número promedio de órdenes en el sistema.',
      vars: { t_j: ['Tiempo de proceso de la orden j', 'h'], F_j: ['Tiempo de flujo de la orden j', 'h'], 'F̄': ['Tiempo medio de flujo', 'h'], N: ['Órdenes promedio en el sistema = ΣF_j ÷ Σt_j', ''] },
      res: [{ s: 'F̄', v: Fm, u: 'h', d: 2 }, { s: 'N', v: M.suma(flj) / acc, u: 'órdenes', d: 3 }],
      pasos: [{ t: 'Secuencia SPT', txt: idx.map(function (k, i) { return nom[k] + ' (termina en ' + flj[i] + ' h)'; }).join(' → ') }, P('Tiempo medio de flujo', 'F̄ = ΣF_j ÷ n', '(' + flj.join(' + ') + ') ÷ 4', Fm, 'h', 2), P('Órdenes en el sistema', 'N = ΣF_j ÷ Σt_j', M.suma(flj) + ' ÷ ' + acc, M.suma(flj) / acc, 'órdenes', 3)] };
  } });
  add({ id: 'b17-johnson', c: 'b17', tema: 'Programación de operaciones', t: 'Regla de Johnson en dos máquinas', dif: 3, gen: function (r) {
    var n = ['A', 'B', 'C', 'D'], m1 = n.map(function () { return r.i(2, 12); }), m2 = n.map(function () { return r.i(2, 12); }), ini = [], fin = [], resto = [0, 1, 2, 3];
    while (resto.length) { var best = null; resto.forEach(function (k) { [[m1[k], 0], [m2[k], 1]].forEach(function (z) { if (!best || z[0] < best[0] || (z[0] === best[0] && k < best[2])) best = [z[0], z[1], k]; }); }); if (best[1] === 0) ini.push(best[2]); else fin.unshift(best[2]); resto.splice(resto.indexOf(best[2]), 1); }
    var seq = ini.concat(fin), t1 = 0, t2 = 0; seq.forEach(function (k) { t1 += m1[k]; t2 = Math.max(t2, t1) + m2[k]; });
    return { enun: 'Cuatro trabajos pasan por corte (máquina 1) y luego por pintura (máquina 2). Tiempos en horas — M1: A ' + m1[0] + ', B ' + m1[1] + ', C ' + m1[2] + ', D ' + m1[3] + '; M2: A ' + m2[0] + ', B ' + m2[1] + ', C ' + m2[2] + ', D ' + m2[3] + '. Aplique la regla de Johnson y calcule el tiempo total de terminación (makespan).',
      vars: { M1: ['Tiempo en la máquina 1', 'h'], M2: ['Tiempo en la máquina 2', 'h'], C_máx: ['Tiempo total de terminación', 'h'] },
      res: [{ s: 'C_máx', v: t2, u: 'h', d: 0, tol: 0 }],
      pasos: [{ t: 'Regla de Johnson', txt: 'Se toma el menor tiempo: si está en M1 el trabajo va al inicio; si está en M2, al final. Secuencia: ' + seq.map(function (k) { return n[k]; }).join(' → ') },
        { t: 'Cálculo del makespan', f: 'Fin_M2(j) = máx(Fin_M1(j), Fin_M2(j − 1)) + M2(j)', txt: (function () { var a = 0, b = 0; return seq.map(function (k) { a += m1[k]; b = Math.max(b, a) + m2[k]; return n[k] + ': M1 ' + a + ' h, M2 ' + b + ' h'; }).join(' · '); })() },
        P('Makespan', 'C_máx = Fin_M2 del último trabajo', 'C_máx', t2, 'h', 0)] };
  } });
  add({ id: 'b17-plan', c: 'b17', tema: 'Plan agregado', t: 'Trabajadores necesarios para un plan de producción', dif: 1, gen: function (r) {
    var D = r.n(5000, 40000, 100), Ii = r.n(0, 3000, 100), If = r.n(500, 4000, 100), h = r.n(0.5, 3, 0.1), dias = r.pick([20, 21, 22, 24]), Prod = D + If - Ii, W = Prod * h / (dias * 8), Wn = Math.ceil(W - 1e-9);
    return { enun: 'Para el próximo mes se pronostica una demanda de ' + F(D) + ' u. El inventario inicial es ' + F(Ii) + ' u y se desea terminar con ' + F(If) + ' u. Cada unidad requiere ' + F(h) + ' h-h y hay ' + dias + ' días de 8 h. Calcule la producción requerida y los trabajadores necesarios.',
      datos: [['D', D, 'u'], ['I_i', Ii, 'u'], ['I_f', If, 'u'], ['h', h, 'h-h/u'], ['d', dias, 'días', 0]],
      vars: { D: ['Demanda pronosticada', 'u'], I_i: ['Inventario inicial', 'u'], I_f: ['Inventario final deseado', 'u'], P: ['Producción requerida', 'u'], h: ['Horas-hombre por unidad', 'h-h/u'], d: ['Días hábiles', 'días'], W: ['Trabajadores necesarios', 'trabajadores'] },
      res: [{ s: 'P', v: Prod, u: 'u', d: 0, tol: 0 }, { s: 'W', v: Wn, u: 'trabajadores', d: 0, tol: 0 }],
      pasos: [P('Producción requerida', 'P = D + I_f − I_i', F(D) + ' + ' + F(If) + ' − ' + F(Ii), Prod, 'u', 0), P('Trabajadores (redondear hacia arriba)', 'W = P × h ÷ (d × 8)', F(Prod) + ' × ' + F(h) + ' ÷ (' + dias + ' × 8) = ' + F(W, 2), Wn, 'trabajadores', 0)] };
  } });
  add({ id: 'b17-capacidad', c: 'b17', tema: 'Capacidad', t: 'Utilización y eficiencia de la capacidad', dif: 1, gen: function (r) {
    var Cd = r.n(1000, 5000, 50), Ce = r.n(Cd * 0.75, Cd * 0.95, 10), Pr = r.n(Ce * 0.75, Ce * 1.0, 10), U = Pr / Cd * 100, E = Pr / Ce * 100;
    return { enun: 'Una envasadora tiene capacidad de diseño de ' + F(Cd) + ' cajas/día y capacidad efectiva de ' + F(Ce) + ' cajas/día. Ayer produjo ' + F(Pr) + ' cajas. Calcule la utilización y la eficiencia. Criterio de referencia: eficiencia ≥ 85 %.',
      datos: [['C_d', Cd, 'cajas/día'], ['C_e', Ce, 'cajas/día'], ['P_r', Pr, 'cajas/día']],
      vars: { C_d: ['Capacidad de diseño', 'cajas/día'], C_e: ['Capacidad efectiva', 'cajas/día'], P_r: ['Producción real', 'cajas/día'], U: ['Utilización', '%'], E: ['Eficiencia', '%'] },
      res: [{ s: 'U', v: U, u: '%', d: 2 }, { s: 'E', v: E, u: '%', d: 2 }],
      pasos: [P('Utilización', 'U = P_r ÷ C_d × 100', F(Pr) + ' ÷ ' + F(Cd) + ' × 100', U, '%', 2), P('Eficiencia', 'E = P_r ÷ C_e × 100', F(Pr) + ' ÷ ' + F(Ce) + ' × 100', E, '%', 2), crit(E >= 85, 'E = ' + F(E, 2) + ' %')] };
  } });

  /* =================== LIBRO 18 · Costos industriales =================== */
  add({ id: 'b18-orden', c: 'b18', tema: 'Costeo por órdenes', t: 'Costo de una orden de producción', dif: 1, gen: function (r) {
    var MP = r.n(5000, 80000, 100), hM = r.n(40, 600, 5), tM = r.n(25, 45, 0.5), hm = r.n(20, 400, 5), tasa = r.n(30, 120, 1), u = r.pick([50, 100, 200, 250, 500]), MOD = hM * tM, CIF = hm * tasa, CT = MP + MOD + CIF;
    return { enun: 'La orden OP-' + r.i(100, 999) + ' consumió ' + Q(MP) + ' de materia prima, ' + F(hM) + ' h de mano de obra directa a ' + Q(tM) + '/h y ' + F(hm) + ' horas-máquina. La tasa de CIF es ' + Q(tasa) + ' por hora-máquina. La orden es de ' + u + ' unidades. Calcule MOD, CIF aplicados, costo total y costo unitario.',
      datos: [['MP', MP, 'Q', 2], ['h_MOD', hM, 'h'], ['t_MOD', tM, 'Q/h', 2], ['h_m', hm, 'h-máq'], ['t_CIF', tasa, 'Q/h-máq', 2], ['u', u, 'unidades', 0]],
      vars: { MP: ['Materia prima directa', 'Q'], h_MOD: ['Horas de mano de obra directa', 'h'], t_MOD: ['Costo por hora de MOD', 'Q/h'], MOD: ['Mano de obra directa', 'Q'], h_m: ['Horas-máquina', 'h'], t_CIF: ['Tasa predeterminada de CIF', 'Q/h-máq'], CIF: ['CIF aplicados', 'Q'], CT: ['Costo total de la orden', 'Q'], u: ['Unidades de la orden', ''], CU: ['Costo unitario', 'Q/u'] },
      res: [{ s: 'MOD', v: MOD, u: 'Q', d: 2 }, { s: 'CIF', v: CIF, u: 'Q', d: 2 }, { s: 'CT', v: CT, u: 'Q', d: 2 }, { s: 'CU', v: CT / u, u: 'Q/u', d: 2 }],
      pasos: [P('Mano de obra directa', 'MOD = h_MOD × t_MOD', F(hM) + ' × ' + F(tM, 2), MOD, 'Q', 2), P('CIF aplicados', 'CIF = h_m × t_CIF', F(hm) + ' × ' + F(tasa, 2), CIF, 'Q', 2), P('Costo total', 'CT = MP + MOD + CIF', F(MP, 2) + ' + ' + F(MOD, 2) + ' + ' + F(CIF, 2), CT, 'Q', 2), P('Costo unitario', 'CU = CT ÷ u', F(CT, 2) + ' ÷ ' + u, CT / u, 'Q/u', 2)] };
  } });
  add({ id: 'b18-tasa', c: 'b18', tema: 'Costeo por órdenes', t: 'Tasa predeterminada y CIF sub o sobreaplicados', dif: 2, gen: function (r) {
    var CIFp = r.n(200000, 2000000, 5000), Bp = r.n(5000, 40000, 100), t = CIFp / Bp, Br = r.n(Bp * 0.85, Bp * 1.15, 100), CIFr = r.n(CIFp * 0.85, CIFp * 1.15, 1000), Ap = t * Br, Dif = CIFr - Ap;
    return { enun: 'Se presupuestaron CIF de ' + Q(CIFp) + ' para ' + F(Bp) + ' horas-máquina. En el año se trabajaron ' + F(Br) + ' horas-máquina y los CIF reales fueron ' + Q(CIFr) + '. Calcule la tasa predeterminada, los CIF aplicados y la diferencia (positiva = subaplicados).',
      datos: [['CIF_p', CIFp, 'Q', 2], ['B_p', Bp, 'h-máq'], ['B_r', Br, 'h-máq'], ['CIF_r', CIFr, 'Q', 2]],
      vars: { CIF_p: ['CIF presupuestados', 'Q'], B_p: ['Base presupuestada', 'h-máq'], t: ['Tasa predeterminada', 'Q/h-máq'], B_r: ['Base real', 'h-máq'], CIF_a: ['CIF aplicados', 'Q'], CIF_r: ['CIF reales', 'Q'], 'Δ': ['Diferencia (sub + / sobre −)', 'Q'] },
      res: [{ s: 't', v: t, u: 'Q/h-máq', d: 2 }, { s: 'CIF_a', v: Ap, u: 'Q', d: 2 }, { s: 'Δ', v: Dif, u: 'Q', d: 2, tol: 0.003 }],
      pasos: [P('Tasa predeterminada', 't = CIF_p ÷ B_p', F(CIFp, 2) + ' ÷ ' + F(Bp), t, 'Q/h-máq', 4), P('CIF aplicados', 'CIF_a = t × B_r', F(t, 4) + ' × ' + F(Br), Ap, 'Q', 2), P('Diferencia', 'Δ = CIF_r − CIF_a', F(CIFr, 2) + ' − ' + F(Ap, 2), Dif, 'Q', 2), { t: 'Interpretación', txt: Dif >= 0 ? 'Δ positiva → CIF subaplicados' : 'Δ negativa → CIF sobreaplicados' }] };
  } });
  add({ id: 'b18-equivalentes', c: 'b18', tema: 'Costeo por procesos', t: 'Unidades equivalentes (promedio ponderado)', dif: 2, gen: function (r) {
    var T = r.n(2000, 20000, 100), Pf = r.n(300, 3000, 50), g = r.pick([0.25, 0.4, 0.5, 0.6, 0.75]), CMP = r.n(50000, 400000, 1000), CCv = r.n(30000, 300000, 1000), UEm = T + Pf, UEc = T + Pf * g, cu = CMP / UEm + CCv / UEc;
    return { enun: 'En el departamento de mezclado se terminaron y transfirieron ' + F(T) + ' u; quedaron ' + F(Pf) + ' u en proceso con 100 % de materiales y ' + F(g * 100) + ' % de conversión. Los costos totales del período fueron ' + Q(CMP) + ' de materiales y ' + Q(CCv) + ' de conversión. Calcule las unidades equivalentes de cada elemento y el costo unitario total.',
      datos: [['T', T, 'u'], ['IF', Pf, 'u'], ['g', g, '', 2], ['C_MP', CMP, 'Q', 2], ['C_CV', CCv, 'Q', 2]],
      vars: { T: ['Unidades terminadas y transferidas', 'u'], IF: ['Inventario final en proceso', 'u'], g: ['Grado de avance de conversión', ''], UE_MP: ['Unidades equivalentes de materiales', 'u'], UE_CV: ['Unidades equivalentes de conversión', 'u'], C_MP: ['Costo de materiales', 'Q'], C_CV: ['Costo de conversión', 'Q'], CU: ['Costo unitario total', 'Q/u'] },
      res: [{ s: 'UE_MP', v: UEm, u: 'u', d: 0, tol: 0 }, { s: 'UE_CV', v: UEc, u: 'u', d: 0 }, { s: 'CU', v: cu, u: 'Q/u', d: 4 }],
      pasos: [P('Equivalentes de materiales', 'UE_MP = T + IF × 1', F(T) + ' + ' + F(Pf), UEm, 'u', 0), P('Equivalentes de conversión', 'UE_CV = T + IF × g', F(T) + ' + ' + F(Pf) + ' × ' + F(g, 2), UEc, 'u', 0), P('Costo unitario', 'CU = C_MP ÷ UE_MP + C_CV ÷ UE_CV', F(CMP, 2) + ' ÷ ' + F(UEm) + ' + ' + F(CCv, 2) + ' ÷ ' + F(UEc), cu, 'Q/u', 4)] };
  } });
  add({ id: 'b18-variaciones', c: 'b18', tema: 'Costeo estándar', t: 'Variaciones de precio y cantidad de materiales', dif: 2, gen: function (r) {
    var Ps = r.n(5, 60, 0.5), Pr = r.n(Ps * 0.9, Ps * 1.15, 0.05), Qs = r.n(1000, 20000, 50), Qr = r.n(Qs * 0.92, Qs * 1.1, 10), VP = (Pr - Ps) * Qr, VC = (Qr - Qs) * Ps;
    return { enun: 'El estándar de una resina es ' + Q(Ps) + '/kg. Para la producción real el estándar permitía ' + F(Qs) + ' kg, pero se usaron ' + F(Qr) + ' kg comprados a ' + Q(Pr) + '/kg. Calcule la variación de precio y la de cantidad (positiva = desfavorable).',
      datos: [['P_s', Ps, 'Q/kg', 2], ['P_r', Pr, 'Q/kg', 2], ['Q_s', Qs, 'kg'], ['Q_r', Qr, 'kg']],
      vars: { P_s: ['Precio estándar', 'Q/kg'], P_r: ['Precio real', 'Q/kg'], Q_s: ['Cantidad estándar permitida', 'kg'], Q_r: ['Cantidad real usada', 'kg'], VP: ['Variación de precio', 'Q'], VC: ['Variación de cantidad', 'Q'] },
      res: [{ s: 'VP', v: VP, u: 'Q', d: 2, tol: 0.003 }, { s: 'VC', v: VC, u: 'Q', d: 2, tol: 0.003 }],
      pasos: [P('Variación de precio', 'VP = (P_r − P_s) × Q_r', '(' + F(Pr, 2) + ' − ' + F(Ps, 2) + ') × ' + F(Qr), VP, 'Q', 2), P('Variación de cantidad', 'VC = (Q_r − Q_s) × P_s', '(' + F(Qr) + ' − ' + F(Qs) + ') × ' + F(Ps, 2), VC, 'Q', 2), { t: 'Interpretación', txt: 'Precio: ' + (VP > 0 ? 'desfavorable' : 'favorable') + ' · Cantidad: ' + (VC > 0 ? 'desfavorable' : 'favorable') }] };
  } });
  add({ id: 'b18-abc', c: 'b18', tema: 'Costeo ABC', t: 'Costo indirecto asignado por actividades', dif: 2, gen: function (r) {
    var C1 = r.n(50000, 300000, 1000), n1 = r.i(50, 400), C2 = r.n(40000, 250000, 1000), n2 = r.i(100, 2000), a = r.i(5, Math.floor(n1 * 0.4)), b = r.i(20, Math.floor(n2 * 0.4)), u = r.pick([500, 1000, 2000, 5000]), Ct = C1 / n1 * a + C2 / n2 * b;
    return { enun: 'Actividad de preparación de máquinas: ' + Q(C1) + ' para ' + n1 + ' preparaciones. Actividad de inspección: ' + Q(C2) + ' para ' + n2 + ' inspecciones. El producto X usó ' + a + ' preparaciones y ' + b + ' inspecciones para ' + F(u) + ' unidades. Calcule las tasas de cada actividad, el costo indirecto asignado a X y por unidad.',
      datos: [['C₁', C1, 'Q', 2], ['n₁', n1, 'prep.', 0], ['C₂', C2, 'Q', 2], ['n₂', n2, 'insp.', 0], ['a', a, 'prep.', 0], ['b', b, 'insp.', 0], ['u', u, 'u', 0]],
      vars: { 'C₁': ['Costo de la actividad de preparación', 'Q'], 'n₁': ['Total de preparaciones', ''], 'C₂': ['Costo de la actividad de inspección', 'Q'], 'n₂': ['Total de inspecciones', ''], 't₁': ['Tasa por preparación', 'Q'], 't₂': ['Tasa por inspección', 'Q'], a: ['Preparaciones del producto X', ''], b: ['Inspecciones del producto X', ''], C_X: ['Costo indirecto de X', 'Q'], u: ['Unidades de X', ''], c_u: ['Costo indirecto unitario', 'Q/u'] },
      res: [{ s: 't₁', v: C1 / n1, u: 'Q', d: 2 }, { s: 't₂', v: C2 / n2, u: 'Q', d: 2 }, { s: 'C_X', v: Ct, u: 'Q', d: 2 }, { s: 'c_u', v: Ct / u, u: 'Q/u', d: 4 }],
      pasos: [P('Tasa de preparación', 't₁ = C₁ ÷ n₁', F(C1, 2) + ' ÷ ' + n1, C1 / n1, 'Q', 2), P('Tasa de inspección', 't₂ = C₂ ÷ n₂', F(C2, 2) + ' ÷ ' + n2, C2 / n2, 'Q', 2), P('Costo asignado a X', 'C_X = t₁ × a + t₂ × b', F(C1 / n1, 4) + ' × ' + a + ' + ' + F(C2 / n2, 4) + ' × ' + b, Ct, 'Q', 2), P('Por unidad', 'c_u = C_X ÷ u', F(Ct, 2) + ' ÷ ' + F(u), Ct / u, 'Q/u', 4)] };
  } });
  add({ id: 'b18-margen', c: 'b18', tema: 'Costo-volumen-utilidad', t: 'Unidades para una utilidad deseada y margen de seguridad', dif: 2, gen: function (r) {
    var CF = r.n(50000, 400000, 1000), p = r.n(40, 200, 5), cv = r.n(p * 0.4, p * 0.7, 1), Ud = r.n(20000, 200000, 1000), V = r.n(CF / (p - cv) * 1.1, CF / (p - cv) * 2.2, 10), Qd = (CF + Ud) / (p - cv), PE = CF / (p - cv), MS = (V - PE) / V * 100;
    return { enun: 'Costos fijos mensuales ' + Q(CF) + ', precio ' + Q(p) + ' y costo variable ' + Q(cv) + ' por unidad. Calcule las unidades necesarias para una utilidad antes de ISR de ' + Q(Ud) + ' y el margen de seguridad si las ventas presupuestadas son ' + F(V) + ' unidades.',
      datos: [['CF', CF, 'Q', 2], ['p', p, 'Q/u', 2], ['cv', cv, 'Q/u', 2], ['U_d', Ud, 'Q', 2], ['V', V, 'u']],
      vars: { CF: ['Costos fijos', 'Q'], p: ['Precio unitario', 'Q/u'], cv: ['Costo variable unitario', 'Q/u'], U_d: ['Utilidad deseada', 'Q'], Q_d: ['Unidades para la utilidad deseada', 'u'], PE: ['Punto de equilibrio', 'u'], V: ['Ventas presupuestadas', 'u'], MS: ['Margen de seguridad', '%'] },
      res: [{ s: 'Q_d', v: Qd, u: 'u', d: 0 }, { s: 'MS', v: MS, u: '%', d: 2, tol: 0.02 }],
      pasos: [P('Unidades para la utilidad', 'Q_d = (CF + U_d) ÷ (p − cv)', '(' + F(CF, 2) + ' + ' + F(Ud, 2) + ') ÷ (' + F(p, 2) + ' − ' + F(cv, 2) + ')', Qd, 'u', 1), P('Punto de equilibrio', 'PE = CF ÷ (p − cv)', F(CF, 2) + ' ÷ ' + F(p - cv, 2), PE, 'u', 1), P('Margen de seguridad', 'MS = (V − PE) ÷ V × 100', '(' + F(V) + ' − ' + F(PE, 2) + ') ÷ ' + F(V) + ' × 100', MS, '%', 2)] };
  } });

  /* =================== LIBRO 19 · Comercio exterior y aduanas =================== */
  add({ id: 'b19-cif', c: 'b19', tema: 'Tributos a la importación', t: 'Valor CIF, DAI e IVA de importación', dif: 1, gen: function (r) {
    var FOB = r.n(5000, 150000, 100), Fl = r.n(800, 9000, 50), tS = r.pick([0.3, 0.5, 1, 1.5]), S = (FOB + Fl) * tS / 100, TC = r.n(7.6, 7.9, 0.01), dai = r.pick([0, 5, 10, 15]), CIF = (FOB + Fl + S) * TC, DAI = CIF * dai / 100, IVA = (CIF + DAI) * 0.12;
    return { enun: 'Se importa maquinaria con valor FOB de US$ ' + F(FOB, 2) + ', flete de US$ ' + F(Fl, 2) + ' y seguro de ' + tS + ' % sobre (FOB + flete). Tipo de cambio Q ' + F(TC, 2) + ' por dólar. El arancel (DAI) es ' + dai + ' %. Calcule el valor CIF en quetzales, el DAI y el IVA de importación (12 % sobre CIF + DAI).',
      datos: [['FOB', FOB, 'US$', 2], ['Fl', Fl, 'US$', 2], ['t_s', tS, '%'], ['TC', TC, 'Q/US$', 2], ['t_DAI', dai, '%', 0]],
      vars: { FOB: ['Valor FOB', 'US$'], Fl: ['Flete internacional', 'US$'], t_s: ['Tasa de seguro', '%'], S: ['Seguro', 'US$'], TC: ['Tipo de cambio', 'Q/US$'], CIF: ['Valor en aduana CIF', 'Q'], t_DAI: ['Derecho arancelario', '%'], DAI: ['Derechos arancelarios a la importación', 'Q'], IVA: ['IVA de importación', 'Q'] },
      res: [{ s: 'CIF', v: CIF, u: 'Q', d: 2 }, { s: 'DAI', v: DAI, u: 'Q', d: 2 }, { s: 'IVA', v: IVA, u: 'Q', d: 2 }],
      pasos: [P('Seguro', 'S = (FOB + Fl) × t_s ÷ 100', '(' + F(FOB, 2) + ' + ' + F(Fl, 2) + ') × ' + tS + ' ÷ 100', S, 'US$', 2), P('Valor CIF', 'CIF = (FOB + Fl + S) × TC', '(' + F(FOB, 2) + ' + ' + F(Fl, 2) + ' + ' + F(S, 2) + ') × ' + F(TC, 2), CIF, 'Q', 2), P('DAI', 'DAI = CIF × t_DAI ÷ 100', F(CIF, 2) + ' × ' + dai + ' ÷ 100', DAI, 'Q', 2), P('IVA de importación', 'IVA = (CIF + DAI) × 0.12', '(' + F(CIF, 2) + ' + ' + F(DAI, 2) + ') × 0.12', IVA, 'Q', 2)] };
  } });
  add({ id: 'b19-landed', c: 'b19', tema: 'Costeo de importación', t: 'Costo unitario puesto en bodega', dif: 2, gen: function (r) {
    var CIF = r.n(40000, 900000, 1000), dai = r.pick([0, 5, 10, 15]), Ag = r.n(1500, 9000, 50), Tl = r.n(1500, 12000, 50), u = r.pick([100, 250, 500, 1000, 2000]), DAI = CIF * dai / 100, CT = CIF + DAI + Ag + Tl, cu = CT / u;
    return { enun: 'Una importación de ' + u + ' unidades tiene valor CIF de ' + Q(CIF) + ' y DAI de ' + dai + ' %. Además se pagan honorarios del agente aduanero ' + Q(Ag) + ' y transporte local ' + Q(Tl) + '. El IVA de importación se recupera como crédito fiscal. Calcule el costo total puesto en bodega y el costo unitario.',
      datos: [['CIF', CIF, 'Q', 2], ['t_DAI', dai, '%', 0], ['A', Ag, 'Q', 2], ['T', Tl, 'Q', 2], ['u', u, 'unidades', 0]],
      vars: { CIF: ['Valor CIF', 'Q'], t_DAI: ['Arancel', '%'], DAI: ['Derechos arancelarios', 'Q'], A: ['Honorarios del agente aduanero', 'Q'], T: ['Transporte local', 'Q'], CT: ['Costo total puesto en bodega', 'Q'], u: ['Unidades importadas', ''], CU: ['Costo unitario', 'Q/u'] },
      res: [{ s: 'CT', v: CT, u: 'Q', d: 2 }, { s: 'CU', v: cu, u: 'Q/u', d: 2 }],
      pasos: [P('DAI', 'DAI = CIF × t_DAI ÷ 100', F(CIF, 2) + ' × ' + dai + ' ÷ 100', DAI, 'Q', 2), P('Costo total', 'CT = CIF + DAI + A + T', F(CIF, 2) + ' + ' + F(DAI, 2) + ' + ' + F(Ag, 2) + ' + ' + F(Tl, 2), CT, 'Q', 2), P('Costo unitario', 'CU = CT ÷ u', F(CT, 2) + ' ÷ ' + u, cu, 'Q/u', 2)] };
  } });
  add({ id: 'b19-volumetrico', c: 'b19', tema: 'Transporte internacional', t: 'Peso volumétrico y peso cobrable aéreo', dif: 1, gen: function (r) {
    var L = r.n(30, 120, 5), A = r.n(30, 100, 5), H = r.n(20, 100, 5), n = r.i(1, 20), Wr = r.n(5, 60, 0.5), Wv = L * A * H / 6000, Wc = Math.max(Wv, Wr) * n, tarifa = r.n(2.5, 6, 0.1);
    return { enun: 'Se envían por avión ' + n + ' cajas de ' + L + ' × ' + A + ' × ' + H + ' cm con peso real de ' + F(Wr) + ' kg cada una. Con factor IATA de 6,000 cm³/kg y tarifa de US$ ' + F(tarifa, 2) + '/kg, calcule el peso volumétrico por caja, el peso cobrable total y el flete.',
      datos: [['L', L, 'cm'], ['A', A, 'cm'], ['H', H, 'cm'], ['W_r', Wr, 'kg'], ['n', n, 'cajas', 0], ['t', tarifa, 'US$/kg', 2]],
      vars: { L: ['Largo', 'cm'], A: ['Ancho', 'cm'], H: ['Alto', 'cm'], W_v: ['Peso volumétrico por caja', 'kg'], W_r: ['Peso real por caja', 'kg'], n: ['Número de cajas', ''], W_c: ['Peso cobrable total', 'kg'], t: ['Tarifa aérea', 'US$/kg'], Fl: ['Flete aéreo', 'US$'] },
      res: [{ s: 'W_v', v: Wv, u: 'kg', d: 2 }, { s: 'W_c', v: Wc, u: 'kg', d: 2 }, { s: 'Fl', v: Wc * tarifa, u: 'US$', d: 2 }],
      pasos: [P('Peso volumétrico', 'W_v = L × A × H ÷ 6000', L + ' × ' + A + ' × ' + H + ' ÷ 6000', Wv, 'kg', 2), P('Peso cobrable', 'W_c = máx(W_v, W_r) × n', 'máx(' + F(Wv, 2) + ', ' + F(Wr) + ') × ' + n, Wc, 'kg', 2), P('Flete', 'Fl = W_c × t', F(Wc, 2) + ' × ' + F(tarifa, 2), Wc * tarifa, 'US$', 2)] };
  } });
  add({ id: 'b19-exw-fob', c: 'b19', tema: 'Incoterms', t: 'Precio de exportación de EXW a FOB y CIF', dif: 2, gen: function (r) {
    var EXW = r.n(10000, 200000, 500), Ti = r.n(300, 3000, 50), Ad = r.n(200, 1500, 50), Fl = r.n(800, 6000, 50), tS = r.pick([0.3, 0.5, 0.8]), FOB = EXW + Ti + Ad, CIF = (FOB + Fl) / (1 - 1.1 * tS / 100), S = CIF - FOB - Fl;
    return { enun: 'Un exportador guatemalteco cotiza EXW US$ ' + F(EXW, 2) + '. El transporte interno al puerto cuesta US$ ' + F(Ti, 2) + ' y los trámites de exportación y carga a bordo US$ ' + F(Ad, 2) + '. El flete marítimo es US$ ' + F(Fl, 2) + ' y el seguro es ' + tS + ' % sobre el 110 % del valor CIF. Calcule los precios FOB y CIF y el seguro.',
      datos: [['EXW', EXW, 'US$', 2], ['T_i', Ti, 'US$', 2], ['G_a', Ad, 'US$', 2], ['Fl', Fl, 'US$', 2], ['t_s', tS, '%']],
      vars: { EXW: ['Precio en fábrica', 'US$'], T_i: ['Transporte interno', 'US$'], G_a: ['Trámites y carga a bordo', 'US$'], FOB: ['Precio libre a bordo', 'US$'], Fl: ['Flete marítimo', 'US$'], t_s: ['Tasa de seguro', '%'], S: ['Prima de seguro', 'US$'], CIF: ['Precio costo, seguro y flete', 'US$'] },
      res: [{ s: 'FOB', v: FOB, u: 'US$', d: 2 }, { s: 'CIF', v: CIF, u: 'US$', d: 2 }, { s: 'S', v: S, u: 'US$', d: 2, tol: 0.02 }],
      pasos: [P('Precio FOB', 'FOB = EXW + T_i + G_a', F(EXW, 2) + ' + ' + F(Ti, 2) + ' + ' + F(Ad, 2), FOB, 'US$', 2), P('Precio CIF (seguro sobre 110 % del CIF)', 'CIF = (FOB + Fl) ÷ (1 − 1.1 × t_s ÷ 100)', '(' + F(FOB, 2) + ' + ' + F(Fl, 2) + ') ÷ (1 − 1.1 × ' + tS + ' ÷ 100)', CIF, 'US$', 2), P('Seguro', 'S = CIF − FOB − Fl', F(CIF, 2) + ' − ' + F(FOB, 2) + ' − ' + F(Fl, 2), S, 'US$', 2)] };
  } });
  add({ id: 'b19-contenedor', c: 'b19', tema: 'Transporte internacional', t: 'Cajas que caben en un contenedor de 40 pies', dif: 1, gen: function (r) {
    var V = 67.7, u = r.n(0.75, 0.88, 0.01), l = r.n(0.3, 0.8, 0.05), a = r.n(0.25, 0.6, 0.05), h = r.n(0.2, 0.6, 0.05), v = l * a * h, n = Math.floor(V * u / v);
    return { enun: 'Un contenedor de 40 pies estándar tiene 67.7 m³ de capacidad interna. Las cajas miden ' + F(l, 2) + ' × ' + F(a, 2) + ' × ' + F(h, 2) + ' m y se estima un aprovechamiento del ' + F(u * 100) + ' % del volumen. Calcule el volumen por caja y el número de cajas (redondear hacia abajo).',
      datos: [['V_c', V, 'm³'], ['u', u, '', 2], ['l', l, 'm', 2], ['a', a, 'm', 2], ['h', h, 'm', 2]],
      vars: { V_c: ['Volumen interno del contenedor', 'm³'], u: ['Aprovechamiento del volumen', ''], v: ['Volumen por caja', 'm³'], l: ['Largo de la caja', 'm'], a: ['Ancho de la caja', 'm'], h: ['Alto de la caja', 'm'], N: ['Número de cajas', 'cajas'] },
      res: [{ s: 'v', v: v, u: 'm³', d: 4 }, { s: 'N', v: n, u: 'cajas', d: 0, tol: 0.005 }],
      pasos: [P('Volumen por caja', 'v = l × a × h', F(l, 2) + ' × ' + F(a, 2) + ' × ' + F(h, 2), v, 'm³', 4), P('Cajas (redondear hacia abajo)', 'N = ⌊V_c × u ÷ v⌋', '⌊67.7 × ' + F(u, 2) + ' ÷ ' + F(v, 4) + '⌋ = ⌊' + F(V * u / v, 2) + '⌋', n, 'cajas', 0)] };
  } });
})();
