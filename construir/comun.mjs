/* Ayudas para escribir un parcial: cada paso guarda su respuesta calculada, no copiada. */
import '../js/estadistica.js'; import '../js/mil-std.js'; import fs from 'fs'; import EXAMEN from './preguntas-examen.mjs'; import TEMA from './temas-parcial.mjs';
const IDS = ['fundamentos', 'capacidad', 'despejes', 'reproceso', 'cadena', 'cartas', 'potencia', 'ats', 'costos', 'coc', 'mil', 'rbc', 'csp', 'ensamble'];
export const E = globalThis.E, MIL = globalThis.MIL;
export const c = (x, d = 4) => new Intl.NumberFormat('es-CO', { maximumFractionDigits: d }).format(x).replace('-', '−');
export const pc = (x, d = 3) => c(x * 100, d) + ' %';
export const h = x => ({ t: 'h', x }), p = x => ({ t: 'p', x }), li = (...x) => ({ t: 'li', x }), li2 = (...x) => ({ t: 'li', n: 2, x }), tabla = (cab, filas) => ({ t: 'tabla', cab, filas });
export const paso = (id, pregunta, ok, o) => ({ id, pregunta, ok, unidad: o.u || '', tol: o.tol, pista: o.pista, formula: o.formula, solucion: o.sol, errores: (o.err || []).map(([v, m]) => ({ v, m })), celda: o.celda });
export const opcion = (id, pregunta, opciones, o) => ({ id, pregunta, tipo: 'opcion', opciones: opciones.map(([x, ok, m]) => ({ x, ok: !!ok, m })), pista: o.pista, formula: o.formula, solucion: o.sol });
/* parcial de archivo: solo resultados clave, sin pistas ni diagnóstico; el tema va en cada etapa y el examen pide todos */
export const res = (id, pregunta, ok, u, solucion, tol) => ({ id, pregunta, ok, unidad: u || '', tol, solucion, errores: [] });
function archivo(par) {
  const P = par.etapas.flatMap((e, k) => { if (!IDS.includes(e.tema) || !e.pasos.length) throw new Error(par.id + ': etapa ' + e.nombre); return e.pasos.map(p => ({ etapa: k, paso: p.id, pregunta: p.pregunta })); });
  if (!par.lectura && (P.length < 4 || P.length > 8)) throw new Error(par.id + ': ' + P.length + ' resultados'); par.archivo = true; par.examen = P;
}
export function guardar(par) {
  if (par.archivo) { archivo(par); return escribe(par); }
  const ex = EXAMEN[par.id]; if (!ex) throw new Error('sin preguntas de examen: ' + par.id); /* cada etapa pide al menos un resultado; el paso debe existir */
  par.examen = Object.entries(ex).map(([id, pregunta]) => { const k = par.etapas.findIndex(e => e.pasos.some(p => p.id === id)); if (k < 0) throw new Error(par.id + ' examen: no existe el paso ' + id); return { etapa: k, paso: id, pregunta }; });
  par.etapas.forEach((e, k) => { if (!par.examen.some(q => q.etapa === k)) throw new Error(par.id + ' examen: etapa sin pregunta ' + e.nombre); });
  const te = TEMA[par.id]; if (te?.length !== par.etapas.length || te.some(x => !IDS.includes(x))) throw new Error(par.id + ': revisar temas-parcial.mjs'); par.etapas.forEach((e, k) => { e.tema = te[k]; });
  escribe(par); }
function escribe(par) {
  fs.writeFileSync(new URL(`../datos/parciales/${par.id}.json`, import.meta.url), JSON.stringify(par)); console.log(par.id, par.etapas.reduce((a, e) => a + e.pasos.length, 0), 'pasos'); }
/* F de Fisher: acumulada por fracción continua e inversa por bisección (INV.F e INV.F.CD de Excel) */
export function Fac(x, a, b) { const p = a / 2, q = b / 2, z = a * x / (a * x + b), t = Math.exp(E.lgamma(p + q) - E.lgamma(p) - E.lgamma(q) + p * Math.log(z) + q * Math.log(1 - z));
  const fc = (p, q, z) => { let c = 1, d = 1 / (1 - (p + q) * z / (p + 1)), s = d; for (let m = 1; m < 500; m++) for (const k of [m * (q - m) * z / ((p + 2 * m - 1) * (p + 2 * m)), -(p + m) * (p + q + m) * z / ((p + 2 * m) * (p + 2 * m + 1))]) { d = 1 / (1 + k * d); c = 1 + k / c; s *= d * c; } return s; };
  return z < (p + 1) / (p + q + 2) ? t * fc(p, q, z) / p : 1 - t * fc(q, p, 1 - z) / q; }
export function Finv(P, a, b) { let l = 1e-6, h = 50; for (let i = 0; i < 200; i++) { const m = (l + h) / 2; if (Fac(m, a, b) < P) l = m; else h = m; } return (l + h) / 2; }
/* Enunciado con marcas simples (ver extraer-enunciado.py): devuelve los bloques y la pregunta final */
export function enunciado(id) {
  const b = []; let pregunta = '';
  for (const l of fs.readFileSync(new URL(`enunciados/${id}.txt`, import.meta.url), 'utf8').split('\n')) {
    const m = /^(#|-{1,3}|!|\||\?) (.*)$/.exec(l), u = b[b.length - 1]; if (!l.trim()) continue;
    if (!m) b.push(p(l)); else if (m[1] === '#') b.push(h(m[2])); else if (m[1] === '?') pregunta = m[2];
    else if (m[1] === '!') { const [src, w, alto, alt] = m[2].split(' | '); if (!fs.existsSync(new URL('../datos/parciales/' + src, import.meta.url)) || !alt) throw new Error('figura ' + src); b.push({ t: 'fig', src, w: +w, h: +alto, alt }); }
    else if (m[1] === '|') { const f = m[2].split(' | ').map(x => x.trim()); if (u && u.t === 'tabla') u.filas.push(f); else b.push({ t: 'tabla', cab: f, filas: [] }); }
    else { const n = m[1].length; if (u && u.t === 'li' && (u.n || 1) === n) u.x.push(m[2]); else b.push(n > 1 ? { t: 'li', n, x: [m[2]] } : { t: 'li', x: [m[2]] }); }
  }
  if (!pregunta) throw new Error('sin pregunta final: ' + id);
  return { enunciado: b, pregunta };
}
