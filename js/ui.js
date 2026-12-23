/* Utilidades: DOM, números en formato colombiano, fórmulas, gráficos SVG y laboratorio genérico. */
(function (g) {
  const NS = 'http://www.w3.org/2000/svg';
  function pon(e, at, hijos) {
    for (const k in at || {}) { const v = at[k]; if (v == null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'cls') e.setAttribute('class', v); else e.setAttribute(k, v === true ? '' : v); }
    for (const x of hijos.flat(9)) if (x != null && x !== false) e.append(x.nodeType ? x : String(x)); return e;
  }
  const h = (t, at, ...c) => pon(document.createElement(t), at, c), s = (t, at, ...c) => pon(document.createElementNS(NS, t), at, c);
  const fm = {};
  const f = (x, d = 2, m = 0) => !isFinite(x) ? '∞' : (fm[d + '_' + m] ||= new Intl.NumberFormat('es-CO', { maximumFractionDigits: d, minimumFractionDigits: m })).format(Math.abs(x) < 10 ** -(d + 1) ? 0 : x).replace('-', '−');
  const pc = (x, d = 2) => f(x * 100, d) + '\u00a0%', pesos = x => (x < -.5 ? '−$' : '$') + f(Math.abs(x), 0);
  /* 1.234,5 · 1234,5 · 1,234.5 · 85% · $1.000 → posibles lecturas del número */
  function lee(txt) {
    let t = String(txt).trim().replace(/\u2212/g, '-').replace(/[\s$]/g, ''), k = 1;
    if (/%$/.test(t)) { t = t.slice(0, -1); k = .01; }
    if (!/^-?[\d.,]*\d[\d.,]*(e-?\d+)?$/i.test(t)) return { v: [], pct: k !== 1 };
    const v = new Set(), pt = t.includes('.'), co = t.includes(',');
    if (pt && co) { const dec = t.lastIndexOf(',') > t.lastIndexOf('.') ? ',' : '.'; v.add(+t.split(dec === ',' ? '.' : ',').join('').replace(',', '.')); }
    else if (pt || co) { const c = pt ? '.' : ','; if (t.split(c).length === 2) v.add(+t.replace(',', '.')); if (/^-?\d{1,3}([.,]\d{3})+$/.test(t)) v.add(+t.split(c).join('')); }
    else v.add(+t);
    return { v: [...v].filter(x => !isNaN(x)).map(x => x * k), pct: k !== 1 };
  }
  /* mini notación: [[a|b]] fracción, x_{i} subíndice, x^{2} superíndice */
  function mate(txt) {
    const out = []; let r = String(txt).replace(/(\d) %/g, '$1\u00a0%');
    while (r) {
      const m = r.match(/\[\[(.*?)\|(.*?)\]\]|_\{(.*?)\}|_([\p{L}\d])|\^\{(.*?)\}/u);
      if (!m) { out.push(r); break; }
      if (m.index) out.push(r.slice(0, m.index));
      if (m[1] != null) out.push(h('span', { cls: 'q' }, h('span', {}, mate(m[1])), h('span', {}, mate(m[2]))));
      else if (m[5] != null) out.push(h('sup', {}, m[5])); else out.push(h('sub', {}, m[3] ?? m[4]));
      r = r.slice(m.index + m[0].length);
    }
    return out;
  }
  const esc = (a, b, c, d) => { const e = x => c + (x - a) / (b - a) * (d - c); e.inv = y => a + (y - c) / (d - c) * (b - a); return e; };
  const PX = { t2: 't2', tb: 'tb' };
  /* lienzo que se redibuja al ancho real: el texto no se encoge en el celular */
  function lienzo(alto, dibujar, etiqueta) {
    const svg = s('svg', { role: 'img', 'aria-label': etiqueta || 'Gráfico' }); let W = 0;
    const G = {
      svg, get W() { return W; }, H: 0,
      add: e => (svg.append(e), e),
      seg: (x1, y1, x2, y2, o = {}) => G.add(s('line', { x1, y1, x2, y2, stroke: o.c || 'var(--line)', 'stroke-width': o.w || 1, 'stroke-dasharray': o.d, 'stroke-linecap': o.cap })),
      linea: (p, o = {}) => G.add(s('path', { d: 'M' + p.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join('L'), fill: 'none', stroke: o.c || 'var(--proc)', 'stroke-width': o.w || 2, 'stroke-dasharray': o.d, 'stroke-linejoin': 'round' })),
      area: (p, y0, o = {}) => p.length > 1 && G.add(s('path', { d: 'M' + p[0][0].toFixed(1) + ',' + y0 + 'L' + p.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join('L') + 'L' + p[p.length - 1][0].toFixed(1) + ',' + y0 + 'Z', fill: o.c || 'var(--proc)', 'fill-opacity': o.o ?? 1 })),
      txt: (x, y, t, o = {}) => G.add(s('text', { x: x.toFixed(1), y: y.toFixed(1), 'text-anchor': o.a || 'middle', cls: [o.k && PX[o.k], o.b && 'tb'].filter(Boolean).join(' ') || null, style: o.c ? 'fill:' + o.c : null }, t)),
      rect: (x, y, w, hh, o = {}) => G.add(s('rect', { x, y, width: Math.max(0, w), height: Math.max(0, hh), fill: o.c || 'var(--proc)', 'fill-opacity': o.o, rx: o.r, stroke: o.s, 'stroke-width': o.sw })),
      punto: (x, y, o = {}) => G.add(s('circle', { cx: x, cy: y, r: o.r || 4, fill: o.c || 'var(--proc)', stroke: o.s || 'var(--bg)', 'stroke-width': o.sw ?? 1.5 })),
      flecha: (x1, y, x2, o = {}) => { const c = o.c || 'var(--ink)', d = Math.sign(x2 - x1) || 1; G.seg(x1, y, x2, y, { c, w: 1.5 }); for (const [x, k] of [[x1, 1], [x2, -1]]) G.add(s('path', { d: `M${x},${y}l${k * d * 7},-4v8z`, fill: c })); },
      ejeX: (e, y, marcas, fmt) => { G.seg(e(marcas[0]), y, e(marcas[marcas.length - 1]), y, { c: 'var(--sub)' }); marcas.forEach(m => { G.seg(e(m), y, e(m), y + 4, { c: 'var(--sub)' }); G.txt(e(m), y + 18, fmt(m), { k: 't2' }); }); },
      ejeY: (e, x0, x1, marcas, fmt) => marcas.forEach(m => { G.seg(x0, e(m), x1, e(m)); G.txt(x0 - 8, e(m) + 4, fmt(m), { a: 'end', k: 't2' }); }),
      campana: (e, y0, alt, mu, sg, a, b, o = {}) => { const p = [], N = 120; for (let i = 0; i <= N; i++) { const x = a + (b - a) * i / N; p.push([e(x), y0 - alt * Math.exp(-(((x - mu) / sg) ** 2) / 2)]); } if (o.lleno != null) G.area(p, y0, { c: o.c, o: o.lleno }); if (o.w !== 0) G.linea(p, { c: o.c, w: o.w || 2, d: o.d }); },
      /* al pasar el cursor o tocar: línea guía con el valor */
      sonda: (e, y0, y1, a, b, dice) => {
        const gr = s('g', { style: 'display:none;pointer-events:none' }), l = s('line', { y1: y0, y2: y1, stroke: 'var(--ink)', 'stroke-width': 1 }), fo = s('rect', { height: 24, rx: 4, fill: 'var(--ink)' }), t = s('text', { y: y0 + 16.5, 'text-anchor': 'middle', style: 'fill:var(--bg)' });
        if (svg.closest('.campo')) { t.style.fill = '#0f37a8'; } gr.append(l, fo, t);
        const z = s('rect', { x: e(a), y: y0, width: e(b) - e(a), height: y1 - y0, fill: 'transparent', style: 'touch-action:pan-y' });
        const mv = ev => { const px = Math.min(e(b), Math.max(e(a), ev.clientX - svg.getBoundingClientRect().left)); t.textContent = dice(e.inv(px)); gr.style.display = ''; l.setAttribute('x1', px); l.setAttribute('x2', px); const w = t.getComputedTextLength() + 16, cx = Math.min(W - w / 2, Math.max(w / 2, px)); t.setAttribute('x', cx); fo.setAttribute('x', cx - w / 2); fo.setAttribute('y', y0); fo.setAttribute('width', w); };
        z.addEventListener('pointermove', mv); z.addEventListener('pointerdown', mv); z.addEventListener('pointerleave', () => { gr.style.display = 'none'; }); svg.append(z, gr);
      }
    };
    const pinta = () => { if (!W) return; svg.replaceChildren(); G.H = typeof alto === 'function' ? alto(W) : alto; svg.setAttribute('height', G.H); svg.style.height = G.H + 'px'; dibujar(G); };
    const ro = new ResizeObserver(() => { const w = Math.floor(svg.getBoundingClientRect().width); if (w && w !== W) { W = w; pinta(); } }); ro.observe(svg);
    return { svg, pinta };
  }
  let nid = 0;
  function control(c, est, cambia) {
    const id = 'c' + (++nid);
    if (c.op) { const bs = c.op.map(([v, l]) => h('button', { type: 'button', 'aria-pressed': String(est[c.k] === v), onclick: () => { est[c.k] = v; cambia(); } }, l)); const e = h('fieldset', { cls: 'todo' }, h('legend', {}, c.l), h('div', { cls: 'seg' }, bs)); e._pon = () => bs.forEach((b, i) => b.setAttribute('aria-pressed', String(est[c.k] === c.op[i][0]))); return e; }
    const o = h('output', { for: id }), r = h('input', { type: 'range', id, min: c.min, max: c.max, step: c.st, oninput: () => { est[c.k] = +r.value; cambia(); } });
    const e = h('label', { for: id }, h('span', {}, c.l, o), r);
    e._pon = () => { r.value = est[c.k]; r.style.setProperty('--v', 100 * (est[c.k] - c.min) / (c.max - c.min) + '%'); o.textContent = (c.f || (x => f(x, 3)))(est[c.k]); }; return e;
  }
  const lecturas = (dl, l) => dl.replaceChildren(...l.filter(Boolean).map(([k, v, c]) => h('div', { cls: c }, h('dt', {}, k), h('dd', {}, v))));
  const barras = (host, l) => { const m = Math.max(...l.map(x => x.v), 1e-9); host.replaceChildren(...l.flatMap(x => [h('span', {}, x.k), h('div', {}, h('i', { cls: x.c, style: `width:calc((100% - 100px) * ${Math.max(0, x.v / m).toFixed(4)})` }), h('b', {}, x.t))])); };
  /* laboratorio genérico: controles + gráfico + lecturas + frase + pruebas sugeridas */
  function laboratorio(host, d) {
    const est = {}; d.controles.forEach(c => { est[c.k] = c.v; }); Object.assign(est, d.estado);
    const dl = h('dl', { cls: 'lect' }), fr = h('p', { cls: 'frase', 'aria-live': 'polite' }), ded = h('ol', { cls: 'deduce mate' }), bar = h('div', { cls: 'barra' });
    const L = d.dibuja && lienzo(typeof d.alto === 'function' ? W => d.alto(W, est) : d.alto || 280, G => d.dibuja(G, est), d.etiqueta);
    const cs = d.controles.map(c => [c, control(c, est, todo)]);
    function todo() {
      if (d.ajusta) d.ajusta(est);
      cs.forEach(([c, e]) => { e._pon(); if (c.si) e.style.display = c.si(est) ? '' : 'none'; });
      if (L) L.pinta(); if (d.lecturas) lecturas(dl, d.lecturas(est));
      if (d.frase) fr.replaceChildren(...mate(d.frase(est))); if (d.deduce) ded.replaceChildren(...d.deduce(est).map(x => h('li', {}, mate(x))));
      if (d.barras) barras(bar, d.barras(est)); if (d.extra) d.extra(est, api);
    }
    const api = { est, todo, L };
    host.append(h('div', { cls: 'labc' }, h('div', { cls: 'mandos' }, h('div', { cls: 'ctl' }, cs.map(x => x[1])),
      d.pruebas && h('div', { cls: 'prueba' }, h('b', {}, 'Prueba esto'), h('div', { cls: 'seg' }, d.pruebas.map(([t, set]) => h('button', { type: 'button', onclick: () => { Object.assign(est, set); todo(); } }, t))))),
      h('div', { cls: 'graf' + (d.nodo ? ' libre' : '') }, L && L.svg, d.nodo && d.nodo(api)), h('div', { cls: 'resto' }, d.barras && bar, d.lecturas && dl, d.frase && fr, d.deduce && ded)));
    todo(); return api;
  }
  g.UI = { h, s, f, pc, pesos, lee, mate, esc, lienzo, control, lecturas, barras, laboratorio };
})(globalThis);
