// Vuelca las frases crudas (pista inglés y español) del episodio a frases.json
const { chromium } = require('playwright');
const path = require('path'); const fs = require('fs');
const URL = process.argv[2] || 'https://www.miruro.tv/watch/ATKG9eVOviQH8vfPJwZzGCCjpmCYAfQ2/tokyo-revengers?ep=7&audio=dub';
(async () => {
  const ctx = await chromium.launchPersistentContext(path.join(__dirname, 'perfil-volcar'), { headless: false, executablePath: process.env.CHROMIUM || undefined, viewport: { width: 1200, height: 800 } });
  const page = ctx.pages()[0] || await ctx.newPage();
  ctx.on('page', p => { if (p !== page) p.close().catch(() => {}); });
  await page.goto(URL, { waitUntil: 'domcontentloaded' });
  let out = null;
  for (let i = 0; i < 50 && !out; i++) {
    await page.waitForTimeout(1000);
    for (const f of page.frames()) {
      if (!/strm\.cx/.test(f.url())) continue;
      out = await f.evaluate(() => {
        const p = document.querySelector('media-player'); if (!p) return null;
        const ts = p.textTracks.toArray();
        ts.forEach(t => { if (t.mode === 'disabled') t.mode = 'hidden'; });
        const r = ts.map(t => ({ label: t.label, lang: t.language, cues: (t.cues ? Array.from(t.cues) : []).map(c => ({ s: c.startTime, e: c.endTime, t: c.text })) }));
        return r.some(t => t.cues.length > 50) ? r : null;
      }).catch(() => null);
      if (out) break;
    }
  }
  fs.writeFileSync(path.join(__dirname, 'frases.json'), JSON.stringify(out, null, 1));
  console.log(out ? out.map(t => t.label + ' ' + t.cues.length).join(' | ') : 'nada');
  await ctx.close();
})();
