<p align="center">
  <img src="docs/portada.png" alt="Subtítulos+ — el español debajo de cada subtítulo en inglés" width="100%">
</p>

<p align="center">
  <img alt="Versión" src="https://img.shields.io/badge/versión-1.3.2-ffcf40">
  <img alt="Manifest V3" src="https://img.shields.io/badge/Manifest-V3-1c1c1f">
  <img alt="Chrome" src="https://img.shields.io/badge/Chrome%20·%20Edge%20·%20Brave-compatible-34a853">
  <img alt="Firefox" src="https://img.shields.io/badge/Firefox%20140%2B%20·%20Android%20142%2B-compatible-ff7139">
  <img alt="Licencia MIT" src="https://img.shields.io/badge/licencia-MIT-blue">
</p>

**Subtítulos+** pone **debajo de cada subtítulo en inglés su traducción al español**, en el color y tamaño que elijas.
Funciona con anime, doramas y series en cualquier página que tenga subtítulos, en Chrome y Firefox, en PC y en teléfono.

<p align="center">
  <img src="docs/demo.gif" alt="Demostración: el español aparece debajo del subtítulo en inglés y cambia de color en vivo" width="90%"><br>
  <sub>Video y subtítulos de ejemplo hechos para la demostración. A la mitad se cambia el color y luego el tamaño, en vivo.
  <a href="docs/demo.mp4">Ver en video (MP4)</a></sub>
</p>

## Qué hace

| | |
|---|---|
| 🈯 **Español debajo del original** | Lees el original y el español al mismo tiempo, dentro del mismo subtítulo. |
| 🇫🇷 **Inglés o francés** | Detecta el idioma de los subtítulos: traduce del inglés, del francés (por ejemplo anime VOSTFR) o de otro idioma. |
| 🔎 **Subtítulos quemados (anime-sama, voiranime)** | Si el subtítulo viene dibujado dentro del video, lo lee con OCR (Tesseract, en tu equipo), lo traduce y pone el español justo encima. |
| ⚡ **Episodio traducido por adelantado** | Lee todas las frases del episodio y las traduce en lotes; el español aparece sin esperar. |
| 🇲🇽 **Traducción que suena natural** | Corrige lo que el traductor automático deja raro en subtítulos (ver abajo). |
| 🎞️ **Pista en español del video** | Si el reproductor trae subtítulos en español, puedes usarlos en vez de traducir. |
| 🎨 **Color y tamaño** | 6 colores o uno propio, tamaño del 60 % al 130 %, con vista previa. |
| 🔤 **Letra legible** | En subtítulos nativos del `<video>` dibuja inglés y español con letra gruesa y contorno, como los reproductores de anime. |
| 📱 **Teléfono** | El menú se adapta a Firefox para Android. En el teléfono solo traduce subtítulos en **inglés** y no lee subtítulos quemados (Firefox para Android no deja leer la imagen del video); así gasta lo mínimo de batería y datos. El francés y los subtítulos quemados son solo para PC. |
| 🪶 **Ligera** | En páginas sin video no vigila nada (solo mira cada 2 s si apareció uno), se detiene con la pestaña oculta y el lector OCR se carga solo la primera vez que hace falta. |

### Traducción corregida

Usa el traductor gratuito de Google y después corrige lo típico de los subtítulos:

| Original | Traductor solo | Subtítulos+ |
|---|---|---|
| Don't piss yerselves, though! | ¡Pero no os enojéis! | ¡Pero no se enojen! |
| Don't you dare try to run off by yourselves. | No os atreváis a intentar escaparos solos. | No se atrevan a intentar escaparse solos. |
| Takemitchy! | ¡Tomamitchy! | ¡Takemitchy! |
| R-Right! How are you guys so relaxed? | R-¡Correcto! ¿Cómo están tan relajados? | ¡B-Bien! ¿Cómo están tan relajados? |
| Really? | ¿En realidad? | ¿En serio? |
| Sit down! Sit the fuck down! | ¡Sentarse! ¡Siéntate, carajo! | ¡Siéntate! ¡Siéntate, carajo! |
| Listen up. Do anything else messed up… | Escuche Si hacen cualquier otra cosa mal… | Escuche. Si hacen cualquier otra cosa mal… |
| …and your name, okay? | …y tu nombre, ¿vale? | …y tu nombre, ¿de acuerdo? |
| I thought rights needed to be clearly established / so nothing like that happens again. | … / así que no vuelve a pasar nada parecido. | … / para que no vuelva a pasar nada parecido. |
| Mr. Park is waiting for you. | Sr. El parque te está esperando. | El señor Park te está esperando. |
| THE GRIM REAPER | LA MADRE SEGADORA | LA PARCA |
| Tu vas bien ? On y va ! | ¿Estás bien? ¡Aquí vamos ! | ¿Estás bien? ¡Aquí vamos! |

