# Pasa el PDF de un enunciado a texto con marcas simples: python3 -I extraer-enunciado.py enunciado.pdf salida.txt
# "# " título, "- " viñeta, "-- " viñeta interna, "--- " tercer nivel, "! archivo | descripción" figura, "| a | b" tabla, "? " pregunta final.
import re,subprocess,sys
t=subprocess.run(['pdftotext','-layout',sys.argv[1],'-'],capture_output=True,text=True).stdout.replace('\x0c','\n')
out=[];cur=None
def cierra():
    global cur
    if cur: out.append(cur[0]+' '.join(cur[1]))
    cur=None
for l in t.split('\n'):
    s=re.sub(r'\s+',' ',l).strip()
    if not s: cierra(); continue
    m=re.match(r'^([•●▪§o➢]|[0-9]\.|[a-z]\))\s+(.*)$',s)
    if m and (m[1]!='o' or l.startswith('  ')):
        cierra(); cur=[{'•':'- ','●':'- ','o':'-- ','§':'--- ','▪':'--- ','➢':'-- '}.get(m[1],m[1]+' '),[m[2]]]; continue
    if cur is None: cur=['',[]]
    cur[1].append(s)
cierra()
lim=[]
for x in out:
    if re.match(r'^Departamento de Ingenier',x) or re.search('[\U0001D400-\U0001D7FF]',x): continue
    if lim and re.match(r'^[a-záéíóúñ(]',x) and not re.match(r'^[a-z]\)',x): lim[-1]+=' '+x; continue      # párrafo partido por el salto de página
    b=re.sub(r'^- ','',x)
    if len(b)<95 and not re.search(r'[.:;,?]$',b) and not x.startswith('--') and not re.search(r', o$',b): x='# '+b
    lim.append(x)
if '¿' in lim[-1]:
    a,b=lim[-1].rsplit('¿',1); c=re.search(r'[^.]*$',a)[0]; a=a[:len(a)-len(c)].strip(); lim[-1:]=([a] if a else [])+['? '+(c.strip()+' ¿'+b).strip()]
out=lim
open(sys.argv[2],'w',encoding='utf-8').write('\n'.join(out)+'\n')
