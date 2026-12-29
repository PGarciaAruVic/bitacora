// Datos de Lofoten, consultados el 29/12/2026. Coronas noruegas (NOK). z zona, h horas, k tipo, niv 0-3, ed edad mínima, m meses, p adulto, pn niño, in bajo techo, f fuente
const FU={
vis:['Museo vikingo de Borg: horarios y precios','https://www.museumnord.no/en/our-venues/lofotr-viking-museum/'],
fam:['Visit Lofoten: planes con niños','https://visitlofoten.com/en/tips-for-families/'],
facil:['Rutas fáciles para familias','https://norwayexplained.com/best-easy-hikes-in-lofoten-for-beginners-and-families/'],
rutas:['Dificultad y duración de las rutas','https://juliasomething.com/best-hikes-in-lofoten/'],
rutas2:['Distancia y desnivel de las rutas','https://thatadventurer.co.uk/best-hiking-in-lofoten-islands-norway/'],
munk:['Munkebu y otras rutas largas','https://huntingforbliss.com/lofoten-hiking-guide'],
rein:['Reinebringen: temporada y cierre en invierno','https://lofotenhandbook.com/things-to-do/reinebringen/'],
rein2:['Reinebringen: desnivel y riesgo','https://www.norwaytourism.org/reinebringen/'],
inv:['Caminar en invierno, según un guía local','https://guidetolofoten.com/honest-guide-to-winter-hiking-in-lofoten/'],
ryt:['Subida guiada a Ryten en invierno','https://www.expedia.com/things-to-do/guided-winter-hike-to-mt-ryten.a50683486.activity-details'],
pla:['Aparcar en Haukland y Uttakleiv','https://lofotenislands.org/beaches/'],
nus:['Entrada a Nusfjord','https://www.frangipanitravel.com/en/lofoten-things-to-do/'],
ver:['Verano: sol de medianoche, pesca y precios','https://www.norwaytourism.org/lofoten-in-summer/'],
mes:['Aurora por meses y crucero desde Svolvær','https://www.norwaytourism.org/best-time-to-visit-lofoten/'],
aur:['Dónde ver auroras y sus pegas','https://lofotentour.com/guides/northern-lights-lofoten/'],
tun:['Horario del túnel de Nappstraum (en noruego)','https://www.vegvesen.no/vegprosjekter/prosjekt/e10-nappstraumtunnelen/'],
car:['Carreteras y neumáticos en invierno','https://lofotenhandbook.com/plan/lofoten-in-winter/'],
fer:['Ferri Bodø–Moskenes','https://visit-northnorway.com/lofoten/'],
cos:['Alojamiento, coche y comidas en 2026','https://travelguidestip.com/lofoten-islands-travel-guide/'],
cos2:['Comida de supermercado y camping','https://loudavymkrokem.cz/en/lofoten-norway-trip-cost/'],
cos3:['Combustible y coche','https://nomap-travel.com/en/blog/lofoten-budget-2026'],
eve:['Evenes a Ballstad en coche','https://www.rome2rio.com/s/Evenes-Airport-EVE/Ballstad']};
const TO=[1,2,3,4,5,6,7,8,9,10,11,12],VE=[6,7,8,9],ME=[5,6,7,8,9,10];
const ZO={E:'Este: Svolvær y Henningsvær',C:'Centro: Leknes y Borg',O:'Oeste: Reine y Å'};
const LU=[
{id:'svol',n:'Puerto de Svolvær',z:'E',h:1.5,k:['pueblo','foto'],niv:0,m:TO,x:'Paseo llano entre barcos y secaderos.'},
{id:'acua',n:'Acuario de Kabelvåg',z:'E',h:1.5,k:['nino','cultura'],niv:0,m:TO,in:1,p:150,pn:95,ap:1,x:'Pequeño y pensado para niños. En invierno recorta horario: confírmalo.',f:'fam'},
{id:'mlof',n:'Museo de Lofoten, Kabelvåg',z:'E',h:1.5,k:['cultura'],niv:0,m:TO,in:1,p:120,pn:60,ap:1,x:'La vida de los pescadores. Al lado del acuario.'},
{id:'henn',n:'Henningsvær',z:'E',h:2,k:['pueblo','foto','comer'],niv:0,m:TO,x:'Pueblo sobre islotes, con cafés y galerías.'},
{id:'floya',n:'Fløya y Djevelporten',z:'E',h:4,k:['ruta','foto'],niv:3,ed:12,m:VE,x:'5,6 km y 532 m de subida. Empinada desde el principio.',f:'rutas2'},
{id:'festv',n:'Festvågtinden',z:'E',h:3,k:['ruta','foto'],niv:3,ed:12,m:VE,x:'Corta y muy vertical, con Henningsvær a los pies.',f:'rutas'},
{id:'hoven',n:'Hoven, en Gimsøy',z:'E',h:2.5,k:['ruta','foto'],niv:1,ed:7,m:ME,x:'De hora y media a tres horas. Cima suave con vistas a los dos lados.'},
{id:'hov',n:'Playa de Hov',z:'E',h:1.5,k:['playa','foto','nino'],niv:0,m:TO,x:'Costa abierta al norte, buena para sol de medianoche y auroras.',f:'fam'},
{id:'cab',n:'Paseo en caballo islandés',z:'E',h:2,k:['nino','playa'],niv:0,ed:8,m:TO,x:'Por la playa de Gimsøy. Se reserva; la edad mínima la fija el centro.',f:'fam'},
{id:'pesv',n:'Salida de pesca desde Svolvær',z:'E',h:3,k:['mar'],niv:0,ed:6,m:[5,6,7,8,9,10],p:1095,pn:695,x:'Tres horas. Familia de dos adultos y dos niños: 2.795 coronas.',f:'ver'},
{id:'pesi',n:'Pesca del skrei desde Svolvær',z:'E',h:4,k:['mar'],niv:0,ed:10,m:[2,3,4],p:1295,x:'Cuatro horas en plena temporada del bacalao. Frío y oleaje.',f:'mes'},
{id:'trol',n:'Barco al Trollfjord',z:'E',h:3,k:['mar','foto'],niv:0,m:TO,x:'Fiordo estrecho y águilas marinas. Mira precio y salidas del día.'},
{id:'borg',n:'Museo vikingo de Borg',z:'C',h:2.5,k:['cultura','nino'],niv:0,m:TO,in:1,p:215,pn:165,pv:265,x:'Casa larga reconstruida. De enero a abril abre de martes a sábado, de 11 a 17 h.',f:'vis'},
{id:'eggum',n:'Senda costera de Eggum',z:'C',h:2,k:['ruta','nino','foto'],niv:1,ed:0,m:TO,x:'Llana, y das la vuelta cuando quieras. La más agradecida con niños.',f:'facil'},
{id:'hauk',n:'Playa de Haukland',z:'C',h:1.5,k:['playa','nino','foto'],niv:0,m:TO,x:'Arena blanca. Aparcar cuesta 26 coronas la hora, con 20 minutos gratis.',f:'pla'},
{id:'utt',n:'Playa de Uttakleiv',z:'C',h:1.5,k:['playa','foto'],niv:0,m:TO,x:'Rocas y mar abierto. Aparcar: 60 coronas cada tres horas empezadas.',f:'pla'},
{id:'hu',n:'De Haukland a Uttakleiv a pie',z:'C',h:2.5,k:['ruta','playa'],niv:1,ed:6,m:ME,x:'Antiguo camino entre las dos playas.',f:'facil'},
{id:'offer',n:'Offersøykammen',z:'C',h:2,k:['ruta','foto'],niv:2,ed:9,m:ME,x:'436 m en poco rato. Más empinada de lo que parece.',f:'rutas'},
{id:'mannen',n:'Mannen',z:'C',h:3,k:['ruta','foto'],niv:2,ed:10,m:VE,x:'Cresta sobre Haukland y Uttakleiv.'},
{id:'unst',n:'Unstad, playa de surf',z:'C',h:1.5,k:['playa','mar'],niv:0,m:TO,x:'Surf ártico todo el año. Mirarlo desde la orilla también vale.'},
{id:'ball',n:'Puerto de Ballstad',z:'C',h:1.5,k:['pueblo','mar','foto'],niv:0,m:TO,x:'Pueblo pesquero en activo. De enero a abril, en plena faena.'},
{id:'nusf',n:'Nusfjord',z:'O',h:1.5,k:['pueblo','cultura','foto'],niv:0,m:TO,p:100,ap:1,x:'Cabañas del siglo XIX. Se paga por entrar al pueblo.',f:'nus'},
{id:'ramb',n:'Playa de Ramberg',z:'O',h:1,k:['playa','nino','foto'],niv:0,m:TO,x:'Junto a la E10, con aseos.',f:'fam'},
{id:'skag',n:'Playa de Skagsanden',z:'O',h:1,k:['playa','foto'],niv:0,m:TO,x:'Reflejos con marea baja. De noche, ojo con las olas.',f:'aur'},
{id:'kval',n:'Playa de Kvalvika',z:'O',h:3,k:['ruta','playa'],niv:2,ed:9,m:ME,x:'Solo se llega a pie. Barro y piedra.',f:'facil'},
{id:'ryten',n:'Ryten',z:'O',h:4,k:['ruta','foto'],niv:2,ed:10,m:ME,x:'7,2 km. La vista de Kvalvika desde arriba.',f:'rutas'},
{id:'rytg',n:'Ryten en invierno, con guía',z:'O',h:6,k:['ruta','foto'],niv:3,ed:14,m:[1,2,3,4,11,12],p:2990,ap:1,x:'Ocho horas anunciadas con traslados. Solo con guía local.',f:'ryt'},
{id:'reine',n:'Miradores de Reine y Hamnøy',z:'O',h:1.5,k:['pueblo','foto'],niv:0,m:TO,x:'La foto de las cabañas rojas. Aparca siempre fuera de la calzada.'},
{id:'rbr',n:'Reinebringen',z:'O',h:3,k:['ruta','foto'],niv:3,ed:10,m:[5,6,7,8,9],x:'1.974 escalones. Cerrada en temporada de nieve.',f:'rein'},
{id:'bunes',n:'Barco por el fiordo y playa de Bunes',z:'O',h:4.5,k:['ruta','playa','mar'],niv:1,ed:7,m:[6,7,8],x:'Barco desde Reine y paseo por el valle. Mira la hora del último barco.',f:'fam'},
{id:'munk',n:'Munkebu',z:'O',h:7,k:['ruta','foto'],niv:3,ed:14,m:[7,8,9],x:'14 km y 900 m de subida. Día entero de montaña.',f:'munk'},
{id:'a',n:'Å y su museo del bacalao',z:'O',h:2,k:['pueblo','cultura'],niv:0,m:TO,x:'Donde acaba la E10. El museo recorta horario fuera de verano.'}
];
const IN={aurora:'Auroras',ruta:'Montaña',playa:'Playas',pueblo:'Pueblos',cultura:'Vikingos y museos',mar:'Barco y pesca',foto:'Fotografía'};
const NI=[['Nada de montaña','Paseos llanos y coche'],['Suaves','Hasta 2 h, poca subida'],['Medias','2 a 4 h, 400 a 550 m'],['Exigentes','Empinadas o de día entero']];
const HL=[2.9,7.8,11.6,15.7,20,24,22,17,13,9.8,5.5,0];
const MN=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
// Euros. [mínimo, máximo] por noche de alojamiento para hasta 4; comida por adulto y día
const NV={
 a:{n:'Ajustado',al:[70,130],co:[15,25],t:'Cabaña sencilla o camping y cocina propia'},
 m:{n:'Medio',al:[150,260],co:[30,50],t:'Cabaña con cocina y alguna comida fuera'},
 c:{n:'Cómodo',al:[260,400],co:[65,105],t:'Rorbu junto al agua y restaurante a diario'}};
const COR=.094; // 1 corona = 0,094 € (10,68 coronas por euro, 27/12/2026)
if(typeof module!=='undefined')module.exports={LU,FU,HL,NV,COR,NI,IN,ZO,MN};
