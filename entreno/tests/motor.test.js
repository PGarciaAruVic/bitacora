"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("../motor.js");

const cerca = (a, b, eps = 1e-3) => assert.ok(Math.abs(a - b) < eps, `esperaba ≈${b}, salió ${a}`);

/* ---------- utilidades ---------- */
test("num entiende la coma decimal y devuelve 0 con texto vacío o inválido", () => {
  assert.equal(M.num("7,5"), 7.5);
  assert.equal(M.num("62.5"), 62.5);
  assert.equal(M.num(""), 0);
  assert.equal(M.num("abc"), 0);
  assert.equal(M.num(null), 0);
  assert.equal(M.num(12), 12);
});

test("clave iguala mayúsculas, tildes, símbolos y espacios para reconocer el mismo ejercicio", () => {
  assert.equal(M.clave("  Hip  Thrust con Barra "), "hip thrust con barra");
  assert.equal(M.clave("Jalón al pecho"), "jalon al pecho");
  assert.equal(M.clave("Extensión 45º sesgo glúteo"), "extension 45 sesgo gluteo");
  assert.equal(M.clave("Sentadilla búlgara"), "sentadilla bulgara");
});

test("e1rm aplica Epley y suma las repeticiones en reserva", () => {
  cerca(M.e1rm(100, 5), 116.6667);
  cerca(M.e1rm(100, 5, 2), 123.3333);
  cerca(M.e1rm("62,5", "5", ""), 72.9167);
});

test("e1rm no pasa de 30 repeticiones equivalentes y vale 0 sin kilos o sin repeticiones", () => {
  cerca(M.e1rm(60, 28, 5), 120);
  assert.equal(M.e1rm(0, 5), 0);
  assert.equal(M.e1rm(50, 0), 0);
});

test("rirNum convierte el texto del RIR en número y usa el punto medio de un rango", () => {
  assert.equal(M.rirNum("3"), 3);
  assert.equal(M.rirNum("2–3"), 2.5);
  assert.equal(M.rirNum("3-4"), 3.5);
  assert.equal(M.rirNum("0–1"), 0.5);
  assert.equal(M.rirNum(""), null);
  assert.equal(M.rirNum(undefined), null);
});

test("parseProg lee series × repeticiones con RPE", () => {
  assert.deepEqual(M.parseProg("3x5@7"), [{ s: 3, r: 5, rpe: 7 }]);
  assert.deepEqual(M.parseProg("4x5@6.5"), [{ s: 4, r: 5, rpe: 6.5 }]);
  assert.deepEqual(M.parseProg("5×5 @ 8"), [{ s: 5, r: 5, rpe: 8 }]);
});

test("parseProg separa la serie top de las series de bajada en porcentaje", () => {
  assert.deepEqual(M.parseProg("1x5@8 + 3x5@-10%"), [{ s: 1, r: 5, rpe: 8 }, { s: 3, r: 5, off: 10 }]);
});

test("parseProg devuelve una lista vacía si el texto no es una prescripción", () => {
  assert.deepEqual(M.parseProg("calienta bien"), []);
  assert.deepEqual(M.parseProg(undefined), []);
});

test("seriesSemana quita una serie en las semanas suaves solo a los ejercicios de 3 o más", () => {
  assert.equal(M.seriesSemana({ series: 3 }, { aj: -1 }), 2);
  assert.equal(M.seriesSemana({ series: 2 }, { aj: -1 }), 2);
  assert.equal(M.seriesSemana({ series: 4 }, { aj: -1 }), 3);
});

test("seriesSemana añade una serie en las semanas duras solo a los ejercicios prioritarios", () => {
  assert.equal(M.seriesSemana({ series: 3, prio: true }, { aj: 1 }), 4);
  assert.equal(M.seriesSemana({ series: 3 }, { aj: 1 }), 3);
});

test("seriesSemana deja la mitad de series, redondeando hacia arriba, en la descarga", () => {
  assert.equal(M.seriesSemana({ series: 3, prio: true }, { aj: 0, descarga: true }), 2);
  assert.equal(M.seriesSemana({ series: 2 }, { descarga: true }), 1);
  assert.equal(M.seriesSemana({ series: 5 }, { descarga: true }), 3);
});

test("seriesSemana respeta las series del plan en una semana normal", () => {
  assert.equal(M.seriesSemana({ series: 3 }, { aj: 0 }), 3);
  assert.equal(M.seriesSemana({ series: 3 }, {}), 3);
});

/* ---------- datos de prueba ---------- */
const HT = { id: "ht", nombre: "Hip thrust con barra", series: 3, lo: 6, hi: 8, inc: 5, prio: true };
const LAT = { id: "lat", nombre: "Elevaciones laterales", series: 3, lo: 12, hi: 20, inc: 1 };
const HACK = { id: "hack", nombre: "Hack squat", series: 3, lo: 6, hi: 10, inc: 2.5, prio: true };
const JAL = { id: "jal", nombre: "Jalón al pecho", series: 3, lo: 8, hi: 12, inc: 5 };
const planA = {
  perfil: "prueba", nombre: "Prueba", semanasTotal: 9, inicio: null,
  variantes: [{ id: "4d", nombre: "4 días", dias: ["d1", "d2"] }, { id: "3d", nombre: "3 días", dias: ["t1"] }],
  bloques: [{ id: "b1", nombre: "Bloque", desde: 1, hasta: 9 }],
  semanas: [
    { rir: "3", aj: -1 }, { rir: "2–3", aj: -1 }, { rir: "2", aj: 0 }, { rir: "2", aj: 0 }, { rir: "2", aj: 0 },
    { rir: "1–2", aj: 0 }, { rir: "1", aj: 1 }, { rir: "1", aj: 1 }, { rir: "3–4", aj: 0, descarga: true }
  ],
  rutinas: [{ desde: 1, hasta: 9, dias: {
    d1: { titulo: "Glúteo y femoral", foco: "El día pesado", grupo: "gf", ejercicios: [HT, LAT, HACK] },
    d2: { titulo: "Tren superior", grupo: "ts", ejercicios: [JAL] },
    t1: { titulo: "Glúteo y femoral", grupo: "gf", ejercicios: [HT] }
  } }]
};
const ej = (nombre, sets, extra = {}) => ({ id: "x", nombre, nota: "", series: sets.map(([kg, reps, rir]) => ({ kg, reps, rir: rir == null ? "" : rir, ok: true })), ...extra });
const ses = (id, fecha, sem, dia, ejercicios, extra = {}) => ({ id, fecha, ini: Date.parse(fecha + "T10:00:00"), fin: Date.parse(fecha + "T11:00:00"), ciclo: 1, sem, dia, nota: "", ejercicios, ...extra });
const ctx = (sesiones, hoy, extra = {}) => ({ sesiones, hoy, ciclo: 1, dia: "d1", ...extra });
const reps = (p) => p.sets.map((s) => s.reps);
const kgs = (p) => p.sets.map((s) => s.kg);

/* ---------- historial ---------- */
test("historial junta las sesiones de un ejercicio por nombre, de la más antigua a la más reciente", () => {
  const S = [
    ses("b", "2026-12-20", 2, "d1", [ej("Hip thrust con barra", [[110, 8], [110, 7]])]),
    ses("a", "2026-12-13", 1, "d1", [ej("hip thrust  con BARRA", [[105, 8]]), ej("Hack squat", [[15, 9]])])
  ];
  const h = M.historial(S, "Hip thrust con barra");
  assert.deepEqual(h.map((x) => x.sid), ["a", "b"]);
  assert.deepEqual(h[1].sets.map((s) => [s.kg, s.reps]), [[110, 8], [110, 7]]);
});

test("historial ignora las series vacías, los ejercicios marcados como no hechos y la sesión excluida", () => {
  const S = [
    ses("a", "2026-12-13", 1, "d1", [ej("Hip thrust con barra", [[105, 8], ["", ""]])]),
    ses("b", "2026-12-16", 1, "d1", [ej("Hip thrust con barra", [[200, 1]], { omitido: true })]),
    ses("c", "2026-12-20", 2, "d1", [ej("Hip thrust con barra", [[300, 1]])])
  ];
  const h = M.historial(S, "Hip thrust con barra", { excluir: "c" });
  assert.deepEqual(h.map((x) => x.sid), ["a"]);
  assert.equal(h[0].sets.length, 1);
});

/* ---------- propuesta en ejercicios de rango (doble progresión) ---------- */
test("sin registros ni peso de partida, la propuesta pide calibrar y no inventa kilos", () => {
  const p = M.prescribir(planA, 1, HT, ctx([], "2026-12-27"));
  assert.equal(p.tipo, "rango");
  assert.equal(p.n, 2);
  assert.equal(p.motivo, "calibra");
  assert.equal(p.kg, null);
  assert.deepEqual(kgs(p), [null, null]);
  assert.equal(p.rir, "3");
  assert.equal(p.rirNum, 3);
});

