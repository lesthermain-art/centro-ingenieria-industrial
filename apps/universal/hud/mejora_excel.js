/* Corrige las calculadoras Excel ya hechas sin rehacerlas: recibe las partes XML de un libro y devuelve cuántos cambios hizo.
   Sirve igual para los .xlsx de la biblioteca y para las plantillas de xl/.  Uso: mejorar(partes, {pagina, codigo, hoja}) */
'use strict';
const des = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const celda = r => new RegExp('<c r="' + r + '"([^>]*?)(?:/>|>([\\s\\S]*?)</c>)');

/* ---- texto con subíndices: celda <-> marcado  x_{i}  x^{2} ---- */
function marcado(si) { if (!/<r>/.test(si)) return des((si.match(/<t[^>]*>([\s\S]*?)<\/t>/) || [, ''])[1]);
  return [...si.matchAll(/<r>([\s\S]*?)<\/r>/g)].map(m => { const t = des((m[1].match(/<t[^>]*>([\s\S]*?)<\/t>/) || [, ''])[1]); return /vertAlign val="subscript"/.test(m[1]) ? '_{' + t + '}' : /vertAlign val="superscript"/.test(m[1]) ? '^{' + t + '}' : t; }).join(''); }
function rico(txt, rpr) { return '<is>' + txt.split(/([_^]\{[^}]*\})/).filter(x => x !== '').map(x => { const v = /^[_^]\{/.test(x) ? (x[0] === '_' ? 'subscript' : 'superscript') : ''; return `<r><rPr>${rpr}${v ? `<vertAlign val="${v}"/>` : ''}</rPr><t xml:space="preserve">${esc(v ? x.slice(2, -1) : x)}</t></r>`; }).join('') + '</is>'; }
function leerTexto(p, hoja, ref) { const m = p[hoja].match(celda(ref)); if (!m || !m[2]) return null; const s = /t="s"/.test(m[1]) ? sst(p)[+m[2].match(/<v>(\d+)/)[1]] : m[2]; return {xml:s, txt:marcado(s), at:m[1]}; }
const sst = p => [...p['xl/sharedStrings.xml'].matchAll(/<si\b[^>]*?(?:\/>|>([\s\S]*?)<\/si>)/g)].map(m => m[1] || '');
function editar(p, hoja, ref, f) { const c = leerTexto(p, hoja, ref); if (!c) throw new Error('sin texto en ' + ref); const n = f(c.txt); if (n === c.txt) return 0;
  const q = c.xml.match(/<rPr>([\s\S]*?)<\/rPr>/), rpr = q ? q[1].replace(/<vertAlign[^>]*>/, '') : '<rFont val="Cambria Math"/><color rgb="001A1A1A"/><sz val="11"/>';
  p[hoja] = p[hoja].replace(celda(ref), () => `<c r="${ref}"${c.at.replace(/\s+t="[^"]*"/, '')} t="inlineStr">${rico(n, rpr)}</c>`); return 1; }

