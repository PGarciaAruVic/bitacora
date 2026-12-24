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
    /* las pantallas de arranque no: solo las pide el iPhone, una vez, al añadir la app a la pantalla de inicio */
    const pedidos = Array.from(html.replace(/<link rel="apple-touch-startup-image"[^>]*>/g, "").matchAll(/(?:src|href)="(\.[^"#]+)"/g), (m) => m[1]).concat(urlsCss(html));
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
      /* si la portada es un collage, sus fotos son distintas entre sí y ninguna se repite en la lista de días, que va en la misma pantalla */
      const collage = TEMAS[e].collage || [], dias = [].concat(...plan.rutinas.map((r) => Object.values(r.dias).map((d) => d.grupo)));
      collage.forEach((k) => { assert.ok(fotos[k], `${e}: el collage pide una foto que no existe, ${k}`); assert.ok(!dias.includes(k), `${e}: ${k} saldría dos veces en la pantalla de inicio`); });
      assert.equal(new Set(collage.map((k) => fotos[k])).size, collage.length, `${e}: el collage repite una foto`);
    });
  });

  test(`${perfil}: la página y el manifiesto arrancan con el estilo, el tema y el color que trae puestos la app`, () => {
    const plan = planDe(perfil), html = leer(perfil, "index.html"), m = JSON.parse(leer(perfil, "manifest.webmanifest")), e = plan.estilos[0], T = TEMAS[e];
    const raiz = Object.fromEntries(Array.from(html.match(/<html[^>]*>/)[0].matchAll(/data-(\w+)="([^"]+)"/g), (x) => [x[1], x[2]]));
    assert.deepEqual(raiz, { estilo: e, tema: T.tema, acento: T.acentos[0][0] });
    /* lo que se aplica antes de pintar tiene que ser lo mismo que aplica app.js después */
    const D = new Function("return " + html.match(/D = (\{.*?\});/)[1])();
    assert.deepEqual(D, Object.fromEntries(plan.estilos.map((x) => [x, [TEMAS[x].tema, x === "clasico" ? plan.acento : TEMAS[x].acentos[0][0]]])));
    assert.ok(html.includes(`D[a.estilo] ? a.estilo : "${e}"`));
    plan.estilos.filter((x) => x !== "clasico").forEach((x) => assert.ok(html.includes(`href="../tema-${x}.css"`), "falta la hoja de " + x));
    const css = leer(`tema-${e}.css`), regla = css.split("}").find((r) => r.includes(`:root[data-estilo="${e}"]` + (T.tema === "oscuro" ? '[data-tema="oscuro"] {' : " {")) && r.includes("--pagina:"));
    const fondo = regla.match(/--pagina: (#[0-9A-F]{6});/)[1];
    assert.deepEqual([html.match(/name="theme-color" content="([^"]+)"/)[1], m.background_color, m.theme_color], [fondo, fondo, fondo]);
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

  test(`${perfil}: en el iPhone, la pantalla de arranque es del color de la app y mide justo lo que cada modelo`, () => {
    /* sin ella, iOS enseña una pantalla blanca hasta que la página se pinta; si no mide lo exacto, no la usa */
    const fondo = JSON.parse(leer(perfil, "manifest.webmanifest")).background_color, medidas = new Set();
    for (const [, media, href] of leer(perfil, "index.html").matchAll(/<link rel="apple-touch-startup-image" media="([^"]+)" href="([^"]+)">/g)) {
      const [ancho, alto, k] = ["device-width: (\\d+)px", "device-height: (\\d+)px", "device-pixel-ratio: (\\d)"].map((x) => Number(media.match(new RegExp(x))[1]));
      const png = fs.readFileSync(path.join(RAIZ, perfil, href));
      assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [ancho * k, alto * k], href);
      assert.equal(png[25], 3, href + " debería ir con paleta, para que pese poco");
      const paleta = png.subarray(png.indexOf("PLTE") + 4), c = (i) => "#" + paleta.subarray(i * 3, i * 3 + 3).toString("hex").toUpperCase();
      assert.equal(c(0), fondo, href + ": el primer color de la paleta es el del fondo");
      medidas.add([ancho, alto, k].join("×"));
    }
    /* iPhone 8 y SE, 8 Plus, X a 17 y Air: todos los que admiten iOS 16 o posterior */
    ["375×667×2", "414×736×3", "375×812×3", "414×896×2", "414×896×3", "390×844×3", "393×852×3", "402×874×3", "420×912×3", "428×926×3", "430×932×3", "440×956×3"].forEach((x) => assert.ok(medidas.has(x), "falta la de " + x));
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
  const usadas = Array.from(new Set([].concat(...Object.values(TEMAS).map((t) => Object.values(t.fotos || {}))))).sort();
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
  const nombres = { archivo: "Archivo", barlow: "Barlow", "barlow-condensed": "Barlow Condensed", "cormorant-garamond": "Cormorant Garamond", "dm-serif-display": "DM Serif Display", nunito: "Nunito", saira: "Saira" };
  const familias = new Set(fs.readdirSync(path.join(RAIZ, "fonts")).filter((f) => f.endsWith(".woff2")).map((f) => f.replace(/-latin-.*$/, "")));
  familias.forEach((f) => {
    assert.ok(nombres[f], "tipografía sin nombre en la prueba: " + f);
    const linea = licencia.split("\n").find((l) => l.includes("Copyright") && l.split("Copyright")[0].includes(nombres[f]));
    assert.ok(linea, "fonts/OFL.txt no nombra a " + nombres[f]);
  });
  assert.match(licencia, /SIL OPEN FONT LICENSE Version 1\.1/);
  /* y ninguna se queda en la carpeta sin que la pida alguna hoja de estilos */
  const hojas = fs.readdirSync(RAIZ).filter((f) => f.endsWith(".css")).map((f) => leer(f)).join("\n");
  fs.readdirSync(path.join(RAIZ, "fonts")).filter((f) => f.endsWith(".woff2")).forEach((f) => assert.ok(hojas.includes("fonts/" + f), "tipografía sin usar: " + f));
});

test("la foto de portada pastel enlaza a la web de su autor, que es lo que pide en Flickr", () => {
  assert.equal(TEMAS.pastel.creditos.portada[1], "Jonathan Rolande");
  assert.equal(TEMAS.pastel.creditos.portada[3], "http://jonathanrolande.co.uk/");
});

test("la portada con las dos apps nombra al autor de cada foto que enseña y enlaza a su página", () => {
  const html = leer("index.html"), usadas = Array.from(html.matchAll(/<img src="\.\/img\/([^"]+)"/g), (m) => m[1]);
  assert.ok(usadas.length >= 2);
  usadas.forEach((f) => {
    const [t, clave] = Object.entries(TEMAS).map(([, t]) => [t, Object.keys(t.fotos || {}).find((k) => t.fotos[k] === f)]).find((x) => x[1]) || [];
    assert.ok(t, "foto que no es de ningún estilo: " + f);
    const [titulo, autor, url, web] = t.creditos[clave];
    assert.ok(html.includes(`<a href="${url}" target="_blank" rel="noopener noreferrer">${titulo}</a>`) && html.includes(autor), "sin crédito en la portada: " + f);
    if (web) assert.ok(html.includes(`<a href="${web}"`), "falta la web de " + autor);
  });
  assert.match(html, /creativecommons\.org\/licenses\/by\/2\.0\//);
});

test("la hoja de estilos y el código no cargan nada de fuera", () => {
  ["app.css", "tema-pastel.css", "tema-disciplina.css", "tema-winter.css", "temas.js", "app.js", "vistas-entreno.js", "vistas-resto.js", "graficos.js", "motor.js"].forEach((f) => {
    assert.doesNotMatch(leer(f), /@import|url\("?https?:|fetch\(|XMLHttpRequest|sendBeacon/, f);
  });
});

test("el service worker de Bitácora no borra lo guardado por las apps de entreno", () => {
  const raiz = fs.readFileSync(path.join(RAIZ, "..", "sw.js"), "utf8");
  assert.match(raiz, /k\.startsWith\("bitacora-"\) && k !== CACHE/);
});

test("en una pestaña de Safari, las portadas no cambian de alto cuando la barra de direcciones se esconde", () => {
  /* dvh sigue a la barra y empuja todo lo de debajo mientras se desliza; svh no se mueve */
  ["tema-disciplina.css", "tema-winter.css"].forEach((f) => assert.doesNotMatch(leer(f), /\ddvh/, f));
});
