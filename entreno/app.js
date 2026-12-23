/* Apps de entreno · núcleo de la interfaz: estado, guardado, rutas, diálogos, avisos y temporizador de descanso.
   Las pantallas están en vistas-entreno.js y vistas-resto.js. Los datos viven solo en este dispositivo (localStorage). */
(function () {
  "use strict";
  const M = window.Motor, G = window.Graficos, PLAN = window.PLAN, TEMAS = window.TEMAS;
  const CLAVE = "entreno:" + PLAN.perfil + ":v1";
  const App = (window.App = { M, G, PLAN, CLAVE, vistas: {}, acciones: {}, entradas: {}, envios: {}, ui: {} });

  /* ---------- utilidades ---------- */
  const esc = G.esc;
  const $ = (sel, el) => (el || document).querySelector(sel);
  const $$ = (sel, el) => Array.from((el || document).querySelectorAll(sel));
  const dos = (x) => String(x).padStart(2, "0");
  const hoy = () => { const d = new Date(); return d.getFullYear() + "-" + dos(d.getMonth() + 1) + "-" + dos(d.getDate()); };
  const uid = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const n = M.fmtKg;
  const plural = (c, uno, varios) => n(c) + " " + (c === 1 ? uno : varios);
  const enLista = (a) => (a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " y " + a[a.length - 1]);
  const mayus = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  /* texto de un campo → número (o "" si está vacío o no vale) */
  function leer(txt, entero) {
    const t = String(txt == null ? "" : txt).trim().replace(",", ".");
    if (t === "") return "";
    const v = parseFloat(t);
    if (!isFinite(v) || v < 0) return "";
    return entero ? Math.round(v) : Math.round(v * 100) / 100;
  }
  const fechaUTC = (f) => { const p = String(f || "").split("-").map(Number); return new Date(Date.UTC(p[0] || 1970, (p[1] || 1) - 1, p[2] || 1)); };
  const FMT = {
    corta: new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short", timeZone: "UTC" }),
    cortaA: new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }),
    dia: new Intl.DateTimeFormat("es-ES", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }),
    larga: new Intl.DateTimeFormat("es-ES", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }),
    mes: new Intl.DateTimeFormat("es-ES", { month: "short", timeZone: "UTC" })
  };
  const limpia = (t) => t.replace(/\./g, "");
  function fecha(f, estilo) {
    if (!f) return "";
    const d = fechaUTC(f), otroAnio = String(f).slice(0, 4) !== hoy().slice(0, 4);
    if (estilo === "larga") return FMT.larga.format(d).replace(",", "") + (otroAnio ? " de " + String(f).slice(0, 4) : "");
    if (estilo === "dia") return limpia(FMT.dia.format(d)).replace(",", "");
    if (estilo === "mes") return limpia(FMT.mes.format(d));
    return limpia((otroAnio ? FMT.cortaA : FMT.corta).format(d));
  }
  const hace = (dias) => (dias <= 0 ? "hoy" : dias === 1 ? "ayer" : "hace " + dias + " días");
  const diaNum = (f) => Math.round(fechaUTC(f).getTime() / 86400000);

  const svg = (d) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>";
  const I = {
    izq: svg('<path d="M15 5l-7 7 7 7"/>'), der: svg('<path d="M9 5l7 7-7 7"/>'), ok: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    mas: svg('<path d="M12 5v14M5 12h14"/>'), menos: svg('<path d="M5 12h14"/>'), puntos: svg('<g fill="currentColor" stroke="none"><circle cx="5" cy="12" r="2.1"/><circle cx="12" cy="12" r="2.1"/><circle cx="19" cy="12" r="2.1"/></g>'),
    arriba: svg('<path d="M12 19V5M6 11l6-6 6 6"/>'), abajo: svg('<path d="M12 5v14M6 13l6 6 6-6"/>'), quitar: svg('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'),
    nota: svg('<path d="M5 4h14v12l-4 4H5z"/><path d="M9 9h6M9 13h4"/>'), cambiar: svg('<path d="M4 8h13l-3-3M20 16H7l3 3"/>'), historial: svg('<path d="M4 19V5M4 19h16M8 15l3-4 3 2 4-6"/>'),
    saltar: svg('<path d="M6 6l12 12M18 6L6 18"/>'), corazon: svg('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>'), lapiz: svg('<path d="M4 20l1-4.5L16.5 4l3.5 3.5L8.5 19z"/><path d="M14 6.5l3.5 3.5"/>'),
    tHoy: svg('<path d="M2 12h20"/><rect x="5" y="6" width="3" height="12" rx="1"/><rect x="16" y="6" width="3" height="12" rx="1"/><path d="M9.5 9v6M14.5 9v6"/>'),
    tPlan: svg('<rect x="4" y="4" width="16" height="16" rx="1.5"/><path d="M4 9.5h16M9.5 9.5V20M14.5 9.5V20M4 14.7h16"/>'),
    tProg: svg('<path d="M4 20V4M4 20h16"/><path d="M7.5 15.5l3.5-4.5 3 2.5 4.5-7"/>'),
    tCuerpo: svg('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 9a5.6 5.6 0 0 1 8 0"/><path d="M12 9l1.6 2.6"/>'),
    tMas: svg('<path d="M4 7h10M18 7h2M4 12h3M11 12h9M4 17h12M20 17h0"/><circle cx="16" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="18" cy="17" r="2"/>')
  };

  /* ---------- estado y guardado ---------- */
  let S, tGuardar = null, pendiente = false;
  function cargar() {
    try {
      const crudo = localStorage.getItem(CLAVE);
      if (crudo) return M.normalizar(JSON.parse(crudo), PLAN);
    } catch (e) { /* datos ilegibles: se empieza de cero sin tocar lo guardado hasta el primer cambio */ }
    return null;
  }
  /* «Deshacer» devuelve los datos a como estaban antes del cambio: si después se apunta algo más, se retira para no llevárselo por delante */
  const olvidaDeshacer = () => { if (deshacible) quitarAviso(); };
  function guardar() { olvidaDeshacer(); return escribir(); }
  function escribir() {
    clearTimeout(tGuardar);
    pendiente = false;
    try { localStorage.setItem(CLAVE, JSON.stringify(S)); return true; }
    catch (e) { aviso("No se ha podido guardar en este móvil. Exporta una copia desde «Más» para no perder nada."); return false; }
  }
  function guardarLuego() { olvidaDeshacer(); pendiente = true; clearTimeout(tGuardar); tGuardar = setTimeout(escribir, 400); }
  const asentar = () => { if (pendiente) escribir(); };
  const aj = () => S.ajustes;
  const ajuste = (k, def) => (aj()[k] === undefined ? def : aj()[k]);

  /* ---------- aspecto ---------- */
  const oscuroSistema = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : { matches: false };
  /* estilos que ofrece esta app; el primero es el que trae puesto */
  const estilos = () => (PLAN.estilos || []).filter((e) => TEMAS[e]).concat(TEMAS.clasico && (PLAN.estilos || []).indexOf("clasico") < 0 ? ["clasico"] : []);
  function estilo() { const e = ajuste("estilo", ""), l = estilos(); return l.indexOf(e) >= 0 ? e : l[0]; }
  const temaEstilo = () => TEMAS[estilo()];
  /* claro, oscuro o automático: lo que se haya elegido o, si no, lo que pide el estilo */
  const temaElegido = () => ajuste("tema", temaEstilo().tema || "auto");
  /* cada estilo recuerda su color; en el clásico vale también el que se eligió antes de que hubiera estilos */
  function acento() {
    const e = estilo(), ids = temaEstilo().acentos.map((a) => a[0]), v = (ajuste("acentos", {}) || {})[e] || (e === "clasico" ? ajuste("acento", PLAN.acento) : "");
    return ids.indexOf(v) >= 0 ? v : ids[0];
  }
  /* foto del estilo para la portada, el final o un tipo de día; "" si el estilo no lleva fotos */
  function foto(k) { const f = temaEstilo().fotos || null; return f && (f[k] || f.portada) ? "../img/" + (f[k] || f.portada) : ""; }
  function aplicarAspecto() {
    const t = temaElegido(), tema = t === "auto" ? (oscuroSistema.matches ? "oscuro" : "claro") : t, raiz = document.documentElement;
    raiz.dataset.estilo = estilo();
    raiz.dataset.tema = tema;
    raiz.dataset.acento = acento();
    const m = $('meta[name="theme-color"]'), fondo = getComputedStyle(raiz).getPropertyValue("--pagina").trim();
    if (m && fondo) m.content = fondo;
  }
  if (oscuroSistema.addEventListener) oscuroSistema.addEventListener("change", () => { if (S) aplicarAspecto(); });

  /* ---------- rutas ---------- */
  const TABS = [["hoy", "Hoy", I.tHoy], ["plan", "Plan", I.tPlan], ["progreso", "Progreso", I.tProg], ["cuerpo", "Cuerpo", I.tCuerpo], ["mas", "Más", I.tMas]];
  let rutaAnterior = "", rutaActual = "";
  function ruta() {
    const p = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean).map((x) => { try { return decodeURIComponent(x); } catch (e) { return x; } });
    return { n: p[0] && App.vistas[p[0]] ? p[0] : "hoy", a: p.slice(1) };
  }
  function ir(h) { if (location.hash === h) pintar(); else location.hash = h; }
  /* borra los entrenos empezados en los que no se llegó a apuntar nada */
  function limpiarBorradores(salvo) {
    const antes = S.sesiones.length;
    S.sesiones = S.sesiones.filter((s) => s.fin || s.id === salvo || App.tieneAlgo(s));
    if (S.sesiones.length !== antes) escribir();
  }
  /* quieto: se repinta la misma pantalla sin mover el scroll ni el foco de sitio */
  function pintar(o) {
    const r = ruta(), v = App.vistas[r.n], el = $("#vista"), quieto = !!(o && o.quieto);
    if (TABS.some((t) => t[0] === r.n)) limpiarBorradores(null);
    const foco = quieto && document.activeElement ? document.activeElement.getAttribute("data-f") : null;
    const html = v.pinta.apply(null, r.a);
    if (html == null) { location.replace("#/hoy"); return; }
    el.innerHTML = html;
    const tabs = v.tabs !== false;
    el.classList.toggle("sin-tabs", !tabs);
    $(".tabs").hidden = !tabs;
    $$(".tabs a").forEach((a) => { if (a.dataset.t === (v.tab || r.n)) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    if (r.n !== "s") App.finDescanso(true);
    el.classList.toggle("con-reloj", !$("#descanso").hidden);
    if (v.lista) v.lista.apply(null, [el].concat(r.a));
    App.pantalla(r.n === "s" && v.despierta && v.despierta.apply(null, r.a));
    const t = $("h1", el);
    document.title = (t ? t.textContent + " · " : "") + "Entreno de " + PLAN.nombre;
    if (foco) { const f = $('[data-f="' + foco + '"]', el); if (f) f.focus({ preventScroll: true }); }
    if (!quieto) {
      window.scrollTo(0, 0);
      if (t && rutaActual) { t.tabIndex = -1; t.focus({ preventScroll: true }); }
    }
  }
  window.addEventListener("hashchange", () => {
    asentar();
    App.cerrarDialogo();
    App.ui.pregunta = null;
    if (rutaAviso != null && rutaAviso !== location.hash) quitarAviso();
    rutaAnterior = rutaActual;
    rutaActual = location.hash;
    pintar();
  });
  /* enlace «Volver»: a la pantalla de la que se viene si es una de las válidas, o a la de por defecto */
  function volver(porDefecto, validas) {
    const ant = rutaAnterior || "";
    const h = ant && ant !== location.hash && (validas || []).some((p) => ant.indexOf(p) === 0) ? ant : porDefecto;
    return '<a class="volver" href="' + esc(h) + '" aria-label="Volver">' + I.izq + "Volver</a>";
  }

  /* ---------- eventos delegados ---------- */
  document.addEventListener("click", (ev) => {
    const el = ev.target.closest ? ev.target.closest("[data-a]") : null;
    if (!el || el.disabled) return;
    const f = App.acciones[el.dataset.a];
    if (!f) return;
    if (el.tagName !== "A" && el.type !== "radio" && el.type !== "checkbox") ev.preventDefault();
    f(el, ev);
  });
  const alEntrar = (tipo) => (ev) => {
    const el = ev.target.closest ? ev.target.closest("[data-i]") : null;
    if (!el) return;
    const f = App.entradas[el.dataset.i];
    if (f) f(el, tipo === "change");
    if (tipo === "change") asentar();
  };
  document.addEventListener("input", alEntrar("input"));
  document.addEventListener("change", alEntrar("change"));
  document.addEventListener("submit", (ev) => {
    const f = ev.target.dataset ? App.envios[ev.target.dataset.envio] : null;
    if (!f) return;
    ev.preventDefault();
    f(ev.target, new FormData(ev.target));
  });
  window.addEventListener("pagehide", asentar);
  document.addEventListener("visibilitychange", () => { if (document.hidden) asentar(); else App.pantalla(App.ui.despierta); });
  window.addEventListener("storage", (ev) => {
    if (ev.key !== CLAVE || !ev.newValue) return;
    try { S = App.S = M.normalizar(JSON.parse(ev.newValue), PLAN); olvidaDeshacer(); aplicarAspecto(); pintar({ quieto: true }); } catch (e) { /* se queda con lo que hay en pantalla */ }
  });

  /* ---------- diálogo (hoja inferior) ---------- */
  function dialogo(html) {
    const d = $("#dlg");
    d.innerHTML = html;
    if (!d.open) d.showModal();
    const f = $("[autofocus]:not([disabled])", d);
    if (f) { f.focus(); if (f.select) f.select(); }
  }
  function cerrarDialogo() { const d = $("#dlg"); if (d && d.open) d.close(); }
  App.acciones.cerrarDlg = cerrarDialogo;
  /* pregunta de sí o no para lo que no se puede deshacer */
  function confirmar(titulo, texto, boton, alAceptar) {
    App.ui.alConfirmar = alAceptar;
    dialogo('<div class="dlg-c"><h2>' + esc(titulo) + "</h2><p>" + esc(texto) + '</p><div class="botones"><button class="btn acero" data-a="confirmado">' + esc(boton) + '</button><button class="btn" data-a="cerrarDlg" autofocus>Cancelar</button></div></div>');
  }
  App.acciones.confirmado = () => { const f = App.ui.alConfirmar; App.ui.alConfirmar = null; cerrarDialogo(); if (f) f(); };

  /* ---------- avisos con «Deshacer» ---------- */
  let tAviso = null, alDeshacer = null, deshacible = false, rutaAviso = "";
  function quitarAviso() { clearTimeout(tAviso); alDeshacer = null; deshacible = false; const el = $("#aviso"); if (el) el.hidden = true; }
  /* aviso breve abajo. accion: una función (botón «Deshacer») o { rotulo, hacer, ms } para otro botón */
  function aviso(texto, accion) {
    const el = $("#aviso");
    if (!el) return;
    const a = typeof accion === "function" ? { rotulo: "Deshacer", hacer: accion } : accion || null;
    rutaAviso = a && a.fijo ? null : location.hash;
    el.textContent = "";
    const sp = document.createElement("span");
    sp.textContent = texto;
    el.appendChild(sp);
    alDeshacer = a ? a.hacer : null;
    deshacible = typeof accion === "function";
    if (a) { const b = document.createElement("button"); b.type = "button"; b.dataset.a = "deshacer"; b.textContent = a.rotulo; el.appendChild(b); }
    el.hidden = false;
    clearTimeout(tAviso);
    tAviso = setTimeout(quitarAviso, (a && a.ms) || (a ? 7000 : 3500));
  }
  App.acciones.quitarAviso = quitarAviso;
  App.acciones.deshacer = () => { const f = alDeshacer; quitarAviso(); if (f) f(); };
  /* hace el cambio y deja unos segundos para arrepentirse */
  function conDeshacer(texto, cambio) {
    const antes = JSON.stringify(S);
    cambio();
    guardar();
    pintar({ quieto: true });
    aviso(texto, () => { S = App.S = M.normalizar(JSON.parse(antes), PLAN); guardar(); pintar({ quieto: true }); });
  }

  /* ---------- temporizador de descanso ---------- */
  const reloj = { fin: 0, total: 0, t: null };
  const mmss = (seg) => Math.floor(seg / 60) + ":" + dos(seg % 60);
  function pintarReloj() {
    const el = $("#descanso"), q = Math.ceil((reloj.fin - Date.now()) / 1000);
    if (q <= 0) { finDescanso(false); return; }
    el.hidden = false;
    $(".reloj-t", el).textContent = mmss(q);
    $(".reloj-avance", el).style.transform = "scaleX(" + Math.max(0, Math.min(1, q / reloj.total)) + ")";
    $("#vista").classList.add("con-reloj");
  }
  function descansar(seg, rotulo) {
    if (!ajuste("descanso", true) || !(seg > 0)) return;
    reloj.total = seg;
    reloj.fin = Date.now() + seg * 1000;
    $("#descanso .reloj-r").textContent = rotulo || "Descanso";
    clearInterval(reloj.t);
    reloj.t = setInterval(pintarReloj, 250);
    pintarReloj();
  }
  function finDescanso(callado) {
    const el = $("#descanso");
    if (!el || el.hidden) return;
    clearInterval(reloj.t);
    el.hidden = true;
    $("#vista").classList.remove("con-reloj");
    if (callado) return;
    if (ajuste("vibrar", true) && navigator.vibrate) { try { navigator.vibrate([220, 120, 220]); } catch (e) { /* sin vibración */ } }
    if (ajuste("sonido", false)) pitido();
    aviso("Descanso terminado");
  }
  let audio = null;
  function pitido() {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
      o.frequency.value = 880; o.connect(g); g.connect(audio.destination);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
      o.start(t); o.stop(t + 0.5);
    } catch (e) { /* sin sonido */ }
  }
  App.acciones.relojMas = () => { reloj.fin += 15000; reloj.total += 15; pintarReloj(); };
  App.acciones.relojMenos = () => { reloj.fin -= 15000; pintarReloj(); };
  App.acciones.relojSaltar = () => finDescanso(true);

  /* ---------- pantalla encendida durante el entreno ---------- */
  let candado = null;
  function pantalla(quiere) {
    App.ui.despierta = !!quiere;
    const pedir = !!quiere && ajuste("pantalla", true) && !document.hidden && navigator.wakeLock;
    if (pedir && !candado) {
      navigator.wakeLock.request("screen").then((c) => { candado = c; c.addEventListener("release", () => { candado = null; }); }).catch(() => {});
    } else if (!pedir && candado) { candado.release().catch(() => {}); candado = null; }
  }

  /* ---------- instalación ---------- */
  window.addEventListener("beforeinstallprompt", (ev) => { ev.preventDefault(); App.ui.instalar = ev; if (S && ruta().n === "mas") pintar({ quieto: true }); });
  window.addEventListener("appinstalled", () => { App.ui.instalar = null; });
  App.instalada = () => (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;

  /* ---------- arranque ---------- */
  function arrancar() {
    S = cargar();
    const nuevo = !S;
    if (nuevo) S = M.estadoInicial(PLAN, hoy());
    App.S = S;
    if (nuevo) guardar();
    aplicarAspecto();
    const app = $("#app");
    app.innerHTML = '<main id="vista"></main>' +
      '<nav class="tabs" aria-label="Secciones"><ul>' + TABS.map((t) => '<li><a href="#/' + t[0] + '" data-t="' + t[0] + '">' + t[2] + "<span>" + t[1] + "</span></a></li>").join("") + "</ul></nav>" +
      '<div id="aviso" role="status" aria-live="polite" data-a="quitarAviso" hidden></div>' +
      '<div id="descanso" hidden><div class="reloj-avance"></div><div class="reloj-c"><span class="reloj-t" role="timer" aria-label="Descanso restante"></span><span class="reloj-r">Descanso</span>' +
      '<button type="button" data-a="relojMenos" aria-label="Quitar 15 segundos">−15</button><button type="button" data-a="relojMas" aria-label="Añadir 15 segundos">+15</button><button type="button" data-a="relojSaltar">Saltar</button></div></div>' +
      '<dialog id="dlg" class="dlg"></dialog>';
    $("#dlg").addEventListener("click", (ev) => { if (ev.target.id === "dlg") cerrarDialogo(); });
    rutaActual = location.hash;
    pintar();
    rutaActual = location.hash || "#/hoy";
    if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
      /* si ya había una versión guardada y llega otra, se avisa: la página abierta sigue con la antigua hasta recargar.
         Solo cuenta el service worker de esta app: el de Bitácora vive en el mismo dominio y controla la primera visita. */
      const mio = new URL("./sw.js", location.href).href;
      const propio = () => { const c = navigator.serviceWorker.controller; return !!c && c.scriptURL === mio; };
      let habia = propio();
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (habia) aviso("Hay una versión nueva de la app.", { rotulo: "Actualizar", hacer: () => { asentar(); location.reload(); }, ms: 20000, fijo: true });
        habia = propio();
      });
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    }
  }

  /* apartados plegables: recuerda cuáles has abierto mientras la app siga abierta («toggle» no burbujea: se escucha en captura) */
  const abiertos = {};
  document.addEventListener("toggle", (ev) => { const d = ev.target; if (d && d.dataset && d.dataset.pliegue) abiertos[d.dataset.pliegue] = d.open; }, true);
  App.abierto = (k) => !!abiertos[k];

  Object.assign(App, { TEMAS, estilos, estilo, temaEstilo, temaElegido, acento, foto });
  Object.assign(App, { esc, $, $$, hoy, uid, n, plural, enLista, mayus, leer, fecha, hace, diaNum, I, guardar, guardarLuego, asentar, aj, ajuste, aplicarAspecto, ruta, ir, pintar, volver,
    dialogo, cerrarDialogo, confirmar, aviso, conDeshacer, descansar, finDescanso, pantalla, arrancar });
  Object.defineProperty(App, "S", { get: () => S, set: (v) => { S = v; } });
})();
