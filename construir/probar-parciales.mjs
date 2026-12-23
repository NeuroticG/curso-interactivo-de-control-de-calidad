/* Revisa cada parcial sin navegador: la respuesta y la solución escrita se aceptan, cada error típico recibe su propio diagnóstico
   y no quedan números rotos en los textos. node probar-parciales.mjs [filtro] */
import fs from 'fs'; import '../js/estadistica.js'; import '../js/motor.js';
const M = globalThis.Motor, dir = new URL('../datos/parciales/', import.meta.url), filtro = process.argv[2] || ''; let mal = 0;
const f = (x, d) => new Intl.NumberFormat('es-CO', { maximumFractionDigits: d }).format(x), num = s => Number(s.replace(/\./g, '').replace(',', '.'));
globalThis.UI = { f, pc: (x, d) => f(x * 100, d) + ' %', pesos: x => '$' + f(x, 0) };
globalThis.UI.h = () => null; await import('../js/parciales.js'); const LISTA = globalThis.Parciales.LISTA;
for (const a of fs.readdirSync(dir).filter(x => x.endsWith('.json') && x.includes(filtro))) {
  const P = JSON.parse(fs.readFileSync(new URL(a, dir), 'utf8')), ids = new Set(); let n = 0, desc = [], er = 0; const no = (...x) => { mal++; console.log('MAL', P.id, ...x); };
  const L = LISTA.find(x => x.id === P.id); if (!L) no('no está en LISTA'); else if (L.pasos !== P.etapas.reduce((s, e) => s + e.pasos.length, 0)) no('pasos en LISTA', L.pasos);
  const txt = JSON.stringify(P); if (/NaN|undefined|Infinity|null/.test(txt)) no('texto roto', txt.match(/.{30}(NaN|undefined|Infinity|null).{20}/)?.[0]);
  for (const b of P.enunciado) if (b.t === 'fig' && !fs.existsSync(new URL(b.src, dir))) no('falta figura', b.src);
  for (const d of [].concat(P.datos || [])) if (!fs.existsSync(new URL(d.archivo, dir))) no('faltan datos', d.archivo);
  if (!!L?.archivo !== !!P.archivo) no('marca de archivo en LISTA');
  for (const e of P.etapas) for (const p of e.pasos) {
    n++; if (ids.has(p.id)) no('id repetido', p.id); ids.add(p.id); if ((!p.pista && !P.archivo) || !p.solucion) no(p.id, 'sin pista o solución');
    for (const s of [p.formula, p.solucion, p.pista].filter(Boolean)) if ((s.match(/\[\[/g) || []).length !== (s.match(/\]\]/g) || []).length || (s.match(/\{/g) || []).length !== (s.match(/\}/g) || []).length) no(p.id, 'fórmula sin cerrar', s);
    if (p.tipo === 'opcion') { if (p.opciones.filter(o => o.ok).length !== 1) no(p.id, 'opciones correctas'); if (p.opciones.some(o => !o.m)) no(p.id, 'opción sin explicación'); continue; }
    if (!isFinite(p.ok)) { no(p.id, 'respuesta', p.ok); continue; }
    const v = x => M.evalua(p, { v: [x], pct: true }), m = M.muestra(p).replace(/[$%]/g, '').trim().split(' ')[0].replace('−', '-');
    if (v(p.ok).tipo !== 'bien') no(p.id, 'no acepta su respuesta'); if (v(num(m) / (p.unidad === '%' ? 100 : 1)).tipo !== 'bien') no(p.id, 'no acepta lo que muestra', m, p.ok);
    const vivos = M.errores(p); er += vivos.length; for (const x of p.errores) if (!vivos.includes(x)) desc.push(p.id + ':' + f(x.v, 5));
    for (const x of vivos) { const r = v(x.v); if (r.tipo !== 'conocido') no(p.id, 'error sin diagnóstico', x.v, r.tipo); else if (r.m !== x.m) { const g = vivos.find(y => y.m === r.m); if (Math.abs(g.v - x.v) > 1e-9) no(p.id, 'diagnóstico cruzado', x.v, '→', g.v); else desc.push(p.id + ' repetido ' + f(x.v, 5)); } }
  }
  console.log(P.id, n, 'pasos,', er, 'diagnósticos', desc.length ? '| descartados: ' + desc.join(', ') : '');
}
console.log(mal ? mal + ' problemas' : 'sin problemas'); process.exit(mal ? 1 : 0);
