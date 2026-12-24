/* ================= PIEZAS COMUNES ================= */
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const entre = (x, a, b) => Math.max(a, Math.min(b, x)), cap = (t) => t.charAt(0).toUpperCase() + t.slice(1), copiaDe = (x) => JSON.parse(JSON.stringify(x));
const plural = (n, a, b) => n + ' ' + (n === 1 ? a : b), lista = (l) => (l.length > 1 ? l.slice(0, -1).join(', ') + ' y ' + l[l.length - 1] : l[0] || '');
const btn = (a, t, c = '', x = '', m = '') => `<button class="b ${c}" data-a="${a}" data-x="${esc(x)}"${m ? ' ' + m : ''}>${t}</button>`;
const enlace = (h, t, c = '') => `<a class="${c}" href="${h}" target="_blank" rel="noopener noreferrer">${t}</a>`;
const busca = (t) => 'https://www.youtube.com/results?search_query=' + encodeURIComponent('Shito-ryu ' + t), yt = (id) => 'https://www.youtube.com/watch?v=' + id;
const quieta = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const NIV = ['No me sale', 'A medias', 'Me sale', 'Fijo'];
const estado = (id) => { const x = S.dom[id]; return `<span class="es"><i style="--n:${x ? [12, 45, 75, 100][x.n] : 0}%"></i>${x ? NIV[x.n] : 'Sin ver'}</span>`; };
const obi = (i) => `<span class="obi" style="background:${CINT[i][1]}"></span>`;
const barra = (t, n) => `<div class="barra"><span>${t}</span><i style="--n:${n}%"></i><b>${n} %</b></div>`;

const junta = (z) => z.querySelectorAll('h1,h2,h3').forEach((h) => { if (/\S-\S/.test(h.textContent) && !h.querySelector('*')) h.innerHTML = h.innerHTML.replace(/[^\s:(]+-[^\s,:)]+/g, '<span class="nb">$&</span>'); }); // que oi-zuki no se parta en dos líneas
let tAv; const aviso = (t) => { const a = $('#aviso'); a.textContent = t; a.hidden = false; clearTimeout(tAv); tAv = setTimeout(() => { a.hidden = true; }, 3400); };
// que la pantalla no se apague mientras practicas, si el navegador lo permite
let luz = null; const despierta = async (si) => { try { if (si && !luz) { luz = await navigator.wakeLock.request('screen'); luz.addEventListener('release', () => { luz = null; }); } else if (!si && luz) await luz.release(); } catch (e) { luz = null; } };

