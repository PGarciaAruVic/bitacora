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

Las tipografías (Barlow y Barlow Condensed) van incluidas en `fonts/` con su licencia; las apps no piden nada a otros servidores.
