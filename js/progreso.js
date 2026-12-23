/* Avance: siempre en este navegador; si hay sesión, también en la base privada de la persona. */
(function (g) {
  const K = 'calidad-avance-v1'; let P = { ej: {}, err: {}, par: {}, exa: {}, ayu: {} }, ref = null, reloj = 0, ocupado = false, sucio = false, listo = false; const oyentes = [];
  try { P = Object.assign(P, JSON.parse(localStorage.getItem(K) || '{}')); } catch (e) { /* sin almacenamiento local */ }
  function une(a, b) { // el conteo más alto gana; en parciales, la versión más reciente
    const r = { ej: { ...a.ej }, err: { ...a.err }, par: { ...a.par }, exa: { ...a.exa }, ayu: { ...a.ayu } }, mx = (x, y) => Math.max(x || 0, y || 0);
    for (const k in b.ej || {}) { const x = r.ej[k] || {}, y = b.ej[k]; r.ej[k] = { n: mx(x.n, y.n), solo: mx(x.solo, y.solo), t: mx(x.t, y.t), ts: mx(x.ts, y.ts) }; }
    for (const k in b.ayu || {}) { const x = r.ayu[k] || {}, y = b.ayu[k]; r.ayu[k] = { n: mx(x.n, y.n), t: mx(x.t, y.t) }; }
    for (const k in b.err || {}) { const x = r.err[k], y = b.err[k]; r.err[k] = { ...(!x || y.n > x.n ? y : x), t: mx(x?.t, y.t) }; }
    for (const k in b.par || {}) { const x = r.par[k], y = b.par[k]; if (!x || y.t > x.t) r.par[k] = y; }
    for (const k in b.exa || {}) { const x = r.exa[k], y = b.exa[k]; if (!x || y.t > x.t) r.exa[k] = y; }
    return r;
  }
  /* Qué repasar primero. Pesan, en orden: errores y ayudas (la mitad si pasaron dos semanas; poco si después resolviste sin ayuda un ejercicio de nivel 3 o 4),
     niveles resueltos solo con ayuda y niveles sin intentar. Sin tropiezos ni niveles con ayuda, un tema no entra. */
  function repaso(temas, ahora = Date.now()) {
    const peso = t => t && ahora - t < 14 * 864e5 ? 1 : .5;
    return temas.map(t => {
      const L = [1, 2, 3, 4].map(n => P.ej[t.id + '-' + n]), err = Object.values(P.err).filter(e => e.tema === t.id).sort((a, b) => b.n - a.n), ay = P.ayu[t.id] || { n: 0, t: 0 };
      const ult = Math.max(0, ay.t || 0, ...err.map(e => e.t || 0)), dom = [L[2], L[3]].some(e => e?.ts > ult), con = L.filter(e => e?.n && !e.solo).length, sin = L.filter(e => !e?.n).length;
      const tro = (err.reduce((s, e) => s + e.n * peso(e.t), 0) * 2 + ay.n * peso(ay.t)) * (dom ? .2 : 1), k = L.findIndex(e => !e?.solo);
      return { t, err, ayudas: ay.n, con, sin, dom, nivel: k < 0 ? 4 : k + 1, puntos: tro || con ? tro * 3 + con * 2 + sin * .1 : 0 };
    }).filter(x => x.puntos > 0).sort((a, b) => b.puntos - a.puntos);
  }
  const avisa = () => oyentes.forEach(f => f());
  function guarda() { try { localStorage.setItem(K, JSON.stringify(P)); } catch (e) { /* lleno o bloqueado */ } if (ref) { sucio = true; clearTimeout(reloj); reloj = setTimeout(sube, 1200); } avisa(); }
  async function sube() { if (ocupado || !sucio) return; ocupado = true; sucio = false; try { await ref.set({ v: 1, datos: JSON.stringify(P) }); } catch (e) { /* queda en el navegador */ } ocupado = false; if (sucio) setTimeout(sube, 1200); }
  async function conecta() {
    if (!g.claude?.use) return;
    try {
      const [db, user] = await Promise.all([g.claude.use('db'), g.claude.use('user')]); if (!db || !user) return;
      const id = await user.id(); if (!id) return;
      const r = db.collection('data/users/' + id).doc('avance'), sn = await r.get();
      if (sn.exists) { P = une(P, JSON.parse(sn.data().datos || '{}')); } else if (sn.metadata?.fromCache) return; // sin respuesta segura: no se escribe
      ref = r; listo = true; guarda();
    } catch (e) { /* se sigue con el navegador */ }
  }
  g.Avance = {
    get P() { return P; }, get nube() { return listo; }, oye: f => oyentes.push(f), conecta, une,
    ejercicio(id, solo) { const e = P.ej[id] ||= { n: 0, solo: 0 }; e.n++; e.t = Date.now(); if (solo) { e.solo++; e.ts = e.t; } guarda(); },
    error(tema, m) { const k = tema + '|' + m.slice(0, 60); const e = P.err[k] ||= { n: 0, tema, m }; e.n++; e.t = Date.now(); guarda(); },
    /* un paso que necesitó ayuda, o una respuesta de examen fallada o en blanco */
    ayuda(tema) { const e = P.ayu[tema] ||= { n: 0 }; e.n++; e.t = Date.now(); guarda(); }, repaso,
    parcial: id => P.par[id] || { p: {}, t: 0 },
    pasoParcial(id, paso, como) { const x = P.par[id] ||= { p: {}, t: 0 }; x.p[paso] = como; x.t = Date.now(); guarda(); },
    /* modo examen: { ini, fin, r: { paso: respuesta }, h: [{ f, b, n, m }] }; el reloj es la hora de inicio, por eso sobrevive a una recarga */
    examen: id => P.exa[id] || null,
    empiezaExamen(id) { P.exa[id] = { ini: Date.now(), fin: 0, r: {}, h: P.exa[id]?.h || [], t: Date.now() }; guarda(); },
    respondeExamen(id, paso, v) { const x = P.exa[id]; if (!x || x.fin) return; if (v === '' || v == null) delete x.r[paso]; else x.r[paso] = v; x.t = Date.now(); guarda(); },
    entregaExamen(id, fin, b, n) { const x = P.exa[id]; if (!x || x.fin) return; x.fin = fin; x.h = [...x.h, { f: fin, b, n, m: Math.round((fin - x.ini) / 60000) }].slice(-8); x.t = Date.now(); guarda(); },
    borraParcial(id) { P.par[id] = { p: {}, t: Date.now() }; guarda(); }
  };
})(globalThis);
