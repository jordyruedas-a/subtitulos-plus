// Prueba real en Firefox: anime-sama (subtítulos quemados) con el .xpi instalado (temporal).
// Uso: node pruebas/anime_sama_ff.js [segundo inicial]
const path = require('path');
const { Builder, By } = require('selenium-webdriver');
const ff = require('selenium-webdriver/firefox');
const EXT = path.resolve(__dirname, '..');
(async () => {
  const opt = new ff.Options().setBinary(process.env.FIREFOX || 'C:/Program Files/Mozilla Firefox/firefox.exe').windowSize({ width: 1280, height: 860 });
  opt.setPreference('media.autoplay.default', 0);
  const d = await new Builder().forBrowser('firefox').setFirefoxOptions(opt).build();
  const vistos = new Map();
  try {
    await d.installAddon(EXT, true); // carpeta del repo, instalada como temporal
    await d.get(process.env.URL_EP || 'https://anime-sama.to/catalogue/naruto/saison1/vostfr/');
    await new Promise(r => setTimeout(r, 8000));
    let marco = null;
    for (let i = 0; i < 20 && !marco; i++) {
      for (const f of await d.findElements(By.css('iframe'))) {
        const src = await f.getAttribute('src').catch(() => '');
        if (/ansembed|vidmoly|uqload|voe/i.test(src || '')) { marco = f; break; }
      }
      if (!marco) await new Promise(r => setTimeout(r, 1000));
    }
    await d.executeScript('arguments[0].scrollIntoView({block:"center"})', marco);
    await d.switchTo().frame(marco);
    await d.executeScript(`const v=document.querySelector('video'); v.muted=true; v.play().catch(()=>{}); setTimeout(()=>{v.currentTime=${+(process.argv[2] || 150)}},3000);`);
    const fin = Date.now() + +(process.env.SEG || 70) * 1000;
    while (Date.now() < fin) {
      const r = await d.executeScript(`const c=document.querySelector('.subes-quemado'); const v=document.querySelector('video'); return {t:v&&v.currentTime, fr:c&&!c.hidden?c.dataset.original:'', es:c&&!c.hidden?c.textContent:''}`).catch(() => null);
      if (r && r.es && !vistos.has(r.fr)) { vistos.set(r.fr, r.es); console.log(Math.round(r.t) + 's | ' + r.fr + '  =>  ' + r.es); }
      await new Promise(r => setTimeout(r, 400));
    }
  } finally { await d.quit(); }
  console.log('TOTAL', vistos.size);
})();
