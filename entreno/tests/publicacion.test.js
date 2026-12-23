"use strict";
/* Lo que tiene que cumplirse antes de publicar: cada app lleva guardado todo lo que carga y su versión está sellada. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { RAIZ, PERFILES, archivos, huella, versionDe } = require("./sellar.js");

const leer = (...p) => fs.readFileSync(path.join(RAIZ, ...p), "utf8");
const urlsCss = () => Array.from(leer("app.css").matchAll(/url\("([^"]+)"\)/g), (m) => "../" + m[1]);

for (const perfil of PERFILES) {
  test(`${perfil}: el service worker guarda todo lo que la página carga, para abrir sin conexión`, () => {
    const html = leer(perfil, "index.html"), guardados = new Set(archivos(perfil));
    const pedidos = Array.from(html.matchAll(/(?:src|href)="(\.[^"#]+)"/g), (m) => m[1]).concat(urlsCss());
    assert.ok(pedidos.length >= 14, "pocos archivos encontrados: " + pedidos.length);
    pedidos.forEach((u) => assert.ok(guardados.has(u), `falta ${u} en la lista de ${perfil}/sw.js`));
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

test("la hoja de estilos y el código no cargan nada de fuera", () => {
  ["app.css", "app.js", "vistas-entreno.js", "vistas-resto.js", "graficos.js", "motor.js"].forEach((f) => {
    assert.doesNotMatch(leer(f), /@import|url\("?https?:|fetch\(|XMLHttpRequest|sendBeacon/, f);
  });
});

test("el service worker de Bitácora no borra lo guardado por las apps de entreno", () => {
  const raiz = fs.readFileSync(path.join(RAIZ, "..", "sw.js"), "utf8");
  assert.match(raiz, /k\.startsWith\("bitacora-"\) && k !== CACHE/);
});
