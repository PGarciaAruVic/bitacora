// Núcleo: geografía, rutas en coche, horizonte real, sol, luna, horarios y previsión. Sin interfaz.
const RAD=Math.PI/180,KX=111.32*Math.cos(68.1*RAD);
const distKm=(a,b,c,d)=>Math.hypot((b-d)*KX,(a-c)*111.2);
const rumbo=(a,b,c,d)=>(Math.atan2((d-b)*KX,(c-a)*111.2)/RAD+360)%360;
const CARD=['norte','noreste','este','sureste','sur','suroeste','oeste','noroeste'],card=g=>CARD[Math.round(g/45)%8];
// ---- Hora noruega (la misma que en la España peninsular)
const oslo=d=>{const p=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Oslo',weekday:'short',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(d).reduce((a,x)=>(a[x.type]=x.value,a),{});return{ds:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].indexOf(p.weekday),f:`${p.year}-${p.month}-${p.day}`,h:+p.hour%24,m:+p.minute,min:(+p.hour%24)*60+ +p.minute}};
const hhmm=d=>{if(!d||isNaN(d))return'';const o=oslo(d);return`${o.h}:${String(o.m).padStart(2,'0')}`};
const mhm=m=>`${Math.floor(m/60)%24}:${String(Math.round(m)%60).padStart(2,'0')}`;
const DFS=new Map(),desfase=d=>{const k=Math.floor(d/9e5);if(!DFS.has(k)){if(DFS.size>4000)DFS.clear();DFS.set(k,desf_(new Date(k*9e5)))}return DFS.get(k)},desf_=d=>{const o=oslo(d);return Date.UTC(+o.f.slice(0,4),+o.f.slice(5,7)-1,+o.f.slice(8),o.h,o.m)-Math.floor(d/6e4)*6e4}; // ms de Oslo sobre UTC
const deOslo=(f,min)=>{const u=Date.UTC(+f.slice(0,4),+f.slice(5,7)-1,+f.slice(8),0,min);return new Date(u-desfase(new Date(u-36e5)))};
const durar=m=>(m=Math.round(m))<60?`${Math.round(m)} min`:`${Math.floor(m/60)} h${Math.round(m%60)?' '+Math.round(m%60)+' min':''}`;
// ---- Red de carreteras
const Red={async carga(j){this.n=j.n;this.e=j.e.map(e=>{const p=[];let x=0,y=0;for(let i=0;i<e[6].length;i+=2){x+=e[6][i];y+=e[6][i+1];p.push([y/1e5,x/1e5])}const c=[0];for(let i=1;i<p.length;i++)c.push(c[i-1]+distKm(...p[i-1],...p[i]));return{a:e[0],b:e[1],m:e[2],s:e[3],c:e[4],t:e[5],p,q:c.map(v=>c.at(-1)?v/c.at(-1):0)}});
  this.ad=this.n.map(()=>[]);this.e.forEach((e,i)=>{this.ad[e.a].push([e.b,i]);this.ad[e.b].push([e.a,i])})},
 cerca(la,lo){let r=null,m=1e9;this.e.forEach((e,i)=>e.p.forEach((p,j)=>{const d=Math.abs(p[0]-la)>.15?1e9:distKm(la,lo,p[0],p[1]);if(d<m){m=d;r={i,j,f:e.q[j],d}}}));return r},
 desde(la,lo){const s=this.cerca(la,lo);if(!s)return null;const D=new Float64Array(this.n.length).fill(1e18),P=new Int32Array(this.n.length).fill(-1),e=this.e[s.i],H=[];
  const mete=(t,n)=>{H.push([t,n]);let i=H.length-1;while(i&&H[(i-1)>>1][0]>H[i][0]){[H[i],H[(i-1)>>1]]=[H[(i-1)>>1],H[i]];i=(i-1)>>1}},saca=()=>{const r=H[0],u=H.pop();if(H.length){H[0]=u;let i=0;for(;;){let a=2*i+1,b=a+1,k=i;if(a<H.length&&H[a][0]<H[k][0])k=a;if(b<H.length&&H[b][0]<H[k][0])k=b;if(k===i)break;[H[i],H[k]]=[H[k],H[i]];i=k}}return r};
  D[e.a]=e.s*s.f;D[e.b]=e.s*(1-s.f);mete(D[e.a],e.a);mete(D[e.b],e.b);
  while(H.length){const[t,u]=saca();if(t>D[u])continue;for(const[v,i]of this.ad[u]){const k=t+this.e[i].s;if(k<D[v]){D[v]=k;P[v]=i;mete(k,v)}}}
  return{s,D,P,la,lo}},
 // Tiempo y camino hasta un punto. min minutos, km, tunel si pasa por Nappstraum
 hasta(O,la,lo,camino){const t=this.cerca(la,lo);if(!O||!t||t.d>4)return null;const e=this.e[t.i],acc=(Math.max(0,t.d-.04)+Math.max(0,O.s.d-.04))/25*3600;let s,l=[],m=0,tu=0;
  const trozo=(e,a,b)=>a<=b?e.p.slice(a,b+1):e.p.slice(b,a+1).reverse();
  if(t.i===O.s.i){const f=Math.abs(t.f-O.s.f);s=e.s*f;m=e.m*f;tu=e.t&&f>.5;l=trozo(e,O.s.j,t.j)}
  else{const A=O.D[e.a]+e.s*t.f,B=O.D[e.b]+e.s*(1-t.f);s=Math.min(A,B);if(s>1e17)return null;let n=A<=B?e.a:e.b;const f=A<=B?t.f:1-t.f;m=e.m*f;tu=e.t&&f>.5;const T=[trozo(e,A<=B?0:e.p.length-1,t.j)];
   while(O.P[n]>=0){const k=this.e[O.P[n]],d=k.b===n;m+=k.m;tu=tu||k.t;if(camino)T.push(d?k.p:[...k.p].reverse());n=d?k.a:k.b}
   const o=this.e[O.s.i];m+=o.m*(n===o.a?O.s.f:1-O.s.f);tu=tu||(o.t&&(n===o.a?O.s.f:1-O.s.f)>.5);if(camino){T.push(trozo(o,O.s.j,n===o.a?0:o.p.length-1));l=T.reverse().flat()}}
  return{min:(s+acc)/60,km:m/1000,tunel:!!tu,l}}};
// ---- Túnel de Nappstraum: se cruza en caravana. Horario oficial consultado el 29/12/2026. L desde Leknes, N desde Napp
const Tun={U:'https://www.vegvesen.no/vegprosjekter/prosjekt/e10-nappstraumtunnelen/trafikkinformasjon-e10-nappstraumtunnelen/',
 L:[30,360,390,420,450,480,510,540,600,660,720,780,840,900,930,960,990,1020,1080,1140,1200,1260,1320,1380],N:[40,375,405,435,465,495,525,570,630,690,750,810,870,915,945,975,1005,1050,1110,1170,1230,1290,1350],
 // Obras hasta diciembre de 2027. Del 15 de julio al 15 de agosto se pasa sin caravana
 hay(f){const d=f.slice(5);return f<='2027-12-31'&&!(d>='07-15'&&d<='08-15')},
 pt(){return this.p||(this.p=(e=>e.p[e.p.length>>1])(Red.e.find(e=>e.t)))},lado(lo){return lo>this.pt()[1]?'L':'N'},
 sig(k,m,n=1){const x=((m%1440)+1440)%1440,l=[...this[k],...this[k].map(v=>v+1440)].filter(v=>v>=x);return l.slice(0,n)},
 // Espera si sales a la hora m con un árbol de rutas O: w minutos de espera, at hora de paso, m1 minutos hasta el túnel
 esp(f,m,O){if(!this.hay(f))return{w:0};const m1=Red.hasta(O,...this.pt())?.min||0,k=this.lado(O.lo),x=(m+m1)%1440,at=this.sig(k,x)[0];return{w:at-x,at:at%1440,m1,k,noc:at>=1440||at<360}}};
// ---- Relieve: cuadrícula oficial reducida a unos 57 m
const Rel={async carga(u,lim){this.lim=lim;const im=await createImageBitmap(await(await fetch(u)).blob());const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);const d=x.getImageData(0,0,c.width,c.height).data;this.w=c.width;this.h=c.height;this.g=new Float32Array(this.w*this.h);for(let i=0;i<this.g.length;i++)this.g[i]=(d[i*4]/255)**2*1200;
  const M=l=>Math.asinh(Math.tan(l*RAD));this.y0=M(lim[2]);this.y1=M(lim[0])},
 alt(la,lo){const x=(lo-this.lim[1])/(this.lim[3]-this.lim[1])*this.w-.5,y=(this.y0-Math.asinh(Math.tan(la*RAD)))/(this.y0-this.y1)*this.h-.5,i=Math.floor(x),j=Math.floor(y);if(i<0||j<0||i>=this.w-1||j>=this.h-1)return 0;const a=x-i,b=y-j,k=j*this.w+i,g=this.g;return(g[k]*(1-a)+g[k+1]*a)*(1-b)+(g[k+this.w]*(1-a)+g[k+this.w+1]*a)*b},
 dentro(la,lo){return la>this.lim[0]&&la<this.lim[2]&&lo>this.lim[1]&&lo<this.lim[3]},
 // Perfil de 360°: ángulo máximo por capas de distancia, con curvatura y refracción
 horizonte(la,lo){const N=720,C=[1.2,4,11,60],R=C.map(()=>new Float32Array(N).fill(-.3)),ob=this.alt(la,lo)+4,tot=new Float32Array(N).fill(-.3);
  for(let a=0;a<N;a++){const z=a/N*360*RAD,s=Math.sin(z)/KX,c=Math.cos(z)/111.2;let d=.06,q=0;while(d<60){const h=this.alt(la+c*d,lo+s*d);if(h>0){const g=Math.atan((h-ob-d*d*.0678)/(d*1000))/RAD;while(d>C[q])q++;if(g>R[q][a])R[q][a]=g;if(g>tot[a])tot[a]=g}d+=Math.max(.05,d*.012)}}
  return{N,C:R,tot,ob,en(az){const x=((az%360)+360)%360/360*N,i=Math.floor(x)%N,f=x-Math.floor(x);return tot[i]*(1-f)+tot[(i+1)%N]*f}}},
 cimas(la,lo,H,L){const o=[];for(const[n,h,a,b]of L){const d=distKm(la,lo,a,b);if(d<.4||d>45)continue;const z=rumbo(la,lo,a,b),g=Math.atan((h-H.ob-d*d*.0678)/(d*1000))/RAD;if(g>.35&&g>H.en(z)-.35)o.push({n,h,d,z,g})}return o.sort((a,b)=>b.g-a.g)}};
