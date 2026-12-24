/* ================= ESTADO Y PLAN ================= */
const MARCA = 'Próximo Kyu', CLAVE = 'proximokyu-1', VERSION = document.querySelector('meta[name=version]')?.content || '';
const nuevo = () => ({ v: 1, p: null, dom: {}, hist: {}, sal: null, nota: {}, vari: {}, propias: {}, reps: {}, sabe: {}, pru: [], rev: [], sims: [], log: {}, dojo: {}, cfg: { voz: 'voz', ritmo: 2200, pinan: 'nidan', vista: 'atras', guia: 0, pelo: 'moreno', mono: 1 } });
let S = nuevo();

const iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
let HOY = null; const hoy = () => HOY || iso(new Date()); // HOY solo se usa en las pruebas
const fecha = (s) => { const [a, b, c] = s.split('-'); return new Date(+a, b - 1, +c, 12); };
const suma = (s, n) => { const d = fecha(s); d.setDate(d.getDate() + n); return iso(d); };
const dif = (a, b) => Math.round((fecha(a) - fecha(b)) / 864e5);
const dsem = (s) => (fecha(s).getDay() + 6) % 7; // 0 lunes … 6 domingo
const lunes = (s) => suma(s, -dsem(s));
const DIAS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'], DIAN = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
const bonita = (s, op = { day: 'numeric', month: 'long' }) => fecha(s).toLocaleDateString('es-ES', op);
const corta = (s) => bonita(s, { day: 'numeric', month: 'short' });

const nk = (id) => (id === 'p1' ? (S.cfg.pinan === 'shodan' ? 'Pinan Shodan' : 'Pinan Nidan') : id === 'p2' ? (S.cfg.pinan === 'shodan' ? 'Pinan Nidan' : 'Pinan Shodan') : FICHA[id] ? FICHA[id].n : id);
const combi = (id) => COMBI[id] || S.propias[id];
const tramo = (k, i) => FICHA[k].tr[i];

/* Lo que hay que llevar aprendido. n: sin ver → 0 no sale, 1 a medias, 2 sale, 3 fijo */
function unidades(p) {
  const U = [], e = p.etapa, et = ETAPA[e];
  const P = et.pos.map((x) => 'P:' + x), T = et.tec.map((x) => 'T:' + x).concat(et.pat.map((x) => 'G:' + x)); for (const id of et.ord || T.flatMap((t, i) => (P[i] ? [P[i], t] : [t]))) U.push({ id, t: 'lec', w: .4 });
  for (const k of p.kata) { FICHA[k].tr.forEach((_, i) => U.push({ id: 't:' + k + ':' + i, t: 'tramo', k, i, w: 1 })); U.push({ id: 'k:' + k, t: 'kata', k, w: 2 }); }
  for (const c of p.comb) if (combi(c)) U.push({ id: 'c:' + c, t: 'comb', c, w: 1 });
  if (p.kumi) for (const k of kumisDe(p)) U.push({ id: 'u:' + k, t: 'kumi', k, w: .8 });
  if (p.teo) for (let x = 0; x <= e; x++) { const L = teoDe(x); for (let i = 0; i < L.length; i += LOTE) U.push({ id: 'q:' + x + ':' + i, t: 'teo', L: L.slice(i, i + LOTE), w: .5 }); }
  return U;
}
// lo que hay que haber visto antes de cada cosa, de entre lo nuevo de esta etapa
const usa = (L) => L.flatMap((s) => ['T:' + s.t, 'P:' + (BASE[s.st] || s.st), s.k && 'G:' + s.k]);
const pide = (u) => (u.t === 'tramo' ? usa(pasosDe(u.k).slice(FICHA[u.k].tr[u.i][0] - 1, FICHA[u.k].tr[u.i][1]).map((x) => x.s)) : u.t === 'comb' ? usa(combi(u.c).p.split('|').map(lee)) : u.t === 'kumi' ? usa(KUMI[u.k].de.split('|').map(lee)) : []);
const kumisDe = (p) => (p.etapa === 5 ? ['k1', 'k2', 'k3', 'k5', 'k6', 'k7'] : Object.keys(KUMI).filter((k) => KUMI[k].e <= p.etapa).slice(-3));
const REPITE = [1, 2, 5, 10]; // cada cuántos días vuelve algo según lo sabido que esté
const urge = (D, id, f) => (D[id] ? Math.max(0, dif(f, D[id].f)) / REPITE[D[id].n] + (D[id].n < 1 ? .6 : 0) : 0);
const TIEMPO = { 15: 'Unos 15 minutos', 25: 'Unos 25 minutos', 40: 'Unos 40 minutos', 60: 'Una hora' };
const CUPO = { 15: { lec: 1, comb: 1, nt: 1, cal: 2, fin: 1 }, 25: { lec: 2, comb: 1, nt: 1, cal: 4, fin: 1 }, 40: { lec: 2, comb: 2, nt: 2, cal: 5, fin: 2 }, 60: { lec: 3, comb: 3, nt: 2, cal: 6, fin: 2 } };
const FASE = [['Aprender', 'Despacio y por partes. Importa el orden, no la fuerza.'], ['Unir', 'Los katas enteros y las combinaciones con ritmo.'], ['Pulir', 'Mirada, kime y respiración. Grábate y corrige.'], ['Simulacros', 'Como el día del examen, de principio a fin.']];
const modoKata = (n, fase) => (n < 1 ? 'lento' : fase === 3 ? 'examen' : n < 2 ? 'normal' : fase >= 2 ? 'examen' : 'memoria');

