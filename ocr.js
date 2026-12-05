/* Subtítulos+ Español · lector de subtítulos quemados (Tesseract.js, WebAssembly, todo local).
   Corre en la página de fondo en Firefox y en el documento oculto (offscreen.html) en Chrome.
   El diccionario del idioma (francés o inglés, ~2-4 MB) se descarga una sola vez de cdn.jsdelivr.net
   y queda guardado en el navegador. Solo recibe la franja del subtítulo ya convertida a blanco y negro. */
const SubesOCR = (() => {
  const api = globalThis.browser || globalThis.chrome;
  const BASE = api.runtime.getURL("lib/");
  let trabajador = null, idiomaActual = "";
  let cola = Promise.resolve();

  function preparar(idioma) {
    if (trabajador && idiomaActual === idioma) return trabajador;
    const viejo = trabajador;
    idiomaActual = idioma;
    trabajador = (async () => {
      if (viejo) { try { (await viejo).terminate(); } catch (e) { } }
      const w = await Tesseract.createWorker(idioma, 1, {
        workerPath: BASE + "worker.min.js",
        corePath: BASE + "core/tesseract-core-simd-lstm.wasm.js",
        workerBlobURL: false
      });
      // 6 = un bloque de texto (el subtítulo, de 1 a 3 renglones).
      await w.setParameters({ tessedit_pageseg_mode: "6", preserve_interword_spaces: "1" });
      return w;
    })();
    trabajador.catch(() => { trabajador = null; idiomaActual = ""; });
    return trabajador;
  }

  // Palabra corta y poco segura en la orilla de un renglón: casi siempre es una mancha mal leída.
  // Se respetan las palabras cortas que sí abren o cierran frases (Oh, Je, Ça, là...).
  const CORTAS = /^(?:À|A|Y|Ô|O|Oh|Ah|Eh|Ha|Hé|Hein|Ok|OK|Je|Tu|Il|On|Va|Là|là|Ça|ça|va|Ce|Et|Le|La|Un|Si|Ne|Me|Te|Se|Ma|Ta|Sa|II|Mr|Hi|No|Oi|So|We|He|It|My|Go|Up|Is|Do|I|I'm)\W*$/;
  const dudosa = w => w.text.replace(/[^A-Za-zÀ-ÿ0-9]/g, "").length <= 2 && w.confidence < 60 && !CORTAS.test(w.text.trim());

  // Una lectura a la vez (el reproductor manda la siguiente cuando llega la respuesta).
  function leer(img, idioma) {
    const tarea = cola.then(async () => {
      const w = await preparar(idioma === "eng" ? "eng" : "fra");
      const { data } = await w.recognize(img, {}, { text: true, blocks: true });
      const lineas = [];
      for (const b of data.blocks || []) for (const p of b.paragraphs || []) for (const l of p.lines || []) {
        // Palabras dudosas en las orillas (manchas leídas como "a", "y", "Ra") se quitan.
        const pal = (l.words || []).filter(w => w.text && w.text.trim());
        while (pal.length && dudosa(pal[0])) pal.shift();
        while (pal.length && dudosa(pal[pal.length - 1])) pal.pop();
        const texto = pal.length ? pal.map(w => w.text.trim()).join(" ") : "";
        if (texto) lineas.push({ texto, confianza: l.confidence });
      }
      return { texto: (data.text || "").trim(), confianza: data.confidence, lineas };
    });
    cola = tarea.catch(() => { });
    return tarea;
  }

  return { leer };
})();
