# Apps de entreno

Dos apps instalables en el móvil (PWA), una por persona, para llevar la tabla de entrenamiento:
qué toca cada día, cuántos kilos propone la app y qué se hizo de verdad (kilos, repeticiones y RIR),
además del peso y las medidas corporales.

| Carpeta o archivo | Qué es |
|---|---|
| `andrea/`, `pablo/` | La página, el manifiesto, los iconos y el service worker de cada app |
| `planes/` | La tabla de cada persona: semanas, días, ejercicios, motivos y estudios |
| `motor.js` | Las reglas, sin interfaz: propuesta de kilos, progresión, semanas, volumen por músculo, marcas y copias |
| `graficos.js`, `app.js`, `vistas-*.js`, `app.css` | La interfaz, común a las dos apps |
| `temas.js`, `tema-disciplina.css`, `tema-pastel.css`, `tema-winter.css` | Los estilos: colores, fotos y créditos de cada uno, y su hoja de estilos |
| `img/` | Las fotos de cada estilo, con sus autores y licencias en `img/CREDITOS.md` |
| `index.html` | Portada con el enlace a cada app |
| `tests/` | Pruebas del motor, de los planes, de los gráficos, de la publicación y de uso en formato móvil |

Los datos de cada persona se guardan solo en su móvil (`localStorage`) y salen de él con «Exportar copia».
En este repositorio no hay datos personales, y una prueba lo comprueba.

## Para cambiar algo

1. Edita los archivos.
2. Sella la versión: `node entreno/tests/sellar.js`. Sin este paso los móviles que ya tienen la app no reciben el cambio.
3. Pasa las pruebas:
   - `node --test entreno/tests/*.test.js`
   - `node --test entreno/tests/e2e/e2e.test.js` (necesita Playwright con Chromium)

Las tipografías (Archivo, Barlow, Barlow Condensed, Cormorant Garamond, DM Serif Display, Nunito y Saira) van incluidas en `fonts/` con su licencia; las apps no piden nada a otros servidores.

## Estilos

Cada plan dice en `estilos` cuáles ofrece su app, y el primero es el que trae puesto: la de Andrea abre en «Disciplina», un tablero de fotos oscuras a sangre, y la de Pablo en «Winter arc», alta montaña en azules.
La de Andrea ofrece además «Pastel», y las dos «Clásico», el aspecto de la primera versión. Se cambia en «Más», dentro de «Aspecto».

- `temas.js` da a cada estilo su nombre, su tema de salida (claro u oscuro), sus colores de acento, sus fotos y los créditos.
- `tema-<estilo>.css` solo toca lo que cambia respecto a `app.css`, siempre bajo `:root[data-estilo="<estilo>"]`.
- Las fotos van por tipo de día (`grupo` en el plan), más `portada`, `plan`, `fin` (entreno guardado y Progreso) y `libre` (entreno por libre y Cuerpo). Un día sin foto propia usa la de portada.
- La portada puede llevar algo más, todo opcional en `temas.js`: `collage` (varias fotos en dos columnas en vez de una), `rotulos` (una frase suelta sobre alguna), `neon` (un cartel luminoso sobre la última) y `marca` (un dibujo encima del nombre del estilo).
- Para cambiar una foto: sustituye el archivo (JPEG de menos de 160 KB), pon su crédito en `temas.js` y en `img/CREDITOS.md`, y añade el archivo a la lista del `sw.js` de la app si es nuevo. Las pruebas comprueban las tres cosas. Solo fotos con una licencia que permita publicarlas, sin marcas comerciales a la vista y sin nadie reconocible.
- La lista de días no puede ser una columna flexible si sus tarjetas llevan la foto de fondo: Safari de iOS 16 y 17 deja fuera el texto y el botón (WebKit, error 272435).
- `<perfil>/arranque/` guarda la pantalla de arranque de cada modelo de iPhone. iOS la lee solo al añadir la app a la pantalla de inicio, igual que el icono, y la descarta si no mide lo exacto. Si sale un modelo con otra pantalla, añade la suya y su línea en `<perfil>/index.html`.

## Nombres y descansos

- **Durante un entreno**, tocando el nombre o el descanso de un ejercicio. El cambio vale para todos los días, y el historial, las marcas y los gráficos siguen con él. Si el nombre nuevo ya es de otro ejercicio, la app avisa antes de juntarlos.
- **En «Plan», con «Editar día»**, el nombre se cambia solo en ese hueco del día. Si es un nombre que la app no conoce, pregunta si es el mismo ejercicio con otro nombre (y lleva consigo el historial) u otro distinto (y empieza de cero). El descanso es del ejercicio, así que cambia en todos los días.

En los datos guardados, `alias` lleva del nombre del plan al que le ha puesto la persona y `descansos` guarda los segundos de cada ejercicio; los dos se buscan por `clave` (el nombre sin mayúsculas ni acentos).
El plan no se toca: el nombre puesto se aplica al enseñarlo. Los días editados (`edits`) guardan ya los nombres definitivos y no pasan por `alias`.
Al importar una copia manda lo cambiado en ese móvil y la copia rellena lo que falte; antes de juntar, los dos lados se pasan a los mismos nombres.

