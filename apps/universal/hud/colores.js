/* Pasa los colores de una página clara (o azul) a la interfaz negra. Corre dentro de la página (Playwright) y devuelve
   una hoja de estilos que solo sobreescribe colores: no toca fórmulas, textos ni medidas.
   Los dorados y azules de marca pasan a var(--a1)/var(--a2), que cambian con el acento elegido (dorado o celeste). */
function oscurecer(){
  const cv = document.createElement('canvas').getContext('2d', {willReadFrequently:true});
  const rgba = c => { cv.clearRect(0,0,1,1); cv.fillStyle = '#010203'; cv.fillStyle = c; const v = cv.fillStyle;
    if (v === '#010203' && !/010203/.test(c)) return null;
    let m = v.match(/^#(..)(..)(..)$/); if (m) return [parseInt(m[1],16),parseInt(m[2],16),parseInt(m[3],16),1];
    m = v.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(',').map(Number); return [p[0],p[1],p[2],p[3]===undefined?1:p[3]]; };
  const hsl = ([r,g,b]) => { r/=255;g/=255;b/=255; const M=Math.max(r,g,b),m=Math.min(r,g,b),l=(M+m)/2,d=M-m; let h=0,s=0;
    if (d) { s = d/(1-Math.abs(2*l-1)); h = M===r?((g-b)/d)%6:M===g?(b-r)/d+2:(r-g)/d+4; h = (h*60+360)%360; } return [h,s,l]; };
  const alfa = (v,a) => a >= .99 ? `var(${v})` : `color-mix(in srgb,var(${v}) ${Math.round(a*100)}%,transparent)`;
  /* familia de color: acento, ok, mal, alerta, neutro */
  const fam = ([h,s,l],c) => { const cr = (Math.max(...c.slice(0,3))-Math.min(...c.slice(0,3)));
    if (cr < 14) return 'n'; if (h >= 95 && h <= 170) return 'ok'; if ((h >= 345 || h <= 14)) return 'mal';
    if (h > 14 && h <= 39.5 && s > .8 && l > .25 && l < .6) return 'wa'; if (h >= 30 && h <= 58 && cr < 45 && l < .6) return 'n'; if (h >= 30 && h <= 58) return cr < 40 && l > .5 && s < .75 && l < .86 ? 'n' : 'a';
    if (h >= 195 && h <= 240) return l < .24 ? 'n' : cr < 30 ? 'n' : 'a'; return 'n'; };
  const fondo = c => { const H = hsl(c), l = H[2], f = fam(H,c), a = c[3]; if (a < .02) return null;
    if (c[0]+c[1]+c[2] < 30 && a < 1) return null;
    if (f === 'a') { if (l > .85) return 'var(--s2)'; if (a < .5) return alfa('--a1', a); if (l > .7) return 'color-mix(in srgb,var(--a1) 22%,var(--s1))'; if (l < .28) return 'color-mix(in srgb,var(--a1) 12%,var(--s1))'; return l > .55 ? alfa('--a2',a) : alfa('--a1',a); }
    if (l > .85) return f === 'ok' ? '#0f2918' : f === 'mal' ? '#33120f' : f === 'wa' ? '#33240c' : l > .985 ? 'var(--s1)' : 'var(--s2)';
    if (f !== 'n') return null; if (a < .9) return null; if (l > .3) return 'var(--s3)'; if (l > .13) return 'var(--s2)'; return 'var(--s0)'; };
  const texto = c => { const H = hsl(c), l = H[2], f = fam(H,c);
    if (f === 'a') return l > .75 ? 'var(--t1)' : l > .5 ? 'var(--a2)' : 'var(--a2)'; if (f === 'ok') return l < .62 ? '#6fdc8f' : null; if (f === 'mal') return l < .66 ? '#ff8d82' : null; if (f === 'wa') return l < .6 ? '#ffc061' : null;
    return l < .27 ? 'var(--t1)' : l < .7 ? 'var(--t2)' : null; };
  const borde = c => { const H = hsl(c), l = H[2], f = fam(H,c); if (f === 'a') return l > .8 ? 'var(--ln)' : 'color-mix(in srgb,var(--a1) 55%,transparent)'; if (f !== 'n') return null; return 'var(--ln)'; };
  const raiz = getComputedStyle(document.documentElement);
  const plano = v => { for (let i = 0; i < 6 && /var\(/.test(v); i++) v = v.replace(/var\(\s*(--[\w-]+)\s*(?:,((?:[^()]|\([^()]*\))*))?\)/g, (m,n,d) => raiz.getPropertyValue(n).trim() || d || 'initial'); return v; };
  const RE = /#[0-9a-f]{3,8}\b|rgba?\([^)]*\)|\b(?:white|black|gray|grey|silver)\b/gi;
  const cambiar = (v, fn) => { let n = 0; const s = plano(v).replace(RE, m => { const c = rgba(m), x = c && fn(c); if (x) { n++; return x; } return m; }); return n ? s : (/var\(/.test(v) ? s : null); };
  const brilla = v => { const m = plano(v||'').match(RE); if (!m) return false; const c = rgba(m[0]); if (!c || c[3] < .6) return false; const H = hsl(c); return fam(H,c) === 'a' && H[2] >= .3 && H[2] <= .7; };
  const solido = v => { const m = plano(v||'').match(RE); if (!m) return false; const c = rgba(m[0]); if (!c || c[3] < .6) return false; const H = hsl(c), f = fam(H,c); return ['ok','mal','wa'].includes(f) && H[2] < .6; };
  const regla = r => { const st = r.style, out = []; const fd = st.getPropertyValue('background-color') || st.getPropertyValue('background') || ''; const claro = brilla(st.getPropertyValue('background')||fd), sol = solido(st.getPropertyValue('background')||fd);
    const pon = (p, v) => { if (v) out.push(p + ':' + v + (st.getPropertyPriority(p) ? '!important' : '')); };
    const val = p => st.getPropertyValue(p);
    if (val('background')) pon('background', cambiar(val('background'), fondo)); else if (val('background-color') && val('background-color') !== 'initial') pon('background-color', cambiar(val('background-color'), fondo));
    else if (val('background-image')) pon('background-image', cambiar(val('background-image'), fondo));
    if (val('color')) pon('color', claro ? '#0a0a0a' : sol ? '#fff' : cambiar(val('color'), texto)); else if (claro) pon('color', '#0a0a0a');
    if (val('fill')) pon('fill', cambiar(val('fill'), texto)); if (val('stroke')) pon('stroke', cambiar(val('stroke'), texto));
    if (val('accent-color')) pon('accent-color', 'var(--a1)');
    ['top','right','bottom','left'].forEach(k => { const p = `border-${k}-color`; if (val(p) && val(p) !== 'initial' && val(p) !== 'currentcolor') pon(p, cambiar(val(p), borde)); });
    if (!val('border-top-color')) ['border','border-top','border-bottom','border-left','border-right','border-color'].forEach(p => { const v = val(p); if (/var\(/.test(v)) pon(p, cambiar(v, borde)); });
    if (val('outline-color') && val('outline-color') !== 'initial') pon('outline-color', cambiar(val('outline-color'), borde));
    if (val('box-shadow') && val('box-shadow') !== 'none') pon('box-shadow', /0(px)? 0(px)? 0(px)? 3px/.test(val('box-shadow')) ? '0 0 0 3px color-mix(in srgb,var(--a1) 25%,transparent)' : null);
    /* variables propias usadas por el código de las gráficas */
    return out.length ? r.selectorText + '{' + out.join(';') + '}' : ''; };
  const andar = rs => [...rs].map(r => { if (r.type === 1) return regla(r);
    if (r.type === 4) { if (/print/.test(r.conditionText)) return ''; const x = andar(r.cssRules); return x ? '@media ' + r.conditionText + '{' + x + '}' : ''; }
    if (r.type === 12) { const x = andar(r.cssRules); return x ? '@supports ' + r.conditionText + '{' + x + '}' : ''; } return ''; }).filter(Boolean).join('\n');
  let css = ''; [...document.styleSheets].forEach(s => { try { css += andar(s.cssRules) + '\n'; } catch (e) {} });
  /* colores puestos por atributo en las gráficas SVG */
  const vistos = {}; const html = document.documentElement.outerHTML; const attr = [];
  [...html.matchAll(/\b(fill|stroke)=\\?["'](#[0-9a-fA-F]{3,8})\\?["']/g)].forEach(m => { const k = m[1] + m[2]; if (vistos[k]) return; vistos[k] = 1; const c = rgba(m[2]); if (!c) return; const H = hsl(c), f = fam(H,c);
    if (m[1] === 'fill') { const t = texto(c); if (t) attr.push(`text[fill="${m[2]}"],tspan[fill="${m[2]}"]{fill:${t}}`);
      if (f === 'n' && H[2] > .85 || f === 'a' && H[2] > .85) attr.push(`:is(rect,path,polygon,circle,ellipse)[fill="${m[2]}"]{fill:var(--s2)}`);
      else if (f === 'n' && H[2] < .2) attr.push(`:is(circle,path,polygon)[fill="${m[2]}"]{fill:var(--t1)}rect[fill="${m[2]}"]{fill:var(--s3)}`);
      else if (f === 'a') attr.push(`:is(rect,path,polygon,circle,ellipse)[fill="${m[2]}"]{fill:var(--a1)}`); }
    else if (f === 'n') attr.push(`[stroke="${m[2]}"]{stroke:${H[2] > .8 ? 'var(--ln)' : H[2] < .15 ? 'var(--a2)' : 'var(--t2)'}}`); else if (f === 'a') attr.push(`[stroke="${m[2]}"]{stroke:${H[2] > .85 ? 'var(--ln)' : 'var(--a1)'}}`); });
  return css + attr.join('\n');
}
module.exports = oscurecer;
