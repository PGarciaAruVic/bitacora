"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const M = require("../motor.js");

function cargar(nombre) {
  const src = fs.readFileSync(path.join(__dirname, "..", "planes", nombre + ".js"), "utf8");
  const w = {};
  new Function("window", src)(w);
  return { plan: w.PLAN, src };
}
const PLANES = ["andrea", "pablo"].map(cargar);
const coma = (v) => String(v).replace(".", ",");

for (const { plan, src } of PLANES) {
  const quien = plan.perfil;

  test(`${quien}: hay una ficha de semana por cada semana y los bloques las cubren todas sin huecos`, () => {
    assert.equal(plan.semanas.length, plan.semanasTotal);
    const cubiertas = [];
    plan.bloques.forEach((b) => { for (let s = b.desde; s <= b.hasta; s++) cubiertas.push(s); });
    assert.deepEqual(cubiertas, Array.from({ length: plan.semanasTotal }, (_, i) => i + 1));
    const deRutinas = [];
    plan.rutinas.forEach((r) => { for (let s = r.desde; s <= r.hasta; s++) deRutinas.push(s); });
    assert.deepEqual(deRutinas, cubiertas);
  });

  test(`${quien}: todos los días de cada variante existen en todas las rutinas y tienen ejercicios válidos`, () => {
    for (const r of plan.rutinas) for (const v of plan.variantes) for (const id of v.dias) {
      const d = r.dias[id];
      assert.ok(d && d.titulo, `falta el día ${id} en la rutina ${r.desde}–${r.hasta}`);
      assert.ok(d.ejercicios.length > 0, `día ${id} sin ejercicios`);
      for (const e of d.ejercicios) {
        assert.ok(e.id && e.nombre, `ejercicio sin id o nombre en ${id}`);
        assert.ok(e.series >= 1 && e.lo >= 1 && e.hi >= e.lo, `series o rango raros en ${e.nombre}`);
      }
    }
  });

  test(`${quien}: cada progresión semanal tiene un dato legible por cada semana de su rutina`, () => {
    for (const r of plan.rutinas) for (const id of Object.keys(r.dias)) for (const e of r.dias[id].ejercicios) {
      if (!e.prog) continue;
      assert.equal(e.prog.length, r.hasta - r.desde + 1, `${e.nombre} (${id})`);
      e.prog.forEach((p) => assert.ok(M.parseProg(p).length > 0, `${e.nombre}: «${p}»`));
    }
  });

  test(`${quien}: todos los ejercicios del plan cuentan para algún músculo`, () => {
    for (const r of plan.rutinas) for (const id of Object.keys(r.dias)) for (const e of r.dias[id].ejercicios) {
      assert.ok(M.musculos(e.nombre).prim.length > 0, `sin músculo: ${e.nombre}`);
    }
  });

  test(`${quien}: la app puede preparar una sesión de cada día en todas las semanas`, () => {
    for (let sem = 1; sem <= plan.semanasTotal; sem++) for (const v of plan.variantes) for (const id of v.dias) {
      const S = M.normalizar({ perfil: plan.perfil, sem, variantes: { ["1:" + sem]: v.id } }, plan);
      const s = M.nuevaSesion(plan, S, id, { hoy: "2027-01-10", ahora: 1, id: "x" });
      assert.ok(s.ejercicios.length > 0);
      s.ejercicios.forEach((e) => { assert.ok(e.series.length >= 1, `${e.nombre} sin series en S${sem}`); assert.ok(e.obj && e.txt, `${e.nombre} sin texto`); });
    }
  });

  test(`${quien}: los enlaces a estudios son https y el plan no lleva datos personales de registros`, () => {
    plan.fuentes.forEach((f) => assert.match(f.u, /^https:\/\//));
    assert.doesNotMatch(src, /kg0|[Tt]u referencia|diagnostico/);
  });
}

test("andrea: las cifras de glúteo del resumen de cambios salen del propio plan", () => {
  const { plan } = PLANES[0];
  const antes = M.volumen(plan.anterior.dias.flat()).gluteo;
  const inicio = M.volumenSemana(plan, {}, 1, "4d").gluteo, base = M.volumenSemana(plan, {}, 3, "4d").gluteo, pico = M.volumenSemana(plan, {}, 7, "4d").gluteo;
  const texto = plan.cambios.join(" ");
  assert.doesNotMatch(texto, /[{}]/);
  for (const v of [antes, inicio, base, pico]) assert.ok(texto.includes(coma(v) + " "), `falta ${coma(v)} en el resumen`);
});

test("andrea: el porcentaje que conserva la semana de 3 días sale del propio plan", () => {
  const { plan } = PLANES[0];
  const pierna = (v) => (v.gluteo || 0) + (v.cuadriceps || 0) + (v.isquios || 0);
  const pct = Math.round((100 * pierna(M.volumenSemana(plan, {}, 3, "3d"))) / pierna(M.volumenSemana(plan, {}, 3, "4d")));
  assert.ok(plan.cambios.join(" ").includes(pct + " %"), `falta ${pct} % en el resumen`);
});

test("pablo: el texto del bloque 1 da las series semanales reales de la primera y la cuarta semana", () => {
  const { plan } = PLANES[1];
  const total = (sem) => {
    let n = 0;
    plan.variantes[0].dias.forEach((id) => {
      const d = M.diaPlan(plan, {}, sem, id);
      if (d.opcional) return;
      d.ejercicios.forEach((e) => { n += M.prescribir(plan, sem, e, { sesiones: [], hoy: "2027-01-10", ciclo: 1, dia: id }).n; });
    });
    return n;
  };
  assert.ok(plan.porque[0].includes(`de ${total(1)} a ${total(4)} series semanales`), plan.porque[0]);
});
