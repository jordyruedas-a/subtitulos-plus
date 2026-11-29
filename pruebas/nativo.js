const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const EXT = path.resolve(__dirname, '..');
(async () => {
  const ctx = await chromium.launchPersistentContext(path.join(__dirname, 'perfil-nativo'), { headless: false, executablePath: process.env.CHROMIUM || undefined, viewport: { width: 1000, height: 640 },
    args: ['--disable-extensions-except=' + EXT, '--load-extension=' + EXT, '--autoplay-policy=no-user-gesture-required'] });
  const sw = ctx.serviceWorkers()[0] || await ctx.waitForEvent('serviceworker');
  await sw.evaluate(() => chrome.storage.sync.set({ activo: true, fuente: 'traducir', tam: 90, color: '#ffd84d' }));
  await ctx.route('https://prueba.local/**', r => {
    const u = new URL(r.request().url());
    if (u.pathname === '/') return r.fulfill({ contentType: 'text/html', body: '<!doctype html><body style="margin:0;background:#111"><video id=v src="/v.mp4" muted autoplay controls width=854 height=480><track default kind=subtitles srclang=en label=English src="/en.vtt"></video></body>' });
    if (u.pathname === '/v.mp4') return r.fulfill({ contentType: 'video/mp4', body: fs.readFileSync(path.join(__dirname, 'nativo.mp4')) });
    if (u.pathname === '/en.vtt') return r.fulfill({ contentType: 'text/vtt', body: fs.readFileSync(path.join(__dirname, 'en.vtt')) });
    r.fulfill({ status: 404 });
  });
  const page = ctx.pages()[0];
  await page.goto('https://prueba.local/');
  await page.waitForTimeout(5500);
  console.log(JSON.stringify(await page.evaluate(() => [...document.getElementById('v').textTracks].map(t => ({ l: t.label, m: t.mode, cues: t.cues ? [...t.cues].map(c => c.text) : null, act: t.activeCues ? [...t.activeCues].map(c => c.text) : null })))));
  await page.screenshot({ path: 'nativo.png' });
  await ctx.close();
})();
