// Prueba la app abierta como archivo en tamaño de iPhone y Android: errores, desbordes, rutas y flujo completo.
const { chromium, devices } = require('playwright');
const path = require('path'), fs = require('fs');
const URL = 'file://' + path.resolve(__dirname, '../dist/APP_ELECTRICO_POZOS.html');
const OUT = process.env.SHOTS || '/tmp/shots'; fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch();
  let fallas = 0;
  for (const [nom, dev] of [['iphone', devices['iPhone 13']], ['android', devices['Pixel 7']], ['pc', { viewport: { width: 1280, height: 860 } }]]) {
    const ctx = await b.newContext({ ...dev, acceptDownloads: true });
    const pg = await ctx.newPage(); const errs = [];
    pg.on('pageerror', e => errs.push('pageerror: ' + e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
    const ver = async (h, shot) => {
      await pg.evaluate(x => { location.hash = x; }, h); await pg.waitForTimeout(250);
      const o = await pg.evaluate(() => { const w = innerWidth; const bad = []; document.querySelectorAll('#main *').forEach(e => { const r = e.getBoundingClientRect(); if (r.width && r.right > w + 1 && !e.closest('.scroll') && !e.closest('svg')) bad.push(e.tagName + '.' + e.className + ' ' + Math.round(r.right)); }); return { sw: document.documentElement.scrollWidth, w, bad: bad.slice(0, 5) }; });
      if (o.sw > o.w + 1 || o.bad.length) { fallas++; console.log(nom, h, 'DESBORDE', JSON.stringify(o)); }
      if (shot) await pg.screenshot({ path: `${OUT}/${nom}_${shot}.png`, fullPage: false });
    };
    await pg.goto(URL); await pg.waitForTimeout(400);
    await ver('#inicio', 'inicio');
    await pg.fill('#q', 'qué cable le pongo al motor'); await pg.waitForTimeout(150); await pg.screenshot({ path: `${OUT}/${nom}_busqueda.png` });
    const r1 = await pg.$$eval('#qr .it b', a => a.map(x => x.textContent).slice(0, 3)); console.log(nom, 'búsqueda →', r1.join(' | '));
    for (const t of ['mec', 'art', 'ele']) {
      await pg.evaluate(x => { location.hash = '#nuevo-' + x; }, t); await pg.waitForTimeout(300);
      const h = await pg.evaluate(() => location.hash); const id = h.split('-')[1];
      await ver(h, t === 'mec' ? 'datos_vacio' : '');
      await pg.click('#bG'); await pg.waitForTimeout(2900);
      await ver(`#p-${id}-datos`, t === 'mec' ? 'datos' : '');
      await ver(`#p-${id}-res`, t === 'mec' ? 'resultados' : (t === 'ele' ? 'res_ele' : 'res_art'));
      if (t === 'mec') { await pg.click('details.pp summary'); await pg.waitForTimeout(100); await pg.screenshot({ path: `${OUT}/${nom}_pasoapaso.png` }); }
      await ver(`#p-${id}-mat`, t === 'mec' ? 'materiales' : '');
      await ver(`#p-${id}-inf`, t === 'mec' ? 'informe' : '');
      const tot = await pg.evaluate(() => document.querySelector('#inf') ? document.querySelector('#inf').innerText.match(/Total del proyecto\s*Q ([\d  .,]+)/) : null);
      console.log(nom, t, 'total', tot && tot[1].trim());
    }
    // edición de un dato: escribir caudal y ver que se guarda
    await ver('#proyectos', 'proyectos');
    await ver('#herr', 'herramientas');
    await ver('#h-E03', ''); await pg.click('#bG'); await pg.waitForTimeout(200); await ver('#h-E03', 'herr_E03');
    await ver('#bib', 'biblioteca');
    for (const k of ['man', 'param', 'equipos', 'tablas', 'glos', 'teo', 'ayuda', 'cred']) await ver('#bib-' + k, k === 'param' ? 'bib_param' : (k === 'tablas' ? 'bib_tablas' : ''));
    // persistencia: recargar y contar proyectos
    await pg.reload(); await pg.waitForTimeout(300);
    const n = await pg.evaluate(() => JSON.parse(localStorage.getItem('ep.proyectos.v1') || '[]').length); console.log(nom, 'proyectos guardados tras recargar:', n);
    // descarga Excel
    await ver('#proyectos', '');
    const href = await pg.$eval('#main .it', a => a.getAttribute('href')); const pid = href.split('-')[1];
    await ver(`#p-${pid}-mat`, '');
    const [dl] = await Promise.all([pg.waitForEvent('download'), pg.click('#bX')]);
    const f = `${OUT}/${nom}.xlsx`; await dl.saveAs(f); console.log(nom, 'excel', fs.statSync(f).size, 'bytes');
    if (errs.length) { fallas += errs.length; console.log(nom, 'ERRORES', errs.slice(0, 10)); }
    await ctx.close();
  }
  await b.close(); console.log('fallas', fallas); process.exit(fallas ? 1 : 0);
})();
