"use strict";
/* Lo que tiene que cumplirse antes de publicar: cada app lleva guardado todo lo que carga y su versión está sellada. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { RAIZ, PERFILES, archivos, huella, versionDe } = require("./sellar.js");

const leer = (...p) => fs.readFileSync(path.join(RAIZ, ...p), "utf8");
/* lo que piden las hojas de estilo que enlaza una página (tipografías) */
const urlsCss = (html) => [].concat(...Array.from(html.matchAll(/href="\.\.\/([^"]+\.css)"/g), (h) => Array.from(leer(h[1]).matchAll(/url\("([^"]+)"\)/g), (m) => "../" + m[1])));
/* estilos visuales y sus fotos, tal como los declara temas.js */
const TEMAS = (() => { const w = {}; new Function("window", leer("temas.js"))(w); return w.TEMAS; })();
const planDe = (perfil) => { const w = {}; new Function("window", leer("planes", perfil + ".js"))(w); return w.PLAN; };

for (const perfil of PERFILES) {
  test(`${perfil}: el service worker guarda todo lo que la página carga, para abrir sin conexión`, () => {
    const html = leer(perfil, "index.html"), guardados = new Set(archivos(perfil));
    const pedidos = Array.from(html.matchAll(/(?:src|href)="(\.[^"#]+)"/g), (m) => m[1]).concat(urlsCss(html));
    assert.ok(pedidos.length >= 16, "pocos archivos encontrados: " + pedidos.length);
    pedidos.forEach((u) => assert.ok(guardados.has(u), `falta ${u} en la lista de ${perfil}/sw.js`));
  });

  test(`${perfil}: las fotos de sus estilos están guardadas para abrir sin conexión, y cada tipo de día tiene la suya`, () => {
    const plan = planDe(perfil), guardados = new Set(archivos(perfil));
    assert.ok(plan.estilos.length >= 2 && plan.estilos.includes("clasico"));
    plan.estilos.forEach((e) => {
      const fotos = TEMAS[e].fotos;
      if (!fotos) return;
      Object.values(fotos).forEach((f) => assert.ok(guardados.has("../img/" + f), `falta ../img/${f} en la lista de ${perfil}/sw.js`));
      ["portada", "fin", "libre", "plan"].forEach((k) => assert.ok(fotos[k], `${e} sin foto de ${k}`));
      plan.rutinas.forEach((r) => Object.values(r.dias).forEach((d) => assert.ok(fotos[d.grupo], `${e} sin foto para los días «${d.grupo}»`)));
    });
  });

  test(`${perfil}: todos los archivos de la lista existen`, () => {
    archivos(perfil).forEach((u) => assert.ok(fs.existsSync(path.join(RAIZ, perfil, u)), "no existe " + u));
  });

  test(`${perfil}: la versión del service worker corresponde a los archivos (si falla: node entreno/tests/sellar.js)`, () => {
    assert.equal(versionDe(perfil), huella(perfil));
  });

  test(`${perfil}: el manifiesto permite instalarla como app propia`, () => {
    const m = JSON.parse(leer(perfil, "manifest.webmanifest"));
    assert.deepEqual([m.start_url, m.scope, m.display], ["./", "./", "standalone"]);
    assert.ok(m.icons.some((i) => i.sizes === "192x192") && m.icons.some((i) => i.sizes === "512x512") && m.icons.some((i) => i.purpose === "maskable"));
    m.icons.forEach((i) => assert.ok(fs.existsSync(path.join(RAIZ, perfil, i.src)), "falta el icono " + i.src));
  });

  test(`${perfil}: la página no pide nada a otros servidores y no se indexa`, () => {
    const html = leer(perfil, "index.html");
    assert.doesNotMatch(html, /(?:src|href)="(?:https?:)?\/\//);
    assert.match(html, /<meta name="robots" content="noindex,nofollow">/);
  });
}

test("cada app tiene su propia identidad, para poder instalar las dos en el mismo móvil", () => {
  /* el «id» del manifiesto se resuelve contra el dominio, no contra la carpeta de la app */
  const ids = ["andrea", "pablo"].map((p) => new URL(JSON.parse(leer(p, "manifest.webmanifest")).id, "https://ejemplo.org").pathname);
  assert.deepEqual(ids, ["/bitacora/entreno/andrea/", "/bitacora/entreno/pablo/"]);
});

test("cada foto publicada tiene su autor, su origen y su licencia en img/CREDITOS.md, y ninguna pesa de más", () => {
  const creditos = leer("img", "CREDITOS.md");
  Object.values(TEMAS).forEach((t) => Object.values(t.fotos || {}).forEach((f) => {
    assert.ok(creditos.includes("`" + f + "`"), "sin crédito: " + f);
    assert.ok(fs.statSync(path.join(RAIZ, "img", f)).size < 160 * 1024, f + " pesa más de 160 KB");
  }));
  const enDisco = fs.readdirSync(path.join(RAIZ, "img"), { recursive: true }).filter((f) => /\.(jpe?g|webp|png)$/.test(f)).map((f) => f.split(path.sep).join("/")).sort();
  const usadas = Array.from(new Set([].concat(...Object.values(TEMAS).map((t) => Object.values(t.fotos || {}))))).concat(["portada-pastel.jpg", "portada-winter.jpg"].filter((f) => enDisco.includes(f))).sort();
  assert.deepEqual(enDisco, usadas, "hay fotos sin usar o sin archivo");
});

test("cada foto lleva en la app su título, su autor y el enlace a la página original, los mismos que en img/CREDITOS.md", () => {
  const creditos = leer("img", "CREDITOS.md");
  Object.entries(TEMAS).forEach(([estilo, t]) => Object.entries(t.fotos || {}).forEach(([clave, archivo]) => {
    const c = (t.creditos || {})[clave];
    assert.ok(Array.isArray(c) && (c.length === 3 || c.length === 4) && c.every((x) => typeof x === "string" && x.trim()), `${estilo}/${clave}: falta título, autor o enlace`);
    assert.match(c[2], /^https:\/\/www\.flickr\.com\/photos\/[^/]+\/\d+\/?$/, `${estilo}/${clave}: el enlace no es la página de la foto`);
    if (c[3]) assert.match(c[3], /^https?:\/\/[^\s"<>]+$/, `${estilo}/${clave}: la web del autor no es un enlace`);
    const linea = creditos.split("\n").find((l) => l.includes("`" + archivo + "`")) || "";
    assert.ok(c.every((x) => linea.includes(x)), `${archivo}: CREDITOS.md no coincide con la app`);
  }));
  assert.match(creditos, /creativecommons\.org\/licenses\/by\/2\.0\//);
});

test("cada tipografía incluida tiene su aviso de copyright junto a la licencia", () => {
  const licencia = leer("fonts", "OFL.txt");
  const nombres = { anton: "Anton", barlow: "Barlow", "barlow-condensed": "Barlow Condensed", "dm-serif-display": "DM Serif Display", nunito: "Nunito" };
  const familias = new Set(fs.readdirSync(path.join(RAIZ, "fonts")).filter((f) => f.endsWith(".woff2")).map((f) => f.replace(/-latin-.*$/, "")));
  familias.forEach((f) => {
    assert.ok(nombres[f], "tipografía sin nombre en la prueba: " + f);
    const linea = licencia.split("\n").find((l) => l.includes("Copyright") && l.split("Copyright")[0].includes(nombres[f]));
    assert.ok(linea, "fonts/OFL.txt no nombra a " + nombres[f]);
  });
  assert.match(licencia, /SIL OPEN FONT LICENSE Version 1\.1/);
});

test("la foto de portada pastel enlaza a la web de su autor, que es lo que pide en Flickr", () => {
  assert.equal(TEMAS.pastel.creditos.portada[1], "Jonathan Rolande");
  assert.equal(TEMAS.pastel.creditos.portada[3], "http://jonathanrolande.co.uk/");
  assert.match(leer("index.html"), /<a href="http:\/\/jonathanrolande\.co\.uk\/"[^>]*>Jonathan Rolande<\/a>/);
});

test("la hoja de estilos y el código no cargan nada de fuera", () => {
  ["app.css", "tema-pastel.css", "tema-winter.css", "temas.js", "app.js", "vistas-entreno.js", "vistas-resto.js", "graficos.js", "motor.js"].forEach((f) => {
    assert.doesNotMatch(leer(f), /@import|url\("?https?:|fetch\(|XMLHttpRequest|sendBeacon/, f);
  });
});

test("el service worker de Bitácora no borra lo guardado por las apps de entreno", () => {
  const raiz = fs.readFileSync(path.join(RAIZ, "..", "sw.js"), "utf8");
  assert.match(raiz, /k\.startsWith\("bitacora-"\) && k !== CACHE/);
});
