import openpyxl,sys,json,re,os,math
from openpyxl.utils import get_column_letter, column_index_from_string
BAD=re.compile(r'(?i:privad|\bterna\b|respuesta modelo|lorem ipsum|escenario de ejemplo|#REF|#N/A|#DIV|#VALUE|#NAME|#¡)|\bTODO\b|XXX|\?\?\?')
def colw(ws,ci):
    d=ws.column_dimensions.get(get_column_letter(ci))
    w=d.width if d and d.width else 8.43
    if d and d.hidden: w=0
    return w
def audit(f):
    out=[]
    try: wb=openpyxl.load_workbook(f)
    except Exception as e: return [('LOAD',str(e))]
    for ws in wb.worksheets:
        vis=ws.sheet_state=='visible'
        merged={}
        for mr in ws.merged_cells.ranges:
            w=sum(colw(ws,c) for c in range(mr.min_col,mr.max_col+1))
            h=0
            for r in range(mr.min_row,mr.max_row+1):
                rd=ws.row_dimensions.get(r); h+= (rd.height if rd and rd.height else 15)
            merged[(mr.min_row,mr.min_col)]=(w,h,mr)
            for r in range(mr.min_row,mr.max_row+1):
                for c in range(mr.min_col,mr.max_col+1):
                    if (r,c)!=(mr.min_row,mr.min_col): merged[(r,c)]=None
        lists=set()
        for dv in ws.data_validations.dataValidation:
            if dv.type=='list':
                for rng in dv.sqref.ranges:
                    for r in range(rng.min_row,rng.max_row+1):
                        for cc in range(rng.min_col,rng.max_col+1): lists.add((r,cc))
        if vis and not ws.protection.sheet: out.append((ws.title,'SIN_PROTECCION'))
        for row in ws.iter_rows():
            for c in row:
                v=c.value
                unlocked = c.protection is not None and c.protection.locked is False
                if vis and unlocked and ws.protection.sheet:
                    if (c.row,c.column) in merged and merged[(c.row,c.column)] is None: continue
                    isl=(c.row,c.column) in lists
                    if v not in (None,'') and not isl: out.append((ws.title,'ENTRADA_CON_VALOR',c.coordinate,str(v)[:40]))
                    if not c.comment: out.append((ws.title,'LISTA_SIN_NOTA' if isl else 'ENTRADA_SIN_NOTA',c.coordinate))
                if isinstance(v,str) and vis and not v.startswith('='):
                    if BAD.search(v): out.append((ws.title,'TEXTO_SOSPECHOSO',c.coordinate,v[:80]))
                    # fit check
                    key=(c.row,c.column)
                    if key in merged and merged[key] is None: continue
                    if key in merged: w,h,_=merged[key]
                    else:
                        w=colw(ws,c.column); rd=ws.row_dimensions.get(c.row); h=rd.height if rd and rd.height else 15
                    sz=(c.font.sz or 11) if c.font else 11
                    cw=len(max(v.split('\n'),key=len))*sz/11*1.05
                    wrap=c.alignment and c.alignment.wrap_text
                    if wrap:
                        lines=sum(max(1,math.ceil(len(l)*sz/11*1.05/max(w,1))) for l in v.split('\n'))
                        need=lines*sz*1.32
                        if need>h*1.15+2: out.append((ws.title,'ALTO_INSUFICIENTE',c.coordinate,round(h),round(need),v[:40]))
                    else:
                        if cw>w*1.08+1:
                            # overflow: cut only if next cell has content
                            nxt=ws.cell(c.row,(merged[key][2].max_col if key in merged else c.column)+1).value
                            if nxt not in (None,'') or (c.alignment and c.alignment.horizontal in ('center','right')):
                                out.append((ws.title,'TEXTO_CORTADO',c.coordinate,round(w),round(cw),v[:40]))
    return out
if __name__=='__main__':
    res={}
    for f in open(sys.argv[1]).read().splitlines():
        r=audit(f)
        res[f]=r
    json.dump(res,open('/home/user/n/tools/audit_out.json','w'),ensure_ascii=False,indent=0)
    import collections
    cnt=collections.Counter(); files=collections.Counter()
    for f,r in res.items():
        for x in r: cnt[x[1]]+=1
        for k in set(x[1] for x in r): files[k]+=1
    print(len(res),'archivos'); 
    for k in cnt: print(k,cnt[k],'en',files[k],'archivos')
