const { chromium } = require('playwright');
const path = require('path');
const EXT = path.resolve(__dirname, '..');
(async () => {
  const ctx = await chromium.launchPersistentContext(path.join(__dirname, 'perfil-ext'), { headless: false, executablePath: process.env.CHROMIUM || undefined, viewport: null,
    args: ['--disable-extensions-except=' + EXT, '--load-extension=' + EXT, '--window-size=1400,900'] });
  const sw = ctx.serviceWorkers()[0] || await ctx.waitForEvent('serviceworker');
  const set = c => sw.evaluate(c => chrome.storage.sync.set(c), c);
  await set({ activo: true, fuente: 'traducir', tam: 90, color: '#ffd84d' });
  const page = ctx.pages()[0];
  ctx.on('page', p => { if (p !== page) p.close().catch(() => {}); });
  await page.goto('https://www.miruro.tv/watch/ATKG9eVOviQH8vfPJwZzGCCjpmCYAfQ2/tokyo-revengers?ep=7&audio=dub', { waitUntil: 'domcontentloaded' });
  let fr; for (let i = 0; i < 40 && !fr; i++) { await page.waitForTimeout(1000); for (const f of page.frames()) if (/strm\.cx/.test(f.url()) && await f.evaluate(() => !!document.querySelector('video')).catch(() => 0)) fr = f; }
  for (const f of [page, fr]) await f.addStyleTag({ content: '#dontfoid{display:none!important;pointer-events:none!important}' });
  await fr.evaluate(() => { const v = document.querySelector('video'); v.muted = true; v.play(); });
  await page.waitForTimeout(5000);
  await fr.evaluate(() => { const t = document.querySelector('media-player').textTracks.toArray().find(t => t.label === 'English'); if (t) t.mode = 'showing'; });
  await page.waitForTimeout(3000);
  const ver = async (t, nombre) => {
    await fr.evaluate(t => { const v = document.querySelector('video'); v.currentTime = t - 0.6; v.play(); }, t);
    await page.waitForTimeout(600); await fr.evaluate(() => document.querySelector('video').pause()); await page.waitForTimeout(2500);
    const r = await fr.evaluate(() => [...document.querySelectorAll('media-captions [data-part="cue"]')].map(c => { const e = c.querySelector('.subes-linea'); return { es: e && !e.hidden ? e.textContent : '(nada)' }; }));
    console.log(nombre, t, JSON.stringify(r));
    await fr.locator('media-player').screenshot({ path: 'extra_' + nombre + '_' + t + '.png' });
  };
  // 1) Pantalla completa con el botón del reproductor
  await page.evaluate(() => { const e = document.querySelector('strmcx-embed'); e.style.cssText += ';position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;z-index:2147483647!important;background:#000'; });
  await page.waitForTimeout(1500);
  console.log('tamano', JSON.stringify(await fr.evaluate(() => [innerWidth, innerHeight])));
  await ver(55, 'fullscreen');
  await page.evaluate(() => { const e = document.querySelector('strmcx-embed'); e.style.cssText = e.style.cssText.replace(/position:fixed.*$/,''); }); await page.waitForTimeout(1500);
  // 2) Apagar
  await set({ activo: false }); await page.waitForTimeout(800);
  await ver(55, 'apagado');
  // 3) Pista en español del video
  await set({ activo: true, fuente: 'pista' }); await page.waitForTimeout(5000);
  await ver(55, 'pista');
  await ver(19.5, 'pista');
  console.log('pistas', await fr.evaluate(() => [...document.querySelector('media-player').textTracks.toArray()].map(t => t.label + ':' + t.mode + ':' + (t.cues ? t.cues.length : 0)).join(' | ')));
  await ctx.close();
})();
