"use strict";
/* Pruebas de extremo a extremo en formato móvil. Necesitan Playwright con Chromium:
   node --test entreno/tests/e2e/ */
const test = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");

const RAIZ = path.join(__dirname, "..", "..", "..");
const TIPOS = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8", ".jpg": "image/jpeg", ".webp": "image/webp", ".md": "text/markdown; charset=utf-8" };
let servidor, base, navegador;
/* para simular una publicación: si tiene valor, el servidor entrega los sw.js con esa versión */
let versionSW = null;

test.before(async () => {
  servidor = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (!p.startsWith("/bitacora/")) { res.writeHead(404); return res.end(); }
    p = p.slice("/bitacora".length);
    if (p.endsWith("/")) p += "index.html";
    const f = path.join(RAIZ, p);
    if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end("no"); }
    res.writeHead(200, { "content-type": TIPOS[path.extname(f)] || "application/octet-stream", "cache-control": "no-cache" });
    if (versionSW && path.basename(f) === "sw.js") return res.end(fs.readFileSync(f, "utf8").replace(/const VERSION = "[^"]*";/, 'const VERSION = "' + versionSW + '";'));
    fs.createReadStream(f).pipe(res);
  });
  await new Promise((ok) => servidor.listen(0, "127.0.0.1", ok));
  base = "http://127.0.0.1:" + servidor.address().port + "/bitacora/entreno/";
  navegador = await chromium.launch();
});
test.after(async () => { await navegador.close(); await new Promise((ok) => servidor.close(ok)); });

const SEMILLA = { app: "entreno", perfil: "andrea", v: 1, sesiones: [], peso: [], medidas: [], partida: { "hip thrust con barra": { kg: 90, ref: "100 × 6 y 90 × 8" }, "jalon al pecho": { kg: 30 } } };

/* abre una app en un móvil nuevo (sin datos), con la fecha fija en el miércoles 23 de diciembre de 2026 */
async function abrir(perfil, opts = {}) {
  const ctx = await navegador.newContext({ viewport: { width: opts.ancho || 390, height: opts.alto || 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true, locale: "es-ES", timezoneId: "Europe/Madrid", acceptDownloads: true, colorScheme: opts.oscuro ? "dark" : "light" });
  const page = await ctx.newPage();
  page.setDefaultTimeout(5000);
  const errores = [];
  page.on("pageerror", (e) => errores.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error") errores.push(m.text()); });
  await page.clock.install({ time: new Date(opts.fecha || "2026-12-23T10:00:00") });
  if (opts.estado) await page.addInitScript(([k, v]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, v); }, ["entreno:" + perfil + ":v1", JSON.stringify(opts.estado)]);
  if (opts.antes) await opts.antes(page);
  await page.goto(base + perfil + "/");
  await page.getByRole("heading", { level: 1 }).first().waitFor();
  return { ctx, page, errores };
}
/* cambia de pestaña y espera a que esté pintada */
const ir = async (page, nombre) => {
  const a = page.getByRole("navigation", { name: "Secciones" }).getByRole("link", { name: nombre, exact: true });
  await a.click();
  await page.locator('.tabs a[aria-current="page"]', { hasText: nombre }).waitFor();
};
const dia = (page, id) => page.locator(`[data-dia="${id}"]`);
const ej = (page, nombre) => page.locator("section.ej").filter({ has: page.getByRole("heading", { name: nombre, exact: true }) });
async function pegarCopia(page, datos) {
  await ir(page, "Más");
  await page.getByLabel("Texto de la copia").fill(JSON.stringify(datos));
  await page.getByRole("button", { name: "Importar el texto" }).click();
}
const guardado = (page, perfil) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), "entreno:" + perfil + ":v1");

test("Andrea: el primer día enseña la semana 1 con sus cuatro sesiones y sin errores", async () => {
  const { ctx, page, errores } = await abrir("andrea");
  await assert.doesNotReject(page.getByRole("heading", { level: 1, name: "Semana 1 de 12" }).waitFor());
  assert.equal(await page.locator("[data-dia]").count(), 4);
  assert.equal(await dia(page, "d1").getByRole("heading").innerText(), "Glúteo y femoral");
  assert.equal(await page.getByRole("radio", { name: "4 días" }).isChecked(), true);
  assert.deepEqual(errores, []);
  await ctx.close();
});

test("Andrea: tras importar sus pesos de partida, la sesión propone los kilos y se registra con un toque", async () => {
  const { ctx, page, errores } = await abrir("andrea");
  await pegarCopia(page, SEMILLA);
  await ir(page, "Hoy");
  await dia(page, "d1").getByRole("button", { name: "Empezar" }).click();
  await page.getByRole("heading", { level: 1, name: "Glúteo y femoral" }).waitFor();
  const ht = ej(page, "Hip thrust con barra");
  assert.match(await ht.locator(".ej-prop").innerText(), /Peso de partida: 90 kg/);
  assert.equal(await ht.getByLabel("Kilos, serie 1").getAttribute("placeholder"), "90");
  assert.equal(await ht.locator(".serie").count(), 2);
  await ht.getByRole("button", { name: "Serie 1 hecha" }).click();
  assert.equal(await ht.getByLabel("Kilos, serie 1").inputValue(), "90");
  assert.equal(await ht.getByRole("button", { name: "Serie 1 hecha" }).getAttribute("aria-pressed"), "true");
  await ht.getByLabel("Repeticiones, serie 1").fill("8");
  await ht.getByLabel("RIR, serie 1").fill("3");
  await ht.getByLabel("RIR, serie 1").blur();
  const S = await guardado(page, "andrea");
  assert.deepEqual(S.sesiones[0].ejercicios[0].series[0], { kg: 90, reps: 8, rir: 3, ok: true, p: { kg: 90, reps: null, rir: 3 } });
  assert.deepEqual(errores, []);
  await ctx.close();
});

test("Andrea: en la sesión se pueden añadir y quitar series, saltar un ejercicio, añadir uno extra y comentar", async () => {
  const { ctx, page } = await abrir("andrea");
  await dia(page, "d1").getByRole("button", { name: "Empezar" }).click();
  const ht = ej(page, "Hip thrust con barra");
  await ht.getByRole("button", { name: "Añadir serie" }).click();
  assert.equal(await ht.locator(".serie").count(), 3);
  await ht.getByRole("button", { name: "Quitar serie" }).click();
  await ht.getByRole("button", { name: "Quitar serie" }).click();
  assert.equal(await ht.locator(".serie").count(), 1);
  await page.getByRole("button", { name: "Opciones de Abducción en máquina" }).click();
  await page.getByRole("button", { name: "No lo he hecho hoy" }).click();
  await page.getByRole("button", { name: "Añadir ejercicio" }).click();
  await page.getByLabel("Ejercicio", { exact: true }).fill("Face pull");
  await page.getByLabel("Series", { exact: true }).fill("2");
  await page.getByRole("button", { name: "Añadir", exact: true }).click();
  assert.equal(await ej(page, "Face pull").locator(".serie").count(), 2);
  await ej(page, "Face pull").getByLabel("Kilos, serie 1").fill("12,5");
  await ej(page, "Face pull").getByLabel("Repeticiones, serie 1").fill("15");
  await page.getByLabel("Comentario del entreno").fill("Buenas sensaciones");
  await page.getByRole("button", { name: "Terminar entreno" }).click();
  await page.getByRole("heading", { name: "Entreno guardado" }).waitFor();
  const s = (await guardado(page, "andrea")).sesiones[0];
  assert.ok(s.fin > 0);
  assert.equal(s.nota, "Buenas sensaciones");
  assert.deepEqual(s.ejercicios.map((e) => [e.nombre, e.series.length, !!e.omitido]), [
    ["Hip thrust con barra", 1, false], ["Peso muerto rumano con barra", 2, false], ["Sentadilla búlgara sesgo glúteo", 2, false],
    ["Curl femoral sentado", 2, false], ["Abducción en máquina", 2, true], ["Face pull", 2, false]
  ]);
  assert.deepEqual([s.ejercicios[5].series[0].kg, s.ejercicios[5].series[0].reps, s.ejercicios[5].extra], [12.5, 15, true]);
  await ctx.close();
});

test("Andrea: se puede terminar un entreno sin rellenar ningún campo y queda marcado en la semana", async () => {
  const { ctx, page } = await abrir("andrea");
  await dia(page, "d2").getByRole("button", { name: "Empezar" }).click();
  await page.getByRole("button", { name: "Terminar entreno" }).click();
  await page.getByRole("button", { name: "Hecho", exact: true }).click();
  await page.getByRole("heading", { level: 1, name: "Semana 1 de 12" }).waitFor();
  assert.equal(await dia(page, "d2").getAttribute("data-estado"), "hecho");
  assert.equal(await dia(page, "d1").getAttribute("data-estado"), "pendiente");
  await ctx.close();
});

test("Andrea: salir de una sesión sin tocar nada no deja un entreno a medias", async () => {
  const { ctx, page } = await abrir("andrea");
  await dia(page, "d1").getByRole("button", { name: "Empezar" }).click();
  await page.getByRole("link", { name: "Volver" }).click();
  await page.getByRole("heading", { level: 1, name: "Semana 1 de 12" }).waitFor();
  assert.equal(await dia(page, "d1").getAttribute("data-estado"), "pendiente");
  assert.equal((await guardado(page, "andrea")).sesiones.length, 0);
  await ctx.close();
});

test("Andrea: la semana siguiente propone subir el peso si la anterior cerró el rango", async () => {
  const { ctx, page } = await abrir("andrea");
  await pegarCopia(page, SEMILLA);
  await ir(page, "Hoy");
  await dia(page, "d1").getByRole("button", { name: "Empezar" }).click();
  const ht = ej(page, "Hip thrust con barra");
  for (const n of [1, 2]) {
    await ht.getByRole("button", { name: `Serie ${n} hecha` }).click();
    await ht.getByLabel(`Repeticiones, serie ${n}`).fill("8");
  }
  await page.getByRole("button", { name: "Terminar entreno" }).click();
  await page.getByRole("button", { name: "Hecho", exact: true }).click();
  await page.getByRole("button", { name: "Semana siguiente" }).click();
  await page.getByRole("heading", { level: 1, name: "Semana 2 de 12" }).waitFor();
  await page.clock.setFixedTime(new Date("2026-12-30T10:00:00"));
  await dia(page, "d1").getByRole("button", { name: "Empezar" }).click();
  const ht2 = ej(page, "Hip thrust con barra");
  assert.match(await ht2.locator(".ej-prop").innerText(), /Sube a 95 kg/);
  assert.equal(await ht2.getByLabel("Kilos, serie 1").getAttribute("placeholder"), "95");
  assert.equal(await ht2.getByLabel("Repeticiones, serie 1").getAttribute("placeholder"), "6");
  assert.match(await ht2.locator(".ej-ultima").innerText(), /90 × 8, 8/);
  await ctx.close();
});

test("Andrea: al pasar a 3 días cambian las sesiones y la ya hecha cuenta para su equivalente", async () => {
  const { ctx, page } = await abrir("andrea");
  await dia(page, "d1").getByRole("button", { name: "Empezar" }).click();
  await page.getByRole("button", { name: "Terminar entreno" }).click();
  await page.getByRole("button", { name: "Hecho", exact: true }).click();
  await page.getByRole("radio", { name: "3 días" }).check();
  assert.deepEqual(await page.locator("[data-dia]").evaluateAll((els) => els.map((e) => [e.dataset.dia, e.dataset.estado])), [["t1", "hecho"], ["t2", "pendiente"], ["t3", "pendiente"]]);
  assert.match(await dia(page, "t2").getByRole("heading").innerText(), /Tren superior y glúteo ligero/);
  await ctx.close();
});

test("Andrea: el peso y las medidas se apuntan en un paso y quedan en la lista", async () => {
  const { ctx, page } = await abrir("andrea");
  await ir(page, "Cuerpo");
  await page.getByLabel("Peso (kg)").fill("58,4");
  await page.getByRole("button", { name: "Guardar peso" }).click();
  await page.getByLabel("Cintura (cm)").fill("66");
  await page.getByLabel("Cadera (cm)").fill("96,5");
  await page.getByRole("button", { name: "Guardar medidas" }).click();
  const S = await guardado(page, "andrea");
  assert.deepEqual(S.peso.map((x) => [x.fecha, x.kg]), [["2026-12-23", 58.4]]);
  assert.deepEqual(S.medidas.map((x) => [x.fecha, x.v]), [["2026-12-23", { cintura: 66, cadera: 96.5 }]]);
  assert.match(await page.locator(".peso-ultimo").innerText(), /58,4/);
  await ctx.close();
});

