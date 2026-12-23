/* Distribuciones y redondeos. Nombres cercanos a los de Excel. */
(function (g) {
  const LG = [676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  function lgamma(x) {
    if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lgamma(1 - x);
    x -= 1; let a = 0.99999999999980993; const t = x + 7.5;
    LG.forEach((c, i) => { a += c / (x + i + 1); });
    return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
  }
  const lf = []; const lfact = n => { if (n < 2) return 0; if (n > 200000) return lgamma(n + 1); if (!lf.length) lf.push(0, 0); for (let i = lf.length; i <= n; i++) lf.push(lf[i - 1] + Math.log(i)); return lf[n]; };
  const lcomb = (n, k) => k < 0 || k > n ? -Infinity : lfact(n) - lfact(k) - lfact(n - k);
  const comb = (n, k) => Math.round(Math.exp(lcomb(n, k)));
  const fi = z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
  function Fi(z) { // acumulada normal estándar: serie cerca de 0, fracción continua en la cola
    if (z < 0) return 1 - Fi(-z) < 1e-9 ? cola(-z) : z > -3 ? 1 - Fi(-z) : cola(-z);
    if (z >= 3) return 1 - cola(z);
    let s = z, t = z; for (let i = 1; i < 200; i++) { t *= z * z / (2 * i + 1); s += t; if (t < 1e-17 * s) break; }
    return 0.5 + s * fi(z);
  }
  function cola(z) { let f = 0; for (let i = 120; i > 0; i--) f = i / (z + f); return fi(z) / (z + f); }
  function FiInv(p) {
    if (p <= 0) return -Infinity; if (p >= 1) return Infinity;
    if (p > 0.5) return -FiInv(1 - p);
    const q = Math.sqrt(-2 * Math.log(p));
    let x = -(q - (2.515517 + 0.802853 * q + 0.010328 * q * q) / (1 + 1.432788 * q + 0.189269 * q * q + 0.001308 * q ** 3));
    for (let i = 0; i < 4; i++) { const e = (Fi(x) - p) / fi(x); x -= e / (1 + x * e / 2); }
    return x;
  }
  const norm = (x, mu, s) => Fi((x - mu) / s);
  const sumar = (a, b, f) => { let s = 0; for (let i = a; i <= b; i++) s += f(i); return Math.min(1, s); };
  const binomP = (x, n, p) => x < 0 || x > n ? 0 : p <= 0 ? +(x === 0) : p >= 1 ? +(x === n) : Math.exp(lcomb(n, x) + x * Math.log(p) + (n - x) * Math.log1p(-p));
  const binom = (x, n, p) => sumar(0, Math.min(Math.floor(x), n), i => binomP(i, n, p));
  const poisP = (x, l) => x < 0 ? 0 : l <= 0 ? +(x === 0) : Math.exp(x * Math.log(l) - l - lfact(x));
  const pois = (x, l) => sumar(0, Math.floor(x), i => poisP(i, l));
  const hiperP = (x, n, k, N) => { const v = lcomb(k, x) + lcomb(N - k, n - x) - lcomb(N, n); return v === -Infinity || isNaN(v) ? 0 : Math.exp(v); };
  const hiper = (x, n, k, N) => sumar(0, Math.floor(x), i => hiperP(i, n, k, N));
  /* la r-ésima no conforme aparece justo en la unidad z */
  const bneg = (z, r, p) => z < r ? 0 : Math.exp(lcomb(z - 1, r - 1) + r * Math.log(p) + (z - r) * Math.log1p(-p));
  const expo = (x, media) => 1 - Math.exp(-x / media);
  function estable(P) { // pi = pi P, suma 1
    const n = P.length, A = P.map((_, i) => P.map((_, j) => i === n - 1 ? 1 : P[j][i] - (i === j ? 1 : 0)).concat(i === n - 1 ? 1 : 0));
    for (let c = 0; c < n; c++) {
      let m = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[m][c])) m = r;
      [A[c], A[m]] = [A[m], A[c]];
      for (let r = 0; r < n; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k <= n; k++) A[r][k] -= f * A[c][k]; }
    }
    return A.map((f, i) => f[n] / f[i]);
  }
  const lim = (x, d) => Number(x.toFixed(d));
  const arriba = x => Math.ceil(lim(x, 9)), abajo = x => Math.floor(lim(x, 9));
  const redondear = (x, d = 0) => { const f = 10 ** d; return Math.sign(x) * Math.round(lim(Math.abs(x) * f, 7)) / f; };
  /* capacidad */
  const nc = (lie, lse, mu, s) => { const inf = lie == null ? 0 : norm(lie, mu, s), sup = lse == null ? 0 : Fi((mu - lse) / s); return { inf, sup, total: inf + sup, conf: 1 - inf - sup }; };
  const capacidad = (lie, lse, mu, s) => { const cpi = (mu - lie) / (3 * s), cps = (lse - mu) / (3 * s); return { cp: (lse - lie) / (6 * s), cpi, cps, cpk: Math.min(cpi, cps) }; };
  /* aceptación con zona de indecisión (plan reducido) */
  function pa(plan, k, N, normal) {
    let a = hiper(plan.ac, plan.n, k, N);
    if (plan.re > plan.ac + 1 && normal) a += sumar(plan.ac + 1, plan.re - 1, x => hiperP(x, plan.n, k, N)) * hiper(normal.ac, normal.n, k, N);
    return a;
  }
  function rbc(alfa, beta, nac, ncr) {
    const za = Math.abs(FiInv(alfa)), zb = Math.abs(FiInv(beta)), G = ncr / nac;
    const L1 = ((za + zb * Math.sqrt(G)) / (G - 1)) ** 2, L2 = G * L1;
    return { za, zb, G, L1, L2, n: L1 / nac, c: L1 + za * Math.sqrt(L1) };
  }
  /* azar con semilla, para ejercicios y simulaciones repetibles */
  function azar(semilla) {
    let a = semilla >>> 0;
    const u = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const paso = (min, max, st = 1) => lim(min + st * Math.floor(u() * (Math.round((max - min) / st) + 1)), 8);
    const elige = l => l[Math.floor(u() * l.length)];
    const mezcla = l => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(u() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
    return { u, paso, elige, mezcla };
  }
  const invBinom = (u, n, p) => { let s = 0; for (let i = 0; i <= n; i++) { s += binomP(i, n, p); if (u <= s) return i; } return n; };
  g.E = { lgamma, comb, fi, Fi, FiInv, norm, binomP, binom, poisP, pois, hiperP, hiper, bneg, expo, estable, arriba, abajo, redondear, nc, capacidad, pa, rbc, azar, invBinom, sumar };
})(globalThis);
