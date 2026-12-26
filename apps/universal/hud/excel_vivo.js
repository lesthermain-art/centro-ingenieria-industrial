/* Excel vivo: toma la calculadora Excel original (fórmulas, gráficas, validaciones y fotos intactas) y escribe en sus
   celdas de entrada los datos de la pantalla. Funciona en el navegador y en Node (pruebas). Necesita fflate. */
(function (g) {
'use strict';
if (typeof require !== 'undefined' && !g.MOTOR_HOJA) g.MOTOR_HOJA = require('./motor_hoja.js');
if (typeof require !== 'undefined' && !g.CIU_XLS) g.CIU_XLS = require('./excel_superior.js');
const SEL = 'main input, main select, main textarea';
const clave = e => e.id || e.name || (e.dataset.cell ? '@' + e.dataset.cell : JSON.stringify(Object.assign({}, e.dataset)));
/* datos tal como están en la calculadora: {clave: texto o número} */
function leer(win) {
  const o = {}; win.document.querySelectorAll(SEL).forEach(e => {
    if (e.type === 'search' || e.id === 'msearch') return; let v = e.value;
    if (e.tagName === 'SELECT') v = v === '' ? '' : (e.selectedOptions[0] ? e.selectedOptions[0].textContent.trim() : v);
    else if (e.type === 'checkbox') v = e.checked ? 'Sí' : 'No';
    v = String(v == null ? '' : v).trim(); let k = clave(e); while (k in o) k += '+'; o[k] = v; });
  return o;
}
const num = v => { const s = v.replace(/\s/g, ''); if (/^[-+]?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) return +s.replace(/,/g, ''); if (/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(s)) return +s; return null; };
const fecha = v => { const m = v.match(/^(\d{4})-(\d\d)-(\d\d)$/); return m ? Math.round(Date.UTC(+m[1], m[2] - 1, +m[3]) / 864e5) + 25569 : null; };
const X = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');
const b64 = s => { if (g.Buffer) return new Uint8Array(g.Buffer.from(s, 'base64')); const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
const D = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&amp;/g, '&');
const colN = c => { let k = 0; for (const s of c) k = k * 26 + s.charCodeAt(0) - 64; return k; };
const CEL = /<c r="([A-Z]+)(\d+)"([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g;
const plano = x => D((x || '').replace(/<rPh[\s\S]*?<\/rPh>/g, '').replace(/<[^>]*>/g, ''));

/* ---------- libros de muchas hojas (Suite Titán): deja solo la hoja pedida y las tablas que usa ---------- */
const relDe = p => p.replace(/([^/]+)$/, '_rels/$1.rels');
const ruta = (base, t) => { if (t[0] === '/') return t.slice(1); const a = base.split('/').slice(0, -1); t.split('/').forEach(x => { if (x === '..') a.pop(); else if (x !== '.') a.push(x); }); return a.join('/'); };
function podar(partes, imgs, hoja) {
  let wb = partes['xl/workbook.xml'], rel = partes['xl/_rels/workbook.xml.rels']; const dest = {}; rel.replace(/<Relationship\b[^>]*>/g, t => { dest[t.match(/Id="([^"]+)"/)[1]] = ruta('xl/workbook.xml', t.match(/Target="([^"]+)"/)[1]); return ''; });
  const hs = [...wb.matchAll(/<sheet\b[^>]*>/g)].map(m => ({t:m[0], n:D(m[0].match(/\bname="([^"]+)"/)[1]), id:m[0].match(/r:id="([^"]+)"/)[1]})); hs.forEach(h => { h.p = dest[h.id]; });
  const nombres = [...wb.matchAll(/<definedName name="([^"]+)"([^>]*)>([^<]*)<\/definedName>/g)].map(m => ({n:m[1], at:m[2], d:D(m[3])}));
  const fm = {}, formulas = q => fm[q] || (fm[q] = (() => { const t = [...partes[q].matchAll(/<(?:f|formula\d?)\b[^>]*>([^<]*)</g)].map(m => m[1]).join('\n'); return D(t) + '\n' + nombres.filter(n => new RegExp('(^|[^A-Za-z0-9_.])' + n.n.replace(/\./g, '\\.') + '($|[^A-Za-z0-9_.(])').test(t)).map(n => n.d).join('\n'); })());
  const usa = q => h => new RegExp("(^|[^A-Za-z0-9_])'?" + h.n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + "'?!").test(formulas(q));
  const queda = new Set([hoja]); let cre = true; while (cre) { cre = false; hs.forEach(h => { if (!queda.has(h.p) && [...queda].some(q => usa(q)(h))) { queda.add(h.p); cre = true; } }); }
  const viejo = hs.filter(h => queda.has(h.p)), fuera = hs.filter(h => !queda.has(h.p));
  fuera.forEach(h => { wb = wb.replace(h.t, ''); rel = rel.replace(new RegExp('<Relationship\\b[^>]*Id="' + h.id + '"[^>]*>(</Relationship>)?'), ''); });
  wb = wb.replace(/<definedName name="([^"]+)"([^>]*)>([^<]*)<\/definedName>/g, (t, n, at, d) => { const q = D(d); if (/#REF!/.test(q) || fuera.some(h => q.includes("'" + h.n + "'!") || new RegExp('(^|[^A-Za-z0-9_])' + h.n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '!').test(q))) return '';
    const m = at.match(/localSheetId="(\d+)"/); if (!m) return t; const k = viejo.indexOf(hs[+m[1]]); return k < 0 ? '' : t.replace(m[0], `localSheetId="${k}"`); }).replace(/<definedNames>\s*<\/definedNames>/, '');
  partes['xl/workbook.xml'] = wb; partes['xl/_rels/workbook.xml.rels'] = rel;
  viejo.forEach(h => { let x = partes[h.p]; const quita = [];
    if (h.p !== hoja && !/fitToPage/.test(x)) { x = /<sheetPr\b/.test(x) ? x.replace(/<pageSetUpPr\b[^>]*?\/>/, '').replace(/<sheetPr\b([^>]*?)\/>/, '<sheetPr$1></sheetPr>').replace('</sheetPr>', '<pageSetUpPr fitToPage="1"/></sheetPr>') : x.replace(/(<worksheet\b[^>]*>)/, '$1<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>'); if (/<pageSetup\b/.test(x)) x = x.replace(/<pageSetup\b[^>]*?\/>/, '<pageSetup paperSize="1" orientation="landscape" fitToWidth="1" fitToHeight="0"/>'); else x = x.replace(/<pageMargins\b[^>]*?\/>/, t => t + '<pageSetup paperSize="1" orientation="landscape" fitToWidth="1" fitToHeight="0"/>'); } x = x.replace(/<hyperlink\b[^>]*?(?:\/>|>\s*<\/hyperlink>)/g, t => { const l = D((t.match(/location="([^"]+)"/) || [, ''])[1]); if (l && fuera.some(f => l.startsWith(f.n + '!') || l.startsWith("'" + f.n + "'!"))) { quita.push(t.match(/ref="([A-Z]+\d+)/)[1]); return ''; } return t; }).replace(/<hyperlinks>\s*<\/hyperlinks>/, '');
    quita.forEach(r => { x = x.replace(new RegExp('<c r="' + r + '"([^>]*?)(?:/>|>[\\s\\S]*?</c>)'), (_, at) => `<c r="${r}"${at.replace(/\s+t="[^"]*"/, '').replace(/\s*\/$/, '')}/>`); }); x = x.replace(/<c r="([A-Z]+\d+)"([^>]*?)>(?:(?!<\/c>)[\s\S])*?VOLVER AL ÍNDICE(?:(?!<\/c>)[\s\S])*?<\/c>/g, (_, r, at) => `<c r="${r}"${at.replace(/\s+t="[^"]*"/, '')}/>`); partes[h.p] = x; });
  if (partes['docProps/app.xml']) partes['docProps/app.xml'] = partes['docProps/app.xml'].replace(/<(HeadingPairs|TitlesOfParts)>[\s\S]*?<\/\1>/g, '');
  /* solo se conservan las partes alcanzables desde el libro */
  const vis = new Set(['[Content_Types].xml', '_rels/.rels']), cola = [['', '_rels/.rels']]; while (cola.length) { const [b, r] = cola.pop(); (partes[r] || '').replace(/<Relationship\b[^>]*>/g, t => { if (/TargetMode="External"/.test(t)) return ''; const q = ruta(b, t.match(/Target="([^"]+)"/)[1]); if (!vis.has(q)) { vis.add(q); const rr = relDe(q); if (partes[rr]) { vis.add(rr); cola.push([q, rr]); } } return ''; }); }
  for (const p in partes) if (!vis.has(p)) delete partes[p]; const im = {}; for (const p in imgs) if (vis.has(p)) im[p] = imgs[p];
  partes['[Content_Types].xml'] = partes['[Content_Types].xml'].replace(/<Override\b[^>]*PartName="\/([^"]+)"[^>]*?(?:\/>|>\s*<\/Override>)/g, (t, p) => partes[p] === undefined && !im[p] ? '' : t);
  return im;
}

/* ---------- estilos nuevos al final de styles.xml: no toca los que ya usa la calculadora ---------- */
function estilos(partes) {
  let s = partes['xl/styles.xml']; const mete = (tag, x) => { let n = 0; const re = new RegExp(`<${tag}\\b([^>]*?)(/>|>([\\s\\S]*?)</${tag}>)`), m = s.match(re); if (!m && tag === 'numFmts') { s = s.replace(/<fonts\b/, `<numFmts count="1">${x}</numFmts><fonts`); return 0; } if (!m) { s = s.replace(/<tableStyles|<colors|<extLst|<\/styleSheet>/, t => `<${tag} count="1">${x}</${tag}>` + t); return 0; }
    n = +((m[1].match(/count="(\d+)"/) || [])[1] || 0); s = s.replace(re, () => `<${tag}${m[1].replace(/\s*count="\d+"/, '')} count="${n + 1}">${m[3] || ''}${x}</${tag}>`); return n; };
  const E = {fuente:(c, z, b) => mete('fonts', `<font>${b ? '<b/>' : ''}<sz val="${z}"/><color rgb="FF${c}"/><name val="Calibri"/><family val="2"/></font>`), relleno:c => mete('fills', `<fill><patternFill patternType="solid"><fgColor rgb="FF${c}"/><bgColor indexed="64"/></patternFill></fill>`),
    borde:c => mete('borders', '<border>' + ['left', 'right', 'top', 'bottom'].map(q => `<${q} style="thin"><color rgb="FF${c}"/></${q}>`).join('') + '<diagonal/></border>'),
    xf:(f, r, b, al, nf) => mete('cellXfs', `<xf numFmtId="${nf || 0}"${nf ? ' applyNumberFormat="1"' : ''} fontId="${f}" fillId="${r}" borderId="${b}" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment ${al}/></xf>`),
    dxf:(c, f) => mete('dxfs', `<dxf><font><b/><color rgb="FF${c}"/></font><fill><patternFill patternType="solid"><fgColor rgb="FF${f}"/><bgColor rgb="FF${f}"/></patternFill></fill></dxf>`),
    formato:f => { const i = Math.max(199, ...[...s.matchAll(/<numFmt\b[^>]*numFmtId="(\d+)"/g)].map(m => +m[1])) + 1; mete('numFmts', `<numFmt numFmtId="${i}" formatCode="${X(f).replace(/"/g, '&quot;')}"/>`); return i; },
    dxfN:f => { const i = Math.max(299, ...[...s.matchAll(/<numFmt\b[^>]*numFmtId="(\d+)"/g)].map(m => +m[1])) + 1; return mete('dxfs', `<dxf><numFmt numFmtId="${i}" formatCode="${X(f)}"/></dxf>`); }, dxfC:c => mete('dxfs', `<dxf><font><color rgb="FF${c}"/></font></dxf>`),
    copia:(i, al) => { const x = E.lista()[i]; const a = x.match(/<alignment\b([^>]*?)\/?>/); const at = (a ? a[1] : '').replace(/\s*(wrapText|shrinkToFit)="[^"]*"/g, '') + ' ' + al; const base = x.replace(/<alignment\b[^>]*?(\/>|>\s*<\/alignment>)/, '').replace(/^<xf\b([^>]*?)\s*(\/>|>)/, (_, q, c) => `<xf${q.replace(/\s*applyAlignment="[^"]*"/, '')} applyAlignment="1"${c === '/>' ? '></xf>' : '>'}`); return mete('cellXfs', base.replace(/^(<xf\b[^>]*>)/, `$1<alignment${at}/>`)); },
    lista:() => s.match(/<cellXfs\b[\s\S]*?<\/cellXfs>/)[0].match(/<xf\b[^>]*?\/>|<xf\b[\s\S]*?<\/xf>/g), fuentes:() => s.match(/<fonts\b[\s\S]*?<\/fonts>/)[0].match(/<font\b[^>]*?\/>|<font>[\s\S]*?<\/font>|<font\s[\s\S]*?<\/font>/g), fin:() => { partes['xl/styles.xml'] = s; }};
  return E;
}

/* ---------- renglones que necesita un texto en un ancho de columna ---------- */
function renglones(t, ancho, pt, negr) { const n = Math.max(1, ancho * 11 / pt * (negr ? .92 : 1)); return String(t).split('\n').reduce((k, l) => { let r = 1, a = 0; l.split(' ').forEach(w => { const q = w.length; if (a && a + 1 + q > n) { r++; a = q; } else a += (a ? 1 : 0) + q; while (a > n) { r++; a -= n; } }); return k + r; }, 0); }
/* sube el alto de las filas donde un dato escrito o un texto calculado no cabe */
function ajustar(partes, hoja, escritas) {
  let x = partes[hoja]; const E = estilos(partes), xf = E.lista(), fu = E.fuentes(), an = {}, un = {}, tapa = new Set(), alto = {}, sube = {}, nuevo = {}, hechos = {};
  const def = +((x.match(/defaultColWidth="([\d.]+)"/) || [])[1] || 9), hdef = +((x.match(/defaultRowHeight="([\d.]+)"/) || [])[1] || 15);
  x.replace(/<col\b[^>]*>/g, t => { const a = +t.match(/min="(\d+)"/)[1], b = +t.match(/max="(\d+)"/)[1], w = (t.match(/width="([\d.]+)"/) || [])[1]; for (let i = a; i <= Math.min(b, 300); i++) an[i] = +(w || def); return ''; });
  x.replace(/<mergeCell ref="([A-Z]+)(\d+):([A-Z]+)(\d+)"/g, (_, a, r, b, q) => { un[a + r] = [colN(a), +r, colN(b), +q]; return ''; }); x.replace(/<row\b[^>]*>/g, t => { alto[t.match(/ r="(\d+)"/)[1]] = +((t.match(/ ht="([\d.]+)"/) || [])[1] || hdef); return ''; });
  x.replace(CEL, (t, c, r, at, q) => { const ref = c + r, esc = escritas.has(ref); if (!q || !(esc || /t="str"/.test(at))) return ''; const txt = /<f/.test(q) ? plano((q.match(/<v>([\s\S]*?)<\/v>/) || [, ''])[1]) : /t="inlineStr"/.test(at) ? plano(q) : ''; if (txt.length < 6) return '';
    const i = +((at.match(/ s="(\d+)"/) || [])[1] || 0), f = fu[+((xf[i] || '').match(/fontId="(\d+)"/) || [, 0])[1]] || '', pt = +((f.match(/<sz val="([\d.]+)"/) || [])[1] || 11), m = un[ref]; let w = 0; for (let k = m ? m[0] : colN(c); k <= (m ? m[2] : colN(c)); k++) w += an[k] || def;
    const wrap = /wrapText="(1|true)"/.test(xf[i] || ''), n = renglones(txt, w - 1.5, pt, /<b(\/>| val="1"| val="true"|>)/.test(f)); if (n < 2) return ''; if (!wrap) { if (!esc) return ''; nuevo[ref] = i; }
    let h = 0; const r2 = m ? m[3] : +r; for (let k = +r; k <= r2; k++) h += alto[k] === undefined ? hdef : alto[k]; const nec = n * pt * 1.3 + 5; if (nec > h) sube[r2] = Math.max(sube[r2] || 0, Math.min(409, (alto[r2] || hdef) + nec - h)); return ''; });
  for (const r in nuevo) { const i = nuevo[r]; if (!(i in hechos)) hechos[i] = E.copia(i, 'wrapText="1"'); x = x.replace(`<c r="${r}"`, `<c r="${r}" data-s="${hechos[i]}"`).replace(new RegExp(`<c r="${r}" data-s="(\\d+)"([^>]*?) s="\\d+"`), `<c r="${r}" s="$1"$2`).replace(/ data-s="(\d+)"/, ' s="$1"'); }
  x = x.replace(/<row\b[^>]*>/g, t => { const r = t.match(/ r="(\d+)"/)[1]; if (!sube[r]) return t; return t.replace(/ (ht|customHeight)="[^"]*"/g, '').replace(/<row/, `<row ht="${sube[r].toFixed(2)}" customHeight="1"`); });
  E.fin(); partes[hoja] = x;
}

/* ---------- hoja «Proyecto y cambios»: datos del trabajo, valor con que se generó cada dato y registro de correcciones ---------- */
function hojaCambios(partes, paq, valores, cab) {
  const wb = partes['xl/workbook.xml'], rel = partes['xl/_rels/workbook.xml.rels']; let nom = 'Proyecto y cambios'; const dest = {}; rel.replace(/<Relationship\b[^>]*>/g, t => { dest[t.match(/Id="([^"]+)"/)[1]] = ruta('xl/workbook.xml', t.match(/Target="([^"]+)"/)[1]); return ''; });
  const hoja = [...wb.matchAll(/<sheet\b[^>]*>/g)].map(m => m[0]).find(t => dest[t.match(/r:id="([^"]+)"/)[1]] === paq.h), nh = "'" + D(hoja.match(/\bname="([^"]+)"/)[1]).replace(/'/g, "''") + "'!";
  const ss = []; (partes['xl/sharedStrings.xml'] || '').replace(/<si\b[^>]*?(?:\/>|>([\s\S]*?)<\/si>)/g, (_, t) => { ss.push(plano(t)); return ''; });
  const T = {}, esIn = new Set(Object.values(paq.c)); let tit = ''; partes[paq.h].replace(CEL, (_, c, r, at, q) => { if (!q || /<f/.test(q) || esIn.has(c + r)) return ''; const t = /t="s"/.test(at) ? ss[+(q.match(/<v>(\d+)/) || [, -1])[1]] : /t="inlineStr"/.test(at) ? plano(q) : ''; if (t && t.trim()) { (T[r] || (T[r] = {}))[colN(c)] = t.replace(/\s+/g, ' ').trim(); if (!tit && /·|—|[-.]\d/.test(t) && t.length > 8) tit = t; } return ''; });
  const cel = Object.entries(paq.c).map(([k, r]) => { const m = r.match(/([A-Z]+)(\d+)/); return {k, r, c:colN(m[1]), f:+m[2], v:valores[k]}; }).filter(x => x.v !== undefined), porFila = {}; cel.forEach(x => { porFila[x.f] = (porFila[x.f] || 0) + 1; });
  const lista = cel.filter(x => x.v !== '' || (porFila[x.f] < 3 && cel.length <= 90)), corto = lista.slice(0, 400); corto.sort((a, b) => a.f - b.f || a.c - b.c);
  const rot = x => { const f = T[x.f] || {}; let a = ''; for (let c = x.c - 1; c > 0; c--) if (f[c] && f[c].length > 2 && f[c].length > a.length) a = f[c]; if (!a) for (let c = x.c - 1; c > 0; c--) if (f[c]) { a = f[c]; break; } if (porFila[x.f] > 1 || !a) for (let r = x.f - 1; r > Math.max(0, x.f - 60); r--) if (T[r] && T[r][x.c]) { const q = T[r][x.c]; if (!/^(valor|dato)$/i.test(q)) a += (a ? ' · ' : '') + (q.length < 3 || /unidad/i.test(q) ? 'unidad' : q); break; } return (a || 'Celda ' + x.r).slice(0, 160); };
  const E = estilos(partes), bo = E.borde('DCD2B9'), n0 = 0, neg = E.relleno('0C0C0C'), oro = E.relleno('FBF3DC'), blanco = E.relleno('FFFFFF'), izq = 'vertical="center" wrapText="1" horizontal="left"', cen = 'vertical="center" wrapText="1" horizontal="center"';
  const S = {tit:E.xf(E.fuente('35C3F3', 16, 1), neg, n0, izq + ' indent="1"'), sub:E.xf(E.fuente('E9DFC4', 10), neg, n0, izq + ' indent="1"'), sec:E.xf(E.fuente('8C6820', 12, 1), blanco, n0, 'vertical="center" horizontal="left"'), cab:E.xf(E.fuente('35C3F3', 10, 1), neg, bo, izq), eti:E.xf(E.fuente('1A1A1A', 10, 1), blanco, bo, izq), txt:E.xf(E.fuente('1A1A1A', 10), blanco, bo, izq), ent:E.xf(E.fuente('1A1A1A', 11), oro, bo, izq), fec:E.xf(E.fuente('1A1A1A', 10), blanco, bo, cen, 14), cen:E.xf(E.fuente('1A1A1A', 10), blanco, bo, cen), nota:E.xf(E.fuente('6A5F48', 9), blanco, n0, izq)};
  const dx = E.dxf('9C5700', 'FCE8BE'); E.fin();
  const L = 'ABCDEFG', filas = [], une = []; let r = 0; const cx = (c, v, s, f) => { const q = `<c r="${L[c]}${r}" s="${s}"`; return f ? `${q}><f>${X(f)}</f></c>` : v === '' || v === undefined || v === null ? q + '/>' : typeof v === 'number' ? `${q}><v>${v}</v></c>` : `${q} t="inlineStr"><is><t xml:space="preserve">${X(v)}</t></is></c>`; };
  const fila = (cs, h) => { filas.push(`<row r="${r}" ht="${h}" customHeight="1">${cs.join('')}</row>`); }, ancha = (v, s, h, a, b) => { r++; const cs = []; for (let c = 0; c < 7; c++) cs.push(cx(c, c === 0 ? v : '', s)); une.push(`A${r}:G${r}`); fila(cs, h); };
  ancha('Proyecto y control de cambios', S.tit, 30); ancha(tit || paq.f || '', S.sub, 20 * renglones(tit, 120, 10)); r++;
  ancha('Datos del trabajo', S.sec, 22); [['Proyecto', cab.proyecto], ['Cliente', cab.cliente], ['Responsable', cab.responsable], ['Fecha', cab.fecha], ['Notas', cab.notas]].forEach(([a, v]) => { r++; const cs = [cx(0, a, S.eti), cx(1, '', S.eti), cx(2, v || '', S.ent)]; for (let c = 3; c < 7; c++) cs.push(cx(c, '', S.ent)); une.push(`A${r}:B${r}`, `C${r}:G${r}`); fila(cs, Math.max(20, renglones(v || '', 88, 11) * 15 + 5)); }); r++;
  ancha('Datos de la calculadora: con qué valor se generó y cuál tiene ahora', S.sec, 22); r++; fila(['Celda', 'Dato', '', '', 'Al generar', 'Ahora', 'Estado'].map((t, c) => cx(c, t, S.cab)), 20); une.push(`B${r}:D${r}`); const f0 = r + 1;
  corto.forEach(x => { r++; const t = rot(x), n = paq.t && paq.t.includes(x.r) ? null : num(x.v), q = nh + '$' + x.r.replace(/(\d+)/, '$$$1'); fila([cx(0, x.r, S.cen), cx(1, t, S.txt), cx(2, '', S.txt), cx(3, '', S.txt), cx(4, x.v === '' ? '' : n === null ? (fecha(x.v) || x.v) : n, n === null && fecha(x.v) ? S.fec : S.cen), cx(5, 0, n === null && fecha(x.v) ? S.fec : S.cen, `IF(${q}="","",${q})`), cx(6, 0, S.cen, `IF(E${r}&""=F${r}&"","Sin cambio","Cambiado")`)], Math.max(18, renglones(t, 52, 10) * 13.5 + 5, renglones(x.v, 16, 10) * 13.5 + 5)); une.push(`B${r}:D${r}`); });
  const f1 = Math.max(f0, r); if (lista.length > corto.length) ancha(`Se muestran los primeros ${corto.length} de ${lista.length} datos.`, S.nota, 16); r++;
  ancha('Registro de correcciones', S.sec, 22); r++; fila(['Fecha', 'Dato o celda que corrigió', '', 'Antes', 'Después', 'Motivo', 'Hecho por'].map((t, c) => cx(c, t, S.cab)), 20); une.push(`B${r}:C${r}`); for (let i = 0; i < 12; i++) { r++; fila([0, 1, 2, 3, 4, 5, 6].map(c => cx(c, '', S.ent)), 22); une.push(`B${r}:C${r}`); }
  ancha('Cambie los datos en la hoja Panel: los resultados se recalculan solos y aquí queda marcado qué dato cambió.', S.nota, 18);
  let k = 1; while (partes[`xl/worksheets/sheet${k}.xml`] !== undefined) k++; const p = `xl/worksheets/sheet${k}.xml`;
  partes[p] = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetPr><tabColor rgb="FF35C3F3"/><pageSetUpPr fitToPage="1"/></sheetPr><dimension ref="A1:G${r}"/><sheetViews><sheetView showGridLines="0" workbookViewId="0"/></sheetViews><sheetFormatPr defaultRowHeight="15"/><cols><col min="1" max="1" width="13" customWidth="1"/><col min="2" max="2" width="24" customWidth="1"/><col min="3" max="3" width="16" customWidth="1"/><col min="4" max="4" width="14" customWidth="1"/><col min="5" max="6" width="19" customWidth="1"/><col min="7" max="7" width="17" customWidth="1"/></cols><sheetData>${filas.join('')}</sheetData><mergeCells count="${une.length}">${une.map(u => `<mergeCell ref="${u}"/>`).join('')}</mergeCells><conditionalFormatting sqref="G${f0}:G${f1}"><cfRule type="cellIs" dxfId="${dx}" priority="1" operator="equal"><formula>"Cambiado"</formula></cfRule></conditionalFormatting><printOptions horizontalCentered="1"/><pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/><pageSetup paperSize="1" orientation="portrait" fitToWidth="1" fitToHeight="0"/></worksheet>`;
  let id = 1; while (dest['rId' + id]) id++; const sid = Math.max(...[...wb.matchAll(/sheetId="(\d+)"/g)].map(m => +m[1])) + 1;
  partes['xl/_rels/workbook.xml.rels'] = rel.replace('</Relationships>', `<Relationship Id="rId${id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="/xl/worksheets/sheet${k}.xml"/></Relationships>`);
  partes['xl/workbook.xml'] = wb.replace('</sheets>', `<sheet xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" name="${X(nom)}" sheetId="${sid}" r:id="rId${id}"/></sheets>`);
  partes['[Content_Types].xml'] = partes['[Content_Types].xml'].replace('</Types>', `<Override PartName="/${p}" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`);
}

/* paq: {z: partes comprimidas, m: {ruta: huella de imagen}, h: ruta de la hoja, c: {clave: celda}}; img: {huella: base64}; op: {cab, simple} */
function armar(paq, img, valores, F, op) {
  F = F || g.fflate; op = op || {}; const partes = JSON.parse(F.strFromU8(F.inflateSync(b64(paq.z)))), z = {}; let puestos = 0, imgs = paq.m || {};
  /* un solo recorrido de la hoja, para que las de miles de celdas salgan rápido */
  const poner = {}; for (const k in paq.c) if (valores[k] !== undefined) poner[paq.c[k]] = valores[k];
  partes[paq.h] = partes[paq.h].replace(/<c r="([A-Z]+\d+)"([^>]*?)(\/>|>[\s\S]*?<\/c>)/g, (t, r, at) => {
    if (!(r in poner)) return t; const v = poner[r], a = `<c r="${r}"${at.replace(/\s+t="[^"]*"/, '').replace(/\s*\/$/, '')}`; if (v === '') return a + '/>'; puestos++;
    const n = paq.t && paq.t.includes(r) ? null : num(v) === null ? fecha(v) : num(v); return n === null ? `${a} t="inlineStr"><is><t xml:space="preserve">${X(v)}</t></is></c>` : `${a}><v>${n}</v></c>`; });
  if (paq.a !== undefined && (partes['xl/workbook.xml'].match(/<sheet\b/g) || []).length > 20) imgs = podar(partes, imgs, paq.h);
  let sup = null; if (!op.simple) { hojaCambios(partes, paq, valores, op.cab || {});
    const txt = r => !!(paq.t && paq.t.includes(r)), conv = (r, v) => { v = String(v); if (v === '') return ''; if (txt(r)) return v; const n = num(v); return n === null ? (fecha(v) || v) : n; };
    const listas = new Set(); (partes[paq.h].match(/<dataValidation\b[^>]*type="list"[^>]*>/g) || []).forEach(v => (v.match(/sqref="([^"]+)"/) || [, ''])[1].split(/\s+/).forEach(z => { const [a, b] = z.split(':'), m = a.match(/([A-Z]+)(\d+)/), n = b && b.match(/([A-Z]+)(\d+)/); if (!m) return; for (let r = +m[2]; r <= (n ? +n[2] : +m[2]); r++) listas.add(m[1] + r); }));
    sup = g.CIU_XLS.aplicar(partes, paq, {estilos, renglones, motor:g.MOTOR_HOJA, valor:r => conv(r, poner[r] === undefined ? '' : poner[r]), convierte:conv, lista:r => listas.has(r)}, op); }
  let w = partes['xl/workbook.xml'].replace(/<calcPr[^>]*?(\/>|>\s*<\/calcPr>)/, ''); const cp = '<calcPr calcId="191029" fullCalcOnLoad="1"/>';
  const sig = w.search(/<(oleSize|customWorkbookViews|pivotCaches|extLst)\b|<\/workbook>/); w = w.slice(0, sig) + cp + w.slice(sig);
  if (paq.a !== undefined) { const rel = partes['xl/_rels/workbook.xml.rels'], act = [...w.matchAll(/<sheet\b[^>]*r:id="([^"]+)"/g)].findIndex(m => ruta('xl/workbook.xml', rel.match(new RegExp('<Relationship\\b(?=[^>]*Id="' + m[1] + '")[^>]*Target="([^"]+)"'))[1]) === paq.h);
    if (op.simple) w = w.replace(/(<workbookView\b[^>]*?)\s+activeTab="\d+"/, '$1').replace(/\s+firstSheet="\d+"/, '').replace(/<workbookView\b/, `<workbookView activeTab="${act}"`);
    for (const p in partes) if (/^xl\/worksheets\/[^/]+\.xml$/.test(p)) { if (op.simple) partes[p] = partes[p].replace(/(<sheetView\b[^>]*?)\s+tabSelected="[^"]*"/, '$1'); if (op.simple && p === paq.h) partes[p] = partes[p].replace(/<sheetView\b/, '<sheetView tabSelected="1"'); } }
  partes['xl/workbook.xml'] = w;
  /* resultados ya escritos: la vista previa del teléfono y los lectores que no calculan muestran el caso completo */
  let calc = null; try { calc = g.MOTOR_HOJA.recalcular(partes); } catch (e) { for (const p in partes) if (/^xl\/worksheets\/[^/]+\.xml$/.test(p)) partes[p] = partes[p].replace(/(<f\b[^>]*\/>|<\/f>)\s*<v>[^<]*<\/v>/g, '$1'); }
  const analisis = sup && sup.lee ? sup.lee(partes) : null; if (op.soloAnalisis) return {analisis, sup};
  if (!op.simple) ajustar(partes, paq.h, new Set(Object.keys(poner)));
  Object.keys(partes).sort((a, b) => (b === '[Content_Types].xml') - (a === '[Content_Types].xml')).forEach(p => { z[p] = [F.strToU8(partes[p]), {level:6}]; });
  for (const p in imgs) z[p] = [b64(img[imgs[p]]), {level:0}];
  return {datos:F.zipSync(z), puestos, calc, sup, analisis, partes:op.partes ? partes : null};
}
/* en el paquete sin internet el navegador no deja usar fetch: cada archivo de xl/ va también como .js (para_archivo.js) */
const porScript = u => new Promise((ok, mal) => { const e = document.createElement('script'), k = u.replace(/^xl\/|\.json$/g, ''); e.src = 'xl/' + k + '.js'; e.onload = () => { const d = (window.CIU_XLD || {})[k]; d ? ok(d) : mal(new Error(u)); }; e.onerror = () => mal(new Error(u)); document.head.appendChild(e); });
const memo = {}; const traer = u => memo[u] || (memo[u] = typeof location !== 'undefined' && location.protocol === 'file:' ? porScript(u).catch(e => { delete memo[u]; throw e; }) : fetch(u).then(r => { if (!r.ok) throw new Error(u); return r.json(); }).catch(e => { delete memo[u]; throw e; }));
/* desde la app: página y código de la calculadora abierta */
async function generar(k, code, valores, cab, mas) { const p = await traer('xl/' + k + '.json'), q = p[code]; if (!q) throw new Error('sin Excel: ' + code);
  const tit = p['*']; const paq = tit ? Object.assign({}, tit, q) : q; const im = Object.assign({}, ...await Promise.all((paq.i || []).map(n => traer('xl/' + k + '_i' + n + '.json')))); return Object.assign(armar(paq, im, valores, null, Object.assign({cab}, mas)), {nombre:paq.f}); }
g.CIU_XL = {leer, armar, generar, traer}; if (typeof module !== 'undefined') module.exports = g.CIU_XL;
})(typeof window !== 'undefined' ? window : globalThis);
