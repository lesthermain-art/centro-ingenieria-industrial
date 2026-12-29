/* Banco 1 · Libros 1 a 7 (administración y finanzas GT, física, energía, plantas, pozos, variadores, mantenimiento) */
(function () {
  'use strict';
  var F = EJ.F, Q = EJ.Q, add = EJ.add, M = EJ.m;
  function P(t, f, s, v, u, d) { return { t: t, f: f, s: s, v: v, u: u, d: d }; }

  /* =================== LIBRO 1 · Solucionario del ingeniero industrial =================== */
  add({ id: 'b01-igss', c: 'b01', tema: 'Planilla (Guatemala)', t: 'Cuota laboral del IGSS y salario líquido', dif: 1, gen: function (r) {
    var S = r.n(3800, 9500, 50), B = 250, I = S * 0.0483, L = S + B - I;
    return { enun: 'Un operario de planta devenga un salario ordinario mensual de ' + Q(S) + ' más la bonificación incentivo de ley (Decreto 37-2001). Calcule la cuota laboral del IGSS (4.83 %) y el salario líquido a recibir.',
      datos: [['S', S, 'Q', 2], ['B', B, 'Q', 2], ['t_L', 4.83, '%']],
      vars: { S: ['Salario ordinario mensual', 'Q'], B: ['Bonificación incentivo (no afecta al IGSS)', 'Q'], t_L: ['Tasa de la cuota laboral del IGSS', '%'], IGSS: ['Cuota laboral del IGSS', 'Q'], L: ['Salario líquido', 'Q'] },
      res: [{ s: 'IGSS', v: I, u: 'Q', d: 2 }, { s: 'L', v: L, u: 'Q', d: 2 }],
      pasos: [P('Cuota laboral del IGSS', 'IGSS = S × t_L', 'IGSS = ' + F(S, 2) + ' × 0.0483', I, 'Q', 2),
        P('Salario líquido', 'L = S + B − IGSS', 'L = ' + F(S, 2) + ' + ' + F(B, 2) + ' − ' + F(I, 2), L, 'Q', 2)] };
  } });
  add({ id: 'b01-patronal', c: 'b01', tema: 'Planilla (Guatemala)', t: 'Cuotas patronales IGSS, IRTRA e INTECAP', dif: 1, gen: function (r) {
    var N = r.i(8, 60), S = r.n(3800, 7000, 100), T = N * S, C = T * 0.1267, CT = T + C;
    return { enun: 'Una planta tiene ' + N + ' trabajadores con salario ordinario promedio de ' + Q(S) + '. Calcule la cuota patronal mensual (IGSS 10.67 % + IRTRA 1 % + INTECAP 1 % = 12.67 %) y el costo total de la planilla ordinaria.',
      datos: [['N', N, 'trabajadores', 0], ['S', S, 'Q', 2], ['t_P', 12.67, '%']],
      vars: { N: ['Número de trabajadores', 'trabajadores'], S: ['Salario ordinario promedio', 'Q'], T: ['Total de salarios ordinarios', 'Q'], t_P: ['Tasa patronal total', '%'], C_P: ['Cuota patronal mensual', 'Q'], C_T: ['Costo total de la planilla', 'Q'] },
      res: [{ s: 'C_P', v: C, u: 'Q', d: 2 }, { s: 'C_T', v: CT, u: 'Q', d: 2 }],
      pasos: [P('Total de salarios', 'T = N × S', 'T = ' + N + ' × ' + F(S, 2), T, 'Q', 2),
        P('Cuota patronal', 'C_P = T × t_P', 'C_P = ' + F(T, 2) + ' × 0.1267', C, 'Q', 2),
        P('Costo total de planilla', 'C_T = T + C_P', 'C_T = ' + F(T, 2) + ' + ' + F(C, 2), CT, 'Q', 2)] };
  } });
  add({ id: 'b01-isr', c: 'b01', tema: 'Impuestos (Guatemala)', t: 'ISR anual de un asalariado', dif: 2, gen: function (r) {
    var S = r.n(9000, 30000, 500), RB = S * 14, EX = 2 * S, D = 54869.52, IG = S * 12 * 0.0483, RI = Math.max(RB - EX - D - IG, 0);
    var ISR = RI <= 300000 ? RI * 0.05 : 15000 + (RI - 300000) * 0.07;
    return { enun: 'Un ingeniero de planta gana ' + Q(S) + ' mensuales y recibe aguinaldo y bono 14 de un salario cada uno. Calcule la renta imponible y el ISR anual del régimen de asalariados (Decreto 10-2012): renta bruta de 14 salarios, menos aguinaldo y bono 14 exentos, menos la deducción personal de Q 54,869.52 (doce salarios mínimos no agrícolas con bonificación en 2027, Decreto 13-2026) y la cuota laboral del IGSS de 12 meses (4.83 %). Tarifa: 5 % hasta Q 300,000; Q 15,000 + 7 % del excedente.',
      datos: [['S', S, 'Q', 2], ['D_p', D, 'Q', 2], ['t_L', 4.83, '%']],
      vars: { S: ['Salario mensual', 'Q'], t_L: ['Tasa de la cuota laboral del IGSS', '%'], RB: ['Renta bruta anual (14 salarios)', 'Q'], RE: ['Rentas exentas: aguinaldo y bono 14', 'Q'], D_p: ['Deducción personal sin comprobación', 'Q'], IGSS_a: ['Cuota laboral IGSS de 12 meses', 'Q'], RI: ['Renta imponible', 'Q'], ISR: ['Impuesto sobre la renta anual', 'Q'] },
      res: [{ s: 'RI', v: RI, u: 'Q', d: 2 }, { s: 'ISR', v: ISR, u: 'Q', d: 2 }],
      pasos: [P('Renta bruta', 'RB = 14 × S', 'RB = 14 × ' + F(S, 2), RB, 'Q', 2),
        P('Rentas exentas', 'RE = 2 × S', 'RE = 2 × ' + F(S, 2), EX, 'Q', 2),
        P('IGSS anual deducible', 'IGSS_a = 12 × S × 0.0483', 'IGSS_a = 12 × ' + F(S, 2) + ' × 0.0483', IG, 'Q', 2),
        P('Renta imponible', 'RI = RB − RE − D_p − IGSS_a', 'RI = ' + F(RB, 2) + ' − ' + F(EX, 2) + ' − ' + F(D, 2) + ' − ' + F(IG, 2), RI, 'Q', 2),
        RI <= 300000 ? P('ISR (tramo de 5 %)', 'ISR = RI × 0.05', 'ISR = ' + F(RI, 2) + ' × 0.05', ISR, 'Q', 2)
          : P('ISR (tramo de 7 %)', 'ISR = 15,000 + (RI − 300,000) × 0.07', 'ISR = 15,000 + (' + F(RI, 2) + ' − 300,000) × 0.07', ISR, 'Q', 2)] };
  } });
  add({ id: 'b01-iva', c: 'b01', tema: 'Impuestos (Guatemala)', t: 'IVA por pagar del mes', dif: 1, gen: function (r) {
    var V = r.n(80000, 600000, 1000), C = r.n(30000, V * 0.7, 1000), DB = V / 1.12 * 0.12, CR = C / 1.12 * 0.12, IVA = DB - CR;
    return { enun: 'Una empresa vendió ' + Q(V) + ' (IVA incluido) y compró ' + Q(C) + ' (IVA incluido) con factura en el mes. Calcule el débito fiscal, el crédito fiscal y el IVA por pagar (12 %).',
      datos: [['V', V, 'Q', 2], ['C', C, 'Q', 2], ['t', 12, '%']],
      vars: { V: ['Ventas con IVA incluido', 'Q'], t: ['Tasa del IVA', '%'], C: ['Compras con IVA incluido', 'Q'], DF: ['Débito fiscal', 'Q'], CF: ['Crédito fiscal', 'Q'], IVA: ['IVA por pagar', 'Q'] },
      res: [{ s: 'DF', v: DB, u: 'Q', d: 2 }, { s: 'CF', v: CR, u: 'Q', d: 2 }, { s: 'IVA', v: IVA, u: 'Q', d: 2 }],
      pasos: [P('Débito fiscal', 'DF = V ÷ 1.12 × 0.12', 'DF = ' + F(V, 2) + ' ÷ 1.12 × 0.12', DB, 'Q', 2),
        P('Crédito fiscal', 'CF = C ÷ 1.12 × 0.12', 'CF = ' + F(C, 2) + ' ÷ 1.12 × 0.12', CR, 'Q', 2),
        P('IVA por pagar', 'IVA = DF − CF', 'IVA = ' + F(DB, 2) + ' − ' + F(CR, 2), IVA, 'Q', 2)] };
  } });
  add({ id: 'b01-aguinaldo', c: 'b01', tema: 'Prestaciones laborales', t: 'Aguinaldo y bono 14 proporcionales', dif: 1, gen: function (r) {
    var S = r.n(3800, 9000, 50), d = r.i(60, 330), A = S * d / 365;
    return { enun: 'Un trabajador con salario promedio de ' + Q(S) + ' laboró ' + d + ' días del período del aguinaldo (1 dic – 30 nov) y los mismos días del período del bono 14 (1 jul – 30 jun). Calcule el aguinaldo proporcional (Decreto 76-78) y el bono 14 proporcional (Decreto 42-92).',
      datos: [['S', S, 'Q', 2], ['d', d, 'días', 0]],
      vars: { S: ['Salario promedio mensual', 'Q'], d: ['Días laborados en el período', 'días'], A: ['Aguinaldo proporcional', 'Q'], B14: ['Bono 14 proporcional', 'Q'] },
      res: [{ s: 'A', v: A, u: 'Q', d: 2 }, { s: 'B14', v: A, u: 'Q', d: 2 }],
      pasos: [P('Aguinaldo proporcional', 'A = S × d ÷ 365', 'A = ' + F(S, 2) + ' × ' + d + ' ÷ 365', A, 'Q', 2),
        P('Bono 14 proporcional', 'B14 = S × d ÷ 365', 'B14 = ' + F(S, 2) + ' × ' + d + ' ÷ 365', A, 'Q', 2)] };
  } });
  add({ id: 'b01-pe', c: 'b01', tema: 'Costos y finanzas', t: 'Punto de equilibrio en unidades y en quetzales', dif: 1, gen: function (r) {
    var CF = r.n(40000, 300000, 1000), p = r.n(45, 250, 5), cv = r.n(p * 0.35, p * 0.75, 1), PE = CF / (p - cv), PEQ = PE * p;
    return { enun: 'Una línea de producción tiene costos fijos mensuales de ' + Q(CF) + ', precio de venta de ' + Q(p) + ' por unidad y costo variable unitario de ' + Q(cv) + '. Calcule el punto de equilibrio en unidades y en quetzales.',
      datos: [['CF', CF, 'Q', 2], ['p', p, 'Q/u', 2], ['cv', cv, 'Q/u', 2]],
      vars: { CF: ['Costos fijos del mes', 'Q'], p: ['Precio de venta unitario', 'Q/u'], cv: ['Costo variable unitario', 'Q/u'], PE_u: ['Punto de equilibrio en unidades', 'u'], PE_Q: ['Punto de equilibrio en ventas', 'Q'] },
      res: [{ s: 'PE_u', v: PE, u: 'u', d: 0 }, { s: 'PE_Q', v: PEQ, u: 'Q', d: 2 }],
      pasos: [P('Margen de contribución unitario', 'MC = p − cv', 'MC = ' + F(p, 2) + ' − ' + F(cv, 2), p - cv, 'Q/u', 2),
        P('Punto de equilibrio en unidades', 'PE_u = CF ÷ (p − cv)', 'PE_u = ' + F(CF, 2) + ' ÷ ' + F(p - cv, 2), PE, 'u', 1),
        P('Punto de equilibrio en quetzales', 'PE_Q = PE_u × p', 'PE_Q = ' + F(PE, 2) + ' × ' + F(p, 2), PEQ, 'Q', 2)] };
  } });
  add({ id: 'b01-liquidez', c: 'b01', tema: 'Costos y finanzas', t: 'Razón corriente y prueba ácida', dif: 1, gen: function (r) {
    var AC = r.n(200000, 1500000, 5000), I = r.n(AC * 0.2, AC * 0.5, 1000), PC = r.n(AC * 0.4, AC * 0.9, 5000), RC = AC / PC, PA = (AC - I) / PC;
    return { enun: 'El balance de una empresa industrial muestra activo corriente de ' + Q(AC) + ', inventarios de ' + Q(I) + ' y pasivo corriente de ' + Q(PC) + '. Calcule la razón corriente y la prueba ácida. Criterio de referencia: razón corriente ≥ 1.5 y prueba ácida ≥ 1.0.',
      datos: [['AC', AC, 'Q', 2], ['Inv', I, 'Q', 2], ['PC', PC, 'Q', 2]],
      vars: { AC: ['Activo corriente', 'Q'], Inv: ['Inventarios', 'Q'], PC: ['Pasivo corriente', 'Q'], RC: ['Razón corriente', 'veces'], PA: ['Prueba ácida', 'veces'] },
      res: [{ s: 'RC', v: RC, u: 'veces', d: 2 }, { s: 'PA', v: PA, u: 'veces', d: 2 }, { s: 'RC', n: '¿La razón corriente cumple el criterio (≥ 1.5)?', op: ['Cumple', 'No cumple'], v: RC >= 1.5 ? 0 : 1 }],
      pasos: [P('Razón corriente', 'RC = AC ÷ PC', 'RC = ' + F(AC, 2) + ' ÷ ' + F(PC, 2), RC, 'veces', 2),
        P('Prueba ácida', 'PA = (AC − Inv) ÷ PC', 'PA = (' + F(AC, 2) + ' − ' + F(I, 2) + ') ÷ ' + F(PC, 2), PA, 'veces', 2),
        { t: 'Criterio', txt: 'RC = ' + F(RC, 2) + (RC >= 1.5 ? ' ≥ 1.5 → cumple' : ' < 1.5 → no cumple'), ok: RC >= 1.5 }] };
  } });
  add({ id: 'b01-productividad', c: 'b01', tema: 'Producción', t: 'Productividad de mano de obra y variación', dif: 1, gen: function (r) {
    var u1 = r.n(2000, 8000, 50), h1 = r.n(300, 900, 10), u2 = r.n(u1 * 0.9, u1 * 1.3, 50), h2 = r.n(h1 * 0.85, h1 * 1.05, 10), P1 = u1 / h1, P2 = u2 / h2, V = (P2 - P1) / P1 * 100;
    return { enun: 'En el mes 1 se produjeron ' + F(u1) + ' unidades con ' + F(h1) + ' horas-hombre; en el mes 2, ' + F(u2) + ' unidades con ' + F(h2) + ' horas-hombre. Calcule la productividad de cada mes y su variación porcentual.',
      datos: [['U₁', u1, 'u', 0], ['H₁', h1, 'h-h', 0], ['U₂', u2, 'u', 0], ['H₂', h2, 'h-h', 0]],
      vars: { 'U₁': ['Unidades del mes 1', 'u'], 'H₁': ['Horas-hombre del mes 1', 'h-h'], 'U₂': ['Unidades del mes 2', 'u'], 'H₂': ['Horas-hombre del mes 2', 'h-h'], 'P₁': ['Productividad del mes 1', 'u/h-h'], 'P₂': ['Productividad del mes 2', 'u/h-h'], 'ΔP': ['Variación de productividad', '%'] },
      res: [{ s: 'P₁', v: P1, u: 'u/h-h', d: 3 }, { s: 'P₂', v: P2, u: 'u/h-h', d: 3 }, { s: 'ΔP', v: V, u: '%', d: 2, tol: 0.02 }],
      pasos: [P('Productividad mes 1', 'P₁ = U₁ ÷ H₁', 'P₁ = ' + F(u1) + ' ÷ ' + F(h1), P1, 'u/h-h', 3),
        P('Productividad mes 2', 'P₂ = U₂ ÷ H₂', 'P₂ = ' + F(u2) + ' ÷ ' + F(h2), P2, 'u/h-h', 3),
        P('Variación', 'ΔP = (P₂ − P₁) ÷ P₁ × 100', 'ΔP = (' + F(P2, 4) + ' − ' + F(P1, 4) + ') ÷ ' + F(P1, 4) + ' × 100', V, '%', 2)] };
  } });
  add({ id: 'b01-indemnizacion', c: 'b01', tema: 'Prestaciones laborales', t: 'Indemnización por despido injustificado', dif: 2, gen: function (r) {
    var S = r.n(4000, 10000, 50), a = r.i(1, 12), m = r.i(0, 11), Sb = S + S / 6, Ind = Sb * (a + m / 12);
    return { enun: 'Un supervisor con salario mensual de ' + Q(S) + ' es despedido sin causa justificada después de ' + a + ' años y ' + m + ' meses. Calcule el salario base de indemnización (se suma 1/6 por aguinaldo y bono 14 proporcionales: S × 14/12) y la indemnización (Art. 82 del Código de Trabajo: un salario por año, proporcional por fracción).',
      datos: [['S', S, 'Q', 2], ['n_a', a, 'años', 0], ['n_m', m, 'meses', 0]],
      vars: { S: ['Salario mensual ordinario', 'Q'], S_b: ['Salario base de indemnización', 'Q'], n_a: ['Años completos laborados', 'años'], n_m: ['Meses adicionales laborados', 'meses'], Ind: ['Indemnización', 'Q'] },
      res: [{ s: 'S_b', v: Sb, u: 'Q', d: 2 }, { s: 'Ind', v: Ind, u: 'Q', d: 2 }],
      pasos: [P('Salario base', 'S_b = S × 14 ÷ 12', 'S_b = ' + F(S, 2) + ' × 14 ÷ 12', Sb, 'Q', 2),
        P('Indemnización', 'Ind = S_b × (n_a + n_m ÷ 12)', 'Ind = ' + F(Sb, 2) + ' × (' + a + ' + ' + m + ' ÷ 12)', Ind, 'Q', 2)] };
  } });

  /* =================== LIBRO 2 · Física e ingeniería aplicada =================== */
  add({ id: 'b02-pot-bomba', c: 'b02', tema: 'Fluidos', t: 'Potencia hidráulica y al eje de una bomba', dif: 1, gen: function (r) {
    var Qs = r.n(5, 60, 0.5), H = r.n(15, 120, 1), e = r.n(55, 82, 1), q = Qs / 1000, Ph = 1000 * 9.81 * q * H / 1000, Pe = Ph / (e / 100);
    return { enun: 'Una bomba centrífuga entrega ' + F(Qs) + ' L/s de agua contra una carga dinámica total de ' + F(H) + ' m con eficiencia de ' + e + ' %. Calcule la potencia hidráulica y la potencia al eje (ρ = 1000 kg/m³, g = 9.81 m/s²).',
      datos: [['Q', Qs, 'L/s'], ['H', H, 'm'], ['η', e, '%']],
      vars: { 'ρ': ['Densidad del agua', 'kg/m³'], g: ['Gravedad', 'm/s²'], Q: ['Caudal', 'm³/s'], H: ['Carga dinámica total', 'm'], 'η': ['Eficiencia de la bomba', 'decimal'], P_h: ['Potencia hidráulica', 'kW'], P_e: ['Potencia al eje', 'kW'] },
      res: [{ s: 'P_h', v: Ph, u: 'kW', d: 2 }, { s: 'P_e', v: Pe, u: 'kW', d: 2 }],
      pasos: [P('Caudal en m³/s', 'Q = Q(L/s) ÷ 1000', 'Q = ' + F(Qs) + ' ÷ 1000', q, 'm³/s', 4),
        P('Potencia hidráulica', 'P_h = ρ × g × Q × H ÷ 1000', 'P_h = 1000 × 9.81 × ' + F(q, 4) + ' × ' + F(H) + ' ÷ 1000', Ph, 'kW', 2),
        P('Potencia al eje', 'P_e = P_h ÷ η', 'P_e = ' + F(Ph, 3) + ' ÷ ' + F(e / 100, 2), Pe, 'kW', 2)] };
  } });
  add({ id: 'b02-continuidad', c: 'b02', tema: 'Fluidos', t: 'Continuidad: velocidad en una reducción', dif: 1, gen: function (r) {
    var D1 = r.pick([4, 6, 8]), D2 = r.pick([2, 2.5, 3]), v1 = r.n(0.8, 2.5, 0.1), A1 = Math.PI * Math.pow(D1 * 0.0254, 2) / 4, Qv = A1 * v1, v2 = v1 * Math.pow(D1 / D2, 2);
    return { enun: 'Por una tubería de ' + D1 + '" circula agua a ' + F(v1) + ' m/s; luego pasa a una reducción de ' + D2 + '". Calcule el caudal y la velocidad en la sección reducida.',
      datos: [['D₁', D1, 'pulg'], ['D₂', D2, 'pulg'], ['v₁', v1, 'm/s']],
      vars: { 'D₁': ['Diámetro de entrada', 'pulg (×0.0254 m)'], 'D₂': ['Diámetro reducido', 'pulg'], 'v₁': ['Velocidad en la entrada', 'm/s'], 'A₁': ['Área de entrada', 'm²'], Q: ['Caudal', 'm³/s'], 'v₂': ['Velocidad en la reducción', 'm/s'] },
      res: [{ s: 'Q', v: Qv * 1000, u: 'L/s', d: 2 }, { s: 'v₂', v: v2, u: 'm/s', d: 2 }],
      pasos: [P('Área de entrada', 'A₁ = π × (D₁ × 0.0254)² ÷ 4', 'A₁ = π × (' + D1 + ' × 0.0254)² ÷ 4', A1, 'm²', 5),
        P('Caudal', 'Q = A₁ × v₁', 'Q = ' + F(A1, 5) + ' × ' + F(v1) + ' (× 1000 para L/s)', Qv * 1000, 'L/s', 2),
        P('Velocidad en la reducción', 'v₂ = v₁ × (D₁ ÷ D₂)²', 'v₂ = ' + F(v1) + ' × (' + D1 + ' ÷ ' + D2 + ')²', v2, 'm/s', 2)] };
  } });
  add({ id: 'b02-reynolds', c: 'b02', tema: 'Fluidos', t: 'Número de Reynolds y régimen de flujo', dif: 1, gen: function (r) {
    var v = r.n(0.05, 2.5, 0.05), D = r.pick([0.0127, 0.0254, 0.0508, 0.1016]), nu = r.pick([1.004e-6, 0.658e-6, 1.0e-4, 5.0e-5]), Re = v * D / nu;
    var reg = Re < 2300 ? 0 : Re <= 4000 ? 1 : 2;
    return { enun: 'Un fluido con viscosidad cinemática ν = ' + nu.toExponential(3) + ' m²/s circula a ' + F(v) + ' m/s por un tubo de diámetro interno ' + F(D, 4) + ' m. Calcule el número de Reynolds e indique el régimen (laminar < 2300; transición 2300–4000; turbulento > 4000).',
      datos: [['v', v, 'm/s'], ['D', D, 'm', 4], ['ν', nu, 'm²/s', 8]],
      vars: { v: ['Velocidad media', 'm/s'], D: ['Diámetro interno', 'm'], 'ν': ['Viscosidad cinemática', 'm²/s'], Re: ['Número de Reynolds', 'adimensional'] },
      res: [{ s: 'Re', v: Re, u: '', d: 0 }, { s: 'Re', n: 'Régimen de flujo', op: ['Laminar', 'Transición', 'Turbulento'], v: reg }],
      pasos: [P('Número de Reynolds', 'Re = v × D ÷ ν', 'Re = ' + F(v) + ' × ' + F(D, 4) + ' ÷ ' + nu.toExponential(3), Re, '', 0),
        { t: 'Régimen', txt: 'Re = ' + F(Re, 0) + ' → ' + ['laminar', 'transición', 'turbulento'][reg] }] };
  } });
  add({ id: 'b02-calor', c: 'b02', tema: 'Calor', t: 'Calor sensible y potencia de un calentador', dif: 1, gen: function (r) {
    var m = r.n(200, 3000, 50), T1 = r.n(15, 25, 1), T2 = r.n(55, 90, 1), t = r.n(0.5, 4, 0.5), Qj = m * 4.186 * (T2 - T1), Pk = Qj / (t * 3600);
    return { enun: 'Se calientan ' + F(m) + ' kg de agua de ' + T1 + ' °C a ' + T2 + ' °C para un proceso de lavado en ' + F(t) + ' h. Calcule el calor requerido y la potencia media del calentador (c = 4.186 kJ/kg·°C, sin pérdidas).',
      datos: [['m', m, 'kg'], ['T₁', T1, '°C'], ['T₂', T2, '°C'], ['t', t, 'h']],
      vars: { m: ['Masa de agua', 'kg'], c: ['Calor específico del agua', 'kJ/kg·°C'], 'T₁': ['Temperatura inicial', '°C'], 'T₂': ['Temperatura final', '°C'], t: ['Tiempo de calentamiento', 'h'], Q: ['Calor requerido', 'kJ'], P: ['Potencia media', 'kW'] },
      res: [{ s: 'Q', v: Qj, u: 'kJ', d: 0 }, { s: 'P', v: Pk, u: 'kW', d: 2 }],
      pasos: [P('Calor sensible', 'Q = m × c × (T₂ − T₁)', 'Q = ' + F(m) + ' × 4.186 × (' + T2 + ' − ' + T1 + ')', Qj, 'kJ', 0),
        P('Potencia media', 'P = Q ÷ (t × 3600)', 'P = ' + F(Qj, 0) + ' ÷ (' + F(t) + ' × 3600)', Pk, 'kW', 2)] };
  } });
  add({ id: 'b02-torque', c: 'b02', tema: 'Mecánica', t: 'Par (torque) de un motor', dif: 1, gen: function (r) {
    var Pk = r.pick([3.7, 5.5, 7.5, 11, 15, 22, 30, 37, 45]), n = r.pick([1750, 1760, 3500, 1170, 3550]), w = 2 * Math.PI * n / 60, T = Pk * 1000 / w;
    return { enun: 'Un motor de ' + Pk + ' kW gira a ' + n + ' rpm a plena carga. Calcule la velocidad angular y el par en el eje.',
      datos: [['P', Pk, 'kW'], ['n', n, 'rpm', 0]],
      vars: { P: ['Potencia en el eje', 'kW'], n: ['Velocidad de giro', 'rpm'], 'ω': ['Velocidad angular', 'rad/s'], T: ['Par en el eje', 'N·m'] },
      res: [{ s: 'ω', v: w, u: 'rad/s', d: 2 }, { s: 'T', v: T, u: 'N·m', d: 2 }],
      pasos: [P('Velocidad angular', 'ω = 2π × n ÷ 60', 'ω = 2π × ' + n + ' ÷ 60', w, 'rad/s', 2),
        P('Par', 'T = P × 1000 ÷ ω', 'T = ' + Pk + ' × 1000 ÷ ' + F(w, 3), T, 'N·m', 2)] };
  } });
  add({ id: 'b02-rampa', c: 'b02', tema: 'Mecánica', t: 'Fuerza para subir una carga por una rampa', dif: 2, gen: function (r) {
    var m = r.n(50, 600, 10), a = r.n(5, 25, 1), mu = r.n(0.15, 0.45, 0.01), g = 9.81, N = m * g * Math.cos(M.rad(a)), Fp = m * g * Math.sin(M.rad(a)) + mu * N;
    return { enun: 'Se empuja a velocidad constante una tarima de ' + F(m) + ' kg por una rampa de ' + a + '° con coeficiente de fricción cinética μ = ' + F(mu, 2) + '. Calcule la fuerza normal y la fuerza paralela a la rampa necesaria.',
      datos: [['m', m, 'kg'], ['θ', a, '°'], ['μ', mu, '', 2]],
      vars: { m: ['Masa de la carga', 'kg'], g: ['Gravedad (9.81)', 'm/s²'], 'θ': ['Ángulo de la rampa', '°'], 'μ': ['Coeficiente de fricción cinética', 'adimensional'], N: ['Fuerza normal', 'N'], F: ['Fuerza de empuje', 'N'] },
      res: [{ s: 'N', v: N, u: 'N', d: 1 }, { s: 'F', v: Fp, u: 'N', d: 1 }],
      pasos: [P('Fuerza normal', 'N = m × g × cos θ', 'N = ' + F(m) + ' × 9.81 × cos ' + a + '°', N, 'N', 1),
        P('Fuerza de empuje', 'F = m × g × sen θ + μ × N', 'F = ' + F(m) + ' × 9.81 × sen ' + a + '° + ' + F(mu, 2) + ' × ' + F(N, 1), Fp, 'N', 1)] };
  } });
  add({ id: 'b02-darcy', c: 'b02', tema: 'Fluidos', t: 'Pérdida por fricción (Darcy-Weisbach)', dif: 2, gen: function (r) {
    var f = r.n(0.015, 0.03, 0.001), L = r.n(50, 600, 10), D = r.pick([0.05, 0.075, 0.1, 0.15]), v = r.n(0.8, 2.5, 0.1), hf = f * L / D * v * v / (2 * 9.81);
    return { enun: 'Una línea de agua de ' + F(L) + ' m y diámetro interno ' + F(D) + ' m conduce el flujo a ' + F(v) + ' m/s. Con factor de fricción f = ' + F(f, 3) + ', calcule la carga de velocidad y la pérdida por fricción.',
      datos: [['f', f, '', 3], ['L', L, 'm'], ['D', D, 'm'], ['v', v, 'm/s']],
      vars: { f: ['Factor de fricción de Darcy', 'adimensional'], L: ['Longitud de la tubería', 'm'], D: ['Diámetro interno', 'm'], v: ['Velocidad media', 'm/s'], g: ['Gravedad (9.81)', 'm/s²'], h_v: ['Carga de velocidad', 'm'], h_f: ['Pérdida por fricción', 'm'] },
      res: [{ s: 'h_v', v: v * v / 19.62, u: 'm', d: 4 }, { s: 'h_f', v: hf, u: 'm', d: 2 }],
      pasos: [P('Carga de velocidad', 'h_v = v² ÷ (2 × g)', 'h_v = ' + F(v) + '² ÷ (2 × 9.81)', v * v / 19.62, 'm', 4),
        P('Pérdida por fricción', 'h_f = f × (L ÷ D) × h_v', 'h_f = ' + F(f, 3) + ' × (' + F(L) + ' ÷ ' + F(D) + ') × ' + F(v * v / 19.62, 4), hf, 'm', 2)] };
  } });
  add({ id: 'b02-conduccion', c: 'b02', tema: 'Calor', t: 'Pérdida de calor por conducción en una pared', dif: 1, gen: function (r) {
    var k = r.pick([0.04, 0.72, 1.4, 0.17]), A = r.n(4, 40, 1), e = r.n(0.05, 0.3, 0.01), Ti = r.n(60, 180, 5), Te = r.n(20, 35, 1), q = k * A * (Ti - Te) / e;
    return { enun: 'La pared de un horno tiene ' + F(A) + ' m² de área, ' + F(e) + ' m de espesor y conductividad térmica k = ' + k + ' W/m·K. La cara interna está a ' + Ti + ' °C y la externa a ' + Te + ' °C. Calcule el flujo de calor por conducción.',
      datos: [['k', k, 'W/m·K'], ['A', A, 'm²'], ['e', e, 'm'], ['T_i', Ti, '°C'], ['T_e', Te, '°C']],
      vars: { k: ['Conductividad térmica', 'W/m·K'], A: ['Área de la pared', 'm²'], e: ['Espesor', 'm'], T_i: ['Temperatura interna', '°C'], T_e: ['Temperatura externa', '°C'], q: ['Flujo de calor', 'W'] },
      res: [{ s: 'q', v: q, u: 'W', d: 1 }],
      pasos: [P('Ley de Fourier', 'q = k × A × (T_i − T_e) ÷ e', 'q = ' + k + ' × ' + F(A) + ' × (' + Ti + ' − ' + Te + ') ÷ ' + F(e), q, 'W', 1)] };
  } });

  /* =================== LIBRO 3 · Energía eléctrica industrial =================== */
  add({ id: 'b03-corriente', c: 'b03', tema: 'Motores y conductores', t: 'Corriente de un motor trifásico', dif: 1, gen: function (r) {
    var Pk = r.pick([5.5, 7.5, 11, 15, 18.5, 22, 30, 37, 45, 55]), V = r.pick([220, 240, 440, 480]), fp = r.n(0.8, 0.9, 0.01), e = r.n(0.86, 0.94, 0.01), I = Pk * 1000 / (Math.sqrt(3) * V * fp * e), Ic = I * 1.25;
    return { enun: 'Un motor trifásico de ' + Pk + ' kW opera a ' + V + ' V con factor de potencia ' + F(fp, 2) + ' y eficiencia ' + F(e, 2) + '. Calcule la corriente a plena carga y la corriente de diseño del conductor (125 %, NEC 430.22).',
      datos: [['P', Pk, 'kW'], ['V', V, 'V', 0], ['fp', fp, '', 2], ['η', e, '', 2]],
      vars: { P: ['Potencia mecánica del motor', 'kW'], V: ['Tensión de línea', 'V'], fp: ['Factor de potencia', 'adimensional'], 'η': ['Eficiencia', 'decimal'], I: ['Corriente a plena carga', 'A'], I_c: ['Corriente de diseño del conductor', 'A'] },
      res: [{ s: 'I', v: I, u: 'A', d: 1 }, { s: 'I_c', v: Ic, u: 'A', d: 1 }],
      pasos: [P('Corriente de línea', 'I = P × 1000 ÷ (√3 × V × fp × η)', 'I = ' + Pk + ' × 1000 ÷ (1.732 × ' + V + ' × ' + F(fp, 2) + ' × ' + F(e, 2) + ')', I, 'A', 1),
        P('Corriente de diseño', 'I_c = 1.25 × I', 'I_c = 1.25 × ' + F(I, 2), Ic, 'A', 1)] };
  } });
  add({ id: 'b03-fp', c: 'b03', tema: 'Factor de potencia', t: 'Banco de capacitores para corregir el factor de potencia', dif: 2, gen: function (r) {
    var Pk = r.n(80, 600, 10), f1 = r.n(0.7, 0.84, 0.01), f2 = r.pick([0.92, 0.95, 0.97]), t1 = Math.tan(Math.acos(f1)), t2 = Math.tan(Math.acos(f2)), Qc = Pk * (t1 - t2);
    return { enun: 'Una planta consume ' + F(Pk) + ' kW con factor de potencia ' + F(f1, 2) + '. Para evitar el recargo de la distribuidora se quiere llegar a ' + f2 + '. Calcule la potencia reactiva del banco de capacitores.',
      datos: [['P', Pk, 'kW'], ['fp₁', f1, '', 2], ['fp₂', f2, '', 2]],
      vars: { P: ['Potencia activa', 'kW'], 'fp₁': ['Factor de potencia actual', ''], 'fp₂': ['Factor de potencia deseado', ''], 'φ₁': ['Ángulo actual = acos fp₁', '°'], 'φ₂': ['Ángulo deseado = acos fp₂', '°'], Q_c: ['Potencia reactiva del banco', 'kVAR'] },
      res: [{ s: 'Q_c', v: Qc, u: 'kVAR', d: 1 }],
      pasos: [P('tan φ₁', 'tan φ₁ = tan(acos fp₁)', 'tan(acos ' + F(f1, 2) + ')', t1, '', 4), P('tan φ₂', 'tan φ₂ = tan(acos fp₂)', 'tan(acos ' + f2 + ')', t2, '', 4),
        P('Potencia del banco', 'Q_c = P × (tan φ₁ − tan φ₂)', 'Q_c = ' + F(Pk) + ' × (' + F(t1, 4) + ' − ' + F(t2, 4) + ')', Qc, 'kVAR', 1)] };
  } });
  add({ id: 'b03-caida', c: 'b03', tema: 'Motores y conductores', t: 'Caída de tensión en un alimentador trifásico', dif: 2, gen: function (r) {
    var I = r.n(20, 150, 1), L = r.n(30, 200, 5), S = r.pick([10, 16, 25, 35, 50, 70]), V = r.pick([220, 480]), fp = 0.85, R = 0.0209 * L / S, dV = Math.sqrt(3) * I * R * fp, pct = dV / V * 100;
    return { enun: 'Un alimentador trifásico de cobre (ρ = 0.0209 Ω·mm²/m a 75 °C, temperatura de operación) de ' + F(L) + ' m y ' + S + ' mm² lleva ' + F(I) + ' A con fp 0.85 a ' + V + ' V. Calcule la caída de tensión y su porcentaje. Criterio: ≤ 3 % en alimentadores.',
      datos: [['I', I, 'A'], ['L', L, 'm'], ['S', S, 'mm²'], ['V', V, 'V', 0], ['fp', fp, '', 2]],
      vars: { 'ρ': ['Resistividad del cobre', 'Ω·mm²/m'], L: ['Longitud del alimentador', 'm'], S: ['Sección del conductor', 'mm²'], R: ['Resistencia por fase', 'Ω'], I: ['Corriente', 'A'], fp: ['Factor de potencia', ''], V: ['Tensión de línea', 'V'], 'ΔV': ['Caída de tensión', 'V'], 'ΔV%': ['Caída porcentual', '%'] },
      res: [{ s: 'ΔV', v: dV, u: 'V', d: 2 }, { s: 'ΔV%', v: pct, u: '%', d: 2 }, { s: 'ΔV%', n: '¿Cumple el criterio de 3 %?', op: ['Cumple', 'No cumple'], v: pct <= 3 ? 0 : 1 }],
      pasos: [P('Resistencia por fase', 'R = ρ × L ÷ S', 'R = 0.0209 × ' + F(L) + ' ÷ ' + S, R, 'Ω', 4),
        P('Caída de tensión', 'ΔV = √3 × I × R × fp', 'ΔV = 1.732 × ' + F(I) + ' × ' + F(R, 4) + ' × 0.85', dV, 'V', 2),
        P('Caída porcentual', 'ΔV% = ΔV ÷ V × 100', 'ΔV% = ' + F(dV, 3) + ' ÷ ' + V + ' × 100', pct, '%', 2),
        { t: 'Criterio', txt: F(pct, 2) + ' % ' + (pct <= 3 ? '≤ 3 % → cumple' : '> 3 % → no cumple'), ok: pct <= 3 }] };
  } });
  add({ id: 'b03-factura', c: 'b03', tema: 'Tarifas', t: 'Factura eléctrica con cargo por demanda', dif: 1, gen: function (r) {
    var E = r.n(8000, 90000, 100), te = r.n(0.85, 1.6, 0.01), D = r.n(40, 400, 5), td = r.n(45, 110, 1), Cf = r.n(100, 1500, 10), CE = E * te, CD = D * td, T = (CE + CD + Cf) * 1.12;
    return { enun: 'Una industria consumió ' + F(E) + ' kWh con demanda máxima de ' + F(D) + ' kW. Tarifa: energía ' + Q(te) + '/kWh, demanda ' + Q(td) + '/kW-mes y cargo fijo ' + Q(Cf) + '. Calcule el cargo por energía, el cargo por demanda y el total con IVA 12 %.',
      datos: [['E', E, 'kWh'], ['t_E', te, 'Q/kWh', 2], ['D', D, 'kW'], ['t_D', td, 'Q/kW', 2], ['C_f', Cf, 'Q', 2]],
      vars: { E: ['Energía consumida', 'kWh'], t_E: ['Cargo unitario por energía', 'Q/kWh'], D: ['Demanda máxima', 'kW'], t_D: ['Cargo unitario por demanda', 'Q/kW'], C_f: ['Cargo fijo', 'Q'], C_E: ['Cargo por energía', 'Q'], C_D: ['Cargo por demanda', 'Q'], T: ['Total a pagar con IVA', 'Q'] },
      res: [{ s: 'C_E', v: CE, u: 'Q', d: 2 }, { s: 'C_D', v: CD, u: 'Q', d: 2 }, { s: 'T', v: T, u: 'Q', d: 2 }],
      pasos: [P('Cargo por energía', 'C_E = E × t_E', 'C_E = ' + F(E) + ' × ' + F(te, 2), CE, 'Q', 2), P('Cargo por demanda', 'C_D = D × t_D', 'C_D = ' + F(D) + ' × ' + F(td, 2), CD, 'Q', 2),
        P('Total con IVA', 'T = (C_E + C_D + C_f) × 1.12', 'T = (' + F(CE, 2) + ' + ' + F(CD, 2) + ' + ' + F(Cf, 2) + ') × 1.12', T, 'Q', 2)] };
  } });
  add({ id: 'b03-transformador', c: 'b03', tema: 'Transformadores', t: 'Capacidad de un transformador', dif: 1, gen: function (r) {
    var Pk = r.n(60, 900, 10), fp = r.n(0.8, 0.92, 0.01), fd = r.n(0.6, 0.9, 0.05), S = Pk * fd / fp, St = S * 1.25, std = [75, 112.5, 150, 225, 300, 500, 750, 1000, 1500].find(function (x) { return x >= St; }) || 2000;
    return { enun: 'Una nave tiene ' + F(Pk) + ' kW de carga instalada, factor de demanda ' + F(fd, 2) + ' y factor de potencia ' + F(fp, 2) + '. Calcule la demanda aparente, la capacidad con 25 % de reserva y elija el transformador comercial (75, 112.5, 150, 225, 300, 500, 750, 1000, 1500 kVA).',
      datos: [['P_i', Pk, 'kW'], ['f_d', fd, '', 2], ['fp', fp, '', 2]],
      vars: { P_i: ['Carga instalada', 'kW'], f_d: ['Factor de demanda', ''], fp: ['Factor de potencia', ''], S_d: ['Demanda aparente', 'kVA'], S_t: ['Capacidad requerida con reserva', 'kVA'] },
      res: [{ s: 'S_d', v: S, u: 'kVA', d: 1 }, { s: 'S_t', v: St, u: 'kVA', d: 1 }, { s: 'kVA', n: 'Transformador comercial', v: std, u: 'kVA', d: 1, tol: 0 }],
      pasos: [P('Demanda aparente', 'S_d = P_i × f_d ÷ fp', 'S_d = ' + F(Pk) + ' × ' + F(fd, 2) + ' ÷ ' + F(fp, 2), S, 'kVA', 1),
        P('Con reserva', 'S_t = 1.25 × S_d', 'S_t = 1.25 × ' + F(S, 2), St, 'kVA', 1), { t: 'Selección', txt: 'Primer tamaño comercial ≥ ' + F(St, 1) + ' kVA → ' + std + ' kVA' }] };
  } });
  add({ id: 'b03-solar', c: 'b03', tema: 'Energía solar', t: 'Número de paneles de un sistema solar', dif: 2, gen: function (r) {
    var E = r.n(80, 900, 10), Wp = r.pick([450, 550, 585, 600]), HSP = r.n(4.5, 5.5, 0.1), PR = 0.8, Pp = E / (HSP * PR), N = Math.ceil(Pp * 1000 / Wp);
    return { enun: 'Una planta quiere cubrir ' + F(E) + ' kWh/día con paneles de ' + Wp + ' Wp en un sitio de Guatemala con ' + F(HSP) + ' horas de sol pico y rendimiento del sistema PR = 0.80. Calcule la potencia pico necesaria y el número de paneles.',
      datos: [['E_d', E, 'kWh/día'], ['W_p', Wp, 'Wp', 0], ['HSP', HSP, 'h'], ['PR', PR, '', 2]],
      vars: { E_d: ['Energía diaria a cubrir', 'kWh/día'], HSP: ['Horas de sol pico', 'h/día'], PR: ['Rendimiento global del sistema', ''], P_p: ['Potencia pico del arreglo', 'kWp'], W_p: ['Potencia de cada panel', 'Wp'], N: ['Número de paneles', 'paneles'] },
      res: [{ s: 'P_p', v: Pp, u: 'kWp', d: 2 }, { s: 'N', v: N, u: 'paneles', d: 0, tol: 0 }],
      pasos: [P('Potencia pico', 'P_p = E_d ÷ (HSP × PR)', 'P_p = ' + F(E) + ' ÷ (' + F(HSP) + ' × 0.8)', Pp, 'kWp', 2),
        P('Número de paneles (redondear hacia arriba)', 'N = P_p × 1000 ÷ W_p', 'N = ' + F(Pp, 3) + ' × 1000 ÷ ' + Wp + ' = ' + F(Pp * 1000 / Wp, 2), N, 'paneles', 0)] };
  } });
  add({ id: 'b03-motor-ef', c: 'b03', tema: 'Motores y conductores', t: 'Ahorro al cambiar a un motor de alta eficiencia', dif: 2, gen: function (r) {
    var Pk = r.pick([11, 15, 22, 30, 37, 45, 55, 75]), e1 = r.n(0.86, 0.9, 0.005), e2 = r.n(0.935, 0.96, 0.005), h = r.n(3000, 8000, 100), t = r.n(1, 1.6, 0.01), A = Pk * (1 / e1 - 1 / e2) * h, AQ = A * t;
    return { enun: 'Un motor de ' + Pk + ' kW con eficiencia ' + F(e1, 3) + ' trabaja ' + F(h) + ' h/año a plena carga. Se propone un motor IE3 con eficiencia ' + F(e2, 3) + '. Con tarifa de ' + Q(t) + '/kWh, calcule la energía ahorrada y el ahorro anual.',
      datos: [['P', Pk, 'kW'], ['η₁', e1, '', 3], ['η₂', e2, '', 3], ['h', h, 'h/año'], ['t', t, 'Q/kWh', 2]],
      vars: { P: ['Potencia en el eje', 'kW'], 'η₁': ['Eficiencia del motor actual', ''], 'η₂': ['Eficiencia del motor nuevo', ''], h: ['Horas de operación al año', 'h'], t: ['Tarifa de energía', 'Q/kWh'], E_a: ['Energía ahorrada', 'kWh/año'], A: ['Ahorro anual', 'Q/año'] },
      res: [{ s: 'E_a', v: A, u: 'kWh/año', d: 0 }, { s: 'A', v: AQ, u: 'Q/año', d: 2 }],
      pasos: [P('Energía ahorrada', 'E_a = P × (1 ÷ η₁ − 1 ÷ η₂) × h', 'E_a = ' + Pk + ' × (1 ÷ ' + F(e1, 3) + ' − 1 ÷ ' + F(e2, 3) + ') × ' + F(h), A, 'kWh/año', 0),
        P('Ahorro anual', 'A = E_a × t', 'A = ' + F(A, 1) + ' × ' + F(t, 2), AQ, 'Q/año', 2)] };
  } });
  add({ id: 'b03-icc', c: 'b03', tema: 'Transformadores', t: 'Corriente de cortocircuito en el secundario', dif: 2, gen: function (r) {
    var S = r.pick([75, 112.5, 150, 225, 300, 500, 750]), V = r.pick([208, 240, 480]), Z = r.n(3.5, 6, 0.1), In = S * 1000 / (Math.sqrt(3) * V), Icc = In / (Z / 100);
    return { enun: 'Un transformador trifásico de ' + S + ' kVA, ' + V + ' V en el secundario, tiene impedancia de ' + F(Z) + ' %. Calcule la corriente nominal y la corriente de cortocircuito máxima en bornes (fuente infinita).',
      datos: [['S', S, 'kVA'], ['V', V, 'V', 0], ['Z%', Z, '%']],
      vars: { S: ['Potencia del transformador', 'kVA'], V: ['Tensión secundaria de línea', 'V'], 'Z%': ['Impedancia porcentual', '%'], I_n: ['Corriente nominal secundaria', 'A'], I_cc: ['Corriente de cortocircuito', 'A'] },
      res: [{ s: 'I_n', v: In, u: 'A', d: 1 }, { s: 'I_cc', v: Icc / 1000, u: 'kA', d: 2 }],
      pasos: [P('Corriente nominal', 'I_n = S × 1000 ÷ (√3 × V)', 'I_n = ' + S + ' × 1000 ÷ (1.732 × ' + V + ')', In, 'A', 1),
        P('Cortocircuito', 'I_cc = I_n ÷ (Z% ÷ 100)', 'I_cc = ' + F(In, 2) + ' ÷ ' + F(Z / 100, 3) + ' (÷1000 para kA)', Icc / 1000, 'kA', 2)] };
  } });

  /* =================== LIBRO 4 · Diseño de plantas industriales =================== */
  add({ id: 'b04-maquinas', c: 'b04', tema: 'Capacidad y equipos', t: 'Número de máquinas requeridas', dif: 1, gen: function (r) {
    var D = r.n(800, 6000, 50), t = r.n(0.6, 5, 0.1), H = r.pick([8, 16, 24]), E = r.n(0.75, 0.92, 0.01), Nr = D * t / (60 * H * E), N = Math.ceil(Nr - 1e-9);
    return { enun: 'Se deben producir ' + F(D) + ' piezas por día. Cada pieza requiere ' + F(t) + ' min de máquina. La planta trabaja ' + H + ' h/día con eficiencia de ' + F(E * 100) + ' %. Calcule el número teórico y el número entero de máquinas.',
      datos: [['D', D, 'piezas/día'], ['t', t, 'min/pieza'], ['H', H, 'h/día', 0], ['E', E, '', 2]],
      vars: { D: ['Demanda diaria', 'piezas/día'], t: ['Tiempo estándar por pieza', 'min'], H: ['Horas de trabajo al día', 'h'], E: ['Eficiencia de la máquina', 'decimal'], N_t: ['Número teórico de máquinas', ''], N: ['Máquinas a instalar', 'máquinas'] },
      res: [{ s: 'N_t', v: Nr, u: '', d: 2 }, { s: 'N', v: N, u: 'máquinas', d: 0, tol: 0 }],
      pasos: [P('Número teórico', 'N_t = D × t ÷ (60 × H × E)', 'N_t = ' + F(D) + ' × ' + F(t) + ' ÷ (60 × ' + H + ' × ' + F(E, 2) + ')', Nr, '', 3), P('Redondeo hacia arriba', 'N = ⌈N_t⌉', '⌈' + F(Nr, 3) + '⌉', N, 'máquinas', 0)] };
  } });
  add({ id: 'b04-guerchet', c: 'b04', tema: 'Distribución en planta', t: 'Superficie por el método de Guerchet', dif: 2, gen: function (r) {
    var l = r.n(0.8, 3, 0.1), a = r.n(0.6, 2, 0.1), n = r.i(1, 3), Nm = r.i(1, 6), k = r.n(0.4, 1.2, 0.05), Ss = l * a, Sg = Ss * n, Se = k * (Ss + Sg), St = Nm * (Ss + Sg + Se);
    return { enun: 'Una máquina mide ' + F(l) + ' m × ' + F(a) + ' m y se opera por ' + n + ' lado(s). Se instalarán ' + Nm + ' iguales. Con coeficiente de evolución k = ' + F(k, 2) + ', calcule la superficie estática, de gravitación, de evolución y la superficie total.',
      datos: [['l', l, 'm'], ['a', a, 'm'], ['n', n, 'lados', 0], ['N', Nm, 'máquinas', 0], ['k', k, '', 2]],
      vars: { l: ['Largo de la máquina', 'm'], a: ['Ancho de la máquina', 'm'], n: ['Lados de operación', ''], N: ['Número de máquinas', ''], k: ['Coeficiente de evolución', ''], S_s: ['Superficie estática', 'm²'], S_g: ['Superficie de gravitación', 'm²'], S_e: ['Superficie de evolución', 'm²'], S_T: ['Superficie total', 'm²'] },
      res: [{ s: 'S_s', v: Ss, u: 'm²', d: 2 }, { s: 'S_g', v: Sg, u: 'm²', d: 2 }, { s: 'S_e', v: Se, u: 'm²', d: 2 }, { s: 'S_T', v: St, u: 'm²', d: 2 }],
      pasos: [P('Superficie estática', 'S_s = l × a', 'S_s = ' + F(l) + ' × ' + F(a), Ss, 'm²', 3), P('Superficie de gravitación', 'S_g = S_s × n', 'S_g = ' + F(Ss, 3) + ' × ' + n, Sg, 'm²', 3),
        P('Superficie de evolución', 'S_e = k × (S_s + S_g)', 'S_e = ' + F(k, 2) + ' × (' + F(Ss, 3) + ' + ' + F(Sg, 3) + ')', Se, 'm²', 3), P('Superficie total', 'S_T = N × (S_s + S_g + S_e)', 'S_T = ' + Nm + ' × (' + F(Ss, 3) + ' + ' + F(Sg, 3) + ' + ' + F(Se, 3) + ')', St, 'm²', 2)] };
  } });
  add({ id: 'b04-luminarias', c: 'b04', tema: 'Servicios de planta', t: 'Número de luminarias (método de lúmenes)', dif: 1, gen: function (r) {
    var E = r.pick([300, 400, 500, 750]), A = r.n(200, 2500, 10), Fl = r.pick([12000, 15000, 18000, 24000]), CU = r.n(0.5, 0.75, 0.01), FM = r.n(0.7, 0.85, 0.01), Nr = E * A / (Fl * CU * FM), N = Math.ceil(Nr - 1e-9);
    return { enun: 'Una nave de ' + F(A) + ' m² requiere ' + E + ' lux. Se usarán campanas LED de ' + F(Fl) + ' lm con coeficiente de utilización ' + F(CU, 2) + ' y factor de mantenimiento ' + F(FM, 2) + '. Calcule el número de luminarias.',
      datos: [['E', E, 'lux', 0], ['A', A, 'm²'], ['Φ', Fl, 'lm', 0], ['CU', CU, '', 2], ['FM', FM, '', 2]],
      vars: { E: ['Iluminancia requerida', 'lux'], A: ['Área del local', 'm²'], 'Φ': ['Flujo luminoso por luminaria', 'lm'], CU: ['Coeficiente de utilización', ''], FM: ['Factor de mantenimiento', ''], N: ['Número de luminarias', 'luminarias'] },
      res: [{ s: 'N', v: N, u: 'luminarias', d: 0, tol: 0 }],
      pasos: [P('Número de luminarias (redondear hacia arriba)', 'N = E × A ÷ (Φ × CU × FM)', 'N = ' + E + ' × ' + F(A) + ' ÷ (' + F(Fl) + ' × ' + F(CU, 2) + ' × ' + F(FM, 2) + ') = ' + F(Nr, 2), N, 'luminarias', 0)] };
  } });
  add({ id: 'b04-ventilacion', c: 'b04', tema: 'Servicios de planta', t: 'Caudal de ventilación por renovaciones de aire', dif: 1, gen: function (r) {
    var L = r.n(20, 80, 1), A = r.n(10, 40, 1), h = r.n(5, 10, 0.5), n = r.pick([6, 8, 10, 12, 15]), V = L * A * h, Qv = V * n / 3600;
    return { enun: 'Una nave de ' + L + ' m × ' + A + ' m × ' + F(h) + ' m de altura requiere ' + n + ' renovaciones de aire por hora. Calcule el volumen y el caudal de extracción.',
      datos: [['L', L, 'm'], ['A', A, 'm'], ['h', h, 'm'], ['n', n, 'ren/h', 0]],
      vars: { L: ['Largo', 'm'], A: ['Ancho', 'm'], h: ['Altura', 'm'], V: ['Volumen de la nave', 'm³'], n: ['Renovaciones por hora', 'ren/h'], Q: ['Caudal de extracción', 'm³/s'] },
      res: [{ s: 'V', v: V, u: 'm³', d: 0 }, { s: 'Q', v: Qv, u: 'm³/s', d: 2 }],
      pasos: [P('Volumen', 'V = L × A × h', 'V = ' + L + ' × ' + A + ' × ' + F(h), V, 'm³', 0), P('Caudal', 'Q = V × n ÷ 3600', 'Q = ' + F(V) + ' × ' + n + ' ÷ 3600', Qv, 'm³/s', 2)] };
  } });
  add({ id: 'b04-centro', c: 'b04', tema: 'Localización', t: 'Centro de gravedad para ubicar un almacén', dif: 2, gen: function (r) {
    var pts = [0, 1, 2].map(function () { return [r.n(0, 100, 5), r.n(0, 100, 5), r.n(100, 900, 50)]; }), W = pts.reduce(function (s, p) { return s + p[2]; }, 0),
      X = pts.reduce(function (s, p) { return s + p[0] * p[2]; }, 0) / W, Y = pts.reduce(function (s, p) { return s + p[1] * p[2]; }, 0) / W;
    return { enun: 'Se ubicará un centro de distribución que atiende tres plantas. Coordenadas (km) y toneladas al mes: A(' + pts[0][0] + ', ' + pts[0][1] + ') ' + pts[0][2] + ' t; B(' + pts[1][0] + ', ' + pts[1][1] + ') ' + pts[1][2] + ' t; C(' + pts[2][0] + ', ' + pts[2][1] + ') ' + pts[2][2] + ' t. Calcule las coordenadas del centro de gravedad.',
      vars: { x_i: ['Coordenada x de cada punto', 'km'], y_i: ['Coordenada y de cada punto', 'km'], w_i: ['Volumen enviado a cada punto', 't/mes'], 'x̄': ['Coordenada x del centro', 'km'], 'ȳ': ['Coordenada y del centro', 'km'] },
      res: [{ s: 'x̄', v: X, u: 'km', d: 2 }, { s: 'ȳ', v: Y, u: 'km', d: 2 }],
      pasos: [P('Suma de pesos', 'Σw_i', pts.map(function (p) { return p[2]; }).join(' + '), W, 't', 0),
        P('Coordenada x', 'x̄ = Σ(x_i × w_i) ÷ Σw_i', '(' + pts.map(function (p) { return p[0] + '×' + p[2]; }).join(' + ') + ') ÷ ' + W, X, 'km', 2),
        P('Coordenada y', 'ȳ = Σ(y_i × w_i) ÷ Σw_i', '(' + pts.map(function (p) { return p[1] + '×' + p[2]; }).join(' + ') + ') ÷ ' + W, Y, 'km', 2)] };
  } });
  add({ id: 'b04-agua', c: 'b04', tema: 'Servicios de planta', t: 'Demanda de agua y volumen de cisterna', dif: 1, gen: function (r) {
    var Np = r.i(40, 400), d = r.pick([60, 80, 100]), Qp = r.n(2, 30, 1), dias = r.pick([1, 2, 3]), Dd = Np * d / 1000 + Qp, V = Dd * dias;
    return { enun: 'Una planta tiene ' + Np + ' trabajadores con dotación de ' + d + ' L/persona·día y consume además ' + Qp + ' m³/día en proceso. Calcule la demanda diaria y el volumen de cisterna para ' + dias + ' día(s) de reserva.',
      datos: [['N_p', Np, 'personas', 0], ['d', d, 'L/p·día', 0], ['Q_p', Qp, 'm³/día'], ['n_d', dias, 'días', 0]],
      vars: { N_p: ['Número de trabajadores', 'personas'], d: ['Dotación por persona', 'L/persona·día'], Q_p: ['Consumo de proceso', 'm³/día'], D: ['Demanda diaria total', 'm³/día'], n_d: ['Días de reserva', 'días'], V: ['Volumen de la cisterna', 'm³'] },
      res: [{ s: 'D', v: Dd, u: 'm³/día', d: 2 }, { s: 'V', v: V, u: 'm³', d: 2 }],
      pasos: [P('Demanda diaria', 'D = N_p × d ÷ 1000 + Q_p', 'D = ' + Np + ' × ' + d + ' ÷ 1000 + ' + Qp, Dd, 'm³/día', 2), P('Volumen de cisterna', 'V = D × n_d', 'V = ' + F(Dd, 2) + ' × ' + dias, V, 'm³', 2)] };
  } });
  add({ id: 'b04-ponderados', c: 'b04', tema: 'Localización', t: 'Método de factores ponderados', dif: 1, gen: function (r) {
    var w = r.pick([[0.35, 0.25, 0.25, 0.15], [0.4, 0.3, 0.2, 0.1], [0.3, 0.3, 0.25, 0.15]]), A = [0, 1, 2, 3].map(function () { return r.i(5, 10); }), B = [0, 1, 2, 3].map(function () { return r.i(5, 10); });
    var sA = A.reduce(function (s, x, i) { return s + x * w[i]; }, 0), sB = B.reduce(function (s, x, i) { return s + x * w[i]; }, 0);
    if (Math.abs(sA - sB) < 0.05) B[0] = B[0] === 10 ? 9 : B[0] + 1; sB = B.reduce(function (s, x, i) { return s + x * w[i]; }, 0);
    return { enun: 'Se comparan dos sitios con cuatro factores (pesos): mano de obra ' + w[0] + ', acceso vial ' + w[1] + ', costo del terreno ' + w[2] + ', servicios ' + w[3] + '. Calificaciones (1-10): sitio A = ' + A.join(', ') + '; sitio B = ' + B.join(', ') + '. Calcule la puntuación ponderada de cada sitio y elija.',
      vars: { w_j: ['Peso del factor j', ''], c_j: ['Calificación del sitio en el factor j', '1-10'], S_A: ['Puntuación del sitio A', ''], S_B: ['Puntuación del sitio B', ''] },
      res: [{ s: 'S_A', v: sA, u: '', d: 2 }, { s: 'S_B', v: sB, u: '', d: 2 }, { s: 'S', n: 'Sitio elegido', op: ['Sitio A', 'Sitio B'], v: sA > sB ? 0 : 1 }],
      pasos: [P('Sitio A', 'S_A = Σ(w_j × c_j)', A.map(function (x, i) { return w[i] + '×' + x; }).join(' + '), sA, '', 2), P('Sitio B', 'S_B = Σ(w_j × c_j)', B.map(function (x, i) { return w[i] + '×' + x; }).join(' + '), sB, '', 2), { t: 'Decisión', txt: 'Mayor puntuación → ' + (sA > sB ? 'sitio A' : 'sitio B') }] };
  } });

  /* =================== LIBRO 5 · Pozos mecánicos =================== */
  add({ id: 'b05-demanda', c: 'b05', tema: 'Demanda de agua', t: 'Caudal de diseño de un pozo para una comunidad', dif: 1, gen: function (r) {
    var Pob = r.i(800, 12000), d = r.pick([100, 120, 150]), k1 = r.pick([1.2, 1.3, 1.5]), hb = r.pick([12, 16, 18, 20]), Qm = Pob * d / 86400, Qd = Qm * k1, Qb = Qd * 24 / hb;
    return { enun: 'Una comunidad de ' + F(Pob) + ' habitantes con dotación de ' + d + ' L/hab·día. Factor de día máximo ' + k1 + '. La bomba trabajará ' + hb + ' h al día. Calcule el caudal medio, el caudal de día máximo y el caudal de bombeo.',
      datos: [['P', Pob, 'hab', 0], ['d', d, 'L/hab·día', 0], ['k₁', k1, ''], ['t_b', hb, 'h/día', 0]],
      vars: { P: ['Población de diseño', 'habitantes'], d: ['Dotación', 'L/hab·día'], 'k₁': ['Factor de día máximo', ''], t_b: ['Horas de bombeo al día', 'h'], Q_m: ['Caudal medio', 'L/s'], Q_d: ['Caudal de día máximo', 'L/s'], Q_b: ['Caudal de bombeo', 'L/s'] },
      res: [{ s: 'Q_m', v: Qm, u: 'L/s', d: 2 }, { s: 'Q_d', v: Qd, u: 'L/s', d: 2 }, { s: 'Q_b', v: Qb, u: 'L/s', d: 2 }],
      pasos: [P('Caudal medio', 'Q_m = P × d ÷ 86,400', 'Q_m = ' + F(Pob) + ' × ' + d + ' ÷ 86,400', Qm, 'L/s', 2), P('Día máximo', 'Q_d = k₁ × Q_m', 'Q_d = ' + k1 + ' × ' + F(Qm, 3), Qd, 'L/s', 2),
        P('Caudal de bombeo', 'Q_b = Q_d × 24 ÷ t_b', 'Q_b = ' + F(Qd, 3) + ' × 24 ÷ ' + hb, Qb, 'L/s', 2)] };
  } });
  add({ id: 'b05-especifico', c: 'b05', tema: 'Prueba de bombeo', t: 'Abatimiento y caudal específico', dif: 1, gen: function (r) {
    var Ne = r.n(20, 120, 0.5), s = r.n(3, 40, 0.5), Qb = r.n(3, 40, 0.5), Nd = Ne + s, q = Qb / s;
    return { enun: 'En la prueba de bombeo de un pozo, el nivel estático está a ' + F(Ne) + ' m y el nivel dinámico estabilizado a ' + F(Nd) + ' m bombeando ' + F(Qb) + ' L/s. Calcule el abatimiento y el caudal específico.',
      datos: [['NE', Ne, 'm'], ['ND', Nd, 'm'], ['Q', Qb, 'L/s']],
      vars: { NE: ['Nivel estático', 'm'], ND: ['Nivel dinámico', 'm'], s: ['Abatimiento', 'm'], Q: ['Caudal de prueba', 'L/s'], q: ['Caudal específico', 'L/s/m'] },
      res: [{ s: 's', v: s, u: 'm', d: 2 }, { s: 'q', v: q, u: 'L/s/m', d: 3 }],
      pasos: [P('Abatimiento', 's = ND − NE', 's = ' + F(Nd) + ' − ' + F(Ne), s, 'm', 2), P('Caudal específico', 'q = Q ÷ s', 'q = ' + F(Qb) + ' ÷ ' + F(s), q, 'L/s/m', 3)] };
  } });
  add({ id: 'b05-cdt', c: 'b05', tema: 'Bombas', t: 'Carga dinámica total de una bomba sumergible', dif: 2, gen: function (r) {
    var Nd = r.n(30, 150, 1), ht = r.n(5, 40, 1), hf = r.n(2, 15, 0.5), hl = 0.1 * hf, Pr = r.n(0, 20, 1), H = Nd + ht + hf + hl + Pr;
    return { enun: 'Una bomba sumergible eleva agua desde un nivel dinámico de ' + F(Nd) + ' m hasta un tanque elevado ' + F(ht) + ' m sobre el brocal. Las pérdidas por fricción en columna y línea son ' + F(hf) + ' m; las pérdidas menores se estiman en 10 % de la fricción y se requieren ' + F(Pr) + ' m de presión residual. Calcule la carga dinámica total.',
      datos: [['ND', Nd, 'm'], ['h_t', ht, 'm'], ['h_f', hf, 'm'], ['h_p', Pr, 'm']],
      vars: { ND: ['Nivel dinámico', 'm'], h_t: ['Altura del tanque sobre el brocal', 'm'], h_f: ['Pérdidas por fricción', 'm'], h_m: ['Pérdidas menores (10 % de h_f)', 'm'], h_p: ['Presión residual', 'm'], CDT: ['Carga dinámica total', 'm'] },
      res: [{ s: 'CDT', v: H, u: 'm', d: 2 }],
      pasos: [P('Pérdidas menores', 'h_m = 0.10 × h_f', 'h_m = 0.10 × ' + F(hf), hl, 'm', 2), P('Carga dinámica total', 'CDT = ND + h_t + h_f + h_m + h_p', 'CDT = ' + F(Nd) + ' + ' + F(ht) + ' + ' + F(hf) + ' + ' + F(hl, 2) + ' + ' + F(Pr), H, 'm', 2)] };
  } });
  add({ id: 'b05-hp', c: 'b05', tema: 'Bombas', t: 'Potencia de la bomba en HP', dif: 1, gen: function (r) {
    var Qb = r.n(2, 40, 0.5), H = r.n(40, 250, 1), e = r.n(0.6, 0.78, 0.01), HP = Qb * H / (76 * e), com = [1, 1.5, 2, 3, 5, 7.5, 10, 15, 20, 25, 30, 40, 50, 60, 75, 100, 125, 150, 200, 250].find(function (x) { return x >= HP; }) || 300;
    return { enun: 'Un pozo debe entregar ' + F(Qb) + ' L/s con carga dinámica total de ' + F(H) + ' m. La eficiencia del conjunto bomba-motor es ' + F(e, 2) + '. Calcule la potencia requerida en HP y el motor comercial.',
      datos: [['Q', Qb, 'L/s'], ['CDT', H, 'm'], ['η', e, '', 2]],
      vars: { Q: ['Caudal de bombeo', 'L/s'], CDT: ['Carga dinámica total', 'm'], 'η': ['Eficiencia bomba-motor', ''], HP: ['Potencia requerida', 'HP'] },
      res: [{ s: 'HP', v: HP, u: 'HP', d: 2 }, { s: 'HP_c', n: 'Motor comercial', v: com, u: 'HP', d: 1, tol: 0 }],
      pasos: [P('Potencia (76 kgf·m/s = 1 HP)', 'HP = Q × CDT ÷ (76 × η)', 'HP = ' + F(Qb) + ' × ' + F(H) + ' ÷ (76 × ' + F(e, 2) + ')', HP, 'HP', 2), { t: 'Motor comercial', txt: 'Primer tamaño ≥ ' + F(HP, 2) + ' HP → ' + com + ' HP' }] };
  } });
  add({ id: 'b05-tanque', c: 'b05', tema: 'Almacenamiento', t: 'Volumen de tanque de regulación', dif: 1, gen: function (r) {
    var Qd = r.n(3, 30, 0.5), pct = r.pick([25, 30, 35, 40]), V = Qd * 86.4 * pct / 100;
    return { enun: 'El caudal de día máximo de un sistema es ' + F(Qd) + ' L/s. El tanque de regulación se diseña con el ' + pct + ' % del volumen diario. Calcule el volumen diario y el volumen del tanque.',
      datos: [['Q_d', Qd, 'L/s'], ['%V', pct, '%', 0]],
      vars: { Q_d: ['Caudal de día máximo', 'L/s'], V_d: ['Volumen diario', 'm³'], '%V': ['Porcentaje de regulación', '%'], V_t: ['Volumen del tanque', 'm³'] },
      res: [{ s: 'V_d', v: Qd * 86.4, u: 'm³', d: 1 }, { s: 'V_t', v: V, u: 'm³', d: 1 }],
      pasos: [P('Volumen diario', 'V_d = Q_d × 86.4', 'V_d = ' + F(Qd) + ' × 86.4', Qd * 86.4, 'm³', 1), P('Volumen del tanque', 'V_t = V_d × %V ÷ 100', 'V_t = ' + F(Qd * 86.4, 2) + ' × ' + pct + ' ÷ 100', V, 'm³', 1)] };
  } });
  add({ id: 'b05-columna', c: 'b05', tema: 'Bombas', t: 'Velocidad en la tubería de columna', dif: 1, gen: function (r) {
    var Qb = r.n(3, 35, 0.5), D = r.pick([2, 2.5, 3, 4, 6]), A = Math.PI * Math.pow(D * 0.0254, 2) / 4, v = Qb / 1000 / A;
    return { enun: 'Se bombean ' + F(Qb) + ' L/s por una columna de ' + D + '" de diámetro interno. Calcule la velocidad del agua. Criterio: entre 0.6 y 2.5 m/s.',
      datos: [['Q', Qb, 'L/s'], ['D', D, 'pulg']],
      vars: { Q: ['Caudal', 'L/s'], D: ['Diámetro interno', 'pulg'], A: ['Área interna', 'm²'], v: ['Velocidad', 'm/s'] },
      res: [{ s: 'v', v: v, u: 'm/s', d: 2 }, { s: 'v', n: '¿Cumple el rango 0.6–2.5 m/s?', op: ['Cumple', 'No cumple'], v: v >= 0.6 && v <= 2.5 ? 0 : 1 }],
      pasos: [P('Área', 'A = π × (D × 0.0254)² ÷ 4', 'A = π × (' + D + ' × 0.0254)² ÷ 4', A, 'm²', 5), P('Velocidad', 'v = (Q ÷ 1000) ÷ A', 'v = ' + F(Qb / 1000, 4) + ' ÷ ' + F(A, 5), v, 'm/s', 2), { t: 'Criterio', txt: F(v, 2) + ' m/s → ' + (v >= 0.6 && v <= 2.5 ? 'cumple' : 'no cumple'), ok: v >= 0.6 && v <= 2.5 }] };
  } });

  /* =================== LIBRO 6 · Variadores, tableros y PLC =================== */
  add({ id: 'b06-sincrona', c: 'b06', tema: 'Motores y variadores', t: 'Velocidad síncrona y deslizamiento', dif: 1, gen: function (r) {
    var p = r.pick([2, 4, 6]), f = r.pick([60, 50, 45, 40]), ns = 120 * f / p, s = r.n(1.5, 4, 0.1), n = ns * (1 - s / 100);
    return { enun: 'Un motor de inducción de ' + p + ' polos es alimentado por un variador a ' + f + ' Hz y su deslizamiento a plena carga es ' + F(s) + ' %. Calcule la velocidad síncrona y la velocidad real del eje.',
      datos: [['f', f, 'Hz', 0], ['p', p, 'polos', 0], ['s', s, '%']],
      vars: { f: ['Frecuencia de salida del variador', 'Hz'], p: ['Número de polos', ''], n_s: ['Velocidad síncrona', 'rpm'], s: ['Deslizamiento', '%'], n: ['Velocidad del eje', 'rpm'] },
      res: [{ s: 'n_s', v: ns, u: 'rpm', d: 0 }, { s: 'n', v: n, u: 'rpm', d: 0 }],
      pasos: [P('Velocidad síncrona', 'n_s = 120 × f ÷ p', 'n_s = 120 × ' + f + ' ÷ ' + p, ns, 'rpm', 0), P('Velocidad real', 'n = n_s × (1 − s ÷ 100)', 'n = ' + F(ns) + ' × (1 − ' + F(s) + ' ÷ 100)', n, 'rpm', 0)] };
  } });
  add({ id: 'b06-afinidad', c: 'b06', tema: 'Ahorro con variador', t: 'Leyes de afinidad: caudal, carga y potencia', dif: 2, gen: function (r) {
    var Q1 = r.n(10, 60, 1), H1 = r.n(30, 120, 1), P1 = r.n(7.5, 75, 0.5), f1 = 60, f2 = r.n(40, 55, 1), k = f2 / f1, Q2 = Q1 * k, H2 = H1 * k * k, P2 = P1 * k * k * k, Ah = (P1 - P2) / P1 * 100;
    return { enun: 'Una bomba a 60 Hz entrega ' + Q1 + ' L/s a ' + H1 + ' m consumiendo ' + F(P1) + ' kW. Con el variador se baja a ' + f2 + ' Hz. Usando las leyes de afinidad, calcule el nuevo caudal, la nueva carga, la nueva potencia y el ahorro porcentual.',
      datos: [['Q₁', Q1, 'L/s'], ['H₁', H1, 'm'], ['P₁', P1, 'kW'], ['f₁', f1, 'Hz', 0], ['f₂', f2, 'Hz', 0]],
      vars: { 'f₁': ['Frecuencia original', 'Hz'], 'f₂': ['Frecuencia nueva', 'Hz'], 'Q₁': ['Caudal original', 'L/s'], 'Q₂': ['Caudal nuevo', 'L/s'], 'H₁': ['Carga original', 'm'], 'H₂': ['Carga nueva', 'm'], 'P₁': ['Potencia original', 'kW'], 'P₂': ['Potencia nueva', 'kW'], A: ['Ahorro de potencia', '%'] },
      res: [{ s: 'Q₂', v: Q2, u: 'L/s', d: 2 }, { s: 'H₂', v: H2, u: 'm', d: 2 }, { s: 'P₂', v: P2, u: 'kW', d: 2 }, { s: 'A', v: Ah, u: '%', d: 1 }],
      pasos: [P('Caudal', 'Q₂ = Q₁ × (f₂ ÷ f₁)', 'Q₂ = ' + Q1 + ' × (' + f2 + ' ÷ 60)', Q2, 'L/s', 2), P('Carga', 'H₂ = H₁ × (f₂ ÷ f₁)²', 'H₂ = ' + H1 + ' × (' + f2 + ' ÷ 60)²', H2, 'm', 2),
        P('Potencia', 'P₂ = P₁ × (f₂ ÷ f₁)³', 'P₂ = ' + F(P1) + ' × (' + f2 + ' ÷ 60)³', P2, 'kW', 2), P('Ahorro', 'A = (P₁ − P₂) ÷ P₁ × 100', 'A = (' + F(P1) + ' − ' + F(P2, 3) + ') ÷ ' + F(P1) + ' × 100', Ah, '%', 1)] };
  } });
  add({ id: 'b06-4a20', c: 'b06', tema: 'PLC e instrumentación', t: 'Escalado de una señal de 4-20 mA', dif: 1, gen: function (r) {
    var Mx = r.pick([6, 10, 16, 25]), I = r.n(4.5, 19.5, 0.1), Pv = (I - 4) / 16 * Mx, SP = r.n(Mx * 0.3, Mx * 0.8, 0.5), Isp = 4 + 16 * SP / Mx;
    return { enun: 'Un transductor de presión de 0 a ' + Mx + ' bar entrega 4-20 mA al PLC. Calcule la presión cuando la señal es ' + F(I) + ' mA y la corriente que corresponde a un punto de ajuste de ' + F(SP) + ' bar.',
      datos: [['P_máx', Mx, 'bar', 0], ['I', I, 'mA'], ['SP', SP, 'bar']],
      vars: { I: ['Señal medida', 'mA'], 'P_máx': ['Rango máximo del transductor', 'bar'], P: ['Presión medida', 'bar'], SP: ['Punto de ajuste', 'bar'], I_SP: ['Corriente del punto de ajuste', 'mA'] },
      res: [{ s: 'P', v: Pv, u: 'bar', d: 2 }, { s: 'I_SP', v: Isp, u: 'mA', d: 2 }],
      pasos: [P('Presión medida', 'P = (I − 4) ÷ 16 × P_máx', 'P = (' + F(I) + ' − 4) ÷ 16 × ' + Mx, Pv, 'bar', 2), P('Corriente del punto de ajuste', 'I_SP = 4 + 16 × SP ÷ P_máx', 'I_SP = 4 + 16 × ' + F(SP) + ' ÷ ' + Mx, Isp, 'mA', 2)] };
  } });
  add({ id: 'b06-raw', c: 'b06', tema: 'PLC e instrumentación', t: 'Escalado de un valor analógico crudo (0-27 648)', dif: 2, gen: function (r) {
    var Lo = r.pick([0, 0, -10]), Hi = r.pick([5, 8, 100, 150]), raw = r.i(2000, 27000), V = Lo + raw / 27648 * (Hi - Lo);
    return { enun: 'Una tarjeta analógica de un PLC entrega valores de 0 a 27 648 para una señal de nivel calibrada de ' + Lo + ' a ' + Hi + ' unidades de ingeniería (m o %). Si el valor crudo leído es ' + F(raw) + ', calcule el valor escalado (instrucción NORM_X / SCALE_X).',
      datos: [['raw', raw, 'cuentas', 0], ['L_o', Lo, ''], ['L_h', Hi, '']],
      vars: { raw: ['Valor crudo leído', 'cuentas'], L_o: ['Límite inferior de ingeniería', ''], L_h: ['Límite superior de ingeniería', ''], N: ['Valor normalizado', '0-1'], V: ['Valor escalado', 'unidades de ingeniería'] },
      res: [{ s: 'N', v: raw / 27648, u: '', d: 4 }, { s: 'V', v: V, u: '', d: 2 }],
      pasos: [P('Normalizar', 'N = raw ÷ 27,648', 'N = ' + F(raw) + ' ÷ 27,648', raw / 27648, '', 4), P('Escalar', 'V = L_o + N × (L_h − L_o)', 'V = ' + Lo + ' + ' + F(raw / 27648, 4) + ' × (' + Hi + ' − ' + Lo + ')', V, '', 2)] };
  } });
  add({ id: 'b06-frecuencia', c: 'b06', tema: 'Ahorro con variador', t: 'Frecuencia para un caudal requerido', dif: 1, gen: function (r) {
    var Q1 = r.n(10, 50, 1), Q2 = r.n(Q1 * 0.6, Q1 * 0.95, 0.5), f2 = 60 * Q2 / Q1;
    return { enun: 'Una bomba entrega ' + Q1 + ' L/s a 60 Hz. Se requieren ' + F(Q2) + ' L/s. Calcule la frecuencia a programar en el variador (sistema sin carga estática dominante).',
      datos: [['Q₁', Q1, 'L/s'], ['Q₂', Q2, 'L/s'], ['f₁', 60, 'Hz', 0]],
      vars: { 'Q₁': ['Caudal a 60 Hz', 'L/s'], 'Q₂': ['Caudal requerido', 'L/s'], 'f₁': ['Frecuencia nominal', 'Hz'], 'f₂': ['Frecuencia a programar', 'Hz'] },
      res: [{ s: 'f₂', v: f2, u: 'Hz', d: 2 }],
      pasos: [P('Ley de afinidad del caudal', 'f₂ = f₁ × Q₂ ÷ Q₁', 'f₂ = 60 × ' + F(Q2) + ' ÷ ' + Q1, f2, 'Hz', 2)] };
  } });
  add({ id: 'b06-vfd', c: 'b06', tema: 'Motores y variadores', t: 'Selección de la corriente del variador', dif: 1, gen: function (r) {
    var In = r.n(10, 180, 0.5), k = r.pick([1.1, 1.15, 1.2]), Iv = In * k, std = [12, 17, 23, 31, 38, 46, 61, 72, 90, 110, 150, 180, 210, 260].find(function (x) { return x >= Iv; }) || 300;
    return { enun: 'Un motor de bomba tiene corriente nominal de placa de ' + F(In) + ' A. Por altitud y temperatura de la caseta se aplica un factor de ' + k + '. Calcule la corriente mínima del variador y elija el tamaño comercial (12, 17, 23, 31, 38, 46, 61, 72, 90, 110, 150, 180, 210, 260 A).',
      datos: [['I_n', In, 'A'], ['k', k, '']],
      vars: { I_n: ['Corriente nominal del motor', 'A'], k: ['Factor de sobredimensionamiento', ''], I_v: ['Corriente mínima del variador', 'A'] },
      res: [{ s: 'I_v', v: Iv, u: 'A', d: 1 }, { s: 'I_c', n: 'Variador comercial', v: std, u: 'A', d: 0, tol: 0 }],
      pasos: [P('Corriente mínima', 'I_v = k × I_n', 'I_v = ' + k + ' × ' + F(In), Iv, 'A', 1), { t: 'Selección', txt: 'Primer tamaño ≥ ' + F(Iv, 1) + ' A → ' + std + ' A' }] };
  } });

  /* =================== LIBRO 7 · Mantenimiento industrial =================== */
  add({ id: 'b07-disp', c: 'b07', tema: 'Indicadores', t: 'MTBF, MTTR y disponibilidad', dif: 1, gen: function (r) {
    var T = r.n(400, 720, 10), nf = r.i(2, 12), tr = r.n(4, 60, 0.5), TO = T - tr, MTBF = TO / nf, MTTR = tr / nf, A = MTBF / (MTBF + MTTR) * 100;
    return { enun: 'Un compresor estuvo programado ' + F(T) + ' h en el mes; tuvo ' + nf + ' fallas que sumaron ' + F(tr) + ' h de reparación. Calcule el MTBF, el MTTR y la disponibilidad. Criterio de clase mundial: ≥ 95 %.',
      datos: [['T', T, 'h'], ['n_f', nf, 'fallas', 0], ['t_r', tr, 'h']],
      vars: { T: ['Tiempo programado', 'h'], n_f: ['Número de fallas', ''], t_r: ['Tiempo total de reparación', 'h'], MTBF: ['Tiempo medio entre fallas', 'h'], MTTR: ['Tiempo medio de reparación', 'h'], D: ['Disponibilidad', '%'] },
      res: [{ s: 'MTBF', v: MTBF, u: 'h', d: 2 }, { s: 'MTTR', v: MTTR, u: 'h', d: 2 }, { s: 'D', v: A, u: '%', d: 2 }, { s: 'D', n: '¿Cumple el criterio de 95 %?', op: ['Cumple', 'No cumple'], v: A >= 95 ? 0 : 1 }],
      pasos: [P('MTBF', 'MTBF = (T − t_r) ÷ n_f', 'MTBF = (' + F(T) + ' − ' + F(tr) + ') ÷ ' + nf, MTBF, 'h', 2), P('MTTR', 'MTTR = t_r ÷ n_f', 'MTTR = ' + F(tr) + ' ÷ ' + nf, MTTR, 'h', 2),
        P('Disponibilidad', 'D = MTBF ÷ (MTBF + MTTR) × 100', 'D = ' + F(MTBF, 3) + ' ÷ (' + F(MTBF, 3) + ' + ' + F(MTTR, 3) + ') × 100', A, '%', 2), { t: 'Criterio', txt: F(A, 2) + ' % → ' + (A >= 95 ? 'cumple' : 'no cumple'), ok: A >= 95 }] };
  } });
  add({ id: 'b07-exp', c: 'b07', tema: 'Confiabilidad', t: 'Confiabilidad con distribución exponencial', dif: 1, gen: function (r) {
    var MTBF = r.n(300, 3000, 50), t = r.n(50, 800, 10), lam = 1 / MTBF, R = Math.exp(-t / MTBF) * 100;
    return { enun: 'Una bomba tiene MTBF de ' + F(MTBF) + ' h con tasa de falla constante. Calcule la tasa de falla y la probabilidad de que opere sin fallar ' + F(t) + ' h.',
      datos: [['MTBF', MTBF, 'h'], ['t', t, 'h']],
      vars: { MTBF: ['Tiempo medio entre fallas', 'h'], 'λ': ['Tasa de falla', 'fallas/h'], t: ['Tiempo de misión', 'h'], 'R(t)': ['Confiabilidad', '%'] },
      res: [{ s: 'λ', v: lam, u: 'fallas/h', d: 6 }, { s: 'R(t)', v: R, u: '%', d: 2 }],
      pasos: [P('Tasa de falla', 'λ = 1 ÷ MTBF', 'λ = 1 ÷ ' + F(MTBF), lam, 'fallas/h', 6), P('Confiabilidad', 'R(t) = e^(−λ × t) × 100', 'R(t) = e^(−' + F(lam, 6) + ' × ' + F(t) + ') × 100', R, '%', 2)] };
  } });
  add({ id: 'b07-weibull', c: 'b07', tema: 'Confiabilidad', t: 'Confiabilidad de Weibull', dif: 2, gen: function (r) {
    var b = r.n(1.2, 3.5, 0.1), eta = r.n(1000, 8000, 100), t = r.n(200, 3000, 50), R = Math.exp(-Math.pow(t / eta, b)) * 100;
    return { enun: 'Los rodamientos de un ventilador siguen una distribución de Weibull con β = ' + F(b) + ' y η = ' + F(eta) + ' h. Calcule la confiabilidad a ' + F(t) + ' h y la probabilidad de falla.',
      datos: [['β', b, ''], ['η', eta, 'h'], ['t', t, 'h']],
      vars: { 'β': ['Parámetro de forma', ''], 'η': ['Vida característica', 'h'], t: ['Tiempo de operación', 'h'], 'R(t)': ['Confiabilidad', '%'], 'F(t)': ['Probabilidad de falla', '%'] },
      res: [{ s: 'R(t)', v: R, u: '%', d: 2 }, { s: 'F(t)', v: 100 - R, u: '%', d: 2 }],
      pasos: [P('Confiabilidad', 'R(t) = e^(−(t ÷ η)^β) × 100', 'R(t) = e^(−(' + F(t) + ' ÷ ' + F(eta) + ')^' + F(b) + ') × 100', R, '%', 2), P('Probabilidad de falla', 'F(t) = 100 − R(t)', 'F(t) = 100 − ' + F(R, 3), 100 - R, '%', 2)] };
  } });
  add({ id: 'b07-serie', c: 'b07', tema: 'Confiabilidad', t: 'Confiabilidad de un sistema serie-paralelo', dif: 2, gen: function (r) {
    var R1 = r.n(0.9, 0.99, 0.01), R2 = r.n(0.8, 0.95, 0.01), R3 = r.n(0.9, 0.99, 0.01), Rp = 1 - (1 - R2) * (1 - R2), Rs = R1 * Rp * R3;
    return { enun: 'Una línea de bombeo tiene un tablero (R₁ = ' + F(R1, 2) + '), dos bombas iguales en paralelo (cada una R₂ = ' + F(R2, 2) + ') y una válvula de control (R₃ = ' + F(R3, 2) + ') en serie. Calcule la confiabilidad del par de bombas y la del sistema.',
      datos: [['R₁', R1, '', 2], ['R₂', R2, '', 2], ['R₃', R3, '', 2]],
      vars: { 'R₁': ['Confiabilidad del tablero', ''], 'R₂': ['Confiabilidad de cada bomba', ''], 'R₃': ['Confiabilidad de la válvula', ''], R_p: ['Confiabilidad de las bombas en paralelo', ''], R_s: ['Confiabilidad del sistema', ''] },
      res: [{ s: 'R_p', v: Rp, u: '', d: 4 }, { s: 'R_s', v: Rs, u: '', d: 4 }],
      pasos: [P('Paralelo', 'R_p = 1 − (1 − R₂)²', 'R_p = 1 − (1 − ' + F(R2, 2) + ')²', Rp, '', 4), P('Serie', 'R_s = R₁ × R_p × R₃', 'R_s = ' + F(R1, 2) + ' × ' + F(Rp, 4) + ' × ' + F(R3, 2), Rs, '', 4)] };
  } });
  add({ id: 'b07-backlog', c: 'b07', tema: 'Gestión del mantenimiento', t: 'Backlog en semanas', dif: 1, gen: function (r) {
    var H = r.n(200, 1500, 10), Nt = r.i(3, 15), h = r.pick([40, 44, 48]), u = r.n(0.7, 0.9, 0.05), B = H / (Nt * h * u);
    return { enun: 'El departamento de mantenimiento tiene ' + F(H) + ' horas de órdenes pendientes. Cuenta con ' + Nt + ' técnicos de ' + h + ' h/semana con ' + F(u * 100) + ' % de tiempo productivo. Calcule el backlog. Criterio: entre 2 y 4 semanas.',
      datos: [['H_p', H, 'h'], ['N_t', Nt, 'técnicos', 0], ['h', h, 'h/semana', 0], ['u', u, '', 2]],
      vars: { H_p: ['Horas de trabajo pendientes', 'h'], N_t: ['Número de técnicos', ''], h: ['Horas por semana', 'h'], u: ['Fracción de tiempo productivo', ''], B: ['Backlog', 'semanas'] },
      res: [{ s: 'B', v: B, u: 'semanas', d: 2 }, { s: 'B', n: '¿Está en el rango de 2 a 4 semanas?', op: ['Cumple', 'No cumple'], v: B >= 2 && B <= 4 ? 0 : 1 }],
      pasos: [P('Backlog', 'B = H_p ÷ (N_t × h × u)', 'B = ' + F(H) + ' ÷ (' + Nt + ' × ' + h + ' × ' + F(u, 2) + ')', B, 'semanas', 2), { t: 'Criterio', txt: F(B, 2) + ' semanas → ' + (B >= 2 && B <= 4 ? 'cumple' : 'no cumple'), ok: B >= 2 && B <= 4 }] };
  } });
  add({ id: 'b07-costo', c: 'b07', tema: 'Gestión del mantenimiento', t: 'Costo de mantenimiento contra valor de reposición', dif: 1, gen: function (r) {
    var VR = r.n(2e6, 40e6, 1e5), CM = r.n(VR * 0.015, VR * 0.06, 1000), pct = CM / VR * 100;
    return { enun: 'El costo anual de mantenimiento de una planta fue ' + Q(CM) + ' y el valor de reposición de sus activos es ' + Q(VR) + '. Calcule el indicador CMRP. Criterio de referencia: ≤ 3 %.',
      datos: [['C_M', CM, 'Q', 2], ['V_R', VR, 'Q', 2]],
      vars: { C_M: ['Costo anual de mantenimiento', 'Q'], V_R: ['Valor de reposición de los activos', 'Q'], CMRP: ['Costo de mantenimiento / valor de reposición', '%'] },
      res: [{ s: 'CMRP', v: pct, u: '%', d: 2 }, { s: 'CMRP', n: '¿Cumple el criterio de 3 %?', op: ['Cumple', 'No cumple'], v: pct <= 3 ? 0 : 1 }],
      pasos: [P('Indicador', 'CMRP = C_M ÷ V_R × 100', 'CMRP = ' + F(CM, 2) + ' ÷ ' + F(VR, 2) + ' × 100', pct, '%', 2), { t: 'Criterio', txt: F(pct, 2) + ' % → ' + (pct <= 3 ? 'cumple' : 'no cumple'), ok: pct <= 3 }] };
  } });
})();
