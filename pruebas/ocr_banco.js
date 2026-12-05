// Banco de prueba del lector de subtítulos quemados: pasa cada cuadro de pruebas/<carpeta> por
// analizar + OCR + limpieza (el mismo código de la extensión) y muestra lo leído.
// Uso: node pruebas/ocr_banco.js cuadros_as [guardar-png]
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const RAIZ = path.resolve(__dirname, '..');
const TIPOS = { '.js': 'text/javascript', '.html': 'text/html', '.jpg': 'image/jpeg', '.png': 'image/png', '.wasm': 'application/wasm' };
const srv = http.createServer((q, r) => {
  const f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]));
  if (!f.startsWith(RAIZ) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': TIPOS[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(r);
}).listen(8791, async () => {
  const carpeta = process.argv[2] || 'cuadros_as';
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM });
  const p = await b.newPage();
  await p.goto('http://127.0.0.1:8791/pruebas/ocr_banco.html');
  const archivos = fs.readdirSync(path.join(__dirname, carpeta)).filter(f => /\.(jpg|png)$/.test(f) && !f.startsWith('ocr_')).sort();
  for (const a of archivos) {
    const r = await p.evaluate(src => probar(src), '/pruebas/' + carpeta + '/' + a);
    if (process.argv[3] && r.png) fs.writeFileSync(path.join(__dirname, carpeta, 'ocr_' + a.replace(/\.jpg$/, '.png')), Buffer.from(r.png.split(',')[1], 'base64'));
    console.log(a + ' | ' + (r.hay ? JSON.stringify(r.crudo) + ' -> ' + JSON.stringify(r.final) : '-'));
  }
  await b.close(); srv.close();
});
