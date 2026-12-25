/* ================= NAVEGAR ================= */
const TABS = [['hoy', 'Hoy'], ['camino', 'Camino'], ['katas', 'Katas'], ['examen', 'Examen'], ['mas', 'Más']], RAIZ = TABS.map((t) => t[0]);
const PAD = { listo: 'hoy', cero: 'camino', tec: 'katas', grupo: 'katas', combi: 'katas', kata: 'katas', otro: 'katas', adapta: 'katas', dan: 'examen', sim: 'examen' }, SUELTAS = ['mas', 'foto', 'tecnicas', 'combis', 'kumis', 'voc', 'progreso', 'pruebas', 'calma', 'porque', 'ajustes', 'cero', 'dan', 'legal'];
cambiaPaso = (id, s) => { const v = S.vari[id]?.[s.c]; return v ? { ...s, st: v.st, t: v.t, tl: v.tl, kiai: v.kiai || undefined } : s; };
function suelta() { if (jugada) { jugada.obs?.disconnect(); cancelAnimationFrame(jugada.raf); jugada = null; } }
function render(arriba) {
  ponPinta(); if (!S.p && !['alta', 'legal'].includes(ruta)) { ruta = 'alta'; q = 0; } if (ruta === 'ses' && !S.sal) ruta = 'hoy'; suelta();
  const c = CINT[ruta === 'alta' || !S.p ? Q?.cint ?? 0 : S.p.cint], R = document.documentElement.style; R.setProperty('--obi', c[1]); R.setProperty('--obit', c[2]);
  const v = $('#v'); v.classList.toggle('ancho', ['kata', 'tec', 'combi', 'kumi'].includes(ruta)); v.innerHTML = V[ruta]();
  const n = $('#nav'), t = pila.map((x) => x[0]).concat(ruta).filter((x) => RAIZ.includes(x)).pop() || PAD[ruta] || 'mas'; n.hidden = ruta === 'alta' || ruta === 'sim' || !S.p;
  n.firstElementChild.innerHTML = TABS.map((x) => `<button data-a="tab" data-x="${x[0]}" ${x[0] === (ruta === 'ses' ? 'hoy' : t) ? 'aria-current="page"' : ''}>${x[1]}</button>`).join('');
  const c0 = v.firstElementChild, h1 = v.querySelector('h1'); if (c0?.classList.contains('cab') && h1) c0.append(h1); junta(v); M[ruta]?.(); if (arriba) { $('#aviso').hidden = true; scrollTo(0, 0); $('#v h1')?.focus({ preventScroll: true }); anota(); } despierta(['ses', 'calma', 'kata', 'sim'].includes(ruta));
}
const limpiaRuta = () => { para(); if (vk) vk.val = vk.base = null; };
function ir(r, a = null, sin) {
  limpiaRuta(); if (RAIZ.includes(r)) pila = []; else if (!sin && ruta !== 'alta' && ruta !== 'listo') pila.push([ruta, arg, scrollY]); if (pila.length > 30) pila.shift(); ruta = r; arg = a;
  if (!WEB) try { history[RAIZ.includes(r) || SUELTAS.includes(r) ? 'pushState' : 'replaceState'](null, '', '#' + (RAIZ.includes(r) || SUELTAS.includes(r) ? r : '')); } catch (e) { /* sin historial */ } render(true);
}
function vuelve() { limpiaRuta(); const x = pila.pop(); if (ruta === 'arma') cb = null; if (!x) return ir(RAIZ.includes(PAD[ruta]) ? PAD[ruta] : 'mas'); ruta = x[0]; arg = x[1]; render(true); scrollTo(0, x[2] || 0); }