- **Español latino:** vosotros → ustedes (también imperativos y pronombres) y palabras de España (coche, móvil, enfadado…).
- **Nombres propios:** aprende los del episodio (mayúscula a media frase o con -kun, -chan, -san…) y los respeta.
- **Signos:** agrega ¡ y ¿, conserva tartamudeos, puntos suspensivos y frases cortadas.
- **Limpieza:** quita etiquetas `<i>`, `<b>` y `{\an8}` antes de traducir.

## Capturas

<table>
  <tr>
    <td align="center" width="62%"><img src="docs/reproductor.png" alt="Reproductor con subtítulo en inglés y español"><br><sub>Inglés arriba, español abajo</sub></td>
    <td align="center"><img src="docs/menu.png" alt="Menú de ajustes" width="80%"><br><sub>Menú con vista previa</sub></td>
  </tr>
</table>

<p align="center"><img src="docs/menu-telefono.png" alt="Menú en el teléfono" width="300"><br><sub>Menú en Firefox para Android</sub></p>

## Reproductores que reconoce

Vidstack, Video.js, JW Player, Plyr, ArtPlayer, DPlayer, Shaka y los subtítulos nativos del `<video>`.
Probada en sitios de anime con Vidstack dentro de un iframe y en sitios de doramas con subtítulos nativos.
Subtítulos quemados en la imagen: probada en anime-sama con los reproductores Vidmoly y Uqload (1080p, 480p y 360p).
Al apagar la extensión todo vuelve a como estaba.

## Instalar

Descarga la última versión en **[Releases](../../releases/latest)**.

**Chrome, Edge o Brave**
1. Descomprime `subtitulos-plus-<versión>.zip`.
2. `chrome://extensions` → activa **Modo de desarrollador** → **Cargar descomprimida** → elige la carpeta.

