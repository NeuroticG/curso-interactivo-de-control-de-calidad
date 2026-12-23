/* Compara lo calculado con las celdas del Excel de la profesora: node verificar-parciales.mjs carpeta [filtro]
   Una celda se escribe C19, o Hoja!C19 si no está en la primera hoja. La carpeta tiene un subdirectorio por semestre con 1p-sol.xlsx, 2p-sol.xlsx y ef-sol.xlsx. */
import { execFileSync } from 'child_process'; import path from 'path'; import fs from 'fs';
const [dir, filtro = ''] = process.argv.slice(2);
const leer = (f, cs) => JSON.parse(execFileSync('python3', ['-I', '-c', `
import zipfile,sys,json
import xml.etree.ElementTree as T,re
N='{http://schemas.openxmlformats.org/spreadsheetml/2006/main}'
z=zipfile.ZipFile(sys.argv[1]);q=set(sys.argv[2].split(','));o={}
R=dict((x.get('Id'),x.get('Target')) for x in T.fromstring(z.read('xl/_rels/workbook.xml.rels')))
H={x.get('name'):'xl/'+R[x.get('{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id')].replace('/xl/','') for x in T.fromstring(z.read('xl/workbook.xml')).iter(N+'sheet')}
for hoja in set(k.rpartition('!')[0] for k in q):
    for c in T.fromstring(z.read(H[hoja] if hoja else 'xl/worksheets/sheet1.xml')).iter(N+'c'):
        k=(hoja+'!' if hoja else '')+c.get('r')
        if k in q and c.find(N+'v') is not None: o[k]=float(c.find(N+'v').text)
print(json.dumps(o))`, f, cs.join(',')]));
let mal = 0, n = 0;
for (const a of fs.readdirSync(new URL('.', import.meta.url)).filter(x => /^(1p|2p|ef)-.*\.mjs$/.test(x) && x.includes(filtro)).sort()) {
  const id = a.slice(0, -4), { valores, celdas } = await import('./' + a), x = leer(path.join(dir, id.slice(3), id.slice(0, 2) + '-sol.xlsx'), Object.values(celdas)); let m = 0;
  for (const [k, cel] of Object.entries(celdas)) { n++; const p = valores[k], q = x[cel]; if (p === undefined || q === undefined || !(Math.abs(p - q) <= 1e-6 * Math.max(1, Math.abs(q)))) { m++; console.log('DIFIERE', id, k, cel, p, q); } }
  console.log(id, Object.keys(celdas).length, 'cifras,', m, 'diferencias'); mal += m;
}
console.log('TOTAL', n, 'cifras comparadas,', mal, 'diferencias'); process.exit(mal ? 1 : 0);
