import { E, c, pc, res, enunciado, guardar } from './comun.mjs';
const { Fi } = E, $ = x => '$' + c(x, 0), H = 150000, L = 80000;
// Corte: discrepancia 1,05σ y media 0,3σ bajo el VN; los cortos pasan a B02
const i = Fi(-.75), u = 1 - Fi(1.35), rA = 1 - i - u + .5 * u, rB = .8 * i, qA = H * rA, qB = H * rB, d1 = .2 * i + .5 * u;
// Afilado: el lector retira solo el 40 % de lo no conforme. En A01 la clave toma 0 en la cola inferior (es 0,00005 %)
const a = { total: E.nc(26.8, 29.2, 29, .45).sup }, b = E.nc(26.2, 27.8, 27.5, .7), CsA = (29.2 - 29) / (3 * .45), CiA = (29 - 26.8) / (3 * .45), CsB = (27.8 - 27.5) / (3 * .7), CiB = (27.5 - 26.2) / (3 * .7), dA = qA * .4 * a.total, dB = qB * .4 * b.total, des = d1 + (dA + dB) / H, hA = qA - dA, hB = qB - dB;
// Fresado y ensamble
const m = E.nc(31.5, 38.5, 35.4, 2.5), dm = m.inf + .4 * m.sup, M = L * (1 - dm) / 2, eA = Math.min(hA, M), eB = Math.min(hB, M);
const cC = 150 * H + 30 * H * u + 40 * H * rB, cF = 110 * (qA + qB), cM = 120 * L + 50 * L * m.sup, cE = 80 * eA + 75 * eB, cos = cC + cF + cM + cE, ing = 2500 * eA + 1800 * eB, U = ing - cos;
export const celdas = { i: 'C20', u: 'G20', rA: 'C25', rB: 'G23', d1: 'G28', a: 'G41', CsA: 'C41', CiA: 'C40', CpA: 'C39', b: 'G60', CsB: 'C60', CiB: 'C59', CpB: 'C58', dA: 'H44', dB: 'H63', dT: 'C100', dm: 'G89', M: 'L89', hA: 'G97', hB: 'G102', eA: 'G99', eB: 'G104', cos: 'D119', ing: 'H113', U: 'H115' };
export const valores = { i, u, rA, rB, d1, a: a.total, CsA, CiA, CpA: 2.4 / (6 * .45), b: b.total, CsB, CiB, CpB: 1.6 / (6 * .7), dA, dB, dT: des * H, dm, M, hA, hB, eA, eB, cos, ing, U };
guardar({
  id: '1p-2020-10', archivo: true, corte: 1, semestre: '2020-10', nombre: 'Primer parcial 2020-10', empresa: 'DuNord Kitchen', resumen: 'Cuchillos A01 y B02, de una hoja y un mango. Hojas que cambian de referencia, un lector que no detecta todo y la utilidad.', ...enunciado('1p-2020-10'),
  etapas: [
    { nombre: 'Corte', tema: 'despejes', pasos: [
      res('rA', '¿Qué porcentaje de las hojas sale de corte para el cuchillo A01?', rA, '%', `Discrepancia = 3·0,35σ = 1,05σ y la media está 0,3σ por debajo del VN: Z_{inf} = −0,75 y Z_{sup} = 1,35. Cortas ${pc(i, 2)} y largas ${pc(u, 2)}. Conforme directo ${pc(1 - i - u, 2)} + ${pc(u, 2)}·0,50.`, .001),
      res('rB', '¿Qué porcentaje de las hojas sale de corte para el cuchillo B02?', rB, '%', `Se reprocesa el 80 % de las cortas y todas quedan aceptables: ${pc(i, 2)}·0,80 = ${pc(rB, 2)}.`, .001)] },
    { nombre: 'Inciso a: desecho', tema: 'reproceso', idea: 'El lector retira solo el 40 % de las hojas no conformes. Las demás siguen a ensamble.', pasos: [
      res('des', '¿Qué porcentaje de las hojas metálicas se desecha, sumando corte y afilado?', des, '%', `Corte: ${pc(i, 2)}·0,20 + ${pc(u, 2)}·0,50 = ${pc(d1, 2)}. Afilado: el lector retira ${c(dA, 1)} hojas A01 y ${c(dB, 1)} hojas B02. En total ${c(des * H, 1)} de 150.000.`, .001),
      res('dm', '¿Qué porcentaje de los listones de madera se desecha?', dm, '%', `LSE = 35 + 3,5 = 38,5 mm. Angostos ${pc(m.inf, 2)} y anchos ${pc(m.sup, 2)}; de estos no se recupera el 40 %: ${pc(m.inf, 2)} + ${pc(m.sup, 2)}·0,40.`, .001)] },
    { nombre: 'Inciso b: capacidad real del afilado', tema: 'capacidad', pasos: [
      res('CA', '¿Cuánto vale el Cpk del afilado para el cuchillo A01?', CsA, '', `Límites 26,8° y 29,2°. Cpk superior = [[29,2 − 29|3·0,45]] = ${c(CsA)} e inferior = ${c(CiA)}. El Cpk es el menor. Con Cp = ${c(2.4 / 2.7)} no es capaz, y la media está corrida hacia el LSE: ${pc(a.total, 2)} no conforme.`),
      res('CB', '¿Cuánto vale el Cpk del afilado para el cuchillo B02?', CsB, '', `Límites 26,2° y 27,8°. Cpk superior = [[27,8 − 27,5|3·0,7]] = ${c(CsB)} e inferior = ${c(CiB)}. Con Cp = ${c(1.6 / 4.2)} tampoco es capaz: ${pc(b.total, 2)} no conforme.`)] },
    { nombre: 'Inciso c: cuchillos despachados', tema: 'cadena', idea: 'Los mangos se reparten por mitades. La clave no pasa a A01 los mangos que le sobran a B02.', pasos: [
      res('e', '¿Cuántos cuchillos se despachan en total, sumando las dos referencias?', eA + eB, 'cuchillos', `Mangos: 80.000·${c(1 - dm, 5)}/2 = ${c(M, 1)} por referencia. A01: MIN(${c(hA, 1)}; ${c(M, 1)}) = ${c(eA, 1)}, limitan los mangos. B02: MIN(${c(hB, 1)}; ${c(M, 1)}) = ${c(eB, 1)}, limitan las hojas. Incluyen hojas no conformes que el lector no detectó.`)] },
    { nombre: 'Inciso d: utilidad', tema: 'costos', pasos: [
      res('U', '¿Cuánto es la utilidad total?', U, '$', `Ventas: 2.500·${c(eA, 1)} + 1.800·${c(eB, 1)} = ${$(ing)}. Costos: corte ${$(cC)}, afilado ${$(cF)}, fresado ${$(cM)} y ensamble ${$(cE)}. Utilidad: ${$(U)}.`)] },
  ],
});
