import { E, c, pc, res, enunciado, guardar } from './comun.mjs';
const { Fi } = E, $ = x => '$' + c(x, 0), B = 50000, L = 30000;
// Punzonado: 352 ± 10 mm; los cortos pasan a Karson
const s = 10.8, m = 349.5, Cp = 20 / (6 * s), Ci = (m - 342) / (3 * s), Cs = (362 - m) / (3 * s), i = Fi((342 - m) / s), u = 1 - Fi((362 - m) / s), r1 = 1 - i - u + .75 * u, k1 = .9 * i, qR = B * r1, qK = B * k1;
// Biselado: los de ángulo menor se reprocesan; los de ángulo mayor quedan en bodega
const ri = Fi(-(1.05 - .15)), rs = 1 - Fi(1.05 + .15), R2 = 1 - ri - rs + .85 * ri, ki = Fi(-3 * .37), ks = 1 - Fi(3 * .45), K2 = 1 - ki - ks + .85 * ki;
const an = 1 - E.nc(3.62, 4.38, 4.03, .41).total, A = L * 50 * an, eR = Math.min(qR * R2, A * .75 / 20), eK = Math.min(qK * K2, A * .25 / 15);
const cP = 145 * B + 65 * qK + 30 * B * u, cB = 130 * (qR + qK) + 75 * .85 * (qR * ri + qK * ki), cL = 165 * L, cE = 145 * (eR + eK), cos = cP + cB + cL + cE, ing = 2500 * eR + 1700 * eK, U = ing - cos;
export const celdas = { Cp: 'C11', Ci: 'C12', Cs: 'C13', i: 'G11', u: 'G12', r1: 'C19', k1: 'G17', qR: 'L17', qK: 'L18', ri: 'C34', rs: 'G34', R2: 'C39', ki: 'C50', ks: 'G50', K2: 'C55', an: 'K68', aR: 'G83', aK: 'G88', eR: 'G84', eK: 'G89', cos: 'D108', ing: 'H102', U: 'H104' };
export const valores = { Cp, Ci, Cs, i, u, r1, k1, qR, qK, ri, rs, R2, ki, ks, K2, an, aR: A * .75 / 20, aK: A * .25 / 15, eR, eK, cos, ing, U };
guardar({
  id: '1p-2020-30', archivo: true, corte: 1, semestre: '2020-30', nombre: 'Primer parcial 2020-30', empresa: 'Tools DuNord', resumen: 'Martillos Redline y Karson. Capacidad de una etapa, piezas que cambian de referencia, anillos de cuero y utilidad.',
  ...enunciado('1p-2020-30'),
  etapas: [
    { nombre: 'Inciso a: capacidad de punzonado', tema: 'capacidad', pasos: [
      res('Cpk', '¿Cuánto vale el Cpk de la etapa de punzonado?', Ci, '', `LIE = 352 − 10 = 342 mm. Cp = [[20|6·10,8]] = ${c(Cp)}. Cpk inferior = [[349,5 − 342|3·10,8]] = ${c(Ci)} y superior = ${c(Cs)}. El Cpk es el menor. Con Cp < 1 no es capaz, y además está corrido hacia el LIE: sale no conforme el ${pc(i + u, 2)}.`)] },
    { nombre: 'Punzonado', tema: 'reproceso', pasos: [
      res('r1', '¿Qué porcentaje de las barras sale de punzonado como martillo Redline?', r1, '%', `Cortos ${pc(i, 2)} y largos ${pc(u, 2)}. Conforme directo ${pc(1 - i - u, 2)} + ${pc(u, 2)}·0,75.`, .001),
      res('k1', '¿Qué porcentaje de las barras sale de punzonado como martillo Karson?', k1, '%', `Se reprocesa el 90 % de los cortos y todos quedan aceptables: ${pc(i, 2)}·0,90 = ${pc(k1, 2)}.`, .001)] },
    { nombre: 'Biselado', tema: 'despejes', idea: 'Los martillos con ángulo mayor siguen a ensamble, pero la inspección de allí los aparta: no se despachan.', pasos: [
      res('R2', '¿Qué porcentaje de los Redline que entran a biselado llega conforme a ensamble?', R2, '%', `Discrepancia = 3·0,35σ = 1,05σ y la media está 0,15σ por debajo del VN: Z_{inf} = −0,90 y Z_{sup} = 1,20. Conforme directo ${pc(1 - ri - rs, 2)} + ${pc(ri, 2)}·0,85.`, .001),
      res('K2', '¿Qué porcentaje de los Karson que entran a biselado llega conforme a ensamble?', K2, '%', `Z_{inf} = −3·0,37 = −1,11 y Z_{sup} = 3·0,45 = 1,35. Conforme directo ${pc(1 - ki - ks, 2)} + ${pc(ki, 2)}·0,85.`, .001)] },
    { nombre: 'Inciso b: martillos despachados', tema: 'cadena', pasos: [
      res('eR', '¿Cuántos martillos Redline se despachan?', eR, 'martillos', `Martillos: 50.000·${c(r1, 5)}·${c(R2, 5)} = ${c(qR * R2, 1)}. Anillos conformes: 1.500.000·${c(an, 5)} = ${c(A, 0)}; el 75 %, a 20 por martillo, alcanza para ${c(A * .75 / 20, 1)}. Limitan los martillos.`),
      res('eK', '¿Cuántos martillos Karson se despachan?', eK, 'martillos', `Martillos: 50.000·${c(k1, 5)}·${c(K2, 5)} = ${c(qK * K2, 1)}. El 25 % de los anillos, a 15 por martillo, alcanza para ${c(A * .25 / 15, 1)}. Limitan los martillos.`)] },
    { nombre: 'Inciso c: utilidad', tema: 'costos', pasos: [
      res('U', '¿Cuánto es la utilidad total?', U, '$', `Ventas: 2.500·${c(eR, 1)} + 1.700·${c(eK, 1)} = ${$(ing)}. Costos: punzonado ${$(cP)}, biselado ${$(cB)}, prensado ${$(cL)} y ensamble ${$(cE)}. Utilidad: ${$(U)}.`)] },
  ],
});
