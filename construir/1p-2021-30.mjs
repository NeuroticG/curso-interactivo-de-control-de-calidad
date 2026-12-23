import { E, c, pc, res, enunciado, guardar } from './comun.mjs';
const { Fi, FiInv } = E, $ = x => '$' + c(x, 0), PED = 55000;
// Tapas: μ = VN − disc/2 y Cp 0,65. Preformas: Z desde los límites naturales
const Ct = 1 - Fi(-.975) - (1 - Fi(2.925)), mi = Fi(-1.24), ms = 1 - Fi(.9), M = 1 - mi - ms + ms * .75 * .8;
// Llenado: contenido (LIE 495,5 y VN 500) y concentración (4,5 % bajo el LIE, μ = VN + 0,25σ)
const mu = (488.9 + 510.7) / 2, s = (510.7 - 488.9) / 6, xi = Fi((495.5 - mu) / s), xs = 1 - Fi((504.5 - mu) / s), X = 1 - xi - xs + xi * .9, dY = -FiInv(.045) - .25, Zs = dY - .25, ys = 1 - Fi(Zs), Y = 1 - .045 - ys + .045 * .85, L = X * Y;
const Q = PED / (M * L), tap = PED / Ct, ref = Q * M * (1 - L);
const costo = 80 * PED + 220 * Q + 180 * Q * ms * .75 + 130 * Q * M + 70 * Q * M * xi + 55 * Q * M * X * .045 + 60 * PED, u = costo / PED, pv = u / .7;
export const celdas = { Ct: 'C15', mi: 'F25', ms: 'J25', M: 'C29', mu: 'F40', s: 'F41', xi: 'I37', xs: 'I38', X: 'C70', dY: 'C53', Zs: 'F54', ys: 'I46', L: 'C80', L2: 'C104', tap: 'F110', Q: 'F116', ref: 'I116', costo: 'E129', u: 'E130', pv: 'E132' };
export const valores = { Ct, mi, ms, M, mu, s, xi, xs, X, dY, Zs, ys, L, L2: L, tap, Q, ref, costo, u, pv };
guardar({
  id: '1p-2021-30', archivo: true, corte: 1, semestre: '2021-30', nombre: 'Primer parcial 2021-30', empresa: 'Postobón', resumen: 'Jugos en botella para un colegio. Tapas y preformas sin medidas, dos variables en el llenado, cantidades a comprar y precio de venta.',
  ...enunciado('1p-2021-30'),
  etapas: [
    { nombre: 'Tapas y moldeo', tema: 'despejes', pasos: [
      res('Ct', '¿Qué porcentaje de las tapas cumple las especificaciones?', Ct, '%', `Cp = 0,65, así que la discrepancia es 3·0,65σ = 1,95σ. La media está media discrepancia por debajo del VN: Z_{inf} = −0,5·1,95 = −0,975 y Z_{sup} = 1,5·1,95 = 2,925. Conforme: Φ(2,925) − Φ(−0,975).`, .001),
      res('M', '¿Qué porcentaje de las preformas llega a llenado después del reproceso?', M, '%', `Z_{inf} = −3 + 1,76 = −1,24 y Z_{sup} = 3 − 2,10 = 0,90. Conforme directo ${pc(1 - mi - ms, 2)}. De las altas (${pc(ms, 2)}) se reprocesa el 75 % y se recupera el 80 %.`, .001)] },
    { nombre: 'Llenado', tema: 'reproceso', idea: 'La norma solo da el mínimo de 495,5 ml. La clave toma VN = 500 ml y pone el máximo en 504,5 ml.', pasos: [
      res('X', '¿Qué porcentaje de las botellas queda con contenido aceptable después del reproceso?', X, '%', `μ = ${c(mu, 1)} ml y σ = [[510,7 − 488,9|6]] = ${c(s)} ml. Bajo 495,5: ${pc(xi, 2)}. Sobre 504,5: ${pc(xs, 2)}, sin reproceso. ${pc(1 - xi - xs, 2)} + ${pc(xi, 2)}·0,90 = ${pc(X, 2)}.`, .001),
      res('L', '¿Qué porcentaje de las botellas llenadas pasa a despacho, con contenido y concentración aceptables?', L, '%', `Concentración: Z_{inf} = ${c(FiInv(.045))}, la discrepancia es ${c(dY)}σ y Z_{sup} = ${c(dY)} − 0,25 = ${c(Zs)}. Queda aceptable ${pc(1 - .045 - ys, 2)} + 4,5 %·0,85 = ${pc(Y, 2)}. ${pc(X, 2)}·${pc(Y, 2)} = ${pc(L, 2)}.`, .001)] },
    { nombre: 'Incisos a y c: cantidades', tema: 'cadena', pasos: [
      res('Q', '¿Cuántas preformas se compran para el pedido de 55.000 jugos?', Q, 'preformas', `55.000/(${c(M, 5)}·${c(L, 5)}) = ${c(Q, 1)} → ${c(E.arriba(Q))}.`),
      res('tap', '¿Cuántas tapas debe programar Diplast?', tap, 'tapas', `55.000/${c(Ct, 5)} = ${c(tap, 1)} → ${c(E.arriba(tap))}.`),
      res('ref', '¿Cuántas botellas con jugo van a los refrigeradores temporales?', ref, 'botellas', `Llegan a llenado ${c(Q, 1)}·${c(M, 5)} = ${c(Q * M, 1)} botellas. No pasa a despacho el ${pc(1 - L, 2)}: ${c(ref, 1)}.`)] },
    { nombre: 'Inciso b: precio de venta', tema: 'costos', idea: 'El enunciado pide el margen «sobre el costo», pero la clave lo calcula sobre el precio: costo/(1 − 0,30).', pasos: [
      res('pv', '¿Cuál debe ser el precio de venta de cada jugo, con la fórmula de la clave?', pv, '$', `Costo total ${$(costo)}: tapas, preformas, moldeo, llenado, tres reprocesos y sellado. Por jugo: ${$(costo)}/55.000 = $${c(u, 2)}. Precio = ${c(u, 2)}/0,70 = $${c(pv, 2)}. Con el 30 % sobre el costo sería ${c(u, 2)}·1,30 = $${c(u * 1.3, 2)}.`)] },
  ],
});
