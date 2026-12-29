import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/* ───────── Las doce técnicas ───────── */
const TECH = [
  ['noise', 'Ruido procedural', 'el papel blanco se vuelve nieve', 'Añade ruido procedural (fbm de varias octavas) al color de la nieve, a las rodadas, a los árboles y a la nieve pegada en el coche. Nada debe tener un color uniforme.'],
  ['normal', 'Mapas de normales', 'cada grano tiene relieve', 'Genera un mapa de normales a partir del mismo ruido y aplícalo a la nieve a tres escalas. Marca el dibujo del neumático dentro de las rodadas.'],
  ['rough', 'Rugosidad', 'el hielo brilla, la nieve no', 'Varía la rugosidad por zonas: nieve virgen mate, rodadas compactadas semibrillantes, pintura del coche pulida, cristal casi espejo y goma mate.'],
  ['ao', 'Oclusión ambiental', 'las cosas pesan sobre el suelo', 'Oscurece la luz ambiental donde no llega el cielo: bajo los coches, al pie de árboles y rocas, dentro de las rodadas y en el interior de las copas.'],
  ['hdri', 'Cielo HDRI', 'cae la tarde', 'Sustituye el cielo plano por uno de alto rango dinámico al atardecer, con nubes y sol bajo, y úsalo también como iluminación y reflejo de la escena.'],
  ['shadow', 'Sombras suaves', 'el bosque se tumba en la pista', 'Activa sombras de una luz direccional baja, con filtro suave, que sigan al coche. Los árboles deben proyectar sombras largas sobre la pista.'],
  ['refl', 'Reflejo planar', 'el lago se vuelve espejo', 'Dibuja la escena reflejada en el plano del lago helado y mézclala según el ángulo de visión, con grietas y manchas de nieve que rompan el espejo.'],
  ['sss', 'Dispersión interna', 'la nieve brilla por dentro', 'Simula la dispersión de luz bajo la superficie de la nieve: sombras azuladas, luz que envuelve los bordes y un brillo cálido a contraluz.'],
  ['part', 'Partículas', 'el aire también es nieve', 'Cambia las bolas de nieve por miles de partículas pequeñas: estela tras las ruedas según velocidad y derrape, y nevada fina alrededor de la cámara.'],
  ['vol', 'Luz volumétrica', 'el sol atraviesa el bosque', 'Añade rayos de sol en espacio de pantalla y una bruma que se tiña de cálido al mirar hacia el sol.'],
  ['blur', 'Desenfoque de movimiento', 'ahora sí corre', 'Aplica desenfoque de movimiento por píxel usando la profundidad y la cámara del fotograma anterior. El coche del jugador debe quedar nítido.'],
  ['grade', 'Etalonaje', 'ya es cine', 'Etalona la imagen final: curva fílmica, luces cálidas, sombras frías, un poco más de contraste, viñeta y grano muy leves.'],
].map(([id, name, line, prompt]) => ({ id, name, line, prompt }));
const on = {}, T = {}, U = {};
for (const t of TECH) { on[t.id] = false; T[t.id] = 0; U[t.id] = { value: 0 }; }

/* ───────── Utilidades ───────── */
const $ = id => document.getElementById(id);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const R0 = rng(7), PERM = new Float32Array(65536).map(() => R0());
function vn(x, y, p = 256) { // ruido de valor periódico
  const ix = Math.floor(x), iy = Math.floor(y); let fx = x - ix, fy = y - iy;
  fx *= fx * (3 - 2 * fx); fy *= fy * (3 - 2 * fy);
  const m = v => ((v % p) + p) % p, a = m(ix), b = m(ix + 1), c = m(iy) * 256, d = m(iy + 1) * 256;
  return mix(mix(PERM[a + c], PERM[b + c], fx), mix(PERM[a + d], PERM[b + d], fx), fy);
}
const col = (h) => new THREE.Color(h);

/* ───────── Render ───────── */
let quality = 1;
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.info.autoReset = false;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(58, 1, 0.3, 3000);
camera.layers.enable(1);
const SUN = new THREE.Vector3(0.30, 0.235, -1).normalize();
const uTime = { value: 0 };

/* ───────── Textura de ruido y normales ───────── */
const tNoise = (() => {
  const n = 512, h = new Float32Array(n * n), d = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    let v = 0, a = .5, p = 8;
    for (let o = 0; o < 6; o++) { v += a * vn(x / n * p, y / n * p + o * 0, p); a *= .52; p *= 2; }
    h[y * n + x] = v;
  }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = y * n + x, X = h[y * n + (x + 1) % n] - h[y * n + (x + n - 1) % n], Y = h[((y + 1) % n) * n + x] - h[((y + n - 1) % n) * n + x];
    d[i * 4] = clamp(.5 - X * 3.2) * 255; d[i * 4 + 1] = clamp(.5 - Y * 3.2) * 255; d[i * 4 + 2] = clamp((h[i] - .25) * 2) * 255;
    d[i * 4 + 3] = 255 * vn(x / n * 32 + 5, y / n * 32, 32);
  }
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 8; t.needsUpdate = true; return t;
})();
const uN = { value: tNoise };

/* ───────── Trazado ───────── */
const RACE = 5200, NS = 6600, HW = 130;
const LAKES = [{ a: 1230, b: 2050 }, { a: 3500, b: 4300 }];
const cx = new Float32Array(NS + 2), cz = new Float32Array(NS + 2), th = new Float32Array(NS + 2);
for (let i = 0, x = 0, z = 0; i < NS + 2; i++) {
  const w = ss(60, 260, i); th[i] = w * (.5 * Math.sin(i / 290) + .34 * Math.sin(i / 131 + 1));
  cx[i] = x; cz[i] = z; x += Math.sin(th[i]); z -= Math.cos(th[i]);
}
const at = (arr, s) => { s = clamp(s, 0, NS); const i = Math.floor(s); return mix(arr[i], arr[i + 1], s - i); };
const lakeS = s => { for (const l of LAKES) { const m = ss(l.a - 90, l.a + 60, s) * (1 - ss(l.b - 60, l.b + 90, s)); if (m > 0) return [m]; } return [0]; };
const roadY = s => (5 + 3 * Math.sin(s / 170) + 1.5 * Math.sin(s / 67)) * (1 - lakeS(s)[0]) + .1;
const lakeK = (s, u) => { const [m] = lakeS(s); if (!m) return 0; const v = Math.abs(u), w = 3.5 * vn(s * .04, 3); return m * ss(6.6 + w, 11 + w, v) * (1 - ss(52, 80, v)); };
function H(s, u) {
  const a = Math.abs(u); let y = roadY(s);
  if (a > 4.4) {
    const lump = vn(s * .42 + 40, u * .5) * .65 + vn(s * .13, u * .2 + 9) * .6;
    const [lm] = lakeS(s); y += (ss(4.4, 6.6, a) * (.35 + lump * .95) - ss(7.5, 13, a) * .45) * (1 - lm * .72);
    y += ss(9, 40, a) * (vn(s * .035, u * .035) - .35) * 5 + ss(38, 130, a) * 15 * (.6 + .8 * vn(s * .012, u * .02 + 5));
    y = Math.max(y, -.25); const k = lakeK(s, u); if (k) y = mix(y, -2, k);
  }
  return y;
}
const LAKE_Y = -.55;
const world = (s, u, o = new THREE.Vector3()) => { const t = at(th, s); return o.set(at(cx, s) + Math.cos(t) * u, 0, at(cz, s) + Math.sin(t) * u); };

/* ───────── Luces y cielo ───────── */
const sun = new THREE.DirectionalLight(0xffffff, 3);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 2.2; sun.shadow.bias = -.0006; sun.shadow.normalBias = .06;
Object.assign(sun.shadow.camera, { left: -46, right: 46, top: 46, bottom: -46, near: 1, far: 260 });
scene.add(sun, sun.target);
const hemi = new THREE.HemisphereLight(0xdcecff, 0xcfe0ee, 2.6); scene.add(hemi);

const SKY_GLSL = /* glsl */`
uniform float uHdri,uGrade; uniform vec3 uSun; uniform sampler2D tN; uniform float uTime;
vec3 skyCol(vec3 d,float disc){
  float h=max(d.y,0.);
  vec3 day=mix(vec3(.70,.83,.93),vec3(.30,.52,.76),smoothstep(0.,.55,h));
  float m=max(dot(d,uSun),0.);
  vec3 e=mix(vec3(.62,.60,.62),vec3(.16,.33,.62),smoothstep(0.,.5,h));
  e+=vec3(1.,.55,.26)*(pow(m,5.)*.55+pow(m,40.)*1.3)*exp(-h*1.2);
  vec2 p=d.xz/(d.y+.16);
  float c=texture2D(tN,p*.045+uTime*.0004).b*.6+texture2D(tN,p*vec2(.16,.11)).b*.4;
  float k=smoothstep(.42,.75,c)*smoothstep(.0,.16,d.y);
  vec3 cl=mix(vec3(.62,.62,.72),vec3(1.25,.92,.72),smoothstep(.75,.45,c)+pow(m,3.)*.6);
  e=mix(e,cl,k*.8);
  e+=vec3(1.,.72,.42)*disc*(smoothstep(.9993,.9998,m)*60.+pow(m,900.)*5.);
  return mix(day,e,uHdri);
}`;
const skyU = { uHdri: U.hdri, uGrade: U.grade, uSun: { value: SUN }, tN: uN, uTime, uDisc: { value: 1 } };
const skyMat = new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, depthTest: true, toneMapped: false,
  vertexShader: `varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*vec4(mat3(modelViewMatrix)*position,1.);gl_Position=p.xyww;}`,
  fragmentShader: `varying vec3 vD;uniform float uDisc;${SKY_GLSL}void main(){gl_FragColor=vec4(skyCol(normalize(vD),uDisc),1.);}`
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(100, 32, 24), skyMat); sky.frustumCulled = false; sky.renderOrder = 10;
{ // entorno HDR para luz y reflejos
  const s2 = new THREE.Scene(), m = skyMat.clone(); m.uniforms = { ...skyU, uHdri: { value: 1 }, uDisc: { value: 0 } };
  m.vertexShader = `varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`; m.depthTest = false;
  s2.add(new THREE.Mesh(sky.geometry, m));
  const g = new THREE.Mesh(new THREE.CircleGeometry(90, 32), new THREE.MeshBasicMaterial({ color: col(0x8d97ab) })); g.rotation.x = -Math.PI / 2; g.position.y = -4; g.renderOrder = 2; s2.add(g);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(s2, 0, .1, 200).texture; pm.dispose();
}
scene.environmentIntensity = 0;
scene.add(sky);

