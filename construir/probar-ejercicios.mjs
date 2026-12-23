globalThis.document = undefined;
for (const f of ['estadistica', 'mil-std', 'ui']) await import(`../js/${f}.js`);
globalThis.potP = undefined; await import('../js/ejercicios.js'); await import('../js/ejercicios-4.js'); await import('../js/motor.js');
const { TEMAS, E, Motor, UI } = globalThis; let mal = 0, n = 0, quit = {}, tot = 0; const di = (...a) => { if (mal++ < 25) console.log(...a); };
for (const t of TEMAS) t.gen.forEach((g, nv) => { for (let s = 1; s <= 400; s++) { let e; try { e = g(E.azar(s * 7919)); } catch (x) { di('ERROR', t.id, nv + 1, s, x.message); continue; } n++;
  for (const p of e.pasos) { const id = t.id + (nv + 1);
    if (p.tipo === 'opcion') { if (p.opciones.filter(o => o.ok).length !== 1) di('OPCIONES', id, s, p.pregunta); if (new Set(p.opciones.map(o => o.x)).size !== p.opciones.length) di('REPETIDAS', id, s, p.opciones.map(o => o.x)); continue; }
    if (!isFinite(p.ok) || (p.unidad === '%' && (p.ok < 0 || p.ok > 1))) di('VALOR', id, s, p.pregunta, p.ok);
    if (/NaN|undefined|Infinity|∞/.test(JSON.stringify([e.texto, p.pregunta, p.pista, p.formula, p.solucion, e.tabla]))) di('TEXTO', id, s, p.solucion);
    // lo que escribiría una persona con 4 cifras debe aceptarse
    const v = p.unidad === '%' ? p.ok * 100 : p.ok, d = Math.max(0, (/sin redondear/.test(p.pregunta) ? 6 : 4) - Math.floor(Math.log10(Math.abs(v) || 1)) - 1), txt = new Intl.NumberFormat('es-CO', { maximumFractionDigits: Math.min(d, 10) }).format(v);
    if (Motor.evalua(p, UI.lee(txt)).tipo !== 'bien') di('NO ACEPTA', id, s, p.pregunta, p.ok, txt);
    const ok = Motor.errores(p); for (const x of p.errores) { tot++; if (!ok.includes(x)) quit[id + ' · ' + x.m.slice(0, 50)] = (quit[id + ' · ' + x.m.slice(0, 50)] || 0) + 1; }
    for (const x of ok) { const w = Motor.evalua(p, { v: [x.v], pct: p.unidad === '%' }); if (w.tipo === 'bien') di('ERROR ACEPTADO', id, s, x.m, x.v, p.ok); } } } });
console.log(TEMAS.length, 'temas,', n, 'variantes,', mal, 'fallas;', Object.values(quit).reduce((a, b) => a + b, 0), 'de', tot, 'diagnósticos descartados por coincidir');
console.log(Object.entries(quit).filter(x => x[1] > 150).map(x => x[1] + ' ' + x[0]).join('\n'));
// parciales: qué errores se descartan
import fs from 'fs'; for (const f of fs.readdirSync(new URL('../datos/parciales/', import.meta.url)).filter(x => x.endsWith('.json'))) { const P = JSON.parse(fs.readFileSync(new URL('../datos/parciales/' + f, import.meta.url))); for (const et of P.etapas) for (const p of et.pasos) { if (p.tipo) continue; const ok = Motor.errores(p); p.errores.filter(x => !ok.includes(x)).forEach(x => console.log('descartado', f, p.id, p.ok, x.v, x.m)); if (Motor.evalua(p, UI.lee(UI.f(p.unidad === '%' ? p.ok * 100 : p.ok, 4))).tipo !== 'bien') console.log('NO ACEPTA 4 dec', f, p.id, p.ok); } }
process.exit(mal ? 1 : 0);