test("sin registros, usa el peso de partida personal y enseña su referencia", () => {
  const p = M.prescribir(planA, 1, HT, ctx([], "2026-12-27", { partida: { "hip thrust con barra": { kg: 110, ref: "100 × 10" } } }));
  assert.equal(p.motivo, "partida");
  assert.equal(p.kg, 110);
  assert.deepEqual(kgs(p), [110, 110]);
  assert.deepEqual(reps(p), [null, null]);
  assert.equal(p.ref, "100 × 10");
});

test("sin registros ni peso personal, usa el peso de partida del plan si lo trae", () => {
  const p = M.prescribir(planA, 3, { ...JAL, kg0: 20 }, ctx([], "2026-12-27"));
  assert.equal(p.motivo, "partida");
  assert.deepEqual(kgs(p), [20, 20, 20]);
});

test("cuando todas las series llegaron al tope del rango, sube el peso y vuelve a la parte baja", () => {
  const S = [ses("a", "2026-12-20", 2, "d1", [ej("Hip thrust con barra", [[110, 8], [110, 8]])])];
  const p = M.prescribir(planA, 3, HT, ctx(S, "2026-12-27"));
  assert.equal(p.motivo, "sube");
  assert.equal(p.n, 3);
  assert.deepEqual(kgs(p), [115, 115, 115]);
  assert.deepEqual(reps(p), [6, 6, 6]);
});

test("si no cerró el rango, repite el peso y pide una repetición más por serie sin pasar del tope", () => {
  const S = [ses("a", "2026-12-20", 3, "d1", [ej("Hip thrust con barra", [[110, 8], [110, 7], [110, 6]])])];
  const p = M.prescribir(planA, 4, HT, ctx(S, "2026-12-27"));
  assert.equal(p.motivo, "repite");
  assert.deepEqual(kgs(p), [110, 110, 110]);
  assert.deepEqual(reps(p), [8, 8, 7]);
});

test("la serie añadida en una semana dura toma como objetivo las repeticiones de la última serie hecha", () => {
  const S = [ses("a", "2026-12-20", 6, "d1", [ej("Hip thrust con barra", [[110, 8], [110, 7], [110, 6]])])];
  const p = M.prescribir(planA, 7, HT, ctx(S, "2026-12-27"));
  assert.equal(p.n, 4);
  assert.deepEqual(reps(p), [8, 8, 7, 6]);
});

test("si ni la mejor serie llegó al mínimo del rango, baja un salto de peso", () => {
  const S = [ses("a", "2026-12-20", 3, "d1", [ej("Hip thrust con barra", [[110, 5], [110, 4], [110, 4]])])];
  const p = M.prescribir(planA, 4, HT, ctx(S, "2026-12-27"));
  assert.equal(p.motivo, "baja");
  assert.deepEqual(kgs(p), [105, 105, 105]);
  assert.deepEqual(reps(p), [6, 6, 6]);
});

test("tras 3 semanas o más sin el ejercicio propone cerca de un 10 % menos con las mismas repeticiones", () => {
  const S = [ses("a", "2026-11-20", 2, "d1", [ej("Hip thrust con barra", [[110, 8], [110, 8], [110, 8]])])];
  const p = M.prescribir(planA, 3, HT, ctx(S, "2026-12-27"));
  assert.equal(p.motivo, "reentrada");
  assert.deepEqual(kgs(p), [100, 100, 100]);
  assert.deepEqual(reps(p), [8, 8, 8]);
  assert.equal(p.ultima.dias, 37);
});

test("en la reentrada, si el salto mínimo supone más de un 15 %, mantiene el peso y quita 2 repeticiones", () => {
  const S = [ses("a", "2026-11-20", 2, "d1", [ej("Elevaciones laterales", [[5, 15], [5, 14], [5, 12]])])];
  const p = M.prescribir(planA, 3, LAT, ctx(S, "2026-12-27"));
  assert.equal(p.motivo, "reentrada");
  assert.deepEqual(kgs(p), [5, 5, 5]);
  assert.deepEqual(reps(p), [13, 12, 10]);
});

test("en la descarga propone la mitad de series con el mismo peso y el mínimo de repeticiones", () => {
  const S = [ses("a", "2026-12-20", 8, "d1", [ej("Hip thrust con barra", [[110, 8], [110, 8], [110, 8]])])];
  const p = M.prescribir(planA, 9, HT, ctx(S, "2026-12-27"));
  assert.equal(p.motivo, "descarga");
  assert.equal(p.n, 2);
  assert.deepEqual(kgs(p), [110, 110]);
  assert.deepEqual(reps(p), [6, 6]);
});

test("una sesión de descarga no rebaja la referencia de la semana siguiente", () => {
  const S = [
    ses("a", "2026-12-01", 8, "d1", [ej("Hip thrust con barra", [[115, 7], [115, 6], [115, 6]])]),
    ses("b", "2026-12-08", 9, "d1", [ej("Hip thrust con barra", [[115, 6], [115, 6]])], { descarga: true })
  ];
  const p = M.prescribir(planA, 3, HT, ctx(S, "2026-12-15"));
  assert.equal(p.motivo, "repite");
  assert.deepEqual(kgs(p), [115, 115, 115]);
  assert.deepEqual(reps(p), [8, 7, 7]);
});

test("los días sin el ejercicio se cuentan desde la última sesión, aunque fuera una descarga", () => {
  const S = [
    ses("a", "2026-11-10", 8, "d1", [ej("Hip thrust con barra", [[115, 7], [115, 6], [115, 6]])]),
    ses("b", "2026-12-08", 9, "d1", [ej("Hip thrust con barra", [[115, 6], [115, 6]])], { descarga: true })
  ];
  const p = M.prescribir(planA, 3, HT, ctx(S, "2026-12-15"));
  assert.equal(p.motivo, "repite");
  assert.equal(p.ultima.dias, 7);
});

test("con series en escalera toma como referencia el peso más repetido y, si empatan, el más alto", () => {
  const S = [ses("a", "2026-12-20", 3, "d1", [ej("Hack squat", [[10, 11], [12.5, 10], [15, 9]])])];
  const p = M.prescribir(planA, 4, HACK, ctx(S, "2026-12-27"));
  assert.equal(p.motivo, "repite");
  assert.deepEqual(kgs(p), [15, 15, 15]);
  assert.deepEqual(reps(p), [10, 9, 9]);
});

test("la sesión que se está editando no cuenta como historial de su propia propuesta", () => {
  const S = [
    ses("a", "2026-12-20", 3, "d1", [ej("Hip thrust con barra", [[110, 8], [110, 7], [110, 6]])]),
    ses("actual", "2026-12-27", 4, "d1", [ej("Hip thrust con barra", [[200, 1]])])
  ];
  const p = M.prescribir(planA, 4, HT, ctx(S, "2026-12-27", { excluir: "actual" }));
  assert.deepEqual(kgs(p), [110, 110, 110]);
});

/* ---------- propuesta en ejercicios con progresión por esfuerzo (RPE → RIR) ---------- */
const BANCA = { nombre: "Press banca con barra", lo: 5, hi: 5, basico: true, tope: 2.5, calib: { kg: 40 } };
const planB = {
  perfil: "prueba2", nombre: "Prueba 2", semanasTotal: 12, inicio: "2026-12-06",
  variantes: [{ id: "5d", nombre: "4 días y 1 opcional", dias: ["d1", "d4", "d5"] }],
  bloques: [
    { id: "b1", nombre: "Bloque 1", desde: 1, hasta: 4, crece: { basico: 0.04, resto: 0.025 } },
    { id: "b2", nombre: "Bloque 2", desde: 5, hasta: 8, crece: { basico: 0.015, resto: 0.015 } },
    { id: "b3", nombre: "Bloque 3", desde: 9, hasta: 12, crece: { basico: 0.015, resto: 0.015 } }
  ],
  semanas: [
    { rir: "3" }, { rir: "2" }, { rir: "1–2" }, { rir: "0–1" },
    { rir: "2" }, { rir: "1–2" }, { rir: "1" }, { rir: "3–4", descarga: true },
    { rir: "1–2" }, { rir: "1" }, { rir: "1" }, { rir: "3–4", descarga: true }
  ],
  rutinas: [
    { desde: 1, hasta: 4, dias: {
      d1: { titulo: "Push", grupo: "push", ejercicios: [
        { id: "b1d1e0", series: 3, prog: ["3x5@5", "3x5@6", "4x5@6.5", "4x5@7"], ...BANCA },
        { id: "b1d1e1", nombre: "Jalón al pecho agarre ancho", series: 2, lo: 8, hi: 12, prog: ["2x12@7", "3x10@8", "3x10@8.5", "4x8@9"], calib: { pct: 0.75, ref: "Jalón al pecho Agarre Neutro" } },
        { id: "b1d1e2", nombre: "Jalon Supino unilateral", series: 2, lo: 8, hi: 12 }
      ] },
      d4: { titulo: "Torso", grupo: "torso", ejercicios: [{ id: "b1d4e0", series: 3, prog: ["3x8@7", "3x8@7", "3x8@7.5", "3x8@8"], ...BANCA, lo: 8, hi: 8 }] },
      d5: { titulo: "Opcional", grupo: "opc", opcional: true, ejercicios: [{ id: "b1d5e0", nombre: "Curl inclinado con mancuernas", series: 2, lo: 10, hi: 15, prog: ["2x12@7"] }] }
    } },
    { desde: 5, hasta: 8, dias: {
      d1: { titulo: "Push", grupo: "push", ejercicios: [{ id: "b2d1e0", series: 4, prog: ["4x6@7", "4x5@7.5", "5x5@8", "2x5@6"], ...BANCA }] },
      d4: { titulo: "Torso", grupo: "torso", ejercicios: [] },
      d5: { titulo: "Opcional", grupo: "opc", opcional: true, ejercicios: [] }
    } },
    { desde: 9, hasta: 12, dias: {
      d1: { titulo: "Push", grupo: "push", ejercicios: [{ id: "b3d1e0", series: 1, prog: ["1x5@8 + 3x5@-10%", "1x4@8.5 + 3x4@-10%", "1x3@9 + 2x5@-15%", "2x5@6"], ...BANCA }] },
      d4: { titulo: "Torso", grupo: "torso", ejercicios: [] },
      d5: { titulo: "Opcional", grupo: "opc", opcional: true, ejercicios: [] }
    } }
  ]
};
const bancaB1 = planB.rutinas[0].dias.d1.ejercicios[0];
const bancaB1d4 = planB.rutinas[0].dias.d4.ejercicios[0];
const jalonAncho = planB.rutinas[0].dias.d1.ejercicios[1];
const bancaB2 = planB.rutinas[1].dias.d1.ejercicios[0];
const bancaB3 = planB.rutinas[2].dias.d1.ejercicios[0];
const rirs = (p) => p.sets.map((s) => s.rir);