/* ───────── Material con parches GLSL ───────── */
const NCARS = 5, uCars = { value: Array.from({ length: NCARS }, () => new THREE.Vector4(0, 1e6, 1, 0)) };
const G_UNI = `uniform float uNoise,uNormal,uRough,uAo,uHdri,uSss,uTime;uniform vec3 uSun;uniform sampler2D tN;uniform vec4 uCars[${NCARS}];varying vec3 vW;varying vec3 vWN;\n`;
function patch(mat, { vhead = '', vert = '', head = '', color = '', rough = '', normal = '', ao = '', out = '', world = 'vec4 wp_=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwp_=instanceMatrix*wp_;\n#endif\nvW=(modelMatrix*wp_).xyz;', key }) {
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uNoise: U.noise, uNormal: U.normal, uRough: U.rough, uAo: U.ao, uHdri: U.hdri, uSss: U.sss, uTime, uSun: skyU.uSun, tN: uN, uCars });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;varying vec3 vWN;\n' + vhead)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + vert)
      .replace('#include <project_vertex>', '#include <project_vertex>\n{' + world + '\nvec3 n_=objectNormal;\n#ifdef USE_INSTANCING\nn_=mat3(instanceMatrix)*n_;\n#endif\nvWN=normalize(mat3(modelMatrix)*n_);}');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + G_UNI + head)
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + color)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + rough)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + normal)
      .replace('#include <aomap_fragment>', ao ? `{float ao_=1.;${ao}\nao_=mix(1.,ao_,uAo);reflectedLight.indirectDiffuse*=ao_;reflectedLight.indirectSpecular*=ao_;reflectedLight.directDiffuse*=mix(1.,ao_,.45);}` : '')
      .replace('#include <opaque_fragment>', out + '\n#include <opaque_fragment>');
  };
  mat.customProgramCacheKey = () => key; return mat;
}

/* ───────── Terreno ───────── */
const snowMat = patch(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 }), {
  key: 'snow',
  vhead: 'attribute vec4 aRoad;varying vec4 vR;', vert: 'vR=aRoad;',
  head: /* glsl */`varying vec4 vR;
  float line_(float a){return smoothstep(.36,.2,abs(abs(a)-.78));}
  float ruts(float u,float s){float w=.55*sin(s*.021)+.25*sin(s*.063);return max(line_(u-w),.75*line_(u+w*1.4-1.7*sin(s*.0113)));}
  vec4 n1_,n2_,n3_;float rut_,road_,far_;`,
  color: /* glsl */`
  n1_=texture2D(tN,vW.xz*.021);n2_=texture2D(tN,vW.xz*.13);n3_=texture2D(tN,vW.xz*.83);
  far_=exp(-length(vW-cameraPosition)*.022);
  float ed=(n2_.b-.5)*.5+(n3_.b-.5)*.22;
  rut_=ruts(vR.x+ed*.55,vR.y);road_=smoothstep(4.9,3.6,abs(vR.x)+ed*2.4);
  vec3 flat_=mix(vec3(.84,.91,.96),vec3(.76,.86,.92),smoothstep(4.8,4.3,abs(vR.x)));
  float g_=.80+.13*n1_.b+.10*n2_.b;
  vec3 sn=vec3(.93,.955,1.)*g_;
  sn=mix(sn,sn*vec3(.80,.85,.91)*(.82+.36*n3_.b),road_*.75);
  float broken=smoothstep(.25,.62,n2_.a*.45+n3_.b*.65);
  sn=mix(sn,vec3(.36,.43,.52)*(.75+.5*n3_.b),rut_*road_*mix(.35,.9,broken));
  float dirt=smoothstep(.80,.92,n2_.b*.55+n3_.a*.5)*road_;sn=mix(sn,vec3(.26,.24,.23),dirt*.5);
  diffuseColor.rgb*=mix(flat_,sn,uNoise);`,
  rough: `roughnessFactor=mix(1.,mix(.92,mix(.62,.30,rut_*n2_.a),road_),uRough);`,
  normal: /* glsl */`{
  float dn=.09;float ds=(ruts(vR.x+dn,vR.y)-ruts(vR.x-dn,vR.y))*.75*road_;
  vec3 sd=vec3(cos(vR.z),0.,sin(vR.z)),fw=vec3(sin(vR.z),0.,-cos(vR.z));
  float tr=sin(vR.y*36.+abs(fract(vR.x*2.7)-.5)*9.)*rut_*road_*smoothstep(.5,1.,far_*1.3);
  vec2 q=(n1_.rg-.5)*.5*(1.-road_*.6)+(n2_.rg-.5)*mix(1.5,.7,road_)+(n3_.rg-.5)*mix(.8,1.25,road_)*far_;
  vec3 wn=normalize(vWN+uNormal*(vec3(q.x,0.,q.y)*1.15+sd*ds+fw*tr*.17));
  normal=normalize((viewMatrix*vec4(wn,0.)).xyz);}`,
  ao: /* glsl */`ao_=vR.w*(1.-.38*rut_*road_)*mix(1.,.72+.5*n2_.b,.7);
  for(int i=0;i<${NCARS};i++){vec2 d=vW.xz-uCars[i].xy;vec2 p=vec2(d.x*uCars[i].z+d.y*uCars[i].w,-d.x*uCars[i].w+d.y*uCars[i].z);
   vec2 a=abs(p)-vec2(.72,1.8);ao_*=mix(.12,1.,smoothstep(-.35,.8,length(max(a,0.))+min(max(a.x,a.y),0.)));}`,
  out: /* glsl */`{vec3 V=normalize(cameraPosition-vW);vec3 N=inverseTransformDirection(normal,viewMatrix);
  float back=pow(max(dot(-V,uSun),0.),3.);float wrap=clamp((dot(N,uSun)+.55)/1.55,0.,1.);
  vec3 dirL=reflectedLight.directDiffuse;float lit=clamp(dot(dirL,vec3(.6)),0.,1.);
  float w=uSss*(1.-road_*.55);
  outgoingLight+=w*diffuseColor.rgb*(vec3(.045,.10,.22)*(1.-lit)*wrap*1.5+vec3(1.,.62,.36)*(.10*wrap+.42*back*(1.-abs(N.y)*.55)));
  outgoingLight*=mix(vec3(1.),vec3(.97,1.,1.05),w);
  float dist=length(cameraPosition-vW);vec2 c=floor(vW.xz*34.);float h=fract(sin(dot(c,vec2(12.9898,78.233)))*43758.5453);
  float tw=step(.988,h)*step(.6,fract(h*91.+dot(V,vec3(17.,9.,13.))));
  outgoingLight+=tw*uSss*lit*smoothstep(26.,5.,dist)*vec3(1.5,1.35,1.15);}`
});

/* ───────── Árboles ───────── */
const tBranch = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), r = rng(3);
  g.lineCap = 'round';
  const needles = (x, y, a, len, n, snow) => {
    for (let i = 0; i < n; i++) {
      const t = i / n, px = x + Math.cos(a) * len * t, py = y + Math.sin(a) * len * t, sd = i % 2 ? 1 : -1, L = (15 + r() * 9) * (1 - t * .5), b = a + sd * (.55 + r() * .5);
      const k = r(); g.strokeStyle = snow && k < .5 ? `rgb(${215 + r() * 40},${225 + r() * 30},242)` : `rgb(${26 + k * 26},${46 + k * 34},${36 + k * 18})`;
      g.lineWidth = snow && k < .5 ? 4.6 : 3.2; g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(b) * L, py + Math.sin(b) * L); g.stroke();
    }
  };
  g.strokeStyle = '#3a2b22'; g.lineWidth = 6; g.beginPath(); g.moveTo(128, 256); g.lineTo(128, 30); g.stroke();
  for (const snow of [0, 1]) {
    for (let y = 244; y > 26; y -= 13) { const w = 28 + 86 * Math.sin(Math.PI * clamp((256 - y) / 256 * .8 + .18)); for (const d of [-1, 1]) needles(128, y, -Math.PI / 2 + d * (.95 + r() * .2), w, snow ? 13 : 22, snow); }
    needles(128, 60, -Math.PI / 2, 48, 18, snow);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
})();
function pineGeo(seed, layers, per) {
  const r = rng(seed), P = [], N = [], UV = [], A = [], I = [];
  const quad = (a, b, c, d, n, a0, a1) => { const k = P.length / 3; for (const p of [a, b, c, d]) P.push(p.x, p.y, p.z), N.push(n.x, n.y, n.z); UV.push(0, 0, 1, 0, 1, 1, 0, 1); A.push(a0, a0, a1, a1); I.push(k, k + 1, k + 2, k, k + 2, k + 3); };
  for (let i = 0; i < layers; i++) {
    const t = i / (layers - 1), y = mix(.1, .96, t), R = mix(.205, .02, Math.pow(t, .85)) * (.82 + r() * .36), n = Math.max(3, Math.round(per * (1 - t * .4)));
    for (let j = 0; j < n; j++) {
      const a = (j + r() * .6) / n * Math.PI * 2 + i * 1.7, L = R * (.8 + r() * .4), droop = mix(.42, -.25, t) + r() * .16, W = L * .5 + .012;
      const o = new THREE.Vector3(Math.cos(a), 0, Math.sin(a)), sd = new THREE.Vector3(-o.z, 0, o.x), tip = o.clone().multiplyScalar(L).setY(y - L * droop), b = new THREE.Vector3(0, y + .008, 0);
      const nn = o.clone().multiplyScalar(.75).setY(.8).normalize(), roll = (r() - .5) * .9;
      const s1 = sd.clone().multiplyScalar(W).setY(W * roll);
      quad(b.clone().sub(s1), b.clone().add(s1), tip.clone().add(s1), tip.clone().sub(s1), nn, .25, 1);
      if (layers > 9) { const up = new THREE.Vector3(0, W * .62, 0); quad(b.clone().sub(up), b.clone().add(up), tip.clone().add(up), tip.clone().sub(up), nn, .25, 1); }
    }
  }
  const g = new THREE.BufferGeometry();
  // tronco: usa la franja central de la textura
  for (let j = 0; j < 5; j++) { const a = j / 5 * 6.283, b = (j + 1) / 5 * 6.283, q = (w, y, ang) => new THREE.Vector3(Math.cos(ang) * w, y, Math.sin(ang) * w), k = UV.length; quad(q(.014, -.05, a), q(.014, -.05, b), q(.003, .95, b), q(.003, .95, a), q(1, 0, a), .5, .4); for (let m = k; m < UV.length; m += 2) { UV[m] = .5; UV[m + 1] = .01; } }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setAttribute('aO', new THREE.Float32BufferAttribute(A, 1)); g.setIndex(I); return g;
}
const colored = (g, c) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); const n = g.attributes.position.count, a = new Float32Array(n * 3); c = col(c); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
const coneGeo = mergeGeometries([
  colored(new THREE.CylinderGeometry(.018, .022, .2, 6).translate(0, .05, 0), 0x7c4b33),
  colored(new THREE.ConeGeometry(.21, .42, 9).translate(0, .32, 0), 0x2f8f5b), colored(new THREE.ConeGeometry(.165, .38, 9).translate(0, .55, 0), 0x369a63), colored(new THREE.ConeGeometry(.11, .34, 9).translate(0, .8, 0), 0x3ea56c)]);
