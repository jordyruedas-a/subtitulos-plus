const api = globalThis.chrome || globalThis.browser; // chrome.* acepta callbacks en Chrome y en Firefox
const def = { activo: true, fuente: "traducir", tam: 90, color: "#ffd84d", quemados: "auto", idiomaOcr: "fra" };
const $ = id => document.getElementById(id);
const conf = Object.assign({}, def);

const AYUDA = {
  traducir: "Traduce cada línea que aparece en pantalla. Funciona con cualquier video que tenga subtítulos.",
  pista: "Usa los subtítulos en español que trae el propio video, si los tiene. Son oficiales, pero pueden no coincidir palabra por palabra con el doblaje."
};
const AYUDA_Q = {
  auto: "En anime-sama, voiranime y sitios parecidos lee el subtítulo dibujado en el video y pone el español encima.",
  si: "Lee el subtítulo dibujado en cualquier video que no traiga subtítulos de texto. Usa más batería.",
  no: "No lee subtítulos dibujados en la imagen."
};
// [texto normal, texto en negritas, texto normal]
const PIE = {
  traducir: ["Solo se envía el ", "texto del subtítulo", " al traductor de Google. Nada más sale de tu navegador."],
  pista: ["En este modo ", "no se envía nada", ": todo pasa dentro de la página."]
};

// En Firefox para Android el menú se abre como página completa: se adapta al ancho del teléfono.
function modoPagina() {
  document.documentElement.classList.toggle("pagina", matchMedia("(hover: none)").matches);
}
modoPagina();
// Firefox para Android no puede leer la imagen del video: ahí no se muestra esta opción.
if (/Android/i.test(navigator.userAgent)) $("bloqueq").hidden = true;

function pintar() {
  $("app").classList.toggle("apagado", !conf.activo);
  $("activo").checked = conf.activo;
  document.querySelectorAll("[data-fuente]").forEach(b => b.setAttribute("aria-checked", String(b.dataset.fuente === conf.fuente)));
  $("ayuda").textContent = AYUDA[conf.fuente] || "";
  const [a, b, c] = PIE[conf.fuente] || ["", "", ""];
  const negrita = document.createElement("b"); negrita.textContent = b;
  $("pie").replaceChildren(a, negrita, c);
  document.querySelectorAll("[data-quemados]").forEach(b => b.setAttribute("aria-checked", String(b.dataset.quemados === conf.quemados)));
  document.querySelectorAll("[data-ocr]").forEach(b => b.setAttribute("aria-checked", String(b.dataset.ocr === conf.idiomaOcr)));
  $("ayudaq").textContent = AYUDA_Q[conf.quemados] || "";
  $("tam").value = conf.tam;
  $("tam").style.setProperty("--p", ((conf.tam - 60) / 70 * 100) + "%");
  $("tamv").textContent = conf.tam + "%";
  let propio = true;
  document.querySelectorAll("[data-color]").forEach(b => {
    const on = b.dataset.color.toLowerCase() === String(conf.color).toLowerCase();
    if (on) propio = false;
    b.setAttribute("aria-checked", String(on));
  });
  $("color").value = conf.color;
  document.querySelector(".propio").classList.toggle("on", propio);
  document.documentElement.style.setProperty("--es", conf.color);
  $("es").style.fontSize = "calc(1em * " + (conf.tam / 100) + ")";
}

// storage.sync limita las escrituras por minuto: al arrastrar el tamaño se guarda al soltar.
let espera = null;
function guardar(cambio) {
  Object.assign(conf, cambio);
  pintar();
  clearTimeout(espera);
  espera = setTimeout(() => api.storage.sync.set(conf), 180);
}

api.storage.sync.get(def, c => { Object.assign(conf, c || {}); pintar(); });

$("activo").addEventListener("change", e => guardar({ activo: e.target.checked }));
document.querySelectorAll("[data-fuente]").forEach(b => b.addEventListener("click", () => guardar({ fuente: b.dataset.fuente })));
document.querySelectorAll("[data-quemados]").forEach(b => b.addEventListener("click", () => guardar({ quemados: b.dataset.quemados })));
document.querySelectorAll("[data-ocr]").forEach(b => b.addEventListener("click", () => guardar({ idiomaOcr: b.dataset.ocr })));
document.querySelectorAll("[data-color]").forEach(b => b.addEventListener("click", () => guardar({ color: b.dataset.color })));
$("color").addEventListener("input", e => guardar({ color: e.target.value }));
$("tam").addEventListener("input", e => guardar({ tam: +e.target.value }));
window.addEventListener("pagehide", () => { clearTimeout(espera); api.storage.sync.set(conf); });
