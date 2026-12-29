// Construye el viaje. Función pura: mismas respuestas, mismo viaje.
if(typeof require!=='undefined')Object.assign(globalThis,require('./guia-datos.js'));
const est=m=>[11,12,1,2,3].includes(m)?'invierno':[4,5].includes(m)?'primavera':[6,7,8].includes(m)?'verano':'otoño';
function limpia(r){const n=(v,a,b,d)=>{v=Math.round(+v);return isFinite(v)?Math.min(b,Math.max(a,v)):d};
 const ed=(r.edades||[]).map(e=>n(e,0,17,8)).slice(0,6);
 return{mes:n(r.mes,1,12,7),anio:n(r.anio,2027,2030,2027),dias:n(r.dias,3,14,7),adultos:n(r.adultos,1,10,2),edades:ed,pres:n(r.pres,0,60000,0),vuelo:n(r.vuelo,0,3000,0),niv:n(r.niv,0,3,1),gus:(r.gus||[]).filter(g=>IN[g]),ritmo:['calma','normal','lleno'].includes(r.ritmo)?r.ritmo:'normal',dorm:['auto','una','dos'].includes(r.dorm)?r.dorm:'auto',cambio:r.cambio||{}}}
function coste(r,nv){const N=NV[nv],e=est(r.mes),noc=r.dias-1,pe=r.adultos+r.edades.length,cab=Math.ceil(pe/4),ve=e==='verano',fc=ve?1:e==='invierno'?.75:.85;
 const car=ve?[80,120]:[50,70],coches=Math.ceil(pe/5),ni=r.edades.filter(x=>x>=3).length;
 const l=[['Vuelos',[r.vuelo*pe,r.vuelo*pe],r.vuelo?'El precio que has puesto':'Sin incluir: ponlo tú'],
 ['Coche',car.map(x=>x*r.dias*coches),`${coches>1?coches+' coches, ':''}de ${car[0]} a ${car[1]} € al día`],
 ['Combustible',[70,120].map(x=>x*coches),'Unos 500 a 750 km'],
 ['Dormir',N.al.map(x=>x*fc*noc*cab),`${noc} noches${cab>1?`, ${cab} cabañas`:''}`],
 ['Comer',N.co.map(x=>x*r.dias*(r.adultos+ni*.6)),N.t]];
 return l}
