"use strict";
/* Sella la versión de los service workers con una huella de los archivos de cada app.
   Uso: node entreno/tests/sellar.js   (antes de publicar cualquier cambio en entreno/) */
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const RAIZ = path.join(__dirname, "..");
const PERFILES = ["andrea", "pablo"];

/* archivos que guarda el service worker de un perfil, tal como los lista su sw.js */
function archivos(perfil) {
  const sw = fs.readFileSync(path.join(RAIZ, perfil, "sw.js"), "utf8");
  const m = sw.match(/const ARCHIVOS = \[([\s\S]*?)\];/);
  if (!m) throw new Error("sw.js de " + perfil + " sin lista de archivos");
  return Array.from(m[1].matchAll(/"([^"]+)"/g), (x) => x[1]).map((u) => (u === "./" ? "./index.html" : u));
}
function huella(perfil) {
  const h = crypto.createHash("sha256");
  archivos(perfil).forEach((u) => { h.update(u); h.update(fs.readFileSync(path.join(RAIZ, perfil, u))); });
  return h.digest("hex").slice(0, 12);
}
const versionDe = (perfil) => (fs.readFileSync(path.join(RAIZ, perfil, "sw.js"), "utf8").match(/const VERSION = "([^"]*)";/) || [])[1];

function sellar() {
  PERFILES.forEach((perfil) => {
    const f = path.join(RAIZ, perfil, "sw.js"), v = huella(perfil);
    fs.writeFileSync(f, fs.readFileSync(f, "utf8").replace(/const VERSION = "[^"]*";/, 'const VERSION = "' + v + '";'));
    console.log(perfil, v);
  });
}

module.exports = { RAIZ, PERFILES, archivos, huella, versionDe };
if (require.main === module) sellar();
