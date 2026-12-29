'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const NUM=(n,d=0)=>Number(n).toLocaleString('es-ES',{minimumFractionDigits:d,maximumFractionDigits:d,useGrouping:'always'});
const ZH='Europe/Oslo';
const ahora=()=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:ZH,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value]));return{dia:`${p.year}-${p.month}-${p.day}`,hora:`${p.hour}:${p.minute}`};};
const fecha=f=>f?new Date(f+'T12:00Z').toLocaleDateString('es-ES',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'}):'Sin fecha';
const DEF={casas:[],dias:[],hechas:{},gastos:[],personas:5,nok:10.6288,nokDia:'2026-12-28',meteo:null,notas:'',reservas:[],compra:[],bingo:null,coche:null,kp:null,semana:{}};
let S;try{S=Object.assign({},DEF,JSON.parse(localStorage.getItem('lofoten-viaje')||'{}'));}catch{S={...DEF};}
const guarda=()=>{try{localStorage.setItem('lofoten-viaje',JSON.stringify(S));}catch{avisa('No queda sitio en el móvil para guardar.');}};
let tAv;const avisa=t=>{const a=$('#aviso');a.textContent=t;a.classList.add('ve');clearTimeout(tAv);tAv=setTimeout(()=>a.classList.remove('ve'),3200);};
const km=(a,b,c,d)=>{const r=Math.PI/180,x=Math.sin((c-a)*r/2)**2+Math.cos(a*r)*Math.cos(c*r)*Math.sin((d-b)*r/2)**2;return 12742*Math.asin(Math.sqrt(x));};
const llegar=(la,lo)=>`https://www.google.com/maps/dir/?api=1&destination=${la},${lo}&travelmode=driving`;
const horario=h=>esc(h).replace(/Mo/g,'lun').replace(/Tu/g,'mar').replace(/We/g,'mié').replace(/Th/g,'jue').replace(/Fr/g,'vie').replace(/Sa/g,'sáb').replace(/Su/g,'dom').replace(/PH/g,'festivos').replace(/\boff\b/g,'cerrado').replace(/;/g,',');
const ext=(u,t,c='btn mini')=>`<a class="${c}" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${t}</a>`;
let yo=null; // mi posición, solo en memoria

/* ---------- navegación ---------- */
let vista='';
function ir(v){
  vista=v;$$('.vista').forEach(s=>s.hidden=s.id!==v);
  $$('#nav button').forEach(b=>b.dataset.v===v?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
  ({hoy:pintaHoy,mapa:abreMapa,ruta:pintaRuta,hablar:pintaHablar,mas:pintaMas})[v]();
}
$('#nav').onclick=e=>{const b=e.target.closest('button');if(b)ir(b.dataset.v);};

/* ---------- túnel ---------- */
function pasos(lado,hora,n=3){const l=TUNEL[lado],r=l.filter(h=>h>=hora);return[...r,...l].slice(0,n);}
const enMin=(h,a)=>{const m=x=>x.slice(0,2)*60+ +x.slice(3);return(m(h)-m(a)+1440)%1440;};
const falta=m=>m===0?'ahora':m<60?`en ${m} min`:`en ${Math.floor(m/60)} h ${m%60?m%60+' min':''}`;
function cajaTunel(){
  const h=ahora().hora,f=(l,t)=>{const p=pasos(l,h);return`<div class="caja"><small>Desde ${t}</small><div class="gordo num">${p[0]}</div><div>${falta(enMin(p[0],h))}</div><small class="num">Luego ${p[1]} y ${p[2]}</small></div>`;};
  return`<h2>Túnel de Nappstraum</h2><p class="sua">Se cruza en caravana, detrás de un coche guía. Hora de Noruega: ${h}.</p><div class="dos">${f('leknes','Leknes')}${f('napp','Napp, vuelta')}</div><p class="sua">De 23:00 a 6:00 solo hay un paso. Llega con tiempo a la cola. ${ext(TUNEL.url,'Ver el horario oficial','')}</p>`;
}

/* ---------- tiempo ---------- */
async function traeMeteo(){
  if(S.meteo&&Date.now()-S.meteo.t<18e5)return;
  const u=`https://api.open-meteo.com/v1/forecast?latitude=${METEO.map(p=>p[1])}&longitude=${METEO.map(p=>p[2])}&current=temperature_2m,wind_gusts_10m,snowfall&hourly=cloud_cover&daily=sunrise,sunset&forecast_days=2&timezone=${encodeURIComponent(ZH)}`;
  try{
    const r=await fetch(u);if(!r.ok)throw 0;const d=await r.json();
    S.meteo={t:Date.now(),p:d.map(x=>({c:x.current.temperature_2m,g:x.current.wind_gusts_10m,n:x.current.snowfall,
      nub:x.hourly.time.map((t,i)=>[t,x.hourly.cloud_cover[i]]).filter(([t])=>{const h=+t.slice(11,13);return h>=20&&h<=23&&t.startsWith(x.daily.time[0]);}).reduce((a,[,v],_,l)=>a+v/l.length,0),
      sol:[x.daily.sunrise[0],x.daily.sunset[0]].map(t=>t&&!t.startsWith('1970')?t.slice(11,16):'')}))};
    guarda();
  }catch{S.meteoFallo=true;}
  if(vista==='hoy')$('#meteo')&&($('#meteo').innerHTML=cajaMeteo());
}
function cajaMeteo(){
  const m=S.meteo,of=`<div class="botones">${ext('https://www.vegvesen.no/en/traffic-information/','Carreteras en directo','btn pri')}${ext('https://www.varsom.no/en/','Aludes')}${ext('https://www.yr.no/en','Previsión')}<a class="btn mini" href="tel:175">Llamar al 175</a></div>`;
  let h='<h2>Carretera y tiempo</h2>';
  if(!m)return h+`<div class="caja">${S.meteoFallo?'No he podido leer el viento ahora. Usa los enlaces oficiales.':'Leyendo el viento de la carretera...'}</div>`+of;
  const vieja=Date.now()-m.t>36e5,niv=g=>g<50?0:g<75?1:2;
  h+=`<div class="caja"><ul class="lista">${METEO.map((p,i)=>{const x=m.p[i],n=niv(x.g);return`<li class="fila"><div class="crece"><h3>${p[0]}</h3><small class="num">${NUM(x.c)} °C${x.n>0?', nieva':''}</small></div><span class="luz l${n} num">${['Viento bajo','Con cuidado','Muy fuerte'][n]} ${NUM(x.g)} km/h</span></li>`;}).join('')}</ul></div>`;
  h+=`<p class="sua">Rachas a las ${new Date(m.t).toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'})}${vieja?' (dato antiguo, no hay conexión)':''}. Es una orientación: si la carretera está abierta lo dice Statens vegvesen, no esta app.</p>`+of;
  const k=m.p[1],q=k.nub<35?'Cielo bastante limpio':k.nub<70?'Claros y nubes':'Muy nublado';
  h+=`<h2>Esta noche en Leknes</h2><div class="caja"><div class="gordo">${q}</div><p>Nubes de 20 a 24 h: ${NUM(k.nub)} %. ${k.sol[0]&&k.sol[0]!==k.sol[1]?`Sol de ${k.sol[0]} a ${k.sol[1]}.`:'Hoy no sale el sol.'}</p><button class="mini" data-a="irauroras">Previsión de auroras</button></div>`;
  return h;
}

/* ---------- hoy ---------- */
function curioHoy(){
  const d=ahora().dia;
  if(d<'2027-01-01')return CURIOSIDADES[0];
  if(d<='2027-01-28')return CURIOSIDADES[+d.slice(8)-1];
  return CURIOSIDADES[Math.floor(Date.parse(d)/864e5)%28];
}
const abiertas=()=>{const d=ahora().dia;return d<'2027-01-01'?1:d<='2027-01-28'?+d.slice(8):28;};
function pintaHoy(){
  const d=ahora().dia,c=curioHoy(),ini=[...S.casas.map(x=>x.de),...S.dias.map(x=>x.fecha)].filter(Boolean).sort(),fal=ini[0]?Math.round((Date.parse(ini[0])-Date.parse(d))/864e5):null;
  const hoyD=S.dias.filter(x=>x.fecha===d),duermo=S.casas.find(x=>x.de<=d&&d<x.a);
  $('#hoy').innerHTML=`<header class="portada"><h1>Rumbo a Lofoten</h1><p>${fal>1?`Faltan ${fal} días.`:fal===1?'Mañana empieza.':fecha(d)}</p></header>
  ${plan?`<div class="vineta"><p>Te han pasado un plan con ${plan.casas.length} alojamientos, ${plan.dias.length} días y ${plan.reservas.length} reservas. Si lo cargas, sustituye al tuyo.</p><div class="botones"><button data-a="cargar">Cargar el plan</button><button data-a="nocargar">Ahora no</button></div></div>`:''}
  ${duermo?`<div class="caja fila"><div class="crece"><small>Hoy duermes en</small><h3>${esc(duermo.n)}</h3></div>${ext(llegar(duermo.lat,duermo.lon),'Cómo llegar')}</div>`:''}
  ${hoyD.map(x=>`<div class="caja"><small>El plan de hoy</small><h3>${esc(x.t||'Ruta')}</h3><p>${x.p.map(q=>esc(q.n)).join(', ')||'Sin paradas todavía'}</p></div>`).join('')}
  ${S.reservas.filter(x=>x.f===d).map(x=>`<div class="caja"><small class="num">Hoy${x.h?' a las '+esc(x.h):''}</small><h3>${esc(x.q)}</h3>${x.c?`<p>Localizador: ${esc(x.c)}</p>`:''}</div>`).join('')}
  <div class="vineta"><p>${esc(c[1])}</p><p class="sua">${esc(c[3])}</p></div>
  <div class="botones"><button data-a="mandasitio">Mandar mi ubicación</button></div>${cajaTunel()}<div id="meteo">${cajaMeteo()}</div>`;
  traeMeteo();
}
setInterval(()=>{if(vista==='hoy'&&!document.hidden){const y=$('#hoy').scrollTop;pintaHoy();$('#hoy').scrollTop=y;}},60000);

/* ---------- mapa ---------- */
let M,capas={},linea,ver=new Set(['x','g']);
const puntoSitio=t=>L.divIcon({className:'',html:`<div class="pin ${t}"><span>${t==='casa'?'C':'★'}</span></div>`,iconSize:[26,26],iconAnchor:[13,30],popupAnchor:[0,-28]});
const popup=(n,la,lo,extra='')=>`<h3>${esc(n)}</h3>${extra}<div class="botones">${ext(llegar(la,lo),'Cómo llegar','btn mini pri')}<button class="mini" data-a="parada" data-n="${esc(n)}" data-la="${la}" data-lo="${lo}">Añadir a la ruta</button></div>`;
function abreMapa(){
  if(!M){
    M=L.map('lienzo',{zoomControl:false,preferCanvas:true}).setView([68.14,13.7],9);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'}).addTo(M);
    M.on('contextmenu',e=>{const la=+e.latlng.lat.toFixed(5),lo=+e.latlng.lng.toFixed(5);L.popup().setLatLng(e.latlng).setContent(`<h3>Punto marcado</h3><div class="botones"><button class="mini pri" data-a="casaaqui" data-la="${la}" data-lo="${lo}">Dormimos aquí</button><button class="mini" data-a="parada" data-n="Punto marcado" data-la="${la}" data-lo="${lo}">Añadir a la ruta</button></div>`).openOn(M);});
    capas.x=L.layerGroup(SITIOS.map(s=>L.marker([s[2],s[3]],{icon:puntoSitio(''),title:s[1],alt:s[1]}).bindPopup(popup(s[1],s[2],s[3],`<p>${esc(s[6])}</p>${s[7]?ext(s[7],'Más información',''):''}`))));
    for(const k in TIPOS)capas[k]=L.layerGroup(SERV.filter(s=>s[0]===k).map(s=>L.circleMarker([s[1],s[2]],{radius:8,weight:2,color:'#0b1830',fillColor:TIPOS[k][1],fillOpacity:1}).bindPopup(popup(s[3],s[1],s[2],`<p>${TIPOS[k][0]}. ${s[4]?horario(s[4]):'Horario sin confirmar.'}${s[3].endsWith('sin nombre')?' Puede ser un surtidor de puerto: confírmalo antes de ir justo.':''}</p>`))));
    capas.casa=L.layerGroup().addTo(M);linea=L.layerGroup().addTo(M);
  }
  capas.casa.clearLayers();S.casas.forEach(c=>L.marker([c.lat,c.lon],{icon:puntoSitio('casa'),title:c.n,alt:c.n}).bindPopup(popup(c.n,c.lat,c.lon,`<p>${fecha(c.de)} a ${fecha(c.a)}</p>`)).addTo(capas.casa));
  filtros();setTimeout(()=>M.invalidateSize(),0);
}
function filtros(){
  $('#filtros').innerHTML=[['x','Qué ver','#ffd24d'],...Object.entries(TIPOS).map(([k,v])=>[k,...v])].map(([k,n,c])=>`<button class="chip" style="--c:${c}" data-k="${k}" aria-pressed="${ver.has(k)}"><i></i>${n}</button>`).join('');
  for(const k of['x',...Object.keys(TIPOS)])ver.has(k)?capas[k].addTo(M):capas[k].remove();
}
$('#filtros').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k,x=$('#filtros').scrollLeft;ver.has(k)?ver.delete(k):ver.add(k);filtros();$('#filtros').scrollLeft=x;if(!$('#cerca').hidden)cerca();};
function ubica(){return new Promise((ok,no)=>{if(!navigator.geolocation)return no(new Error('Este móvil no da la ubicación.'));navigator.geolocation.getCurrentPosition(p=>{yo={lat:p.coords.latitude,lon:p.coords.longitude,m:p.coords.accuracy};ok(yo);},e=>no(new Error(e.code===1?'Da permiso de ubicación al navegador para usar esto.':'No encuentro la señal GPS. Prueba al aire libre.')),{enableHighAccuracy:true,timeout:15000,maximumAge:60000});});}
let puntoYo;
$('#gps').onclick=async()=>{
  $('#gps').textContent='Buscando...';
  try{await ubica();puntoYo?.remove();puntoYo=L.layerGroup([L.circle([yo.lat,yo.lon],{radius:yo.m,weight:1,color:'#1a73e8',interactive:false}),L.circleMarker([yo.lat,yo.lon],{radius:9,weight:3,color:'#fff',fillColor:'#1a73e8',fillOpacity:1,interactive:false})]).addTo(M);M.setView([yo.lat,yo.lon],12);cerca();}
  catch(e){avisa(e.message);}
  $('#gps').textContent='Dónde estoy';
};
function cerca(){
  const l=[...(ver.has('x')?SITIOS.map(s=>({n:s[1],la:s[2],lo:s[3],t:'Qué ver'})):[]),...SERV.filter(s=>ver.has(s[0])).map(s=>({n:s[3],la:s[1],lo:s[2],t:TIPOS[s[0]][0]}))].map(x=>({...x,d:km(yo.lat,yo.lon,x.la,x.lo)})).sort((a,b)=>a.d-b.d).slice(0,12);
  const h=$('#cerca');h.hidden=false;
  h.innerHTML=`<div class="fila"><h2 style="margin:0">Cerca de ti</h2><button class="mini" data-a="cierracerca">Cerrar</button></div><p class="sua">En línea recta. Cambia los filtros de arriba para ver otras cosas.</p><ul class="lista">${l.map(x=>`<li class="fila"><div class="crece"><h3>${esc(x.n)}</h3><small>${x.t}, a ${NUM(x.d,x.d<10?1:0)} km</small></div>${ext(llegar(x.la,x.lo),'Ir')}</li>`).join('')||'<li>Activa algún filtro.</li>'}</ul>`;
}

/* ---------- ruta ---------- */
const oeste=p=>p.lat<68.17&&p.lon<13.46;
async function calcula(d){
  if(d.p.length<2){d.r=null;guarda();return;}
  const firma=d.p.map(p=>p.lon+','+p.lat).join(';');if(d.r&&d.r.f===firma&&!d.r.aprox)return;
  try{
    const r=await fetch(`https://router.project-osrm.org/route/v1/driving/${firma}?overview=simplified&geometries=geojson`);if(!r.ok)throw 0;
    const j=await r.json();if(j.code!=='Ok')throw 0;
    d.r={f:firma,km:j.routes[0].distance/1000,min:j.routes[0].duration/60*1.3,g:j.routes[0].geometry.coordinates.map(c=>[+c[1].toFixed(4),+c[0].toFixed(4)])};
  }catch{let k=0;d.p.slice(1).forEach((p,i)=>k+=km(d.p[i].lat,d.p[i].lon,p.lat,p.lon));d.r={f:firma,km:k*1.6,min:k*1.6/50*60,g:d.p.map(p=>[p.lat,p.lon]),aprox:1};}
  guarda();
}
const dur=m=>{m=Math.round(m/5)*5;return m<60?m+' min':`${Math.floor(m/60)} h ${m%60?m%60+' min':''}`;};
const gmaps=p=>`https://www.google.com/maps/dir/?api=1&travelmode=driving&origin=${p[0].lat},${p[0].lon}&destination=${p.at(-1).lat},${p.at(-1).lon}${p.length>2?'&waypoints='+encodeURIComponent(p.slice(1,-1).map(x=>x.lat+','+x.lon).join('|')):''}`;
const opciones=()=>`<option value="">Añadir parada...</option>${S.casas.length?`<optgroup label="Donde dormimos">${S.casas.map(c=>`<option value="c:${c.id}">${esc(c.n)}</option>`).join('')}</optgroup>`:''}${Object.entries(ZONAS).map(([z,n])=>`<optgroup label="${n}">${SITIOS.filter(s=>s[4]===z).map(s=>`<option value="s:${s[0]}">${esc(s[1])}</option>`).join('')}</optgroup>`).join('')}<optgroup label="Otros"><option value="yo">Mi posición ahora</option></optgroup>`;
let editaCasa=null;
function pintaRuta(){
  S.dias.sort((a,b)=>(a.fecha||'9').localeCompare(b.fecha||'9'));S.casas.sort((a,b)=>(a.de||'9').localeCompare(b.de||'9'));
  const y=$('#ruta').scrollTop,e=editaCasa;
  $('#ruta').innerHTML=`<header class="top"><h1>Nuestra ruta</h1></header><p class="sua">Se guarda solo en este móvil. Para que los demás tengan lo mismo, pásales el plan.</p>
  <h2>Dónde dormimos</h2>
  ${S.casas.map(c=>`<div class="caja"><h3>${esc(c.n)}</h3><p class="sua">${fecha(c.de)} a ${fecha(c.a)}${yo?`, a ${NUM(km(yo.lat,yo.lon,c.lat,c.lon))} km de ti`:''}</p>${c.nota?`<p style="white-space:pre-wrap">${esc(c.nota)}</p>`:''}<div class="botones">${ext(llegar(c.lat,c.lon),'Cómo llegar','btn mini pri')}<button class="mini" data-a="editacasa" data-id="${c.id}">Editar</button><button class="mini" data-a="borracasa" data-id="${c.id}">Quitar</button></div></div>`).join('')}
  ${e?`<form class="caja" id="fcasa"><label>Nombre<input name="n" required maxlength="80" value="${esc(e.n)}" placeholder="Cabaña de Ballstad"></label><div class="dos"><label>Entrada<input type="date" name="de" value="${esc(e.de)}" required></label><label>Salida<input type="date" name="a" value="${esc(e.a)}" required></label></div>
  <label>Dónde está<select name="donde">${e.lat?'<option value="ya">El punto ya guardado</option>':''}<option value="yo">Donde estoy ahora</option>${LUGARES.map((l,i)=>`<option value="${i}">${l[0]}</option>`).join('')}</select></label><label>O pega las coordenadas de Google Maps<input name="co" inputmode="text" placeholder="68.0743, 13.5450" maxlength="60"></label><label>Notas: llaves, wifi, teléfono<textarea name="nota" maxlength="600">${esc(e.nota)}</textarea></label><div class="botones"><button class="pri">Guardar</button><button type="button" data-a="cancelacasa">Cancelar</button></div></form>`:`<button data-a="nuevacasa">Añadir alojamiento</button>`}
  <h2>Día a día</h2>
  ${S.dias.map(d=>{const cruza=d.p.some((p,i)=>i&&oeste(p)!==oeste(d.p[i-1]));return`<div class="caja" data-dia="${d.id}"><div class="dos"><label>Fecha<input type="date" data-c="fecha" value="${esc(d.fecha)}"></label><label>Nombre<input data-c="t" maxlength="60" value="${esc(d.t)}" placeholder="Día de playas"></label></div>
  <ul class="lista">${d.p.map((p,i)=>`<li class="fila"><span class="crece">${i+1}. ${esc(p.n)}</span>${i?`<button class="mini" data-a="sube" data-i="${i}" aria-label="Subir ${esc(p.n)}">↑</button>`:''}<button class="mini" data-a="quita" data-i="${i}" aria-label="Quitar ${esc(p.n)}">✕</button></li>`).join('')}</ul>
  <select data-c="mas" aria-label="Añadir parada">${opciones()}</select>
  ${d.r?`<p style="margin-top:12px"><b class="num">${NUM(d.r.km)} km, unas ${dur(d.r.min)} al volante</b><br><small>${d.r.aprox?'Cálculo a ojo, sin conexión.':'Con un 30 % más de tiempo por el invierno. No cuenta paradas ni la cola del túnel.'}</small></p>`:''}
  ${cruza?`<p class="vineta">Esta ruta cruza el túnel de Nappstraum. Mira la hora de paso en la pestaña Hoy.</p>`:''}
  <div class="botones">${d.p.length>1?`<button class="mini pri" data-a="verruta">Ver en el mapa</button>${ext(gmaps(d.p),'Abrir en Google Maps')}`:''}<button class="mini" data-a="borradia">Borrar día</button></div></div>`;}).join('')}
  <button data-a="nuevodia">Añadir un día</button>
  <h2>Días ya pensados</h2><p class="sua">Salen de Ballstad. Al añadirlos puedes cambiar lo que quieras.</p>${PLANES.map((p,i)=>`<div class="caja fila"><div class="crece"><h3>${p[0]}</h3><small>${p[1]}</small></div><button class="mini" data-a="usaplan" data-i="${i}">Añadir</button></div>`).join('')}
  <h2>Compartir el plan</h2><p class="sua">Crea un enlace con los alojamientos, los días y las reservas. Lleva las direcciones y las notas dentro: mándalo solo a quien viaje.</p><button class="pri" data-a="comparte">Pasar el plan</button>`;
  $('#ruta').scrollTop=y;
}
const LUGARES=[['Ballstad',68.0743,13.54505],['Leknes',68.14746,13.61153],['Stamsund',68.13007,13.84923],['Henningsvær',68.15289,14.20072],['Kabelvåg',68.21012,14.47738],['Svolvær',68.23217,14.5646],['Ramberg',68.08991,13.22989],['Reine',67.93247,13.08877],['Å',67.87962,12.98404],['Sortland',68.69513,15.41483],['Harstad',68.79867,16.54549],['Evenes',68.48932,16.68527],['Narvik',68.44104,17.4357],['Tromsø',69.6496,18.95914]];
const diaDe=el=>S.dias.find(d=>d.id===el.closest('[data-dia]')?.dataset.dia);
$('#ruta').addEventListener('change',async e=>{
  const c=e.target.dataset.c,d=c&&diaDe(e.target);if(!d)return;
  if(c==='mas'){
    const v=e.target.value;let p;
    if(v==='yo'){try{await ubica();p={n:'Mi posición',lat:+yo.lat.toFixed(5),lon:+yo.lon.toFixed(5)};}catch(x){avisa(x.message);e.target.value='';return;}}
    else if(v[0]==='c'){const k=S.casas.find(x=>x.id===v.slice(2));p={n:k.n,lat:k.lat,lon:k.lon};}
    else if(v){const s=SITIOS.find(x=>x[0]===v.slice(2));p={n:s[1],lat:s[2],lon:s[3]};}
    if(p){d.p.push(p);guarda();await calcula(d);}
  }else{d[c]=e.target.value;guarda();if(c==='t')return;}
  pintaRuta();
});
$('#ruta').addEventListener('submit',async e=>{
  e.preventDefault();const f=Object.fromEntries(new FormData(e.target)),c=editaCasa;let la=c.lat,lo=c.lon;
  if(f.a<=f.de)return avisa('La salida tiene que ser después de la entrada.');
  if(f.co.trim()){const m=f.co.match(/(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)/);if(!m||+m[1]<55||+m[1]>72)return avisa('No entiendo esas coordenadas. Ejemplo: 68.0743, 13.5450');la=+m[1];lo=+m[2];}
  else if(f.donde==='yo'){try{await ubica();la=yo.lat;lo=yo.lon;}catch(x){return avisa(x.message);}}
  else if(f.donde!=='ya'){la=LUGARES[f.donde][1];lo=LUGARES[f.donde][2];}
  const n={id:c.id||uid(),n:f.n.trim(),de:f.de,a:f.a,nota:f.nota.trim(),lat:+(+la).toFixed(5),lon:+(+lo).toFixed(5)};
  S.casas=S.casas.filter(x=>x.id!==n.id).concat(n);editaCasa=null;guarda();pintaRuta();avisa('Guardado en este móvil.');
});

/* ---------- compartir ---------- */
const a64=o=>btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const de64=s=>JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));
let plan=null;
function leePlan(){
  const m=location.hash.match(/^#plan=([\w-]+)$/);if(!m)return;
  try{const o=de64(m[1]),t=(x,n)=>String(x??'').slice(0,n),f=x=>/^\d{4}-\d\d-\d\d$/.test(x)?x:'',pt=p=>({n:t(p.n,80),lat:+p.lat,lon:+p.lon}),ok=p=>isFinite(p.lat)&&isFinite(p.lon);
    plan={casas:o.c.slice(0,30).map(c=>({...pt(c),id:uid(),de:f(c.de),a:f(c.a),nota:t(c.nota,600)})).filter(ok),dias:o.d.slice(0,40).map(d=>({id:uid(),fecha:f(d.fecha),t:t(d.t,60),p:d.p.slice(0,25).map(pt).filter(ok)})),reservas:(o.r||[]).slice(0,40).map(z=>({id:uid(),q:t(z.q,80),f:f(z.f),h:/^\d\d:\d\d$/.test(z.h)?z.h:'',c:t(z.c,40),nota:t(z.nota,400)}))};
  }catch{avisa('El enlace del plan está incompleto. Pide que te lo manden otra vez.');}
  history.replaceState(null,'',location.pathname);
}
async function comparte(){
  if(!S.casas.length&&!S.dias.length&&!S.reservas.length)return avisa('Añade primero un alojamiento, un día o una reserva.');
  const u=location.origin+location.pathname+'#plan='+a64({c:S.casas.map(({id,...c})=>c),d:S.dias.map(({id,r,...d})=>d),r:S.reservas.map(({id,...z})=>z)});
  try{if(navigator.share)await navigator.share({title:'Plan de Lofoten',url:u});else{await navigator.clipboard.writeText(u);avisa('Enlace copiado.');}}catch(e){if(e.name!=='AbortError')avisa('No se ha podido compartir desde este navegador.');}
}

/* ---------- hablar ---------- */
let sentido='es';
function pintaHablar(){
  $('#hablar').innerHTML=`<header class="top"><h1>Hablar noruego</h1></header>
  <div class="caja" style="margin-top:14px"><label>${sentido==='es'?'Escribe en español':'Escribe en noruego'}<textarea id="tr" maxlength="1000"></textarea></label><div class="botones"><button class="pri" data-a="traduce">Traducir</button><button data-a="gira">${sentido==='es'?'Español a noruego':'Noruego a español'} ⇄</button></div><p class="sua" style="margin-top:10px">Abre Google Traductor con tu texto. Descarga allí el noruego antes de salir y funcionará sin cobertura; con su cámara puedes leer carteles y menús.</p></div>
  <p class="sua">Casi todo el mundo habla inglés. Con Oír, el móvil la lee en voz alta si tiene voz noruega.</p>
  ${Object.entries(FRASES).map(([t,l],i)=>`<details${i?'':' open'}><summary>${t}</summary><ul class="lista">${l.map(f=>`<li class="fila"><div class="crece"><small>${f[0]}</small><h3 lang="nb">${f[1]}</h3><small>${f[2]}</small></div><button class="mini" data-a="oye" data-t="${esc(f[1])}" aria-label="Oír ${esc(f[1])}">Oír</button></li>`).join('')}</ul></details>`).join('')}
  <details><summary>Carteles de la carretera</summary><ul class="lista">${SENALES.map(s=>`<li><h3 lang="nb">${s[0]}</h3><small>${s[1]}</small></li>`).join('')}</ul></details>
  <p class="sua">La pronunciación escrita es aproximada.</p>`;
}
function oye(t){
  if(!('speechSynthesis'in window))return avisa('Este navegador no puede leer en voz alta.');
  const v=speechSynthesis.getVoices().find(v=>/^(nb|no)\b/i.test(v.lang));
  if(speechSynthesis.getVoices().length&&!v)return avisa('Tu móvil no tiene voz en noruego. Guíate por la pronunciación escrita.');
  const u=new SpeechSynthesisUtterance(t.replace(/\.\.\./g,''));u.lang='nb-NO';if(v)u.voice=v;u.rate=.85;speechSynthesis.cancel();speechSynthesis.speak(u);
}

/* ---------- más ---------- */
async function traeCambio(){
  if(S.nokVisto===ahora().dia)return;
  try{const r=await fetch('https://api.frankfurter.dev/v1/latest?base=EUR&symbols=NOK');if(!r.ok)return;const j=await r.json();S.nok=j.rates.NOK;S.nokDia=j.date;S.nokVisto=ahora().dia;guarda();if(vista==='mas'&&!$('#mas').contains(document.activeElement))pintaMas();}catch{}
}
const eur=n=>NUM(n/S.nok,2)+' €';
let sec=null;
const SEC={
dinero:['Dinero','Cambio y gastos'],reservas:['Reservas','Vuelos, coches, entradas'],compra:['Compra','La lista del súper'],coche:['Coche','Dónde lo dejamos'],
auroras:['Auroras','Hoy y cómo fotografiarlas'],semana:['7 días','Tiempo por zonas'],diario:['Diario','Texto y fotos'],juegos:['Juegos','Bingo y concursos'],
ayuda:['Emergencias','Teléfonos y ubicación'],consejos:['Consejos','Lo que conviene saber'],listas:['Listas','Maleta y coche'],curio:['Curiosidades','Una por día'],notas:['Notas','Lo que sea']};
const PINTA={
dinero(){
  const tot=S.gastos.reduce((x,g)=>x+g.k,0),por={};S.gastos.forEach(g=>{if(g.w)por[g.w]=(por[g.w]||0)+g.k;});
  return`<h2>Coronas y euros</h2><div class="caja"><div class="dos"><label>Coronas<input id="nok" inputmode="decimal" value="100"></label><label>Euros<input id="eur" inputmode="decimal" value="${NUM(100/S.nok,2)}"></label></div><p class="sua">1 € son ${NUM(S.nok,2)} coronas, cambio del BCE del ${fecha(S.nokDia)}. Tu banco puede aplicar otro.</p><ul class="lista">${PRECIOS.map(p=>`<li class="fila"><span class="crece">${p[0]}</span><span class="num">${p[1]} kr, ${eur(p[1])}</span></li>`).join('')}</ul></div>
  <h2>Gastos del viaje</h2><form class="caja" id="fgasto"><div class="dos"><label>Qué<input name="q" required maxlength="50" placeholder="Compra"></label><label>Coronas<input name="k" required inputmode="decimal"></label><label>Quién paga<input name="w" maxlength="20" list="quien"></label><label>Cuántos somos<input id="per" type="number" min="1" max="30" value="${S.personas}"></label></div><datalist id="quien">${Object.keys(por).map(x=>`<option value="${esc(x)}">`).join('')}</datalist><button class="pri">Apuntar</button></form>
  ${S.gastos.length?`<div class="caja"><p><b>${NUM(tot)} kr, ${eur(tot)}. A cada uno le tocan ${eur(tot/S.personas)}.</b></p>${Object.entries(por).map(([w,k])=>{const d=k-tot/S.personas;return`<p>${esc(w)} ha puesto ${eur(k)}: ${Math.abs(d)<1?'está en paz':d>0?'le deben '+eur(d):'debe '+eur(-d)}.</p>`;}).join('')}<ul class="lista">${S.gastos.map(g=>`<li class="fila"><span class="crece">${esc(g.q)}${g.w?`<br><small>${esc(g.w)}</small>`:''}</span><span class="num">${NUM(g.k)} kr</span><button class="mini" data-a="borragasto" data-id="${g.id}" aria-label="Quitar ${esc(g.q)}">✕</button></li>`).join('')}</ul></div>`:''}`;
},
reservas(){
  S.reservas.sort((x,y)=>(x.f+x.h).localeCompare(y.f+y.h));
  return`<p class="sua">Se guardan en este móvil y viajan también al pasar el plan.</p>${S.reservas.map(x=>`<div class="caja"><small class="num">${fecha(x.f)}${x.h?', '+esc(x.h):''}</small><h3>${esc(x.q)}</h3>${x.c?`<p>Localizador: <b>${esc(x.c)}</b></p>`:''}${x.nota?`<p style="white-space:pre-wrap">${esc(x.nota)}</p>`:''}<button class="mini" data-a="borrareserva" data-id="${x.id}">Quitar</button></div>`).join('')}
  <form class="caja" id="freserva"><label>Qué es<input name="q" required maxlength="80" placeholder="Vuelo de vuelta"></label><div class="dos"><label>Fecha<input type="date" name="f" required></label><label>Hora<input type="time" name="h"></label></div><label>Localizador<input name="c" maxlength="40" autocapitalize="characters"></label><label>Notas<textarea name="nota" maxlength="400"></textarea></label><button class="pri">Guardar reserva</button></form>`;
},
compra(){
  return`<form class="fila" id="fcompra" style="margin:14px 0"><input name="q" required maxlength="60" placeholder="Leche, pan, café..." aria-label="Añadir a la lista"><button class="pri">Añadir</button></form>
  ${S.compra.length?`<div class="caja">${S.compra.map(x=>`<label class="tarea"><input type="checkbox" data-cp="${x.id}"${x.ok?' checked':''}><span>${esc(x.q)}</span></label>`).join('')}</div><div class="botones"><button data-a="mandacompra">Mandar la lista</button><button data-a="limpiacompra">Quitar lo comprado</button></div>`:'<p class="sua">La lista está vacía.</p>'}
  <p class="sua" style="margin-top:14px">Los súper grandes cierran el domingo. Los tienes en el Mapa, en el filtro Súper.</p>`;
},
coche(){
  const c=S.coche;return`<p class="sua">Con nieve todos los coches se parecen. Guarda el sitio al aparcar.</p>${c?`<div class="caja"><h3>Aparcado el ${new Date(c.t).toLocaleString('es-ES',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</h3><p class="num">${c.lat.toFixed(5)}, ${c.lon.toFixed(5)}</p>${ext(`https://www.google.com/maps/dir/?api=1&destination=${c.lat},${c.lon}&travelmode=walking`,'Volver andando','btn mini pri')}</div>`:''}<button class="${c?'':'pri'}" data-a="aparco">He aparcado aquí</button>`;
},
auroras(){
  return`<div id="kp">${cajaKp()}</div><h2>Dónde ir</h2><div class="caja"><ul class="lista">${SITIOS.filter(s=>s[5].includes('a')).map(s=>`<li class="fila"><div class="crece"><h3>${esc(s[1])}</h3><small>${s[4]==='O'?'Al otro lado del túnel':'Sin cruzar el túnel desde Ballstad'}</small></div>${ext(llegar(s[2],s[3]),'Ir')}</li>`).join('')}</ul></div><h2>Cómo fotografiarlas</h2><div class="caja"><ul class="lista">${FOTO.map(f=>`<li>${f}</li>`).join('')}</ul></div>`;
},
semana(){return`<label style="margin-top:14px">Zona<select id="zona">${METEO.map((m,i)=>`<option value="${i}"${i===zona?' selected':''}>${m[0]}</option>`).join('')}</select></label><div id="semana">${cajaSemana()}</div>`;},
diario(){return`<form class="caja" id="fdiario" style="margin-top:14px"><label>Qué ha pasado hoy<textarea name="t" maxlength="3000"></textarea></label><label>Foto<input type="file" name="foto" accept="image/*"></label><button class="pri">Guardar en el diario</button></form><p class="sua">Se queda en este móvil. Si borras los datos del navegador, se pierde.</p><div id="entradas"></div>`;},
juegos(){
  if(!S.bingo)S.bingo={c:[...BINGO].sort(()=>Math.random()-.5).slice(0,16),x:[]};
  const b=S.bingo,l=[0,1,2,3].flatMap(i=>[[0,1,2,3].map(j=>i*4+j),[0,1,2,3].map(j=>j*4+i)]).concat([[0,5,10,15],[3,6,9,12]]).filter(z=>z.every(k=>b.x.includes(k))).length;
  return`<h2>Bingo de Lofoten</h2><p class="sua">Cada móvil tiene un cartón distinto. Toca lo que hayáis visto.</p><div class="bingo">${b.c.map((x,i)=>`<button data-a="bingo" data-i="${i}" aria-pressed="${b.x.includes(i)}">${x}</button>`).join('')}</div><p style="margin-top:10px"><b>${b.x.length===16?'¡Bingo!':l?`${l} ${l===1?'línea':'líneas'}.`:'Todavía sin línea.'}</b></p><button class="mini" data-a="otrobingo">Cartón nuevo</button>
  <h2>Concurso</h2>${juego?pintaJuego():`<div class="botones"><button class="pri" data-a="quiz">Preguntas de Lofoten</button><button data-a="vocab">Palabras en noruego</button></div>`}`;
},
ayuda(){return`<div class="caja" style="margin-top:14px"><ul class="lista">${TELEFONOS.map(t=>`<li class="fila"><span class="crece">${t[1]}</span><a class="btn mini" href="tel:${t[0]}">${t[0].startsWith('+')?'+47 22 17 51 75':t[0]}</a></li>`).join('')}</ul></div><h2>Dónde estoy</h2><div class="caja"><p>Lee estos números a emergencias o mándaselos al otro coche.</p><p class="gordo num" id="coord">${yo?yo.lat.toFixed(5)+', '+yo.lon.toFixed(5):'Sin localizar todavía'}</p><div class="botones"><button class="pri" data-a="localiza">Localizarme</button><button data-a="mandasitio">Mandar mi ubicación</button></div></div>`;},
consejos(){return`<div style="height:14px"></div>`+CONSEJOS.map(c=>`<details><summary>${c[0]}</summary><p>${c[1]}</p></details>`).join('');},
listas(){return`<div style="height:14px"></div>`+Object.entries(LISTAS).map(([t,l])=>`<details><summary>${t} (${l.filter(x=>S.hechas[x]).length} de ${l.length})</summary><div>${l.map(x=>`<label class="tarea"><input type="checkbox" data-h="${esc(x)}"${S.hechas[x]?' checked':''}><span>${x}</span></label>`).join('')}<button class="mini" data-a="limpia" data-l="${esc(t)}">Empezar de cero</button></div></details>`).join('');},
curio(){const n=abiertas();return`<p class="sua">${n<28?`Se abre una cada día de enero. Van ${n} de 28.`:'Las 28.'}</p><div class="caja"><ul class="lista">${CURIOSIDADES.slice(0,n).map(c=>`<li><p>${c[0]}. ${esc(c[1])}${c[2]?' '+ext(c[2],'Fuente',''):''}</p><small>${esc(c[3])}</small></li>`).join('')}</ul></div>`;},
notas(){return`<textarea id="notas" style="min-height:45vh;margin-top:14px" maxlength="5000" aria-label="Notas" placeholder="Matrículas, ideas, lo que sea...">${esc(S.notas)}</textarea>`;}
};
function pintaMas(){
  const e=$('#mas'),y=e.scrollTop,ab=$$('#mas details').map(d=>d.open),igual=e.dataset.s===String(sec);
  e.dataset.s=sec;
  e.innerHTML=sec?`<header class="top"><button class="mini" data-a="vuelve">‹ Todo</button><h1 style="margin-top:12px">${SEC[sec][0]}</h1></header>${PINTA[sec]()}`:
  `<header class="top"><h1>Todo lo demás</h1></header><div class="menu">${Object.entries(SEC).map(([k,v])=>`<button data-a="abre" data-s="${k}"><b>${v[0]}</b><small>${v[1]}</small></button>`).join('')}</div><h2>Sin cobertura</h2><p class="sua">La app se abre sin conexión después de la primera visita. Del mapa quedan guardadas las zonas que ya hayas mirado: pásate por Ballstad, Reine y Svolvær con wifi antes de salir. Lo que escribes se queda en este móvil.</p><p class="sua">Mapa y servicios: colaboradores de OpenStreetMap. Tiempo: Open-Meteo. Rutas: OSRM. Auroras: NOAA. Los horarios pueden cambiar.</p>`;
  if(igual){$$('#mas details').forEach((d,i)=>d.open=!!ab[i]);e.scrollTop=y;}else e.scrollTop=0;
  if(sec==='dinero')traeCambio();if(sec==='auroras')traeKp();if(sec==='semana')traeSemana();if(sec==='diario')pintaDiario();
}
/* auroras */
async function traeKp(){
  if(!S.kp||Date.now()-S.kp.t>18e5)try{
    const r=await fetch('https://services.swpc.noaa.gov/products/noaa-planetary-k-index-forecast.json');if(!r.ok)throw 0;const j=await r.json();
    const f=Array.isArray(j[0])?j.slice(1).map(x=>[x[0],+x[1]]):j.map(x=>[x.time_tag,+x.kp]);
    S.kp={t:Date.now(),f:f.map(([t,k])=>[Date.parse(t.replace(' ','T').replace(/Z?$/,'Z')),k]).filter(x=>x[0]>Date.now()-108e5&&isFinite(x[1])).slice(0,24)};guarda();
  }catch{if(!S.kp)S.kpFallo=true;}
  if($('#kp'))$('#kp').innerHTML=cajaKp();
}
function kpNoche(){
  if(!S.kp)return[];const n={};
  for(const[t,k]of S.kp.f){const d=new Date(t),h=+d.toLocaleString('en-GB',{timeZone:ZH,hour:'2-digit',hourCycle:'h23'}),f=new Date(t-(h<6?432e5:0)).toLocaleDateString('en-CA',{timeZone:ZH});if(h>=18||h<4)n[f]=Math.max(n[f]??0,k);}
  return Object.entries(n).slice(0,3);
}
function cajaKp(){
  const l=kpNoche();if(!l.length)return`<div class="caja" style="margin-top:14px">${S.kpFallo?'No he podido leer la previsión de la NOAA ahora.':'Leyendo la previsión de auroras...'}</div>`;
  return`<h2>Próximas noches</h2><div class="caja"><ul class="lista">${l.map(([f,k])=>`<li class="fila"><span class="crece">${fecha(f)}</span><span class="luz l${k>=2?0:1} num">${k>=5?'Muy fuerte':k>=3?'Buena':k>=2?'Suficiente':'Floja'}, Kp ${NUM(k,1)}</span></li>`).join('')}</ul></div><p class="sua">En Lofoten suele bastar con Kp 2. Manda más que el cielo esté despejado: míralo en 7 días. Previsión de la NOAA, puede fallar.</p>`;
}
/* siete dias */
let zona=1;
async function traeSemana(){
  const z=zona,g=S.semana[z];
  if(!g||Date.now()-g.t>36e5)try{
    const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${METEO[z][1]}&longitude=${METEO[z][2]}&daily=weather_code,temperature_2m_max,temperature_2m_min,wind_gusts_10m_max,snowfall_sum,sunrise,sunset&hourly=cloud_cover&forecast_days=7&timezone=${encodeURIComponent(ZH)}`);if(!r.ok)throw 0;const j=await r.json(),d=j.daily;
    S.semana[z]={t:Date.now(),d:d.time.map((t,i)=>({f:t,c:d.weather_code[i],x:d.temperature_2m_max[i],n:d.temperature_2m_min[i],g:d.wind_gusts_10m_max[i],s:d.snowfall_sum[i],o:[d.sunrise[i],d.sunset[i]].map(k=>k&&!k.startsWith('1970')?k.slice(11,16):''),u:[20,21,22,23].reduce((a,h)=>a+(j.hourly.cloud_cover[i*24+h]??0)/4,0)}))};guarda();
  }catch{if(!g)S.semanaFallo=true;}
  if(z===zona&&$('#semana'))$('#semana').innerHTML=cajaSemana();
}
function cajaSemana(){
  const g=S.semana[zona];if(!g)return`<div class="caja">${S.semanaFallo?'No he podido leer la previsión ahora.':'Leyendo la previsión...'}</div>`;
  return g.d.map(x=>{const n=x.g<50?0:x.g<75?1:2;return`<div class="caja"><div class="fila"><h3 class="crece">${fecha(x.f)}</h3><span class="luz l${n} num">Rachas ${NUM(x.g)} km/h</span></div><p>${CIELO(x.c)}, de ${NUM(x.n)} a ${NUM(x.x)} °C${x.s>=1?`, ${NUM(x.s)} cm de nieve`:''}</p><small>${x.o[0]&&x.o[0]!==x.o[1]?`Sol de ${x.o[0]} a ${x.o[1]}. `:'Sin sol. '}Nubes por la noche: ${NUM(x.u)} %</small></div>`;}).join('')+`<p class="sua">Actualizado el ${new Date(g.t).toLocaleString('es-ES',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}.</p>`;
}
/* diario: IndexedDB, porque las fotos no caben en localStorage */
const bd=()=>new Promise((ok,no)=>{const r=indexedDB.open('lofoten-diario',1);r.onupgradeneeded=()=>r.result.createObjectStore('e',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});
const enBd=async(m,f)=>{const d=await bd();return new Promise((ok,no)=>{const t=d.transaction('e',m),q=f(t.objectStore('e'));t.oncomplete=()=>{d.close();ok(q.result);};t.onerror=t.onabort=()=>{d.close();no(t.error);};});};
let urls=[];
async function pintaDiario(){
  let l=[];try{l=await enBd('readonly',s=>s.getAll());}catch{avisa('No puedo abrir el diario en este navegador.');}
  if(!$('#entradas'))return;urls.forEach(URL.revokeObjectURL);urls=[];
  $('#entradas').innerHTML=l.sort((x,y)=>y.id-x.id).map(x=>{let u='';if(x.foto){u=URL.createObjectURL(new Blob([x.foto],{type:'image/jpeg'}));urls.push(u);}return`<article class="caja"><small>${new Date(x.id).toLocaleString('es-ES',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</small>${u?`<img class="foto" src="${u}" alt="Foto del diario">`:''}<p style="white-space:pre-wrap">${esc(x.t)}</p><div class="botones"><button class="mini" data-a="mandadiario" data-id="${x.id}">Compartir</button><button class="mini" data-a="borradiario" data-id="${x.id}">Quitar</button></div></article>`;}).join('');
}
async function encoge(f){const b=await createImageBitmap(f,{imageOrientation:'from-image'}),k=Math.min(1,1600/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=b.width*k;c.height=b.height*k;c.getContext('2d').drawImage(b,0,0,c.width,c.height);return(await new Promise(r=>c.toBlob(r,'image/jpeg',.85))).arrayBuffer();}
/* concursos */
let juego=null;const mezcla=l=>[...l].sort(()=>Math.random()-.5);
const VOC=CURIOSIDADES.flatMap(c=>[...c[3].matchAll(/([^.(]+?)\s*\(([^)]+)\),\s*([^.]+)\./g)].map(m=>[m[1].trim(),m[2],m[3].trim()]));
function nuevo(t){juego={t,i:0,ok:0,r:null,p:t==='quiz'?mezcla(QUIZ).slice(0,8).map(q=>({q:q[0],o:mezcla(q[1]),b:q[1][q[2]]})):mezcla(VOC).slice(0,8).map(v=>({q:`¿Qué significa «${v[0]}»?`,s:`Se dice «${v[1]}»`,b:v[2],o:mezcla([v[2],...mezcla(VOC.filter(x=>x[2]!==v[2])).slice(0,2).map(x=>x[2])])}))};}
function pintaJuego(){
  const j=juego;if(j.i>=j.p.length)return`<div class="vineta"><p>${j.ok} de ${j.p.length}. ${j.ok>6?'Ya podéis pedir la nacionalidad.':j.ok>3?'Aprobado raspado, como buenos casi héroes.':'Hoy friegas tú.'}</p><button data-a="finjuego">Terminar</button></div>`;
  const p=j.p[j.i];return`<div class="caja"><small>${j.i+1} de ${j.p.length}</small><h3>${esc(p.q)}</h3>${p.s?`<p class="sua">${esc(p.s)}</p>`:''}<div class="opc">${p.o.map(o=>`<button data-a="responde" data-o="${esc(o)}" class="${j.r?(o===p.b?'bien':o===j.r?'mal':''):''}"${j.r?' disabled':''}>${esc(o)}</button>`).join('')}</div>${j.r?`<button class="pri" data-a="sigue" style="margin-top:10px">Siguiente</button>`:''}</div>`;
}
/* ubicacion */
async function manda(d,ok){try{if(navigator.share)await navigator.share(d);else{await navigator.clipboard.writeText([d.text,d.url].filter(Boolean).join(' '));avisa(ok||'Copiado.');}}catch(e){if(e.name!=='AbortError')avisa('No se ha podido compartir desde este navegador.');}}
const aNum=s=>{s=String(s).trim();if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');const n=parseFloat(s);return n>=0&&n<1e8?n:NaN;};
$('#mas').addEventListener('input',e=>{const t=e.target;
  if(t.id==='nok'){const n=aNum(t.value);$('#eur').value=isNaN(n)?'':NUM(n/S.nok,2);}
  if(t.id==='eur'){const n=aNum(t.value);$('#nok').value=isNaN(n)?'':NUM(n*S.nok,2);}
  if(t.id==='notas'){S.notas=t.value;guarda();}
});
$('#mas').addEventListener('change',e=>{const t=e.target;
  if(t.dataset.h){S.hechas[t.dataset.h]=t.checked;guarda();pintaMas();}
  if(t.id==='zona'){zona=+t.value;pintaMas();}
  if(t.dataset.cp){S.compra.find(x=>x.id===t.dataset.cp).ok=t.checked;guarda();}
  if(t.id==='per'){S.personas=Math.min(30,Math.max(1,parseInt(t.value)||1));guarda();pintaMas();}
});
$('#mas').addEventListener('submit',async e=>{
  e.preventDefault();const f=Object.fromEntries(new FormData(e.target)),id=e.target.id;
  if(id==='fgasto'){const k=aNum(f.k);if(isNaN(k)||!k)return avisa('Escribe la cantidad en coronas.');S.gastos.unshift({id:uid(),q:f.q.trim(),k,w:f.w.trim()});}
  if(id==='freserva')S.reservas.push({id:uid(),q:f.q.trim(),f:f.f,h:f.h,c:f.c.trim(),nota:f.nota.trim()});
  if(id==='fcompra')S.compra.push({id:uid(),q:f.q.trim(),ok:false});
  if(id==='fdiario'){
    const hay=f.foto&&f.foto.size;if(!f.t.trim()&&!hay)return avisa('Escribe algo o elige una foto.');
    try{const foto=hay?await encoge(f.foto):null;await enBd('readwrite',s=>s.put({id:Date.now(),t:f.t.trim(),foto}));avisa('Guardado en el diario.');}catch{return avisa('No he podido guardar esa foto.');}
  }
  guarda();pintaMas();if(id==='fcompra')$('#fcompra input').focus();
});

/* ---------- botones ---------- */
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-a]');if(!b)return;const x=b.dataset,d=diaDe(b);
  switch(x.a){
    case'cargar':S.casas=plan.casas;S.dias=plan.dias;S.reservas=plan.reservas;plan=null;guarda();ir('ruta');avisa('Plan cargado.');for(const q of S.dias)await calcula(q);if(vista==='ruta')pintaRuta();break;
    case'nocargar':plan=null;pintaHoy();break;
    case'cierracerca':$('#cerca').hidden=true;break;
    case'parada':{let q=S.dias.find(z=>z.id===ultimo)||S.dias.at(-1);if(!q){q={id:uid(),fecha:'',t:'',p:[]};S.dias.push(q);}q.p.push({n:x.n,lat:+x.la,lon:+x.lo});guarda();avisa(`Añadido a ${q.t||(q.fecha?fecha(q.fecha):'tu ruta')}.`);calcula(q);break;}
    case'casaaqui':editaCasa={n:'',de:'',a:'',nota:'',lat:+x.la,lon:+x.lo};M.closePopup();ir('ruta');$('#fcasa').scrollIntoView();break;
    case'nuevacasa':editaCasa={n:'',de:'',a:'',nota:''};pintaRuta();$('#fcasa input').focus();break;
    case'editacasa':editaCasa={...S.casas.find(c=>c.id===x.id)};pintaRuta();$('#fcasa').scrollIntoView({block:'center'});break;
    case'cancelacasa':editaCasa=null;pintaRuta();break;
    case'borracasa':case'borradia':if(!x.ok){x.ok=1;b.textContent='¿Seguro?';return;}
      if(x.a==='borracasa')S.casas=S.casas.filter(c=>c.id!==x.id);else S.dias=S.dias.filter(z=>z!==d);guarda();pintaRuta();break;
    case'nuevodia':{const u=S.dias.filter(z=>z.fecha).at(-1)?.fecha,f=u?new Date(Date.parse(u)+864e5).toISOString().slice(0,10):S.casas[0]?.de||'',c=S.casas.find(k=>k.de<=f&&f<k.a),n={id:uid(),fecha:f,t:'',p:c?[{n:c.n,lat:c.lat,lon:c.lon}]:[]};S.dias.push(n);ultimo=n.id;guarda();pintaRuta();$(`[data-dia="${n.id}"]`).scrollIntoView({block:'center'});break;}
    case'sube':{const i=+x.i;[d.p[i-1],d.p[i]]=[d.p[i],d.p[i-1]];guarda();await calcula(d);pintaRuta();break;}
    case'quita':d.p.splice(+x.i,1);guarda();await calcula(d);pintaRuta();break;
    case'verruta':await calcula(d);ir('mapa');$('#cerca').hidden=true;linea.clearLayers();{const l=L.polyline(d.r.g,{color:'#e5483f',weight:5,opacity:.9,interactive:false}).addTo(linea);d.p.forEach((p,i)=>L.marker([p.lat,p.lon],{icon:L.divIcon({className:'',html:`<div class="pin par"><span>${i+1}</span></div>`,iconSize:[26,26],iconAnchor:[13,30],popupAnchor:[0,-28]}),zIndexOffset:500}).bindPopup(popup(p.n,p.lat,p.lon)).addTo(linea));setTimeout(()=>{M.invalidateSize();M.fitBounds(l.getBounds(),{padding:[40,40]});},50);}break;
    case'comparte':comparte();break;
    case'traduce':{const t=$('#tr').value.trim();if(!t)return avisa('Escribe algo primero.');const o=sentido==='es'?['es','no']:['no','es'];window.open(`https://translate.google.com/?sl=${o[0]}&tl=${o[1]}&op=translate&text=${encodeURIComponent(t)}`,'_blank','noopener');break;}
    case'gira':{const t=$('#tr').value;sentido=sentido==='es'?'no':'es';pintaHablar();$('#tr').value=t;break;}
    case'oye':oye(x.t);break;
    case'irauroras':sec='auroras';ir('mas');break;
    case'abre':sec=x.s;pintaMas();break;
    case'vuelve':sec=null;pintaMas();break;
    case'borrareserva':case'borradiario':if(!x.ok){x.ok=1;b.textContent='¿Seguro?';return;}
      if(x.a==='borrareserva'){S.reservas=S.reservas.filter(z=>z.id!==x.id);guarda();}else await enBd('readwrite',s=>s.delete(+x.id));pintaMas();break;
    case'mandadiario':{const z=await enBd('readonly',s=>s.get(+x.id)),q={text:z.t||'Lofoten'};if(z.foto){const f=new File([z.foto],'lofoten.jpg',{type:'image/jpeg'});if(navigator.canShare?.({files:[f]}))q.files=[f];}manda(q);break;}
    case'mandacompra':manda({text:'Compra:\n'+S.compra.filter(z=>!z.ok).map(z=>'- '+z.q).join('\n')},'Lista copiada.');break;
    case'limpiacompra':S.compra=S.compra.filter(z=>!z.ok);guarda();pintaMas();break;
    case'aparco':b.textContent='Buscando...';try{await ubica();S.coche={lat:yo.lat,lon:yo.lon,t:Date.now()};guarda();avisa('Sitio del coche guardado.');}catch(z){avisa(z.message);}pintaMas();break;
    case'localiza':b.textContent='Buscando...';try{await ubica();}catch(z){avisa(z.message);}pintaMas();break;
    case'mandasitio':try{await ubica();const u=`${location.origin+location.pathname}#punto=${yo.lat.toFixed(5)},${yo.lon.toFixed(5)}`;if($('#coord'))$('#coord').textContent=yo.lat.toFixed(5)+', '+yo.lon.toFixed(5);manda({text:`Estamos aquí (${ahora().hora}):`,url:u},'Ubicación copiada.');}catch(z){avisa(z.message);}break;
    case'bingo':{const i=+x.i,q=S.bingo.x;q.includes(i)?q.splice(q.indexOf(i),1):q.push(i);guarda();pintaMas();break;}
    case'otrobingo':if(!x.ok){x.ok=1;b.textContent='¿Seguro?';return;}S.bingo=null;pintaMas();guarda();break;
    case'quiz':case'vocab':nuevo(x.a);pintaMas();break;
    case'responde':juego.r=x.o;if(x.o===juego.p[juego.i].b)juego.ok++;pintaMas();break;
    case'sigue':juego.r=null;juego.i++;pintaMas();break;
    case'finjuego':juego=null;pintaMas();break;
    case'usaplan':{const p=PLANES[+x.i],u=S.dias.filter(z=>z.fecha).at(-1)?.fecha,n={id:uid(),fecha:u?new Date(Date.parse(u)+864e5).toISOString().slice(0,10):'',t:p[0],p:p[2].map(k=>{const s=SITIOS.find(z=>z[0]===k);return{n:s[1],lat:s[2],lon:s[3]};})};S.dias.push(n);ultimo=n.id;guarda();avisa('Añadido a tus días. Ponle fecha.');await calcula(n);pintaRuta();$(`[data-dia="${n.id}"]`)?.scrollIntoView({block:'start'});break;}
    case'borragasto':S.gastos=S.gastos.filter(g=>g.id!==x.id);guarda();pintaMas();break;
    case'limpia':LISTAS[x.l].forEach(k=>delete S.hechas[k]);guarda();pintaMas();break;
  }
});
let ultimo=null;
leePlan();addEventListener('hashchange',()=>{if(leePunto())return;leePlan();if(plan)ir('hoy');});
let punto=null;
function leePunto(){
  const m=location.hash.match(/^#punto=(-?\d{1,2}\.\d+),(-?\d{1,3}\.\d+)$/);if(!m)return false;history.replaceState(null,'',location.pathname);
  const la=+m[1],lo=+m[2];ir('mapa');setTimeout(()=>{M.invalidateSize();M.setView([la,lo],13);punto?.remove();punto=L.marker([la,lo],{icon:L.divIcon({className:'',html:'<div class="pin casa"><span>!</span></div>',iconSize:[26,26],iconAnchor:[13,30],popupAnchor:[0,-28]}),zIndexOffset:900}).addTo(M).bindPopup(popup('Están aquí',la,lo)).openPopup();},80);return true;
}
if(!leePunto())ir('hoy');traeCambio();
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
navigator.storage?.persist?.();
