import fs from 'fs';
import { E, c, pc, res, opcion, enunciado, guardar } from './comun.mjs';
const filas = fs.readFileSync(new URL('../datos/parciales/2p-2023-10.csv', import.meta.url), 'utf8').trim().split('\n').slice(1).map(l => l.split(',').map(Number)), M = Array(40).fill(0), $ = x => '$' + c(x, 0);
for (const f of filas) M[f[0] - 1] += f.slice(2).filter(x => x < 190 || x > 210).length > 2;
const sum = a => a.reduce((x, y) => x + y, 0), p = sum(M) / 800, v = M.slice(0, 24), nu = M.slice(24), pv = sum(v) / 480, pn = sum(nu) / 320, Z = -E.FiInv(.025), Lt = (q, s) => 20 * q + s * Z * Math.sqrt(20 * q * (1 - q)), LICt = E.abajo(Lt(p, -1)), LICv = E.abajo(Lt(pv, -1)), LSCv = E.arriba(Lt(pv, 1)), LICn = E.abajo(Lt(pn, -1)), LSCn = E.arriba(Lt(pn, 1));
if (filas.length !== 800 || !v.every(x => x >= LICv && x <= LSCv) || !nu.every(x => x >= LICn && x <= LSCn) || M.findIndex(x => x < LICt) !== 21) throw new Error('fase I');
// a. Diferencia de proporciones
const Zo = (pn - pv - .15) / Math.sqrt(pn * (1 - pn) / 320 + pv * (1 - pv) / 480), Zc = E.FiInv(.95);
// b. Diseño: la clave redondea p·q y la Z de la potencia a 4 decimales
const p1 = pn + .04, q0 = E.redondear(pn * (1 - pn), 4), q1 = E.redondear(p1 * (1 - p1), 4), Zp = E.redondear(E.FiInv(.02), 4), Zr = E.redondear(Z, 4), nf = ((Zp * Math.sqrt(q1) - Zr * Math.sqrt(q0)) / (pn - p1)) ** 2, n = E.arriba(nf), LS = pn + Zr * Math.sqrt(q0 / n), LI = pn - Zr * Math.sqrt(q0 / n);
// c y d
const T1 = 30 * 4 / .85, T2 = 15 * 6 / .85, k = E.arriba((1 - pn) * 300), Pd = 1 - E.hiper(34, 75, k, 300), Pt = E.Fi((12 - 10.5) / Math.sqrt(3)), In = 20 * Pd * Pt * 150000;
export const celdas = { p: 'E814', LICt: 'E815', pv: 'E865', LICv: 'E866', LSCv: 'E868', pn: 'E900', LICn: 'E901', LSCn: 'E903', Zo: 'B942', Zc: 'B944', p1: 'N932', q1: 'N933', Zp: 'N934', nf: 'O951', n: 'N951', LI: 'N952', LS: 'N953', T1: 'U960', T2: 'U961', k: 'N970', Pd: 'Q968', Pt: 'Q976', In: 'Q980' };
export const valores = { p, LICt, pv, LICv, LSCv, pn, LICn, LSCn, Zo, Zc, p1, q1, Zp, nf, n, LI, LS, T1, T2, k, Pd, Pt, In };
guardar({
  id: '2p-2023-10', archivo: true, corte: 2, semestre: '2023-10', nombre: 'Segundo parcial 2023-10', empresa: 'Colmallas', resumen: 'Mallas metálicas. Comparar dos máquinas, diseñar una carta p, elegir cada cuánto muestrear y calcular ingresos.',
  datos: { archivo: '2p-2023-10.csv', nota: '800 mallas en 40 muestras de 20, con 11 distancias por malla' }, ...enunciado('2p-2023-10'),
  etapas: [
    { nombre: 'Fase I: dos máquinas en los mismos datos', tema: 'cartas', idea: `El archivo no dice qué muestras son de cada máquina. Se ve en la carta con las 40: la muestra 22 cae bajo el LIC y el nivel sube desde la 25. La clave separa las muestras 1 a 24 (máquina actual) y 25 a 40 (la que propone el director).`, pasos: [
      res('pv', '¿Cuánto vale p̄ con la máquina actual (muestras 1 a 24)?', pv, '', `Una malla es no conforme con 3 o más IMT fuera de 190 a 210 mm. ${sum(v)}/480 = ${c(pv, 5)}. Límites np con 95 %: ${LICv} y ${LSCv}; todas quedan dentro.`),
      res('pn', '¿Cuánto vale p̄ con la máquina propuesta (muestras 25 a 40)?', pn, '', `${sum(nu)}/320 = ${c(pn, 5)}. Límites np: ${LICn} y ${LSCn}; todas quedan dentro.`)] },
    { nombre: 'Pregunta a: qué máquina seleccionar', tema: 'cartas', pasos: [
      res('Zo', '¿Cuánto vale el estadístico Z para probar si el aumento supera lo permitido?', Zo, '', `El cambio permitido es 3 de cada 20: 0,15. Z = [[(${c(pn, 5)} − ${c(pv, 5)}) − 0,15|√(p_1·q_1/320 + p_2·q_2/480)]] = ${c(Zo)}.`, .004),
      opcion('maq', '¿Qué máquina debe seleccionar el director?', [['La que estaba en mantenimiento', 1, `Z = ${c(Zo, 3)} no llega a ${c(Zc, 3)}: no hay evidencia de que el aumento supere el máximo permitido, y esa máquina consume mucho menos energía.`], ['La actual', 0, 'Tiene menos mallas no conformes, pero el aumento no supera de forma significativa el máximo permitido y la otra consume menos energía.']], { sol: `Z = ${c(Zo, 3)} < ${c(Zc, 3)}: no se rechaza H_0. El cambio está dentro de lo permitido y se elige la que consume menos energía.` })] },
    { nombre: 'Pregunta b: diseño de la carta', tema: 'potencia', idea: 'La clave toma el aumento de 4 % como 4 puntos: p₁ = p₀ + 0,04.', pasos: [
      res('n', '¿Qué tamaño de muestra necesita la carta?', n, 'mallas', `El riesgo de 0,02 es β. p_0 = ${c(pn, 5)}, p_1 = ${c(p1, 5)} y Z_{β} = ${c(Zp)}: n = ([[Z_{β}·√(p_1·q_1) − 1,96·√(p_0·q_0)|p_0 − p_1]])^{2} = ${c(nf, 2)} → ${c(n)}. Límites: ${c(LI)} y ${c(LS)}. Es una muestra enorme porque el cambio que se quiere ver es pequeño.`, 4)] },
    { nombre: 'Pregunta c: cada cuánto muestrear', tema: 'ats', pasos: [
      res('T2', 'Con la opción 2, ¿cuántos minutos pasan en promedio hasta detener el proceso?', T2, 'min', `ATS = 15 · 6/0,85 = ${c(T2, 2)} min. Con la opción 1: 30 · 4/0,85 = ${c(T1, 2)} min. Se recomienda la opción 2, que detiene antes.`)] },
    { nombre: 'Pregunta d: ventas', tema: 'coc', pasos: [
      res('Pd', '¿Cuál es la probabilidad de despachar un lote?', Pd, '%', `Se revisan 75 de 300 (n/N = 0,25: hipergeométrica). Mallas conformes en el lote: ${c((1 - pn) * 300, 2)} → ${k}. P(X ≥ 35) = 1 − P(X ≤ 34) = ${pc(Pd, 2)}.`),
      res('In', '¿Cuánto recibe Colmallas por los 20 pedidos?', In, '$', `El camión llega a tiempo con P = Φ([[12 − 10,5|√3]]) = ${pc(Pt, 2)}; 3 es la varianza. 20 · ${c(Pd, 5)} · ${c(Pt, 5)} · $150.000 = ${$(In)}.`)] },
  ],
});