const pines = [11, 23, 37].map(s => [pineGeo(s, 17, 7), pineGeo(s, 9, 5)]);
const pineMat = patch(new THREE.MeshStandardMaterial({ map: tBranch, alphaTest: .32, side: THREE.DoubleSide, roughness: .95 }), {
  key: 'pine', vhead: 'attribute float aO;varying float vO;', vert: 'vO=aO;', head: 'varying float vO;',
  color: `diffuseColor.rgb*=.85+.5*texture2D(tN,vW.xz*.05).b;`,
  normal: `normal=normalize((viewMatrix*vec4(normalize(vWN+vec3(0.,.15,0.)),0.)).xyz);`,
  ao: `ao_=vO*vO*.85+.15;`,
  out: `{vec3 V=normalize(cameraPosition-vW);float b=pow(max(dot(-V,uSun),0.),6.);outgoingLight+=uHdri*b*vO*diffuseColor.rgb*vec3(1.,.66,.36)*1.1;}`
});
const coneMat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 });

/* ───────── Rocas ───────── */
const rockGeo = (() => { const g = new THREE.IcosahedronGeometry(1, 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const k = .72 + .42 * vn(x * 1.4 + 9, z * 1.4 + y * 1.9 + 9) + .16 * vn(x * 4 + 30, z * 4 + y * 5 + 30); p.setXYZ(i, x * k * 1.25, y * k * .8, z * k); } const m = mergeSmooth(g); m.computeVertexNormals(); return m; })();
function mergeSmooth(g) { // suelda vértices iguales para suavizar normales
  const p = g.attributes.position, map = new Map(), idx = [], P = [];
  for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(v => v.toFixed(3)).join(); if (!map.has(k)) { map.set(k, P.length / 3); P.push(p.getX(i), p.getY(i), p.getZ(i)); } idx.push(map.get(k)); }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setIndex(idx); return o;
}
const rockMat = patch(new THREE.MeshStandardMaterial({ roughness: 1 }), {
  key: 'rock', head: 'vec4 r1_,r2_;',
  color: `r1_=texture2D(tN,vW.xy*.23+vW.z*.17);r2_=texture2D(tN,vW.zy*.9+vW.x*.3);float sn_=smoothstep(.42,.6,vWN.y+(r1_.b-.5)*.7+(r2_.b-.5)*.4);
   diffuseColor.rgb=mix(vec3(.52,.60,.66),mix(vec3(.20,.19,.20)*(.45+1.1*r2_.b)*(.6+.8*r1_.b),vec3(.88,.92,.98),sn_),uNoise);`,
  rough: 'roughnessFactor=mix(1.,.8,uRough);',
  normal: `normal=normalize((viewMatrix*vec4(normalize(vWN+uNormal*vec3(r2_.r-.5,r1_.g-.5,r2_.g-.5)*1.5),0.)).xyz);`, ao: 'ao_=smoothstep(-.7,.5,vWN.y)*.75+.25;'
});

/* ───────── Tramos de escenario reciclables ───────── */
const CL = 60, NC = 11, ROWS = 31, half = [130, 105, 85, 68, 54, 42, 33, 26, 21, 17, 14, 11.8, 10, 8.8, 7.8, 7, 6.4, 5.8, 5.3, 4.8, 4.3, 3.2, 1.6];
const COLS = [...half.map(v => -v), 0, ...half.slice().reverse()], NCOL = COLS.length, NT = 64, NR = 16;
const poleGeo = new THREE.CylinderGeometry(.035, .035, 1.7, 5).translate(0, .6, 0), poleMat = new THREE.MeshStandardMaterial({ color: 0xf2701d, roughness: .7 });
const D = new THREE.Object3D(), V1 = new THREE.Vector3(), V2 = new THREE.Vector3();
class Chunk {
  constructor() {
    const g = this.geo = new THREE.BufferGeometry(), n = NCOL * ROWS;
    for (const [k, w] of [['position', 3], ['normal', 3], ['aRoad', 4]]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * w), w));
    const I = []; for (let j = 0; j < ROWS - 1; j++) for (let i = 0; i < NCOL - 1; i++) { const a = j * NCOL + i; I.push(a, a + 1, a + NCOL, a + 1, a + NCOL + 1, a + NCOL); } g.setIndex(I);
    this.ground = new THREE.Mesh(g, snowMat); this.ground.receiveShadow = true;
    this.trees = pines.map(p => { const m = new THREE.InstancedMesh(p[0], pineMat, NT); m.castShadow = m.receiveShadow = true; return m; });
    this.cones = pines.map((_, i) => { const m = new THREE.InstancedMesh(coneGeo, coneMat, NT); m.instanceMatrix = this.trees[i].instanceMatrix; m.castShadow = true; return m; });
    this.rocks = new THREE.InstancedMesh(rockGeo, rockMat, NR); this.rocks.castShadow = this.rocks.receiveShadow = true;
    this.poles = new THREE.InstancedMesh(poleGeo, poleMat, 6); this.poles.castShadow = true;
    scene.add(this.ground, ...this.trees, ...this.cones, this.rocks, this.poles); this.id = null;
  }
  build(id) {
    this.id = id; const s0 = id * CL, r = rng(id * 97 + 5), spots = [], cnt = [0, 0, 0];
    // árboles: densos junto a la pista, con claros
    const dens = id < 0 ? .8 : clamp(vn(id * .6, 2) * 1.5 + .1, .3, 1);
    for (let k = 0; k < 190 * dens; k++) {
      const s = s0 + r() * CL, side = r() < .5 ? -1 : 1, u = side * (lakeS(s)[0] > .3 && r() < .8 ? 70 + Math.pow(r(), 1.5) * 45 : 9.6 + Math.pow(r(), 1.7) * 112);
      if (lakeK(s, u) > (Math.abs(u) > 60 ? .3 : .02) || Math.abs(u) > 122) continue;
      const v = Math.floor(r() * 3); if (cnt[v] >= NT) continue;
      const h = (7 + 11 * r() * (.5 + r())) * (Math.abs(u) < 13 ? .7 : 1); world(s, u, V1); D.position.set(V1.x, H(s, u) - .15, V1.z);
      D.rotation.set((r() - .5) * .05, r() * 6.28, (r() - .5) * .05); D.scale.set(h * (.85 + r() * .4), h, h * (.85 + r() * .4)); D.updateMatrix();
      this.trees[v].setMatrixAt(cnt[v]++, D.matrix); spots.push([s, u, h * .13]);
    }
    this.trees.forEach((m, i) => { m.count = this.cones[i].count = cnt[i]; m.instanceMatrix.needsUpdate = true; m.boundingSphere = this.cones[i].boundingSphere = null; m.computeBoundingSphere(); this.cones[i].boundingSphere = m.boundingSphere; });
    let nr = 0; for (let k = 0; k < NR; k++) {
      const s = s0 + r() * CL, side = r() < .5 ? -1 : 1, u = side * (7.6 + Math.pow(r(), 2) * 40); if (lakeK(s, u) > .35) continue; const z = .45 + r() * r() * 1.9;
      world(s, u, V1); D.position.set(V1.x, H(s, u) + z * .12, V1.z); D.rotation.set(0, r() * 6.28, 0); D.scale.set(z * (1 + r() * .5), z, z); D.updateMatrix(); this.rocks.setMatrixAt(nr++, D.matrix); spots.push([s, u, z * 1.6]);
    }
    this.rocks.count = nr; this.rocks.instanceMatrix.needsUpdate = true; this.rocks.computeBoundingSphere();
    for (let k = 0; k < 6; k++) { const s = s0 + (k >> 1) * 20 + 5, u = (k & 1 ? 1 : -1) * 5.7; world(s, u, V1); D.position.set(V1.x, H(s, u), V1.z); D.rotation.set((r() - .5) * .15, 0, (r() - .5) * .15); D.scale.setScalar(1); D.updateMatrix(); this.poles.setMatrixAt(k, D.matrix); }
    this.poles.instanceMatrix.needsUpdate = true; this.poles.computeBoundingSphere();
    // suelo
    const { position: P, normal: N, aRoad: A } = this.geo.attributes;
    for (let j = 0; j < ROWS; j++) {
      const s = s0 + j * CL / (ROWS - 1), t = at(th, s), c = Math.cos(t), n = Math.sin(t), X = at(cx, s), Z = s < 0 ? -s : at(cz, s);
      for (let i = 0; i < NCOL; i++) {
        const u = COLS[i], k = j * NCOL + i, e = Math.abs(u) < 12 ? .5 : 2, y = H(s, u);
        const hu = (H(s, u + e) - H(s, u - e)) / (2 * e), hs = (H(s + e, u) - H(s - e, u)) / (2 * e);
        P.setXYZ(k, X + c * u, y, Z + n * u); V2.set(-hu * c - hs * n, 1, -hu * n + hs * c).normalize(); N.setXYZ(k, V2.x, V2.y, V2.z);
        let ao = 1; for (const q of spots) { const ds = q[0] - s, du = q[1] - u; if (ds * ds + du * du < 25) ao *= 1 - .42 * Math.exp(-(ds * ds + du * du) / (q[2] * q[2] * 2)); }
        A.setXYZW(k, u, s, t, Math.max(ao, .35));
      }
    }
    P.needsUpdate = N.needsUpdate = A.needsUpdate = true; this.geo.computeBoundingSphere();
  }
  show(s) {
    const near = (this.id + .5) * CL - s < (quality > .8 ? 100 : 50), det = T.noise > .5;
    this.trees.forEach((m, i) => { m.visible = det; m.geometry = pines[i][near ? 0 : 1]; m.castShadow = near; this.cones[i].visible = !det; this.cones[i].castShadow = near; });
    this.rocks.castShadow = near;
  }
}
const chunks = Array.from({ length: NC }, () => new Chunk());
function stream(s, budget = 1) {
  const a = Math.floor((s - 25) / CL), need = []; for (let i = a; i < a + NC; i++) if (!chunks.some(c => c.id === i)) need.push(i);
  for (const id of need) { if (budget-- <= 0) break; const c = chunks.find(c => c.id === null || c.id < a || c.id >= a + NC); if (c) c.build(id); }
  chunks.forEach(c => c.show(s));
}

