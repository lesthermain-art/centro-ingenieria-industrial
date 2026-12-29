#!/bin/bash
# excel_entrega.sh <app> <k> <carpeta origen con los .xlsx del motor> <carpeta Excel de la entrega>: pasa los Excel a la plantilla superior y prueba el ejemplo en LibreOffice
set -e; cd "$(dirname "$0")"; W=$1; K=$2; T=$(mktemp -d /home/user/exc_XXXX); mkdir -p $T/A/xl $T/B/${K:1}_x; ln -s $W/vendor $T/A/vendor; ln -s $W/datos.js $T/A/datos.js
node -e "const fs=require('fs');for(const f of fs.readdirSync('$W/xl').filter(f=>f.startsWith('$K'))){const s=fs.readFileSync('$W/xl/'+f,'utf8');fs.writeFileSync('$T/A/xl/'+f+'on',s.slice(s.indexOf('=',s.indexOf(')['))+1).replace(/;\s*$/,''))}"
cp -r "$3" $T/B/${K:1}_x/Excel; node biblioteca_excel.js $T/B $T/A "^$K\\|"; mkdir -p "$4"; rm -rf "$4"/*; cp -r $T/B/${K:1}_x/Excel/* "$4"/
mkdir -p $T/ej; K=$K T=$T W=$W node -e "
const fs=require('fs'),A=process.env.T+'/A',K=process.env.K,F=require(A+'/vendor/fflate.js'),XL=require('./excel_vivo.js'),KL=require('./claves.js');global.window={};require(A+'/datos.js');const D=window.DATOS,P=JSON.parse(fs.readFileSync(A+'/xl/'+K+'.json'));
const pg=D.paginas[K][0],s=fs.readFileSync(process.env.W+'/calc/'+pg,'utf8'),i=s.indexOf('var DATA = ')+11;let d=0,e=i,q=0;for(;;e++){const c=s[e];if(q){if(c==='\\\\\\\\')e++;else if(c==='\"')q=0;continue}if(c==='\"')q=1;else if(c==='{')d++;else if(c==='}'&&!--d)break}
const DA=JSON.parse(s.slice(i,e+1));const im=fs.existsSync(A+'/xl/'+K+'_i0.json')?JSON.parse(fs.readFileSync(A+'/xl/'+K+'_i0.json')):{};
for(const c of DA.calcs){const v={};if(c.kind==='mx'){const X=c.ex,t=x=>x==null?'':String(x);for(const k in P[c.code].c){const [q,z]=Object.entries(JSON.parse(k))[0],p=z.split(':');v[k]=t(q==='s'?X[z]:q==='gc'?((X[p[0]]||[])[p[1]]||[])[p[2]]:q==='gx'?((X[p[0]+'_x']||[])[p[1]]||[])[p[2]]:(X[p[0]+'_'+q]||[])[p[1]])}}else c.inputs.forEach(x=>{if(x.g!=null)v['in_'+x.v]=String(x.g)});const a=XL.armar(P[c.code],im,v,F,{partes:1,clave:(KL[K]||{})[c.code],titulo:c.code+' · '+c.name,subtitulo:c.area_t,cab:{}});fs.writeFileSync(process.env.T+'/ej/'+c.code+'.xlsx',a.datos)}"
(cd $T/ej && timeout 900 soffice -env:UserInstallation=file://$T/lo --headless --convert-to xlsx:"Calc MS Excel 2007 XML" --outdir ../ejo *.xlsx >/dev/null 2>&1)
python3 - $T $W $K <<'P'
import sys,glob,os,openpyxl
T=sys.argv[1]; m=0; n=0
for f in sorted(glob.glob(T+'/ejo/*.xlsx')):
    wb=openpyxl.load_workbook(f,data_only=True); n+=1; a=openpyxl.load_workbook(T+'/ej/'+os.path.basename(f),data_only=True)
    if 'Calculadora' in wb.sheetnames:
        for r in wb['Calculadora'].iter_rows(min_col=2, max_col=9):
            if r[0].value == 'Estado de los datos' and isinstance(r[7].value, (int, float)) and r[7].value > 0: m += 1; print(os.path.basename(f), 'datos sin llegar:', r[7].value)
    for ws in wb:
        ocul={openpyxl.utils.get_column_letter(q) for d in ws.column_dimensions.values() if d.hidden for q in range(d.min or 0,(d.max or 0)+1) if q}
        for r in ws.iter_rows():
            for c in r:
                if isinstance(c.value,str) and c.value.startswith('#') and c.value[1:4] in('REF','DIV','VAL','NAM','N/A','NUM') and c.column_letter not in ocul and not (ws.title=='Escenarios' and c.value=='#N/A'): m+=1; print(os.path.basename(f),ws.title,c.coordinate,c.value)
                b=a[ws.title][c.coordinate].value if ws.title in a.sheetnames else None
                if isinstance(b,(int,float)) and isinstance(c.value,(int,float)) and abs(b-c.value)>1e-6*max(1,abs(b)) and c.column_letter not in ocul: m+=1; print(os.path.basename(f),ws.title,c.coordinate,b,c.value)
print(n,'Excel con ejemplo recalculados en LibreOffice; diferencias o errores:',m)
P
rm -rf $T
