/* ================= CORREGIR UNA POSTURA CON FOTO O VÍDEO =================
   La detección (MediaPipe Pose Landmarker) corre dentro del navegador. Busca desde dónde está hecha la foto girando
   el muñeco hasta que encaja y compara los dos cuerpos desde ese mismo ángulo. Los márgenes son criterio práctico. */
const PUNTOS = { hom: 'Hombro', cod: 'Codo', mun: 'Muñeca', cad: 'Cadera', rod: 'Rodilla', tob: 'Tobillo', pun: 'Punta del pie' };
const MP = { i: { hom: 11, cod: 13, mun: 15, cad: 23, rod: 25, tob: 27, pun: 31 }, d: { hom: 12, cod: 14, mun: 16, cad: 24, rod: 26, tob: 28, pun: 32 } };
const SEG = [['hom', 'cod', .8], ['cod', 'mun', .8], ['cad', 'rod', 1.2], ['rod', 'tob', 1.2], ['tob', 'pun', .5]];
const medio = (X, p) => [(X.i[p][0] + X.d[p][0]) / 2, (X.i[p][1] + X.d[p][1]) / 2], entre2 = (a, b) => [b[0] - a[0], b[1] - a[1]];
const vecs = (X) => { const o = []; for (const l of ['i', 'd']) for (const [a, b, w] of SEG) o.push([...entre2(X[l][a], X[l][b]), w]); o.push([...entre2(medio(X, 'cad'), medio(X, 'hom')), 1.4]); for (const [p, w] of [['cad', 1], ['hom', 1], ['tob', 1.2]]) o.push([...entre2(X.i[p], X.d[p]), w]); return o; };
const puntos3 = (P) => { const J = huesos(P), o = {}; for (const l of ['i', 'd']) { const q = J[l]; o[l] = { hom: q.hom, cod: q.cod, mun: q.mun, cad: q.cad, rod: q.rod, tob: q.tob, pun: mas(q.tob, por(q.dir, .17)) }; } return o; };
function proyecta(J, az, el) { // puntos del muñeco vistos desde ahí, en metros, con la y hacia abajo
  const c = fw(az), r = rt(az), se = Math.sin(el * RAD), ce = Math.cos(el * RAD), R = [-r[0], -r[1], 0], U = [-c[0] * se, -c[1] * se, ce], o = {};
  for (const l of ['i', 'd']) { o[l] = {}; for (const p in J[l]) o[l][p] = [esc3(J[l][p], R), -esc3(J[l][p], U)]; } return o;
}
const espejo = (X) => { const v = (q) => Object.fromEntries(Object.entries(q).map(([k, p]) => [k, [-p[0], p[1]]])); return { i: v(X.d), d: v(X.i) }; };
const escala = (u, m, W) => { let a = 0, b = 0; for (let i = 0; i < u.length; i++) { const w = W[i]; a += w * (u[i][0] * m[i][0] + u[i][1] * m[i][1]); b += w * (m[i][0] ** 2 + m[i][1] ** 2); } return a / b; };
function cruza(u, m) { // escala que mejor encaja y cuánto no encaja (0 a 1). Un brazo o una pierna fuera de sitio pesa poco: así no arrastra el ángulo
  const W = u.map((x) => x[2]); let s = escala(u, m, W), R, T = 0, E = 0; if (!(s > 0)) return { s: 1, e: 1 };
  for (let v = 0; v < 2; v++) { R = u.map((x, i) => Math.hypot(x[0] / s - m[i][0], x[1] / s - m[i][1])); const z = escala(u, m, W.map((w, i) => w / (1 + (R[i] / .12) ** 2) ** 2)); if (z > 0) s = z; }
  u.forEach((x, i) => { const r = Math.hypot(x[0] / s - m[i][0], x[1] / s - m[i][1]) / .12; E += W[i] * r * r / (1 + r * r); T += W[i]; }); return { s, e: E / T };
}
function ajusta(U, P) {
  const J = puntos3(P), u = [vecs(U), vecs(espejo(U))], M = [null, null];
  for (const el of [-3, 6, 15]) for (let az = 0; az < 360; az += 5) { const m = vecs(proyecta(J, az, el)); for (const k of [0, 1]) { const r = cruza(u[k], m); if (!M[k] || r.e < M[k].e) M[k] = { ...r, az, el }; } }
  return M[1].e < M[0].e * .6 && M[0].e > .25 ? { ...M[1], esp: 1 } : { ...M[0], esp: 0 };
}
const ang2 = (a, b, c) => { const v = Math.abs(Math.atan2(a[1] - b[1], a[0] - b[0]) - Math.atan2(c[1] - b[1], c[0] - b[0])) / RAD; return v > 180 ? 360 - v : v; };
const d2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), cinco = (m) => Math.max(5, Math.round(Math.abs(m) * 20) * 5);
function compara(U, F, o) { // o = objetivo { P, s, patada }
  const J = puntos3(o.P), M0 = proyecta(J, F.az, F.el), hu = medio(U, 'cad'), hm = medio(M0, 'cad'), N = (X, h, s) => Object.fromEntries(['i', 'd'].map((l) => [l, Object.fromEntries(Object.entries(X[l]).map(([k, p]) => [k, [(p[0] - h[0]) / s, (p[1] - h[1]) / s]]))]));
  const A = N(U, hu, F.s), M = N(M0, hm, 1), R = [], s = o.s, r = rt(F.az), g = o.patada ? s.kg ?? s.g : s.g, fx = -(fw(g)[0] * r[0] + fw(g)[1] * r[1]), pon = (n, ok, t, seg) => R.push({ n, ok, t, seg }), del = parejo(s.st) ? null : s.l;
  const lado = (dx) => (Math.abs(fx) > .5 ? (dx * fx > 0 ? 'hacia delante' : 'hacia atrás') : dx > 0 ? 'hacia la derecha de la foto' : 'hacia la izquierda de la foto');
  // tronco
  const inc = (X) => { const a = medio(X, 'hom'), b = medio(X, 'cad'); return Math.atan2(a[0] - b[0], b[1] - a[1]) / RAD; }, ti = inc(A) - inc(M); pon('Tronco', Math.abs(ti) <= 9, Math.abs(ti) <= 9 ? 'La espalda está como toca.' : `Te vas ${lado(ti)} unos ${Math.round(Math.abs(ti))} grados. Pon los hombros encima de la cadera.`, 'tr');
  // cadera y paso
  if (!o.patada) {
    const alto = (X) => (X.i.tob[1] + X.d.tob[1]) / 2, dh = alto(A) - alto(M); pon('Cadera', Math.abs(dh) <= .075, Math.abs(dh) <= .075 ? 'La altura es la buena.' : dh > 0 ? `Baja la cadera unos ${cinco(dh)} cm.` : `Sube la cadera unos ${cinco(dh)} cm.`, 'tr');
    const du = d2(A.i.tob, A.d.tob), dm = d2(M.i.tob, M.d.tob); if (dm > .22 || du > .3) { const dd = du - dm, ok = Math.abs(dd) <= Math.max(.1, dm * .2); pon('Paso', ok, ok ? 'La distancia entre los pies está bien.' : dd < 0 ? `Separa más los pies, unos ${cinco(dd)} cm.` : `Junta más los pies, unos ${cinco(dd)} cm.`, 'pi'); }
  }
  // rodillas
  for (const l of ['i', 'd']) {
    if (Math.min(d2(M[l].cad, M[l].rod), d2(M[l].rod, M[l].tob)) < .2) continue; const a = ang2(A[l].cad, A[l].rod, A[l].tob), b = ang2(M[l].cad, M[l].rod, M[l].tob), d = a - b, ok = Math.abs(d) <= 15, q = o.patada ? (l === s.kl ? ', la que patea' : ', la de apoyo') : del ? (l === del ? ', la de delante' : ', la de atrás') : '';
    pon('Rodilla ' + LADA[l] + q, ok, ok ? 'Doblada lo justo.' : (d > 0 ? 'Dóblala más' : 'Estírala más') + `: la tienes a ${Math.round(a)}° y en el dibujo está a ${Math.round(b)}°.`, 'p' + l);
  }
  // brazos
  for (const l of ['i', 'd']) {
    const hA = medio(A, 'hom'), hM = medio(M, 'hom'), dy = (A[l].mun[1] - hA[1]) - (M[l].mun[1] - hM[1]), dx = (A[l].mun[0] - hA[0]) - (M[l].mun[0] - hM[0]), T = [];
    if (Math.abs(dy) > .13) T.push(`${dy > 0 ? 'Sube' : 'Baja'} la mano unos ${cinco(dy)} cm`); if (Math.abs(dx) > .17) T.push(`${T.length ? 'llévala' : 'lleva la mano'} ${lado(-dx)} unos ${cinco(dx)} cm`);
    if (!T.length && Math.min(d2(M[l].hom, M[l].cod), d2(M[l].cod, M[l].mun)) > .16) { const d = ang2(A[l].hom, A[l].cod, A[l].mun) - ang2(M[l].hom, M[l].cod, M[l].mun); if (Math.abs(d) > 28) T.push(d > 0 ? 'Dobla más el codo' : 'Estira más el codo'); }
    pon('Brazo ' + LADO[l] + (s.t && !SINLADO.has(s.t) && l === s.tl && !o.patada ? ', ' + TXT[s.t][0].toLowerCase() : ''), !T.length, T.length ? cap(T.join(' y ')) + '.' : 'En su sitio.', 'b' + l);
  }
  return R;
}
// objetivo: «p1:4» paso de un kata, «p1:8:g» la patada de ese paso, «T:zuki», «P:neko», «G:mae»
function objetivo(id) {
  const [a, b, c] = id.split(':'); if (a.length === 1) { const R = demo(id), x = R[0]; return a === 'G' ? { P: x.K[1].p, s: x.s, patada: 1, n: nomUnidad(id) } : { P: x.fin, s: x.s, n: nomUnidad(id) }; }
  const x = pasosDe(a).find((y) => y.s.c === b); return c ? { P: x.K[1].p, s: x.s, patada: 1, n: `${nk(a)}, patada del paso ${b}`, k: a, c: b } : { P: x.fin, s: x.s, n: `${nk(a)}, paso ${b}`, k: a, c: b };
}
let detector = null;
const cargaPose = () => (detector ??= (async () => {
  const base = new URL('pose/', location.href).href, { PoseLandmarker } = await import(base + 'vision_bundle.mjs');
  return PoseLandmarker.createFromOptions({ wasmLoaderPath: base + 'vision_wasm_internal.js', wasmBinaryPath: base + 'vision_wasm_internal.wasm' }, { baseOptions: { modelAssetPath: base + 'modelo.bin' }, runningMode: 'IMAGE', numPoses: 1 });
})().catch((e) => { detector = null; throw e; }));
function deMP(L, w, h) { // de los 33 puntos de MediaPipe a los nuestros, en píxeles
  const v = [23, 24, 25, 26, 27, 28].reduce((s, i) => s + (L[i].visibility ?? 1), 0) / 6; if (v < .3) return null;
  return Object.fromEntries(['i', 'd'].map((l) => [l, Object.fromEntries(Object.entries(MP[l]).map(([k, i]) => [k, [L[i].x * w, L[i].y * h]]))]));
}
const LZ = {}, reusa = (n, w, h) => { const c = (LZ[n] ??= document.createElement('canvas')); c.width = Math.round(w); c.height = Math.round(h); return c; }; // los mismos lienzos siempre: en el iPhone la memoria es poca
const aLienzoDe = (im, w, h, max, n) => { const e = Math.min(1, max / Math.max(w, h)), c = n ? reusa(n, w * e, h * e) : document.createElement('canvas'); if (!n) { c.width = Math.round(w * e); c.height = Math.round(h * e); } c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return c; };
// busca el cuerpo cerca de donde estaba, luego en la imagen entera y después por trozos, por si se ve pequeño
function detecta(det, im, w, h, antes) {
  const prueba = (x, y, W, H) => { const e = Math.min(1, 640 / Math.max(W, H)), c = reusa('det', W * e, H * e); c.getContext('2d').drawImage(im, x, y, W, H, 0, 0, c.width, c.height); const L = det.detect(c).landmarks?.[0], U = L && deMP(L, W, H); if (!U) return null; const v = [11, 12, 23, 24, 25, 26, 27, 28].reduce((s, i) => s + (L[i].visibility ?? 1), 0) / 8; for (const l of ['i', 'd']) for (const k in U[l]) U[l][k] = [U[l][k][0] + x, U[l][k][1] + y]; return { U, v }; };
  if (antes) { const X = ['i', 'd'].flatMap((l) => Object.values(antes[l])), x0 = Math.min(...X.map((p) => p[0])), x1 = Math.max(...X.map((p) => p[0])), y0 = Math.min(...X.map((p) => p[1])), y1 = Math.max(...X.map((p) => p[1])), z = Math.min(Math.max(w, h), 1.9 * Math.max(x1 - x0, y1 - y0)), W = Math.min(w, z), H = Math.min(h, z), r = prueba(entre((x0 + x1) / 2 - W / 2, 0, w - W), entre((y0 + y1) / 2 - H / 2, 0, h - H), W, H); if (r && r.v > .5) return r.U; }
  const todo = prueba(0, 0, w, h); if (todo && todo.v > .6) return todo.U; const z = Math.min(w, h) * (w > h * 1.2 ? 1 : .62), T = [.5, .15, .85].map((q) => prueba((w - z) * q, w > h * 1.2 ? 0 : (h - z) * .5, z, z)).concat(todo).filter(Boolean).sort((a, b) => b.v - a.v)[0]; return T ? T.U : null;
}
function aMano(f) { // sin detección: los puntos salen del dibujo, colocados en el centro de la foto
  const X = proyecta(puntos3(objetivo(f.id).P), objetivo(f.id).s.g + (f.lado ?? 90), 5), T = ['i', 'd'].flatMap((l) => Object.values(X[l])), x0 = Math.min(...T.map((p) => p[0])), x1 = Math.max(...T.map((p) => p[0])), y0 = Math.min(...T.map((p) => p[1])), y1 = Math.max(...T.map((p) => p[1])), s = Math.min(f.w * .7 / (x1 - x0), f.h * .68 / (y1 - y0));
  return Object.fromEntries(['i', 'd'].map((l) => [l, Object.fromEntries(Object.entries(X[l]).map(([k, p]) => [k, [f.w / 2 + (p[0] - (x0 + x1) / 2) * s, f.h * .55 + (p[1] - (y0 + y1) / 2) * s]]))]));
}
const pasosFoto = (k) => pasosDe(k).filter((x) => x.s.c !== 'F').flatMap((x) => (x.s.k ? [[`${k}:${x.s.c}:g`, `${x.s.c}. ${GTXT[x.s.k][0]} (la patada)`]] : []).concat([[`${k}:${x.s.c}`, `${x.s.c}. ${nomTec(x.s)}`]]));
V.foto = () => {
  if (arg) { foto = { ...(foto || {}), id: arg }; if (foto.U) foto.fit = null; arg = null; } foto ??= { id: S.p.kata[S.p.kata.length - 1] + ':1' };
  const f = foto, o = objetivo(f.id), k = o.k || '', gen = f.id.split(':')[0].length === 1;
  return volver() + `<div><h1 tabindex="-1">Corrige tu postura</h1><p>Sube una foto o un vídeo tuyo y lo comparo con el dibujo, desde el mismo ángulo.</p></div>
  <section class="c"><h2>1. Qué postura es</h2><label class="l">Kata o técnica<select id="fk">${ANIM.map((x) => `<option value="${x}" ${x === k ? 'selected' : ''}>${nk(x)}</option>`).join('')}${gen ? `<option value="${f.id}" selected>${nomUnidad(f.id)}</option>` : ''}${['P:zenkutsu', 'P:moto', 'P:neko', 'P:shiko', 'G:mae'].filter((x) => x !== f.id).map((x) => `<option value="${x}">${nomUnidad(x)}</option>`).join('')}</select></label>${gen ? '' : `<label class="l">Paso<select id="fp2">${pasosFoto(k).map(([v, t]) => `<option value="${v}" ${v === f.id ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`}<canvas class="emb" id="mod" style="height:250px" role="img" aria-label="${esc(o.n)}"></canvas></section>
  <section class="c"><h2>2. Tu foto o tu vídeo</h2><label class="b ${f.u || f.vu ? '' : 'p'} w">${f.u || f.vu ? 'Cambiar' : 'Elegir foto o vídeo'}<input class="oculto" type="file" id="ff" accept="image/*,video/*"></label><p class="s">Cuerpo entero, buena luz y el móvil recto a la altura de la cadera. De lado se ven mejor el paso y las rodillas; de frente, los brazos. No sale de tu móvil.</p>
  ${f.vu ? `<div class="foto" style="width:fit-content;margin-inline:auto"><video style="max-height:62vh;max-width:100%;width:auto"  id="fv" src="${f.vu}" playsinline muted preload="auto"></video></div><label class="l">Busca el momento en que acaba la postura<input type="range" id="fr" min="0" max="1000" value="${f.vp || 0}"></label>${btn('fvusa', 'Usar este momento', 'p w')}${gen ? '' : btn('fvtodo', `Buscar los pasos de ${nk(k)} en todo el vídeo`, 'w')}` : ''}<p id="fe" role="status">${f.msg || ''}</p>
  ${f.tira ? `<div class="tira">${f.tira.map((t, i) => `<button data-a="fvpaso" data-x="${i}"><img src="${t.img}" alt=""><span>Paso ${t.c}<br>${t.ok === null ? 'No se ve' : `${t.ok} de ${t.de}`}</span></button>`).join('')}</div><p class="s">Toca un paso para ver la corrección. Si el momento no es el bueno, muévelo tú con la barra.</p>` : ''}</section>
  ${f.u ? `<section class="c"><h2>3. La corrección</h2><div class="foto" id="fo" style="width:100%;max-width:calc(74vh * ${(f.w / f.h).toFixed(3)});margin-inline:auto"><img src="${f.u}" alt="Tu postura"><canvas id="fg" hidden style="position:absolute;inset:0;width:100%;height:100%"></canvas><svg id="fs" viewBox="0 0 1000 ${1000 * f.h / f.w}" aria-label="Puntos sobre la foto"></svg></div><div class="f">${btn('fgh', 'Dibujo encima', 'g', '', `aria-pressed="${!!f.gh}"`)}${btn('fcam', 'Cambiar lados', 'g')}</div>${f.esp ? '<p class="caja">Parece que la cámara ha girado la foto como un espejo, y la comparo dándole la vuelta. Si no era un espejo, estás haciendo el paso con el lado contrario.</p>' : ''}<h3 id="fh"></h3><ul class="rev" id="frv"></ul>${o.k ? btn('fgu', 'Guardar el resultado', 'w') : ''}<p class="s">Arrastra los puntos que no caigan en su articulación: la corrección cambia al momento. Verde es que está en su sitio y rojo, que hay que ajustarlo. Es una ayuda: la detección falla algunos grados y tu sensei manda.</p></section>` : ''}`;
};
M.foto = () => {
  const f = foto, o = objetivo(f.id), mo = $('#mod'), pi = color('--piso'), ra = color('--raya'); estampa(mo, o.P, f.fit ? f.fit.az : (o.patada ? o.s.kg ?? o.s.g : o.s.g) + 62, { el: f.fit?.el ?? 8, piso: pi, raya: ra, g: o.s.g, act: o.patada ? ['p' + o.s.kl] : activos(o.s), obi: obiEtapa() });
  const v = $('#fv'); if (v) { const pon = () => { if (v.duration) v.currentTime = Math.min(v.duration - .01, (f.vp || 0) / 1000 * v.duration); }; v.readyState ? pon() : v.addEventListener('loadedmetadata', pon, { once: true }); }
  if (f.u) montaFoto();
};
function montaFoto() {
  const f = foto, o = objetivo(f.id), svg = $('#fs'), e = 1000 / f.w, HU = ['i', 'd'].flatMap((l) => SEG.map(([a, b]) => [l, a, l, b, (['hom', 'cod'].includes(a) ? 'b' : 'p') + l])).concat([['i', 'cad', 'd', 'cad', 'tr'], ['i', 'hom', 'd', 'hom', 'tr']]);
  svg.innerHTML = HU.map(() => '<line/><line class="c"/>').join('') + '<line/><line class="c"/>' + ['i', 'd'].flatMap((l) => Object.keys(PUNTOS).map((k) => `<g data-l="${l}" data-p="${k}"><circle class="toca" r="46"/><circle class="ve" r="13"/><title>${PUNTOS[k]} ${LADO[l]}</title></g>`)).join('');
  const lin = [...svg.querySelectorAll('line')], gr = [...svg.querySelectorAll('g')], T = (p) => [p[0] * e, p[1] * e];
  const dibuja = () => {
    const U = f.U, F = f.fit = ajusta(U, o.P), X = F.esp ? espejo(U) : U; if (F.esp !== f.esp) { f.esp = F.esp; if (ruta === 'foto') { render(); return; } }
    const R = f.R = compara(X, F, o), mal = new Set(R.filter((r) => !r.ok).map((r) => r.seg)), an = (g) => (F.esp && g.length === 2 && 'pb'.includes(g[0]) && 'id'.includes(g[1]) ? g[0] + otro(g[1]) : g), rojo = (g) => mal.has(an(g)) || (g[0] === 'p' && mal.has('pi'));
    const L = HU.map(([l, a, m, b, g]) => [T(U[l][a]), T(U[m][b]), rojo(g)]).concat([[T(medio(U, 'cad')), T(medio(U, 'hom')), mal.has('tr')]]);
    L.forEach(([a, b, r], i) => [lin[i * 2], lin[i * 2 + 1]].forEach((n, j) => { n.setAttribute('x1', a[0]); n.setAttribute('y1', a[1]); n.setAttribute('x2', b[0]); n.setAttribute('y2', b[1]); if (j) n.style.stroke = r ? '#e0382f' : '#1f9d55'; }));
    gr.forEach((g) => { const p = T(U[g.dataset.l][g.dataset.p]); g.setAttribute('transform', `translate(${p[0]} ${p[1]})`); });
    if (!f.auto && (f.mov?.size || 0) < 6) { $('#fh').textContent = 'Coloca los puntos en tu cuerpo'; $('#frv').innerHTML = '<li><b>Cómo</b><span>Arrastra cada punto a tu articulación: hombros, codos, muñecas, caderas, rodillas, tobillos y punta de los pies. Cuando hayas movido seis, sale la corrección.</span></li>'; lin.forEach((n, i) => { if (i % 2) n.style.stroke = '#211517'; }); fantasma(); return; }
    const ok = R.filter((r) => r.ok).length; $('#fh').textContent = F.e > .45 ? 'Esta foto no se parece a esa postura' : `${ok} de ${R.length} en su sitio`;
    $('#frv').innerHTML = F.e > .45 ? '<li><b>Ojo</b><span>Comprueba que has elegido bien el paso, que se ve el cuerpo entero y que los puntos están en su articulación.</span></li>' : [...R].sort((a, b) => a.ok - b.ok).map((r) => `<li class="${r.ok ? 'ok' : ''}"><b>${r.ok ? 'Bien' : 'Ajusta'}</b><span><strong>${r.n}.</strong> ${r.t}</span></li>`).join(''); fantasma();
  };
  const fantasma = () => { // el dibujo encima de la foto, a tu tamaño
    const c = $('#fg'); c.hidden = !f.gh; if (!f.gh) return; const { x, W, H } = lienzo(c), F = f.fit, z = W / f.w, U = F.esp ? espejo(f.U) : f.U, h = medio(U, 'cad'), hx = (F.esp ? -h[0] : h[0]) * z, hy = h[1] * z, J = huesos(o.P), cen = por(mas(J.i.cad, J.d.cad), .5), cam = camara(F.az, F.el, cen, 0, 0, F.s * z);
    x.clearRect(0, 0, W, H); x.save(); x.globalAlpha = .55; x.translate(hx, hy); if (F.esp) x.scale(-1, 1); aLienzo(x, figura(o.P, cam, { obi: obiEtapa(), act: [] })); x.restore();
  };
  let act = null; const mueve = (ev) => { const r = svg.getBoundingClientRect(); (f.mov ??= new Set()).add(act.dataset.l + act.dataset.p); f.U[act.dataset.l][act.dataset.p] = [entre((ev.clientX - r.left) / r.width, 0, 1) * f.w, entre((ev.clientY - r.top) / r.height, 0, 1) * f.h]; dibuja(); };
  svg.addEventListener('pointerdown', (ev) => { const g = ev.target.closest('g'); if (!g) return; act = g; ev.preventDefault(); try { svg.setPointerCapture(ev.pointerId); } catch (x) { /* sin captura sigue funcionando */ } });
  svg.addEventListener('pointermove', (ev) => { if (act) mueve(ev); }); for (const n of ['pointerup', 'pointercancel']) svg.addEventListener(n, () => { act = null; }); svg.addEventListener('touchmove', (ev) => { if (act) ev.preventDefault(); }, { passive: false });
  f.dibuja = dibuja; dibuja();
}
async function ponFoto(im, w, h, u, extra = {}) { // detecta el cuerpo y pasa a la corrección
  const f = foto, dime = (t) => { f.msg = t; const e = $('#fe'); if (e) e.textContent = t; }; dime('Buscando tus articulaciones. La primera vez descarga unos 20 MB…');
  let U = null, msg = ''; try { const det = await cargaPose(); U = detecta(det, im, w, h); if (!U) msg = 'No encuentro un cuerpo entero. Arrastra los puntos a tus articulaciones o prueba con otra foto.'; } catch (e) { msg = 'Aquí no puedo colocar los puntos solos. Arrástralos a tus articulaciones: funciona igual.'; }
  if (foto !== f) return; if (U) { // si se ve pequeño, recorta alrededor de la persona para poder corregir los puntos con el dedo
    const X = ['i', 'd'].flatMap((l) => Object.values(U[l])), x0 = Math.min(...X.map((p) => p[0])), x1 = Math.max(...X.map((p) => p[0])), y0 = Math.min(...X.map((p) => p[1])), y1 = Math.max(...X.map((p) => p[1])), z = Math.max(x1 - x0, (y1 - y0) * .8), W = Math.min(w, z * 1.6), H = Math.min(h, (y1 - y0) * 1.5);
    if (W * H < w * h * .5) { const x = entre((x0 + x1) / 2 - W / 2, 0, w - W), y = entre((y0 + y1) / 2 - H * .56, 0, h - H), e = Math.min(2, 1000 / W), c = document.createElement('canvas'); c.width = Math.round(W * e); c.height = Math.round(H * e); c.getContext('2d').drawImage(im, x, y, W, H, 0, 0, c.width, c.height); const b = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', .9)); if (foto !== f) return; URL.revokeObjectURL(u); u = URL.createObjectURL(b); for (const l of ['i', 'd']) for (const k in U[l]) U[l][k] = [(U[l][k][0] - x) * e, (U[l][k][1] - y) * e]; w = c.width; h = c.height; }
  }
  if (f.u && f.u !== u) URL.revokeObjectURL(f.u); Object.assign(f, { u, w, h, esp: 0, msg, ...extra }); f.U = U || aMano(f); f.auto = !!U; f.mov = null; if (ruta === 'foto') { render(); $('#fo')?.scrollIntoView({ block: 'start', behavior: quieta() ? 'auto' : 'smooth' }); }
}
const recorte = (c, U) => { // miniatura cuadrada alrededor de la persona
  let z = Math.min(c.width, c.height), x = (c.width - z) / 2, y = (c.height - z) / 2; if (U) { const X = ['i', 'd'].flatMap((l) => Object.values(U[l])), x0 = Math.min(...X.map((p) => p[0])), x1 = Math.max(...X.map((p) => p[0])), y0 = Math.min(...X.map((p) => p[1])), y1 = Math.max(...X.map((p) => p[1])); z = Math.min(z, 1.45 * Math.max(x1 - x0, y1 - y0)); x = entre((x0 + x1) / 2 - z / 2, 0, c.width - z); y = entre((y0 + y1) / 2 - z * .54, 0, c.height - z); }
  const o = reusa('min', 220, 220); o.getContext('2d').drawImage(c, x, y, z, z, 0, 0, 220, 220); return o.toDataURL('image/jpeg', .7);
};
const desbloquea = async (v) => { if (v.readyState < 2 || !v.played.length) try { await v.play(); v.pause(); } catch (e) { /* algunos navegadores no lo necesitan */ } }; // el iPhone no lee fotogramas hasta que el vídeo arranca una vez
const salta = (v, t) => new Promise((ok) => { let z = 0; const y = () => { if (z) return; z = 1; v.removeEventListener('seeked', y); ok(); }; v.addEventListener('seeked', y); v.currentTime = t; setTimeout(y, 1500); });
const captura = async (v) => { const c = aLienzoDe(v, v.videoWidth, v.videoHeight, 1600); return new Promise((ok) => c.toBlob((b) => ok({ c, u: URL.createObjectURL(b) }), 'image/jpeg', .9)); };
/* vídeo entero: mira tres fotogramas por segundo y reparte los pasos en orden, con la cámara quieta.
   Primero busca el ángulo de la cámara; después afina contando con el ritmo del kata y con que cada postura se aguanta un instante. */
function alinea(P, F) { // P = objetivos con su duración, F = [{ t, U }], con U o null; devuelve para cada paso su fotograma
  const J = P.map((o) => puntos3(o.P)), fr = F.map((f) => (f.U ? [vecs(f.U), vecs(espejo(f.U))] : null)), n = P.length, m = F.length, L = [];
  const quieto = F.map((f, j) => { const a = F[j - 1]?.U, c = F[j + 1]?.U, U = f.U; if (!U) return 1; const Y = ['i', 'd'].flatMap((l) => Object.values(U[l]).map((p) => p[1])), h = Math.max(...Y) - Math.min(...Y) || 1, d = (A) => { if (!A) return .5; let s = 0; for (const l of ['i', 'd']) for (const k of ['mun', 'rod', 'tob', 'hom']) s += d2(A[l][k], U[l][k]); return Math.min(1, s / 8 / h / .06); }; return (d(a) + d(c)) / 2; });
  const tosco = (u, m) => { let a = 0, b = 0, c = 0; for (let i = 0; i < u.length; i++) { const w = u[i][2]; a += w * (u[i][0] * m[i][0] + u[i][1] * m[i][1]); b += w * (m[i][0] * m[i][0] + m[i][1] * m[i][1]); c += w * (u[i][0] * u[i][0] + u[i][1] * u[i][1]); } return a > 0 ? 1 - a * a / (b * c) : 1; };
  const costes = (az, k, f1) => { const MV = J.map((j) => vecs(proyecta(j, az, 5))); return P.map((_, i) => Float64Array.from(F, (f, j) => (fr[j] ? f1(fr[j][k], MV[i]) : .55) + .12 * quieto[j])); };
  const atras = (B, j) => { const C = []; for (let i = n - 1; i >= 0; i--) { C[i] = j; j = B[i][j]; } return C; };
  const prueba = (az, k, f1) => {
    const K = costes(az, k, f1), B = []; let D = null; for (let i = 0; i < n; i++) { const d = new Float64Array(m).fill(1e9), b = new Int16Array(m).fill(-1); let mn = i ? 1e9 : 0, mi = -1; for (let j = i; j < m; j++) { if (i && D[j - 1] < mn) { mn = D[j - 1]; mi = j - 1; } d[j] = mn + K[i][j]; b[j] = mi; } D = d; B.push(b); }
    let j = n - 1; for (let x = n; x < m; x++) if (D[x] < D[j]) j = x; return { tot: D[j] + (k ? n * .01 : 0), az, esp: k, K, C: atras(B, j) };
  };
  for (let az = 0; az < 360; az += 10) for (const k of [0, 1]) L.push(prueba(az, k, tosco));
  const fino = L.sort((a, b) => a.tot - b.tot).slice(0, 8).map((c) => prueba(c.az, c.esp, (u, m) => cruza(u, m).e));
  const esp = P.map((o, i) => (i ? o.dur + (o.s.rap ? .3 : .7) : 0)), suma0 = esp.reduce((a, b) => a + b, 0); let best = null;
  for (const c of fino.sort((a, b) => a.tot - b.tot).slice(0, 3)) {
    const r = entre((F[c.C[n - 1]].t - F[c.C[0]].t) / suma0, .35, 4), B = [new Int16Array(m).fill(-1)]; let D = Float64Array.from(c.K[0]);
    for (let i = 1; i < n; i++) { const d = new Float64Array(m).fill(1e9), b = new Int16Array(m).fill(-1); for (let j = i; j < m; j++) for (let z = i - 1; z < j; z++) { if (D[z] >= d[j]) continue; const q = Math.log((F[j].t - F[z].t) / (r * esp[i])) / .9, v = D[z] + .3 * Math.min(1, q * q); if (v < d[j]) { d[j] = v; b[j] = z; } } for (let j = 0; j < m; j++) d[j] += c.K[i][j]; D = d; B.push(b); }
    let j = n - 1; for (let x = n; x < m; x++) if (D[x] < D[j]) j = x; if (!best || D[j] < best.tot) best = { tot: D[j], az: c.az, esp: c.esp, C: atras(B, j) };
  }
  return best;
}
async function todoVideo() {
  const f = foto, v = $('#fv'), k = objetivo(f.id).k, dime = (t) => { f.msg = t; const e = $('#fe'); if (e) e.textContent = t; }; if (!v?.duration) return; dime('Preparando. La primera vez descarga unos 20 MB…');
  try {
    await desbloquea(v); despierta(true); const det = await cargaPose(), P = pasosDe(k).filter((x) => x.s.c !== 'F').map((x) => ({ P: x.fin, s: x.s, c: x.s.c, dur: x.dur })), m = entre(Math.round(v.duration * 3), P.length + 6, 270), F = [];
    for (let i = 0; i < m; i++) { const t = (i + .5) / m * v.duration; await salta(v, t); if (foto !== f || !v.isConnected) return; const c = aLienzoDe(v, v.videoWidth, v.videoHeight, 1280, 'vid'), U = detecta(det, c, c.width, c.height, F[i - 1]?.U || F[i - 2]?.U); F.push({ t, U, c: recorte(c, U || F[i - 1]?.U) }); if (i % 3 === 0) dime(`Mirando el vídeo: ${Math.round(i / m * 100)} %. No cierres esta pantalla.`); }
    if (F.filter((x) => x.U).length < P.length) { dime('Casi no te veo en el vídeo. Prueba con más luz, el móvil apoyado y el cuerpo entero siempre dentro.'); return; }
    const A = alinea(P, F); f.tira = P.map((o, i) => { const x = F[A.C[i]]; if (!x.U) return { c: o.c, t: x.t, ok: null, img: x.c }; const F1 = ajusta(x.U, o.P), R = compara(F1.esp ? espejo(x.U) : x.U, F1, o); return { c: o.c, t: x.t, ok: R.filter((r) => r.ok).length, de: R.length, img: x.c }; });
    dime(''); if (ruta === 'foto') render();
  } catch (e) { dime('No he podido leer el vídeo entero aquí. Usa la barra para elegir un momento.'); }
}
