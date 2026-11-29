const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const ctx = await chromium.launchPersistentContext(path.join(__dirname, 'perfil'), { headless: false, executablePath: process.env.CHROMIUM || undefined, viewport: { width: 1400, height: 850 } });
  const page = ctx.pages()[0];
  ctx.on('page', p => { if (p !== page) p.close().catch(() => {}); });
  await page.goto('https://www.miruro.tv/watch/ATKG9eVOviQH8vfPJwZzGCCjpmCYAfQ2/tokyo-revengers?ep=7&audio=dub', { waitUntil: 'domcontentloaded' });
  let fr; for (let i = 0; i < 40 && !fr; i++) { await page.waitForTimeout(1000); for (const f of page.frames()) if (/strm\.cx/.test(f.url()) && await f.evaluate(() => !!document.querySelector('video')).catch(() => 0)) fr = f; }
  await fr.evaluate(() => { const v = document.querySelector('video'); v.muted = true; v.currentTime = 16; v.play(); });
  await fr.waitForSelector('media-captions [data-part="cue"]', { state: 'attached', timeout: 20000 });
  console.log(JSON.stringify(await fr.evaluate(() => {
    const pick = (e, ks) => { const c = getComputedStyle(e); return Object.fromEntries(ks.map(k => [k, c[k]])); };
    const K = ['display', 'position', 'top', 'bottom', 'height', 'flexDirection', 'justifyContent', 'alignItems', 'transform', 'boxSizing', 'whiteSpace', 'textAlign', 'backgroundColor', 'padding', 'fontSize', 'lineHeight'];
    const cap = document.querySelector('media-captions'), d = cap.querySelector('[data-part="cue-display"]'), c = cap.querySelector('[data-part="cue"]');
    const rules = [];
    for (const s of document.styleSheets) { try { for (const r of s.cssRules) if (/cue-display|data-part="cue"|data-part=cue/.test(r.cssText)) rules.push(r.cssText.slice(0, 400)); } catch (e) { } }
    return { cap: pick(cap, K), d: pick(d, K), c: pick(c, K), rules: rules.slice(0, 12) };
  }), null, 1));
  await ctx.close();
})();