test("un básico sin registros pide calibrar con las series, repeticiones y RIR de la semana", () => {
  const p = M.prescribir(planB, 1, bancaB1, ctx([], "2026-12-06"));
  assert.equal(p.tipo, "rpe");
  assert.equal(p.motivo, "calibra");
  assert.equal(p.n, 3);
  assert.deepEqual(kgs(p), [null, null, null]);
  assert.deepEqual(reps(p), [5, 5, 5]);
  assert.deepEqual(rirs(p), [5, 5, 5]);
  assert.equal(p.calKg, 40);
});

test("los kilos salen del 1RM estimado de la última sesión, con la mejora prevista del bloque, redondeando hacia abajo", () => {
  /* 60 × 5 con RIR 5 → 1RM 80 · +4 % = 83,2 · 5 reps con RIR 4 → 83,2 / 1,3 = 64 → 62,5 */
  const S = [ses("a", "2026-12-06", 1, "d1", [ej("Press banca con barra", [[60, 5, 5], [60, 5, 5], [60, 5, 5]])])];
  const p = M.prescribir(planB, 2, bancaB1, ctx(S, "2026-12-13"));
  assert.equal(p.motivo, "e1rm");
  assert.deepEqual(kgs(p), [62.5, 62.5, 62.5]);
  assert.deepEqual(rirs(p), [4, 4, 4]);
});

test("un básico no sube más que su tope semanal respecto al mismo día de la semana anterior", () => {
  /* 60 × 5 con RIR 7 → 1RM 84 · +4 % = 87,36 · / 1,3 = 67,2 → 65, pero el tope es 60 + 2,5 */
  const S = [ses("a", "2026-12-06", 1, "d1", [ej("Press banca con barra", [[60, 5, 7], [60, 5, 7], [60, 5, 7]])])];
  const p = M.prescribir(planB, 2, bancaB1, ctx(S, "2026-12-13"));
  assert.equal(p.motivo, "tope");
  assert.deepEqual(kgs(p), [62.5, 62.5, 62.5]);
});

test("el tope semanal se mide desde la serie más pesada: una primera serie de aproximación no rebaja la propuesta", () => {
  /* 60 × 6 con RIR 5 → 82 y 70 × 8 con RIR 4 → 98 · +4 % = 101,92 · / 1,3 = 78,4 → 77,5, pero el tope es 70 + 2,5 (no 60 + 2,5) */
  const S = [ses("a", "2026-12-06", 1, "d1", [ej("Press banca con barra", [[60, 6, 5], [70, 8, 4], [70, 8, 4]])])];
  const p = M.prescribir(planB, 2, bancaB1, ctx(S, "2026-12-13"));
  assert.equal(p.motivo, "tope");
  assert.deepEqual(kgs(p), [72.5, 72.5, 72.5]);
});

test("dentro de la misma semana no se suma la mejora prevista", () => {
  /* 62,5 × 5 con RIR 4 → 1RM 81,25 · 8 reps con RIR 3 → 81,25 / 1,3667 = 59,45 → 57,5 */
  const S = [ses("a", "2026-12-13", 2, "d1", [ej("Press banca con barra", [[62.5, 5, 4]])])];
  const p = M.prescribir(planB, 2, bancaB1d4, ctx(S, "2026-12-15", { dia: "d4" }));
  assert.deepEqual(kgs(p), [57.5, 57.5, 57.5]);
});

test("si no se apuntó el RIR, cuenta el que pedía aquella sesión", () => {
  /* 40 × 12 con RIR 3 (el pedido) → 1RM 60 · +2,5 % = 61,5 · 10 reps con RIR 2 → 43,9 → 42,5 (con RIR 0 saldría 40) */
  const S = [ses("a", "2026-12-06", 1, "d1", [ej("Jalón al pecho agarre ancho", [[40, 12], [40, 12]], { rirNum: 3 })])];
  const p = M.prescribir(planB, 2, jalonAncho, ctx(S, "2026-12-13"));
  assert.deepEqual(kgs(p), [42.5, 42.5, 42.5]);
});

test("la serie top sale del 1RM estimado y las de bajada de un porcentaje de la top", () => {
  /* 80 × 5 con RIR 2 → 98,67 · +1,5 % = 100,15 · 5 reps con RIR 2 → 81,2 → 80 · bajada −10 % = 72 → 70 */
  const S = [ses("a", "2027-01-17", 7, "d1", [ej("Press banca con barra", [[80, 5, 2]])])];
  const p = M.prescribir(planB, 9, bancaB3, ctx(S, "2027-01-31"));
  assert.equal(p.n, 4);
  assert.deepEqual(kgs(p), [80, 70, 70, 70]);
  assert.deepEqual(reps(p), [5, 5, 5, 5]);
  assert.deepEqual(rirs(p), [2, null, null, null]);
});

test("un ejercicio nuevo con otro de referencia estima los kilos a partir de él", () => {
  /* neutro 55 × 10 con RIR 2 → 77 · × 0,75 = 57,75 · 12 reps con RIR 3 → 38,5 → 37,5 */
  const S = [ses("a", "2026-12-10", 1, "d4", [ej("Jalón al pecho Agarre Neutro", [[55, 10, 2]])])];
  const p = M.prescribir(planB, 1, jalonAncho, ctx(S, "2026-12-12"));
  assert.equal(p.motivo, "estimado");
  assert.deepEqual(kgs(p), [37.5, 37.5]);
});

test("tras 3 semanas o más sin el ejercicio, el 1RM de referencia baja un 10 % y no suma mejora", () => {
  /* 70 × 5 con RIR 3 → 88,67 · × 0,9 = 79,8 · 5 reps con RIR 4 → 61,4 → 60 */
  const S = [ses("a", "2026-11-01", 1, "d1", [ej("Press banca con barra", [[70, 5, 3]])])];
  const p = M.prescribir(planB, 2, bancaB1, ctx(S, "2026-12-13"));
  assert.equal(p.motivo, "reentrada");
  assert.deepEqual(kgs(p), [60, 60, 60]);
});

test("en la semana de descarga no se aplica el tope de subida", () => {
  /* 70 × 5 con RIR 7 → 98 · +1,5 % = 99,47 · 5 reps con RIR 4 → 76,5 → 75 (el tope habría dejado 72,5) */
  const S = [ses("a", "2027-01-17", 7, "d1", [ej("Press banca con barra", [[70, 5, 7]])])];
  const p = M.prescribir(planB, 8, bancaB2, ctx(S, "2027-01-24"));
  assert.equal(p.n, 2);
  assert.deepEqual(kgs(p), [75, 75]);
  assert.notEqual(p.motivo, "tope");
});

test("después de una descarga no se suma la mejora prevista", () => {
  /* 70 × 5 con RIR 7 → 98 · 5 reps con RIR 2 → 79,5 → 77,5 (con mejora saldría 80) */
  const S = [ses("a", "2027-01-24", 8, "d1", [ej("Press banca con barra", [[70, 5, 7]])], { descarga: true })];
  const p = M.prescribir(planB, 9, bancaB3, ctx(S, "2027-01-31"));
  assert.equal(p.sets[0].kg, 77.5);
});