/* ================= ACCIONES ================= */
const presiona = (b) => b.parentNode.querySelectorAll('button').forEach((o) => o.setAttribute('aria-pressed', o === b));
const paso = (d) => { q = entre(q + d, 0, PREG.length - 1); render(true); };
const nuevaTanda = (id, L) => { tarj = { id, L: L || TEO.map((x, i) => [Math.random(), i]).filter(([, i]) => TEO[i][0] <= S.p.etapa).sort((a, b) => a[0] - b[0]).slice(0, 6).map((x) => x[1]), i: 0, ve: 0, ok: 0 }; };
function ponBloque() { // prepara el bloque en el que está la sesión
  const s = S.sal, b = s.B[s.i]; vk = { vel: b.modo === 'lento' ? 1 : 0, i: null, val: s.r[s.i] ?? null, base: null }; if (b.t === 'tramo') { const [, k, i] = b.id.split(':'); vk.i = tramo(k, +i)[0] - 2; vk.k = k; } if (b.t === 'kata') { vk.i = -1; vk.k = b.id.slice(2); } if (b.t === 'teo') { const u = b.id.split(':'); nuevaTanda(b.id, teoDe(+u[1]).slice(+u[2], +u[2] + LOTE)); }
}
const bloque = (d) => { const s = S.sal; para(); s.i = entre(s.i + d, 0, s.B.length - 1); ponBloque(); save(); ruta = 'ses'; render(true); };
const bajadas = window.claude?.use ? window.claude.use('downloads').catch(() => null) : null;
async function guardaArchivo(nombre, datos) { // descarga si la app puede
  if (!window.claude) {
    if (IOS) try { const f = new File([datos], nombre, { type: datos.type }); if (navigator.canShare?.({ files: [f] })) return void await navigator.share({ files: [f] }); } catch (e) { if (e.name === 'AbortError') return; } // en iPhone se guarda desde el menú de compartir
    const a = document.createElement('a'), u = URL.createObjectURL(datos); a.href = u; a.download = nombre; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 6e4); return aviso('Guardado');
  }
  const d = await bajadas; if (!d) return aviso('Aquí no puedo guardar archivos. Haz una captura de pantalla');
  try { await d.save({ filename: nombre, data: datos }); aviso('Guardado'); } catch (e) { aviso(e?.code === 'declined' ? 'No se ha guardado' : e?.code === 'rate_limited' ? 'Espera un momento y vuelve a probar' : 'Abre la app en un navegador para guardarlo'); }
}
async function laminaPNG(k) { // la lámina entera en una imagen
  const L = celdas(k), C = 6, W = 260, H = 340, A = 110, F = Math.ceil(L.length / C), c = document.createElement('canvas'); c.width = C * W; c.height = A + F * H + 50; const x = c.getContext('2d'), t = color('--t'), d = color('--d'); try { await document.fonts.ready; } catch (e) { /* tipografía del sistema */ }
  x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#c9302c'; x.fillRect(0, 0, c.width, A - 14); x.fillStyle = '#fff'; x.font = '400 44px ' + d; x.textBaseline = 'middle'; x.fillText(nk(k), 24, (A - 14) / 2); x.font = '700 24px ' + t; x.textAlign = 'right'; x.fillText(`${pasosDe(k).length - 1} pasos · ${MARCA}`, c.width - 24, (A - 14) / 2);
  L.forEach((q, n) => { const X = (n % C) * W, Y = A + Math.floor(n / C) * H; x.save(); x.translate(X + 5, Y); x.beginPath(); x.rect(0, 0, W - 10, H - 74); x.clip(); estampa(null, q.P, azLam(q), { x, W: W - 10, H: H - 74, g: q.g, act: q.act, piso: '#f1e8da', raya: '#d6c4a8', obi: obiEtapa() }); x.restore(); x.textAlign = 'left'; x.fillStyle = '#211517'; x.font = '400 24px ' + d; x.fillText(q.n, X + 12, Y + 22); x.font = '700 17px ' + t; x.fillText(q.t, X + 10, Y + H - 56, W - 20); x.font = '500 15px ' + t; x.fillStyle = q.kiai ? '#b3231f' : '#66545a'; x.fillText(q.r + (q.kiai ? ' · KIAI' : ''), X + 10, Y + H - 33, W - 20); });
  x.fillStyle = '#66545a'; x.font = '500 17px ' + t; x.fillText('Shito-ryu. Detalles y nombres cambian entre dojos: manda tu sensei.', 12, c.height - 24); return new Promise((ok) => c.toBlob(ok, 'image/png'));
}
const A = {
  // navegación
  ir(x) { ir(x); }, tab(x) { if (x === 'katas') vk = null; ir(x); }, vuelve() { vuelve(); }, kata(x) { vk = null; ir('kata', x); }, otro(x) { ir('otro', x); }, tec(x) { ir('tec', x); }, grupo(x) { ir('grupo', x); }, oyeja(x) { if (S.cfg.voz !== 'voz') aviso('Activa la voz en Ajustes para oírlo'); else if (!dice(x, 'ja', .85)) aviso('Este móvil no tiene voz japonesa instalada'); }, combi(x) { ir('combi', x); }, kumi(x) { ir('kumi', x); },
  // cuestionario
  alta0() { if (!$('#ok').checked) return aviso('Marca la casilla para seguir'); Q = nuevaQ(); q = 1; render(true); },
  qatras() { if (q === 1 && S.p) { Q = null; return ir('examen'); } paso(-1); }, qir(x) { q = +x; render(true); }, qsig() { paso(1); },
  qcint(x) { Q.cint = +x; const e = etQ(); Q.kata = kataDe(e); Q.comb = combDe(e); Q.sab = Object.fromEntries(Q.kata.map((k) => [k, S.dom['k:' + k]?.n >= 2 ? 2 : ETAPA[e].kata.includes(k) ? 0 : 2])); paso(1); },
  qfecha() { const f = $('#qfin').value; if (!f) return aviso('Pon la fecha o elige un plazo'); if (dif(f, hoy()) < 3) return aviso('La fecha tiene que ser dentro de tres días o más'); Q.exa = 1; Q.fin = f; if (Q.ini >= f) Q.ini = hoy(); paso(1); },
  qsem(x) { Q.exa = 0; Q.sem = +x; paso(1); }, qini(x) { $('#qin').value = x; A.qini2(); },
  qini2() { const f = $('#qin').value; if (!f || f < hoy()) return aviso('Elige hoy o un día posterior'); if (Q.exa && dif(Q.fin, f) < 3) return aviso('Empieza al menos tres días antes del examen'); Q.ini = f; paso(1); },
  qdia(x, b) { const L = Q[b.dataset.k], n = +x, i = L.indexOf(n); i < 0 ? L.push(n) : L.splice(i, 1); b.setAttribute('aria-pressed', i < 0); }, qdias() { if (!Q.dias.length) return aviso('Marca al menos un día en casa'); paso(1); },
  qmin(x, b) { Q.min = +x; presiona(b); }, qhoras() { Q.hora = $('#qhora').value || '19:00'; paso(1); }, qpide() { if (!Q.kata.length) return aviso('Marca al menos un kata'); paso(1); },
  qsab(x, b) { Q.sab[b.dataset.k] = +x; presiona(b); }, qmol(x, b) { const i = Q.mol.indexOf(x); i < 0 ? Q.mol.push(x) : Q.mol.splice(i, 1); b.setAttribute('aria-pressed', i < 0); }, qnombre() { Q.nom = $('#qnom').value.trim(); paso(1); },
  qmejora(x) { Object.assign(Q, JSON.parse(x)); render(true); },
  crear() { S.dom = domQ(); S.p = deQ(); if (S.sal) S.sal = null; Q = null; q = 0; save(); ir('hoy'); aviso('Plan listo'); },
  rehacer() { para(); const p = S.p, pas = dif(p.fin, hoy()) < 0; Q = { ...nuevaQ(), ...copiaDe(p), sem: Math.max(4, Math.round(dif(p.fin, hoy()) / 7)), sab: Object.fromEntries(ANIM.map((k) => [k, S.dom['k:' + k]?.n >= 2 ? 2 : S.dom['k:' + k] || S.dom['t:' + k + ':0'] ? 1 : 0])) }; if (Q.ini < hoy()) Q.ini = pas ? hoy() : p.ini < hoy() ? hoy() : p.ini; if (pas) Q.fin = ''; q = 1; pila = []; ruta = 'alta'; render(true); },
  aprobada() { const c = Math.min(6, S.p.etapa + 1), p = S.p; ANIM.filter((k) => p.kata.includes(k)).forEach((k) => { S.dom['k:' + k] = { n: Math.max(2, S.dom['k:' + k]?.n || 0), f: hoy() }; }); S.p.cint = c; save(); Q = { ...nuevaQ(), dias: [...p.dias], dojo: [...p.dojo], min: p.min, hora: p.hora, mol: [...p.mol], nom: p.nom, fis: p.fis, kumi: p.kumi, teo: p.teo, cint: Math.min(5, c) }; const e = etQ(); Q.kata = kataDe(e); Q.comb = combDe(e); Q.sab = Object.fromEntries(Q.kata.map((k) => [k, ETAPA[e].kata.includes(k) ? 0 : 2])); q = c === 6 ? 1 : 2; pila = []; ruta = 'alta'; render(true); aviso(c === 6 ? 'Enhorabuena, cinturón negro' : 'Enhorabuena. Vamos a por el ' + ETAPA[c].n.toLowerCase()); },
  // reproductor
  pAnt() { const E = jugada; if (E) { E.para(); E.ve(E.i - 1, 0); } }, pSig() { const E = jugada; if (E) { E.seguido = 0; E.ve(E.i >= E.b ? E.a - 1 : E.i + 1, 1); } }, pRep() { const E = jugada; if (E) { E.seguido = 0; E.ve(Math.max(E.a, E.i), 1); } }, dRep() { const E = jugada; if (E) { E.i = E.a - 1; E.sigue(); } },
  pSeg() { const E = jugada; if (!E) return; calla(); if (E.seguido) E.para(), E.ve(E.i, 0); else E.sigue(); }, pVel(_, b) { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); if (vk) vk.vel = on ? 1 : 0; if (jugada) jugada.vel = on ? .42 : 1; },
  fVe(x) { const E = jugada; if (E?.F) { calla(); vk.lee = 1; E.seguido = 0; E.ve(+x, 1); } }, fSig() { const E = jugada; if (E?.F) A.fVe(Math.min(E.b, E.i + 1)); }, fAnt() { const E = jugada; if (E?.F) A.fVe(Math.max(0, E.i - 1)); }, fSeg() { const E = jugada; if (!E?.F) return; calla(); if (E.seguido) { E.para(); E.ve(E.i, 0); } else { if (E.i >= E.b) E.i = -1; E.sigue(); } },
  fLado() { vk.l = vk.l === 'i' ? 'd' : 'i'; suelta(); fzMonta(ruta === 'ses' ? S.sal.B[S.sal.i].id : arg); aviso(vk.l === 'i' ? 'Ahora, con el lado izquierdo' : 'Ahora, con el lado derecho'); }, fVel(_, b) { A.pVel(_, b); }, fOye() { const E = jugada; if (E?.F && !dice(fzTxt(E.F[E.i]), 'es', 1)) aviso('Tu móvil no tiene voz en español o el sonido está quitado'); },
  mira(x, b) { S.cfg.vista = x; save(); presiona(b); jugada?.mira(x); }, oye() { if (!dice(leePaso(vk.k, vk.i), 'es', 1)) aviso('Tu móvil no tiene voz en español o el sonido está quitado'); },
  // kata
  ktab(x) { calla(); vk.tab = x; vk.mem = null; render(); }, kpaso(x) { vk.i = +x; vk.tab = 'paso'; vk.mem = null; render(true); }, lamv(x, b) { vk.lam = x; presiona(b); M.klam(); },
  async bajaLam(_, b) { b.disabled = true; const d = await laminaPNG(vk.k); b.disabled = false; guardaArchivo('lamina-' + nk(vk.k).toLowerCase().replace(/ /g, '-') + '.png', d); },
  memo() { vk.mem = { i: 0, ve: 0, mal: [] }; vk.i = -1; vk.tab = 'paso'; render(true); }, memv() { vk.mem.ve = 1; jugada.ve(vk.mem.i, 1); pintaMem(); }, memr(x) { const m = vk.mem; if (!+x) m.mal.push(m.i); m.i++; m.ve = 0; if (m.i >= pasosDe(vk.k).length - 1) apunta('k:' + vk.k, m.mal.length === 0 ? 2 : m.mal.length < m.i / 4 ? 1 : 0), save(); pintaMem(); }, memf() { vk.mem = null; vk.i = -1; render(true); },
  pase(x) { const k = x || vk.k || arg; S.reps[k] = (S.reps[k] || 0) + 1; save(); if (ruta === 'kata') render(); else { aviso(`${S.reps[k]} pases de ${nk(k)}`); } },
  adapta(x) { ir('adapta', x); }, atl(x, b) { presiona(b); M.adapta(); }, aguarda() { const [k, c] = arg.split(':'); (S.vari[k] ??= {})[c] = deAdapta(); delete KPASOS[k]; save(); vuelve(); aviso('Guardado como en tu dojo'); }, aorig() { const [k, c] = arg.split(':'); delete S.vari[k][c]; if (!Object.keys(S.vari[k]).length) delete S.vari[k]; delete KPASOS[k]; save(); vuelve(); }, vori(k) { delete S.vari[k]; delete KPASOS[k]; save(); render(); aviso('Vuelve a estar como al principio'); },
  valora(x, b) {
    const id = b.dataset.k; if (vk?.base?.id === id) { if (vk.base.x) S.dom[id] = copiaDe(vk.base.x); else delete S.dom[id]; } else (vk ??= { vel: 0 }).base = { id, x: S.dom[id] ? copiaDe(S.dom[id]) : null };
    apunta(id, +x); vk.val = +x; presiona(b); if (ruta === 'ses' && S.sal) { S.sal.r[S.sal.i] = +x; save(); clearTimeout(A.t); A.t = setTimeout(() => { if (ruta === 'ses' && S.sal) bloque(1); }, 450); } else { save(); aviso('Apuntado en tu plan'); }
  },
  compara(x) { if (foto?.u) URL.revokeObjectURL(foto.u); if (foto?.vu) URL.revokeObjectURL(foto.vu); foto = null; ir('foto', x); },
  // combinaciones
  arma(x) { cb = null; ir('arma', x || null); }, armaMas() { if (cb.L.length >= 10) return aviso('Diez pasos como máximo'); cb.L.push({ mv: 'av', st: 'moto', k: '', t: 'zuki', l: 'del' }); render(); }, armaMenos(x) { cb.L.splice(x, 1); render(); },
  armaOk() { const n = $('#arn').value.trim(); if (!n) { $('#arn').focus(); return aviso('Ponle un nombre'); } const id = cb.id || 'm' + (Math.max(0, ...Object.keys(S.propias).map((k) => +k.slice(1))) + 1); S.propias[id] = { n, p: aDSL(cb.L) }; if ($('#are').checked && !S.p.comb.includes(id)) S.p.comb.push(id); cb = null; save(); pila.pop(); ruta = 'combis'; ir('combi', id); aviso('Guardada'); },
  cborra(x) { delete S.propias[x]; S.p.comb = S.p.comb.filter((c) => c !== x); delete S.dom['c:' + x]; save(); vuelve(); aviso('Borrada'); },
  // sesión
  empieza() { const x = PLAN().ses[0]; if (!x) return; S.sal = { f: hoy(), i: 0, B: copiaDe(x.B), m: x.m, fase: x.fase, r: {}, t: resumenSesion(x) }; ponBloque(); save(); ir('ses'); }, sigueSes() { ponBloque(); ir('ses'); },
  sesAnt() { bloque(-1); }, sesSig() { const b = S.sal.B[S.sal.i]; if (b.t === 'teo' && tarj && tarj.i >= tarj.L.length && !S.sal.r[S.sal.i]) { const r = tarj.ok === tarj.L.length ? 2 : tarj.ok * 2 >= tarj.L.length ? 1 : 0; apunta(b.id, r); S.sal.r[S.sal.i] = r; } bloque(1); }, sesSale() { ir('hoy'); aviso('Guardado. Puedes seguir luego'); },
  calor() { cadena(calienta().map((e) => [e.b, e.n]), () => { aviso('Ya estás caliente'); }); },
  termina() {
    const s = S.sal, mal = s.B.map((b, i) => (b.t === 'teo' ? (s.r[i] < 2 ? 'Teoría: las preguntas que has fallado' : null) : b.id && s.r[i] === 0 ? nomUnidad(b.id) + ': no te sale todavía' : b.id && s.r[i] === 1 ? nomUnidad(b.id) + ': a medias' : null)).filter(Boolean), n = Object.keys(s.r).length, ya = S.hist[s.f];
    if (!n && !ya) return aviso('Valora al menos un bloque'); S.hist[s.f] = { m: s.m + (ya?.m || 0), n: n + (ya?.n || 0), t: s.t || 'Repaso', nota: $('#nsal').value.trim() }; S.sal = null; save(); ir('listo', mal);
  },
  // teoría
  teoria() { nuevaTanda(null); if (ruta === 'teoria') render(true); else ir('teoria'); }, gira() { tarj.ve = 1; render(); }, tsi() { tarj.ok++; tarj.i++; tarj.ve = 0; render(); }, tno() { tarj.i++; tarj.ve = 0; render(); },
  // simulacro
  simula() { sim = creaSim(S.p); ir('sim'); }, simR() { sim.ve = 1; render(); }, simV(x) { const s = sim, y = s.L[s.i]; if (y.t !== 'voz') { y.v = +x; if (y.id) apunta(y.id, +x); } s.i++; s.ve = 0; para(); if (s.i >= s.L.length) { const m = s.L.filter((z) => z.t !== 'voz'); s.nota = Math.round(m.reduce((a, z) => a + z.v, 0) / (m.length * 2) * 100); S.sims.push({ f: hoy(), ok: s.nota }); if (S.sal) { S.sal.simOk = 1; S.sal.r[S.sal.i] = s.nota >= 85 ? 2 : s.nota >= 60 ? 1 : 0; } save(); } render(true); }, simSale() { sim = null; vuelve(); }, simFin() { sim = null; if (S.sal) { ruta = 'ses'; pila = []; bloque(1); } else vuelve(); },
  // reloj
  crono(x, b) { crono(+x, b.dataset.k || 'Tiempo'); }, cuenta(x, b) { cuenta(+x, b.dataset.k); }, para() { para(); }, mok(x) { crono(x * 60, 'Mokuso', 'Mokuso yame'); $('#aire').classList.add('va'); },
  sube(x) { const [id, max] = x.split('-'); sube2(+max, 'Para cuando pierdas la postura', (s) => { const c = $('#pr-' + id); if (c) c.value = s; }); },
  gpr() { para(); const v = (id) => { const t = $('#pr-' + id).value; return t === '' ? null : entre(Math.round(+t) || 0, 0, 300); }, p = { f: hoy(), eq: v('eq'), si: v('si'), sh: v('sh') }; if (p.eq === null && p.si === null && p.sh === null) return aviso('Apunta al menos una'); S.pru.push(p); save(); render(true); aviso('Guardado'); },
  ics() { const t = ics(PLAN()); guardaArchivo('karate.ics', new Blob([t], { type: 'text/calendar' })); },
  // foto
  async fvusa() { const v = $('#fv'); if (!v.videoWidth) return aviso('El vídeo aún se está abriendo'); const t = v.currentTime; if (v.readyState < 2) { await desbloquea(v); await salta(v, t); } const { c, u } = await captura(v); ponFoto(c, c.width, c.height, u); }, fvtodo(_, b) { b.disabled = true; todoVideo().finally(() => { b.disabled = false; }); },
  async fvpaso(x) { const f = foto, t = f.tira[x], v = $('#fv'); f.id = f.id.split(':')[0] + ':' + t.c; f.vp = Math.round(t.t / v.duration * 1000); await salta(v, t.t); const { c, u } = await captura(v); ponFoto(c, c.width, c.height, u); },
  fgh(_, b) { foto.gh = !foto.gh; b.setAttribute('aria-pressed', foto.gh); foto.dibuja(); }, fcam() { const U = foto.U; foto.U = { i: U.d, d: U.i }; foto.esp = 0; foto.dibuja(); },
  fgu() { const o = objetivo(foto.id), R = foto.R; if (!o.k || foto.fit.e > .45) return aviso('Esa foto no vale para guardar'); S.rev.push({ f: hoy(), k: o.k, c: o.c, ok: R.filter((r) => r.ok).length, de: R.length }); save(); aviso('Guardado en tu progreso'); },
  // ajustes
  cfg(x, b) { const k = b.dataset.k; S.cfg[k] = k === 'ritmo' ? +x : x; save(); presiona(b); if (k === 'pelo') { ponPinta(); M.ajustes(); } },
  copia() { const t = JSON.stringify(S); navigator.clipboard?.writeText(t).then(() => aviso('Copiado. Pégalo en Notas'), () => { $('#imp').value = t; $('#imp').select(); aviso('Copia el texto seleccionado'); }) ?? ($('#imp').value = t); },
  copiaF() { guardaArchivo('proximo-kyu-' + hoy() + '.json', new Blob([JSON.stringify(S)], { type: 'application/json' })); },
  importa(t) { let d = null; try { d = limpia(JSON.parse(t || $('#imp').value)); } catch (e) { /* no era una copia */ } if (!d?.p) return aviso('Eso no es una copia de la app'); S = d; for (const k in KPASOS) delete KPASOS[k]; save(); ir('hoy'); aviso('Datos recuperados'); },
  seguro() { arg = 'seguro'; render(); }, noborra() { arg = null; render(); }, borra() { S = nuevo(); for (const k in KPASOS) delete KPASOS[k]; Q = null; q = 0; foto = tarj = sim = vk = null; pila = []; save(); ruta = 'alta'; render(true); },
};
document.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b && !b.disabled && A[b.dataset.a]) A[b.dataset.a](b.dataset.x, b); });
document.addEventListener('input', (e) => {
  const t = e.target, d = t.dataset; if (d.nota !== undefined) { S.nota[d.nota] = t.value; if (!t.value) delete S.nota[d.nota]; save(); } else if (t.id === 'dj') { S.dojo[hoy()] = t.value; if (!t.value) delete S.dojo[hoy()]; save(); } else if (t.id === 'nsal') { S.sal.nota = t.value; save(); } else if (t.id === 'bt') { filtro = t.value; $('#lt').innerHTML = listaTec(); } else if (t.id === 'arn') cb.n = t.value; else if (t.id === 'qnom') Q.nom = t.value;
  else if (t.id === 'fr') { const v = $('#fv'); foto.vp = +t.value; if (v.duration) v.currentTime = Math.min(v.duration - .01, t.value / 1000 * v.duration); }
});
document.addEventListener('change', (e) => {
  const t = e.target, d = t.dataset;
  if (d.q === 'kata') { Q.kata = t.checked ? ANIM.filter((k) => Q.kata.includes(k) || k === t.value) : Q.kata.filter((k) => k !== t.value); Q.sab[t.value] ??= S.dom['k:' + t.value]?.n >= 2 ? 2 : 0; } else if (d.q === 'comb') Q.comb = t.checked ? [...Q.comb, t.value] : Q.comb.filter((c) => c !== t.value); else if (d.q) Q[d.q] = t.checked ? 1 : 0;
  else if (d.sabe) { if (t.checked) S.sabe[d.sabe] = 1; else delete S.sabe[d.sabe]; save(); } else if (d.encomb) { S.p.comb = t.checked ? [...S.p.comb, d.encomb] : S.p.comb.filter((c) => c !== d.encomb); save(); aviso(t.checked ? 'Entra en tu plan' : 'Fuera de tu plan'); } else if (d.cfg) { S.cfg[d.cfg] = t.checked ? 1 : 0; save(); if (d.cfg === 'mono') { ponPinta(); M.ajustes(); } }
  else if (d.arma) { cb.L[d.arma][d.k] = t.value; M.arma(); } else if (t.id === 'are') cb.en = t.checked ? 1 : 0; else if (t.id === 'irp') { jugada.seguido = 0; jugada.ve(+t.value, 1); } else if (['ast', 'ate', 'aki'].includes(t.id)) { suelta(); M.adapta(); }
  else if (t.id === 'fk') { arg = t.value.includes(':') ? t.value : t.value + ':1'; foto.tira = null; render(); } else if (t.id === 'fp2') { arg = t.value; render(); }
  else if (t.id === 'impF' && t.files[0]) t.files[0].text().then((x) => A.importa(x), () => aviso('No puedo leer ese archivo'));
  else if (t.id === 'ff' && t.files[0]) {
    const a = t.files[0], u = URL.createObjectURL(a), id = foto.id; if (foto.vu) URL.revokeObjectURL(foto.vu); if (foto.u) URL.revokeObjectURL(foto.u);
    if (a.type.startsWith('video')) { foto = { id, vu: u, vp: 0 }; render(); } else { foto = { id }; render(); const im = new Image(), f = foto; $('#fe').textContent = 'Abriendo la foto…'; im.onload = () => { if (foto === f) ponFoto(im, im.naturalWidth, im.naturalHeight, u); }; im.onerror = () => { URL.revokeObjectURL(u); if ($('#fe')) $('#fe').textContent = 'No puedo abrir ese archivo. Prueba con otra foto.'; }; im.src = u; }
  }
});
document.addEventListener('error', (e) => { if (e.target.id === 'fv') { $('#fe').textContent = 'Este navegador no abre ese vídeo. Haz una captura de pantalla del momento y súbela como foto.'; } }, true);
document.addEventListener('keydown', (e) => { if (!jugada || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || !$('[data-a=pSig]')) return; if (e.key === 'ArrowRight') A.pSig(); else if (e.key === 'ArrowLeft') A.pAnt(); });
addEventListener('popstate', (e) => { if (WEB) return atras(e.state); if (ruta === 'alta') return; if (pila.length) return vuelve(); const h = location.hash.slice(1); if (RAIZ.includes(h) && S.p && h !== ruta) { limpiaRuta(); ruta = h; arg = null; render(true); } });
document.addEventListener('visibilitychange', () => { if (!document.hidden && ['ses', 'calma', 'kata', 'sim'].includes(ruta)) despierta(true); });
try { speechSynthesis.getVoices(); } catch (e) { /* sin voz */ }