**Firefox (PC)**
- *De prueba* (se quita al cerrar Firefox): `about:debugging#/runtime/this-firefox` → **Cargar complemento temporal** → el `.xpi`.
- *Permanente*: súbelo gratis a [addons.mozilla.org/developers](https://addons.mozilla.org/developers/) como
  **En tu propio sitio**, descarga el `.xpi` firmado y arrástralo a Firefox.

**Firefox para Android (142 o más reciente)** — con el `.xpi` firmado en el teléfono:
1. **Ajustes → Acerca de Firefox** → toca el logo 5 veces.
2. **Ajustes → Instalar complemento desde archivo** → elige el `.xpi`.

## Cómo se usa

1. Abre el episodio y activa los subtítulos del reproductor (botón CC), en inglés o en francés.
2. El español aparece solo, debajo.
3. En el botón de la extensión: encender o apagar, elegir **Traducir** o **Pista del video**, tamaño y color.
4. **Subtítulos quemados**: *Automático* (anime-sama, voiranime y sitios parecidos), *Siempre* (cualquier video sin
   subtítulos de texto) o *No*; e idioma del subtítulo dibujado (*Francés* o *Inglés*). La primera vez descarga el
   diccionario del idioma (unos MB) y tarda unos segundos en empezar.

## Cómo funciona

```
página / iframe ──► main.js (página)      lee las pistas de Vidstack y manda todas las frases
                └─► content.js (extensión) encuentra el subtítulo en pantalla y escribe el español
                       └─ background.js    traduce en lotes con caché  ──►  translate.googleapis.com
                            └─ arreglos.js corrige la traducción (ustedes, nombres, signos, expresiones)
                └─► quemados.js            subtítulo dibujado en el video: franja de abajo en blanco y negro
                       └─ ocr.js           Tesseract.js (fondo en Firefox, offscreen.html en Chrome)
```

- El reproductor suele estar dentro de un iframe de otro dominio: los scripts corren en todos los frames.
- Vidstack deja las pistas del `<video>` "desactivadas" y dibuja sus propias cajas: el español va dentro de la caja del
  subtítulo y las cajas se reacomodan de abajo hacia arriba para no encimarse ni salirse del video.
- En subtítulos nativos, Firefox no permite colorear parte de una frase (`::cue(.clase)`): la extensión oculta las
  frases nativas y las dibuja en una capa encima del video, con tu color y tamaño. Si el propio `<video>` entra en
  pantalla completa, vuelve a la forma nativa.
- Consumo: en páginas sin video no se vigila nada (solo se mira cada 2 s si apareció uno). Con video, los cambios de la
  página se revisan a lo más unas 8 veces por segundo y se ignoran los que hace la propia extensión; la revisión
  periódica se detiene con el video en pausa, y las frases de una pista solo se recorren cuando llegan frases o
  traducciones nuevas (v1.3.2).
- Subtítulos quemados: unas 3 veces por segundo se mira la franja de abajo del video. Solo cuentan las manchas blancas
  rodeadas de contorno negro (nubes, paredes o ropa clara no lo tienen), y se descarta el fondo que se ve por el hueco
  de letras como "o". Cuando el subtítulo cambia y se queda quieto, esa franja en blanco y negro se lee con OCR.

## Privacidad

En el modo **Traducir** se envía al traductor de Google **solo el texto de los subtítulos**. Nada más: ni la página,
ni la dirección, ni datos tuyos. En el modo **Pista del video** no se envía nada. Los subtítulos quemados se leen
dentro de tu navegador: la imagen del video no sale de tu equipo (solo el texto leído va al traductor).

## Pruebas

```bash
npm install
npx playwright install chromium
npm run prueba:arreglos    # correcciones de traducción (Node)
npm run prueba             # sitio de anime con Vidstack en Chromium
npm run prueba:kisskh      # subtítulos nativos del <video>
npm run prueba:firefox     # Firefox (Selenium)
npm run prueba:ambos       # misma página local en Chromium y Firefox: oración partida + francés
npm run prueba:frances     # francés -> español con el código real (Node)
npm run prueba:anime-sama  # anime-sama real en Chromium (subtítulos quemados); argumentos: [lector 0-2] [segundo]
npm run prueba:anime-sama-firefox  # lo mismo en Firefox
npm run prueba:ocr -- cuadros_x    # banco: lee los cuadros .jpg de pruebas/cuadros_x con el mismo código
```

Los cuadros del banco de OCR no se publican (son de episodios con derechos): se sacan con ffmpeg, por ejemplo
`ffmpeg -ss 150 -t 90 -i <video> -vf fps=1 pruebas/cuadros_x/c_%03d.jpg`.

`pruebas/volcar.js` y `pruebas/traducir_todo.js` sacan todas las frases de un episodio y las traducen con el código
real, para revisar la calidad. La demostración se graba con `node pruebas/demo/grabar.js` (video y subtítulos propios).
Con un Chromium propio: `CHROMIUM=/ruta/a/chrome npm run prueba`.

## Archivos

| Archivo | Para qué |
|---|---|
| `manifest.json` | Manifest V3, el mismo para Chrome y Firefox (incluye `gecko_android`). |
| `main.js` | Corre en la página: pistas de Vidstack y pista en español del video. |
| `content.js` / `content.css` | Encuentra el subtítulo y escribe el español; capa propia para subtítulos nativos. |
| `background.js` | Traducción en lotes con caché. |
| `arreglos.js` | Correcciones de la traducción (también modismos en francés). |
| `quemados.js` | Subtítulos quemados: detecta el texto en el video y pinta el español. |
| `ocr.js` / `offscreen.html` / `offscreen.js` / `lib/` | Lector OCR (Tesseract.js 7, Apache 2.0). |
| `popup.html` / `popup.css` / `popup.js` | Menú de ajustes. |
| `pruebas/` | Pruebas automáticas y grabación de la demostración. |

## Licencia

[MIT](LICENSE).

<!-- instalador -->
## Instalación en una PC nueva (sin Claude ni nada previo)

1. Descarga el repositorio (`Code` → `Download ZIP`, descomprime) o clónalo con `git clone`.
2. Haz doble clic en **`Instalar.bat`**.
3. Espera a que termine: prepara el entorno (Python/Node y librerías si hacen falta) y deja el proyecto listo para usarse.

Si algo falla, el instalador copia solo un **diagnóstico** al portapapeles (versión, sistema y registro de la instalación, sin datos personales). Pégalo en el chat para que te ayuden. El registro completo queda en `instalacion.log`.

Requisitos: Windows 10/11 con internet. Todo lo demás lo instala el propio `Instalar.bat` (usa `winget`).

<!-- readme-completo -->

## Requisitos

- Windows 10 u 11 con conexión a internet (para la primera instalación).
- Chrome, Edge, Brave u Opera (o Firefox) para cargar la extensión.

## Cómo funciona (diagrama)

```mermaid
flowchart LR
  A[Reproductor] --> B[content.js detecta subtitulos]
  B --> C[background.js traduce]
  C --> D[Subtitulo en espanol]
  E[offscreen.js OCR] --> B
```

## Solución de problemas

- Si `Instalar.bat` falla, pega en el chat el diagnóstico que quedó en el portapapeles (o abre `instalacion.log`).
- Vuelve a ejecutar `Instalar.bat`: es seguro repetirlo, no duplica nada.
- Si no aparece el español, revisa que el sitio esté en la lista de reproductores reconocidos.

## Diagnóstico

El instalador guarda un registro en `instalacion.log` (versión de Windows, pasos y errores) y, si algo falla, lo copia al portapapeles listo para pegar. No incluye contraseñas ni datos personales.
