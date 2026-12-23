# Pasa la hoja de datos de un 2P a CSV: python3 -I extraer-csv.py datos.xlsx salida.csv [número de hoja]
import zipfile,re,sys
import xml.etree.ElementTree as T
N='{http://schemas.openxmlformats.org/spreadsheetml/2006/main}'
z=zipfile.ZipFile(sys.argv[1]); ss=[''.join(t.text or '' for t in s.iter(N+'t')) for s in T.fromstring(z.read('xl/sharedStrings.xml'))]
out=[];m=''
for r in T.fromstring(z.read('xl/worksheets/sheet%s.xml'%(sys.argv[3] if len(sys.argv)>3 else 1))).iter(N+'row'):
    d={}
    for c in r:
        v=c.find(N+'v')
        if v is not None: d[re.match('[A-Z]+',c.get('r'))[0]]=ss[int(v.text)] if c.get('t')=='s' else ('%.10g'%float(v.text))
    if 'B' not in d: continue
    m=d.get('A','').strip() or m; d['A']=m
    out.append(d)
k=sorted(out[0],key=lambda x:(len(x),x)); f=[r for r in out if sum(x in r for x in k)>1] # las muestras cortas dejan celdas vacías al final
open(sys.argv[2],'w',encoding='utf-8').write('\n'.join(','.join(r.get(x,'') for x in k) for r in f)+'\n'); print(len(f)-1,'filas,',sum(any(x not in r for x in k) for r in f),'con celdas vacías,',len(out)-len(f),'descartadas')
