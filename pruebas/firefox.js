const { Builder, By } = require('selenium-webdriver');
const firefox = require('selenium-webdriver/firefox');
const path = require('path');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const opt = new firefox.Options().windowSize({ width: 1400, height: 900 });
  opt.setPreference('media.autoplay.default', 0);
  const d = await new Builder().forBrowser('firefox').setFirefoxOptions(opt).build();
  try {
    const id = await d.installAddon(path.resolve(__dirname, '..'), true);
    console.log('addon', id);
    const main = await d.getWindowHandle();
    await d.get('https://www.miruro.tv/watch/ATKG9eVOviQH8vfPJwZzGCCjpmCYAfQ2/tokyo-revengers?ep=7&audio=dub');
    let ifr = null;
    for (let i = 0; i < 40 && !ifr; i++) {
      await sleep(1000);
      try { const host = await d.findElement(By.css('strmcx-embed')); const sr = await host.getShadowRoot(); ifr = await sr.findElement(By.css('iframe')); } catch (e) { }
    }
    await d.switchTo().frame(ifr);
    for (let i = 0; i < 30; i++) { if (await d.executeScript('return !!document.querySelector("video")')) break; await sleep(1000); }
    await d.executeScript(`const v=document.querySelector('video'); v.muted=true; v.play(); setTimeout(()=>{ v.currentTime=16; try{ const t=document.querySelector('media-player').textTracks.toArray().find(t=>t.label==='English'); if(t) t.mode='showing'; }catch(e){} },1500);`);
    let con = 0, total = 0;
    for (let i = 0; i < 14; i++) {
      await sleep(1500);
      // cerrar pestañas de anuncios
      for (const h of await d.getAllWindowHandles()) if (h !== main) { await d.switchTo().window(h); await d.close(); await d.switchTo().window(main); await d.switchTo().frame(ifr).catch(() => {}); }
      const r = await d.executeScript(`const c=[...document.querySelectorAll('media-captions [data-part="cue"]')]; return c.map(e=>{const s=e.querySelector('.subes-linea'); return [e.firstChild && e.firstChild.textContent, s && !s.hidden ? s.textContent : null];});`);
      if (r.length) { total++; if (r.every(x => x[1])) con++; console.log(JSON.stringify(r)); }
      if (r.length >= 1 && r.every(x => x[1]) && !global.f && i > 2) { global.f = 1; const png = await (await d.findElement(By.css('media-player'))).takeScreenshot(); require('fs').writeFileSync('firefox.png', png, 'base64'); }
    }
    console.log('RESUMEN firefox con subtitulo:', total, 'con español:', con);
  } finally { await d.quit(); }
})();