test("si la progresión no tiene dato para esa semana, el ejercicio se trata como de rango", () => {
  const curl = planB.rutinas[0].dias.d5.ejercicios[0];
  const p = M.prescribir(planB, 2, curl, ctx([], "2026-12-13", { dia: "d5" }));
  assert.equal(p.tipo, "rango");
  assert.equal(p.n, 2);
});

/* ---------- plan, sesión y semana ---------- */
const estado = (extra = {}) => ({ perfil: "prueba", ciclo: 1, sem: 1, variantes: {}, sesiones: [], peso: [], medidas: [], edits: {}, partida: {}, ajustes: {}, ...extra });

test("diaPlan devuelve el día de la rutina que toca esa semana", () => {
  assert.equal(M.diaPlan(planB, {}, 2, "d1").ejercicios[0].id, "b1d1e0");
  assert.equal(M.diaPlan(planB, {}, 6, "d1").ejercicios[0].id, "b2d1e0");
  assert.equal(M.diaPlan(planB, {}, 6, "d1").rIdx, 1);
});

test("diaPlan aplica los cambios guardados en «Editar día» solo a ese día y esa rutina", () => {
  const edits = { "0:d1": { ejercicios: [LAT] } };
  const d = M.diaPlan(planA, edits, 3, "d1");
  assert.deepEqual(d.ejercicios.map((e) => e.id), ["lat"]);
  assert.equal(d.editado, true);
  assert.equal(d.titulo, "Glúteo y femoral");
  assert.equal(M.diaPlan(planA, edits, 3, "d2").ejercicios[0].id, "jal");
  assert.equal(M.diaPlan(planB, { "0:d1": { ejercicios: [] } }, 6, "d1").ejercicios.length, 1);
});

test("varianteDe usa la variante elegida para esa semana y, si no hay, la primera del plan", () => {
  assert.equal(M.varianteDe(planA, estado(), 1), "4d");
  assert.equal(M.varianteDe(planA, estado({ variantes: { "1:1": "3d" } }), 1), "3d");
  assert.equal(M.varianteDe(planA, estado({ variantes: { "1:1": "3d" } }), 2), "4d");
  assert.equal(M.varianteDe(planA, estado({ variantes: { "1:1": "no-existe" } }), 1), "4d");
});

test("nuevaSesion prepara la sesión del día con la propuesta de la semana y los campos vacíos", () => {
  const S = estado({ partida: { "hip thrust con barra": { kg: 110 } } });
  const s = M.nuevaSesion(planA, S, "d1", { hoy: "2026-12-27", ahora: 1000, id: "s1" });
  assert.equal(s.id, "s1");
  assert.equal(s.fecha, "2026-12-27");
  assert.equal(s.fin, null);
  assert.deepEqual([s.ciclo, s.sem, s.dia, s.variante, s.grupo], [1, 1, "d1", "4d", "gf"]);
  assert.equal(s.titulo, "Glúteo y femoral");
  assert.equal(s.descarga, false);
  assert.deepEqual(s.ejercicios.map((e) => e.nombre), ["Hip thrust con barra", "Elevaciones laterales", "Hack squat"]);
  const ht = s.ejercicios[0];
  assert.equal(ht.series.length, 2);
  assert.deepEqual(ht.series[0], { kg: "", reps: "", rir: "", ok: false, p: { kg: 110, reps: null, rir: 3 } });
  assert.deepEqual([ht.lo, ht.hi, ht.rir, ht.rirNum], [6, 8, "3", 3]);
});

test("nuevaSesion marca la sesión como descarga cuando la semana lo es", () => {
  const s = M.nuevaSesion(planA, estado({ sem: 9 }), "d1", { hoy: "2026-12-27", ahora: 1000, id: "s1" });
  assert.equal(s.descarga, true);
  assert.equal(s.ejercicios[0].series.length, 2);
});

test("estadoSemana distingue los días hechos, en curso y pendientes de la variante elegida", () => {
  const S = estado({ sem: 3, sesiones: [
    ses("a", "2026-12-21", 3, "d1", [ej("Hip thrust con barra", [[110, 8]])]),
    ses("b", "2026-12-22", 3, "d2", [ej("Jalón al pecho", [[20, 8]])], { fin: null })
  ] });
  assert.deepEqual(M.estadoSemana(planA, S, 3).map((d) => [d.dia, d.estado, d.sid]), [["d1", "hecho", "a"], ["d2", "curso", "b"]]);
  assert.deepEqual(M.estadoSemana(planA, S, 4).map((d) => d.estado), ["pendiente", "pendiente"]);
});

test("al cambiar de variante a mitad de semana, un día ya hecho cuenta para su equivalente", () => {
  const S = estado({ sem: 3, variantes: { "1:3": "3d" }, sesiones: [ses("a", "2026-12-21", 3, "d1", [ej("Hip thrust con barra", [[110, 8]])], { grupo: "gf" })] });
  assert.deepEqual(M.estadoSemana(planA, S, 3).map((d) => [d.dia, d.estado]), [["t1", "hecho"]]);
});

test("las sesiones de otro ciclo no cuentan para la semana en curso", () => {
  const S = estado({ ciclo: 2, sem: 3, sesiones: [ses("a", "2026-12-21", 3, "d1", [ej("Hip thrust con barra", [[110, 8]])])] });
  assert.deepEqual(M.estadoSemana(planA, S, 3).map((d) => d.estado), ["pendiente", "pendiente"]);
});

test("la semana está completa cuando se han terminado todos los días no opcionales", () => {
  const hecha = (id, dia) => ses(id, "2026-12-21", 1, dia, [ej("Press banca con barra", [[60, 5]])]);
  assert.equal(M.semanaCompleta(planB, estado({ sesiones: [hecha("a", "d1")] }), 1), false);
  assert.equal(M.semanaCompleta(planB, estado({ sesiones: [hecha("a", "d1"), hecha("b", "d4")] }), 1), true);
  assert.equal(M.semanaCompleta(planB, estado({ sesiones: [hecha("a", "d1"), { ...hecha("b", "d4"), fin: null }] }), 1), false);
});

test("descansoDe usa el descanso del plan y, si falta, da más tiempo a básicos y series pesadas", () => {
  assert.equal(M.descansoDe({ nombre: "Abducción", lo: 15, hi: 20, descanso: 60 }), 60);
  assert.ok(M.descansoDe({ nombre: "Press banca con barra", lo: 5, hi: 5, basico: true }) > M.descansoDe({ nombre: "Curl", lo: 10, hi: 15 }));
  assert.ok(M.descansoDe({ nombre: "Remo", lo: 6, hi: 8 }) > M.descansoDe({ nombre: "Curl", lo: 10, hi: 15 }));
});

