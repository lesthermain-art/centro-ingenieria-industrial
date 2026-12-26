/* Banco 2 · Libros 8 a 13 (calidad, lean, seguridad, logística, ingeniería económica, investigación de operaciones) */
(function () {
  'use strict';
  var F = EJ.F, Q = EJ.Q, add = EJ.add, M = EJ.m;
  function P(t, f, s, v, u, d) { return { t: t, f: f, s: s, v: v, u: u, d: d }; }
  function crit(ok, txt) { return { t: 'Criterio', txt: txt + (ok ? ' → cumple' : ' → no cumple'), ok: ok }; }

  /* =================== LIBRO 8 · Calidad y Six Sigma =================== */
  add({ id: 'b08-cpk', c: 'b08', tema: 'Capacidad de proceso', t: 'Índices Cp y Cpk', dif: 1, gen: function (r) {
    var nom = r.pick([10, 25, 50, 100, 250]), tol = nom * r.n(0.02, 0.06, 0.005), LIE = nom - tol, LSE = nom + tol, mu = nom + r.n(-tol * 0.4, tol * 0.4, tol / 20), s = r.n(tol / 6, tol / 2.4, tol / 60);
    var Cp = (LSE - LIE) / (6 * s), Cpk = Math.min(LSE - mu, mu - LIE) / (3 * s);
    return { enun: 'El diámetro de un eje tiene especificación ' + F(LIE, 3) + ' – ' + F(LSE, 3) + ' mm. El proceso tiene media ' + F(mu, 3) + ' mm y desviación estándar ' + F(s, 4) + ' mm. Calcule Cp y Cpk. Criterio: Cpk ≥ 1.33.',
      datos: [['LIE', LIE, 'mm', 3], ['LSE', LSE, 'mm', 3], ['μ', mu, 'mm', 3], ['σ', s, 'mm', 4]],
      vars: { LIE: ['Límite inferior de especificación', 'mm'], LSE: ['Límite superior de especificación', 'mm'], 'μ': ['Media del proceso', 'mm'], 'σ': ['Desviación estándar del proceso', 'mm'], Cp: ['Capacidad potencial', ''], Cpk: ['Capacidad real', ''] },
      res: [{ s: 'Cp', v: Cp, u: '', d: 3 }, { s: 'Cpk', v: Cpk, u: '', d: 3 }, { s: 'Cpk', n: '¿El proceso es capaz (Cpk ≥ 1.33)?', op: ['Cumple', 'No cumple'], v: Cpk >= 1.33 ? 0 : 1 }],
      pasos: [P('Capacidad potencial', 'Cp = (LSE − LIE) ÷ (6 × σ)', 'Cp = (' + F(LSE, 3) + ' − ' + F(LIE, 3) + ') ÷ (6 × ' + F(s, 4) + ')', Cp, '', 3),
        P('Capacidad real', 'Cpk = mín(LSE − μ, μ − LIE) ÷ (3 × σ)', 'Cpk = mín(' + F(LSE - mu, 4) + ', ' + F(mu - LIE, 4) + ') ÷ (3 × ' + F(s, 4) + ')', Cpk, '', 3), crit(Cpk >= 1.33, 'Cpk = ' + F(Cpk, 3))] };
  } });
  add({ id: 'b08-xr', c: 'b08', tema: 'Control estadístico', t: 'Límites de control de la carta X̄-R', dif: 2, gen: function (r) {
    var tab = { 2: [1.88, 0, 3.267], 3: [1.023, 0, 2.574], 4: [0.729, 0, 2.282], 5: [0.577, 0, 2.114], 6: [0.483, 0, 2.004] }, n = r.pick([3, 4, 5, 6]), c = tab[n];
    var X = r.n(48, 52, 0.01), R = r.n(0.4, 2.5, 0.01), LSC = X + c[0] * R, LIC = X - c[0] * R, LSCR = c[2] * R;
    return { enun: 'Se tomaron 25 subgrupos de n = ' + n + ' piezas. La gran media es ' + F(X, 2) + ' g y el rango promedio ' + F(R, 2) + ' g. Con A₂ = ' + c[0] + ', D₃ = 0 y D₄ = ' + c[2] + ', calcule los límites de la carta X̄ y el límite superior de la carta R.',
      datos: [['X̿', X, 'g', 2], ['R̄', R, 'g', 2], ['A₂', c[0], '', 3], ['D₄', c[2], '', 3]],
      vars: { 'X̿': ['Gran media', 'g'], 'R̄': ['Rango promedio', 'g'], 'A₂': ['Constante de la carta X̄ para n', ''], 'D₄': ['Constante superior de la carta R', ''], LSC: ['Límite superior de la carta X̄', 'g'], LIC: ['Límite inferior de la carta X̄', 'g'], LSC_R: ['Límite superior de la carta R', 'g'] },
      res: [{ s: 'LSC', v: LSC, u: 'g', d: 3 }, { s: 'LIC', v: LIC, u: 'g', d: 3 }, { s: 'LSC_R', v: LSCR, u: 'g', d: 3 }],
      pasos: [P('Límite superior X̄', 'LSC = X̿ + A₂ × R̄', 'LSC = ' + F(X, 2) + ' + ' + c[0] + ' × ' + F(R, 2), LSC, 'g', 3), P('Límite inferior X̄', 'LIC = X̿ − A₂ × R̄', 'LIC = ' + F(X, 2) + ' − ' + c[0] + ' × ' + F(R, 2), LIC, 'g', 3),
        P('Límite superior R', 'LSC_R = D₄ × R̄', 'LSC_R = ' + c[2] + ' × ' + F(R, 2), LSCR, 'g', 3)] };
  } });
  add({ id: 'b08-p', c: 'b08', tema: 'Control estadístico', t: 'Límites de la carta p', dif: 2, gen: function (r) {
    var n = r.pick([100, 150, 200, 250, 300]), k = 20, d = r.i(40, 220), p = d / (n * k), s = Math.sqrt(p * (1 - p) / n), LSC = p + 3 * s, LIC = Math.max(0, p - 3 * s);
    return { enun: 'Se inspeccionaron ' + k + ' lotes de n = ' + n + ' unidades y se encontraron ' + d + ' defectuosas en total. Calcule la fracción defectuosa promedio y los límites de la carta p (LIC no puede ser negativo).',
      datos: [['k', k, 'lotes', 0], ['n', n, 'unidades', 0], ['Σd', d, 'defectuosas', 0]],
      vars: { k: ['Número de lotes', ''], n: ['Tamaño de cada lote', 'unidades'], 'Σd': ['Total de defectuosas', 'unidades'], 'p̄': ['Fracción defectuosa promedio', ''], LSC: ['Límite superior de control', ''], LIC: ['Límite inferior de control', ''] },
      res: [{ s: 'p̄', v: p, u: '', d: 4 }, { s: 'LSC', v: LSC, u: '', d: 4 }, { s: 'LIC', v: LIC, u: '', d: 4, tol: 0.02 }],
      pasos: [P('Fracción promedio', 'p̄ = Σd ÷ (k × n)', 'p̄ = ' + d + ' ÷ (' + k + ' × ' + n + ')', p, '', 4), P('Desviación', 'σ_p = √(p̄ × (1 − p̄) ÷ n)', 'σ_p = √(' + F(p, 4) + ' × ' + F(1 - p, 4) + ' ÷ ' + n + ')', s, '', 5),
        P('Límite superior', 'LSC = p̄ + 3 × σ_p', 'LSC = ' + F(p, 4) + ' + 3 × ' + F(s, 5), LSC, '', 4), P('Límite inferior', 'LIC = máx(0, p̄ − 3 × σ_p)', 'LIC = máx(0, ' + F(p, 4) + ' − 3 × ' + F(s, 5) + ')', LIC, '', 4)] };
  } });
  add({ id: 'b08-dpmo', c: 'b08', tema: 'Six Sigma', t: 'DPMO y nivel sigma', dif: 2, gen: function (r) {
    var U = r.n(500, 20000, 100), O = r.i(3, 12), D = r.i(5, 400), DPMO = D / (U * O) * 1e6, Z = M.zinv(1 - DPMO / 1e6) + 1.5;
    return { enun: 'Se inspeccionaron ' + F(U) + ' formularios de despacho con ' + O + ' oportunidades de error cada uno y se encontraron ' + D + ' defectos. Calcule los DPMO y el nivel sigma del proceso (con desplazamiento de 1.5 σ).',
      datos: [['U', U, 'unidades', 0], ['O', O, 'oportunidades', 0], ['D', D, 'defectos', 0]],
      vars: { U: ['Unidades inspeccionadas', ''], O: ['Oportunidades de defecto por unidad', ''], D: ['Defectos encontrados', ''], DPMO: ['Defectos por millón de oportunidades', ''], 'Z_σ': ['Nivel sigma', 'σ'] },
      res: [{ s: 'DPMO', v: DPMO, u: '', d: 0 }, { s: 'Z_σ', v: Z, u: 'σ', d: 2, tol: 0.02 }],
      pasos: [P('DPMO', 'DPMO = D ÷ (U × O) × 1,000,000', 'DPMO = ' + D + ' ÷ (' + F(U) + ' × ' + O + ') × 1,000,000', DPMO, '', 0), P('Nivel sigma', 'Z_σ = Z(1 − DPMO ÷ 10⁶) + 1.5', 'Z_σ = Z(' + F(1 - DPMO / 1e6, 6) + ') + 1.5', Z, 'σ', 2)] };
  } });
  add({ id: 'b08-rty', c: 'b08', tema: 'Six Sigma', t: 'Rendimiento acumulado (RTY)', dif: 1, gen: function (r) {
    var y = [r.n(0.9, 0.99, 0.01), r.n(0.88, 0.99, 0.01), r.n(0.9, 0.995, 0.005), r.n(0.92, 0.99, 0.01)], RTY = y.reduce(function (s, x) { return s * x; }, 1) * 100;
    return { enun: 'Un producto pasa por 4 operaciones con rendimientos a la primera de ' + y.map(function (x) { return F(x * 100, 1) + ' %'; }).join(', ') + '. Calcule el rendimiento acumulado (RTY) y el porcentaje de unidades con algún retrabajo o desecho.',
      vars: { Y_i: ['Rendimiento a la primera de la operación i', ''], RTY: ['Rendimiento acumulado', '%'], RD: ['Unidades con retrabajo o desecho', '%'] },
      res: [{ s: 'RTY', v: RTY, u: '%', d: 2 }, { s: 'RD', v: 100 - RTY, u: '%', d: 2 }],
      pasos: [P('Rendimiento acumulado', 'RTY = Y₁ × Y₂ × Y₃ × Y₄ × 100', y.map(function (x) { return F(x, 3); }).join(' × ') + ' × 100', RTY, '%', 2), P('Retrabajo o desecho', 'RD = 100 − RTY', '100 − ' + F(RTY, 2), 100 - RTY, '%', 2)] };
  } });
  add({ id: 'b08-muestra', c: 'b08', tema: 'Muestreo', t: 'Tamaño de muestra para una proporción', dif: 1, gen: function (r) {
    var c = r.pick([[90, 1.645], [95, 1.96], [99, 2.576]]), p = r.n(0.05, 0.5, 0.05), e = r.pick([0.02, 0.03, 0.05]), n0 = c[1] * c[1] * p * (1 - p) / (e * e), n = Math.ceil(n0 - 1e-9);
    return { enun: 'Se quiere estimar la proporción de piezas defectuosas con ' + c[0] + ' % de confianza (Z = ' + c[1] + ') y error máximo de ' + F(e * 100) + ' %. Una prueba piloto dio p = ' + F(p, 2) + '. Calcule el tamaño de muestra.',
      datos: [['Z', c[1], '', 3], ['p', p, '', 2], ['e', e, '', 2]],
      vars: { Z: ['Valor de la normal para la confianza', ''], p: ['Proporción estimada', ''], e: ['Error máximo admisible', ''], n: ['Tamaño de muestra', 'unidades'] },
      res: [{ s: 'n', v: n, u: 'unidades', d: 0, tol: 0.005 }],
      pasos: [P('Tamaño de muestra (redondear hacia arriba)', 'n = Z² × p × (1 − p) ÷ e²', 'n = ' + c[1] + '² × ' + F(p, 2) + ' × ' + F(1 - p, 2) + ' ÷ ' + e + '² = ' + F(n0, 2), n, 'unidades', 0)] };
  } });
  add({ id: 'b08-coq', c: 'b08', tema: 'Costos de calidad', t: 'Costo de la calidad como porcentaje de ventas', dif: 1, gen: function (r) {
    var V = r.n(2e6, 20e6, 1e5), Pv = r.n(V * 0.003, V * 0.01, 1000), Ev = r.n(V * 0.005, V * 0.015, 1000), Fi = r.n(V * 0.01, V * 0.04, 1000), Fe = r.n(V * 0.005, V * 0.03, 1000), T = Pv + Ev + Fi + Fe, pct = T / V * 100;
    return { enun: 'Una empresa con ventas anuales de ' + Q(V) + ' registró costos de prevención ' + Q(Pv) + ', evaluación ' + Q(Ev) + ', fallas internas ' + Q(Fi) + ' y fallas externas ' + Q(Fe) + '. Calcule el costo total de calidad y su porcentaje sobre ventas. Criterio de referencia: ≤ 10 %.',
      datos: [['V', V, 'Q', 2], ['C_P', Pv, 'Q', 2], ['C_E', Ev, 'Q', 2], ['C_FI', Fi, 'Q', 2], ['C_FE', Fe, 'Q', 2]],
      vars: { V: ['Ventas anuales', 'Q'], C_P: ['Costo de prevención', 'Q'], C_E: ['Costo de evaluación', 'Q'], C_FI: ['Costo de fallas internas', 'Q'], C_FE: ['Costo de fallas externas', 'Q'], CTC: ['Costo total de calidad', 'Q'], '%CTC': ['Costo de calidad sobre ventas', '%'] },
      res: [{ s: 'CTC', v: T, u: 'Q', d: 2 }, { s: '%CTC', v: pct, u: '%', d: 2 }],
      pasos: [P('Costo total', 'CTC = C_P + C_E + C_FI + C_FE', F(Pv, 2) + ' + ' + F(Ev, 2) + ' + ' + F(Fi, 2) + ' + ' + F(Fe, 2), T, 'Q', 2), P('Porcentaje', '%CTC = CTC ÷ V × 100', F(T, 2) + ' ÷ ' + F(V, 2) + ' × 100', pct, '%', 2), crit(pct <= 10, F(pct, 2) + ' %')] };
  } });

  /* =================== LIBRO 9 · Lean Manufacturing =================== */
  add({ id: 'b09-takt', c: 'b09', tema: 'Flujo', t: 'Takt time', dif: 1, gen: function (r) {
    var turnos = r.pick([1, 2, 3]), h = r.pick([8, 9]), des = r.pick([30, 40, 45, 60]), D = r.n(300, 2400, 10), Td = turnos * (h * 60 - des) * 60, takt = Td / D;
    return { enun: 'Una línea trabaja ' + turnos + ' turno(s) de ' + h + ' h con ' + des + ' min de paros planificados por turno (almuerzo y pausas). La demanda del cliente es ' + F(D) + ' unidades por día. Calcule el tiempo disponible y el takt time.',
      datos: [['n_t', turnos, 'turnos', 0], ['h', h, 'h/turno', 0], ['p', des, 'min/turno', 0], ['D', D, 'u/día', 0]],
      vars: { n_t: ['Turnos por día', ''], h: ['Duración del turno', 'h'], p: ['Paros planificados por turno', 'min'], T_d: ['Tiempo disponible', 's/día'], D: ['Demanda diaria', 'u/día'], Takt: ['Takt time', 's/u'] },
      res: [{ s: 'T_d', v: Td, u: 's/día', d: 0 }, { s: 'Takt', v: takt, u: 's/u', d: 2 }],
      pasos: [P('Tiempo disponible', 'T_d = n_t × (h × 60 − p) × 60', 'T_d = ' + turnos + ' × (' + h + ' × 60 − ' + des + ') × 60', Td, 's/día', 0), P('Takt time', 'Takt = T_d ÷ D', 'Takt = ' + F(Td) + ' ÷ ' + F(D), takt, 's/u', 2)] };
  } });
  add({ id: 'b09-oee', c: 'b09', tema: 'Productividad', t: 'OEE: disponibilidad, rendimiento y calidad', dif: 1, gen: function (r) {
    var TP = r.n(420, 480, 10), par = r.n(20, 90, 5), tc = r.n(0.5, 2, 0.1), TO = TP - par, Nt = Math.floor(TO / tc * r.n(0.75, 0.97, 0.01)), mal = r.i(5, Math.floor(Nt * 0.06) + 6);
    var A = TO / TP, Rr = Nt * tc / TO, C = (Nt - mal) / Nt, OEE = A * Rr * C * 100;
    return { enun: 'En un turno con ' + TP + ' min de tiempo planificado, la máquina estuvo parada ' + par + ' min. El ciclo ideal es ' + F(tc) + ' min/pieza, se produjeron ' + Nt + ' piezas y ' + mal + ' salieron defectuosas. Calcule la disponibilidad, el rendimiento, la calidad y el OEE. Criterio de clase mundial: OEE ≥ 85 %.',
      datos: [['TP', TP, 'min', 0], ['TPar', par, 'min', 0], ['t_c', tc, 'min/pieza'], ['N', Nt, 'piezas', 0], ['N_d', mal, 'piezas', 0]],
      vars: { TP: ['Tiempo planificado de producción', 'min'], TPar: ['Tiempo de paros', 'min'], TO: ['Tiempo operativo', 'min'], t_c: ['Tiempo de ciclo ideal', 'min/pieza'], N: ['Piezas producidas', ''], N_d: ['Piezas defectuosas', ''], D: ['Disponibilidad', ''], R: ['Rendimiento', ''], C: ['Calidad', ''], OEE: ['Eficiencia global del equipo', '%'] },
      res: [{ s: 'D', v: A * 100, u: '%', d: 2 }, { s: 'R', v: Rr * 100, u: '%', d: 2 }, { s: 'C', v: C * 100, u: '%', d: 2 }, { s: 'OEE', v: OEE, u: '%', d: 2 }],
      pasos: [P('Tiempo operativo', 'TO = TP − TPar', TP + ' − ' + par, TO, 'min', 0), P('Disponibilidad', 'D = TO ÷ TP', F(TO) + ' ÷ ' + TP + ' (× 100)', A * 100, '%', 2), P('Rendimiento', 'R = N × t_c ÷ TO', Nt + ' × ' + F(tc) + ' ÷ ' + F(TO) + ' (× 100)', Rr * 100, '%', 2),
        P('Calidad', 'C = (N − N_d) ÷ N', '(' + Nt + ' − ' + mal + ') ÷ ' + Nt + ' (× 100)', C * 100, '%', 2), P('OEE', 'OEE = D × R × C × 100', F(A, 4) + ' × ' + F(Rr, 4) + ' × ' + F(C, 4) + ' × 100', OEE, '%', 2), crit(OEE >= 85, 'OEE = ' + F(OEE, 2) + ' %')] };
  } });
  add({ id: 'b09-kanban', c: 'b09', tema: 'Jalar (pull)', t: 'Número de tarjetas kanban', dif: 1, gen: function (r) {
    var D = r.n(100, 1500, 10), L = r.n(0.25, 3, 0.25), a = r.n(0.1, 0.3, 0.05), C = r.pick([10, 20, 25, 40, 50]), Nk = D * L * (1 + a) / C, N = Math.ceil(Nk - 1e-9);
    return { enun: 'Un componente se consume a ' + F(D) + ' unidades/día. El tiempo de reposición es ' + F(L) + ' días, el factor de seguridad ' + F(a * 100) + ' % y cada contenedor lleva ' + C + ' unidades. Calcule el número de kanbans.',
      datos: [['D', D, 'u/día'], ['L', L, 'días'], ['α', a, '', 2], ['C', C, 'u/contenedor', 0]],
      vars: { D: ['Demanda diaria', 'u/día'], L: ['Tiempo de reposición', 'días'], 'α': ['Factor de seguridad', ''], C: ['Capacidad del contenedor', 'u'], N: ['Número de kanbans', 'tarjetas'] },
      res: [{ s: 'N', v: N, u: 'tarjetas', d: 0, tol: 0 }],
      pasos: [P('Kanbans (redondear hacia arriba)', 'N = D × L × (1 + α) ÷ C', F(D) + ' × ' + F(L) + ' × (1 + ' + F(a, 2) + ') ÷ ' + C + ' = ' + F(Nk, 2), N, 'tarjetas', 0)] };
  } });
  add({ id: 'b09-balanceo', c: 'b09', tema: 'Flujo', t: 'Estaciones mínimas y eficiencia de balanceo', dif: 2, gen: function (r) {
    var t = [0, 1, 2, 3, 4, 5].map(function () { return r.n(20, 70, 1); }), T = M.suma(t), takt = r.n(Math.max.apply(null, t) + 2, Math.max.apply(null, t) + 40, 1), Nmin = Math.ceil(T / takt - 1e-9), Nr = Nmin + r.i(0, 1), E = T / (Nr * takt) * 100;
    return { enun: 'Un ensamble tiene 6 tareas con tiempos de ' + t.join(', ') + ' s. El takt time es ' + takt + ' s. Calcule el número mínimo teórico de estaciones y, si la línea se balanceó en ' + Nr + ' estaciones, la eficiencia del balanceo.',
      datos: [['Σt', T, 's', 0], ['Takt', takt, 's', 0], ['N_r', Nr, 'estaciones', 0]],
      vars: { 'Σt': ['Suma de tiempos de las tareas', 's'], Takt: ['Takt time', 's'], N_min: ['Estaciones mínimas', ''], N_r: ['Estaciones reales', ''], E: ['Eficiencia del balanceo', '%'] },
      res: [{ s: 'N_min', v: Nmin, u: 'estaciones', d: 0, tol: 0 }, { s: 'E', v: E, u: '%', d: 2 }],
      pasos: [P('Suma de tiempos', 'Σt = t₁ + … + t₆', t.join(' + '), T, 's', 0), P('Estaciones mínimas', 'N_min = ⌈Σt ÷ Takt⌉', '⌈' + T + ' ÷ ' + takt + '⌉ = ⌈' + F(T / takt, 3) + '⌉', Nmin, 'estaciones', 0), P('Eficiencia', 'E = Σt ÷ (N_r × Takt) × 100', T + ' ÷ (' + Nr + ' × ' + takt + ') × 100', E, '%', 2)] };
  } });
  add({ id: 'b09-little', c: 'b09', tema: 'Flujo', t: 'Ley de Little y eficiencia del ciclo', dif: 1, gen: function (r) {
    var WIP = r.n(200, 3000, 10), TH = r.n(50, 400, 5), VA = r.n(5, 60, 1), LT = WIP / TH, PCE = VA / (LT * 8 * 60) * 100;
    return { enun: 'En un mapa de flujo de valor hay ' + F(WIP) + ' unidades en proceso y la línea entrega ' + F(TH) + ' unidades por día (turno de 8 h). El tiempo de valor agregado por unidad es ' + VA + ' min. Calcule el lead time y la eficiencia del ciclo del proceso (PCE).',
      datos: [['WIP', WIP, 'u'], ['TH', TH, 'u/día'], ['VA', VA, 'min']],
      vars: { WIP: ['Inventario en proceso', 'u'], TH: ['Tasa de salida', 'u/día'], LT: ['Lead time', 'días'], VA: ['Tiempo de valor agregado', 'min'], PCE: ['Eficiencia del ciclo del proceso', '%'] },
      res: [{ s: 'LT', v: LT, u: 'días', d: 2 }, { s: 'PCE', v: PCE, u: '%', d: 3 }],
      pasos: [P('Lead time (Little)', 'LT = WIP ÷ TH', F(WIP) + ' ÷ ' + F(TH), LT, 'días', 2), P('PCE (días de 480 min)', 'PCE = VA ÷ (LT × 480) × 100', VA + ' ÷ (' + F(LT, 3) + ' × 480) × 100', PCE, '%', 3)] };
  } });
  add({ id: 'b09-smed', c: 'b09', tema: 'SMED', t: 'Reducción del cambio de formato', dif: 1, gen: function (r) {
    var T0 = r.n(60, 240, 5), Ti = r.n(T0 * 0.4, T0 * 0.7, 1), red = r.n(0.3, 0.6, 0.05), T1 = Ti * (1 - red), n = r.i(2, 6), g = (T0 - T1) * n * 22 / 60, pct = (T0 - T1) / T0 * 100;
    return { enun: 'Un cambio de molde dura ' + T0 + ' min, de los cuales ' + Ti + ' min son actividades internas; las demás pasan a externas y las internas se reducen ' + F(red * 100) + ' %. Se hacen ' + n + ' cambios por día, 22 días al mes. Calcule el nuevo tiempo de cambio, la reducción porcentual y las horas ganadas al mes.',
      datos: [['T₀', T0, 'min', 0], ['T_i', Ti, 'min', 0], ['r', red, '', 2], ['n', n, 'cambios/día', 0]],
      vars: { 'T₀': ['Tiempo de cambio actual', 'min'], T_i: ['Tiempo interno actual', 'min'], r: ['Reducción de actividades internas', ''], 'T₁': ['Nuevo tiempo de cambio', 'min'], n: ['Cambios por día', ''], R: ['Reducción', '%'], G: ['Horas ganadas al mes', 'h'] },
      res: [{ s: 'T₁', v: T1, u: 'min', d: 2 }, { s: 'R', v: pct, u: '%', d: 2 }, { s: 'G', v: g, u: 'h', d: 2 }],
      pasos: [P('Nuevo tiempo', 'T₁ = T_i × (1 − r)', Ti + ' × (1 − ' + F(red, 2) + ')', T1, 'min', 2), P('Reducción', 'R = (T₀ − T₁) ÷ T₀ × 100', '(' + T0 + ' − ' + F(T1, 2) + ') ÷ ' + T0 + ' × 100', pct, '%', 2), P('Horas ganadas', 'G = (T₀ − T₁) × n × 22 ÷ 60', '(' + T0 + ' − ' + F(T1, 2) + ') × ' + n + ' × 22 ÷ 60', g, 'h', 2)] };
  } });

  /* =================== LIBRO 10 · Seguridad e higiene industrial =================== */
  add({ id: 'b10-indices', c: 'b10', tema: 'Indicadores de accidentalidad', t: 'Índices de frecuencia y gravedad', dif: 1, gen: function (r) {
    var Nt = r.i(50, 800), h = r.pick([2208, 2288, 2400]), HHT = Nt * h, A = r.i(1, 25), Dp = r.i(5, 300), IF = A * 1e6 / HHT, IG = Dp * 1e6 / HHT;
    return { enun: 'Una empresa con ' + Nt + ' trabajadores laboró ' + h + ' h por trabajador en el año. Hubo ' + A + ' accidentes con tiempo perdido y ' + Dp + ' días perdidos. Calcule las horas-hombre trabajadas y los índices de frecuencia y gravedad (base 1,000,000 h).',
      datos: [['N', Nt, 'trabajadores', 0], ['h', h, 'h/año', 0], ['A', A, 'accidentes', 0], ['D_p', Dp, 'días', 0]],
      vars: { N: ['Número de trabajadores', ''], h: ['Horas trabajadas por persona al año', 'h'], HHT: ['Horas-hombre trabajadas', 'h'], A: ['Accidentes con tiempo perdido', ''], D_p: ['Días perdidos', 'días'], IF: ['Índice de frecuencia', ''], IG: ['Índice de gravedad', ''] },
      res: [{ s: 'HHT', v: HHT, u: 'h', d: 0 }, { s: 'IF', v: IF, u: '', d: 2 }, { s: 'IG', v: IG, u: '', d: 2 }],
      pasos: [P('Horas-hombre', 'HHT = N × h', Nt + ' × ' + h, HHT, 'h', 0), P('Índice de frecuencia', 'IF = A × 10⁶ ÷ HHT', A + ' × 1,000,000 ÷ ' + F(HHT), IF, '', 2), P('Índice de gravedad', 'IG = D_p × 10⁶ ÷ HHT', Dp + ' × 1,000,000 ÷ ' + F(HHT), IG, '', 2)] };
  } });
  add({ id: 'b10-dosis', c: 'b10', tema: 'Ruido', t: 'Dosis de ruido de una jornada', dif: 2, gen: function (r) {
    var L1 = r.pick([85, 88, 91, 94]), t1 = r.pick([2, 3, 4]), L2 = r.pick([82, 85, 88]), t2 = 8 - t1, T1 = 8 / Math.pow(2, (L1 - 85) / 3), T2 = 8 / Math.pow(2, (L2 - 85) / 3), D = (t1 / T1 + t2 / T2) * 100, Leq = 85 + 10 * Math.log10(D / 100);
    return { enun: 'Un operario está expuesto ' + t1 + ' h a ' + L1 + ' dB(A) y ' + t2 + ' h a ' + L2 + ' dB(A). Con criterio de 85 dB(A) en 8 h y tasa de intercambio de 3 dB (AG 229-2014), calcule los tiempos permitidos, la dosis y el nivel equivalente. Criterio: dosis ≤ 100 %.',
      datos: [['L₁', L1, 'dB(A)', 0], ['C₁', t1, 'h', 0], ['L₂', L2, 'dB(A)', 0], ['C₂', t2, 'h', 0]],
      vars: { 'L₁': ['Nivel del primer período', 'dB(A)'], 'C₁': ['Duración del primer período', 'h'], 'L₂': ['Nivel del segundo período', 'dB(A)'], 'C₂': ['Duración del segundo período', 'h'], 'T₁': ['Tiempo permitido a L₁', 'h'], 'T₂': ['Tiempo permitido a L₂', 'h'], D: ['Dosis de ruido', '%'], L_eq: ['Nivel equivalente de 8 h', 'dB(A)'] },
      res: [{ s: 'T₁', v: T1, u: 'h', d: 2 }, { s: 'D', v: D, u: '%', d: 1 }, { s: 'L_eq', v: Leq, u: 'dB(A)', d: 1, tol: 0.005 }, { s: 'D', n: '¿La dosis cumple (≤ 100 %)?', op: ['Cumple', 'No cumple'], v: D <= 100 ? 0 : 1 }],
      pasos: [P('Tiempo permitido 1', 'T₁ = 8 ÷ 2^((L₁ − 85) ÷ 3)', '8 ÷ 2^((' + L1 + ' − 85) ÷ 3)', T1, 'h', 2), P('Tiempo permitido 2', 'T₂ = 8 ÷ 2^((L₂ − 85) ÷ 3)', '8 ÷ 2^((' + L2 + ' − 85) ÷ 3)', T2, 'h', 2),
        P('Dosis', 'D = (C₁ ÷ T₁ + C₂ ÷ T₂) × 100', '(' + t1 + ' ÷ ' + F(T1, 3) + ' + ' + t2 + ' ÷ ' + F(T2, 3) + ') × 100', D, '%', 1), P('Nivel equivalente', 'L_eq = 85 + 10 × log₁₀(D ÷ 100)', '85 + 10 × log₁₀(' + F(D / 100, 4) + ')', Leq, 'dB(A)', 1), crit(D <= 100, 'Dosis = ' + F(D, 1) + ' %')] };
  } });
  add({ id: 'b10-suma-db', c: 'b10', tema: 'Ruido', t: 'Suma de niveles sonoros de varias máquinas', dif: 1, gen: function (r) {
    var L = [r.i(78, 92), r.i(78, 92), r.i(78, 92)], Lt = 10 * Math.log10(L.reduce(function (s, x) { return s + Math.pow(10, x / 10); }, 0));
    return { enun: 'Tres máquinas producen individualmente ' + L.join(', ') + ' dB(A) en el puesto de trabajo. Calcule el nivel sonoro total cuando funcionan juntas. Criterio: ≤ 85 dB(A) sin protección.',
      datos: [['L₁', L[0], 'dB(A)', 0], ['L₂', L[1], 'dB(A)', 0], ['L₃', L[2], 'dB(A)', 0]],
      vars: { 'L₁': ['Nivel de la máquina 1', 'dB(A)'], 'L₂': ['Nivel de la máquina 2', 'dB(A)'], 'L₃': ['Nivel de la máquina 3', 'dB(A)'], L_T: ['Nivel total', 'dB(A)'] },
      res: [{ s: 'L_T', v: Lt, u: 'dB(A)', d: 1, tol: 0.003 }, { s: 'L_T', n: '¿Cumple 85 dB(A)?', op: ['Cumple', 'No cumple'], v: Lt <= 85 ? 0 : 1 }],
      pasos: [P('Suma logarítmica', 'L_T = 10 × log₁₀(10^(L₁/10) + 10^(L₂/10) + 10^(L₃/10))', '10 × log₁₀(10^' + F(L[0] / 10) + ' + 10^' + F(L[1] / 10) + ' + 10^' + F(L[2] / 10) + ')', Lt, 'dB(A)', 1), crit(Lt <= 85, F(Lt, 1) + ' dB(A)')] };
  } });
  add({ id: 'b10-wbgt', c: 'b10', tema: 'Estrés térmico', t: 'Índice WBGT interior y exterior', dif: 1, gen: function (r) {
    var Tbh = r.n(20, 29, 0.5), Tg = r.n(Tbh + 3, Tbh + 15, 0.5), Ts = r.n(Tbh + 2, Tbh + 10, 0.5), Wi = 0.7 * Tbh + 0.3 * Tg, We = 0.7 * Tbh + 0.2 * Tg + 0.1 * Ts;
    return { enun: 'En un área de hornos se midió temperatura de bulbo húmedo natural ' + F(Tbh) + ' °C, de globo ' + F(Tg) + ' °C y de bulbo seco ' + F(Ts) + ' °C. Calcule el WBGT para interior (sin carga solar) y para exterior (con carga solar).',
      datos: [['T_bh', Tbh, '°C'], ['T_g', Tg, '°C'], ['T_bs', Ts, '°C']],
      vars: { T_bh: ['Temperatura de bulbo húmedo natural', '°C'], T_g: ['Temperatura de globo', '°C'], T_bs: ['Temperatura de bulbo seco', '°C'], WBGT_i: ['WBGT interior', '°C'], WBGT_e: ['WBGT exterior', '°C'] },
      res: [{ s: 'WBGT_i', v: Wi, u: '°C', d: 2 }, { s: 'WBGT_e', v: We, u: '°C', d: 2 }],
      pasos: [P('Interior', 'WBGT_i = 0.7 × T_bh + 0.3 × T_g', '0.7 × ' + F(Tbh) + ' + 0.3 × ' + F(Tg), Wi, '°C', 2), P('Exterior', 'WBGT_e = 0.7 × T_bh + 0.2 × T_g + 0.1 × T_bs', '0.7 × ' + F(Tbh) + ' + 0.2 × ' + F(Tg) + ' + 0.1 × ' + F(Ts), We, '°C', 2)] };
  } });
  add({ id: 'b10-riesgo', c: 'b10', tema: 'Evaluación de riesgos', t: 'Nivel de riesgo (método William Fine)', dif: 1, gen: function (r) {
    var C = r.pick([1, 5, 15, 25, 50, 100]), E = r.pick([0.5, 1, 2, 3, 6, 10]), Pp = r.pick([0.1, 0.5, 1, 3, 6, 10]), GP = C * E * Pp, cl = GP > 400 ? 0 : GP > 200 ? 1 : GP > 70 ? 2 : GP > 20 ? 3 : 4;
    return { enun: 'Para un riesgo de atrapamiento en una banda transportadora se asignó consecuencia C = ' + C + ', exposición E = ' + E + ' y probabilidad P = ' + Pp + '. Calcule el grado de peligrosidad e indique su clasificación (> 400 inminente; 201-400 alto; 71-200 notable; 21-70 moderado; ≤ 20 aceptable).',
      datos: [['C', C, ''], ['E', E, ''], ['P', Pp, '']],
      vars: { C: ['Consecuencia', ''], E: ['Exposición', ''], P: ['Probabilidad', ''], GP: ['Grado de peligrosidad', ''] },
      res: [{ s: 'GP', v: GP, u: '', d: 1 }, { s: 'GP', n: 'Clasificación del riesgo', op: ['Inminente', 'Alto', 'Notable', 'Moderado', 'Aceptable'], v: cl }],
      pasos: [P('Grado de peligrosidad', 'GP = C × E × P', C + ' × ' + E + ' × ' + Pp, GP, '', 1), { t: 'Clasificación', txt: 'GP = ' + F(GP, 1) + ' → ' + ['riesgo inminente', 'riesgo alto', 'riesgo notable', 'riesgo moderado', 'riesgo aceptable'][cl], ok: cl >= 3 }] };
  } });
  add({ id: 'b10-iluminacion', c: 'b10', tema: 'Iluminación', t: 'Iluminancia media y uniformidad', dif: 1, gen: function (r) {
    var m = [0, 1, 2, 3, 4, 5].map(function () { return r.i(180, 650); }), Em = M.media(m), U = Math.min.apply(null, m) / Em, req = r.pick([300, 500]);
    return { enun: 'Se midió la iluminancia en 6 puntos de un área de ensamble: ' + m.join(', ') + ' lux. Calcule la iluminancia media y la uniformidad (E mín ÷ E media). Criterio: E media ≥ ' + req + ' lux.',
      datos: [['E_mín', Math.min.apply(null, m), 'lux', 0], ['E_req', req, 'lux', 0]],
      vars: { E_i: ['Lectura en el punto i', 'lux'], E_m: ['Iluminancia media', 'lux'], E_mín: ['Lectura mínima', 'lux'], U: ['Uniformidad', ''], E_req: ['Iluminancia requerida', 'lux'] },
      res: [{ s: 'E_m', v: Em, u: 'lux', d: 1 }, { s: 'U', v: U, u: '', d: 3 }, { s: 'E_m', n: '¿Cumple la iluminancia requerida?', op: ['Cumple', 'No cumple'], v: Em >= req ? 0 : 1 }],
      pasos: [P('Iluminancia media', 'E_m = ΣE_i ÷ 6', '(' + m.join(' + ') + ') ÷ 6', Em, 'lux', 1), P('Uniformidad', 'U = E_mín ÷ E_m', Math.min.apply(null, m) + ' ÷ ' + F(Em, 2), U, '', 3), crit(Em >= req, F(Em, 1) + ' lux frente a ' + req + ' lux')] };
  } });

  /* =================== LIBRO 11 · Logística =================== */
  add({ id: 'b11-eoq', c: 'b11', tema: 'Inventarios', t: 'Lote económico de compra (EOQ)', dif: 1, gen: function (r) {
    var D = r.n(2000, 60000, 100), S = r.n(150, 1500, 10), c = r.n(10, 300, 1), i = r.n(0.15, 0.3, 0.01), H = c * i, Q0 = Math.sqrt(2 * D * S / H), N = D / Q0, CT = D / Q0 * S + Q0 / 2 * H;
    return { enun: 'Una planta consume ' + F(D) + ' unidades al año de un insumo que cuesta ' + Q(c) + '. Cada pedido cuesta ' + Q(S) + ' y el costo anual de mantener inventario es ' + F(i * 100) + ' % del valor. Calcule el EOQ, el número de pedidos al año y el costo total anual de inventario (pedir + mantener).',
      datos: [['D', D, 'u/año'], ['S', S, 'Q/pedido', 2], ['c', c, 'Q/u', 2], ['i', i, '', 2]],
      vars: { D: ['Demanda anual', 'u/año'], S: ['Costo por pedido', 'Q'], c: ['Costo unitario', 'Q/u'], i: ['Tasa de mantenimiento anual', ''], H: ['Costo de mantener por unidad', 'Q/u·año'], EOQ: ['Lote económico', 'u'], N: ['Pedidos al año', ''], CT: ['Costo total de inventario', 'Q/año'] },
      res: [{ s: 'EOQ', v: Q0, u: 'u', d: 0 }, { s: 'N', v: N, u: 'pedidos', d: 2 }, { s: 'CT', v: CT, u: 'Q/año', d: 2 }],
      pasos: [P('Costo de mantener', 'H = c × i', F(c, 2) + ' × ' + F(i, 2), H, 'Q/u·año', 2), P('Lote económico', 'EOQ = √(2 × D × S ÷ H)', '√(2 × ' + F(D) + ' × ' + F(S, 2) + ' ÷ ' + F(H, 2) + ')', Q0, 'u', 1),
        P('Pedidos al año', 'N = D ÷ EOQ', F(D) + ' ÷ ' + F(Q0, 2), N, 'pedidos', 2), P('Costo total', 'CT = (D ÷ EOQ) × S + (EOQ ÷ 2) × H', F(N, 3) + ' × ' + F(S, 2) + ' + ' + F(Q0 / 2, 2) + ' × ' + F(H, 2), CT, 'Q/año', 2)] };
  } });
  add({ id: 'b11-rop', c: 'b11', tema: 'Inventarios', t: 'Punto de reorden con inventario de seguridad', dif: 2, gen: function (r) {
    var d = r.n(20, 400, 5), s = r.n(d * 0.1, d * 0.35, 1), L = r.i(2, 15), z = r.pick([[90, 1.282], [95, 1.645], [97.5, 1.96], [99, 2.326]]), SS = z[1] * s * Math.sqrt(L), ROP = d * L + SS;
    return { enun: 'La demanda diaria de un repuesto es en promedio ' + d + ' unidades con desviación estándar de ' + s + ' unidades. El proveedor tarda ' + L + ' días. Para un nivel de servicio de ' + z[0] + ' % (Z = ' + z[1] + '), calcule el inventario de seguridad y el punto de reorden.',
      datos: [['d', d, 'u/día'], ['σ_d', s, 'u/día'], ['L', L, 'días', 0], ['Z', z[1], '', 3]],
      vars: { d: ['Demanda diaria promedio', 'u/día'], 'σ_d': ['Desviación estándar diaria', 'u/día'], L: ['Tiempo de entrega', 'días'], Z: ['Factor de servicio', ''], SS: ['Inventario de seguridad', 'u'], ROP: ['Punto de reorden', 'u'] },
      res: [{ s: 'SS', v: SS, u: 'u', d: 0 }, { s: 'ROP', v: ROP, u: 'u', d: 0 }],
      pasos: [P('Inventario de seguridad', 'SS = Z × σ_d × √L', z[1] + ' × ' + s + ' × √' + L, SS, 'u', 1), P('Punto de reorden', 'ROP = d × L + SS', d + ' × ' + L + ' + ' + F(SS, 2), ROP, 'u', 1)] };
  } });
  add({ id: 'b11-suav', c: 'b11', tema: 'Pronósticos', t: 'Suavizamiento exponencial simple', dif: 1, gen: function (r) {
    var Ft = r.n(400, 2000, 10), A = r.n(Ft * 0.8, Ft * 1.2, 5), a = r.pick([0.1, 0.2, 0.3, 0.4]), F1 = Ft + a * (A - Ft);
    return { enun: 'El pronóstico de ventas de un producto para marzo fue ' + F(Ft) + ' unidades y la venta real fue ' + F(A) + '. Con α = ' + a + ', calcule el pronóstico para abril.',
      datos: [['F_t', Ft, 'u'], ['A_t', A, 'u'], ['α', a, '']],
      vars: { F_t: ['Pronóstico del período actual', 'u'], A_t: ['Demanda real del período actual', 'u'], 'α': ['Constante de suavizamiento', ''], 'F_t+1': ['Pronóstico del siguiente período', 'u'] },
      res: [{ s: 'F_t+1', v: F1, u: 'u', d: 1 }],
      pasos: [P('Suavizamiento exponencial', 'F_t+1 = F_t + α × (A_t − F_t)', F(Ft) + ' + ' + a + ' × (' + F(A) + ' − ' + F(Ft) + ')', F1, 'u', 1)] };
  } });
  add({ id: 'b11-mad', c: 'b11', tema: 'Pronósticos', t: 'Errores de pronóstico MAD y MAPE', dif: 2, gen: function (r) {
    var A = [0, 1, 2, 3].map(function () { return r.n(300, 600, 5); }), Fc = A.map(function (x) { return x + r.n(-60, 60, 5); }), E = A.map(function (x, i) { return Math.abs(x - Fc[i]); }), MAD = M.media(E), MAPE = M.media(E.map(function (e, i) { return e / A[i]; })) * 100;
    return { enun: 'Demanda real de 4 meses: ' + A.join(', ') + '. Pronósticos: ' + Fc.join(', ') + '. Calcule la desviación media absoluta (MAD) y el error porcentual absoluto medio (MAPE).',
      vars: { A_t: ['Demanda real del mes t', 'u'], F_t: ['Pronóstico del mes t', 'u'], MAD: ['Desviación media absoluta', 'u'], MAPE: ['Error porcentual absoluto medio', '%'] },
      res: [{ s: 'MAD', v: MAD, u: 'u', d: 2 }, { s: 'MAPE', v: MAPE, u: '%', d: 2 }],
      pasos: [P('Errores absolutos', '|A_t − F_t|', E.join(', '), M.suma(E), 'u (suma)', 0), P('MAD', 'MAD = Σ|A_t − F_t| ÷ n', M.suma(E) + ' ÷ 4', MAD, 'u', 2), P('MAPE', 'MAPE = Σ(|A_t − F_t| ÷ A_t) ÷ n × 100', E.map(function (e, i) { return e + '/' + A[i]; }).join(' + ') + ' → ÷ 4 × 100', MAPE, '%', 2)] };
  } });
  add({ id: 'b11-rotacion', c: 'b11', tema: 'Inventarios', t: 'Rotación y días de inventario', dif: 1, gen: function (r) {
    var CV = r.n(1e6, 20e6, 1e5), I0 = r.n(CV * 0.05, CV * 0.2, 1000), I1 = r.n(CV * 0.05, CV * 0.2, 1000), Ip = (I0 + I1) / 2, Rot = CV / Ip, Dias = 365 / Rot;
    return { enun: 'El costo de ventas anual fue ' + Q(CV) + '. El inventario inicial fue ' + Q(I0) + ' y el final ' + Q(I1) + '. Calcule el inventario promedio, la rotación y los días de inventario.',
      datos: [['CV', CV, 'Q', 2], ['I₀', I0, 'Q', 2], ['I₁', I1, 'Q', 2]],
      vars: { CV: ['Costo de ventas anual', 'Q'], 'I₀': ['Inventario inicial', 'Q'], 'I₁': ['Inventario final', 'Q'], I_p: ['Inventario promedio', 'Q'], Rot: ['Rotación del inventario', 'veces/año'], Días: ['Días de inventario', 'días'] },
      res: [{ s: 'I_p', v: Ip, u: 'Q', d: 2 }, { s: 'Rot', v: Rot, u: 'veces/año', d: 2 }, { s: 'Días', v: Dias, u: 'días', d: 1 }],
      pasos: [P('Inventario promedio', 'I_p = (I₀ + I₁) ÷ 2', '(' + F(I0, 2) + ' + ' + F(I1, 2) + ') ÷ 2', Ip, 'Q', 2), P('Rotación', 'Rot = CV ÷ I_p', F(CV, 2) + ' ÷ ' + F(Ip, 2), Rot, 'veces/año', 2), P('Días de inventario', 'Días = 365 ÷ Rot', '365 ÷ ' + F(Rot, 3), Dias, 'días', 1)] };
  } });
  add({ id: 'b11-almacen', c: 'b11', tema: 'Almacenes', t: 'Posiciones de rack necesarias', dif: 1, gen: function (r) {
    var Inv = r.n(5000, 80000, 500), u = r.pick([24, 36, 48, 60, 80]), occ = r.n(0.8, 0.9, 0.05), Pal = Inv / u, Pos = Math.ceil(Pal / occ - 1e-9);
    return { enun: 'Un almacén debe guardar un inventario máximo de ' + F(Inv) + ' cajas; cada tarima lleva ' + u + ' cajas. Para operar con holgura se diseña con ' + F(occ * 100) + ' % de ocupación. Calcule las tarimas y las posiciones de rack.',
      datos: [['I', Inv, 'cajas'], ['u', u, 'cajas/tarima', 0], ['o', occ, '', 2]],
      vars: { I: ['Inventario máximo', 'cajas'], u: ['Cajas por tarima', ''], o: ['Ocupación de diseño', ''], T: ['Tarimas a almacenar', 'tarimas'], P: ['Posiciones de rack', 'posiciones'] },
      res: [{ s: 'T', v: Pal, u: 'tarimas', d: 1 }, { s: 'P', v: Pos, u: 'posiciones', d: 0, tol: 0.003 }],
      pasos: [P('Tarimas', 'T = I ÷ u', F(Inv) + ' ÷ ' + u, Pal, 'tarimas', 1), P('Posiciones (redondear hacia arriba)', 'P = T ÷ o', F(Pal, 2) + ' ÷ ' + F(occ, 2) + ' = ' + F(Pal / occ, 2), Pos, 'posiciones', 0)] };
  } });

  /* =================== LIBRO 12 · Ingeniería económica =================== */
  add({ id: 'b12-vf', c: 'b12', tema: 'Valor del dinero', t: 'Valor futuro con interés compuesto', dif: 1, gen: function (r) {
    var P0 = r.n(10000, 500000, 1000), i = r.n(4, 14, 0.5), n = r.i(2, 15), VF = P0 * Math.pow(1 + i / 100, n);
    return { enun: 'Se depositan ' + Q(P0) + ' en un fondo que paga ' + F(i) + ' % anual capitalizable anualmente. Calcule el valor futuro dentro de ' + n + ' años y el interés ganado.',
      datos: [['P', P0, 'Q', 2], ['i', i, '%/año'], ['n', n, 'años', 0]],
      vars: { P: ['Valor presente', 'Q'], i: ['Tasa de interés por período', 'decimal'], n: ['Número de períodos', 'años'], F: ['Valor futuro', 'Q'], I: ['Interés ganado', 'Q'] },
      res: [{ s: 'F', v: VF, u: 'Q', d: 2 }, { s: 'I', v: VF - P0, u: 'Q', d: 2 }],
      pasos: [P('Valor futuro', 'F = P × (1 + i)ⁿ', F(P0, 2) + ' × (1 + ' + F(i / 100, 4) + ')^' + n, VF, 'Q', 2), P('Interés', 'I = F − P', F(VF, 2) + ' − ' + F(P0, 2), VF - P0, 'Q', 2)] };
  } });
  add({ id: 'b12-cuota', c: 'b12', tema: 'Financiamiento', t: 'Cuota nivelada de un préstamo', dif: 1, gen: function (r) {
    var P0 = r.n(50000, 2000000, 5000), ia = r.n(7, 18, 0.5), n = r.pick([12, 24, 36, 48, 60, 84, 120]), i = ia / 1200, A = P0 * i / (1 - Math.pow(1 + i, -n)), Int = A * n - P0;
    return { enun: 'Una empresa financia maquinaria por ' + Q(P0) + ' a ' + F(ia) + ' % anual con pagos mensuales durante ' + n + ' meses. Calcule la cuota mensual y el total de intereses.',
      datos: [['P', P0, 'Q', 2], ['i_a', ia, '%/año'], ['n', n, 'meses', 0]],
      vars: { P: ['Monto del préstamo', 'Q'], i_a: ['Tasa anual nominal', '%'], i: ['Tasa mensual = i_a ÷ 1200', 'decimal'], n: ['Número de cuotas', 'meses'], A: ['Cuota mensual', 'Q'], I: ['Total de intereses', 'Q'] },
      res: [{ s: 'A', v: A, u: 'Q', d: 2 }, { s: 'I', v: Int, u: 'Q', d: 2 }],
      pasos: [P('Tasa mensual', 'i = i_a ÷ 1200', F(ia) + ' ÷ 1200', i, '', 6), P('Cuota', 'A = P × i ÷ (1 − (1 + i)^(−n))', F(P0, 2) + ' × ' + F(i, 6) + ' ÷ (1 − (1 + ' + F(i, 6) + ')^(−' + n + '))', A, 'Q', 2), P('Intereses', 'I = A × n − P', F(A, 2) + ' × ' + n + ' − ' + F(P0, 2), Int, 'Q', 2)] };
  } });
  add({ id: 'b12-van', c: 'b12', tema: 'Evaluación de proyectos', t: 'VAN de un proyecto', dif: 2, gen: function (r) {
    var I0 = r.n(100000, 900000, 5000), n = r.i(3, 5), fl = []; for (var k = 0; k < n; k++) fl.push(r.n(I0 * 0.2, I0 * 0.45, 1000)); var t = r.n(8, 18, 0.5), VAN = -I0 + fl.reduce(function (s, x, k) { return s + x / Math.pow(1 + t / 100, k + 1); }, 0);
    return { enun: 'Un proyecto de automatización requiere ' + Q(I0) + ' y genera flujos netos anuales de ' + fl.map(Q).join(', ') + '. Con una TMAR de ' + F(t) + ' %, calcule el VAN y decida.',
      datos: [['I₀', I0, 'Q', 2], ['TMAR', t, '%']],
      vars: { 'I₀': ['Inversión inicial', 'Q'], FN_t: ['Flujo neto del año t', 'Q'], TMAR: ['Tasa mínima atractiva de rendimiento', 'decimal'], VAN: ['Valor actual neto', 'Q'] },
      res: [{ s: 'VAN', v: VAN, u: 'Q', d: 2, tol: 0.005 }, { s: 'VAN', n: 'Decisión', op: ['Se acepta (VAN ≥ 0)', 'Se rechaza (VAN < 0)'], v: VAN >= 0 ? 0 : 1 }],
      pasos: [P('Valor actual neto', 'VAN = −I₀ + Σ FN_t ÷ (1 + TMAR)^t', '−' + F(I0, 2) + ' + ' + fl.map(function (x, k) { return F(x) + ' ÷ (1 + ' + F(t / 100, 4) + ')^' + (k + 1); }).join(' + '), VAN, 'Q', 2), crit(VAN >= 0, 'VAN = ' + Q(VAN))] };
  } });
  add({ id: 'b12-tir', c: 'b12', tema: 'Evaluación de proyectos', t: 'Tasa interna de retorno (TIR)', dif: 3, gen: function (r) {
    var I0 = r.n(100000, 600000, 5000), A = r.n(I0 * 0.22, I0 * 0.45, 1000), n = r.i(4, 7), t = r.n(10, 15, 1);
    function van(x) { return -I0 + A * (1 - Math.pow(1 + x, -n)) / x; }
    var lo = 1e-6, hi = 2; for (var k = 0; k < 200; k++) { var m = (lo + hi) / 2; if (van(m) > 0) lo = m; else hi = m; } var TIR = (lo + hi) / 2 * 100;
    return { enun: 'Un horno nuevo cuesta ' + Q(I0) + ' y ahorra ' + Q(A) + ' por año durante ' + n + ' años, sin valor de rescate. Calcule la TIR y compárela con la TMAR de ' + t + ' %.',
      datos: [['I₀', I0, 'Q', 2], ['A', A, 'Q/año', 2], ['n', n, 'años', 0], ['TMAR', t, '%', 0]],
      vars: { 'I₀': ['Inversión inicial', 'Q'], A: ['Ahorro anual uniforme', 'Q/año'], n: ['Vida del proyecto', 'años'], TIR: ['Tasa interna de retorno', '%'], TMAR: ['Tasa mínima atractiva', '%'] },
      res: [{ s: 'TIR', v: TIR, u: '%', d: 2, tol: 0.01 }, { s: 'TIR', n: 'Decisión', op: ['Se acepta (TIR ≥ TMAR)', 'Se rechaza (TIR < TMAR)'], v: TIR >= t ? 0 : 1 }],
      pasos: [{ t: 'Ecuación de la TIR', f: '0 = −I₀ + A × (1 − (1 + TIR)^(−n)) ÷ TIR', s: '0 = −' + F(I0, 2) + ' + ' + F(A, 2) + ' × (1 − (1 + TIR)^(−' + n + ')) ÷ TIR', txt: 'Se resuelve por tanteo (o con =TIR() en Excel) hasta que el VAN sea 0.' },
        P('Resultado del tanteo', 'TIR', 'VAN(' + F(TIR, 2) + ' %) ≈ 0', TIR, '%', 2), crit(TIR >= t, 'TIR = ' + F(TIR, 2) + ' % frente a TMAR = ' + t + ' %')] };
  } });
  add({ id: 'b12-depreciacion', c: 'b12', tema: 'Depreciación', t: 'Depreciación en línea recta (Guatemala)', dif: 1, gen: function (r) {
    var tipo = r.pick([['Maquinaria y equipo', 20], ['Vehículos', 20], ['Equipo de computación', 33.33], ['Edificios', 5], ['Herramientas', 25]]), C = r.n(20000, 1500000, 1000), D = C * tipo[1] / 100, k = r.i(1, Math.min(3, Math.floor(100 / tipo[1]) - 1)), VL = C - D * k;
    return { enun: 'Se adquirió un activo de la categoría «' + tipo[0] + '» por ' + Q(C) + '. Con el porcentaje máximo de depreciación de la Ley de Actualización Tributaria (' + tipo[1] + ' % anual, línea recta), calcule la depreciación anual y el valor en libros al final del año ' + k + '.',
      datos: [['C', C, 'Q', 2], ['%d', tipo[1], '%'], ['k', k, 'años', 0]],
      vars: { C: ['Costo de adquisición', 'Q'], '%d': ['Porcentaje anual de depreciación', '%'], D: ['Depreciación anual', 'Q'], k: ['Años transcurridos', ''], VL: ['Valor en libros', 'Q'] },
      res: [{ s: 'D', v: D, u: 'Q', d: 2 }, { s: 'VL', v: VL, u: 'Q', d: 2 }],
      pasos: [P('Depreciación anual', 'D = C × %d ÷ 100', F(C, 2) + ' × ' + tipo[1] + ' ÷ 100', D, 'Q', 2), P('Valor en libros', 'VL = C − D × k', F(C, 2) + ' − ' + F(D, 2) + ' × ' + k, VL, 'Q', 2)] };
  } });
  add({ id: 'b12-efectiva', c: 'b12', tema: 'Valor del dinero', t: 'Tasa efectiva anual', dif: 1, gen: function (r) {
    var j = r.n(6, 24, 0.5), m = r.pick([[2, 'semestral'], [4, 'trimestral'], [12, 'mensual'], [365, 'diaria']]), ie = (Math.pow(1 + j / 100 / m[0], m[0]) - 1) * 100;
    return { enun: 'Un banco ofrece ' + F(j) + ' % anual con capitalización ' + m[1] + '. Calcule la tasa efectiva anual.',
      datos: [['j', j, '%'], ['m', m[0], 'períodos/año', 0]],
      vars: { j: ['Tasa nominal anual', 'decimal'], m: ['Capitalizaciones por año', ''], i_e: ['Tasa efectiva anual', '%'] },
      res: [{ s: 'i_e', v: ie, u: '%', d: 3, tol: 0.002 }],
      pasos: [P('Tasa efectiva', 'i_e = (1 + j ÷ m)^m − 1', '(1 + ' + F(j / 100, 4) + ' ÷ ' + m[0] + ')^' + m[0] + ' − 1 (× 100)', ie, '%', 3)] };
  } });
  add({ id: 'b12-payback', c: 'b12', tema: 'Evaluación de proyectos', t: 'Período de recuperación simple', dif: 1, gen: function (r) {
    var I0 = r.n(50000, 500000, 5000), fl = [0, 1, 2, 3, 4].map(function () { return r.n(I0 * 0.15, I0 * 0.4, 1000); }), acc = 0, pb = null;
    while (M.suma(fl) < I0) fl = fl.map(function () { return r.n(I0 * 0.15, I0 * 0.4, 1000); }); /* siempre se recupera en 5 años */
    for (var k = 0; k < 5; k++) { if (acc + fl[k] >= I0 && pb === null) pb = k + (I0 - acc) / fl[k]; acc += fl[k]; }
    return { enun: 'Un proyecto cuesta ' + Q(I0) + ' y genera flujos anuales de ' + fl.map(Q).join(', ') + '. Calcule el período de recuperación simple en años.',
      datos: [['I₀', I0, 'Q', 2]],
      vars: { 'I₀': ['Inversión inicial', 'Q'], FA: ['Flujo acumulado', 'Q'], PR: ['Período de recuperación', 'años'] },
      res: [{ s: 'PR', v: pb, u: 'años', d: 2 }],
      pasos: [{ t: 'Flujos acumulados', txt: fl.reduce(function (o, x, k) { o.s += x; o.t.push('año ' + (k + 1) + ': ' + Q(o.s)); return o; }, { s: 0, t: [] }).t.join(' · ') },
        P('Interpolación en el año de recuperación', 'PR = años completos + (I₀ − FA anterior) ÷ flujo del año', 'Años completos ' + Math.floor(pb) + ' + fracción ' + F(pb - Math.floor(pb), 4), pb, 'años', 2)] };
  } });

  /* =================== LIBRO 13 · Investigación de operaciones =================== */
  add({ id: 'b13-pl', c: 'b13', tema: 'Programación lineal', t: 'Mezcla de producción con dos productos', dif: 3, gen: function (r) {
    var a1 = r.i(1, 4), b1 = r.i(1, 4), a2 = r.i(1, 4), b2 = r.i(1, 4); if (a1 * b2 === a2 * b1) b2 += 1;
    var c1 = r.n(80, 400, 10), c2 = r.n(80, 400, 10), p1 = r.n(20, 80, 5), p2 = r.n(20, 80, 5);
    var V = [[0, 0]]; function add2(x, y) { if (x >= -1e-9 && y >= -1e-9 && a1 * x + b1 * y <= c1 + 1e-6 && a2 * x + b2 * y <= c2 + 1e-6) V.push([Math.max(x, 0), Math.max(y, 0)]); }
    add2(c1 / a1, 0); add2(c2 / a2, 0); add2(0, c1 / b1); add2(0, c2 / b2); var det = a1 * b2 - a2 * b1; add2((c1 * b2 - c2 * b1) / det, (a1 * c2 - a2 * c1) / det);
    var best = V.reduce(function (b, v) { var z = p1 * v[0] + p2 * v[1]; return z > b[2] ? [v[0], v[1], z] : b; }, [0, 0, -1]);
    return { enun: 'Un taller fabrica mesas (x) y sillas (y). Utilidad: ' + Q(p1) + ' por mesa y ' + Q(p2) + ' por silla. Restricciones semanales: corte ' + a1 + 'x + ' + b1 + 'y ≤ ' + c1 + ' h; acabado ' + a2 + 'x + ' + b2 + 'y ≤ ' + c2 + ' h; x, y ≥ 0. Resuelva por el método gráfico (vértices) la mezcla que maximiza la utilidad.',
      vars: { x: ['Mesas por semana', 'u'], y: ['Sillas por semana', 'u'], Z: ['Utilidad semanal máxima', 'Q'] },
      res: [{ s: 'x', v: best[0], u: 'u', d: 2 }, { s: 'y', v: best[1], u: 'u', d: 2 }, { s: 'Z', v: best[2], u: 'Q', d: 2 }],
      pasos: [{ t: 'Modelo', txt: 'Máx Z = ' + p1 + 'x + ' + p2 + 'y, sujeto a ' + a1 + 'x + ' + b1 + 'y ≤ ' + c1 + ', ' + a2 + 'x + ' + b2 + 'y ≤ ' + c2 + ', x, y ≥ 0' },
        { t: 'Vértices factibles y valor de Z', txt: V.map(function (v) { return '(' + F(v[0], 2) + ', ' + F(v[1], 2) + ') → Z = ' + F(p1 * v[0] + p2 * v[1], 2); }).join(' · ') },
        P('Óptimo', 'Z = ' + p1 + ' × x + ' + p2 + ' × y', p1 + ' × ' + F(best[0], 3) + ' + ' + p2 + ' × ' + F(best[1], 3), best[2], 'Q', 2)] };
  } });
  add({ id: 'b13-mm1', c: 'b13', tema: 'Teoría de colas', t: 'Cola M/M/1 en un puesto de servicio', dif: 2, gen: function (r) {
    var mu = r.n(8, 30, 1), lam = r.n(mu * 0.5, mu * 0.92, 0.5), rho = lam / mu, L = lam / (mu - lam), Lq = rho * L, W = 1 / (mu - lam) * 60, Wq = rho * W;
    return { enun: 'A la bodega de herramientas llegan en promedio ' + F(lam) + ' técnicos por hora (Poisson) y el encargado atiende ' + F(mu) + ' por hora (exponencial). Calcule la utilización, el número promedio en cola y el tiempo promedio de espera en cola.',
      datos: [['λ', lam, 'llegadas/h'], ['μ', mu, 'servicios/h']],
      vars: { 'λ': ['Tasa de llegadas', '/h'], 'μ': ['Tasa de servicio', '/h'], 'ρ': ['Utilización', ''], L: ['Clientes en el sistema', ''], L_q: ['Clientes en cola', ''], W_q: ['Tiempo en cola', 'min'] },
      res: [{ s: 'ρ', v: rho * 100, u: '%', d: 2 }, { s: 'L_q', v: Lq, u: 'técnicos', d: 3 }, { s: 'W_q', v: Wq, u: 'min', d: 2 }],
      pasos: [P('Utilización', 'ρ = λ ÷ μ', F(lam) + ' ÷ ' + F(mu) + ' (× 100)', rho * 100, '%', 2), P('En el sistema', 'L = λ ÷ (μ − λ)', F(lam) + ' ÷ (' + F(mu) + ' − ' + F(lam) + ')', L, '', 3), P('En cola', 'L_q = ρ × L', F(rho, 4) + ' × ' + F(L, 4), Lq, '', 3), P('Espera en cola', 'W_q = ρ ÷ (μ − λ) × 60', F(rho, 4) + ' ÷ (' + F(mu - lam, 2) + ') × 60', Wq, 'min', 2)] };
  } });
  add({ id: 'b13-ve', c: 'b13', tema: 'Teoría de decisiones', t: 'Valor esperado y VEIP', dif: 2, gen: function (r) {
    var p = r.n(0.2, 0.7, 0.05), q = 1 - p, A = [r.n(200, 600, 10), r.n(-200, 100, 10)], B = [r.n(100, 350, 10), r.n(50, 200, 10)], C = [r.n(50, 150, 10), r.n(50, 150, 10)];
    var ve = [A, B, C].map(function (x) { return x[0] * p + x[1] * q; }), mx = Math.max.apply(null, ve), k = ve.indexOf(mx), VCIP = Math.max(A[0], B[0], C[0]) * p + Math.max(A[1], B[1], C[1]) * q;
    return { enun: 'Una empresa decide la ampliación de su planta (miles de Q). Demanda alta con probabilidad ' + F(p, 2) + ' y baja con ' + F(q, 2) + '. Planta grande: ' + A[0] + ' / ' + A[1] + '; planta mediana: ' + B[0] + ' / ' + B[1] + '; no ampliar: ' + C[0] + ' / ' + C[1] + '. Calcule el valor esperado de la mejor alternativa y el valor esperado de la información perfecta (VEIP).',
      vars: { VE: ['Valor esperado de la mejor alternativa', 'miles Q'], VE_i: ['Valor esperado de la alternativa i', 'miles Q'], p: ['Probabilidad de demanda alta', ''], VECIP: ['Valor esperado con información perfecta', 'miles Q'], VEIP: ['Valor esperado de la información perfecta', 'miles Q'] },
      res: [{ s: 'VE', v: mx, u: 'miles Q', d: 2 }, { s: 'Alt', n: 'Mejor alternativa', op: ['Planta grande', 'Planta mediana', 'No ampliar'], v: k }, { s: 'VEIP', v: VCIP - mx, u: 'miles Q', d: 2, tol: 0.02 }],
      pasos: [{ t: 'Valores esperados', f: 'VE_i = p × V_alta + (1 − p) × V_baja', txt: 'Grande ' + F(ve[0], 2) + ' · Mediana ' + F(ve[1], 2) + ' · No ampliar ' + F(ve[2], 2) }, P('Mejor valor esperado', 'VE = máx(VE_i)', ['Grande', 'Mediana', 'No ampliar'][k], mx, 'miles Q', 2),
        P('Con información perfecta', 'VECIP = p × máx(alta) + (1 − p) × máx(baja)', F(p, 2) + ' × ' + Math.max(A[0], B[0], C[0]) + ' + ' + F(q, 2) + ' × ' + Math.max(A[1], B[1], C[1]), VCIP, 'miles Q', 2), P('VEIP', 'VEIP = VECIP − VE', F(VCIP, 2) + ' − ' + F(mx, 2), VCIP - mx, 'miles Q', 2)] };
  } });
  add({ id: 'b13-markov', c: 'b13', tema: 'Cadenas de Markov', t: 'Estado estable de una máquina', dif: 2, gen: function (r) {
    var a = r.n(0.02, 0.2, 0.01), b = r.n(0.3, 0.8, 0.05), pi1 = b / (a + b);
    return { enun: 'Una máquina que hoy funciona tiene probabilidad ' + F(a, 2) + ' de estar descompuesta mañana; una descompuesta tiene probabilidad ' + F(b, 2) + ' de quedar reparada al día siguiente. Calcule la probabilidad de estado estable de que la máquina funcione y de que esté descompuesta.',
      datos: [['a', a, '', 2], ['b', b, '', 2]],
      vars: { a: ['Probabilidad de pasar de funcionando a descompuesta', ''], b: ['Probabilidad de pasar de descompuesta a funcionando', ''], 'π₁': ['Probabilidad estable de funcionar', ''], 'π₂': ['Probabilidad estable de estar descompuesta', ''] },
      res: [{ s: 'π₁', v: pi1, u: '', d: 4 }, { s: 'π₂', v: 1 - pi1, u: '', d: 4 }],
      pasos: [P('Funcionando', 'π₁ = b ÷ (a + b)', F(b, 2) + ' ÷ (' + F(a, 2) + ' + ' + F(b, 2) + ')', pi1, '', 4), P('Descompuesta', 'π₂ = 1 − π₁', '1 − ' + F(pi1, 4), 1 - pi1, '', 4)] };
  } });
  add({ id: 'b13-mms', c: 'b13', tema: 'Teoría de colas', t: 'Probabilidad de sistema vacío M/M/1 y costo de espera', dif: 2, gen: function (r) {
    var mu = r.n(10, 24, 1), lam = r.n(mu * 0.4, mu * 0.9, 0.5), Cw = r.n(40, 150, 5), h = 8, P0 = 1 - lam / mu, L = lam / (mu - lam), Cd = L * Cw * h;
    return { enun: 'En un andén de carga llegan ' + F(lam) + ' camiones por hora y se atienden ' + F(mu) + ' por hora (M/M/1). Cada camión en el sistema cuesta ' + Q(Cw) + ' por hora. Calcule la probabilidad de que el andén esté vacío y el costo diario de espera en una jornada de 8 h.',
      datos: [['λ', lam, '/h'], ['μ', mu, '/h'], ['C_w', Cw, 'Q/h', 2]],
      vars: { 'λ': ['Tasa de llegadas', '/h'], 'μ': ['Tasa de servicio', '/h'], P_0: ['Probabilidad de sistema vacío', ''], L: ['Camiones en el sistema', ''], C_w: ['Costo por camión-hora', 'Q/h'], C_d: ['Costo diario de espera', 'Q'] },
      res: [{ s: 'P_0', v: P0, u: '', d: 4 }, { s: 'C_d', v: Cd, u: 'Q', d: 2 }],
      pasos: [P('Sistema vacío', 'P_0 = 1 − λ ÷ μ', '1 − ' + F(lam) + ' ÷ ' + F(mu), P0, '', 4), P('Camiones en el sistema', 'L = λ ÷ (μ − λ)', F(lam) + ' ÷ ' + F(mu - lam, 2), L, '', 3), P('Costo diario', 'C_d = L × C_w × 8', F(L, 4) + ' × ' + F(Cw, 2) + ' × 8', Cd, 'Q', 2)] };
  } });
})();