test("Andrea: una sesión pasada se puede abrir desde el historial y corregir", async () => {
  const { ctx, page } = await abrir("andrea");
  await dia(page, "d1").getByRole("button", { name: "Empezar" }).click();
  const ht = ej(page, "Hip thrust con barra");
  await ht.getByLabel("Kilos, serie 1").fill("100");
  await ht.getByLabel("Repeticiones, serie 1").fill("8");
  await page.getByRole("button", { name: "Terminar entreno" }).click();
  await page.getByRole("button", { name: "Hecho", exact: true }).click();
  await ir(page, "Progreso");
  await page.locator(".hist a").first().click();
  await page.getByRole("heading", { level: 1, name: "Glúteo y femoral" }).waitFor();
  await ej(page, "Hip thrust con barra").getByLabel("Repeticiones, serie 1").fill("9");
  await ej(page, "Hip thrust con barra").getByLabel("Repeticiones, serie 1").blur();
  await page.reload();
  assert.equal(await ej(page, "Hip thrust con barra").getByLabel("Repeticiones, serie 1").inputValue(), "9");
  await ctx.close();
});

test("un entreno libre empieza vacío, admite ejercicios a mano y queda en el historial sin contar como día del plan", async () => {
  const { ctx, page, errores } = await abrir("andrea");
  await page.getByRole("button", { name: "Entreno libre" }).click();
  await page.getByRole("heading", { level: 1, name: "Entreno libre" }).waitFor();
  assert.equal(await page.locator("section.ej").count(), 0);
  await page.getByRole("button", { name: "Añadir ejercicio" }).click();
  await page.getByLabel("Ejercicio").fill("Sentadilla goblet");
  await page.getByLabel("Series", { exact: true }).fill("2");
  await page.getByRole("button", { name: "Añadir", exact: true }).click();
  const goblet = ej(page, "Sentadilla goblet");
  assert.equal(await goblet.locator(".serie").count(), 2);
  await goblet.getByLabel("Kilos, serie 1").fill("12");
  await goblet.getByLabel("Repeticiones, serie 1").fill("15");
  await page.getByRole("button", { name: "Terminar entreno" }).click();
  await page.getByRole("heading", { name: "Entreno guardado" }).waitFor();
  await page.getByRole("button", { name: "Hecho", exact: true }).click();
  await page.getByRole("heading", { level: 1, name: "Semana 1 de 12" }).waitFor();
  assert.match(await page.locator(".pie-barra").innerText(), /0 de 4 sesiones/);
  assert.equal(await page.locator('[data-dia][data-estado="hecho"]').count(), 0);
  await ir(page, "Progreso");
  assert.match(await page.locator(".hist").innerText(), /Entreno libre/);
  assert.match(await page.getByRole("link", { name: /Sentadilla goblet/ }).innerText(), /12 × 15/);
  assert.deepEqual(errores, []);
  await ctx.close();
});

test("Cuerpo: un peso borrado por error se recupera con «Deshacer»", async () => {
  const { ctx, page, errores } = await abrir("andrea");
  await ir(page, "Cuerpo");
  await page.getByLabel("Peso (kg)").fill("58,4");
  await page.getByRole("button", { name: "Guardar peso" }).click();
  await page.getByRole("button", { name: "Borrar el peso del 23 dic" }).click();
  await page.getByText("Peso borrado").waitFor();
  assert.equal(await page.getByRole("button", { name: "Borrar el peso del 23 dic" }).count(), 0);
  await page.waitForFunction(() => JSON.parse(localStorage.getItem("entreno:andrea:v1")).peso.length === 0);
  await page.getByRole("button", { name: "Deshacer" }).click();
  await page.getByRole("button", { name: "Borrar el peso del 23 dic" }).waitFor();
  await page.waitForFunction(() => JSON.parse(localStorage.getItem("entreno:andrea:v1")).peso.length === 1);
  assert.deepEqual((await guardado(page, "andrea")).peso.map((x) => [x.fecha, x.kg]), [["2026-12-23", 58.4]]);
  assert.deepEqual(errores, []);
  await ctx.close();
});

const aspecto = (page) => page.evaluate(() => { const r = document.documentElement, c = getComputedStyle(r);
  return { estilo: r.dataset.estilo, tema: r.dataset.tema, acento: r.dataset.acento, pagina: c.getPropertyValue("--pagina").trim(), color: c.getPropertyValue("--acento").trim() }; });
/* todas las fotos de la pantalla han cargado */
const fotos = (page) => page.evaluate(() => Promise.all(Array.from(document.querySelectorAll("#vista img"), (i) => (i.complete ? i : new Promise((ok) => { i.onload = i.onerror = () => ok(i); })))).then((l) => l.map((i) => i.naturalWidth > 0)));

test("Andrea: la app abre con el estilo disciplina en oscuro, con el collage en la portada y foto en cada día", async () => {
  const { ctx, page, errores } = await abrir("andrea");
  const a = await aspecto(page);
  assert.deepEqual([a.estilo, a.tema, a.acento], ["disciplina", "oscuro", "lino"]);
  assert.equal(await page.locator(".saludo").innerText(), "DISCIPLINA");
  const teselas = await page.locator(".portada .collage img").evaluateAll((l) => l.map((i) => { const r = i.getBoundingClientRect(); return { izq: Math.round(r.left), der: Math.round(r.right), arriba: Math.round(r.top), abajo: Math.round(r.bottom), src: i.getAttribute("src") }; }));
  assert.equal(teselas.length, 6);
  assert.equal(new Set(teselas.map((t) => t.src)).size, 6);
  /* dos columnas a sangre y sin huecos, con los cortes a distinta altura */
  const col = (izq) => teselas.filter((t) => t.izq === izq).sort((x, y) => x.arriba - y.arriba), i = col(0), d = col(195);
  assert.deepEqual([i.length, d.length], [3, 3]);
  [i, d].forEach((c) => { assert.equal(c[0].arriba, 0); assert.ok(c.every((t, k) => !k || Math.abs(t.arriba - c[k - 1].abajo) <= 1), "hueco entre fotos"); });
  assert.equal(i[2].abajo, d[2].abajo);
  assert.ok(Math.abs(i[0].abajo - d[0].abajo) > 4 && Math.abs(i[1].abajo - d[1].abajo) > 4, "los cortes van a la misma altura");
  assert.equal(await page.locator(".dia img").count(), 4);
  assert.ok((await fotos(page)).every(Boolean));
  assert.equal(await page.locator('meta[name="theme-color"]').getAttribute("content"), a.pagina);
  assert.equal(await page.evaluate(() => document.fonts.ready.then(() => ['800 30px "Archivo"', '500 17px "Cormorant Garamond"'].every((f) => document.fonts.check(f)))), true);
  assert.deepEqual(errores, []);
  await ctx.close();
});

test("disciplina: los días forman otro collage y, en las semanas de 3 días, el hueco lo ocupa el cartel de neón", async () => {
  for (const ancho of [320, 390]) {
    const { ctx, page } = await abrir("andrea", { ancho });
    const mide = () => page.locator(".dias").evaluate((l) => { const c = getComputedStyle(l, "::after"); return { alto: Math.round(l.getBoundingClientRect().height), ancho: l.getBoundingClientRect().width, cartel: c.content === "none" ? "" : c.content, cajas: Array.from(l.children, (x) => { const r = x.getBoundingClientRect(), o = l.getBoundingClientRect(); return [Math.round(r.left - o.left), Math.round(r.top - o.top), Math.round(r.right - o.left), Math.round(r.bottom - o.top)]; }) }; });
    const cuatro = await mide(), m = ancho / 2;
    assert.equal(cuatro.ancho, ancho);
    assert.equal(cuatro.cartel, "");
    const [a, b, c, d] = cuatro.cajas;
    assert.deepEqual([a[0], a[1], a[2], b[0], b[1], b[2]], [0, 0, m, m, 0, ancho]);
    assert.deepEqual([c[1], d[1], c[3], d[3]], [a[3], b[3], cuatro.alto, cuatro.alto], "los días no encajan sin huecos");
    assert.ok(a[3] - b[3] >= 24, "los cortes van a la misma altura");
    await page.getByRole("radio", { name: "3 días" }).check();
    await page.locator("[data-dia]").nth(2).waitFor();
    const tres = await mide();
    assert.equal(tres.cajas.length, 3);
    assert.match(tres.cartel, /descanso/i);
    await ctx.close();
  }
});

test("Pablo: la app abre con el estilo winter arc en oscuro, con la montaña en la portada, su marca propia y foto en cada día", async () => {
  const { ctx, page, errores } = await abrir("pablo");
  const a = await aspecto(page);
  assert.deepEqual([a.estilo, a.tema, a.acento], ["winter", "oscuro", "nieve"]);
  assert.equal(await page.locator(".portada img").count(), 1);
  assert.equal(await page.locator(".portada .marca svg").count(), 1);
  assert.equal(await page.locator(".saludo").innerText(), "WINTER ARC");
  assert.equal(await page.locator(".dia img").count(), 5);
  assert.deepEqual(await fotos(page), [true, true, true, true, true, true]);
  assert.equal(await page.evaluate(() => document.fonts.ready.then(() => document.fonts.check('600 30px "Saira"'))), true);
  assert.equal(await page.locator('meta[name="theme-color"]').getAttribute("content"), a.pagina);
  assert.deepEqual(errores, []);
  await ctx.close();
});

test("Plan, Progreso y Cuerpo abren también con una foto de su estilo, y en el clásico siguen sin ella", async () => {
  for (const [perfil, estilo] of [["andrea", "disciplina"], ["andrea", "pastel"], ["pablo", "winter"], ["andrea", "clasico"]]) {
    const { ctx, page, errores } = await abrir(perfil, { estado: { app: "entreno", perfil, v: 1, sesiones: [], ajustes: { estilo } } });
    for (const [t, f] of [["Plan", "plan"], ["Progreso", "fin"], ["Cuerpo", "libre"]]) {
      await ir(page, t);
      const textos = t === "Progreso" ? 0 : 1;
      if (estilo === "clasico") { assert.equal(await page.locator("#vista img").count(), 0); assert.equal(await page.locator(".cab .sub").count(), textos); continue; }
      /* el texto largo va debajo de la foto, no encima */
      assert.deepEqual([await page.locator(".portada .sub").count(), await page.locator(".portada + .sub").count()], [0, textos], t);
      assert.match(await page.locator(".portada img").getAttribute("src"), new RegExp(`img/${estilo}/${f}\\.`));
      assert.deepEqual(await fotos(page), [true], t);
    }
    assert.deepEqual(errores, []);
    await ctx.close();
  }
});

/* contraste de un texto con la foto que tiene debajo: se fotografía el fondo sin el texto y se compara con su parte más parecida al color de la letra (sin contar el 5 % más extremo) */
async function contrasteSobreFoto(page, texto) {
  /* al centro de la pantalla: pegado al borde de abajo lo taparía la barra de pestañas */
  await texto.evaluate((el) => el.scrollIntoView({ block: "center" }));
  /* lo que ocupan las letras, no la caja entera, que puede ser más ancha */
  const caja = await texto.evaluate((el) => { const r = document.createRange(); r.selectNodeContents(el); const { x, y, width, height } = r.getBoundingClientRect(); return { x, y, width, height }; });
  const color = await texto.evaluate((el) => { const c = getComputedStyle(el).color; el.style.visibility = "hidden"; return c; });
  const captura = (await page.screenshot({ clip: caja })).toString("base64");
  await texto.evaluate((el) => { el.style.visibility = ""; });
  return page.evaluate(async ([png, color]) => {
    const im = new Image(); im.src = "data:image/png;base64," + png; await im.decode();
    const c = document.createElement("canvas"); c.width = im.width; c.height = im.height;
    const x = c.getContext("2d"); x.drawImage(im, 0, 0);
    const canal = (v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4), luz = (r, g, b) => 0.2126 * canal(r) + 0.7152 * canal(g) + 0.0722 * canal(b);
    const d = x.getImageData(0, 0, c.width, c.height).data, l = [];
    for (let k = 0; k < d.length; k += 4) l.push(luz(d[k], d[k + 1], d[k + 2]));
    l.sort((a, b) => a - b);
    const t = luz(...color.match(/[\d.]+/g).slice(0, 3).map(Number)), en = (p) => l[Math.floor(l.length * p)];
    return t > en(0.5) ? (t + 0.05) / (en(0.95) + 0.05) : (en(0.05) + 0.05) / (t + 0.05);
  }, [captura, color]);
}
for (const [perfil, estilo] of [["andrea", "disciplina"], ["pablo", "winter"]]) {
  test(`${estilo}: «Volver» y el título se leen encima de la foto de cualquier día`, async () => {
    const { ctx, page } = await abrir(perfil);
    const dias = await page.locator(".dia").count();
    for (let i = 0; i <= dias; i++) {
      if (i < dias) await page.locator(".dia").nth(i).getByRole("button", { name: "Empezar" }).click();
      else await page.getByRole("button", { name: "Entreno libre" }).click();
      const volver = page.locator(".portada .volver");
      await volver.waitFor();
      assert.deepEqual(await fotos(page), [true]);
      for (const [que, min] of [[".volver", 4.5], ["h1", 3], [".sub", 4.5]]) {
        const c = await contrasteSobreFoto(page, page.locator(".portada " + que));
        assert.ok(c >= min, `${que} de ${await page.locator("h1").innerText()}: ${c.toFixed(1)}`);
      }
      await volver.click();
      await page.getByRole("heading", { level: 1, name: /^Semana/ }).waitFor();
    }
    await ctx.close();
  });
  test(`${estilo}: en la pantalla de inicio, el nombre del estilo y los textos de cada día se leen encima de sus fotos`, async () => {
    for (const ancho of [320, 390, 440]) for (const tema of ["oscuro", "claro"]) {
      const { ctx, page } = await abrir(perfil, { ancho, estado: { app: "entreno", perfil, v: 1, sesiones: [], ajustes: { tema } } });
      await page.evaluate(() => document.querySelectorAll("img").forEach((i) => { i.loading = "eager"; }));
      assert.ok((await fotos(page)).every(Boolean));
      const mira = async (sel, min) => { const ve = await page.locator(sel).all(); assert.ok(ve.length, "no está " + sel); for (const t of ve) { const c = await contrasteSobreFoto(page, t); assert.ok(c >= min, `${sel} «${await t.innerText()}» a ${ancho} px en ${tema}: ${c.toFixed(1)}`); } };
      await mira(".saludo", 3);
      await mira(".inicio h1", 3);
      if (estilo === "disciplina") await mira(".dia-n", 3);
      await mira(".dia h2", 3);
      await mira(".dia .peq-txt", 4.5);
      await ctx.close();
    }
  });
}

