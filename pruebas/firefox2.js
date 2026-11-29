// Firefox: Subtítulos+ en kisskh (pistas nativas del <video>).
const { Builder, By } = require('selenium-webdriver');
const firefox = require('selenium-webdriver/firefox');
const path = require('path'); const fs = require('fs');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const opt = new firefox.Options().windowSize({ width: 1300, height: 900 });
  opt.setPreference('media.autoplay.default', 0);
  const d = await new Builder().forBrowser('firefox').setFirefoxOptions(opt).build();
  try {
    await d.installAddon(path.resolve(__dirname, '..'), true);
    const main = await d.getWindowHandle();
    await d.get('https://kisskh.co/Drama/Teach-You-a-Lesson--2026-/Episode-1?id=12864&ep=214619&page=0&pageSize=100');
    for (let i = 0; i < 60; i++) { if (await d.executeScript('const v=document.querySelector("video"); return !!(v && v.textTracks.length && v.textTracks[0].cues && v.textTracks[0].cues.length>50)')) break; await sleep(1000); }
    await d.executeScript('const v=document.querySelector("video"); v.muted=true; v.currentTime=300; v.play();');
    let con = 0, total = 0;
    for (let i = 0; i < 10; i++) {
      await sleep(2500);
      for (const h of await d.getAllWindowHandles()) if (h !== main) { await d.switchTo().window(h); await d.close(); await d.switchTo().window(main); }
      const a = await d.executeScript(`const c=document.querySelector('.subes-capa'); const t=document.querySelector('video').textTracks[0];
        if(!c||c.hidden) return {modo:t.mode, frases:[]};
        return {modo:t.mode, frases:[...c.querySelectorAll('.subes-capa-frase')].map(f=>{const es=f.querySelector('.subes-capa-es'); return [f.querySelector('.subes-capa-en').textContent, es&&es.textContent, es&&getComputedStyle(es).color];})};`);
      if (a.frases.length) { total++; if (a.frases.every(x => x[1])) con++; console.log(JSON.stringify(a)); }
      if (a.frases.length && !global.f) { global.f = 1; await d.executeScript('document.querySelector("video").pause()'); await sleep(500);
        fs.writeFileSync('firefox_kisskh.png', await d.takeScreenshot(), 'base64'); await d.executeScript('document.querySelector("video").play()'); }
    }
    console.log('KISSKH firefox con subtítulo:', total, 'con español:', con);
  } finally { await d.quit(); }
})();
