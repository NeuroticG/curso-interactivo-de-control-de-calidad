import { E, c, pc, res, enunciado, guardar } from './comun.mjs';
const { Fi, FiInv } = E, $ = x => '$' + c(x, 0), B = 20000, T = 10000;
// Corte de barras: las cortas se vuelven brocas. Mecanizado, mangos y pulido
const s = 20 / (6 * .25), z5 = -FiInv(.05), m = 210 - z5 * s, i = Fi((190 - m) / s), tal = 1 - .05 - i + .05 * .6, bro = i * .95;
const m2 = 1.23, s2 = (1.49 - .97) / 6, e = E.nc(1.1, 1.3, m2, s2), M = 1 - e.total + e.sup * .75, dM = 3 * .65 - .58, zs = dM - .58, ti = Fi(-3 * .65), ts = 1 - Fi(zs), A = 1 - ti - ts + ts * .65 * .4, P = 1 - E.nc(4.8, 5.2, 4.98, .12).total;
const qT = B * tal, qB = B * bro, qV = qT * M, qM = T * A, qP = qB * P, des = Math.min(qV, qM), kits = Math.min(des, qP / 2), basura = B * (1 - tal - bro) + qT * (1 - M) + qB * (1 - P);
const base = 120 * B + 85 * qB + 90 * B * .05 + 150 * qT + 100 * qT * e.sup * .75 + 130 * T + 95 * T * ts * .65 + 110 * qB + 80 * kits, cos = base + 60 * kits, cos2 = base + 60 * des, pv = cos / kits / .7;
export const celdas = { s: 'C15', m: 'G11', i: 'G13', tal: 'C21', bro: 'G19', s2: 'G31', ei: 'G33', es: 'G34', M: 'C40', ti: 'G47', ts: 'G48', A: 'C55', P: 'K62', qV: 'C71', qM: 'C77', qP: 'C73', kits: 'G74', bas: 'H76', cos: 'D97', cos2: 'F97', u: 'D99', pv: 'D101', pv2: 'F101' };
export const valores = { s, m, i, tal, bro, s2, ei: e.inf, es: e.sup, M, ti, ts, A, P, qV, qM, qP, kits, bas: basura / B, cos, cos2, u: cos / kits, pv, pv2: cos2 / kits / .7 };
guardar({
  id: '1p-2021-10', archivo: true, corte: 1, semestre: '2021-10', nombre: 'Primer parcial 2021-10', empresa: 'DuNord House', resumen: 'Kits de un destornillador y dos brocas. Barras que cambian de producto, mangos sin medidas, precio de venta y desecho.',
  ...enunciado('1p-2021-10'),
  etapas: [
    { nombre: 'Corte de barras', tema: 'despejes', pasos: [
      res('tal', '¿Qué porcentaje de las barras cortadas pasa a mecanizado?', tal, '%', `σ = [[2·10|6·0,25]] = ${c(s)} mm y μ = 210 − ${c(z5)}·σ = ${c(m, 3)} mm. Cortas: ${pc(i, 2)}. Conforme directo ${pc(.95 - i, 2)}, más 5 %·0,60 de las largas.`, .001),
      res('bro', '¿Qué porcentaje de las barras cortadas pasa a pulido para hacer brocas?', bro, '%', `Se reprocesa el 95 % de las cortas y todas quedan aceptables: ${pc(i, 2)}·0,95 = ${pc(bro, 2)}.`, .001)] },
    { nombre: 'Mecanizado, mangos y pulido', tema: 'reproceso', pasos: [
      res('M', '¿Qué porcentaje de las barras mecanizadas pasa a ensamble?', M, '%', `μ = ${c(m2)} mm y σ = [[1,49 − 0,97|6]] = ${c(s2, 5)} mm. Delgadas ${pc(e.inf, 2)}, que se desechan; gruesas ${pc(e.sup, 2)}, y el 75 % queda conforme.`, .001),
      res('A', '¿Qué porcentaje de los mangos pasa a ensamble?', A, '%', `Z_{inf} = −3·0,65 = −1,95. La discrepancia es 1,95σ − 0,58σ = 1,37σ y Z_{sup} = 1,37 − 0,58 = 0,79. Conforme directo ${pc(1 - ti - ts, 2)} + ${pc(ts, 2)}·0,65·0,40.`, .001),
      res('P', '¿Qué porcentaje de las brocas pasa a ensamble?', P, '%', `La tolerancia total es 0,40 mm: los límites son 4,80 y 5,20 mm. Conforme: ${pc(P, 2)}.`, .001)] },
    { nombre: 'Inciso a: kits', tema: 'cadena', pasos: [
      res('kits', '¿Cuántos kits se logran armar?', kits, 'kits', `Barras ${c(qV, 1)}, mangos ${c(qM, 1)} y brocas ${c(qP, 1)}, a dos por kit: ${c(qP / 2, 1)}. Limitan las brocas. En kits completos son ${c(E.abajo(kits))}.`, Math.max(kits * .005, 1))] },
    { nombre: 'Inciso b: precio de venta', tema: 'costos', idea: 'El enunciado pide el margen «sobre el costo», pero la clave lo calcula sobre el precio: costo/(1 − 0,30). También cobra el ensamble solo de los destornilladores que van en un kit.', pasos: [
      res('pv', '¿Cuál debe ser el precio de venta de cada kit, con la fórmula de la clave?', pv, '$', `Costo total ${$(cos)} entre ${c(kits, 1)} kits: $${c(cos / kits, 2)}. Precio = ${c(cos / kits, 2)}/0,70 = $${c(pv, 2)}. Si se ensamblan los ${c(des, 0)} destornilladores posibles, sube a $${c(cos2 / kits / .7, 2)}. Con el 30 % sobre el costo sería $${c(cos / kits * 1.3, 2)}.`)] },
    { nombre: 'Inciso c: desecho', tema: 'cadena', pasos: [
      res('bas', '¿Qué porcentaje de las barras de acero se desecha en todo el proceso?', basura / B, '%', `Sobre 20.000 barras: corte ${pc(1 - tal - bro, 2)}, mecanizado ${pc(tal * (1 - M), 2)} y pulido ${pc(bro * (1 - P), 2)}. Suma ${pc(basura / B, 2)}, unas ${c(basura, 0)} barras.`, .001)] },
  ],
});
