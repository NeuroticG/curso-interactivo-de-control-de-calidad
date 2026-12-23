import fs from 'fs';
import { E, c, pc, res, opcion, enunciado, guardar } from './comun.mjs';
const F = fs.readFileSync(new URL('../datos/parciales/2p-2022-30.csv', import.meta.url), 'utf8').trim().split('\n').slice(1).map(l => l.split(',').slice(1).filter(x => x !== '').map(Number)), sum = a => a.reduce((x, y) => x + y, 0);
const C4 = { 5: .94, 10: .9727, 15: .9823, 20: .9869 }, Z = -E.FiInv(.025), LIE = -19.9, LSE = -16.9;
// S̄ ponderada por n − 1, media ponderada por n, y revisión de las cartas S, X̄ y p
const fase = a => { const n = a.map(x => x.length), N = sum(n), m = a.map(x => sum(x) / x.length), v = a.map((x, i) => sum(x.map(y => (y - m[i]) ** 2)) / (n[i] - 1)), S = Math.sqrt(sum(v.map((x, i) => x * (n[i] - 1))) / (N - a.length)), X = sum(a.flat()) / N, d = a.map(x => x.filter(y => y < LIE || y > LSE).length), p = sum(d) / N;
  a.forEach((_, i) => { const k = C4[n[i]]; if (Math.abs(Math.sqrt(v[i]) - S) > Z * S / k * Math.sqrt(1 - k * k) || Math.abs(m[i] - X) > Z * S / k / Math.sqrt(n[i]) || Math.abs(d[i] / n[i] - p) > Z * Math.sqrt(p * (1 - p) / n[i])) throw new Error('fuera de control'); }); return { N, S, X, d: sum(d), p, n }; };
