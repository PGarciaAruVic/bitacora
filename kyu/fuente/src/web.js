/* ================= FUERA DE CLAUDE: INSTALAR, SIN CONEXIÓN Y VÍDEOS DENTRO =================
   Todo esto se apaga solo dentro de claude.ai: allí no hay manifiesto ni service worker. */
const WEB = !window.claude && /^https?:$/.test(location.protocol) && !!document.querySelector('link[rel="manifest"]');
const UA = navigator.userAgent, IOS = /iPhone|iPad|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1), DROID = /Android/.test(UA);
const ENRED = /Instagram|FBAN|FBAV|FB_IAB|TikTok|musical_ly|BytedanceWebview/i.test(UA); // dentro de una red social no se instala y lo apuntado se pierde
const puesta = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const MOVIL = WEB && (IOS || DROID);
let pideInst = null, hayNueva = false, guardaFija = 0;
/* El gesto de volver del móvil hace lo mismo que la flecha: cada pantalla es una entrada del historial que recuerda la de antes (ant). */
const TRANSITO = ['alta', 'sim', 'listo', 'arma', 'foto']; // pantallas que no se pueden recuperar solas
let mudo = null;
const clave = () => `${ruta}|${JSON.stringify(arg ?? null)}${ruta === 'alta' ? '|' + q : ''}`;
function anota() {
  if (!WEB || mudo) return;
  const h = history.state, c = clave(), url = location.pathname + '#' + (RAIZ.includes(ruta) || SUELTAS.includes(ruta) ? ruta : ''), alta = ruta === 'alta';
  const pon = (como, ant, k) => { try { history[como]({ r: ruta, a: arg, p: pila, q, c, ant, k }, '', url); } catch (e) { /* sin historial */ } };
  if (!h?.c) return pon('replaceState', null, alta ? 1 : 0);
  if (h.c === c) return;
  if (h.ant === c) { mudo = () => {}; return history.back(); }
  const sale = h.r === 'alta' && !alta && ruta !== 'legal';
  if (sale && h.k > 1) { mudo = () => pon('replaceState', history.state?.ant ?? null, 0); return history.go(1 - h.k); } // al crear el plan, las preguntas ya no están detrás
  if (sale || ['arma', 'listo', 'adapta'].includes(h.r) || (h.r === 'ses' && !S.sal) || (h.r === 'sim' && !sim)) return pon('replaceState', h.ant, alta ? 1 : 0);
  pon('pushState', h.c, alta ? (h.r === 'alta' ? h.k + 1 : 1) : 0);
}
function atras(d) {
  if (mudo) { const f = mudo; mudo = null; return f(); }
  if (!d?.r) return;
  const y = pila[pila.length - 1]; limpiaRuta(); if (ruta === 'arma') cb = null;
  if ((d.r === 'alta' && S.p && !Q) || (d.r === 'sim' && !sim) || (d.r === 'ses' && !S.sal) || d.r === 'listo') { ruta = 'hoy'; arg = null; pila = []; history.replaceState({ ...d, r: ruta, a: arg, p: pila, c: clave(), k: 0 }, ''); }
  else { ruta = d.r; arg = d.a; pila = d.p || []; q = d.q || 0; if (ruta === 'ses') ponBloque(); }
  render(true); if (y && y[0] === ruta) scrollTo(0, y[2] || 0);
}
const POSE = ['vision_bundle.mjs', 'vision_wasm_internal.js', 'vision_wasm_internal.wasm', 'modelo.bin'].map((f) => 'pose/' + f), CPOSE = 'kyu-pose-1';
const pasosI = (L) => `<ol class="num2">${L.map((t) => `<li>${t}</li>`).join('')}</ol>`;
const PINST = {
  ios: ['Abre esta página en Safari.', 'Toca los tres puntos, junto a la dirección, y luego «Compartir». En un iPhone sin actualizar, «Compartir» está directamente abajo.', 'Baja y elige «Añadir a pantalla de inicio». Si aparece «Abrir como app web», déjalo activado.', 'Entra siempre por el icono nuevo.'],
  droid: ['Abre esta página en Chrome.', 'Toca los tres puntos de arriba y elige «Instalar aplicación» o «Añadir a pantalla de inicio».', 'Entra siempre por el icono nuevo.'],
};
const WEBAPP = 'https://pgarciaaruvic.github.io/bitacora/kyu/';
function instala(donde) { // cómo ponerla en la pantalla de inicio
  const antes = donde === 'alta';
  if (window.claude && donde !== 'hoy') return `<section class="caja"><h2>Instálala en el móvil</h2><p>Esta es la versión que se abre dentro de Claude. La que se instala y funciona sin conexión está en su propia página y guarda los datos aparte.</p>${enlace(WEBAPP, 'Abrir la versión instalable', 'b w')}</section>`;
  if (!WEB || puesta()) return '';
  if (ENRED) return `<section class="caja"><h2>Ábrela en ${IOS ? 'Safari' : 'Chrome'}</h2><p>Estás dentro de otra app y aquí no se guarda bien lo que apuntes. Toca los tres puntos de arriba y elige abrir en el navegador, o copia el enlace y pégalo en ${IOS ? 'Safari' : 'Chrome'}.</p>${btn('copiaE', 'Copiar el enlace', 'w')}</section>`;
  const t = antes ? 'Instálala antes de empezar' : 'Instálala en este dispositivo', av = IOS ? `<p>La app instalada guarda sus datos aparte de Safari.${antes ? '' : ' Si ya has empezado aquí, guarda una copia en Ajustes y recupérala en la app instalada.'}</p>` : '';
  if (pideInst) return `<section class="caja"><h2>${t}</h2><p>Se abre a pantalla completa y funciona sin conexión.</p>${btn('instala', 'Instalar la app', antes && !MOVIL ? 'w' : 'p w')}</section>`;
  return IOS || DROID ? `<section class="caja"><h2>${t}</h2>${pasosI(IOS && !/CriOS|FxiOS|EdgiOS|OPT\//.test(UA) ? PINST.ios.slice(1) : PINST[IOS ? 'ios' : 'droid'])}${av}</section>` : '';
}
const qr = () => (WEB && !MOVIL && !puesta() ? '<section class="caja qr"><img src="./qr.svg" width="132" height="132" alt="Código QR con la dirección de la app"><div><h2>Ábrela en el móvil</h2><p>Apunta al código con la cámara.</p></div></section>' : '');
const nueva = () => (hayNueva ? `<section class="caja"><h2>Hay una versión nueva</h2><p>Tus datos no se tocan.</p>${btn('recarga', 'Actualizar', 'p w')}</section>` : '');
const video = (id, t, c = '') => (WEB ? `<div class="yt">${btn('yt', `<span aria-hidden="true">▶\uFE0E</span> ${t}${c ? ', ' + c : ''}`, 'p w', id)}</div>` : enlace(yt(id), t + (c ? ', ' + c : ''), 'b p w'));
const sinRed = () => (!WEB ? '' : `<section class="c"><h2>Sin conexión</h2><p>La app funciona sin internet, salvo los vídeos. La corrección de postura baja 20 MB la primera vez que la usas; si quieres, bájala ahora.</p>${btn('poseBaja', 'Bajar la corrección de postura', 'w', '', 'id="pb"')}</section>`);
const miraPose = async () => { const b = $('#pb'); if (!b || !('caches' in window)) return; try { const c = await caches.open(CPOSE), L = await Promise.all(POSE.map((u) => c.match(u))); if (L.every(Boolean)) { b.textContent = 'Corrección de postura lista'; b.disabled = true; } } catch (e) { /* sin caché */ } };
const AVISOS = ['Esta app no la ha hecho ni revisado un profesional sanitario. El plan lo calcula un programa con tus respuestas.', 'El karate exige rodillas, cadera, espalda y equilibrio. Si tienes una lesión o una enfermedad, estás embarazada o llevas tiempo sin moverte, habla antes con tu médico.', 'Deja sitio alrededor, empieza bajo y despacio y ten una pared cerca al practicar patadas. Con compañero, sin contacto y con control.', 'Para si te duele, te mareas o te falta el aire. Si notas dolor en el pecho o no se te pasa, llama al 112.'];
V.legal = () => volver() + `<h1 tabindex="-1">Legal y privacidad</h1>
  <section class="c"><h2>Aviso de salud</h2>${puntos(AVISOS)}</section>
  <section class="c"><h2>Tus datos</h2><p>Lo que apuntas, tus fotos y tus vídeos se quedan en este dispositivo. La app no pide cuenta, no lleva publicidad ni medición y no envía nada. ${WEB ? 'Las fotos y los vídeos que subes para corregir tu postura se analizan aquí mismo.' : ''}</p>${WEB ? '<p>Al cargarla desde internet, GitHub, que la aloja, recibe tu dirección IP, como con cualquier web. Los vídeos de YouTube se cargan solo cuando los tocas y entonces valen las normas de YouTube.</p><p>No usa cookies. Lo guardado en tu navegador sirve solo para que la app funcione. Puedes reclamar ante la Agencia Española de Protección de Datos.</p>' : ''}<p>Para borrarlo todo, entra en Ajustes y toca «Borrar todo». Nadie más puede verlo ni recuperarlo.</p></section>
  <section class="c"><h2>Quién la ofrece</h2><p>Versión de prueba gratuita, sin abrir al público. Aquí irán el nombre, el NIF, el domicilio y el correo de quien la ofrece.</p></section>
  <section class="c"><h2>Qué es y qué no es</h2><p>Un apoyo para practicar karate Shito-ryu en casa, para mayores de 18 años. No sustituye a un sensei ni da grados: el cinturón lo concede tu club o el tribunal de la Federación. Ningún instructor ha revisado todavía sus textos y dibujos.</p></section>
  <section class="c"><h2>Uso</h2><p>Puedes usarla para ti, en tus dispositivos. No se puede revender ni publicar como propia.</p></section>
  <section class="c"><h2>De otros</h2><p>Letras Dela Gothic One y Zen Kaku Gothic New, con licencia SIL Open Font 1.1. Detección de postura MediaPipe, de Google, con licencia Apache 2.0. Los vídeos son de sus autores, no tienen relación con esta app y pueden llevar anuncios de YouTube.</p>${WEB ? enlace('./LICENCIAS.txt', 'Leer las licencias') : ''}</section>`;
