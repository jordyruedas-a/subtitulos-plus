// Página de prueba local: video propio + pista de subtítulos (?pista=en2|fr). Puerto 8790.
const http = require('http'), fs = require('fs'), path = require('path');
const PUERTO = 8790;
const srv = http.createServer((q, r) => {
  const u = new URL(q.url, 'http://localhost');
  if (u.pathname === '/') {
    const p = u.searchParams.get('pista') || 'en2', fr = p === 'fr';
    r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    return r.end(`<!doctype html><meta charset=utf-8><body style="margin:0;background:#111"><video id=v src="/v.mp4" muted autoplay controls width=854 height=480 crossorigin=anonymous>
      <track default kind=subtitles srclang=${fr ? 'fr' : 'en'} label="${fr ? 'Français' : 'English'}" src="/${p}.vtt"></video></body>`);
  }
  const f = { '/v.mp4': ['demo/video.mp4', 'video/mp4'], '/en2.vtt': ['en2.vtt', 'text/vtt'], '/fr.vtt': ['fr.vtt', 'text/vtt'] }[u.pathname];
  if (!f) { r.writeHead(404); return r.end(); }
  const ruta = path.join(__dirname, f[0]), total = fs.statSync(ruta).size, rango = /bytes=(\d*)-(\d*)/.exec(q.headers.range || '');
  if (rango) { // el video necesita rangos para poder adelantar
    const ini = +rango[1] || 0, fin = rango[2] ? +rango[2] : total - 1;
    r.writeHead(206, { 'content-type': f[1], 'accept-ranges': 'bytes', 'content-range': `bytes ${ini}-${fin}/${total}`, 'content-length': fin - ini + 1, 'access-control-allow-origin': '*' });
    return fs.createReadStream(ruta, { start: ini, end: fin }).pipe(r);
  }
  r.writeHead(200, { 'content-type': f[1], 'accept-ranges': 'bytes', 'content-length': total, 'access-control-allow-origin': '*' }); fs.createReadStream(ruta).pipe(r);
});
module.exports = () => new Promise(ok => srv.listen(PUERTO, () => ok(srv)));
if (require.main === module) module.exports().then(() => console.log('http://localhost:' + PUERTO));
