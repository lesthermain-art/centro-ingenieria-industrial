/* Toma la carátula de cada sistema completo desde el propio simulador trabajando.
   node tools/caratulas.js <carpeta temporal>  y después  python3 tools/caratulas.py <carpeta temporal> */
const { chromium } = require('playwright'), fs = require('fs'), o = process.argv[2], sl = process.argv[3];
(async () => {
  fs.mkdirSync(o, { recursive: true }); const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1500, height: 640 } });
  await p.goto('file://' + __dirname + '/../dist/SIMULADORES_INGENIERIA.html'); await p.waitForTimeout(700); const ids = sl ? sl.split(',') : await p.evaluate(() => SIMS.map(s => s.id));
  for (const id of ids) { await p.evaluate(i => APP.va(i), id); await p.waitForTimeout(700); await p.addStyleTag({ content: '.rot3,.toast{display:none!important}' }); await p.waitForTimeout(2600); await p.locator('.lienzo').screenshot({ path: `${o}/${id}.png` }); }
  await b.close();
})();
