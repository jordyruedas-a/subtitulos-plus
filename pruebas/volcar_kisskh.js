// Vuelca las frases (pista nativa) de un episodio de kisskh a drama.json para medir la traducción.
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const URL = process.argv[2] || 'https://kisskh.co/Drama/Teach-You-a-Lesson--2026-/Episode-1?id=12864&ep=214619&page=0&pageSize=100';
(async () => {
  const exe = process.env.CHROMIUM || undefined;
  const ctx = await chromium.launchPersistentContext(path.join(__dirname, 'perfil-volcar'), { headless: false, executablePath: exe, viewport: { width: 1200, height: 800 } });
  const page = ctx.pages()[0] || await ctx.newPage();
  ctx.on('page', p => { if (p !== page) p.close().catch(() => {}); });
  await page.goto(URL, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => { const v = document.querySelector('video'); return v && v.textTracks.length && [...v.textTracks].some(t => t.cues && t.cues.length > 50); }, null, { timeout: 90000 });
  const cues = await page.evaluate(() => { const v = document.querySelector('video'); const t = [...v.textTracks].find(t => t.cues && t.cues.length > 50);
    return { label: t.label, lang: t.language, cues: [...t.cues].map(c => ({ s: c.startTime, e: c.endTime, t: c.text })) }; });
  fs.writeFileSync(path.join(__dirname, process.argv[3] || 'drama.json'), JSON.stringify(cues, null, 1));
  console.log(cues.label, cues.lang, cues.cues.length);
  await ctx.close();
})();
