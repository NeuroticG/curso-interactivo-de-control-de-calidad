/* Parciales: un archivo JSON por examen en datos/parciales. Para agregar uno, se suma su línea aquí. Incluye la vista guiada y el modo examen. */
(function (g) {
  const { h, mate } = g.UI, DURA = 2 * 3600e3;
  const LISTA = [
    { id: '1p-2026-10', corte: 1, semestre: '2026-10', dice: 'EcoPrint: libretas y separadores. Límites en σ, reprocesos y un cambio a mitad de semana.', pasos: 27 },
    { id: '1p-2025-30', corte: 1, semestre: '2025-30', dice: 'FanSport: camiseta y manillas. Piezas cortas que cambian de producto, siete costuras y Poisson.', pasos: 28 },
    { id: '1p-2025-10', corte: 1, semestre: '2025-10', dice: 'AromaElite: perfumes Essence y Petite. Cp sin unidades, lotes que cambian de producto y clientes que se cansan de esperar.', pasos: 27 },
    { id: '1p-2024-30', corte: 1, semestre: '2024-30', dice: 'SportsPacks: un balón y dos termos. Paneles donde todos los lados deben cumplir, dos variables por balón y tapas con Poisson.', pasos: 23 },
    { id: '1p-2024-10', corte: 1, semestre: '2024-10', dice: 'Pal’ Antojo: huevos de chocolate Premier y Mini. Cpk inferior, dos variables por porción y un reproceso que cambia la referencia.', pasos: 21 },
    { id: '1p-2023-30', corte: 1, semestre: '2023-30', dice: 'TechWiz: relojes inteligentes. Dos microchips que se sueldan uno tras otro, costos en cada etapa y utilidad.', pasos: 19 },
    { id: '2p-2026-10', corte: 2, semestre: '2026-10', dice: 'AstroKids: carta u con n variable y una sola pregunta de costo total.', pasos: 16 },
    { id: '2p-2025-30', corte: 2, semestre: '2025-30', dice: 'LumiArte: dos cartas p, una con el límite dado y otra con la potencia dada. Gana la de menor costo.', pasos: 21 },
    { id: '2p-2025-10', corte: 2, semestre: '2025-10', dice: 'MagicSnack: una disminución que hay que detectar con muestras de tamaño variable, y dos diseños por falsas alarmas.', pasos: 19 },
    { id: '2p-2024-30', corte: 2, semestre: '2024-30', dice: 'PumpkinKidz: qué esquema avisa más rápido (ATS) y qué diseño da menos falsas alarmas (α). Confianza de 90 %.', pasos: 19 },
    { id: '2p-2024-10', corte: 2, semestre: '2024-10', dice: 'PlastiShelf: carta u. Tamaño de muestra desde el ARL, costo de inspección y 5 muestras de distinto tamaño.', pasos: 18 },
    { id: '2p-2023-30', corte: 2, semestre: '2023-30', dice: 'HalloweenCostume: detectar el cambio justo en la cuarta o en la sexta muestra, y utilidad con un plan simple.', pasos: 17 },
    { id: 'ef-2026-10', corte: 3, semestre: '2026-10', dice: 'PanColect: álbum del Mundial. Plan simple contra MIL-STD, CSP-3 y RBC.', pasos: 33 },
    { id: 'ef-2025-30', corte: 3, semestre: '2025-30', dice: 'LumiFest: guirnaldas LED. MIL-STD reducido, RBC destructivo leído en una gráfica y CSP-3.', pasos: 31 },
    { id: 'ef-2025-10', corte: 3, semestre: '2025-10', dice: 'SunRest: silla de playa. Dos planes MIL-STD por β, RBC leído en una tabla con reemplazo y CSP-3.', pasos: 33 },
    { id: 'ef-2024-30', corte: 3, semestre: '2024-30', dice: 'TechSphere: AirPods Max. Dos planes MIL-STD por α, RBC diseñado desde una gráfica y CSP-3 con devoluciones.', pasos: 33 },
    { id: 'ef-2024-10', corte: 3, semestre: '2024-10', dice: 'RainMaster: paraguas. MIL-STD reducido, RBC destructivo con reposición, CSP-3 y tela con Poisson.', pasos: 28 },
    { id: 'ef-2023-30', corte: 3, semestre: '2023-30', dice: 'Christmas Decor: árboles de Navidad. MIL-STD contra RBC, rectificación parcial, CSP-3 y plan simple.', pasos: 31 },
    /* archivo: solo resultados clave. «raro» señala temas que los parciales recientes no traen */
    { id: '1p-2023-10', archivo: true, corte: 1, semestre: '2023-10', dice: 'Jubiz DuNord: masa y pan de mantequilla. Peso y pH por bola, un horno que cambia el miércoles y clientes que no esperan.', pasos: 8 },
    { id: '2p-2023-10', archivo: true, corte: 2, semestre: '2023-10', dice: 'Colmallas: dos máquinas en los mismos datos, tamaño de muestra para una potencia dada, ATS y ventas con un plan simple.', raro: 'la prueba de hipótesis para la diferencia de dos proporciones', pasos: 8 },
    { id: 'ef-2023-10', archivo: true, corte: 3, semestre: '2023-10', dice: 'La Juguetería: camiones de juguete. Dos proveedores con MIL-STD, RBC con gráfica, CSP-2, CSP-3 y kits.', raro: 'el CSP-2', pasos: 8 },
    { id: '1p-2022-30', archivo: true, corte: 1, semestre: '2022-30', dice: 'Nabisco: galletas Oreo Tradicional y Mini. Un diámetro dado solo con el Cp y cajas de cartón con dos variables.', pasos: 8 },
    { id: '2p-2022-30', archivo: true, corte: 2, semestre: '2022-30', dice: 'Colombina: helados en cubeta. Tamaño de muestra para una carta X̄, efecto de un ajuste y contenedores devueltos.', raro: 'la carta X̄-S con datos y la prueba de hipótesis para la diferencia de dos proporciones', pasos: 8 },
    { id: 'ef-2022-30', archivo: true, corte: 3, semestre: '2022-30', dice: 'Fixser: kits de tornillos y tuercas. El plan MIL-STD más justo, RBC destructivo y CSP-3.', raro: 'el RBC con α y β dados', pasos: 8 },
    { id: '1p-2022-10', archivo: true, corte: 1, semestre: '2022-10', dice: 'Jamar: mesas escolares. Tablones que cambian de producto, listones con dos variables, utilidad y una mejora.', pasos: 8 },
    { id: '2p-2022-10', archivo: true, corte: 2, semestre: '2022-10', dice: 'Plastik: botellas y tapas. Carta np para las próximas 5 muestras, varianza antes y después, y costo de detectar un cambio.', raro: 'la prueba F para comparar varianzas y la carta X̄-S con datos', pasos: 8 },
    { id: 'ef-2022-10', archivo: true, corte: 3, semestre: '2022-10', dice: 'TecnoOficinas: archivadores. RBC leído en una tabla, dos planes MIL-STD y CSP-3.', pasos: 8 },
    { id: '1p-2021-30', archivo: true, corte: 1, semestre: '2021-30', dice: 'Postobón: jugos en botella. Tapas y preformas sin medidas, dos variables en el llenado y precio de venta.', pasos: 8 },
    { id: '2p-2021-30', archivo: true, corte: 2, semestre: '2021-30', dice: 'Ceramic: ladrillos y baldosas. Un cambio en la media, una carta c y la penalización por cajas devueltas.', raro: 'las cartas X̄-S con datos y las pruebas F y t', pasos: 8 },
    { id: 'ef-2021-30', archivo: true, corte: 3, semestre: '2021-30', dice: 'Jamar: mesas de centro. CSP-2, CSP-3, un plan MIL-STD y el costo por día.', raro: 'el plan CSP-2', pasos: 8 },
    { id: '1p-2021-10', archivo: true, corte: 1, semestre: '2021-10', dice: 'DuNord House: kits de destornillador y brocas. Barras que cambian de producto, precio de venta y desecho.', pasos: 8 },
    { id: '2p-2021-10', archivo: true, corte: 2, semestre: '2021-10', dice: 'Juan Valdez: café en bolsas. Un cambio en la humedad, su efecto en los costos y una carta p.', raro: 'las cartas X̄-S con datos y las pruebas F y t', pasos: 8 },
    { id: 'ef-2021-10', archivo: true, corte: 3, semestre: '2021-10', dice: 'DuNord House: destornilladores. RBC leído en la curva, CSP-3, un plan para los mangos y el costo por día.', pasos: 8 },
    { id: '1p-2020-30', archivo: true, corte: 1, semestre: '2020-30', dice: 'Tools DuNord: martillos Redline y Karson. Capacidad, piezas que cambian de referencia, anillos y utilidad.', pasos: 8 },
    { id: '2p-2020-30', archivo: true, corte: 2, semestre: '2020-30', dice: 'Du Nord Coke: gaseosas. Dos máquinas que se comparan por utilidad, una carta X̄ con α y potencia, y el efecto de un ajuste.', raro: 'las cartas X̄-R con datos y la prueba de diferencia de proporciones', pasos: 8 },
    { id: 'ef-2020-30', archivo: true, corte: 3, semestre: '2020-30', dice: 'Tools DuNord: martillos de barra y mango. Dos proveedores con MIL-STD, recepción con RBC y un CSP-3 con máximo de 4 %.', raro: 'el RBC con α y β dados', pasos: 7 },
    { id: '1p-2020-10', archivo: true, corte: 1, semestre: '2020-10', dice: 'DuNord Kitchen: cuchillos A01 y B02. Hojas que cambian de referencia, un lector que no detecta todo y la utilidad.', pasos: 8 },
    { id: '2p-2020-10', archivo: true, corte: 2, semestre: '2020-10', dice: 'CicloBarranquilla: bicicletas. Un análisis abierto de cuadros, radios y eslabones, con sus datos.', lectura: true, raro: 'el análisis abierto y las cartas X̄-S con datos', pasos: 0 },
    { id: 'ef-2020-10', archivo: true, corte: 3, semestre: '2020-10', dice: 'Metal Muebles: sillas. Un proveedor con MIL-STD, otro con RBC, la elección entre dos planes CSP y su costo.', raro: 'CSP-1, CSP-2 y el RBC con α y β dados', pasos: 8 }
  ];
  const caja = {}, trae = id => caja[id] ||= fetch('datos/parciales/' + id + '.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(e => { delete caja[id]; throw e; });
  function tabla(t) { return h('div', { cls: 'scroll', tabindex: 0, role: 'region', 'aria-label': 'Tabla' }, h('table', {}, t.cab && h('thead', {}, h('tr', {}, t.cab.map(c => h('th', {}, String(c))))), h('tbody', {}, t.filas.map(f => h('tr', {}, f.map(c => h('td', {}, String(c)))))))); }
  function figura(b) {
    const im = h('img', { src: 'datos/parciales/' + b.src, width: b.w, height: b.h, alt: b.alt, loading: 'lazy' }), caja = h('div', { cls: 'scroll', tabindex: 0, role: 'region', 'aria-label': 'Figura del enunciado' }, im), fig = h('figure', {}, caja);
    const bt = h('button', { type: 'button', cls: 'txt', 'aria-pressed': 'false', onclick: () => { const g = fig.classList.toggle('grande'); bt.textContent = g ? 'Reducir' : 'Ampliar'; bt.setAttribute('aria-pressed', String(g)); if (g) caja.scrollLeft = 0; } }, 'Ampliar');
    fig.append(bt, h('details', {}, h('summary', {}, 'Leer la figura en texto'), h('p', {}, b.alt))); return fig;
  }
  function enunciado(P) { return h('div', { cls: 'enun' }, P.enunciado.map(b => b.t === 'h' ? h('h4', {}, b.x) : b.t === 'p' ? h('p', {}, b.x) : b.t === 'fig' ? figura(b) : b.t === 'li' ? h('ul', { cls: b.n ? 'l' + b.n : null }, b.x.map(x => h('li', {}, x))) : tabla(b)), h('p', { cls: 'dato' }, h('b', {}, P.pregunta))); }
  const datos = P => [].concat(P.datos).map(tablaDatos);
  function tablaDatos(D) {
    const dice = h('span', { cls: 'meta', 'aria-live': 'polite' }), archivo = () => fetch('datos/parciales/' + D.archivo).then(r => { if (!r.ok) throw 0; return r.text(); });
    const baja = h('button', { type: 'button', hidden: true, onclick: async () => { try { await baja._d.save({ filename: D.archivo, data: await archivo() }); dice.textContent = 'Listo.'; } catch (e) { dice.textContent = 'No se pudo descargar. Usa el botón de copiar.'; } } }, 'Descargar CSV');
    const copia = h('button', { type: 'button', onclick: async () => { try { const t = copia._t || await archivo(); await navigator.clipboard.writeText(t.replace(/,/g, '\t').replace(/\./g, ',')); dice.textContent = 'Copiado. Pégalo en la celda A1.'; } catch (e) { dice.textContent = 'El navegador no dejó copiar.'; } } }, 'Copiar para Excel');
    archivo().then(t => { copia._t = t; }).catch(() => {}); if (g.claude?.use) g.claude.use('downloads').then(d => { if (d) { baja._d = d; baja.hidden = false; } }).catch(() => {});
    return h('div', { cls: 'pila', style: 'margin-top:16px' }, h('p', {}, (D.nombre ? `Datos de ${D.nombre}: ` : 'Datos del parcial: ') + D.nota + '.'), h('div', { cls: 'fila' }, copia, baja, dice));
  }
  const hechos = id => Object.keys(g.Avance.parcial(id).p).length;
  const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)), p = x => String(x).padStart(2, '0'); return `${Math.floor(s / 3600)}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}`; };
  const largo = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`;
  const enCurso = id => { const x = g.Avance.examen(id); return !!x && !x.fin && Date.now() < x.ini + DURA; };
  /* carga el JSON con aviso de espera y botón para reintentar */
  async function abre(host, id, sigue) {
    let P; const esp = h('p', { cls: 'meta' }, 'Abriendo el parcial…'); host.append(h('section', { cls: 'band' }, esp));
    try { P = await trae(id); } catch (e) { esp.replaceWith(h('div', { cls: 'pila' }, h('p', {}, 'No se pudo abrir este parcial.'), h('div', {}, h('button', { type: 'button', onclick: () => { host.replaceChildren(); abre(host, id, sigue); } }, 'Intentar de nuevo')))); return; }
    if (host.isConnected && host.contains(esp)) sigue(P);
  }
  const vista = (host, id, etapa) => abre(host, id, P => P.lectura ? lectura(host, P) : guiada(host, id, P, etapa));
  /* análisis abierto, sin respuesta única: enunciado, datos y una nota */
  function lectura(host, P) { host.replaceChildren(h('section', { cls: 'band campo' }, h('div', { cls: 'pila' }, h('h1', { tabindex: -1 }, P.nombre), h('p', {}, P.resumen))), h('section', { cls: 'band' }, h('div', { cls: 'pila', style: 'gap:22px' }, h('div', { cls: 'dato' }, h('b', {}, 'Solo para leer'), h('p', {}, P.lectura)), enunciado(P), P.datos && datos(P)))); }
  function guiada(host, id, P, etapa) {
    const uni = P.archivo ? 'resultados' : 'pasos', av = h('i'), num = h('span', { cls: 'meta' }), total = P.etapas.reduce((s, e) => s + e.pasos.length, 0), fin = h('div', { 'aria-live': 'polite' });
    const cuenta = () => { const n = hechos(id), p = g.Avance.parcial(id).p, solo = Object.values(p).filter(x => x === 'solo').length; av.style.width = 100 * n / total + '%'; num.textContent = n ? `${n} de ${total} ${uni}, ${solo} sin ayuda` : `${total} ${uni}`; fin.replaceChildren(...(n >= total ? [h('div', { cls: 'dice bien' }, h('b', {}, 'Parcial terminado'), h('span', {}, `Resolviste ${solo} de ${total} ${uni} sin ayuda. ` + (solo < total ? 'Los que tienen «con ayuda» son los que conviene repetir.' : 'Está listo para hacerlo en Excel y con reloj.')), h('div', { cls: 'fila', style: 'margin-top:12px' }, h('a', { cls: 'bot pri', href: '#examen-' + id }, 'Hacerlo en modo examen')))] : [])); };
    let listo = 0; const borra = h('button', { type: 'button', cls: 'txt', onclick: () => { if (!listo) { listo = 1; borra.textContent = 'Toca otra vez para borrar'; setTimeout(() => { listo = 0; borra.textContent = 'Borrar avance'; }, 4000); return; } g.Avance.borraParcial(id); host.replaceChildren(); vista(host, id); } }, 'Borrar avance');
    const det = P.etapas.map((et, k) => { const cu = h('div', { style: 'padding:6px 0 20px' }), s = h('span', { cls: 'sello', style: 'margin-left:auto;font-weight:400' }), pinta = () => { const p = g.Avance.parcial(id).p, n = et.pasos.filter(x => p[x.id]).length; s.textContent = n === et.pasos.length ? 'Lista' : `${n} de ${et.pasos.length}`; };
      const d = h('details', { ontoggle: () => { if (d.open && !cu.childNodes.length) { if (et.idea) cu.append(h('p', { cls: 'mate', style: 'color:var(--sub);line-height:1.5;margin-bottom:12px' }, ...g.UI.mate(et.idea))); g.Motor.montar(cu, { pasos: et.pasos, tema: et.tema, base: id, archivo: P.archivo, previos: { ...g.Avance.parcial(id).p }, alPaso: (p, como) => { g.Avance.pasoParcial(id, p.id, como); if (como !== 'solo') g.Avance.ayuda(et.tema); pinta(); cuenta(); }, alFin: () => { const q = det[k + 1]; if (q && d._vivo) { q.open = true; q.querySelector('summary').focus(); q.scrollIntoView({ block: 'start', behavior: 'smooth' }); } } }); d._vivo = true; } } }, h('summary', { style: 'font-size:19px;border-top:2px solid var(--ink);padding:10px 0' }, h('span', {}, et.nombre), s), cu); pinta(); return d; });
    const p0 = g.Avance.parcial(id).p, k0 = P.etapas.findIndex(e => e.pasos.some(x => !p0[x.id])); const ka = etapa >= 1 && etapa <= det.length ? etapa - 1 : k0 < 0 ? 0 : k0; if (P.archivo) det.forEach(d => { d.open = true; }); else det[ka].open = true;
    host.replaceChildren(h('section', { cls: 'band campo' }, h('div', { cls: 'pila' }, h('h1', { tabindex: -1 }, P.nombre), h('p', {}, P.resumen), h('div', { cls: 'fila' }, h('div', { cls: 'avance', style: 'flex:1 1 180px;max-width:420px' }, av), num, borra))),
      h('section', { cls: 'band' }, h('div', { cls: 'examen' }, h('details', { cls: 'hoja', open: innerWidth >= 1000 || !hechos(id) }, h('summary', {}, 'Enunciado'), enunciado(P), P.datos && datos(P)), h('div', { cls: 'pila', style: 'gap:0' }, h('p', { cls: 'meta', style: 'margin-bottom:14px' }, P.archivo ? 'Parcial del archivo: pide solo los resultados clave, sin pistas. Escribe el tuyo con todos sus decimales o abre la respuesta.' : 'Resuelve cada paso en tu Excel y escribe aquí el resultado con todos sus decimales. El avance se guarda solo.'), enCurso(id) && h('div', { cls: 'dato', style: 'margin-bottom:18px' }, h('b', {}, 'Tienes este parcial en modo examen'), h('p', {}, 'El reloj sigue corriendo. ', h('a', { href: '#examen-' + id }, 'Volver al examen'))), det, fin))));
    cuenta(); if (etapa >= 1) requestAnimationFrame(() => { det[ka].scrollIntoView({ block: 'start' }); det[ka].querySelector('summary').focus({ preventScroll: true }); });
  }
  /* ---------- modo examen ---------- */
  const examen = (host, id) => abre(host, id, P => P.lectura ? lectura(host, P) : pintaExamen(host, id, P));
  const pasoDe = (P, q) => P.etapas[q.etapa].pasos.find(p => p.id === q.paso);
  function califica(p, v) { // bien | mal | blanco, con el diagnóstico si el error es conocido
    if (v == null || v === '') return { e: 'blanco' };
    if (p.tipo === 'opcion') { const o = p.opciones[v]; return o?.ok ? { e: 'bien' } : { e: 'mal', m: o?.m, dio: o?.x }; }
    const r = g.Motor.evalua(p, g.UI.lee(v)); return { e: r.tipo === 'bien' ? 'bien' : 'mal', dio: v + (p.unidad === '%' && !/%/.test(v) ? ' %' : ''), m: r.tipo === 'conocido' ? r.m : r.tipo === 'redondeo' ? 'Muy cerca: parece un redondeo intermedio.' : r.tipo === 'vacio' ? 'No se pudo leer como número.' : '', conocido: r.tipo === 'conocido' };
  }
  function entrega(id, P, fin) {
    const x = g.Avance.examen(id); if (!x || x.fin) return; let b = 0;
    for (const q of P.examen) { const c = califica(pasoDe(P, q), x.r[q.paso]); if (c.e === 'bien') b++; else { const t = P.etapas[q.etapa].tema; g.Avance.ayuda(t); if (c.conocido) g.Avance.error(t, c.m); } }
    g.Avance.entregaExamen(id, fin, b, P.examen.length);
  }
  function pintaExamen(host, id, P) {
    let x = g.Avance.examen(id); if (x && !x.fin && Date.now() >= x.ini + DURA) { entrega(id, P, x.ini + DURA); x = g.Avance.examen(id); }
    const otra = () => { host.replaceChildren(); pintaExamen(host, id, P); scrollTo(0, 0); host.querySelector('h1')?.focus({ preventScroll: true }); };
    const cabeza = (...c) => h('section', { cls: 'band campo' }, h('div', { cls: 'pila' }, h('p', {}, h('a', { href: '#parciales' }, 'Parciales')), h('h1', { tabindex: -1 }, P.nombre), ...c));
    const hoja = abierta => h('details', { cls: 'hoja', open: abierta }, h('summary', {}, 'Enunciado'), enunciado(P), P.datos && datos(P));
    if (!x) {
      host.replaceChildren(cabeza(h('p', {}, P.archivo ? `Modo examen: 2 horas y ${P.examen.length} resultados.` : `Modo examen: 2 horas y ${P.examen.length} resultados, uno por etapa.`)), h('section', { cls: 'band' }, h('div', { cls: 'pila', style: 'gap:22px' }, h('ul', {}, ['Ten listos tu Excel, la hoja de fórmulas y, si es un final, la tabla MIL-STD.', 'No hay pistas ni correcciones hasta que entregues.', 'El reloj no se detiene, aunque recargues o cierres la página. Tus respuestas se guardan mientras escribes.', P.archivo ? 'Al entregar ves la clave y, en cada fallo, el enlace a la explicación.' : 'Al entregar ves la clave y, en cada fallo, el enlace a la etapa explicada paso a paso.'].map(t => h('li', {}, t))),
        h('div', { cls: 'fila' }, h('button', { type: 'button', cls: 'pri', onclick: () => { g.Avance.empiezaExamen(id); otra(); } }, 'Empezar las 2 horas'), h('a', { cls: 'bot', href: '#parcial-' + id }, P.archivo ? 'Resolver sin reloj' : 'Prefiero ir paso a paso')))));
      return;
    }
    if (x.fin) return resultado(host, id, P, x, cabeza, hoja, otra);
    const hora = h('b', { role: 'timer' }), aviso = h('span', { cls: 'fuera', 'aria-live': 'polite' }), cu = h('span', { cls: 'meta' }), N = P.examen.length; let dicho = 0;
    const cuenta = () => { const n = Object.keys(g.Avance.examen(id).r).length; cu.textContent = `${n} de ${N} respondidas`; return n; };
    const fin = () => { clearInterval(tic); entrega(id, P, Math.min(Date.now(), x.ini + DURA)); otra(); };
    const pasa = () => { if (!hora.isConnected) return clearInterval(tic); const q = x.ini + DURA - Date.now(); if (g.Avance.examen(id)?.fin || q <= 0) return fin(); hora.textContent = mmss(q); hora.classList.toggle('poco', q < 15 * 60e3); if (q < 15 * 60e3 && !dicho) { dicho = 1; aviso.textContent = 'Quedan menos de 15 minutos.'; } };
    const da = h('div', { cls: 'pila', style: 'gap:10px;justify-items:start', 'aria-live': 'polite' }), ent = h('button', { type: 'button', cls: 'pri', onclick: () => { const f = N - cuenta(); da.replaceChildren(h('p', {}, f ? `Te ${f === 1 ? 'falta 1 respuesta' : `faltan ${f} respuestas`}. Si entregas, ${f === 1 ? 'queda' : 'quedan'} en blanco.` : 'Al entregar se detiene el reloj y ves la clave.'), h('div', { cls: 'fila' }, h('button', { type: 'button', cls: 'pri', onclick: fin }, 'Sí, entregar'), h('button', { type: 'button', onclick: () => { da.replaceChildren(ent); ent.focus(); } }, 'Seguir resolviendo'))); da.querySelector('button').focus(); } }, 'Entregar'); da.append(ent);
    let et = -1;
    const campos = P.examen.map((q, i) => {
      const p = pasoDe(P, q), nota = h('span', { cls: 'meta', 'aria-live': 'polite' }), va = v => { g.Avance.respondeExamen(id, q.paso, v); cuenta(); }; let c;
      if (p.tipo === 'opcion') { const bs = p.opciones.map((o, k) => h('button', { type: 'button', 'aria-pressed': String(x.r[q.paso] === k), onclick: () => { const ya = g.Avance.examen(id).r[q.paso] === k; va(ya ? null : k); bs.forEach((b, j) => b.setAttribute('aria-pressed', String(!ya && j === k))); } }, mate(o.x))); c = h('div', { cls: 'ops elige', role: 'group', 'aria-label': q.pregunta }, bs); }
      else { const inp = h('input', { type: 'text', autocomplete: 'off', placeholder: 'Tu respuesta', 'aria-label': q.pregunta, value: x.r[q.paso] ?? '', oninput: () => { va(inp.value.trim()); nota.textContent = ''; }, onchange: () => { nota.textContent = inp.value.trim() && !g.UI.lee(inp.value).v.length ? 'Escribe solo el número.' : ''; } }); c = h('div', { cls: 'resp' }, inp, p.unidad && h('span', { cls: 'u' }, p.unidad === '$' ? 'pesos' : p.unidad), nota); }
      const cab = q.etapa !== et && h('h3', { style: 'margin-bottom:2px' }, `${q.etapa + 1}. ${P.etapas[q.etapa].nombre}`); et = q.etapa;
      return h('div', { cls: 'paso' }, cab, h('span', { cls: 'preg' }, q.pregunta), c);
    });
    host.replaceChildren(cabeza(h('p', {}, 'Modo examen. Las respuestas se guardan mientras escribes.')), h('section', { cls: 'band' }, h('div', { cls: 'examen' }, hoja(true), h('div', {}, h('div', { cls: 'reloj' }, hora, cu, aviso), campos, h('div', { cls: 'paso' }, da)))));
    cuenta(); const tic = setInterval(pasa, 1000); pasa();
  }
  function resultado(host, id, P, x, cabeza, hoja, otra) {
    const L = P.examen.map(q => { const p = pasoDe(P, q); return { q, p, ...califica(p, x.r[q.paso]) }; }), b = L.filter(l => l.e === 'bien').length, m = Math.round((x.fin - x.ini) / 60000), falla = L.find(l => l.e !== 'bien'), agotado = x.fin >= x.ini + DURA, prev = x.h.slice(0, -1);
    let et = -1;
    const filas = L.map(l => { const nueva = l.q.etapa !== et; et = l.q.etapa; const bien = l.e === 'bien';
      return h('div', { cls: 'paso' }, nueva && h('h3', { style: 'margin-bottom:2px' }, `${l.q.etapa + 1}. ${P.etapas[l.q.etapa].nombre}`), h('span', { cls: 'preg', style: 'font-weight:400' }, l.q.pregunta),
        h('div', { cls: 'dice ' + (bien ? 'bien' : 'mal') }, h('b', {}, bien ? 'Correcto' : l.e === 'blanco' ? 'En blanco' : 'No coincide'), h('span', { cls: 'mate', style: 'line-height:1.6' }, bien || l.e === 'blanco' ? null : ['Tu respuesta: ', mate(String(l.dio)), '. '], 'Clave: ', h('b', { style: 'display:inline' }, mate(g.Motor.muestra(l.p))), '. ', !bien && l.m ? mate(l.m) : null)),
        !bien && h('div', {}, h('a', { cls: 'bot', href: `#parcial-${id}/${l.q.etapa + 1}` }, P.archivo ? 'Ver de dónde sale' : 'Ver esta etapa paso a paso'))); });
    let listo = 0; const de = h('button', { type: 'button', onclick: () => { if (!listo) { listo = 1; de.textContent = 'Toca otra vez para arrancar el reloj'; setTimeout(() => { listo = 0; de.textContent = 'Repetir el examen'; }, 4000); return; } g.Avance.empiezaExamen(id); otra(); } }, 'Repetir el examen');
    host.replaceChildren(cabeza(h('div', { cls: 'hilo' }, h('b', {}, `${b} de ${L.length}`), h('span', {}, agotado ? 'correctas. Se acabaron las 2 horas.' : `correctas en ${largo(Math.max(1, m))}.`)), prev.length ? h('p', {}, 'Antes: ' + prev.map(e => `${e.b} de ${e.n} en ${largo(Math.max(1, e.m))}`).join('; ') + '.') : null),
      h('section', { cls: 'band' }, h('div', { cls: 'examen' }, hoja(innerWidth >= 1000), h('div', {}, falla ? h('p', { style: 'margin-bottom:18px' }, `Empieza por «${P.etapas[falla.q.etapa].nombre}». Un error ahí se arrastra a las etapas que siguen.`) : h('p', { style: 'margin-bottom:18px' }, 'Todas coinciden con la clave de la profesora.'), filas, h('div', { cls: 'paso' }, h('div', { cls: 'fila' }, de, h('a', { cls: 'bot', href: '#parcial-' + id }, P.archivo ? 'Volver al parcial' : 'Ir al parcial guiado')))))));
  }
  g.Parciales = { LISTA, vista, examen, enCurso, DURA, tabla, hechos };
})(globalThis);
