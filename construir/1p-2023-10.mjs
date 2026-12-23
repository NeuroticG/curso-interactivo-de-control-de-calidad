import { E, c, pc, res, enunciado, guardar } from './comun.mjs';
const { Fi } = E;
// Peso: LIE 624,7, LSE 625,3, LIFN 624,2 y Cpk superior 1,15
const sw = (625.3 - 624.2) / (3 * 1.15 + 3), mw = 624.2 + 3 * sw, wi = Fi((624.7 - mw) / sw), Rw = 1 - wi + wi * .75 * .7;
// pH: VN 2,70σ por encima del LIFN y 15 % por debajo del LIE
const zi = E.FiInv(.15), zs = 2 * (2.7 - 3) - zi, ph = 1 - Fi(zs), phc = 1 - .15 - ph, Rp = phc + .15 * .8 * .85 + ph * .75 * .9, conf = Rw * Rp, aPan = E.abajo(conf * .55 * 450), aEmp = E.abajo(conf * .45 * 450);
// Horneo: cambia el miércoles a las 3 pm
const m1 = (54.1 + 55.75) / 2, s1 = (55.75 - 54.1) / 6, H1 = E.nc(54.8, 55.2, m1, s1), H2 = E.nc(54.8, 55.2, m1 - .15, s1 * 1.45), r1 = H1.conf + H1.inf * .85 * .8, r2 = H2.conf + H2.inf * .85 * .8, dia = aPan * 15, lu = E.abajo(r1 * dia), mi = E.abajo(r1 * dia / 10 * 7) + E.abajo(r2 * dia / 10 * 3), ju = E.abajo(r2 * dia);
// Clientes
const P = 1 - Math.exp(-5 / 2.5), cb = 15 * P * 10, cp = 20 * P * 10, bol = [lu, mi, ju].map(x => E.abajo(x / 8)), Vb = 5 * Math.min(cb, aEmp), Vp = 2 * Math.min(cp, bol[0]) + Math.min(cp, bol[1]) + 2 * Math.min(cp, bol[2]);
export const celdas = { sw: 'E23', mw: 'E22', wi: 'H17', Rw: 'I48', zi: 'C40', zs: 'I43', ph: 'C43', conf: 'F71', aPan: 'D75', aEmp: 'D76', r1: 'F99', r2: 'I99', lu: 'D104', mi: 'L102', ju: 'I104', b1: 'D115', b2: 'F115', b3: 'H115', P: 'C127', cb: 'C138', cp: 'C145', Vb: 'C151', Vp: 'D151' };
export const valores = { sw, mw, wi, Rw, zi, zs, ph, conf, aPan, aEmp, r1, r2, lu, mi, ju, b1: bol[0], b2: bol[1], b3: bol[2], P, cb, cp, Vb, Vp };
guardar({
  id: '1p-2023-10', archivo: true, corte: 1, semestre: '2023-10', nombre: 'Primer parcial 2023-10', empresa: 'Jubiz DuNord', resumen: 'Bolas de masa y pan de mantequilla. Dos variables por bola, un horno que se descuadra a mitad de semana y clientes que no esperan más de 5 minutos.',
  ...enunciado('1p-2023-10'),
  etapas: [
    { nombre: 'Preparación: peso', tema: 'despejes', idea: 'La clave ignora la cola superior: con Cpk superior de 1,15 pesa menos de 0,03 %.', pasos: [
      res('sw', '¿Cuál es la desviación estándar del peso, en gramos?', sw, 'g', `LSE = 625,30 y LIFN = 624,20. Con Cpk_{s} = 1,15: σ = [[625,30 − 624,20|3·1,15 + 3]] = ${c(sw, 5)} g, y μ = ${c(mw, 4)} g.`),
      res('Rw', '¿Qué porcentaje de bolas cumple el peso después del reproceso?', Rw, '%', `LIE = 625 − 0,30 = 624,70 y el ${pc(wi, 2)} pesa menos. Conforme: ${c(1 - wi, 5)} + ${c(wi, 5)}·0,75·0,70.`, .001)] },
    { nombre: 'Preparación: pH', tema: 'despejes', pasos: [
      res('ph', '¿Qué porcentaje de bolas tiene el pH por encima del permitido, antes de reprocesar?', ph, '%', `En unidades de σ, VN = −3 + 2,70 = −0,30 y Z_{inf} = ${c(zi)}. El LSE es simétrico: Z_{sup} = 2·(−0,30) − (${c(zi)}) = ${c(zs)}.`),
      res('aPan', '¿Cuántas bolas completas al día van a reposo y horneo?', aPan, 'bolas', `Peso y pH aceptables: ${pc(Rw, 2)} · ${pc(Rp, 2)} = ${pc(conf, 2)}. De 450 bolas (150 lotes de 3), el 55 % va a pan: ${c(conf * .55 * 450, 2)} → ${aPan}. A empaque van ${aEmp}.`, .4)] },
    { nombre: 'Reposo y horneo', tema: 'cadena', pasos: [
      res('mi', '¿Cuántos panes conformes salen el miércoles?', mi, 'panes', `Son 7 horas con el horno bien y 3 con el horno descuadrado. Antes: ${pc(r1, 2)} conforme. Después, con μ = ${c(m1 - .15, 3)} y σ = ${c(s1 * 1.45, 5)}: ${pc(r2, 2)}. Se hornean ${dia / 10} panes por hora: ${E.abajo(r1 * dia / 10 * 7)} + ${E.abajo(r2 * dia / 10 * 3)}. Lunes y martes salen ${c(lu)}; jueves y viernes, ${c(ju)}.`)] },
    { nombre: 'Empaque y atención al cliente', tema: 'cadena', pasos: [
      res('P', '¿Qué porcentaje de clientes alcanza a comprar sin cansarse de esperar?', P, '%', `Exponencial con media 2,5 min: P(T ≤ 5) = 1 − e^{−5/2,5} = ${pc(P, 2)}.`),
      res('Vb', '¿Cuántas bolsas de bolas de masa se vendieron en la semana?', Vb, 'ventas', `Cada venta necesita una bolsa lista y un cliente que alcance a esperar. Clientes al día: 15 · 10 · ${c(P, 5)} = ${c(cb, 2)}. Hay ${aEmp} bolsas, así que mandan los clientes: 5 · ${c(cb, 2)}. La clave no redondea.`),
      res('Vp', '¿Cuántas bolsas de panes se vendieron en la semana?', Vp, 'ventas', `Clientes al día: ${c(cp, 2)}. Bolsas al día: ${bol.join(', ')}, según el día. Siempre sobran bolsas: 5 · ${c(cp, 2)}.`)] },
  ],
});