// ---- Sol y luna
const sol=(d,la,lo)=>{const p=SunCalc.getPosition(d,la,lo);return{al:p.altitude/RAD,az:(p.azimuth/RAD+180)%360}};
const luna=(d,la,lo)=>{const p=SunCalc.getMoonPosition(d,la,lo),i=SunCalc.getMoonIllumination(d);return{al:p.altitude/RAD,az:(p.azimuth/RAD+180)%360,il:i.fraction,fa:i.phase}};
const faseN=f=>f<.03||f>.97?'nueva':f<.22?'creciente':f<.28?'cuarto creciente':f<.47?'casi llena':f<.53?'llena':f<.72?'menguante':f<.78?'cuarto menguante':'menguante';
// Recorre el día: sale, se pone, sol directo descontando montañas, crepúsculos
function luzDia(f,la,lo,H){const o={f,ho:[],sale:null,pone:null,dir:[],noche:[],oro:[]};let p=null,vis=false,nn=null;
 for(let m=0;m<=1440;m+=2){const d=deOslo(f,m),s=sol(d,la,lo);if(p){if(p.al<-.83&&s.al>=-.83&&o.sale==null)o.sale=m;if(p.al>=-.83&&s.al<-.83)o.pone=m}
  const v=s.al>-.3&&s.al>(H?H.en(s.az):-.8)-.1;if(v&&!vis)o.dir.push([m,m]);if(v)o.dir.at(-1)[1]=m;vis=v;
  const q=s.al<-8;if(q&&nn==null)nn=m;if(!q&&nn!=null){o.noche.push([nn,m]);nn=null}
  if(!o.max||s.al>o.max.al)o.max={...s,m};p=s}
 if(nn!=null)o.noche.push([nn,1440]);o.tipo=o.sale==null&&o.pone==null?(o.max.al>0?'siempre':'nunca'):'normal';if(o.tipo==='normal'){if(o.sale==null)o.sale=0;if(o.pone==null||o.pone<o.sale)o.pone=1440}
 o.dir=o.dir.filter(x=>x[1]-x[0]>=6);o.dirMin=o.dir.reduce((a,x)=>a+x[1]-x[0],0);o.luzMin=o.tipo==='siempre'?1440:o.tipo==='nunca'?0:o.pone-o.sale;return o}
