(function (g) {
  const { h, f } = g.UI, { Labs, TEMAS, NIVELES, Avance, Parciales, Conceptos, Motor, E } = g, V = document.getElementById('vista');
  const CORTE = {
    1: { t: '¿El proceso es capaz?', p: 'Capacidad, reprocesos y costos de la calidad. El parcial es una cadena de producción que termina en «¿cuántos kits salen?».', labs: ['capacidad', 'despejes', 'reproceso', 'cadena', 'taguchi', 'costos'], nota: ['Cuidado con las palabras', '«Margen de error de 5» es la discrepancia: VN ± 5. «Tolerancia de 10» es el ancho completo: también VN ± 5.'] },
    2: { t: '¿El proceso cambió?', p: 'Cartas de control, potencia y tiempo de detección. El parcial pregunta cuánto cuesta vigilar y cuánto cuesta tardar en darse cuenta.', labs: ['selector', 'carta', 'potencia', 'ats', 'tiempo'], nota: ['En clase 3σ, en el parcial Z', 'Las hojas de fórmulas usan 3σ. En el parcial la carta de Fase I usa la Z del nivel de confianza: 1,96 al 95 %. Y si una carta ya trae su LSC, su Z se despeja de ahí.'] },
    3: { t: '¿Acepto este lote?', p: 'Planes de muestreo por atributos. El final encadena varios planes y pregunta cuántos productos buenos llegan al cliente.', labs: ['coc', 'mil', 'rbc', 'csp', 'ensamble'], nota: ['El CSP-3 del libro no es el del examen', 'En el libro, después de una no conforme se revisan 4 unidades consecutivas y luego k fracciones. En el examen las reglas las pone el enunciado: arma la matriz con el texto.'] }
  };
  const hecho = (t, n) => Avance.P.ej[t + '-' + (n + 1)];
  const deCorte = c => { const t = TEMAS.filter(x => x.corte === c); return [t.reduce((s, x) => s + [0, 1, 2, 3].filter(n => hecho(x.id, n)).length, 0), t.length * 4]; };
  const barra = (a, b) => h('div', { cls: 'avance', role: 'img', 'aria-label': `${a} de ${b}` }, h('i', { style: `width:${100 * a / b}%` }));
  const niveles = t => h('div', { cls: 'niv' }, NIVELES.map((n, i) => { const e = hecho(t.id, i); return h('a', { cls: 'bot' + (e ? ' ya' : ''), href: `#ej-${t.id}-${i + 1}`, 'aria-label': `${t.nombre}, ${n}${e ? ', resuelto' : ''}` }, n + (e ? ' ✓' : '')); }));
  const temas = c => TEMAS.filter(t => t.corte === c).map(t => h('div', { cls: 'tema' }, h('div', {}, h('b', {}, t.nombre), h('p', {}, t.dice)), niveles(t)));
  const veces = n => n === 1 ? '1\u00a0vez' : n + '\u00a0veces', mate = x => g.UI.mate(x);
  /* un tema por repasar, con el motivo y a dónde ir */
  const repasar = x => h('li', {}, h('h3', {}, x.t.nombre), h('ul', {},
      x.err.length ? h('li', { cls: 'mate', style: 'line-height:1.5' }, x.err[0].n > 1 ? `Error que se repite, ${veces(x.err[0].n)}: ` : 'Error: ', ...mate(x.err[0].m)) : null,
      x.ayudas ? h('li', {}, x.ayudas === 1 ? 'Un paso necesitó ayuda o quedó mal en un examen.' : `${x.ayudas} pasos necesitaron ayuda o quedaron mal en un examen.`) : null,
      x.con ? h('li', {}, x.con === 1 ? 'Un nivel lo resolviste solo con ayuda.' : `${x.con} niveles los resolviste solo con ayuda.`) : null,
      x.dom ? h('li', {}, 'Después resolviste uno difícil sin ayuda: vas mejorando.') : null),
    h('div', { cls: 'fila' }, h('a', { cls: 'bot', href: '#lab-' + x.t.lab }, 'Ver el laboratorio'), h('a', { cls: 'bot pri', href: `#ej-${x.t.id}-${x.nivel}` }, 'Practicar: ' + NIVELES[x.nivel - 1].toLowerCase())));
  function avance() {
    const L = TEMAS.flatMap(t => [1, 2, 3, 4].map(n => Avance.P.ej[t.id + '-' + n])).filter(e => e?.n), solo = L.filter(e => e.solo).length, R = Avance.repaso(TEMAS).slice(0, 3);
    const E1 = Object.values(Avance.P.err).filter(x => x.n > 1).sort((a, b) => b.n - a.n), donde = [...TEMAS.map(t => [t.id, t.nombre]), ['parcial', 'En parciales']].map(([id, nom]) => [nom, E1.filter(e => e.tema === id)]).filter(x => x[1].length).sort((a, b) => b[1][0].n - a[1][0].n);
    const PA = Parciales.LISTA.map(p => ({ p, n: Parciales.hechos(p.id), s: Object.values(Avance.parcial(p.id).p).filter(x => x === 'solo').length, x: Avance.examen(p.id) })).filter(x => x.n || x.x);
    V.append(...[h('section', { cls: 'band campo' }, h('div', { cls: 'pila' }, h('h1', { tabindex: -1 }, 'Mi avance'), h('div', { cls: 'hilo' }, h('b', {}, `${L.length} de ${TEMAS.length * 4}`), h('span', {}, `ejercicios resueltos, ${solo} sin ayuda`)), h('p', {}, Avance.nube ? 'Se guarda en tu cuenta.' : 'Se guarda en este navegador.'))),
      h('section', { cls: 'band' }, h('div', { cls: 'pila' }, h('h2', {}, 'Qué repasar primero'), R.length ? h('ol', { cls: 'repaso' }, R.map(repasar)) : h('div', { cls: 'pila' }, h('p', {}, L.length || PA.length ? 'No hay tropiezos por ahora. Sigue con un nivel que no hayas intentado.' : 'Todavía no hay datos. Empieza por un ejercicio corto y esta lista se arma sola.'), h('div', {}, (() => { const s = TEMAS.flatMap(t => [1, 2, 3, 4].map(n => [t, n])).find(([t, n]) => !hecho(t.id, n - 1)); return s ? h('a', { cls: 'bot pri', href: `#ej-${s[0].id}-${s[1]}` }, `${s[0].nombre}: ${NIVELES[s[1] - 1].toLowerCase()}`) : h('a', { cls: 'bot pri', href: '#parciales' }, 'Hacer un parcial'); })())))),
      h('section', { cls: 'band' }, h('div', { cls: 'pila', style: 'gap:36px' }, h('h2', {}, 'Por tema'), [1, 2, 3].map(c => { const [a, b] = deCorte(c); return h('div', {}, h('h3', {}, `Corte ${c}: ${a} de ${b}`), h('div', { style: 'max-width:420px;margin:10px 0 14px' }, barra(a, b)), TEMAS.filter(t => t.corte === c).map(t => h('div', { cls: 'tema' }, h('b', {}, t.nombre), h('div', { cls: 'niv estado' }, NIVELES.map((n, i) => { const e = hecho(t.id, i), s = !e ? 'Falta' : e.solo ? 'Sin ayuda' : 'Con ayuda'; return h('a', { cls: 'bot' + (!e ? '' : e.solo ? ' ya solo' : ' ya'), href: `#ej-${t.id}-${i + 1}`, 'aria-label': `${t.nombre}, ${n}: ${s}` }, h('span', {}, n), h('span', { cls: 'sello' }, s)); }))))); }))),
      donde.length ? h('section', { cls: 'band' }, h('div', { cls: 'pila', style: 'gap:22px' }, h('h2', {}, 'Errores que se repiten'), donde.map(([nom, es]) => h('div', { cls: 'pila', style: 'gap:6px' }, h('h3', {}, nom), h('ul', {}, es.slice(0, 5).map(e => h('li', { cls: 'mate', style: 'line-height:1.5' }, ...mate(e.m), h('span', { cls: 'meta' }, ' ' + veces(e.n) + '.')))))))) : null,
      h('section', { cls: 'band' }, h('div', { cls: 'pila' }, h('h2', {}, 'Parciales'), PA.length ? h('div', {}, PA.map(({ p, n, s, x }) => h('div', { cls: 'tema' }, h('div', { cls: 'pila', style: 'gap:4px' }, h('b', {}, `${{ 1: 'Primer parcial', 2: 'Segundo parcial', 3: 'Examen final' }[p.corte]} ${p.semestre}`), n ? h('p', {}, `${p.archivo ? 'Resultados' : 'Paso a paso'}: ${n} de ${p.pasos}, ${s} sin ayuda.`) : null, x ? h('p', {}, Parciales.enCurso(p.id) ? 'Examen en curso.' : x.h.length ? 'Modo examen: ' + x.h.map(k => `${k.b} de ${k.n}`).join('; ') + '.' : 'Examen sin entregar.') : null), h('a', { cls: 'bot', style: 'justify-self:start', href: (n && n < p.pasos || !x ? '#parcial-' : '#examen-') + p.id }, 'Abrir')))) : h('p', {}, 'No has empezado ninguno.'), PA.length ? null : h('div', {}, h('a', { cls: 'bot', href: '#parciales' }, 'Ver los parciales'))))].filter(Boolean));
  }

  function inicio() {
    const host = h('div'); V.append(h('section', { cls: 'band campo inicio' }, host)); g.Inicio(host);
    V.append(h('section', { cls: 'band' }, h('div', { cls: 'tres' }, [1, 2, 3].map(c => { const [a, b] = deCorte(c), P = Parciales.LISTA.filter(p => p.corte === c && !p.archivo); return h('div', { cls: 'pila' }, h('h2', {}, 'Corte ' + c), h('p', {}, CORTE[c].p), h('div', { cls: 'pila', style: 'gap:6px' }, barra(a, b), h('span', { cls: 'meta' }, `${a} de ${b} ejercicios resueltos`)), h('ul', {}, CORTE[c].labs.map(l => h('li', {}, h('a', { href: '#lab-' + l }, Labs[l].nombre)))), h('div', { cls: 'fila' }, h('a', { cls: 'bot', href: '#practica-' + c }, 'Practicar'), h('a', { cls: 'bot', href: '#conceptos-' + c }, 'Conceptos'), P.map(p => h('a', { cls: 'bot', href: '#parcial-' + p.id }, 'Parcial ' + p.semestre)))); }))));
    const R = Avance.repaso(TEMAS); V.append(h('section', { cls: 'band campo' }, h('div', { cls: 'pila' }, h('h2', {}, R.length ? 'Qué repasar primero' : 'Mi avance'), R.length ? h('ol', { cls: 'repaso' }, repasar(R[0])) : h('p', {}, 'Cuando resuelvas ejercicios o parciales, aquí verás qué repasar primero.'), h('div', {}, h('a', { cls: 'bot', href: '#avance' }, 'Ver mi avance')))));
  }
  function corte(c) {
    const C = CORTE[c];
    V.append(h('section', { cls: 'band campo' }, h('div', { cls: 'pila' }, h('h1', { tabindex: -1 }, C.t), h('p', {}, C.p), h('ul', { cls: 'indice' }, C.labs.map(l => h('li', {}, h('a', { cls: 'bot', href: '#lab-' + l }, Labs[l].nombre)))), h('p', {}, h('a', { href: '#conceptos-' + c }, 'Conceptos y fórmulas de este corte')))));
    const b = h('div'); V.append(h('section', { cls: 'band', style: 'padding-top:0' }, b));
    C.labs.forEach((l, i) => { const host = h('div'); const s = h('section', { cls: 'lab', id: 'v-' + l, style: i ? null : 'border-top:0' }, h('header', {}, h('h2', { tabindex: -1 }, Labs[l].nombre), h('p', {}, Labs[l].idea)), host); b.append(s); Labs[l].montar(host); if (i === (c === 1 ? 1 : c === 2 ? 1 : 3)) b.append(h('div', { cls: 'dato', style: 'margin-bottom:36px' }, h('b', {}, C.nota[0]), h('p', {}, C.nota[1]))); });
    V.append(h('section', { cls: 'band campo' }, h('div', { cls: 'pila' }, h('h2', {}, 'Ahora con números'), h('div', {}, temas(c)), h('div', { cls: 'fila' }, Parciales.LISTA.filter(p => p.corte === c && !p.archivo).map(p => h('a', { cls: 'bot pri', href: '#parcial-' + p.id }, 'Resolver el parcial ' + p.semestre))))));
  }
  function practica(c) {
    V.append(h('section', { cls: 'band campo' }, h('div', { cls: 'pila' }, h('h1', { tabindex: -1 }, 'Practicar'), h('p', {}, 'Cada tema sube en cuatro niveles: el concepto, un cálculo, varios encadenados y uno tipo parcial, con las pistas indirectas de la profesora. Los números cambian en cada intento.'), h('div', {}, h('a', { cls: 'bot', href: '#avance' }, 'Ver mi avance')))));
    V.append(h('section', { cls: 'band' }, h('div', { cls: 'pila', style: 'gap:44px' }, [1, 2, 3].map(k => h('div', { id: 'pr-' + k }, h('h2', { style: 'margin-bottom:14px', tabindex: -1 }, 'Corte ' + k), temas(k))))));
  }
  /* el intento en curso sobrevive a una recarga */
  const KI = 'calidad-intento-v1'; let I = {}; try { I = JSON.parse(localStorage.getItem(KI) || '{}'); } catch (e) { /* sin almacenamiento */ }
  const guardaI = () => { try { localStorage.setItem(KI, JSON.stringify(I)); } catch (e) { /* lleno o bloqueado */ } };
  function ejercicio(id, n) {
    const t = TEMAS.find(x => x.id === id), k = id + '-' + n; if (!t || !NIVELES[n - 1]) return practica();
    const it = I[k] ||= { s: Math.floor(Math.random() * 1e9), p: {} }; guardaI(); const ej = t.gen[n - 1](E.azar(it.s)); ej.pasos.forEach((p, i) => { p.id = 's' + i; });
    const otro = () => { delete I[k]; ruta(); }, zona = h('div'), fin = h('div', { cls: 'pila', 'aria-live': 'polite' }), lab = h('div', { style: 'padding-top:16px' });
    V.append(h('section', { cls: 'band campo' }, h('div', { cls: 'pila' }, h('p', {}, h('a', { href: '#practica-' + t.corte }, 'Corte ' + t.corte)), h('h1', { tabindex: -1 }, t.nombre), h('div', { cls: 'niv' }, NIVELES.map((x, i) => h('a', { cls: 'bot' + (i === n - 1 ? ' pri' : ''), 'aria-current': i === n - 1 ? 'page' : null, href: `#ej-${id}-${i + 1}` }, x))))),
      h('section', { cls: 'band' }, h('div', { cls: 'pila ejer', style: 'gap:22px' }, ej.texto.length ? h('div', { cls: 'pila', style: 'font-size:18px' }, ej.texto.map(x => h('p', {}, x))) : null, ej.tabla && Parciales.tabla(ej.tabla), zona, fin, h('details', { ontoggle: e => { if (e.target.open && e.target === e.currentTarget && !lab.childNodes.length) Labs[t.lab].montar(lab); } }, h('summary', {}, 'Abrir el laboratorio de este tema'), lab))));
    let ya = Object.keys(it.p).length >= ej.pasos.length;
    Motor.montar(zona, { pasos: ej.pasos, tema: id, previos: { ...it.p }, base: k, alPaso: (p, como) => { it.p[p.id] = como; guardaI(); if (como !== 'solo') Avance.ayuda(id); }, alFin: limpio => {
      if (!ya) { ya = true; Avance.ejercicio(k, limpio); } const sig = n < 4 ? n + 1 : 0, i = TEMAS.indexOf(t), prox = TEMAS[i + 1];
      const b = h('button', { type: 'button', cls: limpio ? null : 'pri', onclick: otro }, n === 1 ? 'Otras preguntas' : 'Otro con números nuevos');
      fin.replaceChildren(h('div', { cls: 'dice bien' }, h('b', {}, limpio ? 'Resuelto sin ayuda' : 'Resuelto con ayuda'), h('span', {}, limpio ? (sig ? 'Puedes subir de nivel.' : 'Dominas este tema. Pruébalo en un parcial.') : 'Haz uno más con números nuevos antes de subir.')), h('div', { cls: 'fila' }, b, sig ? h('a', { cls: 'bot' + (limpio ? ' pri' : ''), href: `#ej-${id}-${sig}` }, 'Subir a ' + NIVELES[sig - 1].toLowerCase()) : prox ? h('a', { cls: 'bot' + (limpio ? ' pri' : ''), href: `#ej-${prox.id}-1` }, 'Siguiente tema: ' + prox.nombre) : h('a', { cls: 'bot pri', href: '#parciales' }, 'Ir a los parciales')));
      if (document.activeElement === document.body) b.focus({ preventScroll: true });
    } });
  }
  const nota = id => { const u = Avance.examen(id)?.h.at(-1); return u ? h('p', { cls: 'meta' }, `Último examen: ${u.b} de ${u.n}`) : null; };
  function parciales() {
    const fila = p => { const n = Parciales.hechos(p.id), T = p.pasos, hoy = Parciales.enCurso(p.id);
      return h('div', { cls: 'tema', style: 'padding:22px 0' }, h('div', { cls: 'pila', style: 'gap:6px' }, h('h3', {}, p.semestre), h('p', {}, p.dice), p.raro ? h('p', { cls: 'raro' }, h('b', {}, 'Ya no suele salir: '), p.raro + '.') : null, n ? h('div', { style: 'max-width:320px' }, barra(n, T)) : null, nota(p.id)),
        h('div', { cls: 'fila' }, h('a', { cls: 'bot' + (p.archivo ? '' : ' pri'), href: '#parcial-' + p.id }, p.lectura ? 'Leer el enunciado' : n >= T ? 'Repasar' : n ? `Seguir (${n} de ${T})` : p.archivo ? `Resolver (${T})` : `Paso a paso (${T})`), p.lectura ? null : h('a', { cls: 'bot', href: '#examen-' + p.id }, hoy ? 'Volver al examen' : 'Modo examen'))); };
    const archivo = L => { const u = L.some(p => Parciales.hechos(p.id) || Avance.examen(p.id)); return L.length ? h('details', { open: u }, h('summary', { style: 'font-size:18px' }, `Archivo: ${L.length === 1 ? '1 parcial' : L.length + ' parciales'} de semestres anteriores`), L.map(fila)) : null; };
    V.append(h('section', { cls: 'band campo' }, h('div', { cls: 'pila' }, h('h1', { tabindex: -1 }, 'Parciales de la profesora'), h('p', {}, 'Paso a paso: escribes cada resultado y la página te dice si va bien o qué confusión lo explica. Modo examen: 2 horas, sin ayudas, y la clave al entregar.'), h('p', {}, 'Los del archivo piden solo los resultados clave, sin pistas.'))),
      ...[1, 2, 3].map(k => { const L = Parciales.LISTA.filter(p => p.corte === k); return h('section', { cls: 'band' }, h('div', {}, h('h2', { style: 'margin-bottom:6px' }, `Corte ${k}`), L.filter(p => !p.archivo).map(fila), archivo(L.filter(p => p.archivo)))); }));
  }
  function ruta() {
    const r = decodeURIComponent(location.hash.slice(1)); let m, sec = ''; V.replaceChildren(); let ir = null;
    if ((m = /^corte-([123])$/.exec(r))) { corte(+m[1]); sec = 'corte-' + m[1]; }
    else if ((m = /^lab-(\w+)$/.exec(r)) && Labs[m[1]]) { corte(Labs[m[1]].corte); sec = 'corte-' + Labs[m[1]].corte; ir = document.getElementById('v-' + m[1]); }
    else if ((m = /^practica(?:-([123]))?$/.exec(r))) { practica(m[1]); sec = 'practica'; ir = m[1] && document.getElementById('pr-' + m[1]); }
    else if ((m = /^ej-(\w+)-([1-4])$/.exec(r))) { ejercicio(m[1], +m[2]); sec = 'practica'; }
    else if ((m = /^conceptos(?:-([123]))?$/.exec(r))) { Conceptos.vista(V, +m[1]); sec = 'conceptos'; }
    else if ((m = /^concepto-([\w-]+)$/.exec(r)) && Conceptos.hay(m[1])) { ir = Conceptos.vista(V, 0, m[1]); sec = 'conceptos'; }
    else if (r === 'avance') { avance(); sec = 'avance'; }
    else if (r === 'parciales') { parciales(); sec = 'parciales'; }
    else if ((m = /^parcial-([\w-]+)(?:\/(\d+))?$/.exec(r)) && Parciales.LISTA.some(p => p.id === m[1])) { Parciales.vista(V, m[1], +m[2]); sec = 'parciales'; }
    else if ((m = /^examen-([\w-]+)$/.exec(r)) && Parciales.LISTA.some(p => p.id === m[1])) { Parciales.examen(V, m[1]); sec = 'parciales'; }
    else inicio();
    document.querySelectorAll('nav a').forEach(a => { const on = a.getAttribute('href') === '#' + sec || (!sec && a.classList.contains('marca')); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
    if (ir) { const va = () => ir.scrollIntoView(); va(); requestAnimationFrame(() => requestAnimationFrame(va)); setTimeout(() => { if (Math.abs(ir.getBoundingClientRect().top) < 400) va(); }, 160); ir.querySelector('h2,h4')?.focus({ preventScroll: true }); } else { scrollTo(0, 0); if (r) V.querySelector('h1')?.focus({ preventScroll: true }); }
  }
  addEventListener('hashchange', ruta); ruta();
  /* al llegar el avance de la nube, se repintan solo las vistas que lo resumen */
  const sello = () => { const m = /^#examen-([\w-]+)$/.exec(location.hash), x = m && Avance.examen(m[1]); return m ? (x ? x.ini + '|' + x.fin : 'nuevo') : ''; }, antes = sello();
  Avance.conecta().then(() => { if (Avance.nube && (/^#?(practica.*|parciales|avance|)$/.test(location.hash) || sello() !== antes)) { const y = scrollY; ruta(); scrollTo(0, y); } });
})(globalThis);
