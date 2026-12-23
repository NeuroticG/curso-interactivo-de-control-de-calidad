import { E, MIL, c, pc, res, enunciado, guardar } from './comun.mjs';
const { abajo } = E, dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0), $ = x => '$' + c(x, 0);
// Tablas: CSP-2 de tres estados; el 55 % de las no conformes detectadas sale del proceso
const QT = 6400, pt = E.nc(57.5, 62.5, 59.5, Math.sqrt(1.5)).total, qt = 1 - pt, T = E.estable([[1 - qt ** 15, qt ** 15, 0], [0, qt, pt], [1 - qt ** 20, qt ** 20, 0]]), iT = dot([QT, QT * .08, QT * .08], T), dT = iT * pt, rT = .45 * dT, vT = QT - .55 * dT, LT = (QT * pt - dT) / vT;
// Listones: CSP-3; importa si las dos no conformes son seguidas
const QL = 18750, pl = E.nc(43, 47, 45.1, 1.2).total, q = 1 - pl, seg = pl ** 2 * (1 + q + q * q + q ** 3), sep = pl ** 2 * (q + 2 * q * q + 3 * q ** 3), ve = dot([2, 3, 4, 5], [2, 3, 4, 5].map(z => E.bneg(z, 2, pl))) + 5 * E.binom(1, 5, pl), L = E.estable([[1 - q ** 10, q ** 10, 0, 0], [0, q, pl, 0], [seg, 1 - seg - sep, 0, sep], [1 - q ** 10, q ** 10, 0, 0]]), iL = dot([QL, QL * 4 / 30, ve, QL * 4 / 30], L), dL = iL * pl, LL = (QL * pl - dL) / QL;
// Mesas: MIL-STD reducido con binomial
const mes = Math.min(vT, abajo(QL / 4)), N = 250, lot = abajo(mes / N), pm = 1 - (1 - LT) * (1 - LL) ** 4, R = MIL.plan('reducida', MIL.letra(N, 'II'), 10), No = MIL.plan('normal', MIL.letra(N, 'II'), 10), Pa = E.binom(R.ac, R.n, pm), la = abajo(Pa * lot), NC = la * N * pm;
if ([R.n, R.ac, R.re].join() !== '13,3,6') throw new Error('plan');
const Pz = E.pa(R, E.arriba(pm * N), N, No), NCz = Pz * lot * N * pm;
const cos = 1500 * QT + 160 * iT + 250 * rT + 900 * QL + 70 * iL + 150 * dL + 2300 * mes + 750 * lot;
if (process.env.VER) console.log({ T, L, Pa, Pz, NCz, No });
export const celdas = { pt: 'C12', t1: 'F10', t2: 'G10', t3: 'H10', iT: 'J14', dT: 'J15', rT: 'J16', vT: 'J20', LT: 'J21', pl: 'C36', seg: 'C41', sep: 'F41', ve: 'D47', l1: 'F35', l2: 'G35', l3: 'H35', l4: 'I35', iL: 'C50', dL: 'C51', LL: 'C56', mes: 'F67', lot: 'C70', pm: 'C71', Pa: 'F73', la: 'F74', NC: 'F77', NCs: 'G77', cos: 'N72' };
export const valores = { pt, t1: T[0], t2: T[1], t3: T[2], iT, dT, rT, vT, LT, pl, seg, sep, ve, l1: L[0], l2: L[1], l3: L[2], l4: L[3], iL, dL, LL, mes, lot, pm, Pa, la, NC, NCs: Pa * lot * N * pm, cos };
guardar({
  id: 'ef-2021-30', archivo: true, corte: 3, semestre: '2021-30', nombre: 'Examen final 2021-30', empresa: 'Jamar', resumen: 'Mesas de centro con una tabla y cuatro listones. Un CSP-2, un CSP-3 donde importa si las no conformes son seguidas, un plan MIL-STD y el costo por día.', ...enunciado('ef-2021-30'),
  etapas: [
    { nombre: 'Tablas: CSP-2', tema: 'csp', idea: 'El enunciado da la varianza, no la desviación. La clave usa las probabilidades estables con todos sus decimales.', pasos: [
      res('iT', '¿Cuántas tablas se inspeccionan en promedio por día?', iT, 'tablas', `σ = √1,5 y p = ${pc(pt)}. A fracción se pasa con 15 conformes seguidas: ${c(qt ** 15, 5)}. Desde las 20 fracciones se vuelve a fracción si todas son conformes: ${c(qt ** 20, 5)}. π = (${T.map(x => c(x, 5)).join('; ')}). 6.400·(π_1 + 0,08·π_2 + 0,08·π_3) = ${c(iT, 1)}.`),
      res('vT', '¿Cuántas tablas pasan a ensamble?', vT, 'tablas', `No conformes detectadas: ${c(iT, 1)}·${c(pt, 5)} = ${c(dT, 2)}. El 55 % sale del proceso: 6.400 − ${c(.55 * dT, 2)} = ${c(vT, 2)}.`, 5),
      res('LT', '¿Con qué porcentaje no conforme llegan las tablas a ensamble?', LT, '%', `[[6.400·${c(pt, 5)} − ${c(dT, 2)}|${c(vT, 2)}]] = ${pc(LT, 2)}.`)] },
    { nombre: 'Listones: CSP-3', tema: 'csp', idea: 'El enunciado no dice qué pasa después de las 10 fracciones: la clave vuelve a fracción si todas son conformes y, si no, a 100 %.', pasos: [
      res('iL', '¿Cuántos listones se inspeccionan en promedio por día?', iL, 'listones', `p = ${pc(pl)}. En los 5 consecutivos: 2 no conformes seguidas ${pc(seg, 2)}, no seguidas ${pc(sep, 2)}, el resto a fracción. Se revisan ${c(ve, 2)} en promedio. π = (${L.map(x => c(x, 5)).join('; ')}). 18.750·(π_1 + π_2·4/30 + π_4·4/30) + ${c(ve, 2)}·π_3 = ${c(iL, 1)}.`),
      res('LL', '¿Con qué porcentaje no conforme llegan los listones a ensamble?', LL, '%', `Los detectados se reprocesan: ${pc(pl)}·(1 − ${c(iL, 1)}/18.750) = ${pc(LL, 2)}.`)] },
    { nombre: 'Inciso a: mesas defectuosas', tema: 'mil', idea: 'Esta clave usa binomial, no evalúa la zona de indecisión del plan reducido y redondea hacia abajo los lotes aceptados. En los finales recientes no lo hace así.', pasos: [
      res('pm', '¿Qué porcentaje de las mesas ensambladas es defectuoso?', pm, '%', `1 − (1 − ${c(LT, 5)})·(1 − ${c(LL, 5)})^{4} = ${pc(pm, 2)}.`),
      res('NC', '¿Cuántas mesas defectuosas se despachan, en lotes completos?', NC, 'mesas', `MIN(${c(vT, 0)}; 18.750/4) → ${c(mes)} mesas y ${lot} lotes de 250. Letra G reducida con 10 %: n = 13, Ac 3 y Re 6. P_a = P(X ≤ 3) = ${pc(Pa, 2)}: ${c(Pa * lot, 2)} → ${la} lotes. ${la}·250·${c(pm, 5)} = ${c(NC, 1)}. Con hipergeométrica, zona de indecisión y sin redondear lotes serían ${c(NCz, 1)}.`)] },
    { nombre: 'Inciso b: costo por día', tema: 'costos', pasos: [
      res('cos', '¿Cuánto es el costo total por día de operación?', cos, '$', `Tablas: ${$(1500 * QT + 160 * iT + 250 * rT)}, con corte, inspección y reproceso del 45 % de las detectadas. Listones: ${$(900 * QL + 70 * iL + 150 * dL)}. Ensamble de ${c(mes)} mesas: ${$(2300 * mes)}. Embalaje de ${lot} lotes: ${$(750 * lot)}. Suma: ${$(cos)}.`)] },
  ],
});
