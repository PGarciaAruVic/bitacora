// Contenido de la app. Sitios: id, nombre, lat, lon, zona (E este, C centro, O oeste, V de camino), etiquetas, texto, fuente
// etiquetas: a aurora, p pueblo, y playa, m museo o bajo techo, v mirador
const SITIOS=[
['ball','Ballstad, puerto',68.0743,13.54505,'C','p','Pueblo pesquero en activo, en plena temporada del bacalao.',''],
['hauk','Playa de Haukland',68.19798,13.52714,'C','ya','Arena blanca y montañas. Aparcar: 26 kr la hora, con 20 minutos gratis.','https://lofotenislands.org/beaches/'],
['vik','Playa de Vik',68.19193,13.53814,'C','ya','Al lado de Haukland y más tranquila. Mira al oeste, buena al atardecer.',''],
['utt','Playa de Uttakleiv',68.21375,13.50892,'C','yav','Rocas y mar abierto al norte. Aparcar: 60 kr cada 3 horas.','https://lofotenislands.org/beaches/'],
['unst','Unstad, surf ártico',68.26735,13.58749,'C','ya','Hay gente surfeando incluso en febrero. Verlo desde la orilla ya vale.',''],
['eggum','Eggum y la vieja estación de radar',68.30792,13.65273,'C','av','Senda llana junto al mar. Horizonte limpio al norte para las auroras.','https://www.nasjonaleturistveger.no/en/routes/lofoten/eggum/'],
['borg','Museo vikingo de Borg',68.24398,13.75653,'C','m','La casa larga de un jefe vikingo, reconstruida. En invierno: martes a sábado, de 11 a 17 h. Entrada 215 kr.','https://www.museumnord.no/en/our-venues/lofotr-viking-museum/'],
['stam','Stamsund',68.13007,13.84923,'C','p','Puerto con mucha vida pesquera, fuera de la ruta de siempre.',''],
['hov','Playa de Hov, en Gimsøy',68.33976,14.11192,'E','ya','Costa abierta al norte, sin apenas luces. De las mejores para auroras.','https://visitlofoten.com/en/tips-for-families/'],
['henn','Henningsvær',68.15289,14.20072,'E','pv','Pueblo sobre islotes, con cafés, galerías y el famoso campo de fútbol.',''],
['kabe','Kabelvåg y el Museo de Lofoten',68.20677,14.45341,'E','pm','Cómo vivían los pescadores. Confirma horario antes de ir.','https://www.museumnord.no/en/our-venues/'],
['acua','Acuario de Kabelvåg',68.2075,14.44894,'E','m','Focas, nutrias y peces de la zona. En febrero abre de 11 a 15 h, sábado cerrado.',''],
['svol','Svolvær, puerto',68.23217,14.5646,'E','p','La capital de las islas. De aquí salen los barcos al Trollfjord.',''],
['guer','Museo de la guerra, Svolvær',68.23116,14.56482,'E','m','Uniformes y objetos de la Segunda Guerra Mundial. Buen plan de mal tiempo.',''],
['aust','Mirador de Austnesfjorden',68.31695,14.71701,'E','v','Parada de carretera sobre el fiordo, camino de Svolvær.',''],
['nusf','Nusfjord',68.03541,13.3477,'O','p','Cabañas del siglo XIX alrededor de un puerto diminuto. Se paga por entrar.','https://www.frangipanitravel.com/en/lofoten-things-to-do/'],
['skag','Playa de Skagsanden',68.10658,13.29262,'O','yav','Reflejos con marea baja y cielo abierto al norte. De noche, ojo con las olas.','https://lofotentour.com/guides/northern-lights-lofoten/'],
['ramb','Playa de Ramberg',68.0962,13.23793,'O','ya','Junto a la carretera, con aseos. La caseta roja sale en todas las fotos.','https://visitlofoten.com/en/tips-for-families/'],
['hamn','Hamnøy, el puente de la foto',67.94608,13.13259,'O','pva','La foto de las cabañas rojas. Aparca siempre fuera de la calzada.',''],
['rein','Reine',67.93247,13.08877,'O','pva','El pueblo más fotografiado de Noruega. En invierno, desde abajo.',''],
['a','Å, donde acaba la carretera',67.87962,12.98404,'O','pm','El pueblo con el nombre más corto y el museo del bacalao seco.',''],
['even','Aeropuerto de Evenes',68.48932,16.68527,'V','','De Ballstad a aquí hay unos 243 km: cuenta con cuatro horas o más en invierno.','']
];
const ZONAS={C:'Centro: Ballstad, Leknes y Borg',E:'Este: Svolvær y Henningsvær',O:'Oeste: pasando el túnel',V:'De camino'};
// Servicios: clave, nombre, color
const TIPOS={g:['Gasolina','#ff9f45'],s:['Súper','#5ef0b0'],f:['Farmacia','#7fc4ff'],h:['Hospital','#ff6b6b'],v:['Vinmonopolet','#d59bff'],w:['Aseos','#c9d6ea']};
// Túnel de Nappstraum, horario oficial de Statens vegvesen (consultado el 29/12/2026, obras hasta diciembre de 2027)
const TUNEL={
leknes:'00:30 06:00 06:30 07:00 07:30 08:00 08:30 09:00 10:00 11:00 12:00 13:00 14:00 15:00 15:30 16:00 16:30 17:00 18:00 19:00 20:00 21:00 22:00 23:00'.split(' '),
napp:'00:40 06:15 06:45 07:15 07:45 08:15 08:45 09:30 10:30 11:30 12:30 13:30 14:30 15:15 15:45 16:15 16:45 17:30 18:30 19:30 20:30 21:30 22:30'.split(' '),
url:'https://www.vegvesen.no/vegprosjekter/prosjekt/e10-nappstraumtunnelen/trafikkinformasjon-e10-nappstraumtunnelen/'};
// Puntos donde se mira el viento de la carretera
const METEO=[['Reine',67.93,13.09],['Leknes',68.15,13.61],['Puente de Gimsøy',68.24,14.2],['Svolvær',68.23,14.56],['Evenes',68.49,16.69]];
const FRASES={
'Lo básico':[['Hola','Hei','jai'],['Buenos días','God morgen','gu móorn'],['Buenas noches','God natt','gu nat'],['Gracias','Takk','tak'],['Muchas gracias','Tusen takk','túsen tak'],['Sí / no','Ja / nei','ya / nai'],['Perdón','Unnskyld','ún-shül'],['Adiós','Ha det','ja de'],['¿Hablas inglés?','Snakker du engelsk?','snáker dü éngelsk']],
'Comer y comprar':[['La cuenta, por favor','Kan jeg få regningen?','kan yai fo ráiningen'],['Un café, por favor','En kaffe, takk','en káfe, tak'],['Una mesa para cinco','Et bord til fem','et bur til fem'],['¿Cuánto cuesta?','Hva koster det?','va kóster de'],['Muy rico','Veldig godt','véldi got'],['Sin gluten','Uten gluten','üten glüten'],['Soy alérgico/a a...','Jeg er allergisk mot...','yai er alérguisk mut'],['¡Salud!','Skål!','skol']],
'En la carretera':[['¿Está abierta la carretera?','Er veien åpen?','er váien ópen'],['¿Dónde hay una gasolinera?','Hvor er bensinstasjonen?','vur er bensín-stashunen'],['Nos hemos quedado atascados','Vi har kjørt oss fast','vi jar shört os fast'],['Cerrado','Stengt','stengt'],['Abierto','Åpent','ópent'],['Hielo','Is','is'],['Aparcamiento','Parkering','parkéring']],
'Ayuda':[['¡Socorro!','Hjelp!','yelp'],['Necesito un médico','Jeg trenger lege','yai trénguer légue'],['Llame a una ambulancia','Ring etter ambulanse','ring éter ambulánse'],['¿Dónde está el baño?','Hvor er toalettet?','vur er tualéte'],['¿Dónde está la farmacia?','Hvor er apoteket?','vur er aputéke']],
'Para quedar bien':[['Qué bonito es esto','Så vakkert det er her','so vákert de er jer'],['¿Habrá auroras hoy?','Blir det nordlys i kveld?','blir de núurlüs i kvel'],['Venimos de España','Vi kommer fra Spania','vi kómer fra spánia'],['Gracias por la comida (al acabar)','Takk for maten','tak for máaten']]};
const SENALES=[['Stengt','Cerrado'],['Kolonnekjøring','Se circula en caravana, detrás de un vehículo guía'],['Glatt / glatte veier','Resbala'],['Ras / rasfare','Peligro de desprendimiento o alud'],['Møteplass','Apartadero para cruzarse; no es aparcamiento'],['Omkjøring','Desvío'],['Bompenger / AutoPASS','Peaje automático'],['Privat vei','Camino privado']];
const CONSEJOS=[
['Si hace mal tiempo','Museo vikingo de Borg, museos de Kabelvåg o de la guerra en Svolvær, un café en Henningsvær y tarde de juegos. No fuerces la carretera.'],
['Noche de auroras','Mira primero las nubes en la pestaña Hoy. Sal hacia las 20 h, lejos de farolas y con el coche fuera de la calzada. Desde Ballstad, lo más cómodo sin cruzar el túnel es Haukland, Vik o Uttakleiv.'],
['Reinebringen, no en invierno','La subida se cierra en temporada de nieve. Cualquier montaña, solo con guía local.'],
['Gasolina','No bajes de medio depósito: hay tramos largos sin nada y las paradas por nieve gastan.'],
['Domingo','Los súper grandes cierran. Quedan abiertas las tiendas pequeñas y las de las gasolineras.'],
['Cerveza y vino','La cerveza del súper se deja de vender sobre las 20 h entre semana y las 18 h el sábado. El vino, solo en Vinmonopolet. Domingos, nada.'],
['Qué probar','Skrei (el bacalao de temporada), sopa de pescado, bollos de canela, brunost (queso marrón) y pescado seco para valientes.'],
['Dron','Prohibido a menos de 5 km de los aeropuertos de Leknes y Svolvær, salvo permiso.']];
const LISTAS={
'Antes de arrancar':['Mirar carretera, viento y aludes','Comprobar la hora del túnel','Más de medio depósito','Limpiar nieve de techo, faros y matrícula','Móvil cargado y cable','Mantas, agua y algo de comer','Avisar al otro coche de la ruta'],
'Maleta':['Camiseta térmica y mallas','Forro o plumas fino','Chaqueta impermeable','Pantalón de nieve o impermeable','Botas con buena suela y calcetines de lana','Crampones de goma para la calle','Gorro, braga de cuello y dos pares de guantes','Linterna frontal','Trípode y baterías de repuesto','Termo','Bañador, por si hay sauna','DNI o pasaporte','Tarjeta sanitaria europea','Carné de conducir','Medicinas de cada uno','Adaptador: no hace falta, el enchufe es el mismo']};
const TELEFONOS=[['112','Policía'],['113','Ambulancia'],['110','Bomberos'],['116117','Médico de guardia (no urgente)'],['175','Estado de carreteras'],['+4722175175','Carreteras, si 175 no va desde tu móvil']];
const PRECIOS=[['Museo de Borg',215],['Aparcar en Uttakleiv, 3 h',60],['Aparcar en Haukland, 1 h',26]];
// [día de enero, curiosidad, fuente, palabras]
const CURIOSIDADES=
[[1, "Lofoten está por encima del círculo polar ártico y allí viven unas 24.500 personas.", "https://en.wikipedia.org/wiki/Lofoten", "hei (jai), hola. Godt nyttår (got nitor), feliz año nuevo."],
[2, "En invierno suele hacer entre 5 grados bajo cero y 3 sobre cero, poco frío para estar tan al norte.", "https://www.visitnorway.com/places-to-go/northern-norway/the-lofoten-islands/winter/", "kaldt (kalt), frío. Takk (tak), gracias."],
[3, "A la época oscura la llaman mørketid. En Lofoten dura unas cinco o seis semanas.", "https://www.visitnorway.com/places-to-go/northern-norway/the-lofoten-islands/winter/", "mørketid (mörketi), tiempo oscuro. Lys (lüs), luz."],
[4, "Hoy acaba la noche polar en Leknes, el pueblo grande más cercano a Ballstad.", "https://www.68north.com/info/sunrise-sunset/", "sol (sul), sol. God morgen (gu móorn), buenos días."],
[5, "El nombre de Lofoten podría venir de «pata de lince». Los expertos no se ponen de acuerdo.", "https://en.wikipedia.org/wiki/Lofoten", "gave (gáave), regalo. Reise (ráise), viaje."],
[6, "Las cabañas rojas junto al mar se llaman rorbu y eran de los pescadores.", "https://www.visitnorway.com/places-to-go/northern-norway/the-lofoten-islands/winter/", "rorbu (rúrbu), cabaña de pescadores. Konge (kóngue), rey."],
[7, "En enero y febrero el día crece allí alrededor de una hora por semana.", "https://www.68north.com/info/sunrise-sunset/", "koffert (kúfert), maleta. Klar (klar), listo."],
[8, "Cada invierno el skrei, un bacalao viajero, baja desde el mar de Barents y llega a Lofoten en enero.", "https://arcticnorway.com/discover/coastal-culture/the-lofoten-fishery/", "skrei (skrai), bacalao viajero. Fisk (fisk), pescado."],
[9, "Allí secan bacalao al aire desde al menos el siglo IX.", "https://www.saveur.com/norway-lofoten-dried-cod", "tørrfisk (törfisk), pescado seco. Mat (maat), comida."],
[10, "En Lofoten el viento puede cerrar un puente, como el de Gimsøystraumen.", "https://lofotenhandbook.com/plan/lofoten-in-winter/", "vind (vin), viento. Lue (lüe), gorro."],
[11, "Frente a Lofoten está el Moskstraumen, el remolino del que sale la palabra maelstrom.", "https://en.wikipedia.org/wiki/Lofoten", "hav (haav), mar. Båt (bot), barco."],
[12, "En enero de 1432 el veneciano Pietro Querini naufragó cerca de Røst y los vecinos lo salvaron a base de pescado seco.", "https://www.saveur.com/norway-lofoten-dried-cod", "hjelp (yelp), ayuda. Venn (ven), amigo."],
[13, "Lofoten tiene muchísimas águilas marinas.", "https://en.wikipedia.org/wiki/Lofoten", "ørn (örn), águila. Fugl (ful), pájaro."],
[14, "El campo de fútbol de Henningsvær está sobre un islote de roca y no tiene gradas.", "https://en.wikipedia.org/wiki/Lofoten", "ball (bal), pelota. Lag (laag), equipo."],
[15, "La casa del jefe vikingo de Borg medía 83 metros de largo.", "https://en.wikipedia.org/wiki/Lofotr_Viking_Museum", "hus (hüs), casa. Skål (skol), salud al brindar."],
[16, "La casa de Borg salió a la luz en 1983 y el museo abrió en 1995.", "https://en.wikipedia.org/wiki/Lofotr_Viking_Museum", "skatt (skat), tesoro. Gammel (gámel), viejo."],
[17, "La temporada de auroras va de septiembre a marzo.", "https://www.visitnorway.com/places-to-go/northern-norway/the-lofoten-islands/winter/", "nordlys (núurlüs), aurora boreal. Himmel (jímel), cielo."],
[18, "El Trollfjord mide 2,5 km de largo y solo 100 metros en su parte más estrecha.", "https://www.svinoya.no/en/trollfjord-short-story/", "troll (trol), trol. Fjord (fiúr), fiordo."],
[19, "La Cabra de Svolvær es una roca con dos cuernos, separados por 1,5 metros. La escalaron por primera vez en 1910.", "https://www.hurtigruten.com/en/inspiration/coastal-highlights/svolvaergeita", "geit (yait), cabra. Fjell (fiel), montaña."],
[20, "Se pueden pedir neumáticos con clavos, que agarran mejor en el hielo.", "https://lofotenhandbook.com/plan/lofoten-in-winter/", "bil (bil), coche. Snø (snö), nieve."],
[21, "Hoy Tromsø celebra la vuelta del sol comiendo solboller, bollos del sol.", "https://arcticnorway.com/discover/winter/the-sun-returns-in-january/", "solbolle (súlbole), bollo del sol. Kaffe (káfe), café."],
[22, "Sherpas de Nepal construyeron en Tromsø una escalera de más de 1.200 peldaños.", "https://www.visitnorway.com/listings/the-sherpa-stairs-in-troms%C3%B8/274222/", "trapp (trap), escalera. Opp (op), arriba."],
[23, "El túnel de Nappstraum cruza por debajo del mar. Está en obras y se pasa en caravana, detrás de un coche guía.", "https://www.vegvesen.no/vegprosjekter/prosjekt/e10-nappstraumtunnelen/", "natt (nat), noche. Vei (vai), carretera."],
[24, "Al oeste de Røst está el mayor arrecife de coral de aguas profundas del mundo.", "https://en.wikipedia.org/wiki/Lofoten", "dyp (düp), profundo. Vakker (váker), bonito."],
[25, "La Semana Sami de Tromsø es del 31 de enero al 7 de febrero y termina con carrera de renos.", "https://msm.no/en/sami-week/", "rein (rain), reno. Fort (furt), rápido."],
[26, "El 1 de febrero el sol sale en Leknes hacia las 9:25 y se pone hacia las 15:15.", "https://www.weather2travel.com/norway/leknes/february/?Units=1", "god natt (gu nat), buenas noches. I morgen (i móorn), mañana."],
[27, "Entre Tromsø y Ballstad hay más de medio día de coche: por eso se duerme a medio camino.", "", "fly (flü), avión. Vi drar (vi drar), nos vamos."],
[28, "La de hoy la descubrís vosotros por la ventanilla.", "", "velkommen (vélkomen), bienvenidos. Familie (famílie), familia."]];
const PLANES=[
['El oeste de las postales','Ramberg, Hamnøy, Reine y Å. Sal pronto: cruza el túnel.',['ball','ramb','hamn','rein','a','ball']],
['Playas y auroras cerca de casa','Vik, Haukland y Uttakleiv. Sin túnel y buena para alargar hasta la noche.',['ball','vik','hauk','utt','ball']],
['Vikingos y costa norte','Museo de Borg, Eggum y los surfistas de Unstad. De martes a sábado.',['ball','borg','eggum','unst','ball']],
['El este','Henningsvær, Kabelvåg y Svolvær. Museos y cafés si hace malo.',['ball','henn','kabe','svol','ball']],
['Pueblos sin prisa','Nusfjord y Skagsanden, al otro lado del túnel.',['ball','nusf','skag','ball']]];
const BINGO=['Aurora verde','Aurora con otro color','Águila marina','Casa roja con nieve','Secadero de bacalao','Alguien haciendo surf','Bollo de canela','Oveja o caballo','Un trol','Barco pesquero entrando','Señal de alce o reno','Un resbalón (sin daños)','Decir «takk» a un noruego','Brunost probado','Quitanieves','Luna sobre el mar','Foto de los cinco','Un arcoíris o halo','Muñeco de nieve','Coche con esquís'];
const QUIZ=[
['¿Dónde acaba la carretera E10?',['Å','Reine','Svolvær'],0],['¿Cuánto medía la casa del jefe vikingo de Borg?',['23 metros','83 metros','183 metros'],1],
['¿Cómo se llama el bacalao que llega en invierno?',['Skrei','Brunost','Rorbu'],0],['¿Qué es un rorbu?',['Un trineo','Un bollo','Una cabaña de pescadores'],2],
['¿Quién construyó la escalera de Tromsø?',['Vikingos','Sherpas de Nepal','El ejército'],1],['¿De qué remolino sale la palabra maelstrom?',['Moskstraumen','Nappstraumen','Trollfjord'],0],
['¿Qué náufrago acabó en Røst en 1432?',['Marco Polo','Pietro Querini','Leif Erikson'],1],['¿Cuánto mide de ancho lo más estrecho del Trollfjord?',['100 metros','1 kilómetro','10 metros'],0],
['¿A qué número llamas por el estado de la carretera?',['113','110','175'],2],['¿Qué significa «stengt»?',['Abierto','Cerrado','Resbala'],1],
['¿Qué tiene de raro el campo de fútbol de Henningsvær?',['Está en un islote de roca','Es de hielo','Tiene forma redonda'],0],['¿Qué es mørketid?',['El tiempo oscuro','La marea alta','La hora del café'],0]];
const FOTO=['Trípode o el móvil apoyado: con viento, bajo y sin columna extendida.','Móvil: modo noche, el tiempo más largo que deje y temporizador de 3 segundos.','Cámara: manual, la mayor apertura que tengas, ISO 1600 a 3200 y de 2 a 10 segundos. Si la aurora se mueve deprisa, menos segundos.','Enfoque manual al infinito, comprobado con una estrella o una luz lejana.','Baterías de repuesto en un bolsillo interior: el frío las vacía.','Deja que la vista se acostumbre 15 minutos y baja el brillo de la pantalla.','Al volver, mete la cámara en la mochila cerrada un rato para que no se empañe.'];
const CIELO=c=>c===0?'Despejado':c<3?'Claros':c===3?'Nublado':c<50?'Niebla':c<60?'Llovizna':c<68?'Lluvia':c<80?'Nieve':c<83?'Chubascos':c<87?'Chubascos de nieve':'Tormenta';
