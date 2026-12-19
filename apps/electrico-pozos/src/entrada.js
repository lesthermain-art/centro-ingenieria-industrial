/* Lectura de los datos del proyecto: valores, valores por omisión y lista de datos faltantes. */
(function (root) {
  'use strict';
  var EP = root.EP;

  /** Guías distintas para el pozo artesanal (placeholders y «usar valores guía»). */
  EP.GUIA_ART = { red: EP.REDES[3].t, Lt: 40, Lh: 10, eb: 55, em: 75, hb: 6, tar: 1.9, nck: 1, ncc: 1, nvc: 1, nmd: 0, n90: 2, n45: 2, nte: 0, nvl: 1, nsal: 1,
    nombre: 'Pozo artesanal (ejemplo)', arrq: EP.ARRANQUES[0], canP: EP.CANAL[3] };
  EP.DFLT_ART = { nck: 1, ncc: 1, nvc: 1, nmd: 0, n90: 2, n45: 2, nte: 0, nvl: 1, nsal: 1 };
  EP.GUIA_ELE = { nombre: 'Nave industrial (ejemplo)', hb: 10, dm: 26, Lt: 30, FD: 0.8 };

  /** Mapa id → definición de campo, válido para un tipo de proyecto. */
  EP.camposDe = function (tipo) {
    var m = {};
    EP.GRUPOS.forEach(function (g) {
      if (g.mod.indexOf(tipo) < 0) return;
      g.campos.forEach(function (c) { if (!c.mod || c.mod.indexOf(tipo) >= 0) m[c.id] = c; });
    });
    return m;
  };

  /** Opciones de un campo de selección (algunas vienen de la fuente de datos). */
  EP.opciones = function (c) { return c.ops || (c.opsFuente ? EP.FUENTE[c.opsFuente] : []); };

  /** Valor guía de un campo según el tipo de proyecto. */
  EP.guia = function (c, tipo) {
    if (tipo === 'art' && EP.GUIA_ART[c.id] !== undefined) return EP.GUIA_ART[c.id];
    if (tipo === 'ele' && EP.GUIA_ELE[c.id] !== undefined) return EP.GUIA_ELE[c.id];
    return c.g;
  };

  /**
   * Crea un lector de datos. lee(id) devuelve el número (o el índice 0-based de una selección),
   * aplica el valor por omisión de los campos opcionales y anota los faltantes y los fuera de rango.
   */
  EP.lector = function (proy) {
    var tipo = proy.tipo, campos = EP.camposDe(tipo), d = proy.datos || {};
    var faltan = [], usados = {}, avisos = [];
    function vacio(x) { return x === undefined || x === null || x === ''; }
    function lee(id) {
      var c = campos[id];
      if (!c) return NaN;
      var x = d[id];
      if (c.t === 'sel') {
        var ops = EP.opciones(c);
        var v = vacio(x) ? (c.opt ? c.dflt : undefined) : x;
        var i = ops.indexOf(v);
        if (i < 0) { if (!c.opt) marcaFalta(c); return c.opt ? Math.max(0, ops.indexOf(c.dflt)) : NaN; }
        if (vacio(x) && c.opt) usados[id] = c.dflt;
        return i;
      }
      if (c.t === 'txt') return vacio(x) ? (c.opt ? '' : (marcaFalta(c), '')) : String(x);
      var n = vacio(x) ? NaN : Number(String(x).replace(',', '.'));
      if (!EP.ok(n)) {
        if (c.opt) {
          var df = (tipo === 'art' && EP.DFLT_ART[id] !== undefined) ? EP.DFLT_ART[id] : c.dflt;
          usados[id] = df; return df;
        }
        marcaFalta(c); return NaN;
      }
      if ((c.min !== undefined && n < c.min) || (c.max !== undefined && n > c.max)) {
        avisos.push({ id: id, l: c.l, msg: 'Fuera del rango recomendado (' + (c.min !== undefined ? c.min : '…') + ' a ' + (c.max !== undefined ? c.max : '…') + ' ' + c.u + ')' });
      }
      return n;
    }
    function marcaFalta(c) { if (!faltan.some(function (f) { return f.id === c.id; })) faltan.push({ id: c.id, l: c.l, u: c.u }); }
    function texto(id) { var c = campos[id]; if (!c) return ''; var i = lee(id); return c.t === 'sel' ? (EP.opciones(c)[i] || '') : i; }
    return { lee: lee, texto: texto, faltan: faltan, usados: usados, avisos: avisos, campos: campos };
  };
})(typeof window !== 'undefined' ? window : globalThis);
