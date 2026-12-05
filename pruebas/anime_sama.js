// Prueba real: anime-sama (subtítulos quemados) con la extensión cargada en Chromium.
// Uso: node pruebas/anime_sama.js [lector 0|1|2] [segundo inicial]
const path = require('path');
const { chromium } = require('playwright');
const EXT = path.resolve(__dirname, '..');
const URL_EP = process.env.URL_EP || 'https://anime-sama.to/catalogue/naruto/saison1/vostfr/';
(async () => {
  const perfil = path.join(__dirname, 'perfil-as-' + Date.now());
  const ctx = await chromium.launchPersistentContext(perfil, {
    headless: false, executablePath: process.env.CHROMIUM,
    args: ['--disable-extensions-except=' + EXT, '--load-extension=' + EXT, '--autoplay-policy=no-user-gesture-required'],
    viewport: { width: 1280, height: 800 }
  });
  const p = await ctx.newPage();
  await p.goto(URL_EP, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await p.waitForTimeout(6000);
  const lect = +(process.argv[2] || 0);
  if (lect) { await p.selectOption('#selectLecteurs', { index: lect }).catch(() => {}); await p.waitForTimeout(6000); }
  let f = null;
  for (let i = 0; i < 20 && !f; i++) {
    for (const fr of p.frames()) if (await fr.evaluate(() => !!document.querySelector('video')).catch(() => false)) { f = fr; break; }
    if (!f) await p.waitForTimeout(1000);
  }
  console.log('reproductor:', f && new URL(f.url()).host);
  await f.evaluate(async (t) => { const v = document.querySelector('video'); v.muted = true; await v.play().catch(() => {}); await new Promise(r => setTimeout(r, 3000)); v.currentTime = t; }, +(process.argv[3] || 150));
  await p.locator('iframe[src*="ansembed"], iframe[src*="uqload"], iframe[src*="vidmoly"]').first().scrollIntoViewIfNeeded().catch(() => {});
  const vistos = new Map();
  const fin = Date.now() + +(process.env.SEG || 60) * 1000;
  while (Date.now() < fin) {
    const r = await f.evaluate(() => { const c = document.querySelector('.subes-quemado'); const v = document.querySelector('video'); return { t: v && v.currentTime, fr: c && !c.hidden ? c.dataset.original : '', es: c && !c.hidden ? c.textContent : '' }; }).catch(() => null);
    if (r && r.es && !vistos.has(r.fr)) { vistos.set(r.fr, r.es); console.log(Math.round(r.t) + 's | ' + r.fr + '  =>  ' + r.es); }
    if (process.env.FOTO && vistos.size >= 9) break;
    await p.waitForTimeout(400);
  }
  if (process.env.FOTO) { await f.evaluate(() => document.querySelector('video').pause()); await p.waitForTimeout(500); await p.screenshot({ path: process.env.FOTO }); }
  console.log('TOTAL', vistos.size);
  await ctx.close();
  require('fs').rmSync(perfil, { recursive: true, force: true });
})();
