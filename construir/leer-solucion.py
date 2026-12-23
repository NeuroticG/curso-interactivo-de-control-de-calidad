import zipfile,re,sys
import xml.etree.ElementTree as T
N='{http://schemas.openxmlformats.org/spreadsheetml/2006/main}'
z=zipfile.ZipFile(sys.argv[1]); mx=int(sys.argv[2]) if len(sys.argv)>2 else 400
ss=[]
if 'xl/sharedStrings.xml' in z.namelist():
    ss=[''.join(t.text or '' for t in s.iter(N+'t')) for s in T.fromstring(z.read('xl/sharedStrings.xml'))]
names=[s.get('name') for s in T.fromstring(z.read('xl/workbook.xml')).iter(N+'sheet')]
print(names)
for i,n in enumerate(sorted([x for x in z.namelist() if re.match(r'xl/worksheets/sheet\d+\.xml',x)],key=lambda x:int(re.findall(r'\d+',x)[0]))):
    print('##',n)
    for k,r in enumerate(T.fromstring(z.read(n)).iter(N+'row')):
        if k>mx: break
        o=[]
        for c in r:
            v=c.find(N+'v'); f=c.find(N+'f')
            if v is None or v.text is None: continue
            t=ss[int(v.text)] if c.get('t')=='s' else v.text[:10]
            o.append(c.get('r')+':'+t[:110]+(' {='+f.text[:90]+'}' if f is not None and f.text else ''))
        if o: print(' | '.join(o))
