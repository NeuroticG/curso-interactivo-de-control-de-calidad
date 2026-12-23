import { E, c, pc, res, enunciado, guardar } from './comun.mjs';
const { Fi } = E;
// Galletas: Cp 0,15 y media a 0,34σ del LSE
const gs = 1 - Fi(.34), gi = Fi(.34 - .9), gc = 1 - gs - gi, Tr = gc + gs * .75 * .9, Mi = gi * .95 * .8;
// Cajas, longitud: LSFN 26,95, LIE 25,70, LSE 26,30 y Cpk superior 0,19
const sx = (26.95 - 26.3) / (3 - 3 * .19), mx = 26.95 - 3 * sx, xs = 1 - Fi(.57), xi = Fi((25.7 - mx) / sx), RX = 1 - xs - xi + xi * .9 * .75 + xs * .95 * .8;
// Cajas, altura: VN 3,10σ por debajo del LSFN y 20 % por encima del LSE
const zs = E.FiInv(.8), zi = 2 * (3 - 3.1) - zs, yi = Fi(zi), RY = 1 - .2 - yi + yi * .85 * .8 + .2 * .95 * .85, caja = RX * RY;
const ab = E.abajo, sT = ab(Tr * 38900 / 2), sM = ab(Mi * 38900 / 2), cT = ab(ab(sT / 4) / 15), cM = ab(ab(sM / 10) / 5), KT = caja * .55 * 350, KM = caja * .45 * 350, VT = Math.min(cT, KT), VM = Math.min(cM, KM);
export const celdas = { gs: 'C16', gi: 'G17', gc: 'C18', Tr: 'I20', Mi: 'I21', sx: 'F52', mx: 'I44', xs: 'C48', xi: 'C53', RX: 'I81', zs: 'C62', zi: 'G73', yi: 'C72', caja: 'C107', sT: 'C142', sM: 'G142', cT: 'C144', cM: 'G144', KT: 'C146', KM: 'G146', VT: 'C148', VM: 'G148' };
export const valores = { gs, gi, gc, Tr, Mi, sx, mx, xs, xi, RX, zs, zi, yi, caja, sT, sM, cT, cM, KT, KM, VT, VM };
guardar({
  id: '1p-2022-30', archivo: true, corte: 1, semestre: '2022-30', nombre: 'Primer parcial 2022-30', empresa: 'Nabisco', resumen: 'Galletas Oreo Tradicional y Mini. Un diámetro dado solo con el Cp, cajas de cartón con dos variables y un empaque que limita la producción.',
  ...enunciado('1p-2022-30'),
  etapas: [
    { nombre: 'Fabricación de galletas', tema: 'capacidad', pasos: [
      res('gi', '¿Qué porcentaje de las galletas sale con un diámetro menor que el mínimo?', gi, '%', `Cp = 0,15, así que LSE − LIE = 6·0,15·σ = 0,9σ. La media está a 0,34σ del LSE y a 0,9σ − 0,34σ = 0,56σ del LIE: Φ(−0,56) = ${pc(gi, 2)}. Por encima del LSE queda el ${pc(gs, 2)}.`),
      res('Tr', '¿Qué porcentaje de las galletas termina como Oreo Tradicional?', Tr, '%', `Conformes directas ${c(gc, 5)}, más las grandes recuperadas ${c(gs, 5)}·0,75·0,90 = ${pc(Tr, 2)}. Las pequeñas recuperadas van a Oreo Mini: ${c(gi, 5)}·0,95·0,80 = ${pc(Mi, 2)}.`)] },
    { nombre: 'Cajas de cartón: longitud', tema: 'despejes', pasos: [
      res('sx', '¿Cuál es la desviación estándar de la longitud, en cm?', sx, 'cm', `LSE = 25,70 + 2·0,30 = 26,30 y LSFN = 26,95 = μ + 3σ. Con Cpk_{s} = 0,19, LSE = μ + 0,57σ: σ = [[26,95 − 26,30|3 − 0,57]] = ${c(sx, 5)} cm, y μ = ${c(mx, 4)} cm.`),
      res('RX', '¿Qué porcentaje de cajas queda con longitud aceptable después del reproceso?', RX, '%', `Conforme directo ${c(1 - xs - xi, 5)}, más cortas ${c(xi, 5)}·0,90·0,75 y largas ${c(xs, 5)}·0,95·0,80.`, .002)] },
    { nombre: 'Cajas de cartón: altura', tema: 'despejes', pasos: [
      res('yi', '¿Qué porcentaje de cajas sale más bajo de lo permitido, antes de reprocesar?', yi, '%', `VN = LSFN − 3,10σ = μ − 0,10σ. El LSE está en Z = ${c(zs)}. El LIE es simétrico respecto al VN: Z_{inf} = 2·(−0,10) − ${c(zs)} = ${c(zi)}, y Φ(${c(zi)}) = ${pc(yi, 2)}.`),
      res('caja', '¿Qué porcentaje de las láminas llega a embalaje como caja aceptable?', caja, '%', `Altura aceptable: ${c(1 - .2 - yi, 5)} + ${c(yi, 5)}·0,85·0,80 + 0,20·0,95·0,85 = ${pc(RY, 2)}. Por la longitud: ${pc(RX, 2)}·${pc(RY, 2)} = ${pc(caja, 2)}.`, .002)] },
    { nombre: 'Embalaje', tema: 'cadena', pasos: [
      res('VT', '¿Cuántas cajas de Oreo Tradicional llegan a la bodega?', VT, 'cajas', `Por galletas: ${c(Tr * 38900, 1)} → ${c(sT)} sándwiches → ${c(ab(sT / 4))} bolsas → ${cT} cajas. Por cartón: 350·${c(caja, 5)}·0,55 = ${c(KT, 2)}. Limita el cartón. La clave deja ${c(KT, 2)}; en cajas completas son ${ab(KT)}.`, .3),
      res('VM', '¿Cuántas cajas de Oreo Mini llegan a la bodega?', VM, 'cajas', `Por galletas: ${c(Mi * 38900, 1)} → ${c(sM)} sándwiches → ${c(ab(sM / 10))} bolsas → ${cM} cajas. Hay cartón para ${c(KM, 1)}, así que aquí limitan las galletas.`)] },
  ],
});