/* ---------- reloj, cuenta y voz ---------- */
let iv = 0, ac = null, alParar = null;
const pip = (f = 880, d = .15) => { if (S.cfg.voz === 'nada') return; try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.setValueAtTime(.25, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + d); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + d); } catch (e) { /* sin sonido */ } };
const vozDe = (l) => { try { return speechSynthesis.getVoices().find((x) => x.lang.toLowerCase().startsWith(l)); } catch (e) { return null; } };
function dice(t, l = 'ja', r = 1.2) { const v = S.cfg.voz === 'voz' && vozDe(l); if (!v) return false; const u = new SpeechSynthesisUtterance(t); u.voice = v; u.lang = v.lang; u.rate = r; speechSynthesis.cancel(); speechSynthesis.speak(u); return true; }
const calla = () => { try { speechSynthesis.cancel(); } catch (e) { /* sin voz */ } };
const kan = (n) => (n > 10 ? (n >= 20 ? KAN[Math.floor(n / 10) - 1] : '') + KAN[9] + (n % 10 ? KAN[n % 10 - 1] : '') : KAN[n - 1]);
const di = (n) => { if (!dice(kan(n))) pip(n % 10 ? 700 : 1100, .1); };
function para() { clearInterval(iv); clearTimeout(iv); iv = 0; const f = alParar; alParar = null; $('#reloj').hidden = true; $('#aire')?.classList.remove('va'); calla(); f?.(); }
const marca = (n, t) => { $('#reloj').hidden = false; $('#rt').textContent = n; $('#rl').textContent = t; };
const mmss = (s) => (s > 99 ? Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') : s);
function crono(seg, t, fin) { // hacia atrás; fin es un texto o lo que hay que hacer después
  para(); const h = Date.now() + seg * 1e3; pip(660);
  const p = () => { const r = Math.max(0, Math.ceil((h - Date.now()) / 1e3)); if (r) return marca(mmss(r), t); para(); pip(990, .7); if (typeof fin === 'function') fin(); else aviso(fin || 'Tiempo'); };
  iv = setInterval(p, 250); p();
}
function cadena(L, fin) { // varios cronos seguidos: [[segundos, texto], …]
  let i = 0; const sigue = () => { if (i >= L.length) return fin ? fin() : aviso('Hecho'); const [s, t] = L[i++]; dice(t, 'es', 1) || 0; crono(s, t + ' · ' + i + ' de ' + L.length, sigue); }; sigue();
}
function sube2(max, t, hecho) { // hacia delante: al parar apunta los segundos
  para(); const h = Date.now(), van = () => Math.min(max, Math.floor((Date.now() - h) / 1e3)); pip(660); alParar = () => hecho(van());
  const p = () => { marca(mmss(van()), t); if (van() >= max) { para(); pip(990, .7); aviso('Tope: ' + max + ' segundos'); } }; iv = setInterval(p, 250); p();
}
function cuenta(n, t) {
  para(); let i = 0; marca('…', 'Yoi, prepárate'); if (!dice('ようい')) pip(700, .1);
  const p = () => { if (i >= n) { para(); pip(990, .5); aviso('Yame. ' + n + ' hechas'); return; } marca(i + 1, NUM[i % 10] + (t ? ', ' + t : '')); di(i + 1); i++; iv = setTimeout(p, S.cfg.ritmo); };
  iv = setTimeout(p, 2500);
}

/* ================= EL MUÑECO EN PANTALLA ================= */
const VISTA = { atras: ['Detrás', 180, 10], frente: ['Frente', 0, 10], lado: ['Lado', 90, 8], arriba: ['Arriba', 180, 76], sigue: ['Sigue', 180, 16] };
const color = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const PELOS = { moreno: ['Moreno', '#3b2b28'], castano: ['Castaño', '#7d5232'], rubio: ['Rubio', '#d9ab58'], canoso: ['Canoso', '#c9c6c4'] };
const ponPinta = () => { PINTA.pelo = PELOS[S.cfg.pelo][1]; PINTA.mono = S.cfg.mono; };
const obiEtapa = () => CINT[S.p ? S.p.cint : 0][1];
const activos = (s) => (s.t === 'yoi' || !s.tl || SINLADO.has(s.t) ? (SINLADO.has(s.t) && !['yoi', 'rei', 'chudan', 'bassai', 'naify', 'kamae'].includes(s.t) ? ['bi', 'bd'] : []) : ['b' + s.tl]).concat(s.k ? ['p' + s.kl] : []);
const corto = (d) => ((d + 540) % 360) - 180;
let jugada = null; // la escena que está en pantalla

function lienzo(cv) { // tamaño real en píxeles
  const r = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1), W = Math.max(1, r.width), H = Math.max(1, r.height);
  if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); }
  const x = cv.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); return { x, W, H };
}
function suelo(x, cam, c, raya) { // tatami: cuadros de un metro que se apagan a lo lejos
  const X = Math.round(c[0]), Y = Math.round(c[1]), N = 4; x.lineWidth = 1.5; x.strokeStyle = raya;
  for (let i = -N; i <= N; i++) for (let j = -N; j < N; j++) for (const [a, b] of [[[X + i, Y + j, 0], [X + i, Y + j + 1, 0]], [[X + j, Y + i, 0], [X + j + 1, Y + i, 0]]]) {
    const m = Math.hypot((a[0] + b[0]) / 2 - c[0], (a[1] + b[1]) / 2 - c[1]); if (m > 3.6) continue;
    const p = cam.pr(a), q = cam.pr(b); if (p[3] < 0 || q[3] < 0 || p[2] > 6.6 || q[2] > 6.6) continue; x.globalAlpha = Math.max(0, 1 - m / 3.6); x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(q[0], q[1]); x.stroke();
  }
  x.globalAlpha = 1;
}
function camino(x, cam, R, hasta, col) { // embusen en el suelo
  const P = [R.ini, ...R.map((r) => r.fin)].map((p) => cam.pr([p.pe[0], p.pe[1], 0])); x.strokeStyle = col; x.lineWidth = 5; x.lineJoin = x.lineCap = 'round'; x.globalAlpha = .32; x.beginPath(); P.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.stroke();
  x.globalAlpha = 1; x.fillStyle = col; P.forEach((p, i) => { x.globalAlpha = i === hasta ? .9 : .4; x.beginPath(); x.arc(p[0], p[1], i === hasta ? 6 : 3.5, 0, 7); x.fill(); }); x.globalAlpha = 1;
}
function planito(x, R, n, x0, y0, L, tinta, rojo, fondo) { // plano pequeño del recorrido: el frente, arriba
  const P = [R.ini, ...R.map((r) => r.fin)].map((p) => [p.pe[0], p.pe[1]]), a = [0, 1].map((k) => Math.min(...P.map((p) => p[k]))), b = [0, 1].map((k) => Math.max(...P.map((p) => p[k]))), e = (L - 30) / Math.max(1.6, b[0] - a[0], b[1] - a[1]), c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], T = (p) => [x0 + L / 2 + (p[0] - c[0]) * e, y0 + L / 2 - (p[1] - c[1]) * e];
  x.globalAlpha = .82; x.fillStyle = fondo; x.beginPath(); x.roundRect ? x.roundRect(x0, y0, L, L, 10) : x.rect(x0, y0, L, L); x.fill(); x.globalAlpha = 1; x.strokeStyle = tinta; x.lineWidth = 2; x.lineJoin = 'round'; x.beginPath(); P.forEach((p, i) => { const q = T(p); i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]); }); x.stroke();
  const f = n < 0 ? R.ini : R[n].fin, g = n < 0 ? 0 : R[n].s.g, q = T([f.pe[0], f.pe[1]]), v = fw(g), w = rt(g); x.fillStyle = rojo; x.beginPath(); x.moveTo(q[0] + v[0] * 12, q[1] - v[1] * 12); x.lineTo(q[0] - v[0] * 5 + w[0] * 7, q[1] + v[1] * 5 - w[1] * 7); x.lineTo(q[0] - v[0] * 5 - w[0] * 7, q[1] + v[1] * 5 + w[1] * 7); x.fill();
}
/* R = pasos compilados. op: R2 = compañero, i = paso inicial (-1 es la posición de preparado), desde/hasta = tramo, vista, mapa, rojo = portada, cambia(E) al llegar a otro paso */
function escena(cv, R, op = {}) {
  const E = { R, i: op.i ?? -1, t: 99, va: 0, seguido: 0, vel: 1, vista: op.vista || 'atras', az: 180, el: 10, a: op.desde ?? 0, b: op.hasta ?? R.length - 1, raf: 0, ts: 0, cen: null, esp: 0, oculto: 0, mk: 0, zo: 0 };
  const pose = (Q, i, t) => (i < 0 ? Q.ini : enTiempo(Q[i], t)), dur = () => (E.i < 0 ? 0 : Math.max(R[E.i].dur, op.R2 && op.R2[E.i] ? op.R2[E.i].dur : 0));
  const mir = () => (op.cam ? op.cam(E.i) : null), centro = (f, g) => { const c = mir(); return [(f.pe[0] + g.pe[0]) / 2 + (c ? c[2] : 0), (f.pe[1] + g.pe[1]) / 2 + (c ? c[3] : 0)]; };
  const meta = () => { if (op.cam && E.vista === 'fase') return mir(); const v = VISTA[E.vista]; return v ? [E.vista === 'sigue' ? 180 + (op.desfase || 0) + (E.i < 0 ? 0 : R[E.i].s.g) : v[1], v[2]] : null; };
  const C = op.rojo ? { piso: '#c9302c', raya: '#dd6a60', tinta: '#fff', rojo: '#fff', hi: '#8f1a17', hd: '#8f1a17' } : { piso: color('--piso'), raya: color('--raya'), tinta: color('--ink'), rojo: color('--rojot'), hi: '#6c7aa0', hd: '#b3231f', bg: color('--bg') };
  E.dib = () => {
    const { x, W, H } = lienzo(cv), f = pose(R, E.i, E.t), f2 = op.R2 ? pose(op.R2, E.i, E.t) : null;
    E.cen ??= centro(f, f2 || f); E.zo ||= mir()?.[4] || 1; const S0 = (f2 ? Math.min(H * .43, W * .36) : Math.min(H * .47, W * .62)) * E.zo, alto = E.el > 45, cam = camara(E.az, E.el, [E.cen[0], E.cen[1], alto ? .45 : op.rojo ? .86 : .8], W, H, S0 * (alto ? .8 : 1));
    x.fillStyle = C.piso; x.fillRect(0, 0, W, H); suelo(x, cam, E.cen, C.raya); if (op.camino && alto) camino(x, cam, R, E.i + 1, C.rojo);
    const s = E.i < 0 ? null : R[E.i].s, pies = (q, u) => ['i', 'd'].filter((l) => enSuelo(q.f[l])).forEach((l) => { const h = huella(q.f[l], cam, l === 'i' ? C.hi : C.hd, 'none'); x.globalAlpha = u; aLienzo(x, [h]); x.globalAlpha = 1; });
    if (s && !op.rojo) { const p = R[E.i].fin; if (op.flecha?.(E) ?? 1) aLienzo(x, [flecha(cam, [p.pe[0], p.pe[1], 0], s.g, .98, C.raya, .06)]); pies(p, .38); }
    const letras = () => { if (op.rojo || E.t < dur() || (op.letras && !op.letras(E))) return; for (const l of ['i', 'd']) { const q = f.f[l]; if (!enSuelo(q)) continue; if (op.letras) { const p = cam.pr(mas([q[0], q[1], 0], por(fw(q[3]), .05))); x.fillStyle = '#fff'; x.font = '900 15px ' + color('--t'); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(l === 'i' ? 'I' : 'D', p[0], p[1]); continue; } const p = cam.pr(mas([q[0], q[1], 0], por(fw(alto ? q[3] : f.by), alto ? -.26 : -.2))), o = cam.pr([q[0], q[1], 0]), dx = p[0] - o[0], X = p[0] + (alto ? 0 : dx < -4 ? -10 : dx > 4 ? 10 : 0), Y = p[1] + (alto ? 0 : 13); x.fillStyle = l === 'i' ? '#3d5a9e' : '#b3231f'; x.beginPath(); x.arc(X, Y, 10, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = '900 13px ' + color('--t'); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(l === 'i' ? 'I' : 'D', X, Y + .5); } };
    const act = s && E.i >= 0 && !op.rojo && !op.nada ? s.act || activos(s) : [], L = figura(f, cam, { obi: op.obi || obiEtapa(), act });
    if (f2) L.push(...figura(f2, cam, { obi: '#1b1b1f', gi: '#d9dde6', gis: '#c3c9d6', mono: 0, pelo: '#5a4334' })), L.sort((p, q) => p.z - q.z);
    const al = op.alfa ? op.alfa(E) : 1; E.al = E.al === undefined || quieta() ? al : E.al + (al - E.al) * .22;
    if (E.al < .99) { const o = (E.velo ||= document.createElement('canvas')); o.width = cv.width; o.height = cv.height; const y = o.getContext('2d'), d = cv.width / W; y.setTransform(d, 0, 0, d, 0, 0); aLienzo(y, L); if (s) pies(f, 1); pies(f, 1); x.globalAlpha = E.al; x.drawImage(o, 0, 0, W, H); x.globalAlpha = 1; } else aLienzo(x, L);
    if (E.al < .5) pies(f, 1); letras(); op.encima?.(x, cam, f, W, H, E);
    if (op.mapa) planito(x, R, E.i, W - 104, 10, 94, C.tinta, C.rojo, C.bg);
  };
  const paso = (ts) => {
    E.raf = 0; if (!cv.isConnected) return; const dt = Math.min(.05, Math.max(0, (ts - E.ts) / 1e3)); E.ts = ts; let vivo = false;
    if (E.va) { vivo = true; E.t += dt * E.vel; if (E.t >= dur()) { if (!E.fin1) { E.fin1 = 1; op.llega?.(E); E.esp = E.seguido ? espera() : 0; } if (!E.seguido) E.va = 0; else { E.esp -= dt; if (E.esp <= 0) E.i < E.b ? E.ve(E.i + 1, 1) : (E.va = E.seguido = 0, op.acaba?.(E)); } } }
    const m = meta(), k = quieta() ? 1 : 1 - Math.exp(-dt * 6);
    if (m) { const da = corto(m[0] - E.az), de = m[1] - E.el; if (Math.abs(da) > .3 || Math.abs(de) > .3) { E.az += da * k; E.el += de * k; vivo = true; } else { E.az = m[0]; E.el = m[1]; } }
    if (op.gira) { E.az += dt * op.gira; vivo = true; }
    if (op.encima && E.mk < 1 && E.t >= dur()) { E.mk = Math.min(1, E.mk + dt / .75); vivo = true; } if (op.alfa && Math.abs(op.alfa(E) - E.al) > .01) vivo = true;
    const z = mir()?.[4] || 1; if (Math.abs(z - E.zo) > .002) { E.zo += (z - E.zo) * k; vivo = true; }
    const f = pose(R, E.i, E.t), g = op.R2 ? pose(op.R2, E.i, E.t) : f, c = centro(f, g); E.cen ??= c; const dx = c[0] - E.cen[0], dy = c[1] - E.cen[1]; if (Math.hypot(dx, dy) > .004) { E.cen = [E.cen[0] + dx * k, E.cen[1] + dy * k]; vivo = true; }
    E.dib(); if (vivo) E.raf = requestAnimationFrame(paso);
  };
  const espera = () => { if (op.lee) return op.lee(E.i); const s = R[E.i].s, n = R[E.i + 1]?.s; return (n?.rap ? .12 : s.kiai ? 1.1 : s.len ? .5 : .75) / Math.max(.55, E.vel) * (op.pausa || 1); };
  E.echa = () => { if (!E.raf) { E.ts = performance.now(); E.raf = requestAnimationFrame(paso); } };
  E.ve = (i, anima) => { E.i = entre(i, E.a - 1, E.b); E.fin1 = 0; if (op.cam) { E.vista = 'fase'; E.mk = quieta() || !anima ? 1 : 0; } E.t = anima && E.i >= 0 ? 0 : 99; E.va = anima && E.i >= 0 ? 1 : 0; if (quieta() && anima && !E.seguido) { E.t = 99; } op.cambia?.(E); E.echa(); };
  E.sigue = () => { E.seguido = 1; E.ve(E.i >= E.b ? E.a : E.i + 1, 1); };
  E.para = () => { E.va = E.seguido = 0; E.t = 99; E.echa(); };
  E.mira = (v) => { E.vista = v; E.echa(); };
  const m0 = meta(); if (m0) [E.az, E.el] = m0; if (op.az !== undefined) { E.az = op.az; E.el = op.el ?? 10; E.vista = ''; }
  let ax = null; cv.addEventListener('pointerdown', (e) => { if (op.fijo) return; ax = [e.clientX, e.clientY, E.az, E.el]; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* sigue sin captura */ } });
  cv.addEventListener('pointermove', (e) => { if (!ax) return; if (Math.abs(e.clientX - ax[0]) + Math.abs(e.clientY - ax[1]) < 5 && E.vista) return; if (E.vista) { E.vista = ''; op.suelta?.(E); } E.az = ax[2] - (e.clientX - ax[0]) * .55; E.el = entre(ax[3] + (e.clientY - ax[1]) * .3, -4, 84); E.echa(); });
  for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { ax = null; });
  E.obs = 'ResizeObserver' in window ? new ResizeObserver(() => E.dib()) : null; E.obs?.observe(cv); E.dib(); return E;
}
// un dibujo suelto de una postura
function estampa(cv, P, az, op = {}) {
  const { x, W, H } = op.x ? op : lienzo(cv), S0 = Math.min(H * .47, W * .52) * (op.zoom || 1), cam = camara(az, op.el ?? 12, [P.pe[0], P.pe[1], .82], W, H, S0), L = [];
  if (op.piso) { x.fillStyle = op.piso; x.fillRect(0, 0, W, H); }
  if (op.g !== undefined) L.push(flecha(cam, [P.pe[0], P.pe[1], 0], op.g, .95, op.raya || color('--raya'), .06));
  for (const l of ['i', 'd']) if (enSuelo(P.f[l])) L.push(huella(P.f[l], cam, l === 'i' ? '#a9b4d2' : '#e3a29b', 'none'));
  aLienzo(x, [...L, ...figura(P, cam, { obi: op.obi || '#1b1b1f', act: op.act || [] })]); return cam;
}
