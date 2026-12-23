const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(), S = process.argv[2];
  await Promise.all([[1280, 'light'], [400, 'light'], [700, 'dark']].map(async ([w, t]) => {
    const c = await b.newContext({ viewport: { width: w, height: 860 }, colorScheme: t }), p = await c.newPage();
    p.on('pageerror', e => console.log('ERROR', w, p.url(), e.message));
    for (const r of process.argv.slice(3)) { await p.goto('http://127.0.0.1:8123/index.html#' + r); await p.reload(); await p.waitForTimeout(300);
      const o = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth); if (o > 0) console.log('DESBORDE', w, r, o); const x = await p.evaluate(() => (document.body.innerText.match(/\[object|undefined|NaN/g) || []).length); if (x) console.log('TEXTO ROTO', w, r, x);
      await p.screenshot({ path: `${S}/cap/${w}-${r}.png`, fullPage: true }); } }));
  await b.close(); })();
