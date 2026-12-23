import { E, MIL, c, pc, res, opcion, enunciado, guardar } from './comun.mjs';
const { arriba, abajo } = E, dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0), $ = x => '$' + c(x, 0);
// Barras: RBC con α = 0,05 y β = 0,18 leídos en la curva
const pb = E.nc(252, 268, 260.55, 3.1).total, L0 = abajo(512000 / 4300), r = E.rbc(.05, .18, .01, .04), n = arriba(r.n), cc = arriba(r.c), Pb = E.binom(cc, n, pb), lb = abajo(Pb * L0), Q = lb * 4300;
// Mecanizado: CSP-3 con 5 consecutivas y luego 15 fracciones
const pm = E.nc(1.08, 1.38, 1.23, .08).total, p = 1 - (1 - pb) * (1 - pm), q = 1 - p, dos = E.sumar(2, 5, z => E.bneg(z, 2, p)), ve = E.sumar(2, 5, z => z * E.bneg(z, 2, p)) + 5 * (1 - dos), pi = E.estable([[1 - q ** 15, q ** 15, 0, 0], [0, q, p, 0], [dos, 0, 0, 1 - dos], [1 - q ** 15, q ** 15, 0, 0]]), ins = dot([Q, Q / 20, ve, Q / 20], pi), LC = p * (1 - ins / Q);
// Mangos: MIL-STD severo o plan simple 300, c = 9
const pg = E.nc(105.1, 114.9, 109, 1.97).total, N = 36500, S = MIL.plan('severa', MIL.letra(N, 'III'), 2.5); if ([S.n, S.ac, S.re].join() !== '500,18,19') throw new Error('plan');
const a1 = 1 - E.binom(18, 500, .025), b1 = E.binom(18, 500, .05), a2 = 1 - E.binom(9, 300, .025), b2 = E.binom(9, 300, .05), Pg = E.binom(9, 300, pg), lg = abajo(Pg * 15), man = lg * N;
const des = Math.min(Q, man), pd = 1 - (1 - LC) * (1 - pg), NC = des * pd, cB = 120 * 512000 + 55 * L0 * n, cM = 150 * Q + 65 * ins + 100 * ins * p, cG = 70 * 300 * 15, cos = cB + cM + cG;
export const celdas = { pb: 'C12', L0: 'C29', L1: 'C23', n: 'C25', cc: 'C26', Pb: 'C32', lb: 'C33', Q: 'C35', pm: 'G14', p: 'K9', dos: 'G24', ve: 'H29', p1: 'G27', p2: 'G28', p3: 'G29', p4: 'G30', ins: 'G32', det: 'G33', LC: 'G35', pg: 'C53', a1: 'C66', a2: 'D66', b1: 'C68', b2: 'D68', Pg: 'C73', lg: 'C74', man: 'C76', des: 'G48', pd: 'G49', NC: 'G51', cos: 'I60' };
export const valores = { pb, L0, L1: r.L1, n, cc, Pb, lb, Q, pm, p, dos, ve, p1: pi[0], p2: pi[1], p3: pi[2], p4: pi[3], ins, det: ins * p, LC, pg, a1, a2, b1, b2, Pg, lg, man, des, pd, NC, cos };
guardar({
  id: 'ef-2021-10', archivo: true, corte: 3, semestre: '2021-10', nombre: 'Examen final 2021-10', empresa: 'DuNord House', resumen: 'Destornilladores de una barra y un mango. Un RBC leído en la curva, un CSP-3, la elección del plan para los mangos y el costo por día.', ...enunciado('ef-2021-10'),
  etapas: [
    { nombre: 'Corte de barras: RBC', tema: 'rbc', idea: 'La curva es de aceptación: en el NCR se lee β directamente. En este final la clave usa binomial y redondea hacia abajo los lotes aceptados.', pasos: [
      res('n', '¿Qué tamaño de muestra tiene el plan RBC?', n, 'barras', `En la curva, P_a = 0,95 con 1 % y 0,18 con 4 %: α = 0,05 y β = 0,18. L_1 = ${c(r.L1)} y n = ${c(r.L1)}/0,01 = ${c(r.n, 2)} → ${n}. El número de aceptación es c = ${c(r.c, 2)} → ${cc}.`, .4),
      res('Q', '¿Cuántas barras llegan a mecanizado, en lotes completos?', Q, 'barras', `512.000/4.300 → ${L0} lotes. Con p = ${pc(pb)}, P_a = ${pc(Pb, 2)}: ${c(Pb * L0, 2)} → ${lb} lotes, que son ${c(Q)} barras.`, 1)] },
    { nombre: 'Mecanizado: CSP-3', tema: 'csp', idea: 'El enunciado no dice cuántas fracciones tiene la inspección en prueba ni qué pasa después. La clave usa 15, igual que i: si todas son conformes vuelve a fracción y, si no, a 100 %.', pasos: [
      res('ins', '¿Cuántas barras se inspeccionan en promedio en mecanizado?', ins, 'barras', `p = 1 − (1 − ${c(pb, 5)})·(1 − ${c(pm, 5)}) = ${pc(p)}. En los 5 consecutivos aparecen 2 no conformes con ${pc(dos, 2)}. π = (${pi.map(x => c(x, 5)).join('; ')}). ${c(Q)}·(π_1 + π_2/20 + π_4/20) + ${c(ve, 2)}·π_3 = ${c(ins, 1)}.`),
      res('LC', '¿Con qué porcentaje no conforme llegan las barras a ensamble?', LC, '%', `${pc(p)}·(1 − ${c(ins, 1)}/${c(Q)}) = ${pc(LC, 2)}.`)] },
    { nombre: 'Inciso a: plan para los mangos', tema: 'mil', pasos: [
      opcion('plan', '¿Qué plan protege mejor a DuNord House cuando llegan lotes de pésima calidad?', [['Nivel III con inspección severa', 0, `Su β es ${pc(b1, 2)}, contra ${pc(b2, 2)} de la otra opción.`], ['Muestra de 300 y rechazar con 10 o más', 1, `Su β es ${pc(b2, 2)}, menor que ${pc(b1, 2)}: acepta menos lotes malos.`]], { sol: `Proteger al comprador es buscar el menor β, con NCR = 5 %. Opción 1: letra P, n = 500, Ac 18 y Re 19; β = P(X ≤ 18) = ${pc(b1, 2)}. Opción 2: β = P(X ≤ 9) = ${pc(b2, 2)}. Conviene la opción 2, aunque su α (${pc(a2, 2)}) castiga más al proveedor que el de la opción 1 (${pc(a1, 2)}).` }),
      res('man', '¿Cuántos mangos llegan a ensamble, en lotes completos?', man, 'mangos', `LIE = 110 − 4,9 = 105,1 mm, así que p = ${pc(pg)}. P_a = P(X ≤ 9) = ${pc(Pg, 2)}: 15·${c(Pg, 5)} = ${c(15 * Pg, 2)} → ${lg} lotes de 36.500.`, 1)] },
    { nombre: 'Incisos b y c: defectuosos y costo', tema: 'ensamble', pasos: [
      res('NC', '¿Cuántos destornilladores defectuosos recibe el distribuidor?', NC, 'destornilladores', `Se arman MIN(${c(Q)}; ${c(man)}) = ${c(des)}. No conforme: 1 − (1 − ${c(LC, 5)})·(1 − ${c(pg, 5)}) = ${pc(pd, 2)}. ${c(des)}·${c(pd, 5)} = ${c(NC, 1)}.`),
      res('cos', '¿Cuánto es el costo total por día de operación?', cos, '$', `Corte e inspección de barras: ${$(cB)}. Mecanizado, inspección y reproceso: ${$(cM)}. Inspección de 15 muestras de 300 mangos: ${$(cG)}. Suma: ${$(cos)}. El ensamble no tiene costo en el enunciado.`)] },
  ],
});
