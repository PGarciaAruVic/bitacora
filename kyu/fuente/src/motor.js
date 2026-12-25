/* ================= MOTOR DEL MUÑECO =================
   Mundo en metros: x = derecha y y = frente de quien practica al empezar, z = arriba.
   Los giros van en grados y se acumulan: + a la izquierda, − a la derecha (así 225 gira por la espalda).
   Lados: 'i' izquierda, 'd' derecha. */

const RAD = Math.PI / 180;
const fw = (a) => [-Math.sin(a * RAD), Math.cos(a * RAD), 0], rt = (a) => [Math.cos(a * RAD), Math.sin(a * RAD), 0];
const mas = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], men = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], por = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const esc3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], largo = (a) => Math.hypot(a[0], a[1], a[2]);
const uni3 = (a) => { const l = largo(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const vec = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const lerp = (a, b, u) => a + (b - a) * u, mix = (a, b, u) => a.map((x, i) => lerp(x, b[i], u));
const otro = (l) => (l === 'i' ? 'd' : 'i'), sig = (l) => (l === 'd' ? 1 : -1);
const enEje = (p, a) => { const r = rt(a), f = fw(a); return [r[0] * p[0] + f[0] * p[1], r[1] * p[0] + f[1] * p[1], p[2] || 0]; }; // de local (derecha, delante, arriba) a mundo

// medidas del cuerpo
const TOB = .085, PIER = .405, MUS = .415, CAD = .095, TRO = .5, HOM = .19, BRA = .285, ANT = .255, PUNO = .06;

// Posturas con el pie izquierdo delante: [x, y, giro del pie, talón levantado]; p = cadera [x, y, altura]; b = giro del cuerpo respecto a la dirección
const DACHI = {
  heisoku: { i: [-.05, 0, 0], d: [.05, 0, 0], p: [0, -.01, .885] },
  musubi: { i: [-.035, 0, 30], d: [.035, 0, -30], p: [0, -.01, .885] },
  heiko: { i: [-.16, 0, 0], d: [.16, 0, 0], p: [0, -.01, .87] },
  heikoy: { i: [0, .16, -90], d: [0, -.16, -90], p: [-.01, 0, .87], b: -90 },
  moto: { i: [-.1, .29, 0], d: [.1, -.29, -30], p: [0, .04, .805] },
  zenkutsu: { i: [-.13, .43, 0], d: [.13, -.43, -35], p: [0, .1, .7] },
  shiko: { i: [-.42, 0, 42], d: [.42, 0, -42], p: [0, -.02, .6] },
  shikoy: { i: [0, .42, -48], d: [0, -.42, -132], p: [-.02, 0, .6], b: -90 },
  neko: { i: [-.02, .2, 0, .075], d: [.02, -.15, -35], p: [.01, -.1, .745] },
  kosa: { i: [0, .13, -12], d: [-.09, -.1, -18, .09], p: [0, .05, .735] },
  kokutsu: { i: [-.08, .42, 0], d: [.1, -.4, -62], p: [.03, -.17, .69] },
  kokutsuy: { i: [.02, .46, -38], d: [0, -.4, -115], p: [-.02, -.13, .635], b: -78 },
  renoji: { i: [-.02, .2, 0], d: [.02, -.12, -55], p: [0, -.02, .85] },
  sanchin: { i: [-.17, .13, -22], d: [.17, -.12, 12], p: [0, .01, .82] },
  naif: { i: [-.3, 0, -8], d: [.3, 0, 8], p: [0, 0, .77] },
  naify: { i: [0, .3, -98], d: [0, -.3, -82], p: [0, 0, .77], b: -90 },
  juntoy: { i: [0, .055, -90], d: [0, -.055, -90], p: [-.01, 0, .885], b: -90 },
  hachiji: { i: [-.16, 0, 35], d: [.16, 0, -35], p: [0, -.01, .87] },
  uchihachi: { i: [-.19, 0, -22], d: [.19, 0, 22], p: [0, -.01, .85] },
  teiji: { i: [0, .2, 0], d: [-.055, -.1, -90], p: [0, -.01, .85] },
  sagi: { i: [-.03, .13, 0, .33], d: [.03, 0, -25], p: [.03, -.01, .82] },
  cruce: { i: [-.12, .16, 90], d: [0, -.05, 90, .05], p: [-.03, .06, .8], b: 90 },
};
const espejoPie = (q) => [-q[0], q[1], -q[2], q[3] || 0];
function dachi(id, l) { // l = pie de delante
  const D = DACHI[id];
  if (l !== 'd') return { i: [...D.i, 0].slice(0, 4), d: [...D.d, 0].slice(0, 4), p: D.p, b: D.b || 0 };
  return { i: espejoPie(D.d), d: espejoPie(D.i), p: [-D.p[0], D.p[1], D.p[2]], b: -(D.b || 0) };
}

/* Brazos, escritos para el lado derecho. Cada mano: p = sitio respecto al centro de los hombros, e = hacia dónde cae el codo,
   s = 'p' puño o 'm' mano abierta, f = hacia dónde apuntan los dedos, n = hacia dónde mira la palma.
   Marco 'g': x derecha, y dirección del movimiento. Marco 't': pegado al tronco. h = giro del tronco que adelanta ese hombro. */
const HIKI = { t: 1, p: [.17, .02, -.41], e: [.15, -1, -.1] };
const PLEXO = { t: 1, p: [.03, .19, -.23], e: [1, -.3, -.7], s: 'm', f: [-.9, .45, .05], n: [0, 0, 1] };
const CRUZA = { t: 1, p: [-.14, .2, .02], e: [.5, .5, -1] }, BAJO = { t: 1, p: [.02, .3, -.38], e: [.5, -.2, -.6] };
const TEC = {
  yoi: { h: 0, a: { t: 1, p: [.2, .2, -.5], e: [.7, -.6, 0] }, o: { t: 1, p: [.2, .2, -.5], e: [.7, -.6, 0] } },
  rei: { h: 0, a: { t: 1, p: [.2, .02, -.56], e: [.3, -1, 0], s: 'm', f: [0, .1, -1], n: [-1, 0, 0] }, o: { t: 1, p: [.2, .02, -.56], e: [.3, -1, 0], s: 'm', f: [0, .1, -1], n: [-1, 0, 0] } },
  kamae: { h: 40, a: { p: [.08, .5, -.04], e: [.3, -.2, -1] }, o: { t: 1, p: [.04, .22, -.24], e: [.6, -.4, -.7] } },
  zuki: { h: 6, a: { p: [0, .64, -.2], e: [.5, -.3, -1] }, o: HIKI, pa: HIKI, po: { p: [0, .5, -.18], e: [.5, -.2, -1] } },
  zukij: { h: 6, a: { p: [0, .62, .1], e: [.5, -.3, -1] }, o: HIKI, pa: HIKI, po: { p: [0, .5, 0], e: [.5, -.2, -1] } },
  zukig: { h: 6, a: { p: [0, .54, -.42], e: [.5, -.3, -.6] }, o: HIKI, pa: HIKI, po: { p: [0, .5, -.18], e: [.5, -.2, -1] } },
  ura: { h: 10, a: { p: [.03, .42, -.2], e: [.3, -.6, -1] }, o: HIKI, pa: HIKI, po: { p: [0, .5, -.18], e: [.5, -.2, -1] } },
  kagi: { h: 0, a: { t: 1, p: [-.16, .27, -.2], e: [1, .35, 0] }, o: HIKI, pa: HIKI, po: { p: [0, .4, -.18], e: [.5, -.2, -1] } },
  age: { h: 38, a: { p: [-.05, .34, .24], e: [1, -.1, -.55] }, o: HIKI, pa: { t: 1, p: [.06, .24, -.25], e: [.6, -.4, -.8] }, po: { p: [0, .42, .12], e: [.5, -.1, -1] } },
  yokou: { h: 40, a: { p: [.17, .52, -.02], e: [.05, -.25, -1] }, o: HIKI, pa: { t: 1, p: [-.13, .22, -.28], e: [.6, .3, -.8] }, po: { p: [0, .48, -.12], e: [.5, -.2, -1] } },
  uchiu: { h: 30, a: { p: [.02, .5, .02], e: [.2, -.2, -1] }, o: HIKI, pa: { t: 1, p: [.33, .12, .12], e: [.8, -.2, -.6] }, po: { p: [0, .5, -.15], e: [.5, -.2, -1] } },
  gedan: { h: 42, a: { p: [.16, .45, -.49], e: [.5, -.4, -.2] }, o: HIKI, pa: CRUZA, po: BAJO },
  shuto: { h: 45, a: { p: [.14, .5, -.05], e: [.2, -.2, -1], s: 'm', f: [.02, .42, .9], n: [-.55, .8, -.2] }, o: PLEXO, pa: { t: 1, p: [-.13, .18, .06], e: [.4, .5, -1], s: 'm', f: [-.6, -.2, .8], n: [-.3, -1, 0] }, po: { p: [0, .52, -.12], e: [.5, -.2, -1], s: 'm', f: [0, 1, 0], n: [0, 0, -1] } },
  shutob: { h: 30, a: { p: [.08, .5, -.46], e: [.4, -.4, -.2], s: 'm', f: [0, .55, -.83], n: [-.2, .8, .5] }, o: PLEXO, pa: { t: 1, p: [-.12, .18, .08], e: [.4, .5, -1], s: 'm', f: [-.6, -.2, .8], n: [-.3, -1, 0] }, po: { p: [0, .45, -.3], e: [.5, -.2, -1], s: 'm', f: [0, .8, -.6], n: [0, 0, -1] } },
  otoshi: { h: 45, a: { p: [.09, .52, -.17], e: [.4, -.3, -1] }, o: HIKI, pa: { t: 1, p: [.02, .22, .3], e: [1, .2, 0] }, po: { p: [0, .48, -.2], e: [.5, -.2, -1] } },
  yokot: { h: 0, y: 14, a: { p: [0, .77, -.01], e: [.1, -.4, -1] }, o: HIKI, pa: { t: 1, p: [-.13, .22, -.05], e: [.4, .5, -.8] }, po: { t: 1, p: [-.02, .34, -.2], e: [.6, -.2, -.8] } },
  uraken: { h: 25, y: 30, a: { p: [.02, .54, .06], e: [.2, -.2, -1] }, o: HIKI, pa: { t: 1, p: [-.05, .2, -.12], e: [.6, .2, -.8] }, po: { p: [0, .4, -.22], e: [.6, -.2, -.8], s: 'm', f: [.9, .3, 0], n: [0, 0, -1] } },
  urakens: { h: 0, a: { p: [.04, .5, .04], e: [.2, -.1, -1] }, o: { p: [.16, .32, -.22], e: [.8, .2, -.4] }, pa: { t: 1, p: [.02, .2, -.1], e: [.6, .2, -.8] }, po: { t: 1, p: [.1, .26, -.3], e: [.8, .1, -.5] } },
  tettsuiy: { h: 0, y: 10, a: { p: [.02, .69, .02], e: [.1, -.3, -1] }, o: { t: 1, p: [-.02, .26, -.24], e: [.8, .1, -.4] }, pa: { t: 1, p: [-.1, .24, .02], e: [.4, .5, -.8] }, po: { t: 1, p: [-.02, .26, -.24], e: [.8, .1, -.4] } },
  nukite: { h: 8, a: { p: [0, .62, -.16], e: [.4, -.3, -1], s: 'm', f: [0, 1, .05], n: [-1, 0, 0] }, o: { p: [-.12, .33, -.27], e: [1, .1, -.2], s: 'm', f: [-1, .25, 0], n: [0, 0, -1] }, pa: { ...HIKI, s: 'm', f: [0, 1, 0], n: [-1, 0, 0] }, po: { p: [0, .46, -.2], e: [.6, -.1, -.7], s: 'm', f: [-.7, .7, 0], n: [0, 0, -1] } },
  soete: { h: 42, a: { p: [.17, .52, -.01], e: [.05, -.25, -1] }, o: { p: [-.09, .34, -.22], e: [1, -.2, -.6] }, pa: { t: 1, p: [-.1, .2, -.3], e: [.6, .3, -.8] }, po: { t: 1, p: [-.05, .16, -.32], e: [.8, -.4, -.4] } },
  soetey: { h: 42, a: { p: [.12, .5, .04], e: [.05, -.25, -1] }, o: { p: [-.04, .42, -.05], e: [1, -.1, -.7], s: 'm', f: [-.25, .1, 1], n: [-1, .1, 0] }, pa: { t: 1, p: [-.05, .2, -.3], e: [.6, .3, -.8] }, po: { t: 1, p: [-.05, .2, -.24], e: [.8, -.2, -.5], s: 'm', f: [-.5, .3, .8], n: [-1, 0, 0] } },
  jujig: { h: 0, a: { p: [-.05, .52, -.4], e: [1, -.3, 0] }, o: { p: [-.05, .52, -.43], e: [1, -.3, 0] }, pa: { ...HIKI }, po: { ...HIKI } },
  jujij: { h: 0, a: { p: [-.04, .44, .25], e: [1, 0, -.5], s: 'm', f: [-.35, .1, .95], n: [0, 1, 0] }, o: { p: [-.04, .46, .25], e: [1, 0, -.5], s: 'm', f: [-.35, .1, .95], n: [0, 1, 0] }, pa: { p: [-.02, .3, -.12], e: [1, -.1, -.5] }, po: { p: [-.02, .3, -.12], e: [1, -.1, -.5] } },
  ryowan: { h: 35, a: { p: [.13, .52, .02], e: [.1, -.2, -1] }, o: { p: [-.02, .12, .28], e: [1, -.4, .1] }, pa: { t: 1, p: [-.12, .2, -.2], e: [.5, .3, -.8] }, po: { t: 1, p: [.1, .24, -.1], e: [.8, 0, -.6] } },
  nagate: { h: 18, a: { p: [.02, .5, -.14], e: [.5, -.2, -1] }, o: { t: 1, p: [-.13, .17, .03], e: [.2, .7, -1] }, pa: { t: 1, p: [.24, .12, .28], e: [1, -.3, 0] }, po: { p: [.1, .5, .02], e: [.1, -.2, -1] } },
  haiwan: { h: 40, a: { p: [.13, .48, .08], e: [.1, -.2, -1], s: 'm', f: [.05, .15, 1], n: [0, 1, 0] }, o: { p: [.02, .14, .27], e: [1, -.4, .1], s: 'm', f: [-.85, .2, .5], n: [0, 1, .2] }, pa: { t: 1, p: [-.1, .2, -.24], e: [.5, .3, -.8], s: 'm', f: [-.3, .6, .6], n: [0, 0, 1] }, po: { t: 1, p: [.06, .24, -.2], e: [.8, 0, -.6], s: 'm', f: [-.3, .6, .6], n: [0, 0, 1] } },
  hasami: { h: 0, a: { p: [.17, .4, -.02], e: [.05, -.3, -1] }, o: { p: [.17, .34, -.47], e: [.6, -.4, -.2] }, pa: { t: 1, p: [-.12, .24, -.36], e: [.6, .2, -.6] }, po: { t: 1, p: [-.13, .22, .02], e: [.5, .5, -1] } },
  koshi: { h: 0, a: HIKI, o: { t: 1, p: [-.13, .15, -.36], e: [.6, .5, -1] }, pa: { t: 1, p: [.1, .3, -.2], e: [.6, -.3, -.8] }, po: { t: 1, p: [-.04, .32, -.18], e: [.6, .2, -.8] } },
  mizu: { h: 0, a: HIKI, o: { t: 1, p: [-.1, .25, -.19], e: [1, .25, 0] }, pa: { t: 1, p: [.1, .3, -.2], e: [.6, -.3, -.8] }, po: { p: [-.05, .4, -.15], e: [.8, .2, -.6] } },
  manos: { h: 0, a: { t: 1, p: [.17, .06, -.42], e: [1, .05, 0] }, o: { t: 1, p: [.17, .06, -.42], e: [1, .05, 0] } },
  hijiu: { h: 0, y: 34, a: { t: 1, p: [.17, .06, -.42], e: [1, .3, 0] }, o: { t: 1, p: [.17, .06, -.42], e: [1, -.2, 0] } },
  ushiro: { h: -12, a: { t: 1, p: [-.2, .07, .13], e: [.2, 1, -.4] }, o: { t: 1, p: [.2, .06, -.36], e: [.2, -1, .15] }, pa: HIKI, po: { t: 1, p: [.02, .34, -.22], e: [.6, -.2, -.8] } },
  agesh: { h: 32, a: { p: [.02, .55, .1], e: [.6, -.1, -.8], s: 'm', f: [-.25, .8, .55], n: [-.1, -.3, 1] }, o: { p: [.02, .27, .28], e: [1, -.1, -.3], s: 'm', f: [-.9, .2, .35], n: [0, 1, 0] }, pa: { t: 1, p: [.3, .02, .16], e: [.8, -.5, -.3], s: 'm', f: [-.1, .1, 1], n: [0, 1, 0] }, po: { p: [-.05, .4, -.42], e: [.6, -.2, -.3], s: 'm', f: [0, .6, -.8], n: [0, .6, .8] } },
  hiji: { h: 34, yo: 58, a: { p: [-.16, .23, -.1], e: [.4, 1, .15] }, o: { p: [.03, .43, -.09], e: [1, -.1, -.5], s: 'm', f: [-.75, .1, .65], n: [0, -1, 0] }, pa: HIKI, po: { p: [0, .55, -.08], e: [.6, -.1, -.8], s: 'm', f: [-.5, .5, .7], n: [-.6, -.6, 0] } },
  kakiwake: { h: 0, a: { p: [.23, .45, -.02], e: [.1, -.3, -1] }, o: { p: [.23, .45, -.02], e: [.1, -.3, -1] }, pa: { t: 1, p: [-.05, .26, -.1], e: [.7, .1, -.7] }, po: { t: 1, p: [-.05, .29, -.1], e: [.7, .1, -.7] } },
  agarra: { h: 0, a: { p: [.1, .5, .14], e: [.5, -.2, -1], s: 'm', f: [-.2, .7, .65], n: [-1, 0, 0] }, o: { p: [.1, .5, .14], e: [.5, -.2, -1], s: 'm', f: [-.2, .7, .65], n: [-1, 0, 0] }, pa: { p: [.18, .4, -.1], e: [.4, -.2, -1], s: 'm', f: [.1, .4, .9], n: [0, 0, 1] }, po: { p: [.18, .4, -.1], e: [.4, -.2, -1], s: 'm', f: [.1, .4, .9], n: [0, 0, 1] } },
  jala: { h: 0, a: { p: [.17, .22, -.42], e: [.6, -.8, 0] }, o: { p: [.17, .22, -.42], e: [.6, -.8, 0] } },
  osaem: { h: 0, a: { t: 1, p: [.05, .27, -.18], e: [1, -.2, -.5], s: 'm', f: [-.5, .85, .1], n: [0, 0, -1] }, o: { t: 1, p: [-.01, .3, -.23], e: [1, -.2, -.5], s: 'm', f: [-.4, .9, .1], n: [0, 0, 1] } },
  haishu: { h: 25, y: 20, a: { p: [.03, .64, -.04], e: [.2, -.2, -1], s: 'm', f: [.1, 1, .12], n: [-1, 0, 0] }, o: HIKI, pa: { t: 1, p: [-.13, .22, -.05], e: [.4, .5, -.8], s: 'm', f: [-.5, .5, .6], n: [0, -1, 0] }, po: { t: 1, p: [.05, .3, -.3], e: [.6, -.2, -.8] } },
  tsukiage: { h: 20, a: { p: [.1, .3, .3], e: [.2, .5, -1] }, o: { p: [-.07, .3, .0], e: [1, .1, -.6] }, pa: { t: 1, p: [.1, .22, -.3], e: [.5, -.5, -.8] }, po: { t: 1, p: [.02, .22, -.3], e: [.5, -.5, -.8] } },
  manji: { h: 0, a: { p: [.02, .5, -.45], e: [.3, -.2, -.3] }, o: { p: [0, -.44, .27], e: [0, -1, -.5] }, pa: { t: 1, p: [-.13, .22, .1], e: [.4, .5, -.8] }, po: { p: [0, .2, -.36], e: [.4, -.2, -.6] } },
  uchiut: { h: 0, y: 34, a: { p: [.02, .52, .06], e: [.2, -.2, -1] }, o: HIKI, pa: { t: 1, p: [.34, .08, .18], e: [.8, -.2, -.6] }, po: { t: 1, p: [-.02, .34, -.12], e: [.6, -.2, -.8] } },
  sukuib: { h: 0, y: 28, a: { p: [.02, .5, -.3], e: [.3, -.2, -1], s: 'm', f: [-.1, .85, .5], n: [0, -.4, 1] }, o: HIKI, pa: { t: 1, p: [.3, .1, -.3], e: [.8, -.3, -.4], s: 'm', f: [.2, .6, -.6], n: [0, 1, 0] }, po: { t: 1, p: [-.02, .34, -.2], e: [.6, -.2, -.8] } },
  sukui: { h: 0, y: 30, a: { p: [.02, .44, -.5], e: [.4, -.2, -.4] }, o: HIKI, pa: { t: 1, p: [-.05, .26, .1], e: [.6, .4, -.7] }, po: { t: 1, p: [-.02, .34, -.2], e: [.6, -.2, -.8] } },
  sukuia: { h: 0, a: { p: [.05, .4, .2], e: [.2, -.1, -1] }, o: HIKI },
  sukuio: { h: 30, a: { p: [.1, .4, -.46], e: [.5, -.3, -.4] }, o: HIKI, pa: { t: 1, p: [-.05, .3, .26], e: [.7, .2, -.6] }, po: { t: 1, p: [-.02, .34, -.2], e: [.6, -.2, -.8] } },
  kakete: { h: 42, a: { p: [.13, .54, -.02], e: [.15, -.2, -1], s: 'm', f: [.1, .6, .75], n: [.25, .75, -.6] }, o: { p: [-.05, .36, -.2], e: [1, -.2, -.6], s: 'm', f: [-.45, .85, 0], n: [0, 0, 1] }, pa: { t: 1, p: [-.08, .24, -.22], e: [.5, .4, -.8], s: 'm', f: [-.3, .6, .7], n: [0, 0, 1] }, po: { p: [-.02, .48, 0], e: [.6, -.2, -.8], s: 'm', f: [0, .4, .9], n: [0, 1, 0] } },
  shotei: { h: 22, a: { p: [.01, .62, -.1], e: [.4, -.2, -1], s: 'm', f: [0, .15, 1], n: [0, 1, 0] }, o: { p: [.05, .38, -.06], e: [.6, -.2, -.8], s: 'm', f: [-.2, .5, .8], n: [0, .8, -.4] }, pa: { ...HIKI, s: 'm', f: [0, .8, .4], n: [0, 0, 1] }, po: { p: [.02, .52, 0], e: [.5, -.2, -.9], s: 'm', f: [0, .4, .9], n: [0, 1, 0] } },
  wa: { h: 0, a: { p: [.1, .22, .33], e: [1, -.1, -.1] }, o: { p: [.1, .22, .33], e: [1, -.1, -.1] }, pa: { t: 1, p: [.02, .3, -.2], e: [.8, 0, -.6] }, po: { t: 1, p: [.02, .3, -.2], e: [.8, 0, -.6] } },
  hasamit: { h: 0, a: { p: [.09, .54, -.24], e: [.8, -.2, -.5] }, o: { p: [.09, .54, -.24], e: [.8, -.2, -.5] }, pa: { t: 1, p: [.42, .1, .05], e: [.6, -.4, -.4] }, po: { t: 1, p: [.42, .1, .05], e: [.6, -.4, -.4] } },
  yokoz: { h: 0, y: 12, a: { p: [0, .79, -.12], e: [.1, -.3, -1] }, o: HIKI, pa: HIKI, po: { t: 1, p: [-.02, .36, -.2], e: [.6, -.2, -.8] } },
  yokom: { h: 0, y: 8, a: { p: [0, .79, -.06], e: [.1, -.3, -1] }, o: { t: 1, p: [-.17, .28, -.14], e: [1, .35, 0] }, pa: { t: 1, p: [-.1, .2, -.38], e: [.5, .3, -1] }, po: HIKI },
  kagig: { h: 0, y: 14, a: { p: [.02, .5, -.45], e: [.4, -.2, -.3] }, o: { p: [-.02, .24, -.24], e: [1, .4, 0] }, pa: { t: 1, p: [-.13, .22, .06], e: [.4, .5, -.8] }, po: HIKI },
  yama: { h: 14, a: { p: [-.02, .5, .13], e: [.4, -.1, -1] }, o: { p: [-.01, .5, -.25], e: [.4, -.3, -1] }, pa: { t: 1, p: [-.1, .15, -.33], e: [.6, .5, -1] }, po: HIKI },
  soeteg: { h: 34, a: { p: [.12, .47, -.44], e: [.4, -.3, -.3] }, o: { p: [-.13, .22, -.12], e: [1, .3, -.4] }, pa: { t: 1, p: [-.12, .22, .06], e: [.4, .5, -.9] }, po: { t: 1, p: [-.12, .2, -.2], e: [.9, .3, -.4] } },
  urakenj: { h: 20, a: { p: [.03, .54, .1], e: [.2, -.1, -1] }, o: { p: [-.09, .34, -.16], e: [1, .1, -.5] }, pa: { t: 1, p: [.02, .16, .1], e: [.8, .3, -.4] }, po: { t: 1, p: [-.08, .24, -.2], e: [.9, .2, -.4] } },
  alas: { h: 0, a: { p: [.64, .1, .02], e: [0, -.4, -1] }, o: { p: [.64, .1, .02], e: [0, -.4, -1] }, pa: { t: 1, p: [-.08, .3, -.05], e: [.8, .1, -.6] }, po: { t: 1, p: [-.08, .33, -.05], e: [.8, .1, -.6] } },
  jujic: { h: 0, a: { p: [-.05, .44, .2], e: [1, 0, -.6] }, o: { p: [-.05, .46, .2], e: [1, 0, -.6] }, pa: { ...HIKI }, po: { ...HIKI } },
  yokozu: { h: 24, a: { p: [.0, .62, -.2], e: [.5, -.3, -1] }, o: { p: [.17, .5, -.02], e: [.05, -.25, -1] }, pa: HIKI, po: { t: 1, p: [-.12, .22, -.26], e: [.6, .3, -.8] } },
  chudan: { h: 0, a: { t: 1, p: [.03, .27, -.13], e: [1, -.1, -.4], s: 'm', f: [-.4, .3, .85], n: [-1, 0, 0] }, o: { t: 1, p: [.03, .27, -.13], e: [1, -.1, -.4] } },
  bassai: { h: 0, a: { t: 1, p: [.02, .24, -.42], e: [1, -.4, -.2] }, o: { t: 1, p: [.02, .27, -.41], e: [1, -.4, -.2], s: 'm', f: [-.6, .4, -.5], n: [0, -1, 0] } },
  naify: { h: 0, a: { t: 1, p: [.03, .22, -.47], e: [1, -.4, 0], s: 'm', f: [-.5, .3, -.8], n: [0, 1, 0] }, o: { t: 1, p: [.03, .25, -.47], e: [1, -.4, 0], s: 'm', f: [-.5, .3, -.8], n: [0, 1, 0] } },
  sotoy: { h: 0, yo: 34, a: { p: [-.04, .46, -.02], e: [-.2, -.2, -1] }, o: { t: 1, p: [-.02, .26, -.25], e: [.8, .1, -.4] }, pa: { t: 1, p: [.2, .28, .04], e: [.6, -.2, -.8] }, po: { t: 1, p: [-.02, .26, -.25], e: [.8, .1, -.4] } },
  sokutog: { h: 0, a: HIKI, o: HIKI },
  shutou: { h: 22, a: { p: [.02, .58, .08], e: [.6, -.1, -.8], s: 'm', f: [-.2, .9, .35], n: [0, -.2, 1] }, o: HIKI, pa: { t: 1, p: [.3, .02, .16], e: [.8, -.5, -.3], s: 'm', f: [-.1, .1, 1], n: [0, 1, 0] }, po: { p: [0, .5, -.12], e: [.5, -.2, -1] } },
  morohiki: { h: 0, a: HIKI, o: HIKI },
  tetj: { h: 36, a: { p: [.02, .62, .04], e: [.1, -.3, -1] }, o: HIKI, pa: { t: 1, p: [-.13, .22, -.02], e: [.4, .5, -.8] }, po: { t: 1, p: [-.02, .34, -.2], e: [.6, -.2, -.8] } },
  nukig: { h: 20, a: { p: [.02, .5, -.45], e: [.4, -.3, -.3], s: 'm', f: [0, .75, -.65], n: [0, .6, .75] }, o: { t: 1, p: [-.1, .16, .06], e: [.5, .4, -1], s: 'm', f: [-.4, 0, .9], n: [-1, 0, 0] }, pa: { ...HIKI, s: 'm', f: [0, .9, -.2], n: [0, 0, 1] }, po: { t: 1, p: [.16, .3, .04], e: [.4, .2, -1], s: 'm', f: [-.2, .3, .9], n: [-1, 0, 0] } },
  osae: { h: 12, a: { p: [.0, .4, -.22], e: [.9, -.1, -.4], s: 'm', f: [-.75, .65, 0], n: [0, 0, -1] }, o: HIKI, pa: { t: 1, p: [.06, .26, .04], e: [.8, -.1, -.6], s: 'm', f: [-.5, .8, .2], n: [0, 0, -1] } },
  nagashi: { h: 16, a: { p: [-.06, .24, .06], e: [.4, .1, -1], s: 'm', f: [-.5, .1, .85], n: [-1, -.2, 0] }, o: HIKI, pa: { t: 1, p: [.2, .36, -.02], e: [.4, -.2, -1], s: 'm', f: [-.1, .4, .9], n: [-1, 0, 0] } },
};
/* Técnicas sueltas, que no salen en los katas dibujados */
const ATRAS = { t: 1, p: [.18, -.08, -.33], e: [.1, -1, .25] };
Object.assign(TEC, {
  oi: TEC.zuki, gyaku: TEC.zuki, haishuu: TEC.haishu,
  kizami: { h: 36, a: { p: [.06, .74, .06], e: [.5, -.3, -1] }, o: HIKI, pa: { t: 1, p: [.1, .3, -.12], e: [.5, -.4, -1] }, po: { t: 1, p: [.08, .24, -.22], e: [.6, -.5, -.8] } },
  tate: { h: 6, a: { p: [.02, .57, -.17], e: [.1, -.3, -1] }, o: HIKI, pa: HIKI, po: { p: [0, .5, -.18], e: [.5, -.2, -1] } },
  furi: { h: 26, a: { p: [-.05, .5, .12], e: [1, .1, .05] }, o: HIKI, pa: { t: 1, p: [.4, .06, -.12], e: [.7, -.7, -.2] }, po: { p: [0, .48, -.12], e: [.5, -.2, -1] } },
  agez: { h: 16, a: { p: [.02, .42, .07], e: [.15, -.1, -1] }, o: HIKI, pa: HIKI, po: { p: [0, .46, -.16], e: [.5, -.2, -1] } },
  morote: { h: 0, a: { p: [.09, .6, -.18], e: [.5, -.3, -1] }, o: { p: [.09, .6, -.18], e: [.5, -.3, -1] }, pa: HIKI, po: HIKI },
  haito: { h: 26, a: { p: [-.02, .53, .1], e: [1, -.1, -.35], s: 'm', f: [-.45, .9, .05], n: [0, 0, -1] }, o: HIKI, pa: { t: 1, p: [.42, .04, -.14], e: [.6, -.7, -.3], s: 'm', f: [.5, .8, 0], n: [0, 0, -1] }, po: { p: [0, .48, -.12], e: [.5, -.2, -1] } },
  hijiy: { h: 0, a: { t: 1, p: [-.02, .2, -.07], e: [1, .05, .05] }, o: HIKI, pa: { t: 1, p: [-.2, .2, -.04], e: [.3, 1, -.3] }, po: { t: 1, p: [.02, .3, -.2], e: [.7, -.1, -.6] } },
  hijit: { h: 32, a: { p: [.12, .1, .16], e: [0, 1, .45] }, o: HIKI, pa: HIKI, po: { p: [0, .48, -.12], e: [.5, -.2, -1] } },
  hijib: { h: -14, a: ATRAS, o: { t: 1, p: [.05, .26, -.2], e: [.8, -.2, -.6], s: 'm', f: [-.7, .6, .3], n: [0, -1, 0] }, pa: { p: [.04, .5, -.16], e: [.5, -.3, -1] }, po: { t: 1, p: [.08, .26, -.24], e: [.7, -.3, -.7] } },
  hijio: { h: 16, a: { p: [.05, .3, .09], e: [.05, .35, -1] }, o: HIKI, pa: { t: 1, p: [.16, .16, .44], e: [.5, .5, .2] }, po: { p: [0, .46, .02], e: [.5, -.2, -1] } },
  mawau: { h: 0, a: { p: [.06, .47, .02], e: [.4, -.2, -1], s: 'm', f: [0, .2, 1], n: [0, 1, 0] }, o: { p: [.06, .45, -.42], e: [.8, -.4, -.2], s: 'm', f: [0, .35, -1], n: [0, 1, .2] }, pa: { t: 1, p: [-.06, .28, -.34], e: [.7, .1, -.6], s: 'm', f: [-.5, .6, -.4], n: [0, 0, -1] }, po: { t: 1, p: [-.02, .3, .1], e: [.6, .1, -1], s: 'm', f: [-.3, .2, .9], n: [0, 1, 0] } },
  shoteiu: { h: 22, a: { p: [-.01, .44, -.03], e: [.3, -.2, -1], s: 'm', f: [-.1, .3, 1], n: [-1, .3, 0] }, o: HIKI, pa: { t: 1, p: [.36, .18, .02], e: [.7, -.3, -.8], s: 'm', f: [.1, .3, 1], n: [-.8, .6, 0] }, po: { p: [0, .46, -.15], e: [.5, -.2, -1] } },
  koken: { h: 22, a: { p: [.03, .42, .2], e: [.4, -.2, -1], s: 'm', f: [0, .45, -.9], n: [0, -.9, -.45] }, o: HIKI, pa: { t: 1, p: [.04, .26, -.3], e: [.6, -.4, -.8], s: 'm', f: [0, .7, -.7], n: [0, -.7, -.7] }, po: { p: [0, .46, -.02], e: [.5, -.2, -1] } },
});
const nada = (m) => ({ t: m.t, p: m.p, e: m.e, s: m.s || 'p', f: m.f || [0, 1, 0], n: m.n || [0, 0, -1] });

// Patadas (pierna derecha). r = rodilla recogida, x = extensión: pie [x, y, altura] desde la cadera; k = hacia dónde va la rodilla; f = hacia dónde apunta el pie
const GERI = {
  mae: { r: [.03, .26, .5], x: [0, .82, .93], k: [.05, 1, .8], f: [0, .55, .83], inc: -9 },
  hiza: { r: [.03, .12, .52], x: [.02, .2, .56], k: [0, 1, 1], f: [0, .5, -.87], inc: -4 },
  mika: { r: [.3, .34, .56], x: [-.06, .62, .84], k: [.6, 1, .6], f: [-.75, .35, .55], inc: -8 },
  yoko: { r: [.05, .22, .56], x: [0, .95, .86], k: [.1, 1, .7], f: [-.9, .35, -.1], inc: -4, lat: 14, y: 80 },
  mawa: { r: [.34, .12, .78], x: [-.04, .88, .94], k: [1, .5, .5], f: [-.55, .8, .1], inc: -4, lat: 16, y: 50 },
  ushi: { r: [.03, .1, .5], x: [.02, .8, .82], k: [0, .4, -1], f: [0, -.2, -1], inc: 34, y: -178 },
  fumi: { r: [.05, .22, .6], x: [.03, .3, .56], k: [.2, 1, .9], f: [0, .8, -.4], inc: 0 },
  kansetsu: { r: [.05, .22, .56], x: [0, .72, .44], k: [.1, 1, .7], f: [-.9, .35, -.1], inc: -2, lat: 8, y: 76 },
  uramawa: { r: [.02, .3, .7], x: [.1, .84, 1.02], k: [.2, 1, .7], f: [.5, .1, .85], inc: -4, lat: 18, y: 66 },
  uramika: { r: [-.14, .3, .5], x: [.16, .66, .88], k: [-.2, 1, .8], f: [.65, .3, .7], inc: -8 },
  ashiba: { r: [.24, .16, .26], x: [-.12, .62, .17], k: [.5, 1, .4], f: [-.85, .4, .3], inc: -2, y: 28 },
  nami: { r: [-.08, .1, .3], x: [-.2, .2, .5], k: [.9, .7, .2], f: [-.85, .4, .1], inc: 0, y: 90 },
};

/* ---------- de la secuencia escrita a poses ---------- */
// «1 90 neko:i <i otoshi:i kiai» = número, dirección, postura:pie de delante, pie que se mueve, técnica:lado…
function lee(txt) {
  const T = txt.trim().split(/\s+/), s = { c: T[0], g: +T[1], tec: [] };
  [s.st, s.l] = T[2].split(':'); s.l ||= 'i';
  for (const t of T.slice(3)) {
    if (t[0] === '<') { s.mv = t[1]; if (t.length > 2) s.des = t.slice(2).split(',').map(Number); }
    else if (t.startsWith('kt=')) [s.kt, s.ktl] = t.slice(3).split(':'); else if (t.startsWith('k=')) { const [k, r] = t.slice(2).split(':'), [l, g] = r.split('@'); s.k = k; s.kl = l; if (g) s.kg = +g; }
    else if (t === 'kiai' || t === 'len' || t === 'rap' || t === 'salto') s[t] = 1;
    else { const [id, l] = t.split(':'); s.t = id; s.tl = l || 'd'; }
  }
  return s;
}
const giraManos = (m, l) => (l === 'd' ? m : { ...m, p: [-m.p[0], m.p[1], m.p[2]], e: [-m.e[0], m.e[1], m.e[2]], f: [-m.f[0], m.f[1], m.f[2]], n: [-m.n[0], m.n[1], m.n[2]] });
// pasa una mano al marco del tronco
function aTronco(m, g, ty) {
  if (m.t) return { p: m.p, e: m.e, s: m.s, f: m.f, n: m.n };
  const a = (g - ty) * RAD, c = Math.cos(a), s = Math.sin(a), R = (q) => [q[0] * c - q[1] * s, q[0] * s + q[1] * c, q[2]];
  return { p: R(m.p), e: R(m.e), s: m.s, f: R(m.f), n: R(m.n) };
}
function manosDe(t, l, g, ty, prep) {
  const T = TEC[t], a = giraManos(nada((prep && T.pa) || T.a), l), o = giraManos(nada((prep && T.po) || T.o), otro(l));
  return { [l]: aTronco(a, g, ty), [otro(l)]: aTronco(o, g, ty) };
}
const troncoDe = (s, D) => { const T = TEC[s.t], k = sig(s.tl); if (D.b) return s.g + D.b - Math.sign(D.b) * (s.tl === s.l ? T.y ?? 16 : T.yo ?? 6); return s.g + k * T.h; };

const quieto = (x, y, g = 0, st = 'heiko', t = 'yoi') => { // pose de partida
  const s = { g, st, l: 'i', t, tl: t === 'kamae' ? 'i' : 'd' }; return arma(s, null, [x, y]);
};
function arma(s, pies, centro) { // postura final de un paso; pies = dónde están ahora
  const D = dachi(s.st, s.l), G = (q) => enEje([q[0], q[1], 0], s.g);
  let O;
  if (centro) O = [centro[0], centro[1], 0];
  else {
    const mv = s.mv, piv = mv === 'i' ? 'd' : mv === 'd' ? 'i' : s.st === 'neko' || s.st === 'moto' || s.st === 'zenkutsu' || s.st === 'kokutsu' ? otro(s.l) : null;
    if (mv === 'a' || !piv) { const c = por(mas(pies.i, pies.d), .5), m = G(por(mas([...D.i.slice(0, 2), 0], [...D.d.slice(0, 2), 0]), .5)), e = s.des ? enEje([s.des[0], s.des[1], 0], s.g) : [0, 0, 0]; O = mas(men([c[0], c[1], 0], m), e); }
    else O = men([pies[piv][0], pies[piv][1], 0], G(D[piv]));
  }
  const pie = (q) => { const w = mas(O, G(q)), r = q[3] || 0, a = Math.asin(Math.min(.9, r / .17)); return [w[0], w[1], TOB + r, s.g + q[2], a / RAD]; };
  const ty = troncoDe(s, D), by = D.b ? s.g + D.b : s.g + (ty - s.g) * .45, pe = mas(O, G(D.p));
  let hy = s.mira ?? s.g; hy = Math.max(ty - 88, Math.min(ty + 88, hy));
  return { pe: [pe[0], pe[1], D.p[2]], by, ty, inc: s.t === 'rei' ? 0 : 2, lat: 0, hy, f: { i: pie(D.i), d: pie(D.d) }, m: manosDe(s.t, s.tl, s.g, ty), O };
}
const suave = (u) => u * u * (3 - 2 * u), golpe = (u) => 1 - (1 - u) ** 2.6, lineal = (u) => u;

// compila la secuencia: por cada paso, sus fotogramas clave desde la pose anterior
function compila(pasos, op = {}) {
  let P = quieto(op.x || 0, op.y || 0, op.g || 0, op.st || 'heiko', op.yoi || 'yoi');
  const ini = P, R = [];
  for (const s of pasos) {
    const fin = arma(s, P.f), K = [], len = s.len ? 2 : 1, vuel = s.k && GERI[s.k].y < -90 ? -360 * sig(s.kl) : 0;
    const mueve = ['i', 'd'].filter((l) => Math.hypot(fin.f[l][0] - P.f[l][0], fin.f[l][1] - P.f[l][1]) > .05), T = TEC[s.t];
    if (s.k) {
      const kl = s.kl, a = otro(kl), Z = GERI[s.k], q = (v) => giraManos({ p: v, e: v, f: v, n: v }, kl).p, gg = s.kg ?? s.g, yb = gg + sig(kl) * (Z.y || 0), vu = Z.y < -90 ? -360 * sig(kl) : 0;
      const base = P.f[a], ty = Z.y ? yb : gg, pe = [base[0] + fw(gg)[0] * .02, base[1] + fw(gg)[1] * .02, .845];
      const pata = (v, f) => { const w = mas([pe[0], pe[1], 0], enEje([q(v)[0], q(v)[1], 0], gg)); return { a: [w[0], w[1], v[2], vu ? yb : gg, 0], dir: uni3(enEje(q(f), gg)), k: uni3(enEje(q(Z.k), gg)) }; };
      const mk = (v, inc, f) => { const x = pata(v, f); return { ...P, pe, by: gg + (ty - gg) * .7, ty, inc: inc, lat: (Z.lat || 0) * sig(kl) * (inc === 0 ? .4 : 1), hy: Math.max(ty - 88, Math.min(ty + 88, gg + vu)), f: { [a]: [base[0], base[1], TOB, gg - sig(kl) * (Z.y ? -Math.min(80, Z.y * .8) : -18), 0], [kl]: x.a }, aire: { l: kl, dir: x.dir, k: x.k, u: 1 }, m: s.kt ? manosDe(s.kt, s.ktl, gg, ty) : s.k === 'hiza' ? manosDe('jala', 'd', gg, ty) : P.m }; };
      K.push({ d: .42 * len, p: mk(Z.r, 0, [0, .3, -.95]), e: suave }, { d: .2 * len, p: mk(Z.x, Z.inc, Z.f), e: golpe, pega: 1 }, { d: .2 * len, p: mk(Z.r, 0, [0, .3, -.95]), e: suave });
    }
    if (T.pa || mueve.length) {
      const g0 = s.k ? fin : P, giro = fin.ty - P.ty, tp = lerp(P.ty, fin.ty, .55) - (T.pa && !DACHI[s.st].b ? sig(s.tl) * 26 : 0), f = {};
      for (const l of ['i', 'd']) {
        const a = P.f[l], b = fin.f[l], o = P.f[otro(l)];
        if (mueve.includes(l)) { const m = mix(a, b, .55), hacia = Math.abs(giro) > 100 || Math.hypot(a[0] - b[0], a[1] - b[1]) > .7 ? .3 : 0; f[l] = [lerp(m[0], o[0], hacia), lerp(m[1], o[1], hacia), TOB + (s.salto ? .32 : .05), m[3], 14]; }
        else f[l] = [lerp(a[0], b[0], .5), lerp(a[1], b[1], .5), s.salto ? TOB + .3 : lerp(a[2], b[2], .5), lerp(a[3], b[3], .55), lerp(a[4], b[4], .5)];
      }
      const pe = [lerp(P.pe[0], fin.pe[0], .5), lerp(P.pe[1], fin.pe[1], .5), Math.min(.86, (P.pe[2] + fin.pe[2]) / 2 + (s.salto ? .22 : 0))];
      K.push({ d: (s.k ? .26 : mueve.length ? .5 : .34) * len, p: { ...fin, pe, by: lerp(P.by, fin.by, .5), ty: tp, hy: lerp(g0.hy, fin.hy, .8), f, m: T.pa ? manosDe(s.t, s.tl, s.g, fin.ty, 1) : mezclaManos(P.m, fin.m, .5) }, e: suave });
    }
    if (vuel) { const c = K[K.length - 1], h = K[2].p; for (const v of ['by', 'ty', 'hy']) c.p[v] = lerp(h[v], fin[v] + vuel, .5); for (const l of ['i', 'd']) c.p.f[l][3] = lerp(h.f[l][3], fin.f[l][3] + vuel, .5); } // sigue girando hacia el mismo lado
    K.push({ d: (s.len ? 1.3 : .3), p: vuel ? giraPose(fin, vuel) : fin, e: s.len ? suave : golpe, pega: !s.len });
    R.push({ s, K, fin, ini: P, dur: K.reduce((t, k) => t + k.d, 0) });
    P = fin;
  }
  R.ini = ini;
  if (op.cierra && R.length) cierraCamino(R, ini);
  return R;
}
const mezclaManos = (a, b, u) => Object.fromEntries(['i', 'd'].map((l) => [l, { p: mix(a[l].p, b[l].p, u), e: mix(a[l].e, b[l].e, u), f: mix(a[l].f, b[l].f, u), n: mix(a[l].n, b[l].n, u), s: u < .5 ? a[l].s : b[l].s }]));
// un kata empieza y acaba en el mismo sitio: reparte la diferencia entre todos los pasos
function cierraCamino(R, ini) {
  const u = R[R.length - 1].fin, ex = u.pe[0] - ini.pe[0], ey = u.pe[1] - ini.pe[1], N = R.length;
  const corre = (p, k) => { p.pe = [p.pe[0] - ex * k, p.pe[1] - ey * k, p.pe[2]]; for (const l of ['i', 'd']) p.f[l] = [p.f[l][0] - ex * k, p.f[l][1] - ey * k, ...p.f[l].slice(2)]; };
  R.forEach((x, n) => x.K.forEach((k, j) => { const c = { ...k.p, f: { ...k.p.f } }; corre(c, (n + (j + 1) / x.K.length) / N); k.p = c; }));
  R.forEach((x, n) => { x.fin = x.K[x.K.length - 1].p; x.ini = n ? R[n - 1].fin : ini; });
}
function entrePoses(a, b, u) {
  const f = {}; for (const l of ['i', 'd']) f[l] = mix(a.f[l], b.f[l], u);
  const A = a.aire, B = b.aire, w = A || B;
  const aire = w ? { l: w.l, dir: A && B ? uni3(mix(A.dir, B.dir, u)) : w.dir, k: w.k, u: A && B ? 1 : A ? 1 - u : u } : null;
  return { pe: mix(a.pe, b.pe, u), by: lerp(a.by, b.by, u), ty: lerp(a.ty, b.ty, u), inc: lerp(a.inc, b.inc, u), lat: lerp(a.lat, b.lat, u), hy: lerp(a.hy, b.hy, u), f, m: mezclaManos(a.m, b.m, u), aire };
}
function enTiempo(x, t) { // pose de un paso compilado a los t segundos
  let a = x.ini;
  for (const k of x.K) { if (t < k.d) return entrePoses(a, k.p, k.e(Math.max(0, t / k.d))); t -= k.d; a = k.p; }
  return x.fin;
}

/* ---------- huesos ---------- */
function dosHuesos(a, b, l1, l2, polo) {
  const v = men(b, a), D = Math.min((l1 + l2) * .9995, Math.max(Math.abs(l1 - l2) + .01, largo(v))), u = uni3(v), c = (l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), h = l1 * Math.sqrt(Math.max(0, 1 - c * c));
  let q = men(polo, por(u, esc3(polo, u))); if (largo(q) < 1e-4) q = vec(u, [1, .01, 0]); q = uni3(q);
  return { m: mas(a, mas(por(u, l1 * c), por(q, h))), b: mas(a, por(u, D)) };
}
function huesos(P) {
  const rb = rt(P.by), J = {}; let z = P.pe[2];
  for (const l of ['i', 'd']) { // que ninguna pierna apoyada tenga que estirarse de más
    if (P.aire && P.aire.l === l && P.aire.u > .5) continue;
    const c = mas(P.pe, por(rb, sig(l) * CAD)), d = Math.hypot(c[0] - P.f[l][0], c[1] - P.f[l][1]), M = (MUS + PIER) * .998;
    if (d < M) z = Math.min(z, P.f[l][2] + Math.sqrt(M * M - d * d));
  }
  const pe = [P.pe[0], P.pe[1], z]; J.pe = pe;
  for (const l of ['i', 'd']) {
    const c = mas(pe, por(rb, sig(l) * CAD)), a = P.f[l].slice(0, 3), en = P.aire && P.aire.l === l ? P.aire : null;
    let polo = fw(P.f[l][3] * .75 + P.by * .25); if (Math.abs(P.f[l][3] - P.by) > 100) polo = fw(P.f[l][3]);
    if (en) polo = uni3(mix(polo, en.k, en.u));
    const x = dosHuesos(c, a, MUS, PIER, polo), an = P.f[l][4] * RAD, y = fw(P.f[l][3]);
    let dir = [y[0] * Math.cos(an), y[1] * Math.cos(an), -Math.sin(an)]; if (en) dir = uni3(mix(dir, en.dir, en.u));
    J[l] = { cad: c, rod: x.m, tob: x.b, dir };
  }
  const f = fw(P.ty), r = rt(P.ty), si = Math.sin(P.inc * RAD), sl = Math.sin(P.lat * RAD), arr = uni3([f[0] * si - r[0] * sl, f[1] * si - r[1] * sl, Math.cos(P.inc * RAD) * Math.cos(P.lat * RAD)]);
  const pecho = mas(pe, por(arr, TRO)); J.pecho = pecho; J.arr = arr; J.f = f; J.r = r; J.fb = fw(P.by); J.rb = rb;
  const A = (q) => mas(mas(por(r, q[0]), por(f, q[1])), por(arr, q[2]));
  for (const l of ['i', 'd']) {
    const h = mas(pecho, mas(por(r, sig(l) * HOM), por(arr, -.02))), m = P.m[l], x = dosHuesos(h, mas(pecho, A(m.p)), BRA, ANT + PUNO, uni3(A(m.e)));
    Object.assign(J[l], { hom: h, cod: x.m, man: x.b, mun: mas(x.m, por(uni3(men(x.b, x.m)), ANT)), s: m.s, df: uni3(A(m.f)), dn: uni3(A(m.n)) });
  }
  J.cab = mas(pecho, mas(por(arr, .195), por(f, .02))); J.cara = fw(P.hy);
  return J;
}

/* ---------- dibujo ---------- */
// cámara: az = desde dónde miro (0 de frente, 180 desde atrás), el = altura en grados
function camara(az, el, centro, W, H, S) {
  const c = fw(az), r = rt(az), ce = Math.cos(el * RAD), se = Math.sin(el * RAD), R = [-r[0], -r[1], 0], C = [c[0] * ce, c[1] * ce, se], U = [-c[0] * se, -c[1] * se, ce], F = 7.5;
  return { S, C, pr: (q) => { const v = men(q, centro), z = esc3(v, C), k = F / Math.max(1, F - z); return [W / 2 + esc3(v, R) * k * S, H / 2 - esc3(v, U) * k * S, z, k * S]; } };
}
const n1 = (x) => Math.round(x * 10) / 10;
function capsula(a, b, ra, rb) { // contorno de dos círculos unidos
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy);
  if (d <= Math.abs(ra - rb) + .01) { const [c, r] = ra > rb ? [a, ra] : [b, rb]; return circ(c, r); }
  const an = Math.atan2(dy, dx), f = Math.acos((ra - rb) / d), p = (c, r, t) => n1(c[0] + r * Math.cos(t)) + ' ' + n1(c[1] + r * Math.sin(t));
  return `M${p(a, ra, an + f)}A${n1(ra)} ${n1(ra)} 0 ${f < Math.PI / 2 ? 1 : 0} 1 ${p(a, ra, an - f)}L${p(b, rb, an - f)}A${n1(rb)} ${n1(rb)} 0 ${f < Math.PI / 2 ? 0 : 1} 1 ${p(b, rb, an + f)}Z`;
}
const circ = (c, r) => `M${n1(c[0] - r)} ${n1(c[1])}a${n1(r)} ${n1(r)} 0 1 0 ${n1(2 * r)} 0a${n1(r)} ${n1(r)} 0 1 0 ${n1(-2 * r)} 0Z`;
function envuelve(cs) { // envolvente de varios círculos
  const P = []; for (const [x, y, r] of cs) for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * Math.PI; P.push([x + r * Math.cos(a), y + r * Math.sin(a)]); }
  P.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), mitad = (L) => { const h = []; for (const p of L) { while (h.length > 1 && cr(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } h.pop(); return h; };
  return 'M' + [...mitad(P), ...mitad([...P].reverse())].map((p) => n1(p[0]) + ' ' + n1(p[1])).join('L') + 'Z';
}
const PIEL = '#e7b48f', TINTA = '#241617', GI = '#ffffff', GIS = '#ebe3dc', PELO = '#3b2b28', ROJO = '#d8453d';
/* Devuelve las piezas ya ordenadas de atrás a delante. op.act = partes que se marcan en rojo ('bi','bd','pi','pd'), op.obi = color del cinturón */
const PINTA = { pelo: PELO, mono: 1 }; // aspecto de quien practica: se cambia en Ajustes
function figura(P, cam, op = {}) {
  const J = huesos(P), L = [], S = cam.S, act = op.act || [], gi = op.gi || GI, gis = op.gis || GIS, g = Math.max(1, .011 * S), pr = cam.pr;
  const pon = (z, d, fill, st = TINTA, w = g) => L.push({ z, d, fill, st, w });
  const tubo = (a, b, ra, rb, fill, st, dz = 0) => { const p = pr(a), q = pr(b); pon((p[2] + q[2]) / 2 + dz, capsula(p, q, ra * p[3], rb * q[3]), fill, st); };
  const obi = op.obi || '#1b1b1f', deFrente = esc3(J.fb, cam.C), zp = pr(mas(J.pe, por(J.arr, .2)))[2];
  for (const l of ['i', 'd']) {
    const q = J[l], hot = act.includes('p' + l), lejos = pr(q.cad)[2] < pr(J.pe)[2] - .02, c = hot ? '#f4b8b1' : lejos ? gis : gi, bajo = mas(q.rod, por(men(q.tob, q.rod), .78));
    // pie: talón, punta
    const tal = mas(q.tob, mas(por(q.dir, -.05), [0, 0, 0])), sue = q.tob[2] < .2 ? Math.max(.032, q.tob[2] - .055) : null;
    const T1 = sue !== null ? [tal[0], tal[1], Math.max(.036, q.tob[2] - .045)] : mas(q.tob, por(uni3(men(q.tob, q.rod)), .035)), pun = mas(T1, por(q.dir, .2)), P2 = sue !== null ? [pun[0], pun[1], Math.max(.028, pun[2])] : pun;
    tubo(mas(q.rod, por(men(q.tob, q.rod), .7)), q.tob, .042, .036, hot ? ROJO : PIEL, TINTA, -.01); tubo(T1, P2, .042, .032, hot ? ROJO : PIEL, TINTA, -.01);
    const c1 = pr(q.cad), r1 = pr(q.rod), zm = (c1[2] + r1[2]) / 2;
    pon(r1[2] - c1[2] < .17 ? Math.min(zm, zp - .07) : zm, capsula(c1, r1, .108 * c1[3], .086 * r1[3]), c); tubo(q.rod, bajo, .086, .08, c, TINTA, .012);
  }
  // tronco, faldón y cinturón
  const cin = mas(J.pe, por(J.arr, .075)), W = (k, h, r) => { const o = mas(J.pe, por(J.arr, h)), a = mix(J.rb, J.r, Math.min(1, h / TRO)); return pr(mas(o, por(uni3(a), k))).concat(r); };
  const cs = (l) => l.map(([k, h, r]) => { const p = W(k, h, r); return [p[0], p[1], r * p[3]]; });
  pon(zp - .06, envuelve([...cs([[-.075, .07, .085], [.075, .07, .085]]), ...['i', 'd'].map((l) => { const p = pr(mas(J[l].cad, por(men(J[l].rod, J[l].cad), .3))); return [p[0], p[1], .118 * p[3]]; })]), gi);
  pon(zp, envuelve(cs([[-.07, .08, .085], [.07, .08, .085], [-.12, .4, .085], [.12, .4, .085], [-.15, .475, .055], [.15, .475, .055]])), gi);
  const banda = (h, w) => { const o = mas(J.pe, por(J.arr, h)), N = 9, pts = []; for (let i = 0; i <= N; i++) { const a = (i / N) * Math.PI, d = mas(por(J.rb, Math.cos(a) * .158), por(J.fb, Math.sin(a) * .115 * (deFrente >= 0 ? 1 : -1))); pts.push(pr(mas(o, d))); } return { d: 'M' + pts.map((p) => n1(p[0]) + ' ' + n1(p[1])).join('L'), w: w * S }; };
  const b1 = banda(.085, .05); pon(zp + .001, b1.d, 'none', TINTA, b1.w + g * 2); pon(zp + .002, b1.d, 'none', obi, b1.w);
  if (deFrente > -.15) { // solapas y nudo
    const nu = mas(cin, por(J.fb, .125)), cu = mas(J.pecho, mas(por(J.f, .05), por(J.arr, .02)));
    const lin = (a, b, z, c = '#b9a9a0', w = g * 1.3) => { const p = pr(a), q = pr(b); pon(z, `M${n1(p[0])} ${n1(p[1])}L${n1(q[0])} ${n1(q[1])}`, 'none', c, w); };
    if (deFrente > .05) { lin(mas(cu, por(J.r, -.07)), mas(mas(cin, por(J.fb, .12)), por(J.rb, .05)), zp + .003); lin(mas(cu, por(J.r, .07)), mas(mas(cin, por(J.fb, .12)), por(J.rb, .0)), zp + .003); }
    for (const k of [-1, 1]) { const a = nu, b = mas(mas(nu, por(J.rb, k * .055)), mas(por(J.fb, .03), [0, 0, -.2])); lin(a, b, zp + .004, TINTA, .045 * S + g * 2); lin(a, b, zp + .005, obi, .045 * S); }
    const p = pr(nu); pon(zp + .006, circ(p, .032 * p[3]), obi);
  }
  // cabeza
  tubo(mas(J.pecho, por(J.arr, -.01)), mas(J.cab, por(J.arr, -.06)), .055, .05, PIEL, TINTA, .02);
  const ca = pr(mas(J.cab, mas(por(J.cara, .028), por(J.arr, -.012)))), pe = pr(mas(J.cab, mas(por(J.cara, -.022), por(J.arr, .022)))), zc = pr(J.cab)[2] + .05, cf = esc3(J.cara, cam.C);
  const cara = () => { pon(zc + (cf > 0 ? .01 : -.01), circ(ca, .098 * ca[3]), PIEL); if (cf > .1) for (const k of [-1, 1]) { const e = pr(mas(J.cab, mas(mas(por(J.cara, .118), por(rt(P.hy), k * .036)), por(J.arr, .004)))); pon(zc + .012, circ(e, .0115 * e[3]), TINTA, 'none', 0); } const nz = pr(mas(J.cab, mas(por(J.cara, .135), por(J.arr, -.022)))); if (cf > -.45 && cf < .8) pon(zc + (cf > 0 ? .013 : -.011), circ(nz, .018 * nz[3]), PIEL); };
  const pelo = op.pelo || PINTA.pelo; cara(); pon(zc, circ(pe, .112 * pe[3]), pelo);
  if ((op.mono ?? PINTA.mono) !== 0) { const mo = pr(mas(J.cab, mas(por(J.cara, -.125), por(J.arr, .075)))); pon(zc + (cf < 0 ? .014 : -.02), circ(mo, .046 * mo[3]), pelo); }
  // brazos
  for (const l of ['i', 'd']) {
    const q = J[l], hot = act.includes('b' + l), lejos = pr(q.hom)[2] < pr(J.pecho)[2] - .02, c = hot ? '#f4b8b1' : lejos ? gis : gi, piel = hot ? ROJO : PIEL, man = mas(q.cod, por(men(q.mun, q.cod), .7)), dz = .03;
    tubo(mas(q.cod, por(men(q.mun, q.cod), .6)), q.mun, .042, .034, piel, TINTA, dz);
    if (q.s === 'm') { // mano abierta: una paleta con grosor
      const w = uni3(vec(q.dn, q.df)), a = q.mun, pt = (k, u) => pr(mas(a, mas(por(q.df, u), por(w, k)))), C = [pt(-.03, 0), pt(-.042, .06), pt(-.036, .15), pt(0, .18), pt(.036, .15), pt(.042, .06), pt(.03, 0)], z = pr(mas(a, por(q.df, .09)))[2] + dz + .02, pu = pt(.066, .075), d = 'M' + C.map((p) => n1(p[0]) + ' ' + n1(p[1])).join('L') + 'Z';
      pon(z, d, piel, TINTA, .026 * S + g * 2); pon(z + .0005, d, piel, piel, .026 * S); const m0 = pt(.03, .035); pon(z - .0005, capsula(m0, pu, .015 * S, .012 * S), piel);
    } else { const p = pr(q.man); pon(p[2] + dz + .02, capsula(pr(mas(q.mun, por(uni3(men(q.man, q.mun)), .02))), p, .042 * p[3], .05 * p[3]), piel); }
    tubo(q.hom, q.cod, .078, .066, c, TINTA, dz * .6); tubo(q.cod, man, .066, .06, c, TINTA, dz + .004);
  }
  L.sort((a, b) => a.z - b.z);
  return L;
}
// planta del pie en el suelo
const enSuelo = (f) => f[2] < TOB + .12;
function huella(f, cam, fill, st) {
  const y = fw(f[3]), r = rt(f[3]), c = [f[0], f[1], 0], q = (k, u) => cam.pr(mas(c, mas(por(y, u), por(r, k)))), pts = [];
  for (const [k, u] of [[0, -.085], [.04, -.07], [.034, 0], [.054, .1], [.042, .18], [0, .195], [-.042, .18], [-.054, .1], [-.034, 0], [-.04, -.07]]) pts.push(q(k, u));
  const N = pts.length, m = (i) => { const a = pts[i % N], b = pts[(i + 1) % N]; return n1((a[0] + b[0]) / 2) + ' ' + n1((a[1] + b[1]) / 2); }; // contorno redondeado
  return { d: 'M' + m(0) + pts.map((_, i) => { const q = pts[(i + 1) % N]; return 'Q' + n1(q[0]) + ' ' + n1(q[1]) + ' ' + m(i + 1); }).join('') + 'Z', fill, st, w: 1.5 };
}
const linea3 = (cam, a, b, st, w) => { const p = cam.pr(a), q = cam.pr(b); return { d: `M${n1(p[0])} ${n1(p[1])}L${n1(q[0])} ${n1(q[1])}`, fill: 'none', st, w }; };
function flecha(cam, o, g, l, st, w = .05) { // flecha en el suelo
  const f = fw(g), r = rt(g), q = (k, u) => cam.pr(mas(o, mas(por(f, u), por(r, k)))), P = [q(-w, 0), q(-w, l - .13), q(-w * 2.4, l - .13), q(0, l), q(w * 2.4, l - .13), q(w, l - .13), q(w, 0)];
  return { d: 'M' + P.map((p) => n1(p[0]) + ' ' + n1(p[1])).join('L') + 'Z', fill: st, st: 'none', w: 0 };
}
const aSvg = (L) => L.map((s) => `<path d="${s.d}" fill="${s.fill}"${s.st && s.st !== 'none' ? ` stroke="${s.st}" stroke-width="${n1(s.w)}" stroke-linejoin="round" stroke-linecap="round"` : ''}/>`).join('');
function aLienzo(x, L) { x.lineJoin = x.lineCap = 'round'; for (const s of L) { const p = new Path2D(s.d); if (s.fill && s.fill !== 'none') { x.fillStyle = s.fill; x.fill(p); } if (s.st && s.st !== 'none') { x.strokeStyle = s.st; x.lineWidth = s.w; x.stroke(p); } } }
