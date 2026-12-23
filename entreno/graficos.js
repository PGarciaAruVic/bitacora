/* Gráficos de las apps de entreno: SVG a mano, sin librerías. Una sola serie, del color de acento. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.Graficos = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const r1 = (v) => Math.round(v * 10) / 10;

  /* marcas redondas para el eje vertical: el paso más fino (1, 2, 2,5 o 5 × 10ⁿ) que deja cuatro marcas o menos */
  function marcas(min, max) {
    let a = Math.min(min, max), b = Math.max(min, max);
    if (a === b) { a -= 1; b += 1; }
    const k0 = Math.floor(Math.log10((b - a) / 4)) - 1;
    for (let k = k0; k < k0 + 6; k++) {
      for (const m of [1, 2, 2.5, 5]) {
        const paso = m * Math.pow(10, k), i0 = Math.floor(a / paso + 1e-9), i1 = Math.ceil(b / paso - 1e-9);
        if (i1 - i0 + 1 <= 4) {
          const out = [];
          for (let i = i0; i <= i1; i++) out.push(Math.round(i * paso * 1e6) / 1e6);
          return out;
        }
      }
    }
    return [a, b];
  }

  /* Altura del rótulo del último valor. Va justo encima del último punto; si la serie llega bajando, el trazo
     pasaría por el texto, así que se pone debajo del punto (si cabe sobre el eje) o encima del tramo que estorba. */
  function baseRotulo(pts, der, ancho, suelo) {
    const u = pts[pts.length - 1], izq = der - ancho - 3;
    let alto = u.y, bajo = u.y;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      if (b.x < izq) continue;
      const ya = a.x >= izq ? a.y : a.y + ((izq - a.x) / (b.x - a.x || 1)) * (b.y - a.y);
      alto = Math.min(alto, ya, b.y); bajo = Math.max(bajo, ya, b.y);
    }
    const encima = alto - 9, debajo = bajo + 20;
    if (debajo <= suelo - 3 && debajo - u.y < u.y - encima) return debajo;
    return Math.max(14, encima);
  }

  /* puntos: [{ t: día (número), v: valor, rot: rótulo de la fecha, det: texto extra }] */
  function linea(puntos, opts) {
    const o = opts || {}, W = o.ancho || 340, H = o.alto || 170, fmt = o.fmt || ((v) => String(v).replace(".", ","));
    const izq = 34, der = 16, sup = 22, inf = 24, w = W - izq - der, h = H - sup - inf;
    const P = (puntos || []).filter((p) => isFinite(p.v) && isFinite(p.t));
    if (!P.length) return { svg: "", pts: [] };
    const vs = P.map((p) => p.v), M = marcas(Math.min(...vs), Math.max(...vs)), y0 = M[0], y1 = M[M.length - 1];
    const t0 = P[0].t, t1 = P[P.length - 1].t;
    const X = (t) => (t1 === t0 ? izq + w / 2 : izq + ((t - t0) / (t1 - t0)) * w);
    const Y = (v) => sup + h - ((v - y0) / (y1 - y0)) * h;
    const pts = P.map((p) => ({ x: r1(X(p.t)), y: r1(Y(p.v)), v: p.v, rot: p.rot || "", det: p.det || "", txt: fmt(p.v) }));
    let s = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(o.titulo || "Gráfico") + '">';
    M.forEach((m) => {
      const y = r1(Y(m));
      s += '<line class="g-regla" x1="' + izq + '" x2="' + (W - der) + '" y1="' + y + '" y2="' + y + '"/>';
      s += '<text class="g-eje" x="' + (izq - 6) + '" y="' + (y + 4) + '" text-anchor="end">' + esc(String(m).replace(".", ",")) + "</text>";
    });
    if (pts.length > 1) {
      const d = pts.map((p, i) => (i ? "L" : "M") + p.x + " " + p.y).join(" ");
      s += '<path class="g-area" d="' + d + " L" + pts[pts.length - 1].x + " " + (sup + h) + " L" + pts[0].x + " " + (sup + h) + ' Z"/>';
      s += '<path class="g-linea" d="' + d + '"/>';
    }
    s += '<line class="g-cruz" x1="0" x2="0" y1="' + sup + '" y2="' + (sup + h) + '" visibility="hidden"/>';
    const radio = pts.length > 24 ? 2.5 : 4;
    pts.forEach((p) => { s += '<circle class="g-punto" cx="' + p.x + '" cy="' + p.y + '" r="' + radio + '"/>'; });
    const u = pts[pts.length - 1];
    s += '<text class="g-ultimo" x="' + Math.min(W - 2, u.x + 8) + '" y="' + r1(baseRotulo(pts, Math.min(W - 2, u.x + 8), u.txt.length * 7, sup + h)) + '" text-anchor="end">' + esc(u.txt) + "</text>";
    /* fechas: primera, última y, si cabe, la del medio */
    const rot = (p, ancla) => '<text class="g-eje" x="' + p.x + '" y="' + (H - 6) + '" text-anchor="' + ancla + '">' + esc(p.rot) + "</text>";
    if (pts.length === 1) s += rot(pts[0], "middle");
    else {
      s += rot(pts[0], "start") + rot(u, "end");
      const m = pts[Math.floor(pts.length / 2)];
      if (pts.length > 4 && m.x - pts[0].x > 90 && u.x - m.x > 90) s += rot(m, "middle");
    }
    s += '<rect class="g-zona" x="0" y="0" width="' + W + '" height="' + H + '" fill="transparent"/></svg>';
    return { svg: s, pts };
  }

  /* línea diminuta para listas: solo la forma y el último punto */
  function chispa(valores) {
    const v = (valores || []).filter((x) => isFinite(x));
    if (!v.length) return "";
    const W = 84, H = 28, m = 4, min = Math.min(...v), max = Math.max(...v);
    const X = (i) => (v.length === 1 ? W - m : m + (i / (v.length - 1)) * (W - 2 * m));
    const Y = (x) => (max === min ? H / 2 : m + (1 - (x - min) / (max - min)) * (H - 2 * m));
    const d = v.map((x, i) => (i ? "L" : "M") + r1(X(i)) + " " + r1(Y(x))).join(" ");
    return '<svg class="chispa" viewBox="0 0 ' + W + " " + H + '" aria-hidden="true">' + (v.length > 1 ? '<path d="' + d + '"/>' : '<path d="M' + m + " " + H / 2 + " L" + (W - m) + " " + H / 2 + '" opacity="0"/>') +
      '<circle cx="' + r1(X(v.length - 1)) + '" cy="' + r1(Y(v[v.length - 1])) + '" r="3.5"/></svg>';
  }

  /* cruz y etiqueta al pasar el dedo o el ratón; caja = elemento .graf con el svg dentro */
  function activar(caja, pts, ancho) {
    const svg = caja.querySelector("svg"), cruz = svg && svg.querySelector(".g-cruz"), zona = svg && svg.querySelector(".g-zona");
    if (!svg || !zona || !pts.length) return;
    const tip = document.createElement("div"), b = document.createElement("b"), sp = document.createElement("div"), det = document.createElement("div");
    tip.className = "graf-tip"; tip.hidden = true; tip.append(b, sp, det);
    caja.appendChild(tip);
    const circulos = svg.querySelectorAll(".g-punto");
    let activo = -1;
    const quitar = () => { tip.hidden = true; cruz.setAttribute("visibility", "hidden"); if (activo >= 0 && circulos[activo]) circulos[activo].setAttribute("r", circulos[activo].dataset.r); activo = -1; };
    const poner = (ev) => {
      const caj = svg.getBoundingClientRect(), k = caj.width / ancho, x = (ev.clientX - caj.left) / k;
      let i = 0;
      pts.forEach((p, j) => { if (Math.abs(p.x - x) < Math.abs(pts[i].x - x)) i = j; });
      if (i === activo && !tip.hidden) return;
      if (activo >= 0 && circulos[activo]) circulos[activo].setAttribute("r", circulos[activo].dataset.r);
      activo = i;
      const p = pts[i], c = circulos[i];
      if (c) { if (!c.dataset.r) c.dataset.r = c.getAttribute("r"); c.setAttribute("r", "6"); }
      cruz.setAttribute("x1", p.x); cruz.setAttribute("x2", p.x); cruz.setAttribute("visibility", "visible");
      b.textContent = p.txt;
      sp.textContent = p.rot;
      det.textContent = p.det;
      det.hidden = !p.det;
      tip.hidden = false;
      const tw = tip.offsetWidth, th = tip.offsetHeight;
      tip.style.left = Math.max(0, Math.min(caj.width - tw, p.x * k - tw / 2)) + "px";
      tip.style.top = Math.max(0, p.y * k - th - 12) + "px";
    };
    zona.addEventListener("pointermove", poner);
    zona.addEventListener("pointerdown", poner);
    zona.addEventListener("pointerleave", quitar);
    zona.addEventListener("pointercancel", quitar);
  }

  return { marcas, linea, chispa, activar, esc };
});
