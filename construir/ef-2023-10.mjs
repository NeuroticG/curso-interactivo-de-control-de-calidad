import { E, MIL, c, pc, res, opcion, enunciado, guardar } from './comun.mjs';
// Ruedas: proveedor con menor β
const P1 = { N: 9500, plan: MIL.plan('normal', MIL.letra(9500, 'I'), 4) }, P2 = { N: 10200, plan: MIL.plan('reducida', MIL.letra(10200, 'III'), 4), nor: MIL.plan('normal', MIL.letra(10200, 'III'), 4) };
const be1 = E.pa(P1.plan, E.arriba(.075 * 9500), 9500), be2 = E.pa(P2.plan, E.arriba(.075 * 10200), 10200, P2.nor), pr = E.nc(5.5, 6.5, 6.05, .27).total, kr = E.arriba(pr * 10200), PaR = E.pa(P2.plan, kr, 10200, P2.nor);
const bin = (x, n, p) => E.binom(x, n, p), PaRb = bin(10, 125, pr) + (bin(12, 125, pr) - bin(10, 125, pr)) * bin(21, 315, pr), rue = PaR * 20 * 10200, rueB = PaRb * 20 * 10200, rueClave = PaRb * 210300;
// Estructuras: RBC leído en la gráfica
const pe = E.nc(18.8, 21.2, 19.7, .45).total, r = E.rbc(.46, .13, .025, .045), n = E.arriba(r.n), cc = E.arriba(r.c), ke = E.arriba(pe * 2500), PaE = E.hiper(cc, n, ke, 2500), PaEb = bin(cc, n, pe), est = PaE * 20 * 2500, estB = PaEb * 20 * 2500, pe2 = (ke - n * pe) / 2500;
const pt = 1 - E.pois(5, 2.5), pm = 1 - E.pois(5, 3), r3 = x => E.redondear(x, 3), dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
// Tolva: CSP-2
const qt = 1 - (1 - pr) ** 4 * (1 - pe2) * (1 - pt), a4 = (1 - qt) ** 4, a3 = (1 - qt) ** 3, pie = E.estable([[1 - a4, a4, 0], [0, 1 - qt, qt], [1 - a3, a3, 0]]).map(r3), pit = [pie[0], .483, pie[2]] /* la clave escribe 0,483 en vez de 0,484 para que sumen 1 */, Lt = qt * (1 - dot([1, .1, .2], pit));
// Mezcladora: CSP-3
const qm = 1 - (1 - pr) ** 4 * (1 - pe2) * (1 - pm), a5 = (1 - qm) ** 5, W = x => E.binomP(x, 4, qm), z = [3, 4, 5].map(x => E.bneg(x, 3, qm)), J = x => E.binomP(x, 5, qm);
const e4 = [z[2] + J(1) + J(2), J(0), z[0] + z[1], 0], pim = E.estable([[1 - a5, a5, 0, 0], [0, 1 - qm, qm, 0], [W(4), W(0) + W(1), 0, W(2) + W(3)], e4]).map(r3), ve = 3 * z[0] + 4 * z[1] + 5 * (z[2] + J(0) + J(1) + J(2)), LC = Q => qm * (1 - (Q * pim[0] + Q / 3 * pim[1] + Q / 10 * pim[2] + ve * pim[3]) / Q);
// Despacho: la columna binomial de la clave es consistente; la hipergeométrica arrastra las ruedas mal calculadas
const kits = (ru, es) => { const T = Math.min(ru * .45 / 4, es * .4, 16500), Q = Math.min(ru * .55 / 4, es * .6, 24200), K = Math.min(T, Q / 2); return { T, Q, K, R: K * (1 - (1 - Lt) * (1 - LC(Q)) ** 2) }; };
const H = kits(rue, est), B = kits(rueB, estB), X = kits(rueClave, est), pk = 1 - (1 - Lt) * (1 - LC(B.Q)) ** 2; X.R = X.K * pk; /* la clave usa el LCPS de la columna binomial en las dos */
export const celdas = { be1: 'C36', be2: 'E36', pr: 'B40', kr: 'B41', PaR: 'C46', PaRb: 'B46', rueB: 'B48', rueClave: 'C48', pe: 'B65', n: 'B82', cc: 'B83', PaE: 'C88', PaEb: 'B88', est: 'C90', estB: 'B90', pe2: 'B95', pt: 'B106', pm: 'E106', qt: 'B132', pit1: 'B147', pit2: 'B148', pit3: 'B149', Lt: 'B158', qm: 'B172', e41: 'B184', e42: 'C184', e43: 'D184', ve: 'M187', pim1: 'B189', pim2: 'B190', pim3: 'B191', pim4: 'B192', LmB: 'B201', LmX: 'C201', KB: 'B212', KX: 'C212', RB: 'B215', RX: 'C215' };
export const valores = { be1, be2, pr, kr, PaR, PaRb, rueB, rueClave, pe, n, cc, PaE, PaEb, est, estB, pe2, pt, pm, qt, pit1: pit[0], pit2: pit[1], pit3: pit[2], Lt, qm, e41: e4[0], e42: e4[1], e43: e4[2], ve, pim1: pim[0], pim2: pim[1], pim3: pim[2], pim4: pim[3], LmB: LC(B.Q), LmX: LC(X.Q), KB: B.K, KX: X.K, RB: B.R, RX: X.R };
guardar({
  id: 'ef-2023-10', archivo: true, corte: 3, semestre: '2023-10', nombre: 'Examen final 2023-10', empresa: 'La Juguetería', resumen: 'Camiones de juguete. Dos proveedores con MIL-STD, un RBC leído en una gráfica, un CSP-2, un CSP-3 y kits de tres camiones.', ...enunciado('ef-2023-10'),
  etapas: [
    { nombre: 'Recepción de ruedas', tema: 'mil', pasos: [
      opcion('prov', '¿Qué proveedor conviene?', [['Proveedor 1', 0, `Su β es ${pc(be1, 2)}: deja pasar más lotes malos.`], ['Proveedor 2', 1, `Su β es ${pc(be2, 2)}, contra ${pc(be1, 2)} del proveedor 1.`]], { sol: `NAC = 4 % y NCR = 7,5 %. La empresa compra, así que le conviene el menor β. Proveedor 1: n = 80, Ac = 7, β = ${pc(be1, 2)}. Proveedor 2: n = 125, Ac 10 y Re 13, con normal n = 315 y Ac 21; β = ${pc(be2, 2)}. Gana el proveedor 2.` }),
      res('rue', '¿Cuántas ruedas se reciben al día?', rue, 'ruedas', `p = ${pc(pr)} y P_a = ${pc(PaR, 2)}. Son 20 lotes completos de 10.200: ${c(rue, 0)} (con binomial, ${c(rueB, 0)}). La columna hipergeométrica de la clave dice ${c(rueClave, 0)} porque multiplicó por 20,62 lotes y tomó la P_a binomial.`)] },
    { nombre: 'Fabricación de estructuras', tema: 'rbc', idea: 'La clave lee en la gráfica 0,46 y 0,87; en 0,045 también se podría leer 0,88, y entonces n sería 176.', pasos: [
      res('est', 'Con α = 0,46 y 1 − β = 0,87, ¿cuántas estructuras llegan a ensamble?', est, 'estructuras', `NCR = 4,5 % y NAC = 4,5/1,8 = 2,5 %. n = ${c(r.n, 2)} → ${n} y c = ${c(r.c, 2)} → ${cc}. Con p = ${pc(pe)}, P_a = ${pc(PaE, 2)}: ${c(PaE * 20, 2)} lotes de 2.500. Al reemplazar las no conformes de la muestra, p baja a ${pc(pe2)}.`)] },
    { nombre: 'Accesorios: tolva y trompo', tema: 'fundamentos', pasos: [
      res('pm', '¿Qué porcentaje de trompos es no conforme?', pm, '%', `Poisson con λ = 3: P(X ≥ 6) = 1 − P(X ≤ 5) = ${pc(pm)}. En las tolvas, con λ = 2,5: ${pc(pt)}.`)] },
    { nombre: 'Ensamble de camiones tolva', tema: 'csp', pasos: [
      res('Lt', '¿Con qué porcentaje no conforme salen los camiones tolva (LCPS)?', Lt, '%', `Un camión falla con p = 1 − (1 − p_{rueda})^{4}·(1 − p_{estr})·(1 − p_{tolva}) = ${pc(qt, 2)}. π = (${pit.map(x => c(x, 3)).join('; ')}). La clave escribe 0,483 para que sumen 1. LCPS = p·(1 − π_1 − π_2/10 − π_3/5) = ${pc(Lt, 2)}.`)] },
    { nombre: 'Ensamble de camiones mezcladora', tema: 'csp', pasos: [
      res('Lm', '¿Con qué porcentaje no conforme salen los camiones mezcladora (LCPS)?', LC(H.Q), '%', `p = ${pc(qm, 2)} y π = (${pim.map(x => c(x, 3)).join('; ')}). En las consecutivas se revisan ${c(ve, 2)} camiones en promedio. LCPS = ${pc(LC(H.Q), 2)}.`)] },
    { nombre: 'Despacho de kits', tema: 'ensamble', idea: 'En este final la clave no redondea los productos armados.', pasos: [
      res('K', '¿Cuántos kits se arman?', H.K, 'kits', `Camiones tolva: ${c(H.T, 1)}. Mezcladoras: ${c(H.Q, 1)}, limitadas por las ruedas. MIN(${c(H.T, 1)}; ${c(H.Q, 1)}/2) = ${c(H.K, 1)}.`),
      res('R', '¿Cuántos kits no conformes se devuelven?', H.R, 'kits', `p_{kit} = 1 − (1 − ${c(Lt, 4)})·(1 − ${c(LC(H.Q), 4)})^{2} = ${pc(H.R / H.K, 2)}, así que son ${c(H.R, 1)}. La clave muestra ${c(B.R, 1)} con binomial, que también vale aquí, y ${c(X.R, 1)} en su columna hipergeométrica por el error en las ruedas.`)] },
  ],
});
