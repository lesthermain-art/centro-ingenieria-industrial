"""Validación de datos para toda entrada (celda desbloqueada) que no tenía, y activa el mensaje de error en todas.
Texto libre: longitud ≤ 60. Celda de unidad sin opciones: no admite dato. Edición XML."""
import openpyxl, glob, sys, zipfile, os, re
from lxml import etree
NS='http://schemas.openxmlformats.org/spreadsheetml/2006/main'; N='{%s}'%NS
RNS='http://schemas.openxmlformats.org/officeDocument/2006/relationships'
ORDER=['sheetPr','dimension','sheetViews','sheetFormatPr','cols','sheetData','sheetCalcPr','sheetProtection','protectedRanges','scenarios','autoFilter','sortState','dataConsolidate','customSheetViews','mergeCells','phoneticPr','conditionalFormatting','dataValidations']
def missing(path):
    wb=openpyxl.load_workbook(path); res={}
    for ws in wb.worksheets:
        if ws.sheet_state!='visible': continue
        cov=set()
        for dv in ws.data_validations.dataValidation:
            for r in dv.sqref.ranges:
                for row in ws.iter_rows(min_row=r.min_row,max_row=r.max_row,min_col=r.min_col,max_col=r.max_col):
                    for c in row: cov.add(c.coordinate)
        merged={}
        for mr in ws.merged_cells.ranges:
            for row in ws.iter_rows(min_row=mr.min_row,max_row=mr.max_row,min_col=mr.min_col,max_col=mr.max_col):
                for c in row:
                    if c.coordinate!=mr.start_cell.coordinate: merged[c.coordinate]=1
        miss=[]
        for row in ws.iter_rows():
            for c in row:
                if c.protection.locked is False and c.coordinate not in cov and c.coordinate not in merged:
                    hdr=ws.cell(c.row,3).value if c.column==5 else None
                    unit_blank=(c.column==5 and c.value is None and ws.cell(c.row,4).protection.locked is False)
                    miss.append((c.coordinate,'nounit' if unit_blank else 'text'))
        if miss: res[ws.title]=miss
    return res
def patch(path, unit_mode=True):
    miss=missing(path)
    z=zipfile.ZipFile(path); infos=z.infolist(); files={i.filename:z.read(i.filename) for i in infos}; z.close()
    wb=etree.fromstring(files['xl/workbook.xml']); wbr=etree.fromstring(files['xl/_rels/workbook.xml.rels'])
    rid={r.get('Id'):r.get('Target') for r in wbr}; n=0
    for sh in wb.find(N+'sheets'):
        t=rid[sh.get('{%s}id'%RNS)]; sp=t.lstrip('/') if t.startswith('/') else 'xl/'+t
        ws=etree.fromstring(files[sp]); changed=False
        dvs=ws.find(N+'dataValidations')
        if dvs is not None:
            for dv in dvs:
                if dv.get('showErrorMessage')!='1': dv.set('showErrorMessage','1'); changed=True
                if not dv.get('errorTitle'):
                    dv.set('errorTitle','Valor no válido'); dv.set('error','Elija una opción de la lista.' if dv.get('type')=='list' else 'Revise el dato: está fuera del rango admitido.')
        cells=miss.get(sh.get('name'),[])
        if cells:
            if dvs is None:
                dvs=etree.Element(N+'dataValidations')
                idx=ORDER.index('dataValidations'); prev=None
                for e in ws:
                    ln=etree.QName(e).localname
                    if ln in ORDER and ORDER.index(ln)<idx: prev=e
                prev.addnext(dvs)
            txt=[c for c,k in cells if k=='text']; nou=[c for c,k in cells if k=='nounit']
            if txt:
                dv=etree.SubElement(dvs,N+'dataValidation',type='textLength',operator='lessThanOrEqual',allowBlank='1',showInputMessage='0',showErrorMessage='1',errorTitle='Texto demasiado largo',error='Escriba un nombre o descripción breve (máximo 60 caracteres).',sqref=' '.join(txt))
                etree.SubElement(dv,N+'formula1').text='60'
            if nou:
                dv=etree.SubElement(dvs,N+'dataValidation',type='textLength',operator='equal',allowBlank='1',showInputMessage='0',showErrorMessage='1',errorTitle='Celda sin dato',error='Este dato no lleva unidad: elija la opción en la celda de la izquierda.',sqref=' '.join(nou))
                etree.SubElement(dv,N+'formula1').text='0'
            n+=len(cells); changed=True
        if dvs is not None: dvs.set('count',str(len(dvs)))
        if changed: files[sp]=etree.tostring(ws,xml_declaration=True,encoding='UTF-8',standalone=True)
    with zipfile.ZipFile(path+'.t','w',zipfile.ZIP_DEFLATED) as zo:
        for i in infos: zo.writestr(i,files[i.filename])
    os.replace(path+'.t',path); return n
if __name__=='__main__':
    tot=0
    for d in sys.argv[1:]:
        for f in sorted(glob.glob(d+'/**/*.xlsx',recursive=True)):
            if 'INDICE' in f: continue
            k=patch(f); tot+=k
            if k: print(k, os.path.basename(f))
    print('TOTAL',tot)