/* ───────── Montañas ───────── */
const mount = (() => {
  const na = 260, nr = 16, P = [], I = [];
  const ridge = (a, r) => { let v = 0, k = .55, f = 1; const x = Math.cos(a) * 5 + 60, y = Math.sin(a) * 5 + 60 + r * 2.2; for (let o = 0; o < 5; o++) { const n = 1 - Math.abs(2 * vn(x * f, y * f) - 1); v += n * n * k; k *= .48; f *= 2.1; } return v; };
  for (let j = 0; j < nr; j++) for (let i = 0; i <= na; i++) { const a = i / na * Math.PI * 2, t = j / (nr - 1), r = mix(480, 1700, t); P.push(Math.cos(a) * r, -26 + ss(0, .75, t) * ridge(i === na ? 0 : a, t) * 330 * (.65 + .6 * vn(Math.cos(a) * 2 + 9, Math.sin(a) * 2 + 9)), Math.sin(a) * r); }
  for (let j = 0; j < nr - 1; j++) for (let i = 0; i < na; i++) { const a = j * (na + 1) + i, b = a + na + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
  if (g.attributes.normal.getY(20) < 0) { g.setIndex(I.reverse()); g.computeVertexNormals(); }
  const m = patch(new THREE.MeshStandardMaterial({ roughness: 1 }), {
    key: 'mount', vhead: 'varying vec3 vL;', vert: 'vL=position;', head: 'varying vec3 vL;vec4 m1_,m2_;',
    color: `m1_=texture2D(tN,vL.xz*.0021+vL.y*.0013);m2_=texture2D(tN,vL.xz*.0085+vL.y*.006);float k_=smoothstep(.52,.72,vWN.y+(m1_.b-.5)*.55+(m2_.b-.5)*.5);
     float tl=smoothstep(26.,4.,vL.y+m2_.b*30.);vec3 mt=mix(vec3(.15,.16,.20)*(.6+.8*m2_.b),vec3(.86,.90,.97),k_);mt=mix(mt,vec3(.07,.11,.11)*(.6+m2_.a),tl*.85);
     diffuseColor.rgb=mix(vec3(.70,.80,.88),mt,uNoise);`,
    normal: `normal=normalize((viewMatrix*vec4(normalize(vWN+uNormal*vec3(m2_.r-.5,0.,m2_.g-.5)*1.1),0.)).xyz);`
  });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; scene.add(o); return o;
})();

/* ───────── Lago con reflejo planar ───────── */
const lake = new Reflector(new THREE.PlaneGeometry(720, 1100), {
  textureWidth: 768, textureHeight: 768, clipBias: .002, multisample: 0,
  shader: {
    name: 'lago', uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null } },
    vertexShader: `uniform mat4 textureMatrix;varying vec4 vU;varying vec3 vW;void main(){vU=textureMatrix*vec4(position,1.);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `uniform sampler2D tDiffuse;uniform vec3 color;uniform float uRefl,uNoise,uNormal;varying vec4 vU;varying vec3 vW;${SKY_GLSL}
    void main(){vec4 a=texture2D(tN,vW.xz*.017),b=texture2D(tN,vW.xz*.11),c=texture2D(tN,vW.xz*.6);
    vec3 V=normalize(cameraPosition-vW);float fr=.08+.92*pow(1.-max(V.y,0.),4.);
    vec3 ice=mix(vec3(.10,.19,.28),vec3(.22,.34,.44),b.b);float cr=smoothstep(.035,.0,abs(a.b-.5+(b.b-.5)*.25))+.6*smoothstep(.03,.0,abs(b.b-.52));ice=mix(ice,vec3(.62,.74,.84),cr*.55);
    vec3 base=mix(vec3(.62,.78,.88),mix(ice,vec3(.42,.5,.6),.35),uNoise);
    vec2 w=((b.rg-.5)*.5+(c.rg-.5)*.3)*uNormal*.045*vU.w;vec3 r=texture2DProj(tDiffuse,vU+vec4(w,0.,0.)).rgb;
    vec3 o=mix(base,mix(ice*.6,r*vec3(.66,.77,.92),clamp(fr*1.25,0.,.94)),uRefl);
    float sn=smoothstep(.70,.80,a.b*.7+b.b*.42)*uNoise;o=mix(o,mix(vec3(.80,.86,.92),vec3(.62,.64,.74),uHdri),sn*.85);
    gl_FragColor=vec4(o,1.);}`
  }
});
Object.assign(lake.material.uniforms, { uRefl: U.refl, uNoise: U.noise, uNormal: U.normal, ...skyU });
{ const f = lake.onBeforeRender; lake.onBeforeRender = (...a) => { if (T.refl > .01) f.apply(lake, a); }; }
lake.rotation.order = 'YXZ'; lake.rotation.x = -Math.PI / 2; scene.add(lake);
function placeLake(s) {
  const l = LAKES.find(l => s < l.b + 100) || LAKES[1], m = (l.a + l.b) / 2; lake.visible = s > l.a - 420 && s < l.b + 100;
  world(m, 0, V1); lake.position.set(V1.x, LAKE_Y, V1.z); lake.rotation.y = -Math.atan2(at(cx, l.b) - at(cx, l.a), -(at(cz, l.b) - at(cz, l.a)));
}

/* ───────── Coche ───────── */
const roughMats = []; const rm = (o, off, onV, mOff, mOn) => { const m = new THREE.MeshStandardMaterial(o); roughMats.push([m, off, onV, mOff ?? 0, mOn ?? 0]); return m; };
const snowOn = (m, key, amt) => patch(m, {
  key, vhead: 'varying vec3 vL;', vert: 'vL=(modelMatrix*vec4(0.,0.,0.,1.)).xyz*0.+position;', head: 'varying vec3 vL;',
  color: `{vec4 a=texture2D(tN,vL.xy*.34+vL.z*.21),b=texture2D(tN,vL.xy*1.3+vL.z*.9);float k=a.b*.62+b.b*.46;float low=smoothstep(1.02,.42,vL.y)*(.62+.38*smoothstep(-.5,1.9,vL.z));float s=smoothstep(.60,.70,k+low*${amt}-.16)*uNoise;diffuseColor.rgb=mix(diffuseColor.rgb*(1.-uNoise*.16*b.b),vec3(.84,.88,.94),s);}`,
  ao: 'ao_=mix(.35,1.,smoothstep(.2,.85,vL.y));'
});
const M = {
  dark: snowOn(rm({ color: 0x15171a }, 1, .55), 'cdark', '.30'), glass: rm({ color: 0x1d2730 }, 1, .06, 0, .55), metal: rm({ color: 0xaab2b8 }, 1, .25, 0, .9),
  rubber: rm({ color: 0x0e0f10 }, 1, .85), red: rm({ color: 0xc41712, emissive: 0xff1a08, emissiveIntensity: .5 }, 1, .2), amber: rm({ color: 0xf08a1c }, 1, .2), white: rm({ color: 0xe8ecef }, 1, .3)
};
const paint = (c, key = 'cpaint') => snowOn(rm({ color: c }, 1, .24, 0, .12), key, '.40');
const box = (w, h, d, x, y, z, rx = 0, rz = 0) => new THREE.BoxGeometry(w, h, d).rotateX(rx).rotateZ(rz).translate(x, y, z);
const cyl = (r, l, x, y, z, ax = 'x', n = 20) => { const g = new THREE.CylinderGeometry(r, r, l, n); if (ax === 'x') g.rotateZ(Math.PI / 2); if (ax === 'z') g.rotateX(Math.PI / 2); return g.translate(x, y, z); };
const bar = (a, b, w, h) => { a = new THREE.Vector3(...a); b = new THREE.Vector3(...b); const g = new THREE.BoxGeometry(w, h, a.distanceTo(b)); const o = new THREE.Object3D(); o.position.copy(a).lerp(b, .5); o.lookAt(b); o.updateMatrix(); return g.applyMatrix4(o.matrix); };
function profile(pts, width, bevel, taper, arches) {
  const sh = new THREE.Shape(); let first = true;
  for (const p of pts) { if (p.arc) { sh.absarc(p.arc[0], p.arc[1], p.arc[2], p.arc[3], p.arc[4], true); continue; } first ? sh.moveTo(p[0], p[1]) : sh.lineTo(p[0], p[1]); first = false; }
  const g = new THREE.ExtrudeGeometry(sh, { depth: width - bevel * 2, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 14 });
  g.translate(0, 0, -(width - bevel * 2) / 2).rotateY(-Math.PI / 2); // (z,y) → mundo
  if (taper) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * taper(p.getY(i), p.getZ(i))); g.computeVertexNormals(); } return g;
}
const merge = a => { const g = mergeGeometries(a.map(g => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); return g; })); return g; };
const WR = .335, WZ = [-1.24, 1.22];
const G = (() => {
  const ar = .43, dy = .10; // pasos de rueda
  const a0 = Math.asin((.30 - WR) / ar);
  const body = profile([[1.86, .30], [1.95, .52], [1.93, .90], [1.86, .945], [-.80, .94], [-1.80, .80], [-1.93, .66], [-1.90, .30], [WZ[0] - ar, .30], { arc: [WZ[0], WR, ar, Math.PI - a0, a0] }, [WZ[1] - ar, .30], { arc: [WZ[1], WR, ar, Math.PI - a0, a0] }], 1.66, .045, (y) => 1 - Math.max(0, y - .6) * .08);
  const tp = y => 1 - Math.max(0, y - .93) * .42;
  const cab = profile([[1.80, .93], [1.36, 1.345], [-.12, 1.36], [-.82, .93]], 1.50, .03, tp);
  const X = (y, w = .765) => w * tp(y);
  const P = [];
  const roof = profile([[1.40, 1.335], [1.34, 1.385], [-.10, 1.40], [-.19, 1.345]], 1.31, .025); P.push(body, roof);
  for (const s of [-1, 1]) {
    P.push(bar([s * X(.93), .93, 1.82], [s * X(1.35), 1.36, 1.38], .13, .06), bar([s * X(.93), .93, -.84], [s * X(1.35), 1.36, -.14], .07, .06), bar([s * X(.93, .772), .93, .42], [s * X(1.35, .772), 1.36, .36], .03, .12), bar([s * X(.93, .765), .94, 1.45], [s * X(1.35, .765), 1.34, 1.1], .05, .30));
    for (const z of WZ) { const g = new THREE.TorusGeometry(.445, .055, 8, 18, Math.PI).rotateY(Math.PI / 2).translate(s * .82, WR, z); P.push(g); }
    P.push(box(.16, .11, .10, s * .88, 1.0, -.62));
  }
  P.push(box(1.36, .07, .05, 0, .955, 1.83), box(1.26, .06, .06, 0, 1.345, 1.40)); // marco del portón
  P.push(box(1.44, .035, .26, 0, 1.50, 1.62, -.12), box(.03, .17, .32, -.73, 1.48, 1.62), box(.03, .17, .32, .73, 1.48, 1.62)); // alerón
  P.push(box(.46, .07, .34, 0, 1.42, .25));
  P.push(box(1.18, .045, .02, 0, .50, 2.095));
  const dark = [box(1.72, .17, .20, 0, .49, 1.99), box(1.70, .18, .16, 0, .44, -1.95), box(1.30, .16, .30, 0, .30, 1.80), box(1.5, .1, 3.2, 0, .30, 0), box(.05, .14, .05, -.42, 1.42, 1.58), box(.05, .14, .05, .42, 1.42, 1.58), box(.62, .27, .012, 0, .73, 1.978), bar([0, 1.1, 1.70], [.42, 1.0, 1.80], .02, .02)];
  for (let i = -3; i <= 3; i++) dark.push(box(.025, .16, .26, i * .17, .24, 1.93));
  for (const s of [-1, 1]) dark.push(box(.03, .10, 2.0, s * .84, .36, 0), box(.36, .21, .02, s * .60, .735, 1.975));
  for (let i = 1; i < 6; i++) { const y = .96 + i * .06; dark.push(box(1.2 * tp(y), .006, .006, 0, y, 1.845 - (y - .93) * 1.06)); }
  dark.push(bar([.38, 1.40, .75], [.46, 2.02, 1.02], .012, .012));
  const metal = [cyl(.045, .16, .44, .27, 2.02, 'z'), cyl(.045, .16, .56, .27, 2.02, 'z')];
  const red = [], amber = [], white = [];
  for (const s of [-1, 1]) { red.push(box(.30, .085, .03, s * .60, .775, 1.985)); amber.push(box(.13, .07, .03, s * .685, .68, 1.985)); white.push(box(.13, .07, .03, s * .53, .68, 1.985), cyl(.11, .05, s * .58, .66, -1.94, 'z'), cyl(.10, .05, s * .28, .66, -1.95, 'z')); }
  red.push(new THREE.TorusGeometry(.05, .016, 6, 14).translate(-.52, .34, 2.08));
  const flap = [box(.30, .34, .02, -.78, .25, 2.0, .1), box(.30, .34, .02, .78, .25, 2.0, .1)];
  const tyre = merge([cyl(WR, .22, 0, 0, 0, 'x', 26), cyl(WR * .97, .25, 0, 0, 0, 'x', 26)]);
  const rim = [cyl(.20, .255, 0, 0, 0, 'x', 20)]; for (let i = 0; i < 5; i++) { rim.push(new THREE.BoxGeometry(.27, .05, .36).rotateX(i * Math.PI / 5)); }
  return { paint: merge(P), glass: merge([cab]), dark: merge(dark), metal: merge(metal), red: merge(red), amber: merge(amber), white: merge(white), flap: merge(flap), tyre, rim: merge(rim) };
})();
function plate(n) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 176; const g = c.getContext('2d'); g.fillStyle = '#eef1f2'; g.fillRect(0, 0, 256, 176); g.strokeStyle = '#1a1c1e'; g.lineWidth = 6; g.strokeRect(7, 7, 242, 162);
  g.fillStyle = '#15171a'; g.font = '800 140px "Saira Semi Condensed",Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, 128, 96); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function makeCar(color, num, flapColor) {
  const o = new THREE.Group(), body = new THREE.Group(); o.add(body);
  const red = M.red.clone(); roughMats.push([red, 1, .2, 0, 0]);
  const flap = snowOn(rm({ color: flapColor }, 1, .8), 'cflap', '.25');
  const parts = [[G.paint, paint(color)], [G.glass, M.glass], [G.dark, M.dark], [G.metal, M.metal], [G.red, red], [G.amber, M.amber], [G.white, M.white], [G.flap, flap]];
  for (const [g, m] of parts) { const k = new THREE.Mesh(g, m); k.castShadow = k.receiveShadow = true; body.add(k); }
  const tex = plate(num), pm = snowOn(rm({ map: tex }, 1, .5), 'cplate', '.10');
  for (const [w, h, x, y, z, ry, rx] of [[.36, .25, 0, .73, 1.99, 0, 0], [.42, .30, .845, .64, .25, Math.PI / 2, 0], [.42, .30, -.845, .64, .25, -Math.PI / 2, 0]]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateX(rx).rotateY(ry).translate(x, y, z), pm); p.receiveShadow = true; body.add(p); }
  const wheels = []; for (const z of WZ) for (const s of [-1, 1]) { const w = new THREE.Group(), sp = new THREE.Group(); const a = new THREE.Mesh(G.tyre, M.rubber), b = new THREE.Mesh(G.rim, M.white); a.castShadow = true; sp.add(a, b); w.add(sp); w.position.set(s * .72, WR, z); o.add(w); wheels.push({ w, sp, front: z < 0 }); }
  scene.add(o); return { o, body, wheels, red };
}

/* ───────── Pórtico de salida y meta ───────── */
function gate(s, text) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#f2701d'; g.fillRect(0, 0, 1024, 128); g.fillStyle = '#fff'; for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) { g.fillRect(i * 32, j * 32, 32, 32); g.fillRect(1024 - 32 - i * 32, j * 32, 32, 32); }
  g.fillStyle = '#1c0d02'; g.font = '800 104px "Saira Semi Condensed",Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 512, 70);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const o = new THREE.Group(), m = new THREE.MeshStandardMaterial({ map: t, roughness: .7 }), p = new THREE.MeshStandardMaterial({ color: 0xe9edf0, roughness: .6 });
  const b = new THREE.Mesh(new THREE.BoxGeometry(12.6, 1.5, .5), m); b.position.y = 5.4; o.add(b); for (const q of [-1, 1]) { const k = new THREE.Mesh(new THREE.BoxGeometry(.6, 6.4, .6), p); k.position.set(q * 6.4, 2.9, 0); o.add(k); }
  o.traverse(k => { k.castShadow = k.receiveShadow = true; }); world(s, 0, V1); o.position.set(V1.x, roadY(s), V1.z); o.rotation.y = -at(th, s); scene.add(o);
}

/* ───────── Partículas ───────── */
const NP = 1400, pp = new Float32Array(NP * 3), pv = new Float32Array(NP * 3), pl = new Float32Array(NP * 2); let pi = 0;
const dotFrag = `uniform float uPart;uniform vec3 uTint;varying float vA;void main(){vec2 p=gl_PointCoord-.5;float a=smoothstep(.5,.08,length(p))*vA*uPart;if(a<.01)discard;gl_FragColor=vec4(uTint,a);}`;
const uTint = { value: new THREE.Color(1, 1, 1) }, uPx = { value: 800 };
const spray = new THREE.Points(new THREE.BufferGeometry(), new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, uniforms: { uPart: U.part, uTint, uPx },
  vertexShader: `attribute vec2 aL;uniform float uPx;varying float vA;void main(){vec4 m=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;float big=step(.12,aL.y);vA=smoothstep(0.,.25,aL.x)*mix(.95,.20,big);gl_PointSize=min(aL.y*(1.+big*(1.-aL.x)*2.2)*uPx/max(-m.z,.5),uPx*.2);if(aL.x<=0.)gl_Position=vec4(2.,2.,2.,1.);}`, fragmentShader: dotFrag
}));
spray.geometry.setAttribute('position', new THREE.BufferAttribute(pp, 3)); spray.geometry.setAttribute('aL', new THREE.BufferAttribute(pl, 2)); spray.frustumCulled = false; spray.layers.set(1); spray.renderOrder = 20; scene.add(spray);
const NF = 1500, fp = new Float32Array(NF * 3).map(() => Math.random());
const flakes = new THREE.Points(new THREE.BufferGeometry(), new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, uniforms: { uPart: U.part, uTint, uPx, uTime },
  vertexShader: `uniform float uPx,uTime;varying float vA;void main(){vec3 B=vec3(34.,16.,34.);vec3 p=position*B+vec3(sin(uTime*.7+position.y*40.)*.6,-uTime*(1.1+position.x),cos(uTime*.5+position.x*40.)*.6);p=mod(p-cameraPosition,B)-B*.5+cameraPosition;vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;float d=-m.z;vA=smoothstep(.8,3.,d)*smoothstep(17.,9.,d)*.75;gl_PointSize=max((.022+.03*position.z)*uPx/max(d,.5),1.5);}`, fragmentShader: dotFrag
}));
flakes.geometry.setAttribute('position', new THREE.BufferAttribute(fp, 3)); flakes.frustumCulled = false; flakes.layers.set(1); flakes.renderOrder = 21; scene.add(flakes);
const NB = 46, balls = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshStandardMaterial({ color: 0xe6eef5, roughness: 1 }), NB); balls.frustumCulled = false; balls.layers.set(1); balls.castShadow = true; scene.add(balls);
const bs = Array.from({ length: NB }, () => ({ p: new THREE.Vector3(), v: new THREE.Vector3(), l: 0, r: .1 })); let bi = 0;
function emit(x, y, z, vx, vy, vz, sz, life = 1) { pi = (pi + 1) % NP; pp.set([x, y, z], pi * 3); pv.set([vx, vy, vz], pi * 3); pl.set([life, sz], pi * 2); }
let ballAcc = 0;
function sprayFrom(car, dt, k) {
  const t = car.yawW, f = [Math.sin(t), -Math.cos(t)], r = [Math.cos(t), Math.sin(t)], p = car.o.position, v = car.v * .42;
  const n = Math.min(26, dt * k * car.v * 6.5 * (1 + Math.abs(car.slip) * 4)) * (T.part > .05 ? 1 : 0);
  for (let i = 0; i < n + Math.random() - 1; i++) {
    const s = Math.random() < .5 ? -1 : 1, q = Math.random(), big = Math.random() < .28;
    emit(p.x - f[0] * 1.35 + r[0] * s * .75, p.y + .12, p.z - f[1] * 1.35 + r[1] * s * .75, f[0] * v * q + r[0] * (s * 1.6 * Math.random() - car.slip * 9) + (Math.random() - .5), .6 + Math.random() * 2.6, f[1] * v * q + r[1] * (s * 1.6 * Math.random() - car.slip * 9) + (Math.random() - .5), big ? .3 + Math.random() * .5 : .02 + Math.random() * .045, .7 + Math.random() * .3);
  }
  ballAcc += dt * k * car.v * .32 * (1 - T.part);
  while (ballAcc > 1) { ballAcc--; const b = bs[bi = (bi + 1) % NB], s = Math.random() < .5 ? -1 : 1; b.p.set(p.x - f[0] * 1.6 + r[0] * s * .75, p.y + .15, p.z - f[1] * 1.6 + r[1] * s * .75); b.v.set(f[0] * v * 1.5 + r[0] * s * 2 * Math.random(), 1.5 + Math.random() * 2.5, f[1] * v * 1.5 + r[1] * s * 2 * Math.random()); b.l = 1.6; b.r = .06 + Math.random() * .13; }
}
function stepParticles(dt) {
  for (let i = 0; i < NP; i++) if (pl[i * 2] > 0) { pl[i * 2] -= dt * (pl[i * 2 + 1] > .12 ? 1.1 : .9); const j = i * 3; pv[j + 1] -= (pl[i * 2 + 1] > .12 ? 1.6 : 6) * dt; const d = 1 - 1.4 * dt; pv[j] *= d; pv[j + 2] *= d; pp[j] += pv[j] * dt; pp[j + 1] += pv[j + 1] * dt; pp[j + 2] += pv[j + 2] * dt; }
  spray.geometry.attributes.position.needsUpdate = spray.geometry.attributes.aL.needsUpdate = true;
  bs.forEach((b, i) => { b.l -= dt; b.v.y -= 7 * dt; b.p.addScaledVector(b.v, dt); D.position.copy(b.p); D.rotation.set(0, 0, 0); D.scale.setScalar(b.l > 0 ? b.r * (1 - T.part) + 1e-5 : 1e-5); D.updateMatrix(); balls.setMatrixAt(i, D.matrix); }); balls.instanceMatrix.needsUpdate = true; balls.visible = T.part < .98;
}

/* ───────── Posproceso ───────── */
const fsTri = new THREE.BufferGeometry(); fsTri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsV = 'varying vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
const pass = (uniforms, fragmentShader) => { const s = new THREE.Scene(), m = new THREE.Mesh(fsTri, new THREE.ShaderMaterial({ uniforms, vertexShader: fsV, fragmentShader, depthTest: false, depthWrite: false, toneMapped: false })); m.frustumCulled = false; s.add(m); return { s, u: uniforms }; };
const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) });
const rtR = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
const rays = pass({ tD: { value: rt.depthTexture }, tC: { value: rt.texture }, uS: { value: new THREE.Vector2() }, uK: { value: 0 }, uAsp: { value: 1 } }, `varying vec2 vUv;uniform sampler2D tD,tC;uniform vec2 uS;uniform float uK,uAsp;
void main(){if(uK<.002){gl_FragColor=vec4(0.);return;}float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);vec2 d=(uS-vUv)/30.;vec2 p=vUv+d*j;float a=0.,w=1.;
for(int i=0;i<30;i++){vec2 q=clamp(p,0.,1.);float s=step(.99999,texture2D(tD,q).r);vec2 e=(q-uS)*vec2(uAsp,1.);s*=exp(-dot(e,e)*9.)*step(abs(p.x-.5),.62)*step(abs(p.y-.5),.62);a+=s*w;w*=.965;p+=d;}
a=a/19.;gl_FragColor=vec4(vec3(a*a*uK),1.);}`);
const comp = pass({
  tC: { value: rt.texture }, tD: { value: rt.depthTexture }, tR: { value: rtR.texture }, uRe: { value: new THREE.Matrix4() }, uCar: { value: [new THREE.Matrix4(), new THREE.Matrix4(), new THREE.Matrix4()] }, uInv: { value: new THREE.Matrix4() }, uCam: { value: new THREE.Vector3() },
  uSh: { value: 1 }, uVol: U.vol, uBlur: U.blur, uAsp: { value: 1 }, ...skyU
}, `varying vec2 vUv;uniform sampler2D tC,tD,tR;uniform mat4 uRe,uCar[3],uInv;uniform vec3 uCam;uniform float uSh,uVol,uBlur,uAsp;${SKY_GLSL}
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
bool isCar(vec2 uv){vec4 c=vec4(uv*2.-1.,texture2D(tD,uv).r*2.-1.,1.);for(int i=0;i<3;i++){vec4 p=uCar[i]*c;p/=p.w;if(abs(p.x)<1.02&&abs(p.z)<2.25&&p.y>.07&&p.y<2.1)return true;}return false;}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){
 float z=texture2D(tD,vUv).r;vec4 cl=vec4(vUv*2.-1.,z*2.-1.,1.);vec3 c=texture2D(tC,vUv).rgb;
 if(uBlur>.01&&!isCar(vUv)){vec4 pr=uRe*cl;vec2 v=(vUv-(pr.xy/pr.w*.5+.5))*uSh*uBlur;float l=length(v);v*=min(1.,.055/max(l,1e-5));
  if(l>.0008){float j=hash(gl_FragCoord.xy)-.5,n=1.;for(int i=-4;i<=4;i++){if(i==0)continue;vec2 q=clamp(vUv+v*(float(i)+j)/8.,.001,.999);if(!isCar(q)){c+=min(texture2D(tC,q).rgb,vec3(6.));n++;}}c/=n;}}
 vec4 w=uInv*cl;vec3 d=w.xyz/w.w;float dist=length(d);d/=dist;
 if(z<.99999){float m=max(dot(d,uSun),0.);vec3 fd=mix(vec3(.70,.82,.92),vec3(.50,.53,.62),uHdri);fd=mix(fd,vec3(1.0,.70,.47),uHdri*uVol*pow(m,7.)*.7);
  float k=mix(.00085,.0015,uVol*uHdri);float f=1.-exp(-dist*k);f=min(f,mix(.72,.78,uVol));c=mix(c,fd,f);}
 float ry=texture2D(tR,vUv).r;c+=ry*mix(vec3(1.,.95,.85),vec3(1.25,.80,.45),uHdri)*.48;
 vec3 a=1.-exp(-c*mix(1.75,1.35,uHdri));
 vec3 g=c*vec3(1.05,1.,.965)*.86;g=aces(g);float L=dot(g,vec3(.2126,.7152,.0722));
 g=mix(g,g*vec3(.86,.97,1.14),(1.-smoothstep(.0,.5,L))*.75);g=mix(g,g*vec3(1.05,1.,.90),smoothstep(.45,1.,L)*.8);g=mix(vec3(dot(g,vec3(.2126,.7152,.0722))),g,1.14);
 c=mix(a,g,uGrade);
 vec2 q=(vUv-.5)*vec2(min(uAsp,1.2),1.);c*=1.-uGrade*.55*smoothstep(.28,.95,length(q));
 c=max(c,0.);c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));
 c+=(hash(gl_FragCoord.xy+fract(uTime)*61.)-.5)*(.006+.012*uGrade);
 gl_FragColor=vec4(c,1.);}`);


function resize() {
  const w = innerWidth || 390, h = innerHeight || 844, pr = Math.min(devicePixelRatio || 1, 1.6) * quality; renderer.setPixelRatio(pr); renderer.setSize(w, h, false);
  const W = Math.round(w * pr), Hh = Math.round(h * pr); rt.setSize(W, Hh); rtR.setSize(Math.ceil(W / 4), Math.ceil(Hh / 4)); camera.aspect = w / h; camera.fov = camera.aspect < 1 ? 60 : 46; camera.updateProjectionMatrix();
  uPx.value = Hh / (2 * Math.tan(camera.fov * Math.PI / 360)); comp.u.uAsp.value = rays.u.uAsp.value = w / h;
}
addEventListener('resize', resize);

/* ───────── Carrera ───────── */
const VMAX = 47, me = Object.assign(makeCar(0xe8641a, '12', 0xf1f3f4), { s: 6, u: 0, v: 0, psi: 0, slip: 0, st: 0, yawW: 0, roll: 0 });
const rivals = [[0x1f4fb0, '7', 26, 1.6, 41], [0xe9ecee, '31', 58, -1.5, 41.8], [0x2f7a52, '4', 104, 1.2, 42.4], [0xb3262a, '88', 150, -1, 43]].map(([c, n, s, u, vm]) => Object.assign(makeCar(c, n, 0x1c1e20), { s0: s, s, u0: u, u, vm, v: 0, slip: 0, yawW: 0, roll: 0, st: 0 }));
gate(16, 'SALIDA'); gate(RACE, 'META');
let mode = 'demo', clock = 0, guided = true, done = false, camS = 0;
const inp = { l: 0, r: 0, b: 0 };
function reset(m) {
  mode = m; clock = 0; done = false; Object.assign(me, { s: 6, u: 0, v: m === 'demo' ? 38 : 0, psi: 0, slip: 0, st: 0 }); rivals.forEach(r => Object.assign(r, { s: r.s0, u: r.u0, v: m === 'demo' ? 38 : 0 }));
  if (m === 'demo') { me.s = 300; rivals.forEach(r => r.s += 300); } camInit = false; for (let i = 0; i < NC; i++) stream(me.s, 1);
}
function put(c, dt) {
  const t = at(th, c.s); world(c.s, c.u, c.o.position); c.o.position.y = roadY(c.s) - .02; c.yawW = t + (c.psi || 0) + c.slip; const e = 1.3, p = Math.atan2(roadY(c.s + e) - roadY(c.s - e), 2 * e);
  c.o.rotation.set(p, -c.yawW, 0, 'YXZ'); c.roll = mix(c.roll, -c.st * .055 * c.v / VMAX, 1 - Math.exp(-dt * 7)); const j = Math.sin(clock * 31 + c.s * .7) * .006 * c.v / VMAX;
  c.body.rotation.set(j * .8 - (c.acc || 0) * .02, 0, c.roll + j); c.body.position.y = j * 1.4 + .05;
  c.spin = (c.spin || 0) - c.v / WR * dt; for (const w of c.wheels) { w.sp.rotation.x = c.spin; if (w.front) w.w.rotation.y = -(c.st * .3 - c.slip * .9); }
}
function step(dt) {
  clock += dt; uTime.value += dt;
  const kap = (at(th, me.s + 4) - at(th, me.s - 4)) / 8, auto = mode !== 'race';
  let want = inp.r - inp.l, brake = inp.b, vmax = mode === 'end' ? 24 : VMAX;
  if (auto) { let tu = 0; const n = rivals.filter(r => r.s > me.s - 5 && r.s < me.s + 34).sort((a, b) => a.s - b.s)[0]; if (n) tu = n.u > 0 ? n.u - 2.7 : n.u + 2.7; tu = clamp(tu, -3.4, 3.4); want = clamp((tu - me.u) * .22 - me.psi * 3.2, -1, 1); }
  me.st = mix(me.st, want, 1 - Math.exp(-dt * 8));
  const off = ss(4.6, 6.2, Math.abs(me.u)), dr = Math.abs(me.slip); vmax *= 1 - off * .38;
  const acc = brake ? -20 : me.v < vmax ? 13 * (1 - Math.pow(me.v / (vmax * 1.06), 3)) - dr * 6 : -(me.v - vmax) * 1.6; me.v = Math.max(0, me.v + acc * dt); me.acc = mix(me.acc || 0, acc / 10, .1);
  const g = me.v / VMAX;
  me.psi += (me.st * 1.05 * Math.min(1, me.v / 14) - me.psi * 1.9 - kap * me.v * (auto ? .1 : .5)) * dt; me.slip = mix(me.slip, me.st * .30 * g * (brake ? 1.7 : 1), 1 - Math.exp(-dt * 4.5));
  me.u += Math.sin(me.psi) * me.v * dt; if (Math.abs(me.u) > 6) { me.u = Math.sign(me.u) * 6; me.psi *= -.25; me.v *= 1 - 1.2 * dt; }
  me.s += Math.cos(me.psi) * me.v * dt; me.red.emissiveIntensity = brake ? 3.2 : .7;
  for (const [i, r] of rivals.entries()) {
    const lim = mode === 'end' ? 30 : r.vm; r.v = Math.min(lim, r.v + 10.5 * dt * (1 - Math.pow(r.v / (lim * 1.1), 3))); if (r.v > lim) r.v = lim; r.s += r.v * dt; const pu = r.u; r.u = r.u0 + Math.sin(r.s / 90 + i * 2) * 1.1; r.st = clamp((r.u - pu) / dt * .3, -1, 1); r.slip = r.st * .1;
    const ds = r.s - me.s, du = r.u - me.u; if (Math.abs(ds) < 3.95 && Math.abs(du) < 1.72) { if (Math.abs(ds) > 3.2) { if (ds > 0) me.v = Math.min(me.v, r.v - 1.5); else r.v = Math.min(r.v, me.v - 1); } else { me.u -= Math.sign(du || 1) * (1.72 - Math.abs(du)) * .5; me.psi -= Math.sign(du) * .05; } }
  }
  if (mode === 'demo' && me.s > 1050) reset('demo');
  if (mode === 'race' && me.s >= RACE) finish(); if (mode === 'end' && me.s > NS - 760) { me.v = Math.max(0, me.v - 14 * dt); }
  put(me, dt); rivals.forEach(r => put(r, dt));
  [me, ...rivals].forEach((c, i) => { uCars.value[i].set(c.o.position.x, c.o.position.z, Math.cos(c.yawW), Math.sin(c.yawW)); c.o.visible = Math.abs(c.s - me.s) < 480 && c.s < NS - 5; });
  sprayFrom(me, dt, 1); rivals.forEach(r => { if (r.s > me.s - 4 && r.s < me.s + 60) sprayFrom(r, dt, .4); }); stepParticles(dt);
  for (const t of TECH) { const g = on[t.id] ? 1 : 0; T[t.id] += clamp(g - T[t.id], -dt / .8, dt / .8); U[t.id].value = T[t.id] * T[t.id] * (3 - 2 * T[t.id]); }
  cameraStep(dt); look(); stream(me.s);
}
let camInit = false; const cp = new THREE.Vector3(), ct = new THREE.Vector3();
function cameraStep(dt) {
  const port = camera.aspect < 1, g = me.v / VMAX, back = (port ? 6.3 : 5.8) + g * .7, k = camInit ? 1 - Math.exp(-dt * 6) : 1; camS = mix(camInit ? camS : me.u, me.u, k);
  world(me.s - back, camS * .93, cp); cp.y = roadY(me.s - back) + (port ? 2.35 : 2.05); world(me.s + 9, mix(camS, me.u, .4) * .8, ct); ct.y = roadY(me.s + 9) + (port ? 1.05 : .9); camInit = true;
  const j = g * g * .007 * (matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 1); cp.y += Math.sin(clock * 43) * j; cp.x += Math.sin(clock * 37) * j * .6; camera.position.copy(cp); camera.lookAt(ct); camera.updateMatrixWorld();
}
const C1 = new THREE.Color(), dayS = col(0xffffff), eveS = col(0xffb87c);
function look() {
  const h = U.hdri.value; sun.color.lerpColors(dayS, eveS, h); sun.intensity = mix(1.7, 4.6, h); hemi.intensity = mix(2.3, .12, h); scene.environmentIntensity = h * .82;
  const dir = V2.set(.45, .95, -.5).normalize().lerp(SUN, h).normalize(); world(me.s + 26, 0, V1); V1.y = roadY(me.s);
  sun.target.position.copy(V1); sun.position.copy(V1).addScaledVector(dir, 130); sun.target.updateMatrixWorld(); sun.shadow.intensity = U.shadow.value; sun.shadow.autoUpdate = U.shadow.value > .01;
  for (const [m, a, b, c, d] of roughMats) { m.roughness = mix(a, b, U.rough.value); m.metalness = mix(c, d, U.rough.value * h); }
  uTint.value.lerpColors(C1.setRGB(.95, .98, 1), new THREE.Color(.88, .80, .80), h); mount.position.set(camera.position.x, 0, camera.position.z); placeLake(me.s);
}
const VP = new THREE.Matrix4(), VPi = new THREE.Matrix4(), PV = new THREE.Matrix4(), m4 = new THREE.Matrix4(), v4 = new THREE.Vector4(); let hasPrev = false;
function render(dt = 1 / 60) {
  renderer.info.reset(); VP.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); VPi.copy(VP).invert(); if (!hasPrev) PV.copy(VP); hasPrev = true;
  comp.u.uRe.value.multiplyMatrices(PV, VPi); [me, ...rivals.slice().sort((a, b) => Math.abs(a.s - me.s) - Math.abs(b.s - me.s)).slice(0, 2)].forEach((c, i) => { c.o.updateMatrixWorld(); comp.u.uCar.value[i].copy(c.o.matrixWorld).invert().multiply(VPi); }); comp.u.uInv.value.makeTranslation(-camera.position.x, -camera.position.y, -camera.position.z).multiply(VPi); comp.u.uSh.value = clamp((1 / 58) / Math.max(dt, .004), .3, 3);
  renderer.setRenderTarget(rt); renderer.render(scene, camera);
  v4.set(SUN.x, SUN.y, SUN.z, 0).applyMatrix4(VP); const f = v4.w; rays.u.uS.value.set(v4.x / f * .5 + .5, v4.y / f * .5 + .5); rays.u.uK.value = f > 0 ? U.vol.value * mix(.35, 1, U.hdri.value) * ss(.35, .8, f) : 0;
  renderer.setRenderTarget(rtR); renderer.render(rays.s, ortho); renderer.setRenderTarget(null); renderer.render(comp.s, ortho); PV.copy(VP);
}

/* ───────── Interfaz ───────── */
$('bar').innerHTML = TECH.map((_, i) => `<i class="${i > 8 ? 'c' : i > 5 ? 'b' : ''}"></i>`).join('');
$('list').innerHTML = TECH.map((t, i) => `<div class="t"><button class="sw" role="switch" aria-checked="false" data-i="${i}"><em></em><span><b>${t.name}</b><span>${t.line}</span></span></button><button class="cp" data-c="${i}" aria-label="Copiar el prompt de ${t.name}">Copiar</button></div>`).join('');
const say = (a, b = '') => { $('word').textContent = a; $('line').textContent = b; for (const e of [$('word'), $('line')]) { e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); } };
function sync() { TECH.forEach((t, i) => { $('bar').children[i].classList.toggle('on', on[t.id]); $('list').querySelector(`[data-i="${i}"]`).setAttribute('aria-checked', on[t.id]); }); }
function set(id, v) { on[id] = v; sync(); }
$('list').onclick = async e => {
  const s = e.target.closest('[data-i]'), c = e.target.closest('[data-c]');
  if (s) { guided = false; const t = TECH[s.dataset.i]; set(t.id, !on[t.id]); say(t.name, on[t.id] ? t.line : 'apagado'); if (t.id === 'refl' && on.refl && !lake.visible) $('line').textContent = 'se verá al llegar al lago'; }
  if (c) copy(TECH[c.dataset.c].prompt, c);
};
async function copy(txt, b) { const old = b.dataset.o || (b.dataset.o = b.textContent); try { await navigator.clipboard.writeText(txt); b.textContent = 'Copiado'; } catch { const f = $('fallback'); f.hidden = false; f.value = txt; f.focus(); f.select(); b.textContent = 'Selecciona'; } setTimeout(() => b.textContent = old, 1500); }
$('cpall').onclick = e => copy('Tengo un juego de rally en la nieve en three.js. Aplica estas doce técnicas, cada una con su interruptor:\n\n' + TECH.map((t, i) => `${i + 1}. ${t.name}. ${t.prompt}`).join('\n\n'), e.currentTarget);
$('all').onclick = () => { guided = false; TECH.forEach(t => on[t.id] = true); sync(); say('Las doce', 'todo encendido'); };
$('none').onclick = () => { guided = false; TECH.forEach(t => on[t.id] = false); sync(); say('Ninguna', 'otra vez de papel'); };
$('open').onclick = () => { $('sheet').hidden = false; $('tools').hidden = true; $('close').focus(); }; $('close').onclick = () => { $('sheet').hidden = true; $('tools').hidden = false; $('open').focus(); };
const fmt = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0').replace('.', ',')}`; const place = () => 1 + rivals.filter(r => r.s > me.s).length;
function finish() { mode = 'end'; const p = place(); say(p === 1 ? 'Victoria' : `Meta en P${p}`, `tiempo ${fmt(clock)}`); $('msg').textContent = 'Abre «Las 12 técnicas» para encenderlas y apagarlas a tu gusto, o corre otra vez.'; $('go').textContent = 'Correr otra vez'; $('start').hidden = false; $('pos').textContent = 'P' + p; }
$('go').onclick = () => { $('start').hidden = true; $('sheet').hidden = true; $('tools').hidden = false; guided = true; TECH.forEach(t => on[t.id] = false); sync(); reset('race'); say('Rally en la nieve', 'todavía es una maqueta'); sound(true); $('go').blur(); };
function guide() { if (mode !== 'race' || !guided) return; const n = Math.floor((clock - 1) / 4.6); if (n >= 1 && n <= 12) { const t = TECH[n - 1]; if (!on[t.id]) { set(t.id, true); say(t.name, t.line); } } else if (n === 14) { guided = false; say('A por la meta', 'las doce están encendidas'); } }
const KEY = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowDown: 'b', KeyS: 'b', Space: 'b' };
addEventListener('keydown', e => { if (KEY[e.code] && !(e.code === 'Space' && e.target.tagName === 'BUTTON')) { inp[KEY[e.code]] = 1; e.preventDefault(); } if (e.code === 'Escape' && !$('sheet').hidden) $('close').click(); }); addEventListener('keyup', e => { if (KEY[e.code]) inp[KEY[e.code]] = 0; }); addEventListener('blur', () => { inp.l = inp.r = inp.b = 0; ptr.clear(); });
const ptr = new Map(), touch = () => { const v = [...ptr.values()]; inp.b = v.length > 1 ? 1 : 0; inp.l = v.length === 1 && v[0] < innerWidth / 2 ? 1 : 0; inp.r = v.length === 1 && v[0] >= innerWidth / 2 ? 1 : 0; };
canvas.onpointerdown = e => { ptr.set(e.pointerId, e.clientX); touch(); }; canvas.onpointermove = e => { if (ptr.has(e.pointerId)) { ptr.set(e.pointerId, e.clientX); touch(); } }; for (const k of ['pointerup', 'pointercancel']) addEventListener(k, e => { if (ptr.delete(e.pointerId)) touch(); });
let au = null, sndOn = false;
function sound(v) {
  sndOn = v; $('snd').textContent = v ? 'Sonido: sí' : 'Sonido: no'; $('snd').setAttribute('aria-pressed', v);
  try { if (v && !au) { const c = new (window.AudioContext || window.webkitAudioContext)(), g = c.createGain(), lp = c.createBiquadFilter(), o = c.createOscillator(), o2 = c.createOscillator(), n = c.createBufferSource(), nb = c.createBuffer(1, c.sampleRate, c.sampleRate), ng = c.createGain(), bp = c.createBiquadFilter(); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; n.buffer = nb; n.loop = true; bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = .5; o.type = 'sawtooth'; o2.type = 'square'; lp.type = 'lowpass'; const og = c.createGain(); og.gain.value = .5; o.connect(og); o2.connect(og); og.connect(lp); lp.connect(g); n.connect(bp); bp.connect(ng); ng.connect(g); g.gain.value = 0; g.connect(c.destination); o.start(); o2.start(); n.start(); au = { c, g, lp, o, o2, ng }; } au?.c.resume?.(); } catch { au = null; }
}
$('snd').onclick = () => sound(!sndOn);
function hum() { if (!au) return; const t = au.c.currentTime, g = me.v / VMAX, gear = Math.min(4, Math.floor(g * 5)), rpm = .45 + .55 * (g * 5 - gear) + gear * .06, f = 46 + rpm * 74; au.o.frequency.setTargetAtTime(f, t, .05); au.o2.frequency.setTargetAtTime(f * .5, t, .05); au.lp.frequency.setTargetAtTime(260 + 900 * rpm, t, .05); au.ng.gain.setTargetAtTime(.12 + .35 * g + Math.abs(me.slip) * 1.4, t, .08); au.g.gain.setTargetAtTime(sndOn && !document.hidden ? .075 : 0, t, .1); }