/* ---------- volumen por músculo ---------- */
test("musculos reconoce los ejercicios de las dos tablas y separa principales de secundarios", () => {
  const casos = [
    ["Hip thrust con barra", ["gluteo"], ["isquios"]],
    ["Hip thrust 2ble", ["gluteo"], ["isquios"]],
    ["Peso muerto rumano con barra", ["gluteo", "isquios"], ["lumbar"]],
    ["Peso muerto convencional", ["gluteo", "isquios", "lumbar"], ["cuadriceps", "espalda"]],
    ["Sentadilla búlgara sesgo glúteo", ["gluteo"], ["aductores", "cuadriceps"]],
    ["Sentadilla búlgara sesgo cuádriceps", ["cuadriceps"], ["aductores", "gluteo"]],
    ["Zancada atrás en Smith sesgo glúteo", ["gluteo"], ["aductores", "cuadriceps"]],
    ["Hack squat", ["cuadriceps", "gluteo"], ["aductores"]],
    ["Sentadilla libre con barra", ["cuadriceps", "gluteo"], ["aductores"]],
    ["Prensa 45º", ["cuadriceps"], ["aductores", "gluteo"]],
    ["Prensa pies juntos", ["cuadriceps"], ["aductores", "gluteo"]],
    ["Gemelo en prensa", ["gemelo"], []],
    ["Gemelo sentado", ["gemelo"], []],
    ["Extensión de cuádriceps", ["cuadriceps"], []],
    ["Extensión de cuádriceps unilateral", ["cuadriceps"], []],
    ["Extensión 45º sesgo glúteo", ["gluteo"], ["isquios", "lumbar"]],
    ["Pull-through", ["gluteo"], ["isquios"]],
    ["Patada de glúteo en polea", ["gluteo"], []],
    ["Abducción en máquina", ["abductores"], ["gluteo"]],
    ["Abducción de cadera en máquina", ["abductores"], ["gluteo"]],
    ["Curl femoral sentado", ["isquios"], []],
    ["Curl femoral tumbado", ["isquios"], []],
    ["Abdomen: crunch en polea o máquina", ["abdomen"], []],
    ["Crunch en Maquina", ["abdomen"], []],
    ["Jalón al pecho", ["dorsal"], ["biceps"]],
    ["Jalon Supino unilateral", ["dorsal"], ["biceps"]],
    ["Pullover en polea alta", ["dorsal"], ["triceps"]],
    ["Remo Gironda", ["dorsal", "espalda"], ["biceps", "deltPost"]],
    ["Remo en máquina con pecho apoyado", ["dorsal", "espalda"], ["biceps", "deltPost"]],
    ["Remo T", ["dorsal", "espalda"], ["biceps", "deltPost"]],
    ["Press inclinado con mancuernas", ["pecho"], ["deltAnt", "triceps"]],
    ["Press banca con barra", ["pecho"], ["deltAnt", "triceps"]],
    ["Press Mancuerna inclinado", ["pecho"], ["deltAnt", "triceps"]],
    ["Cruce de poleas", ["pecho"], ["deltAnt"]],
    ["Press militar con mancuernas", ["deltAnt"], ["deltLat", "triceps"]],
    ["Elevaciones laterales", ["deltLat"], []],
    ["Elevaciones laterales en polea", ["deltLat"], []],
    ["Deltoides Laterales", ["deltLat"], []],
    ["Hombro Posterior Maquina", ["deltPost"], ["espalda"]],
    ["Deltoides Posteriores en Peck Deck", ["deltPost"], ["espalda"]],
    ["Curl de bíceps", ["biceps"], []],
    ["Curl bayesiano en polea", ["biceps"], []],
    ["Curl martillo en polea con cuerda", ["biceps"], []],
    ["Curl inclinado con mancuernas", ["biceps"], []],
    ["Curl predicador en máquina", ["biceps"], []],
    ["Tríceps en polea", ["triceps"], []],
    ["Tricep en polea Barra Recta", ["triceps"], []],
    ["Press francés con barra Z", ["triceps"], []],
    ["Extensión de tríceps sobre la cabeza en polea", ["triceps"], []],
    ["Extensión de tríceps en polea con cuerda", ["triceps"], []],
    ["Ejercicio inventado", [], []]
  ];
  for (const [nombre, prim, sec] of casos) {
    const m = M.musculos(nombre);
    assert.deepEqual([nombre, m.prim.slice().sort(), m.sec.slice().sort()], [nombre, prim, sec]);
  }
});

test("volumen cuenta 1 serie para el músculo principal y media para el secundario", () => {
  const v = M.volumen([["Hip thrust con barra", 3], ["Abducción en máquina", 2], ["Prensa 45º", 2]]);
  assert.deepEqual(v, { gluteo: 5, isquios: 1.5, abductores: 2, cuadriceps: 2, aductores: 1 });
});

test("volumenSemana suma los días de la variante con las series de esa semana", () => {
  assert.deepEqual(M.volumenSemana(planA, {}, 3, "4d"), { gluteo: 6, isquios: 1.5, deltLat: 3, cuadriceps: 3, aductores: 1.5, dorsal: 3, biceps: 1.5 });
  assert.deepEqual(M.volumenSemana(planA, {}, 1, "4d"), { gluteo: 4, isquios: 1, deltLat: 2, cuadriceps: 2, aductores: 1, dorsal: 2, biceps: 1 });
  assert.deepEqual(M.volumenSemana(planA, {}, 7, "4d"), { gluteo: 8, isquios: 2, deltLat: 3, cuadriceps: 4, aductores: 2, dorsal: 3, biceps: 1.5 });
  assert.deepEqual(M.volumenSemana(planA, {}, 3, "3d"), { gluteo: 3, isquios: 1.5 });
});

test("volumenSemana cuenta las series de la progresión semanal y deja fuera los días opcionales salvo que se pidan", () => {
  assert.deepEqual(M.volumenSemana(planB, {}, 1, "5d"), { pecho: 6, deltAnt: 3, triceps: 3, dorsal: 4, biceps: 2 });
  assert.deepEqual(M.volumenSemana(planB, {}, 1, "5d", { opcionales: true }), { pecho: 6, deltAnt: 3, triceps: 3, dorsal: 4, biceps: 4 });
  assert.deepEqual(M.volumenSemana(planB, {}, 9, "5d"), { pecho: 4, deltAnt: 2, triceps: 2 });
});

test("volumenSemana tiene en cuenta los cambios de «Editar día»", () => {
  assert.deepEqual(M.volumenSemana(planA, { "0:d1": { ejercicios: [LAT] } }, 3, "4d"), { deltLat: 3, dorsal: 3, biceps: 1.5 });
});

/* ---------- marcas, constancia y calendario ---------- */
const htPrevio = [ses("a", "2026-12-13", 2, "d1", [ej("Hip thrust con barra", [[110, 8], [110, 8]])])];

test("marcas avisa de un récord de peso respecto a todo lo anterior", () => {
  const s = ses("b", "2026-12-20", 3, "d1", [ej("Hip thrust con barra", [[115, 6], [115, 5]])]);
  assert.deepEqual(M.marcas(s, htPrevio), [{ nombre: "Hip thrust con barra", tipo: "kg", kg: 115, reps: 6 }]);
});

test("marcas avisa de más repeticiones con el mismo peso como mejor marca estimada", () => {
  const s = ses("b", "2026-12-20", 3, "d1", [ej("Hip thrust con barra", [[110, 9], [110, 8]])]);
  assert.deepEqual(M.marcas(s, htPrevio), [{ nombre: "Hip thrust con barra", tipo: "e1rm", kg: 110, reps: 9 }]);
});

test("marcas no da récord la primera vez que se hace un ejercicio ni cuando solo se iguala", () => {
  const igual = ses("b", "2026-12-20", 3, "d1", [ej("Hip thrust con barra", [[110, 8]]), ej("Hack squat", [[20, 10]])]);
  assert.deepEqual(M.marcas(igual, htPrevio), []);
});

const hecha = (fecha) => ses("s" + fecha, fecha, 1, "d1", [ej("Hip thrust con barra", [[100, 8]])]);
const tresSemanas = [hecha("2026-12-21"), hecha("2026-12-16"), hecha("2026-12-08")];

test("racha cuenta las semanas seguidas (de lunes a domingo) con algún entreno", () => {
  assert.equal(M.racha(tresSemanas, "2026-12-23"), 3);
  assert.equal(M.racha([], "2026-12-23"), 0);
});

test("racha no se rompe por una semana que acaba de empezar, pero sí por una semana entera sin entrenar", () => {
  assert.equal(M.racha(tresSemanas, "2026-12-28"), 3);
  assert.equal(M.racha(tresSemanas, "2027-01-05"), 0);
});

test("semanas devuelve los entrenos de las últimas semanas, de la más antigua a la actual", () => {
  const S = tresSemanas.concat([hecha("2026-12-22")]);
  assert.deepEqual(M.semanas(S, "2026-12-23", 4), [
    { lunes: "2026-11-30", n: 0 }, { lunes: "2026-12-07", n: 1 }, { lunes: "2026-12-14", n: 1 }, { lunes: "2026-12-21", n: 2 }
  ]);
});

test("la constancia cuenta un entreno terminado aunque no tenga nada apuntado, pero no un borrador vacío", () => {
  const terminado = ses("t", "2026-12-22", 1, "d2", [ej("Jalón al pecho", [])]);
  const borrador = ses("b", "2026-12-15", 1, "d2", [ej("Jalón al pecho", [])], { fin: null });
  assert.equal(M.racha([terminado], "2026-12-23"), 1);
  assert.equal(M.racha([borrador], "2026-12-23"), 0);
  assert.deepEqual(M.semanas([terminado, borrador], "2026-12-23", 2), [{ lunes: "2026-12-14", n: 0 }, { lunes: "2026-12-21", n: 1 }]);
});

test("semanaCalendario calcula la semana del plan por fecha, sin salirse del programa", () => {
  assert.equal(M.semanaCalendario("2026-12-06", "2026-12-23", 12), 3);
  assert.equal(M.semanaCalendario("2026-12-06", "2026-12-06", 12), 1);
  assert.equal(M.semanaCalendario("2026-12-06", "2026-12-01", 12), 1);
  assert.equal(M.semanaCalendario("2026-12-06", "2027-06-01", 12), 12);
  assert.equal(M.semanaCalendario(null, "2026-12-23", 12), null);
});

test("motivoTxt dice las repeticiones en reserva como se dirían en el gimnasio", () => {
  const calibra = { tipo: "rpe", motivo: "calibra", sets: [], kg: null, calKg: 40, ultima: null };
  assert.equal(M.motivoTxt({ ...calibra, rir: "3,5" }, {}), "Calibra el peso: series de aproximación hasta quedarte con 3 o 4 repeticiones en reserva. Empieza en 40 kg.");
  assert.equal(M.motivoTxt({ ...calibra, rir: "1", calKg: null }, {}), "Calibra el peso: series de aproximación hasta quedarte con 1 repetición en reserva.");
  assert.equal(M.motivoTxt({ ...calibra, rir: "0", calKg: null }, {}), "Calibra el peso: series de aproximación hasta quedarte sin repeticiones en reserva.");
  assert.equal(M.motivoTxt({ tipo: "rango", motivo: "calibra", rir: "2–3", sets: [], kg: null, ultima: null }, {}), "Primera vez: sube poco a poco hasta un peso que te deje con 2–3 repeticiones en reserva y apúntalo.");
});

