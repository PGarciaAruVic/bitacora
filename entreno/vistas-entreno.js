/* Apps de entreno · pantallas del día a día: la semana («Hoy»), el entreno y su resumen al terminar. */
(function () {
  "use strict";
  const App = window.App, M = App.M, PLAN = App.PLAN, esc = App.esc, $ = App.$, n = App.n, I = App.I;
  const S = () => App.S;
  const ph = (v) => (v == null || v === "" ? " " : n(v));
  const val = (v) => (v == null || v === "" ? "" : n(v));
  const mmss = (seg) => Math.floor(seg / 60) + ":" + String(seg % 60).padStart(2, "0");
  const sesion = (id) => S().sesiones.find((s) => s.id === id) || null;
  const actual = () => { const r = App.ruta(); return r.n === "s" ? sesion(r.a[0]) : null; };
  const semDe = (s) => s.sem || S().sem;
  const ctxDe = (s) => ({ sesiones: S().sesiones, hoy: s.fecha, ciclo: s.ciclo, dia: s.dia, partida: S().partida, excluir: s.id, alias: S().alias, descansos: S().descansos });
  /* descanso en pantalla: «2:30», o «No» si el ejercicio va sin temporizador */
  const tiempoTxt = (seg) => (seg > 0 ? mmss(seg) : "Sin descanso");
  const LIM_DESC = 600;
  /* selector de descanso de 15 en 15 segundos. accion: qué hace cada botón; de: «de Hip thrust», para distinguirlos al leerlos en voz alta */
  function selectorTiempo(seg, accion, attrs, de) {
    const b = (d, rot, ico, fuera) => '<button type="button" class="ico marco" data-a="' + accion + '" data-d="' + d + '"' + (attrs || "") + ' aria-label="' + rot + " 15 segundos de descanso" + (de ? " de " + de : "") + '"' + (fuera ? " disabled" : "") + ">" + ico + "</button>";
    return '<div class="tiempo-c">' + b(-15, "Quitar", I.menos, seg <= 0) + '<output class="tiempo-v">' + tiempoTxt(seg) + "</output>" + b(15, "Añadir", I.mas, seg >= LIM_DESC) + "</div>";
  }
  /* nombre de ejercicio escrito en un formulario. Sin letras ni números no se podría reconocer en el historial: se avisa en el propio campo */
  const limpio = (t) => String(t || "").replace(/\s+/g, " ").trim();
  function nombreEscrito(form) {
    const c = form.elements.nombre, t = limpio(c.value);
    if (M.clave(t)) return t;
    c.setCustomValidity("Escribe un nombre con alguna letra o algún número.");
    c.reportValidity();
    return "";
  }
  App.entradas.nombreEj = (el) => el.setCustomValidity("");
  const pasoTiempo = (seg, d) => Math.max(0, Math.min(LIM_DESC, Math.round((M.num(seg) + d) / 15) * 15));
  Object.assign(App, { tiempoTxt, selectorTiempo, pasoTiempo, limpio });

  /* ---------- piezas comunes ---------- */
  /* portada en collage: las fotos en dos columnas, con un rótulo suelto en alguna y el cartel de neón en la última. Es decoración, así que el lector de pantalla se la salta */
  function collage(T) {
    return '<div class="collage" aria-hidden="true">' + T.collage.map((k, i) => '<div class="tesela"><img src="' + esc(App.foto(k)) + '" alt="" decoding="async">' + ((T.rotulos || {})[k] ? "<em>" + esc(T.rotulos[k]) + "</em>" : "") +
      (T.neon && i === T.collage.length - 1 ? '<p class="neon">' + T.neon.map((t) => "<span>" + esc(t) + "</span>").join("") + "</p>" : "") + "</div>").join("") + "</div>";
  }
  /* cabecera de pantalla: con la foto del estilo detrás si la hay (decorativa, sin texto alternativo) */
  function portada(clave, dentro, clase) {
    const f = App.foto(clave), T = App.temaEstilo();
    return '<header class="cab' + (f ? " portada" : "") + (clase ? " " + clase : "") + '">' + (clave === "portada" && T.collage ? collage(T) : f ? '<img class="portada-foto" src="' + esc(f) + '" alt="" decoding="async">' : "") + '<div class="portada-txt">' + dentro + "</div></header>";
  }
  App.portada = portada;
  const icoHecha = () => I[App.temaEstilo().hecha] || I.ok;
  const nSeries = (e, sem) => M.prescribir(PLAN, sem, e, { sesiones: [] }).n;
  App.nSeries = nSeries;
  App.tieneAlgo = (s) => !!(s.nota && String(s.nota).trim()) || (s.ejercicios || []).some((e) => (e.nota && String(e.nota).trim()) ||
    (e.series || []).some((x) => x.ok || M.num(x.kg) > 0 || M.num(x.reps) > 0 || (x.rir !== "" && x.rir != null)));

  const resumenSets = M.resumenSets;
  App.resumenSets = resumenSets;

  function conteo(s) {
    const c = { series: 0, reps: 0, kilos: 0, total: 0 };
    (s.ejercicios || []).forEach((e) => {
      if (e.omitido) return;
      c.total += (e.series || []).length;
      M.setsValidos(e).forEach((x) => { c.series++; c.reps += x.reps; c.kilos += x.kg * x.reps; });
    });
    return c;
  }
  App.conteo = conteo;
  /* series con algo apuntado o marcadas como hechas, de las previstas */
  function cuenta(s) {
    let hechas = 0, total = 0;
    (s.ejercicios || []).forEach((e) => { if (e.omitido) return; (e.series || []).forEach((x) => { total++; if (x.ok || M.num(x.kg) > 0 || M.num(x.reps) > 0) hechas++; }); });
    return hechas + " de " + total;
  }

  /* La barra de la semana: cada entreno terminado carga un par de discos; los que faltan se ven en hueco. */
  function barraSemana(sem, recien) {
    const est = M.estadoSemana(PLAN, S(), sem), fin = (d) => { const s = d.sid ? sesion(d.sid) : null; return s && s.fin ? s.fin : 0; };
    const req = est.filter((d) => !d.opcional), opc = est.filter((d) => d.opcional);
    const orden = (lista) => ["hecho", "curso", "pendiente"].reduce((a, e) => a.concat(lista.filter((d) => d.estado === e).sort((x, y) => fin(x) - fin(y))), []);
    const piezas = orden(req).map((d) => ({ d, peq: false })).concat(orden(opc).map((d) => ({ d, peq: true })));
    const hechas = req.filter((d) => d.estado === "hecho").length, completa = req.length > 0 && hechas === req.length;
    let x = 229, g = "";
    piezas.forEach((p) => {
      const w = p.peq ? 9 : 13, h = p.peq ? 46 : 76, y = (92 - h) / 2, cls = p.d.estado === "hecho" ? "disco" : p.d.estado === "curso" ? "curso" : "hueco";
      const entra = recien && p.d.sid === recien && p.d.estado === "hecho";
      const r = (px, lado) => '<rect class="' + cls + (entra ? " entra-" + lado : "") + '" x="' + px + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (p.peq ? 3 : 3.5) + '"/>';
      g += r(x, "d") + r(340 - x - w, "i");
      x += w + 3;
    });
    if (completa) g += '<rect class="eje" x="' + (x + 1) + '" y="36" width="6" height="20" rx="1.5"/><rect class="eje" x="' + (340 - x - 7) + '" y="36" width="6" height="20" rx="1.5"/>';
    const rot = hechas + " de " + req.length + " sesiones hechas esta semana";
    return '<svg class="barra-sem" viewBox="0 0 340 92" role="img" aria-label="' + rot + '"><rect class="eje" x="0" y="43" width="340" height="6" rx="3"/>' +
      '<rect class="eje" x="18" y="40" width="96" height="12" rx="2"/><rect class="eje" x="226" y="40" width="96" height="12" rx="2"/>' +
      '<rect class="eje" x="114" y="32" width="7" height="28" rx="1.5"/><rect class="eje" x="219" y="32" width="7" height="28" rx="1.5"/>' + g + "</svg>";
  }
  App.barraSemana = barraSemana;

  /* ---------- hoy ---------- */
  App.vistas.hoy = {
    pinta() {
      const st = S(), sem = st.sem, tot = PLAN.semanasTotal, w = PLAN.semanas[sem - 1] || {}, b = M.bloqueDe(PLAN, sem), bi = PLAN.bloques.indexOf(b) + 1;
      const est = M.estadoSemana(PLAN, st, sem), req = est.filter((d) => !d.opcional), hechas = req.filter((d) => d.estado === "hecho").length;
      const completa = M.semanaCompleta(PLAN, st, sem), varId = M.varianteDe(PLAN, st, sem), vari = PLAN.variantes.find((v) => v.id === varId) || {};
      const hoy = App.hoy();
      const { saludo, marca } = App.temaEstilo();
      /* la primera vez que se enseña al abrir la app: el estilo puede aprovecharlo para una entrada, que no se repite al volver */
      const estrena = !App.ui.abierta;
      App.ui.abierta = true;
      /* el día que toca: el que está a medias o el primero sin hacer. En los estilos con portada su botón va también arriba, para que se vea al abrir */
      const sig = est.find((d) => d.estado === "curso") || est.find((d) => d.estado === "pendiente" && !d.opcional) || est.find((d) => d.estado === "pendiente");
      const toca = completa || !sig || !App.foto("portada") ? "" : '<button class="btn pri ancho toca" data-a="' + (sig.estado === "curso" ? 'abrir" data-id="' + sig.sid + '">Seguir con' : 'empezar" data-id="' + sig.dia + '">Empezar') + " el día " + (est.indexOf(sig) + 1) + "</button>";
      let h = portada("portada", (marca ? '<span class="marca" aria-hidden="true">' + marca + "</span>" : "") + (saludo ? '<p class="saludo">' + esc(saludo(PLAN)) + "</p>" : "") + '<div class="paso"><h1 class="crece">Semana ' + sem + " de " + tot + "</h1>" +
        '<button class="ico marco" data-a="semana" data-d="-1" data-f="sem-ant" aria-label="Semana anterior"' + (sem <= 1 ? " disabled" : "") + ">" + I.izq + "</button>" +
        '<button class="ico marco" data-a="semana" data-d="1" data-f="sem-sig" aria-label="Semana siguiente"' + (sem >= tot ? " disabled" : "") + ">" + I.der + "</button></div>" +
        '<div class="carril" data-n="' + PLAN.semanas.length + '" aria-hidden="true">' + PLAN.semanas.map((x, k) => '<i class="' + (k + 1 < sem ? "pasada" : k + 1 === sem ? "actual" : "") + (x.descarga ? " descarga" : "") + '"></i>').join("") + "</div>" + toca, "alta inicio" + (estrena ? " estrena" : ""));
      h += '<dl class="ficha">' + (b ? "<div><dt>Bloque</dt><dd>" + bi + ", " + esc(b.nombre) + "</dd></div>" : "") +
        (w.rir != null && w.rir !== "" ? "<div><dt>Esfuerzo</dt><dd>RIR " + esc(w.rir) + "</dd></div>" : "") + (w.descarga ? "<div><dt>Semana de</dt><dd>Descarga</dd></div>" : "") + "</dl>";
      h += '<div class="bloque">' + barraSemana(sem, null) + '<div class="pie-barra"><p class="peq-txt">' + (completa ? "Semana completa" : hechas + " de " + req.length + " sesiones") + "</p></div></div>";

      /* avisos */
      if (!App.ajuste("intro", false) && !st.sesiones.length) {
        h += '<section class="aviso-bloque"><h2>Primeros pasos</h2><ol class="pasos"><li>Instala la app en la pantalla de inicio: los pasos están en «Más».</li>' +
          "<li>Si tienes un archivo con tus pesos de partida o tu historial, impórtalo en «Más» antes del primer entreno.</li>" +
          "<li>Elige el día y pulsa «Empezar». La app propone los kilos y tú apuntas lo que hagas.</li></ol>" +
          '<div class="botones"><a class="btn peq" href="#/mas">Ir a «Más»</a><button class="btn peq plano" data-a="introVista">Entendido</button></div></section>';
      }
      const cal = st.ciclo === 1 ? M.semanaCalendario(PLAN.inicio, hoy, tot) : null;
      if (cal && cal !== sem) h += '<section class="aviso-bloque"><p>Por fechas, el plan va por la semana ' + cal + '.</p><div class="botones"><button class="btn peq" data-a="semanaIr" data-s="' + cal + '">Ir a la semana ' + cal + "</button></div></section>";
      const ult = st.sesiones.length ? st.sesiones.reduce((a, s) => (s.fecha > a ? s.fecha : a), "") : "";
      const parada = ult ? M.diasEntre(ult, hoy) : 0;
      if (parada >= 21) h += '<section class="aviso-bloque"><p>Llevas ' + parada + " días sin entrenar. La app propone un 10 % menos de carga en cada ejercicio para volver sin prisa; lo normal es recuperar el nivel en un par de semanas.</p></section>";
      if (completa) {
        h += '<section class="aviso-bloque">' + (sem < tot
          ? "<h2>Semana " + sem + ' completada</h2><div class="botones"><button class="btn pri" data-a="semana" data-d="1" data-arriba="1">Empezar la semana ' + (sem + 1) + "</button></div>"
          : "<h2>Plan completado</h2><p>Has terminado las " + tot + ' semanas. Haz una copia de seguridad y revisa tu progreso antes de decidir el siguiente ciclo.</p><div class="botones"><a class="btn peq" href="#/progreso">Ver el progreso</a><a class="btn peq" href="#/mas">Copia y ciclo nuevo</a></div>') + "</section>";
      }

      /* días */
      if (PLAN.variantes.length > 1) {
        h += '<div class="fila-h"><span class="crece rotulo" id="rot-var">Esta semana entreno</span><fieldset class="seg" aria-labelledby="rot-var">' + PLAN.variantes.map((v) =>
          "<label>" + esc(v.nombre) + '<input type="radio" name="variante" data-i="variante" data-f="var-' + v.id + '" value="' + v.id + '"' + (v.id === varId ? " checked" : "") + "></label>").join("") + "</fieldset></div>";
      }
      h += '<ol class="dias">' + est.map((d, k) => {
        const dp = M.diaPlan(PLAN, st.edits, sem, d.dia, st.alias), series = dp.ejercicios.reduce((a, e) => a + nSeries(e, sem), 0), pri = sig && sig.dia === d.dia ? " pri" : "";
        const boton = d.estado === "hecho" ? '<button class="btn peq" data-a="abrir" data-id="' + d.sid + '">Ver</button>'
          : d.estado === "curso" ? '<button class="btn peq' + pri + '" data-a="abrir" data-id="' + d.sid + '">Seguir</button>'
            : '<button class="btn peq' + pri + '" data-a="empezar" data-id="' + d.dia + '">Empezar</button>';
        const linea = d.estado === "hecho" ? '<p class="hecho-marca">' + I.ok + "Hecho el " + App.fecha(d.fecha, "dia") + "</p>"
          : '<p class="peq-txt">' + (d.estado === "curso" ? "A medias. " : "") + App.plural(dp.ejercicios.length, "ejercicio", "ejercicios") + ", " + App.plural(series, "serie", "series") + "</p>";
        const f = App.foto(dp.grupo || "libre");
        return '<li class="dia' + (f ? " con-foto" : "") + '" data-dia="' + d.dia + '" data-estado="' + d.estado + '">' + (f ? '<img class="dia-foto" src="' + esc(f) + '" alt="" loading="lazy" decoding="async">' : "") +
          '<span class="dia-n" aria-hidden="true">' + (k + 1) + '</span><div class="dia-txt"><h2>' + esc(d.titulo) + "</h2>" +
          (d.foco ? '<p class="peq-txt">' + esc(d.foco) + "</p>" : "") + linea + (d.opcional ? '<p><span class="etq">Opcional</span></p>' : "") + "</div>" + boton + "</li>";
      }).join("") + "</ol>";
      h += '<div class="botones"><button class="btn peq" data-a="libre">Entreno libre</button><a class="btn peq" href="#/cuerpo">Apuntar peso o medidas</a></div>';

      /* la semana, explicada */
      h += '<section class="bloque"><h2>Qué toca esta semana</h2>' + (w.nota ? '<p class="nota-sem">' + esc(w.nota) + "</p>" : "") +
        (w.cardio ? "<p><strong>Cardio:</strong> " + esc(w.cardio) + ".</p>" : "") + (vari.reparto ? '<p class="peq-txt">' + esc(vari.reparto) + "</p>" : "") + "</section>";

      const copia = App.ajuste("copia", ""), terminadas = st.sesiones.filter((s) => s.fin && !s.archivo).length;
      if (terminadas >= 6 && (!copia || M.diasEntre(copia, hoy) >= 21)) {
        h += '<section class="aviso-bloque"><p>' + (copia ? "Hace " + M.diasEntre(copia, hoy) + " días de tu última copia de seguridad." : "Todavía no has hecho ninguna copia de seguridad.") +
          ' Tus datos solo están en este móvil.</p><div class="botones"><a class="btn peq" href="#/mas">Hacer una copia</a></div></section>';
      }
      return h;
    }
  };

  App.acciones.semana = (el) => {
    const st = S();
    st.sem = Math.max(1, Math.min(PLAN.semanasTotal, st.sem + Number(el.dataset.d)));
    App.guardar();
    App.pintar({ quieto: true });
    if (el.dataset.arriba) window.scrollTo(0, 0);
  };
  App.acciones.semanaIr = (el) => { S().sem = Math.max(1, Math.min(PLAN.semanasTotal, Number(el.dataset.s) || 1)); App.guardar(); App.pintar({ quieto: true }); };
  App.acciones.introVista = () => { App.aj().intro = true; App.guardar(); App.pintar({ quieto: true }); };
  App.entradas.variante = (el, fin) => {
    if (!fin || !el.checked) return;
    const st = S();
    st.variantes[st.ciclo + ":" + st.sem] = el.value;
    App.guardar();
    App.pintar({ quieto: true });
  };
  App.acciones.abrir = (el) => App.ir("#/s/" + el.dataset.id);
  App.acciones.ir = (el) => App.ir(el.dataset.h);
  App.acciones.empezar = (el) => {
    const st = S(), id = App.uid("s");
    st.sesiones.push(M.nuevaSesion(PLAN, st, el.dataset.id, { hoy: App.hoy(), ahora: Date.now(), id }));
    App.guardar();
    App.ir("#/s/" + id);
  };
  App.acciones.libre = () => {
    const st = S(), id = App.uid("s"), w = PLAN.semanas[st.sem - 1] || {};
    st.sesiones.push({ id, fecha: App.hoy(), ini: Date.now(), fin: null, ciclo: st.ciclo, sem: st.sem, dia: null, variante: M.varianteDe(PLAN, st, st.sem), grupo: "", titulo: "Entreno libre",
      descarga: !!w.descarga, rir: w.rir != null ? String(w.rir) : "", nota: "", ejercicios: [] });
    App.guardar();
    App.ir("#/s/" + id);
  };

  /* ---------- entreno ---------- */
  /* lo que se propone en una serie: el peso de la serie anterior si ya se ha apuntado y el plan pedía el mismo; si no, la propuesta */
  function sugerido(e, j) {
    const p = e.series[j].p || {};
    let kg = p.kg != null ? p.kg : null;
    if (j > 0) {
      const ant = e.series[j - 1], pa = ant.p || {};
      if (M.num(ant.kg) > 0 && (pa.kg == null ? p.kg == null : pa.kg === p.kg)) kg = M.num(ant.kg);
    }
    return { kg, reps: p.reps != null ? p.reps : null };
  }
  const phRir = (e, x) => (e.tipo === "rpe" ? ph((x.p || {}).rir) : e.rir ? esc(e.rir) : " ");
  function ultimaAntes(s, nombre) {
    const h = M.historial(S().sesiones, nombre, { excluir: s.id }).filter((x) => x.fecha < s.fecha || (x.fecha === s.fecha && (x.ini || 0) <= (s.ini || 0)));
    return h.length ? h[h.length - 1] : null;
  }

  /* el lápiz va pegado a la última palabra, para que en pantallas estrechas no salte solo a otra línea */
  function conLapiz(nombre) {
    const t = nombre.trim(), k = t.lastIndexOf(" ") + 1, fin = t.slice(k);
    return fin.length > 16 ? esc(t) + I.lapiz : esc(t.slice(0, k)) + '<span class="pegado">' + esc(fin) + I.lapiz + "</span>";
  }
  function htmlEj(s, e, i) {
    const id = "ej-t-" + i, nom = esc(e.nombre);
    const cab = '<div class="ej-cab"><h2 id="' + id + '"><button class="ej-nombre" data-a="editarEj" data-ej="' + i + '" aria-description="Cambiar el nombre o el descanso">' + conLapiz(e.nombre) + '</button></h2><button class="ico" data-a="opciones" data-ej="' + i + '" aria-label="Opciones de ' + nom + '">' + I.puntos + "</button></div>";
    if (e.omitido) {
      return '<section class="ej omitido" data-ej="' + i + '" aria-labelledby="' + id + '">' + cab + '<div class="fila-h"><span class="peq-txt crece">No hecho hoy</span><button class="btn peq" data-a="omitir" data-ej="' + i + '">Sí lo he hecho</button></div></section>';
    }
    const u = ultimaAntes(s, e.nombre), dias = u ? M.diasEntre(u.fecha, s.fecha) : 0;
    let h = '<section class="ej" data-ej="' + i + '" aria-labelledby="' + id + '">' + cab;
    h += '<dl class="ficha peq">' + (e.obj ? "<div><dt>Objetivo</dt><dd>" + esc(e.obj) + "</dd></div>" : "") + (e.rir ? "<div><dt>RIR</dt><dd>" + esc(e.rir) + "</dd></div>" : "") +
      (e.descanso != null ? '<div><dt>Descanso</dt><dd><button class="dato-btn" data-a="editarEj" data-ej="' + i + '" aria-label="Descanso: ' + (e.descanso > 0 ? mmss(e.descanso) : "no") + '. Cambiar">' + (e.descanso > 0 ? mmss(e.descanso) : "No") + "</button></dd></div>" : "") + (e.opc ? "<div><dt>Si vas con prisa</dt><dd>Opcional</dd></div>" : "") + "</dl>";
    if (u) h += '<p class="ej-ultima">Última vez, ' + (dias > 60 ? "el " + App.fecha(u.fecha) : App.hace(dias)) + (u.descarga ? " (descarga)" : "") + ": <b>" + esc(resumenSets(u.sets)) + "</b></p>";
    if (e.txt && !s.fin) h += '<p class="ej-prop">' + esc(e.txt) + "</p>";
    if (e.guia) h += '<details class="ej-guia"><summary>Cómo hacerlo</summary><p>' + esc(e.guia) + "</p></details>";
    h += '<div class="series"><div class="series-cab" aria-hidden="true"><span></span><span>kg' + (e.unidad ? " " + esc(e.unidad) : "") + "</span><span>reps" + (e.lado ? " por lado" : "") + "</span><span>RIR</span><span></span></div>";
    e.series.forEach((x, j) => {
      const g = sugerido(e, j), d = ' data-i="serie" data-ej="' + i + '" data-s="' + j + '" autocomplete="off" enterkeyhint="next"';
      h += '<div class="serie" data-s="' + j + '"><span class="serie-n" aria-hidden="true">' + (j + 1) + "</span>" +
        '<input class="celda"' + d + ' data-c="kg" aria-label="Kilos, serie ' + (j + 1) + '" inputmode="decimal" placeholder="' + ph(g.kg) + '" value="' + val(x.kg) + '">' +
        '<input class="celda"' + d + ' data-c="reps" aria-label="Repeticiones, serie ' + (j + 1) + '" inputmode="numeric" placeholder="' + ph(g.reps) + '" value="' + val(x.reps) + '">' +
        '<input class="celda"' + d + ' data-c="rir" aria-label="RIR, serie ' + (j + 1) + '" inputmode="decimal" placeholder="' + phRir(e, x) + '" value="' + val(x.rir) + '">' +
        '<button class="hecha" data-a="hecha" data-ej="' + i + '" data-s="' + j + '" aria-label="Serie ' + (j + 1) + ' hecha" aria-pressed="' + (x.ok ? "true" : "false") + '">' + icoHecha() + "</button></div>";
    });
    const conNota = !!(e.nota && String(e.nota).trim()) || App.ui.notaAbierta === s.id + ":" + i;
    h += '</div><div class="ej-pie"><button class="btn peq" data-a="masSerie" data-ej="' + i + '">' + I.mas + 'Añadir serie</button><button class="btn peq" data-a="menosSerie" data-ej="' + i + '"' + (e.series.length <= 1 ? " disabled" : "") + ">" + I.menos +
      'Quitar serie</button><button class="btn peq" data-a="nota" data-ej="' + i + '" aria-expanded="' + conNota + '">' + I.nota + "Nota</button></div>" +
      '<textarea class="area baja" data-i="notaEj" data-ej="' + i + '" aria-label="Nota de ' + nom + '" placeholder="Sensaciones, ajustes de la máquina, molestias…"' + (conNota ? "" : " hidden") + ">" + esc(e.nota || "") + "</textarea></section>";
    return h;
  }

  function rirTexto(rir) {
    const p = String(rir).split(/[–—-]/).map((x) => x.trim()).filter(Boolean);
    if (!p.length) return "";
    return "Objetivo de la semana: terminar cada serie con " + (p.length > 1 ? "entre " + p[0] + " y " + p[1] + " repeticiones" : p[0] === "1" ? "1 repetición" : p[0] + " repeticiones") + " en reserva (RIR " + rir + "). Si un día vas peor, mismo esfuerzo con menos kilos.";
  }

  function pintaSesion(s) {
    const vari = PLAN.variantes.find((v) => v.id === s.variante), k = vari && s.dia ? vari.dias.indexOf(s.dia) + 1 : 0;
    const sub = [s.sem && !s.archivo ? "Semana " + s.sem + (k ? ", día " + k : "") : "", s.descarga ? "descarga" : "", App.fecha(s.fecha, "larga")].filter(Boolean).join(", ");
    const dp = s.dia ? M.diaPlan(PLAN, null, semDe(s), s.dia) : null;
    let h = portada((dp && dp.grupo) || s.grupo || "libre", App.volver(s.fin ? "#/progreso" : "#/hoy", ["#/hoy", "#/progreso"]) + "<h1>" + esc(s.titulo || "Entreno") + '</h1><p class="sub">' + esc(App.mayus(sub)) + "</p>");
    h += '<dl class="ficha">' + (s.rir ? "<div><dt>Esfuerzo</dt><dd>RIR " + esc(s.rir) + "</dd></div>" : "") + '<div><dt>Series apuntadas</dt><dd id="ses-cuenta">' + cuenta(s) + "</dd></div></dl>";
    if (s.rir && !s.fin) h += '<p class="peq-txt">' + esc(rirTexto(s.rir)) + "</p>";
    h += '<div class="cuaderno" id="cuaderno">' + (s.ejercicios.length ? s.ejercicios.map((e, i) => htmlEj(s, e, i)).join("") : '<p class="ej peq-txt">Aún no hay ejercicios. Añade el primero.</p>') + "</div>";
    h += '<button class="btn ancho" data-a="nuevoEj">' + I.mas + "Añadir ejercicio</button>";
    h += '<label class="campo"><span>Comentario del entreno</span><textarea class="area" data-i="notaSes" placeholder="Opcional: cómo has dormido, sensaciones, lo que quieras recordar">' + esc(s.nota || "") + "</textarea></label>";
    h += '<label class="campo"><span>Fecha del entreno</span><input class="entrada" type="date" data-i="fechaSes" value="' + esc(s.fecha || "") + '" max="' + App.hoy() + '"></label>';
    if (!s.fin) h += '<button class="btn pri ancho" data-a="terminar">Terminar entreno</button><p class="peq-txt">Puedes terminar aunque dejes campos sin rellenar. Todo se guarda solo según lo apuntas.</p>';
    else h += '<p class="peq-txt">Entreno terminado. Los cambios que hagas aquí se guardan solos.</p>';
    h += '<button class="btn plano" data-a="borrarSes">Borrar este entreno</button>';
    return h;
  }

  function pintaFin(s) {
    const c = conteo(s), st = S(), enCiclo = s.sem && !s.archivo && s.ciclo === st.ciclo;
    const previas = st.sesiones.filter((x) => x.id !== s.id && x.fecha <= s.fecha), marcas = M.marcas(s, previas);
    const min = s.ini && s.fin > s.ini ? Math.round((s.fin - s.ini) / 60000) : 0;
    let h = portada("fin", "<h1>Entreno guardado</h1>" + '<p class="sub">' + esc(s.titulo || "Entreno") + ", " + esc(App.fecha(s.fecha, "larga")) + (min >= 10 && min <= 240 ? ", " + min + " minutos" : "") + "</p>", "alta");
    if (enCiclo) {
      const est = M.estadoSemana(PLAN, st, s.sem).filter((d) => !d.opcional), hechas = est.filter((d) => d.estado === "hecho").length;
      h += '<div class="bloque">' + barraSemana(s.sem, App.ui.recien === s.id ? s.id : null) + '<div class="pie-barra"><p>' +
        (est.length && hechas === est.length ? "Con este entreno cierras la semana " + s.sem + "." : hechas + " de " + est.length + " sesiones de la semana " + s.sem + ".") + "</p></div></div>";
    }
    h += '<div class="cifras"><div><b>' + c.series + "</b><span>" + (c.series === 1 ? "serie" : "series") + "</span></div><div><b>" + n(c.reps) + "</b><span>repeticiones</span></div><div><b>" +
      Math.round(c.kilos).toLocaleString("es-ES") + "</b><span>kilos movidos, según lo apuntado</span></div></div>";
    if (marcas.length) {
      h += '<section class="bloque"><h2>Marcas nuevas</h2><ul class="lista">' + marcas.map((m) => '<li><div class="fila"><div class="crece"><strong>' + esc(m.nombre) + "</strong><small>" +
        (m.tipo === "kg" ? "Más peso que nunca" : "Tu mejor serie hasta hoy") + '</small></div><div class="dato">' + n(m.kg) + " × " + n(m.reps) + "</div></div></li>").join("") + "</ul></section>";
    }
    h += '<div class="botones"><button class="btn pri ancho" data-a="ir" data-h="#/hoy">Hecho</button><a class="btn plano ancho" href="#/s/' + esc(s.id) + '">Revisar el entreno</a></div>';
    return h;
  }

  App.vistas.s = {
    tabs: false,
    pinta(id, modo) { const s = sesion(id); return !s ? null : modo === "fin" ? pintaFin(s) : pintaSesion(s); },
    lista(el, id, modo) { if (modo === "fin") App.ui.recien = null; },
    despierta(id, modo) { const s = sesion(id); return !!s && !s.fin && modo !== "fin"; }
  };

  function repintaEj(s, i, foco) {
    const viejo = $('#cuaderno [data-ej="' + i + '"].ej');
    if (!viejo) { App.pintar({ quieto: true }); return; }
    viejo.outerHTML = htmlEj(s, s.ejercicios[i], i);
    const c = $("#ses-cuenta");
    if (c) c.textContent = cuenta(s);
    if (foco) { const f = $(foco); if (f) f.focus({ preventScroll: true }); }
  }
  const celda = (i, j, c) => '#cuaderno .ej[data-ej="' + i + '"] .serie[data-s="' + j + '"] ' + c;

  App.entradas.serie = (el, fin) => {
    const s = actual();
    if (!s) return;
    const i = Number(el.dataset.ej), j = Number(el.dataset.s), c = el.dataset.c, e = s.ejercicios[i], x = e && e.series[j];
    if (!x) return;
    x[c] = App.leer(el.value, c === "reps");
    if (fin) el.value = val(x[c]);
    if (c === "kg") for (let k = j + 1; k < e.series.length; k++) { const sig = $(celda(i, k, '[data-c="kg"]')); if (sig) sig.placeholder = ph(sugerido(e, k).kg); }
    const cu = $("#ses-cuenta");
    if (cu) cu.textContent = cuenta(s);
    App.guardarLuego();
  };
  App.acciones.hecha = (el) => {
    const s = actual();
    if (!s) return;
    const i = Number(el.dataset.ej), j = Number(el.dataset.s), e = s.ejercicios[i], x = e.series[j];
    x.ok = !x.ok;
    if (x.ok) {
      const g = sugerido(e, j);
      if (x.kg === "" && g.kg != null) x.kg = g.kg;
      if (x.reps === "" && g.reps != null) x.reps = g.reps;
    }
    App.guardar();
    repintaEj(s, i, celda(i, j, ".hecha"));
    if (x.ok && !s.fin) App.descansar(e.descanso != null ? e.descanso : 90);
  };
  App.acciones.masSerie = (el) => {
    const s = actual(), i = Number(el.dataset.ej), e = s.ejercicios[i], u = e.series[e.series.length - 1];
    e.series.push({ kg: "", reps: "", rir: "", ok: false, p: u && u.p ? Object.assign({}, u.p) : { kg: null, reps: null, rir: e.rirNum != null ? e.rirNum : null } });
    App.guardar();
    repintaEj(s, i, celda(i, e.series.length - 1, '[data-c="kg"]'));
  };
  App.acciones.menosSerie = (el) => {
    const s = actual(), i = Number(el.dataset.ej), e = s.ejercicios[i], u = e.series[e.series.length - 1];
    if (e.series.length <= 1) return;
    const conDatos = u.ok || M.num(u.kg) > 0 || M.num(u.reps) > 0;
    if (conDatos) { App.conDeshacer("Serie quitada", () => { e.series.pop(); }); return; }
    e.series.pop();
    App.guardar();
    repintaEj(s, i, '#cuaderno .ej[data-ej="' + i + '"] [data-a="menosSerie"]');
  };
  App.acciones.nota = (el) => {
    const s = actual(), i = Number(el.dataset.ej), t = $('#cuaderno .ej[data-ej="' + i + '"] textarea');
    if (!t) return;
    if (t.hidden) { t.hidden = false; App.ui.notaAbierta = s.id + ":" + i; el.setAttribute("aria-expanded", "true"); t.focus(); }
    else if (!t.value.trim()) { t.hidden = true; App.ui.notaAbierta = null; el.setAttribute("aria-expanded", "false"); }
    else t.focus();
  };
  App.entradas.notaEj = (el) => { const s = actual(), e = s && s.ejercicios[Number(el.dataset.ej)]; if (e) { e.nota = el.value; App.guardarLuego(); } };
  App.entradas.notaSes = (el) => { const s = actual(); if (s) { s.nota = el.value; App.guardarLuego(); } };
  App.entradas.fechaSes = (el, fin) => {
    const s = actual();
    if (!fin || !s || !/^\d{4}-\d{2}-\d{2}$/.test(el.value)) return;
    s.fecha = el.value;
    App.guardar();
    App.pintar({ quieto: true });
  };

  App.acciones.opciones = (el) => {
    const s = actual(), i = Number(el.dataset.ej), e = s.ejercicios[i], hay = M.historial(S().sesiones, e.nombre, { excluir: s.id }).length > 0, d = ' data-ej="' + i + '"';
    App.dialogo('<div class="dlg-c"><h2>' + esc(e.nombre) + '</h2><ul class="menu">' +
      '<li><button data-a="editarEj"' + d + ">" + I.lapiz + "Cambiar el nombre o el descanso</button></li>" +
      (hay ? '<li><a href="#/e/' + encodeURIComponent(M.clave(e.nombre)) + '">' + I.historial + "Ver el historial</a></li>" : "") +
      '<li><button data-a="cambiarEj"' + d + ">" + I.cambiar + "Cambiar por otro ejercicio</button></li>" +
      '<li><button data-a="omitir"' + d + ">" + I.saltar + (e.omitido ? "Sí lo he hecho" : "No lo he hecho hoy") + "</button></li>" +
      (i > 0 ? '<li><button data-a="moverEj" data-d="-1"' + d + ">" + I.arriba + "Mover arriba</button></li>" : "") +
      (i < s.ejercicios.length - 1 ? '<li><button data-a="moverEj" data-d="1"' + d + ">" + I.abajo + "Mover abajo</button></li>" : "") +
      '<li><button data-a="quitarEj"' + d + ">" + I.quitar + 'Quitar de este entreno</button></li></ul><button class="btn" data-a="cerrarDlg">Cancelar</button></div>');
  };
  /* nombre y descanso de un ejercicio: valen para todo el plan y el historial le sigue */
  App.acciones.editarEj = (el) => {
    const s = actual(), i = Number(el.dataset.ej), e = s && s.ejercicios[i];
    if (!e) return;
    const seg = e.descanso != null ? e.descanso : M.descansoDe(e, S().descansos), porDescanso = el.classList.contains("dato-btn");
    App.dialogo('<form class="dlg-c" data-envio="editaEj" data-ej="' + i + '"><h2>Editar ejercicio</h2>' +
      '<label class="campo"><span>Nombre</span><input class="entrada" name="nombre" data-i="nombreEj" autocomplete="off" autocapitalize="sentences" required value="' + esc(e.nombre) + '"></label>' +
      '<div class="tiempo" role="group" aria-labelledby="rot-desc"><span class="rotulo" id="rot-desc">Descanso entre series</span>' + selectorTiempo(seg, "tiempo", porDescanso ? " autofocus" : "") + '<input type="hidden" name="descanso" value="' + seg + '"></div>' +
      '<p class="peq-txt">Los cambios valen para este ejercicio en todo el plan, y su historial se queda con él. Si hoy vas a hacer otro ejercicio distinto, usa «Cambiar por otro ejercicio» en el menú de los tres puntos.</p>' +
      '<div class="botones"><button class="btn pri" type="submit">Guardar</button><button class="btn" type="button" data-a="cerrarDlg">Cancelar</button></div></form>');
  };
  App.acciones.tiempo = (el) => {
    const caja = el.closest(".tiempo"), campo = $('input[name="descanso"]', caja), seg = pasoTiempo(campo.value, Number(el.dataset.d));
    campo.value = seg;
    $(".tiempo-c", caja).outerHTML = selectorTiempo(seg, "tiempo");
    const f = $('[data-d="' + el.dataset.d + '"]:not([disabled])', caja) || $("button:not([disabled])", caja);
    if (f) f.focus();
  };
  App.envios.editaEj = (form, datos) => {
    const s = actual(), i = Number(form.dataset.ej), e = s && s.ejercicios[i];
    if (!e) return;
    const escrito = nombreEscrito(form), seg = pasoTiempo(datos.get("descanso"), 0);
    if (!escrito) return;
    const antes = e.descanso != null ? e.descanso : M.descansoDe(e, S().descansos), kN = M.clave(escrito);
    const otro = kN !== M.clave(e.nombre) ? nombres().find((x) => M.clave(x) === kN) : null, nombre = otro || escrito;
    App.cerrarDialogo();
    if (nombre === e.nombre && seg === antes) return;
    const cambia = () => App.conDeshacer(nombre !== e.nombre ? "Ahora se llama «" + nombre + "»" : seg > 0 ? "Descanso de " + mmss(seg) : "Sin temporizador de descanso", () => {
      const st = S(), ses = sesion(s.id);
      if (nombre !== ses.ejercicios[i].nombre) M.renombrar(st, ses.ejercicios[i].nombre, nombre, PLAN);
      ses.ejercicios[i].nombre = nombre;
      if (seg !== antes) {
        const k = M.clave(nombre);
        st.descansos[k] = seg;
        ses.ejercicios.forEach((x) => { if (M.clave(x.nombre) === k) x.descanso = seg; });
      }
    });
    if (otro) App.confirmar("Ya tienes «" + otro + "»", "Si sigues, los dos pasan a ser el mismo ejercicio en el plan y en el historial, y después no se pueden separar.", "Juntarlos", cambia);
    else cambia();
  };
  App.acciones.omitir = (el) => {
    const s = actual(), i = Number(el.dataset.ej), e = s.ejercicios[i];
    e.omitido = !e.omitido;
    App.guardar();
    App.cerrarDialogo();
    repintaEj(s, i, '#cuaderno .ej[data-ej="' + i + '"] [data-a="opciones"]');
  };
  App.acciones.moverEj = (el) => {
    const s = actual(), i = Number(el.dataset.ej), j = i + Number(el.dataset.d);
    if (j < 0 || j >= s.ejercicios.length) return;
    const e = s.ejercicios.splice(i, 1)[0];
    s.ejercicios.splice(j, 0, e);
    App.guardar();
    App.cerrarDialogo();
    App.pintar({ quieto: true });
    const f = $('#cuaderno .ej[data-ej="' + j + '"] [data-a="opciones"]');
    if (f) { f.focus({ preventScroll: true }); f.closest(".ej").scrollIntoView({ block: "nearest" }); }
  };
  App.acciones.quitarEj = (el) => {
    const s = actual(), i = Number(el.dataset.ej), nombre = s.ejercicios[i].nombre;
    App.cerrarDialogo();
    App.conDeshacer("«" + nombre + "» quitado de este entreno", () => { s.ejercicios.splice(i, 1); });
  };

  /* nombres conocidos (plan e historial) para proponer al escribir */
  function nombres() {
    const m = new Map(), pon = (t) => { const k = M.clave(t); if (k && !m.has(k)) m.set(k, t); };
    PLAN.rutinas.forEach((r) => Object.keys(r.dias).forEach((d) => r.dias[d].ejercicios.forEach((e) => pon(M.nombreDe(S().alias, e.nombre)))));
    Object.keys(S().edits).forEach((k) => (S().edits[k].ejercicios || []).forEach((e) => pon(e.nombre)));
    S().sesiones.forEach((s) => s.ejercicios.forEach((e) => pon(e.nombre)));
    return Array.from(m.values()).sort((a, b) => a.localeCompare(b, "es"));
  }
  App.nombres = nombres;
  const opciones = () => '<datalist id="lista-ej">' + nombres().map((t) => '<option value="' + esc(t) + '">').join("") + "</datalist>";
  /* ejercicio del plan que se llama así ahora o, si no hay ninguno, el que se llamaba así de origen */
  function enPlan(nombre) {
    const k = M.clave(nombre), todos = [].concat.apply([], PLAN.rutinas.map((r) => [].concat.apply([], Object.keys(r.dias).map((d) => r.dias[d].ejercicios))));
    const e = todos.find((x) => M.clave(M.nombreDe(S().alias, x.nombre)) === k) || todos.find((x) => M.clave(x.nombre) === k);
    return e ? Object.assign({}, e, M.clave(e.nombre) !== k ? { base: e.nombre } : null) : null;
  }
  /* ejercicio suelto para un entreno: hereda del plan el salto de peso, la unidad y el descanso si existe con ese nombre */
  function ejercicioSuelto(s, nombre, series, lo, hi, extra) {
    const base = Object.assign({}, enPlan(nombre) || {});
    ["prog", "tope", "calib", "basico", "prio", "opc"].forEach((k) => delete base[k]);
    const def = Object.assign(base, { id: App.uid("x"), nombre, series, lo, hi });
    const e = M.ejercicioSesion(PLAN, semDe(s), def, ctxDe(s), extra);
    while (e.series.length > series) e.series.pop();
    while (e.series.length < series) e.series.push({ kg: "", reps: "", rir: "", ok: false, p: Object.assign({}, e.series[e.series.length - 1].p) });
    return e;
  }

  App.acciones.nuevoEj = () => {
    App.dialogo('<form class="dlg-c" data-envio="nuevoEj"><h2>Añadir ejercicio</h2><label class="campo"><span>Ejercicio</span><input class="entrada" name="nombre" data-i="nombreEj" list="lista-ej" autocomplete="off" autocapitalize="sentences" required autofocus></label>' + opciones() +
      '<div class="editor-fila"><label class="campo"><span>Series</span><input class="entrada cifra" name="series" inputmode="numeric" value="3"></label><label class="campo"><span>Reps desde</span><input class="entrada cifra" name="lo" inputmode="numeric" value="8"></label>' +
      '<label class="campo"><span>Reps hasta</span><input class="entrada cifra" name="hi" inputmode="numeric" value="12"></label></div><p class="peq-txt">Si ya lo has hecho otras veces, la app propone los kilos a partir de tu historial.</p>' +
      '<div class="botones"><button class="btn pri" type="submit">Añadir</button><button class="btn" type="button" data-a="cerrarDlg">Cancelar</button></div></form>');
  };
  App.envios.nuevoEj = (form, datos) => {
    const s = actual(), nombre = s && nombreEscrito(form);
    if (!nombre) return;
    const series = Math.max(1, Math.min(12, App.leer(datos.get("series"), true) || 3)), lo = Math.max(1, App.leer(datos.get("lo"), true) || 8), hi = Math.max(lo, App.leer(datos.get("hi"), true) || lo);
    s.ejercicios.push(ejercicioSuelto(s, nombre, series, lo, hi, { extra: true }));
    App.guardar();
    App.cerrarDialogo();
    App.pintar({ quieto: true });
    const i = s.ejercicios.length - 1, sec = $('#cuaderno .ej[data-ej="' + i + '"]'), f = $(celda(i, 0, '[data-c="kg"]'));
    if (sec) sec.scrollIntoView({ block: "center" });
    if (f) f.focus({ preventScroll: true });
  };
  App.acciones.cambiarEj = (el) => {
    const s = actual(), i = Number(el.dataset.ej), e = s.ejercicios[i];
    App.dialogo('<form class="dlg-c" data-envio="cambiaEj" data-ej="' + i + '"><h2>Cambiar ejercicio</h2><p class="peq-txt">Solo para este entreno. Para cambiarlo en el plan, usa «Editar día» en la pestaña «Plan».</p>' +
      '<label class="campo"><span>Ejercicio nuevo</span><input class="entrada" name="nombre" data-i="nombreEj" list="lista-ej" autocomplete="off" required autofocus value="' + esc(e.nombre) + '"></label>' + opciones() +
      '<div class="botones"><button class="btn pri" type="submit">Cambiar</button><button class="btn" type="button" data-a="cerrarDlg">Cancelar</button></div></form>');
  };
  App.envios.cambiaEj = (form, datos) => {
    const s = actual(), i = Number(form.dataset.ej), e = s && s.ejercicios[i], nombre = e && nombreEscrito(form);
    if (!nombre) return;
    const conDatos = e.series.some((x) => x.ok || M.num(x.kg) > 0 || M.num(x.reps) > 0);
    if (conDatos) e.nombre = nombre;
    else s.ejercicios[i] = Object.assign(ejercicioSuelto(s, nombre, e.series.length, e.lo || 8, e.hi || 12, e.extra ? { extra: true } : null), { nota: e.nota || "", cambiado: true });
    App.guardar();
    App.cerrarDialogo();
    repintaEj(s, i, '#cuaderno .ej[data-ej="' + i + '"] [data-a="opciones"]');
  };

  App.acciones.terminar = () => {
    const s = actual();
    if (!s) return;
    s.fin = Date.now();
    App.guardar();
    App.finDescanso(true);
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    App.ui.recien = s.id;
    App.ir("#/s/" + s.id + "/fin");
  };
  App.acciones.borrarSes = () => {
    const s = actual();
    if (!s) return;
    const destino = s.fin ? "#/progreso" : "#/hoy", antes = JSON.stringify(S());
    App.S.sesiones = S().sesiones.filter((x) => x.id !== s.id);
    App.guardar();
    App.ir(destino);
    App.aviso("Entreno borrado", () => { App.S = M.normalizar(JSON.parse(antes), PLAN); App.guardar(); App.pintar({ quieto: true }); });
  };
})();
