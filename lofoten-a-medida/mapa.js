// Mapa: relieve propio, carreteras, nombres sin solaparse y servicios
const Mapa={m:null,fil:null,sel:null,
 crear(){if(this.m)return;const b=l=>[[l[0],l[1]],[l[2],l[3]]],m=this.m=L.map('mapa',{zoomControl:false,attributionControl:false,minZoom:7,maxZoom:16,zoomSnap:.5,maxBounds:[[67.34,11.25],[69.16,17.57]],maxBoundsViscosity:.8,preferCanvas:true});
  L.imageOverlay('mapa-lejos.jpg',b(LIMF)).addTo(m);L.imageOverlay('mapa.jpg',b(LIM)).addTo(m);
  m.createPane('nom').style.zIndex=450;m.getPane('nom').style.pointerEvents='none';m.createPane('ruta').style.zIndex=420;
  this.vias=[0,1,2,3].map(()=>L.layerGroup());const r=L.canvas({padding:.3});
  const G=[[],[],[],[]];Red.e.forEach(e=>G[e.c].push(e.p));
  const st=[['#fff',3.2,'#8a3b12',5],['#fff',2.4,'#7a6a55',3.8],['#fff',1.6,'#8b8573',2.6],['#fff',1.1,'#9a9484',1.8]];
  G.forEach((g,i)=>{const[c,w,c2,w2]=st[i];if(i<3)L.polyline(g,{color:c2,weight:w2,renderer:r,interactive:false,opacity:i?.8:1}).addTo(this.vias[i]);L.polyline(g,{color:i===0?'#ffd166':c,weight:w,renderer:r,interactive:false}).addTo(this.vias[i])});
  this.vias[0].addTo(m);this.cN=L.layerGroup().addTo(m);this.cP=L.layerGroup().addTo(m);this.cR=L.layerGroup().addTo(m);this.cH=L.layerGroup().addTo(m);
  m.on('zoomend moveend',()=>this.pinta());m.on('click',e=>this.toque&&this.toque(e.latlng));this.centra();this.hotel()},
 centra(){this.m.setView([U.casa.la,U.casa.lo],innerWidth<900?10:10.5)},
 ve(la,lo,z=13){this.m.setView([la,lo],Math.max(z,this.m.getZoom()))},
 hotel(){if(!this.m)return;this.cH.clearLayers();L.marker([U.casa.la,U.casa.lo],{icon:L.divIcon({className:'pin casa',html:ic('home-2',20),iconSize:[40,40],iconAnchor:[20,20]}),zIndexOffset:900,title:'Tu alojamiento'}).addTo(this.cH)},
 ruta(l,aj=true){this.cR.clearLayers();if(!l?.length)return;L.polyline(l,{color:'#0d2233',weight:9,opacity:.9,pane:'ruta',interactive:false}).addTo(this.cR);const p=L.polyline(l,{color:'#ff4d2e',weight:5,pane:'ruta',interactive:false}).addTo(this.cR);if(aj)this.m.fitBounds(p.getBounds(),innerWidth<900?{paddingTopLeft:[34,200],paddingBottomRight:[34,60],maxZoom:14}:{padding:[60,60],maxZoom:14})},
 num(ps){ps.forEach((p,i)=>L.marker([p.la,p.lo],{icon:L.divIcon({className:'pin num',html:`<b>${i+1}</b>`,iconSize:[32,32],iconAnchor:[16,16]}),zIndexOffset:950,title:p.n}).addTo(this.cR))},
 pinta(){const m=this.m;if(!m||!m._loaded)return;const z=m.getZoom(),B=m.getBounds().pad(.05),oc=[],cabe=(p,w,h,dy=0)=>{const r=[p.x-w/2,p.y-h/2+dy,p.x+w/2,p.y+h/2+dy];if(oc.some(o=>r[0]<o[2]&&r[2]>o[0]&&r[1]<o[3]&&r[3]>o[1]))return false;oc.push(r);return true};
  [0,9,10.5,12].forEach((q,i)=>{const on=z>=q,h=m.hasLayer(this.vias[i]);if(on&&!h)this.vias[i].addTo(m);if(!on&&h)m.removeLayer(this.vias[i])});
  this.cN.clearLayers();this.cP.clearLayers();cabe(m.latLngToContainerPoint([U.casa.la,U.casa.lo]),40,40);
  if(this.dia)this.dia.forEach(p=>cabe(m.latLngToContainerPoint([p.la,p.lo]),34,34));
  // Servicios
  const V=D.lug.filter(l=>B.contains([l[2],l[3]])&&(this.fil?this.fil(l):z>=11.5&&CAT[l[0]][3]>=(z>=14?2:z>=13?5:7))).sort((a,b)=>(b===this.sel)-(a===this.sel)||CAT[b[0]][3]-CAT[a[0]][3]);
  V.forEach(l=>{const c=CAT[l[0]],p=m.latLngToContainerPoint([l[2],l[3]]),g=l===this.sel||cabe(p,30,30);const k=L.marker([l[2],l[3]],{icon:L.divIcon(g?{className:'pin'+(l===this.sel?' sel':''),html:`<i style="background:${c[2]}">${ic(c[1],17)}</i>`,iconSize:[32,32],iconAnchor:[16,16]}:{className:'pin pt',html:`<i style="background:${c[2]}"></i>`,iconSize:[14,14],iconAnchor:[7,7]}),title:nomL(l),alt:nomL(l),zIndexOffset:l===this.sel?999:c[3]*10}).addTo(this.cP);k.on('click',()=>lugar(l))});
  // Pueblos y cimas
  const T=(la,lo,h,w,c,dy=0)=>{const p=m.latLngToContainerPoint([la,lo]);if(!cabe(p,w,c==='cim'?26:18,dy))return;L.marker([la,lo],{pane:'nom',interactive:false,keyboard:false,icon:L.divIcon({className:'nm '+c,html:h,iconSize:[w,20],iconAnchor:[w/2,10-dy]})}).addTo(this.cN)};
  const PR={town:0,village:1,hamlet:2};D.pue.filter(p=>B.contains([p[1],p[2]])&&(PR[p[3]]??2)<=(z>=12?2:z>=9.5?1:0)).sort((a,b)=>(PR[a[3]]??2)-(PR[b[3]]??2)||(GR[b[0]]||0)-(GR[a[0]]||0)).forEach(p=>T(p[1],p[2],esc(p[0]),p[0].length*(PR[p[3]]?7.6:9)+14,p[3]==='town'?'ciu':p[3]==='hamlet'?'ald':'pue',z>=12?-22:0));
  if(z>=11)D.cim.filter(c=>c[1]>(z>=13?150:z>=12?350:600)&&B.contains([c[2],c[3]])).slice(0,90).forEach(c=>T(c[2],c[3],`${ic('mountain',12)}${esc(c[0])}<small>${c[1]} m</small>`,Math.max(60,c[0].length*6.4+18),'cim'))}};
const GR={Reine:9,'Henningsvær':9,Ballstad:9,Ramberg:8,'Å':8,Nusfjord:7,'Kabelvåg':7,Stamsund:7,'Hamnøy':5};
