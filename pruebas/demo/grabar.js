// Graba la demostración de Subtítulos+ para el README, con un video y subtítulos propios (pruebas/demo).
// La página se sirve en una dirección inventada; la extensión funciona en cualquier sitio.
// Uso: node pruebas/demo/grabar.js  → deja todo en docs/
const { chromium } = require('playwright');
const path = require('path'); const fs = require('fs'); const os = require('os');
const EXT = path.resolve(__dirname, '../..');
const DOCS = path.resolve(__dirname, '../../docs');
const BASE = 'https://demo.subtitulos-plus.test/';
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

const PAGINA = `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Episodio de ejemplo</title>
<style>body{margin:0;background:#0e0f13;color:#e8e9ee;font-family:system-ui,"Segoe UI",Roboto,sans-serif}
header{padding:14px 28px;color:#9097a6;font-weight:600}main{max-width:1060px;margin:0 auto;padding:0 20px 28px}
h1{font-size:20px;margin:6px 0 14px}video{width:100%;border-radius:14px;background:#000;display:block}</style></head>
<body><header>Reproductor de ejemplo · subtítulos nativos del &lt;video&gt;</header><main><h1>Episodio 1 · El regreso</h1>
<video id="v" src="video.mp4" muted playsinline><track kind="subtitles" srclang="en" label="English" src="en.vtt" default></video>
</main></body></html>`;

async function abrir(extra) {
  return chromium.launchPersistentContext(fs.mkdtempSync(path.join(os.tmpdir(), 'subs-demo-')), Object.assign({
    headless: false, executablePath: process.env.CHROMIUM || undefined,
    args: ['--disable-extensions-except=' + EXT, '--load-extension=' + EXT, '--autoplay-policy=no-user-gesture-required'],
  }, extra));
}
async function servir(ctx) {
  await ctx.route(BASE + '**', (r) => {
    const f = new URL(r.request().url()).pathname.replace(/^\//, '') || 'index.html';
    if (f === 'index.html') return r.fulfill({ contentType: 'text/html; charset=utf-8', body: PAGINA });
    const tipo = f.endsWith('.mp4') ? 'video/mp4' : f.endsWith('.vtt') ? 'text/vtt' : 'application/octet-stream';
    return r.fulfill({ contentType: tipo, body: fs.readFileSync(path.join(__dirname, f)) });
  });
}

(async () => {
  fs.mkdirSync(DOCS, { recursive: true });
  // 1) video de la demostración
  const ctx = await abrir({ viewport: { width: 1100, height: 720 }, recordVideo: { dir: os.tmpdir(), size: { width: 1100, height: 720 } } });
  const sw = ctx.serviceWorkers()[0] || await ctx.waitForEvent('serviceworker');
  await sw.evaluate(() => chrome.storage.sync.set({ activo: true, fuente: 'traducir', tam: 95, color: '#ffd84d' }));
  await servir(ctx);
  const page = ctx.pages()[0] || await ctx.newPage();
  await page.goto(BASE);
  await page.waitForFunction(() => { const v = document.getElementById('v'); return v && v.readyState >= 2 && v.textTracks[0].cues && v.textTracks[0].cues.length; });
  await page.waitForFunction(() => +document.documentElement.dataset.subesTrad >= 6, null, { timeout: 30000 });  // ya está todo traducido
  await page.evaluate(() => { const v = document.getElementById('v'); v.currentTime = 0; v.play(); });
  await espera(1500);
  await page.screenshot({ path: path.join(DOCS, 'reproductor.png') });
  await espera(5000);
  await sw.evaluate(() => chrome.storage.sync.set({ color: '#7fe3ff' }));       // el color cambia en vivo
  await espera(4500);
  await sw.evaluate(() => chrome.storage.sync.set({ color: '#ffd84d', tam: 110 })); // y el tamaño
  await espera(4800);
  const frases = await page.evaluate(() => [...document.querySelectorAll('.subes-capa-frase')].map((f) => f.innerText));
  const video = page.video();
  await page.close(); await ctx.close();
  fs.copyFileSync(await video.path(), path.join(DOCS, 'demo.webm'));
  console.log('última frase en pantalla:', JSON.stringify(frases));

  // 2) capturas del menú (escritorio y teléfono)
  for (const [nombre, op] of [['menu.png', { viewport: { width: 320, height: 640 }, deviceScaleFactor: 2 }],
    ['menu-telefono.png', { viewport: { width: 400, height: 860 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }]]) {
    const c = await abrir(op);
    const s = c.serviceWorkers()[0] || await c.waitForEvent('serviceworker');
    const id = new URL(s.url()).host;
    const p = c.pages()[0] || await c.newPage();
    await p.goto(`chrome-extension://${id}/popup.html`); await espera(700);
    await p.locator('main.app').screenshot({ path: path.join(DOCS, nombre) });
    await c.close();
  }
  console.log('listo:', fs.readdirSync(DOCS).join(', '));
})();