/* ---- correcciones puntuales de fórmulas escritas ---- */
const rep = (a, b) => t => { if (!(a instanceof RegExp ? new RegExp(a.source).test(t) : t.includes(a))) throw new Error('no está «' + a + '» en «' + t + '»'); return t.replace(a, b); };
const rango = (c, a, b) => Array.from({length:b - a + 1}, (_, i) => c + (a + i));
const flujo = t => t.replace(/(^|Σ |\+ |donde: )C_\{(k|0|n)\}/g, '$1F_{$2}');
const TEXTOS = {
  l05:{'P-03':{F25:rep('Q · t', 'Q_{d} · t'), B10:rep('√(Q · t', '√(Q_{d} · t'), }, 'H-02':{F24:(t => / 86\.4$/.test(t) ? t : t + ' / 86.4')}, 'H-03':{F24:(t => / 86\.4$/.test(t) ? t : t + ' / 86.4')}},
  l04:{'A-04':{F26:rep('Δp · p)', 'Δp · (p + 1.013))'), F27:rep('d^{5} p)', 'd^{5} (p + 1.013))'), F32:rep('/ p / A', '/ (p + p_{atm}) / A'), B41:rep('bar abs]', 'p en bar absolutos = manométrica + 1.013]')}},
  l08:{'E-02':{C31:rep(/^p$/, 'p_{T}'), F31:rep(/^p = /, 'p_{T} = '), F32:rep('= p ×', '= p_{T} ×'), B49:rep('percentil que quiere conocer o fracción total fuera de especificación', 'percentil que quiere conocer')}},
  l19:{'AT-03':{C42:rep('c_{t}', 'c_{u}'), F42:rep(/^/, 'c_{u} = ')}},
  l12:{'D-03':Object.assign({}, ...rango('C', 43, 58).map(r => ({[r]:rep(/^C_/, 'F_')})), ...rango('F', 43, 58).map(r => ({[r]:rep(/^C_/, 'F_')})), {F34:flujo, F35:flujo, B10:rep('C_{k} = (', 'F_{k} = ('), B70:rep(/^C_/, 'F_'), B71:t => flujo(t).replace('; D_{k}', '; C_{k} = costos de operación del año k (Q); D_{k}'), B74:rep(/^C_/, 'F_'), B75:flujo, B76:flujo, B77:t => flujo(t).replace('; C_{k} = flujo', '; F_{k} = flujo')})}
};
const LISTAS = {'l04 E-03':['D17'], 'l06 P-04':['D16'], 'l08 Z-01':['D18'], 'l14 C-01':['D16']};
const LIBRE = 'Todas las celdas se pueden editar.';
const NOTAS = [
  [/Hojas protegidas sin contraseña \(Revisar ▸ Desproteger hoja\)\.?/g, LIBRE],
  [/La hoja está protegida sin contraseña para que no se borre una fórmula por accidente \(Revisar ▸ Desproteger hoja\)\./g, 'Todas las celdas se pueden editar; si borra una fórmula por accidente, use Deshacer.'],
  [/Todo lo demás está protegido \(sin contraseña\)\./g, LIBRE],
  [/El resto de la hoja está protegida \(sin contraseña\)\./g, LIBRE],
  [/hoja protegida sin contraseña/g, 'todas las celdas se pueden editar'],
  [/Están protegidas: se consultan, no se editan\./g, 'Las calculadoras leen estos valores: si cambia uno, cambia el resultado.']
];

/* Suite Titán: de azul a negro y dorado. El verde, el ámbar y el rojo de los semáforos no cambian. */
const TINTA = {'0F2747':'0C0C0C', '173B6B':'1F1B14', '1264C6':'8C6820', 'E8F1FF':'FBF3DC', 'EDF4FF':'FBF6E8', 'E8EFF8':'F3EFE4', 'EEF2F8':'F4F1EA', 'F5F7FB':'FAF8F3', 'F6F8FC':'FAF8F3', 'F7F9FC':'FAF8F3', '9DBCE6':'D9B45A', 'D8DFEA':'DCD2B9', '5A6781':'6A5F48', '14213A':'1A1A1A', '1F5FA8':'1A1A1A'};
'2C6BD6 0F8E8A 7C4DBA 6A4BA8 1F7FC4 5C6F86 2E8B6E 2A7D9C 5E7F2E 3D7487 4C78A8 5B6B78 8E4F75 2F4F8F C2410C C9522A A23B3B 7D5A44'.split(' ').forEach((c, i) => { TINTA[c] = ['8C6820', 'A67C2E', '6B5B3A', 'B8891E', '4A3D1E'][i % 5]; });
const TITAN = [[/celdas azules/g, 'celdas doradas'], [/la celda azul oscuro/g, 'la celda negra'], [/va en azul oscuro/g, 'va en negro'], [/Celda azul oscuro/g, 'Celda negra'], [/Celda azul\b/g, 'Celda dorada']];