/* ───────── Bucle ───────── */
let last = 0, slow = 0, fast = 0, hudT = 0;
function frame(t) {
  requestAnimationFrame(frame); const raw = (t - last) / 1000; last = t; if (document.hidden) return; const dt = clamp(raw, .001, .05);
  if ($('sheet').hidden || mode !== 'race') step(dt); else { const v = dt * .35; step(v); } // con el panel abierto, cámara lenta
  guide(); render(dt); hum();
  if ((hudT += dt) > .1) { hudT = 0; if (mode === 'race') $('pos').textContent = 'P' + place(); $('kmh').firstChild.data = Math.round(me.v * 3.6) + ' '; }
  if (raw < .2) { if (raw > .025) slow++; else slow = Math.max(0, slow - .5); if (slow > 45 && quality > .5) { quality -= .15; slow = 0; resize(); } }
}
resize(); reset('demo'); TECH.forEach(t => on[t.id] = true); TECH.forEach(t => T[t.id] = 1); sync(); $('pos').textContent = 'P5';
const ready = () => { step(1 / 60); render(); $('go').disabled = false; $('go').textContent = 'Correr'; };
window.__rally = { inp, step, render, on, T, me, rivals, reset, set, TECH, renderer, chunks, guide, get mode() { return mode; } };
if (!window.__test) { ready(); requestAnimationFrame(t => { last = t; frame(t); }); } else ready();