/* Una sesión. D = lo que se sabe ese día, i = número de sesión, r = parte del camino hecha (0 a 1), prisa = tramos nuevos por sesión */
function montaSesion(p, U, D, f, i, r, prisa) {
  const C = CUPO[p.min], B = [], ya = (id) => D[id] !== undefined, nuevas = (t) => U.filter((u) => u.t === t && !ya(u.id));
  const quedaNuevo = U.some((u) => u.t !== 'kata' && u.t !== 'teo' && !ya(u.id)), fase = r >= .85 ? 3 : r >= .68 && !quedaNuevo ? 2 : r >= .5 && !quedaNuevo ? 1 : quedaNuevo ? 0 : 1;
  let m = C.cal + C.fin; const cabe = (x) => m + x <= p.min + 2, mete = (b) => { if (B.some((x) => x.id === b.id && x.id)) return false; m += b.m; B.push(b); return true; };
  const viejas = (t, min = .7) => U.filter((u) => u.t === t && ya(u.id)).map((u) => [urge(D, u.id, f), u]).filter(([x]) => x >= min).sort((a, b) => b[0] - a[0]).map(([, u]) => u);
  const simula = fase === 3 && i % 2 === 1 && !quedaNuevo;
  if (simula) { B.push({ t: 'sim', m: Math.min(p.min - 5, 20) }); m += B[0].m; }
  const LEC = new Set(U.filter((u) => u.t === 'lec').map((u) => u.id)), listo = (u) => pide(u).every((id) => !LEC.has(id) || ya(id) || B.some((b) => b.id === id));
  // técnicas nuevas
  let nl = 0; for (const u of nuevas('lec')) { if (nl >= C.lec || !cabe(2)) break; if (mete({ t: 'lec', id: u.id, m: 2, nu: 1 })) nl++; }
  // katas: primero lo nuevo en orden, luego lo que toca repasar
  const nt = nuevas('tramo'); let n = 0;
  for (const u of nt) { if (n >= Math.max(1, Math.min(C.nt + 1, prisa)) || !cabe(5) || u.k !== nt[0].k || !listo(u)) break; if (mete({ t: 'tramo', id: u.id, m: 5, nu: 1 })) n++; }
  const entero = (k) => FICHA[k].tr.every((_, j) => (D['t:' + k + ':' + j]?.n ?? 0) >= 1), K = [];
  for (const k of p.kata) if (entero(k)) { const d = D['k:' + k]; K.push([d ? urge(D, 'k:' + k, f) : 3, { t: 'kata', id: 'k:' + k, m: 3, modo: modoKata(d?.n ?? 0, fase), nu: d ? 0 : 1 }]); }
  for (const u of viejas('tramo', .5)) if (!entero(u.k) || D[u.id].n < 1) K.push([urge(D, u.id, f) + .3, { t: 'tramo', id: u.id, m: 3 }]);
  K.sort((a, b) => b[0] - a[0]); const topeK = simula ? 1 : fase === 0 ? { 15: 1, 25: 2, 40: 3, 60: 4 }[p.min] : { 15: 2, 25: 3, 40: 4, 60: 6 }[p.min];
  let nr = 0; const metidos = []; for (const [, b] of K) { if (nr >= topeK || !cabe(b.m)) break; if (mete(b)) { nr++; metidos.push(b); } }
  // combinaciones
  let nc = 0; if (!simula) { for (const u of nuevas('comb').filter(listo)) { if (nc >= 1 || !cabe(4)) break; if (mete({ t: 'comb', id: u.id, m: 4, nu: 1 })) nc++; } for (const u of viejas('comb', .5)) { if (nc >= C.comb || !cabe(3)) break; if (mete({ t: 'comb', id: u.id, m: 3 })) nc++; } }
  // con compañero, físico, teoría y vídeo, por turnos
  if (!simula) {
    const turno = i % 3, ku = nuevas('kumi').filter(listo).concat(viejas('kumi', .5)), te = nuevas('teo').concat(viejas('teo', .5));
    if (turno === 0 && ku.length && cabe(4)) mete({ t: 'kumi', id: ku[0].id, m: 4, nu: ya(ku[0].id) ? 0 : 1 });
    if (p.fis && turno !== 0 && cabe(5)) mete({ t: 'fis', m: 5, s: i });
    if (fase >= 1 && i % 4 === 2 && metidos.length && cabe(4)) mete({ t: 'foto', k: metidos[0].id.split(':')[1], m: 4 });
    if (te.length && cabe(2)) mete({ t: 'teo', id: te[0].id, m: 2, nu: ya(te[0].id) ? 0 : 1 });
    if (p.fis && turno === 0 && cabe(5)) mete({ t: 'fis', m: 5, s: i });
    for (const [, b] of K) { if (!cabe(b.m) || m >= p.min - 1) break; mete(b); }
    for (const u of nuevas('lec')) { if (nl >= C.lec + 2 || m > p.min - 6) break; if (mete({ t: 'lec', id: u.id, m: 2, nu: 1 })) nl++; }
    if (m <= p.min - 4) for (const u of viejas('comb', .1)) { if (!cabe(3)) break; mete({ t: 'comb', id: u.id, m: 3 }); }
  }
  const orden = { lec: 0, comb: 1, tramo: 2, kata: 3, sim: 4, kumi: 5, fis: 6, foto: 7, teo: 8 };
  B.sort((a, b) => orden[a.t] - orden[b.t]);
  return { f, fase, m, B: [{ t: 'cal', m: C.cal }, ...B, { t: 'fin', m: C.fin }] };
}
const sube = (D, id, f) => { const x = D[id]; D[id] = { n: x ? Math.min(3, x.n + 1) : 1, f }; };

