import { E, MIL, c, pc, res, opcion, enunciado, guardar } from './comun.mjs';
const N = 1230, L = E.abajo(28540 / N), hip = E.hiper, bin = E.binom, r3 = x => E.redondear(x, 3), dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
// Tornillos: dos variables y dos planes MIL-STD; gana el más justo
const lo = E.nc(58.5, 61.5, 60.2, .58).total, di = E.nc(29.5, 30.5, 29.9, .27).total, pt = 1 - (1 - lo) * (1 - di), kt = E.arriba(pt * N), kA = E.arriba(.065 * N), kR = E.arriba(.0975 * N);
const P1 = MIL.plan('reducida', MIL.letra(N, 'II'), 6.5), P1n = MIL.plan('normal', MIL.letra(N, 'II'), 6.5), P2 = MIL.plan('severa', MIL.letra(N, 'I'), 6.5);
const a1 = 1 - E.pa(P1, kA, N, P1n), b1 = E.pa(P1, kR, N, P1n), a2 = 1 - E.pa(P2, kA, N), b2 = E.pa(P2, kR, N), Pa = E.pa(P2, kt, N), PaB = bin(P2.ac, P2.n, pt), lot = L * Pa, lotB = L * PaB;
if ([P1.n, P1.ac, P1.re, P1n.n, P1n.ac, P2.n, P2.ac].join() !== '50,7,10,125,14,50,5') throw new Error('planes');
// Horneado: RBC con riesgos dados y ensayo destructivo
const tr = E.nc(408.5, 411.5, 410.2, .8).total, r = E.rbc(.05, .1, .055, .15), n = E.arriba(r.n), cc = E.arriba(r.c), Q = hip(cc, n, E.arriba(tr * N), N), QB = bin(cc, n, tr), torB = lotB * QB * (N - n), tor = lot * Q * (N - n), pT = 1 - (1 - pt) * (1 - tr);
// Tuercas: CSP-3; el enunciado devuelve la fracción a 100 % salvo con dos no conformes seguidas
const inf = E.Fi((44.5 - 44.88) / .4), sup = 1 - E.Fi((45.5 - 44.88) / .4), p = inf + sup, z = [3, 4, 5, 6].map(x => E.bneg(x, 3, p)), J = x => E.binomP(x, 6, p), a10 = (1 - p) ** 10, a5 = (1 - p) ** 5, e4 = [z[3] + J(1) + J(2), J(0), z[0] + z[1] + z[2], 0];
const pi = E.estable([[1 - a10, a10, 0, 0], [1 - p * p, 0, p * p, 0], [0, a5, 0, 1 - a5], e4]).map(r3), ve = dot([3, 4, 5, 6], z) + 6 * (J(0) + J(1) + J(2)), V = 31000;
const ins = dot([V, V * 2 / 15, V / 20, ve], pi), insK = dot([V, V * 2 / 15, ve, V / 20], pi) /* la clave cruza las unidades de E3 y E4 */, LC = i => p - i * sup / V;
const kits = (t, l) => { const K = Math.min(t / 6, V / 9), q = (1 - pT) ** 6 * (1 - l) ** 9; return { K, q, R: K * q }; }, B = kits(torB, LC(insK)), H = kits(tor, LC(ins)), X = kits(torB, LC(ins)), lit = Math.min(torB / 3, V / 6) * (1 - pT) ** 3 * (1 - LC(ins)) ** 6;
export const celdas = { L: 'F5', lo: 'C12', di: 'C20', pt: 'F15', kt: 'F17', kA: 'F8', kR: 'F11', a1: 'D33', b1: 'D34', a2: 'F33', b2: 'F34', Pa: 'D41', PaB: 'C41', lot: 'D42', lotB: 'C42', tr: 'C58', L1: 'F60', n: 'F62', cc: 'F63', Q: 'D61', QB: 'C61', torB: 'C64', pT: 'I63', inf: 'D71', sup: 'D72', p: 'C75', e41: 'C88', e42: 'D88', e43: 'E88', ve: 'Q68', pi1: 'C91', pi2: 'C92', pi3: 'C93', pi4: 'C94', insK: 'C97', LCK: 'C105', K: 'C114', q: 'C115', R: 'C116' };
export const valores = { L, lo, di, pt, kt, kA, kR, a1, b1, a2, b2, Pa, PaB, lot, lotB, tr, L1: r.L1, n, cc, Q, QB, torB, pT, inf, sup, p, e41: e4[0], e42: e4[1], e43: e4[2], ve, pi1: pi[0], pi2: pi[1], pi3: pi[2], pi4: pi[3], insK, LCK: LC(insK), K: B.K, q: B.q, R: B.R };
guardar({
  id: 'ef-2022-30', archivo: true, corte: 3, semestre: '2022-30', nombre: 'Examen final 2022-30', empresa: 'Fixser', resumen: 'Kits de tornillos y tuercas. Dos planes MIL-STD para elegir el más justo, un RBC destructivo con riesgos dados y un CSP-3.', ...enunciado('ef-2022-30'),
  etapas: [
    { nombre: 'Tornillos: punteado', tema: 'mil', pasos: [
      opcion('plan', '¿Qué plan MIL-STD es el más justo para la línea?', [['Nivel II con inspección reducida', 0, `Su α es ${pc(a1, 2)} y su β es ${pc(b1, 2)}: protege casi solo al productor.`], ['Nivel I con inspección severa', 1, `Sus riesgos están más cerca: α = ${pc(a2, 2)} y β = ${pc(b2, 2)}.`]], { sol: `NCR = 9,75 % y NAC = 9,75/1,5 = 6,5 %. Opción 1: n = 50, Ac 7 y Re 10, con normal n = 125 y Ac 14; |α − β| = ${c(b1 - a1)}. Opción 2: n = 50, Ac 5 y Re 6; |α − β| = ${c(b2 - a2)}. Es más justa la opción 2.` }),
      res('lot', '¿Cuántos lotes pasan a horneado?', lot, 'lotes', `Un tornillo falla por longitud (${pc(lo, 2)}) o por diámetro (${pc(di, 2)}): p = ${pc(pt, 2)}. P_a = P(X ≤ 5) = ${pc(Pa, 2)} y hay ${L} lotes completos: ${c(lot, 2)}. Con binomial, ${c(lotB, 2)}.`, .1)] },
    { nombre: 'Tornillos: horneado', tema: 'rbc', idea: `Con n/N = ${c(n / N, 2)}, la clave sigue desde aquí con la binomial.`, pasos: [
      res('n', '¿Qué tamaño de muestra pide el plan RBC?', n, 'tornillos', `NAC = 5,5 %, NCR = 15 %, α = 0,05 y β = 0,10. L_1 = ${c(r.L1)} y n = ${c(r.L1)}/0,055 = ${c(r.n, 2)} → ${n}. El número de aceptación es c = ${c(r.c, 2)} → ${cc}.`, .4),
      res('tor', '¿Cuántos tornillos llegan a despacho?', torB, 'tornillos', `Por tracción falla el ${pc(tr, 2)} y P_a = ${pc(QB, 2)}. El ensayo destruye la muestra, así que cada lote queda en ${c(N)} − ${n} = ${c(N - n)}: ${c(lotB, 2)}·${c(QB, 4)}·${c(N - n)} = ${c(torB, 0)}. Con hipergeométrica, ${c(tor, 0)}.`),
      res('pT', '¿Qué porcentaje de los tornillos despachados es no conforme por longitud, diámetro o tracción?', pT, '%', `1 − (1 − ${c(lo, 5)})·(1 − ${c(di, 5)})·(1 − ${c(tr, 5)}) = ${pc(pT, 2)}. Los planes aceptan o rechazan lotes completos y no corrigen el porcentaje.`)] },
    { nombre: 'Tuercas', tema: 'csp', idea: 'Seis tuercas conformes también son «más de 5 unidades», pero la clave las manda a fracción: es el único caso que deja con sentido la última regla.', pasos: [
      res('LC', '¿Con qué porcentaje no conforme salen las tuercas (LCPS)?', LC(ins), '%', `p = ${pc(inf, 2)} por debajo + ${pc(sup, 2)} por encima. De fracción se pasa a las 5 fracciones con dos no conformes seguidas, p^{2}; si no, se vuelve a 100 %. π = (${pi.map(x => c(x, 3)).join('; ')}) y se inspeccionan ${c(ins, 0)} tuercas. Solo se corrigen las que pasan el máximo: LCPS = p − ${c(ins, 0)}·${c(sup, 5)}/31.000 = ${pc(LC(ins), 2)}. La clave cruza las unidades de las 5 fracciones con las de las 6 consecutivas; aquí casi no cambia el resultado.`)] },
    { nombre: 'Despacho', tema: 'ensamble', idea: 'La clave cuenta 6 tornillos y 9 tuercas por kit: toma cada par como dos tornillos con sus dos tuercas.', pasos: [
      res('K', 'Con 6 tornillos y 9 tuercas por kit, ¿cuántos kits se arman?', X.K, 'kits', `MIN(${c(torB, 1)}/6; 31.000/9) = MIN(${c(torB / 6, 1)}; ${c(V / 9, 1)}) = ${c(X.K, 1)}. Limitan los tornillos. La clave no redondea.`),
      res('R', '¿Cuántos kits conformes recibe el almacén?', X.R, 'kits', `(1 − ${c(pT, 4)})^{6}·(1 − ${c(LC(ins), 4)})^{9} = ${pc(X.q, 2)}, así que son ${c(X.R, 1)}. Si se lee «3 pares» como 3 tornillos y 3 tuercas, más 3 de repuesto, serían ${c(lit, 1)}.`)] },
  ],
});