/* ---------- estado y copias de seguridad ---------- */
test("estadoInicial empieza en la semana que toca por calendario, o en la 1 si el plan no tiene fecha de inicio", () => {
  const a = M.estadoInicial(planB, "2026-12-23"), b = M.estadoInicial(planA, "2026-12-23");
  assert.deepEqual([a.perfil, a.ciclo, a.sem], ["prueba2", 1, 3]);
  assert.equal(b.sem, 1);
  assert.deepEqual([b.sesiones, b.peso, b.medidas], [[], [], []]);
});

test("normalizar completa los campos que falten y mantiene la semana dentro del programa", () => {
  const S = M.normalizar({ perfil: "prueba", sem: 99, sesiones: [{ id: "a", fecha: "2026-12-20" }] }, planA);
  assert.equal(S.sem, 9);
  assert.equal(S.ciclo, 1);
  assert.deepEqual([S.peso, S.medidas, S.edits, S.partida, S.variantes], [[], [], {}, {}, {}]);
  assert.deepEqual(S.sesiones[0].ejercicios, []);
});

const conDatosA = () => estado({ sem: 3, variantes: { "1:3": "3d" }, edits: { "0:d2": { ejercicios: [LAT] } },
  sesiones: [ses("a", "2026-12-20", 2, "d1", [ej("Hip thrust con barra", [[110, 8]])])],
  peso: [{ id: "p1", fecha: "2026-12-20", kg: 58.4 }], medidas: [{ id: "m1", fecha: "2026-12-20", v: { cintura: 66 } }] });
const copiaDe = (S) => JSON.parse(JSON.stringify(M.exportar(S, "2026-12-23T10:00:00.000Z")));

test("una copia exportada se restaura entera en un móvil vacío: registros, semana, variante y cambios del plan", () => {
  const S1 = conDatosA(), r = M.importar(M.estadoInicial(planA, "2026-12-24"), copiaDe(S1), planA);
  assert.deepEqual(r.estado.sesiones, S1.sesiones);
  assert.deepEqual(r.estado.peso, S1.peso);
  assert.deepEqual(r.estado.medidas, S1.medidas);
  assert.deepEqual([r.estado.sem, r.estado.variantes, r.estado.edits], [3, { "1:3": "3d" }, { "0:d2": { ejercicios: [LAT] } }]);
  assert.deepEqual(r.resumen, { sesiones: 1, peso: 1, medidas: 1, partida: 0, nombres: 0, descansos: 0, dias: 1 });
});

test("importar dos veces la misma copia no duplica nada", () => {
  const copia = copiaDe(conDatosA()), r1 = M.importar(M.estadoInicial(planA, "2026-12-24"), copia, planA), r2 = M.importar(r1.estado, copia, planA);
  assert.deepEqual(r2.resumen, { sesiones: 0, peso: 0, medidas: 0, partida: 0, nombres: 0, descansos: 0, dias: 0 });
  assert.equal(r2.estado.sesiones.length, 1);
});

test("en un móvil que ya tiene registros, importar añade los que faltan y no toca la semana en curso", () => {
  const local = estado({ sem: 5, sesiones: [ses("x", "2026-12-22", 5, "d2", [ej("Jalón al pecho", [[20, 8]])])] });
  const r = M.importar(local, copiaDe(conDatosA()), planA);
  assert.deepEqual(r.estado.sesiones.map((s) => s.id).sort(), ["a", "x"]);
  assert.equal(r.estado.sem, 5);
  assert.deepEqual(r.estado.variantes, {});
});

test("importar rechaza archivos que no son una copia de la app o que son de otra persona", () => {
  assert.throws(() => M.importar(estado(), { hola: 1 }, planA), /formato/);
  assert.throws(() => M.importar(estado(), null, planA), /formato/);
  assert.throws(() => M.importar(estado(), { app: "entreno", perfil: "otra", sesiones: [] }, planA), /perfil/);
});

test("importar acepta un historial antiguo archivado y los pesos de partida, sin pisar los que ya hubiera", () => {
  const datos = { app: "entreno", perfil: "prueba", v: 1,
    sesiones: [{ id: "bit-1", fecha: "2026-08-23", sem: null, ciclo: 0, dia: null, titulo: "Ciclo 1", fin: 1, archivo: true, nota: "", ejercicios: [{ id: "i", nombre: "Hip thrust con barra", nota: "", series: [{ kg: 100, reps: 8, rir: 1, ok: true }] }] }],
    partida: { "hack squat": { kg: 40, ref: "40 × 10" }, "jalon al pecho": { kg: 35 } } };
  const r = M.importar(estado({ partida: { "jalon al pecho": { kg: 30 } } }), datos, planA);
  assert.equal(r.estado.sesiones.length, 1);
  assert.deepEqual(r.estado.partida, { "jalon al pecho": { kg: 30 }, "hack squat": { kg: 40, ref: "40 × 10" } });
  assert.equal(r.resumen.partida, 1);
  assert.equal(M.historial(r.estado.sesiones, "Hip thrust con barra").length, 1);
  assert.deepEqual(M.estadoSemana(planA, r.estado, 1).map((d) => d.estado), ["pendiente", "pendiente"]);
});

/* ---------- resumen de series ---------- */
test("resumen de series: junta las seguidas con el mismo peso", () => {
  assert.equal(M.resumenSets([{ kg: 60, reps: 8 }, { kg: 60, reps: 8 }, { kg: 55, reps: 10 }]), "60 × 8, 8 y 55 × 10");
  assert.equal(M.resumenSets([{ kg: 7.5, reps: 9 }]), "7,5 × 9");
});

test("resumen de series: si solo se apuntaron los kilos, no inventa repeticiones", () => {
  assert.equal(M.resumenSets([{ kg: 40, reps: 0 }, { kg: 40, reps: 0 }]), "40 kg");
  assert.equal(M.resumenSets([{ kg: 15, reps: 0 }, { kg: 15, reps: 12 }, { kg: 17.5, reps: 0 }]), "15 × 12 y 17,5 kg");
});

test("resumen de series: sin kilos enseña solo las repeticiones, y sin nada queda vacío", () => {
  assert.equal(M.resumenSets([{ kg: 0, reps: 12 }, { kg: 0, reps: 10 }]), "12, 10");
  assert.equal(M.resumenSets([]), "");
  assert.equal(M.resumenSets(null), "");
});

test("al cargar o importar, unos kilos o unas repeticiones a cero cuentan como no apuntados", () => {
  const S = M.normalizar({ perfil: "prueba", sesiones: [{ id: "a", fecha: "2026-12-20", ejercicios: [{ nombre: "Curl", series: [{ kg: 40, reps: 0, rir: "" }, { kg: 0, reps: 12, rir: 0 }, { kg: "", reps: "", rir: "" }] }] }] }, planA);
  const ss = S.sesiones[0].ejercicios[0].series;
  assert.deepEqual([ss[0].kg, ss[0].reps], [40, ""]);
  /* un RIR de 0 sí es un dato: llegar al fallo */
  assert.deepEqual([ss[1].kg, ss[1].reps, ss[1].rir], ["", 12, 0]);
  assert.deepEqual([ss[2].kg, ss[2].reps, ss[2].rir], ["", "", ""]);
});

/* ---------- nombres y descansos que cambia cada persona ---------- */
test("descansoDe da prioridad al descanso que la persona ha fijado para ese ejercicio", () => {
  const abd = { nombre: "Abducción en máquina", lo: 15, hi: 20, descanso: 60 };
  assert.equal(M.descansoDe(abd, { "abduccion en maquina": 90 }), 90);
  assert.equal(M.descansoDe(abd, { "otro ejercicio": 90 }), 60);
  assert.equal(M.descansoDe(abd, {}), 60);
});

test("un descanso fijado en 0 significa sin temporizador y no vuelve al del plan", () => {
  assert.equal(M.descansoDe({ nombre: "Curl", lo: 10, hi: 15, descanso: 60 }, { curl: 0 }), 0);
});