test("la sesión y el resumen final llevan la foto del día", async () => {
  const { ctx, page } = await abrir("andrea");
  await dia(page, "d2").getByRole("button", { name: "Empezar" }).click();
  await page.getByRole("heading", { level: 1, name: "Tren superior" }).waitFor();
  assert.match(await page.locator(".portada img").getAttribute("src"), /img\/disciplina\/ts\./);
  assert.deepEqual(await fotos(page), [true]);
  await page.getByRole("button", { name: "Terminar entreno" }).click();
  await page.getByRole("heading", { name: "Entreno guardado" }).waitFor();
  assert.match(await page.locator(".portada img").getAttribute("src"), /img\/disciplina\/fin\./);
  assert.deepEqual(await fotos(page), [true]);
  await ctx.close();
});

test("Más: el estilo, el tema y el color se cambian al momento y se quedan guardados", async () => {
  const { ctx, page, errores } = await abrir("andrea");
  await ir(page, "Más");
  await page.getByRole("radio", { name: "Café" }).check();
  await page.getByRole("radio", { name: "Claro" }).check();
  const dia = await aspecto(page);
  assert.deepEqual([dia.estilo, dia.tema, dia.acento], ["disciplina", "claro", "cafe"]);
  await page.reload();
  await page.getByRole("heading", { level: 1, name: "Más" }).waitFor();
  assert.deepEqual(await aspecto(page), dia);
  assert.equal(await page.getByRole("radio", { name: "Café" }).isChecked(), true);
  /* el pastel sigue disponible, con sus colores */
  await page.getByRole("radio", { name: "Pastel" }).check();
  await page.getByRole("radio", { name: "Lila" }).check();
  await page.getByRole("radio", { name: "Oscuro" }).check();
  const noche = await aspecto(page);
  assert.deepEqual([noche.estilo, noche.tema, noche.acento], ["pastel", "oscuro", "lila"]);
  /* el estilo clásico es la libreta de antes: sin fotos y con los colores de los discos */
  await page.getByRole("radio", { name: "Clásico" }).check();
  await page.getByRole("radio", { name: "Azul" }).check();
  const clasico = await aspecto(page);
  assert.deepEqual([clasico.estilo, clasico.tema, clasico.acento, clasico.pagina, clasico.color], ["clasico", "oscuro", "azul", "#14181C", "#6298EE"]);
  await ir(page, "Hoy");
  await page.getByRole("heading", { level: 1, name: "Semana 1 de 12" }).waitFor();
  assert.equal(await page.locator("#vista img").count(), 0);
  /* al volver a cada estilo, sigue el color que se había elegido para él */
  await ir(page, "Más");
  await page.getByRole("radio", { name: "Pastel" }).check();
  assert.equal((await aspecto(page)).acento, "lila");
  await page.getByRole("radio", { name: "Disciplina" }).check();
  assert.equal((await aspecto(page)).acento, "cafe");
  assert.deepEqual((await guardado(page, "andrea")).ajustes.acentos, { disciplina: "cafe", pastel: "lila", clasico: "azul" });
  assert.deepEqual(errores, []);
  await ctx.close();
});

test("quien ya tenía la app con el tema oscuro y un color elegido los conserva en el estilo clásico", async () => {
  const { ctx, page } = await abrir("andrea", { estado: { ...SEMILLA, ajustes: { tema: "oscuro", acento: "verde" } } });
  assert.deepEqual([(await aspecto(page)).estilo, (await aspecto(page)).tema], ["disciplina", "oscuro"]);
  await ir(page, "Más");
  await page.getByRole("radio", { name: "Clásico" }).check();
  assert.equal((await aspecto(page)).acento, "verde");
  await ctx.close();
});

test("quien había elegido un estilo en «Más» lo conserva cuando la app pasa a traer otro de serie", async () => {
  for (const [estilo, acento] of [["pastel", "menta"], ["clasico", "azul"]]) {
    const { ctx, page } = await abrir("andrea", { estado: { ...SEMILLA, ajustes: { estilo, acentos: { [estilo]: acento } } } });
    assert.deepEqual([(await aspecto(page)).estilo, (await aspecto(page)).acento], [estilo, acento]);
    await ctx.close();
  }
});

test("Más: las fotos del estilo llevan su crédito, con autor, enlace al original y licencia", async () => {
  const { ctx, page, errores } = await abrir("pablo");
  await ir(page, "Más");
  const cred = page.locator("details.creditos");
  await cred.getByText("Fotos de este estilo").click();
  const filas = cred.getByRole("listitem");
  const esperadas = await page.evaluate(() => new Set(Object.values(window.TEMAS.winter.fotos)).size);
  assert.equal(await filas.count(), esperadas);
  const fila = filas.filter({ hasText: "Cristian Ordenes" });
  const original = fila.getByRole("link", { name: /paso antes del camp/ });
  assert.equal(await original.getAttribute("href"), "https://www.flickr.com/photos/rastachango/2842701643");
  assert.equal(await original.getAttribute("target"), "_blank");
  assert.match(await original.getAttribute("rel"), /noopener/);
  assert.equal(await cred.getByRole("link", { name: "CC BY 2.0" }).first().getAttribute("href"), "https://creativecommons.org/licenses/by/2.0/deed.es");
  assert.match(await cred.innerText(), /recortadas y viradas/);
  /* el estilo clásico no lleva fotos, así que tampoco créditos */
  await page.getByRole("radio", { name: "Clásico" }).check();
  assert.equal(await page.locator("details.creditos").count(), 0);
  assert.deepEqual(errores, []);
  await ctx.close();
});

test("Más: el nombre del autor lleva a su web cuando es lo que pide", async () => {
  const { ctx, page } = await abrir("andrea", { estado: { ...SEMILLA, ajustes: { estilo: "pastel" } } });
  await ir(page, "Más");
  const cred = page.locator("details.creditos");
  await cred.getByText("Fotos de este estilo").click();
  const fila = cred.getByRole("listitem").filter({ hasText: "Fitness Equipment Weights" });
  assert.equal(await fila.getByRole("link", { name: "Jonathan Rolande" }).getAttribute("href"), "http://jonathanrolande.co.uk/");
  assert.match(await fila.getByRole("link", { name: "Jonathan Rolande" }).getAttribute("rel"), /noopener/);
  await ctx.close();
});