if (F.length !== 50) throw new Error('datos'); const A = fase(F.slice(0, 30)), D = fase(F.slice(30));
// a. Diseño: la clave toma c4 de n = 20
const tam = k => ((E.FiInv(.1) - Z) * D.S / k / (-17.5 - D.X)) ** 2, sg = D.S / .9869, n = E.arriba(tam(.9869)), LI = D.X - Z * sg / Math.sqrt(n), LS = D.X + Z * sg / Math.sqrt(n); if (E.arriba(tam(.9727)) !== 28 || D.n.filter(x => x === 20).length !== 6 || D.n.filter(x => x === 10).length !== 6) throw new Error('c4');
// b. Diferencia de proporciones con 9,8 %
const Zd = d => (A.p - D.p - d) / Math.sqrt(A.p * (1 - A.p) / A.N + D.p * (1 - D.p) / D.N), Zo = Zd(.098), Zc = E.FiInv(.95); if (!(Zd(.091) > Zc && Zd(.092) < Zc)) throw new Error('dígito');
// c. Binomial negativa: la décima no conforme sale a más tardar en la cubeta 40
let P = 0; for (let z = 10; z <= 40; z++) P += E.bneg(z, 10, D.p); const dev = 200 * P;
export const celdas = { SA: 'V66', SD: 'V107', XA: 'AI202', XD: 'V208', sg: 'AF189', n: 'AI196', LI: 'AI197', LS: 'AI198', pA: 'Carta P!V63', pD: 'Carta P!V102', NA: 'Carta P!AE50', ND: 'Carta P!AE51', Zo: 'Carta P!AE53', Zc: 'Carta P!AE55', P: 'Carta P!AP53', dev: 'Carta P!AS42' };
export const valores = { SA: A.S, SD: D.S, XA: A.X, XD: D.X, sg, n, LI, LS, pA: A.p, pD: D.p, NA: A.N, ND: D.N, Zo, Zc, P, dev };
guardar({
  id: '2p-2022-30', archivo: true, corte: 2, semestre: '2022-30', nombre: 'Segundo parcial 2022-30', empresa: 'Colombina', resumen: 'Helados en cubeta. Una carta X̄-S con muestras de distinto tamaño, el efecto de un ajuste sobre la fracción no conforme y contenedores devueltos.',
  datos: { archivo: '2p-2022-30.csv', nota: '50 muestras de 5, 10, 15 o 20 cubetas, con la temperatura de cada una' }, ...enunciado('2p-2022-30'),
  etapas: [
    { nombre: 'Fase I después del ajuste', tema: 'cartas', idea: 'El archivo no dice dónde termina el «antes». La clave toma las muestras 1 a 30 como antes del ajuste y 31 a 50 como después.', pasos: [
      res('XD', '¿Cuál es la temperatura media después del ajuste (muestras 31 a 50)?', D.X, '°C', `Como n cambia, cada media pesa según su tamaño: Σn·X̄/Σn, con ${D.N} cubetas. Da ${c(D.X)} °C.`, .005),
      res('SD', '¿Cuánto vale S̄ después del ajuste?', D.S, '°C', `S̄ = √([[Σ(n − 1)·S^{2}|Σn − k]]) = ${c(D.S)}, con Σn = ${D.N} y k = 20. No se promedian las S. Con 95 %, las 20 muestras quedan dentro en las cartas S y X̄.`)] },
    { nombre: 'Diseño de la carta', tema: 'potencia', idea: 'La clave usa σ = S̄/c₄ con c₄ = 0,9869, el de n = 20, por ser el tamaño que más se repite. En realidad empata con n = 10: con ese c₄, 0,9727, daría n = 28.', pasos: [
      res('n', '¿Qué tamaño de muestra detecta el cambio a −17,5 °C con probabilidad 0,90?', n, 'cubetas', `σ = ${c(D.S)}/0,9869 = ${c(sg)} y a = −17,5 − (${c(D.X)}) = ${c(-17.5 - D.X)}. n = ([[(1,28155 + 1,95996)·${c(sg)}|${c(-17.5 - D.X)}]])^{2} = ${c(tam(.9869), 2)} → ${n}.`, .4),
      res('LS', '¿Cuál es el límite superior de la carta X̄ con ese tamaño de muestra?', LS, '°C', `${c(D.X)} + 1,96·${c(sg)}/√${n} = ${c(LS)} °C. El inferior es ${c(LI)} °C.`, .01)] },
    { nombre: 'Efecto del ajuste en la fracción no conforme', tema: 'cartas', idea: 'El porcentaje depende de tu código. Aquí se usa 9,8 %, como en la clave.', pasos: [
      res('Zo', '¿Cuánto vale el estadístico Z para probar que la fracción bajó más de 9,8 puntos?', Zo, '', `Fuera de −19,9 a −16,9 °C: antes ${A.d}/${A.N} = ${c(A.p, 5)} y después ${D.d}/${D.N} = ${c(D.p, 5)}. Z = [[(${c(A.p, 5)} − ${c(D.p, 5)}) − 0,098|√(p_1·q_1/${A.N} + p_2·q_2/${D.N})]] = ${c(Zo)}.`),
      opcion('cam', 'Con 95 % de confianza, ¿se logra un cambio de más de 9,8 puntos?', [['Sí', 0, `La fracción bajó ${c((A.p - D.p) * 100, 2)} puntos en la muestra, pero Z = ${c(Zo, 3)} no llega a ${c(Zc, 3)}.`], ['No hay evidencia suficiente', 1, `Z = ${c(Zo, 3)} es menor que ${c(Zc, 3)}: no se rechaza H_0.`]], { sol: `H_1: p_1 − p_2 > 0,098. Z = ${c(Zo, 3)} < ${c(Zc, 3)}, así que no se rechaza H_0. El resultado depende del dígito: con 9,0 % y 9,1 % sí se rechaza; desde 9,2 %, no.` })] },
    { nombre: 'Contenedores devueltos', tema: 'ats', idea: 'El enunciado no dice cuántos contenedores hay. La clave usa 200.', pasos: [
      res('P', '¿Cuál es la probabilidad de que un contenedor sea devuelto?', P, '%', `Y = cubetas revisadas hasta la décima no conforme, binomial negativa con r = 10 y p = ${c(D.p, 5)}. Se devuelve si Y ≤ 40: ${pc(P, 2)}.`),
      res('dev', 'De 200 contenedores, ¿cuántos se espera que devuelvan?', dev, 'contenedores', `200 · ${c(P, 5)} = ${c(dev, 2)}.`)] },
  ],
});
