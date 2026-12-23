import { E, MIL, c, pc, res, opcion, enunciado, guardar } from './comun.mjs';
const { arriba, abajo } = E, dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
// Proveedores: se busca el plan más justo
const K = MIL.plan('normal', MIL.letra(9500, 'II'), 2.5), S = MIL.plan('severa', MIL.letra(11300, 'II'), 1.5); if ([K.n, K.ac, K.re, S.n, S.ac, S.re].join() !== '200,10,11,315,8,9') throw new Error('planes');
const aK = 1 - E.binom(10, 200, .025), bK = E.binom(10, 200, .05), aS = 1 - E.binom(8, 315, .015), bS = E.binom(8, 315, .05), ps = E.nc(340, 360, 351.5, 3.95).total, Ps = E.binom(8, 315, ps), l1 = abajo(Ps * 25);
// Recepción RBC: c hacia abajo, protege al que compra
const r = E.rbc(.05, .1, .015, .05), n = arriba(r.n), cc = abajo(r.c), Pr = E.binom(cc, n, ps), l2 = abajo(Pr * l1), mar = l2 * 11300, pg = E.nc(31.5, 38.5, 35.15, 1.75).total, Q = Math.min(mar, 200000);
// CSP-3 con 10 consecutivas completas y luego 20 fracciones
const p = 1 - (1 - ps) * (1 - pg), q = 1 - p, m1 = 1 - E.binom(1, 10, p), pi = E.estable([[1 - q ** 20, q ** 20, 0, 0], [0, q, p, 0], [m1, 0, 0, 1 - m1], [1 - q ** 20, q ** 20, 0, 0]]), ins = dot([Q, Q / 25, 10, Q / 25], pi), LC = p * (1 - ins / Q); if (LC < .04) throw new Error('decisión');
export const celdas = { aK: 'C23', bK: 'C25', aS: 'D23', bS: 'D25', ps: 'C29', Ps: 'C30', l1: 'C31', pg: 'Inciso b)!C11', L1: 'Inciso b)!C29', n: 'Inciso b)!C30', cc: 'Inciso b)!C31', Pr: 'Inciso b)!C34', l2: 'Inciso b)!C35', mar: 'Inciso b)!C38', Q: 'Inciso b)!C40', p: 'Inciso b)!C41', m1: 'Inciso b)!C61', p1: 'Inciso b)!C63', p2: 'Inciso b)!C64', p3: 'Inciso b)!C65', p4: 'Inciso b)!C66', ins: 'Inciso b)!C68', LC: 'Inciso b)!C71' };
export const valores = { aK, bK, aS, bS, ps, Ps, l1, pg, L1: r.L1, n, cc, Pr, l2, mar, Q, p, m1, p1: pi[0], p2: pi[1], p3: pi[2], p4: pi[3], ins, LC };
guardar({
  id: 'ef-2020-30', archivo: true, corte: 3, semestre: '2020-30', nombre: 'Examen final 2020-30', empresa: 'Tools DuNord', resumen: 'Martillos de una barra y un mango. Dos proveedores con planes MIL-STD, una recepción con RBC y un CSP-3 que debe cumplir un máximo de 4 %.', ...enunciado('ef-2020-30'),
  etapas: [
    { nombre: 'Inciso a: proveedor de martillos', tema: 'mil', idea: 'Esta clave usa binomial en todo el examen y redondea hacia abajo los lotes aceptados.', pasos: [
      res('bS', '¿Cuánto vale β en el plan de Stiletto?', bS, '%', `11.300 y nivel II dan la letra M. Severa con 1,5 %: n = 315, Ac 8 y Re 9. β = P(X ≤ 8) con p = 5 %: ${pc(bS, 2)}. Su α, con p = 1,5 %, es ${pc(aS, 2)}.`, .0005),
      opcion('prov', '¿Qué proveedor beneficia a ambas partes?', [['Komatsu', 0, `Su α es ${pc(aK, 2)}, pero su β es ${pc(bK, 2)}: acepta más de la mitad de los lotes malos.`], ['Stiletto', 1, `Su α (${pc(aS, 2)}) y su β (${pc(bS, 2)}) son bajos y parecidos.`]], { sol: `Beneficiar a ambos es buscar α y β parecidos. Komatsu: letra L normal con 2,5 %, n = 200 y Ac 10; α = ${pc(aK, 2)} y β = ${pc(bK, 2)}. Stiletto: α = ${pc(aS, 2)} y β = ${pc(bS, 2)}. Se escoge Stiletto.` })] },
    { nombre: 'Recepción: RBC', tema: 'rbc', idea: 'Es una recepción: el número de aceptación se redondea hacia abajo, a favor de quien compra.', pasos: [
      res('n', '¿Qué tamaño de muestra tiene el plan RBC de la recepción?', n, 'martillos', `NAC = 1,5 %, NCR = 5 %, α = 0,05 y β = 0,10. L_1 = ${c(r.L1)} y n = ${c(r.L1)}/0,015 = ${c(r.n, 2)} → ${n}. El número de aceptación es c = ${c(r.c, 2)} → ${cc}.`, .4),
      res('mar', '¿Cuántos martillos llegan a producción, en lotes completos?', mar, 'martillos', `Con LSE = 360 mm, p = ${pc(ps)}. Stiletto despacha 25·${c(Ps, 5)} = ${c(25 * Ps, 2)} → ${l1} lotes. El RBC acepta ${l1}·${c(Pr, 5)} = ${c(l1 * Pr, 2)} → ${l2} lotes de 11.300.`, 1)] },
    { nombre: 'Ensamble', tema: 'ensamble', pasos: [
      res('p', '¿Qué porcentaje de los martillos ensamblados es no conforme?', p, '%', `Los mangos tienen ${pc(pg)} no conforme. 1 − (1 − ${c(ps, 5)})·(1 − ${c(pg, 5)}) = ${pc(p, 2)}. Se arman MIN(${c(mar)}; 200.000) = ${c(Q)}.`)] },
    { nombre: 'Inciso b: CSP-3', tema: 'csp', idea: 'El enunciado no dice cuántas fracciones tiene la inspección en prueba ni qué pasa después. La clave usa 20, igual que i: si todas son conformes vuelve a fracción y, si no, a 100 %.', pasos: [
      res('ins', '¿Cuántos martillos se inspeccionan en promedio?', ins, 'martillos', `En los 10 consecutivos aparece más de 1 no conforme con ${pc(m1, 2)}. π = (${pi.map(x => c(x, 5)).join('; ')}). 200.000·(π_1 + π_2/25 + π_4/25) + 10·π_3 = ${c(ins, 1)}.`),
      res('LC', '¿Con qué porcentaje no conforme salen los martillos hacia el distribuidor?', LC, '%', `${pc(p)}·(1 − ${c(ins, 1)}/200.000) = ${pc(LC, 2)}. Supera el 4 %: con este plan no se cumple el requerimiento.`)] },
  ],
});