/* contraste WCAG entre dos colores «#RRGGBB» */
const lum = (hex) => { const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
/* luminancia de un color CSS y de una captura (la media), calculadas en la página */
const LUZ_COLOR = (color) => { const x = document.createElement("canvas").getContext("2d", { willReadFrequently: true }); x.fillStyle = color; x.fillRect(0, 0, 1, 1); const [r, g, b] = Array.from(x.getImageData(0, 0, 1, 1).data, (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const LUZ_PNG = async (png) => { const im = new Image(); im.src = "data:image/png;base64," + png; await im.decode(); const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const x = c.getContext("2d"); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data; let t = 0; for (let k = 0; k < d.length; k += 4) { const [r, g, b] = [d[k], d[k + 1], d[k + 2]].map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); t += 0.2126 * r + 0.7152 * g + 0.0722 * b; } return t / (d.length / 4); };
const contraste = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

for (const [perfil, estilo] of [["andrea", "disciplina"], ["andrea", "pastel"], ["pablo", "winter"]]) {
  test(`${estilo}: el texto se lee bien en claro y en oscuro con todos los colores de acento`, async () => {
    const { ctx, page } = await abrir(perfil, { estado: { app: "entreno", perfil, v: 1, sesiones: [], ajustes: { estilo } } });
    const acentos = await page.evaluate((e) => window.TEMAS[e].acentos.map((a) => a[0]), estilo);
    assert.ok(acentos.length >= 3);
    for (const tema of ["claro", "oscuro"]) for (const acento of acentos) {
      const v = await page.evaluate(([t, a]) => { const r = document.documentElement; r.dataset.tema = t; r.dataset.acento = a; const c = getComputedStyle(r);
        return Object.fromEntries(["pagina", "hoja", "tinta", "tinta2", "borde", "acero", "sobre-acero", "acento", "sobre-acento", "acento-tinta"].map((k) => [k, c.getPropertyValue("--" + k).trim()])); }, [tema, acento]);
      const pide = (a, b, min) => assert.ok(contraste(v[a], v[b]) >= min, `${estilo} ${tema} ${acento}: ${a} ${v[a]} sobre ${b} ${v[b]} = ${contraste(v[a], v[b]).toFixed(2)} (mínimo ${min})`);
      for (const fondo of ["pagina", "hoja"]) { pide("tinta", fondo, 7); pide("tinta2", fondo, 4.5); pide("acento-tinta", fondo, 4.5); pide("borde", fondo, 3); }
      pide("sobre-acento", "acento", 4.5);
      pide("sobre-acero", "acero", 4.5);
    }
    await ctx.close();
  });
}

test("Progreso: cada ejercicio tiene su página con la marca estimada, la gráfica y todas sus sesiones", async () => {
  const { ctx, page, errores } = await abrir("andrea");
  const serie = (kg, reps, rir) => ({ kg, reps, rir, ok: true });
  await pegarCopia(page, { app: "entreno", perfil: "andrea", v: 1, peso: [], medidas: [], sesiones: [
    { id: "p1", fecha: "2026-12-09", sem: 1, ciclo: 1, dia: "d1", titulo: "Glúteo y femoral", fin: 1, nota: "", ejercicios: [{ id: "e", nombre: "Hip thrust con barra", nota: "", series: [serie(100, 8, 2), serie(100, 7, 2)] }] },
    { id: "p2", fecha: "2026-12-16", sem: 2, ciclo: 1, dia: "d1", titulo: "Glúteo y femoral", fin: 1, nota: "", ejercicios: [{ id: "e", nombre: "Hip thrust con barra", nota: "", series: [serie(105, 8, 1)] }] }
  ] });
  await page.getByText(/Importado: 2 entrenos/).waitFor();
  await ir(page, "Progreso");
  await page.getByRole("link", { name: /Hip thrust con barra/ }).click();
  await page.getByRole("heading", { level: 1, name: "Hip thrust con barra" }).waitFor();
  /* 100 × 8 con RIR 2 → 100 × (1 + 10/30) = 133,3 · 105 × 8 con RIR 1 → 105 × (1 + 9/30) = 136,5 */
  const cifras = await page.locator(".cifras").innerText();
  assert.match(cifras, /105 kg/);
  assert.match(cifras, /136,5 kg/);
  assert.equal(await page.locator(".graf .g-punto").count(), 2);
  assert.equal(await page.locator(".graf .g-ultimo").textContent(), "136,5 kg");
  const filas = page.locator(".tabla tbody tr");
  assert.equal(await filas.count(), 2);
  assert.match(await filas.first().innerText(), /16 dic[\s\S]*105 × 8[\s\S]*1/);
  assert.match(await filas.nth(1).innerText(), /9 dic[\s\S]*100 × 8, 7[\s\S]*2, 2/);
  /* al pasar el dedo por la izquierda de la gráfica sale el dato del primer día */
  const caja = await page.locator(".graf svg").boundingBox();
  await page.mouse.move(caja.x + 40, caja.y + caja.height / 2);
  await page.locator(".graf-tip").waitFor();
  assert.match(await page.locator(".graf-tip").innerText(), /133,3 kg[\s\S]*9 dic/);
  assert.deepEqual(errores, []);
  await ctx.close();
});

/* lo que se sale de la pantalla por los lados: la página entera, cualquier elemento de la vista, las pestañas o la barra de descanso */
const desbordes = (page) => page.evaluate(() => {
  const de = document.documentElement, fuera = [];
  if (de.scrollWidth > de.clientWidth) fuera.push("página " + de.scrollWidth + " > " + de.clientWidth);
  document.querySelectorAll("#vista *, .tabs a, #descanso:not([hidden]) button").forEach((el) => {
    const c = el.getBoundingClientRect();
    if (c.width > 0 && c.height > 0 && (c.right > de.clientWidth + 0.5 || c.left < -0.5)) fuera.push(el.tagName.toLowerCase() + "." + (el.getAttribute("class") || "") + " " + Math.round(c.left) + "–" + Math.round(c.right));
  });
  return fuera.slice(0, 5);
});

test("en un móvil estrecho (320 px) ninguna pantalla se sale por los lados", async () => {
  const { ctx, page, errores } = await abrir("andrea", { ancho: 320 });
  assert.deepEqual(await desbordes(page), [], "Hoy");
  await ir(page, "Cuerpo");
  await page.getByLabel("Peso (kg)").fill("58,4");
  await page.getByRole("button", { name: "Guardar peso" }).click();
  /* dos registros con cifras de tres dígitos: es cuando la casilla de cada medida va más justa (cifra y línea de tendencia) */
  for (const [fecha, cadera] of [["2026-12-01", "101,5"], ["2026-12-20", "102,5"]]) {
    await page.getByLabel("Cintura (cm)").fill("66,5");
    await page.getByLabel("Cadera (cm)").fill(cadera);
    await page.getByLabel("Fecha de las medidas").fill(fecha);
    await page.getByRole("button", { name: "Guardar medidas" }).click();
    await page.locator(".medida").filter({ hasText: cadera }).waitFor();
  }
  assert.equal(await page.locator(".medida .chispa").count(), 2);
  assert.deepEqual(await desbordes(page), [], "Cuerpo");
  for (const t of ["Plan", "Progreso", "Más", "Hoy"]) {
    await ir(page, t);
    await page.getByRole("heading", { level: 1 }).first().waitFor();
    assert.deepEqual(await desbordes(page), [], t);
  }
  await dia(page, "d1").getByRole("button", { name: "Empezar" }).click();
  await page.getByRole("heading", { level: 1, name: "Glúteo y femoral" }).waitFor();
  await ej(page, "Hip thrust con barra").getByRole("button", { name: "Serie 1 hecha" }).click();
  await page.getByRole("button", { name: "Saltar" }).waitFor();
  assert.deepEqual(await desbordes(page), [], "entreno con el descanso en marcha");
  assert.deepEqual(errores, []);
  await ctx.close();
});

test("Andrea: los motivos y los estudios del plan van plegados y siguen abiertos al cambiar de semana", async () => {
  const { ctx, page, errores } = await abrir("andrea");
  await ir(page, "Plan");
  const motivo = page.getByText(/No existe un «volumen máximo para mujeres» fiable/);
  const estudio = page.getByRole("link", { name: "Pelland et al. 2024" });
  assert.equal(await motivo.isVisible(), false);
  assert.equal(await estudio.isVisible(), false);
  await page.locator("summary").filter({ hasText: "Por qué está hecho así" }).click();
  await motivo.waitFor();
  assert.equal(await estudio.isVisible(), false);
  await page.getByRole("button", { name: "Semana 3", exact: true }).click();
  await page.getByRole("heading", { name: "Series por músculo, semana 3" }).waitFor();
  assert.equal(await motivo.isVisible(), true);
  await page.locator("summary").filter({ hasText: "Estudios consultados" }).click();
  await estudio.waitFor();
  assert.deepEqual(errores, []);
  await ctx.close();
});

test("Andrea: los cambios de «Editar día» pasan a la siguiente sesión y se pueden deshacer", async () => {
  const { ctx, page } = await abrir("andrea");
  await ir(page, "Plan");
  await page.getByRole("link", { name: "Editar día 2" }).click();
  await page.getByLabel("Series de Jalón al pecho").fill("5");
  await page.getByLabel("Series de Jalón al pecho").blur();
  await page.getByRole("button", { name: "Quitar Tríceps en polea" }).click();
  await ir(page, "Hoy");
  await dia(page, "d2").getByRole("button", { name: "Empezar" }).click();
  await page.getByRole("heading", { level: 1, name: "Tren superior" }).waitFor();
  assert.equal(await ej(page, "Jalón al pecho").locator(".serie").count(), 4);
  assert.equal(await ej(page, "Tríceps en polea").count(), 0);
  await page.getByRole("link", { name: "Volver" }).click();
  await ir(page, "Plan");
  await page.getByRole("link", { name: "Editar día 2" }).click();
  await page.getByRole("button", { name: "Restaurar la propuesta" }).click();
  assert.deepEqual((await guardado(page, "andrea")).edits, {});
  await ctx.close();
});

test("Andrea: la copia exportada restaura todo en otro móvil", async () => {
  const a = await abrir("andrea");
  await ir(a.page, "Cuerpo");
  await a.page.getByLabel("Peso (kg)").fill("58,4");
  await a.page.getByRole("button", { name: "Guardar peso" }).click();
  await ir(a.page, "Hoy");
  await dia(a.page, "d1").getByRole("button", { name: "Empezar" }).click();
  await ej(a.page, "Hip thrust con barra").getByLabel("Kilos, serie 1").fill("100");
  await a.page.getByRole("button", { name: "Terminar entreno" }).click();
  await a.page.getByRole("button", { name: "Hecho", exact: true }).click();
  await ir(a.page, "Más");
  const [descarga] = await Promise.all([a.page.waitForEvent("download"), a.page.getByRole("button", { name: "Exportar copia" }).click()]);
  const archivo = await descarga.path();
  assert.match(descarga.suggestedFilename(), /^entreno-andrea-2026-12-23\.json$/);
  const b = await abrir("andrea");
  await ir(b.page, "Más");
  await b.page.getByLabel("Importar copia").setInputFiles(archivo);
  await b.page.getByText(/Importado: 1 entreno y 1 peso/).waitFor();
  const S = await guardado(b.page, "andrea");
  assert.equal(S.sesiones.length, 1);
  assert.equal(S.sesiones[0].ejercicios[0].series[0].kg, 100);
  assert.deepEqual(S.peso.map((x) => x.kg), [58.4]);
  await a.ctx.close();
  await b.ctx.close();
});

test("Andrea: la app no acepta la copia de otra persona", async () => {
  const { ctx, page } = await abrir("andrea");
  await pegarCopia(page, { ...SEMILLA, perfil: "pablo" });
  await page.getByText(/Esta copia es de otra persona/).waitFor();
  assert.deepEqual((await guardado(page, "andrea")).partida, {});
  await ctx.close();
});

test("Andrea: el plan enseña las semanas, el reparto por músculo y los estudios", async () => {
  const { ctx, page, errores } = await abrir("andrea");
  await ir(page, "Plan");
  await page.getByRole("heading", { level: 1, name: "Glúteo y pierna, 12 semanas" }).waitFor();
  assert.equal(await page.locator(".sem-celda").count(), 12);
  const gluteo = page.locator(".vol-fila").filter({ hasText: /^Glúteo\b(?! medio)/ });
  assert.match(await gluteo.innerText(), /\b20\b/);
  await page.getByRole("button", { name: "Semana 3", exact: true }).click();
  assert.match(await gluteo.innerText(), /25,5/);
  assert.match(await gluteo.innerText(), /antes 30/);
  assert.ok((await page.locator(".fuentes a").count()) >= 12);
  assert.equal(await page.locator(".fuentes a").first().getAttribute("rel"), "noopener noreferrer");
  assert.deepEqual(errores, []);
  await ctx.close();
});

test("Andrea: la app abre sin conexión después de la primera visita", async () => {
  const { ctx, page } = await abrir("andrea");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await ctx.setOffline(true);
  await page.reload();
  await page.getByRole("heading", { level: 1, name: "Semana 1 de 12" }).waitFor();
  assert.equal(await page.locator("[data-dia]").count(), 4);
  assert.deepEqual(await fotos(page), Array(10).fill(true));
  assert.equal(await page.evaluate(() => document.fonts.ready.then(() => document.fonts.check('800 30px "Archivo"') && document.fonts.check('500 20px "Cormorant Garamond"'))), true);
  /* el estilo clásico y sus tipografías también están guardados */
  await ir(page, "Más");
  await page.getByRole("radio", { name: "Clásico" }).check();
  assert.equal(await page.evaluate(() => document.fonts.ready.then(() => getComputedStyle(document.body).fontFamily.includes("Barlow") && document.fonts.check('16px "Barlow"') && document.fonts.check('600 20px "Barlow Condensed"'))), true);
  await ctx.close();
});

test("cuando se publica una versión nueva, la app abierta avisa y al aceptar carga la nueva", async () => {
  const { ctx, page } = await abrir("andrea");
  try {
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    /* la primera instalación no es una actualización: no avisa */
    assert.equal(await page.getByText(/Hay una versión nueva/).count(), 0);
    const antes = (await page.evaluate(() => caches.keys())).filter((k) => k.startsWith("entreno-andrea-"));
    assert.equal(antes.length, 1);
    versionSW = "prueba-2";
    await page.evaluate(() => { window.__sinRecargar = true; return navigator.serviceWorker.getRegistration().then((r) => r.update()); });
    await page.getByText(/Hay una versión nueva/).waitFor();
    await page.getByRole("button", { name: "Actualizar" }).click();
    await page.waitForFunction(() => !window.__sinRecargar && !!document.querySelector("h1"));
    assert.deepEqual((await page.evaluate(() => caches.keys())).filter((k) => k.startsWith("entreno-andrea-")), ["entreno-andrea-prueba-2"]);
    assert.equal(await page.getByText(/Hay una versión nueva/).count(), 0);
  } finally { versionSW = null; await ctx.close(); }
});

test("con Bitácora ya instalada en el mismo móvil, la primera visita a la app no avisa de una versión nueva y la siguiente publicación sí", async () => {
  const { ctx, page } = await abrir("andrea", { antes: async (page) => {
    /* el service worker de Bitácora controla /bitacora/ entero: también la primera carga de las apps de entreno */
    await page.addInitScript(() => { window.__control0 = navigator.serviceWorker.controller ? navigator.serviceWorker.controller.scriptURL : ""; });
    await page.goto(base.replace(/entreno\/$/, "robots.txt"));
    await page.evaluate(() => navigator.serviceWorker.register("/bitacora/sw.js").then(() => navigator.serviceWorker.ready));
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  } });
  try {
    assert.match(await page.evaluate(() => window.__control0), /\/bitacora\/sw\.js$/);
    await page.waitForFunction(() => /\/entreno\/andrea\/sw\.js$/.test((navigator.serviceWorker.controller || {}).scriptURL || ""));
    assert.equal(await page.getByText(/Hay una versión nueva/).count(), 0);
    versionSW = "prueba-3";
    await page.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => r.update()));
    await page.getByText(/Hay una versión nueva/).waitFor();
  } finally { versionSW = null; await ctx.close(); }
});

test("Pablo: abre en la semana que toca por calendario, con el día opcional marcado", async () => {
  const { ctx, page, errores } = await abrir("pablo");
  await page.getByRole("heading", { level: 1, name: "Semana 3 de 12" }).waitFor();
  assert.equal(await page.locator("[data-dia]").count(), 5);
  assert.match(await dia(page, "d5").innerText(), /opcional/i);
  assert.equal(await page.getByRole("radio").count(), 0);
  assert.deepEqual(errores, []);
  await ctx.close();
});

test("Pablo: con su historial importado, los básicos salen con kilos calculados y el RIR de la semana", async () => {
  const { ctx, page } = await abrir("pablo");
  const historial = { app: "entreno", perfil: "pablo", v: 1, peso: [], medidas: [], sesiones: [
    { id: "bit-c3-s01-d1", fecha: "2026-12-06", sem: 1, ciclo: 1, dia: "d1", titulo: "Ciclo 3 · semana 1 · día 1", fin: 1, nota: "", ejercicios: [{ id: "i0", nombre: "Press banca con barra", nota: "", series: [{ kg: 60, reps: 5, rir: 5, ok: true }, { kg: 60, reps: 5, rir: 5, ok: true }, { kg: 60, reps: 5, rir: 5, ok: true }] }] }
  ] };
  await pegarCopia(page, historial);
  await page.getByText(/Importado: 1 entreno/).waitFor();
  await ir(page, "Hoy");
  await dia(page, "d1").getByRole("button", { name: "Empezar" }).click();
  await page.getByRole("heading", { level: 1, name: "Push" }).waitFor();
  const banca = ej(page, "Press banca con barra");
  /* 60 × 5 con RIR 5 → 1RM 80 · +4 % · semana 3: 4 × 5 con RPE 6,5 (RIR 3,5) → 83,2 / 1,2833 = 64,8 → 62,5 */
  assert.equal(await banca.locator(".serie").count(), 4);
  assert.equal(await banca.getByLabel("Kilos, serie 1").getAttribute("placeholder"), "62,5");
  assert.equal(await banca.getByLabel("RIR, serie 1").getAttribute("placeholder"), "3,5");
  assert.match(await banca.locator(".ej-ultima").innerText(), /60 × 5, 5, 5/);
  await ctx.close();
});

test("el temporizador de descanso arranca al marcar una serie y se puede saltar", async () => {
  const { ctx, page } = await abrir("andrea");
  await dia(page, "d1").getByRole("button", { name: "Empezar" }).click();
  await page.clock.pauseAt(new Date("2026-12-23T10:05:00"));
  await ej(page, "Hip thrust con barra").getByRole("button", { name: "Serie 1 hecha" }).click();
  const barra = page.locator("#descanso");
  await barra.getByText("2:30").waitFor();
  await page.clock.fastForward(30000);
  await barra.getByText("2:00").waitFor();
  await barra.getByRole("button", { name: "Saltar" }).click();
  await barra.waitFor({ state: "hidden" });
  await ctx.close();
});

test("Andrea: el nombre y el descanso de un ejercicio se cambian desde la sesión y valen para todo el plan", async () => {
  const { ctx, page, errores } = await abrir("andrea");
  await dia(page, "d3").getByRole("button", { name: "Empezar" }).click();
  await page.getByRole("heading", { level: 1, name: "Cuádriceps y glúteo" }).waitFor();
  await page.clock.pauseAt(new Date("2026-12-23T10:05:00"));
  await ej(page, "Hip thrust 2ble").getByRole("button", { name: "Hip thrust 2ble", exact: true }).click();
  const dlg = page.getByRole("dialog");
  await dlg.getByRole("heading", { name: "Editar ejercicio" }).waitFor();
  assert.equal(await dlg.getByLabel("Nombre", { exact: true }).inputValue(), "Hip thrust 2ble");
  assert.equal(await dlg.locator(".tiempo-v").innerText(), "2:00");
  await dlg.getByLabel("Nombre", { exact: true }).fill("Hip thrust a una pierna");
  await dlg.getByRole("button", { name: "Añadir 15 segundos de descanso" }).click();
  await dlg.getByRole("button", { name: "Añadir 15 segundos de descanso" }).click();
  assert.equal(await dlg.locator(".tiempo-v").innerText(), "2:30");
  await dlg.getByRole("button", { name: "Guardar" }).click();
  const nuevo = ej(page, "Hip thrust a una pierna");
  await nuevo.waitFor();
  assert.equal(await ej(page, "Hip thrust 2ble").count(), 0);
  assert.match(await nuevo.locator(".ficha").innerText(), /Descanso\s*2:30/);
  await nuevo.getByLabel("Kilos, serie 1").fill("60");
  await nuevo.getByLabel("Repeticiones, serie 1").fill("10");
  await nuevo.getByRole("button", { name: "Serie 1 hecha" }).click();
  await page.locator("#descanso").getByText("2:30").waitFor();
  const S = await guardado(page, "andrea");
  assert.deepEqual(S.alias, { "hip thrust 2ble": "Hip thrust a una pierna" });
  assert.deepEqual(S.descansos, { "hip thrust a una pierna": 150 });
  assert.deepEqual(S.edits, {});
  await page.getByRole("button", { name: "Terminar entreno" }).click();
  await page.getByRole("button", { name: "Hecho" }).click();
  await ir(page, "Plan");
  await page.locator(".plan-dia").nth(2).waitFor();
  assert.match(await page.locator(".plan-dia").nth(2).innerText(), /Hip thrust a una pierna/);
  await page.getByRole("radio", { name: "3 días" }).check();
  assert.doesNotMatch(await page.locator("#vista").innerText(), /Hip thrust 2ble/);
  /* la semana siguiente, el ejercicio sale con su nombre nuevo y con lo apuntado como referencia */
  await ir(page, "Hoy");
  await page.getByRole("button", { name: "Semana siguiente" }).click();
  await dia(page, "d3").getByRole("button", { name: "Empezar" }).click();
  assert.match(await ej(page, "Hip thrust a una pierna").locator(".ej-ultima").innerText(), /60 × 10/);
  assert.match(await ej(page, "Hip thrust a una pierna").locator(".ficha").innerText(), /Descanso\s*2:30/);
  assert.deepEqual(errores, []);
  await ctx.close();
});

test("en un móvil estrecho, el lápiz del nombre no se queda solo en otra línea", async () => {
  const { ctx, page } = await abrir("pablo", { ancho: 320 });
  await dia(page, "d1").getByRole("button", { name: "Empezar" }).click();
  await page.evaluate(() => document.fonts.ready);
  const sueltos = await page.locator(".ej-nombre").evaluateAll((bs) => bs.map((b) => {
    const r = document.createRange(), nodos = [], w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) if (w.currentNode.data.trim()) nodos.push(w.currentNode);
    const t = nodos[nodos.length - 1], ini = t.data.trimEnd().lastIndexOf(" ") + 1;
    r.setStart(t, ini); r.setEnd(t, t.data.trimEnd().length);
    const p = r.getBoundingClientRect(), l = b.querySelector("svg").getBoundingClientRect(), medio = (l.top + l.bottom) / 2;
    return medio > p.top && medio < p.bottom ? "" : b.textContent;
  }).filter(Boolean));
  assert.deepEqual(sueltos, []);
  await ctx.close();
});

