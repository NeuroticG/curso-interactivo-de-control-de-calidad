import { E, MIL, c, pc, res, opcion, enunciado, guardar } from './comun.mjs';
const { arriba, abajo } = E, r3 = x => E.redondear(x, 3), dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
// Cajones: RBC con α y β leídos en la tabla
const pc_ = E.nc(45.4, 49.6, 46.1, .43).total, caj = abajo(78410 / 3), Lc = abajo(caj / 1530), r = E.rbc(.0637, 1 - .9125, .032, .096), n = arriba(r.n), cc = arriba(r.c), PcB = E.binom(cc, n, pc_), PcH = E.hiper(cc, n, arriba(pc_ * 1530), 1530), lc = abajo(PcB * Lc), cajE = lc * 1530;
if (abajo(PcH * Lc) !== lc) throw new Error('lotes de cajones');
// Muebles: dos MIL-STD, gana el menor α
const pm = E.nc(68, 73, 71.3, 1.3).total, mue = abajo(46310 / 4), N = 480, Lm = abajo(mue / N), P1 = MIL.plan('severa', MIL.letra(N, 'III'), 4), P2 = MIL.plan('reducida', MIL.letra(N, 'II'), 4), Pn = MIL.plan('normal', MIL.letra(N, 'II'), 4), kA = arriba(.04 * N), kR = arriba(.1 * N), km = arriba(pm * N);
if ([P1.n, P1.ac, P1.re, P2.n, P2.ac, P2.re, Pn.n, Pn.ac].join() !== '80,5,6,20,2,5,50,5') throw new Error('planes');
const a1 = 1 - E.pa(P1, kA, N), b1 = E.pa(P1, kR, N), a2 = 1 - E.pa(P2, kA, N, Pn), b2 = E.pa(P2, kR, N, Pn), Pm = E.pa(P2, km, N, Pn), lm = abajo(Pm * Lm), mueE = lm * N;
// Archivadores: CSP-3 del enunciado
const Q = Math.min(cajE / 2, mueE), p = 1 - (1 - pm) * (1 - pc_) ** 2, q = 1 - p, z = [2, 3, 4, 5, 6].map(x => E.bneg(x, 2, p)), J = x => E.binomP(x, 6, p), e3 = [z[2] + z[3] + z[4], J(0) + J(1), 0, z[0] + z[1]], ve = dot([2, 3, 4, 5, 6], z) + 6 * (J(0) + J(1));
const pi0 = E.estable([[1 - q ** 5, q ** 5, 0, 0], [0, q, p, 0], e3, [1 - q ** 10, q ** 10, 0, 0]]), pi = pi0.map(r3), ins = dot([Q, Q * 4 / 30, ve, Q * .08], pi), LC = p * (1 - ins / Q), R = Q * (1 - LC), insX = dot([Q, Q * 4 / 30, ve, Q * .08], pi0);
if (process.env.VER) console.log({ PcB, PcH, Pm, x: Pm * Lm, a1, b1, a2, b2, pi0, pi, ins, insX, LC, LX: p * (1 - insX / Q), R });
export const celdas = { caj: 'C7', pc_: 'C15', Lc: 'C18', L1: 'F26', n: 'F28', cc: 'F29', PcB: 'C21', lc: 'C22', cajE: 'C24', mue: 'C38', Lm: 'F37', pm: 'C46', kA: 'F40', kR: 'F43', km: 'C65', a1: 'C59', b1: 'C60', a2: 'E59', b2: 'E60', Pm: 'D66', lm: 'C67', mueE: 'C69', Q: 'C78', p: 'C83', e1: 'C89', e2: 'D89', e4: 'F89', ve: 'D95', pi1: 'C93', pi2: 'C94', pi3: 'C95', pi4: 'C96', ins: 'C99', LC: 'C104', R: 'C110' };
export const valores = { caj, pc_, Lc, L1: r.L1, n, cc, PcB, lc, cajE, mue, Lm, pm, kA, kR, km, a1, b1, a2, b2, Pm, lm, mueE, Q, p, e1: e3[0], e2: e3[1], e4: e3[3], ve, pi1: pi[0], pi2: pi[1], pi3: pi[2], pi4: pi[3], ins, LC, R };
guardar({
  id: 'ef-2022-10', archivo: true, corte: 3, semestre: '2022-10', nombre: 'Examen final 2022-10', empresa: 'TecnoOficinas', resumen: 'Archivadores de un mueble y dos cajones. Un RBC leído en una tabla, dos planes MIL-STD y un CSP-3 con el orden cambiado.', ...enunciado('ef-2022-10'),
  etapas: [
    { nombre: 'Cajones', tema: 'rbc', idea: 'En este final la clave redondea hacia abajo los lotes aceptados. En los más recientes los deja con decimales.', pasos: [
      res('n', '¿Qué tamaño de muestra tiene el plan RBC?', n, 'cajones', `NCR = 9,6 % y NAC = 9,6/3 = 3,2 %. En la tabla de rechazo: α = 0,0637 y 1 − β = 0,9125. L_1 = ${c(r.L1)} y n = ${c(r.L1)}/0,032 = ${c(r.n, 2)} → ${n}. El número de aceptación es c = ${c(r.c, 2)} → ${cc}.`, .4),
      res('cajE', '¿Cuántos cajones llegan a ensamble, en lotes completos?', cajE, 'cajones', `78.410/3 → ${c(caj)} cajones y ${Lc} lotes de 1.530. Con p = ${pc(pc_)}, P_a = ${pc(PcB, 2)}: ${c(PcB * Lc, 2)} → ${lc} lotes, que son ${c(cajE)} cajones.`, 1)] },
    { nombre: 'Muebles', tema: 'mil', pasos: [
      opcion('plan', '¿Qué plan MIL-STD conviene a esta etapa?', [['Nivel III con inspección severa', 0, `Su α es ${pc(a1, 2)}: rechaza muchos más lotes buenos.`], ['Nivel II con inspección reducida', 1, `Su α es ${pc(a2, 2)}, contra ${pc(a1, 2)} de la otra opción.`]], { sol: `Se busca aprobar los lotes buenos: menor α, con NAC = 4 %. Opción 1: n = 80, Ac 5 y Re 6; α = ${pc(a1, 2)}. Opción 2: n = 20, Ac 2 y Re 5, con normal n = 50 y Ac 5; α = ${pc(a2, 2)}. Conviene la opción 2.` }),
      res('mueE', '¿Cuántos muebles llegan a ensamble, en lotes completos?', mueE, 'muebles', `46.310/4 → ${c(mue)} muebles y ${Lm} lotes de 480. Con p = ${pc(pm)} y k = ${km}, P_a = ${pc(Pm, 2)}: ${c(Pm * Lm, 2)} → ${lm} lotes, que son ${c(mueE)} muebles.`, 1)] },
    { nombre: 'Ensamble y CSP-3', tema: 'csp', idea: 'Aquí las 6 consecutivas van antes que las fracciones. El enunciado no dice qué pasa después de las 10 fracciones: la clave vuelve a fracción si todas son conformes y, si no, a 100 %.', pasos: [
      res('p', '¿Qué porcentaje de los archivadores ensamblados es no conforme?', p, '%', `1 − (1 − ${c(pm, 5)})·(1 − ${c(pc_, 5)})^{2} = ${pc(p, 2)}. Se arman MIN(${c(cajE)}/2; ${c(mueE)}) = ${c(Q)}.`),
      res('ins', '¿Cuántos archivadores se inspeccionan en promedio?', ins, 'archivadores', `Desde las 6 consecutivas: ${pc(e3[3], 2)} a las 10 fracciones (2 no conformes en 3 o menos), ${pc(e3[0], 2)} a 100 % (2 no conformes en más de 3) y ${pc(e3[1], 2)} a fracción. π = (${pi.map(x => c(x, 3)).join('; ')}), que suma 1,001 por el redondeo. ${c(Q)}·(π_1 + π_2·4/30 + π_4·2/25) + ${c(ve, 2)}·π_3 = ${c(ins, 1)}.`, ins * .01),
      res('LC', '¿Con qué porcentaje no conforme salen a la bodega (LCPS)?', LC, '%', `${pc(p, 2)}·(1 − ${c(ins, 1)}/${c(Q)}) = ${pc(LC, 2)}.`),
      res('R', '¿Cuántos archivadores conformes recibe el almacén?', R, 'archivadores', `${c(Q)}·(1 − ${c(LC, 5)}) = ${c(R, 1)}.`)] },
  ],
});
