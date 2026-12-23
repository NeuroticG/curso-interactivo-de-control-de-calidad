(function (g) {
  const { E, UI } = g, { h, s, f, pc, pesos, esc, laboratorio } = UI; const Labs = g.Labs = g.Labs || {};
  const C = { p: 'var(--proc)', n: 'var(--nc)', l: 'var(--lim)', i: 'var(--ink)', s: 'var(--sub)' };
  /* campana con especificaciones: colas no conformes rellenas */
  function campanaEsp(G, { a, b, mu, sg, lie, lse, y0, alt, sMin, marcas, fmt, nat = true, u = '' }) {
    const e = esc(a, b, 14, G.W - 14), A = alt * sMin / sg, lo = Math.max(a, mu - 4.2 * sg), hi = Math.min(b, mu + 4.2 * sg);
    G.campana(e, y0, A, mu, sg, lo, hi, { c: C.p, lleno: .16, w: 0 });
    if (lie > lo) G.campana(e, y0, A, mu, sg, lo, Math.min(lie, hi), { c: C.n, lleno: .92, w: 0 });
    if (lse < hi) G.campana(e, y0, A, mu, sg, Math.max(lse, lo), hi, { c: C.n, lleno: .92, w: 0 });
    G.campana(e, y0, A, mu, sg, lo, hi, { c: C.p, w: 2.5 }); G.ejeX(e, y0, marcas, fmt);
    for (const [x, t] of [[lie, 'LIE'], [lse, 'LSE']]) if (x >= a && x <= b) { G.seg(e(x), 22, e(x), y0, { c: C.i, w: 2 }); G.txt(e(x), 14, t, { b: 1 }); }
    G.seg(e(mu), y0 - A, e(mu), y0, { c: C.p, w: 1.5, d: '2 4' });
    if (nat) { const y = y0 + 38, x1 = e(Math.max(a, mu - 3 * sg)), x2 = e(Math.min(b, mu + 3 * sg)); G.flecha(x1, y, x2, { c: C.l }); G.txt((x1 + x2) / 2, y + 18, 'Lo que el proceso hace: μ ± 3σ', { k: 't2' }); }
    G.sonda(e, 24, y0, a, b, x => fmt(x) + u + ' · por debajo: ' + pc(E.norm(x, mu, sg)));
    return e;
  }
  g.campanaEsp = campanaEsp;

  Labs.capacidad = { corte: 1, nombre: 'Capacidad del proceso', idea: 'El cliente pone los límites de especificación (LIE y LSE). El proceso pone los suyos (μ ± 3σ). La capacidad compara los dos anchos; el descentrado decide de qué lado se dañan piezas.',
    montar: x => laboratorio(x, {
      controles: [{ k: 'mu', l: 'Media μ (m)', min: 2.2, max: 2.8, st: .01, v: 2.56, f: v => f(v, 2, 2) }, { k: 'sg', l: 'Desviación σ (m)', min: .06, max: .3, st: .005, v: .18 }, { k: 'd', l: 'Discrepancia ∇ (m)', min: .1, max: .5, st: .01, v: .25, f: v => '± ' + f(v, 2, 2) }],
      alto: 330, etiqueta: 'Campana del proceso frente a los límites de especificación',
      dibuja: (G, e) => campanaEsp(G, { a: 1.6, b: 3.4, mu: e.mu, sg: e.sg, lie: 2.5 - e.d, lse: 2.5 + e.d, y0: 262, alt: 216, sMin: .06 + (e.sg - .06) * .45, marcas: G.W < 480 ? [1.6, 2, 2.5, 3, 3.4] : [1.6, 1.8, 2, 2.2, 2.4, 2.6, 2.8, 3, 3.2, 3.4], fmt: v => f(v, 2), u: ' m' }),
      lecturas: e => { const c = E.capacidad(2.5 - e.d, 2.5 + e.d, e.mu, e.sg), q = E.nc(2.5 - e.d, 2.5 + e.d, e.mu, e.sg); return [['Cp (potencial)', f(c.cp, 3)], ['Cpki', f(c.cpi, 3)], ['Cpks', f(c.cps, 3)], ['NC por el LIE', pc(q.inf), 'nc'], ['NC por el LSE', pc(q.sup), 'nc'], ['NC total', pc(q.total), 'nc']]; },
      frase: e => { const c = E.capacidad(2.5 - e.d, 2.5 + e.d, e.mu, e.sg); if (c.cpk < 0) return 'Cpk negativo: la media ya está fuera de especificación, más de la mitad de las piezas sale mala.'; if (c.cpk >= 1) return 'Cumple: los límites naturales caben dentro de las especificaciones.'; if (c.cp >= 1) return 'El ancho cabe (Cp ≥ 1), pero el proceso está descentrado. Basta con mover la media a 2,50 m.'; return 'El proceso es más ancho que la especificación (Cp < 1). Centrar ayuda, pero no alcanza: hay que reducir σ.'; },
      pruebas: [['Céntralo: ¿cambia Cp?', { mu: 2.5 }], ['Cabe, pero descentrado', { sg: .08, mu: 2.68, d: .25 }], ['Media fuera del LSE', { mu: 2.78, sg: .1, d: .25 }], ['Ejercicio de clase', { mu: 2.56, sg: .18, d: .25 }]] }) };

  Labs.despejes = { corte: 1, nombre: 'Despejar desde pistas', idea: 'En el parcial no dan μ y σ: dan distancias entre límites. Pon la media en 0, mide en desviaciones y cada pista se vuelve un paso sobre la regla.',
    montar: x => laboratorio(x, {
      controles: [{ k: 't', l: '¿Qué pistas da el enunciado?', v: 'lon', op: [['lon', 'LIFN–VN y LIE–LSE'], ['anc', 'LIFN–LSE y VN–μ'], ['gro', 'LSFN y Cpks']] },
        { k: 'a', l: 'Del LIFN al VN', min: 2, max: 4, st: .0125, v: 2.7125, f: v => f(v, 4) + ' σ', si: e => e.t === 'lon' }, { k: 'b', l: 'Del LIE al LSE', min: 1, max: 6, st: .025, v: 2.875, f: v => f(v, 3) + ' σ', si: e => e.t === 'lon' },
        { k: 'c', l: 'Del LIFN al LSE', min: 3.1, max: 5.5, st: .02, v: 3.72, f: v => f(v, 2) + ' σ', si: e => e.t === 'anc' }, { k: 'd', l: 'Del VN a la media', min: 0, max: .8, st: .02, v: .24, f: v => f(v, 2) + ' σ', si: e => e.t === 'anc' },
        { k: 'cp', l: 'Cpks', min: .3, max: .9, st: .01, v: .61, f: v => f(v, 2), si: e => e.t === 'gro' }, { k: 'ls', l: 'Pieza más gruesa (LSFN, mm)', min: .198, max: .22, st: .001, v: .205, si: e => e.t === 'gro' }],
      ajusta: e => { if (e.t === 'lon') { e.vn = e.a - 3; e.zi = e.vn - e.b / 2; e.zs = e.vn + e.b / 2; } else if (e.t === 'anc') { e.vn = -e.d; e.zs = e.c - 3; e.zi = e.vn - (e.zs - e.vn); } else { e.sg = (.195 - e.ls) / (3 * e.cp - 3); e.mu = e.ls - 3 * e.sg; e.zs = 3 * e.cp; e.zi = (.165 - e.mu) / e.sg; e.vn = (e.zi + e.zs) / 2; } },
      alto: 350, etiqueta: 'Regla en desviaciones estándar con las pistas marcadas',
      dibuja: (G, e) => {
        const z = esc(-5, 5, 10, G.W - 10), y0 = 205, A = 165;
        G.campana(z, y0, A, 0, 1, -4.2, 4.2, { c: C.p, lleno: .16, w: 0 });
        if (e.zi > -4.2) G.campana(z, y0, A, 0, 1, -4.2, Math.min(4.2, e.zi), { c: C.n, lleno: .92, w: 0 }); if (e.zs < 4.2) G.campana(z, y0, A, 0, 1, Math.max(-4.2, e.zs), 4.2, { c: C.n, lleno: .92, w: 0 });
        G.campana(z, y0, A, 0, 1, -4.2, 4.2, { c: C.p, w: 2.5 }); G.ejeX(z, y0, [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5], v => f(v, 0));
        G.txt(z(0), 32, 'μ', { b: 1 });
        for (const [v, t] of [[e.zi, 'LIE'], [e.zs, 'LSE']]) if (Math.abs(v) <= 5) { G.seg(z(v), 50, z(v), y0, { c: C.i, w: 2 }); G.txt(z(v) + (t === 'LIE' ? -6 : 6), 60, t, { b: 1, a: t === 'LIE' ? 'end' : 'start' }); }
        G.seg(z(e.vn), 105, z(e.vn), y0, { c: C.i, w: 1.5, d: '4 4' }); G.txt(z(e.vn) - 5, 120, 'VN', { a: 'end' });
        const P = (fila, a, b, t, c) => { const y = y0 + 52 + fila * 42; for (const q of [a, b]) G.seg(z(q), y0 + 24, z(q), y + 4, { c: 'var(--line)' }); G.flecha(z(a), y, z(b), { c }); const w = t.length * 6.4 / 2, cx = Math.min(G.W - w, Math.max(w, z((a + b) / 2))); G.rect(cx - w - 3, y + 6, 2 * w + 6, 16, { c: 'var(--bg)' }); G.txt(cx, y + 18, t, {}); };
        if (e.t === 'lon') { P(0, -3, e.vn, 'LIFN → VN: ' + f(e.a, 4) + 'σ', C.l); P(1, Math.max(-5, e.zi), Math.min(5, e.zs), 'LIE → LSE: ' + f(e.b, 3) + 'σ', C.i); }
        else if (e.t === 'anc') { P(0, -3, e.zs, 'LIFN → LSE: ' + f(e.c, 2) + 'σ', C.l); if (e.d > .1) P(1, e.vn, 0, 'VN → μ: ' + f(e.d, 2) + 'σ', C.i); }
        else { P(0, 0, 3, 'μ → LSFN: 3σ', C.l); P(1, 0, e.zs, 'μ → LSE: 3·Cpks = ' + f(e.zs, 2) + 'σ', C.i); }
      },
      deduce: e => e.t === 'lon' ? [`Z_{VN} = ${f(e.a, 4)} − 3 = ${f(e.vn, 4)}`, `Z_{LIE} = Z_{VN} − [[${f(e.b, 3)}|2]] = ${f(e.zi, 4)}`, `Z_{LSE} = Z_{VN} + [[${f(e.b, 3)}|2]] = ${f(e.zs, 4)}`] : e.t === 'anc' ? [`Z_{LSE} = ${f(e.c, 2)} − 3 = ${f(e.zs, 2)}`, `disc = Z_{LSE} − Z_{VN} = ${f(e.zs, 2)} − (${f(e.vn, 2)}) = ${f(e.zs - e.vn, 2)}σ`, `Z_{LIE} = Z_{VN} − disc = ${f(e.zi, 2)}`] : [`LIE = 0,165 mm y ∇ = 0,015 mm, así que LSE = 0,195 mm`, `σ = [[LSE − LSFN|3·Cpks − 3]] = [[${f(.195 - e.ls, 3)}|${f(3 * e.cp - 3, 2)}]] = ${f(e.sg, 5)} mm`, `μ = LSFN − 3σ = ${f(e.mu, 4)} mm`, `Z_{LIE} = [[0,165 − μ|σ]] = ${f(e.zi, 3)}`],
      lecturas: e => [['NC por el LIE', pc(E.Fi(e.zi)), 'nc'], ['NC por el LSE', pc(1 - E.Fi(e.zs)), 'nc'], ['Conforme', pc(E.Fi(e.zs) - E.Fi(e.zi))]],
      pruebas: [['Proceso centrado', { t: 'lon', a: 3 }], ['Longitud, 1P 2026-10', { t: 'lon', a: 2.7125, b: 2.875 }], ['Ancho, 1P 2026-10', { t: 'anc', c: 3.72, d: .24 }], ['Grosor, 1P 2026-10', { t: 'gro', cp: .61, ls: .205 }]] }) };

  Labs.reproceso = { corte: 1, nombre: 'Árbol de reproceso', idea: 'Cada cola tiene su propio destino. Una parte entra a reproceso, una parte de esa se recupera, y el resto es desecho.',
    montar: x => laboratorio(x, {
      controles: [{ k: 's', l: 'Salen largas (sobre el LSE)', min: 0, max: .35, st: .005, v: .125, f: v => pc(v, 1) }, { k: 'rs', l: 'De las largas, se reprocesa', min: 0, max: 1, st: .05, v: .85, f: v => pc(v, 0) }, { k: 'es', l: 'y se recupera', min: 0, max: 1, st: .05, v: .8, f: v => pc(v, 0) },
        { k: 'i', l: 'Salen cortas (bajo el LIE)', min: 0, max: .35, st: .005, v: .12, f: v => pc(v, 1) }, { k: 'ri', l: 'De las cortas, se reprocesa', min: 0, max: 1, st: .05, v: 1, f: v => pc(v, 0) }, { k: 'ei', l: 'y se recupera', min: 0, max: 1, st: .05, v: .95, f: v => pc(v, 0) },
        { k: 'o', l: 'Las cortas recuperadas sirven para', v: true, op: [[false, 'El mismo producto'], [true, 'Otro producto']] }],
      alto: G => G < 520 ? 360 : 340, etiqueta: 'Flujo de unidades desde el proceso hasta conforme, otro producto o desecho',
      dibuja: (G, e) => {
        const H = G.H - 74, y0 = 30, w = 14, W = G.W, x1 = 0, x2 = W * .4, x3 = W - w, sep = 16, u = (H - 2 * sep) / 1;
        const cs = e.s * e.rs * e.es, ci = e.i * e.ri * e.ei, c = 1 - e.s - e.i, ds = e.s - cs, di = e.i - ci, mismo = !e.o;
        const cinta = (xa, a, xb, b, t, col, o = .42) => { if (t <= .0004) return; const hh = t * u, m = (xa + xb) / 2; G.add(s('path', { d: `M${xa},${a}C${m},${a} ${m},${b} ${xb},${b}L${xb},${b + hh}C${m},${b + hh} ${m},${a + hh} ${xa},${a + hh}Z`, fill: col, 'fill-opacity': o })); };
        const yb = y0 + sep, S = y0, M = S + e.s * u + sep, I = M + c * u + sep; // columna del medio
        cinta(w, yb, x2, S, e.s, C.n); cinta(w, yb + e.s * u, x2, M, c, C.p); cinta(w, yb + (e.s + c) * u, x2, I, e.i, C.n);
        const cf = cs + c + (mismo ? ci : 0), K = y0, O = K + cf * u + sep, D = O + (e.o ? ci * u + sep : 0);
        cinta(x2 + w, S, x3, K, cs, C.l); cinta(x2 + w, S + cs * u, x3, D, ds, C.n); cinta(x2 + w, M, x3, K + cs * u, c, C.p); cinta(x2 + w, I, x3, mismo ? K + (cs + c) * u : O, ci, C.l); cinta(x2 + w, I + ci * u, x3, D + ds * u, di, C.n);
        G.rect(x1, yb, w, u, { c: C.p }); G.rect(x2, S, w, e.s * u, { c: C.n }); G.rect(x2, M, w, c * u, { c: C.p }); G.rect(x2, I, w, e.i * u, { c: C.n }); G.rect(x3, K, w, cf * u, { c: C.p }); if (e.o) G.rect(x3, O, w, ci * u, { c: C.l }); G.rect(x3, D, w, (ds + di) * u, { c: C.n });
        G.txt(0, 16, 'Proceso', { a: 'start', b: 1 }); G.txt(x2 + 7, 16, 'Inspección', { b: 1 }); G.txt(W, 16, 'Destino', { a: 'end', b: 1 });
        const T = (x, y, t, a) => G.txt(x, y, t, { a, b: 1 });
        if (e.s > .03) T(x2 - 8, S + e.s * u / 2 + 5, 'Largas', 'end'); T(x2 - 8, M + c * u / 2 + 5, 'Conformes', 'end'); if (e.i > .03) T(x2 - 8, I + e.i * u / 2 + 5, 'Cortas', 'end');
        T(x3 - 8, K + cf * u / 2 + 5, 'Conforme ' + pc(cf, 1), 'end'); if (e.o && ci > .02) T(x3 - 8, O + ci * u / 2 + 5, 'Otro producto ' + pc(ci, 1), 'end'); G.txt(W, D + (ds + di) * u + 20, 'Desecho ' + pc(ds + di, 1), { a: 'end', b: 1 });
      },
      lecturas: e => { const cs = e.s * e.rs * e.es, ci = e.i * e.ri * e.ei, c = 1 - e.s - e.i; return [['Conforme inicial', pc(c)], ['Conforme final', pc(c + cs + (e.o ? 0 : ci))], e.o && ['Otro producto', pc(ci)], ['Desecho', pc(e.s + e.i - cs - ci), 'nc']]; },
      deduce: e => [`Conforme final = ${pc(1 - e.s - e.i, 1)} + ${pc(e.s, 1)}·${f(e.rs)}·${f(e.es)}${e.o ? '' : ` + ${pc(e.i, 1)}·${f(e.ri)}·${f(e.ei)}`}`, 'Chequeo: conforme + otro producto + desecho = 100 %'],
      pruebas: [['Nada se reprocesa', { rs: 0, ri: 0 }], ['Longitud, 1P 2026-10', { s: .125, rs: .85, es: .8, i: .04, ri: 1, ei: .95, o: true }], ['Todo sirve para lo mismo', { o: false }]] }) };

  Labs.cadena = { corte: 1, nombre: 'Muchas partes y un cuello de botella', idea: 'Dos reglas cierran casi todos los parciales: si una unidad tiene varias partes, todas deben salir bien; y si un kit lleva varios componentes, manda el que alcance para menos.',
    montar: x => laboratorio(x, {
      controles: [{ k: 'p', l: 'Una costura sale bien', min: .85, max: .999, st: .001, v: .972, f: v => pc(v, 1) }, { k: 'n', l: 'Costuras por camiseta', min: 1, max: 40, st: 1, v: 7, f: v => f(v, 0) }, { k: 'c', l: 'Camisetas que entran', min: 1000, max: 8000, st: 50, v: 4000, f: v => f(v, 0) }, { k: 'm', l: 'Manillas disponibles', min: 5000, max: 30000, st: 100, v: 17300, f: v => f(v, 0) }, { k: 'u', l: 'Manillas por kit', min: 1, max: 10, st: 1, v: 5, f: v => f(v, 0) }],
      alto: 250, etiqueta: 'Probabilidad de que todas las costuras salgan bien según su número',
      dibuja: (G, e) => { const X = esc(1, 40, 52, G.W - 12), Y = esc(0, 1, 206, 16), p = []; for (let i = 1; i <= 40; i++) p.push([X(i), Y(e.p ** i)]); G.ejeY(Y, 52, G.W - 12, [0, .25, .5, .75, 1], v => pc(v, 0)); G.ejeX(X, 206, [1, 10, 20, 30, 40], v => f(v, 0)); G.linea(p, { w: 2.5 }); G.seg(X(e.n), Y(e.p ** e.n), X(e.n), 206, { c: C.s, d: '3 4' }); G.punto(X(e.n), Y(e.p ** e.n), { r: 6 }); G.txt(Math.min(G.W - 70, X(e.n) + 10), Math.max(14, Y(e.p ** e.n) - 10), pc(e.p ** e.n, 1), { a: 'start', b: 1 }); G.txt(X(20.5), 244, 'Costuras por camiseta', { k: 't2' }); G.sonda(X, 10, 206, 1, 40, v => { const k = Math.round(v); return k + ' costuras · ' + pc(e.p ** k, 1); }); },
      barras: e => { const a = e.c * e.p ** e.n, b = e.m / e.u; return [{ k: 'Camisetas buenas', v: a, t: f(a, 0) + ' kits', c: a <= b ? 'nc' : '' }, { k: 'Manillas', v: b, t: f(b, 0) + ' kits', c: b < a ? 'nc' : '' }]; },
      frase: e => { const a = e.c * e.p ** e.n, b = e.m / e.u; return `Salen ${f(Math.min(a, b), 0)} kits. El cuello de botella son las ${a <= b ? 'camisetas' : 'manillas'}: aumentar el otro componente no agrega ni un kit.`; },
      pruebas: [['99 % por costura, 40 costuras', { p: .99, n: 40 }], ['Más manillas no ayudan', { m: 30000 }], ['Cambia el cuello', { m: 9000, u: 5 }]] }) };

  Labs.taguchi = { corte: 1, nombre: 'Pérdida de Taguchi', idea: 'Para el conteo tradicional, una pieza justo dentro del límite vale lo mismo que una perfecta. Para Taguchi la pérdida empieza apenas te alejas del objetivo.',
    montar: x => laboratorio(x, {
      controles: [{ k: 'mu', l: 'Media del proceso μ', min: 8.5, max: 11.5, st: .05, v: 10.5, f: v => f(v, 2) }, { k: 'sg', l: 'Desviación σ', min: .1, max: 1, st: .02, v: .4, f: v => f(v, 2) }, { k: 'A', l: 'Costo de una pieza en el límite', min: 1000, max: 20000, st: 500, v: 8000, f: pesos }],
      alto: 340, etiqueta: 'Función de pérdida cuadrática y campana del proceso',
      dibuja: (G, e) => { const X = esc(7.5, 12.5, 14, G.W - 14), M = e.A * 2.2, Y = esc(0, M, 200, 22), k = e.A / 2.25, p = []; for (let i = 0; i <= 100; i++) { const v = 7.5 + i * .05, l = k * (v - 10) ** 2; if (l <= M) p.push([X(v), Y(l)]); }
        G.seg(X(8.5), 22, X(8.5), 322, { c: C.i, w: 1.5 }); G.seg(X(11.5), 22, X(11.5), 322, { c: C.i, w: 1.5 }); G.txt(X(8.5), 14, 'LIE', { b: 1 }); G.txt(X(11.5), 14, 'LSE', { b: 1 });
        G.linea([[X(7.5), Y(e.A)], [X(8.5), Y(e.A)], [X(8.5), Y(0)], [X(11.5), Y(0)], [X(11.5), Y(e.A)], [X(12.5), Y(e.A)]], { c: C.s, w: 2, d: '6 4' }); G.linea(p, { c: C.n, w: 3 });
        G.txt(X(10), Y(0) - 10, 'Tradicional: 0', { k: 't2' }); G.txt(X(10), Y(M * .55), 'Taguchi: k(x − T)²', { b: 1 });
        G.campana(X, 308, 78 * Math.min(1, .3 / e.sg + .15), e.mu, e.sg, 7.5, 12.5, { c: C.p, lleno: .2, w: 2.5 }); G.ejeX(X, 308, [8, 9, 10, 11, 12], v => f(v, 0) + ' mm'); G.sonda(X, 22, 308, 7.5, 12.5, v => f(v, 2) + ' mm · pérdida ' + pesos(k * (v - 10) ** 2)); },
      lecturas: e => { const k = e.A / 2.25; return [['Constante k', pesos(k) + '/mm²'], ['Por estar descentrado', pesos(k * (e.mu - 10) ** 2)], ['Por variar', pesos(k * e.sg ** 2)], ['Pérdida media por pieza', pesos(k * (e.sg ** 2 + (e.mu - 10) ** 2)), 'nc']]; },
      frase: e => `Pérdida media = k·[σ^{2} + (μ − T)^{2}]. Con estos valores pesa más ${Math.abs(e.mu - 10) > e.sg ? 'el descentrado: ajustar la media es lo primero.' : 'la variación: centrar ya no alcanza, toca reducir σ.'}`,
      pruebas: [['Centrado', { mu: 10 }], ['Todo conforme, pero caro', { mu: 11.1, sg: .12 }], ['Menos variación', { mu: 10, sg: .15 }]] }) };

  const COSTOS = [['Capacitar a los operarios antes de lanzar el producto', 'pre'], ['Calibrar los equipos de medición de la inspección final', 'ins'], ['Reprocesar las hojas que salieron largas', 'int'], ['Atender una garantía de un cliente', 'ext'], ['Botar los termos muy cortos en la planta', 'int'], ['Diseñar la carta de control del proceso', 'pre'], ['Revisar cada panel con el escáner láser', 'ins'], ['Recoger un lote que ya estaba en las tiendas', 'ext']];
  const TIPO = { pre: 'Prevención', ins: 'Inspección', int: 'Falla interna', ext: 'Falla externa' };
  Labs.costos = { corte: 1, nombre: 'Costos de la calidad', idea: 'Prevenir e inspeccionar se paga antes de la falla. Después de la falla hay dos cuentas: la que alcanzas a ver en la planta y la que ve el cliente.',
    montar(x) {
      const est = {}, li = h('div', { cls: 'pila' }), fin = h('p', { cls: 'frase', 'aria-live': 'polite' }); x.append(li, fin);
      const pinta = () => { li.replaceChildren(...COSTOS.map(([t, ok], i) => h('div', { cls: 'tema' }, h('span', {}, t), h('div', { cls: 'niv seg' }, Object.entries(TIPO).map(([k, n]) => h('button', { type: 'button', 'aria-pressed': String(est[i] === k), onclick: () => { est[i] = k; pinta(); } }, n + (est[i] === k ? (k === ok ? ' ✓' : ' ✗') : '')))))));
        const b = COSTOS.filter((c, i) => est[i] === c[1]).length, m = Object.keys(est).length; fin.textContent = !m ? 'Clasifica cada situación.' : b === COSTOS.length ? 'Las ocho están bien. La clave: ¿ocurre antes de producir, al revisar, dentro de la planta o ya con el cliente?' : `${b} de ${COSTOS.length} bien. Pregúntate cuándo ocurre y quién se da cuenta.`; };
      pinta();
    } };

  /* Inicio: un mismo proceso visto por los tres cortes */
  g.Inicio = function (host) {
    const r = E.azar(2026), us = Array.from({ length: 25 }, () => r.u()), n = 80, p0 = E.nc(9.7, 10.3, 10, .16).total, LS = p0 + 3 * Math.sqrt(p0 * (1 - p0) / n);
    const e = { mu: 10.1, sg: .16 }, q = () => E.nc(9.7, 10.3, e.mu, e.sg).total, big = h('b'), dice = h('span'), t = [1, 2, 3].map(() => h('p', { cls: 'gran' })), sub = [1, 2, 3].map(() => h('p', { cls: 'meta' }));
    const A = UI.lienzo(230, G => campanaEsp(G, { a: 9.2, b: 10.8, mu: e.mu, sg: e.sg, lie: 9.7, lse: 10.3, y0: 200, alt: 165, sMin: .08 + (e.sg - .08) * .5, marcas: [9.2, 9.7, 10, 10.3, 10.8], fmt: v => f(v, 2), nat: false, u: ' mm' }), 'Campana del proceso con LIE y LSE');
    const vals = () => us.map((u, i) => E.invBinom(u, n, i < 10 ? p0 : q()) / n);
    const B = UI.lienzo(230, G => { const v = vals(), X = esc(0, 24, 40, G.W - 42), M = Math.max(.3, ...v) * 1.05, Y = esc(0, M, 200, 24); G.seg(40, Y(LS), G.W - 36, Y(LS), { c: C.l, w: 2 }); G.txt(G.W, Y(LS) + 4, 'LSC', { a: 'end', b: 1 }); G.seg(40, Y(p0), G.W - 36, Y(p0), { c: C.l, d: '5 4' }); [0, .1, .2, .3, .5, .8].filter(m => m <= M).forEach(m => G.txt(34, Y(m) + 4, pc(m, 0), { a: 'end', k: 't2' })); G.seg(X(9.5), 24, X(9.5), 200, { c: 'var(--line)', d: '2 4' }); G.txt(X(9.5) + 4, 218, 'se mueve el proceso', { a: 'start', k: 't2' }); G.linea(v.map((y, i) => [X(i), Y(y)]), { w: 1.5 }); v.forEach((y, i) => G.punto(X(i), Y(y), { r: y > LS ? 5.5 : 3.5, c: y > LS ? C.n : C.p, s: 'var(--campo)' })); }, 'Carta de control p con 25 muestras');
    const D = UI.lienzo(230, G => { const X = esc(0, .3, 40, G.W - 10), Y = esc(0, 1, 200, 24), pp = []; for (let i = 0; i <= 60; i++) pp.push([X(i * .005), Y(E.binom(7, n, i * .005))]); G.ejeX(X, 200, [0, .1, .2, .3], v => pc(v, 0)); [0, .5, 1].forEach(m => { G.seg(40, Y(m), G.W - 10, Y(m)); G.txt(34, Y(m) + 4, pc(m, 0), { a: 'end', k: 't2' }); }); G.linea(pp, { w: 2.5 }); const x = Math.min(.3, q()), y = E.binom(7, n, q()); G.seg(X(x), Y(y), X(x), 200, { c: C.n, w: 2 }); G.punto(X(x), Y(y), { r: 7, c: C.n, s: 'var(--campo)' }); G.sonda(X, 24, 200, 0, .3, v => 'p = ' + pc(v, 1) + ' · acepta ' + pc(E.binom(7, n, v), 0)); }, 'Curva característica de operación');
    const cs = [UI.control({ k: 'mu', l: 'Media del proceso (mm)', min: 9.7, max: 10.3, st: .01, f: v => f(v, 2, 2) }, e, todo), UI.control({ k: 'sg', l: 'Desviación estándar (mm)', min: .08, max: .28, st: .005, f: v => f(v, 3, 3) }, e, todo)];
    function todo() { cs.forEach(c => c._pon()); const p = q(), c = E.capacidad(9.7, 10.3, e.mu, e.sg), fu = vals().slice(10).filter(v => v > LS).length, a = E.binom(7, n, p); big.textContent = pc(p, 1); dice.textContent = p > .15 ? 'de las piezas sale mala. Las tres vistas se dan cuenta.' : p > .07 ? 'de las piezas sale mala. Fíjate en cuál de las tres vistas lo nota primero.' : 'de las piezas sale mala. El proceso está cerca de su mejor versión.'; t[0].textContent = 'Cpk ' + f(c.cpk, 2, 2); sub[0].textContent = c.cpk >= 1 ? 'Cabe en la especificación' : 'No cabe en la especificación'; t[1].textContent = fu + (fu === 1 ? ' punto fuera' : ' puntos fuera'); sub[1].textContent = 'de las 15 muestras después del cambio'; t[2].textContent = pc(a, 0) + ' de aceptar'; sub[2].textContent = 'un lote con n = 80 y c = 7'; [A, B, D].forEach(x => x.pinta()); }
    const pan = (i, tit, L, rut) => h('div', {}, h('h3', {}, h('a', { href: rut }, tit)), t[i], sub[i], h('div', { style: 'margin-top:12px' }, L.svg));
    host.append(h('div', { cls: 'cols', style: 'grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));align-items:end;margin-bottom:28px' }, h('div', { cls: 'pila' }, h('h1', {}, 'Un proceso, tres preguntas'), h('p', { cls: 'hilo' }, big, dice)), h('div', { cls: 'ctl' }, cs)),
      h('div', { cls: 'tres' }, pan(0, 'Corte 1: ¿es capaz?', A, '#corte-1'), pan(1, 'Corte 2: ¿cambió?', B, '#corte-2'), pan(2, 'Corte 3: ¿lo acepto?', D, '#corte-3')));
    todo();
  };
})(globalThis);
