const { chromium } = require('playwright');
const path = require('path');
const EXT = path.resolve(__dirname, '..');
const URL = 'https://kisskh.co/Drama/Teach-You-a-Lesson--2026-/Episode-1?id=12864&ep=214619&page=0&pageSize=100';
const movil = process.argv[2] === 'movil';
(async () => {
  const o = { headless: false, executablePath: process.env.CHROMIUM || undefined, args: ['--disable-extensions-except=' + EXT, '--load-extension=' + EXT, '--autoplay-policy=no-user-gesture-required'] };
  Object.assign(o, movil ? { viewport: { width: 412, height: 860 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : { viewport: { width: 1300, height: 850 } });
  const ctx = await chromium.launchPersistentContext(path.join(__dirname, 'perfil-kisskh-ext' + (movil ? '-m' : '')), o);
  const sw = ctx.serviceWorkers()[0] || await ctx.waitForEvent('serviceworker');
  await sw.evaluate(() => chrome.storage.sync.set({ activo: true, fuente: 'traducir', tam: 90, color: '#ffd84d' }));
  const page = ctx.pages()[0] || await ctx.newPage();
  ctx.on('page', p => { if (p !== page) p.close().catch(() => {}); });
  await page.goto(URL, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => { const v = document.querySelector('video'); return v && v.textTracks.length && v.textTracks[0].cues && v.textTracks[0].cues.length > 50; }, null, { timeout: 60000 });
  await page.evaluate(() => { const v = document.querySelector('video'); v.muted = true; v.currentTime = 300; v.play().catch(() => {}); });
  const vistos = [];
  for (let i = 0; i < 12; i++) {
    await page.waitForTimeout(i ? 2500 : 4000);
    const r = await page.evaluate(() => {
      const v = document.querySelector('video'); const t = v.textTracks[0]; const c = document.querySelector('.subes-capa');
      const act = c && !c.hidden ? [...c.querySelectorAll('.subes-capa-frase')].map(f => [f.querySelector('.subes-capa-en').textContent, (f.querySelector('.subes-capa-es') || {}).textContent]) : [];
      return { t: v.currentTime.toFixed(1), modo: t.mode, act, trad: document.documentElement.dataset.subesTrad };
    });
    vistos.push(r); console.log(JSON.stringify(r));
    if (r.act.length && !vistos.foto) { vistos.foto = 1; await page.evaluate(() => document.querySelector('video').pause()); await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(__dirname, 'kisskh_' + (movil ? 'movil' : 'pc') + '.png') }); await page.evaluate(() => document.querySelector('video').play()); }
  }
  const con = vistos.filter(v => v.act.length), ok = con.filter(v => v.act.every(a => a[1]));
  console.log('RESUMEN con subtítulo:', con.length, 'con español:', ok.length);
  await ctx.close();
})();
