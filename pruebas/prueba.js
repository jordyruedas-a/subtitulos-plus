const { chromium } = require('playwright');
const path = require('path');
const EXT = path.resolve(__dirname, '..');
const URL = 'https://www.miruro.tv/watch/ATKG9eVOviQH8vfPJwZzGCCjpmCYAfQ2/tokyo-revengers?ep=7&audio=dub';
(async () => {
  const ctx = await chromium.launchPersistentContext(path.join(__dirname, 'perfil-ext'), {
    headless: false, executablePath: process.env.CHROMIUM || undefined, viewport: { width: 1400, height: 850 },
    args: ['--disable-extensions-except=' + EXT, '--load-extension=' + EXT],
  });
  let sw = ctx.serviceWorkers()[0] || await ctx.waitForEvent('serviceworker');
  const fuente = process.argv[2] || 'traducir';
  await sw.evaluate(f => chrome.storage.sync.set({ activo: true, fuente: f, tam: 90, color: '#ffd84d' }), fuente);
  const page = ctx.pages()[0] || await ctx.newPage();
  ctx.on('page', p => { if (p !== page) p.close().catch(() => {}); });
  await page.goto(URL, { waitUntil: 'domcontentloaded' });
  let fr = null;
  for (let i = 0; i < 40 && !fr; i++) {
    await page.waitForTimeout(1000);
    for (const f of page.frames()) {
      if (!/strm\.cx/.test(f.url())) continue;
      if (await f.evaluate(() => !!document.querySelector('video')).catch(() => false)) fr = f;
    }
  }
  if (!fr) { console.log('sin video'); await page.screenshot({ path: 'sin_video.png' }); await ctx.close(); return; }
  await fr.evaluate(() => { const v = document.querySelector('video'); v.muted = true; v.play(); setTimeout(() => { v.currentTime = 16; const t = document.querySelector('media-player').textTracks.toArray().find(t => t.label === 'English'); if (t) t.mode = 'showing'; }, 1500); });
  const vistos = [];
  for (let i = 0; i < 16; i++) {
    await page.waitForTimeout(i < 6 ? 800 : 2500);
    const r = await fr.evaluate(() => {
      const cue = document.querySelector('media-captions [data-part="cue"]');
      const es = document.querySelector('media-captions .subes-linea');
      const caja = document.querySelector('media-captions [data-part="cue-display"]');
      const cap = document.querySelector('media-captions');
      const v = document.querySelector('video');
      return { t: v.currentTime.toFixed(1), en: cue && cue.textContent, es: es && es.style.display !== 'none' ? es.textContent : null,
        dentro: caja ? (caja.getBoundingClientRect().bottom <= v.getBoundingClientRect().bottom + 1) : null,
        rc: caja && [caja.getBoundingClientRect().top|0, caja.getBoundingClientRect().bottom|0, cap.getBoundingClientRect().bottom|0, v.getBoundingClientRect().bottom|0, caja.style.marginTop, getComputedStyle(caja).top, getComputedStyle(caja).bottom] };
    });
    vistos.push(r);
    console.log(JSON.stringify(r));
    if (r.en && r.es && (i === 3 || i === 9)) { await page.waitForTimeout(300); await fr.locator('media-player').screenshot({ path: 'prueba_' + fuente + '_' + i + '.png' }); }
  }
  const ok = vistos.filter(v => v.en && v.es).length, conTexto = vistos.filter(v => v.en).length;
  console.log('TRADUCIDAS', await fr.evaluate(() => document.documentElement.dataset.subesTrad));
  console.log('RESUMEN', fuente, 'con subtitulo:', conTexto, 'con español:', ok);
  await ctx.close();
})();
