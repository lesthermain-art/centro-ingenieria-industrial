/* node tests/ui.js <carpeta de salida> <dispositivo|pc|tablet> <sims,separados>
   Recorre vistas, arrastra, prueba extremos, diseña solo, guarda, compara, deshace y descarga. */
const { chromium, devices } = require('playwright'), fs = require('fs');
const [, , salida, dis, ids] = process.argv;
const O = salida + '/ui', N = dis.split(' ').join('');
let mal = 0;
const E = (...a) => { mal++; console.log('MAL', dis, ...a); };
const pon = (e, cual) => { if (!e.isConnected) return; e.value = cual === 'mas' ? +e.value + e.step * 2 : e[cual]; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); };

async function prueba(c, id) {
  const p = await c.newPage(); p.setDefaultTimeout(9000);
  p.on('pageerror', e => E(id, e.message, (e.stack || '').split('\n')[1]));
  p.on('console', m => { if (m.type() === 'error') E(id, 'consola', m.text()); });
  const rev = async n => {
    const o = await p.evaluate(() => {
      const r = []; if (document.documentElement.scrollWidth > innerWidth + 1) r.push('pagina ' + document.documentElement.scrollWidth);
      for (const e of document.querySelectorAll('.claves div,.panel.act .campo,.res,.barra h1,.pest button')) if (e.offsetParent && e.scrollWidth > e.clientWidth + 2) r.push((e.className || e.tagName) + ':' + e.textContent.slice(0, 30));
      return r.slice(0, 4);
    });
    if (o.length) E(id, n, 'desborde', o.join(' ; '));
  };
  const abre = () => p.evaluate(() => { for (const d of document.querySelectorAll('.datos details')) d.open = true; });
  const todos = async cual => { for (const n of await p.$$('.datos input[type=number]')) await n.evaluate(pon, cual).catch(() => { }); await p.waitForTimeout(250); const t = await p.textContent('.resu'); if (['NaN', 'undefined', 'Infinity'].some(x => t.includes(x))) E(id, 'texto roto en', cual); };
  try {
    await p.goto('file://' + __dirname + '/../dist/SIMULADORES_INGENIERIA.html#' + id); await p.waitForTimeout(900);
    const vs = await p.$$eval('[data-vi]', l => l.map(x => x.dataset.vi)), ve = v => p.click(`[data-vi="${v}"]`);
    for (const v of vs) { await ve(v); await p.waitForTimeout(260); await rev(v); }
    if (vs[0]) await ve(vs[0]);
    const b = await p.locator('.lienzo').boundingBox();
    for (const [x, y] of [[.3, .5], [.5, .4], [.7, .6], [.5, .7]]) { await p.mouse.move(b.x + b.width * x, b.y + b.height * y); await p.mouse.down(); await p.mouse.move(b.x + b.width * (x + .08), b.y + b.height * (y - .08), { steps: 4 }); await p.mouse.up(); }
    const dl = await p.$('dialog[open] [data-e=no]'); if (dl) await dl.click();
    await rev('arrastre'); await abre();
    await todos('max'); await rev('max'); for (const v of vs) { await ve(v); await p.waitForTimeout(120); }
    await todos('min'); await rev('min'); for (const v of vs) { await ve(v); await p.waitForTimeout(120); }
    await p.click('[data-a=rei]'); await p.waitForTimeout(200);
    if (await p.$('[data-a=auto]')) { await p.click('[data-a=auto]'); await p.waitForTimeout(400); console.log(id, 'auto:', await p.textContent('.toast')); }
    if (vs[0]) await ve(vs[0]);
    for (let i = 0; i < 2; i++) { await p.click('[data-a=guardar]'); await p.click('#dlg button[value=si]'); await p.waitForTimeout(150); const n = await p.$('.datos input[type=number]'); if (n) await n.evaluate(pon, 'mas'); }
    await abre(); const g = (await p.$$('.dis')).length; if (g !== 2) E(id, 'guardados', g); await rev('guardados');
    await p.click('[data-a=deshacer]'); await p.waitForTimeout(120); await p.locator('[data-a=cargar]').first().click();
    let [d] = await Promise.all([p.waitForEvent('download'), p.click('[data-a=xls]')]); await d.saveAs(`${O}/${id}_${N}.xlsx`);
    await p.click('[data-a=pdf]'); await p.fill('#d1', 'Proyecto de prueba');
    [d] = await Promise.all([p.waitForEvent('download'), p.click('#dlg button[value=si]')]); await d.saveAs(`${O}/${id}_${N}.pdf`);
    if (await p.locator('.pest').isVisible()) { await p.click('[data-p=resu]'); await rev('resu'); await p.screenshot({ path: `${O}/${id}_${N}_resu.png` }); await p.click('[data-p=teo]'); await rev('teoria'); }
  } catch (e) { E(id, e.message.split('\n').slice(0, 3).join(' ')); }
  await p.close();
}

(async () => {
  fs.mkdirSync(O, { recursive: true });
  const D = dis === 'pc' ? { viewport: { width: 1366, height: 768 } } : dis === 'tablet' ? devices['iPad Mini'] : devices[dis];
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const c = await b.newContext({ ...D, acceptDownloads: true, deviceScaleFactor: 1 });
  for (const id of ids.split(',')) await prueba(c, id);
  console.log(dis, ids, mal, 'fallas'); await b.close();
})();
