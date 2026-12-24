# Próximo Kyu

App para aprender karate Shito-ryu y preparar los exámenes de cinturón, de blanco a 1.er dan. Funciona en el móvil, sin cuenta y sin conexión.

**Abrir e instalar:** https://pgarciaaruvic.github.io/bitacora/kyu/

## Instalarla

| Móvil | Pasos |
|---|---|
| iPhone | Abre el enlace en Safari. Toca los tres puntos y «Compartir» (o «Compartir» abajo, si no está actualizado). Elige «Añadir a pantalla de inicio». |
| Android | Abre el enlace en Chrome y toca «Instalar la app», o los tres puntos y «Instalar aplicación». |

En el iPhone, instálala antes de contestar el cuestionario: la app instalada guarda sus datos aparte de Safari. Si ya has empezado, guarda una copia en Más, Ajustes y recupérala en la app instalada con «Ya tengo una copia».

## Qué hay en esta carpeta

| Ruta | Qué es |
|---|---|
| `index.html` | La app entera. Lo escribe `fuente/web.py`; no se cambia a mano. |
| `sw.js`, `manifest.webmanifest`, `icono-*.png` | Lo que la hace instalable y le permite abrir sin conexión |
| `pose/` | Detección de postura (MediaPipe, de Google). Se descarga solo si se usa. |
| `capturas/`, `compartir.jpg` | Imágenes para la ventana de instalación y para compartir el enlace |
| `fuente/` | El código por partes, los programas que lo juntan y las notas de los katas |

## Cambiarla

1. Cambia lo que haga falta en `fuente/src/`.
2. Ejecuta `python3 fuente/web.py`. Vuelve a escribir `index.html`, `manifest.webmanifest`, `sw.js` y `LICENCIAS.txt`.
3. Sube los cambios. Los móviles que la tengan instalada descargan la versión nueva solos y avisan en «Hoy».

`fuente/imagenes.py` rehace los iconos, las capturas y la imagen para compartir (necesita Playwright). Si cambia algún archivo de `pose/`, sube el número de `kyu-pose-1` en `fuente/web/sw.js` y en `fuente/src/web.js`.

## Datos

Lo que se apunta, las fotos y los vídeos se quedan en el móvil. La página no puede conectarse a ningún servidor que no sea este, salvo el reproductor de YouTube cuando se toca un vídeo. No usa Firebase ni nada de Bitácora.

## Estado

Versión de prueba. Ningún instructor ha revisado los textos ni los dibujos. Falta poner los datos de quien la ofrece en «Legal y privacidad» antes de abrirla al público.

## Uso

Código, textos y dibujos con todos los derechos reservados. Licencias de terceros en `LICENCIAS.txt`.
