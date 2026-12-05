/* Subtítulos+ Español · traducción (servicio gratuito de Google Translate) con caché y arreglos. */
if (typeof SubesArreglos === "undefined" && typeof importScripts === "function") importScripts("arreglos.js"); // Chrome
const api = globalThis.browser || globalThis.chrome;
const A = globalThis.SubesArreglos;
const cache = new Map();          // "texto original limpio" -> "texto en español ya corregido"
const MAX_CACHE = 8000;
const SEP = "\n";
const nombres = new Set();        // nombres propios aprendidos de los subtítulos (Takemitchy, Mikey...)
let idiomaFuente = "auto";        // idioma detectado en el último lote (para frases sueltas muy cortas)
// Firefox para Android: solo inglés -> español (sin francés ni subtítulos quemados), para gastar lo mínimo.
const ANDROID = typeof navigator !== "undefined" && /Android/i.test(navigator.userAgent);

async function pedir(texto, sl) {
  const url = "https://translate.googleapis.com/translate_a/single?client=gtx&sl=" + (!ANDROID && sl || "auto") +
    "&tl=es&dt=t&q=" + encodeURIComponent(texto);
  const r = await fetch(url);
  if (!r.ok) throw new Error("HTTP " + r.status);
  const j = await r.json();
  // En Android solo se traduce del inglés: otro idioma se deja sin línea en español (renglones vacíos).
  if (ANDROID && j[2] && j[2] !== "en") return { texto: texto.split(SEP).map(() => "").join(SEP), idioma: j[2] };
  return { texto: (j[0] || []).map(x => x[0]).join(""), idioma: j[2] };
}

function guardar(o, t) {
  if (cache.size > MAX_CACHE) cache.delete(cache.keys().next().value);
  cache.set(o, t);
}

/* Traduce textos en una sola petición (uno por renglón: el traductor ve el contexto).
   Si el traductor junta o parte renglones, el grupo se divide a la mitad y se reintenta.
   Devuelve un arreglo con la traducción cruda de cada texto (o null si no se pudo). */
async function traducirTextos(textos) {
  if (!textos.length) return [];
  if (textos.length === 1) {
    try {
      const sl = textos[0].length < 25 && idiomaFuente !== "auto" ? idiomaFuente : "auto";
      return [(await pedir(textos[0], sl)).texto];
    } catch (e) { return [null]; }
  }
  try {
    const { texto, idioma } = await pedir(textos.join(SEP));
    const partes = texto.split(SEP);
    if (partes.length === textos.length) {
      if (idioma && idioma !== "es") idiomaFuente = idioma;
      return partes;
    }
  } catch (e) { /* se reintenta en partes */ }
  const mitad = Math.ceil(textos.length / 2);
  return (await traducirTextos(textos.slice(0, mitad))).concat(await traducirTextos(textos.slice(mitad)));
}

