const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const ctx = await chromium.launchPersistentContext(path.join(__dirname, 'perfil'), { headless: false, executablePath: process.env.CHROMIUM || undefined, viewport: { width: 1400, height: 850 } });
  const page = ctx.pages()[0] || await ctx.newPage();
  ctx.on('page', p => { if (p !== page) p.close().catch(() => {}); });
  await page.goto(process.argv[2], { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(8000);
  const fr = page.frames().find(f => /strm\.cx/.test(f.url()));
  await fr.evaluate(() => { const v = document.querySelector('video'); v.muted = true; v.play(); });
  for (let i = 0; i < 4; i++) {
    await page.waitForTimeout(5000);
    console.log(JSON.stringify(await fr.evaluate(() => {
      const c = document.querySelector('media-captions');
      const p = document.querySelector('media-player');
      const tt = p && p.textTracks;
      let tracks = null;
      try { tracks = tt && tt.toArray().map(t => ({ id: t.id, label: t.label, lang: t.language, mode: t.mode, src: (t.src || '').slice(0, 80), type: t.type, n: t.cues && t.cues.length, ready: t.readyState })); } catch (e) { tracks = 'err ' + e; }
      return { html: c && c.outerHTML.slice(0, 800), t: document.querySelector('video').currentTime, tracks, trackSrcs: [...document.querySelectorAll('track')].map(t => t.getAttribute('src')?.slice(0, 90)) };
    }), null, 0));
  }
  await ctx.close();
})();
