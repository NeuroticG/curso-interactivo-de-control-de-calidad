(function (g) {
  const { E, UI } = g, { h, s, f, pc, pesos, esc, mate, laboratorio } = UI; const Labs = g.Labs = g.Labs || {};
  const C = { p: 'var(--proc)', n: 'var(--nc)', l: 'var(--lim)', i: 'var(--ink)', s: 'var(--sub)' };
  const CARTAS = {
    xr: ['X̄-R', 'Promedios y rangos', 'Medidas con subgrupos pequeños (hasta 10).', ['X̄: LC = x̿, límites = x̿ ± A_2·R̄', 'R: LC = R̄, LIC = D_3·R̄, LSC = D_4·R̄'], 'Diámetro de 5 ejes tomados cada hora.'],
    xs: ['X̄-S', 'Promedios y desviaciones', 'Medidas con subgrupos grandes (más de 10): el rango desperdicia información y se usa S.', ['X̄: LC = x̿, límites = x̿ ± A_3·S̄', 'S: LC = S̄, LIC = B_3·S̄, LSC = B_4·S̄'], 'Peso de 15 bolsas tomadas cada hora.'],
    xrm: ['X-RM', 'Individuales y rango móvil', 'Una sola medida cada vez: proceso lento o prueba costosa.', ['X: LC = x̄, límites = x̄ ± 3·[[RM̄|1,128]]', 'RM: LC = RM̄, LSC = 3,267·RM̄'], 'pH de un lote químico al día.'],
    np: ['np (o p)', 'Número de defectuosos', 'Cuentas unidades malas y todas las muestras tienen el mismo tamaño.', ['np: np̄ ± Z·√(np̄·(1 − p̄))', 'p: p̄ ± Z·√([[p̄·(1 − p̄)|n]])'], 'Kits no conformes en muestras de 25.'],
    p: ['p', 'Proporción de defectuosos', 'Cuentas unidades malas y el tamaño de muestra cambia.', ['p̄ = [[Σ defectuosos|Σ n_i]]', 'p̄ ± Z·√([[p̄·(1 − p̄)|n_i]]), un límite para cada muestra'], 'Camisetas malas entre las que lleguen cada turno.'],
    c: ['c (o u)', 'Número de defectos', 'Cuentas defectos, no unidades, con muestras iguales.', ['c: c̄ ± Z·√c̄', 'u: ū ± Z·√([[ū|n]])'], 'Defectos en grupos de 15 estanterías.'],
    u: ['u', 'Defectos por unidad', 'Cuentas defectos y el tamaño de muestra cambia.', ['ū = [[Σ defectos|Σ n_i]]', 'ū ± Z·√([[ū|n_i]]), un límite para cada muestra'], 'Defectos por kit con muestras de 20 a 25 (2P 2026-10).']
  };
  Labs.selector = { corte: 2, nombre: 'Qué carta usar', idea: 'Dos o tres preguntas bastan. La más importante es la segunda: no es lo mismo contar unidades malas que contar defectos.',
    montar(x) {
      const e = { a: 'def', b: null, n: 'var' }; e.b = 'dtos'; const q = h('div', { cls: 'pila' }), r = h('div', { cls: 'dato', 'aria-live': 'polite', style: 'max-width:none' }); x.append(h('div', { cls: 'labc' }, q, r));
      const P = (k, t, ops) => h('fieldset', {}, h('legend', {}, t), h('div', { cls: 'seg' }, ops.map(([v, l]) => h('button', { type: 'button', 'aria-pressed': String(e[k] === v), onclick: () => { e[k] = v; todo(); } }, l))));
      function todo() {
        q.replaceChildren(...[P('a', '¿Qué registras?', [['med', 'Una medida (mm, g, pH)'], ['def', 'Un conteo']]), ...(e.a === 'med' ? [P('m', '¿Cuántas medidas por muestra?', [[1, 'Una'], [5, 'De 2 a 10'], [15, 'Más de 10']])] : [P('b', '¿Qué cuentas?', [['dsos', 'Unidades defectuosas'], ['dtos', 'Defectos']]), P('n', '¿El tamaño de muestra?', [['fijo', 'Siempre igual'], ['var', 'Cambia']])])]);
        const k = e.a === 'med' ? ({ 1: 'xrm', 5: 'xr', 15: 'xs' })[e.m ||= 5] : e.b === 'dsos' ? (e.n === 'fijo' ? 'np' : 'p') : (e.n === 'fijo' ? 'c' : 'u'), c = CARTAS[k];
        if (e.a === 'med') q.querySelectorAll('fieldset')[1].querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', String([1, 5, 15][i] === e.m)));
        r.replaceChildren(h('h3', { style: 'font-size:34px' }, 'Carta ' + c[0]), h('p', { style: 'margin:6px 0 12px' }, c[2]), h('ul', { cls: 'deduce mate' }, c[3].map(t => h('li', {}, mate(t)))), h('p', { cls: 'meta', style: 'margin-top:12px' }, 'Ejemplo: ' + c[4]), h('p', { cls: 'meta' }, e.a === 'med' ? 'En clase los límites van a 3σ; las constantes A, B y D ya lo incluyen.' : 'En clase Z = 3. En el parcial, Z sale del nivel de confianza: 1,96 al 95 %.'));
      }
      todo();
    } };

  Labs.carta = { corte: 2, nombre: 'Una carta en marcha', idea: 'La carta no sabe si el proceso cambió: solo ve puntos. Provoca un cambio cuando quieras y mira cuánto tarda en notarlo, o cuántas veces avisa sin razón.',
    montar(x) {
      let r = E.azar(77), pts = [], cambio = null, fuera = 0, msg = '', fa = 0; const conf = { 3: '3σ', 1.96: '95 %', 1.6449: '90 %' };
      const sig = e => { const p = Math.min(.98, e.p0 + (cambio != null ? e.a : 0)), v = E.invBinom(r.u(), e.n, p) / e.n, sg = Math.sqrt(e.p0 * (1 - e.p0) / e.n), o = v > e.p0 + e.z * sg || v < e.p0 - e.z * sg; pts.push({ v, o, alto: false }); if (o) fuera++; if (o && fuera >= e.r) { pts[pts.length - 1].alto = true; const falsa = cambio == null; if (falsa) { fa++; msg = `Falsa alarma en la muestra ${pts.length}: el proceso no había cambiado.`; } else { msg = `Detectado: ${pts.length - cambio} muestras después del cambio. El proceso se detiene, se corrige y vuelve a empezar.`; cambio = null; } fuera = 0; return true; } return false; };
      const reinicia = e => { r = E.azar(Math.floor(r.u() * 1e9)); pts = []; cambio = null; fuera = 0; fa = 0; msg = ''; for (let i = 0; i < 18; i++) sig(e); };
      let bC; const clave = e => [e.p0, e.n, e.z, e.r].join(); let ult = '';
      laboratorio(x, {
        controles: [{ k: 'z', l: 'Límites', v: 1.96, op: [[3, '3σ (clase)'], [1.96, '95 % (parcial)'], [1.6449, '90 %']] }, { k: 'p0', l: 'Fracción mala en control p₀', min: .05, max: .5, st: .01, v: .3, f: v => pc(v, 0) }, { k: 'a', l: 'Aumento cuando cambia', min: .05, max: .4, st: .01, v: .15, f: v => '+' + pc(v, 0) }, { k: 'n', l: 'Tamaño de muestra n', min: 5, max: 60, st: 1, v: 25, f: v => f(v, 0) }, { k: 'r', l: 'Puntos fuera para detener', min: 1, max: 5, st: 1, v: 2, f: v => f(v, 0) }],
        ajusta: e => { if (clave(e) !== ult) { ult = clave(e); reinicia(e); } },
        alto: 290, etiqueta: 'Carta p simulada',
        dibuja: (G, e) => { const M = Math.floor((G.W - 90) / 13), v = pts.slice(-M), k0 = pts.length - v.length, X = esc(0, Math.max(M - 1, 1), 48, G.W - 42), sg = Math.sqrt(e.p0 * (1 - e.p0) / e.n), hi = Math.min(1, e.p0 + e.z * sg), lo = Math.max(0, e.p0 - e.z * sg), T = Math.min(1, Math.max(hi + .1, e.p0 + e.a + .15, ...v.map(q => q.v))), Y = esc(0, T, 250, 16);
          [0, .2, .4, .6, .8, 1].filter(m => m <= T).forEach(m => G.txt(40, Y(m) + 4, pc(m, 0), { a: 'end', k: 't2' }));
          G.rect(48, Y(hi), G.W - 84, Y(lo) - Y(hi), { c: C.l, o: .1 }); for (const [q, t] of [[hi, 'LSC'], [lo, 'LIC']]) { G.seg(48, Y(q), G.W - 36, Y(q), { c: C.l, w: 2 }); G.txt(G.W, Y(q) + 4, t, { a: 'end', b: 1 }); } G.seg(48, Y(e.p0), G.W - 36, Y(e.p0), { c: C.l, d: '5 4' });
          if (cambio != null && cambio >= k0) { const cx = X(cambio - k0) - 6; G.seg(cx, 16, cx, 250, { c: C.n, w: 2, d: '3 3' }); }
          G.linea(v.map((q, i) => [X(i), Y(q.v)]), { w: 1.5 }); v.forEach((q, i) => { G.punto(X(i), Y(q.v), { r: q.o ? 5.5 : 3.5, c: q.o ? C.n : C.p }); if (q.alto) G.txt(X(i), Y(q.v) - 10, 'alto', { b: 1 }); }); G.txt(48, 278, 'Muestra ' + (k0 + 1), { a: 'start', k: 't2' }); G.txt(X(v.length - 1), 278, v.length > 12 ? String(pts.length) : '', { k: 't2' }); },
        nodo: api => { const paso = n => { for (let i = 0; i < n; i++) if (sig(api.est)) break; api.todo(); }; bC = h('button', { type: 'button', onclick: () => { cambio = pts.length; fuera = 0; msg = 'El proceso acaba de cambiar. La carta todavía no lo sabe.'; api.todo(); } }, 'Provocar un cambio'); return h('div', { cls: 'fila', style: 'margin-top:12px' }, h('button', { type: 'button', cls: 'pri', onclick: () => paso(1) }, 'Tomar una muestra'), h('button', { type: 'button', onclick: () => paso(500) }, 'Seguir hasta que se detenga'), bC, h('button', { type: 'button', cls: 'txt', onclick: () => { reinicia(api.est); api.todo(); } }, 'Reiniciar')); },
        lecturas: e => { if (bC) bC.disabled = cambio != null; const sg = Math.sqrt(e.p0 * (1 - e.p0) / e.n); return [['LIC', f(Math.max(0, e.p0 - e.z * sg), 3)], ['LSC', f(e.p0 + e.z * sg, 3)], ['Muestras tomadas', f(pts.length, 0)], ['Puntos fuera acumulados', fuera + ' de ' + e.r], ['Falsas alarmas', f(fa, 0), fa ? 'nc' : '']]; },
        frase: () => msg || (cambio != null ? 'Proceso cambiado, aún sin detectar.' : 'Proceso en control. Toma muestras o provoca un cambio.'),
        extra: (e, api) => { }, pruebas: [['Límites más estrechos', { z: 1.6449, r: 1 }], ['Límites a 3σ', { z: 3, r: 1 }], ['Exigir 4 puntos', { z: 1.96, r: 4 }]] });
    } };

  /* potencia con la regla de las diapositivas: normal si np1 ≥ 5 y n(1−p1) ≥ 5; si no, binomial con límite entero */
  function potP(p0, p1, n, z) { const sg = Math.sqrt(p0 * (1 - p0) / n), hi = p0 + z * sg, lo = p0 - z * sg, s1 = Math.sqrt(p1 * (1 - p1) / n), nor = n * p1 >= 5 && n * (1 - p1) >= 5; const v = p1 >= p0 ? (nor ? 1 - E.Fi((hi - p1) / s1) : 1 - E.binom(E.arriba(n * hi), n, p1)) : (nor ? E.Fi((lo - p1) / s1) : E.binom(E.abajo(n * lo) - 1, n, p1)); return { v: Math.max(0, v), nor, hi, lo, s0: sg, s1 }; }
  g.potP = potP;

  Labs.potencia = { corte: 2, nombre: 'Dos campanas: α, β y potencia', idea: 'La campana azul es el proceso bueno; la naranja, el proceso después del cambio. El límite de control las corta a las dos: a un lado queda la falsa alarma, al otro la detección.',
    montar: x => laboratorio(x, {
      controles: [{ k: 'c', l: 'Nivel de confianza', v: .95, op: [[.9, '90 %'], [.95, '95 %'], [.9973, '99,73 % (3σ)']] }, { k: 'p0', l: 'p₀, proceso en control', min: .1, max: .6, st: .01, v: .4, f: v => f(v, 2) }, { k: 'a', l: 'Corrimiento a', min: -.3, max: .35, st: .01, v: .2, f: v => (v > 0 ? '+' : '') + f(v, 2) }, { k: 'n', l: 'Tamaño de muestra n', min: 10, max: 100, st: 1, v: 25, f: v => f(v, 0) }],
      ajusta: e => { e.p1 = Math.min(.95, Math.max(.03, e.p0 + e.a)); e.z = -E.FiInv((1 - e.c) / 2); e.r = potP(e.p0, e.p1, e.n, e.z); },
      alto: 320, etiqueta: 'Distribución de la fracción muestral antes y después del cambio',
      dibuja: (G, e) => { const X = esc(-.05, 1.05, 10, G.W - 10), y0 = 270, m = Math.min(e.r.s0, e.r.s1), A = 205, a0 = A * m / e.r.s0, a1 = A * m / e.r.s1, sube = e.p1 >= e.p0, L = [-.05, 1.05];
        G.campana(X, y0, a0, e.p0, e.r.s0, ...L, { c: C.p, lleno: .13, w: 0 });
        if (e.a) sube ? G.campana(X, y0, a1, e.p1, e.r.s1, e.r.hi, 1.05, { c: C.n, lleno: .55, w: 0 }) : G.campana(X, y0, a1, e.p1, e.r.s1, -.05, e.r.lo, { c: C.n, lleno: .55, w: 0 });
        G.campana(X, y0, a0, e.p0, e.r.s0, e.r.hi, 1.05, { c: C.p, lleno: 1, w: 0 }); G.campana(X, y0, a0, e.p0, e.r.s0, -.05, e.r.lo, { c: C.p, lleno: 1, w: 0 });
        G.campana(X, y0, a0, e.p0, e.r.s0, ...L, { c: C.p, w: 2.5 }); if (e.a) G.campana(X, y0, a1, e.p1, e.r.s1, ...L, { c: C.n, w: 2.5 });
        for (const [q, t] of [[e.r.lo, 'LIC'], [e.r.hi, 'LSC']]) if (q > -.05 && q < 1.05) { G.seg(X(q), 40, X(q), y0, { c: C.l, w: 2.5 }); G.txt(X(q), 32, t, { b: 1 }); }
        G.ejeX(X, y0, [0, .2, .4, .6, .8, 1], v => f(v, 1)); G.txt(X(.5), 312, 'Fracción no conforme en la muestra', { k: 't2' }); if (Math.abs(e.a) > .04) { G.txt(X(e.p0), y0 - a0 - 8, 'p₀', { b: 1 }); G.txt(X(e.p1) + (sube ? 8 : -8), y0 - a1 - 6, 'p₁', { b: 1, a: sube ? 'start' : 'end' }); } },
      lecturas: e => [['α, falsa alarma', pc(1 - e.c)], e.a ? ['Potencia, detección', pc(e.r.v), 'nc'] : null, e.a ? ['β, no detectar', pc(1 - e.r.v)] : null, ['Z de los límites', f(e.z, 3)]],
      frase: e => !e.a ? 'Sin corrimiento no hay nada que detectar: todo punto fuera es una falsa alarma.' : e.r.nor ? `n·p_1 = ${f(e.n * e.p1, 1)} y n·(1 − p_1) = ${f(e.n * (1 - e.p1), 1)}: ambos son al menos 5, se usa la normal.` : `n·p_1 = ${f(e.n * e.p1, 1)} y n·(1 − p_1) = ${f(e.n * (1 - e.p1), 1)}: alguno es menor que 5, así que la potencia se calcula con binomial.`,
      pruebas: [['Triplica la muestra', { n: 75 }], ['Más confianza, menos potencia', { c: .9973, n: 25 }], ['El proceso mejora', { a: -.25, n: 20 }]] }) };

  Labs.ats = { corte: 2, nombre: 'Cuánto tarda en avisar', idea: 'Detenerse con r puntos fuera es una binomial negativa: hacen falta r/potencia muestras. Con distinta frecuencia de muestreo, lo que se compara es el tiempo.',
    montar: x => laboratorio(x, {
      controles: [{ k: 'a', l: 'Aumento de la fracción mala', min: .05, max: .5, st: .01, v: .3, f: v => '+' + f(v, 2) }, { k: 'n1', l: 'Opción 1: tamaño n', min: 5, max: 60, st: 1, v: 20, f: v => f(v, 0) }, { k: 'r1', l: 'Opción 1: puntos r', min: 1, max: 6, st: 1, v: 3, f: v => f(v, 0) }, { k: 'h1', l: 'Opción 1: cada', min: 5, max: 90, st: 5, v: 45, f: v => f(v, 0) + ' min' }, { k: 'n2', l: 'Opción 2: tamaño n', min: 5, max: 60, st: 1, v: 10, f: v => f(v, 0) }, { k: 'r2', l: 'Opción 2: puntos r', min: 1, max: 6, st: 1, v: 5, f: v => f(v, 0) }, { k: 'h2', l: 'Opción 2: cada', min: 5, max: 90, st: 5, v: 20, f: v => f(v, 0) + ' min' }],
      ajusta: e => { e.p0 = 443 / 1125; e.z = 1.644853627; e.f = (n, r, hh, a) => { const q = potP(e.p0, Math.min(.98, e.p0 + a), n, e.z); return { pot: q.v, nor: q.nor, arl: r / q.v, ats: hh * r / q.v }; }; e.A = e.f(e.n1, e.r1, e.h1, e.a); e.B = e.f(e.n2, e.r2, e.h2, e.a); },
      alto: 290, etiqueta: 'ATS de cada opción según el tamaño del cambio',
      dibuja: (G, e) => { const M = 900, X = esc(.05, .5, 56, G.W - 16), Y = esc(0, M, 244, 14); G.ejeY(Y, 56, G.W - 16, [0, 300, 600, 900], v => f(v, 0)); G.ejeX(X, 244, [.1, .2, .3, .4, .5], v => '+' + f(v, 1)); G.txt(X(.275), 282, 'Aumento de la fracción mala', { k: 't2' });
        for (const [n, r, hh, c, t] of [[e.n1, e.r1, e.h1, C.p, 'Opción 1'], [e.n2, e.r2, e.h2, C.n, 'Opción 2']]) { const p = []; for (let a = .05; a <= .5001; a += .005) { const v = e.f(n, r, hh, a).ats; if (v <= M) p.push([X(a), Y(v)]); } if (p.length > 1) { G.linea(p, { c, w: 2.5 }); } const v = e.f(n, r, hh, e.a).ats; if (v <= M) G.punto(X(e.a), Y(v), { c, r: 6 }); }
        G.seg(X(e.a), 14, X(e.a), 244, { c: C.s, d: '3 4' }); G.txt(G.W - 16, 26, 'minutos hasta detectar', { a: 'end', k: 't2' }); G.sonda(X, 34, 244, .05, .5, a => `+${f(a, 2)} · op. 1: ${f(e.f(e.n1, e.r1, e.h1, a).ats, 0)} min · op. 2: ${f(e.f(e.n2, e.r2, e.h2, a).ats, 0)} min`); },
      barras: e => [{ k: 'Opción 1', v: e.A.ats, t: f(e.A.ats, 1) + ' min' }, { k: 'Opción 2', v: e.B.ats, t: f(e.B.ats, 1) + ' min', c: 'nc' }],
      lecturas: e => [['Potencia, op. 1', pc(e.A.pot)], ['ARL₁, op. 1', f(e.A.arl, 2)], ['Potencia, op. 2', pc(e.B.pot)], ['ARL₁, op. 2', f(e.B.arl, 2)]],
      frase: e => `Con p_0 = 0,394 y 90 % de confianza gana la opción ${e.A.ats <= e.B.ats ? 1 : 2}: avisa ${f(Math.abs(e.A.ats - e.B.ats), 0)} minutos antes.` + (e.A.arl > e.B.arl !== e.A.ats > e.B.ats ? ' Ojo: por ARL habrías elegido la otra.' : ''),
      pruebas: [['2P 2024-30, punto a', { a: .3, n1: 20, r1: 3, h1: 45, n2: 10, r2: 5, h2: 20 }], ['Cuando ARL engaña', { a: .3, n1: 20, r1: 2, h1: 90, n2: 20, r2: 4, h2: 20 }], ['Cambio pequeño', { a: .12 }]] }) };

  Labs.tiempo = { corte: 2, nombre: 'Línea de tiempo de costos', idea: 'Es la pregunta de los dos últimos parciales. Antes del cambio pagas inspección y falsas alarmas; después pagas cada minuto que tardas en darte cuenta.',
    montar: x => laboratorio(x, {
      controles: [{ k: 'dia', l: 'Días completos antes del cambio', min: 1, max: 25, st: 1, v: 14, f: v => f(v, 0) }, { k: 'min', l: 'Hora del cambio', min: 15, max: 690, st: 5, v: 260, f: v => `${7 + Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}` }, { k: 'hh', l: 'Una muestra cada', min: 5, max: 60, st: 5, v: 15, f: v => f(v, 0) + ' min' }, { k: 'n', l: 'Kits por muestra', min: 10, max: 60, st: 1, v: 30, f: v => f(v, 0) }, { k: 'L', l: 'LSC (defectos por kit)', min: 8, max: 9.5, st: .05, v: 8.5, f: v => f(v, 2, 2) }, { k: 'r', l: 'Puntos fuera para detener', min: 1, max: 6, st: 1, v: 4, f: v => f(v, 0) }],
      ajusta: e => { const u0 = 6820 / 897, u1 = u0 * 1.15; e.z = (e.L - u0) / Math.sqrt(u0 / e.n); e.alfa = 2 * (1 - E.Fi(e.z)); e.por = Math.ceil(720 / e.hh - 1e-9) - 1; e.ult = Math.ceil(e.min / e.hh - 1e-9) - 1; e.N = e.dia * e.por + e.ult; e.fa = e.N * e.alfa / e.r; e.pot = 1 - E.pois(E.arriba(e.L * e.n), u1 * e.n); e.arl = e.r / e.pot; e.ats = e.arl * e.hh; e.c = [e.N * e.n * 50, e.fa * 320000, e.ats / 60 * 1.2e6, e.arl * e.n * 50]; e.t = e.c.reduce((a, b) => a + b); },
      alto: 200, etiqueta: 'Línea de tiempo: días en control, cambio y detección',
      dibuja: (G, e) => { const T = e.dia + 1.6, X = esc(0, T, 6, G.W - 6), y = 66, xc = e.dia + e.min / 720, xd = xc + e.ats / 720; G.rect(X(0), y - 16, X(xc) - X(0), 32, { c: C.p, o: .8 }); G.rect(X(xc), y - 16, Math.max(3, X(Math.min(T, xd)) - X(xc)), 32, { c: C.n }); for (let d = 0; d <= e.dia; d++) G.seg(X(d), y - 16, X(d), y + 22, { c: 'var(--bg)', w: 2 });
        G.txt(X(0), 38, 'En control: ' + f(e.N, 0) + ' muestras', { a: 'start', b: 1 }); const der = X(xc) > G.W * .6; G.txt(X(xc), 16, 'Cambio', { a: der ? 'end' : 'start', b: 1 });
        G.txt(6, y + 40, 'día 1', { a: 'start', k: 't2' }); G.txt(X(e.dia + .5), y + 40, 'día ' + (e.dia + 1), { k: 't2' });
        const Z = esc(0, 720, 6, G.W - 6), y2 = 150; G.seg(6, y2, G.W - 6, y2, { c: C.s }); for (let k = 1; k <= e.por; k++) { const m = k * e.hh, b = m < e.min; G.seg(Z(m), y2 - (b ? 9 : 14), Z(m), y2, { c: b ? C.p : C.n, w: 2 }); } G.seg(Z(e.min), y2 - 26, Z(e.min), y2 + 6, { c: C.i, w: 2 }); for (const [m, t, a] of [[0, '7:00', 'start'], [360, '13:00', 'middle'], [720, '19:00', 'end']]) G.txt(Z(m), y2 + 20, t, { k: 't2', a }); G.txt(6, 196, `El día del cambio: ${e.ult} muestras antes`, { a: 'start' }); },
      barras: e => ['Inspección antes', 'Falsas alarmas', 'Operar fuera de control', 'Inspección después'].map((k, i) => ({ k, v: e.c[i], t: pesos(e.c[i]), c: i === 2 ? 'nc' : '' })),
      lecturas: e => [['Costo total esperado', pesos(e.t)], ['Falsas alarmas', f(e.fa, 2)], ['Potencia', pc(e.pot)], ['Tiempo hasta detectar', f(e.ats, 1) + ' min']],
      frase: e => e.c[1] > e.c[2] ? 'Lo más caro son las interrupciones sin razón. Un LSC más alto las baja, a cambio de detectar más tarde.' : 'Lo más caro es tardar en detectar. Un LSC más bajo o muestrear más seguido lo acorta, a cambio de más falsas alarmas o inspección.',
      pruebas: [['2P 2026-10', { dia: 14, min: 260, hh: 15, n: 30, L: 8.5, r: 4 }], ['Sube el LSC a 9', { L: 9 }], ['Muestrea cada hora', { hh: 60 }], ['Detener con 1 punto', { r: 1 }]] }) };
})(globalThis);