async function traducirGrupo(items, salida) {
  const crudas = await traducirTextos(items.map(i => i.texto));
  // Si el traductor juntó dos oraciones en una ("Listen up. Do anything..." -> "Escuche Si hacen..."),
  // esa frase se traduce otra vez oración por oración (sin partir en abreviaturas: "Mr. Ryu").
  const rehacer = [];
  items.forEach((it, i) => {
    if (crudas[i] == null) return;
    const piezas = it.texto.split(/(?<!\b(?:Mr|Mrs|Ms|Dr|Sr|Jr|St|Prof|Mt|vs|M|Mme|Mlle)\.)(?<=[.!?…]["'»”)]?)\s+(?=["'¡¿«“(]?[A-ZÀ-Ý])/);
    if (piezas.length > 1 && A.oraciones(crudas[i]) < A.oraciones(it.texto)) rehacer.push({ i, piezas });
  });
  if (rehacer.length) {
    const sueltas = await traducirTextos(rehacer.flatMap(r => r.piezas));
    let k = 0;
    for (const r of rehacer) {
      const tr = sueltas.slice(k, k + r.piezas.length); k += r.piezas.length;
      if (tr.every(x => x != null)) crudas[r.i] = tr.map((x, n) => A.puntoFinal(r.piezas[n], x.trim())).join(" ");
    }
  }
  items.forEach((it, i) => {
    if (crudas[i] == null) return; // sin red: se volverá a pedir
    let t = A.arreglar(it.original || it.clave, crudas[i], it.veces, it.mayus ? A.nombresSeguros(nombres) : nombres);
    if (it.mayus) t = t.toLocaleUpperCase("es");
    if (it.partes) { // oración repartida en varios subtítulos: cada uno muestra su pedazo de la traducción completa
      A.repartir(t, it.partes).forEach((pedazo, k) => { guardar(it.partes[k], pedazo); salida[it.partes[k]] = pedazo; });
      return;
    }
    guardar(it.clave, t); salida[it.clave] = t;
  });
}

/* Subtítulos que son una sola oración partida ("I thought rights needed to be established" + "so nothing like
   that happens again."): traducidos por separado salen con el verbo mal conjugado o sin sentido. Se juntan
   (máx. 3 seguidos) cuando el anterior no cierra la oración, y luego la traducción se reparte. */
const CIERRA = /[.!?…"'»”)\]♪。！？]\s*$/;
const esLetrero = t => /[A-Z]/.test(t) && t === t.toUpperCase() && /[A-Z]{3}/.test(t);
function juntarOraciones(claves) {
  const grupos = [];
  for (let i = 0; i < claves.length; i++) {
    const g = [claves[i]];
    while (i + 1 < claves.length && g.length < 3) {
      const ant = g[g.length - 1], sig = claves[i + 1];
      if (!ant || !sig || CIERRA.test(ant) || esLetrero(ant) || esLetrero(sig) || /^[-–—]/.test(sig) || /^[-–—]/.test(ant)) break;
      if ((g.join(" ") + " " + sig).length > 260) break;
      g.push(sig); i++;
    }
    grupos.push(g);
  }
  return grupos;
}

async function traducirLista(lista) {
  const salida = {};
  const pendientes = new Map();
  const claves = lista.map(A.limpiar);
  A.aprenderNombres(claves, nombres);
  const letras = /[A-Za-zÀ-ɏЀ-ӿ぀-ヿ一-鿿가-힯]/;
  for (const g of juntarOraciones(claves)) {
    if (g.length > 1 && g.every(c => letras.test(c) && !cache.has(c))) {
      const unida = g.join(" ");
      if (!pendientes.has(unida)) pendientes.set(unida, { clave: unida, texto: A.prepararTexto(unida).texto, veces: 0, partes: g });
      continue;
    }
    for (const clave of g) {
      if (!clave) continue;
      if (cache.has(clave)) { salida[clave] = cache.get(clave); continue; }
      if (pendientes.has(clave)) continue;
      // Letreros sin letras (♪♪, números) no se traducen.
      if (!letras.test(clave)) { salida[clave] = ""; continue; }
      const p = A.prepararTexto(clave);
      const it = { clave, texto: p.texto, veces: p.veces };
      // Letreros en MAYÚSCULAS: el traductor los entiende mejor en minúsculas ("THE GRIM REAPER" -> "La Parca").
      if (esLetrero(clave)) { it.texto = A.minusculasLetrero(p.texto, nombres); it.mayus = true; it.original = it.texto; }
      pendientes.set(clave, it);
    }
  }
  let grupo = [], largo = 0;
  const grupos = [];
  for (const it of pendientes.values()) {
    if (largo + it.texto.length > 3500 && grupo.length) { grupos.push(grupo); grupo = []; largo = 0; }
    grupo.push(it); largo += it.texto.length + 1;
  }
  if (grupo.length) grupos.push(grupo);
  for (const g of grupos) await traducirGrupo(g, salida);
  return salida;
}

/* ---------- Subtítulos quemados en la imagen (OCR) ---------- */
// Firefox: el lector vive aquí mismo; Tesseract (lib/tesseract.min.js y ocr.js) se carga la primera vez
// que se lee un subtítulo quemado, no al abrir el navegador.
// Chrome: el service worker no puede, así que lo hace un documento oculto (offscreen.html), también
// creado solo cuando hace falta.
let documentoOculto = null;
function prepararOculto() {
  documentoOculto = documentoOculto || api.offscreen.createDocument({
    url: "offscreen.html",
    reasons: ["WORKERS"],
    justification: "Leer subtítulos quemados en el video con Tesseract.js (WebAssembly) dentro de la extensión"
  }).catch(e => { if (!/single offscreen/i.test(String(e && e.message))) { documentoOculto = null; throw e; } });
  return documentoOculto;
}
let lectorCargado = null;
function cargarLector() {
  lectorCargado = lectorCargado || ["lib/tesseract.min.js", "ocr.js"].reduce((p, src) => p.then(() => new Promise((ok, mal) => {
    const e = document.createElement("script");
    e.src = src; e.onload = ok; e.onerror = () => mal(new Error("no se pudo cargar " + src));
    document.head.appendChild(e);
  })), Promise.resolve());
  lectorCargado.catch(() => { lectorCargado = null; });
  return lectorCargado;
}
async function leerImagen(img, idioma) {
  if (ANDROID) throw new Error("sin subtítulos quemados en Android");
  if (!api.offscreen && typeof document !== "undefined") { await cargarLector(); return SubesOCR.leer(img, idioma); }
  await prepararOculto();
  const r = await api.runtime.sendMessage({ tipo: "ocr-oculto", img, idioma });
  if (!r || r.error) throw new Error(r ? r.error : "sin respuesta del lector");
  return r;
}

// Sitio abierto en cada pestaña (el reproductor va en un iframe de otro dominio y no lo sabe).
// Se guarda en storage.session para que sobreviva cuando Chrome duerme el service worker.
const sitios = new Map();
const sesion = api.storage && api.storage.session;
async function sitioDe(tabId) {
  if (sitios.has(tabId)) return sitios.get(tabId);
  if (!sesion) return "";
  const r = await sesion.get("t" + tabId);
  return r["t" + tabId] || "";
}

api.runtime.onMessage.addListener((msg, sender, responder) => {
  if (!msg) return false;
  if (msg.tipo === "traducir") {
    traducirLista(msg.lista || []).then(responder, () => responder({}));
    return true;
  }
  const tabId = sender.tab && sender.tab.id;
  if (msg.tipo === "sitio" && tabId != null) {
    sitios.set(tabId, msg.host || "");
    if (sesion) sesion.set({ ["t" + tabId]: msg.host || "" }).catch(() => { });
    return false;
  }
  if (msg.tipo === "sitio?" && tabId != null) {
    sitioDe(tabId).then(h => responder({ host: h }), () => responder({ host: "" }));
    return true;
  }
  if (msg.tipo === "ocr") {
    leerImagen(msg.img, msg.idioma).then(responder, e => responder({ error: String(e && e.message || e) }));
    return true;
  }
  return false;
});
if (api.tabs && api.tabs.onRemoved) api.tabs.onRemoved.addListener(id => {
  sitios.delete(id);
  if (sesion) sesion.remove("t" + id).catch(() => { });
});
