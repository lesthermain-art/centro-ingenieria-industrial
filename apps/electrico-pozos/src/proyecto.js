/* Orquestador: calcula un proyecto completo y arma el resumen. */
(function (root) {
  'use strict';
  var EP = root.EP;
  /** Proyecto nuevo vacío (entradas vacías: el usuario escribe sus datos). */
  EP.nuevoProyecto = function (tipo) {
    return { id: EP.uid(), tipo: tipo, creado: new Date().toISOString(), mod: new Date().toISOString(), datos: {}, cargas: [], precios: {}, notas: '' };
  };
  /** Llena los datos con los valores guía (para ver un ejemplo o empezar de una base). */
  EP.llenarGuia = function (proy, soloVacios) {
    var campos = EP.camposDe(proy.tipo);
    Object.keys(campos).forEach(function (id) {
      var c = campos[id];
      if (soloVacios && proy.datos[id] !== undefined && proy.datos[id] !== '') return;
      if (c.t === 'txt' && c.opt) return;   // cliente, lugar, responsable: los escribe el usuario
      var g = EP.guia(c, proy.tipo);
      proy.datos[id] = c.t === 'num' ? String(g) : g;
    });
    if (proy.tipo === 'ele' && !proy.cargas.length) {
      proy.cargas = [
        { nom: 'Compresor de aire', tipo: 'Motor', pot: '25', up: 'hp', cant: '1', fas: EP.FASES[0], fp: '0.85', L: '45', can: EP.CANAL[2], codos: '2' },
        { nom: 'Banda transportadora', tipo: 'Motor', pot: '7.5', up: 'hp', cant: '1', fas: EP.FASES[0], fp: '0.85', L: '60', can: EP.CANAL[2], codos: '2' },
        { nom: 'Iluminación LED de la nave', tipo: 'Iluminación', pot: '6', up: 'kW', cant: '1', fas: EP.FASES[2], fp: '0.95', L: '50', can: EP.CANAL[0], codos: '4' },
        { nom: 'Tomacorrientes de taller', tipo: 'Tomacorrientes', pot: '4', up: 'kW', cant: '1', fas: EP.FASES[2], fp: '0.9', L: '35', can: EP.CANAL[0], codos: '3' }];
      proy.datos.Lesc = '80'; proy.datos.cHor = '2'; proy.datos.cVer = '2'; proy.datos.tees = '1';
    }
    return proy;
  };
  EP.calcular = function (proy) {
    var rd = EP.lector(proy), tipo = proy.tipo, P = null, secs = [], VF = null;
    if (tipo !== 'ele') { var rp = EP.calcPozo(rd, tipo); P = rp.P; secs = secs.concat(rp.secs); }
    var re = EP.calcElectrico(rd, tipo, P, proy.cargas);
    if (tipo !== 'ele') { var rv = EP.calcVfd(rd, tipo, P); VF = rv.V; secs = secs.concat(rv.secs); }
    secs = secs.concat(re.secs);
    var items = EP.cuantificar(tipo, rd, P, re.E, VF), pres = EP.presupuesto(items, proy.precios, rd);
    var completo = rd.faltan.length === 0;
    var chk = [];
    secs.forEach(function (s) { s.checks.forEach(function (c) { chk.push(c); }); });
    var cuenta = { CUMPLE: 0, REVISAR: 0, 'NO CUMPLE': 0, NOTA: 0 };
    chk.forEach(function (c) { var k = c.estado.indexOf('NO') === 0 ? 'NO CUMPLE' : c.estado; if (cuenta[k] !== undefined) cuenta[k]++; });
    return { secs: secs, items: items, pres: pres, P: P, E: re.E, VF: VF, faltan: rd.faltan, avisos: rd.avisos, usados: rd.usados, completo: completo, cuenta: cuenta, rd: rd };
  };
})(typeof window !== 'undefined' ? window : globalThis);
