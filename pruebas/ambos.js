// v1.2.0: misma página local en Chrome (Playwright + --load-extension) y Firefox (Selenium + installAddon temporal).
// Pistas: en2 (oración partida en 2 subtítulos + "Mr. Park") y fr (francés). Lee la capa de la extensión en 3 momentos.
const path = require('path');
const iniciar = require('./servidor');
const EXT = path.resolve(__dirname, '..');
const LEER = `const v=document.getElementById('v'); const c=document.querySelector('.subes-capa');
  return c && !c.hidden ? [...c.querySelectorAll('.subes-capa-frase')].map(f=>[f.querySelector('.subes-capa-en').textContent,(f.querySelector('.subes-capa-es')||{}).textContent||'']) : [];`;
const MOMENTOS = [1.2, 4.6, 8.7];

async function chrome() {
  const { chromium } = require('playwright');
  const exe = process.env.CHROMIUM || undefined; // opcional: ruta a un Chromium que permita --load-extension
  const perfil = path.join(__dirname, 'perfil-ambos');
  require('fs').rmSync(perfil, { recursive: true, force: true }); // perfil limpio en cada corrida
  const ctx = await chromium.launchPersistentContext(perfil, { headless: false, executablePath: exe, viewport: { width: 1000, height: 640 },
    args: ['--disable-extensions-except=' + EXT, '--load-extension=' + EXT, '--autoplay-policy=no-user-gesture-required'] });
  const sw = ctx.serviceWorkers()[0] || await ctx.waitForEvent('serviceworker', { timeout: 60000 });
  await sw.evaluate(() => chrome.storage.sync.set({ activo: true, fuente: 'traducir' }));
  const page = ctx.pages()[0];
  const res = {};
  for (const pista of ['en2', 'fr']) {
    await page.goto('http://localhost:8790/?pista=' + pista); await page.waitForTimeout(3000);
    res[pista] = [];
    for (const t of MOMENTOS) {
      await page.evaluate(t => { const v = document.getElementById('v'); v.currentTime = t; v.play().catch(()=>{}); }, t); await page.waitForTimeout(900);
      res[pista].push(await page.evaluate(new Function(LEER)));
    }
  }
  await ctx.close(); return res;
}

async function firefox() {
  const { Builder } = require('selenium-webdriver');
  const ff = require('selenium-webdriver/firefox');
  const opt = (process.env.FIREFOX ? new ff.Options().setBinary(process.env.FIREFOX) : new ff.Options()).windowSize({ width: 1100, height: 760 });
  opt.setPreference('media.autoplay.default', 0);
  const d = await new Builder().forBrowser('firefox').setFirefoxOptions(opt).build();
  const res = {};
  try {
    await d.installAddon(EXT, true); // la carpeta del repo como complemento temporal
    await new Promise(r => setTimeout(r, 2000));
    for (const pista of ['en2', 'fr']) {
      await d.get('http://localhost:8790/?pista=' + pista); await new Promise(r => setTimeout(r, 4000));
      res[pista] = [];
      for (const t of MOMENTOS) {
        await d.executeScript(`const v=document.getElementById('v'); v.currentTime=${t}; v.play().catch(()=>{});`); await new Promise(r => setTimeout(r, 2000));
        res[pista].push(await d.executeScript(LEER));
      }
    }
  } finally { await d.quit(); }
  return res;
}

(async () => {
  const srv = await iniciar();
  const quien = process.argv[2] || 'ambos';
  const r = {};
  if (quien !== 'firefox') r.chrome = await chrome();
  if (quien !== 'chrome') r.firefox = await firefox();
  srv.close();
  for (const [nav, x] of Object.entries(r)) for (const [p, ms] of Object.entries(x)) ms.forEach((m, i) => console.log(nav.padEnd(8), p.padEnd(4), MOMENTOS[i] + 's', JSON.stringify(m)));
  const todo = Object.values(r).flatMap(x => Object.values(x).flat());
  console.log(todo.length && todo.every(m => m.length && m.every(f => f[1])) ? 'RESULTADO: OK (todas las frases con español)' : 'RESULTADO: FALTAN TRADUCCIONES');
})();
