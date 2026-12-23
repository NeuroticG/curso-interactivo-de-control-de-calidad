import fs from 'fs';
import { enunciado, guardar } from './comun.mjs';
// Análisis abierto, sin respuesta única: enunciado, datos y una nota. Se comprueba que los datos sean los de la clave
const leer = f => fs.readFileSync(new URL('../datos/parciales/' + f, import.meta.url), 'utf8').trim().split('\n').slice(1).map(l => l.split(',').slice(1).map(Number)), sum = a => a.reduce((x, y) => x + y, 0), med = a => sum(a) / a.length, des = a => Math.sqrt(sum(a.map(x => (x - med(a)) ** 2)) / (a.length - 1));
const A = leer('2p-2020-10.csv'), B = leer('2p-2020-10-radios.csv'), C = leer('2p-2020-10-eslabones.csv');
export const celdas = { a0: 'C37', a1: 'D37', b0: 'Radio!C37', b1: 'Radio!D37', cS: 'Cadena!C10', cX: 'Cadena!F11' };
export const valores = { a0: sum(A.map(x => x[0])), a1: sum(A.map(x => x[1])), b0: sum(B.map(x => x[0])), b1: sum(B.map(x => x[1])), cS: med(C.map(des)), cX: med(C.map(med)) };
guardar({
  id: '2p-2020-10', archivo: true, corte: 2, semestre: '2020-10', nombre: 'Segundo parcial 2020-10', empresa: 'CicloBarranquilla', resumen: 'Bicicletas: cuadros, radios y cadenas. Un análisis estadístico y económico abierto, con tres archivos de datos.',
  lectura: 'Pide un análisis abierto, así que no hay una respuesta única para comparar. La clave usa una carta u para los cuadros, una carta p para los radios y cartas X̄-S para los eslabones, y luego estima costos. Ojo: en los radios calcula la pérdida con 35 %, aunque el enunciado dice 10 %.',
  datos: [{ archivo: '2p-2020-10.csv', nombre: 'cuadros', nota: '30 grupos de cuadros, de tamaño variable' }, { archivo: '2p-2020-10-radios.csv', nombre: 'radios', nota: '30 grupos de radios, de tamaño variable' }, { archivo: '2p-2020-10-eslabones.csv', nombre: 'eslabones', nota: '30 muestras de 10 eslabones; longitud en mm' }],
  ...enunciado('2p-2020-10'), etapas: [],
});