const suma=l=>l.reduce((a,x)=>[a[0]+x[1][0],a[1]+x[1][1]],[0,0]);
function viaje(q){const r=limpia(q),e=est(r.mes),inv=e==='invierno',peq=r.edades.length?Math.min(...r.edades):99,ninos=r.edades.length>0,luz=HL[r.mes-1],tunel=r.anio===2027;
 const cap=Math.min(Math.max(luz*.8,3),{calma:4.5,normal:6.5,lleno:9}[r.ritmo])*(peq<6?.75:peq<10?.88:1);
 const nivel=Math.min(r.niv,peq<6?1:peq<9?1:peq<12?2:3);
 const vale=l=>l.m.includes(r.mes)&&l.niv<=nivel&&(l.ed||0)<=peq&&!(inv&&l.niv>0&&l.id!=='rytg'&&l.id!=='eggum');
 const pun=l=>{let s=1;for(const k of l.k)if(r.gus.includes(k))s+=k==='foto'?1.2:3;if(ninos&&l.k.includes('nino'))s+=2.5;if(l.niv===nivel&&nivel>0&&r.gus.includes('ruta'))s+=2;if(['reine','henn','hauk','borg'].includes(l.id))s+=1.4;return s};
 // Bases
 const dos=r.dorm==='dos'||(r.dorm==='auto'&&!inv&&r.dias>=7&&peq>=3),bases=dos?[['Henningsvær o Svolvær','E'],['Reine o Hamnøy','O']]:[['Leknes o Ballstad','C']];
 const ll=r.dias>2?r.dias-2:1,pool=LU.filter(vale).sort((a,b)=>pun(b)-pun(a)||a.id.localeCompare(b.id)),usado=new Set(),dias=[];
 const med=ll,zs=[];const pz=z=>pool.filter(l=>l.z===z).slice(0,5).reduce((a,l)=>a+pun(l),0);
 const ordz=['O','C','E'].sort((a,b)=>pz(b)-pz(a));for(let i=0;i<med;i++)zs.push(ordz[i%3]);if(dos)zs.sort((a,b)=>'ECO'.indexOf(a)-'ECO'.indexOf(b));
 const libre=med>=5&&r.ritmo!=='lleno'?Math.floor(med*.7):-1;
 for(let i=0;i<med;i++){if(i===libre){dias.push({tipo:'libre',z:zs[i],l:[]});continue}
  let h=0,rutas=0;const l=[];for(const x of pool){if(x.z!==zs[i]||usado.has(x.id))continue;if(x.h>=2.5&&x.k.includes('ruta')&&rutas)continue;if(l.length>=(r.ritmo==='lleno'?4:3))break;const mv=.35;if(h+x.h+mv<=cap||(!l.length&&x.h<=Math.max(cap,x.id==='rytg'?luz:0)+.6)){l.push(x);usado.add(x.id);h+=x.h+mv;if(x.k.includes('ruta'))rutas++}}
  if(!l.length){const x=pool.find(x=>!usado.has(x.id)&&x.h<=cap+.6);if(x){l.push(x);usado.add(x.id);zs[i]=x.z}}
  dias.push(l.length?{tipo:'dia',z:zs[i],l,h}:{tipo:'libre',z:zs[i],l:[]})}
 // Cambios pedidos: clave "dia-pos" → id
 for(const[k,id]of Object.entries(r.cambio)){const[d,p]=k.split('-').map(Number),n=LU.find(l=>l.id===id);if(n&&vale(n)&&dias[d]?.l[p]){usado.delete(dias[d].l[p].id);dias[d].l[p]=n;usado.add(id);dias[d].h=dias[d].l.reduce((a,x)=>a+x.h+.35,0)}}
 const sus=[...usado].map(id=>LU.find(l=>l.id===id)),otro=(d,p)=>{const v=dias[d].l[p],c=pool.filter(x=>!usado.has(x.id)&&x.z===v.z&&x.h<=v.h+1.5);return c.length?c:pool.filter(x=>!usado.has(x.id)&&x.h<=v.h+1.5)};
 const techo=pool.filter(l=>l.in);dias.forEach((d,i)=>{const t=techo.find(l=>!d.l.includes(l));d.malo=d.tipo==='libre'?'':d.l.some(x=>x.in)?'Ya tienes plan bajo techo. Alárgalo.':t?`${t.n}, o cambia este día por el libre.`:'Café largo en Leknes y paseo corto si afloja.';d.noche=noche(r,d.z)});for(let i=dias.length-1;i>0;i--)if(dias.slice(0,i).some(q=>q.noche===dias[i].noche))dias[i].noche='';
 // Dinero
 const ex=sus.reduce((a,l)=>{const ad=l.p?(e==='verano'&&l.pv||l.p):0,n=r.edades.filter(x=>x>=6).length;return a+(ad*r.adultos+(l.pn??ad)*n)*COR},0);
 let nv='a';const con=k=>{const c=coste(r,k);c.push(['Entradas y salidas',[ex,ex+15*r.dias],'Las del plan y aparcamientos']);return c};
 if(!r.pres)nv='m';else for(const k of['m','c'])if(suma(con(k))[1]<=r.pres)nv=k;
 const cl=con(nv),tot=suma(cl),falta=r.pres&&tot[0]>r.pres?Math.round(tot[0]-r.pres):0,aj=[];
 if(falta){for(let d=r.dias-1;d>=3;d--){const q2={...r,dias:d};const c=suma([...coste(q2,'a'),['x',[ex*d/r.dias,0]]])[0];if(c<=r.pres){aj.push(`Con ${d} días en vez de ${r.dias}, entra en tu presupuesto.`);break}}if(e==='verano')aj.push('En mayo o septiembre bajan el coche y la cabaña.');if(ex>200)aj.push('Quita las salidas de pago: ahorras unos '+Math.round(ex)+' €.');if(!aj.length)aj.push('Comparte cabaña y coche con otra pareja.')}
 return{r,e,luz,nivel,bases,dos,dias,vale:l=>vale(l),otro,nv,cl,tot,falta,aj,av:avisos(r,e,peq,nivel,tunel),ma:maleta(r,e,peq,nivel),fu:[...new Set([...sus.map(l=>l.f),'cos','cos2','cos3','eve',inv?'car':'ver',inv?'aur':'fer',tunel?'tun':'',r.niv>nivel?'inv':''].filter(Boolean))]}}
