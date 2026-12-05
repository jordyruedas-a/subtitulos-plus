// Documento oculto de Chrome: aquí corre el lector, porque el service worker no puede crear workers con WebAssembly.
const api = globalThis.chrome || globalThis.browser;
api.runtime.onMessage.addListener((msg, _remitente, responder) => {
  if (!msg || msg.tipo !== "ocr-oculto") return;
  SubesOCR.leer(msg.img, msg.idioma).then(responder, e => responder({ error: String(e && e.message || e) }));
  return true;
});
