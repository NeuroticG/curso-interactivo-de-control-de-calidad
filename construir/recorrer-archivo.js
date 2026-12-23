/* Recorre en Chromium cada parcial de archivo: node recorrer-archivo.js carpeta-capturas id… (servidor en 127.0.0.1:8123) */
const { chromium } = require('playwright'), fs = require('fs'), D = __dirname + '/../datos/parciales/', U = 'http://127.0.0.1:8123/index.html#';
const ok = (c, m) => { console.log((c ? 'bien  ' : 'MAL   ') + m); if (!c) process.exitCode = 1; }, es = v => String(+v.toPrecision(9)).replace('.', ',');
(async () => { const b = await chromium.launch(), S = process.argv[2];
  const nueva = async (w, t) => { const p = await (await b.newContext({ viewport: { width: w, height: 860 }, colorScheme: t })).newPage(); p.setDefaultTimeout(6000); p.on('pageerror', e => { console.log('ERROR', p.url(), e.message); process.exitCode = 1; }); return p; };
  for (const id of process.argv.slice(3)) {
    const P = JSON.parse(fs.readFileSync(D + id + '.json')), p = await nueva(1280, 'light'), N = P.etapas.reduce((s, e) => s + e.pasos.length, 0); await p.goto(U + 'parcial-' + id); await p.waitForSelector('.enun'); let n = 0, malos = 0, vistas = 0;
    if (P.lectura) { ok(await p.getByText('Solo para leer').count() === 1 && !(await p.locator('.paso').count()), id + ' solo lectura'); }
    else {
      ok(await p.locator('.paso.act').count() === P.etapas.length, `${id}: ${P.etapas.length} etapas abiertas`);
      for (let k = 0; k < P.etapas.length; k++) for (const q of P.etapas[k].pasos) {
        const li = p.locator('details:not(.hoja):not(.paso details)').filter({ has: p.locator('.pasos') }).nth(k).locator('.paso.act'); if (await li.locator('.preg').textContent() !== q.pregunta) { ok(false, id + ' orden ' + q.id); break; }
        if (n === 1) { await li.getByText('Ver la respuesta').click(); vistas++; ok((await li.locator('.dice').innerText()).startsWith('Respuesta'), id + ' muestra la respuesta'); }
        else if (q.tipo === 'opcion') { await li.locator('.ops button').nth(q.opciones.findIndex(o => !o.ok)).click(); malos++; await li.locator('.ops button').nth(q.opciones.findIndex(o => o.ok)).click(); }
        else { const e = es(q.unidad === '%' ? q.ok * 100 : q.ok); if (n % 3 === 0) { await li.locator('input').fill(es((q.unidad === '%' ? 100 : 1) * q.ok * 1.5 + 1)); await li.getByText('Comprobar').click(); const t = await li.locator('.dice').innerText(); if (/pista|fórmula/i.test(t) || !/Todavía no/.test(t)) ok(false, id + ' mensaje: ' + t); malos++; } await li.locator('input').fill(e); await li.getByText('Comprobar').click(); }
        if (!(await li.locator('.dice.bien').count())) { ok(false, id + ' no aceptó ' + q.id); break; } await li.locator('button.pri').last().click(); n++; }
      ok(n === N && await p.getByText('Parcial terminado').count() === 1, `${id}: ${n} resultados, ${malos} fallos a propósito, ${vistas} respuesta vista`);
      await p.reload(); await p.waitForSelector('.examen'); ok((await p.locator('.campo .meta').innerText()).startsWith(`${N} de ${N}`), id + ' conserva el avance'); }
    const im = await p.evaluate(async () => { const I = [...document.querySelectorAll('.enun img')]; I.forEach(i => { i.loading = 'eager'; }); await Promise.all(I.map(i => i.decode().catch(() => {}))); return I.filter(i => !i.naturalWidth).length; }); ok(!im, id + ' figuras cargan');
    await Promise.all([[360, 'light'], [400, 'dark'], [700, 'light'], [1280, 'dark']].map(async ([w, t]) => { const q = await nueva(w, t); for (const r of ['parcial-', 'examen-']) { await q.goto(U + r + id); await q.reload(); await q.waitForSelector('h1'); await q.waitForTimeout(350); const d = await q.evaluate(() => [document.documentElement.scrollWidth - innerWidth, (document.body.innerText.match(/\[object|undefined|NaN|\[\[|\]\]|null/g) || []).length]); if (d[0] > 0 || d[1]) ok(false, `${id} ${w} ${r} desborde ${d[0]}, texto roto ${d[1]}`); if (r === 'parcial-') await q.screenshot({ path: `${S}/arch-${id}-${w}.png`, fullPage: true }); } })); }
  await b.close(); })().catch(e => { console.log('FALLÓ', e.message.slice(0, 500)); process.exit(1); });