/* Todas las sesiones desde hoy hasta el examen, suponiendo que van bien. Se vuelve a calcular cada vez que se abre. */
function planifica(p = S.p, dom = S.dom, desde = hoy()) {
  const D = JSON.parse(JSON.stringify(dom)), U = unidades(p), F = [];
  for (let f = desde > p.ini ? desde : p.ini; f < p.fin; f = suma(f, 1)) if (p.dias.includes(dsem(f)) && !S.hist[f]) F.push(f);
  const vis = suma(p.fin, -1); if (p.exa && F.length > 1 && F[F.length - 1] === vis) F.pop(); // la víspera se descansa
  const hechas = Object.keys(S.hist).filter((f) => f >= p.ini).length, N = F.length, T = hechas + N, out = [];
  let ultNuevo = null;
  F.forEach((f, i) => {
    const r = (hechas + i) / Math.max(1, T), quedan = U.filter((u) => u.t === 'tramo' && !D[u.id]).length, utiles = Math.max(1, Math.round(T * .62) - hechas - i), x = montaSesion(p, U, D, f, hechas + i, r, Math.ceil(quedan / utiles));
    for (const b of x.B) if (b.id) { if (b.nu && b.t !== 'kata') ultNuevo = f; sube(D, b.id, f); }
    x.sem = Math.floor(dif(f, lunes(p.ini)) / 7) + 1; out.push(x);
  });
  const faltan = U.filter((u) => ['tramo', 'comb'].includes(u.t) && !D[u.id]).length;
  return { ses: out, faltan, ultNuevo, hechas, total: T, final: prepara(p, D) };
}
function prepara(p = S.p, D = S.dom) { let a = 0, b = 0; for (const u of unidades(p)) { b += u.w; a += u.w * Math.min(3, D[u.id]?.n ?? 0) / 3; } return b ? Math.round(a / b * 100) : 0; }
function parte(p, D, t) { const L = unidades(p).filter((u) => t.includes(u.t)); if (!L.length) return null; return Math.round(L.reduce((s, u) => s + Math.min(3, D[u.id]?.n ?? 0) / 3, 0) / L.length * 100); }
// cambia lo sabido de una unidad con la respuesta: 0 no me sale, 1 a medias, 2 me sale
function apunta(id, r) {
  const x = S.dom[id], n = r === 2 ? Math.min(3, (x ? x.n : 0) + (x ? 1 : 2)) : r === 1 ? 1 : 0;
  S.dom[id] = { n: r === 2 && !x ? 2 : n, f: hoy() };
  if (id.startsWith('k:') && r > 0) { const k = id.slice(2); FICHA[k].tr.forEach((_, i) => { const u = 't:' + k + ':' + i; if (!S.dom[u] || S.dom[u].n < r) S.dom[u] = { n: r, f: hoy() }; }); }
}
const racha = () => { let n = 0; for (let l = lunes(hoy()); ; l = suma(l, -7)) { const hay = Object.keys(S.hist).some((f) => f >= l && f < suma(l, 7)); if (hay) n++; else if (l !== lunes(hoy())) break; if (n > 200) break; } return n; };