// ---- Horarios de OpenStreetMap
const DI=['Mo','Tu','We','Th','Fr','Sa','Su'];
function horario(h){if(!h)return null;const S=DI.map(()=>null);if(/^24\/7/.test(h))return S.map(()=>[[0,1440]]);
 let pen=[];for(let r of h.replace(/,\s*(?=(Mo|Tu|We|Th|Fr|Sa|Su|PH)\b)/g,';').split(';')){r=r.trim();if(!r)continue;const ds=new Set(pen);for(const m of r.matchAll(/\b(Mo|Tu|We|Th|Fr|Sa|Su)\b(?:\s*-\s*(Mo|Tu|We|Th|Fr|Sa|Su)\b)?/g)){let i=DI.indexOf(m[1]);const f=m[2]?DI.indexOf(m[2]):i;for(;;){ds.add(i);if(i===f)break;i=(i+1)%7}}
  const T=[...r.matchAll(/(\d{1,2}):(\d\d)\s*-\s*(\d{1,2}):(\d\d)/g)].map(t=>{const a=+t[1]*60+ +t[2];let b=+t[3]*60+ +t[4];if(b<=a)b+=1440;return[a,b]});
  if(/[A-Z][a-z]{2} |\bweek\b|sunrise|sunset|\d{4}/.test(r.replace(/\b(Mo|Tu|We|Th|Fr|Sa|Su|PH)\b/g,'')))return null;
  if(/off|closed/i.test(r)){ds.forEach(d=>S[d]=[]);pen=[]}else if(T.length){(ds.size?[...ds]:/PH/.test(r)?[]:[0,1,2,3,4,5,6]).forEach(d=>S[d]=T);pen=[]}else pen=[...ds]}
 return S.some(x=>x)?S.map(x=>x||[]):null}
