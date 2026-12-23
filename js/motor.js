/* Ejercicio por pasos: comprueba, diagnostica contra errores típicos y da ayuda escalonada. */
(function (g) {
  const tol = p => p.tol ?? Math.max(Math.abs(p.ok) * .005, p.unidad === '%' ? Math.min(.0006, Math.abs(p.ok) * .02) : 0, 1e-9);
  const cerca = (a, b, t) => Math.abs(a - b) <= t;
  /* un error típico que casi coincide con la respuesta no sirve para diagnosticar */
  const errores = p => (p.errores || []).filter(e => isFinite(e.v) && !cerca(e.v, p.ok, tol(p) * 2.2));
  function evalua(p, leido) {
    const c = leido.v.slice(); if (p.unidad === '%' && !leido.pct) c.push(...leido.v.map(x => x / 100));
    if (!c.length) return { tipo: 'vacio' };
    if (c.some(x => cerca(x, p.ok, tol(p)))) return { tipo: 'bien' };
    const T = e => Math.max(Math.abs(e.v) * .004, Math.min(tol(p), Math.abs(e.v - p.ok) / 3));
    const m = errores(p).map(e => ({ e, d: Math.min(...c.map(x => Math.abs(x - e.v) / T(e))) })).filter(x => x.d <= 1).sort((a, b) => a.d - b.d)[0];
    if (m) return { tipo: 'conocido', m: m.e.m };
    if (p.ok && c.some(x => cerca(x, -p.ok, tol(p)))) return { tipo: 'conocido', m: 'El número es correcto, pero el signo no.' };
    if (c.some(x => cerca(x, p.ok, Math.max(tol(p) * 4, Math.abs(p.ok) * .02)))) return { tipo: 'redondeo' };
    if (p.unidad === '%' && c.some(x => cerca(x, 1 - p.ok, tol(p)))) return { tipo: 'conocido', m: 'Ese es el complemento: 1 menos lo que se pide.' };
    return { tipo: 'nose', mayor: Math.min(...c.map(x => x - p.ok)) > 0 ? true : Math.max(...c.map(x => x - p.ok)) < 0 ? false : null };
  }
  function muestra(p) { const { f, pc, pesos } = g.UI, x = p.ok; if (p.tipo === 'opcion') return p.opciones.find(o => o.ok).x; if (p.unidad === '%') return pc(x, x < .1 ? 3 : 2); if (p.unidad === '$') return pesos(x); const d = Math.abs(x) >= 1000 ? 2 : Math.abs(x) >= 10 ? 3 : Math.abs(x) >= .1 ? 4 : 6; return f(x, d) + (p.unidad ? ' ' + p.unidad : ''); }
  function montar(host, { pasos, tema, previos = {}, alPaso, alFin, base = 'p', archivo }) {
    const { h, mate, lee } = g.UI, ol = h('ol', { cls: 'pasos' }); host.append(ol); let i = 0, limpio = true;
    const hecho = (p, como) => h('li', { cls: 'paso hecho' }, h('span', { cls: 'preg' }, p.pregunta), h('span', {}, h('span', { cls: 'res' }, muestra(p)), h('span', { cls: 'sello' }, como === 'solo' ? '  · sin ayuda' : como === 'vista' ? (archivo ? '  · respuesta vista' : '  · solución vista') : '  · con ayuda')), h('details', {}, h('summary', {}, archivo ? 'Ver de dónde sale' : 'Ver cómo se resuelve'), p.formula && h('p', { cls: 'mate' }, mate(p.formula)), h('p', { cls: 'mate' }, mate(p.solucion))));
    function sigue(foco) {
      if (i >= pasos.length) { alFin && alFin(limpio); return; }
      const p = pasos[i]; if (previos[p.id]) { if (previos[p.id] !== 'solo') limpio = false; ol.append(hecho(p, previos[p.id])); i++; return sigue(foco); }
      let como = 'solo', nivel = 0, fallos = 0; const li = h('li', { cls: 'paso act' }), dice = h('div', { 'aria-live': 'polite' }), ay = h('div', { cls: 'ayuda' }), id = base + '-' + p.id;
      const di = (cls, t, m) => dice.replaceChildren(h('div', { cls: 'dice ' + cls }, h('b', {}, t), m && h('span', {}, mate(m))));
      const acaba = () => { if (como !== 'solo') limpio = false; alPaso && alPaso(p, como); };
      const avanza = () => { li.replaceWith(hecho(p, como)); i++; sigue(true); };
      const bien = m => { acaba(); di('bien', como === 'vista' ? (archivo ? 'Respuesta' : 'Solución') : 'Correcto', m || p.solucion); const b = h('button', { type: 'button', cls: 'pri', onclick: avanza }, i + 1 < pasos.length ? 'Siguiente' : 'Terminar'); pie.replaceChildren(b); if (p.tipo === 'opcion') ent.children[p.opciones.findIndex(o => o.ok)].classList.add('ok'); ent.querySelectorAll('input,button').forEach(x => { x.disabled = true; }); b.focus(); };
      const mal = (t, m, conocido) => { fallos++; if (como === 'solo') como = 'ayuda'; di('mal', t, m); if (conocido) g.Avance.error(tema, m); };
      let ent;
      if (p.tipo === 'opcion') ent = h('div', { cls: 'ops', role: 'group', 'aria-label': 'Opciones' }, p.opciones.map(o => { const b = h('button', { type: 'button', onclick: () => { if (o.ok) bien(o.m && o.m.length > 12 ? o.m : p.solucion); else { b.disabled = true; mal('No es esa', o.m, true); } } }, mate(o.x)); return b; }));
      else {
        const inp = h('input', { type: 'text', id, inputmode: 'text', autocomplete: 'off', placeholder: 'Tu respuesta', 'aria-label': p.pregunta });
        const rev = () => { const r = evalua(p, lee(inp.value)); if (r.tipo === 'vacio') return di('', 'Escribe un número', 'Puedes usar coma o punto decimal' + (p.unidad === '%' ? ', y el porcentaje como 12,5 o como 0,125.' : '.')); if (r.tipo === 'bien') return bien(); if (r.tipo === 'conocido') return mal('Ya sé qué pasó', r.m, true); if (r.tipo === 'redondeo') return mal('Muy cerca', 'Parece un redondeo intermedio. Guarda todos los decimales y redondea solo al final.'); mal('Todavía no', (r.mayor === true ? 'Tu número es mayor que la respuesta. ' : r.mayor === false ? 'Tu número es menor que la respuesta. ' : '') + (archivo ? 'Revisa tu Excel o abre la respuesta.' : fallos ? 'Abre la fórmula y compara término por término.' : 'No coincide con un error conocido; prueba con la pista.')); };
        ent = h('form', { cls: 'resp', onsubmit: e => { e.preventDefault(); rev(); } }, inp, p.unidad && h('span', { cls: 'u' }, p.unidad === '$' ? 'pesos' : p.unidad), h('button', { cls: 'pri' }, 'Comprobar'));
      }
      const esc = [p.pista && ['Pista', p.pista], p.formula && ['Fórmula', p.formula], ['Solución', p.solucion]].filter(Boolean), nom = { Pista: 'Dame una pista', Fórmula: 'Ver la fórmula', Solución: archivo ? 'Ver la respuesta' : 'Ver la solución' };
      const bA = h('button', { type: 'button', cls: 'txt', onclick: () => { const [t, x] = esc[nivel++]; if (t === 'Solución') { como = 'vista'; return bien(p.tipo === 'opcion' ? p.solucion : muestra(p) + '. ' + x); } como = 'ayuda'; ay.append(h('div', {}, h('b', {}, t), h('span', { cls: 'mate' }, mate(x)))); bA.textContent = nom[esc[nivel][0]]; } }, nom[esc[0][0]]);
      const pie = h('div', { cls: 'fila' }, bA); li.append(h('span', { cls: 'preg' }, p.pregunta), ent, ay, dice, pie); ol.append(li);
      if (foco) { li.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); li.querySelector('input,button')?.focus({ preventScroll: true }); }
    }
    sigue(false);
  }
  g.Motor = { montar, evalua, errores, tol, muestra };
})(globalThis);