test("un descanso puesto a cero deja el ejercicio sin temporizador", async () => {
  const { ctx, page } = await abrir("andrea");
  await dia(page, "d1").getByRole("button", { name: "Empezar" }).click();
  const abd = ej(page, "Abducción en máquina");
  await abd.getByRole("button", { name: "Descanso: 1:00. Cambiar" }).click();
  const dlg = page.getByRole("dialog");
  for (let i = 0; i < 4; i++) await dlg.getByRole("button", { name: "Quitar 15 segundos de descanso" }).click();
  assert.equal(await dlg.locator(".tiempo-v").innerText(), "Sin descanso");
  assert.equal(await dlg.getByRole("button", { name: "Quitar 15 segundos de descanso" }).isDisabled(), true);
  await dlg.getByRole("button", { name: "Guardar" }).click();
  assert.match(await abd.locator(".ficha").innerText(), /Descanso\s*No/);
  await abd.getByRole("button", { name: "Serie 1 hecha" }).click();
  assert.equal(await page.locator("#descanso").isHidden(), true);
  assert.deepEqual((await guardado(page, "andrea")).descansos, { "abduccion en maquina": 0 });
  await ctx.close();
});

test("Editar día: el descanso de cada ejercicio se ajusta y pasa a la sesión", async () => {
  const { ctx, page } = await abrir("andrea");
  await ir(page, "Plan");
  await page.getByRole("link", { name: "Editar día 1" }).click();
  const fila = page.locator(".editor-ej").first();
  assert.equal(await fila.locator(".tiempo-v").innerText(), "2:30");
  await fila.getByRole("button", { name: "Quitar 15 segundos de descanso de Hip thrust con barra" }).click();
  assert.equal(await page.locator(".editor-ej").first().locator(".tiempo-v").innerText(), "2:15");
  assert.deepEqual((await guardado(page, "andrea")).edits, {});
  await ir(page, "Hoy");
  await dia(page, "d1").getByRole("button", { name: "Empezar" }).click();
  assert.match(await ej(page, "Hip thrust con barra").locator(".ficha").innerText(), /Descanso\s*2:15/);
  await page.getByRole("link", { name: "Volver" }).click();
  await ir(page, "Más");
  await page.getByRole("button", { name: "Restaurar el plan original" }).click();
  assert.deepEqual((await guardado(page, "andrea")).descansos, {});
  await ctx.close();
});

test("Editar día: al cambiar un nombre se puede pasar el historial al nombre nuevo", async () => {
  const sesion = { id: "s-a", fecha: "2026-12-21", ini: 1, fin: 2, ciclo: 1, sem: 1, dia: "d2", titulo: "Tren superior", nota: "",
    ejercicios: [{ id: "jal", nombre: "Jalón al pecho", nota: "", series: [{ kg: 30, reps: 10, rir: 3, ok: true }] }] };
  const { ctx, page } = await abrir("andrea", { estado: { ...SEMILLA, partida: {}, sesiones: [sesion] } });
  await ir(page, "Plan");
  await page.getByRole("link", { name: "Editar día 2" }).click();
  await page.getByLabel("Ejercicio 1", { exact: true }).fill("Tirón alto");
  await page.getByLabel("Ejercicio 1", { exact: true }).blur();
  await page.locator(".editor-ej").first().getByRole("button", { name: "Es el mismo ejercicio" }).click();
  const S = await guardado(page, "andrea");
  assert.equal(S.sesiones[0].ejercicios[0].nombre, "Tirón alto");
  assert.equal(S.alias["jalon al pecho"], "Tirón alto");
  await ir(page, "Progreso");
  await page.getByRole("heading", { level: 1, name: "Progreso" }).waitFor();
  assert.match(await page.locator("#vista").innerText(), /Tirón alto/);
  assert.doesNotMatch(await page.locator("#vista").innerText(), /Jalón al pecho/);
  /* sigue contando para el dorsal aunque el nombre nuevo no lo diga */
  await ir(page, "Plan");
  await page.getByRole("heading", { name: /Series por músculo/ }).waitFor();
  assert.match(await page.locator(".vol").innerText(), /Dorsal\s+6 /);
  await ctx.close();
});

test("Editar día: un nombre nuevo pregunta si es el mismo ejercicio, también antes del primer entreno, y entonces vale en todo el plan", async () => {
  const { ctx, page } = await abrir("andrea", { estado: SEMILLA });
  await ir(page, "Plan");
  await page.getByRole("link", { name: "Editar día 1" }).click();
  const campo = page.getByLabel("Ejercicio 1", { exact: true }), fila = page.locator(".editor-ej").first();
  await campo.fill("Empuje de cadera");
  await campo.blur();
  await fila.getByText("¿Es el mismo ejercicio que «Hip thrust con barra» con otro nombre?").waitFor();
  /* no es un aviso que se va solo: la pregunta espera */
  await page.clock.runFor(60000);
  await fila.getByRole("button", { name: "Es el mismo ejercicio" }).click();
  assert.equal(await fila.getByRole("button", { name: "Es el mismo ejercicio" }).count(), 0);
  let S = await guardado(page, "andrea");
  assert.deepEqual(S.alias, { "hip thrust con barra": "Empuje de cadera" });
  assert.equal(S.partida["empuje de cadera"].kg, 90);
  assert.deepEqual(S.edits, {}, "el día sigue siendo el del plan, solo con otro nombre");
  await ir(page, "Plan");
  await page.getByRole("radio", { name: "3 días" }).check();
  assert.doesNotMatch(await page.locator("#vista").innerText(), /Hip thrust con barra/);
  /* se puede volver al nombre de siempre */
  await page.getByRole("radio", { name: "4 días" }).check();
  await page.getByRole("link", { name: "Editar día 1" }).click();
  await campo.fill("Hip thrust con barra");
  await campo.blur();
  await fila.getByRole("button", { name: "Es el mismo ejercicio" }).click();
  assert.equal(await campo.inputValue(), "Hip thrust con barra");
  S = await guardado(page, "andrea");
  assert.equal(S.partida["hip thrust con barra"].kg, 90);
  await ctx.close();
});

