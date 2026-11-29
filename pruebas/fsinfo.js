const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const ctx = await chromium.launchPersistentContext(path.join(__dirname, 'perfil'), { headless: false, executablePath: process.env.CHROMIUM || undefined, viewport: null, args: ['--window-size=1400,900'] });
  const page = ctx.pages()[0];
  ctx.on('page', p => { if (p !== page) p.close().catch(() => {}); });
  await page.goto('https://www.miruro.tv/watch/ATKG9eVOviQH8vfPJwZzGCCjpmCYAfQ2/tokyo-revengers?ep=7&audio=dub', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(10000);
  console.log(await page.evaluate(() => { const f = document.querySelector('strmcx-embed').shadowRoot.querySelector('iframe'); return [...f.attributes].map(a => a.name + '=' + (a.name === 'src' ? '…' : a.value)).join(' ; ') + ' | fsEnabled top=' + document.fullscreenEnabled; }));
  const fr = page.frames().find(f => /strm\.cx/.test(f.url()));
  console.log('fsEnabled iframe=', await fr.evaluate(() => document.fullscreenEnabled));
  await ctx.close();
})();