function abierto(h,d){const S=horario(h);if(!S)return null;const o=oslo(d);for(const[a,b]of S[o.ds])if(o.min>=a&&o.min<b)return{ab:true,h:b,q:b-o.min};const y=S[(o.ds+6)%7].find(x=>x[1]>1440&&o.min<x[1]-1440);if(y)return{ab:true,h:y[1]-1440,q:y[1]-1440-o.min};
 for(let i=0;i<8;i++){const t=S[(o.ds+i)%7].filter(x=>i||x[0]>o.min).sort((a,b)=>a[0]-b[0])[0];if(t)return{ab:false,h:t[0],di:i}}return{ab:false}}
const DIAS=['lunes','martes','miércoles','jueves','viernes','sábado','domingo'];
const txtAb=(h,d)=>{const a=abierto(h,d);if(!a)return null;if(a.ab)return a.q>=1380?{ab:1,t:'Abierto las 24 horas'}:{ab:1,t:`Abierto hasta las ${mhm(a.h)}`,pr:a.q<60};if(a.h==null)return{ab:0,t:'Cerrado'};const o=oslo(d);return{ab:0,t:`Cerrado. Abre ${a.di===0?'hoy':a.di===1?'mañana':'el '+DIAS[(o.ds+a.di)%7]} a las ${mhm(a.h)}`}};
// ---- Previsión. Fila: [hora UTC, °C, nubes bajas, medias, altas, viento m/s, racha, mm, símbolo, horas, dirección]
const Met={d:null,vivo:{},
 cercano(la,lo){return Object.entries(this.d.t).map(([n,v])=>({n,la:v[0],lo:v[1],T:v[2],d:distKm(la,lo,v[0],v[1])})).sort((a,b)=>a.d-b.d)[0]},
 en(la,lo){const k=la.toFixed(2)+lo.toFixed(2);return this.vivo[k]?{n:'',d:0,T:this.vivo[k].T,vivo:this.vivo[k].f}:this.cercano(la,lo)},
 fila(T,d){const t=+d;let r=null;for(const x of T){const u=Date.parse(x[0]+':00Z');if(u<=t+18e5)r=x;else break}if(!r)return null;const u=Date.parse(r[0]+':00Z');return t-u>r[9]*36e5+36e5?null:r},
 kp(d){const t=+d;let r=null;for(const[u,k]of this.d.kp){const x=Date.parse(u+':00Z');if(x<=t&&t<x+108e5)r=k}return r},
 cap(x){return Math.min(1,Math.max(x[2],x[3],x[4]*.35)/100)},
 async directo(la,lo){const a=la.toFixed(2),b=lo.toFixed(2),r=await fetch(`https://api.met.no/weatherapi/locationforecast/2.0/complete?lat=${a}&lon=${b}`);if(!r.ok)throw 0;const j=await r.json();
  this.vivo[a+b]={f:Date.now(),T:j.properties.timeseries.map(x=>{const i=x.data.instant.details,n=x.data.next_1_hours||x.data.next_6_hours||{};return[x.time.slice(0,13),Math.round(i.air_temperature),i.cloud_area_fraction_low,i.cloud_area_fraction_medium,i.cloud_area_fraction_high,Math.round(i.wind_speed),Math.round(i.wind_speed_of_gust||0),n.details?.precipitation_amount||0,n.summary?.symbol_code||'',x.data.next_1_hours?1:6,Math.round(i.wind_from_direction)]})}}};
// ---- Aurora: nubes y oscuridad mandan; el Kp solo matiza. 0 a 100, orientativo
function aurora(d,la,lo,T){const s=sol(d,la,lo),l=luna(d,la,lo),x=T&&Met.fila(T,d),k=Met.kp(d),os=Math.min(1,Math.max(0,(-s.al-5)/7));if(!x)return{os,nota:null,k,l,s};const cl=1-Met.cap(x),kf=k==null?.75:Math.min(1,.6+k*.11),lu=l.al>5?1-l.il*.12:1;return{os,cl,k,l,s,x,nota:Math.round(100*os*cl*kf*lu)}}
const palabra=n=>n==null?'Sin previsión':n>=60?'Muy buena':n>=40?'Buena':n>=20?'Justa':n>=8?'Difícil':'Casi nula';
if(typeof module!=='undefined')module.exports={horario,abierto,txtAb,oslo,deOslo,Red,distKm,mhm};