test("Editar día: si es otro ejercicio, solo cambia ese hueco y no hereda los kilos ni las indicaciones del anterior", async () => {
  const { ctx, page } = await abrir("andrea", { estado: SEMILLA });
  await ir(page, "Plan");
  await page.getByRole("link", { name: "Editar día 1" }).click();
  const campo = page.getByLabel("Ejercicio 1", { exact: true }), fila = page.locator(".editor-ej").first();
  await campo.fill("Prensa horizontal");
  await campo.blur();
  await fila.getByRole("button", { name: "Es otro ejercicio" }).click();
  assert.equal(await fila.getByRole("button", { name: "Es otro ejercicio" }).count(), 0);
  const S = await guardado(page, "andrea");
  assert.deepEqual(S.alias, {});
  assert.equal(S.partida["hip thrust con barra"].kg, 90);
  await ir(page, "Hoy");
  await dia(page, "d1").getByRole("button", { name: "Empezar" }).click();
  const nuevo = ej(page, "Prensa horizontal");
  assert.match(await nuevo.locator(".ej-prop").innerText(), /Primera vez/);
  assert.equal(await nuevo.getByText("Cómo hacerlo").count(), 0);
  await page.getByRole("link", { name: "Volver" }).click();
  await ir(page, "Plan");
  await page.getByRole("radio", { name: "3 días" }).check();
  assert.match(await page.locator(".plan-dia").first().innerText(), /Hip thrust con barra/);
  await ctx.close();
});

test("Editar día: el descanso puesto a un ejercicio nuevo se queda con él al darle nombre, y restaurar el día lo devuelve todo", async () => {
  const { ctx, page } = await abrir("andrea");
  await ir(page, "Plan");
  await page.getByRole("link", { name: "Editar día 1" }).click();
  await page.getByRole("heading", { level: 1, name: "Editar día 1" }).waitFor();
  assert.match(await page.locator("#vista").innerText(), /El descanso es de cada ejercicio y cambia en todos los días donde aparece/);
  await page.getByRole("button", { name: "Añadir ejercicio" }).click();
  const ultimo = page.locator(".editor-ej").last();
  await ultimo.getByRole("button", { name: /Añadir 15 segundos/ }).click();
  const puesto = await ultimo.locator(".tiempo-v").innerText();
  await ultimo.getByLabel("Ejercicio 6", { exact: true }).fill("Curl araña");
  await ultimo.getByLabel("Ejercicio 6", { exact: true }).blur();
  assert.equal(await ultimo.locator(".tiempo-v").innerText(), puesto);
  assert.equal(await ultimo.getByRole("button", { name: "Es el mismo ejercicio" }).count(), 0, "a un ejercicio recién añadido no hay que preguntarle nada");
  assert.deepEqual(Object.keys((await guardado(page, "andrea")).descansos), ["curl arana"]);
  await page.getByRole("button", { name: "Restaurar la propuesta" }).click();
  /* un descanso cambiado también cuenta como cambio del día */
  const primero = page.locator(".editor-ej").first();
  assert.equal(await page.getByRole("button", { name: "Restaurar la propuesta" }).count(), 0);
  await primero.getByRole("button", { name: /Quitar 15 segundos/ }).click();
  assert.equal(await primero.locator(".tiempo-v").innerText(), "2:15");
  await page.getByRole("button", { name: "Restaurar la propuesta" }).click();
  assert.equal(await primero.locator(".tiempo-v").innerText(), "2:30");
  await ctx.close();
});

test("al dar a un ejercicio el nombre de otro, la app avisa antes de juntar sus historiales", async () => {
  const { ctx, page } = await abrir("andrea", { estado: SEMILLA });
  await dia(page, "d1").getByRole("button", { name: "Empezar" }).click();
  await ej(page, "Hip thrust con barra").getByRole("button", { name: "Hip thrust con barra", exact: true }).click();
  const dlg = page.getByRole("dialog");
  await dlg.getByLabel("Nombre", { exact: true }).fill("curl femoral sentado");
  await dlg.getByRole("button", { name: "Guardar" }).click();
  await dlg.getByRole("heading", { name: "Ya tienes «Curl femoral sentado»" }).waitFor();
  await dlg.getByRole("button", { name: "Cancelar" }).click();
  assert.deepEqual((await guardado(page, "andrea")).alias, {});
  assert.equal(await ej(page, "Hip thrust con barra").count(), 1);
  await ej(page, "Hip thrust con barra").getByRole("button", { name: "Hip thrust con barra", exact: true }).click();
  await dlg.getByLabel("Nombre", { exact: true }).fill("Curl femoral sentado");
  await dlg.getByRole("button", { name: "Guardar" }).click();
  await dlg.getByRole("button", { name: "Juntarlos" }).click();
  assert.equal(await ej(page, "Curl femoral sentado").count(), 2);
  assert.deepEqual((await guardado(page, "andrea")).alias, { "hip thrust con barra": "Curl femoral sentado" });
  await ctx.close();
});

test("un nombre sin letras ni números no se acepta en ningún sitio", async () => {
  const { ctx, page } = await abrir("andrea");
  await dia(page, "d1").getByRole("button", { name: "Empezar" }).click();
  const dlg = page.getByRole("dialog"), valido = (rotulo) => dlg.getByLabel(rotulo, { exact: true }).evaluate((c) => c.validity.valid);
  await ej(page, "Hip thrust con barra").getByRole("button", { name: "Hip thrust con barra", exact: true }).click();
  await dlg.getByLabel("Nombre", { exact: true }).fill("💪");
  await dlg.getByRole("button", { name: "Guardar" }).click();
  assert.equal(await valido("Nombre"), false);
  /* al corregirlo se puede guardar */
  await dlg.getByLabel("Nombre", { exact: true }).fill("Hip thrust 💪");
  await dlg.getByRole("button", { name: "Guardar" }).click();
  await ej(page, "Hip thrust 💪").waitFor();
  await page.getByRole("button", { name: "Añadir ejercicio" }).click();
  await dlg.getByLabel("Ejercicio", { exact: true }).fill("🔥");
  await dlg.getByRole("button", { name: "Añadir", exact: true }).click();
  assert.equal(await valido("Ejercicio"), false);
  await dlg.getByRole("button", { name: "Cancelar" }).click();
  await page.getByRole("button", { name: "Opciones de Hip thrust 💪" }).click();
  await dlg.getByRole("button", { name: "Cambiar por otro ejercicio" }).click();
  await dlg.getByLabel("Ejercicio nuevo", { exact: true }).fill("...");
  await dlg.getByRole("button", { name: "Cambiar", exact: true }).click();
  assert.equal(await valido("Ejercicio nuevo"), false);
  await dlg.getByRole("button", { name: "Cancelar" }).click();
  await page.getByRole("link", { name: "Volver" }).click();
  await ir(page, "Plan");
  await page.getByRole("link", { name: "Editar día 2" }).click();
  await page.getByLabel("Ejercicio 1", { exact: true }).fill("💪");
  await page.getByLabel("Ejercicio 1", { exact: true }).blur();
  assert.equal(await page.getByLabel("Ejercicio 1", { exact: true }).inputValue(), "Jalón al pecho");
  await ctx.close();
});

test("«Deshacer» deja de ofrecerse en cuanto se apunta algo más, para no borrarlo", async () => {
  const { ctx, page } = await abrir("andrea");
  await dia(page, "d1").getByRole("button", { name: "Empezar" }).click();
  const ht = ej(page, "Hip thrust con barra"), aviso = page.locator("#aviso"), dlg = page.getByRole("dialog");
  const cambiaDescanso = async () => {
    await ht.getByRole("button", { name: /^Descanso: / }).click();
    await dlg.getByRole("button", { name: "Añadir 15 segundos de descanso" }).click();
    await dlg.getByRole("button", { name: "Guardar" }).click();
    await aviso.getByRole("button", { name: "Deshacer" }).waitFor();
  };
  await cambiaDescanso();
  await ht.getByLabel("Kilos, serie 1").fill("60");
  assert.equal(await aviso.isHidden(), true);
  await cambiaDescanso();
  await ht.getByRole("button", { name: "Añadir serie" }).click();
  assert.equal(await aviso.isHidden(), true);
  /* si no se toca nada más, se puede deshacer y lo de antes sigue */
  await cambiaDescanso();
  await aviso.getByRole("button", { name: "Deshacer" }).click();
  assert.match(await ht.locator(".ficha").innerText(), /Descanso\s*3:00/);
  assert.equal(await ht.getByLabel("Kilos, serie 1").inputValue(), "60");
  assert.equal(await ht.locator(".serie").count(), 3);
  await ctx.close();
});

test("importar una copia que solo trae nombres y descansos dice qué ha entrado", async () => {
  const { ctx, page } = await abrir("andrea");
  await pegarCopia(page, { app: "entreno", perfil: "andrea", v: 1, sesiones: [], alias: { "hack squat": "Hack en máquina" }, descansos: { "curl de biceps": 45, "remo gironda": 90 } });
  await page.getByText("Importado: 1 nombre cambiado y 2 descansos.").waitFor();
  await ctx.close();
});

test("al tocar el descanso, el diálogo se abre en el descanso y no saca el teclado del nombre", async () => {
  const { ctx, page } = await abrir("andrea");
  await dia(page, "d1").getByRole("button", { name: "Empezar" }).click();
  const ht = ej(page, "Hip thrust con barra"), dlg = page.getByRole("dialog"), foco = () => page.evaluate(() => document.activeElement.getAttribute("aria-label") || document.activeElement.name || document.activeElement.tagName);
  await ht.getByRole("button", { name: /^Descanso: / }).click();
  assert.match(await foco(), /15 segundos de descanso/);
  await dlg.getByRole("button", { name: "Cancelar" }).click();
  await ht.getByRole("button", { name: "Hip thrust con barra", exact: true }).click();
  assert.equal(await foco(), "nombre");
  await ctx.close();
});

test("Pablo: las flechas de la portada cambian de semana", async () => {
  const { ctx, page } = await abrir("pablo");
  await page.getByRole("heading", { level: 1, name: "Semana 3 de 12" }).waitFor();
  await page.getByRole("button", { name: "Semana siguiente" }).tap();
  await page.getByRole("heading", { level: 1, name: "Semana 4 de 12" }).waitFor();
  await page.getByRole("button", { name: "Semana anterior" }).tap();
  await page.getByRole("heading", { level: 1, name: "Semana 3 de 12" }).waitFor();
  await ctx.close();
});

/* cada control, puesto en medio de la pantalla, tiene que recibir el toque en su centro */
const TAPADOS = () => {
  const malos = [];
  document.querySelectorAll("#vista :is(button, a[href], input, select, textarea, summary), .tabs a").forEach((el) => {
    if (!el.checkVisibility() || el.disabled) return;
    el.scrollIntoView({ block: "center" });
    const r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4) return;
    const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    if (t && (el.contains(t) || t.contains(el) && t.tagName === "LABEL")) return;
    malos.push((el.getAttribute("aria-label") || el.textContent || el.name).trim().slice(0, 40) + " ← " + (t ? t.tagName + "." + t.className : "nada"));
  });
  return malos;
};
for (const [perfil, estilo] of [["andrea", "disciplina"], ["andrea", "pastel"], ["andrea", "clasico"], ["pablo", "winter"], ["pablo", "clasico"]]) {
  test(`${estilo} (${perfil}): nada tapa los botones ni los campos en ninguna pantalla`, async () => {
    for (const ancho of [320, 390]) {
      const { ctx, page } = await abrir(perfil, { ancho, estado: { app: "entreno", perfil, v: 1, sem: 3, sesiones: [], ajustes: { estilo } } });
      const revisa = async (donde) => assert.deepEqual(await page.evaluate(TAPADOS), [], `${donde} a ${ancho} px`);
      await revisa("Hoy");
      for (const t of ["Plan", "Cuerpo", "Más"]) { await ir(page, t); await revisa(t); }
      await ir(page, "Plan");
      await page.getByRole("link", { name: "Editar día 1" }).click();
      await page.getByRole("heading", { level: 1, name: "Editar día 1" }).waitFor();
      await revisa("Editar día");
      await page.getByRole("link", { name: "Volver" }).click();
      await ir(page, "Hoy");
      await page.locator("[data-dia]").first().getByRole("button", { name: "Empezar" }).click();
      await page.locator("section.ej").first().waitFor();
      await revisa("la sesión");
      await page.getByRole("button", { name: "Serie 1 hecha" }).first().click();
      await page.getByRole("button", { name: "Saltar" }).click();
      await page.getByRole("button", { name: "Terminar entreno" }).click();
      await page.getByRole("heading", { name: "Entreno guardado" }).waitFor();
      await revisa("el final");
      await page.getByRole("button", { name: "Hecho", exact: true }).click();
      await ir(page, "Progreso");
      await revisa("Progreso");
      await ctx.close();
    }
  });
}

/* ---------- que se vea bien en los móviles corrientes ---------- */
const CON_FOTO = [["andrea", "disciplina"], ["andrea", "pastel"], ["pablo", "winter"]];
const ESTILOS = CON_FOTO.concat([["andrea", "clasico"], ["pablo", "clasico"]]);
const conEstilo = (perfil, estilo, mas) => Object.assign({ app: "entreno", perfil, v: 1, sesiones: [], ajustes: { estilo } }, mas);

