import '../js/estadistica.js'; import '../js/mil-std.js'; import fs from 'fs';
const E=globalThis.E, M=globalThis.MIL; let mal=0;
const eq=(a,b,t,m)=>{ if(!(Math.abs(a-b)<=t)) {mal++;console.log('FALLA',m,a,b);} };
eq(E.Fi(1.96),.9750021048517795,1e-14,'Fi');eq(E.Fi(-5),2.866515718791939e-7,1e-16,'cola');eq(E.FiInv(.975),1.959963984540054,1e-12,'inv');eq(E.Fi(-1.725),0.0422637362,1e-9,'x');
eq(E.hiper(12,85,197,1512),0.691674669,1e-7,'hip');eq(E.binom(12,85,.13),0.69092152,1e-7,'bin');eq(1-E.pois(255,8.743589743589743*30),.65976853,1e-4,'poi');
eq(E.bneg(3,3,.15731296),.00389308189,1e-9,'bn');
// tablas contra la transcripción de la skill
const md=fs.readFileSync(process.argv[2],'utf8'); const cols=[0.65,1,1.5,2.5,4,6.5,10,15,25]; let n=0;
for(const [tit,esq] of [['### A.3','normal'],['### A.4','severa'],['### A.5','reducida']]){
  const b=md.slice(md.indexOf(tit)).split('\n### ')[0];
  for(const l of b.split('\n')){const m=l.match(/^\| ([A-S]) \((\d+)\) \|(.*)\|$/);if(!m)continue;
    const f=M.LETRAS.indexOf(m[1]); eq(M.T[esq].n[f],+m[2],0,'n '+esq+m[1]);
    m[3].split('|').forEach((x,i)=>{x=x.trim();const v=M.celda(esq,f,M.NCA.indexOf(cols[i]));const t=Array.isArray(v)?v.join(' '):v==='baja'?'↓':'↑';n++;if(t!==x){mal++;console.log('TABLA',esq,m[1],cols[i],'mía',t,'skill',x)}});}
}
const casos=[[10150,'III','reducida',4,125,10,13],[10150,'III','normal',4,315,21,22],[3450,'III','reducida',6.5,80,10,13],[3450,'III','normal',6.5,200,21,22],[3550,'III','reducida',10,50,10,13],[3550,'II','severa',10,125,18,19],[1224,'III','reducida',10,50,10,13],[9500,'I','normal',4,80,7,8],[1512,'II','reducida',6.5,50,7,10],[1512,'II','normal',6.5,125,14,15],[400,'II','normal',.1,125,0,1],[400,'II','severa',.1,200,0,1],[400,'II','reducida',.1,50,0,1]];
for(const [N,niv,e,a,nn,ac,re] of casos){const p=M.plan(e,M.letra(N,niv),a);if(p.n!==nn||p.ac!==ac||p.re!==re){mal++;console.log('PLAN',N,niv,e,a,p)}}
console.log('celdas',n,'planes',casos.length,'fallas',mal); process.exit(mal?1:0);
