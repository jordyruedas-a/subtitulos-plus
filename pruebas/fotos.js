const { chromium } = require('playwright');
const path = require('path');
const EXT = path.resolve(__dirname, '..');
(async () => {
  const ctx = await chromium.launchPersistentContext(path.join(__dirname, 'perfil-ext'), { headless: false, executablePath: process.env.CHROMIUM || undefined, viewport: { width: 1400, height: 850 },
    args: ['--disable-extensions-except=' + EXT, '--load-extension=' + EXT] });
  const sw = ctx.serviceWorkers()[0] || await ctx.waitForEvent('serviceworker');
  const fuente = process.argv[2] || 'traducir';
  await sw.evaluate(f => chrome.storage.sync.set({ activo: true, fuente: f, tam: 90, color: '#ffd84d' }), fuente);
  const page = ctx.pages()[0];
  ctx.on('page', p => { if (p !== page) p.close().catch(() => {}); });
  await page.goto('https://www.miruro.tv/watch/ATKG9eVOviQH8vfPJwZzGCCjpmCYAfQ2/tokyo-revengers?ep=7&audio=dub', { waitUntil: 'domcontentloaded' });
  let fr; for (let i = 0; i < 40 && !fr; i++) { await page.waitForTimeout(1000); for (const f of page.frames()) if (/strm\.cx/.test(f.url()) && await f.evaluate(() => !!document.querySelector('video')).catch(() => 0)) fr = f; }
  for (const f of [page, fr]) await f.addStyleTag({ content: '#dontfoid{display:none!important;pointer-events:none!important}' });
  await fr.evaluate(() => { const v = document.querySelector('video'); v.muted = true; v.play(); });
  await page.waitForTimeout(6000);
  await fr.evaluate(() => { const t = document.querySelector('media-player').textTracks.toArray().find(t => t.label === 'English'); if (t) t.mode = 'showing'; });
  await page.waitForTimeout(3000);
  console.log('botones', await fr.evaluate(() => [...document.querySelectorAll('button,[role=button]')].map(b => (b.getAttribute('aria-label') || b.tagName)).filter(Boolean).slice(0, 30).join(' | ')));
  for (const t of (process.argv[3] || '18.3,19.5,55').split(',').map(Number)) {
    await fr.evaluate(t => { const v = document.querySelector('video'); v.currentTime = t - 0.6; v.play(); }, t);
    await page.waitForTimeout(600); await fr.evaluate(() => document.querySelector('video').pause()); await page.waitForTimeout(2500);
    const info = await fr.evaluate(() => [...document.querySelectorAll('media-captions [data-part="cue"]')].map(c => c.textContent));
    console.log(t, JSON.stringify(info));
    await fr.locator('media-player').screenshot({ path: `foto_${fuente}_${t}.png` });
  }
  await ctx.close();
})();