function noche(r,z){const m=r.mes,au=[9,10,11,12,1,2,3].includes(m)||m===4;if(m===6||m===5&&false)return'Sol de medianoche: Uttakleiv, Eggum u Hov, mirando al norte.';if(m===7)return'Sol de medianoche hasta mediados de mes. Después, luz toda la noche.';if(m===8)return'Atardecer largo. A finales de mes vuelven las auroras.';if(m===5)return'Noches claras. El sol de medianoche empieza a finales de mes.';
 if(!r.gus.includes('aurora'))return'';const base=z==='O'&&r.anio===2027?'Duermas donde duermas, mira la hora del túnel antes de salir.':'';return`Si despeja, auroras en ${z==='E'?'Hov, en Gimsøy':z==='C'?'Uttakleiv o Haukland':'Skagsanden o Ramberg'}. ${m===4?'La temporada acaba a mediados de abril.':''} ${base}`.replace(/ +/g,' ').trim()}
function avisos(r,e,peq,nivel,tunel){const a=[];if(tunel)a.push(['Túnel de Nappstraum','Obras previstas hasta diciembre de 2027. Se cruza en caravana: a las horas en punto desde Leknes y a las medias desde Napp, con más pasos en hora punta. El último es a las 23:00 desde Leknes y a las 22:30 desde Napp. Luego hay uno sobre las 00:30 y 00:40, y nada hasta las 6:00. Del 15 de julio al 15 de agosto se pasa sin caravana.','tun']);
 if(e==='invierno')a.push(['Conducir','Hielo, viento y cortes con poco aviso. Neumáticos de invierno siempre, mejor con clavos. Mira vegvesen.no cada mañana.','car'],['Montaña','Sin guía local no subas ninguna cima. Reinebringen queda descartado: aludes y escalones helados.','rein']);
 if(r.mes===12)a.push(['Sin sol','Del 7 de diciembre al 5 de enero el sol no sale en Svolvær. Hay unas horas de claridad.','car']);
 if(e==='verano')a.push(['Reserva pronto','En julio cabañas y coches se agotan con meses de antelación.','cos'],['Dormir con luz','No oscurece. Lleva antifaz, sobre todo para los niños.','ver']);
 if(peq<99)a.push(['Con niños',`Pensado para que el menor, de ${peq} ${peq===1?'año':'años'}, pueda con todo. ${r.niv>nivel?'He bajado la dificultad que pedías: hay tramos expuestos y empinados.':''} Pide las sillas de coche al reservar.`.replace(/ +/g,' '),'fam']);
 if(e==='primavera'||e==='otoño')a.push(['Entre temporadas','Puede quedar nieve arriba y varios sitios abren menos días. Pregunta antes de cada subida.','rutas']);return a}
function maleta(r,e,peq,nivel){const l=['Chaqueta impermeable y cortavientos','Capa térmica, también en verano','Calzado impermeable con suela que agarre','Tarjeta: casi todo se paga así','Bolsa de tela para la compra'];if(e==='invierno')l.push('Crampones ligeros para andar por hielo','Dos pares de guantes y gorro','Frontal con pilas nuevas','Batería externa en un bolsillo interior','Mantas y comida en el coche');if(e==='verano')l.push('Antifaz para dormir','Bañador, aunque el agua esté fría','Repelente','Gafas de sol y crema');if(e==='otoño'||e==='primavera')l.push('Guantes finos y gorro','Frontal');if(nivel>=2&&e!=='invierno')l.push('Bastones, agua y algo de comer','Mapa sin conexión');if(peq<99)l.push('Muda completa en el coche','Mono impermeable para el niño','Juegos para los días de lluvia');if(peq<4)l.push('Mochila de porteo: el carrito no sirve en la arena');if(r.gus.includes('foto')||r.gus.includes('aurora')&&e!=='verano')l.push('Trípode');return l}
if(typeof module!=='undefined')module.exports={viaje,est,limpia,suma};
