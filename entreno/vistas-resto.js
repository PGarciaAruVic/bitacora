/* Apps de entreno · pantallas de consulta y ajustes: plan, editar un día, progreso, un ejercicio, cuerpo y «Más». */
(function () {
  "use strict";
  const App = window.App, M = App.M, G = App.G, PLAN = App.PLAN, esc = App.esc, $ = App.$, n = App.n, I = App.I;
  const S = () => App.S;
  const limite = (v, a, b) => Math.max(a, Math.min(b, v));
  const porFecha = (a, b) => (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : (a.ini || 0) - (b.ini || 0));
  const copia = (x) => JSON.parse(JSON.stringify(x));
  const diaEnVariante = (diaId) => { for (const v of PLAN.variantes) { const k = v.dias.indexOf(diaId); if (k >= 0) return k + 1; } return 0; };
  /* los gráficos se dibujan como texto y se les da vida (cruz y etiqueta) cuando ya están en la página */
  let graficos = [];
  function grafico(id, puntos, opts) {
    const g = G.linea(puntos, Object.assign({ ancho: 340, alto: 170 }, opts));
    if (!g.svg) return "";
    graficos.push({ id, pts: g.pts });
    return '<div class="graf" id="' + id + '">' + g.svg + "</div>";
  }
  const activarGraficos = () => { graficos.forEach((g) => { const el = document.getElementById(g.id); if (el) G.activar(el, g.pts, 340); }); graficos = []; };

  /* cabecera de una pestaña: en los estilos con foto el texto va debajo, para no taparla */
  const cabecera = (foto, titulo, texto) => {
    const h1 = "<h1>" + esc(titulo) + "</h1>", sub = texto ? '<p class="sub">' + esc(texto) + "</p>" : "";
    return App.foto(foto) ? App.portada(foto, h1) + sub : App.portada(foto, h1 + sub);
  };

  /* ---------- plan ---------- */
  App.vistas.plan = {
    pinta() {
      const st = S(), tot = PLAN.semanasTotal, sem = limite(App.ui.planSem || st.sem, 1, tot), w = PLAN.semanas[sem - 1] || {};
      const varId = App.ui.planVar || M.varianteDe(PLAN, st, st.sem), vari = PLAN.variantes.find((v) => v.id === varId) || PLAN.variantes[0];
      const rIdx = M.rutinaIdx(PLAN, sem), conRir = PLAN.rutinas.some((r) => Object.keys(r.dias).some((d) => r.dias[d].ejercicios.some((e) => Array.isArray(e.prog))));
      let h = cabecera("plan", PLAN.titulo, PLAN.objetivo);

      h += '<section class="bloque"><h2>Las ' + tot + " semanas</h2>" + PLAN.bloques.map((b, i) => {
        let celdas = "";
        for (let s = b.desde; s <= b.hasta; s++) {
          const x = PLAN.semanas[s - 1] || {}, extra = x.descarga ? "Descarga" : x.aj > 0 ? "+1 serie" : x.aj < 0 ? "−1 serie" : "";
          celdas += '<button class="sem-celda' + (s === st.sem ? " actual" : "") + '" data-a="planSem" data-s="' + s + '" data-f="ps' + s + '" aria-label="Semana ' + s + '" aria-description="' +
            esc("RIR " + (x.rir || "") + (extra ? ", " + extra.toLowerCase() : "") + (s === st.sem ? ", semana en la que estás" : "")) + '" aria-pressed="' + (s === sem) + '"><b>' + s + "</b><span>RIR " + esc(x.rir || "") + "</span>" + (extra ? "<span>" + extra + "</span>" : "") + "</button>";
        }
        return '<div class="sem-bloque"><h3>Bloque ' + (i + 1) + ", " + esc(b.nombre) + '</h3><p class="peq-txt">' + esc(b.objetivo || "") + '</p><div class="sem-rejilla">' + celdas + "</div></div>";
      }).join("") + '<p class="peq-txt">El punto marca la semana en la que estás. Toca una semana para ver sus series.</p></section>';

      h += '<section class="bloque"><h2>Semana ' + sem + '</h2><dl class="ficha"><div><dt>Esfuerzo</dt><dd>RIR ' + esc(w.rir || "") + "</dd></div>" + (w.descarga ? "<div><dt>Semana de</dt><dd>Descarga</dd></div>" : "") + "</dl>" +
        (w.nota ? '<p class="nota-sem">' + esc(w.nota) + "</p>" : "") + (w.cardio ? "<p><strong>Cardio:</strong> " + esc(w.cardio) + ".</p>" : "") + "</section>";

      if (PLAN.variantes.length > 1) {
        h += '<div class="bloque"><fieldset class="seg" aria-label="Reparto de la semana">' + PLAN.variantes.map((v) => "<label>" + esc(v.nombre) + '<input type="radio" name="planVar" data-i="planVar" data-f="pv-' + v.id + '" value="' + v.id + '"' + (v.id === vari.id ? " checked" : "") + "></label>").join("") +
          "</fieldset>" + (vari.reparto ? '<p class="peq-txt">' + esc(vari.reparto) + "</p>" : "") + "</div>";
      } else if (vari.reparto) h += '<p class="peq-txt">' + esc(vari.reparto) + "</p>";

      vari.dias.forEach((id, k) => {
        const d = M.diaPlan(PLAN, st.edits, sem, id, st.alias);
        h += '<section class="plan-dia"><div class="fila-h"><div class="crece"><h2>Día ' + (k + 1) + ". " + esc(d.titulo) + "</h2>" + (d.foco ? '<p class="peq-txt">' + esc(d.foco) + "</p>" : "") + "</div>" +
          '<a class="btn peq" href="#/dia/' + rIdx + "/" + encodeURIComponent(id) + '">Editar día ' + (k + 1) + "</a></div>" +
          '<table class="tabla"><thead><tr><th>Ejercicio</th><th class="num">Series × reps</th>' + (conRir ? '<th class="num">RIR</th>' : "") + "</tr></thead><tbody>" + d.ejercicios.map((e) => {
            const p = M.prescribir(PLAN, sem, e, { sesiones: [] });
            return "<tr><td>" + esc(e.nombre) + (e.opc ? ' <span class="etq">Opcional</span>' : "") + '</td><td class="num">' + esc(M.objetivoTxt(p)) + "</td>" + (conRir ? '<td class="num">' + esc(p.rir || "") + "</td>" : "") + "</tr>";
          }).join("") + "</tbody></table>" + (d.opcional ? '<p class="peq-txt">Día opcional: no cuenta para completar la semana.</p>' : "") + (d.editado ? '<p class="peq-txt">Has cambiado este día respecto a la propuesta inicial.</p>' : "") + "</section>";
      });

      /* series por músculo */
      const V = M.volumenSemana(PLAN, st.edits, sem, vari.id), A = PLAN.anterior ? M.volumen([].concat.apply([], PLAN.anterior.dias)) : null;
      const claves = Object.keys(M.MUSCULOS).filter((k) => (V[k] || 0) > 0 || (A && (A[k] || 0) > 0)), tope = Math.max(1, ...claves.map((k) => Math.max(V[k] || 0, A ? A[k] || 0 : 0)));
      h += '<section class="bloque"><h2>Series por músculo, semana ' + sem + '</h2><p class="peq-txt">Cada serie cuenta 1 para el músculo principal y 0,5 para los que ayudan.</p>' +
        (A ? '<p class="leyenda"><span><i class="m-barra"></i>Este plan, ' + esc(vari.nombre) + '</span><span><i class="m-marca"></i>' + esc(PLAN.anterior.nombre) + "</span></p>" : "") +
        '<div class="vol">' + claves.map((k) => '<div class="vol-fila"><span class="vol-n">' + M.MUSCULOS[k] + '</span> <span class="vol-pista"><i class="vol-barra" style="width:' + ((V[k] || 0) / tope) * 100 + '%"></i>' +
          (A ? '<i class="vol-antes" style="left:' + ((A[k] || 0) / tope) * 100 + '%"></i>' : "") + '</span> <span class="vol-v"><b>' + n(V[k] || 0) + "</b>" + (A ? " <small>antes " + n(A[k] || 0) + "</small>" : "") + "</span></div>").join("") + "</div></section>";

      if (PLAN.cambios && PLAN.cambios.length) h += '<section class="bloque"><h2>Qué cambia respecto a tu tabla</h2><ul class="razones">' + PLAN.cambios.map((t) => "<li>" + esc(t) + "</li>").join("") + "</ul></section>";
      /* lo largo va plegado: se abre al tocar y se queda como lo dejes mientras la app siga abierta */
      const pliegue = (k, titulo, cuenta, dentro) => '<details class="pliegue" data-pliegue="' + k + '"' + (App.abierto(k) ? " open" : "") + "><summary><h2>" + titulo + '</h2><span class="pliegue-n">' + cuenta + "</span></summary>" + dentro + "</details>";
      if (PLAN.porque && PLAN.porque.length) h += pliegue("porque", "Por qué está hecho así", App.plural(PLAN.porque.length, "motivo", "motivos"), '<ul class="razones">' + PLAN.porque.map((t) => "<li>" + esc(t) + "</li>").join("") + "</ul>");
      const fuentes = (PLAN.fuentes || []).filter((f) => /^https:\/\//.test(f.u));
      if (fuentes.length) {
        h += pliegue("fuentes", "Estudios consultados", App.plural(fuentes.length, "estudio", "estudios"), '<ul class="fuentes">' + fuentes.map((f) => {
          const p = String(f.t).split(" · ");
          return '<li><a href="' + esc(f.u) + '" target="_blank" rel="noopener noreferrer">' + esc(p[0]) + "</a>" + (p.length > 1 ? "<br>" + esc(p.slice(1).join(", ")) : "") + "</li>";
        }).join("") + "</ul>");
      }
      return h;
    }
  };
  App.acciones.planSem = (el) => { App.ui.planSem = Number(el.dataset.s); App.pintar({ quieto: true }); };
  App.entradas.planVar = (el, fin) => { if (fin && el.checked) { App.ui.planVar = el.value; App.pintar({ quieto: true }); } };

  /* ---------- editar un día del plan ---------- */
  const claveEd = () => { const a = App.ruta().a; return a[0] + ":" + a[1]; };
  /* ejercicios del día con los nombres de la persona: los suyos si lo ha editado o, si no (o si se piden los del plan), los de la propuesta */
  const ejsDia = (delPlan) => { const a = App.ruta().a; return M.ejerciciosDia(PLAN, delPlan ? {} : S().edits, Number(a[0]), a[1], S().alias); };
  /* la copia editable del día se crea con el primer cambio */
  function editable() {
    const st = S(), k = claveEd();
    if (!st.edits[k]) st.edits[k] = { ejercicios: copia(ejsDia(true)) };
    return st.edits[k].ejercicios;
  }
  const canon = (x) => JSON.stringify(x, (k, v) => (v && typeof v === "object" && !Array.isArray(v) ? Object.keys(v).sort().reduce((o, c) => { o[c] = v[c]; return o; }, {}) : v));
  /* guarda y repinta; un día que vuelve a quedar igual que la propuesta deja de contar como editado, para que siga al plan si este cambia */
  function guardaEd() {
    const st = S(), k = claveEd();
    if (st.edits[k] && canon(st.edits[k].ejercicios) === canon(ejsDia(true))) delete st.edits[k];
    App.guardar();
    App.pintar({ quieto: true });
  }
  const EJ_NUEVO = "Ejercicio nuevo";
  App.vistas.dia = {
    tab: "plan",
    pinta(rIdx, diaId) {
      const r = PLAN.rutinas[Number(rIdx)], o = r && r.dias[diaId];
      if (!o) return null;
      const st = S(), ejs = ejsDia(), k = diaEnVariante(diaId), q = App.ui.pregunta;
      let h = '<header class="cab">' + App.volver("#/plan", ["#/plan"]) + "<h1>Editar día " + (k || "") + '</h1><p class="sub">' + esc(o.titulo) + "</p></header>" +
        '<p class="peq-txt">Los cambios valen para este día ' + (PLAN.rutinas.length > 1 ? "en las semanas " + r.desde + " a " + r.hasta : "en todas las semanas del plan") + ". El descanso es de cada ejercicio y cambia en todos los días donde aparece. Los entrenos que ya has apuntado no cambian.</p>";
      h += '<datalist id="lista-ej">' + App.nombres().map((t) => '<option value="' + esc(t) + '">').join("") + '</datalist><ol class="editor">' + ejs.map((e, i) => {
        const nom = esc(e.nombre), d = ' data-k="' + i + '"';
        const campo = (rot, c, aria, v, ph) => '<label class="campo"><span>' + rot + '</span><input class="entrada cifra" data-i="edNum" data-c="' + c + '"' + d + ' aria-label="' + aria + " de " + nom + '" inputmode="' + (c === "inc" ? "decimal" : "numeric") + '" value="' + (v == null ? "" : n(v)) + '"' + (ph ? ' placeholder="' + ph + '"' : "") + "></label>";
        return '<li class="editor-ej"><label class="campo"><span>Ejercicio ' + (i + 1) + '</span><input class="entrada" data-i="edNombre"' + d + ' data-f="en' + i + '" list="lista-ej" autocomplete="off" value="' + nom + '"></label>' +
          (q && q.k === M.clave(e.nombre)
            ? '<div class="pregunta"><p>¿Es el mismo ejercicio que «' + esc(q.visto) + '» con otro nombre?</p><p class="peq-txt">Si lo es, conserva su historial y cambia de nombre en todo el plan. Si es otro, solo se cambia en este día.</p>' +
              '<div class="botones"><button class="btn peq" data-a="edMismo">Es el mismo ejercicio</button><button class="btn peq" data-a="edOtro">Es otro ejercicio</button></div></div>'
            : "") +
          (Array.isArray(e.prog)
            ? '<p class="peq-txt">Sus series y repeticiones cambian cada semana según el plan (' + esc(e.prog.join(", ").replace(/x/g, " × ").replace(/@/g, " a RPE ")) + ').</p><div class="botones"><button class="btn peq" data-a="edFijo"' + d + ">Usar series y repeticiones fijas</button></div>"
            : '<div class="editor-fila">' + campo("Series", "series", "Series", e.series) + campo("Reps desde", "lo", "Repeticiones mínimas", e.lo) + campo("Reps hasta", "hi", "Repeticiones máximas", e.hi) + "</div>" +
              '<div class="editor-fila">' + campo("Salto de peso (kg)", "inc", "Salto de peso", e.inc, n(M.incDe(e))) + "</div>") +
          '<div class="tiempo fila-h"><span class="rotulo crece">Descanso entre series</span>' + App.selectorTiempo(M.descansoDe(e, st.descansos), "edDescanso", d + ' data-f="ed' + i + '"', nom) + "</div>" +
          '<div class="botones"><button class="btn peq" data-a="edMover" data-d="-1"' + d + ' data-f="es' + i + '" aria-label="Subir ' + nom + '"' + (i === 0 ? " disabled" : "") + ">" + I.arriba + '</button><button class="btn peq" data-a="edMover" data-d="1"' + d + ' data-f="eb' + i + '" aria-label="Bajar ' + nom + '"' + (i === ejs.length - 1 ? " disabled" : "") + ">" + I.abajo +
          '</button><button class="btn peq" data-a="edQuitar"' + d + ' aria-label="Quitar ' + nom + '">' + I.quitar + "Quitar</button></div></li>";
      }).join("") + "</ol>";
      h += '<button class="btn ancho" data-a="edNuevo">' + I.mas + "Añadir ejercicio</button>";
      if (st.edits[claveEd()] || ejs.some((e) => M.clave(e.nombre) in st.descansos)) h += '<button class="btn ancho" data-a="edRestaurar">Restaurar la propuesta</button>';
      return h;
    }
  };
  /* Aquí cambiar el nombre es poner otro ejercicio en ese hueco. Si el nombre es nuevo, se pregunta si es el mismo ejercicio que se llama
     de otra forma; mientras no se diga que sí, el historial, los kilos de partida y las indicaciones del anterior no pasan al nuevo. */
  App.entradas.edNombre = (el, fin) => {
    if (!fin) return;
    const st = S(), i = Number(el.dataset.k), t = App.limpio(el.value), ahora = ejsDia()[i], kN = M.clave(t);
    if (!ahora || !kN || t === ahora.nombre) {
      App.pintar({ quieto: true });
      if (ahora && t && !kN) App.aviso("El nombre necesita alguna letra o algún número.");
      return;
    }
    const visto = ahora.nombre, kV = M.clave(visto);
    App.ui.pregunta = null;
    if (kN === kV) M.renombrar(st, visto, t, PLAN);
    else {
      const conocido = App.nombres().some((x) => M.clave(x) === kN), ejs = editable(), e = ejs[i], suyo = {};
      e.nombre = t;
      ["base", "nota", "calib", "kg0"].forEach((c) => { if (c in e) { suyo[c] = e[c]; delete e[c]; } });
      if (visto === EJ_NUEVO) {
        /* el descanso que se le puso antes de tener nombre se queda con él */
        if (kV in st.descansos && !(kN in st.descansos)) st.descansos[kN] = st.descansos[kV];
        if (!ejs.some((x) => M.clave(x.nombre) === kV)) delete st.descansos[kV];
      } else if (!conocido) App.ui.pregunta = { k: kN, visto, suyo };
    }
    guardaEd();
  };
  App.acciones.edOtro = () => { App.ui.pregunta = null; App.pintar({ quieto: true }); };
  App.acciones.edMismo = () => {
    const q = App.ui.pregunta, e = q && editable().find((x) => M.clave(x.nombre) === q.k);
    App.ui.pregunta = null;
    if (e) {
      const t = e.nombre;
      Object.assign(e, q.suyo, { nombre: q.visto });
      M.renombrar(S(), q.visto, t, PLAN);
      guardaEd();
      App.aviso("«" + q.visto + "» ahora se llama «" + t + "»");
    } else App.pintar({ quieto: true });
  };
  /* el descanso es del ejercicio, no del día: vale en todos los días donde aparezca */
  App.acciones.edDescanso = (el) => {
    const st = S(), i = Number(el.dataset.k), e = ejsDia()[i];
    if (!e) return;
    const k = M.clave(e.nombre), seg = App.pasoTiempo(M.descansoDe(e, st.descansos), Number(el.dataset.d));
    if (seg === M.descansoDe(e)) delete st.descansos[k]; else st.descansos[k] = seg;
    guardaEd();
    const f = $('[data-f="ed' + i + '"][data-d="' + el.dataset.d + '"]:not([disabled])') || $('[data-f="ed' + i + '"]:not([disabled])');
    if (f) f.focus({ preventScroll: true });
  };
  App.entradas.edNum = (el, fin) => {
    if (!fin) return;
    const e = editable()[Number(el.dataset.k)], c = el.dataset.c, v = App.leer(el.value, c !== "inc");
    if (!e) return;
    if (c === "inc") { if (v > 0) e.inc = v; else delete e.inc; }
    else if (v >= 1) { e[c] = Math.min(c === "series" ? 12 : 100, v); if (c === "lo" && e.hi < e.lo) e.hi = e.lo; if (c === "hi" && e.hi < e.lo) e.lo = e.hi; }
    guardaEd();
  };
  App.acciones.edMover = (el) => {
    const ejs = editable(), i = Number(el.dataset.k), j = i + Number(el.dataset.d);
    if (j < 0 || j >= ejs.length) return;
    ejs.splice(j, 0, ejs.splice(i, 1)[0]);
    guardaEd();
    const f = $('[data-f="' + (Number(el.dataset.d) < 0 ? "es" : "eb") + j + '"]');
    if (f) f.focus({ preventScroll: true });
  };
  App.acciones.edQuitar = (el) => { const i = Number(el.dataset.k); App.conDeshacer("«" + ejsDia()[i].nombre + "» quitado de este día", () => { editable().splice(i, 1); }); };
  App.acciones.edFijo = (el) => { const e = editable()[Number(el.dataset.k)]; ["prog", "tope", "calib"].forEach((k) => delete e[k]); guardaEd(); };
  App.acciones.edNuevo = () => {
    const ejs = editable();
    ejs.push({ id: App.uid("e"), nombre: EJ_NUEVO, series: 3, lo: 8, hi: 12 });
    guardaEd();
    const f = $('[data-f="en' + (ejs.length - 1) + '"]');
    if (f) { f.focus(); f.select(); }
  };
  App.acciones.edRestaurar = () => App.conDeshacer("Día restaurado a la propuesta inicial", () => {
    App.ui.pregunta = null;
    delete S().edits[claveEd()];
    ejsDia(true).forEach((e) => { delete S().descansos[M.clave(e.nombre)]; });
  });

  /* ---------- progreso ---------- */
  const contable = (s) => !!s.fin || App.tieneAlgo(s);
  App.vistas.progreso = {
    pinta() {
      const st = S(), hoy = App.hoy(), ses = st.sesiones.filter(contable).sort(porFecha);
      let h = cabecera("fin", "Progreso");
      if (!ses.length) return h + '<p>Aquí verás tu constancia, tus marcas y la evolución de cada ejercicio en cuanto apuntes el primer entreno.</p><div class="botones"><a class="btn pri" href="#/hoy">Ir a la semana</a></div>';
      const racha = M.racha(ses, hoy), mes = ses.filter((s) => M.diasEntre(s.fecha, hoy) < 30 && M.diasEntre(s.fecha, hoy) >= 0).length;
      h += '<div class="cifras"><div><b>' + racha + "</b><span>" + (racha === 1 ? "semana seguida" : "semanas seguidas") + "</span></div><div><b>" + mes + "</b><span>" + (mes === 1 ? "entreno" : "entrenos") + " en los últimos 30 días</span></div><div><b>" + ses.length +
        "</b><span>" + (ses.length === 1 ? "entreno apuntado" : "entrenos apuntados") + "</span></div></div>";

      const W = M.semanas(ses, hoy, 12);
      h += '<section class="bloque"><h2>Constancia</h2><div class="const">' + W.map((x, i) => {
        const t = "Semana del " + App.fecha(x.lunes) + ": " + (x.n ? App.plural(x.n, "entreno", "entrenos") : "sin entrenos");
        return '<button class="const-col' + (x.n ? "" : " vacia") + (i === W.length - 1 ? " esta" : "") + '" data-a="constSel" data-t="' + esc(t) + '" aria-label="' + esc(t) + '">' + "<i></i>".repeat(Math.min(x.n, 7)) + "<em>" + Number(x.lunes.slice(8)) + "</em></button>";
      }).join("") + '</div><p class="peq-txt" id="const-det" role="status">Cada marca es un entreno. Las 12 últimas semanas, del ' + App.fecha(W[0].lunes) + " a hoy. Toca una semana para ver el detalle.</p></section>";

      /* ejercicios */
      const nombres = new Map();
      ses.forEach((s) => s.ejercicios.forEach((e) => { if (M.setsValidos(e).length) nombres.set(M.clave(e.nombre), e.nombre); }));
      const delPlan = new Set();
      PLAN.rutinas.forEach((r) => Object.keys(r.dias).forEach((d) => r.dias[d].ejercicios.forEach((e) => delPlan.add(M.clave(M.nombreDe(st.alias, e.nombre))))));
      Object.keys(st.edits).forEach((k) => (st.edits[k].ejercicios || []).forEach((e) => delPlan.add(M.clave(e.nombre))));
      const filas = Array.from(nombres, (par) => { const hi = M.historial(ses, par[1]); return { k: par[0], nombre: par[1], h: hi, u: hi[hi.length - 1] }; }).filter((x) => x.u).sort((a, b) => (a.u.fecha < b.u.fecha ? 1 : a.u.fecha > b.u.fecha ? -1 : a.nombre.localeCompare(b.nombre, "es")));
      const fila = (x) => '<li><a class="fila" href="#/e/' + encodeURIComponent(x.k) + '"><div class="crece"><strong>' + esc(x.nombre) + "</strong><small>" + esc(App.resumenSets(x.u.sets)) + ", " + (M.diasEntre(x.u.fecha, hoy) > 60 ? "el " + App.fecha(x.u.fecha) : App.hace(M.diasEntre(x.u.fecha, hoy))) + "</small></div>" +
        (x.h.length > 1 && x.u.best > 0 ? G.chispa(x.h.slice(-12).map((y) => y.best)) : "") + "</a></li>";
      const mios = filas.filter((x) => delPlan.has(x.k)), otros = filas.filter((x) => !delPlan.has(x.k));
      if (filas.length) {
        h += '<section class="bloque"><h2>Ejercicios</h2><p class="peq-txt">Última sesión de cada uno y tendencia de la marca estimada.</p>' + (mios.length ? '<ul class="lista">' + mios.map(fila).join("") + "</ul>" : "") +
          (otros.length ? (mios.length ? '<details><summary class="btn peq plano">Otros ejercicios que has apuntado (' + otros.length + ')</summary><ul class="lista">' + otros.map(fila).join("") + "</ul></details>" : '<ul class="lista">' + otros.map(fila).join("") + "</ul>") : "") + "</section>";
      }

      /* historial */
      const rec = ses.slice().reverse(), ver = App.ui.histTodo ? rec : rec.slice(0, 12);
      h += '<section class="bloque"><h2>Historial</h2><ul class="lista hist">' + ver.map((s) => {
        const c = App.conteo(s), otro = s.fecha.slice(0, 4) !== hoy.slice(0, 4);
        return '<li><a class="fila" href="#/s/' + encodeURIComponent(s.id) + '"><div class="fecha">' + Number(s.fecha.slice(8)) + "<small>" + App.fecha(s.fecha, "mes") + (otro ? " " + s.fecha.slice(0, 4) : "") + '</small></div><div class="crece"><strong>' + esc(s.titulo || "Entreno") +
          "</strong><small>" + (s.fin ? "" : "A medias. ") + App.plural(c.series, "serie", "series") + (s.nota && String(s.nota).trim() ? ". " + esc(String(s.nota).trim().slice(0, 60)) : "") + "</small></div></a></li>";
      }).join("") + "</ul>" + (rec.length > ver.length ? '<button class="btn ancho" data-a="histTodo">Ver los ' + rec.length + " entrenos</button>" : "") + "</section>";
      return h;
    }
  };
  App.acciones.constSel = (el) => { const d = $("#const-det"); if (d) d.textContent = el.dataset.t; };
  App.acciones.histTodo = () => { App.ui.histTodo = true; App.pintar({ quieto: true }); };

  /* ---------- un ejercicio ---------- */
  App.vistas.e = {
    tab: "progreso",
    pinta(k) {
      const st = S();
      let nombre = null;
      st.sesiones.forEach((s) => s.ejercicios.forEach((e) => { if (M.clave(e.nombre) === k) nombre = e.nombre; }));
      const h0 = nombre ? M.historial(st.sesiones, nombre) : [];
      if (!h0.length) return null;
      const sets = [].concat.apply([], h0.map((x) => x.sets.filter((s) => s.reps > 0)));
      const pesada = sets.reduce((a, s) => (!a || s.kg > a.kg || (s.kg === a.kg && s.reps > a.reps) ? s : a), null), mejor = Math.max(0, ...h0.map((x) => x.best));
      let h = '<header class="cab">' + App.volver("#/progreso", ["#/progreso", "#/s/"]) + "<h1>" + esc(nombre) + '</h1><p class="sub">' + App.plural(h0.length, "sesión", "sesiones") + ", la última " + App.hace(M.diasEntre(h0[h0.length - 1].fecha, App.hoy())) + "</p></header>";
      if (pesada && pesada.kg > 0) {
        h += '<div class="cifras dos"><div><b>' + n(pesada.kg) + " kg</b><span>mejor peso, a " + App.plural(pesada.reps, "repetición", "repeticiones") + "</span></div><div><b>" + n(Math.round(mejor * 10) / 10) + " kg</b><span>mejor marca estimada a 1 repetición</span></div></div>";
        if (h0.length > 1) {
          h += '<section class="bloque"><h2>Marca estimada</h2>' + grafico("g-ej", h0.map((x) => ({ t: App.diaNum(x.fecha), v: Math.round(x.best * 10) / 10, rot: App.fecha(x.fecha), det: App.resumenSets(x.sets) })), { titulo: "Marca estimada de " + nombre, fmt: (v) => n(v) + " kg" }) +
            '<p class="peq-txt">Sale de los kilos, las repeticiones y el RIR de la mejor serie de cada día. Sirve para ver la tendencia, no es tu máximo real.</p></section>';
        } else h += '<p class="peq-txt">Con un entreno más verás aquí la línea de progreso.</p>';
      }
      h += '<section class="bloque"><h2>Todas las sesiones</h2><table class="tabla"><thead><tr><th>Fecha</th><th>Kilos × repeticiones</th><th class="num">RIR</th></tr></thead><tbody>' + h0.slice().reverse().map((x) => {
        const rirs = x.sets.filter((s) => s.rir != null).map((s) => n(s.rir));
        return '<tr><td><a href="#/s/' + encodeURIComponent(x.sid) + '">' + App.fecha(x.fecha) + "</a>" + (x.descarga ? '<br><span class="peq-txt">descarga</span>' : "") + "</td><td>" + esc(App.resumenSets(x.sets)) + '</td><td class="num">' + (rirs.length ? rirs.join(", ") : "") + "</td></tr>";
      }).join("") + "</tbody></table></section>";
      return h;
    },
    lista: activarGraficos
  };

  /* ---------- cuerpo: peso y medidas ---------- */
  const MEDIDAS = { cintura: "Cintura", cadera: "Cadera", muslo: "Muslo", brazo: "Brazo", pecho: "Pecho", hombros: "Hombros", gemelo: "Gemelo", cuello: "Cuello" };
  const medidas = () => (PLAN.medidas && PLAN.medidas.length ? PLAN.medidas : ["cintura", "cadera", "muslo", "brazo"]);
  const diferencia = (ahora, antes, unidad) => { const d = Math.round((ahora - antes) * 10) / 10; return d === 0 ? "Igual" : n(Math.abs(d)) + " " + unidad + (d < 0 ? " menos" : " más"); };
  App.vistas.cuerpo = {
    pinta() {
      const st = S(), hoy = App.hoy(), P = st.peso.slice().sort(porFecha), u = P[P.length - 1], Md = st.medidas.slice().sort(porFecha);
      let h = cabecera("libre", "Cuerpo", "Apunta el peso y las medidas cuando te acuerdes. No hace falta que sea cada día ni cada semana.");
      h += '<section class="bloque"><h2>Peso</h2>';
      if (u) {
        const ant = P[P.length - 2], pri = P[0];
        h += '<div class="peso-ultimo"><b>' + n(u.kg) + '</b><span>kg</span></div><p class="peq-txt">' + App.mayus(u.fecha === hoy ? "hoy" : "el " + App.fecha(u.fecha)) + "." +
          (ant ? " " + diferencia(u.kg, ant.kg, "kg") + " que el " + App.fecha(ant.fecha) + "." : "") + (P.length > 2 ? " " + diferencia(u.kg, pri.kg, "kg") + " que el " + App.fecha(pri.fecha) + ", tu primer registro." : "") + "</p>";
      }
      h += '<form class="campos" data-envio="peso"><label class="campo"><span>Peso (kg)</span><input class="entrada cifra" name="kg" inputmode="decimal" autocomplete="off" required></label>' +
        '<label class="campo"><span>Fecha del peso</span><input class="entrada" type="date" name="fecha" value="' + hoy + '" max="' + hoy + '" required></label><button class="btn pri todo" type="submit">Guardar peso</button></form>';
      if (P.length > 1) h += grafico("g-peso", P.map((x) => ({ t: App.diaNum(x.fecha), v: x.kg, rot: App.fecha(x.fecha) })), { titulo: "Evolución del peso", fmt: (v) => n(v) + " kg" });
      if (P.length) {
        const rec = P.slice().reverse(), ver = App.ui.pesoTodo ? rec : rec.slice(0, 5);
        h += '<ul class="lista">' + ver.map((x) => '<li><div class="fila"><div class="crece">' + App.mayus(App.fecha(x.fecha, "dia")) + '</div><div class="dato">' + n(x.kg) + ' kg</div><button class="ico" data-a="borrarPeso" data-id="' + esc(x.id) + '" aria-label="Borrar el peso del ' + App.fecha(x.fecha) + '">' + I.quitar + "</button></div></li>").join("") + "</ul>" +
          (rec.length > ver.length ? '<button class="btn ancho" data-a="pesoTodo">Ver los ' + rec.length + " registros</button>" : "");
      }
      h += "</section>";

      h += '<section class="bloque"><h2>Medidas</h2>';
      const ids = medidas(), serie = (id) => Md.filter((x) => x.v && M.num(x.v[id]) > 0).map((x) => ({ fecha: x.fecha, v: M.num(x.v[id]) })), con = ids.filter((id) => serie(id).length);
      if (con.length) {
        h += '<div class="medidas-g">' + con.map((id) => { const s = serie(id), a = s[s.length - 1], p = s[0];
          return '<div class="medida"><span>' + MEDIDAS[id] + "</span><b>" + n(a.v) + "<small>cm</small></b>" + (s.length > 1 ? G.chispa(s.map((x) => x.v)) : "") + "<em>" + (s.length > 1 ? diferencia(a.v, p.v, "cm") + " que el " + App.fecha(p.fecha) : App.mayus(App.fecha(a.fecha))) + "</em></div>"; }).join("") + "</div>";
      }
      h += '<form class="campos" data-envio="medidas">' + ids.map((id) => '<label class="campo"><span>' + (MEDIDAS[id] || App.mayus(id)) + ' (cm)</span><input class="entrada cifra" name="' + id + '" inputmode="decimal" autocomplete="off"></label>').join("") +
        '<label class="campo' + (ids.length % 2 ? "" : " todo") + '"><span>Fecha de las medidas</span><input class="entrada" type="date" name="fecha" value="' + hoy + '" max="' + hoy + '" required></label><p class="peq-txt todo">Rellena solo las que te hayas tomado. Mide siempre en el mismo punto y a la misma hora si puedes.</p>' +
        '<button class="btn pri todo" type="submit">Guardar medidas</button></form>';
      if (Md.length) {
        h += '<ul class="lista">' + Md.slice().reverse().slice(0, App.ui.medTodo ? 999 : 5).map((x) => '<li><div class="fila"><div class="crece"><strong>' + App.mayus(App.fecha(x.fecha, "dia")) + "</strong><small>" +
          esc(App.mayus(Object.keys(x.v || {}).map((id) => (MEDIDAS[id] || id).toLowerCase() + " " + n(x.v[id])).join(", "))) + '</small></div><button class="ico" data-a="borrarMedida" data-id="' + esc(x.id) + '" aria-label="Borrar las medidas del ' + App.fecha(x.fecha) + '">' + I.quitar + "</button></div></li>").join("") + "</ul>" +
          (Md.length > 5 && !App.ui.medTodo ? '<button class="btn ancho" data-a="medTodo">Ver los ' + Md.length + " registros</button>" : "");
      }
      return h + "</section>";
    },
    lista: activarGraficos
  };
  const fechaOk = (f) => (/^\d{4}-\d{2}-\d{2}$/.test(f) ? f : App.hoy());
  App.envios.peso = (form, datos) => {
    const kg = App.leer(datos.get("kg")), f = fechaOk(String(datos.get("fecha") || "")), st = S();
    if (!(kg > 0)) { App.aviso("Escribe tu peso en kilos."); return; }
    const mismo = st.peso.find((x) => x.fecha === f);
    if (mismo) mismo.kg = kg; else st.peso.push({ id: App.uid("p"), fecha: f, kg });
    st.peso.sort(porFecha);
    App.guardar();
    App.pintar({ quieto: true });
    App.aviso("Peso guardado");
  };
  App.envios.medidas = (form, datos) => {
    const v = {}, f = fechaOk(String(datos.get("fecha") || "")), st = S();
    medidas().forEach((id) => { const x = App.leer(datos.get(id)); if (x > 0) v[id] = x; });
    if (!Object.keys(v).length) { App.aviso("Escribe al menos una medida."); return; }
    const mismo = st.medidas.find((x) => x.fecha === f);
    if (mismo) mismo.v = Object.assign({}, mismo.v, v); else st.medidas.push({ id: App.uid("m"), fecha: f, v });
    st.medidas.sort(porFecha);
    App.guardar();
    App.pintar({ quieto: true });
    App.aviso("Medidas guardadas");
  };
  App.acciones.borrarPeso = (el) => App.conDeshacer("Peso borrado", () => { App.S.peso = S().peso.filter((x) => x.id !== el.dataset.id); });
  App.acciones.borrarMedida = (el) => App.conDeshacer("Medidas borradas", () => { App.S.medidas = S().medidas.filter((x) => x.id !== el.dataset.id); });
  App.acciones.pesoTodo = () => { App.ui.pesoTodo = true; App.pintar({ quieto: true }); };
  App.acciones.medTodo = () => { App.ui.medTodo = true; App.pintar({ quieto: true }); };

  /* ---------- más: copias, instalación y ajustes ---------- */
  const puedeCompartir = () => { try { return !!navigator.canShare && navigator.canShare({ files: [new File(["{}"], "copia.json", { type: "application/json" })] }); } catch (e) { return false; } };
  App.vistas.mas = {
    pinta() {
      const st = S(), est = App.ui.estadoCopia, tema = App.temaElegido(), acento = App.acento(), estilo = App.estilo(), T = App.temaEstilo(), ult = App.ajuste("copia", "");
      const seg = (rot, nombre, opciones, actual) => '<fieldset class="seg" aria-label="' + rot + '">' + opciones.map((o) => "<label>" + esc(o[1]) + '<input type="radio" name="' + nombre + '" data-i="' + nombre + '" value="' + o[0] + '"' + (actual === o[0] ? " checked" : "") + "></label>").join("") + "</fieldset>";
      const sw = (k, def, rot) => '<label class="interruptor"><span>' + rot + '</span><input type="checkbox" role="switch" data-i="interruptor" data-k="' + k + '"' + (App.ajuste(k, def) ? " checked" : "") + "></label>";
      let h = '<header class="cab"><h1>Más</h1></header>';
      h += '<section class="bloque"><h2>Copia de seguridad</h2><p>Tus datos se guardan solo en este móvil. Si borras los datos del navegador o cambias de móvil, la copia es lo único que los recupera.</p>' +
        '<p class="peq-txt">' + (ult ? "Última copia: " + App.fecha(ult) + "." : "Todavía no has hecho ninguna copia.") + "</p>" +
        '<div class="botones"><button class="btn pri" data-a="exportar">Exportar copia</button>' + (puedeCompartir() ? '<button class="btn" data-a="compartir">Compartir copia</button>' : "") + '<button class="btn" data-a="copiarTexto">Copiar como texto</button></div>' +
        '<div class="botones"><label class="btn">Importar copia<input class="solo-lector" type="file" accept=".json,application/json,text/plain" data-i="importarArchivo"></label></div>' +
        (est ? '<p class="' + (est.error ? "error" : "estado") + '" role="' + (est.error ? "alert" : "status") + '">' + esc(est.msg) + "</p>" : "") +
        '<label class="campo"><span>O pega aquí el texto de una copia</span><textarea class="area baja" id="texto-copia" aria-label="Texto de la copia" autocomplete="off" spellcheck="false"></textarea></label><div class="botones"><button class="btn" data-a="importarTexto">Importar el texto</button></div></section>';

      h += '<section class="bloque"><h2>Instalar en el móvil</h2>' + (App.instalada() ? "<p>La app ya está instalada en este móvil.</p>"
        : (App.ui.instalar ? '<div class="botones"><button class="btn pri" data-a="instalar">Instalar la app</button></div>' : "") +
          '<ol class="pasos"><li>En iPhone, abre esta página en Safari, toca «Compartir» y elige «Añadir a pantalla de inicio».</li><li>En Android, abre el menú de Chrome y elige «Instalar aplicación» o «Añadir a pantalla de inicio».</li>' +
          "<li>Instálala antes de empezar a apuntar: en iPhone, la app instalada guarda sus datos aparte de Safari.</li></ol>") + "</section>";

      const estilos = App.estilos().map((e) => [e, App.TEMAS[e].nombre]);
      h += '<section class="bloque"><h2>Aspecto</h2>' + (estilos.length > 1 ? '<p class="rotulo">Estilo</p>' + seg("Estilo", "estilo", estilos, estilo) : "") +
        '<p class="rotulo">Claro u oscuro</p>' + seg("Tema", "tema", [["auto", "Automático"], ["claro", "Claro"], ["oscuro", "Oscuro"]], tema) +
        '<p class="rotulo" id="rot-disco">' + esc(T.color) + '</p><fieldset class="discos" aria-labelledby="rot-disco">' + T.acentos.map((a) => '<label><i style="--c:' + a[2] + '"></i><input type="radio" name="acento" data-i="acento" value="' + a[0] + '" aria-label="' + a[1] + '"' + (acento === a[0] ? " checked" : "") + "></label>").join("") + "</fieldset>" + creditosFotos(T) + "</section>";

      h += '<section class="bloque"><h2>Durante el entreno</h2><div>' + sw("descanso", true, "Temporizador de descanso al marcar una serie") + sw("vibrar", true, "Vibrar al terminar el descanso") + sw("sonido", false, "Sonido al terminar el descanso") + sw("pantalla", true, "Mantener la pantalla encendida") + "</div></section>";

      h += '<section class="bloque"><h2>Plan</h2><p>' + esc(PLAN.titulo) + ". Ciclo " + st.ciclo + ", semana " + st.sem + " de " + PLAN.semanasTotal + '.</p><div class="botones"><button class="btn" data-a="cicloNuevo">Empezar un ciclo nuevo</button>' +
        (Object.keys(st.edits).length || Object.keys(st.descansos).length ? '<button class="btn" data-a="planOriginal">Restaurar el plan original</button>' : "") + "</div>" +
        (Object.keys(st.edits).length || Object.keys(st.descansos).length ? '<p class="peq-txt">Restaurar deshace tus cambios de ejercicios, series y descansos. Los nombres que hayas cambiado se quedan como están.</p>' : "") + "</section>";

      h += '<section class="bloque"><h2>Tus datos</h2><p class="peq-txt">' + App.plural(st.sesiones.length, "entreno", "entrenos") + ", " + App.plural(st.peso.length, "registro de peso", "registros de peso") + " y " + App.plural(st.medidas.length, "de medidas", "de medidas") +
        '. Nada sale de este móvil si no exportas una copia.</p><div class="botones"><button class="btn" data-a="borrarTodo">Borrar todos los datos</button></div></section>';
      h += '<p class="peq-txt">Entreno de ' + esc(PLAN.nombre) + ". Plan del " + App.fecha(PLAN.version) + ".</p>";
      return h;
    }
  };
  const estado = (msg, error) => { App.ui.estadoCopia = { msg, error: !!error }; App.pintar({ quieto: true }); };
  const nombreCopia = () => "entreno-" + PLAN.perfil + "-" + App.hoy() + ".json";
  const textoCopia = () => JSON.stringify(M.exportar(S(), App.hoy()));
  const copiaHecha = () => { App.aj().copia = App.hoy(); App.guardar(); };
  App.acciones.exportar = () => {
    App.asentar();
    const url = URL.createObjectURL(new Blob([textoCopia()], { type: "application/json" })), a = document.createElement("a");
    a.href = url; a.download = nombreCopia();
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 20000);
    copiaHecha();
    estado("Copia descargada: " + nombreCopia() + ". Guárdala fuera del móvil (correo, Drive o iCloud).");
  };
  App.acciones.compartir = () => {
    App.asentar();
    navigator.share({ files: [new File([textoCopia()], nombreCopia(), { type: "application/json" })], title: "Copia de mis entrenos" }).then(() => { copiaHecha(); estado("Copia compartida."); }).catch(() => {});
  };
  App.acciones.copiarTexto = () => {
    App.asentar();
    const t = textoCopia();
    (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => { copiaHecha(); estado("Copia en el portapapeles. Pégala en una nota o envíatela por mensaje."); })
      .catch(() => { const a = $("#texto-copia"); if (a) { a.value = t; a.select(); } estado("No se ha podido copiar sola. El texto está en el cuadro de abajo: selecciónalo y cópialo."); });
  };
  function importar(texto) {
    let datos;
    try { datos = JSON.parse(texto); } catch (e) { estado("Eso no es una copia de esta app. Comprueba que has pegado el texto completo.", true); return; }
    try {
      const r = M.importar(S(), datos, PLAN), c = r.resumen;
      App.S = r.estado;
      App.guardar();
      App.aplicarAspecto();
      const partes = [];
      if (c.sesiones) partes.push(App.plural(c.sesiones, "entreno", "entrenos"));
      if (c.peso) partes.push(App.plural(c.peso, "peso", "pesos"));
      if (c.medidas) partes.push(App.plural(c.medidas, "registro de medidas", "registros de medidas"));
      if (c.partida) partes.push(App.plural(c.partida, "peso de partida", "pesos de partida"));
      if (c.nombres) partes.push(App.plural(c.nombres, "nombre cambiado", "nombres cambiados"));
      if (c.descansos) partes.push(App.plural(c.descansos, "descanso", "descansos"));
      if (c.dias) partes.push(App.plural(c.dias, "día del plan editado", "días del plan editados"));
      estado(partes.length ? "Importado: " + App.enLista(partes) + "." : "La copia no traía nada nuevo.");
    } catch (e) {
      estado(e && e.message === "perfil" ? "Esta copia es de otra persona y no se ha importado." : "Eso no es una copia de esta app y no se ha importado.", true);
    }
  }
  App.acciones.importarTexto = () => { const a = $("#texto-copia"); if (a && a.value.trim()) importar(a.value); else estado("Pega primero el texto de la copia.", true); };
  App.entradas.importarArchivo = (el, fin) => {
    if (!fin || !el.files || !el.files[0]) return;
    const f = el.files[0];
    (f.text ? f.text() : new Promise((ok, mal) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.onerror = mal; r.readAsText(f); })).then(importar).catch(() => estado("No se ha podido leer el archivo.", true));
  };
  App.acciones.instalar = () => { const ev = App.ui.instalar; if (!ev) return; ev.prompt(); (ev.userChoice || Promise.resolve()).then(() => { App.ui.instalar = null; App.pintar({ quieto: true }); }); };
  /* autor y origen de las fotos del estilo: la licencia CC BY pide citarlos donde se usan */
  function creditosFotos(T) {
    const vistas = new Set(), filas = Object.keys(T.fotos || {}).filter((k) => !vistas.has(T.fotos[k]) && vistas.add(T.fotos[k]) && (T.creditos || {})[k]).map((k) => {
      const c = T.creditos[k], autor = c[3] ? '<a href="' + esc(c[3]) + '" target="_blank" rel="noopener noreferrer">' + esc(c[1]) + "</a>" : esc(c[1]);
      return '<li><a href="' + esc(c[2]) + '" target="_blank" rel="noopener noreferrer">«' + esc(c[0]) + "»</a>, de " + autor + "</li>";
    });
    if (!filas.length) return "";
    return '<details class="ej-guia creditos"><summary>Fotos de este estilo</summary><ul>' + filas.join("") + "</ul>" +
      '<p>Fotos con licencia <a href="https://creativecommons.org/licenses/by/2.0/deed.es" target="_blank" rel="noopener noreferrer">CC BY 2.0</a>, recortadas y viradas de color para la app.</p></details>';
  }

  App.entradas.tema = (el, fin) => { if (fin && el.checked) { App.aj().tema = el.value; App.guardar(); App.aplicarAspecto(); } };
  App.entradas.acento = (el, fin) => {
    if (!fin || !el.checked) return;
    const a = App.aj(), e = App.estilo();
    a.acentos = Object.assign({}, a.acentos, { [e]: el.value });
    if (e === "clasico") a.acento = el.value;
    App.guardar();
    App.aplicarAspecto();
  };
  App.entradas.estilo = (el, fin) => {
    if (!fin || !el.checked) return;
    const a = App.aj();
    /* al cambiar de estilo se guarda el color del clásico que venía de antes, para no perderlo */
    if (App.estilo() === "clasico" && !(a.acentos || {}).clasico) a.acentos = Object.assign({}, a.acentos, { clasico: App.acento() });
    a.estilo = el.value;
    App.guardar();
    App.aplicarAspecto();
    App.pintar({ quieto: true });
    const f = $('input[name="estilo"]:checked');
    if (f) f.focus({ preventScroll: true });
  };
  App.entradas.interruptor = (el, fin) => { if (fin) { App.aj()[el.dataset.k] = el.checked; App.guardar(); } };
  App.acciones.cicloNuevo = () => App.confirmar("Empezar un ciclo nuevo", "Vuelves a la semana 1 del plan y conservas todo tu historial: la app sigue proponiendo los kilos a partir de lo que ya has apuntado.", "Empezar el ciclo " + (S().ciclo + 1), () => {
    const st = S();
    st.ciclo += 1; st.sem = 1;
    App.guardar();
    App.ir("#/hoy");
  });
  App.acciones.planOriginal = () => App.conDeshacer("Plan restaurado", () => { App.S.edits = {}; App.S.descansos = {}; });
  App.acciones.borrarTodo = () => App.confirmar("Borrar todos los datos", "Se borran de este móvil todos tus entrenos, pesos, medidas y ajustes. Si no tienes una copia exportada, no se pueden recuperar.", "Sí, borrar todo", () => {
    try { localStorage.removeItem(App.CLAVE); } catch (e) { /* nada que borrar */ }
    App.S = M.estadoInicial(PLAN, App.hoy());
    App.ui.estadoCopia = null;
    App.guardar();
    App.aplicarAspecto();
    App.ir("#/hoy");
  });
})();
