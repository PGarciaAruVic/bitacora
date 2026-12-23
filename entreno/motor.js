/* Motor de las apps de entreno: cálculo puro, sin pantalla. Lo usan app.js y las pruebas (node --test). */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.Motor = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  /* ---------- utilidades ---------- */
  function num(x) {
    if (typeof x === "number") return isFinite(x) ? x : 0;
    if (x == null) return 0;
    const v = parseFloat(String(x).replace(",", "."));
    return isFinite(v) ? v : 0;
  }
  const vacio = (x) => x == null || String(x).trim() === "";

  /* mismo ejercicio aunque cambien mayúsculas, tildes o espacios */
  const claves = new Map();
  function clave(nombre) {
    const n = String(nombre || "");
    let k = claves.get(n);
    if (k === undefined) {
      k = n.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
      if (claves.size > 2000) claves.clear();
      claves.set(n, k);
    }
    return k;
  }

  /* nombres que la persona ha cambiado: clave del nombre de siempre → nombre nuevo */
  function nombreDe(alias, nombre) { const a = alias && alias[clave(nombre)]; return typeof a === "string" && a ? a : nombre; }

  /* 1RM estimado (Epley) contando las repeticiones en reserva */
  function e1rm(kg, reps, rir) {
    const k = num(kg), r = num(reps);
    if (!(k > 0 && r > 0)) return 0;
    return k * (1 + Math.min(r + Math.max(0, num(rir)), 30) / 30);
  }

  /* "2–3" → 2,5 */
  function rirNum(txt) {
    if (vacio(txt)) return null;
    const p = String(txt).split(/[–—-]/).map((x) => x.trim()).filter((x) => x !== "").map(num);
    if (!p.length) return null;
    return p.length > 1 ? (p[0] + p[1]) / 2 : p[0];
  }

  /* "3x5@7" = 3 series de 5 a RPE 7 · "1x5@8 + 3x5@-10%" = serie top y series de bajada al −10 % */
  function parseProg(t) {
    return String(t || "").split("+").map((g) => g.trim()).filter(Boolean).map((g) => {
      const m = g.match(/^(\d+)\s*[x×]\s*(\d+)(?:\s*@\s*(-?\d+(?:[.,]\d+)?)\s*(%)?)?$/i);
      if (!m) return null;
      const s = +m[1], r = +m[2], v = m[3] != null ? parseFloat(m[3].replace(",", ".")) : null;
      return m[4] || (v != null && v < 0) ? { s, r, off: Math.abs(v) } : { s, r, rpe: v };
    }).filter(Boolean);
  }

  /* series de un ejercicio de rango según la semana: suave (−1), dura (+1 en prioritarios) o descarga (mitad) */
  function seriesSemana(ej, sem) {
    const n = Math.max(1, Math.round(num(ej.series)) || 3), w = sem || {};
    if (w.descarga) return Math.max(1, Math.ceil(n / 2));
    if (w.aj < 0) return n >= 3 ? n - 1 : n;
    if (w.aj > 0) return ej.prio ? n + 1 : n;
    return n;
  }


  /* ---------- fechas (AAAA-MM-DD) ---------- */
  const DIA = 86400000;
  function fechaMs(f) { const p = String(f || "").split("-").map(Number); return Date.UTC(p[0] || 1970, (p[1] || 1) - 1, p[2] || 1); }
  function diasEntre(a, b) { return Math.round((fechaMs(b) - fechaMs(a)) / DIA); }
  function fechaDe(ms) { const d = new Date(ms); return d.getUTCFullYear() + "-" + String(d.getUTCMonth() + 1).padStart(2, "0") + "-" + String(d.getUTCDate()).padStart(2, "0"); }
  function sumaDias(f, n) { return fechaDe(fechaMs(f) + n * DIA); }

  const fmtKg = (v) => String(Math.round(num(v) * 100) / 100).replace(".", ",");
  const floorTo = (v, st) => Math.max(0, Math.floor(v / st + 1e-9) * st);

  /* ---------- historial ---------- */
  /* series con algún dato; el RIR efectivo es el apuntado o, si falta, el que pedía la sesión */
  function setsValidos(e) {
    if (!e || e.omitido) return [];
    return (e.series || []).filter((s) => num(s.kg) > 0 || num(s.reps) > 0).map((s) => {
      const rir = vacio(s.rir) ? null : num(s.rir);
      const obj = s.p && typeof s.p.rir === "number" ? s.p.rir : typeof e.rirNum === "number" ? e.rirNum : 0;
      return { kg: num(s.kg), reps: num(s.reps), rir, rirEf: rir != null ? rir : obj };
    });
  }

  /* «60 × 8, 8 y 55 × 10»: las series seguidas con el mismo peso se juntan; si solo hay kilos apuntados, «40 kg» */
  function resumenSets(sets) {
    const g = [];
    (sets || []).forEach((x) => { const u = g[g.length - 1]; if (u && u.kg === x.kg) u.reps.push(x.reps); else g.push({ kg: x.kg, reps: [x.reps] }); });
    const t = g.map((x) => {
      const r = x.reps.filter((v) => v > 0).map(fmtKg).join(", ");
      return x.kg > 0 ? fmtKg(x.kg) + (r ? " × " + r : " kg") : r;
    }).filter(Boolean);
    return t.length < 2 ? t.join("") : t.slice(0, -1).join(", ") + " y " + t[t.length - 1];
  }

  function historial(sesiones, nombre, opts) {
    const k = clave(nombre), o = opts || {}, out = [];
    (sesiones || []).forEach((s, i) => {
      if (o.excluir && s.id === o.excluir) return;
      const sets = [];
      (s.ejercicios || []).forEach((e) => { if (clave(e.nombre) === k) setsValidos(e).forEach((x) => sets.push(x)); });
      if (!sets.length) return;
      out.push({ sid: s.id, fecha: s.fecha || "", ini: s.ini || 0, ciclo: s.ciclo, sem: s.sem, dia: s.dia, descarga: !!s.descarga, sets, best: Math.max(0, ...sets.map((x) => e1rm(x.kg, x.reps, x.rirEf))), i });
    });
    out.sort((a, b) => (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : a.ini - b.ini || a.i - b.i));
    return out;
  }

  /* ---------- propuesta ---------- */
  /* salto de peso habitual si el plan no lo dice: 2,5 kg en peso libre, 5 kg en máquinas y poleas. Si se ha cambiado el nombre, lo dice el de siempre */
  function incDe(ej) {
    if (num(ej.inc) > 0) return num(ej.inc);
    return /mancuern|martillo|inclinado|lateral|barra|smith|sentadilla|press|peso muerto|prensa|hack/.test(clave(ej.base || ej.nombre)) ? 2.5 : 5;
  }

  /* peso de referencia de una sesión: el más repetido y, si empatan, el más alto */
  function refSets(entrada) {
    const v = entrada.sets.filter((s) => s.reps > 0);
    if (!v.length) return null;
    const cnt = new Map();
    v.forEach((s) => cnt.set(s.kg, (cnt.get(s.kg) || 0) + 1));
    let kg = null, mejor = 0;
    cnt.forEach((c, k) => { if (c > mejor || (c === mejor && k > kg)) { mejor = c; kg = k; } });
    return { kg, sets: v.filter((s) => s.kg === kg) };
  }

  function prescribir(plan, sem, ej, ctx) {
    const c = ctx || {}, w = (plan.semanas || [])[sem - 1] || {};
    const h = historial(c.sesiones, ej.nombre, { excluir: c.excluir });
    const ult = h.length ? h[h.length - 1] : null;
    const ultima = ult ? { fecha: ult.fecha, dias: c.hoy ? diasEntre(ult.fecha, c.hoy) : null, sets: ult.sets, descarga: ult.descarga } : null;
    const gs = progDe(plan, sem, ej);
    return gs ? porEsfuerzo(plan, sem, w, ej, c, h, ultima, gs) : rango(plan, w, ej, c, h, ultima);
  }

  function rutinaIdx(plan, sem) {
    const r = plan.rutinas || [];
    const i = r.findIndex((x) => sem >= x.desde && sem <= x.hasta);
    return i >= 0 ? i : r.length && sem < r[0].desde ? 0 : r.length - 1;
  }
  const bloqueDe = (plan, sem) => (plan.bloques || []).find((b) => sem >= b.desde && sem <= b.hasta) || null;

  /* prescripción de la semana para un ejercicio con progresión propia; null si no la tiene o no hay dato */
  function progDe(plan, sem, ej) {
    if (!Array.isArray(ej.prog)) return null;
    const r = (plan.rutinas || [])[rutinaIdx(plan, sem)];
    const gs = parseProg(ej.prog[r ? sem - r.desde : 0]);
    return gs.length ? gs : null;
  }

  /* kilos a partir del 1RM estimado: kg = 1RM / (1 + (repeticiones + RIR) / 30), redondeado hacia abajo */
  function porEsfuerzo(plan, sem, w, ej, c, h, ultima, gs) {
    const paso = num(ej.inc) > 0 ? num(ej.inc) : 2.5, ult = h.length ? h[h.length - 1] : null;
    let e = null, motivo = "e1rm", refNombre;
    if (ult) {
      e = ult.best;
      if (ultima.dias != null && ultima.dias >= 21) { e *= 0.9; motivo = "reentrada"; }
      else if (!ult.descarga && ult.sem != null && ult.ciclo === c.ciclo && ult.sem < sem) {
        const cr = (bloqueDe(plan, ult.sem) || {}).crece || {};
        e *= 1 + (ej.basico ? (cr.basico != null ? num(cr.basico) : 0.015) : cr.resto != null ? num(cr.resto) : 0.01);
      }
    } else if (ej.calib && ej.calib.ref) {
      const ref = nombreDe(c.alias, ej.calib.ref), hr = historial(c.sesiones, ref, { excluir: c.excluir }).slice(-3);
      const b = hr.length ? Math.max(...hr.map((x) => x.best)) : 0;
      if (b > 0) { e = b * (num(ej.calib.pct) || 0.7); motivo = "estimado"; refNombre = ref; }
    }
    let cap = null;
    if (num(ej.tope) > 0 && !w.descarga) {
      const mismo = h.slice().reverse().find((x) => !x.descarga && x.dia === c.dia && x.ciclo === c.ciclo);
      /* desde la serie más pesada: una primera serie de aproximación no debe rebajar el tope */
      const k = mismo ? Math.max(0, ...mismo.sets.map((s) => s.kg)) : 0;
      if (k) cap = k + num(ej.tope);
    }
    const sets = [];
    let top = null, topado = false;
    gs.forEach((g) => {
      const rir = g.off != null ? null : 10 - (g.rpe != null ? g.rpe : 8);
      let kg = null;
      if (g.off != null) kg = top != null ? floorTo(top * (1 - g.off / 100), paso) : null;
      else if (e) {
        kg = floorTo(e / (1 + (g.r + rir) / 30), paso);
        if (cap != null && kg > cap) { kg = floorTo(cap, paso); topado = true; }
        top = kg;
      }
      for (let i = 0; i < g.s; i++) sets.push({ kg: kg || null, reps: g.r, rir });
    });
    const r0 = sets.length ? sets[0].rir : null, rr = gs.map((g) => g.r);
    return { tipo: "rpe", n: sets.length, lo: Math.min(...rr), hi: Math.max(...rr), rir: r0 != null ? fmtKg(r0) : w.rir != null ? String(w.rir) : "", rirNum: r0, ultima,
      kg: sets.length ? sets[0].kg : null, sets, grupos: gs, motivo: !e ? "calibra" : topado ? "tope" : motivo,
      calKg: !e && ej.calib && num(ej.calib.kg) > 0 ? num(ej.calib.kg) : null, refNombre, tope: topado ? num(ej.tope) : undefined, e1: e };
  }

  /* doble progresión: mismo peso hasta llegar al tope del rango en todas las series; entonces sube y vuelve abajo */
  function rango(plan, w, ej, c, h, ultima) {
    const n = seriesSemana(ej, w), lo = num(ej.lo) || 8, hi = Math.max(lo, num(ej.hi) || lo), inc = incDe(ej);
    const rir = w.rir != null ? String(w.rir) : "", rN = rirNum(rir);
    const mk = (kg, rp, motivo, extra) => Object.assign({ tipo: "rango", n, lo, hi, rir, rirNum: rN, ultima, kg, motivo,
      sets: Array.from({ length: n }, (_, i) => ({ kg, reps: rp ? rp[Math.min(i, rp.length - 1)] : null, rir: rN })) }, extra || {});
    const ref = h.slice().reverse().find((x) => !x.descarga) || (h.length ? h[h.length - 1] : null);
    if (!ref) {
      const pp = (c.partida || {})[clave(ej.nombre)] || null;
      const kg0 = pp && num(pp.kg) > 0 ? num(pp.kg) : num(ej.kg0) > 0 ? num(ej.kg0) : null;
      return mk(kg0, null, kg0 != null ? "partida" : "calibra", pp && pp.ref ? { ref: pp.ref } : null);
    }
    const R = refSets(ref);
    if (!R) { const kg = Math.max(0, ...ref.sets.map((s) => s.kg)) || null; return mk(kg, null, "repite"); }
    const hechas = R.sets.map((s) => s.reps);
    if (w.descarga) return mk(R.kg, [lo], "descarga");
    if (ultima && ultima.dias != null && ultima.dias >= 21) {
      const red = R.kg - inc * Math.max(1, Math.round((0.1 * R.kg) / inc));
      if (red > 0 && (R.kg - red) / R.kg <= 0.15) return mk(red, hechas.map((r) => Math.min(r, hi)), "reentrada");
      return mk(R.kg, hechas.map((r) => Math.max(1, Math.min(r, hi) - 2)), "reentrada");
    }
    if (hechas.every((r) => r >= hi)) return mk(R.kg + inc, [lo], "sube");
    if (Math.max(...hechas) < lo && R.kg - inc > 0) return mk(R.kg - inc, [lo], "baja");
    const objetivo = Array.from({ length: n }, (_, i) => (i < hechas.length ? Math.min(hi, hechas[i] + 1) : Math.min(hi, hechas[hechas.length - 1])));
    return mk(R.kg, objetivo, "repite");
  }


  /* ---------- textos de la propuesta ---------- */
  function objetivoTxt(p) {
    if (p.tipo === "rpe") return p.grupos.map((g) => g.s + " × " + g.r + (g.off != null ? " al −" + fmtKg(g.off) + " %" : "")).join(" + ");
    return p.n + " × " + (p.lo === p.hi ? p.lo : p.lo + "–" + p.hi);
  }
  /* «3,5» → «con 3 o 4 repeticiones en reserva» */
  function enReservaTxt(rir) {
    if (rir === "" || rir == null) return "sin llegar al fallo";
    const t = String(rir), m = t.match(/^(\d+),5$/);
    if (m) return "con " + m[1] + " o " + (Number(m[1]) + 1) + " repeticiones en reserva";
    if (t === "0") return "sin repeticiones en reserva";
    return "con " + t + (t === "1" ? " repetición" : " repeticiones") + " en reserva";
  }
  function motivoTxt(p, ej) {
    const u = ej && ej.unidad ? " " + ej.unidad : "", kg = (v) => fmtKg(v) + " kg" + u;
    const dias = p.ultima && p.ultima.dias != null ? p.ultima.dias : null, enReserva = enReservaTxt(p.rir);
    if (p.tipo === "rpe") {
      const bajada = p.sets.find((s) => s.rir == null && s.kg != null && s.kg !== p.kg);
      const cuanto = p.kg != null ? kg(p.kg) + (bajada ? " en la serie top y " + kg(bajada.kg) + " en las de bajada" : "") : "";
      switch (p.motivo) {
        case "calibra": return "Calibra el peso: series de aproximación hasta quedarte " + enReserva + (p.calKg ? ". Empieza en " + fmtKg(p.calKg) + " kg" : "") + ".";
        case "estimado": return "Orientativo: " + cuanto + ", calculado a partir de «" + p.refNombre + "». Ajusta según el esfuerzo.";
        case "tope": return cuanto + ": la subida se limita a " + fmtKg(p.tope) + " kg por semana.";
        case "reentrada": return "Llevas " + dias + " días sin hacerlo: " + cuanto + " para volver a coger ritmo.";
        default: return cuanto + ", según lo que registraste la última vez.";
      }
    }
    switch (p.motivo) {
      case "calibra": return "Primera vez: sube poco a poco hasta un peso que te deje " + enReserva + " y apúntalo." + (p.ref ? " Tu referencia: " + p.ref + "." : "");
      case "partida": return "Peso de partida: " + kg(p.kg) + "." + (p.ref ? " Tu referencia: " + p.ref + "." : "");
      case "sube": return "Sube a " + kg(p.kg) + ": la última vez llegaste a " + p.hi + " repeticiones en todas las series.";
      case "baja": return "Baja a " + kg(p.kg) + ": la última vez no llegaste a " + p.lo + " repeticiones.";
      case "descarga": return "Descarga: mismo peso, pocas repeticiones y lejos del fallo.";
      case "reentrada": {
        const antes = p.ultima && p.ultima.sets.length ? Math.max(...p.ultima.sets.map((s) => s.kg)) : null;
        return "Llevas " + dias + " días sin hacerlo: " + (antes != null && p.kg < antes ? "vuelve con " + kg(p.kg) + " y recupera tu peso la próxima vez." : "mismo peso y un par de repeticiones menos.");
      }
      default: return p.kg != null ? "Repite " + kg(p.kg) + " y busca una repetición más." : "Apunta las repeticiones para que la app te proponga la siguiente sesión.";
    }
  }

  /* segundos de descanso entre series: manda el que haya fijado la persona para ese ejercicio (0 = sin temporizador) */
  function descansoDe(ej, descansos) {
    const propio = descansos ? descansos[clave(ej.nombre)] : null;
    if (!vacio(propio) && isFinite(Number(propio))) return Math.max(0, Math.round(Number(propio)));
    if (num(ej.descanso) > 0) return num(ej.descanso);
    const lo = num(ej.lo) || 8;
    return ej.basico ? 180 : lo <= 6 ? 150 : lo <= 8 ? 120 : 75;
  }

  /* ---------- plan, sesión y semana ---------- */
  /* ejercicios de un día. Un día editado va tal cual: sus nombres ya son los de la persona. En los del plan se ponen al vuelo los
     nombres cambiados y «base» guarda el de siempre, que es el que dice qué músculos trabaja y de cuánto en cuánto sube */
  function ejerciciosDia(plan, edits, rIdx, diaId, alias) {
    const ed = (edits || {})[rIdx + ":" + diaId], r = (plan.rutinas || [])[rIdx], d = r && r.dias[diaId];
    if (ed && Array.isArray(ed.ejercicios)) return ed.ejercicios;
    return ((d && d.ejercicios) || []).map((e) => { const a = nombreDe(alias, e.nombre); return a === e.nombre ? e : Object.assign({}, e, { nombre: a, base: e.nombre }); });
  }
  function diaPlan(plan, edits, sem, diaId, alias) {
    const rIdx = rutinaIdx(plan, sem), r = (plan.rutinas || [])[rIdx] || { dias: {} }, d = r.dias[diaId] || { titulo: diaId, ejercicios: [] };
    return { id: diaId, rIdx, titulo: d.titulo, foco: d.foco || "", grupo: d.grupo || "", opcional: !!d.opcional, editado: !!(edits || {})[rIdx + ":" + diaId],
      ejercicios: ejerciciosDia(plan, edits, rIdx, diaId, alias) };
  }
  function varianteDe(plan, S, sem) {
    const vs = plan.variantes || [], id = (S.variantes || {})[S.ciclo + ":" + sem] || (S.ajustes || {}).variante;
    return (vs.find((v) => v.id === id) || vs[0] || { id: "" }).id;
  }
  function diasSemana(plan, S, sem) {
    const id = varianteDe(plan, S, sem);
    return ((plan.variantes || []).find((v) => v.id === id) || { dias: [] }).dias;
  }

  function ejercicioSesion(plan, sem, e, c, extra) {
    const p = prescribir(plan, sem, e, c);
    return Object.assign({ id: e.id, nombre: e.nombre, tipo: p.tipo, obj: objetivoTxt(p), rir: p.rir, rirNum: p.rirNum, lo: p.lo, hi: p.hi, descanso: descansoDe(e, c && c.descansos),
      unidad: e.unidad || "", lado: !!e.lado, opc: !!e.opc, motivo: p.motivo, txt: motivoTxt(p, e), guia: e.nota || "", nota: "", omitido: false,
      series: p.sets.map((s) => ({ kg: "", reps: "", rir: "", ok: false, p: { kg: s.kg, reps: s.reps, rir: s.rir } })) }, extra || {});
  }
  function nuevaSesion(plan, S, diaId, o) {
    const sem = S.sem, w = (plan.semanas || [])[sem - 1] || {}, d = diaPlan(plan, S.edits, sem, diaId, S.alias);
    const c = { sesiones: S.sesiones, hoy: o.hoy, ciclo: S.ciclo, dia: diaId, partida: S.partida, excluir: o.id, alias: S.alias, descansos: S.descansos };
    return { id: o.id, fecha: o.hoy, ini: o.ahora, fin: null, ciclo: S.ciclo, sem, dia: diaId, variante: varianteDe(plan, S, sem), grupo: d.grupo, titulo: d.titulo,
      descarga: !!w.descarga, rir: w.rir != null ? String(w.rir) : "", nota: "", ejercicios: d.ejercicios.map((e) => ejercicioSesion(plan, sem, e, c)) };
  }

  function estadoSemana(plan, S, sem) {
    const ids = diasSemana(plan, S, sem), r = (plan.rutinas || [])[rutinaIdx(plan, sem)] || { dias: {} };
    const grupoDe = (s) => s.grupo || (r.dias[s.dia] || {}).grupo || "";
    const de = (S.sesiones || []).filter((s) => !s.archivo && s.ciclo === S.ciclo && s.sem === sem);
    return ids.map((id) => {
      const d = diaPlan(plan, S.edits, sem, id);
      const mias = de.filter((s) => s.dia === id || (d.grupo && ids.indexOf(s.dia) < 0 && grupoDe(s) === d.grupo));
      const hecha = mias.find((s) => s.fin), curso = mias.find((s) => !s.fin), s = hecha || curso || null;
      return { dia: id, titulo: d.titulo, foco: d.foco, opcional: d.opcional, estado: hecha ? "hecho" : curso ? "curso" : "pendiente", sid: s ? s.id : null, fecha: s ? s.fecha : null };
    });
  }
  const semanaCompleta = (plan, S, sem) => { const e = estadoSemana(plan, S, sem).filter((d) => !d.opcional); return e.length > 0 && e.every((d) => d.estado === "hecho"); };


  /* ---------- volumen por músculo (series fraccionadas: principal 1, secundario 0,5) ---------- */
  const MUSCULOS = { gluteo: "Glúteo", abductores: "Glúteo medio", cuadriceps: "Cuádriceps", isquios: "Femoral", aductores: "Aductores", gemelo: "Gemelo", lumbar: "Lumbar", abdomen: "Abdomen",
    pecho: "Pecho", dorsal: "Dorsal", espalda: "Espalda alta", deltAnt: "Hombro anterior", deltLat: "Hombro lateral", deltPost: "Hombro posterior", biceps: "Bíceps", triceps: "Tríceps" };
  function musculos(nombre) {
    const n = clave(nombre), si = (re) => re.test(n), R = (prim, sec) => ({ prim, sec: sec || [] });
    if (si(/gemelo|pantorrilla|soleo|talones/)) return R(["gemelo"]);
    if (si(/hip thrust|puente de gluteo|glute bridge/)) return R(["gluteo"], ["isquios"]);
    if (si(/rumano|rdl|buenos dias|piernas rigidas/)) return R(["isquios", "gluteo"], ["lumbar"]);
    if (si(/peso muerto/)) return R(["gluteo", "isquios", "lumbar"], ["espalda", "cuadriceps"]);
    if (si(/pull through/)) return R(["gluteo"], ["isquios"]);
    if (si(/extension 45|hiperextension|extension lumbar|extension de espalda/)) return si(/gluteo/) ? R(["gluteo"], ["isquios", "lumbar"]) : R(["lumbar"], ["gluteo", "isquios"]);
    if (si(/patada|kickback|extension de cadera|hip extension/)) return R(["gluteo"]);
    if (si(/abduccion|abductor/)) return R(["abductores"], ["gluteo"]);
    if (si(/aduccion|aductor/)) return R(["aductores"]);
    if (si(/bulgara|zancada|lunge|split|step up|subida al cajon|desplante/)) return si(/cuadriceps/) ? R(["cuadriceps"], ["gluteo", "aductores"]) : si(/gluteo/) ? R(["gluteo"], ["cuadriceps", "aductores"]) : R(["cuadriceps", "gluteo"], ["aductores"]);
    if (si(/sentadilla|hack|squat/)) return R(["cuadriceps", "gluteo"], ["aductores"]);
    if (si(/prensa/)) return R(["cuadriceps"], ["gluteo", "aductores"]);
    if (si(/femoral|isquio|leg curl|nordico/)) return R(["isquios"]);
    if (si(/extension de cuadriceps|extension cuadricep|extension de pierna|extension de rodilla|leg extension/)) return R(["cuadriceps"]);
    if (si(/crunch|abdom|plancha|rueda abdominal|elevacion de piernas/)) return R(["abdomen"]);
    if (si(/posterior|pajaro|face pull/)) return R(["deltPost"], ["espalda"]);
    if (si(/pullover/)) return R(["dorsal"], ["triceps"]);
    if (si(/jalon|dominada|pull up|chin up/)) return R(["dorsal"], ["biceps"]);
    if (si(/remo/)) return R(["dorsal", "espalda"], ["biceps", "deltPost"]);
    if (si(/encogimiento|trapecio/)) return R(["espalda"]);
    if (si(/militar|press de hombro|press hombro|arnold/)) return R(["deltAnt"], ["triceps", "deltLat"]);
    if (si(/\blateral/)) return R(["deltLat"]);
    if (si(/\bfrontal/)) return R(["deltAnt"]);
    if (si(/tricep|frances|sobre la cabeza|nuca/)) return R(["triceps"]);
    if (si(/fondo/)) return R(["pecho", "triceps"], ["deltAnt"]);
    if (si(/cruce|apertura|peck deck|pec deck|contractora/)) return R(["pecho"], ["deltAnt"]);
    if (si(/press|flexion/)) return R(["pecho"], ["deltAnt", "triceps"]);
    if (si(/curl|biceps/)) return R(["biceps"]);
    return R([]);
  }
  /* lista de [nombre, series] → series por músculo */
  function volumen(lista) {
    const V = {};
    (lista || []).forEach((x) => {
      const n = num(x[1]), m = musculos(x[0]);
      m.prim.forEach((k) => { V[k] = (V[k] || 0) + n; });
      m.sec.forEach((k) => { V[k] = (V[k] || 0) + n * 0.5; });
    });
    return V;
  }
  function volumenSemana(plan, edits, sem, varId, opts) {
    const vs = plan.variantes || [], v = vs.find((x) => x.id === varId) || vs[0] || { dias: [] }, w = (plan.semanas || [])[sem - 1] || {}, lista = [];
    v.dias.forEach((id) => {
      const d = diaPlan(plan, edits, sem, id);
      if (d.opcional && !(opts && opts.opcionales)) return;
      d.ejercicios.forEach((e) => { const gs = progDe(plan, sem, e); lista.push([e.base || e.nombre, gs ? gs.reduce((a, g) => a + g.s, 0) : seriesSemana(e, w)]); });
    });
    return volumen(lista);
  }

  /* ---------- marcas, constancia y calendario ---------- */
  /* récords de una sesión frente a todo lo anterior: más peso o, con el mismo, mejor marca estimada (sin contar el RIR) */
  function marcas(sesion, previas) {
    const out = [], vistos = {};
    (sesion.ejercicios || []).forEach((e) => {
      const k = clave(e.nombre), sets = setsValidos(e).filter((s) => s.reps > 0 && s.kg > 0);
      if (!sets.length || vistos[k]) return;
      vistos[k] = 1;
      const antes = [];
      historial(previas, e.nombre, { excluir: sesion.id }).forEach((h) => h.sets.forEach((s) => { if (s.reps > 0 && s.kg > 0) antes.push(s); }));
      if (!antes.length) return;
      const maxKg = Math.max(...antes.map((s) => s.kg)), maxE = Math.max(...antes.map((s) => e1rm(s.kg, s.reps)));
      const pesada = sets.reduce((b, s) => (s.kg > b.kg || (s.kg === b.kg && s.reps > b.reps) ? s : b), sets[0]);
      const mejor = sets.reduce((b, s) => (e1rm(s.kg, s.reps) > e1rm(b.kg, b.reps) ? s : b), sets[0]);
      if (pesada.kg > maxKg) out.push({ nombre: e.nombre, tipo: "kg", kg: pesada.kg, reps: pesada.reps });
      else if (e1rm(mejor.kg, mejor.reps) > maxE + 1e-9) out.push({ nombre: e.nombre, tipo: "e1rm", kg: mejor.kg, reps: mejor.reps });
    });
    return out;
  }

  function lunesDe(f) { const ms = fechaMs(f), d = new Date(ms).getUTCDay(); return fechaDe(ms - ((d + 6) % 7) * DIA); }
  const conDatos = (s) => (s.ejercicios || []).some((e) => setsValidos(e).length > 0);
  /* cuenta como entreno el que se terminó, aunque no tenga nada apuntado, y el que quedó a medias con datos */
  function porSemana(sesiones) { const m = {}; (sesiones || []).forEach((s) => { if (s.fecha && (s.fin || conDatos(s))) { const l = lunesDe(s.fecha); m[l] = (m[l] || 0) + 1; } }); return m; }
  /* semanas seguidas con algún entreno; la semana en curso no rompe la racha si aún no has entrenado */
  function racha(sesiones, hoy) {
    const m = porSemana(sesiones);
    let l = lunesDe(hoy), n = 0;
    if (!m[l]) l = sumaDias(l, -7);
    while (m[l]) { n++; l = sumaDias(l, -7); }
    return n;
  }
  function semanas(sesiones, hoy, n) {
    const m = porSemana(sesiones), l0 = lunesDe(hoy), out = [];
    for (let i = n - 1; i >= 0; i--) { const l = sumaDias(l0, -7 * i); out.push({ lunes: l, n: m[l] || 0 }); }
    return out;
  }
  function semanaCalendario(inicio, hoy, total) {
    if (!inicio) return null;
    return Math.max(1, Math.min(total || 99, Math.floor(diasEntre(inicio, hoy) / 7) + 1));
  }


  /* ---------- estado y copias de seguridad ---------- */
  const esObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
  function sesionOk(s, i) {
    const x = Object.assign({}, s);
    if (!x.id) x.id = "imp-" + (x.fecha || "sin-fecha") + "-" + i;
    /* cero kilos o cero repeticiones es «sin apuntar» (así llegan de otras apps); un RIR de 0 sí es un dato */
    const serieOk = (v) => Object.assign({}, v, { kg: num(v.kg) > 0 ? num(v.kg) : "", reps: num(v.reps) > 0 ? num(v.reps) : "" });
    x.ejercicios = Array.isArray(x.ejercicios) ? x.ejercicios.filter(esObj).map((e) => Object.assign({}, e, { nombre: typeof e.nombre === "string" && e.nombre.trim() ? e.nombre : "Ejercicio", series: Array.isArray(e.series) ? e.series.filter(esObj).map(serieOk) : [] })) : [];
    return x;
  }
  function normalizar(S, plan) {
    const o = Object.assign({}, esObj(S) ? S : {});
    o.app = "entreno"; o.v = 1;
    o.perfil = o.perfil || plan.perfil;
    o.ciclo = Math.max(1, Math.round(num(o.ciclo)) || 1);
    o.sem = Math.max(1, Math.min(plan.semanasTotal || 99, Math.round(num(o.sem)) || 1));
    ["sesiones", "peso", "medidas"].forEach((k) => { o[k] = Array.isArray(o[k]) ? o[k].filter(esObj) : []; });
    ["variantes", "edits", "partida", "ajustes", "alias", "descansos"].forEach((k) => { o[k] = esObj(o[k]) ? o[k] : {}; });
    /* un nombre sin letras ni números no sirve para reconocer un ejercicio */
    Object.keys(o.alias).forEach((k) => { if (typeof o.alias[k] !== "string" || !clave(o.alias[k])) { o.alias = Object.assign({}, o.alias); delete o.alias[k]; } });
    o.sesiones = o.sesiones.map(sesionOk);
    return o;
  }
  function estadoInicial(plan, hoy) {
    return normalizar({ perfil: plan.perfil, creado: hoy, ciclo: 1, sem: semanaCalendario(plan.inicio, hoy, plan.semanasTotal) || 1 }, plan);
  }
  const copiar = (x) => JSON.parse(JSON.stringify(x));

  /* ---------- nombres propios ---------- */
  /* ¿es del plan? Cuenta también el ejercicio que solo sirve de referencia para calcular los kilos de otro */
  function enElPlan(plan, k) {
    return (plan.rutinas || []).some((r) => Object.keys(r.dias || {}).some((d) => (r.dias[d].ejercicios || []).some((e) => clave(e.nombre) === k || (e.calib && clave(e.calib.ref) === k))));
  }
  /* pasa de una vez por «f» (nombre → nombre) todos los nombres guardados: entrenos, días editados, pesos de partida y descansos */
  function traducir(S, f) {
    (S.sesiones || []).forEach((s) => (s.ejercicios || []).forEach((e) => { e.nombre = f(e.nombre); }));
    Object.keys(S.edits || {}).forEach((d) => ((S.edits[d] || {}).ejercicios || []).forEach((e) => {
      const n = f(e.nombre);
      if (n === e.nombre) return;
      /* si el nombre de antes no decía qué músculos trabaja, manda el nuevo */
      if (!e.base && musculos(e.nombre).prim.length) e.base = e.nombre;
      e.nombre = n;
      if (clave(e.base) === clave(n)) delete e.base;
    }));
    ["partida", "descansos"].forEach((c) => {
      const o = S[c], q = {};
      if (!esObj(o)) return;
      const pares = Object.keys(o).map((k) => [k, clave(f(k))]);
      pares.filter((p) => p[0] === p[1]).concat(pares.filter((p) => p[0] !== p[1])).forEach((p) => { if (!(p[1] in q)) q[p[1]] = o[p[0]]; });
      S[c] = q;
    });
  }
  /* Cambia el nombre de un ejercicio en todas partes para que su historial le siga. Si el nombre nuevo ya existía, los dos
     historiales pasan a ser uno. Devuelve si ha cambiado algo. */
  function renombrar(S, viejo, nuevo, plan) {
    const v = String(viejo || ""), n = String(nuevo || "").replace(/\s+/g, " ").trim(), kV = clave(v);
    if (!kV || !clave(n) || n === v) return false;
    if (!esObj(S.alias)) S.alias = {};
    Object.keys(S.alias).forEach((k) => { if (clave(S.alias[k]) === kV) S.alias[k] = n; });
    /* si ese ejercicio del plan ya se llama de otra forma, este es otro, apuntado a mano con su nombre antiguo */
    if (!(kV in S.alias) && (!plan || enElPlan(plan, kV))) S.alias[kV] = n;
    traducir(S, (x) => (clave(x) === kV ? n : x));
    return true;
  }
  function exportar(S, ahora) { return Object.assign(copiar(S), { app: "entreno", v: 1, exportado: ahora }); }

  /* Añade a S lo que traiga la copia; en un móvil vacío restaura también la semana, la variante, los ajustes y los cambios del plan.
     Lo que ya se haya cambiado en este móvil se queda como está. */
  function importar(S, datos, plan) {
    if (!esObj(datos) || datos.app !== "entreno") throw new Error("formato");
    if (datos.perfil && datos.perfil !== S.perfil) throw new Error("perfil");
    const out = normalizar(copiar(S), plan), D = normalizar(copiar(datos), plan), res = { sesiones: 0, peso: 0, medidas: 0, partida: 0, nombres: 0, descansos: 0, dias: 0 };
    const vacioLocal = !out.sesiones.length && !out.peso.length && !out.medidas.length;
    /* antes de juntar nada, los dos lados pasan a los mismos nombres: los que solo trae la copia se adoptan y, si chocan, mandan los de aquí */
    const nombres = Object.assign({}, D.alias, out.alias);
    const conNombres = (alias) => (x) => {
      const k = clave(x), suya = Object.keys(alias).find((a) => clave(alias[a]) === k) || (k in alias ? "" : k);
      return nombres[suya] || x;
    };
    res.nombres = Object.keys(D.alias).filter((k) => !(k in out.alias)).length;
    traducir(D, conNombres(D.alias));
    traducir(out, conNombres(out.alias));
    out.alias = nombres;
    const une = (campo, id) => {
      const vistos = new Set(out[campo].map(id));
      D[campo].forEach((x) => { const k = id(x); if (!vistos.has(k)) { vistos.add(k); out[campo].push(x); res[campo]++; } });
    };
    une("sesiones", (s) => s.id);
    une("peso", (x) => x.id || x.fecha + "|" + x.kg);
    une("medidas", (x) => x.id || x.fecha + "|" + JSON.stringify(x.v));
    const completa = (campo, cuenta) => Object.keys(D[campo]).forEach((k) => { if (!(k in out[campo])) { out[campo][k] = D[campo][k]; if (cuenta) res[cuenta]++; } });
    completa("partida", "partida");
    completa("descansos", "descansos");
    if (vacioLocal) {
      if (datos.sem != null) out.sem = D.sem;
      if (datos.ciclo != null) out.ciclo = D.ciclo;
      completa("variantes");
      completa("edits", "dias");
      completa("ajustes");
    }
    const orden = (a, b) => (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : (a.ini || 0) - (b.ini || 0));
    out.sesiones.sort(orden);
    out.peso.sort(orden);
    out.medidas.sort(orden);
    return { estado: out, resumen: res };
  }


  return { num, clave, nombreDe, renombrar, e1rm, rirNum, parseProg, seriesSemana, diasEntre, sumaDias, fechaDe, fmtKg, setsValidos, resumenSets, historial, incDe, prescribir, rutinaIdx, bloqueDe,
    objetivoTxt, motivoTxt, descansoDe, ejerciciosDia, diaPlan, varianteDe, diasSemana, ejercicioSesion, nuevaSesion, estadoSemana, semanaCompleta,
    MUSCULOS, musculos, volumen, volumenSemana, marcas, lunesDe, racha, semanas, semanaCalendario,
    estadoInicial, normalizar, exportar, importar };
});
