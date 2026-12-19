/* Interfaz de la app: rutas por #, proyectos guardados, pantallas de datos, resultados, materiales,
   informe, herramientas rápidas y biblioteca. Sin librerías; funciona abierta como archivo (file://). */
(function (root) {
  'use strict';
  var EP = root.EP, d = document;
  var $ = function (id) { return d.getElementById(id); };
  var esc = function (s) { return String(s === undefined || s === null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); };
  var IMG = function (k) { return (EP.IMG && (EP.IMG[k] || EP.IMG.portada)) || ''; };
  var EN_CLAUDE = !!(root.claude && root.claude.use);
  var LS = 'ep.proyectos.v1';
  var S = { proys: [], db: null, col: '', dl: null, G: [], ult: null, t: {} };

  /* ------------------------------------------------------------------ iconos */
  var ICO = {
    casa: '<path d="M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    carp: '<path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    llave: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.2L3 17.8V21h3.2l6.3-6.3a4 4 0 0 0 5.2-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
    libro: '<path d="M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-6a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h7z"/>',
    atras: '<path d="M15 5 8 12l7 7"/>',
    lupa: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    mas: '<path d="M12 5v14M5 12h14"/>',
    menu: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
    flecha: '<path d="m9 6 6 6-6 6"/>',
    bajar: '<path d="M12 4v11m-5-5 5 5 5-5M5 20h14"/>',
    subir: '<path d="M12 20V9m-5 5 5-5 5 5M5 4h14"/>',
    hoja: '<path d="M6 3h9l4 4v14H6z"/><path d="M9 12h7M9 16h7M9 8h3"/>',
    imp: '<path d="M7 9V3h10v6M7 18H4v-7h16v7h-3M7 14h10v7H7z"/>',
    bote: '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/>',
    copia: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
    varita: '<path d="M4 20 15 9m2-5v3m3 1h-3m-1-3 2 2M8 4v2M7 5h2"/>'
  };
  function ico(k, w) { return '<svg viewBox="0 0 24 24" width="' + (w || 24) + '" height="' + (w || 24) + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICO[k] + '</svg>'; }

  /* ------------------------------------------------------------------ almacenamiento */
  function lsGet(k, x) { try { var v = root.localStorage.getItem(k); return v ? JSON.parse(v) : x; } catch (e) { return x; } }
  function lsSet(k, v) { try { root.localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function limpio(p) { return JSON.parse(JSON.stringify(p)); }
  function guardar(p, sinFecha) {
    if (!sinFecha) p.mod = new Date().toISOString();
    lsSet(LS, S.proys);
    if (S.db) {
      clearTimeout(S.t['db' + p.id]);
      S.t['db' + p.id] = setTimeout(function () { S.db.doc(S.col + '/' + p.id).set(limpio(p)).catch(function () { }); }, 700);
    }
  }
  function borrar(id) {
    S.proys = S.proys.filter(function (p) { return p.id !== id; });
    lsSet(LS, S.proys);
    if (S.db) S.db.doc(S.col + '/' + id).delete().catch(function () { });
  }
  function valido(p) { return p && typeof p === 'object' && typeof p.id === 'string' && /^[a-z0-9]+$/.test(p.id) && ['mec', 'art', 'ele'].indexOf(p.tipo) >= 0 && p.datos && typeof p.datos === 'object'; }
  function normaliza(p) { p.cargas = Array.isArray(p.cargas) ? p.cargas : []; p.precios = p.precios && typeof p.precios === 'object' ? p.precios : {}; p.mod = p.mod || p.creado || new Date().toISOString(); return p; }
  function porId(id) { for (var i = 0; i < S.proys.length; i++) if (S.proys[i].id === id) return S.proys[i]; return null; }
  function nube() {
    if (!EN_CLAUDE) return;
    root.claude.use('downloads').then(function (dl) { S.dl = dl || null; }).catch(function () { });
    Promise.all([root.claude.use('db'), root.claude.use('user')]).then(function (r) {
      var db = r[0], user = r[1];
      if (!db || !user) return null;
      return user.id().then(function (uid) {
        if (!uid) return;
        S.col = 'data/users/' + uid;
        return db.collection(S.col).get().then(function (snap) {
          S.db = db;
          var cambio = false;
          (snap.docs || []).forEach(function (s) {
            var x = s.data(); if (!valido(x)) return;
            x = normaliza(limpio(x));
            var l = porId(x.id);
            if (!l) { S.proys.push(x); cambio = true; }
            else if ((x.mod || '') > (l.mod || '')) { S.proys[S.proys.indexOf(l)] = x; cambio = true; }
          });
          S.proys.forEach(function (p) {
            var r2 = (snap.docs || []).filter(function (s) { return s.data().id === p.id; })[0];
            if (!r2 || (r2.data().mod || '') < (p.mod || '')) guardar(p, true);
          });
          if (cambio) { lsSet(LS, S.proys); var a = d.activeElement; if (!a || !/INPUT|SELECT|TEXTAREA/.test(a.tagName)) ruta(); }
          toast('Proyectos sincronizados en su cuenta');
        });
      });
    }).catch(function () { });
  }

  /* ------------------------------------------------------------------ utilidades de interfaz */
  function toast(t) { var e = $('toast'); e.textContent = t; e.className = 'on'; clearTimeout(S.t.toast); S.t.toast = setTimeout(function () { e.className = ''; }, 2600); }
  function dialogo(html, alAbrir) {
    var g = $('dlg'); g.innerHTML = '<div class="bx" role="dialog" aria-modal="true">' + html + '</div>'; g.setAttribute('open', '');
    var cerrar = function () { g.removeAttribute('open'); g.innerHTML = ''; };
    g.onclick = function (e) { if (e.target === g || e.target.closest('[data-cerrar]')) cerrar(); };
    if (alAbrir) alAbrir(g, cerrar);
    var f = g.querySelector('button,input,select'); if (f) f.focus();
    return cerrar;
  }
  function confirmar(titulo, texto, si, alSi) {
    dialogo('<h2>' + esc(titulo) + '</h2><p class="mu">' + esc(texto) + '</p><div class="bar"><button class="btn dan" id="dSi">' + esc(si) + '</button><button class="btn" data-cerrar>Cancelar</button></div>',
      function (g, cerrar) { $('dSi').onclick = function () { cerrar(); alSi(); }; });
  }
  function bajar(nombre, mime, data) {
    if (S.dl) {
      S.dl.save({ filename: nombre, data: data instanceof Uint8Array ? data : new Blob([data], { type: mime }) })
        .then(function () { toast('Archivo listo: ' + nombre); })
        .catch(function (e) { toast(e && e.code === 'declined' ? 'Descarga cancelada' : 'No se pudo descargar aquí; abra la app en un navegador'); });
      return;
    }
    if (EN_CLAUDE) { toast('Preparando la descarga…'); root.claude.use('downloads').then(function (dl) { if (dl) { S.dl = dl; bajar(nombre, mime, data); } else toast('Esta vista no permite descargas'); }); return; }
    var b = new Blob([data], { type: mime }), u = URL.createObjectURL(b), a = d.createElement('a');
    a.href = u; a.download = nombre; d.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(u); a.remove(); }, 5000);
    toast('Descargado: ' + nombre);
  }
  function nomArchivo(s) { return String(s || 'proyecto').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 60) || 'proyecto'; }
  function fecha(iso) { try { var x = new Date(iso); return x.toLocaleDateString('es-GT', { day: 'numeric', month: 'short', year: 'numeric' }) + ' ' + x.toLocaleTimeString('es-GT', { hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } }
  function hoy() { var x = new Date(); return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); }
  function fmtV(it) { return EP.ok(it.val) ? EP.fmt(it.val, Math.abs(it.val - Math.round(it.val)) < 1e-9 && Math.abs(it.val) >= 1 ? 0 : it.dec) : '—'; }
  function setTop(t, atras, extra) {
    $('top').innerHTML = (atras ? '<a class="ib" href="' + atras + '" aria-label="Regresar">' + ico('atras') + '</a>' : '<span class="mk" aria-hidden="true">EP</span>') +
      '<div class="tt">' + esc(t) + '</div>' + (extra || '');
    d.title = t + ' · Eléctrico, pozos y variadores';
  }
  function setTab(k) { Array.prototype.forEach.call(d.querySelectorAll('#tab a'), function (a) { if (a.dataset.k === k) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); }
  function tipoDe(t) { return EP.TIPOS_PROYECTO.filter(function (x) { return x.id === t; })[0] || EP.TIPOS_PROYECTO[0]; }
  var FOTO_TIPO = { mec: 'perforadora', art: 'pozo_excavado', ele: 'tablero_dist' };
  var DESC_TIPO = { mec: 'Hidráulica, bomba, cable, variador, PLC, acometida, transformador, materiales y presupuesto.', art: 'Excavación, anillos, brocal, bomba, cable, tablero, materiales y presupuesto.', ele: 'Cargas, circuitos, escalerilla, acometida, transformador, tierra y presupuesto.' };

  /* ------------------------------------------------------------------ campos de formulario */
  function campo(c, val, pref, tipo, estado) {
    var id = pref + c.id, g = EP.guia(c, tipo), html = '<div class="f' + (estado ? ' ' + estado.cls : '') + '" id="f-' + id + '"><label for="i-' + id + '">' + esc(c.l) + '</label><div class="in">';
    if (c.t === 'sel') {
      var ops = EP.opciones(c);
      html += '<select id="i-' + id + '" data-k="' + esc(c.id) + '"><option value="">Elija una opción…</option>' +
        ops.map(function (o) { return '<option' + (o === val ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select>';
    } else if (c.t === 'txt') {
      html += '<input id="i-' + id + '" data-k="' + esc(c.id) + '" type="text" autocomplete="off" value="' + esc(val) + '" placeholder="Ej. ' + esc(g) + '">';
    } else {
      html += '<input id="i-' + id + '" data-k="' + esc(c.id) + '" type="text" inputmode="decimal" autocomplete="off" enterkeyhint="next" value="' + esc(val) + '" placeholder="Guía: ' + esc(typeof g === 'number' ? EP.fmt(g, g % 1 ? (Math.abs(g) < 1 ? 3 : 2) : 0) : g) + '">' +
        (c.u && c.u !== '—' ? '<span class="un">' + esc(c.u) + '</span>' : '');
    }
    html += '</div>' + (c.n ? '<div class="nt">' + esc(c.n) + '</div>' : '');
    if (c.opt) html += '<div class="op">Opcional' + (c.dflt !== undefined && c.dflt !== '' ? ': si lo deja vacío se usa ' + esc(typeof c.dflt === 'number' ? EP.fmt(c.dflt, c.dflt % 1 ? 2 : 0) : c.dflt) + (c.u && c.u !== '—' && typeof c.dflt === 'number' ? ' ' + esc(c.u) : '') : '') + '</div>';
    html += '<div class="msg" id="m-' + id + '">' + (estado ? esc(estado.msg) : '') + '</div></div>';
    return html;
  }
  function vacio(x) { return x === undefined || x === null || x === ''; }

  /* ------------------------------------------------------------------ gráficas */
  function nice(a, b, n) {
    var r = (b - a) || 1, st = Math.pow(10, Math.floor(Math.log10(r / n))), m = r / n / st;
    st *= m < 1.5 ? 1 : m < 3 ? 2 : m < 7 ? 5 : 10;
    var t = []; for (var x = Math.ceil(a / st) * st; x <= b + st * 1e-9; x += st) t.push(+x.toFixed(10));
    return t;
  }
  function dibuja(box) {
    var g = S.G[+box.dataset.g]; if (!g) return;
    var W = Math.max(280, box.clientWidth), H = Math.round(Math.min(340, Math.max(220, W * 0.55)));
    var ml = 52, mr = 16, mt = 14, mb = 44, pw = W - ml - mr, ph = H - mt - mb;
    var N = g.ent ? Math.round(g.x1 - g.x0) : 80, xs = [], ys = [];
    for (var i = 0; i <= N; i++) { var x = g.x0 + (g.x1 - g.x0) * i / N, y = g.f(x); if (EP.ok(y)) { xs.push(x); ys.push(y); } }
    if (!ys.length) { box.innerHTML = ''; return; }
    var y0 = Math.min.apply(null, ys.concat(g.lim !== undefined ? [g.lim] : [])), y1 = Math.max.apply(null, ys.concat(g.lim !== undefined ? [g.lim] : [], EP.ok(g.py) ? [g.py] : []));
    y0 = Math.min(0, y0); y1 = y1 * 1.08 || 1;
    var X = function (v) { return ml + (v - g.x0) / ((g.x1 - g.x0) || 1) * pw; }, Y = function (v) { return mt + ph - (v - y0) / ((y1 - y0) || 1) * ph; };
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + esc(g.titulo) + '">';
    nice(y0, y1, 5).forEach(function (t) { s += '<line x1="' + ml + '" x2="' + (W - mr) + '" y1="' + Y(t) + '" y2="' + Y(t) + '" stroke="#2c2c31"/><text x="' + (ml - 6) + '" y="' + (Y(t) + 4) + '" fill="#b3ada1" font-size="12" text-anchor="end">' + esc(EP.fmt(t, Math.abs(t) < 10 && t % 1 ? 1 : 0)) + '</text>'; });
    nice(g.x0, g.x1, Math.max(3, Math.floor(pw / 70))).forEach(function (t) { s += '<text x="' + X(t) + '" y="' + (H - mb + 18) + '" fill="#b3ada1" font-size="12" text-anchor="middle">' + esc(EP.fmt(t, t % 1 ? 1 : 0)) + '</text>'; });
    s += '<line x1="' + ml + '" x2="' + (W - mr) + '" y1="' + Y(y0) + '" y2="' + Y(y0) + '" stroke="#5a5a60"/>';
    if (g.lim !== undefined && EP.ok(g.lim)) s += '<line x1="' + ml + '" x2="' + (W - mr) + '" y1="' + Y(g.lim) + '" y2="' + Y(g.lim) + '" stroke="#e5534b" stroke-dasharray="6 5"/><text x="' + (W - mr - 4) + '" y="' + (Y(g.lim) - 6) + '" fill="#ff9d97" font-size="12" text-anchor="end">' + esc(g.liml || 'Límite') + '</text>';
    var pts = xs.map(function (x, i) { return X(x).toFixed(1) + ',' + Y(ys[i]).toFixed(1); });
    s += '<polyline fill="none" stroke="#f0cd6e" stroke-width="2.6" stroke-linejoin="round" points="' + pts.join(' ') + '"/>';
    if (g.ent) xs.forEach(function (x, i) { s += '<circle cx="' + X(x) + '" cy="' + Y(ys[i]) + '" r="3" fill="#d9ae3f"/>'; });
    if (EP.ok(g.px) && EP.ok(g.py)) {
      var px = X(g.px), py = Y(g.py), izq = px > ml + pw * 0.6;
      s += '<circle cx="' + px + '" cy="' + py + '" r="6" fill="#d9ae3f" stroke="#111" stroke-width="2"/><text x="' + (izq ? px - 10 : px + 10) + '" y="' + (py - 10) + '" fill="#f3efe6" font-size="13" font-weight="700" text-anchor="' + (izq ? 'end' : 'start') + '">Punto de diseño (' + esc(EP.fmt(g.px, g.px % 1 ? 2 : 0)) + '; ' + esc(EP.fmt(g.py, 2)) + ')</text>';
    }
    s += '<text x="' + (ml + pw / 2) + '" y="' + (H - 6) + '" fill="#d9d3c6" font-size="12" text-anchor="middle">' + esc(g.xl) + '</text>';
    s += '<text x="12" y="' + (mt + ph / 2) + '" fill="#d9d3c6" font-size="12" text-anchor="middle" transform="rotate(-90 12 ' + (mt + ph / 2) + ')">' + esc(g.yl) + '</text></svg>';
    box.innerHTML = s;
  }
  var obsG = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(function (es) { es.forEach(function (e) { dibuja(e.target); }); }) : null;
  function activaGraficas(cont) { Array.prototype.forEach.call(cont.querySelectorAll('.gbox'), function (b) { if (obsG) obsG.observe(b); else dibuja(b); }); }

  /* ------------------------------------------------------------------ secciones de resultados */
  function itemHtml(it) {
    if (it.param) return '<div class="param"><div class="lb">' + esc(it.label) + '</div><div class="tv">' + esc(it.txt) + '</div></div>';
    var h = '<div class="r' + (it.big ? ' big' : '') + '"><div class="lb">' + esc(it.label) + '</div>';
    if (it.txt !== undefined) h += '<div class="tv">' + esc(it.txt) + '</div>';
    else h += '<div class="vl">' + esc(fmtV(it)) + (it.unit && it.unit !== '—' ? '<small>' + esc(it.unit) + '</small>' : '') + '</div>';
    if (it.f) h += '<div class="fx">' + esc(it.f) + '</div>';
    if (it.sust || (it.donde && it.donde.length)) {
      h += '<details class="pp"><summary>Paso a paso y significado de cada variable</summary>';
      if (it.sust) h += '<div class="fx">' + esc(it.sust) + '</div>';
      if (it.donde && it.donde.length) h += '<div class="sm mu" style="margin-top:8px">Donde:</div><ul class="dn">' + it.donde.map(function (v) {
        var x = typeof v.x === 'number' ? (EP.ok(v.x) ? EP.fmt(v.x, v.d !== undefined ? v.d : (v.x === 0 || (Math.abs(v.x) >= 1000 && v.x % 1 === 0) ? 0 : Math.abs(v.x) >= 100 ? 1 : Math.abs(v.x) >= 1 ? 2 : 4)) : '—') : String(v.x);
        return '<li><span class="s">' + esc(v.s) + '</span><span>' + esc(v.n) + '</span><span class="x">' + esc(x) + (v.u && v.u !== '—' ? ' ' + esc(v.u) : '') + '</span></li>';
      }).join('') + '</ul>';
      h += '</details>';
    }
    return h + '</div>';
  }
  var CLS = { CUMPLE: 'ok', REVISAR: 'rv', NOTA: 'nt' };
  function clsEst(e) { return e.indexOf('NO') === 0 ? 'no' : (CLS[e] || 'nt'); }
  function chkHtml(c) {
    return '<div class="ck"><span class="pill p-' + clsEst(c.estado) + '">' + esc(c.estado) + '</span><div class="tx"><div>' + esc(c.label) + '</div>' +
      (c.criterio ? '<div class="cr">Criterio: ' + esc(c.criterio) + '</div>' : '') + (c.accion && c.estado !== 'CUMPLE' ? '<div class="ac">Qué hacer: ' + esc(c.accion) + '</div>' : '') + '</div></div>';
  }
  function secHtml(s, i) {
    var h = '<section class="sec" id="s-' + esc(s.id) + '"><header>' + (s.img ? '<img src="' + IMG(s.img) + '" alt="" loading="lazy">' : '') + '<h3>' + esc(s.titulo) + '</h3></header>';
    h += s.items.map(itemHtml).join('');
    if (s.graf) { S.G.push(s.graf); h += '<div class="graf"><div class="gt">' + esc(s.graf.titulo) + '</div><div class="gbox" data-g="' + (S.G.length - 1) + '"></div></div>'; }
    h += s.checks.map(chkHtml).join('');
    h += s.notas.map(function (n) { return '<div class="nota">' + esc(n) + '</div>'; }).join('');
    return h + '</section>';
  }

  /* ------------------------------------------------------------------ búsqueda */
  var EXTRA = [
    { id: 'P-mec', a: 'Proyecto', t: 'Proyecto completo de pozo mecánico', go: '#nuevo-mec', kw: 'pozo mecanico perforado perforacion profundo cuantificar materiales presupuesto bomba sumergible equipo completo diseno ademe rejilla grava cuanto cuesta un pozo', para: 'Datos una sola vez: hidráulica, bomba, cable, variador, PLC, acometida, transformador, materiales y presupuesto.' },
    { id: 'P-art', a: 'Proyecto', t: 'Proyecto completo de pozo artesanal', go: '#nuevo-art', kw: 'pozo artesanal excavado a mano anillos brocal losa cuantificar materiales presupuesto bomba pequeña noria', para: 'Excavación, anillos, brocal, bomba, cable, tablero, materiales y presupuesto.' },
    { id: 'P-ele', a: 'Proyecto', t: 'Proyecto de instalación eléctrica industrial', go: '#nuevo-ele', kw: 'instalacion electrica nave industrial planta acometida transformador tablero circuitos escalerilla bandeja canalizacion tuberia emt pvc cuantificar materiales presupuesto cargas motores', para: 'Cargas, circuitos derivados, escalerilla, acometida, transformador, tierra y presupuesto.' },
    { id: 'B-par', a: 'Biblioteca', t: 'Parámetros del variador por marca (programador exprés)', go: '#bib-param', kw: 'parametros variador programar programacion powtran ket plus invt siemens danfoss schneider weg yaskawa fuji abb shihlin pid presion constante dormir', para: 'Escoja marca, hp, red y trabajo: la app le da cada parámetro con su valor.' },
    { id: 'B-man', a: 'Biblioteca', t: 'Manuales de variadores y guías de parámetros', go: '#bib-man', kw: 'manual manuales variador pdf catalogo guia franklin aim subdrive', para: 'Manuales oficiales por marca y las guías definitivas de parámetros.' },
    { id: 'B-tab', a: 'Biblioteca', t: 'Tablas NEC: conductores, interruptores y tubería', go: '#bib-tablas', kw: 'tabla ampacidad conductores nec calibre awg kcmil breaker interruptor tuberia emt pvc resistencia', para: 'Ampacidad, resistencia y reactancia, interruptores comerciales y tubos.' },
    { id: 'B-eq', a: 'Biblioteca', t: 'Equipo eléctrico por potencia de motor', go: '#bib-equipos', kw: 'tabla equipos por potencia corriente motor sumergible breaker arrancador nema generador kva hp', para: 'Corriente, interruptor, arrancador NEMA, kVA y generador de 0.5 a 300 hp.' },
    { id: 'B-glo', a: 'Biblioteca', t: 'Glosario de marcas de variadores', go: '#bib-glos', kw: 'glosario marcas modelos variadores series bombeo', para: 'Series para bombeo y funciones propias de cada marca.' }
  ];
  function resultadosBusqueda(q) {
    if (!q.trim()) return '';
    var r = EP.buscar(q, EXTRA).slice(0, 8);
    if (!r.length) return '<div class="card"><b>No encontré una herramienta con esas palabras.</b><p class="mu sm">Pruebe con otras: «caída de tensión», «calibre del cable», «transformador», «variador», «golpe de ariete», «pozo», «tierra».</p></div>';
    return '<div class="lst">' + r.map(function (x) {
      var h = x.h, go = h.go || '#h-' + h.id, area = h.a === undefined ? '' : (typeof h.a === 'number' ? EP.AREAS_H[h.a] : h.a);
      return '<a class="it" href="' + go + '"><div class="tx"><span class="tag">' + esc(area) + '</span><b>' + esc(h.t) + '</b><span class="mu sm">' + esc(h.para) + '</span></div><span class="ar">' + ico('flecha') + '</span></a>';
    }).join('') + '</div>';
  }

  /* ------------------------------------------------------------------ vistas */
  var EJ = ['se me cae la tensión', 'qué cable le pongo al motor', 'cuántas varillas de tierra', 'golpe de ariete', 'multa por factor de potencia', 'qué variador compro', 'parámetros del variador', 'cuánto cuesta un pozo'];
  function vInicio() {
    setTop('Eléctrico, pozos y variadores'); setTab('inicio');
    var rec = S.proys.slice().sort(function (a, b) { return (b.mod || '').localeCompare(a.mod || ''); }).slice(0, 3);
    $('main').innerHTML =
      '<div class="hero"><img src="' + IMG('portada') + '" alt=""><div class="in"><h1>¿Qué problema resolvemos hoy?</h1><p class="mu" style="color:#e9dcc0">Escríbalo con sus palabras o empiece un proyecto: la app pide los datos, calcula, explica cada fórmula paso a paso y cuantifica los materiales.</p>' +
      '<label class="qbox">' + ico('lupa') + '<input id="q" type="search" enterkeyhint="search" autocomplete="off" placeholder="Ej. «qué calibre de cable para 25 hp a 150 m»" aria-label="Escriba su problema"></label></div></div>' +
      '<div id="qr"></div><div class="chips" id="ej">' + EJ.map(function (e) { return '<button class="chip" data-q="' + esc(e) + '">' + esc(e) + '</button>'; }).join('') + '</div>' +
      '<h2 style="margin-top:18px">Nuevo proyecto</h2><p class="mu sm">Dé los datos una vez: todo se calcula y se cuantifica solo.</p><div class="grid">' +
      EP.TIPOS_PROYECTO.map(function (t) { return '<a class="tipo" href="#nuevo-' + t.id + '"><img src="' + IMG(FOTO_TIPO[t.id]) + '" alt="" loading="lazy"><span>' + esc(t.t) + '<small>' + esc(DESC_TIPO[t.id]) + '</small></span></a>'; }).join('') + '</div>' +
      (rec.length ? '<div class="row" style="margin-top:22px"><h2>Proyectos recientes</h2><span class="sp"></span><a href="#proyectos" class="au sm">Ver todos</a></div><div class="lst" style="margin-top:10px">' + rec.map(itemProy).join('') + '</div>' : '') +
      '<h2 style="margin-top:22px">Herramientas rápidas</h2><div class="grid" style="margin-top:10px">' + EP.AREAS_H.map(function (a, i) {
        var n = EP.HERR.filter(function (h) { return h.a === i; }).length;
        return '<a class="it" href="#herr" data-area="' + i + '"><div class="tx"><b>' + esc(a) + '</b><span class="mu sm">' + n + ' herramientas</span></div><span class="ar">' + ico('flecha') + '</span></a>';
      }).join('') + '<a class="it" href="#bib"><div class="tx"><b>Biblioteca</b><span class="mu sm">Manuales, parámetros por marca y tablas</span></div><span class="ar">' + ico('flecha') + '</span></a></div>';
    var q = $('q');
    q.value = S.q || '';
    var corre = function () { S.q = q.value; $('qr').innerHTML = resultadosBusqueda(q.value); };
    q.addEventListener('input', corre); corre();
    $('ej').addEventListener('click', function (e) { var b = e.target.closest('[data-q]'); if (b) { q.value = b.dataset.q; corre(); } });
    Array.prototype.forEach.call(d.querySelectorAll('[data-area]'), function (a) { a.addEventListener('click', function () { S.area = +a.dataset.area; }); });
  }
  function resumenProy(p) {
    try { var r = EP.calcular(p); return r.completo ? 'Completo · Q ' + EP.fmt(r.pres.total, 0) : 'Faltan ' + r.faltan.length + ' datos'; } catch (e) { return 'Revise los datos'; }
  }
  function itemProy(p) {
    var n = p.datos.nombre || 'Proyecto sin nombre';
    return '<a class="it" href="#p-' + p.id + '-' + (resumenProy(p).indexOf('Completo') === 0 ? 'res' : 'datos') + '"><img src="' + IMG(FOTO_TIPO[p.tipo]) + '" alt=""><div class="tx"><b>' + esc(n) + '</b><span class="mu sm">' + esc(tipoDe(p.tipo).t) + '</span><br><span class="sm au">' + esc(resumenProy(p)) + '</span> <span class="xs mu">· ' + esc(fecha(p.mod)) + '</span></div><span class="ar">' + ico('flecha') + '</span></a>';
  }
  function vProyectos() {
    setTop('Mis proyectos'); setTab('proyectos');
    var L = S.proys.slice().sort(function (a, b) { return (b.mod || '').localeCompare(a.mod || ''); });
    $('main').innerHTML = '<div class="bar"><button class="btn pri" id="bN">' + ico('mas', 20) + 'Nuevo proyecto</button><button class="btn" id="bI">' + ico('subir', 20) + 'Abrir respaldo</button>' +
      (L.length ? '<button class="btn" id="bE">' + ico('bajar', 20) + 'Respaldar todos</button>' : '') + '<input type="file" id="fI" accept=".json,application/json" hidden></div>' +
      (L.length ? '<div class="lst">' + L.map(itemProy).join('') + '</div>' :
        '<div class="empty"><img src="' + IMG('cabezal_foto') + '" alt=""><h2>Aún no hay proyectos</h2><p>Cree el primero: un pozo mecánico, un pozo artesanal o una instalación eléctrica.</p></div>') +
      '<p class="mu xs" style="margin-top:16px">' + (EN_CLAUDE ? 'Los proyectos se guardan en su cuenta y en este dispositivo.' : 'Los proyectos se guardan en este navegador. Use «Respaldar todos» para llevarlos a otro equipo o guardarlos aparte.') + '</p>';
    $('bN').onclick = elegirTipo;
    $('bI').onclick = function () { $('fI').click(); };
    $('fI').onchange = importar;
    if ($('bE')) $('bE').onclick = function () { bajar('Respaldo_proyectos_' + hoy() + '.json', 'application/json', JSON.stringify({ app: 'electrico-pozos', v: 1, proyectos: S.proys }, null, 1)); };
  }
  function elegirTipo() {
    dialogo('<h2>¿Qué proyecto va a calcular?</h2><div class="lst" style="margin-top:12px">' + EP.TIPOS_PROYECTO.map(function (t) {
      return '<a class="it" href="#nuevo-' + t.id + '" data-cerrar><img src="' + IMG(FOTO_TIPO[t.id]) + '" alt=""><div class="tx"><b>' + esc(t.t) + '</b><span class="mu sm">' + esc(DESC_TIPO[t.id]) + '</span></div></a>';
    }).join('') + '</div><div class="bar"><button class="btn" data-cerrar>Cancelar</button></div>');
  }
  function importar(e) {
    var f = e.target.files && e.target.files[0]; if (!f) return;
    var rd = new FileReader();
    rd.onload = function () {
      try {
        var j = JSON.parse(rd.result), L = Array.isArray(j) ? j : (j.proyectos || (j.id ? [j] : [])), n = 0;
        L.forEach(function (p) { if (!valido(p)) return; p = normaliza(p); var l = porId(p.id); if (l) S.proys[S.proys.indexOf(l)] = p; else S.proys.push(p); guardar(p, true); n++; });
        lsSet(LS, S.proys); toast(n ? n + ' proyecto(s) abiertos' : 'El archivo no tiene proyectos de esta app'); ruta();
      } catch (er) { toast('No se pudo leer el archivo'); }
    };
    rd.readAsText(f);
  }
  function nuevo(tipo) {
    var p = EP.nuevoProyecto(tipo); S.proys.push(p); guardar(p);
    location.replace('#p-' + p.id + '-datos');
  }

  /* ------------------------------------------------------------------ proyecto */
  function vProy(id, tab) {
    var p = porId(id);
    if (!p) { setTop('Proyecto', '#proyectos'); $('main').innerHTML = '<div class="empty"><h2>No encontré ese proyecto</h2><p>Puede que esté en otro dispositivo. Ábralo con «Abrir respaldo».</p><a class="btn pri" href="#proyectos">Ir a mis proyectos</a></div>'; return; }
    setTab('proyectos');
    setTop(p.datos.nombre || 'Proyecto sin nombre', '#proyectos', '<button class="ib" id="bM" aria-label="Más acciones">' + ico('menu') + '</button>');
    $('bM').onclick = function () { menuProy(p); };
    var R; try { R = EP.calcular(p); } catch (e) { R = null; }
    var segs = [['datos', 'Datos'], ['res', 'Resultados'], ['mat', 'Materiales'], ['inf', 'Informe']];
    var h = '<div class="ph"><img src="' + IMG(FOTO_TIPO[p.tipo]) + '" alt=""><div><div class="mu sm">' + esc(tipoDe(p.tipo).t) + '</div><h3>' + esc(p.datos.nombre || 'Proyecto sin nombre') + '</h3></div></div>' +
      '<nav class="seg" aria-label="Partes del proyecto">' + segs.map(function (s) { return '<a href="#p-' + p.id + '-' + s[0] + '"' + (s[0] === tab ? ' aria-current="page"' : '') + '>' + s[1] + '</a>'; }).join('') + '</nav><div id="pc"></div>';
    $('main').innerHTML = h;
    S.G = [];
    if (!R) { $('pc').innerHTML = '<div class="falta-box">No se pudo calcular con estos datos. Revise que los valores sean coherentes.</div>'; if (tab !== 'datos') return; }
    if (tab === 'datos') vDatos(p, R); else if (tab === 'res') vRes(p, R); else if (tab === 'mat') vMat(p, R); else vInf(p, R);
  }
  function menuProy(p) {
    dialogo('<h2>' + esc(p.datos.nombre || 'Proyecto') + '</h2><div class="lst" style="margin-top:12px">' +
      '<button class="it" id="aX">' + ico('hoja') + '<div class="tx"><b>Descargar Excel</b><span class="mu sm">Datos, resultados con fórmulas y materiales con presupuesto</span></div></button>' +
      '<button class="it" id="aJ">' + ico('bajar') + '<div class="tx"><b>Respaldar este proyecto</b><span class="mu sm">Archivo .json para abrirlo en otro equipo</span></div></button>' +
      '<button class="it" id="aD">' + ico('copia') + '<div class="tx"><b>Duplicar</b><span class="mu sm">Copia para probar otra alternativa</span></div></button>' +
      '<button class="it" id="aB" style="color:#ffb4ae">' + ico('bote') + '<div class="tx"><b>Eliminar proyecto</b></div></button></div><div class="bar"><button class="btn" data-cerrar>Cerrar</button></div>',
      function (g, cerrar) {
        $('aX').onclick = function () { cerrar(); excel(p); };
        $('aJ').onclick = function () { cerrar(); bajar(nomArchivo(p.datos.nombre) + '.json', 'application/json', JSON.stringify({ app: 'electrico-pozos', v: 1, proyectos: [p] }, null, 1)); };
        $('aD').onclick = function () { cerrar(); var c = limpio(p); c.id = EP.uid(); c.creado = new Date().toISOString(); c.datos.nombre = (p.datos.nombre || 'Proyecto') + ' (copia)'; S.proys.push(c); guardar(c); location.hash = '#p-' + c.id + '-datos'; toast('Proyecto duplicado'); };
        $('aB').onclick = function () { cerrar(); confirmar('¿Eliminar el proyecto?', 'Se borra «' + (p.datos.nombre || 'Proyecto') + '» de este dispositivo' + (S.db ? ' y de su cuenta' : '') + '. Si quiere conservarlo, respáldelo antes.', 'Eliminar', function () { borrar(p.id); location.hash = '#proyectos'; toast('Proyecto eliminado'); }); };
      });
  }

  /* ---- datos */
  function estadoCampos(R) {
    var m = {};
    if (!R) return m;
    R.faltan.forEach(function (f) { m[f.id] = { cls: 'falta', msg: 'Falta este dato para calcular.' }; });
    R.avisos.forEach(function (a) { if (!m[a.id]) m[a.id] = { cls: 'aviso', msg: a.msg }; });
    return m;
  }
  function vDatos(p, R) {
    var tipo = p.tipo, est = estadoCampos(R), faltan = R ? R.faltan.length : 0;
    var h = '<div class="card" id="estado">' + estadoHtml(p, R) + '</div>' +
      '<div class="bar"><button class="btn" id="bG">' + ico('varita', 20) + 'Usar valores guía en los vacíos</button><button class="btn dan" id="bL">Vaciar datos</button></div>';
    EP.GRUPOS.forEach(function (g, gi) {
      if (g.mod.indexOf(tipo) < 0) return;
      var cs = g.campos.filter(function (c) { return !c.mod || c.mod.indexOf(tipo) >= 0; });
      if (!cs.length) return;
      var llenos = cs.filter(function (c) { return !vacio(p.datos[c.id]); }).length, hayF = cs.some(function (c) { return est[c.id]; });
      h += '<details class="gr" id="g-' + g.id + '"' + (gi === 0 || hayF && faltan <= 12 ? ' open' : '') + '><summary><img src="' + IMG(g.img) + '" alt="" loading="lazy"><div class="tx"><b>' + esc(g.t) + '</b><span class="cnt" id="c-' + g.id + '">' + llenos + ' de ' + cs.length + ' datos' + (hayF ? ' · faltan obligatorios' : '') + '</span></div><span class="chev">' + ico('flecha') + '</span></summary><div class="fs">' +
        cs.map(function (c) { return campo(c, p.datos[c.id], '', tipo, est[c.id]); }).join('') + '</div></details>';
    });
    h += '<details class="gr" id="g-cargas"' + (tipo === 'ele' ? ' open' : '') + '><summary><img src="' + IMG('motor_placa') + '" alt="" loading="lazy"><div class="tx"><b>' + (tipo === 'ele' ? 'Cargas y circuitos' : 'Otras cargas del sitio (opcional)') + '</b><span class="cnt">' + p.cargas.length + ' cargas</span></div><span class="chev">' + ico('flecha') + '</span></summary><div style="padding:0 14px 14px"><p class="mu sm">Cada carga lleva su circuito: conductor, protección, caída de tensión y canalización. Todas suman a la acometida y al transformador.</p><div id="cargas">' + cargasHtml(p) + '</div><button class="btn" id="bC">' + ico('mas', 20) + 'Agregar carga</button></div></details>';
    h += '<div class="bar"><a class="btn pri" href="#p-' + p.id + '-res">Ver resultados</a></div>';
    $('pc').innerHTML = h;
    $('bG').onclick = function () { EP.llenarGuia(p, true); guardar(p); ruta(); toast('Se llenaron los vacíos con valores guía: cámbielos por los de su obra'); };
    $('bL').onclick = function () { confirmar('¿Vaciar todos los datos?', 'Se borran los datos y las cargas de este proyecto. Los precios propios se conservan.', 'Vaciar', function () { p.datos = { nombre: p.datos.nombre }; p.cargas = []; guardar(p); ruta(); }); };
    $('bC').onclick = function () { p.cargas.push({}); guardar(p); $('cargas').innerHTML = cargasHtml(p); var u = $('cargas').lastElementChild; if (u) { u.scrollIntoView({ block: 'center' }); var i = u.querySelector('input'); if (i) i.focus(); } };
    var pc = $('pc');
    var al = function (e) {
      var t = e.target; if (!t.dataset || !t.dataset.k) return;
      var ci = t.closest('[data-c]');
      if (ci) { var j = +ci.dataset.c; p.cargas[j][t.dataset.k] = t.value; }
      else { p.datos[t.dataset.k] = t.value; if (t.dataset.k === 'nombre') { var tt = d.querySelector('#top .tt'); if (tt) tt.textContent = t.value || 'Proyecto sin nombre'; } }
      clearTimeout(S.t.g); S.t.g = setTimeout(function () { guardar(p); refrescaDatos(p); }, 350);
    };
    pc.addEventListener('input', al); pc.addEventListener('change', al);
    pc.addEventListener('click', function (e) {
      var b = e.target.closest('[data-borra]'); if (!b) return;
      var j = +b.dataset.borra; p.cargas.splice(j, 1); guardar(p); $('cargas').innerHTML = cargasHtml(p); refrescaDatos(p);
    });
    if (S.foco) { var f = $('i-' + S.foco); S.foco = null; if (f) { var g2 = f.closest('details'); if (g2) g2.open = true; setTimeout(function () { f.scrollIntoView({ block: 'center' }); f.focus(); }, 60); } }
  }
  function estadoHtml(p, R) {
    if (!R) return '<b>No se pudo calcular.</b>';
    var n = R.faltan.length;
    return n ? '<div class="res-h"><span class="dot d-no"></span><b>Faltan ' + n + ' dato' + (n > 1 ? 's' : '') + ' obligatorio' + (n > 1 ? 's' : '') + '</b></div><p class="mu sm">Están marcados en rojo. Escriba los de su obra o use los valores guía para ver un ejemplo completo.</p>'
      : '<div class="res-h"><span class="dot d-ok"></span><b>Datos completos</b><span class="sp"></span><a class="au" href="#p-' + p.id + '-res">Ver resultados</a></div><p class="mu sm">Presupuesto total: <b class="au">Q ' + esc(EP.fmt(R.pres.total, 2)) + '</b> · ' + R.cuenta.CUMPLE + ' cumple, ' + R.cuenta.REVISAR + ' revisar, ' + R.cuenta['NO CUMPLE'] + ' no cumple.</p>';
  }
  function refrescaDatos(p) {
    var R; try { R = EP.calcular(p); } catch (e) { R = null; }
    $('estado').innerHTML = estadoHtml(p, R);
    var est = estadoCampos(R);
    Array.prototype.forEach.call(d.querySelectorAll('#pc .f'), function (f) {
      var k = f.id.slice(2); if (k.indexOf('c') === 0 && /^c\d+-/.test(k)) return;
      var e = est[k]; f.className = 'f' + (e ? ' ' + e.cls : ''); var m = $('m-' + k); if (m) m.textContent = e ? e.msg : '';
    });
    EP.GRUPOS.forEach(function (g) {
      var c = $('c-' + g.id); if (!c) return;
      var cs = g.campos.filter(function (x) { return !x.mod || x.mod.indexOf(p.tipo) >= 0; });
      var ll = cs.filter(function (x) { return !vacio(p.datos[x.id]); }).length, hf = cs.some(function (x) { return est[x.id]; });
      c.textContent = ll + ' de ' + cs.length + ' datos' + (hf ? ' · faltan obligatorios' : '');
    });
  }
  function cargasHtml(p) {
    if (!p.cargas.length) return '<p class="mu sm">Sin cargas todavía.</p>';
    return p.cargas.map(function (c, j) {
      return '<div class="carga" data-c="' + j + '"><div class="hd"><b class="au">Carga ' + (j + 1) + '</b><span class="sp"></span><button class="btn dan" data-borra="' + j + '" aria-label="Quitar carga ' + (j + 1) + '">' + ico('bote', 18) + 'Quitar</button></div><div class="fs" style="padding:0">' +
        EP.CAMPOS_CARGA.map(function (f) { return campo(f, c[f.id], 'c' + j + '-', p.tipo); }).join('') + '</div></div>';
    }).join('');
  }

  /* ---- resultados */
  function kpis(R) {
    var L = [];
    R.secs.forEach(function (s) { s.items.forEach(function (it) { if (it.big && EP.ok(it.val)) L.push(it); }); });
    var h = '<div class="kpis">' + L.slice(0, 8).map(function (it) { return '<div class="kpi"><div class="v">' + esc(fmtV(it)) + (it.unit && it.unit !== '—' ? '<small>' + esc(it.unit) + '</small>' : '') + '</div><div class="l">' + esc(it.label) + '</div></div>'; }).join('');
    h += '<div class="kpi"><div class="v">Q ' + esc(EP.fmt(R.pres.total, 0)) + '</div><div class="l">Presupuesto total con IVA</div></div></div>';
    return h;
  }
  function vRes(p, R) {
    var c = R.cuenta, h = '';
    if (R.faltan.length) h += '<div class="falta-box"><b>Faltan ' + R.faltan.length + ' datos para completar el cálculo.</b><p class="sm mu">Toque uno para escribirlo:</p>' + R.faltan.map(function (f) { return '<button class="chip" data-ir="' + esc(f.id) + '">' + esc(f.l) + '</button>'; }).join('') + '</div>';
    h += kpis(R) + '<div class="sema"><span><i class="dot d-ok"></i>' + c.CUMPLE + ' cumple</span><span><i class="dot d-rv"></i>' + c.REVISAR + ' revisar</span><span><i class="dot d-no"></i>' + c['NO CUMPLE'] + ' no cumple</span></div>';
    var us = Object.keys(R.usados || {});
    if (us.length) h += '<p class="mu xs">Datos opcionales vacíos que tomaron su valor por omisión: ' + esc(us.map(function (k) { var cc = R.rd.campos[k]; return (cc ? cc.l : k) + ' = ' + R.usados[k] + (cc && cc.u && cc.u !== '—' && typeof R.usados[k] === 'number' ? ' ' + cc.u : ''); }).join(' · ')) + '.</p>';
    h += '<div class="scroll chips" style="flex-wrap:nowrap">' + R.secs.map(function (s) { return '<button class="chip" data-s="' + esc(s.id) + '" style="flex:none">' + esc(s.titulo.split(' · ')[0]) + '</button>'; }).join('') + '</div>';
    h += R.secs.map(secHtml).join('');
    $('pc').innerHTML = h; activaGraficas($('pc'));
    $('pc').addEventListener('click', function (e) {
      var b = e.target.closest('[data-ir]'); if (b) { S.foco = b.dataset.ir; location.hash = '#p-' + p.id + '-datos'; return; }
      var s = e.target.closest('[data-s]'); if (s) { var x = $('s-' + s.dataset.s); if (x) x.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    });
  }

  /* ---- materiales */
  function grupos(items) { var g = []; items.forEach(function (x) { if (g.indexOf(x.g) < 0) g.push(x.g); }); return g; }
  function vMat(p, R) {
    var pr = R.pres, h = '<div class="kpis"><div class="kpi"><div class="v">Q ' + esc(EP.fmt(pr.total, 0)) + '</div><div class="l">Total con IVA</div></div><div class="kpi"><div class="v" id="t-mat">Q ' + esc(EP.fmt(pr.mat, 0)) + '</div><div class="l">Materiales y equipo</div></div><div class="kpi"><div class="v">' + R.items.length + '</div><div class="l">Renglones</div></div></div>';
    h += '<p class="mu sm">Cantidades calculadas con los datos del proyecto. El precio unitario es una guía de referencia en quetzales; escriba su cotización encima y quedará en dorado. La mano de obra, los imprevistos y el IVA se ajustan en Datos.</p>';
    h += '<div class="bar"><button class="btn pri" id="bX">' + ico('hoja', 20) + 'Excel</button><button class="btn" id="bV">' + ico('bajar', 20) + 'CSV</button><button class="btn" id="bR">Restaurar precios guía</button></div>';
    h += '<div class="scroll"><table class="stack" id="tm"><thead><tr><th>Descripción</th><th class="n">Cantidad</th><th>Unidad</th><th class="n">Precio unitario (Q)</th><th class="n">Subtotal (Q)</th></tr></thead><tbody>';
    grupos(R.items).forEach(function (g) {
      h += '<tr class="gh"><td colspan="4">' + esc(g) + '</td><td class="n" id="gs-' + esc(nomArchivo(g)) + '">' + esc(EP.fmt(pr.grupos[g], 2)) + '</td></tr>';
      R.items.forEach(function (x, i) {
        if (x.g !== g) return;
        h += '<tr><td>' + esc(x.d) + '</td><td class="n">' + esc(EP.fmt(x.q, x.q % 1 ? 2 : 0)) + '</td><td>' + esc(x.u) + '</td><td class="n"><input class="pr' + (x.guia ? '' : ' own') + '" inputmode="decimal" data-key="' + esc(x.key) + '" value="' + esc(x.guia ? '' : p.precios[x.key]) + '" placeholder="' + esc(EP.fmt(x.pu, 2)) + '" aria-label="Precio unitario de ' + esc(x.d) + '"></td><td class="n" id="sb-' + i + '">' + esc(EP.fmt(x.sub, 2)) + '</td></tr>';
      });
    });
    h += '</tbody><tbody id="tt">' + totalesHtml(pr) + '</tbody></table></div>';
    $('pc').innerHTML = h;
    $('bX').onclick = function () { excel(p); };
    $('bV').onclick = function () { bajar(nomArchivo(p.datos.nombre) + '_materiales.csv', 'text/csv', csv(p, EP.calcular(p))); };
    $('bR').onclick = function () { confirmar('¿Restaurar precios guía?', 'Se borran los precios que escribió en este proyecto.', 'Restaurar', function () { p.precios = {}; guardar(p); ruta(); }); };
    $('tm').addEventListener('input', function (e) {
      var t = e.target; if (!t.dataset.key) return;
      var v = t.value.replace(',', '.');
      if (v === '' || !EP.ok(Number(v))) delete p.precios[t.dataset.key]; else p.precios[t.dataset.key] = v;
      t.classList.toggle('own', p.precios[t.dataset.key] !== undefined);
      Array.prototype.forEach.call(d.querySelectorAll('#tm input[data-key="' + t.dataset.key + '"]'), function (o) { if (o !== t) { o.value = t.value; o.classList.toggle('own', p.precios[t.dataset.key] !== undefined); } });
      clearTimeout(S.t.pr); S.t.pr = setTimeout(function () { guardar(p); }, 400);
      var R2 = EP.calcular(p), pr2 = R2.pres;
      R2.items.forEach(function (x, i) { var c = $('sb-' + i); if (c) c.textContent = EP.fmt(x.sub, 2); });
      grupos(R2.items).forEach(function (g) { var c = $('gs-' + nomArchivo(g)); if (c) c.textContent = EP.fmt(pr2.grupos[g], 2); });
      $('tt').innerHTML = totalesHtml(pr2); $('t-mat').textContent = 'Q ' + EP.fmt(pr2.mat, 0);
      var k1 = d.querySelector('.kpi .v'); if (k1) k1.textContent = 'Q ' + EP.fmt(pr2.total, 0);
    });
  }
  function totalesHtml(pr) {
    return [['Materiales y equipo', pr.mat], ['Mano de obra (' + EP.fmt(pr.pMo, 0) + ' % de lo eléctrico)', pr.mo], ['Imprevistos (' + EP.fmt(pr.pImp, 0) + ' %)', pr.imp], ['IVA (' + EP.fmt(pr.pIva, 0) + ' %)', pr.iva], ['Total del proyecto', pr.total]]
      .map(function (r, i) { return '<tr class="' + (i === 4 ? 'tot' : 'gh') + '"><td colspan="4">' + esc(r[0]) + '</td><td class="n">Q ' + esc(EP.fmt(r[1], 2)) + '</td></tr>'; }).join('');
  }
  function csv(p, R) {
    var q = function (s) { return '"' + String(s).replace(/"/g, '""') + '"'; };
    var L = [['Partida', 'Descripción', 'Cantidad', 'Unidad', 'Precio unitario Q', 'Subtotal Q', 'Precio'].map(q).join(';')];
    R.items.forEach(function (x) { L.push([q(x.g), q(x.d), String(x.q).replace('.', ','), q(x.u), x.pu.toFixed(2).replace('.', ','), x.sub.toFixed(2).replace('.', ','), q(x.guia ? 'guía' : 'propio')].join(';')); });
    L.push(''); L.push([q('Total con IVA'), '', '', '', '', R.pres.total.toFixed(2).replace('.', ',')].join(';'));
    return '﻿' + L.join('\r\n');
  }
  function excel(p) {
    var R = EP.calcular(p), n = p.datos.nombre || 'Proyecto';
    var H = function (t) { return { v: t, s: 1 }; };
    var datos = [[{ v: n, s: 2 }], [tipoDe(p.tipo).t + ' · generado ' + hoy()], [], [H('Grupo'), H('Dato'), H('Valor'), H('Unidad'), H('Nota')]];
    EP.GRUPOS.forEach(function (g) {
      if (g.mod.indexOf(p.tipo) < 0) return;
      g.campos.forEach(function (c) {
        if (c.mod && c.mod.indexOf(p.tipo) < 0) return;
        var v = p.datos[c.id], num = c.t === 'num' && !vacio(v) && EP.ok(Number(String(v).replace(',', '.')));
        datos.push([g.t, c.l, vacio(v) ? (R.usados[c.id] !== undefined ? R.usados[c.id] : '') : (num ? Number(String(v).replace(',', '.')) : v), c.u === '—' ? '' : c.u, vacio(v) && R.usados[c.id] !== undefined ? 'Vacío: se usó el valor por omisión' : '']);
      });
    });
    p.cargas.forEach(function (c, j) { EP.CAMPOS_CARGA.forEach(function (f) { if (!vacio(c[f.id])) datos.push(['Carga ' + (j + 1), f.l, f.t === 'num' && EP.ok(Number(c[f.id])) ? Number(c[f.id]) : c[f.id], f.u || '', '']); }); });
    var res = [[{ v: 'Resultados de ' + n, s: 2 }], [], [H('Sección'), H('Resultado'), H('Valor'), H('Unidad'), H('Fórmula'), H('Sustitución paso a paso'), H('Donde')]];
    R.secs.forEach(function (s) {
      s.items.forEach(function (it) {
        res.push([s.titulo, it.label, it.txt !== undefined ? it.txt : (EP.ok(it.val) ? +it.val.toFixed(Math.max(it.dec, 2)) : ''), it.txt !== undefined ? '' : (it.unit === '—' ? '' : it.unit), it.f || '', it.sust || '',
          (it.donde || []).map(function (v) { return v.s + ': ' + v.n + (v.u && v.u !== '—' ? ' (' + v.u + ')' : ''); }).join('; ')]);
      });
      s.checks.forEach(function (c) { res.push([s.titulo, 'Verificación: ' + c.label, c.estado, '', c.criterio, c.estado !== 'CUMPLE' ? c.accion : '', '']); });
      s.notas.forEach(function (t) { res.push([s.titulo, 'Nota', t, '', '', '', '']); });
    });
    var mat = [[{ v: 'Materiales y presupuesto de ' + n, s: 2 }], [], [H('Partida'), H('Descripción'), H('Cantidad'), H('Unidad'), H('Precio unitario (Q)'), H('Subtotal (Q)'), H('Precio')]];
    R.items.forEach(function (x) { mat.push([x.g, x.d, +x.q.toFixed(3), x.u, { v: +x.pu.toFixed(2), s: 3 }, { v: +x.sub.toFixed(2), s: 3 }, x.guia ? 'Guía de referencia' : 'Propio']); });
    var pr = R.pres; mat.push([]);
    [['Materiales y equipo', pr.mat], ['Mano de obra', pr.mo], ['Imprevistos', pr.imp], ['IVA', pr.iva], ['Total del proyecto', pr.total]].forEach(function (r) { mat.push(['', H(r[0]), '', '', '', { v: +r[1].toFixed(2), s: 3 }]); });
    var b = EP.xlsx([{ nombre: 'Datos', filas: datos, anchos: [30, 52, 22, 10, 34], fijas: 4 }, { nombre: 'Resultados', filas: res, anchos: [30, 44, 26, 10, 44, 52, 60], fijas: 3 }, { nombre: 'Materiales', filas: mat, anchos: [34, 60, 12, 8, 18, 18, 18], fijas: 3 }]);
    bajar(nomArchivo(n) + '.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', b);
  }

  /* ---- informe */
  function infHtml(p, R) {
    var n = p.datos.nombre || 'Proyecto', h = '<h1>' + esc(n) + '</h1><p>' + esc(tipoDe(p.tipo).t) + (p.datos.cliente ? ' · ' + esc(p.datos.cliente) : '') + (p.datos.lugar ? ' · ' + esc(p.datos.lugar) : '') + (p.datos.depto ? ', ' + esc(p.datos.depto) : '') + '<br>Fecha: ' + esc(hoy()) + (p.datos.resp ? ' · Responsable: ' + esc(p.datos.resp) : '') + '</p>';
    if (R.faltan.length) h += '<p><b>Faltan datos:</b> ' + esc(R.faltan.map(function (f) { return f.l; }).join(', ')) + '. Los resultados que dependen de ellos aparecen con «—».</p>';
    h += '<h2>Resumen</h2><table><tbody>';
    R.secs.forEach(function (s) { s.items.forEach(function (it) { if (it.big) h += '<tr><td>' + esc(it.label) + '</td><td class="n" style="white-space:normal"><b>' + (it.txt !== undefined ? esc(it.txt) : esc(fmtV(it)) + ' ' + esc(it.unit === '—' ? '' : it.unit)) + '</b></td></tr>'; }); });
    h += '<tr><td>Presupuesto total con IVA</td><td class="n"><b>Q ' + esc(EP.fmt(R.pres.total, 2)) + '</b></td></tr></tbody></table>';
    h += '<h2>Datos del proyecto</h2><table><tbody>';
    EP.GRUPOS.forEach(function (g) {
      if (g.mod.indexOf(p.tipo) < 0) return;
      g.campos.forEach(function (c) { if ((c.mod && c.mod.indexOf(p.tipo) < 0) || vacio(p.datos[c.id])) return; h += '<tr><td>' + esc(c.l) + '</td><td class="n">' + esc(p.datos[c.id]) + ' ' + esc(c.u === '—' ? '' : c.u) + '</td></tr>'; });
    });
    h += '</tbody></table>';
    if (p.cargas.length) h += '<h2>Cargas</h2><table><thead><tr><th>Carga</th><th>Tipo</th><th class="n">Potencia</th><th class="n">Distancia</th></tr></thead><tbody>' + p.cargas.map(function (c) { return '<tr><td>' + esc(c.nom) + '</td><td>' + esc(c.tipo) + '</td><td class="n">' + esc((c.cant || 1) + ' × ' + (c.pot || '') + ' ' + (c.up || '')) + '</td><td class="n">' + esc(c.L ? c.L + ' m' : '') + '</td></tr>'; }).join('') + '</tbody></table>';
    R.secs.forEach(function (s) {
      h += '<h2>' + esc(s.titulo) + '</h2><table><tbody>';
      s.items.forEach(function (it) {
        h += '<tr><td style="width:42%">' + esc(it.label) + (it.f ? '<div class="fx">' + esc(it.sust || it.f) + '</div>' : '') + '</td><td>' + (it.txt !== undefined ? esc(it.txt) : '<b>' + esc(fmtV(it)) + ' ' + esc(it.unit === '—' ? '' : it.unit) + '</b>') + '</td></tr>';
      });
      h += '</tbody></table>';
      if (s.checks.length) h += '<table><tbody>' + s.checks.map(function (c) { return '<tr><td style="width:110px"><span class="pill p-' + clsEst(c.estado) + '" style="padding:3px 8px;border-radius:99px;font-weight:800;font-size:11px">' + esc(c.estado) + '</span></td><td>' + esc(c.label) + '<br><small>Criterio: ' + esc(c.criterio) + '</small></td></tr>'; }).join('') + '</tbody></table>';
      s.notas.forEach(function (t) { h += '<p><small>' + esc(t) + '</small></p>'; });
    });
    h += '<h2>Materiales y presupuesto</h2><table><thead><tr><th>Descripción</th><th class="n">Cant.</th><th>Unidad</th><th class="n">P. unit. (Q)</th><th class="n">Subtotal (Q)</th></tr></thead><tbody>';
    grupos(R.items).forEach(function (g) {
      h += '<tr class="gh"><td colspan="4"><b>' + esc(g) + '</b></td><td class="n"><b>' + esc(EP.fmt(R.pres.grupos[g], 2)) + '</b></td></tr>';
      R.items.forEach(function (x) { if (x.g === g) h += '<tr><td>' + esc(x.d) + '</td><td class="n">' + esc(EP.fmt(x.q, x.q % 1 ? 2 : 0)) + '</td><td>' + esc(x.u) + '</td><td class="n">' + esc(EP.fmt(x.pu, 2)) + '</td><td class="n">' + esc(EP.fmt(x.sub, 2)) + '</td></tr>'; });
    });
    h += totalesHtml(R.pres).replace(/class="gh"/g, '') + '</tbody></table>';
    h += '<p><small>Cálculos según NEC (NFPA 70), normas técnicas de la CNEE (NTSD, NTDOID), Franklin Electric AIM, AWWA A100 y los Libros 3, 5 y 6 de la biblioteca. Los precios son guía de referencia; confírmelos con cotizaciones.</small></p>';
    return h;
  }
  function vInf(p, R) {
    $('pc').innerHTML = '<div class="bar np">' + (EN_CLAUDE ? '' : '<button class="btn pri" id="bP">' + ico('imp', 20) + 'Imprimir o guardar PDF</button>') +
      '<button class="btn' + (EN_CLAUDE ? ' pri' : '') + '" id="bH">' + ico('bajar', 20) + 'Descargar informe</button><button class="btn" id="bX">' + ico('hoja', 20) + 'Excel</button></div>' +
      (EN_CLAUDE ? '<p class="mu sm np">Descargue el informe y ábralo en el navegador para imprimirlo o guardarlo como PDF.</p>' : '') + '<div id="inf">' + infHtml(p, R) + '</div>';
    if ($('bP')) $('bP').onclick = function () { root.print(); };
    $('bX').onclick = function () { excel(p); };
    $('bH').onclick = function () {
      var css = 'body{font:14px/1.5 -apple-system,Segoe UI,Roboto,Arial,sans-serif;color:#111;max-width:900px;margin:24px auto;padding:0 16px}h1{font-size:26px}h2{font-size:18px;color:#7a5a10;border-bottom:2px solid #d4a937;padding-bottom:4px;margin-top:22px}table{border-collapse:collapse;width:100%;margin:6px 0}td,th{border-bottom:1px solid #ddd;padding:6px 8px;text-align:left;vertical-align:top}th{background:#f4ead0}.n{text-align:right;white-space:nowrap}.fx{font-family:Menlo,Consolas,monospace;font-size:12px;background:#faf6ea;border:1px solid #e2d3a6;border-radius:6px;padding:4px 6px;margin-top:4px}.p-ok{background:#3fb27f}.p-rv{background:#e3a72f}.p-no{background:#e5534b;color:#fff}.p-nt{background:#7aa7d9}.tot td{font-weight:800;border-top:2px solid #d4a937}';
      bajar('Informe_' + nomArchivo(p.datos.nombre) + '.html', 'text/html', '<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Informe ' + esc(p.datos.nombre || '') + '</title><style>' + css + '</style></head><body>' + infHtml(p, R) + '</body></html>');
    };
  }

  /* ------------------------------------------------------------------ herramientas */
  function vHerr() {
    setTop('Herramientas rápidas'); setTab('herr');
    var area = S.area === undefined ? -1 : S.area;
    $('main').innerHTML = '<p class="mu">Problemas sueltos del día a día: escriba los datos y obtenga el resultado con su fórmula y el paso a paso.</p>' +
      '<label class="qbox" style="margin-top:6px">' + ico('lupa') + '<input id="hq" type="search" autocomplete="off" placeholder="Buscar: «caída de tensión», «banco de capacitores»…" aria-label="Buscar herramienta"></label>' +
      '<div class="chips" id="ha"><button class="chip" data-a="-1" aria-pressed="' + (area < 0) + '">Todas</button>' + EP.AREAS_H.map(function (a, i) { return '<button class="chip" data-a="' + i + '" aria-pressed="' + (area === i) + '">' + esc(a) + '</button>'; }).join('') + '</div><div id="hl"></div>';
    var pinta = function () {
      var q = $('hq').value.trim(), L = q ? EP.buscar(q).map(function (x) { return x.h; }) : EP.HERR;
      if (area >= 0) L = L.filter(function (h) { return h.a === area; });
      $('hl').innerHTML = L.length ? '<div class="lst">' + L.map(function (h) { return '<a class="it" href="#h-' + h.id + '"><div class="tx"><span class="tag">' + esc(h.id) + '</span><b>' + esc(h.t) + '</b><span class="mu sm">' + esc(h.para) + '</span></div><span class="ar">' + ico('flecha') + '</span></a>'; }).join('') + '</div>' : '<p class="mu">Sin resultados con esas palabras.</p>';
    };
    $('hq').addEventListener('input', pinta);
    $('ha').addEventListener('click', function (e) { var b = e.target.closest('[data-a]'); if (!b) return; area = +b.dataset.a; S.area = area; Array.prototype.forEach.call($('ha').children, function (c) { c.setAttribute('aria-pressed', String(c === b)); }); pinta(); });
    pinta();
  }
  function vTool(id) {
    var h = EP.HERR.filter(function (x) { return x.id === id; })[0];
    if (!h) { location.replace('#herr'); return; }
    setTop(h.t, '#herr'); setTab('herr');
    var raw = lsGet('ep.h.' + id, {});
    $('main').innerHTML = '<div class="card"><span class="tag">' + esc(h.id) + ' · ' + esc(EP.AREAS_H[h.a]) + '</span><h2 style="margin-top:6px">' + esc(h.t) + '</h2><p>' + esc(h.para) + '</p><div class="sm mu">Base teórica</div><div class="fx">' + esc(h.base) + '</div></div>' +
      '<div class="card"><div class="fs" style="padding:0" id="hf">' + h.ins.map(function (c) { return campo(c, raw[c.id], 'h-', 'mec'); }).join('') + '</div>' +
      '<div class="bar"><button class="btn" id="bG">' + ico('varita', 20) + 'Usar valores guía</button><button class="btn dan" id="bL">Limpiar</button></div></div><div id="hr"></div>';
    var calc = function () {
      var r = EP.resolver(h, raw); S.G = [];
      $('hr').innerHTML = r.faltan.length ? '<div class="card mu">Escriba: ' + esc(r.faltan.join(', ')) + '.</div>' : secHtml(r.sec);
      activaGraficas($('hr'));
    };
    var al = function (e) { var t = e.target; if (!t.dataset.k) return; raw[t.dataset.k] = t.value; lsSet('ep.h.' + id, raw); calc(); };
    $('hf').addEventListener('input', al); $('hf').addEventListener('change', al);
    $('bG').onclick = function () { h.ins.forEach(function (c) { if (vacio(raw[c.id])) raw[c.id] = String(c.g); }); lsSet('ep.h.' + id, raw); vTool(id); };
    $('bL').onclick = function () { raw = {}; lsSet('ep.h.' + id, raw); vTool(id); };
    calc();
  }

  /* ------------------------------------------------------------------ biblioteca */
  var BIB = [
    ['man', 'Manuales de variadores', 'Manuales oficiales por marca y las guías definitivas de parámetros (3 a 20 hp).', 'variador_panel'],
    ['param', 'Programador exprés de parámetros', 'Marca, hp, red y trabajo: cada parámetro con su valor y el ajuste en sitio.', 'variador_teclado'],
    ['equipos', 'Equipo eléctrico por potencia', 'Corriente, interruptor, arrancador NEMA, tablero, kVA y generador de 0.5 a 300 hp.', 'motor_foto'],
    ['tablas', 'Tablas NEC de conductores y canalización', 'Ampacidad, R y X, interruptores comerciales, tubos EMT y PVC, corriente de motores.', 'bandeja_cables'],
    ['glos', 'Glosario de marcas de variadores', 'Series para bombeo, funciones propias y manual consultado.', 'tablero_interior'],
    ['teo', 'Teoría y normas', 'Qué norma o libro respalda cada cálculo de la app.', 'subestacion'],
    ['ayuda', 'Cómo usar la app', 'Proyectos, guardado, respaldo, Excel, informe y uso en el celular.', 'plc'],
    ['cred', 'Créditos de las fotos', 'Autor y licencia de cada foto real.', 'linea_mt']
  ];
  function vBib() {
    setTop('Biblioteca'); setTab('bib');
    $('main').innerHTML = '<div class="lst">' + BIB.map(function (b) { return '<a class="it" href="#bib-' + b[0] + '"><img src="' + IMG(b[3]) + '" alt="" loading="lazy"><div class="tx"><b>' + esc(b[1]) + '</b><span class="mu sm">' + esc(b[2]) + '</span></div><span class="ar">' + ico('flecha') + '</span></a>'; }).join('') + '</div>';
  }
  function tabla(cab, filas, cls) {
    return '<div class="scroll"><table class="' + (cls || '') + '"><thead><tr>' + cab.map(function (c) { return '<th' + (c[1] ? ' class="n"' : '') + '>' + esc(c[0]) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      filas.map(function (f) { return '<tr>' + f.map(function (x, i) { return '<td' + (cab[i] && cab[i][1] ? ' class="n"' : '') + '>' + esc(x) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  }
  function vBibSec(k) {
    var b = BIB.filter(function (x) { return x[0] === k; })[0];
    if (!b) { location.replace('#bib'); return; }
    setTop(b[1], '#bib'); setTab('bib');
    var F = EP.FUENTE, h = '';
    if (k === 'man') {
      var local = !EN_CLAUDE;
      h = '<p class="mu">' + (local ? 'Los manuales están en la carpeta «' + EP.CARPETA_MANUALES + '» que va junto a este archivo. Si la abrió sin esa carpeta, use el sitio oficial de cada marca.' : 'Los PDF van en la carpeta «' + EP.CARPETA_MANUALES + '» del paquete de la app; aquí tiene además el sitio oficial de cada marca.') + ' Antes de programar, confirme que la versión del manual corresponde al firmware del equipo.</p>';
      var marcas = []; EP.MANUALES.forEach(function (m) { if (marcas.indexOf(m.m) < 0) marcas.push(m.m); });
      marcas.forEach(function (mc) {
        h += '<h3 style="margin:18px 0 8px">' + esc(mc) + '</h3><div class="lst">' + EP.MANUALES.filter(function (m) { return m.m === mc; }).map(function (m) {
          return '<div class="it" style="cursor:default"><div class="tx"><b>' + esc(m.t) + '</b><span class="mu sm">' + esc(m.p) + (m.n ? ' · ' + m.n + ' págs.' : '') + '</span><br><span class="xs mu">Fuente: ' + esc(m.f) + '</span><div class="row" style="margin-top:8px">' +
            (local ? '<a class="btn pri" href="' + encodeURI(EP.CARPETA_MANUALES + '/' + m.c + '/' + m.a) + '" target="_blank" rel="noopener">Abrir</a>' : '') +
            (m.u ? '<a class="btn" href="' + esc(m.u) + '" target="_blank" rel="noopener">Sitio oficial</a>' : '') + '</div></div></div>';
        }).join('') + '</div>';
      });
    } else if (k === 'param') {
      h = progExpres();
    } else if (k === 'equipos') {
      h = '<p class="mu">Corrientes de motor sumergible (Franklin AIM y NEC 430.250), interruptor, tamaño NEMA del arrancador, kVA mínimos del transformador y kW del generador. Es la tabla que usa el cuantificador del pozo.</p>' +
        tabla([['hp', 1], ['kW', 1], ['I a 460 V (A)', 1], ['I a 230 V (A)', 1], ['I 1φ 230 V (A)', 1], ['Interruptor 460 V (A)', 1], ['Interruptor 230 V (A)', 1], ['NEMA 460 V'], ['NEMA 230 V'], ['Transformador (kVA)', 1], ['Generador (kW)', 1]],
          F.EQ.map(function (e) { return [e.hp, e.kw, e.i460, e.i230, e.i1f || '—', e.brk460, e.brk230, e.nema460, e.nema230, e.kva, e.gen]; }), 'stack') +
        '<h3 style="margin:18px 0 8px">Arranque y tablero recomendados</h3>' + tabla([['hp', 1], ['Arranque'], ['Tablero'], ['Series comerciales']], F.EQ.filter(function (e, i) { return i === 0 || e.arranque !== F.EQ[i - 1].arranque; }).map(function (e) { return ['desde ' + e.hp, e.arranque, e.tablero, e.series]; }), 'stack');
    } else if (k === 'tablas') {
      var C = EP.COND;
      h = '<h3 style="margin:6px 0 8px">Conductores de cobre THHN/THWN-2 (NEC 310.16 y Cap. 9, Tabla 9)</h3>' +
        tabla([['Calibre'], ['mm²', 1], ['60 °C (A)', 1], ['75 °C (A)', 1], ['90 °C (A)', 1], ['R (Ω/km)', 1], ['X (Ω/km)', 1], ['Área con aislamiento (mm²)', 1]],
          C.cal.map(function (c, i) { return [c, C.mm2[i], C.a60[i] || '—', C.a75[i], C.a90[i], C.R[i], C.X[i], C.area[i]]; }), 'stack') +
        '<h3 style="margin:18px 0 8px">Interruptores comerciales (NEC 240.6)</h3><p>' + esc(EP.BRK.join(' · ')) + ' A</p>' +
        '<h3 style="margin:18px 0 8px">Corriente de motores trifásicos (NEC 430.250)</h3>' + tablaFLC() +
        '<p class="mu sm" style="margin-top:14px">Llenado máximo de tubo: 53 % un conductor, 31 % dos, 40 % tres o más (NEC Cap. 9, Tabla 1). Caída de tensión recomendada: 3 % en circuito derivado y 5 % en total.</p>';
    } else if (k === 'glos') {
      h = '<p class="mu">Marcas comunes en Guatemala. Base del libro: Powtran por medio de Ket Plus; las demás, con sus parámetros equivalentes.</p>' + tabla(F.GLOS_COLS.map(function (c) { return [c]; }), F.GLOS, 'stack');
    } else if (k === 'teo') {
      h = tabla([['Tema'], ['Teoría'], ['Dónde se usa'], ['Norma o bibliografía']], F.BIB, 'stack');
    } else if (k === 'ayuda') {
      h = ayuda();
    } else if (k === 'cred') {
      var CR = EP.CREDITOS || {};
      h = '<p class="mu">Fotos reales de obras y equipos, usadas según su licencia.</p><div class="grid">' + Object.keys(CR).map(function (kk) {
        var c = CR[kk]; return '<div class="card" style="margin:0"><img src="' + IMG(kk) + '" alt="" loading="lazy" style="border-radius:10px;aspect-ratio:4/3;object-fit:cover;width:100%"><p class="sm" style="margin-top:8px">' + esc(c.t.replace(/^File:/, '')) + '</p><p class="cred">' + esc((c.a ? c.a + ' · ' : '') + c.l + ' · ' + c.s) + (/^https:\/\//.test(c.u) ? ' · <a href="' + esc(c.u) + '" target="_blank" rel="noopener">fuente</a>' : '') + '</p></div>';
      }).join('') + '</div>';
    }
    $('main').innerHTML = h;
    if (k === 'param') activaExpres();
  }
  function tablaFLC() {
    var T = EP.FLC; if (!T || !T.hp) return '';
    var vs = Object.keys(T).filter(function (x) { return x !== 'hp' && Array.isArray(T[x]); });
    var NV = { v208: '3φ 208 V', v230: '3φ 230 V', v460: '3φ 460 V', m115: '1φ 115 V', m230: '1φ 230 V' };
    return tabla([['hp', 1]].concat(vs.map(function (v) { return [(NV[v] || v) + ' (A)', 1]; })), T.hp.map(function (hp, i) { return [hp].concat(vs.map(function (v) { return T[v][i] || '—'; })); }), 'stack');
  }
  /* Programador exprés: mismas reglas que V-00 / V-04 del Libro 6. */
  var REDX = [['460 V trifásica', 460, 3], ['230 V trifásica', 230, 3], ['220 V monofásica (variador de entrada 1φ, motor 3φ 220 V)', 220, 1]];
  function progExpres() {
    var x = lsGet('ep.expres', {});
    var sel = function (id, l, ops, v) { return '<div class="f"><label for="x-' + id + '">' + esc(l) + '</label><div class="in"><select id="x-' + id + '">' + ops.map(function (o, i) { return '<option value="' + i + '"' + (String(v) === String(i) ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select></div></div>'; };
    var num = function (id, l, u, g, v) { return '<div class="f"><label for="x-' + id + '">' + esc(l) + '</label><div class="in"><input id="x-' + id + '" inputmode="decimal" value="' + esc(v === undefined ? '' : v) + '" placeholder="Guía: ' + g + '"><span class="un">' + u + '</span></div></div>'; };
    var hps = EP.FUENTE.HP.filter(function (h) { return h >= 1 && h <= 100; });
    return '<p class="mu">Escoja la marca, el motor y el trabajo: la app escribe cada parámetro con su valor, igual que el programador V-00 y las guías del Libro 6. Para un pozo completo, use un proyecto: ahí el variador se programa con su cable, altitud y presión reales.</p>' +
      '<div class="card"><div class="fs" style="padding:0" id="xf">' +
      sel('marca', 'Marca y serie del variador', EP.FUENTE.MARCAS, x.marca || 0) +
      sel('hp', 'Potencia del motor', hps.map(function (h) { return h + ' hp'; }), x.hp === undefined ? hps.indexOf(10) : x.hp) +
      sel('red', 'Red y motor', REDX.map(function (r) { return r[0]; }), x.red || 0) +
      sel('mot', 'Tipo de motor', ['Sumergible (pozo)', 'De superficie (booster, rebombeo, turbina)'], x.mot || 0) +
      sel('trab', 'Trabajo de la bomba', EP.TRABAJOS, x.trab || 0) +
      num('Pc', 'Presión que debe mantener (si trabaja con PID)', 'psi', 60, x.Pc) +
      sel('trx', 'Rango del transductor de presión', EP.TRANSDUCTORES, x.trx || 0) +
      num('Lk', 'Largo del cable del variador al motor', 'm', 60, x.Lk) +
      '</div></div><div id="xr"></div>';
  }
  function activaExpres() {
    var hps = EP.FUENTE.HP.filter(function (h) { return h >= 1 && h <= 100; });
    var calc = function () {
      var g = function (id) { return $('x-' + id).value; }, x = { marca: +g('marca'), hp: +g('hp'), red: +g('red'), mot: +g('mot'), trab: +g('trab'), Pc: g('Pc'), trx: +g('trx'), Lk: g('Lk') };
      lsSet('ep.expres', x);
      var hp = hps[x.hp], R = REDX[x.red], iH = EP.FUENTE.HP.indexOf(hp);
      var In = R[2] === 1 ? EP.FUENTE.I230[iH] : (R[1] >= 380 ? EP.FUENTE.I460[iH] : EP.FUENTE.I230[iH]);
      var sub = x.mot === 0 && x.trab !== 2 && x.trab !== 6, pid = [1, 2, 4, 5].indexOf(x.trab) >= 0 ? 1 : 0;
      var Pc = EP.ok(Number(x.Pc)) && x.Pc !== '' ? Number(x.Pc) : 60, Lk = EP.ok(Number(x.Lk)) && x.Lk !== '' ? Number(x.Lk) : 60, Lft = Lk / 0.3048;
      var filt = sub ? (R[1] >= 380 ? (Lft < 50 ? 1 : (Lft <= 800 ? 2 : 3)) : (Lft < 50 ? 1 : (Lft <= 1000 ? 2 : 3))) : (Lk <= 30 ? 1 : (Lk <= 150 ? 2 : 3));
      var Dv = EP.vfdDerivados({ sub: sub, pid: pid, trab: x.trab, fn: 60, filt: filt, In: In, Isf: 1.15 * In });
      var s = EP.seriePowtran(R[1], R[2]), M = EP.modeloPowtran(s, sub ? 1.15 * In : In);
      var pm = EP.paramSec({ marca: x.marca, Vm: R[1], In: In, mot: hp, nm: sub ? 3450 : 1750, LL: Dv.LL, tacc: Dv.tacc, tdec: Dv.tdec, khz: Dv.khz, Ip: Dv.Ip, Psp: Pc, Ptr: EP.TRANSD_PSI[x.trx], trab: x.trab, pid: pid, sub: sub, fsl: Dv.fsl, fwk: Dv.fwk, fn: 60 });
      var res = new EP.Sec('exp', 'Datos del motor y del variador', 'variador_panel');
      res.num('In', 'Corriente de placa del motor', In, 'A', 1, sub ? 'Franklin AIM, corriente típica de ' + hp + ' hp a ' + R[1] + ' V' : 'NEC 430.250 a ' + R[1] + ' V', null, { big: true });
      res.num('Ip', 'Corriente de disparo de la protección térmica', Dv.Ip, 'A', 2, sub ? 'I_p = mín(1.15 I_n, I_SF)' : 'I_p = I_n', { I_n: [In, 'A', 'Corriente de placa'], I_SF: [1.15 * In, 'A', 'Amperes máximos (factor de servicio)'] });
      res.txt('modelo', 'Variador Powtran (Ket Plus) de referencia', M ? M.nom + ' · ' + M.kw + ' kW · salida ' + M.Iout + ' A' : 'Fuera de la gama: use dos equipos o la línea mayor');
      res.txt('filtro', 'Filtro de salida', ['Ninguno', 'dV/dt o reactancia de salida', 'Senoidal'][filt - 1] + ' (cable de ' + EP.fmt(Lk, 0) + ' m = ' + EP.fmt(Lft, 0) + ' ft)');
      res.num('LL', 'Frecuencia mínima', Dv.LL, 'Hz', 0, sub ? 'Franklin: 30 Hz mínimo en sumergibles' : '25 Hz en motor de superficie');
      res.num('ta', 'Rampa de aceleración', Dv.tacc, 's', 1, sub ? 'Llegar a 30 Hz en 1 s o menos' : 'Rampa suave para la tubería');
      S.G = [];
      $('xr').innerHTML = secHtml(res) + secHtml(pm);
    };
    $('xf').addEventListener('input', calc); $('xf').addEventListener('change', calc); calc();
  }
  function ayuda() {
    var P = [
      ['Empiece por un proyecto', 'En Inicio toque el tipo de proyecto. Llene los datos por grupos: cada casilla dice qué dato va, su unidad y un valor guía. Los obligatorios faltantes se marcan en rojo.'],
      ['Valores guía', '«Usar valores guía en los vacíos» llena lo que falte con un ejemplo realista. Sirve para ver cómo funciona; luego cambie cada dato por el de su obra.'],
      ['Resultados', 'Cada resultado trae su fórmula. Toque «Paso a paso» para ver la sustitución con números y el significado de cada variable. Los semáforos dicen si cumple con la norma y qué hacer si no.'],
      ['Materiales', 'La lista de compra sale sola de los cálculos. Escriba su precio sobre el precio guía y el presupuesto se recalcula al instante.'],
      ['Excel e informe', 'Desde Materiales, Informe o el menú ⋯ del proyecto descargue el Excel (datos, resultados con fórmulas y presupuesto) o el informe para imprimir o guardar en PDF.'],
      ['Herramientas rápidas', 'Para un problema suelto, escríbalo en el buscador de Inicio con sus palabras («se me cae la tensión», «qué variador compro») o elija una herramienta por área.'],
      ['Guardado y respaldo', EN_CLAUDE ? 'Sus proyectos se guardan en su cuenta y aparecen en sus otros dispositivos. Además puede descargar un respaldo .json.' : 'Los proyectos se guardan en este navegador del dispositivo. Para pasarlos a otro equipo use Mis proyectos → «Respaldar todos» y en el otro equipo «Abrir respaldo».'],
      ['En el celular', 'Android: abra el archivo .html con Chrome (Archivos → mantener presionado → Abrir con Chrome). iPhone: use la página de la app en su cuenta de Claude o una app de archivos que abra HTML con JavaScript. Para tenerla a mano, agréguela a la pantalla de inicio desde el menú del navegador.']
    ];
    return P.map(function (x) { return '<div class="card"><h3>' + esc(x[0]) + '</h3><p class="mu" style="margin-bottom:0">' + esc(x[1]) + '</p></div>'; }).join('');
  }

  /* ------------------------------------------------------------------ rutas */
  function ruta() {
    var h = (location.hash || '#inicio').slice(1), m;
    if (S.ult !== h) root.scrollTo(0, 0);
    S.ult = h;
    if (!h || h === 'inicio') vInicio();
    else if (h === 'proyectos') vProyectos();
    else if (h === 'herr') vHerr();
    else if ((m = h.match(/^h-([A-Z]\d\d)$/))) vTool(m[1]);
    else if (h === 'bib') vBib();
    else if ((m = h.match(/^bib-([a-z]+)$/))) vBibSec(m[1]);
    else if ((m = h.match(/^nuevo-(mec|art|ele)$/))) nuevo(m[1]);
    else if ((m = h.match(/^p-([a-z0-9]+)-(datos|res|mat|inf)$/))) vProy(m[1], m[2]);
    else vInicio();
  }
  function inicio() {
    var L = lsGet(LS, []);
    S.proys = Array.isArray(L) ? L.filter(valido).map(normaliza) : [];
    $('tab').innerHTML = [['inicio', 'Inicio', 'casa'], ['proyectos', 'Proyectos', 'carp'], ['herr', 'Herramientas', 'llave'], ['bib', 'Biblioteca', 'libro']]
      .map(function (t) { return '<a href="#' + t[0] + '" data-k="' + t[0] + '">' + ico(t[2]) + '<span>' + t[1] + '</span></a>'; }).join('');
    root.addEventListener('hashchange', ruta);
    ruta();
    nube();
  }
  EP.app = { inicio: inicio, ruta: ruta, S: S };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', inicio); else inicio();
})(window);
