import { E, MIL, c, pc, res, opcion, enunciado, guardar } from './comun.mjs';
const { arriba, abajo } = E, $ = x => '$' + c(x, 0);
// Proveedor 1: MIL normal. Proveedor 2: RBC con α y β dados
const A = MIL.plan('normal', MIL.letra(4500, 'II'), 4); if ([A.n, A.ac, A.re].join() !== '200,14,15') throw new Error('plan');
const p1 = E.nc(79.35, 80.65, 80.1, .32).total, P1 = E.binom(14, 200, p1), l1 = abajo(P1 * 30);
const p2 = E.nc(54.23, 55.77, 55.2, .34).total, r = E.rbc(.05, .1, .04, .07), n = arriba(r.n), cc = arriba(r.c), P2 = E.binom(cc, n, p2), l2 = abajo(P2 * 26);
// CSP-1 contra CSP-2
const Q = Math.min(l1 * 4500, l2 * 6300), p = 1 - (1 - p1) * (1 - p2), q = 1 - p, a = q ** 20, b = q ** 35;
const X = E.estable([[1 - a, a], [p, q]]), Y = E.estable([[1 - b, b, 0], [0, q, p], [1 - b, b, 0]]), i1 = Q * (X[0] + .15 * X[1]), i2 = Q * (Y[0] + .1 * (Y[1] + Y[2])), L1 = p * (1 - i1 / Q), L2 = p * (1 - i2 / Q), nc = Q * L2, cos = 1100 * i2 + 1250 * i2 * p + 2200 * nc; if (L2 > L1) throw new Error('decisión');
export const celdas = { p1: 'C16', P1: 'C21', l1: 'C22', p2: 'F16', L: 'F24', n: 'F25', cc: 'F26', P2: 'F27', l2: 'F28', e1: 'I4', e2: 'I5', Q: 'I6', p: 'I7', x1: 'I12', x2: 'I13', i1: 'I14', L1: 'I17', y1: 'I22', y2: 'I23', y3: 'I24', i2: 'I25', d2: 'I26', nc: 'I27', L2: 'I28', cI: 'L6', cR: 'L8', cP: 'L10', cos: 'L11' };
export const valores = { p1, P1, l1, p2, L: r.L1, n, cc, P2, l2, e1: l1 * 4500, e2: l2 * 6300, Q, p, x1: X[0], x2: X[1], i1, L1, y1: Y[0], y2: Y[1], y3: Y[2], i2, d2: i2 * p, nc, L2, cI: 1100 * i2, cR: 1250 * i2 * p, cP: 2200 * nc, cos };
guardar({
  id: 'ef-2020-10', archivo: true, corte: 3, semestre: '2020-10', nombre: 'Examen final 2020-10', empresa: 'Metal Muebles', resumen: 'Sillas de una estructura y un cojín. Un proveedor con MIL-STD, otro con RBC, la elección entre CSP-1 y CSP-2 y lo que cuesta el plan.', ...enunciado('ef-2020-10'),
  etapas: [
    { nombre: 'Inciso a: proveedor 1', tema: 'mil', idea: 'Esta clave usa binomial en todo el examen y redondea hacia abajo los lotes aceptados.', pasos: [
      res('P1', '¿Cuál es la probabilidad de aceptar un lote de estructuras?', P1, '%', `4.500 y nivel II dan la letra L. Normal con 4 %: n = 200, Ac 14 y Re 15. La no conformidad actual es ${pc(p1)}. P(X ≤ 14) = ${pc(P1, 2)}.`, .001),
      res('l1', '¿Cuántos lotes completos de estructuras envía al día el proveedor 1?', l1, 'lotes', `30·${c(P1, 5)} = ${c(30 * P1, 2)} → ${l1} lotes, que son ${c(l1 * 4500)} estructuras.`, .4)] },
    { nombre: 'Inciso b: proveedor 2', tema: 'rbc', idea: 'Aquí inspecciona quien fabrica: el número de aceptación se redondea hacia arriba.', pasos: [
      res('n', '¿Qué tamaño de muestra tiene el plan RBC de los cojines?', n, 'cojines', `NAC = 4 %, NCR = 7 %, α = 0,05 y β = 0,10. L_1 = ${c(r.L1)} y n = ${c(r.L1)}/0,04 = ${c(r.n, 2)} → ${n}. El número de aceptación es c = ${c(r.c, 2)} → ${cc}.`, .4),
      res('l2', '¿Cuántos lotes completos de cojines envía al día el proveedor 2?', l2, 'lotes', `Con ${pc(p2)} no conforme, P(X ≤ ${cc}) = ${pc(P2, 2)}. 26·${c(P2, 5)} = ${c(26 * P2, 2)} → ${l2} lotes, que son ${c(l2 * 6300)} cojines.`, .4)] },
    { nombre: 'Inciso c: CSP-1 o CSP-2', tema: 'csp', pasos: [
      res('p', '¿Qué porcentaje de las sillas ensambladas es no conforme antes de la inspección?', p, '%', `1 − (1 − ${c(p1, 5)})·(1 − ${c(p2, 5)}) = ${pc(p)}. Se arman MIN(${c(l1 * 4500)}; ${c(l2 * 6300)}) = ${c(Q)} sillas.`),
      res('L2', '¿Con qué porcentaje no conforme salen las sillas si se usa el plan CSP-2?', L2, '%', `Con i = k = 35 y f = 0,10, π = (${Y.map(x => c(x, 5)).join('; ')}). Se inspeccionan ${c(Q)}·(π_1 + 0,1·(π_2 + π_3)) = ${c(i2, 1)}. ${pc(p, 2)}·(1 − ${c(i2, 1)}/${c(Q)}) = ${pc(L2, 2)}.`),
      opcion('plan', '¿Qué plan deja llegar menos sillas no conformes al cliente?', [['CSP-1', 0, `Sale el ${pc(L1, 2)} no conforme: más del doble que con el otro.`], ['CSP-2', 1, `Sale el ${pc(L2, 2)} no conforme, contra ${pc(L1, 2)}.`]], { sol: `CSP-1, con i = 20 y f = 0,15: π = (${X.map(x => c(x, 5)).join('; ')}), inspecciona ${c(i1, 1)} sillas y sale el ${pc(L1, 2)}. CSP-2 inspecciona más y sale el ${pc(L2, 2)}. La clave escoge CSP-2.` })] },
    { nombre: 'Inciso d: costo del plan', tema: 'costos', pasos: [
      res('cos', '¿Cuánto cuesta al día implementar el plan CSP-2?', cos, '$', `Inspección: 1.100·${c(i2, 1)} = ${$(1100 * i2)}. Corrección: 1.250·${c(i2 * p, 1)} = ${$(1250 * i2 * p)}. Penalidad: 2.200·${c(nc, 1)} = ${$(2200 * nc)}. Suma: ${$(cos)}.`)] },
  ],
});
