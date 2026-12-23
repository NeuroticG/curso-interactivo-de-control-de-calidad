/* Comprueba las fichas de conceptos: node construir/probar-conceptos.mjs carpeta-temporal
   1) datos y enlaces; 2) cada fórmula de Excel, calculada en LibreOffice, da el número del ejemplo; 3) cifras iguales a las claves de la profesora; 4) tabla de constantes contra la teoría; 5) buscador. */
import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process'; import { E } from './comun.mjs';
const dir = process.argv[2]; if (!dir) throw new Error('falta la carpeta temporal'); fs.mkdirSync(dir, { recursive: true });
let mal = 0; const ok = (c, m) => { if (!c) { mal++; console.log('MAL   ' + m); } return c; }, casi = (a, b, t) => Math.abs(a - b) <= t * Math.max(1, Math.abs(b));
/* DOM mínimo: solo guarda el texto */
const nodo = () => ({ nodeType: 1, t: '', setAttribute() {}, addEventListener() {}, append(x) { this.t += x.t ?? x; } }); globalThis.document = { createElement: nodo, createElementNS: nodo }; globalThis.addEventListener ||= () => {};
await import('../js/ui.js'); await import('../js/ejercicios.js'); await import('../js/conceptos.js');
const { C, TABLA, llano } = globalThis.Conceptos, { mate } = globalThis.UI, T = globalThis.TEMAS, raiz = new URL('../', import.meta.url);
const labs = new Set([1, 2, 3].flatMap(n => [...fs.readFileSync(new URL(`js/labs-c${n}.js`, raiz), 'utf8').matchAll(/Labs\.(\w+) = \{ corte/g)].map(m => m[1]))), texto = x => mate(x).map(p => p.t ?? p).join('');
ok(new Set(C.map(c => c.id)).size === C.length, 'ids repetidos'); ok(labs.size === 16, 'laboratorios ' + labs.size);
for (const c of C) {
  const t = T.find(t => t.id === c.t);
  ok([1, 2, 3].includes(c.c) && c.n && c.g && c.q?.length > 30, c.id + ' incompleta'); ok(t && t.corte === c.c, c.id + ' tema de otro corte: ' + c.t); ok(labs.has(c.l || t?.lab), c.id + ' laboratorio');
  ok(c.f || c.m || ['causas', 'mil-std', 'esquemas'].includes(c.id), c.id + ' sin fórmula'); ok(!c.tb || !c.tb.includes(c.c), c.id + ' repite su corte');
  for (const x of [c.q, c.s, c.d, c.o, c.e?.()[0], ...(c.f || [])].filter(Boolean)) {
    const s = texto(x); ok(!/undefined|NaN|∞|\[\[|\]\]|[_^—]/.test(s), `${c.id} texto: ${s}`); ok((s.match(/\(/g) || []).length === (s.match(/\)/g) || []).length, `${c.id} paréntesis: ${s}`);
  }
  ok(!c.x || isFinite(c.e?.()[1]), c.id + ' Excel sin valor');
}
/* Excel en español → LibreOffice */
const F = { 'DISTR.NORM.ESTAND.N': 'COM.MICROSOFT.NORM.S.DIST', 'DISTR.HIPERGEOM.N': 'COM.MICROSOFT.HYPGEOM.DIST', 'INV.NORM.ESTAND': 'COM.MICROSOFT.NORM.S.INV', 'DISTR.NORM.N': 'COM.MICROSOFT.NORM.DIST', 'DISTR.BINOM.N': 'COM.MICROSOFT.BINOM.DIST', 'NEGBINOM.DIST': 'COM.MICROSOFT.NEGBINOM.DIST', 'POISSON.DIST': 'COM.MICROSOFT.POISSON.DIST', 'DISTR.EXP.N': 'COM.MICROSOFT.EXPON.DIST', 'REDONDEAR.MENOS': 'ROUNDDOWN', 'REDONDEAR.MAS': 'ROUNDUP', RAIZ: 'SQRT', MIN: 'MIN' };
const X = C.filter(c => c.x), esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const enIngles = x => x.replace(/[A-Z][A-Z.]+(?=\()/g, n => { if (!F[n]) throw new Error('función sin traducir: ' + n); return F[n]; }).replace(/(\d),(\d)/g, '$1.$2');
const filas = X.map(c => `<table:table-row><table:table-cell table:formula="of:${esc(enIngles(c.x).replace('=', '=1000000*('))})"/></table:table-row>`).join('');
fs.writeFileSync(path.join(dir, 'c.fods'), `<?xml version="1.0" encoding="UTF-8"?><office:document xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0" xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0" xmlns:of="urn:oasis:names:tc:opendocument:xmlns:of:1.2" office:version="1.2" office:mimetype="application/vnd.oasis.opendocument.spreadsheet"><office:body><office:spreadsheet><table:table table:name="A">${filas}</table:table></office:spreadsheet></office:body></office:document>`);
fs.writeFileSync(path.join(dir, 'c.csv'), '');
execFileSync('soffice', ['--headless', `-env:UserInstallation=file://${path.resolve(dir)}/perfil`, '--convert-to', 'csv:Text - txt - csv (StarCalc):44,34,76,1,,1033,false,false', '--outdir', dir, path.join(dir, 'c.fods')], { stdio: 'ignore', timeout: 90000 });
const R = fs.readFileSync(path.join(dir, 'c.csv'), 'utf8').trim().split('\n').map(x => Number(x.replace(/"/g, '')) / 1e6);
ok(R.length === X.length, `Excel: ${R.length} de ${X.length}`); X.forEach((c, i) => ok(casi(R[i], c.e()[1], 1e-7), `${c.id} Excel ${R[i]} ejemplo ${c.e()[1]}`));
/* cifras ya verificadas contra los Excel de la profesora */
const log = console.log, V = {}; console.log = () => {}; for (const id of ['1p-2020-30', '1p-2020-10', '2p-2020-30', 'ef-2020-30', 'ef-2020-10']) V[id] = (await import(`./${id}.mjs`)).valores; console.log = log;
const v = id => C.find(c => c.id === id).e()[1], K = [
  ['no-conforme', V['1p-2020-30'].i + V['1p-2020-30'].u], ['cp', V['1p-2020-30'].Cp], ['cpk', V['1p-2020-30'].Ci], ['cpk-a-z', V['1p-2020-30'].ki], ['media-corrida', V['1p-2020-10'].i], ['tamano-muestra', V['2p-2020-30'].n], ['hipotesis', V['2p-2020-30'].Zd, 1e-4],
  ['riesgos', V['ef-2020-30'].aS], ['ensamble', V['ef-2020-30'].p, 1e-5], ['rbc', V['ef-2020-10'].L], ['estables', V['ef-2020-10'].x1, 1e-4], ['lcps', V['ef-2020-10'].L1, 1e-4],
  ['alfa', .0348, 5e-5], ['potencia', .8784, 5e-5], ['potencia-discreta', .3664, 5e-5], ['arl', 3.415, 5e-4], ['varias-muestras', .821, 5e-4], ['carta-np', 14], ['costo-total', 47], ['hipergeometrica', .6917, 5e-5], ['indecision', .7468, 5e-5]];
for (const [id, x, t] of K) ok(casi(v(id), x, t || 1e-6), `${id} clave ${x} ficha ${v(id)}`);
/* constantes: teoría del rango y de la desviación en una normal */
const G = 1200, paso = 16 / G, P = Array.from({ length: G + 1 }, (_, i) => E.Fi(-8 + i * paso));
for (const [n, A2, d3, D3, D4, c4, d2] of TABLA) {
  let e1 = 0, e2 = 0;
  for (let i = 0; i <= G; i++) { e1 += (1 - P[i] ** n - (1 - P[i]) ** n) * paso; const u = 1 - P[i] ** n; for (let j = 0; j <= i; j++) e2 += (j === i ? 1 : 2) * (u - (1 - P[j]) ** n + (P[i] - P[j]) ** n) * paso * paso; }
  const sd = Math.sqrt(e2 - e1 * e1), C4 = Math.sqrt(2 / (n - 1)) * Math.exp(E.lgamma(n / 2) - E.lgamma((n - 1) / 2));
  ok(Math.abs((n === 24 ? 3.895 : d2) - e1) < .0011, `d2 n=${n} ${d2} ${e1}`) /* en n = 24 la hoja dice 3,898 y la página lo avisa */; ok(Math.abs(c4 - C4) < .00011, `c4 n=${n} ${c4} ${C4}`); ok(Math.abs(d3 - sd) < .0015, `d3 n=${n} ${d3} ${sd}`); ok(Math.abs(A2 - 3 / (d2 * Math.sqrt(n))) < .0012, `A2 n=${n} ${A2}`);
  ok(Math.abs(D4 - (1 + 3 * d3 / d2)) < .0012, `D4 n=${n} ${D4} ${1 + 3 * d3 / d2}`); ok(Math.abs(D3 - Math.max(0, 1 - 3 * d3 / d2)) < .0012, `D3 n=${n} ${D3} ${1 - 3 * d3 / d2}`);
}
ok(llano('Señal ARL₀ É p̄') === 'senal arl0 e p', 'buscador: ' + llano('Señal ARL₀ É p̄')); ok(TABLA.length === 24 && TABLA.every((r, i) => r[0] === i + 2 && r.length === 7), 'tabla incompleta');
console.log(`${C.length} fichas (${[1, 2, 3].map(n => C.filter(c => c.c === n).length).join(', ')}), ${X.length} fórmulas de Excel, ${K.length} cifras contra las claves, ${TABLA.length} filas de constantes; ${mal} fallas`); process.exit(mal ? 1 : 0);