Object.assign(A, {
  async instala() { const e = pideInst; if (!e) return; pideInst = null; e.prompt(); try { await e.userChoice; } catch (x) { /* cerrado */ } render(); },
  recarga() { location.reload(); },
  copiaE() { const u = location.origin + location.pathname; (navigator.clipboard?.writeText(u) ?? Promise.reject()).then(() => aviso('Enlace copiado'), () => aviso(u)); },
  yt(x, b) {
    if (!navigator.onLine) return aviso('Los vídeos necesitan conexión'); calla(); if (jugada?.seguido) jugada.para();
    b.parentNode.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${x}?autoplay=1&playsinline=1&rel=0&hl=es" title="Vídeo: ${esc(b.textContent.replace(/^\S+ /, ''))}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>${enlace(yt(x), 'Abrirlo en YouTube')}`;
  },
  async poseBaja(_, b) { b.disabled = true; b.textContent = 'Bajando…'; try { const c = await caches.open(CPOSE); for (const u of POSE) if (!(await c.match(u))) await c.add(u); b.textContent = 'Corrección de postura lista'; } catch (e) { b.disabled = false; b.textContent = 'No se ha podido bajar. Probar otra vez'; } },
});
// el iPhone puede cerrar la app al cambiar a otra: las respuestas a medias se guardan y se recuperan
const CALTA = CLAVE + '-alta';
const retoma = () => { try { const d = JSON.parse(localStorage.getItem(CALTA)); if (d?.Q && d.q > 0 && d.q < PREG.length && Date.now() - d.t < 864e5) { Q = { ...nuevaQ(), ...d.Q }; if (Q.ini < hoy()) Q.ini = hoy(); q = d.q; render(); } } catch (e) { Q = null; q = 0; render(); } };
if (WEB) {
  document.addEventListener('visibilitychange', () => { if (!document.hidden) return; try { if (ruta === 'alta' && q && !S.p) localStorage.setItem(CALTA, JSON.stringify({ Q, q, t: Date.now() })); else localStorage.removeItem(CALTA); } catch (e) { /* sin sitio */ } });
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); pideInst = e; if ((ruta === 'alta' && !q && !$('#ok')?.checked) || ruta === 'hoy' || ruta === 'ajustes') render(); });
  addEventListener('appinstalled', () => { pideInst = null; aviso('Instalada. Ábrela desde su icono'); });
  if ('serviceWorker' in navigator) {
    const mio = new URL('./sw.js', location.href).href, propio = () => navigator.serviceWorker.controller?.scriptURL === mio; let habia = propio(), vista = Date.now(); // en este dominio hay otras apps con su propio service worker
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (habia && propio()) { hayNueva = true; if (ruta === 'hoy') render(); else aviso('Hay una versión nueva: la tienes en Hoy'); } habia = propio(); });
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then((r) => document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - vista > 36e5) { vista = Date.now(); r.update().catch(() => {}); } }), () => {});
  }
}

HOT?.ready ? HOT.ready(arranca) : arranca(HOT?.data); // lo último: cuando ya está todo definido
