/* Subtítulos+ Español · parte que corre en el mundo de la página (MAIN).
   Lee las pistas de reproductores Vidstack (<media-player>), que no usan las pistas nativas del <video>,
   y se las pasa al content script con eventos del DOM. */
(() => {
  if (window.__subesMain) return;
  window.__subesMain = true;
  const ESP = /(spa|span|espa|^es\b|^es-|^sp$|castell|latin)/i;

  function cuesDe(t) {
    try {
      const c = t.cues;
      if (!c) return [];
      const arr = typeof c.length === "number" ? Array.from(c) : [];
      return arr.map(x => ({ s: x.startTime, e: x.endTime, t: String(x.text || "") }));
    } catch (e) { return []; }
  }

  function pistas(p) {
    try { return p.textTracks && p.textTracks.toArray ? p.textTracks.toArray() : []; } catch (e) { return []; }
  }

  const enviados = new WeakMap();   // pista -> nº de frases enviadas
  let quiereEsp = false;

  const reproductores = document.getElementsByTagName("media-player"); // lista viva: mirarla no cuesta nada
  function revisar() {
    if (!reproductores.length || document.hidden) return; // casi todas las páginas no tienen <media-player>
    const players = Array.from(reproductores);
    players.forEach((p, idx) => {
      const ts = pistas(p).filter(t => t.kind === "subtitles" || t.kind === "captions");
      // Pista que se está mostrando (normalmente inglés): mandar todas sus frases para traducir por adelantado.
      const visible = ts.find(t => t.mode === "showing");
      if (visible) {
        const cs = cuesDe(visible);
        if (cs.length && enviados.get(visible) !== cs.length) {
          enviados.set(visible, cs.length);
          document.dispatchEvent(new CustomEvent("subes:frases", { detail: JSON.stringify({ player: idx, idioma: visible.language || "", etiqueta: visible.label || "", frases: cs.map(c => c.t) }) }));
        }
      }
      // Pista en español del propio video (opción "usar pista del video").
      if (quiereEsp) {
        const cand = ts.filter(t => t !== visible && (ESP.test(t.language || "") || ESP.test(t.label || "")));
        const esp = cand.find(t => /latin/i.test(t.label || "")) || cand[0];
        if (esp) {
          if (esp.mode === "disabled") { try { esp.mode = "hidden"; } catch (e) { } }
          const cs = cuesDe(esp);
          if (cs.length && enviados.get(esp) !== cs.length) {
            enviados.set(esp, cs.length);
            document.dispatchEvent(new CustomEvent("subes:pistaesp", { detail: JSON.stringify({ player: idx, etiqueta: esp.label || "", cues: cs }) }));
          }
        } else if (!p.__subesSinEsp) {
          p.__subesSinEsp = true;
          document.dispatchEvent(new CustomEvent("subes:pistaesp", { detail: JSON.stringify({ player: idx, etiqueta: "", cues: [] }) }));
        }
      }
    });
  }

  document.addEventListener("subes:config", ev => {
    try { quiereEsp = JSON.parse(ev.detail).fuente === "pista"; } catch (e) { }
    revisar();
  });
  setInterval(revisar, 1500);
})();
