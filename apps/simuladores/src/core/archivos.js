/* Archivos que entrega cada simulador: Excel con fórmulas vivas e informe PDF con texto buscable. Sin librerías. */
const ARCH = (() => {
  const u8 = s => new TextEncoder().encode(s), CRC = new Uint32Array(256).map((_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n; });
  const crc = b => { let c = ~0; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; };
  const une = p => { const r = new Uint8Array(p.reduce((s, x) => s + x.length, 0)); let o = 0; for (const x of p) { r.set(x, o); o += x.length; } return r; };
  function zip(fs) {
    const A = [], C = []; let off = 0;
    for (const [n, t] of fs) {
      const nm = u8(n), d = typeof t === 'string' ? u8(t) : t, k = crc(d), h = new DataView(new ArrayBuffer(30)), c = new DataView(new ArrayBuffer(46));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x800, true); h.setUint16(12, 0x21, true); h.setUint32(14, k, true); h.setUint32(18, d.length, true); h.setUint32(22, d.length, true); h.setUint16(26, nm.length, true);
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x800, true); c.setUint16(14, 0x21, true); c.setUint32(16, k, true); c.setUint32(20, d.length, true); c.setUint32(24, d.length, true); c.setUint16(28, nm.length, true); c.setUint32(42, off, true);
      A.push(new Uint8Array(h.buffer), nm, d); C.push(new Uint8Array(c.buffer), nm); off += 30 + nm.length + d.length;
    }
    const cc = une(C), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, fs.length, true); e.setUint16(10, fs.length, true); e.setUint32(12, cc.length, true); e.setUint32(16, off, true);
    return une([...A, cc, new Uint8Array(e.buffer)]);
  }
  const X = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- Excel ---------- */
  function excel(sim, v, h, meta = {}) {
    const filas = [], merges = [], names = [], dvs = [], cf = [], alt = {};
    let r = 0;
    const cel = (c, val, s, f) => {
      const ref = c + r;
      if (f !== undefined) return typeof val === 'number' && isFinite(val) ? `<c r="${ref}" s="${s}"><f>${X(f)}</f><v>${val}</v></c>` : typeof val === 'boolean' ? `<c r="${ref}" s="${s}" t="b"><f>${X(f)}</f><v>${+val}</v></c>` : `<c r="${ref}" s="${s}" t="str"><f>${X(f)}</f><v>${X(val ?? '')}</v></c>`;
      if (val === '' || val == null) return `<c r="${ref}" s="${s}"/>`;
      return typeof val === 'number' ? `<c r="${ref}" s="${s}"><v>${val}</v></c>` : `<c r="${ref}" s="${s}" t="inlineStr"><is><t xml:space="preserve">${X(val)}</t></is></c>`;
    };
    const fila = (cs, ht) => { filas.push(`<row r="${r}"${ht ? ` ht="${ht}" customHeight="1"` : ''}>${cs.join('')}</row>`); };
    const alto = (t, w) => Math.max(20, Math.ceil(String(t || '').length / w) * 15 + 5);
    const banda = (t, s, ht) => { r++; fila('BCDE'.split('').map((c, i) => cel(c, i ? '' : t, s)), ht); merges.push(`B${r}:E${r}`); };
    banda('Simulador · ' + sim.n, 1, 34); banda(sim.d, 2, alto(sim.d, 125)); r++; fila([]);
    banda('Datos de entrada', 3, 24); r++; fila([cel('B', 'Dato', 4), cel('C', 'Valor', 4), cel('D', 'Unidad', 4), cel('E', 'Qué se escribe aquí', 4)], 20);
    const ini = r + 1, ent = sim.campos.filter(c => c.k);
    for (const c of ent) {
      r++; const op = c.op && c.op.map(o => Array.isArray(o) ? o[0] : o), nota = (c.n || c.l) + (c.op ? '' : ` Guía: ${c.v}${c.u ? ' ' + c.u : ''} (de ${c.min} a ${c.max}).`);
      const n2 = nota + (c.op && c.op.some(o => Array.isArray(o)) && c.op.length < 9 ? ' ' + c.op.filter(Array.isArray).map(o => o[0] + ' = ' + o[1]).join('; ') + '.' : ''); fila([cel('B', c.l, 5), cel('C', v[c.k], op ? 7 : 6), cel('D', c.u || '', 8), cel('E', n2, 9)], Math.max(alto(n2, 66), alto(c.l, 44)));
      names.push([c.k + '_', `Simulador!$C$${r}`]);
      const pr = `allowBlank="1" showInputMessage="1" showErrorMessage="1" errorTitle="Dato no válido" promptTitle="${X((c.k + (c.u ? ' · ' + c.u : '')).slice(0, 32))}" prompt="${X(nota.slice(0, 250))}" sqref="C${r}"`;
      if (op) { const l = op.join(','); if (l.length < 250) dvs.push(`<dataValidation type="list" ${pr} error="Elige una opción de la lista."><formula1>"${X(l)}"</formula1></dataValidation>`); }
      else dvs.push(`<dataValidation type="decimal" operator="between" ${pr} error="Escribe un número entre ${c.min} y ${c.max}."><formula1>${c.min}</formula1><formula2>${c.max}</formula2></dataValidation>`);
    }
    const fin = r; r++; fila([cel('B', 'Estado', 5), cel('C', 'Completo', 10, `IF(COUNTA(C${ini}:C${fin})=${ent.length},"Completo","Faltan "&(${ent.length}-COUNTA(C${ini}:C${fin}))&" datos")`), cel('D', '', 8), cel('E', 'Los resultados aparecen cuando no falta ningún dato.', 9)], 20); names.push(['listo_', `Simulador!$C$${r}`]);
    r++; fila([]); banda('Resultados', 3, 24); r++; fila([cel('B', 'Resultado', 4), cel('C', 'Valor', 4), cel('D', 'Unidad', 4), cel('E', 'Fórmula', 4)], 20);
    for (const f of h.filas) {
      if (f.g) { r++; fila('BCDE'.split('').map((c, i) => cel(c, i ? '' : f.g, 11)), 21); merges.push(`B${r}:E${r}`); continue; }
      r++; const st = typeof f.v === 'number' ? 12 + Math.min(4, Math.max(0, f.d)) : 10;
      fila([cel('B', f.l, 5), f.x ? cel('C', f.v, st, `IF(listo_="Completo",IFERROR(${FX.aExcel(f.x)},""),"")`) : cel('C', f.v, st + (st === 10 ? 0 : 10)), cel('D', f.u || '', 8), cel('E', (f.mano || '') + (f.x ? '' : (f.mano ? '  ' : '') + '[valor del simulador]'), 9)], Math.max(alto((f.mano || '') + (f.x ? '' : ' [valor del simulador]'), 66), alto(f.l, 44)));
      names.push([f.k + '_', `Simulador!$C$${r}`]);
    }
    if (h.sem.length) {
      r++; fila([]); banda('Verificaciones', 3, 24); r++; fila([cel('B', 'Revisión', 4), cel('C', 'Estado', 4), cel('D', 'Uso', 4), cel('E', 'Criterio', 4)], 20); const a = r + 1;
      for (const s of h.sem) { r++; fila([cel('B', s.l, 5), cel('C', s.ok ? '✔ Cumple' : '✖ No cumple', 10, `IF(listo_="Completo",IFERROR(IF(${FX.aExcel(s.x)},"✔ Cumple","✖ No cumple"),""),"")`), s.ratio ? cel('D', s.rt, 17, `IF(listo_="Completo",IFERROR(${FX.aExcel(s.ratio)},""),"")`) : cel('D', '', 8), cel('E', s.crit, 9)], alto(s.crit, 66)); }
      cf.push(`<conditionalFormatting sqref="C${a}:C${r}"><cfRule type="beginsWith" dxfId="0" priority="1" operator="beginsWith" text="✔"><formula>LEFT(C${a},1)="✔"</formula></cfRule><cfRule type="beginsWith" dxfId="1" priority="2" operator="beginsWith" text="✖"><formula>LEFT(C${a},1)="✖"</formula></cfRule></conditionalFormatting>`);
    }
    if (h.filas.some(f => !f.g && !f.x)) { r++; fila([]); banda('Las filas con [valor del simulador] salen de un análisis paso a paso que Excel no repite. Si cambias datos, vuelve a calcularlas en el simulador.', 2, 34); }
    const NS = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"', CAB = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
    const hoja1 = `${CAB}<worksheet ${NS}><sheetPr><tabColor rgb="FF35C3F3"/><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView showGridLines="0" workbookViewId="0" tabSelected="1"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="C${ini}" sqref="C${ini}"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="18"/><cols><col min="1" max="1" width="2.5" customWidth="1"/><col min="2" max="2" width="50" customWidth="1"/><col min="3" max="3" width="24" customWidth="1"/><col min="4" max="4" width="12" customWidth="1"/><col min="5" max="5" width="74" customWidth="1"/></cols><sheetData>${filas.join('')}</sheetData><mergeCells count="${merges.length}">${merges.map(m => `<mergeCell ref="${m}"/>`).join('')}</mergeCells>${cf.join('')}<dataValidations count="${dvs.length}">${dvs.join('')}</dataValidations><pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/><pageSetup orientation="portrait" fitToHeight="0"/></worksheet>`;
    /* hoja de teoría */
    r = 0; filas.length = 0; const m2 = []; const B2 = (t, s, ht) => { r++; fila([cel('B', t, s)], ht); };
    B2('Base teórica · ' + sim.n, 1, 34); for (const t of sim.teoria || []) B2(t, t.length < 60 && !/[=.]/.test(t) ? 3 : 9, alto(t, 112));
    if (sim.donde) { B2('Donde', 3, 24); sim.donde.forEach(d => B2(d, 9, alto(d, 112))); }
    if (meta.proyecto) B2('Proyecto: ' + meta.proyecto, 9, 20);
    const hoja2 = `${CAB}<worksheet ${NS}><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView showGridLines="0" workbookViewId="0"/></sheetViews><cols><col min="1" max="1" width="2.5" customWidth="1"/><col min="2" max="2" width="125" customWidth="1"/></cols><sheetData>${filas.join('')}</sheetData><pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/><pageSetup orientation="landscape" fitToHeight="0"/></worksheet>`;
    /* hoja de gráfica */
    const S = h.series, hojas = [['Simulador', hoja1], ['Teoría', hoja2]], extra = [];
    if (S.length) {
      r = 0; filas.length = 0; const g = S[0], N = g.x.length, L = 'BCDEFGH'; r++; fila([cel('B', g.t, 1), ...g.ys.map((_, i) => cel(L[i + 1], '', 1))], 30); r++; fila([cel('B', g.xl, 4), ...g.ys.map((y, i) => cel(L[i + 1], y.n, 4))], 34);
      for (let i = 0; i < N; i++) { r++; fila([cel('B', +g.x[i].toPrecision(6), 27), ...g.ys.map((y, q) => cel(L[q + 1], y.y[i] == null || !isFinite(y.y[i]) ? '' : +y.y[i].toPrecision(6), 27))]); }
      hojas.push(['Gráfica', `${CAB}<worksheet ${NS}><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView showGridLines="0" workbookViewId="0"/></sheetViews><cols><col min="1" max="1" width="2.5" customWidth="1"/><col min="2" max="${1 + g.ys.length}" width="20" customWidth="1"/></cols><sheetData>${filas.join('')}</sheetData><pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/><pageSetup orientation="landscape" fitToHeight="0"/><drawing r:id="rId1"/></worksheet>`]);
      const COL = ['1496C4', 'E0554A', '333333', '8FA3AD', 'E0A030'], tx = (t, sz) => `<c:tx><c:rich><a:bodyPr/><a:p><a:pPr><a:defRPr sz="${sz}" b="1"/></a:pPr><a:r><a:rPr lang="es-GT" sz="${sz}" b="1"/><a:t>${X(t)}</a:t></a:r></a:p></c:rich></c:tx><c:overlay val="0"/>`;
      const num = (col, a) => `<c:numRef><c:f>'Gráfica'!$${col}$3:$${col}$${N + 2}</c:f><c:numCache><c:formatCode>General</c:formatCode><c:ptCount val="${N}"/>${a.map((y, i) => y == null || !isFinite(y) ? '' : `<c:pt idx="${i}"><c:v>${+y.toPrecision(6)}</c:v></c:pt>`).join('')}</c:numCache></c:numRef>`;
      const eje = (id, cr, pos, t) => `<c:valAx><c:axId val="${id}"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:delete val="0"/><c:axPos val="${pos}"/><c:majorGridlines><c:spPr><a:ln w="6350"><a:solidFill><a:srgbClr val="E1E6E9"/></a:solidFill></a:ln></c:spPr></c:majorGridlines><c:title>${tx(t, 1000)}</c:title><c:numFmt formatCode="General" sourceLinked="0"/><c:majorTickMark val="out"/><c:minorTickMark val="none"/><c:tickLblPos val="low"/><c:crossAx val="${cr}"/><c:crosses val="autoZero"/><c:crossBetween val="midCat"/></c:valAx>`;
      extra.push(['xl/worksheets/_rels/sheet3.xml.rels', `${CAB}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing1.xml"/></Relationships>`],
        ['xl/drawings/drawing1.xml', `${CAB}<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><xdr:twoCellAnchor><xdr:from><xdr:col>${g.ys.length + 2}</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>1</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from><xdr:to><xdr:col>${g.ys.length + 14}</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>25</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:to><xdr:graphicFrame macro=""><xdr:nvGraphicFramePr><xdr:cNvPr id="2" name="Gráfica"/><xdr:cNvGraphicFramePr/></xdr:nvGraphicFramePr><xdr:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/></xdr:xfrm><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/chart"><c:chart xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:id="rId1"/></a:graphicData></a:graphic></xdr:graphicFrame><xdr:clientData/></xdr:twoCellAnchor></xdr:wsDr>`],
        ['xl/drawings/_rels/drawing1.xml.rels', `${CAB}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/chart" Target="../charts/chart1.xml"/></Relationships>`],
        ['xl/charts/chart1.xml', `${CAB}<c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><c:roundedCorners val="0"/><c:chart><c:title>${tx(g.t, 1300)}</c:title><c:autoTitleDeleted val="0"/><c:plotArea><c:layout/><c:scatterChart><c:scatterStyle val="lineMarker"/><c:varyColors val="0"/>${g.ys.map((y, i) => `<c:ser><c:idx val="${i}"/><c:order val="${i}"/><c:tx><c:strRef><c:f>'Gráfica'!$${L[i + 1]}$2</c:f><c:strCache><c:ptCount val="1"/><c:pt idx="0"><c:v>${X(y.n)}</c:v></c:pt></c:strCache></c:strRef></c:tx><c:spPr><a:ln w="25400"><a:solidFill><a:srgbClr val="${COL[i % 5]}"/></a:solidFill></a:ln></c:spPr><c:marker><c:symbol val="none"/></c:marker><c:xVal>${num('B', g.x)}</c:xVal><c:yVal>${num(L[i + 1], y.y)}</c:yVal><c:smooth val="0"/></c:ser>`).join('')}<c:axId val="111"/><c:axId val="222"/></c:scatterChart>${eje(111, 222, 'b', g.xl)}${eje(222, 111, 'l', g.yl)}</c:plotArea><c:legend><c:legendPos val="b"/><c:overlay val="0"/></c:legend><c:plotVisOnly val="1"/><c:dispBlanksAs val="gap"/></c:chart></c:chartSpace>`]);
    }
    const font = (sz, b, col) => `<font>${b ? '<b/>' : ''}<sz val="${sz}"/><color rgb="FF${col}"/><name val="Calibri"/><family val="2"/></font>`, fill = c => `<fill><patternFill patternType="solid"><fgColor rgb="FF${c}"/><bgColor indexed="64"/></patternFill></fill>`;
    const xf = (n, f, fl, b, hz, w = 1) => `<xf numFmtId="${n}" fontId="${f}" fillId="${fl}" borderId="${b}" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="${hz}" vertical="center"${w ? ' wrapText="1"' : ''}/></xf>`;
    const nf = [164, 165, 4, 166, 167];
    const xfs = [xf(0, 0, 0, 0, 'left', 0), xf(0, 1, 2, 0, 'left', 0), xf(0, 2, 0, 0, 'left'), xf(0, 3, 0, 2, 'left', 0), xf(0, 4, 3, 1, 'center'), xf(0, 0, 0, 1, 'left'), xf(0, 5, 4, 1, 'center'), xf(49, 5, 4, 1, 'center'), xf(0, 0, 0, 1, 'center'), xf(0, 2, 0, 1, 'left'), xf(0, 5, 0, 1, 'center'), xf(0, 5, 5, 1, 'left', 0),
      ...nf.map(n => xf(n, 5, 0, 1, 'center')), xf(9, 0, 0, 1, 'center'), ...Array(4).fill(xf(0, 0, 0, 1, 'center')), ...nf.map(n => xf(n, 0, 5, 1, 'center'))];
    xfs[27] = xf(0, 0, 0, 1, 'center');
    const styles = `${CAB}<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="4"><numFmt numFmtId="164" formatCode="#,##0"/><numFmt numFmtId="165" formatCode="#,##0.0"/><numFmt numFmtId="166" formatCode="#,##0.000"/><numFmt numFmtId="167" formatCode="#,##0.0000"/></numFmts><fonts count="6">${font(11, 0, '1B1F22')}${font(17, 1, 'A5E9FF')}${font(10.5, 0, '4A555C')}${font(13, 1, '0B7FA8')}${font(11, 1, 'FFFFFF')}${font(11, 1, '0B4F69')}</fonts><fills count="6"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${fill('07090B')}${fill('14323F')}${fill('E3F6FD')}${fill('F1F5F7')}</fills><borders count="3"><border><left/><right/><top/><bottom/><diagonal/></border><border>${['left', 'right', 'top', 'bottom'].map(q => `<${q} style="thin"><color rgb="FFD3DCE1"/></${q}>`).join('')}<diagonal/></border><border><left/><right/><top/><bottom style="medium"><color rgb="FF35C3F3"/></bottom><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="${xfs.length}">${xfs.join('')}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles><dxfs count="2"><dxf><font><b/><color rgb="FF14682C"/></font><fill><patternFill><bgColor rgb="FFDCF3E2"/></patternFill></fill></dxf><dxf><font><b/><color rgb="FFB3261E"/></font><fill><patternFill><bgColor rgb="FFFBE2E0"/></patternFill></fill></dxf></dxfs></styleSheet>`;
    const T = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', n = hojas.length;
    return zip([
      ['[Content_Types].xml', `${CAB}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>${hojas.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${S.length ? '<Override PartName="/xl/drawings/drawing1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/><Override PartName="/xl/charts/chart1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawingml.chart+xml"/>' : ''}</Types>`],
      ['_rels/.rels', `${CAB}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${T}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
      ['xl/workbook.xml', `${CAB}<workbook ${NS}><sheets>${hojas.map((x, i) => `<sheet name="${x[0]}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets><definedNames>${names.sort((a, b) => a[0].toLowerCase() < b[0].toLowerCase() ? -1 : 1).map(x => `<definedName name="${x[0]}">${x[1]}</definedName>`).join('')}</definedNames><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`],
      ['xl/_rels/workbook.xml.rels', `${CAB}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${hojas.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${T}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${n + 1}" Type="${T}/styles" Target="styles.xml"/></Relationships>`],
      ['xl/styles.xml', styles], ...hojas.map((x, i) => [`xl/worksheets/sheet${i + 1}.xml`, x[1]]), ...extra]);
  }

  /* ---------- PDF ---------- */
  const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  function pdf(sim, v, h, meta, imagen) {
    const W = 595, H = 842, M = 42, pags = []; let c, y;
    const F = window.FUENTES_PDF, gid = (f, ch) => F[f].m[ch.codePointAt(0)] ?? F[f].m[63], ancho = (s, z, f = 0) => [...String(s)].reduce((a, ch) => a + F[f].w[gid(f, ch)], 0) * z / 1000;
    const rgb = x => [0, 2, 4].map(i => (parseInt(x.substr(i, 2), 16) / 255).toFixed(3)).join(' ');
    const T = (s, x, yy, z = 9, f = 0, col = '1B1F22') => { s = String(s ?? ''); if (s) c.push(`BT /F${f} ${z} Tf ${rgb(col)} rg ${x.toFixed(1)} ${(H - yy).toFixed(1)} Td <${[...s].map(ch => gid(f, ch).toString(16).padStart(4, '0')).join('')}> Tj ET`); };
    const R = (x, yy, w, hh, col) => c.push(`${rgb(col)} rg ${x.toFixed(1)} ${(H - yy - hh).toFixed(1)} ${w.toFixed(1)} ${hh.toFixed(1)} re f`);
    const corta = (s, w, z, f = 0) => { const out = []; let l = ''; for (const p of String(s ?? '').split(/\s+/)) { const t = l ? l + ' ' + p : p; if (ancho(t, z, f) > w && l) { out.push(l); l = p; } else l = t; } if (l) out.push(l); return out.length ? out : ['']; };
    const nueva = () => { c = []; pags.push(c); y = M; if (pags.length > 1) { T(sim.n, M, y + 4, 8, 1, '0B7FA8'); y += 18; } };
    const cabe = n => { if (y + n > H - 46) nueva(); };
    const tit = t => { cabe(60); y += 8; T(t, M, y + 12, 13, 1, '0B7FA8'); y += 18; R(M, y, W - 2 * M, 1.2, '35C3F3'); y += 6; };
    const tabla = (cols, rows) => { for (const row of rows) { const ls = row.map((s, i) => corta(s.t ?? s, (s.h ? W - 2 * M : cols[i]) - 8, 8.6, s.b ? 1 : 0)), n = Math.max(...ls.map(l => l.length)), hh = n * 11 + 5; cabe(hh); if (row[0].h) R(M, y, W - 2 * M, hh, 'EAF6FB'); let x = M; ls.forEach((l, i) => { l.forEach((t, k) => T(t, x + 4, y + 11 + k * 11, 8.6, row[i].b ? 1 : 0, row[i].c || '1B1F22')); x += cols[i]; }); y += hh; R(M, y, W - 2 * M, .5, 'DCE4E8'); } };
    nueva(); R(0, 0, W, 88, '000000'); R(0, 88, W, 2.5, '35C3F3'); T(sim.n, M, 42, 21, 1, 'A5E9FF'); T('Informe del simulador · ' + sim.area, M, 60, 10, 0, 'D5DCE0'); T(meta.fecha, W - M - ancho(meta.fecha, 9), 60, 9, 0, 'D5DCE0'); y = 104;
    if (meta.proyecto) { T('Proyecto: ' + meta.proyecto, M, y + 8, 10.5, 1); y += 16; } if (meta.autor) { T('Elaborado por: ' + meta.autor, M, y + 8, 9.5); y += 15; }
    if (h.sem.length) { const mal = h.sem.filter(s => !s.ok).length; T(mal ? `${mal} de ${h.sem.length} verificaciones no cumple${mal > 1 ? 'n' : ''}` : h.sem.length > 1 ? `Las ${h.sem.length} verificaciones cumplen` : 'La verificación cumple', M, y + 11, 12, 1, mal ? 'B3261E' : '14682C'); y += 20; }
    if (imagen) { const w = W - 2 * M, hh = Math.min(300, w * imagen.h / imagen.w), ww = hh * imagen.w / imagen.h; c.push(`q ${ww.toFixed(1)} 0 0 ${hh.toFixed(1)} ${(M + (w - ww) / 2).toFixed(1)} ${(H - y - hh).toFixed(1)} cm /Im0 Do Q`); y += hh + 8; }
    const fm = (x, d) => typeof x === 'number' ? num(x, d) : String(x);
    if (h.sem.length) { tit('Verificaciones'); tabla([175, 75, 45, 216], h.sem.map(s => [{ t: s.l, b: 1 }, { t: s.ok ? '✔ Cumple' : '✖ No cumple', b: 1, c: s.ok ? '14682C' : 'B3261E' }, s.rt != null && isFinite(s.rt) ? num(s.rt * 100, 0) + ' %' : '', s.crit])); }
    tit('Datos de entrada'); tabla([300, 130, 81], sim.campos.filter(k => k.k).map(k => { const o = k.op && k.op.find(o => Array.isArray(o) && o[0] === v[k.k]); return [k.l, { t: o ? o[1] : typeof v[k.k] === 'number' ? num(v[k.k], (String(+v[k.k].toFixed(4)).split('.')[1] || '').length) : String(v[k.k]), b: 1 }, k.u || '']; }));
    tit('Resultados'); tabla([190, 72, 52, 197], h.filas.map(f => f.g ? [{ t: f.g, b: 1, h: 1, c: '0B4F69' }, '', '', ''] : [f.l, { t: fm(f.v, f.d), b: 1 }, f.u || '', f.mano || '']));
    if (sim.teoria) { tit('Base teórica'); for (const t of sim.teoria) { const e = t.length < 60 && !/[=.]/.test(t); if (e) { cabe(34); y += 5; } for (const l of corta(t, W - 2 * M, 9, +e)) { cabe(13); T(l, M, y + 9, 9, +e, e ? '0B4F69' : undefined); y += 12.5; } } }
    pags.forEach((p, i) => { c = p; T(`Página ${i + 1} de ${pags.length}`, W - M - 60, H - 24, 8, 0, '6B7880'); if (sim.aviso) T(sim.aviso, M, H - 24, 7.5, 0, '6B7880'); });
    const obj = [], add = o => obj.push(o), S = (d, b) => [u8(`<< ${d} /Length ${b.length} >>\nstream\n`), b, u8('\nendstream')];
    add('<< /Type /Catalog /Pages 2 0 R /Lang (es) >>'); add(null);
    F.forEach((f, i) => {
      const n = obj.length + 1, bin = b64(f.b), nom = i ? 'AAAAAB+DejaVuSansCondensed-Bold' : 'AAAAAA+DejaVuSansCondensed';
      add(`<< /Type /Font /Subtype /Type0 /BaseFont /${nom} /Encoding /Identity-H /DescendantFonts [${n + 1} 0 R] /ToUnicode ${n + 4} 0 R >>`);
      add(`<< /Type /Font /Subtype /CIDFontType2 /BaseFont /${nom} /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor ${n + 2} 0 R /CIDToGIDMap /Identity /W [0 [${f.w.join(' ')}]] >>`);
      add(`<< /Type /FontDescriptor /FontName /${nom} /Flags 4 /FontBBox [-1000 -400 1500 1200] /ItalicAngle 0 /Ascent 928 /Descent -236 /CapHeight 729 /StemV ${i ? 140 : 80} /FontFile2 ${n + 3} 0 R >>`);
      add(S(`/Length1 ${bin.length}`, bin));
      const e = Object.entries(f.m).map(([cp, g]) => { let s = ''; const u = String.fromCodePoint(+cp); for (let q = 0; q < u.length; q++) s += u.charCodeAt(q).toString(16).padStart(4, '0'); return `<${g.toString(16).padStart(4, '0')}> <${s}>`; }), bl = []; for (let q = 0; q < e.length; q += 100) bl.push(`${Math.min(100, e.length - q)} beginbfchar\n${e.slice(q, q + 100).join('\n')}\nendbfchar`);
      add(S('', u8(`/CIDInit /ProcSet findresource begin 12 dict begin begincmap /CMapName /U def /CMapType 2 def 1 begincodespacerange <0000> <ffff> endcodespacerange\n${bl.join('\n')}\nendcmap end end`)));
    });
    let im = ''; if (imagen) { add(S(`/Type /XObject /Subtype /Image /Width ${imagen.w} /Height ${imagen.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode`, imagen.d)); im = `/XObject << /Im0 ${obj.length} 0 R >>`; }
    const kids = []; for (const p of pags) { add(S('', u8(p.join('\n')))); add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Contents ${obj.length} 0 R /Resources << /Font << /F0 3 0 R /F1 8 0 R >> ${im} >> >>`); kids.push(obj.length + ' 0 R'); }
    obj[1] = `<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${kids.length} >>`;
    const out = [u8('%PDF-1.5\n%\u00e2\u00e3\n')], pos = []; let o = out[0].length; const mete = x => { out.push(x); o += x.length; };
    obj.forEach((ob, i) => { pos.push(o); mete(u8(`${i + 1} 0 obj\n`)); (Array.isArray(ob) ? ob : [u8(ob)]).forEach(mete); mete(u8('\nendobj\n')); });
    const xr = o; mete(u8(`xref\n0 ${obj.length + 1}\n0000000000 65535 f \n${pos.map(p => String(p).padStart(10, '0') + ' 00000 n \n').join('')}trailer << /Size ${obj.length + 1} /Root 1 0 R >>\nstartxref\n${xr}\n%%EOF`));
    return une(out);
  }
  return { excel, pdf };
})();
function num(x, d = 2) { if (typeof x !== 'number') return x; if (!isFinite(x)) return '–'; const s = Math.abs(x).toFixed(d), [a, b] = s.split('.'); return (x < 0 && +s ? '−' : '') + a.replace(/\B(?=(\d{3})+$)/g, ',') + (b ? '.' + b : ''); }
