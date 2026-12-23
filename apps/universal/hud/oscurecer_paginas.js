// node oscurecer_paginas.js <paquete base> <salida> : escribe calc/*.html y mod/*/index.html en negro
const {chromium} = require('playwright'), fs = require('fs'), path = require('path'), osc = require('./colores.js');
const [,, B, O] = process.argv; const hud = fs.readFileSync(__dirname + '/hud.css', 'utf8'), boot = fs.readFileSync(__dirname + '/calc_boot.js', 'utf8');
const FU = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Saira+Semi+Condensed:wght@400;500;600;700&display=swap">';
(async () => { const b = await chromium.launch(), p = await b.newPage(); fs.mkdirSync(O + '/calc', {recursive:true});
 for (const f of fs.readdirSync(B + '/calc')) { await p.goto('file://' + path.resolve(B, 'calc', f)); await p.waitForTimeout(500);
  const css = await p.evaluate(osc); let s = fs.readFileSync(B + '/calc/' + f, 'utf8'); const i = s.indexOf('</head>'), base = i > 0 ? i : s.indexOf('<body');
  s = s.slice(0, base) + FU + '<script>' + boot + '</script>\n<style id="hud">\n' + css + '\n' + hud + (f.startsWith('app_') ? '' : '') + '\n</style>\n' + s.slice(base);
  fs.writeFileSync(O + '/calc/' + f, s); console.log(f, css.length); }
 await b.close(); })();
