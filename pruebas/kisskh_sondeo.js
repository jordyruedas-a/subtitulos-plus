const { chromium } = require('playwright');
const path = require('path'); const fs = require('fs');
const URL = 'https://kisskh.co/Drama/Teach-You-a-Lesson--2026-/Episode-1?id=12864&ep=214619&page=0&pageSize=100';
(async () => {
  const ctx = await chromium.launchPersistentContext(path.join(__dirname, 'perfil-kisskh'), { headless: false, executablePath: process.env.CHROMIUM || undefined, viewport: { width: 1300, height: 850 } });
  const page = ctx.pages()[0] || await ctx.newPage();
  ctx.on('page', p => { if (p !== page) p.close().catch(() => {}); });
  const subs = [];
  page.on('response', r => { const u = r.url(); if (/sub|\.srt|\.vtt|\.ass|\.txt1?|caption/i.test(u) && !/\.js|\.css|image/.test(u)) subs.push(r.status() + ' ' + u.slice(0, 160)); });
  await page.goto(URL, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(15000);
  const info = await page.evaluate(() => {
    const v = document.querySelector('video');
    const out = { frames: [...document.querySelectorAll('iframe')].map(f => f.src.slice(0, 120)), video: !!v };
    if (v) {
      out.tracks = [...v.textTracks].map(t => ({ k: t.kind, l: t.label, lang: t.language, m: t.mode, n: t.cues ? t.cues.length : -1 }));
      out.trackEls = [...v.querySelectorAll('track')].map(t => t.outerHTML.slice(0, 200));
      let p = v.parentElement, cadena = [];
      for (let i = 0; i < 6 && p; i++, p = p.parentElement) cadena.push(p.tagName + '.' + p.className);
      out.padres = cadena;
      out.hermanos = [...v.parentElement.querySelectorAll('*')].filter(e => e.children.length < 3 && e.textContent.trim()).slice(0, 30).map(e => e.tagName + '.' + e.className + ': ' + e.textContent.trim().slice(0, 60));
    }
    return out;
  });
  console.log(JSON.stringify(info, null, 1));
  console.log('SUBS', subs.slice(0, 20).join('\n'));
  await page.screenshot({ path: path.join(__dirname, 'kisskh_1.png') });
  await ctx.close();
})();
