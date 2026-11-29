/* Subtítulos+ Español · arreglos generales a la traducción automática.
   Google Translate solo tiene "español" (sale con vosotros/os de España) y trata mal algunas
   cosas típicas de subtítulos de anime. Aquí se prepara el texto antes de traducir y se corrige
   después. Nada es específico de un anime: son reglas del idioma y de cómo se escriben los subtítulos. */
(function (raiz) {
  "use strict";

  /* ---------- Antes de traducir ---------- */

  // Quita etiquetas HTML (<i>, <b>, <font>) y de ASS/SSA ({\an8}, {\i1}) y junta renglones.
  function limpiar(t) {
    return String(t || "")
      .replace(/<[^>]*>/g, "")
      .replace(/\{\\[^}]*\}/g, "")
      .replace(/\\N/gi, " ")
      .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
      .replace(/\s*\n\s*/g, " ").replace(/\s+/g, " ").trim();
  }

  // Tartamudeo: "R-Right!", "Wh-Why", "I-I-I know" se traduce sin él y luego se le vuelve a poner en español.
  const TARTAMUDEO = /^([¡¿"'«(\[\-–—\s]*)((?:([A-Za-z]{1,3})-)+)(?=[A-Za-z])/;
  function prepararTexto(en) {
    const m = en.match(TARTAMUDEO);
    if (m && m[3]) {
      const resto = en.slice(m[0].length);
      const partes = m[2].split("-").filter(Boolean);
      if (partes.every(p => resto.toLowerCase().startsWith(p.toLowerCase()))) {
        return { texto: m[1] + resto, veces: partes.length };
      }
    }
    return { texto: en, veces: 0 };
  }

  // Expresiones cortas que el traductor deja demasiado literales ("Really?" -> "¿En realidad?").
  const PALABRA_EXACTA = {
    "really?": "¿En serio?", "really?!": "¡¿En serio?!", "seriously?": "¿En serio?", "seriously?!": "¡¿En serio?!",
    "sweet.": "¡Genial!", "sweet!": "¡Genial!", "cool.": "Genial.", "cool!": "¡Genial!",
    "awesome!": "¡Increíble!", "no way!": "¡No puede ser!", "no way...": "No puede ser...", "no way.": "No puede ser.",
    "got it.": "Entendido.", "got it!": "¡Entendido!", "gotcha.": "Entendido.",
    "come on!": "¡Vamos!", "come on.": "Vamos.", "come on...": "Vamos...", "shut up!": "¡Cállate!", "shut up.": "Cállate.",
    "okay.": "Está bien.", "okay!": "¡Está bien!", "okay?": "¿Está bien?", "ok.": "Está bien.", "alright.": "Está bien.",
    "all right.": "Está bien.", "all right!": "¡Muy bien!", "alright!": "¡Muy bien!", "yo!": "¡Ey!",
    "huh?": "¿Eh?", "huh?!": "¡¿Eh?!", "whoa!": "¡Wow!", "whoa...": "Wow...", "whoa.": "Wow.",
    "wow!": "¡Wow!", "wow...": "Wow...", "my bad.": "Perdón.", "my bad!": "¡Perdón!", "i'm home.": "Ya llegué.",
    "i'm home!": "¡Ya llegué!", "welcome back.": "Bienvenido.", "welcome back!": "¡Bienvenido!",
    "let's go!": "¡Vamos!", "let's go.": "Vamos.", "thanks.": "Gracias.", "thanks!": "¡Gracias!",
    "thank you.": "Gracias.", "thank you!": "¡Gracias!", "sorry.": "Perdón.", "sorry!": "¡Perdón!",
    "bring it on.": "Adelante.", "bring it on!": "¡Adelante!", "damn it!": "¡Maldita sea!", "damn it.": "Maldita sea.",
    "dammit!": "¡Maldita sea!", "crap!": "¡Rayos!", "shoot!": "¡Rayos!", "geez.": "Rayos.", "jeez.": "Rayos.",
    "what?": "¿Qué?", "what?!": "¡¿Qué?!", "yeah.": "Sí.", "yeah!": "¡Sí!", "yeah...": "Sí...", "yep.": "Sí.",
    "nope.": "No.", "uh-huh.": "Ajá.", "hmm.": "Mmm.", "hmm...": "Mmm...", "oh.": "Ah.", "oh!": "¡Oh!",
    "oh...": "Ah...", "ow!": "¡Au!", "ouch!": "¡Auch!", "bye.": "Adiós.", "bye!": "¡Adiós!", "see ya.": "Nos vemos.",
    "see ya!": "¡Nos vemos!", "see you.": "Nos vemos.", "see you!": "¡Nos vemos!", "good morning.": "Buenos días.",
    "good morning!": "¡Buenos días!", "good night.": "Buenas noches.", "nice!": "¡Bien!", "nice.": "Bien.",
    "nice one!": "¡Bien hecho!", "my god!": "¡Dios mío!", "oh my god!": "¡Dios mío!", "oh, my god!": "¡Dios mío!",
    "hey.": "Oye.", "hey!": "¡Oye!", "hey...": "Oye...", "stop it!": "¡Basta!", "stop!": "¡Alto!",
    "wait!": "¡Espera!", "wait.": "Espera.", "wait...": "Espera...", "help!": "¡Ayuda!",
    "i see.": "Ya veo.", "i see...": "Ya veo...", "is that so?": "¿Ah, sí?", "is that right?": "¿Ah, sí?",
    "what the hell?!": "¡¿Qué demonios?!", "what the hell?": "¿Qué demonios?",
    "for real?": "¿En serio?", "for real?!": "¡¿En serio?!", "you serious?": "¿Hablas en serio?",
    "here you go.": "Aquí tienes.", "me too.": "Yo también.",
    // órdenes cortas que el traductor deja en infinitivo ("Sit down!" -> "¡Sentarse!")
    "sit down!": "¡Siéntate!", "sit down.": "Siéntate.", "stand up!": "¡Levántate!", "stand up.": "Levántate.",
    "get up!": "¡Levántate!", "get up.": "Levántate.", "calm down!": "¡Cálmate!", "calm down.": "Cálmate.",
    "get out!": "¡Lárgate!", "get out.": "Lárgate.", "get out of here!": "¡Lárgate de aquí!", "go!": "¡Ve!",
    "look!": "¡Mira!", "look.": "Mira.", "listen!": "¡Escucha!", "listen.": "Escucha.", "listen up.": "Escuchen.",
    "listen up!": "¡Escuchen!", "move!": "¡Muévete!", "hurry!": "¡Apúrate!", "hurry up!": "¡Apúrate!",
    "come here!": "¡Ven aquí!", "come here.": "Ven aquí.", "let go!": "¡Suéltame!", "let go of me!": "¡Suéltame!",
    "back off!": "¡Atrás!", "get down!": "¡Agáchate!", "stay back!": "¡No te acerques!", "run!": "¡Corre!",
    "go away!": "¡Vete!", "go away.": "Vete.", "leave me alone!": "¡Déjame en paz!", "leave me alone.": "Déjame en paz.",
    "get in!": "¡Sube!", "follow me!": "¡Sígueme!", "follow me.": "Sígueme.", "don't move!": "¡No te muevas!",
    "freeze!": "¡Quieto!", "watch out!": "¡Cuidado!", "look out!": "¡Cuidado!", "be careful.": "Ten cuidado.",
    "be careful!": "¡Ten cuidado!", "wake up!": "¡Despierta!", "hold on!": "¡Espera!", "hold on.": "Espera.",
    "hang on!": "¡Aguanta!", "hang on.": "Espera.", "stop that!": "¡Basta!", "knock it off!": "¡Ya basta!"
  };

  /* ---------- Vosotros (España) -> ustedes (Latinoamérica) ---------- */

  const DIC = {
    // presente / subjuntivo irregulares o con cambio de raíz
    sois: "son", "estáis": "están", vais: "van", "habéis": "han", "tenéis": "tienen", "podéis": "pueden",
    "queréis": "quieren", "venís": "vienen", "hacéis": "hacen", "decís": "dicen", "sabéis": "saben",
    veis: "ven", dais: "dan", "oís": "oyen", "seguís": "siguen", "sentís": "sienten", "dormís": "duermen",
    "volvéis": "vuelven", "entendéis": "entienden", "pensáis": "piensan", "encontráis": "encuentran",
    "empezáis": "empiezan", "jugáis": "juegan", "contáis": "cuentan", "perdéis": "pierden", "morís": "mueren",
    "pedís": "piden", "recordáis": "recuerdan", "cerráis": "cierran", "mostráis": "muestran",
    "preferís": "prefieren", "probáis": "prueban", "soltáis": "sueltan", "movéis": "mueven",
    "despertáis": "despiertan", "sentáis": "sientan", "conocéis": "conocen", "servís": "sirven",
    "repetís": "repiten", "elegís": "eligen", "mentís": "mienten", "huís": "huyen", "construís": "construyen",
    "destruís": "destruyen", "creéis": "creen", "leéis": "leen", "reís": "ríen", "sonreís": "sonríen",
    "vayáis": "vayan", "seáis": "sean", "estéis": "estén", "hayáis": "hayan", deis: "den", "sepáis": "sepan",
    "muráis": "mueran", "pidáis": "pidan", "sigáis": "sigan", "sintáis": "sientan", "durmáis": "duerman",
    "veáis": "vean", "huyáis": "huyan", "riáis": "rían",
    // pasados
    fuisteis: "fueron", dijisteis: "dijeron", trajisteis: "trajeron", condujisteis: "condujeron",
    erais: "eran", ibais: "iban", "veíais": "veían", "oísteis": "oyeron", "leísteis": "leyeron",
    "creísteis": "creyeron", "huisteis": "huyeron",
    // pronombres y posesivos
    vosotros: "ustedes", vosotras: "ustedes", vuestro: "su", vuestra: "su", vuestros: "sus", vuestras: "sus",
    // imperativos
    id: "vayan", idos: "váyanse", "iros": "irse", venid: "vengan", mirad: "miren", esperad: "esperen",
    escuchad: "escuchen", callad: "callen", parad: "paren", salid: "salgan", volved: "vuelvan", dejad: "dejen",
    decid: "digan", haced: "hagan", tened: "tengan", poned: "pongan", corred: "corran", luchad: "luchen",
    atacad: "ataquen", estad: "estén", seguid: "sigan", huid: "huyan", tomad: "tomen",
    coged: "agarren", traed: "traigan", subid: "suban", bajad: "bajen", entrad: "entren", abrid: "abran",
    cerrad: "cierren", disparad: "disparen", matadlo: "mátenlo", cogedlo: "agárrenlo",
    quedaos: "quédense", largaos: "lárguense", marchaos: "márchense", moveos: "muévanse", daos: "dense",
    calmaos: "cálmense", tranquilizaos: "tranquilícense", preparaos: "prepárense", apartaos: "apártense",
    levantaos: "levántense", sentaos: "siéntense", callaos: "cállense", "rendíos": "ríndanse",
    retiraos: "retírense", escondeos: "escóndanse", alejaos: "aléjense", cuidaos: "cuídense",
    agachaos: "agáchense", acercaos: "acérquense", "reuníos": "reúnanse", "veníos": "vénganse",
    "fijaos": "fíjense", "relajaos": "relájense",
    seguidme: "síganme", escuchadme: "escúchenme", ayudadme: "ayúdenme", dejadme: "déjenme",
    decidme: "díganme", perdonadme: "perdónenme", esperadme: "espérenme", creedme: "créanme",
    miradme: "mírenme", soltadme: "suéltenme"
  };
  // Palabras que terminan como verbos de vosotros pero no lo son.
  const NO_VERBO = new Set(["país", "parís", "anís", "maís", "luís", "matís", "raís", "seis", "reis", "jueves", "cutís", "adonís"]);
  // Verbos que llevan "les" (a quién se le da/dice algo) en vez de "los".
  const DATIVO = /^(dig|dij|dir|dic|di$|dé$|dar|dab|doy|dier|dio|dimos|cont|cuent|mostr|muestr|ped|pid|pregunt|explic|enseñ|avis|traig|traj|trae|tra[ií]|regal|ofrec|prometo|promet|advert|advier|grit|habl|escrib|mand|envi|dej[oóée]\b|deb[oe]$)/;
  // Infinitivos + "os" que son "a ustedes" (los) y no "ustedes mismos" (se).
  const OBJETO = /^(mat|ver|ayud|busc|llev|proteg|salv|atrap|encontr|derrot|venc|golpe|esper|conoc|odi|castig|aplast|destru|sac|segu|persegu|elimin|cuid|ten|tener|invit|recog|acompañ|deten|arrest|enfrent|mand|necesit|quer|perdon|llam|olvid|extrañ|echar)/;
  const PREVIOS_INF = new Set(["a", "de", "para", "por", "sin", "al", "que", "puedo", "puede", "podemos", "pueden", "quiero",
    "queremos", "quiere", "voy", "vamos", "va", "van", "debo", "debemos", "tengo", "tenemos", "intentar", "intento",
    "dejar", "hacer", "logré", "pude", "quise", "vine", "vengo", "volveré", "voy", "iba", "iré", "irá", "pienso", "planeo"]);

  const ES_VOSOTROS = w => {
    const x = w.toLowerCase();
    if (NO_VERBO.has(x)) return false;
    return Object.prototype.hasOwnProperty.call(DIC, x) && DIC[x] !== x && !/^(vosotr|vuestr)/.test(x)
      || /(áis|éis|ís|asteis|isteis|abais|íais)$/.test(x) && x.length > 4;
  };

  // Después de estas palabras va subjuntivo (paréis -> paren), no futuro (pararéis -> pararán).
  const ANTES_SUBJ = new Set(["que", "no", "cuando", "ojalá", "hasta", "para", "aunque", "si", "mientras", "antes", "donde", "como"]);
  function verboUstedes(x, ant) {
    if (NO_VERBO.has(x) || x.length < 5) return null;
    let m;
    if ((m = x.match(/^(.+j)isteis$/))) return m[1] + "eron";
    if ((m = x.match(/^(.+)isteis$/))) return m[1] + "ieron";
    if ((m = x.match(/^(.+)asteis$/))) return m[1] + "aron";
    if ((m = x.match(/^(.+)abais$/))) return m[1] + "aban";
    if ((m = x.match(/^(.+)íais$/))) return m[1] + "ían";
    // futuro: mataréis -> matarán, tendréis -> tendrán (no "paréis", que es subjuntivo de parar)
    if ((m = x.match(/^(.+)réis$/)) && !ANTES_SUBJ.has(ant) &&
        (/(d|b|rr)$/.test(m[1]) || /^(ha|di)$/.test(m[1]) || /[aei]$/.test(m[1]) && m[1].length >= 4)) return m[1] + "rán";
    if ((m = x.match(/^(.+)áis$/))) return m[1] + "an";
    if ((m = x.match(/^(.+)éis$/))) return m[1] + "en";
    if ((m = x.match(/^(.+)ís$/))) return m[1] + "en";
    return null;
  }

  function mismaForma(original, nuevo) {
    if (original === original.toUpperCase() && original.length > 1) return nuevo.toUpperCase();
    if (original[0] === original[0].toUpperCase()) return nuevo[0].toUpperCase() + nuevo.slice(1);
    return nuevo;
  }

  const PALABRA = /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+/g;
  function aUstedes(texto) {
    if (!/(\bos\b|vosotr|vuestr|áis\b|éis\b|ís\b|isteis\b|asteis\b|abais\b|íais\b|\b\w+(ad|ed|id|aos|eos|íos)\b|\w+[aei]ros\b|\w+[aei]dme\b)/i.test(texto)) return texto;
    const toks = [];
    texto.replace(PALABRA, (w, i) => { toks.push({ w, i }); return w; });
    const salida = toks.map(t => t.w);
    for (let n = 0; n < toks.length; n++) {
      const w = toks[n].w, x = w.toLowerCase();
      const sig = toks[n + 1] ? toks[n + 1].w : "";
      const ant = n > 0 ? toks[n - 1].w.toLowerCase() : "";
      let r = null;
      if (x === "os") {
        const s = sig.toLowerCase();
        if (/^(lo|la|los|las)$/.test(s) || ES_VOSOTROS(sig)) r = "se";
        else if (/^(he|ha|has|hemos|había|habré|habría)$/.test(s)) {
          const p = toks[n + 2] ? toks[n + 2].w.toLowerCase() : "";
          r = DATIVO.test(p) ? "les" : "los";
        } else r = DATIVO.test(s) ? "les" : "los";
      } else if (Object.prototype.hasOwnProperty.call(DIC, x)) {
        r = DIC[x];
      } else if (/^[a-záéíóúñ]+[aei]ros$/.test(x) && PREVIOS_INF.has(ant)) {
        // infinitivo + os: escaparos -> escaparse, mataros -> matarlos, deciros -> decirles
        const inf = x.slice(0, -2);
        const tras = texto.slice(toks[n].i + w.length, toks[n].i + w.length + 14).toLowerCase();
        if (/^\s+a\s+(ustedes|vosotr)/.test(tras) || OBJETO.test(inf)) r = inf + "los";
        else if (DATIVO.test(inf)) r = inf + "les";
        else r = inf + "se";
      } else if (/(áis|éis|ís|asteis|isteis|abais|íais)$/.test(x)) {
        r = verboUstedes(x, ant);
      }
      if (r && r !== x) salida[n] = mismaForma(w, r);
    }
    // reconstruir respetando la puntuación y espacios originales
    let res = "", pos = 0;
    toks.forEach((t, k) => { res += texto.slice(pos, t.i) + salida[k]; pos = t.i + t.w.length; });
    res += texto.slice(pos);
    // "a ustedes ... ustedes mismos" queda bien; "ustedes mismos" tras "se" también.
    return res.replace(/\bvosotros mismos\b/gi, "ustedes mismos");
  }

  /* ---------- Palabras de España -> Latinoamérica ---------- */
  // \b de JS no reconoce letras con acento; se usan bordes propios.
  const B = "(^|[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ])", F = "(?![A-Za-zÁÉÍÓÚÜÑáéíóúüñ])";
  const may = (orig, nuevo) => orig[0] === orig[0].toUpperCase() ? nuevo[0].toUpperCase() + nuevo.slice(1) : nuevo;
  const PALABRAS_ES = {
    gilipollas: "imbécil", joder: "maldición", jodido: "maldito", jodida: "maldita", jodidos: "malditos", jodidas: "malditas",
    chaval: "chico", chavales: "chicos", chavala: "chica", chavalas: "chicas", ordenador: "computadora",
    ordenadores: "computadoras", "móvil": "celular", "móviles": "celulares", zumo: "jugo", zumos: "jugos",
    patata: "papa", patatas: "papas", gafas: "lentes", coche: "auto", coches: "autos", conducir: "manejar",
    aparcar: "estacionar", coger: "agarrar", coge: "agarra", "cógelo": "agárralo", "cógela": "agárrala",
    "cógeme": "agárrame", cogido: "agarrado", "cogí": "agarré", "cogió": "agarró", mola: "está genial",
    cabreado: "enojado", cabreada: "enojada", cabreados: "enojados", cabreadas: "enojadas", "cabreó": "enojó"
  };
  const RE_PALABRAS = new RegExp(B + "(" + Object.keys(PALABRAS_ES).join("|") + ")" + F, "gi");
  function latino(t) {
    t = t.replace(/¿\s*vale\s*\?/gi, "¿de acuerdo?");
    // "Vale" como respuesta (al inicio de frase o solo), no "vale mucho".
    t = t.replace(new RegExp("(^|[.!?…]\\s+|[¡¿\"'(—–-]\\s*)(vale)(?=\\s*[.!,…]|$)", "gi"), (m, a, v) => a + may(v, "está bien"));
    t = t.replace(RE_PALABRAS, (m, a, w) => a + may(w, PALABRAS_ES[w.toLowerCase()]));
    // enfadado, enfadarse, no te enfades... -> enojado, enojarse, no te enojes
    t = t.replace(new RegExp(B + "(enfad)", "gi"), (m, a, w) => a + may(w, "enoj"));
    return t;
  }

  /* ---------- Después de traducir ---------- */

  // Signos de apertura que Google a veces no pone: "Pah-chin!" -> "¡Pah-chin!".
  // Un pedazo que empieza en minúscula sigue la frase anterior ("hormiga... con un puñetazo así!").
  function signosApertura(t) {
    const frases = t.match(/[^.!?…]*[.!?…]+["'»”)]*\s*|[^.!?…]+$/g);
    if (!frases) return t;
    for (let i = 0; i < frases.length; i++) {
      const m = frases[i].match(/^(\s*(?:\.\.\.|…|[-–—"'«“(])*\s*)([\s\S]*?)(\s*)$/);
      if (!m || !m[2]) continue;
      let [, ini, cuerpo, fin] = m;
      const excl = /!["'»”)]*$/.test(cuerpo), preg = /\?/.test(cuerpo) && /[?!]+["'»”)]*$/.test(cuerpo) && (/\?["'»”)]*$/.test(cuerpo) || /\?!/.test(cuerpo));
      if (!excl && !preg) continue;
      // continúa la frase de antes: el signo va al inicio de esa frase
      let j = i;
      while (j > 0 && /^[\s.…]*[a-záéíóúñü]/.test(frases[j])) j--;
      const tramo = frases.slice(j, i + 1).join("");
      let abre = "";
      if (excl && !tramo.includes("¡")) abre += "¡";
      if (preg && !tramo.includes("¿")) abre += "¿";
      if (!abre) continue;
      const mj = frases[j].match(/^(\s*(?:\.\.\.|…|[-–—"'«“(])*\s*)([\s\S]*)$/);
      // si ya tiene uno de los dos signos al inicio, el que falta va junto a él: "¡¿"
      const resto = mj[2];
      // "Espera, qué?" -> "Espera, ¿qué?" (pregunta corta después de coma)
      const coma = resto.match(/^(.*,\s+)((?:\S+\s+){0,1}\S+\?["'»”)]*\s*)$/);
      if (abre === "¿" && j === i && coma && !/[¡¿]/.test(resto)) { frases[j] = mj[1] + coma[1] + "¿" + coma[2]; continue; }
      frases[j] = mj[1] + (abre === "¿" && resto.startsWith("¡") ? "¡¿" + resto.slice(1) : abre + resto);
    }
    return frases.join("");
  }

  /* ---------- Nombres propios ---------- */
  // Se aprenden de las mismas frases del episodio: palabras con mayúscula a mitad de oración
  // o con honorífico japonés (-kun, -chan...). Si el traductor los deforma, se devuelven tal cual.
  const HONOR = /-(kun|chan|san|sama|senpai|sempai|sensei|chin|tan|dono|nee|nii|neesan|niisan|chi|pyon|yan|kouhai|ue|han|shi)$/i;
  const NO_NOMBRE = new Set(["I", "I'm", "I'll", "I've", "I'd", "God", "Mr", "Mrs", "Ms", "Miss", "Sir", "OK", "Okay", "TV",
    "English", "Japanese", "Japan", "Tokyo", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday",
    "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November",
    "December", "Christmas", "Mom", "Dad", "Mother", "Father", "Brother", "Sister", "Big", "Lord", "Master", "Captain",
    "Boss", "King", "Queen", "Prince", "Princess", "Lady", "Doctor", "Teacher", "Hell", "Heaven", "Earth", "America",
    "Squad", "Division", "Gang", "Team", "Class", "School", "High", "Middle", "Academy", "Demon", "Hunter", "Hero"]);
  function aprenderNombres(frases, nombres) {
    for (const f of frases) {
      for (const o of String(f).split(/(?<=[.!?…])\s+/)) {
        const toks = o.match(/[A-Za-z][A-Za-z']*(?:-[A-Za-z]+)*/g) || [];
        toks.forEach((tk, i) => {
          const base = tk.replace(HONOR, "").replace(/'s$/, "");
          if (base.length < 3 || NO_NOMBRE.has(base) || !/^[A-Z][a-z]/.test(base)) return;
          if (HONOR.test(tk) || i > 0) nombres.add(base);
        });
      }
    }
  }
  const sinAcento = w => w.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  function distancia(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }
  function respetarNombres(en, es, nombres) {
    if (!nombres || !nombres.size) return es;
    const enToks = en.match(/[A-Za-z]+(?:-[A-Za-z]+)*/g) || [];
    for (const tk of enToks) {
      if (!nombres.has(tk.replace(HONOR, "")) || es.includes(tk)) continue;
      const nb = sinAcento(tk);
      es = es.replace(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+(?:-[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+)*/g, w => {
        if (w === tk) return w;
        const nw = sinAcento(w);
        if (nw === nb) return tk;
        if (/^[A-ZÁÉÍÓÚÑ]/.test(w) && tk.length >= 6) {
          const dd = distancia(nw, nb);
          if (dd >= 1 && dd <= Math.floor(tk.length / 3)) return tk;
        }
        return w;
      });
    }
    return es;
  }

  // Si el original termina en . ! ? y la traducción no, se le pone el mismo signo ("Listen up." -> "Escuche.").
  function puntoFinal(en, es) {
    const m = String(en).match(/([.!?…]+)["'»”)]*\s*$/);
    if (!m || /[.!?…—–\-,:;]["'»”)]*\s*$/.test(es) || !es) return es;
    return es + m[1];
  }

  // Si la frase tiene varias oraciones y alguna es una expresión corta conocida ("Sit down! Sit the fuck down!"),
  // se reemplaza solo esa oración, siempre que el traductor haya dejado el mismo número de oraciones.
  const ORACION = /[^.!?…]+(?:[.!?…]+["'»”)]*|$)\s*/g;
  function exactasPorOracion(en, es) {
    const oe = String(en).match(ORACION) || [], os = String(es).match(ORACION) || [];
    if (oe.length < 2 || oe.length !== os.length) return es;
    let cambio = false;
    const res = os.map((o, i) => {
      const ex = PALABRA_EXACTA[oe[i].trim().toLowerCase()];
      if (!ex) return o;
      cambio = true;
      return o.replace(/^(\s*)[\s\S]*?(\s*)$/, (m, a, b) => a + ex + b);
    });
    return cambio ? res.join("") : es;
  }

  function arreglar(en, es, veces, nombres) {
    const exacta = PALABRA_EXACTA[String(en).trim().toLowerCase()];
    let t = exacta || String(es || "").trim();
    if (!t) return t;
    if (!exacta) {
      t = puntoFinal(en, latino(aUstedes(t)));
      t = respetarNombres(en, t, nombres);
      t = signosApertura(t);
      t = exactasPorOracion(en, t);
      // "Hey!" / "Hey, Mikey" -> "Oye", no "Hola".
      if (/^\W*hey\b/i.test(en)) t = t.replace(/^([¡¿"'\s]*)(hola|ey|eh)\b/i, (m, a, b) => a + (b[0] === b[0].toUpperCase() ? "Oye" : "oye"));
      // Frase cortada ("in ten sec—"): que siga viéndose cortada.
      if (/[—–]\s*$|[a-z]-\s*$/i.test(en)) t = t.replace(/[.。]\s*$/, "") + (/[—–-]$/.test(t) ? "" : "—");
      // Puntos suspensivos que Google cambia por punto.
      if (/(\.\.\.|…)\s*$/.test(en) && /[^.]\.\s*$/.test(t)) t = t.replace(/\.\s*$/, "...");
    }
    // Tartamudeo: "R-Right!" -> "¡B-Bien!".
    if (veces > 0) t = t.replace(/^([¡¿"'«(\[\-–—\s]*)([A-Za-zÁÉÍÓÚÜÑáéíóúüñ])/, (m, a, l) => a + (l + "-").repeat(veces) + l);
    return t.replace(/\s+/g, " ").trim();
  }

  // Cuántas oraciones tiene un texto (para notar cuando el traductor junta dos en una).
  const oraciones = t => (String(t).match(/[.!?…]+["'»”)]*(?=\s+\S)/g) || []).length;

  const API = { limpiar, prepararTexto, aUstedes, signosApertura, arreglar, latino, puntoFinal, aprenderNombres, respetarNombres, oraciones, PALABRA_EXACTA };
  raiz.SubesArreglos = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;
})(typeof globalThis !== "undefined" ? globalThis : this);