test("renombrar un ejercicio se lleva su historial: la siguiente sesión sale con el nombre nuevo y propone desde lo registrado", () => {
  const S = estado({ sem: 4, sesiones: [ses("a", "2026-12-20", 3, "d1", [ej("Hip thrust con barra", [[110, 8], [110, 8], [110, 8]])])], partida: { "hip thrust con barra": { kg: 90 } }, descansos: { "hip thrust con barra": 180 } });
  M.renombrar(S, "Hip thrust con barra", "Empuje de cadera");
  assert.equal(S.sesiones[0].ejercicios[0].nombre, "Empuje de cadera");
  assert.deepEqual(S.partida, { "empuje de cadera": { kg: 90 } });
  assert.deepEqual(S.descansos, { "empuje de cadera": 180 });
  const s = M.nuevaSesion(planA, S, "d1", { hoy: "2026-12-27", ahora: 1000, id: "s2" }), e = s.ejercicios[0];
  assert.equal(e.nombre, "Empuje de cadera");
  assert.equal(e.motivo, "sube");
  assert.equal(e.series[0].p.kg, 115);
  assert.equal(e.descanso, 180);
});

test("el nombre nuevo vale en todos los días del plan donde aparece el ejercicio, sin copiar el día", () => {
  const S = estado();
  M.renombrar(S, "Hip thrust con barra", "Empuje de cadera");
  assert.equal(M.diaPlan(planA, S.edits, 1, "d1", S.alias).ejercicios[0].nombre, "Empuje de cadera");
  assert.equal(M.diaPlan(planA, S.edits, 1, "t1", S.alias).ejercicios[0].nombre, "Empuje de cadera");
  assert.equal(M.diaPlan(planA, S.edits, 1, "d1", S.alias).editado, false);
  assert.deepEqual(S.edits, {});
  assert.equal(M.diaPlan(planA, S.edits, 1, "d1", S.alias).ejercicios[1].nombre, "Elevaciones laterales");
});

test("renombrar dos veces seguidas deja el último nombre, y volver al original lo restaura", () => {
  const S = estado({ sesiones: [ses("a", "2026-12-20", 1, "d1", [ej("Hip thrust con barra", [[110, 8]])])] });
  M.renombrar(S, "Hip thrust con barra", "Empuje de cadera");
  M.renombrar(S, "Empuje de cadera", "Hip thrust pesado");
  assert.equal(M.diaPlan(planA, S.edits, 1, "d1", S.alias).ejercicios[0].nombre, "Hip thrust pesado");
  assert.equal(S.sesiones[0].ejercicios[0].nombre, "Hip thrust pesado");
  M.renombrar(S, "Hip thrust pesado", "Hip thrust con barra");
  assert.equal(M.diaPlan(planA, S.edits, 1, "d1", S.alias).ejercicios[0].nombre, "Hip thrust con barra");
  assert.equal(M.historial(S.sesiones, "Hip thrust con barra").length, 1);
});

test("renombrar también cambia el nombre en los días ya editados y solo toca ese ejercicio", () => {
  const S = estado({ edits: { "0:d2": { ejercicios: [{ ...JAL }, { ...HT }] } }, sesiones: [ses("a", "2026-12-20", 1, "d2", [ej("Jalón al pecho", [[30, 10]]), ej("Hack squat", [[15, 9]])])] });
  M.renombrar(S, "Jalón al pecho", "Jalón neutro");
  assert.deepEqual(S.edits["0:d2"].ejercicios.map((e) => e.nombre), ["Jalón neutro", "Hip thrust con barra"]);
  assert.deepEqual(S.sesiones[0].ejercicios.map((e) => e.nombre), ["Jalón neutro", "Hack squat"]);
});

test("un ejercicio renombrado sigue contando para los mismos músculos", () => {
  const S = estado({ edits: { "0:d2": { ejercicios: [{ ...JAL }] } } });
  const antes = M.volumenSemana(planA, S.edits, 3, "4d", { alias: S.alias });
  M.renombrar(S, "Hip thrust con barra", "El de la barra");
  M.renombrar(S, "Jalón al pecho", "Tirón alto");
  assert.deepEqual(M.volumenSemana(planA, S.edits, 3, "4d", { alias: S.alias }), antes);
  assert.ok(antes.gluteo > 0 && antes.dorsal > 0);
});

test("renombrar no hace nada con un nombre vacío o igual al que ya tenía", () => {
  const S = estado({ sesiones: [ses("a", "2026-12-20", 1, "d1", [ej("Hack squat", [[15, 9]])])] }), antes = JSON.stringify(S);
  assert.equal(M.renombrar(S, "Hack squat", "   "), false);
  assert.equal(M.renombrar(S, "Hack squat", "Hack squat"), false);
  assert.equal(JSON.stringify(S), antes);
});

test("corregir solo mayúsculas o tildes de un nombre también se guarda", () => {
  const S = estado({ sesiones: [ses("a", "2026-12-20", 1, "d1", [ej("Hack squat", [[15, 9]])])] });
  assert.equal(M.renombrar(S, "Hack squat", "Hack Squat"), true);
  assert.equal(S.sesiones[0].ejercicios[0].nombre, "Hack Squat");
  assert.equal(M.diaPlan(planA, S.edits, 1, "d1", S.alias).ejercicios[2].nombre, "Hack Squat");
});

test("la estimación a partir de otro ejercicio sigue al ejercicio de referencia aunque se haya renombrado", () => {
  const ancho = planB.rutinas[0].dias.d1.ejercicios[1];
  const S = { ...estado(), sesiones: [ses("a", "2026-12-08", 1, "d1", [ej("Jalón al pecho Agarre Neutro", [[60, 10, 2]])])] };
  M.renombrar(S, "Jalón al pecho Agarre Neutro", "Jalón neutro");
  const p = M.prescribir(planB, 2, ancho, ctx(S.sesiones, "2026-12-15", { alias: S.alias }));
  assert.equal(p.motivo, "estimado");
  assert.equal(p.refNombre, "Jalón neutro");
});

test("normalizar añade los nombres y descansos propios a los datos guardados con una versión anterior", () => {
  const S = M.normalizar({ perfil: "prueba", sesiones: [{ id: "a", fecha: "2026-12-20" }] }, planA);
  assert.deepEqual([S.alias, S.descansos], [{}, {}]);
  assert.equal(S.sesiones.length, 1);
});

test("la copia de seguridad lleva los nombres y descansos cambiados y los restaura en un móvil vacío", () => {
  const S1 = conDatosA();
  S1.descansos = { "jalon al pecho": 90 };
  M.renombrar(S1, "Hip thrust con barra", "Empuje de cadera");
  const r = M.importar(M.estadoInicial(planA, "2026-12-24"), copiaDe(S1), planA);
  assert.deepEqual(r.estado.alias, S1.alias);
  assert.deepEqual(r.estado.descansos, { "jalon al pecho": 90 });
  assert.equal(M.diaPlan(planA, r.estado.edits, 1, "d1", r.estado.alias).ejercicios[0].nombre, "Empuje de cadera");
});

test("en un móvil con registros, importar una copia aplica sus nombres nuevos también a lo que ya había", () => {
  const local = estado({ sem: 5, descansos: { "jalon al pecho": 120 }, sesiones: [ses("x", "2026-12-22", 5, "d1", [ej("Hip thrust con barra", [[100, 8]])])] });
  const S1 = conDatosA();
  S1.descansos = { "jalon al pecho": 90, "hack squat": 200 };
  M.renombrar(S1, "Hip thrust con barra", "Empuje de cadera");
  const r = M.importar(local, copiaDe(S1), planA);
  assert.equal(M.historial(r.estado.sesiones, "Empuje de cadera").length, 2);
  assert.equal(M.diaPlan(planA, r.estado.edits, 5, "d1", r.estado.alias).ejercicios[0].nombre, "Empuje de cadera");
  assert.deepEqual(r.estado.descansos, { "jalon al pecho": 120, "hack squat": 200 });
});

test("renombrar un ejercicio que no es del plan cambia sus entrenos y no afecta a un ejercicio nuevo con el nombre antiguo", () => {
  const S = estado({ sesiones: [ses("a", "2026-12-20", 1, null, [ej("Curl araña", [[10, 12]])])] });
  assert.equal(M.renombrar(S, "Curl araña", "Curl predicador", planA), true);
  assert.equal(S.sesiones[0].ejercicios[0].nombre, "Curl predicador");
  assert.deepEqual(S.alias, {});
  S.edits["0:d2"] = { ejercicios: [{ id: "n", nombre: "Curl araña", series: 3, lo: 8, hi: 12 }] };
  assert.equal(M.diaPlan(planA, S.edits, 1, "d2", S.alias).ejercicios[0].nombre, "Curl araña");
});

/* ---------- nombres cambiados y copias de seguridad ---------- */
/* así son las copias de la versión anterior y los archivos con el historial: sin nombres ni descansos propios */
const copiaAntigua = () => ({ app: "entreno", perfil: "prueba", v: 1, sesiones: [ses("h1", "2026-12-18", 1, "d1", [ej("Hip thrust con barra", [[80, 8], [80, 8], [80, 8]])])], partida: { "jalon al pecho": { kg: 30 } } });

