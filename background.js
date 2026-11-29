/* Subtítulos+ Español · traducción (servicio gratuito de Google Translate) con caché y arreglos. */
if (typeof SubesArreglos === "undefined" && typeof importScripts === "function") importScripts("arreglos.js"); // Chrome
const api = globalThis.browser || globalThis.chrome;
const A = globalThis.SubesArreglos;
const cache = new Map();          // "texto original limpio" -> "texto en español ya corregido"
const MAX_CACHE = 8000;
const SEP = "\n";
const nombres = new Set();        // nombres propios aprendidos de los subtítulos (Takemitchy, Mikey...)
let idiomaFuente = "auto";        // idioma detectado en el último lote (para frases sueltas muy cortas)

async function pedir(texto, sl) {
  const url = "https://translate.googleapis.com/translate_a/single?client=gtx&sl=" + (sl || "auto") +
    "&tl=es&dt=t&q=" + encodeURIComponent(texto);
  const r = await fetch(url);
  if (!r.ok) throw new Error("HTTP " + r.status);
  const j = await r.json();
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
  // esa frase se traduce otra vez oración por oración.
  const rehacer = [];
  items.forEach((it, i) => {
    if (crudas[i] == null) return;
    const piezas = it.texto.split(/(?<=[.!?…]["'»”)]?)\s+(?=["'¡¿«“(]?[A-Z])/);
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
    const t = A.arreglar(it.clave, crudas[i], it.veces, nombres);
    guardar(it.clave, t); salida[it.clave] = t;
  });
}

async function traducirLista(lista) {
  const salida = {};
  const pendientes = new Map();
  const claves = lista.map(A.limpiar);
  A.aprenderNombres(claves, nombres);
  for (const clave of claves) {
    if (!clave) continue;
    if (cache.has(clave)) { salida[clave] = cache.get(clave); continue; }
    if (pendientes.has(clave)) continue;
    // Letreros sin letras (♪♪, números) no se traducen.
    if (!/[A-Za-zÀ-ɏЀ-ӿ぀-ヿ一-鿿가-힯]/.test(clave)) { salida[clave] = ""; continue; }
    const p = A.prepararTexto(clave);
    pendientes.set(clave, { clave, texto: p.texto, veces: p.veces });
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

api.runtime.onMessage.addListener((msg, _sender, responder) => {
  if (msg && msg.tipo === "traducir") {
    traducirLista(msg.lista || []).then(responder, () => responder({}));
    return true;
  }
  return false;
});
