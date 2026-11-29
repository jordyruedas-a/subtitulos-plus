const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const ctx = await chromium.launchPersistentContext(path.join(__dirname, 'perfil'), { headless: false, executablePath: process.env.CHROMIUM || undefined, viewport: { width: 1400, height: 850 } });
  ctx.on('page', p => { if (p !== page) p.close().catch(() => {}); });
  const page = ctx.pages()[0] || await ctx.newPage();
  await page.goto(process.argv[2], { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(8000);
  for (const f of page.frames()) console.log('FRAME', f.url().slice(0, 90));
  const fr = page.frames().find(f => /strm\.cx/.test(f.url()));
  if (!fr) { console.log('sin frame strm'); await ctx.close(); return; }
  const info = async () => fr.evaluate(() => {
    function all(root, acc = []) { for (const x of root.querySelectorAll('*')) { acc.push(x); if (x.shadowRoot) all(x.shadowRoot, acc); } return acc; }
    const els = all(document);
    const v = els.filter(x => x.tagName === 'VIDEO');
    return {
      title: document.title,
      vids: v.map(x => ({ paused: x.paused, t: x.currentTime, tracks: [...x.textTracks].map(t => [t.kind, t.label, t.language, t.mode, t.cues && t.cues.length]), trackEls: [...x.querySelectorAll('track')].map(t => t.label + '|' + t.srclang) })),
      players: [...new Set(els.map(e => e.tagName.toLowerCase()).filter(t => t.includes('-')))].slice(0, 30),
      caps: els.filter(e => /caption|subtit|cue|track/i.test(String(e.className) + ' ' + e.tagName + ' ' + (e.getAttribute && (e.getAttribute('data-part') || '')))).slice(0, 15).map(e => e.tagName + '.' + String(e.className).slice(0, 60) + ' [' + (e.textContent || '').slice(0, 60) + ']'),
    };
  });
  console.log(JSON.stringify(await info(), null, 1));
  // intentar reproducir
  await fr.evaluate(() => { const v = document.querySelector('video'); if (v) { v.muted = true; v.play().catch(e => 'err ' + e); } });
  await page.waitForTimeout(15000);
  console.log(JSON.stringify(await info(), null, 1));
  await page.screenshot({ path: 'sondeo.png' });
  await ctx.close();
})();
