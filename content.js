/* Subtítulos+ Español · content script (mundo aislado, en todos los frames).
   Detecta el texto de los subtítulos que pinta el reproductor y escribe debajo la versión en español. */
(() => {
  if (window.__subesCS) return;
  window.__subesCS = true;
  const api = globalThis.chrome || globalThis.browser; // chrome.* acepta callbacks en Chrome y en Firefox

  const conf = { activo: true, fuente: "traducir", tam: 90, color: "#ffd84d" };
  const trad = new Map();      // inglés limpio -> español
  const pedidas = new Set();
  let pistaEsp = null;         // [{s,e,t}] de la pista en español del video
  let pistaEspInfo = "";

  // Contenedores de subtítulos de reproductores comunes: [selector de la línea de texto, ¿es Vidstack?]
  const SELECTORES = [
    'media-captions [data-part="cue"]',          // Vidstack (strm.cx, miruro, etc.)
    ".vjs-text-track-display .vjs-text-track-cue > div", // Video.js
    ".jw-text-track-cue",                          // JW Player
    ".plyr__caption",                              // Plyr
    ".art-subtitle",                               // ArtPlayer
    ".dplayer-subtitle",                           // DPlayer
    ".shaka-text-container > span, .shaka-text-container > div > span" // Shaka
  ].join(",");

  // Misma limpieza que el traductor (quita <i>, {\an8}, saltos de línea) para que las claves coincidan.
  const limpiar = globalThis.SubesArreglos ? globalThis.SubesArreglos.limpiar
    : t => String(t || "").replace(/<[^>]*>/g, "").replace(/\s*\n\s*/g, " ").replace(/\s+/g, " ").trim();

  /* ---------- Traducción ---------- */
  // La línea que se ve en pantalla se pide de inmediato; el resto del episodio se pide en lotes de fondo.
  // Si una petición no responde en 10 s se puede volver a pedir.
  const enVuelo = new Map();   // texto -> hora en que se pidió
  let fondo = [];
  let ocupado = false;
  function libre(k) { const h = enVuelo.get(k); return !h || Date.now() - h > 10000; }
  function mandar(lote, alTerminar) {
    const ahora = Date.now();
    lote.forEach(k => enVuelo.set(k, ahora));
    let listo = false;
    const fin = () => { if (!listo) { listo = true; alTerminar && alTerminar(); } };
    setTimeout(fin, 12000);
    try {
      api.runtime.sendMessage({ tipo: "traducir", lista: lote }, res => {
        void api.runtime.lastError;
        if (res) { for (const k in res) { trad.set(k, res[k]); enVuelo.delete(k); } refrescar(); }
        fin();
      });
    } catch (e) { fin(); }
  }
  function pedirYa(k) {
    if (!k || trad.has(k) || !libre(k)) return;
    mandar([k]);
  }
  function pedir(lista) {
    for (const o of lista) {
      const k = limpiar(o);
      if (k && !trad.has(k) && !fondo.includes(k)) fondo.push(k);
    }
    bombear();
  }
  function bombear() {
    if (ocupado) return;
    fondo = fondo.filter(k => !trad.has(k));
    const lote = fondo.filter(libre).slice(0, 40);
    if (!lote.length) return;
    ocupado = true;
    mandar(lote, () => { ocupado = false; setTimeout(bombear, 50); });
  }

  /* ---------- Texto en español para una línea ---------- */
  function espanolPara(texto, video) {
    if (conf.fuente === "pista" && pistaEsp && pistaEsp.length && video) {
      const t = video.currentTime;
      const act = pistaEsp.filter(c => t >= c.s - 0.05 && t <= c.e + 0.05).map(c => c.t);
      if (act.length) return act.join("\n");
      return "";
    }
    const k = limpiar(texto);
    if (!k) return "";
    if (trad.has(k)) return trad.get(k);
    pedirYa(k);
    return null; // todavía no llega
  }

  function videoDe(el) {
    const raiz = el.closest("media-player, .video-js, .jwplayer, .plyr, .art-video-player, .dplayer, .shaka-video-container") || document;
    return raiz.querySelector("video") || document.querySelector("video");
  }

  /* ---------- Pintar debajo de cada línea ---------- */
  // Texto original de la línea sin contar la línea en español que se agrega adentro.
  function textoOriginal(el) {
    let t = "";
    el.childNodes.forEach(n => {
      if (n.nodeType === 1 && n.classList.contains("subes-linea")) return;
      if (n.nodeType === 1 && n.tagName === "BR") { t += " "; return; }
      if (n.nodeType === 1) { t += textoOriginal(n); return; }
      t += n.textContent;
    });
    return t;
  }

  function pintarLinea(el, sinPista) {
    const texto = textoOriginal(el);
    const video = videoDe(el);
    let es = el.querySelector(":scope > .subes-linea");
    if (!es) {
      es = document.createElement("span");
      es.className = "subes-linea";
      es.setAttribute("translate", "no");
      el.appendChild(es);
    } else if (es !== el.lastElementChild && es !== el.lastChild) {
      el.appendChild(es); // el reproductor reescribió el texto: la línea en español vuelve al final
    }
    aplicarEstilo(es);
    const val = !conf.activo || sinPista ? "" : espanolPara(texto, video);
    const nuevo = val == null ? "" : val;
    if (es.textContent !== nuevo) es.textContent = nuevo;
    es.hidden = !nuevo;
  }

  // Vidstack coloca cada caja por su borde superior. Con el español cada caja crece hacia abajo;
  // de abajo hacia arriba se sube cada una solo lo necesario para no salirse del video
  // ni taparse con la caja de abajo.
  function acomodarVidstack() {
    document.querySelectorAll("media-captions").forEach(cap => {
      const capRect = cap.getBoundingClientRect();
      const cajas = [...cap.querySelectorAll('[data-part="cue-display"]')].map(c => {
        const hijos = [...c.children].map(h => h.getBoundingClientRect()).filter(r => r.height);
        const alto = hijos.length ? Math.max(...hijos.map(r => r.bottom)) - Math.min(...hijos.map(r => r.top)) : 0;
        const cs = getComputedStyle(c); const pad = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
        return { c, top: parseFloat(getComputedStyle(c).top) || 0, alto: alto + pad };
      }).sort((a, b) => b.top - a.top);
      let limite = capRect.height;
      for (const { c, top, alto } of cajas) {
        const abajo = Math.min(top + alto, limite);
        const nuevoTop = Math.max(0, abajo - alto);
        const subir = Math.round(top - nuevoTop);
        const mt = subir > 0 ? -subir + "px" : "";
        if (c.style.marginTop !== mt) c.style.marginTop = mt;
        limite = nuevoTop - 2;
      }
    });
  }

  function aplicarEstilo(es) {
    es.style.setProperty("--subes-color", conf.color);
    es.style.setProperty("--subes-tam", conf.tam / 100);
  }

  function refrescar() {
    document.documentElement.dataset.subesTrad = trad.size;
    const lineas = [...document.querySelectorAll(SELECTORES)].filter(el => !el.closest(".subes-linea"));
    // Con la pista en español del video el texto va por tiempo, no por línea: se pone una sola vez,
    // debajo de la línea más baja de cada reproductor (el diálogo), no debajo de letreros.
    const conPista = new Set();
    if (conf.fuente === "pista") {
      const grupos = new Map();
      lineas.forEach(el => {
        const g = el.closest("media-captions, .vjs-text-track-display, .jw-captions, .plyr__captions, .art-subtitle, .dplayer-subtitle, .shaka-text-container") || document;
        const b = el.getBoundingClientRect().bottom;
        const a = grupos.get(g);
        if (!a || b >= a.b) grupos.set(g, { el, b });
      });
      grupos.forEach(v => conPista.add(v.el));
    }
    lineas.forEach(el => pintarLinea(el, conf.fuente === "pista" && !conPista.has(el)));
    acomodarVidstack();
    nativas();
  }

  /* ---------- Pistas nativas del <video> (::cue) ---------- */
  // El navegador dibuja estas frases él mismo: se agrega el español dentro de la misma frase,
  // en un renglón de abajo (<c.subes>), y se quita al apagar. Funciona también en pantalla completa.
  const originales = new WeakMap();   // cue -> texto original
  const esc = t => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  let estiloCue = null;
  function estiloNativo() {
    if (!estiloCue) {
      estiloCue = document.createElement("style");
      (document.head || document.documentElement).appendChild(estiloCue);
    }
    const css = `::cue(.subes){color:${conf.color};font-size:${Math.round(conf.tam)}%}`;
    if (estiloCue.textContent !== css) estiloCue.textContent = css;
  }
  // Las frases nativas se ocultan y la extensión dibuja inglés + español en una capa encima del video,
  // con el color y tamaño elegidos (Firefox además no permite colorear parte de una frase con ::cue(.subes)).
  const ocultadas = new WeakSet();     // pistas que la extensión pasó a "hidden" para dibujarlas ella
  const capas = new Map();             // video -> capa con los subtítulos
  const pistaDeCapa = new Map();       // video -> pista que se dibuja en la capa
  const pedidasPista = new WeakMap();  // pista -> nº de frases ya mandadas a traducir
  const firmaPista = new WeakMap();    // pista -> estado con el que ya se recorrieron sus frases

  function usarCapa(v) {
    // Se usa en todos los navegadores: letra gruesa con contorno (más legible) y el color elegido.
    // Si el propio <video> está en pantalla completa, la capa no se vería: ahí se usa el método nativo.
    return conf.activo && conf.fuente === "traducir" && document.fullscreenElement !== v;
  }
  const sinEtiquetas = t => String(t || "").replace(/<[^>]*>/g, "").replace(/\{\\[^}]*\}/g, "");

  function quitarCapa(v) {
    const c = capas.get(v);
    if (c) { c.remove(); capas.delete(v); }
    pistaDeCapa.delete(v);
  }

  function pintarCapa(v, t) {
    let capa = capas.get(v);
    if (!capa) {
      capa = document.createElement("div");
      capa.className = "subes-capa";
      capa.setAttribute("translate", "no");
      const txt = document.createElement("div");
      txt.className = "subes-capa-txt";
      capa.appendChild(txt);
      capas.set(v, capa);
    }
    const fs = document.fullscreenElement;
    const dentro = fs && fs !== v && fs.contains(v) ? fs : (document.body || document.documentElement);
    if (capa.parentNode !== dentro) dentro.appendChild(capa);
    const r = v.getBoundingClientRect();
    if (!r.width || !r.height) { capa.hidden = true; return; }
    capa.hidden = false;
    // Igual que el navegador: abajo del recuadro del video, letra de ~5 % de su alto.
    Object.assign(capa.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" });
    capa.style.setProperty("--subes-base", Math.min(30, Math.max(14, Math.round(r.height * 0.036))) + "px");
    capa.style.setProperty("--subes-color", conf.color);
    capa.style.setProperty("--subes-tam", conf.tam / 100);
    const activas = t.activeCues ? Array.from(t.activeCues).sort((a, b) => a.startTime - b.startTime) : [];
    const partes = activas.map(c => {
      const en = sinEtiquetas(originales.has(c) ? originales.get(c) : c.text);
      const k = limpiar(en);
      return { en, es: trad.has(k) ? trad.get(k) : (pedirYa(k), "") };
    });
    const clave = JSON.stringify(partes);
    const caja = capa.firstChild;
    if (caja.dataset.clave === clave) return;
    caja.dataset.clave = clave;
    caja.textContent = "";
    for (const p of partes) {
      const f = document.createElement("div");
      f.className = "subes-capa-frase";
      const en = document.createElement("span"); en.className = "subes-capa-en"; en.textContent = p.en;
      f.appendChild(en);
      if (p.es) { const es = document.createElement("span"); es.className = "subes-capa-es"; es.textContent = p.es; f.appendChild(es); }
      caja.appendChild(f);
    }
  }

  function nativas() {
    const videos = document.querySelectorAll("video");
    capas.forEach((c, v) => { if (!v.isConnected) quitarCapa(v); });
    if (!videos.length) return;
    estiloNativo();
    videos.forEach(v => {
      const tl = v.textTracks;
      if (!tl) return;
      let conCapa = false;
      for (const t of Array.from(tl)) {
        if (!(t.kind === "subtitles" || t.kind === "captions")) continue;
        if (t.mode === "disabled") { ocultadas.delete(t); continue; }
        if (t.mode === "hidden" && !ocultadas.has(t)) continue; // la apagó el sitio o el usuario
        if (/^es/i.test(t.language || "")) continue;
        const cues = t.cues ? Array.from(t.cues) : [];
        if (!cues.length) continue;
        if (conf.activo && conf.fuente === "traducir" && pedidasPista.get(t) !== cues.length) {
          pedidasPista.set(t, cues.length);
          pedir(cues.map(c => originales.has(c) ? originales.get(c) : c.text));
        }
        const capa = usarCapa(v);
        // Recorrer todas las frases solo cuando algo cambió (frases nuevas, traducciones nuevas o ajustes).
        const firma = cues.length + "|" + trad.size + "|" + conf.activo + "|" + conf.fuente + "|" + !!capa;
        if (firmaPista.get(t) !== firma) {
          firmaPista.set(t, firma);
          for (const c of cues) {
            if (!originales.has(c)) originales.set(c, c.text);
            const orig = originales.get(c);
            const k = limpiar(orig);
            let nuevo = orig;
            if (!capa && conf.activo && conf.fuente === "traducir" && trad.has(k)) nuevo = orig + String.fromCharCode(10) + "<c.subes>" + esc(trad.get(k)) + "</c>";
            if (c.text !== nuevo) { try { c.text = nuevo; } catch (e) { } }
          }
        }
        if (capa) {
          if (t.mode === "showing") { ocultadas.add(t); t.mode = "hidden"; }
          if (!conCapa) { pistaDeCapa.set(v, t); pintarCapa(v, t); conCapa = true; }
        } else if (ocultadas.has(t)) {
          ocultadas.delete(t);
          t.mode = "showing"; // se devuelve al reproductor como estaba
        }
      }
      if (!conCapa) quitarCapa(v);
    });
  }
  // La capa sigue al video al desplazarse, cambiar de tamaño o entrar/salir de pantalla completa.
  const recolocar = () => pistaDeCapa.forEach((t, v) => pintarCapa(v, t));
  window.addEventListener("scroll", recolocar, { passive: true, capture: true });
  window.addEventListener("resize", recolocar, { passive: true });
  document.addEventListener("fullscreenchange", () => setTimeout(nativas, 50));
  document.addEventListener("timeupdate", e => { const t = pistaDeCapa.get(e.target); if (t) pintarCapa(e.target, t); }, true);

  /* ---------- Mensajes desde main.js (Vidstack) ---------- */
  document.addEventListener("subes:frases", ev => {
    try { const d = JSON.parse(ev.detail); if (conf.fuente === "traducir") pedir(d.frases); } catch (e) { }
  });
  document.addEventListener("subes:pistaesp", ev => {
    try { const d = JSON.parse(ev.detail); pistaEsp = d.cues; pistaEspInfo = d.etiqueta; refrescar(); } catch (e) { }
  });

  /* ---------- Configuración ---------- */
  function avisarMain() {
    document.dispatchEvent(new CustomEvent("subes:config", { detail: JSON.stringify({ fuente: conf.fuente }) }));
  }
  try {
    api.storage.sync.get(conf, c => { Object.assign(conf, c || {}); avisarMain(); if (despierto) refrescar(); });
    api.storage.onChanged.addListener(cambios => {
      for (const k in cambios) conf[k] = cambios[k].newValue;
      avisarMain(); if (despierto) refrescar();
    });
  } catch (e) { }

  /* ---------- Observadores ---------- */
  // Los cambios que hace la propia extensión (línea en español, capa) no cuentan; y aunque la página cambie
  // sin parar (YouTube, chats en vivo) se revisa a lo más unas 8 veces por segundo, no en cada cuadro.
  const PROPIO = ".subes-linea, .subes-capa";
  const esPropio = n => { const e = n && (n.nodeType === 1 ? n : n.parentElement); return !!(e && e.closest(PROPIO)); };
  let pendiente = false;
  const obs = new MutationObserver(cambios => {
    if (pendiente) return;
    if (cambios.every(m => esPropio(m.target) || (m.addedNodes.length && [...m.addedNodes].every(esPropio)))) return;
    pendiente = true;
    setTimeout(() => { pendiente = false; refrescar(); }, 120);
  });
  // Las páginas sin video (buscadores, redes, correo...) no se vigilan: solo se mira cada 2 s si
  // apareció un <video>. Desde ese momento se observa la página y se revisa cada 400 ms
  // (con la pista en español del video el texto cambia con el tiempo), pero no con la pestaña oculta.
  const videos = document.getElementsByTagName("video"); // lista viva: mirarla no cuesta nada
  let despierto = false;
  function despertar() {
    if (despierto || !videos.length) return despierto;
    despierto = true;
    obs.observe(document.documentElement, { childList: true, subtree: true, characterData: true });
    refrescar();
    // Solo mientras algo se reproduce: en pausa el texto no cambia y el observador atiende lo demás.
    setInterval(() => { if (!document.hidden && Array.prototype.some.call(videos, v => !v.paused)) refrescar(); }, 400);
    return true;
  }
  function iniciar() {
    if (despertar()) return;
    const espera = setInterval(() => { if (despertar()) clearInterval(espera); }, 2000);
    document.addEventListener("loadstart", despertar, true); // un video que empieza a cargar
  }
  if (document.documentElement) iniciar(); else document.addEventListener("DOMContentLoaded", iniciar);
})();
