// Captura el menú de la extensión (tamaño de escritorio y de teléfono) y prueba que guarde los ajustes.
const { chromium } = require('playwright');
const path = require('path');
const EXT = path.resolve(__dirname, '..');
(async () => {
  const ctx = await chromium.launchPersistentContext(path.join(__dirname, 'perfil-popup'), { headless: false,
    args: ['--disable-extensions-except=' + EXT, '--load-extension=' + EXT], deviceScaleFactor: 2 });
  const sw = ctx.serviceWorkers()[0] || await ctx.waitForEvent('serviceworker');
  await sw.evaluate(() => chrome.storage.sync.set({ activo: true, fuente: 'traducir', tam: 90, color: '#ffd84d' }));
  const id = sw.url().split('/')[2];
  const p = await ctx.newPage();
  await p.setViewportSize({ width: 320, height: 640 });
  await p.goto(`chrome-extension://${id}/popup.html`);
  await p.waitForTimeout(500);
  const alto = await p.evaluate(() => document.querySelector('.app').getBoundingClientRect().height);
  await p.setViewportSize({ width: 320, height: Math.ceil(alto) });
  await p.screenshot({ path: path.join(__dirname, 'popup_pc.png') });
  await p.click('[data-fuente="pista"]'); await p.click('[data-color="#7fe3ff"]');
  await p.fill('#tam', '110'); await p.dispatchEvent('#tam', 'input');
  await p.waitForTimeout(400);
  console.log('guardado:', JSON.stringify(await sw.evaluate(() => chrome.storage.sync.get(null))));
  await p.screenshot({ path: path.join(__dirname, 'popup_pc_cambiado.png') });
  await p.click('#activo', { force: true }); await p.waitForTimeout(400);
  console.log('apagado:', JSON.stringify(await sw.evaluate(() => chrome.storage.sync.get('activo'))));
  await p.screenshot({ path: path.join(__dirname, 'popup_pc_apagado.png') });
  await p.click('#activo', { force: true });
  await p.click('[data-fuente="traducir"]'); await p.click('[data-color="#ffd84d"]'); await p.fill('#tam', '90'); await p.dispatchEvent('#tam', 'input');
  await p.waitForTimeout(400);
  // teléfono: el menú se abre como página completa
  await ctx.close();
  const ctx2 = await chromium.launchPersistentContext(path.join(__dirname, 'perfil-popup'), { headless: false,
    args: ['--disable-extensions-except=' + EXT, '--load-extension=' + EXT], viewport: { width: 412, height: 860 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const m = await ctx2.newPage();
  await m.goto(`chrome-extension://${id}/popup.html`);
  await m.waitForTimeout(500);
  await m.screenshot({ path: path.join(__dirname, 'popup_movil.png') });
  console.log('modo teléfono:', await m.evaluate(() => document.documentElement.classList.contains('pagina')));
  await ctx2.close();
})();