test("cambiar un nombre y después importar el historial no parte el ejercicio en dos, con el móvil vacío o con datos", () => {
  const vacio = M.estadoInicial(planA, "2026-12-24"), usado = estado({ sesiones: [ses("m1", "2026-12-20", 1, "d1", [ej("Hip thrust con barra", [[85, 8], [85, 8], [85, 8]])])] });
  [[vacio, 1, 85], [usado, 2, 90]].forEach(([local, sesiones, kg]) => {
    M.renombrar(local, "Hip thrust con barra", "Empuje de cadera", planA);
    M.renombrar(local, "Jalón al pecho", "Tirón alto", planA);
    const S = M.importar(local, copiaAntigua(), planA).estado;
    assert.equal(M.historial(S.sesiones, "Empuje de cadera").length, sesiones);
    assert.equal(M.historial(S.sesiones, "Hip thrust con barra").length, 0);
    assert.deepEqual(S.partida, { "tiron alto": { kg: 30 } });
    const e = M.nuevaSesion(planA, { ...S, sem: 3 }, "d1", { hoy: "2026-12-26", ahora: 1000, id: "n" }).ejercicios[0];
    assert.deepEqual([e.nombre, e.motivo, e.series[0].p.kg], ["Empuje de cadera", "sube", kg]);
  });
});

test("si los dos móviles cambiaron el mismo nombre, manda el de este y el historial queda junto", () => {
  const local = M.estadoInicial(planA, "2026-12-24"), otro = estado(copiaAntigua());
  M.renombrar(local, "Hip thrust con barra", "Empuje de cadera", planA);
  M.renombrar(otro, "Hip thrust con barra", "Puente con barra", planA);
  otro.descansos = { "puente con barra": 200 };
  const S = M.importar(local, copiaDe(otro), planA).estado;
  assert.deepEqual(S.alias, { "hip thrust con barra": "Empuje de cadera" });
  assert.equal(M.historial(S.sesiones, "Empuje de cadera").length, 1);
  assert.deepEqual(S.descansos, { "empuje de cadera": 200 });
});

test("importar una copia con dos nombres intercambiados no mezcla sus historiales", () => {
  const otro = estado({ sesiones: [ses("a", "2026-12-18", 1, "d1", [ej("Hip thrust con barra", [[80, 8]]), ej("Hack squat", [[20, 9]])])] });
  M.renombrar(otro, "Hip thrust con barra", "Uno", planA);
  M.renombrar(otro, "Hack squat", "Hip thrust con barra", planA);
  M.renombrar(otro, "Uno", "Hack squat", planA);
  const local = estado({ sesiones: [ses("b", "2026-12-20", 1, "d1", [ej("Hip thrust con barra", [[85, 8]]), ej("Hack squat", [[25, 9]])])] });
  const S = M.importar(local, copiaDe(otro), planA).estado;
  assert.deepEqual(M.historial(S.sesiones, "Hack squat").map((h) => h.best > 50), [true, true]);
  assert.deepEqual(M.historial(S.sesiones, "Hip thrust con barra").map((h) => h.best > 50), [false, false]);
  assert.deepEqual(M.diaPlan(planA, S.edits, 1, "d1", S.alias).ejercicios.map((e) => e.nombre), ["Hack squat", "Elevaciones laterales", "Hip thrust con barra"]);
});

test("lo que ya se había cambiado en un móvil vacío no se pierde al importar una copia", () => {
  const local = M.estadoInicial(planA, "2026-12-24");
  local.descansos = { "hack squat": 200 };
  local.edits = { "0:t1": { ejercicios: [LAT] } };
  local.ajustes = { estilo: "clasico" };
  const otro = conDatosA();
  Object.assign(otro, { alias: {}, descansos: { "hack squat": 90, "jalon al pecho": 60 }, ajustes: { tema: "oscuro", estilo: "pastel" } });
  const S = M.importar(local, copiaDe(otro), planA).estado;
  assert.deepEqual(S.descansos, { "hack squat": 200, "jalon al pecho": 60 });
  assert.deepEqual(Object.keys(S.edits).sort(), ["0:d2", "0:t1"]);
  assert.deepEqual(S.ajustes, { tema: "oscuro", estilo: "clasico" });
});

test("importar cuenta también los nombres, los descansos y los días cambiados que trae la copia", () => {
  const otro = estado({ descansos: { "jalon al pecho": 60 }, edits: { "0:d2": { ejercicios: [LAT] } } });
  M.renombrar(otro, "Hip thrust con barra", "Empuje de cadera", planA);
  const r = M.importar(M.estadoInicial(planA, "2026-12-24"), copiaDe(otro), planA).resumen;
  assert.deepEqual([r.nombres, r.descansos, r.dias], [1, 1, 1]);
});

test("un nombre sin letras ni números en una copia no se tiene en cuenta", () => {
  const S = M.normalizar({ perfil: "prueba", alias: { "hack squat": "💪", "jalon al pecho": 7, "hip thrust con barra": "Empuje" } }, planA);
  assert.deepEqual(S.alias, { "hip thrust con barra": "Empuje" });
});

/* ---------- nombres cambiados: casos límite ---------- */
test("renombrar un ejercicio apuntado a mano no cambia el nombre que ya tenía otro del plan", () => {
  const S = estado();
  M.renombrar(S, "Hip thrust con barra", "Empuje de cadera", planA);
  S.sesiones = [ses("a", "2026-12-20", 1, null, [ej("Hip thrust con barra", [[60, 12]])])];
  M.renombrar(S, "Hip thrust con barra", "Hip thrust en casa", planA);
  assert.equal(S.sesiones[0].ejercicios[0].nombre, "Hip thrust en casa");
  assert.equal(M.diaPlan(planA, S.edits, 1, "d1", S.alias).ejercicios[0].nombre, "Empuje de cadera");
});

test("en un día editado los nombres son los que se han puesto allí: no se les vuelve a aplicar el cambio de nombre", () => {
  const S = estado();
  M.renombrar(S, "Hip thrust con barra", "Empuje de cadera", planA);
  S.edits["0:d1"] = { ejercicios: [{ ...HT }, { ...HT, nombre: "Empuje de cadera" }] };
  assert.deepEqual(M.diaPlan(planA, S.edits, 1, "d1", S.alias).ejercicios.map((e) => e.nombre), ["Hip thrust con barra", "Empuje de cadera"]);
  assert.equal(M.diaPlan(planA, S.edits, 1, "t1", S.alias).ejercicios[0].nombre, "Empuje de cadera");
});

test("ejerciciosDia da los ejercicios de un día con los nombres cambiados y el de siempre como base", () => {
  const S = estado();
  M.renombrar(S, "Hip thrust con barra", "Empuje de cadera", planA);
  const l = M.ejerciciosDia(planA, S.edits, 0, "d1", S.alias);
  assert.deepEqual([l[0].nombre, l[0].base, l[1].nombre, l[1].base], ["Empuje de cadera", "Hip thrust con barra", "Elevaciones laterales", undefined]);
  assert.deepEqual(M.ejerciciosDia(planA, S.edits, 7, "d1", S.alias), []);
});

test("cambiar el nombre del ejercicio de referencia, aunque no esté en ningún día, no rompe la estimación", () => {
  const S = { ...estado(), sesiones: [ses("a", "2026-12-08", 1, "d1", [ej("Jalón al pecho Agarre Neutro", [[60, 10, 2]])])] };
  M.renombrar(S, "Jalón al pecho Agarre Neutro", "Jalón neutro", planB);
  const p = M.prescribir(planB, 2, jalonAncho, ctx(S.sesiones, "2026-12-15", { alias: S.alias }));
  assert.deepEqual([p.motivo, p.refNombre], ["estimado", "Jalón neutro"]);
});

test("un ejercicio renombrado sube de peso con el mismo salto que antes", () => {
  const libre = { id: "p", nombre: "Press inclinado con mancuernas", series: 3, lo: 8, hi: 12 };
  assert.equal(M.incDe(libre), 2.5);
  assert.equal(M.incDe({ ...libre, nombre: "El del banco", base: libre.nombre }), 2.5);
});

test("al dar un nombre reconocible a un ejercicio propio empieza a contar para sus músculos", () => {
  const S = estado({ edits: { "0:d2": { ejercicios: [{ id: "n", nombre: "Máquina roja", series: 3, lo: 8, hi: 12 }] } } });
  M.renombrar(S, "Máquina roja", "Curl femoral tumbado", planA);
  assert.equal(M.volumenSemana(planA, S.edits, 3, "4d").isquios > 3, true);
  assert.equal("base" in S.edits["0:d2"].ejercicios[0], false);
});

test("un ejercicio importado sin nombre no deja el entreno sin poder abrirse: se queda con uno genérico", () => {
  const S = M.normalizar({ perfil: "a", sesiones: [{ id: "x", fecha: "2026-12-01", ejercicios: [{ series: [{ kg: 20, reps: 8 }] }, { nombre: "  ", series: [] }, { nombre: "Remo", series: [] }] }] }, planA);
  assert.deepEqual(S.sesiones[0].ejercicios.map((e) => e.nombre), ["Ejercicio", "Ejercicio", "Remo"]);
});
