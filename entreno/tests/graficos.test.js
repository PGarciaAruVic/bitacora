"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const G = require("../graficos.js");

test("marcas del eje: valores redondos y como mucho cuatro", () => {
  assert.deepEqual(G.marcas(58.2, 59.6), [58, 59, 60]);
  assert.deepEqual(G.marcas(100, 142), [100, 120, 140, 160]);
  assert.deepEqual(G.marcas(0, 3), [0, 1, 2, 3]);
  assert.deepEqual(G.marcas(7.5, 20), [5, 10, 15, 20]);
});

test("marcas del eje: con un solo valor deja margen por arriba y por abajo", () => {
  assert.deepEqual(G.marcas(66, 66), [65, 66, 67]);
});

test("marcas del eje: los decimales no arrastran errores de coma flotante", () => {
  assert.deepEqual(G.marcas(0.62, 0.71), [0.6, 0.65, 0.7, 0.75]);
});

test("línea: un punto por dato, colocados por fecha y con el último valor rotulado", () => {
  const g = G.linea([{ t: 0, v: 60, rot: "1 dic" }, { t: 10, v: 58, rot: "11 dic" }, { t: 20, v: 59, rot: "21 dic" }], { ancho: 340, alto: 170, fmt: (v) => String(v).replace(".", ",") + " kg" });
  assert.equal(g.pts.length, 3);
  assert.equal((g.svg.match(/<circle /g) || []).length, 3);
  /* el del medio cae justo en el centro del área de dibujo: mitad del tiempo */
  assert.equal(g.pts[1].x, (g.pts[0].x + g.pts[2].x) / 2);
  /* 60 arriba, 58 abajo */
  assert.ok(g.pts[0].y < g.pts[2].y && g.pts[2].y < g.pts[1].y);
  assert.match(g.svg, /class="g-ultimo"[^>]*>59 kg</);
  assert.match(g.svg, />1 dic</);
  assert.match(g.svg, />21 dic</);
});

test("línea: un único dato se dibuja centrado y sin trazo", () => {
  const g = G.linea([{ t: 5, v: 58.4, rot: "23 dic" }], { ancho: 340, alto: 170 });
  assert.equal(g.pts.length, 1);
  assert.equal(g.pts[0].x, 34 + (340 - 34 - 16) / 2);
  assert.doesNotMatch(g.svg, /class="g-linea"/);
});

test("línea: escapa los rótulos que vienen de datos importados", () => {
  const g = G.linea([{ t: 0, v: 1, rot: "<b>x" }, { t: 1, v: 2, rot: "y" }], {});
  assert.doesNotMatch(g.svg, /<b>x/);
  assert.match(g.svg, /&lt;b&gt;x/);
});

test("chispa: une los valores y marca el último", () => {
  const s = G.chispa([10, 12, 11, 15]);
  assert.match(s, /<path d="M/);
  assert.equal((s.match(/<circle /g) || []).length, 1);
  assert.equal(G.chispa([]), "");
});

/* caja del rótulo del último valor (estimación generosa: 7 unidades por letra, 12 de alto) y altura de la línea en cada x */
function cajaUltimo(g) {
  const m = g.svg.match(/class="g-ultimo" x="([\d.]+)" y="([\d.]+)" text-anchor="end">([^<]*)</);
  const der = Number(m[1]), base = Number(m[2]);
  return { izq: der - m[3].length * 7, der, arriba: base - 12, abajo: base + 2, base };
}
function alturaLinea(pts, x) {
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i];
    if (x >= a.x && x <= b.x) return a.y + ((x - a.x) / (b.x - a.x)) * (b.y - a.y);
  }
  return null;
}
function pisaLaLinea(g) {
  const c = cajaUltimo(g);
  for (let x = Math.max(c.izq, g.pts[0].x); x <= Math.min(c.der, g.pts[g.pts.length - 1].x); x += 1) {
    const y = alturaLinea(g.pts, x);
    if (y != null && y > c.arriba && y < c.abajo) return true;
  }
  return false;
}

test("línea: si la serie termina bajando, el rótulo del último valor no pisa el trazo", () => {
  const g = G.linea([{ t: 0, v: 59.6 }, { t: 10, v: 59.4 }, { t: 20, v: 58.9 }, { t: 30, v: 58.4 }], { fmt: (v) => String(v).replace(".", ",") + " kg" });
  assert.equal(pisaLaLinea(g), false);
  /* y se queda dentro del dibujo, por encima de las fechas */
  const c = cajaUltimo(g);
  assert.ok(c.base <= 170 - 24 - 2 && c.arriba >= 0, "rótulo fuera de la zona de dibujo: " + JSON.stringify(c));
});

test("línea: si la serie termina subiendo, el rótulo sigue justo encima del último punto", () => {
  const g = G.linea([{ t: 0, v: 58 }, { t: 10, v: 59 }, { t: 20, v: 60 }], { fmt: (v) => v + " kg" });
  const u = g.pts[g.pts.length - 1], c = cajaUltimo(g);
  assert.equal(pisaLaLinea(g), false);
  assert.ok(c.base < u.y && u.y - c.base <= 12, "el rótulo debería ir pegado encima del punto");
});

test("línea: con el último punto abajo del todo y una caída fuerte, el rótulo sube lo justo para librar el trazo", () => {
  const g = G.linea([{ t: 0, v: 60 }, { t: 10, v: 58 }], { fmt: (v) => v + " kg" });
  assert.equal(pisaLaLinea(g), false);
  assert.ok(cajaUltimo(g).base <= 170 - 24 - 2);
});
