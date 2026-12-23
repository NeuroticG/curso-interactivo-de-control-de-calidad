(function (g) {
  const { E, UI, MIL } = g, { h, s, f, pc, esc, mate, laboratorio } = UI; const Labs = g.Labs = g.Labs || {};
  const C = { p: 'var(--proc)', n: 'var(--nc)', l: 'var(--lim)', i: 'var(--ink)', s: 'var(--sub)' };

  Labs.coc = { corte: 3, nombre: 'Curva característica de operación', idea: 'Un plan (n, c) es una curva: para cada calidad del lote, qué tan probable es aceptarlo. El riesgo del productor se lee en el NAC; el del consumidor, en el NCR.',
    montar: x => laboratorio(x, {
      controles: [{ k: 'n', l: 'Tamaño de muestra n', min: 10, max: 300, st: 1, v: 85, f: v => f(v, 0) }, { k: 'c', l: 'Criterio de aceptación c', min: 0, max: 30, st: 1, v: 12, f: v => f(v, 0) }, { k: 'nac', l: 'NAC', min: .005, max: .12, st: .005, v: .065, f: v => pc(v, 1) }, { k: 'ncr', l: 'NCR', min: .02, max: .25, st: .005, v: .13, f: v => pc(v, 1) }],
      ajusta: e => { if (e.ncr <= e.nac) e.ncr = e.nac + .005; e.al = 1 - E.binom(e.c, e.n, e.nac); e.be = E.binom(e.c, e.n, e.ncr); },
      alto: 340, etiqueta: 'Probabilidad de aceptar el lote según su porcentaje no conforme',
      dibuja: (G, e) => { const X = esc(0, .26, 48, G.W - 12), Y = esc(0, 1, 290, 28), P = p => E.binom(e.c, e.n, p), p = []; for (let i = 0; i <= 104; i++) p.push([X(i * .0025), Y(P(i * .0025))]); G.ejeY(Y, 48, G.W - 12, [0, .25, .5, .75, 1], v => pc(v, 0)); G.ejeX(X, 290, [0, .05, .1, .15, .2, .25], v => pc(v, 0)); G.txt(X(.13), 330, 'Porcentaje no conforme del lote', { k: 't2' });
        G.linea([[X(0), Y(1)], [X(e.nac), Y(1)], [X(e.nac), Y(0)], [X(.26), Y(0)]], { c: C.s, d: '3 5', w: 1.5 }); G.linea(p, { w: 3 });
        G.seg(X(e.nac), Y(1), X(e.nac), Y(1 - e.al), { c: C.l, w: 6 }); G.seg(X(e.ncr), Y(0), X(e.ncr), Y(e.be), { c: C.n, w: 6 }); G.punto(X(e.nac), Y(1 - e.al), { r: 5, c: C.l }); G.punto(X(e.ncr), Y(e.be), { r: 5, c: C.n });
        G.txt(X(e.nac), 18, 'NAC: α = ' + pc(e.al, 1), { a: X(e.nac) < 90 ? 'start' : 'middle', b: 1 }); G.txt(Math.min(G.W - 62, X(e.ncr) + 60), Y(e.be) - 12, 'NCR: β = ' + pc(e.be, 1), { b: 1 }); G.sonda(X, 28, 290, 0, .26, v => pc(v, 1) + ' malas · acepta ' + pc(P(v), 1)); },
      lecturas: e => [['α, rechazar un lote bueno', pc(e.al)], ['β, aceptar un lote malo', pc(e.be), 'nc'], ['Potencia 1 − β', pc(1 - e.be)]],
      frase: e => 'La línea punteada es el plan ideal: acepta todo lo bueno y rechaza todo lo malo. ' + (e.be > .3 ? 'Este plan deja pasar muchos lotes malos: baja c o aumenta n.' : e.al > .1 ? 'Este plan castiga al fabricante: rechaza lotes buenos.' : 'Este plan está bien equilibrado.'),
      pruebas: [['Más muestra, misma proporción', { n: 255, c: 28 }], ['c = 0, ¿es más seguro?', { n: 30, c: 0 }], ['Opción 1, EF 2026-10', { n: 85, c: 12, nac: .065, ncr: .13 }]] }) };

  Labs.mil = { corte: 3, nombre: 'Leer la tabla MIL-STD-105E', idea: 'Tamaño de lote y nivel dan la letra. Letra, esquema y NCA dan el plan. Si caes en una flecha, síguela hasta el primer plan y usa el n de esa fila.',
    montar(x) {
      const e = { N: 10150, niv: 'III', esq: 'reducida', a: 4 }, res = h('div'), tab = h('div', { cls: 'scroll', tabindex: 0, 'aria-label': 'Tabla MIL-STD-105E' });
      const iN = h('input', { type: 'number', id: 'mil-lote', min: 2, max: 9999999, value: e.N, oninput: () => { const v = Math.floor(+iN.value); if (v >= 2) { e.N = v; todo(); } } });
      const sel = (id, k, ops) => { const q = h('select', { id, onchange: () => { e[k] = k === 'a' ? +q.value : q.value; todo(); } }, ops.map(([v, t]) => h('option', { value: v }, t))); q._pon = () => { q.value = e[k]; }; return q; };
      const S = [sel('mil-nivel', 'niv', MIL.NIVELES.map(v => [v, (v[0] === 'S' ? 'Especial ' : 'General ') + v])), sel('mil-esq', 'esq', [['normal', 'Normal'], ['severa', 'Severo'], ['reducida', 'Reducido']]), sel('mil-nca', 'a', MIL.NCA.map(v => [v, f(v, 3) + (v <= 10 ? ' %' : v > 10 && v <= 25 ? ' %' : ' (defectos por 100)')]))];
      const cam = (t, id, c) => h('label', { for: id, style: 'display:grid;gap:4px' }, h('span', {}, t), c), PR = [['EF 2023-30: sigue la flecha', { N: 10150, niv: 'III', esq: 'reducida', a: 4 }], ['EF 2026-10: directo', { N: 1512, niv: 'II', esq: 'reducida', a: 6.5 }], ['Ejemplo de la hoja: H y 0,1', { N: 400, niv: 'II', esq: 'normal', a: .1 }]];
      function tabla(esq, p) {
        const c0 = Math.max(0, Math.min(MIL.NCA.length - 7, p.c - 3)), cols = MIL.NCA.slice(c0, c0 + 7), via = p.camino.map(v => v.f);
        return h('table', { cls: 'mil' }, h('thead', {}, h('tr', {}, h('th', {}, 'Letra'), h('th', {}, 'n'), cols.map((a, i) => h('th', { cls: i + c0 === p.c ? 'col' : null }, f(a, 3))))), h('tbody', {}, MIL.T[esq].n.map((n, i) => h('tr', {}, h('th', { cls: i === via[0] ? 'via' : i === via[via.length - 1] ? 'fin' : null }, MIL.LETRAS[i]), h('td', { cls: i === via[via.length - 1] ? 'fin' : null }, f(n, 0)), cols.map((_, j) => { const v = MIL.celda(esq, i, j + c0), en = j + c0 === p.c && via.includes(i); return h('td', { cls: en ? (i === via[via.length - 1] ? 'fin' : 'via') : j + c0 === p.c ? 'col' : null }, Array.isArray(v) ? v.join('  ') : v === 'baja' ? '↓' : v === 'sube' ? '↑' : ''); })))));
      }
      function todo() {
        S.forEach(q => q._pon()); const L = MIL.letra(e.N, e.niv), p = MIL.plan(e.esq, L, e.a), q = e.esq === 'reducida' ? MIL.plan('normal', L, e.a) : null; if (!p) return;
        const n = p.camino.length - 1;
        res.replaceChildren(h('dl', { cls: 'lect', style: 'margin-top:0' }, [['Letra código', L], ['Inspecciona', 'n = ' + f(p.n, 0)], ['Acepta con', '≤ ' + p.ac], ['Rechaza con', '≥ ' + p.re]].map(([a, b]) => h('div', {}, h('dt', {}, a), h('dd', {}, b)))), h('p', { cls: 'frase' }, n ? `La fila ${L} tiene flecha hacia ${p.camino[0].v === 'baja' ? 'abajo' : 'arriba'}: se avanza ${n} ${n === 1 ? 'fila' : 'filas'} hasta ${p.efectiva} y se usa n = ${f(p.n, 0)}, no el de ${L}.` : `La fila ${L} tiene plan directo.`, p.n >= e.N ? ' La muestra es tan grande como el lote: se inspecciona al 100 %.' : ''), q && p.re > p.ac + 1 && h('p', { cls: 'frase' }, `Zona de indecisión: con ${p.re - p.ac === 2 ? p.ac + 1 : p.re - p.ac === 3 ? `${p.ac + 1} o ${p.re - 1}` : `${p.ac + 1} a ${p.re - 1}`} no conformes, el lote se evalúa con el plan normal (n = ${f(q.n, 0)}, Ac ${q.ac}, Re ${q.re}).`));
        tab.replaceChildren(tabla(e.esq, p));
      }
      x.append(h('div', { cls: 'labc' }, h('div', { cls: 'pila' }, cam('Tamaño del lote', 'mil-lote', iN), cam('Nivel de inspección', 'mil-nivel', S[0]), cam('Esquema', 'mil-esq', S[1]), cam('Nivel de calidad aceptable (NCA)', 'mil-nca', S[2]), h('div', { cls: 'prueba' }, h('b', {}, 'Prueba esto'), h('div', { cls: 'seg' }, PR.map(([t, v]) => h('button', { type: 'button', onclick: () => { Object.assign(e, v); iN.value = e.N; todo(); } }, t))))), h('div', { cls: 'pila' }, res, tab)));
      todo();
    } };

  Labs.rbc = { corte: 3, nombre: 'Diseñar un plan RBC', idea: 'Aquí el plan se construye desde los riesgos. Dos campanas, la del lote bueno y la del lote malo, y un punto de corte c que deja α a la derecha de una y β a la izquierda de la otra.',
    montar: x => laboratorio(x, {
      controles: [{ k: 'nac', l: 'NAC', min: .01, max: .08, st: .0025, v: .04, f: v => pc(v, 2) }, { k: 'ncr', l: 'NCR', min: .02, max: .16, st: .0025, v: .07, f: v => pc(v, 2) }, { k: 'al', l: 'α, riesgo del productor', min: .01, max: .2, st: .005, v: .05, f: v => pc(v, 1) }, { k: 'be', l: 'β, riesgo del consumidor', min: .01, max: .3, st: .005, v: .1, f: v => pc(v, 1) }],
      ajusta: e => { if (e.ncr < e.nac * 1.3) e.ncr = Math.min(.16, Math.ceil(e.nac * 1.3 / .0025) * .0025); e.r = E.rbc(e.al, e.be, e.nac, e.ncr); },
      alto: 310, etiqueta: 'Campanas del número de no conformes en la muestra para un lote bueno y uno malo',
      dibuja: (G, e) => { const { L1, L2, c } = e.r, s1 = Math.sqrt(L1), s2 = Math.sqrt(L2), a = Math.max(0, L1 - 4 * s1), b = L2 + 4 * s2, X = esc(a, b, 10, G.W - 10), y0 = 258, A = 195, A2 = A * s1 / s2; G.campana(X, y0, A, L1, s1, a, b, { c: C.p, lleno: .13, w: 0 }); G.campana(X, y0, A2, L2, s2, a, c, { c: C.n, lleno: .9, w: 0 }); G.campana(X, y0, A, L1, s1, c, b, { c: C.p, lleno: 1, w: 0 }); G.campana(X, y0, A, L1, s1, a, b, { c: C.p, w: 2.5 }); G.campana(X, y0, A2, L2, s2, a, b, { c: C.n, w: 2.5 });
        G.seg(X(c), 36, X(c), y0, { c: C.l, w: 2.5 }); G.txt(X(c), 28, 'c = ' + f(c, 2), { b: 1 }); G.txt(X(L1) - 4, y0 - A - 8, 'Lote bueno', { b: 1, a: 'end' }); G.txt(X(L2) + 8, y0 - A2 - 8, 'Lote malo', { b: 1, a: 'start' }); const p = Math.max(1, Math.ceil((b - a) / 6)), m = []; for (let v = Math.ceil(a / p) * p; v <= b; v += p) m.push(v); G.ejeX(X, y0, m, v => f(v, 0)); G.txt(G.W / 2, 300, 'No conformes en la muestra', { k: 't2' }); },
      lecturas: e => [['n', f(E.arriba(e.r.n), 0)], ['c', f(E.arriba(e.r.c), 0)], ['L₁ = n·NAC', f(e.r.L1, 3)], ['L₂ = n·NCR', f(e.r.L2, 3)]],
      deduce: e => [`γ = [[NCR|NAC]] = ${f(e.r.G, 3)}`, `L_1 = ([[Z_{α} + Z_{β}·√γ|γ − 1]])^{2} = ([[${f(e.r.za, 3)} + ${f(e.r.zb, 3)}·${f(Math.sqrt(e.r.G), 3)}|${f(e.r.G - 1, 3)}]])^{2} = ${f(e.r.L1, 3)}`, `n = [[L_1|NAC]] = ${f(e.r.n, 2)}`, `c = L_1 + Z_{α}·√L_1 = ${f(e.r.c, 3)}`],
      frase: () => 'Redondeo: en fabricación c sube, para aceptar lo bueno. Cuando recibes de un proveedor, c baja, para protegerte.',
      pruebas: [['NAC y NCR muy cercanos', { nac: .05, ncr: .065 }], ['Riesgos más bajos', { al: .01, be: .01 }], ['EF 2020-10', { nac: .04, ncr: .07, al: .05, be: .1 }]] }) };

  function csp(e) { // matriz, unidades inspeccionadas por estado (proporción de la producción)
    const { p, i, f: fr, k, t } = e, a = (1 - p) ** i, b = (1 - p) ** k; let P, Y, N;
    if (t === 1) { P = [[1 - a, a], [p, 1 - p]]; Y = [1, fr]; N = ['Inspección 100 %', 'Fracción']; }
    else if (t === 2) { P = [[1 - a, a, 0], [0, 1 - p, p], [1 - b, b, 0]]; Y = [1, fr, fr]; N = ['Inspección 100 %', 'Fracción', 'k fracciones']; }
    else if (t === 3) { const c = (1 - p) ** 4; P = [[1 - a, a, 0, 0], [0, 1 - p, p, 0], [1 - c, 0, 0, c], [1 - b, b, 0, 0]]; Y = [1, fr, 0, fr]; N = ['Inspección 100 %', 'Fracción', '4 consecutivas', 'k fracciones']; }
    else { // CSP-3 del EF 2026-10, con las mismas reglas y p ajustable
      const pI = p * .36896, pS = p - pI, mz = q => .75 * q(7) + .25 * q(5), z = [3, 4, 5, 6].map(v => E.bneg(v, 3, p)), A = (1 - p) ** 8, x2 = mz(n => E.binomP(0, n, p)), x4 = mz(n => E.binomP(1, n, p) + E.binomP(2, n, p));
      P = [[1 - A, A, 0, 0], [0, 1 - p, pS, pI], [1 - x2 - x4, x2, 0, x4], [z[2] + z[3] + E.binomP(2, 6, p), E.binom(1, 6, p), z[0] + z[1], 0]]; Y = [1, .1, .75 / 7 + .25 / 5, 0]; N = ['Inspección 100 %', 'Fracción', 'k fracciones', '6 consecutivas']; }
    const pi = E.estable(P), ins = pi.reduce((s, x, j) => s + x * Y[j], 0); return { P, Y, N, pi, ins, lcps: p * (1 - ins) };
  }
  g.csp = csp;
  Labs.csp = { corte: 3, nombre: 'Inspección continua (CSP)', idea: 'No hay lotes: la producción fluye y la inspección se relaja o se endurece según lo que encuentra. Cada modo es un estado y las reglas son las flechas.',
    montar(x) {
      let est = 0, vis = [], r = E.azar(9), T = 0, api, bot; const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
      const da = e => { const u = r.u(); let s = 0; const f0 = e.m.P[est]; let j = f0.findIndex(v => (s += v) > u); if (j < 0) j = f0.length - 1; vis[est]++; est = j; };
      const para = () => { clearInterval(T); T = 0; if (bot) bot.textContent = 'Poner en marcha'; };
      let clave = '';
      api = laboratorio(x, {
        controles: [{ k: 't', l: 'Plan', v: 2, op: [[1, 'CSP-1'], [2, 'CSP-2'], [3, 'CSP-3 de libro'], [4, 'CSP-3 del EF 2026-10']] }, { k: 'p', l: 'Porcentaje no conforme p', min: .005, max: .25, st: .005, v: .05, f: v => pc(v, 1) }, { k: 'i', l: 'Conformes seguidas i', min: 3, max: 40, st: 1, v: 12, f: v => f(v, 0), si: e => e.t !== 4 }, { k: 'f', l: 'Fracción f', min: .05, max: .5, st: .05, v: .1, f: v => pc(v, 0), si: e => e.t !== 4 }, { k: 'k', l: 'Fracciones de prueba k', min: 2, max: 40, st: 1, v: 12, f: v => f(v, 0), si: e => e.t === 2 || e.t === 3 }],
        ajusta: e => { e.m = csp(e); const c = [e.t, e.p, e.i, e.f, e.k].join(); if (c !== clave) { clave = c; est = 0; vis = e.m.P.map(() => 0); } },
        alto: (W, e) => e.t === 1 ? 130 : W < 480 ? 400 : 350, etiqueta: 'Diagrama de estados del plan',
        dibuja: (G, e) => {
          const { P, N, pi } = e.m, n = P.length, W = G.W, bw = Math.min(170, W * .36), bh = 64, hh = G.H, pos = [[bw / 2 + 4, 64], [W - bw / 2 - 4, 64], n === 3 ? [W / 2, hh - 60] : [W - bw / 2 - 4, hh - 60], [bw / 2 + 4, hh - 60]].slice(0, n), tot = vis.reduce((a, b) => a + b, 0);
          const cr = (a, b) => { const [x1, y1] = pos[a], [x2, y2] = pos[b], dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, of = 13, px = -uy * of, py = ux * of, sal = s => Math.min(Math.abs(ux) > 1e-6 ? (bw / 2 + 6 - s * Math.sign(ux) * px) / Math.abs(ux) : 1e9, Math.abs(uy) > 1e-6 ? (bh / 2 + 6 - s * Math.sign(uy) * py) / Math.abs(uy) : 1e9), qa = sal(1), qb = sal(-1); return [x1 + ux * qa + px, y1 + uy * qa + py, x2 - ux * qb + px, y2 - uy * qb + py, ux, uy]; };
          P.forEach((fi, a) => fi.forEach((v, b) => { if (a === b || v < 1e-9) return; const [x1, y1, x2, y2, ux, uy] = cr(a, b), act = a === est; G.seg(x1, y1, x2, y2, { c: act ? C.i : C.s, w: 1.2 + 4 * v }); G.add(s('path', { d: `M${x2 + ux * 3},${y2 + uy * 3}L${x2 - ux * 9 - uy * 5.5},${y2 - uy * 9 + ux * 5.5}L${x2 - ux * 9 + uy * 5.5},${y2 - uy * 9 - ux * 5.5}Z`, fill: act ? C.i : C.s })); const diag = Math.abs(ux) > .1 && Math.abs(uy) > .1, k = diag ? .3 : .5, tx = x1 + (x2 - x1) * k, ty = y1 + (y2 - y1) * k, wd = 50; const ox = !diag && Math.abs(uy) > .9 ? (-uy) * 28 : 0, oy = !diag && Math.abs(ux) > .9 ? ux * 14 : 0; if (diag) G.rect(tx - wd / 2, ty - 9, wd, 18, { c: 'var(--bg)' }); G.txt(tx + ox, ty + oy + 5, pc(v, v < .001 ? 2 : v < .1 ? 1 : 0), { k: 't2' }); }));
          pos.forEach(([cx, cy], j) => { const on = j === est; G.rect(cx - bw / 2, cy - bh / 2, bw, bh, { c: on ? C.i : 'var(--sup)', r: 8, s: on ? null : 'var(--line)', sw: 1.5 }); const c = on ? 'var(--bg)' : null; G.txt(cx, cy - 6, N[j], { b: 1, c }); G.txt(cx, cy + 14, `π${'₁₂₃₄'[j]} = ${f(pi[j], 3)}` + (tot > 30 ? ` · ${pc(vis[j] / tot, 0)}` : ''), { c }); if (P[j][j] > 0) G.txt(cx, cy + (cy < hh / 2 ? -bh / 2 - 10 : bh / 2 + 20), 'se queda: ' + pc(P[j][j], 0), { k: 't2' }); });
        },
        nodo: a => { bot = h('button', { type: 'button', cls: 'pri', onclick: () => { if (T) return para(); bot.textContent = 'Pausar'; T = setInterval(() => { if (!x.isConnected) return para(); da(a.est); a.todo(); }, reduce ? 1200 : 420); } }, 'Poner en marcha'); return h('div', { cls: 'fila', style: 'margin-top:14px' }, bot, h('button', { type: 'button', onclick: () => { for (let j = 0; j < 1000; j++) da(a.est); a.todo(); } }, 'Avanzar 1.000 pasos')); },
        lecturas: e => [['Se inspecciona', pc(e.m.ins, 1) + ' de la producción'], ['Entra malo', pc(e.p, 1)], ['Sale malo (LCPS)', pc(e.m.lcps), 'nc']],
        frase: () => { const t = vis.reduce((a, b) => a + b, 0); return t > 30 ? `Después de ${f(t, 0)} pasos, el tiempo en cada estado se acerca a su π. Eso es la probabilidad estable.` : 'Ponlo en marcha y mira cómo el tiempo en cada estado se acerca a su probabilidad estable π.'; },
        pruebas: [['¿Y si p empeora?', { p: .15 }], ['Proceso casi perfecto', { p: .01 }], ['EF 2026-10', { t: 4, p: .1573 }]] });
    } };

  Labs.ensamble = { corte: 3, nombre: 'Ensamble final', idea: 'Cada etapa entrega dos cosas: cuántas unidades y qué porcentaje malo. El ensamble junta las cantidades con un mínimo y los porcentajes con un producto.',
    montar: x => laboratorio(x, {
      controles: [{ k: 'a', l: 'Álbumes que llegan', min: 10000, max: 40000, st: 100, v: 28300, f: v => f(v, 0) }, { k: 'pa', l: 'Álbumes no conformes', min: 0, max: .3, st: .002, v: .112, f: v => pc(v, 1) }, { k: 'b', l: 'Stickers que llegan', min: 200000, max: 800000, st: 1000, v: 487000, f: v => f(v, 0) }, { k: 'pb', l: 'Stickers no conformes', min: 0, max: .2, st: .002, v: .128, f: v => pc(v, 1) }, { k: 'u', l: 'Stickers por kit', min: 1, max: 40, st: 1, v: 20, f: v => f(v, 0) }, { k: 'c', l: 'Cajas que llegan', min: 10000, max: 40000, st: 100, v: 23700, f: v => f(v, 0) }, { k: 'pc', l: 'Cajas no conformes', min: 0, max: .2, st: .002, v: .03, f: v => pc(v, 1) }],
      ajusta: e => { e.k = [E.abajo(e.a), E.abajo(e.b / e.u), E.abajo(e.c)]; e.m = Math.min(...e.k); e.f = [1 - e.pa, (1 - e.pb) ** e.u, 1 - e.pc]; e.q = e.f.reduce((a, b) => a * b); },
      alto: 250, etiqueta: 'Cómo cae el porcentaje conforme al agregar componentes',
      dibuja: (G, e) => { const n = ['Kits armados', 'Álbum bueno', 'Stickers buenos', 'Caja buena'], v = [1, e.f[0], e.f[0] * e.f[1], e.q], w = Math.min(120, (G.W - 60) / 4 - 14), X = i => 48 + (G.W - 56) * (i + .5) / 4, Y = esc(0, 1, 200, 26); G.ejeY(Y, 44, G.W - 4, [0, .5, 1], t => pc(t, 0)); v.forEach((t, i) => { if (i) { G.rect(X(i) - w / 2, Y(v[i - 1]), w, Y(t) - Y(v[i - 1]), { c: C.n, o: .35 }); G.seg(X(i - 1) + w / 2, Y(v[i - 1]), X(i) - w / 2, Y(v[i - 1]), { c: C.s, d: '3 3' }); } G.rect(X(i) - w / 2, Y(t), w, Y(0) - Y(t), { c: C.p, r: 0 }); G.txt(X(i), Y(t) - 7, pc(t, 1), { b: 1 }); const p = n[i].split(' '); G.txt(X(i), 220, p[0], {}); G.txt(X(i), 237, p[1], {}); }); },
      barras: e => ['Álbumes', 'Stickers', 'Cajas'].map((k, i) => ({ k, v: e.k[i], t: f(e.k[i], 0) + ' kits', c: e.k[i] === e.m ? 'nc' : '' })),
      lecturas: e => [['Kits armados', f(e.m, 0)], ['Kits conformes', pc(e.q)], ['Llegan buenos', f(e.m * e.q, 1), 'nc']],
      frase: e => `Con ${e.u} stickers por kit, un ${pc(e.pb, 1)} malo por sticker deja apenas ${pc(e.f[1], 1)} de juegos completos buenos. El exponente pesa más que cualquier otro número.`,
      pruebas: [['Stickers al 1 %', { pb: .01 }], ['Un solo sticker por kit', { u: 1 }], ['EF 2026-10', { a: 28300, pa: .112, b: 487000, pb: .128, u: 20, c: 23700, pc: .03 }]] }) };
})(globalThis);
