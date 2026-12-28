// node pantalla.js <url> <carpeta>: recorre inicio, buscador, filtro y calculadora en celular y computadora
const {chromium, devices} = require('playwright');
(async () => { const b = await chromium.launch(); await Promise.all([['pc', {viewport:{width:1366, height:768}}], ['cel', {...devices['iPhone 13']}]].map(async ([n, o]) => { delete o.defaultBrowserType; const p = await (await b.newContext(o)).newPage(), e = []; p.on('pageerror', x => e.push(x.message));
 await p.goto(process.argv[2]); await p.fill('#q-ini', 'que breaker necesito'); await p.waitForTimeout(1200); await p.screenshot({path:`${process.argv[3]}/${n}_ini.png`});
 await p.press('#q-ini', 'Enter'); await p.waitForTimeout(500); await p.fill('#q', 'haccp'); await p.waitForTimeout(500); await p.click('#ft-b'); await p.waitForFunction(() => /páginas con|Ninguna/.test(document.querySelector('#ft').textContent), null, {timeout:60000}); const ft = await p.textContent('#ft .nota');
 await p.fill('#q', 'cuanto cobrar por mi producto'); await p.waitForTimeout(500); await p.screenshot({path:`${process.argv[3]}/${n}_bus.png`}); await p.click('#resultados .it'); await p.waitForTimeout(2500);
 console.log(n, 'errores', e, '| texto completo:', ft, '| abrió:', await p.textContent('#c-tt'), '| desborde', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)); })); await b.close(); })();