/* calendario para el móvil */
function ics(plan) {
  const z = (s) => s.replace(/-/g, ''), t = (s) => s.replace(/\\/g, '\\\\').replace(/([,;])/g, '\\$1'), h = (S.p.hora || '19:00').replace(':', '') + '00', L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Proximo Kyu//ES', 'CALSCALE:GREGORIAN'], sello = z(hoy()) + 'T000000Z';
  for (const x of plan.ses) L.push('BEGIN:VEVENT', 'UID:' + x.f + '@proximokyu', 'DTSTAMP:' + sello, 'DTSTART:' + z(x.f) + 'T' + h, 'DURATION:PT' + S.p.min + 'M', 'SUMMARY:' + t('Karate en casa: ' + resumenSesion(x)), 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + t('Karate en casa'), 'TRIGGER:-PT15M', 'END:VALARM', 'END:VEVENT');
  if (S.p.exa) L.push('BEGIN:VEVENT', 'UID:examen@proximokyu', 'DTSTAMP:' + sello, 'DTSTART;VALUE=DATE:' + z(S.p.fin), 'SUMMARY:' + t('Examen de cinturón ' + ETAPA[S.p.etapa].n.toLowerCase()), 'END:VEVENT');
  return [...L, 'END:VCALENDAR', ''].map((l) => l.replace(/(.{60})(?=.)/g, '$1\r\n ')).join('\r\n'); // líneas cortas, como pide el formato
}
function nomUnidad(id) {
  const [a, b, c] = id.split(':');
  if (a === 'P') return DTXT[b][0]; if (a === 'T') return TXT[b][0]; if (a === 'G') return GTXT[b][0];
  if (a === 't') { const x = tramo(b, +c); return nk(b) + ', pasos ' + x[0] + ' a ' + x[1]; }
  if (a === 'k') return nk(b) + ' entero'; if (a === 'c') return combi(b)?.n || 'Combinación'; if (a === 'u') return KUMI[b].n;
  return 'Preguntas';
}
function resumenSesion(x) {
  const g = x.B.filter((b) => ['sim', 'tramo', 'kata'].includes(b.t)).slice(0, 2).map((b) => (b.t === 'sim' ? 'simulacro' : nomUnidad(b.id))), o = x.B.find((b) => b.t === 'comb') || x.B.find((b) => b.t === 'lec');
  return g.length ? g.join(' y ') : o ? nomUnidad(o.id).replace(/^./, (c) => c.toLowerCase()) : 'repaso';
}