/* ================= ARRANQUE ================= */
const HOT = window.claude?.hot;
HOT?.snapshot?.(() => ({ S, ruta: ['foto', 'sim'].includes(ruta) ? 'mas' : ruta, arg: ['foto', 'sim'].includes(ruta) ? null : arg, pila, q, Q, cb, vk: vk && { ...vk, mem: null, base: null } }));
const arranca = (d) => {
  leer(); if (!S.p && d?.S) S = limpia(d.S) || S; const h = new URLSearchParams(location.search).get('ir') || location.hash.slice(1), e = WEB && !location.search ? history.state : null;
  if (d?.ruta && V[d.ruta]) { ruta = d.ruta; arg = d.arg; pila = Array.isArray(d.pila) ? d.pila : []; q = d.q || 0; Q = d.Q; cb = d.cb; vk = d.vk; } else if (S.p && e?.r && V[e.r] && !TRANSITO.includes(e.r)) { ruta = e.r; arg = e.a; pila = e.p || []; } else if (S.p && (RAIZ.includes(h) || SUELTAS.includes(h))) ruta = h;
  if (ruta === 'ses' && S.sal) ponBloque(); if (ruta === 'teoria') nuevaTanda(null);
  try { render(); } catch (x) { ruta = 'hoy'; arg = null; pila = []; Q = null; q = 0; render(); }
  if (WEB) { if (!S.p && ruta === 'alta' && !q) retoma(); history.scrollRestoration = 'manual'; if (e?.c !== clave()) history.replaceState(null, ''); anota(); }
};