for (const [perfil, estilo] of CON_FOTO) {
  test(`${estilo} (${perfil}): al abrir se ve el botón del día que toca, sin deslizar, y lleva a su entreno`, async () => {
    /* de pie y apaisado: el iPhone gira la app aunque el manifiesto pida lo contrario */
    for (const [ancho, alto] of [[320, 568], [360, 640], [375, 667], [390, 664], [430, 740], [667, 375], [844, 390], [932, 430]]) {
      const { ctx, page } = await abrir(perfil, { ancho, alto, estado: conEstilo(perfil, estilo) });
      const b = await page.getByRole("button", { name: "Empezar el día 1", exact: true }).boundingBox(), t = await page.locator(".tabs").boundingBox();
      assert.ok(b.y + b.height <= t.y, `a ${ancho} × ${alto} acaba en ${b.y + b.height} y las pestañas empiezan en ${t.y}`);
      await ctx.close();
    }
    const { ctx, page } = await abrir(perfil, { estado: conEstilo(perfil, estilo) });
    const titulo = await page.locator("[data-dia] h2").first().innerText();
    await page.getByRole("button", { name: "Empezar el día 1", exact: true }).click();
    await page.getByRole("heading", { level: 1, name: new RegExp("^" + titulo + "$", "i") }).waitFor();
    await page.getByRole("button", { name: "Serie 1 hecha" }).first().click();
    await page.getByRole("link", { name: "Volver" }).click();
    await page.getByRole("button", { name: "Seguir con el día 1", exact: true }).click();
    await page.getByRole("button", { name: "Terminar entreno" }).click();
    await page.getByRole("button", { name: "Hecho", exact: true }).click();
    await page.getByRole("button", { name: "Empezar el día 2", exact: true }).waitFor();
    await ctx.close();
  });
}
/* las dos portadas con foto a sangre son un fondo de pantalla: ocupan casi todo lo que se ve al abrir, en cualquier iPhone, con la app instalada (la barra del sistema va fuera) */
for (const [perfil, estilo] of [["andrea", "disciplina"], ["pablo", "winter"]]) {
  /* en winter la foto sigue en una ladera dibujada, que es donde van la semana y el botón */
  const minimo = estilo === "winter" ? 0.6 : 0.68;
  test(`${estilo}: al abrir, la foto de la portada llena la pantalla y la semana y el botón quedan a la vista`, async () => {
    for (const [ancho, alto, abajo] of [[375, 647, 0], [375, 768, 34], [390, 797, 34], [402, 812, 34], [430, 873, 34], [440, 894, 34]]) {
      const { ctx, page } = await abrir(perfil, { ancho, alto });
      await (await ctx.newCDPSession(page)).send("Emulation.setSafeAreaInsetsOverride", { insets: { bottom: abajo } });
      const m = await page.evaluate(() => { const r = (q) => document.querySelector(q).getBoundingClientRect(); return { portada: r(".portada").height, foto: r(".portada .collage, .portada .portada-foto").height, titulo: r(".inicio h1"), boton: r(".toca"), barra: r(".tabs").top }; });
      assert.ok(m.foto >= m.barra * minimo, `a ${ancho} × ${alto} la foto ocupa ${Math.round((m.foto / m.barra) * 100)} % de lo que se ve`);
      assert.ok(m.portada >= m.barra * 0.88, `a ${ancho} × ${alto} la portada ocupa ${Math.round((m.portada / m.barra) * 100)} % de lo que se ve`);
      assert.ok(m.titulo.top > 0 && m.boton.bottom <= m.barra, `a ${ancho} × ${alto} el botón acaba en ${m.boton.bottom} y las pestañas empiezan en ${m.barra}`);
      await ctx.close();
    }
  });
}
test("winter: la portada acaba en nieve blanca, con las semanas y el botón encima, y el botón lleva el color elegido", async () => {
  const { ctx, page } = await abrir("pablo");
  assert.ok((await fotos(page)).every(Boolean));
  const vistos = new Set();
  for (const tema of ["oscuro", "claro"]) for (const acento of await page.evaluate(() => window.TEMAS.winter.acentos.map((a) => a[0]))) {
    await page.evaluate(([t, a]) => { document.documentElement.dataset.tema = t; document.documentElement.dataset.acento = a; }, [tema, acento]);
    /* el suelo que pisan las huellas, a un lado y otro del botón */
    const suelo = await page.locator(".toca").evaluate((b) => { const r = b.getBoundingClientRect(); return [[4, r.top - 6], [innerWidth - 6, r.top - 6], [4, r.top + 20], [innerWidth - 6, r.bottom - 4]]; });
    for (const [x, y] of suelo) { const l = await page.evaluate(LUZ_PNG, (await page.screenshot({ clip: { x, y, width: 2, height: 2 } })).toString("base64")); assert.ok(l > 0.6, `${tema} ${acento}: el suelo en ${Math.round(x)}, ${Math.round(y)} no es nieve blanca (${l.toFixed(2)})`); }
    const c = await page.locator(".toca").evaluate((b) => { const e = getComputedStyle(b); return [e.color, e.backgroundColor]; });
    const [letra, fondo] = await Promise.all(c.map((x) => page.evaluate(LUZ_COLOR, x)));
    assert.ok((letra + 0.05) / (fondo + 0.05) >= 4.5, `${tema} ${acento}: el texto del botón no se lee (${c})`);
    vistos.add(acento + c[1]);
    if (tema === "oscuro") vistos.add(c[1]);
  }
  assert.equal(new Set(Array.from(vistos).filter((v) => v.startsWith("rgb"))).size, 4, "el botón no cambia con el color elegido");
  await ctx.close();
});
/* Safari de iOS 16 y 17 calcula mal la fila de una tarjeta en rejilla si dentro lleva una foto posicionada y la lista es una columna flexible: el texto y el botón se salen de la tarjeta y no se ven (WebKit, error 272435) */
test("la lista de días con la foto de fondo no es una columna flexible, que en iOS 16 y 17 deja las tarjetas sin texto", async () => {
  for (const [perfil, estilo] of CON_FOTO) {
    const { ctx, page } = await abrir(perfil, { estado: conEstilo(perfil, estilo) });
    const r = await page.locator(".dias").evaluate((l) => ({ lista: getComputedStyle(l).display, tarjeta: getComputedStyle(l.querySelector(".dia")).display, foto: getComputedStyle(l.querySelector(".dia-foto")).position }));
    assert.ok(!(r.foto === "absolute" && r.tarjeta === "grid" && r.lista === "flex"), `${estilo}: ${JSON.stringify(r)}`);
    await ctx.close();
  }
});
test("en la primera semana, la flecha de la anterior se ve apagada", async () => {
  for (const [perfil, estilo] of ESTILOS) {
    const { ctx, page } = await abrir(perfil, { estado: conEstilo(perfil, estilo) });
    const opacidad = (n) => page.getByRole("button", { name: n, exact: true }).evaluate((b) => Number(getComputedStyle(b).opacity));
    assert.ok((await opacidad("Semana anterior")) <= 0.5 && (await opacidad("Semana siguiente")) === 1, estilo);
    await ctx.close();
  }
});
test("cada tarjeta lleva el número de su día, que es como lo nombran el botón de la portada y las notas del plan", async () => {
  for (const [perfil, estilo] of ESTILOS) {
    const { ctx, page } = await abrir(perfil, { estado: conEstilo(perfil, estilo) });
    const n = await page.locator(".dia").evaluateAll((l) => l.map((d) => { const s = d.querySelector(".dia-n"), c = getComputedStyle(d.querySelector("h2"), "::before").content; return s.checkVisibility() ? s.textContent : /counter\(dia\)/.test(c) ? "contador" : ""; }));
    assert.ok(n.every((x, i) => x === "contador" || x === String(i + 1)), `${estilo}: ${n}`);
    await ctx.close();
  }
});
/* dos textos que comparten sitio: si sus letras se tocan, no se lee ninguno */
const PISADOS = ([a, b]) => { const caja = (q) => { const e = document.querySelector(q); if (!e || !e.checkVisibility()) return []; const r = document.createRange(); r.selectNodeContents(e); return Array.from(r.getClientRects()).filter((x) => x.width > 1); };
  return caja(a).some((x) => caja(b).some((y) => x.left < y.right && y.left < x.right && x.top < y.bottom - 3 && y.top < x.bottom - 3)); };
test("en pantallas pequeñas, el título no se monta encima de «Volver» ni del número del día", async () => {
  for (const [perfil, estilo] of CON_FOTO) for (const ancho of [260, 320]) {
    const { ctx, page } = await abrir(perfil, { ancho, estado: conEstilo(perfil, estilo) });
    for (const dias of perfil === "andrea" ? ["3 días", "4 días"] : [""]) {
      if (dias) { await page.getByRole("radio", { name: dias }).check(); await page.waitForFunction((n) => document.querySelectorAll("[data-dia]").length === n, Number(dias[0])); }
      const n = await page.locator(".dia").count();
      for (let i = 1; i <= n; i++) {
        assert.equal(await page.evaluate(PISADOS, [`.dia:nth-child(${i}) .dia-n`, `.dia:nth-child(${i}) h2`]), false, `${estilo} a ${ancho} px: el número del día ${i}`);
        await page.locator(".dia").nth(i - 1).getByRole("button", { name: "Empezar" }).click();
        await page.locator(".cab .volver").waitFor();
        assert.equal(await page.evaluate(PISADOS, [".cab .volver", ".cab h1"]), false, `${estilo} a ${ancho} px: «Volver» en ${await page.locator("h1").innerText()}`);
        await page.locator(".cab .volver").click();
        await page.getByRole("heading", { level: 1, name: /^Semana/ }).waitFor();
      }
    }
    await ctx.close();
  }
});
test("en pantallas pequeñas caben los kilos con decimales y las tres opciones de estilo", async () => {
  for (const [perfil, estilo] of ESTILOS) {
    const { ctx, page } = await abrir(perfil, { ancho: 320, estado: conEstilo(perfil, estilo) });
    await page.locator("[data-dia]").first().getByRole("button", { name: "Empezar" }).click();
    const kg = page.locator("section.ej .celda").first();
    for (const pantalla of [320, 360, 375]) for (const v of ["62,5", "102,5"]) {
      await page.setViewportSize({ width: pantalla, height: 700 });
      await kg.fill(v);
      const [ancho, hueco] = await kg.evaluate((i) => { const c = getComputedStyle(i), x = document.createElement("canvas").getContext("2d"); x.font = `${c.fontWeight} ${c.fontSize} ${c.fontFamily}`; return [x.measureText(i.value).width, i.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight)]; });
      assert.ok(ancho <= hueco, `${estilo} a ${pantalla} px: ${v} ocupa ${ancho.toFixed(1)} px y la casilla tiene ${hueco}`);
      assert.deepEqual(await desbordes(page), [], `${estilo} a ${pantalla} px`);
      const [fila, boton] = await page.locator("section.ej .serie").first().evaluate((f) => [f.getBoundingClientRect().right, f.querySelector(".hecha").getBoundingClientRect().right]);
      assert.ok(boton <= fila + 0.5, `${estilo} a ${pantalla} px: el botón de serie hecha se sale ${(boton - fila).toFixed(1)} px de su fila`);
    }
    await page.getByRole("link", { name: "Volver" }).click();
    await page.setViewportSize({ width: 260, height: 600 });
    await ir(page, "Más");
    const cortados = await page.locator(".seg").evaluateAll((l) => l.filter((s) => s.scrollWidth > s.clientWidth + 1).map((s) => s.textContent.trim()));
    assert.deepEqual(cortados, [], estilo + " a 260 px");
    await ctx.close();
  }
});
test("la casilla en la que se escribe y la opción con el foco se distinguen de las demás", async () => {
  for (const [perfil, estilo] of ESTILOS) for (const tema of ["oscuro", "claro"]) {
    const { ctx, page } = await abrir(perfil, { estado: conEstilo(perfil, estilo, { ajustes: { estilo, tema } }) });
    const aro = (el) => el.evaluate((e) => { const c = getComputedStyle(e); let f = e, fondo; do { fondo = getComputedStyle(f).backgroundColor; f = f.parentElement; } while (f && /, 0\)$|transparent/.test(fondo)); return { estilo: c.outlineStyle, ancho: parseFloat(c.outlineWidth), color: c.outlineColor, fondo, propio: c.backgroundColor }; });
    await page.keyboard.press("Tab");
    const marcada = page.locator(".seg label:has(input:checked)");
    if (perfil === "andrea") { /* 4 o 3 días, en la pantalla de inicio */
      await marcada.first().locator("input").focus();
      const a = await aro(marcada.first()), [x, y] = await Promise.all([a.color, a.fondo].map((c) => page.evaluate(LUZ_COLOR, c)));
      assert.ok(a.estilo === "solid" && a.ancho >= 2 && (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) >= 3, `${estilo} ${tema}: la opción con el foco, ${JSON.stringify(a)}`);
    }
    await page.locator("[data-dia]").first().getByRole("button", { name: "Empezar" }).click();
    const kg = page.locator("section.ej .celda").first();
    await kg.fill("40");
    await page.locator("h1").click();
    const antes = await kg.evaluate((e) => { const c = getComputedStyle(e); return c.backgroundColor + c.borderBottomColor; });
    await kg.click();
    const a = await aro(kg), hoja = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--hoja").trim());
    const [x, y] = await Promise.all([a.color, hoja].map((c) => page.evaluate(LUZ_COLOR, c)));
    const conAro = a.estilo === "solid" && a.ancho >= 2 && (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) >= 3;
    /* el clásico la marca con el fondo y una línea del color elegido */
    const conFondo = estilo === "clasico" && antes !== (await kg.evaluate((e) => { const c = getComputedStyle(e); return c.backgroundColor + c.borderBottomColor; }));
    assert.ok(conAro || conFondo, `${estilo} ${tema}: la casilla activa, ${JSON.stringify(a)}`);
    await ctx.close();
  }
});
test("Plan, Progreso y Cuerpo: el título se lee encima de su foto", async () => {
  for (const [perfil, estilo] of [["andrea", "disciplina"], ["pablo", "winter"]]) for (const ancho of [320, 390, 440]) {
    const { ctx, page } = await abrir(perfil, { ancho });
    for (const t of ["Plan", "Progreso", "Cuerpo"]) {
      await ir(page, t);
      assert.deepEqual(await fotos(page), [true]);
      const c = await contrasteSobreFoto(page, page.locator(".portada h1"));
      assert.ok(c >= 3, `${estilo}, ${t} a ${ancho} px: ${c.toFixed(1)}`);
    }
    await ctx.close();
  }
});
test("con la semana completa, la portada no ofrece empezar el día opcional: lo que toca es la semana siguiente", async () => {
  const { ctx, page } = await abrir("pablo");
  const obligatorios = await page.evaluate(() => { const A = window.App; return A.M.estadoSemana(A.PLAN, A.S, A.S.sem).filter((d) => !d.opcional).map((d) => d.dia); });
  await page.evaluate((ids) => {
    const A = window.App;
    ids.forEach((d, i) => { const s = A.M.nuevaSesion(A.PLAN, A.S, d, { hoy: A.hoy(), ahora: Date.now() + i, id: "s" + i }); s.fin = Date.now() + i; s.nota = "hecho"; A.S.sesiones.push(s); });
    A.guardar(); A.pintar();
  }, obligatorios);
  await page.getByRole("button", { name: /^Empezar la semana/ }).waitFor();
  assert.equal(await page.getByRole("button", { name: /el día \d/ }).count(), 0);
  await ctx.close();
});
test("el estilo clásico sigue sin portada: el botón para empezar está solo en la lista", async () => {
  const { ctx, page } = await abrir("andrea", { estado: conEstilo("andrea", "clasico") });
  assert.equal(await page.getByRole("button", { name: /el día \d/ }).count(), 0);
  assert.equal(await dia(page, "d1").getByRole("button", { name: "Empezar" }).count(), 1);
  await ctx.close();
});

