/* MIL-STD-105E, muestreo simple. Las tablas siguen una diagonal: fila + columna decide el plan. */
(function (g) {
  const LETRAS = 'ABCDEFGHJKLMNPQRS'.split('');
  const NCA = [0.010, 0.015, 0.025, 0.040, 0.065, 0.10, 0.15, 0.25, 0.40, 0.65, 1, 1.5, 2.5, 4, 6.5, 10, 15, 25, 40, 65, 100, 150, 250, 400];
  const NIVELES = ['S-1', 'S-2', 'S-3', 'S-4', 'I', 'II', 'III'];
  const RANGOS = [[2, 8, 'AAAAAAB'], [9, 15, 'AAAAABC'], [16, 25, 'AABBBCD'], [26, 50, 'ABBCCDE'], [51, 90, 'BBCCCEF'], [91, 150, 'BBCDDFG'], [151, 280, 'BCDEEGH'], [281, 500, 'BCDEFHJ'], [501, 1200, 'CCEFGJK'], [1201, 3200, 'CDEGHKL'], [3201, 10000, 'CDFGJLM'], [10001, 35000, 'CDFHKMN'], [35001, 150000, 'DEGJLNP'], [150001, 500000, 'DEGJMPQ'], [500001, Infinity, 'DEHKNQR']];
  const T = {
    normal: { n: [2, 3, 5, 8, 13, 20, 32, 50, 80, 125, 200, 315, 500, 800, 1250, 2000], cero: 14, sube: [15], d: { 14: [0, 1], 17: [1, 2], 18: [2, 3], 19: [3, 4], 20: [5, 6], 21: [7, 8], 22: [10, 11], 23: [14, 15], 24: [21, 22], 25: [30, 31], 26: [44, 45] } },
    severa: { n: [2, 3, 5, 8, 13, 20, 32, 50, 80, 125, 200, 315, 500, 800, 1250, 2000, 3150], cero: 15, sube: [], d: { 15: [0, 1], 18: [1, 2], 19: [2, 3], 20: [3, 4], 21: [5, 6], 22: [8, 9], 23: [12, 13], 24: [18, 19], 25: [27, 28], 26: [41, 42] } },
    reducida: { n: [2, 2, 2, 3, 5, 8, 13, 20, 32, 50, 80, 125, 200, 315, 500, 800], cero: 14, sube: [15], d: { 14: [0, 1], 17: [0, 2], 18: [1, 3], 19: [1, 4], 20: [2, 5], 21: [3, 6], 22: [5, 8], 23: [7, 10], 24: [10, 13], 25: [14, 17], 26: [21, 24] } }
  };
  // Las filas A y B de la tabla reducida se apartan de la diagonal
  const RED = { '0,17': [1, 2], '0,18': [2, 3], '0,19': [3, 4], '0,20': [5, 6], '0,21': [7, 8], '0,22': [10, 11], '0,23': [14, 15], '1,18': [2, 4], '1,19': [3, 5], '1,20': [5, 6], '1,21': [7, 8], '1,22': [10, 11], '1,23': [14, 15] };
  function celda(esq, f, c) { // [Ac,Re], 'baja' o 'sube'
    const t = T[esq], s = f + c;
    if (f >= t.n.length) return null;
    if (esq === 'reducida' && RED[f + ',' + c]) return RED[f + ',' + c];
    if (esq === 'severa' && f === 16) return s === 18 ? [1, 2] : null;
    if (f === 0 && s === 15) return 'baja'; // única esquina fuera de la diagonal
    if (t.d[s] && !(s >= 25 && f > 4)) return t.d[s];
    if (t.sube.includes(s) || s >= 25) return 'sube';
    // hacia abajo, salvo que ya no quede ningún plan más abajo
    for (let i = f + 1; i < t.n.length; i++) if (Array.isArray(celda(esq, i, c))) return 'baja';
    return 'sube';
  }
  const letra = (N, nivel) => { const r = RANGOS.find(r => N >= r[0] && N <= r[1]); return r ? r[2][NIVELES.indexOf(nivel)] : null; };
  function plan(esq, L, nca) {
    const c = NCA.indexOf(nca); let f = LETRAS.indexOf(L); const camino = [];
    for (let i = 0; i < 20; i++) {
      const v = celda(esq, f, c); camino.push({ f, letra: LETRAS[f], v });
      if (Array.isArray(v)) return { letra: L, efectiva: LETRAS[f], n: T[esq].n[f], ac: v[0], re: v[1], camino, c };
      if (!v) return null; f += v === 'baja' ? 1 : -1;
    }
    return null;
  }
  g.MIL = { LETRAS, NCA, NIVELES, RANGOS, T, celda, letra, plan };
})(globalThis);
