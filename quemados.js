/* Subtítulos+ Español · subtítulos QUEMADOS en la imagen (anime-sama, voiranime y similares).
   Esos sitios no mandan el texto del subtítulo: viene dibujado dentro del video. Aquí se mira la franja
   de abajo del video unas 3 veces por segundo, se deja solo la letra blanca con contorno negro, y cuando
   aparece un subtítulo nuevo se manda esa franja (en blanco y negro) al lector OCR de la extensión.
   El texto leído se traduce igual que los demás y el español se pinta justo encima del subtítulo. */
(() => {
  if (window.__subesQuemados) return;
  window.__subesQuemados = true;
  // Firefox para Android no deja leer la imagen del video: ahí esta parte no arranca (ni gasta nada).
  if (/Android/i.test(navigator.userAgent)) return;
  const api = globalThis.chrome || globalThis.browser;
  const A = globalThis.SubesArreglos;
  const limpiar = A ? A.limpiar : t => String(t || "").replace(/\s+/g, " ").trim();

  // "auto": solo en sitios conocidos que usan subtítulos quemados. "si": en cualquier video sin pista de texto.
  const SITIOS = /(^|\.)(anime-sama|voiranime|voir-anime|franime|vostfree|french-anime|animesultra|otakufr|neko-sama|wawacity)\./i;
  const conf = { activo: true, fuente: "traducir", tam: 90, color: "#ffd84d", quemados: "auto", idiomaOcr: "fra" };
  const SELECTORES = 'media-captions [data-part="cue"], .vjs-text-track-cue, .jw-text-track-cue, .plyr__caption, .art-subtitle, .dplayer-subtitle, .shaka-text-container span';

  // La pestaña principal avisa qué sitio es; los iframes del reproductor lo preguntan.
  const enviar = (m, cb) => { try { api.runtime.sendMessage(m, r => { void api.runtime.lastError; cb && cb(r); }); } catch (e) { cb && cb(null); } };
  let sitio = "";
  if (window === window.top) { sitio = location.hostname; enviar({ tipo: "sitio", host: sitio }); }

  let sitioListo = window === window.top, ultimaPregunta = 0;
  function preguntarSitio() {
    if (sitioListo || Date.now() - ultimaPregunta < 2000) return;
    ultimaPregunta = Date.now();
    enviar({ tipo: "sitio?" }, r => { if (r && r.host) { sitio = r.host; sitioListo = true; } });
  }

  function encendido() {
    if (!conf.activo || conf.fuente !== "traducir" || conf.quemados === "no") return false;
    if (conf.quemados === "si") return true;
    if (!sitioListo) preguntarSitio();
    return SITIOS.test(sitio + ".") || SITIOS.test(location.hostname + ".");
  }

  // Video principal: el más grande que se está viendo y que no trae subtítulos de texto.
  function tienePistaTexto(v) {
    for (const t of Array.from(v.textTracks || [])) {
      if ((t.kind === "subtitles" || t.kind === "captions") && t.mode !== "disabled" && t.cues && t.cues.length) return true;
    }
    return !!document.querySelector(SELECTORES);
  }
  function videoPrincipal() {
    let mejor = null, area = 0;
    for (const v of document.querySelectorAll("video")) {
      const r = v.getBoundingClientRect();
      const a = r.width * r.height;
      if (r.width < 280 || r.height < 150 || !v.videoWidth || a <= area) continue;
      mejor = v; area = a;
    }
    return mejor && !tienePistaTexto(mejor) ? mejor : null;
  }

  /* ---------- Franja del subtítulo en blanco y negro ---------- */
  // Los lienzos se crean la primera vez que hacen falta (casi ninguna página los necesita).
  let lienzo = null, g = null, salida = null, gs = null;
  function lienzos() {
    if (lienzo) return;
    lienzo = document.createElement("canvas");
    g = lienzo.getContext("2d", { willReadFrequently: true });
    salida = document.createElement("canvas");
    gs = salida.getContext("2d");
  }
  const ZONA = { x: 0.04, y: 0.68, w: 0.92, h: 0.30 }; // parte de abajo del cuadro

  // Devuelve null si no se pudo leer el cuadro, o {hay, firma, caja, k, sy} con la letra encontrada.
  function analizar(v) {
    lienzos();
    const vw = v.videoWidth, vh = v.videoHeight;
    const k = Math.min(2, Math.max(0.45, 780 / vh)); // letra de ~35 px, el tamaño que mejor lee Tesseract
    const sx = vw * ZONA.x, sy = vh * ZONA.y, sw = vw * ZONA.w, sh = vh * ZONA.h;
    const W = Math.round(sw * k), H = Math.round(sh * k);
    if (lienzo.width !== W || lienzo.height !== H) { lienzo.width = W; lienzo.height = H; }
    let d;
    try { g.drawImage(v, sx, sy, sw, sh, 0, 0, W, H); d = g.getImageData(0, 0, W, H).data; }
    catch (e) { return null; } // video de otro dominio sin permiso: no se puede leer
    const n = W * H;
    const blanco = new Uint8Array(n), luz = new Uint8Array(n);
    for (let i = 0, p = 0; i < n; i++, p += 4) {
      const r = d[p], gg = d[p + 1], b = d[p + 2];
      const mx = Math.max(r, gg, b), mn = Math.min(r, gg, b);
      luz[i] = (r * 77 + gg * 150 + b * 29) >> 8;
      if (mn > 175 && mx - mn < 60) blanco[i] = 1;
    }
    // Letra = mancha blanca rodeada casi toda de contorno negro (así se ve un subtítulo quemado).
    // Nubes, cielos, ropa o paredes claras no tienen ese contorno y se descartan.
    const alto = 0.04 * vh * k;                 // alto aproximado de una letra mayúscula
    const D = k < 1 ? 2 : 3;                    // hasta dónde se busca el contorno (ya escalado; más lejos si se amplió)
    const letra = new Uint8Array(n), visto = new Uint8Array(n);
    const pila = new Int32Array(n), mancha = new Int32Array(n), guardados = new Int32Array(n);
    const manchas = [];
    let usados = 0;
    let total = 0, x0 = W, y0 = H, x1 = -1, y1 = -1;
    const filas = new Uint16Array(H);
    const PASOS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (let i0 = 0; i0 < n; i0++) {
      if (!blanco[i0] || visto[i0]) continue;
      let tope = 0, cuantos = 0, mnx = W, mxx = 0, mny = H, mxy = 0, negro = 0, otro = 0;
      pila[tope++] = i0; visto[i0] = 1;
      while (tope) {
        const i = pila[--tope];
        mancha[cuantos++] = i;
        const x = i % W, y = (i - x) / W;
        if (x < mnx) mnx = x; if (x > mxx) mxx = x; if (y < mny) mny = y; if (y > mxy) mxy = y;
        for (const [dx, dy] of PASOS) {
          const nx = x + dx, ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= W || ny >= H) { otro++; continue; }
          const j = ny * W + nx;
          if (blanco[j]) { if (!visto[j]) { visto[j] = 1; pila[tope++] = j; } continue; }
          // El contorno está a 1-D píxeles (más fino en videos de baja resolución): basta que uno sea oscuro.
          let osc = false;
          for (let s = 1; s <= D && !osc; s++) {
            const fx = x + dx * s, fy = y + dy * s;
            if (fx < 0 || fy < 0 || fx >= W || fy >= H) break;
            if (luz[fy * W + fx] < 90) osc = true;
          }
          if (osc) negro++; else otro++;
        }
      }
      const ok = cuantos >= 3 && mxy - mny + 1 <= alto * 1.7 && mxx - mnx + 1 <= alto * 4 && negro >= (negro + otro) * 0.7;
      if (!ok) continue;
      manchas.push([usados, cuantos, mnx, mny, mxx, mxy]);
      guardados.set(mancha.subarray(0, cuantos), usados);
      usados += cuantos;
    }
    // Fondo claro que se ve por el hueco de una letra ("o", "a", "q", "e") también queda rodeado de contorno:
    // si una mancha cabe dentro del recuadro de otra más grande, es ese hueco y no se cuenta (si no, la "o" parece "e").
    for (const m of manchas) {
      const hueco = manchas.some(o => o !== m && o[1] > m[1] && o[2] < m[2] && o[4] > m[4] && o[3] < m[3] && o[5] > m[5]);
      if (hueco) continue;
      for (let c = m[0]; c < m[0] + m[1]; c++) { const i = guardados[c]; letra[i] = 1; filas[(i - i % W) / W]++; }
      total += m[1];
    }
    if (total < W * H * 0.001) return { hay: false };
    // Renglones: tiras de filas con letra. Las muy bajitas son manchas, no texto.
    const minFila = Math.max(3, Math.round(W * 0.004));
    const renglones = [];
    for (let y = 0, ini = -1, hueco = 0; y <= H; y++) {
      const hay = y < H && filas[y] >= minFila;
      if (hay) { if (ini < 0) ini = y; hueco = 0; }
      else if (ini >= 0 && (++hueco > 3 || y === H)) { renglones.push([ini, y - hueco]); ini = -1; hueco = 0; }
    }
    const buenos = renglones.filter(([a, b]) => b - a + 1 >= alto * 0.45 && b - a + 1 <= alto * 2.6)
      .map(([a, b]) => {
        // Colitas (q, g, y, p) y acentos tienen pocos píxeles por fila: se agregan aunque no lleguen al mínimo.
        const a0 = a, b0 = b;
        while (a > 0 && filas[a - 1] > 0 && a0 - a < alto * 0.5) a--;
        while (b < H - 1 && filas[b + 1] > 0 && b - b0 < alto * 0.5) b++;
        return [a, b];
      });
    if (!buenos.length) return { hay: false };
    // En cada renglón: grupos de columnas separados por un hueco grande. Se queda el grupo más grande
    // y los que están pegados a él (el subtítulo va junto y centrado; lo que queda lejos es ruido).
    const limpio = new Uint8Array(n);
    const separa = alto * 1.3;
    let quedan = 0;
    for (const [a, b] of buenos) {
      const cols = new Uint16Array(W);
      for (let y = a; y <= b; y++) for (let x = 0; x < W; x++) if (letra[y * W + x]) cols[x]++;
      const grupos = [];
      for (let x = 0, ini = -1, fin = -1, suma = 0; x <= W; x++) {
        if (x < W && cols[x]) {
          if (ini >= 0 && x - fin > separa) { grupos.push([ini, fin, suma]); ini = -1; suma = 0; }
          if (ini < 0) ini = x;
          fin = x; suma += cols[x];
        } else if (x === W && ini >= 0) grupos.push([ini, fin, suma]);
      }
      if (!grupos.length) continue;
      let m = 0;
      grupos.forEach((gr, i) => { if (gr[2] > grupos[m][2]) m = i; });
      const [cx0, cx1] = grupos[m]; // los pedazos cercanos ya quedaron en el mismo grupo
      if (cx1 - cx0 < alto * 0.8) continue; // una sola letra suelta: ruido
      for (let y = a; y <= b; y++) for (let x = cx0; x <= cx1; x++) {
        const i = y * W + x;
        if (letra[i]) { limpio[i] = 1; quedan++; }
      }
      if (cx0 < x0) x0 = cx0; if (cx1 > x1) x1 = cx1;
      if (a < y0) y0 = a; if (b > y1) y1 = b;
    }
    if (!quedan || x1 < 0) return { hay: false };
    letra.set(limpio);
    // Firma: rejilla de 96x12 celdas para saber si el subtítulo cambió.
    const GX = 96, GY = 12, firma = new Uint8Array(GX * GY);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (letra[y * W + x]) firma[Math.floor(y * GY / H) * GX + Math.floor(x * GX / W)] = 1;
    }
    return { hay: true, firma, letra, W, H, caja: { x0, y0, x1, y1 }, k, sx, sy };
  }

  function diferencia(a, b) {
    if (!a || !b) return 1;
    let dif = 0, uno = 0;
    for (let i = 0; i < a.length; i++) { if (a[i] || b[i]) uno++; if (a[i] !== b[i]) dif++; }
    return uno ? dif / uno : 0;
  }

  // Imagen para el lector: letra negra sobre blanco, recortada con margen.
  function imagenPara(an) {
    lienzos();
    const { letra, W, caja } = an;
    const m = 14;
    const x0 = Math.max(0, caja.x0 - m), y0 = Math.max(0, caja.y0 - m);
    const x1 = Math.min(W - 1, caja.x1 + m), y1 = Math.min(an.H - 1, caja.y1 + m);
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    salida.width = w; salida.height = h;
    const img = gs.createImageData(w, h);
    const p = img.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const v = letra[(y + y0) * W + (x + x0)] ? 0 : 255;
      const q = (y * w + x) * 4;
      p[q] = p[q + 1] = p[q + 2] = v; p[q + 3] = 255;
    }
    gs.putImageData(img, 0, 0);
    return salida.toDataURL("image/png");
  }

  // Arreglos de errores típicos del OCR en subtítulos.
  function limpiarOcr(r) {
    const lineas = (r.lineas && r.lineas.length ? r.lineas : String(r.texto || "").split("\n").map(t => ({ texto: t, confianza: r.confianza })))
      .filter(l => l.confianza >= 30 && /[A-Za-zÀ-ÿ]{2}/.test(l.texto))
      .map(l => l.texto
        .replace(/[|]/g, "I")
        .replace(/\bII(?=\s+[a-zà-ÿ])/g, "Il")      // "II n'y a" -> "Il n'y a"
        .replace(/^Î(?=ls?\b)/, "I")                 // "Îls" -> "Ils"
        .replace(/\.…|…\./g, "…")
        .replace(/[_~`^°¤©®™•·¦§¨«»<>{}[\]\\]+/g, " ")
        .replace(/\s+([?!:;,.])/g, "$1")
        .replace(/^[^A-Za-zÀ-ÿ0-9¿¡"'(-]+/, "")
        .replace(/\s+/g, " ")
        .trim())
      .filter(t => t.length > 1);
    if (!lineas.length) return "";
    // Renglones que siguen la misma oración se unen; los diálogos ("- Oui. / - Non.") se dejan aparte.
    let t = lineas[0];
    for (let i = 1; i < lineas.length; i++) t += (/^[-–—]/.test(lineas[i]) ? "\n" : " ") + lineas[i];
    return t;
  }

  globalThis.__subesQuemadosPrueba = { analizar, imagenPara, limpiarOcr }; // para pruebas/ocr_banco.js

  /* ---------- Bucle ---------- */
  let vid = null, previa = null, leida = null, leyendo = false, texto = "", caja = null, kActual = 1, syActual = 0;
  let sinLienzo = new WeakSet();
  const trad = new Map();

  function traducir(t) {
    const k = limpiar(t);
    if (!k || trad.has(k)) return;
    trad.set(k, null);
    enviar({ tipo: "traducir", lista: [t] }, res => {
      if (res && res[k] != null) trad.set(k, res[k]); else trad.delete(k);
      pintar();
    });
  }

  const videos = document.getElementsByTagName("video"); // lista viva: mirarla no cuesta nada
  function paso() {
    // Sin video, pestaña oculta o sitio sin subtítulos quemados: no se hace nada.
    const v = !document.hidden && videos.length && encendido() ? videoPrincipal() : null;
    if (!v) { if (vid) { vid = null; ocultar(); } return; }
    if (v !== vid) { vid = v; previa = leida = null; texto = ""; ocultar(); }
    if (sinLienzo.has(v)) return;
    if (v.paused || v.seeking || v.readyState < 2) { pintar(); return; }
    const an = analizar(v);
    if (!an) { sinLienzo.add(v); return; }
    if (!an.hay) { previa = leida = null; texto = ""; ocultar(); return; }
    const estable = diferencia(an.firma, previa) < 0.12;
    previa = an.firma;
    if (!estable || leyendo) { pintar(); return; }
    if (leida && diferencia(an.firma, leida) < 0.25) { pintar(); return; } // mismo subtítulo
    leyendo = true;
    const firma = an.firma;
    const cajaNueva = an.caja, k = an.k, sy = an.sy;
    enviar({ tipo: "ocr", img: imagenPara(an), idioma: conf.idiomaOcr }, r => {
      leyendo = false;
      if (!r || r.error) return;
      leida = firma;
      texto = limpiarOcr(r);
      caja = cajaNueva; kActual = k; syActual = sy;
      if (texto) traducir(texto);
      pintar();
    });
  }

  /* ---------- Español encima del subtítulo quemado ---------- */
  let capa = null;
  function ocultar() { if (capa) capa.hidden = true; }
  function pintar() {
    const v = vid;
    if (!v || !texto || !caja || !encendido()) { ocultar(); return; }
    const es = trad.get(limpiar(texto));
    if (!es) { ocultar(); return; }
    if (!capa) {
      capa = document.createElement("div");
      capa.className = "subes-quemado";
      capa.setAttribute("translate", "no");
      capa.appendChild(document.createElement("span"));
    }
    const fs = document.fullscreenElement;
    const dentro = fs && fs !== v && fs.contains(v) ? fs : (document.body || document.documentElement);
    if (capa.parentNode !== dentro) dentro.appendChild(capa);
    const r = v.getBoundingClientRect();
    // Cuadro real de la imagen dentro del <video> (franjas negras de "contain").
    const s = Math.min(r.width / v.videoWidth, r.height / v.videoHeight);
    const iw = v.videoWidth * s, ih = v.videoHeight * s;
    const ix = r.left + (r.width - iw) / 2, iy = r.top + (r.height - ih) / 2;
    const arriba = iy + (syActual + caja.y0 / kActual) * s; // borde de arriba del subtítulo quemado
    capa.hidden = false;
    Object.assign(capa.style, { left: ix + "px", width: iw + "px", bottom: (window.innerHeight - arriba + 4) + "px" });
    capa.style.setProperty("--subes-base", Math.min(30, Math.max(13, Math.round(ih * 0.04))) + "px");
    capa.style.setProperty("--subes-color", conf.color);
    capa.style.setProperty("--subes-tam", conf.tam / 100);
    capa.dataset.original = texto;
    if (capa.firstChild.textContent !== es) capa.firstChild.textContent = es;
  }

  window.addEventListener("resize", pintar, { passive: true });
  window.addEventListener("scroll", pintar, { passive: true, capture: true });
  document.addEventListener("fullscreenchange", () => setTimeout(pintar, 60));
  document.addEventListener("seeking", () => { previa = leida = null; texto = ""; ocultar(); }, true);

  try {
    api.storage.sync.get(conf, c => Object.assign(conf, c || {}));
    api.storage.onChanged.addListener(c => { for (const k in c) conf[k] = c[k].newValue; leida = null; pintar(); });
  } catch (e) { }

  // 3 veces por segundo solo mientras hay un video que leer; si no, una mirada cada 1.5 s.
  (function ciclo() { paso(); setTimeout(ciclo, vid && !vid.paused ? 330 : 1500); })();
})();
