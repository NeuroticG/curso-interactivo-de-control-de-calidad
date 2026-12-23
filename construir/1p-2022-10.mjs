import { E, c, pc, res, enunciado, guardar } from './comun.mjs';
const { Fi } = E, $ = x => (x < 0 ? '−$' : '$') + c(Math.abs(x), 0);
// Tablones, longitud: Cp 0,95 y 14,5 % bajo el LIE. Ancho: LIFN 66,61, LSFN 72,81 y LSE = LSFN − 1,85σ
const sl = 3 / (6 * .95), ml = 148.5 - E.FiInv(.145) * sl, ls = 1 - Fi((151.5 - ml) / sl), Pr = 1 - .145 - ls + ls * .75, Ki = .145 * .9;
const sa = (72.81 - 66.61) / 6, ma = (72.81 + 66.61) / 2, LSa = 72.81 - 1.85 * sa, LIa = LSa - 1.7, ai = Fi((LIa - ma) / sa), as = 1 - Fi((LSa - ma) / sa), An = 1 - ai - as + as * .85 * .75;
// Listones: altura con dos medias posibles y grosor
const sh = (73.5 - 72.4) / .95, m1 = 76.5 - 3 * .39 * sh, m2 = 72.4 + 3 * sh, alt = m => { const i = Fi((73.5 - m) / sh), s = 1 - Fi((76.5 - m) / sh); return { i, s, ok: 1 - i - s + s * .95 }; }, sg = (9.59 - 8.02) / 3, gro = s => Fi((8.6 - 8.02) / s) - Fi((7.4 - 8.02) / s), A1 = alt(m1), A2 = alt(m2), G = gro(sg);
// Balance: todo por unidad programada, como la clave (sin redondear)
const plan = (T, L, A, g) => { const li = L * A.ok * g, mp = Math.min(T * Pr * An, li * .6 / 4), mk = Math.min(T * Ki * An, li * .4 / 4), costo = T * (1200 + ls * 500 + Ki * 250 + (Pr + Ki) * 900 + (Pr + Ki) * as * .85 * 400) + L * (700 + A.s * 550 + A.ok * 100) + 1200 * (mp + mk), ing = 15000 * mp + 10500 * mk; return { li, mp, mk, costo, ing, U: ing - costo, tp: T * Pr * An, tk: T * Ki * An }; };
// La clave de la carpeta resuelve otra versión: un pedido de 4.200 y 1.500 mesas
const Tk = 1500 / (Ki * An), Lk = 16800 / (.6 * A2.ok * G), K = plan(Tk, Lk, A1, G), R = plan(15000, 25500, A1, G), R2 = plan(15000, 25500, A2, G), M = plan(15000, 25500, A1, gro(sg / 2));
export const celdas = { sl: 'C14', ml: 'F16', ls: 'I13', Pr: 'I18', Ki: 'I19', ma: 'C35', sa: 'C39', LSa: 'F35', LIa: 'F39', ai: 'I34', as: 'I35', An: 'C43', sh: 'C60', m1: 'F63', m2: 'F68', a1: 'C89', a1s: 'C91', a1o: 'I91', a2o: 'I112', sg: 'C81', li1: 'I99', li2: 'I120', Tk: 'I131', Lk: 'I132', mp: 'F147', mk: 'F148', costo: 'E178', ing: 'E183', U: 'E185' };
export const valores = { sl, ml, ls, Pr, Ki, ma, sa, LSa, LIa, ai, as, An, sh, m1, m2, a1: A1.i, a1s: A1.s, a1o: A1.ok, a2o: A2.ok, sg, li1: A1.ok * G, li2: A2.ok * G, Tk, Lk, mp: K.mp, mk: K.mk, costo: K.costo, ing: K.ing, U: K.U };
if (process.env.VER) console.log({ R, R2, M, K });
guardar({
  id: '1p-2022-10', archivo: true, corte: 1, semestre: '2022-10', nombre: 'Primer parcial 2022-10', empresa: 'Jamar', resumen: 'Mesas escolares de primaria y preescolar. Tablones que cambian de producto, listones con dos variables, utilidad y una propuesta de mejora.',
  ...enunciado('1p-2022-10'),
  etapas: [
    { nombre: 'Corte de tablones', tema: 'despejes', pasos: [
      res('Pr', '¿Qué porcentaje de los tablones queda con longitud para mesas de primaria?', Pr, '%', `σ = [[2·1,5|6·0,95]] = ${c(sl, 5)} cm. Z_{inf} = ${c(E.FiInv(.145))}, así que μ = 148,5 + ${c(-E.FiInv(.145))}·${c(sl, 5)} = ${c(ml, 4)} cm. Casi nada pasa el LSE (${pc(ls, 4)}): quedan ${pc(Pr, 2)}. De los cortos, 14,5 %·0,90 = ${pc(Ki, 2)} va a preescolar.`, .001),
      res('An', '¿Qué porcentaje de los tablones queda con ancho aceptable después del reproceso?', An, '%', `μ = ${c(ma)} y σ = [[72,81 − 66,61|6]] = ${c(sa)}. LSE = 72,81 − 1,85σ = ${c(LSa)} y LIE = LSE − 2·0,85 = ${c(LIa)}. Conforme directo ${c(1 - ai - as, 5)} + ${c(as, 5)}·0,85·0,75.`)] },
    { nombre: 'Corte de listones', tema: 'despejes', idea: 'El enunciado trae un dato de más para la altura. Con el Cpk superior, μ = 75,145 cm; con μ = LIFN + 3σ, 75,874 cm. La clave resuelve las dos. Aquí se usa la del Cpk.', pasos: [
      res('Al', '¿Qué porcentaje de los listones queda con altura conforme después del reproceso?', A1.ok, '%', `σ = [[73,5 − 72,4|0,95]] = ${c(sh)} cm y μ = 76,5 − 3·0,39·σ = ${c(m1, 3)} cm. Bajos: ${pc(A1.i, 2)}, sin reproceso. Altos: ${pc(A1.s, 2)}, y se recupera el 95 %. Con μ = 75,874 daría ${pc(A2.ok, 2)}.`, .002),
      res('Li', '¿Qué porcentaje de los listones sirve para armar mesas, con altura y grosor conformes?', A1.ok * G, '%', `Grosor: σ = [[9,59 − 8,02|3]] = ${c(sg)} cm, entre 7,4 y 8,6 queda el ${pc(G, 2)}. ${pc(A1.ok, 2)}·${pc(G, 2)} = ${pc(A1.ok * G, 2)}.`, .002)] },
    { nombre: 'Inciso a: mesas despachadas', tema: 'cadena', idea: 'La clave de la carpeta resuelve otra versión: cuánto programar para un pedido de 4.200 y 1.500 mesas. Con su método se reproducen sus totales, y aquí se aplica a las cantidades de este enunciado.', pasos: [
      res('mp', '¿Cuántas mesas de primaria se despachan?', R.mp, 'mesas', `Tablones: 15.000·${c(Pr, 5)}·${c(An, 5)} = ${c(R.tp, 1)}. Grupos de 4 listones: 25.500·${c(A1.ok * G, 5)}·0,60/4 = ${c(R.mp, 1)}. Limitan los listones. En mesas completas son ${c(E.abajo(R.mp))}. Con la otra media de altura, ${c(R2.mp, 1)}.`, Math.max(R.mp * .005, 1)),
      res('mk', '¿Cuántas mesas de preescolar se despachan?', R.mk, 'mesas', `Tablones: 15.000·${c(Ki, 4)}·${c(An, 5)} = ${c(R.tk, 1)}. Grupos de listones: ${c(R.li * .1, 1)}. Aquí limitan los tablones. En mesas completas son ${c(E.abajo(R.mk))}.`)] },
    { nombre: 'Incisos b y c: utilidad y mejora', tema: 'costos', idea: 'El inciso c es abierto y la clave no trae una propuesta. El segundo resultado es un ejemplo propio.', pasos: [
      res('U', '¿Cuál es la utilidad esperada? Si es pérdida, escribe el signo menos.', R.U, '$', `Ingresos: ${$(R.ing)}. Costos de corte, reprocesos, lijado y ensamble: ${$(R.costo)}. Utilidad: ${$(R.U)}. Hay pérdida porque sobran tablones: se cortan 15.000 y los listones solo alcanzan para ${c(R.mp + R.mk, 0)} mesas.`, Math.abs(R.U) * .01),
      res('M', 'Ejemplo de mejora: si la desviación del grosor de los listones baja a la mitad y lo demás sigue igual, ¿cuál sería la utilidad? Si es pérdida, escribe el signo menos.', M.U, '$', `El grosor conforme sube de ${pc(G, 2)} a ${pc(gro(sg / 2), 2)}, y las mesas de primaria de ${c(R.mp, 0)} a ${c(M.mp, 0)}. Utilidad: ${$(M.U)}, es decir ${$(M.U - R.U)} más. Se escoge el grosor porque los listones limitan la producción.`, Math.abs(M.U) * .015)] },
  ],
});