/* ================= GUARDAR ================= */
let guarda = true;
function limpia(d) { // deja pasar solo lo que la app entiende
  if (!d || d.v !== 1 || typeof d !== 'object') return null;
  const O = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {}), A = (x) => (Array.isArray(x) ? x : []), T = (x, n) => String(x ?? '').slice(0, n), F = (x) => (/^\d{4}-\d\d-\d\d$/.test(x) ? x : null), N = (x, a, b, z = a) => (Number.isFinite(+x) && x !== null && x !== '' ? Math.max(a, Math.min(b, +x)) : z);
  const r = nuevo(), p = d.p, idOk = (id) => /^[PTGtkcuq]:[a-z0-9]+(:\d+)?$/i.test(id);
  for (const [k, x] of Object.entries(O(d.propias))) if (/^m\d+$/.test(k) && x) { const l = T(x.p, 900).split('|').filter((s) => s.trim()); if (l.length && l.every((s) => { try { const q = lee(s); return TEC[q.t] && DACHI[q.st] && Number.isFinite(q.g) && 'id'.includes(q.l) && 'id'.includes(q.tl) && (!q.k || (GERI[q.k] && 'id'.includes(q.kl))); } catch (e) { return false; } })) r.propias[k] = { n: T(x.n, 60), p: l.join('|') }; }
  if (p && F(p.fin) && F(p.ini)) r.p = { cint: Math.round(N(p.cint, 0, 6)), etapa: Math.round(N(p.etapa, 0, 5)), exa: p.exa ? 1 : 0, ini: p.ini, fin: p.fin, dias: A(p.dias).filter((x) => x >= 0 && x < 7), dojo: A(p.dojo).filter((x) => x >= 0 && x < 7), min: CUPO[p.min] ? +p.min : 25, hora: /^\d\d:\d\d$/.test(p.hora) ? p.hora : '19:00', kata: A(p.kata).filter((k) => FICHA[k]), comb: A(p.comb).filter((c) => COMBI[c] || r.propias[c]), kumi: p.kumi ? 1 : 0, teo: p.teo ? 1 : 0, fis: p.fis ? 1 : 0, mol: A(p.mol).filter((m) => MOL[m]), nom: T(p.nom, 24) };
  if (r.p && (!r.p.dias.length || !r.p.kata.length)) r.p = null;
  for (const [k, x] of Object.entries(O(d.dom))) if (idOk(k) && F(O(x).f)) r.dom[k] = { n: Math.round(N(x.n, 0, 3)), f: x.f };
  for (const [k, x] of Object.entries(O(d.hist))) if (F(k)) r.hist[k] = { m: N(O(x).m, 0, 240), n: N(O(x).n, 0, 40), t: T(O(x).t, 160), nota: T(O(x).nota, 1500) };
  for (const [k, x] of Object.entries(O(d.nota))) if (/^[a-z0-9 ()’'-]+(:\d+)?$/i.test(k)) r.nota[k] = T(x, 1500);
  for (const [k, x] of Object.entries(O(d.vari))) if (KATA[k]) for (const [c, y] of Object.entries(O(x))) if (/^\d+$/.test(c) && DACHI[y.st] && TEC[y.t]) (r.vari[k] ??= {})[c] = { st: y.st, t: y.t, tl: y.tl === 'i' ? 'i' : 'd', kiai: y.kiai ? 1 : 0 };
  for (const [k, x] of Object.entries(O(d.reps))) if (FICHA[k]) r.reps[k] = Math.round(N(x, 0, 1e6));
  for (const [k, x] of Object.entries(O(d.sabe))) if (OTROS.includes(k) && x) r.sabe[k] = 1;
  for (const [k, x] of Object.entries(O(d.dojo))) if (F(k)) r.dojo[k] = T(x, 1500);
  r.pru = A(d.pru).filter((x) => F(O(x).f)).map((x) => ({ f: x.f, ...Object.fromEntries(['eq', 'si', 'sh'].map((i) => [i, x[i] == null ? null : N(x[i], 0, 300)])) }));
  r.rev = A(d.rev).filter((x) => F(O(x).f) && FICHA[x.k]).slice(-200).map((x) => ({ f: x.f, k: x.k, c: T(x.c, 4).replace(/\D/g, ''), ok: N(x.ok, 0, 99), de: N(x.de, 1, 99) }));
  r.sims = A(d.sims).filter((x) => F(O(x).f)).slice(-100).map((x) => ({ f: x.f, ok: N(x.ok, 0, 100) }));
  for (const k of Object.keys(O(d.log))) if (/^\d+$/.test(k)) r.log[k] = 1;
  const c = O(d.cfg); r.cfg = { voz: ['voz', 'pito', 'nada'].includes(c.voz) ? c.voz : 'voz', ritmo: N(c.ritmo, 1000, 5000, 2200), pinan: c.pinan === 'shodan' ? 'shodan' : 'nidan', vista: ['atras', 'frente', 'lado', 'arriba', 'sigue'].includes(c.vista) ? c.vista : 'atras', guia: c.guia ? 1 : 0, pelo: ['moreno', 'castano', 'rubio', 'canoso'].includes(c.pelo) ? c.pelo : 'moreno', mono: c.mono === 0 ? 0 : 1 };
  if (d.sal && F(d.sal.f) && Array.isArray(d.sal.B)) r.sal = { f: d.sal.f, i: N(d.sal.i, 0, 40), m: N(d.sal.m, 0, 240), fase: N(d.sal.fase, 0, 3), r: O(d.sal.r), B: d.sal.B.filter((b) => b && /^(cal|lec|comb|tramo|kata|sim|kumi|fis|foto|teo|fin)$/.test(b.t) && (!b.id || idOk(b.id))) };
  return r;
}
const leer = () => { try { const d = limpia(JSON.parse(localStorage.getItem(CLAVE))); if (d) S = d; } catch (e) { if (!(e instanceof SyntaxError)) guarda = false; } };
const pasesTot = () => Object.values(S.reps).reduce((a, b) => a + b, 0), sabeKata = (k) => (S.dom['k:' + k]?.n ?? 0) >= 2;
const LOGROS = [['Primera sesión', () => Object.keys(S.hist).length > 0], ['Cuatro semanas seguidas', () => racha() >= 4], ['Tu primer kata', () => ANIM.some(sabeKata)], ['Los cinco Pinan', () => ['p1', 'p2', 'p3', 'p4', 'p5'].every(sabeKata)], ['Un kata superior', () => ['bassai', 'naif', 'jion'].some(sabeKata)], ['100 pases de kata', () => pasesTot() >= 100], ['Diez posturas revisadas', () => S.rev.length >= 10], ['Primer simulacro', () => S.sims.length > 0], ['25 sesiones', () => Object.keys(S.hist).length >= 25], ['100 sesiones', () => Object.keys(S.hist).length >= 100]];
let planC = null; const PLAN = () => (planC && planC.h === hoy() ? planC : (planC = Object.assign(planifica(), { h: hoy() })));
const save = () => { if (WEB && S.p && !guardaFija) { guardaFija = 1; if (!/Firefox/.test(navigator.userAgent)) navigator.storage?.persist?.().catch(() => {}); /* Firefox pregunta */ } planC = null; LOGROS.forEach(([, f], i) => { if (f()) S.log[i] = 1; }); try { localStorage.setItem(CLAVE, JSON.stringify(S)); } catch (e) { guarda = false; } };