function mejorar(p, o) {
  const n = {proteccion:0, notas:0, texto:0, formulas:0};
  for (const x in p) { if (!/\.xml$/.test(x)) continue; let s = p[x];
    if (/&#\d+;/.test(s)) s = s.replace(/&#(\d+);/g, (t, d) => +d > 126 ? String.fromCodePoint(+d) : t).replace(/^(<\?xml[^>]*encoding=)(["'])[^"']*\2/, '$1$2UTF-8$2');
    s = s.replace(/<(?:sheetProtection|workbookProtection)\b[^>]*?(?:\/>|>\s*<\/(?:sheetProtection|workbookProtection)>)/g, () => { n.proteccion++; return ''; });
    for (const [a, b] of NOTAS) s = s.replace(a, () => { n.notas++; return b; });
    /* Excel escribe «10.» con 0.####: se redondea y se une como texto */
    s = s.replace(/TEXT\(([A-Z]+\d+),"0\.(#+)"\)/g, (_, c, d) => { n.formulas++; return `ROUND(${c},${d.length})`; });
    /* Excel no distingue mayúsculas al buscar: «mW» encontraba primero «MW» (mil millones de veces más) */
    s = s.replace(/(IF\(EXACT\([A-Z$]+[\d$]+,(?:"|&quot;)mW(?:"|&quot;)\),0\.001,)?VLOOKUP\(([A-Z$]+[\d$]+),U_power,2,(?:0|FALSE)\)/g, (t, ya, c) => { if (ya) return t; n.formulas++; return `IF(EXACT(${c},"mW"),0.001,VLOOKUP(${c},U_power,2,0))`; });
    /* listas de números guardados como texto (calibre 8, baudios, AQL): al elegir de la lista, Excel puede escribir un número */
    if (o.hoja === x && LISTAS[o.pagina + ' ' + o.codigo]) s = s.replace(/IFERROR\(MATCH\((D\d+),(\{[^}]*\}|Listas!\$[A-Z]\$\d+:\$[A-Z]\$\d+),0\),(?:"|&quot;){2}\)/g, (t, c, r) => { if (!LISTAS[o.pagina + ' ' + o.codigo].includes(c)) return t; n.formulas++;
      return `IFERROR(MATCH(${c},${r},0),IFERROR(MATCH(${c}&amp;"",${r},0),` + (o.codigo === 'Z-01' ? `IFERROR(MATCH(TEXT(${c},"0.000"),${r},0),IFERROR(MATCH(TEXT(${c},"0.00"),${r},0),IFERROR(MATCH(TEXT(${c},"0.0"),${r},0),"")))))` : '""))'); });
    if (o.pagina === 'titan') {
      if (!/theme/.test(x)) s = s.replace(/((?:rgb|val)="(?:FF|00)?)([0-9A-F]{6})"/g, (t, a, c) => TINTA[c] ? a + TINTA[c] + '"' : t); for (const [a, b] of TITAN) s = s.replace(a, () => { n.notas++; return b; });
      s = s.replace(/(<formula[12]>)=/g, (_, a) => { n.formulas++; return a; });
      s = s.replace(/\((ISNUMBER\([A-Z]+\d+\))\)=1/g, (_, a) => { n.formulas++; return a; });
      s = s.replace(/\bA75\b/g, (t, i, w) => { if (x === 'xl/workbook.xml' ? /name="$/.test(w.slice(i - 6, i)) : /<f\b[^>]*>[^<]*$|<formula\d>[^<]*$|<(c:)?f>[^<]*$/.test(w.slice(Math.max(0, i - 900), i)) && !/[$:A-Z!]$/.test(w[i - 1])) { n.formulas++; return 'AMP_75C'; } return t; });
    }
    p[x] = s; }
  const T = (TEXTOS[o.pagina] || {})[o.codigo]; if (T) for (const r in T) n.texto += editar(p, o.hoja, r, T[r]);
  return n;
}
module.exports = {mejorar, leerTexto, TEXTOS};