for (const [perfil, estilo] of ESTILOS) {
  test(`${estilo} (${perfil}): el título, los botones de cada ejercicio y el rótulo del descanso caben sin partirse`, async () => {
    for (const ancho of [360, 375, 390, 393, 430]) {
      const { ctx, page } = await abrir(perfil, { ancho, estado: conEstilo(perfil, estilo, { sem: 1 }) });
      /* «Semana 12 de 12» en una línea */
      const altos = await page.evaluate(() => { const A = window.App, r = []; for (let k = 1; k <= 12; k++) { A.S.sem = k; A.pintar(); const h = document.querySelector(".paso h1"); r.push(Math.round(h.offsetHeight / parseFloat(getComputedStyle(h).lineHeight))); } A.S.sem = 1; A.pintar(); return r; });
      assert.deepEqual(altos, Array(12).fill(1), `líneas del título a ${ancho} px`);
      await page.locator("[data-dia]").first().getByRole("button", { name: "Empezar" }).click();
      await page.locator(".ej-pie").first().waitFor();
      await page.evaluate(() => document.fonts.ready);
      const filas = await page.evaluate(() => Array.from(document.querySelectorAll(".ej-pie"), (p) => new Set(Array.from(p.children, (b) => Math.round(b.getBoundingClientRect().top))).size));
      assert.ok(filas.length > 3 && filas.every((f) => f === 1), `filas de botones por ejercicio a ${ancho} px: ${filas}`);
      await page.getByRole("button", { name: "Serie 1 hecha" }).first().click();
      const rot = await page.locator("#descanso .reloj-r").evaluate((r) => ({ oculto: getComputedStyle(r).visibility === "hidden", sobra: r.scrollWidth - r.clientWidth }));
      assert.ok(rot.oculto || rot.sobra <= 0, `el rótulo del descanso se corta ${rot.sobra} px a ${ancho} px`);
      await ctx.close();
    }
  });
  test(`${estilo} (${perfil}): un nombre largo o con una palabra larguísima no saca nada de la pantalla, y el aviso se lee`, async () => {
    for (const ancho of [320, 390]) {
      const { ctx, page } = await abrir(perfil, { ancho, estado: conEstilo(perfil, estilo) });
      const cabe = async (donde) => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${donde} a ${ancho} px`);
      await page.locator("[data-dia]").first().getByRole("button", { name: "Empezar" }).click();
      const primero = page.locator("section.ej").first();
      for (const nombre of ["Desplazamientos/caminata superhiperextensionadísima", "Jalón al pecho con agarre neutro en la polea alta del fondo"]) {
        await primero.locator(".ej-nombre").click();
        await page.getByLabel("Nombre", { exact: true }).fill(nombre);
        await page.getByRole("dialog").getByRole("button", { name: "Guardar" }).click();
        const av = await page.locator("#aviso").evaluate((a) => { const c = a.getBoundingClientRect(), t = a.querySelector("span").getBoundingClientRect(), b = a.querySelector("button").getBoundingClientRect(); return { dentro: b.right <= c.right && t.right <= c.right && c.right <= innerWidth, texto: Math.round(t.width) }; });
        assert.ok(av.dentro, `el aviso se sale a ${ancho} px`);
        assert.ok(av.texto >= 150, `el texto del aviso queda en una columna de ${av.texto} px a ${ancho} px`);
        await cabe("la sesión");
      }
      await primero.getByLabel("Kilos, serie 1").fill("20");
      await primero.getByLabel("Repeticiones, serie 1").fill("10");
      await page.getByRole("button", { name: "Terminar entreno" }).click();
      await cabe("el final");
      await page.getByRole("button", { name: "Hecho", exact: true }).click();
      await ir(page, "Progreso");
      await cabe("Progreso");
      await page.getByRole("link", { name: /^Jalón al pecho con agarre neutro en la polea/ }).click();
      await page.getByRole("heading", { level: 1, name: /^Jalón al pecho/ }).waitFor();
      await cabe("la página del ejercicio");
      await ir(page, "Plan");
      await cabe("Plan");
      await ctx.close();
    }
  });
}

test("pastel: el corazón de una serie va en línea y se rellena al marcarla", async () => {
  const { ctx, page } = await abrir("andrea", { estado: conEstilo("andrea", "pastel") });
  await dia(page, "d1").getByRole("button", { name: "Empezar" }).click();
  const b = page.getByRole("button", { name: "Serie 1 hecha" }).first(), trazo = () => b.locator("path").evaluate((p) => { const c = getComputedStyle(p); return { relleno: c.fill, color: c.color }; });
  assert.equal((await trazo()).relleno, "none");
  await b.click();
  const t = await trazo();
  assert.equal(t.relleno, t.color);
  await ctx.close();
});

test("la barra que avanza con el descanso se distingue de su fondo con todos los colores", async () => {
  for (const [perfil, estilo] of CON_FOTO) {
    const { ctx, page } = await abrir(perfil, { estado: conEstilo(perfil, estilo) });
    await page.locator("[data-dia]").first().getByRole("button", { name: "Empezar" }).click();
    await page.getByRole("button", { name: "Serie 1 hecha" }).first().click();
    await page.locator("#descanso .reloj-avance").waitFor({ state: "attached" });
    const malos = await page.evaluate((est) => {
      const lienzo = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
      const luz = (c) => { lienzo.fillStyle = "#000"; lienzo.fillRect(0, 0, 1, 1); lienzo.fillStyle = c; lienzo.fillRect(0, 0, 1, 1); const [r, g, b] = Array.from(lienzo.getImageData(0, 0, 1, 1).data, (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
      const raiz = document.documentElement, fondo = document.getElementById("descanso"), barra = fondo.querySelector(".reloj-avance"), r = [];
      window.TEMAS[est].acentos.forEach(([a]) => ["claro", "oscuro"].forEach((t) => {
        raiz.dataset.acento = a; raiz.dataset.tema = t;
        const o = Number(getComputedStyle(barra).opacity), rgb = (e) => getComputedStyle(e).backgroundColor.match(/[\d.]+/g).map(Number), f = rgb(fondo), b = rgb(barra);
        const x = luz(`rgb(${b.slice(0, 3).map((v, k) => v * o + f[k] * (1 - o)).join(",")})`), y = luz(getComputedStyle(fondo).backgroundColor), c = (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
        if (!(c >= 3) || b[3] === 0) r.push(a + " " + t + " " + c.toFixed(2));
      }));
      return r;
    }, estilo);
    assert.deepEqual(malos, [], estilo);
    await ctx.close();
  }
});

test("al abrir la app en una pestaña, el título no sale recuadrado", async () => {
  const { ctx, page } = await abrir("andrea");
  await page.goto(base + "andrea/#/cuerpo");
  await page.reload();
  await page.getByRole("heading", { level: 1 }).first().waitFor();
  assert.equal(await page.locator("h1").first().evaluate((h) => { h.focus({ focusVisible: true }); return h.matches(":focus-visible") ? getComputedStyle(h).outlineStyle : "sin foco"; }), "none");
  await ctx.close();
});

test("los datos guardados con la versión anterior de la app siguen ahí tras actualizar", async () => {
  const viejo = { app: "entreno", perfil: "andrea", v: 1, ciclo: 1, sem: 2, variantes: { "1:2": "3d" }, edits: {}, partida: { "jalon al pecho": { kg: 30 } }, ajustes: { tema: "oscuro", acento: "azul" },
    peso: [{ id: "p1", fecha: "2026-12-20", kg: 60 }], medidas: [{ id: "m1", fecha: "2026-12-20", v: { cintura: 70 } }],
    sesiones: [{ id: "s-a", fecha: "2026-12-21", ini: 1, fin: 2, ciclo: 1, sem: 2, dia: "t1", titulo: "Glúteo y femoral", nota: "",
      ejercicios: [{ id: "ht", nombre: "Hip thrust con barra", nota: "", descanso: 150, series: [{ kg: 90, reps: 8, rir: 3, ok: true }] }] }] };
  const { ctx, page, errores } = await abrir("andrea", { estado: viejo });
  await page.getByRole("heading", { level: 1, name: "Semana 2 de 12" }).waitFor();
  assert.equal(await page.getByRole("radio", { name: "3 días" }).isChecked(), true);
  assert.equal(await page.locator('[data-estado="hecho"]').count(), 1);
  await ir(page, "Cuerpo");
  assert.match(await page.locator(".peso-ultimo").innerText(), /60/);
  await ir(page, "Progreso");
  await page.getByRole("link", { name: /Hip thrust con barra/ }).first().click();
  assert.match(await page.locator("#vista").innerText(), /90 × 8/);
  const S = await guardado(page, "andrea");
  assert.equal(S.sesiones.length, 1);
  assert.deepEqual([S.peso.length, S.medidas.length, S.sem, S.ajustes.tema], [1, 1, 2, "oscuro"]);
  assert.deepEqual(errores, []);
  await ctx.close();
});

test("la portada enlaza las dos apps", async () => {
  const ctx = await navegador.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.goto(base);
  assert.equal(await page.getByRole("link", { name: /Andrea/ }).getAttribute("href"), "./andrea/");
  assert.equal(await page.getByRole("link", { name: /Pablo/ }).getAttribute("href"), "./pablo/");
  const cargadas = await page.locator("img").evaluateAll((is) => is.map((i) => i.complete && i.naturalWidth > 0));
  assert.ok(cargadas.length >= 2 && cargadas.every(Boolean), "alguna foto de la portada no carga");
  await ctx.close();
});
