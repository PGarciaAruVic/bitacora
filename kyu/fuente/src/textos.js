/* ================= EXPLICAR UN PASO ================= */
const LADO = { i: 'izquierdo', d: 'derecho' }, LADA = { i: 'izquierda', d: 'derecha' };
const parejo = (st) => ['heisoku', 'musubi', 'heiko', 'shiko', 'naif', 'naify', 'heikoy', 'juntoy', 'hachiji', 'uchihachi'].includes(st);
const mod = (g) => ((Math.round(g / 45) * 45) % 360 + 360) % 360;
const RUMBO = { 0: 'al frente', 45: 'en diagonal, delante a la izquierda', 90: 'a la izquierda', 135: 'en diagonal, detrás a la izquierda', 180: 'hacia el fondo, de espaldas al frente', 225: 'en diagonal, detrás a la derecha', 270: 'a la derecha', 315: 'en diagonal, delante a la derecha' };
const RUMBOC = { 0: 'Frente', 45: 'Diagonal izquierda', 90: 'Izquierda', 135: 'Atrás izquierda', 180: 'Atrás', 225: 'Atrás derecha', 270: 'Derecha', 315: 'Diagonal derecha' };
function nomTec(s) {
  if (['zuki', 'zukij', 'zukig'].includes(s.t)) return cap((s.t === 'zukij' ? 'jodan ' : s.t === 'zukig' ? 'gedan ' : '') + (parejo(s.st) ? 'choku-zuki' : s.tl === s.l ? 'oi-zuki' : 'gyaku-zuki')) + ' ' + LADO[s.tl];
  const n = ['age', 'yokou', 'gedan', 'uchiu', 'soete'].includes(s.t) && !parejo(s.st) && !s.st.startsWith('shiko') && s.tl !== s.l ? 'Gyaku ' + TXT[s.t][0].toLowerCase() : TXT[s.t][0];
  return n + (SINLADO.has(s.t) ? '' : ' ' + LADO[s.tl]);
}
const nomPaso = (s) => (s.k ? GTXT[s.k][0] + ' y ' + nomTec(s).replace(/^./, (c) => c.toLowerCase()) : nomTec(s));
function giroDe(d) {
  const a = Math.abs(d), l = d > 0 ? 'la izquierda' : 'la derecha'; if (a < 20) return '';
  if (a >= 340) return 'Da la vuelta completa por ' + l; if (a > 180) return `Gira por la espalda ${a === 270 ? 'tres cuartos de vuelta' : a + ' grados'} hacia ${l}`;
  return a === 180 ? 'Da media vuelta por ' + l : a === 90 ? 'Gira hacia ' + l : `Gira ${a} grados hacia ${l}`;
}
function pasoPie(x, l) { // qué hace un pie, visto desde la dirección nueva
  const s = x.s, g = ['naify', 'heikoy', 'naif'].includes(s.st) ? x.fin.by : s.g, d = men(x.fin.f[l].slice(0, 3), x.ini.f[l].slice(0, 3)), y = esc3(d, fw(g)), z = esc3(d, rt(g)), q = 'el pie ' + LADO[l];
  if (s.st === 'cruce') return q + ' cruza por delante del otro';
  if (['heisoku', 'musubi', 'juntoy'].includes(s.st)) return q + ' se junta con el otro';
  if (Math.abs(s.g - (x.g0 ?? s.g)) > 180) return q + ' pasa por detrás del otro y cae delante, en la dirección nueva';
  if (Math.hypot(y, z) < .12) return q + ' gira en su sitio';
  if (Math.abs(y) < .16 || (['naify', 'heikoy', 'naif', 'heiko'].includes(s.st) && Math.abs(z) >= Math.abs(y))) return q + ' se mueve hacia tu ' + (z > 0 ? 'derecha' : 'izquierda');
  const a = Math.abs(y); return q + (y > 0 ? (a > .55 ? ' da un paso adelante' : ' avanza medio paso') : a > .55 ? ' da un paso atrás' : ' retrocede medio paso');
}
function textoPies(x, g0) {
  const s = x.s, G = giroDe(s.g - g0), D = dtxt(s.st), O = [], quieto = G && ['naif', 'naify', 'cruce', 'heikoy', 'juntoy'].includes(s.st) && Math.abs(x.fin.by - x.ini.by) < 30; x.g0 = g0; if (quieto) O.push(`Gira solo la cabeza: miras ${RUMBO[mod(s.g)]}.`); else if (G) O.push(G + '.');
  if (s.salto) O.push('Salta y cae con las piernas cruzadas.');
  else if (s.k) { const d = men(x.fin.f[s.kl].slice(0, 3), x.ini.f[s.kl].slice(0, 3)), y = esc3(d, fw(s.g)); O.push(`${GTXT[s.k][0]} con la pierna ${LADA[s.kl]} ${s.kg !== undefined && Math.abs(corto(s.kg - s.g)) > 60 ? 'hacia ' + (RUMBOC[mod(s.kg)] || '').toLowerCase() + ' ' : ''}y ${y > .3 ? 'apóyala delante' : y < -.3 ? 'apóyala detrás' : 'vuelve a apoyarla'}.`); }
  else if (s.mv === 'a') O.push('Los dos pies se desplazan.');
  else if (s.mv) O.push(cap(pasoPie(x, s.mv)) + '.');
  else O.push('Los pies se quedan donde están.');
  const con = parejo(s.st) ? '' : s.st === 'shikoy' || s.st === 'kokutsuy' ? `, de lado, con el ${LADO[s.l]} hacia donde vas` : s.st === 'cruce' ? '' : `, con el ${LADO[s.l]} delante`;
  O.push(`Acabas en <button class="en" data-a="tec" data-x="P:${BASE[s.st] || s.st}">${D[0].toLowerCase()}</button>${con}.`); return O.join(' ');
}
const INICIO = { yoi: 'De pie en heiko-dachi, con los puños delante de los muslos. Saluda, di el nombre del kata en voz alta y ponte en posición.', bassai: 'Saluda y di el nombre. Junta los pies y cubre el puño derecho con la mano izquierda, delante del vientre.', naify: 'Saluda y di el nombre. Junta los pies y pon una mano abierta sobre la otra, delante del bajo vientre.', chudan: 'Saluda y di el nombre. Junta los pies y cubre el puño derecho con la mano izquierda, delante del pecho.' };
const filas = (F) => `<dl>${F.filter((x) => x && x[1]).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
function fichaPaso(k, i) { // explicación completa del paso i (‑1 = antes de empezar)
  const R = pasosDe(k), N = R.length - 1;
  if (i < 0) return `<h2>Antes de empezar</h2>${filas([['Cómo', INICIO[KATA[k].yoi || 'yoi']], ['Mirada', 'Al frente. Respira una vez y empieza cuando ya no te muevas.'], ['Colores', 'En el dibujo va en rojo el brazo o la pierna que trabaja. En el suelo, I es tu pie izquierdo y D el derecho.']])}`;
  const x = R[i], s = x.s, g0 = i ? R[i - 1].s.g : 0;
  if (s.c === 'F') return `<h2>Naore, el final</h2>${filas([['Cómo', 'Aguanta un momento la última postura con la mirada puesta: eso es zanshin. Después recoge los pies despacio, vuelve a la posición del principio y saluda.'], ['Fíjate', 'Tienes que acabar donde empezaste. Si te desvías mucho, algún paso ha sido más corto que los demás.']])}`;
  const T = TXT[s.t], n = NOTA[k]?.[s.c] || {}, G = s.k && GTXT[s.k], v = S.vari[k]?.[s.c], clave = k + ':' + s.c, nueva = !i || R[i - 1].s.st !== s.st;
  const E = [s.kiai && '<span class="et k">Kiai</span>', s.len && '<span class="et">Lento</span>', s.rap && '<span class="et">Seguido, sin pausa</span>', s.salto && '<span class="et">Salto</span>', v && '<span class="et">Adaptado a tu dojo</span>'].filter(Boolean).join('');
  return `<div>${E}<h2>${nomPaso(s)}</h2><p class="s">${cap(RUMBO[mod(s.g)])}</p></div>${filas([
    ['Pies', textoPies(x, g0)], G && ['Patada', `<button class="en" data-a="tec" data-x="G:${s.k}">${G[0]}, por fases</button>. ${G[2]} ${G[3]}`],
    ['Brazos', `<button class="en" data-a="tec" data-x="T:${s.t}">${T[0]}</button>, ${T[1]}. ${T[2]}`], n.x && ['Clave', n.x], ['Fíjate', T[3] + (nueva && !s.k ? ' ' + dtxt(s.st)[3] : '')], ['Error', T[4]],
    ['Para qué', n.b || T[5]], T[6] && ['Se llama', 'También ' + T[6] + '.'], n.v && ['Otros dojos', n.v]])}
    ${S.nota[clave] ? `<p class="caja"><b>Tu nota</b>${esc(S.nota[clave])}</p>` : ''}`;
}
const leePaso = (k, i) => { const R = pasosDe(k); if (i < 0) return INICIO[KATA[k].yoi || 'yoi']; const s = R[i].s; if (s.c === 'F') return 'Final. Vuelve al inicio y saluda.'; return `Paso ${s.c}. ${nomPaso(s)}, ${RUMBO[mod(s.g)]}. ${textoPies(R[i], i ? R[i - 1].s.g : 0).replace(/<[^>]+>/g, '')} ${s.kiai ? 'Con kiai.' : ''}`; };

/* demostración de una técnica, postura o patada: la hace a los dos lados */
const DEMO = {};
function demo(id) {
  if (DEMO[id]) return DEMO[id]; const [t, x] = id.split(':'), op = { st: 'moto', yoi: 'kamae' }; let p;
  if (t === 'G') p = [`1 0 moto:d <d k=${x}:d kamae:d`, `2 0 moto:i <i k=${x}:i kamae:i`];
  else if (t === 'P') { const par = parejo(x), quieta = ['heiko', 'musubi', 'heisoku', 'hachiji', 'uchihachi'].includes(x); op.st = ['heiko', 'hachiji', 'uchihachi'].includes(x) ? 'musubi' : 'heiko'; op.yoi = 'yoi'; p = par ? [`1 0 ${x} <d ${quieta ? 'yoi' : 'morohiki'}:d`] : [`1 0 ${x}:d <d kamae:d`, `2 0 ${x}:i <i kamae:i`]; }
  else if (DEMOT[x]) { const m = { i: 'd', d: 'i' }, z = DEMOT[x]; p = ['1 0 ' + z]; if (!SINLADO.has(x)) p.push('2 0 ' + z.replace(/([:<])([id])(?![a-z])/g, (_, a, b) => a + m[b])); if (z.startsWith('shiko:')) { op.st = 'shiko'; p = p.map((q) => q.replace(/ <./, '')); } }
  else { let s = null; for (const k of ['p1', 'p2', 'p3', 'p4', 'p5', 'bassai', 'jion', 'naif']) for (const pat of [0, 1]) s ||= KATA[k].p.trim().split('\n').map(lee).find((q) => q.t === x && !!q.k == pat && q.c !== 'F'); const st = s?.st || 'moto', l = s ? s.l : 'd', tl = s ? s.tl : 'd'; if (['naif', 'heiko', 'heisoku', 'musubi'].includes(st)) { op.st = st; p = [`1 0 ${st} ${x}:${tl}`, `2 0 ${st} ${x}:${otro(tl)}`]; } else p = [`1 0 ${st}:${l} <${l} ${x}:${tl}`, `2 0 ${st}:${otro(l)} <${otro(l)} ${x}:${otro(tl)}`]; if (SINLADO.has(x)) p = p.slice(0, 1); }
  return (DEMO[id] = compila(p.map(lee), op));
}
const demoCombi = (c) => (DEMO['c:' + c + combi(c).p] ??= compila(combi(c).p.split('|').map(lee), { st: 'moto', yoi: 'kamae' }));
const demoKumi = (k) => (DEMO['u:' + k] ??= [compila(KUMI[k].de.split('|').map(lee), {}), compila(KUMI[k].at.split('|').map(lee), { st: 'moto', yoi: 'kamae', y: KUMI[k].dist, g: 180 })]);
const sale = (id) => { const [t, x] = id.split(':'); return ANIM.filter((k) => pasosDe(k).some((r) => r.s.c !== 'F' && (t === 'T' ? (x === 'oi' || x === 'gyaku' ? r.s.t.startsWith('zuki') && !parejo(r.s.st) && (r.s.tl === r.s.l) === (x === 'oi') : r.s.t === x) : t === 'P' ? (BASE[r.s.st] || r.s.st) === x : r.s.k === x))); };
function fichaTec(id) {
  const [t, x] = id.split(':'), K = sale(id).map((k) => `<button class="en" data-a="kata" data-x="${k}">${nk(k)}</button>`);
  if (t === 'T') { const T = TXT[x]; return `<p>${cap(T[1])}.</p>${filas([['Cómo', T[2]], ['Fíjate', T[3]], ['Error', T[4]], ['Para qué', T[5]], T[6] && ['Se llama', 'También ' + T[6] + '.'], K.length && ['Sale en', lista(K) + '.']])}`; }
  if (t === 'P') { const T = DTXT[x]; return `${filas([['Pies', T[1]], ['Peso', T[2]], ['Fíjate', T[3]], ['Error', T[4]], K.length && ['Sale en', lista(K) + '.']])}`; }
  const T = GTXT[x]; return `<p>${cap(T[1])}.</p>${filas([['Cómo', T[2]], ['Fíjate', T[3]], ['Error', T[4]], ['Consejo', 'Empieza bajo y despacio, con una pared al lado. La altura llega sola.'], K.length && ['Sale en', lista(K) + '.']])}`;
}
const pasoCombi = (s, i, R) => { const g = giroDe(s.g - (i ? R[i - 1].s.g : 0)); return (g ? g + ': ' : '') + nomPaso(s) + ' en ' + dtxt(s.st)[0].toLowerCase(); };
