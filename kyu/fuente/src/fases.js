/* ================= CADA TÉCNICA, POR FASES =================
   Una fase = [título, qué haces, postura, marcas, cámara]. Marcas separadas por «;»:
   plo texto (plomada del peso) · fle punto desde hacia texto (flecha) · tra punto texto (recorrido) · lin a+b+c textos,separados (línea de apoyo)
   niv punto texto (altura) · med a b texto (medida) · aro punto texto (señala) · coy/cox a b texto (medida en el suelo) · ang punto texto · ins dibujo texto (detalle en un círculo) · fan (cuerpo transparente)
   Puntos: rod, cad, tob, tal, pun, hom, cod, mun, man, cos con .a (el lado que trabaja) u .o (el otro); fre, cab, ple, pe, pec.
   Cámara: [desde dónde, altura, x, y, zoom], escrita para el lado derecho. */
const FZG = {
  mae: { c: [-76, 7, 0, .26], ro: { p: [.03, .25, .5], k: [.04, 1, .85], f: [0, .97, -.1], ap: 12 }, x: { p: [0, .82, .93], k: [.05, 1, .8], f: [0, .5, .86], ap: 20, inc: -9 }, f: [
    ['Carga el peso', 'Pasa el peso a la pierna de delante sin subir el cuerpo. El talón de atrás se despega.', 'pe', 'plo Peso en esta pierna;fle tal.a 0,-.1,-.02 0,0,.2'],
    ['Sube la rodilla', 'La rodilla sube hacia donde vas a dar, con el talón recogido y los dedos hacia arriba.', 'ro', 'fle rod.a 0,.2,-.36 0,0,.4 Rodilla arriba;aro tal.a Talón recogido'],
    ['Estira la pierna', 'La pierna sale desde la rodilla como un latigazo. Echa los dedos hacia atrás y golpea con la base de los dedos.', 'x', 'tra pun.a;ins koshi Base de los dedos'],
    ['Recoge', 'Dobla la rodilla otra vez, igual de rápido. Con la pierna estirada pierdes el equilibrio y te la pueden agarrar.', 'ro', 'tra pun.a'],
    ['Apoya', 'Baja el pie delante, con calma, y quédate en moto-dachi con la guardia puesta.', 'ca', 'plo Peso repartido']], z: 'Rodilla, golpe, recoge y apoya. Primero la forma: la altura llega con el tiempo.' },
  mawa: { c: [62, 9, 0, .2], ro: { p: [.4, .02, .72], k: [1, .45, .5], f: [.2, -.5, -.6], y: 12, ap: 14 }, gi: { p: [.42, .12, .84], k: [.35, 1, .55], f: [.5, -.6, -.1], y: 62, ap: 105, lat: 10 }, x: { p: [-.04, .92, .98], k: [.5, 1, .45], f: [-.75, .62, .1], y: 74, ap: 112, inc: -2, lat: 18 }, x0: { p: [.47, .6, .94], k: [.42, 1, .5], f: [-.1, .9, -.2], y: 68, ap: 108, lat: 14 }, re: { p: [.36, .2, .84], k: [.35, 1, .55], f: [.3, -.3, -.5], y: 55, ap: 100, lat: 9 }, f: [
    ['Carga el peso', 'Pasa el peso a la pierna de delante. Las manos siguen en guardia.', 'pe', 'plo Peso en esta pierna'],
    ['Rodilla al lado', 'Sube la rodilla hacia el lado, con el talón cerca del glúteo, como si pasaras por encima de una silla.', 'ro', 'tra rod.a;aro tal.a Talón recogido', [28, 9, 0, .05]],
    ['Gira el pie de apoyo', 'Gira sobre la parte de delante del pie, al menos un cuarto de vuelta. Si el pie no gira, sufre la rodilla.', 'gi', 'ins pivote El pie de apoyo, desde arriba;aro rod.a Rodilla al objetivo', [45, 9, 0, .1]],
    ['Golpea en arco', 'La pierna se abre en arco desde la rodilla. En el estilo clásico llegas con la base de los dedos y en combate deportivo, con el empeine.', 'x', 'tra tob.a;ins haisoku Empeine', [38, 30, 0, .24]],
    ['Recoge', 'Dobla la rodilla antes de bajar el pie. La pierna vuelve por el mismo camino.', 're', 'tra tob.a'],
    ['Apoya', 'Vuelve de frente y apoya delante, con la guardia puesta.', 'ca', 'plo Peso repartido']], z: 'Rodilla, giro del pie de apoyo, golpe y recoge. Empieza a la altura de la cintura.' },
  yoko: { c: [80, 7, 0, .26], ro: { p: [.03, .2, .56], k: [.03, 1, .85], f: [0, .97, -.2], y: 6, ap: 12 }, gi: { p: [-.02, .2, .62], k: [-.35, .75, .9], f: [-.95, .25, -.1], y: 72, ap: 95, lat: 6 }, x: { p: [0, .96, .92], k: [-.4, .6, 1], f: [-.95, .25, .05], y: 84, ap: 105, inc: -3, lat: 22 }, f: [
    ['Carga el peso', 'Pasa el peso a la pierna de delante sin subir el cuerpo.', 'pe', 'plo Peso en esta pierna'],
    ['Rodilla al frente', 'Sube la rodilla por delante, más alta que el cinturón, con el pie recogido junto a la otra pierna.', 'ro', 'fle rod.a 0,.2,-.36 0,0,.4 Rodilla arriba', [60, 7, 0, .12]],
    ['Gira el pie de apoyo', 'Gira sobre la parte de delante del pie, algo más de un cuarto de vuelta, y pon la cadera de lado.', 'gi', 'ins pivote El pie de apoyo, desde arriba', [66, 8, 0, .14]],
    ['Empuja con la cadera', 'Estira la pierna en línea recta. Cadera, rodilla y talón quedan alineados y el cuerpo se inclina lo justo hacia el otro lado.', 'x', 'lin cad.a+rod.a+tal.a Cadera,Rodilla,Talón;ins sokuto Canto del pie y talón'],
    ['Recoge', 'La rodilla vuelve al pecho antes de bajar. Así no te caes hacia delante.', 'gi', 'tra tal.a'],
    ['Apoya', 'Baja el pie y quédate en la postura que toque, con la mirada en el objetivo.', 'ca', 'plo Peso repartido']], z: 'Rodilla, giro, empuje y recoge. Baja está bien: lo que cuenta es la línea recta.' },
  ushi: { c: [82, 7, 0, .24], g1: { suelo: 1, y: -165, ap: -158, mi: -90, z: .8 }, g2: { suelo: 1, y: -176, ap: -165, mi: -264, z: .8 }, ro: { p: [.04, .02, .5], k: [.02, -1, .5], f: [0, -.6, -.8], y: -178, ap: -168, mi: -266, inc: 14 }, x: { p: [.02, .8, .84], k: [.02, -.5, -1], f: [0, -.35, -.95], y: -178, ap: -172, mi: -266, inc: 38 }, f: [
    ['Gira sobre el pie de delante', 'Gira por la espalda, sobre la parte de delante del pie, hasta quedar de espaldas al objetivo.', 'g1', 'ins pivote El pie de apoyo, desde arriba;plo Peso aquí', [50, 9]],
    ['Mira por encima del hombro', 'Antes de dar, mira. Si no ves el objetivo, no sueltes la patada.', 'g2', 'fle cab 0,.16,.02 0,.42,0 Mira aquí', [70, 7, 0, .15]],
    ['Recoge la rodilla', 'La rodilla sube por delante, rozando la otra, y el talón apunta ya hacia atrás.', 'ro', 'fle rod.a -.02,-.16,-.3 0,0,.36 Rodilla arriba'],
    ['Talón recto atrás', 'Empuja el talón en línea recta, con los dedos hacia el suelo. La cadera no se abre.', 'x', 'lin cad.a+rod.a+tal.a;ins kakato Talón'],
    ['Acaba el giro', 'Dobla la rodilla, sigue girando hacia el mismo lado y quédate de frente, en guardia.', 'ca', 'plo Peso repartido']], z: 'Gira, mira, recoge y empuja. Hazla despacio y con una pared cerca hasta que no pierdas el equilibrio.' },
  hiza: { c: [-70, 7, 0, .14], ag: { suelo: 1, quieto: 1, m: 'agarra' }, x: { p: [.03, .12, .58], k: [.02, .75, 1], f: [0, .35, -.93], ap: 10, inc: -3, m: 'jala' }, f: [
    ['Agarra', 'Las manos suben abiertas y sujetan a la altura de la cabeza del otro.', 'ag', 'aro man.a Manos abiertas'],
    ['Rodilla arriba, manos abajo', 'La rodilla sube recta mientras las manos tiran hacia abajo. Golpeas con la parte de encima de la rodilla.', 'x', 'fle rod.a 0,.17,-.3 0,0,.36;ins rodilla Encima de la rodilla'],
    ['El pie de apoyo, plano', 'No te pongas de puntillas ni eches el cuerpo hacia atrás.', 'x', 'aro pun.o Pie plano'],
    ['Apoya', 'Baja el pie delante y vuelve a la guardia.', 'ca', 'plo Peso repartido']], z: 'Agarra, tira y sube la rodilla en un solo tiempo.' },
  mika: { c: [-34, 9, 0, .16], ro: { p: [.34, .26, .56], k: [.75, 1, .7], f: [.1, .9, -.1], y: -8, ap: 6 }, x: { p: [-.08, .62, .88], k: [.35, 1, .8], f: [-.7, .1, .72], y: 18, ap: 26, inc: -8 }, re: { p: [.02, .3, .54], k: [.1, 1, .85], f: [0, .9, -.2], y: 8, ap: 20 }, f: [
    ['Carga el peso', 'Pasa el peso a la pierna de delante. Las manos siguen en guardia.', 'pe', 'plo Peso en esta pierna'],
    ['Sube por fuera', 'La pierna sube abierta hacia su lado, con la rodilla doblada.', 'ro', 'tra pun.a'],
    ['Cruza en arco', 'El pie cruza por delante de ti, de fuera adentro, y golpea con la planta. Puedes practicarla contra tu propia palma.', 'x', 'tra pun.a;ins planta Planta del pie'],
    ['Recoge', 'Dobla la rodilla delante del cuerpo.', 're', 'tra pun.a'],
    ['Apoya', 'Baja el pie y entra en la postura que toque. En Pinan Sandan es shiko-dachi.', 'ca', 'plo Peso repartido']], z: 'Sube por fuera, cruza y recoge. La espalda sigue recta.' },
  fumi: { c: [-74, 7, 0, .16], ro: { p: [.04, .22, .64], k: [.05, 1, 1], f: [0, .95, .1], ap: 12, inc: -2 }, x: { p: [.04, .5, .2], k: [.2, 1, .7], f: [.55, .75, .35], ap: 22, inc: -7 }, f: [
    ['Carga el peso', 'Pasa el peso a la pierna de delante sin subir el cuerpo.', 'pe', 'plo Peso en esta pierna'],
    ['Rodilla muy alta', 'Sube la rodilla todo lo que puedas: la fuerza sale de la altura.', 'ro', 'fle rod.a 0,.2,-.4 0,0,.44 Rodilla arriba'],
    ['Pisa hacia abajo', 'Baja el pie en diagonal, con el canto y el talón por delante, hacia la rodilla o el empeine del otro.', 'x', 'tra tal.a;ins sokuto Canto del pie y talón'],
    ['Cae firme', 'Apoya el pie entero y entra en tu postura, sin rebotar.', 'ca', 'plo Peso repartido']], z: 'Rodilla alta y pisotón. La postura al caer es lo que puntúa.' },
  nami: { c: [8, 8], st: 'naif', t0: 'manos', x: { p: [-.24, .2, .46], k: [1, .75, .1], f: [-.8, .3, .5], z: .765, ap: 6, dx: .02 }, f: [
    ['Peso a una pierna', 'En naifanchin-dachi, el peso pasa a una pierna sin que se note. La cabeza no se mueve.', 'pe', 'plo Peso en esta pierna'],
    ['Barre hacia dentro', 'El pie sube por delante de la otra rodilla, con la planta hacia dentro.', 'x', 'tra pun.a;ins planta Planta del pie'],
    ['Vuelve a su sitio', 'Baja al mismo punto del que salió. Las rodillas siguen dobladas.', 'ca', 'niv cor La cabeza no sube']], z: 'Es un barrido corto: sube y vuelve en un solo tiempo.' },
};
/* Manos: posturas p = preparado, m = a mitad de camino, x = final */
const FZT = {
  zuki: { c: [-62, 7, 0, .16], f: [
    ['Puño en la cadera', 'El puño espera en la cadera con la palma hacia arriba. El codo mira hacia atrás y no se abre.', 'p', 'aro man.a Palma arriba;fle cod.a 0,-.09,0 0,-.24,0'],
    ['Sale recto', 'El puño avanza en línea recta y el codo roza las costillas. La palma sigue hacia arriba.', 'm', 'tra man.a;aro cod.a Codo pegado'],
    ['Gira al llegar', 'En el último palmo el puño gira y la palma mira al suelo. Golpeas con los dos primeros nudillos.', 'x', 'niv ple Altura del plexo;ins seiken Los dos primeros nudillos']] },
  gedan: { c: [30, 7], f: [
    ['Puño en el hombro contrario', 'El puño que defiende sube al hombro contrario. El otro brazo se estira hacia abajo y te cubre el vientre.', 'p', 'aro man.a Puño en el hombro;aro man.o Te cubre'],
    ['Barre en diagonal', 'El antebrazo baja en diagonal por delante del cuerpo, rozando el otro brazo.', 'm', 'tra man.a'],
    ['Para encima de la rodilla', 'El puño se queda a un puño y medio de la rodilla. Paras con el antebrazo, por el lado del meñique.', 'x', 'med man.a rod.a Un puño y medio;ins antem Lado del meñique', [58, 7, 0, .1]]] },
  age: { c: [34, 7], f: [
    ['Un brazo delante, el otro preparado', 'El brazo que defiende espera delante del vientre, con la palma hacia ti. El otro se estira delante de tu cara.', 'p', 'aro man.a Este defiende;aro man.o Este te cubre'],
    ['Sube por el centro', 'El antebrazo sube por el centro del cuerpo mientras el otro baja. Se cruzan delante de la barbilla.', 'm', 'tra man.a'],
    ['Gira y para', 'El antebrazo gira y se queda un puño por encima y por delante de la frente. El codo, algo más bajo que la muñeca.', 'x', 'med fre ant.a Un puño;ins antem Lado del meñique', [62, 7]]] },
  yokou: { c: [30, 7], f: [
    ['Puño bajo el otro brazo', 'El puño que defiende se esconde debajo del otro brazo, junto a las costillas, con la palma hacia abajo.', 'p', 'aro man.a Puño escondido'],
    ['El codo es la bisagra', 'El codo casi no se mueve y el antebrazo se abre hacia fuera, como una puerta.', 'm', 'tra man.a;aro cod.a Codo quieto'],
    ['Para en la línea del hombro', 'El puño queda a la altura del hombro y no pasa de largo. El codo, a un puño de las costillas.', 'x', 'niv hom.a Altura del hombro;aro cod.a A un puño de ti;ins antep Lado del pulgar']] },
  otoshi: { c: [38, 7], f: [
    ['Puño junto a la oreja', 'El puño sube por encima del hombro, junto a la oreja, con el codo abierto.', 'p', 'aro man.a Puño arriba'],
    ['Cae como un martillo', 'El puño baja delante de ti mientras la cadera gira. El brazo solo no tiene fuerza.', 'm', 'tra man.a'],
    ['Para en el plexo', 'Golpeas con la parte blanda del puño, a la altura del plexo. El codo se queda doblado.', 'x', 'niv ple Altura del plexo;ins tettsui Parte blanda del puño', [58, 7]]] },
  shutob: { c: [34, 7], f: [
    ['Mano en el hombro contrario', 'La mano abierta sale de junto al hombro contrario. La otra se estira por delante.', 'p', 'aro man.a Mano abierta'],
    ['Barre hacia abajo', 'La mano baja en diagonal hasta la rodilla y gira al final.', 'm', 'tra man.a'],
    ['Canto sobre la rodilla', 'Paras con el canto de la mano. La otra queda delante del plexo con la palma arriba.', 'x', 'aro man.o Palma arriba;ins canto Canto de la mano'],
    ['La espalda, recta', 'Baja con las piernas. El tronco no se inclina hacia la mano.', 'x', 'lin pe+pec0+cab', [80, 7]]] },
  shuto: { c: [34, 7], f: [
    ['Mano junto a la oreja contraria', 'La mano que defiende espera abierta junto a la oreja contraria. La otra se estira delante.', 'p', 'aro man.a Esta defiende'],
    ['Corta hacia delante', 'La mano corta en diagonal hacia delante y gira al final, como un hacha.', 'm', 'tra man.a'],
    ['Para a la altura del hombro', 'Dedos juntos a la altura del hombro y muñeca recta. El codo, a un puño de las costillas.', 'x', 'niv hom.a Altura del hombro;ins canto Canto de la mano'],
    ['La otra cubre el plexo', 'La otra mano vuelve delante del plexo con la palma arriba. El peso está en la pierna de atrás.', 'x', 'aro man.o Palma arriba;plo Peso detrás', [66, 7]]] },
  ryowan: { c: [40, 7], f: [
    ['Los puños se cruzan', 'Los dos puños se recogen delante del pecho, uno por dentro del otro.', 'p', 'aro man.a Puños juntos'],
    ['Suben a la vez', 'Uno se abre hacia delante y el otro sube hacia la frente.', 'm', 'tra man.a;tra man.o'],
    ['Uno para y el otro cubre', 'El de delante queda como en yoko-uke. El de atrás, junto a la sien, con la palma hacia fuera.', 'x', 'niv hom.a Altura del hombro;aro man.o Junto a la sien;ins antep Lado del pulgar']] },
  nagate: { c: [44, 7], f: [
    ['Abre el brazo de atrás', 'El puño de atrás sube por encima del hombro. El de delante sigue parando.', 'p', 'aro man.a Este golpea'],
    ['Se cruzan', 'Una mano va y la otra vuelve. Pasan una junto a la otra delante del pecho.', 'm', 'tra man.a;tra man.o'],
    ['Golpea y recoge', 'El martillo llega a la altura del plexo mientras la otra mano se recoge en el hombro contrario.', 'x', 'niv ple Altura del plexo;ins tettsui Parte blanda del puño']] },
  yokot: { c: [78, 7, 0, .12], f: [
    ['Puño en el hombro contrario', 'El puño se recoge en el hombro contrario y el otro brazo te cubre por delante.', 'p', 'aro man.a Puño en el hombro'],
    ['Abre desde el codo', 'Primero sale el codo y después el puño, hacia el lado.', 'm', 'tra man.a;aro cod.a El codo, primero'],
    ['Martillo a la altura del hombro', 'Golpeas con la parte blanda del puño, con el brazo casi estirado.', 'x', 'niv hom.a Altura del hombro;ins tettsui Parte blanda del puño'],
    ['La otra mano tira', 'El otro puño vuelve a la cadera a la vez. El cuerpo sigue de lado y las escápulas se juntan.', 'x', 'fle man.o 0,-.08,0 0,-.26,0 A la cadera']] },
  nukite: { c: [-60, 7, 0, .16], f: [
    ['Una mano presiona', 'La mano de delante baja el brazo del otro. La que va a golpear espera en la cadera, abierta.', 'p', 'aro man.o Presiona hacia abajo'],
    ['La otra entra recta', 'La mano sale recta desde la cadera, por encima de la que presiona.', 'm', 'tra man.a'],
    ['Dedos juntos, pulgar arriba', 'Llega a la altura del plexo con los dedos juntos. La mano que presiona queda debajo del codo. Hazlo siempre sin contacto.', 'x', 'niv ple Altura del plexo;ins dedos Punta de los dedos']] },
  soete: { c: [34, 7], f: [
    ['Los dos puños al costado', 'Los dos puños se recogen en el costado contrario, uno cerca del otro.', 'p', 'aro man.a Puños juntos'],
    ['Avanzan juntos', 'Los dos salen a la vez, como un solo golpe.', 'm', 'tra man.a'],
    ['Uno para y el otro apoya', 'El de delante queda como en yoko-uke. El otro llega junto al codo, con la palma arriba, sin tocarlo.', 'x', 'niv hom.a Altura del hombro;aro man.o Apoyo;ins antep Lado del pulgar']] },
  hasami: { c: [12, 7], f: [
    ['Cruza los antebrazos', 'Los antebrazos se cruzan delante del pecho: uno va a subir y el otro a bajar.', 'p', 'aro man.a Este sube;aro man.o Este baja'],
    ['Uno arriba y otro abajo', 'Un brazo sube hasta yoko-uke y el otro baja hasta gedan-barai.', 'm', 'tra man.a>-.05;tra man.o>.07'],
    ['Paran a la vez', 'Los dos terminan en el mismo instante, con los pies juntos y el cuerpo quieto.', 'x', 'niv hom.a Altura del hombro']] },
  hijiu: { c: [52, 9], f: [
    ['Puños en las caderas', 'Pega los nudillos a las caderas y abre los codos.', 'p', 'aro cod.a Codo abierto'],
    ['Gira el tronco', 'El codo no se mueve solo: lo lleva el giro del tronco.', 'm', 'tra cod.a'],
    ['El codo para', 'El codo llega delante y desvía el puño. La rodilla de delante sigue abierta.', 'x', 'ins codo Punta del codo;aro cod.a El codo defiende']] },
  uraken: { c: [-48, 7, 0, .1], f: [
    ['Puño al centro', 'El puño sube por el centro del pecho con el codo por delante.', 'p', 'aro man.a Puño al centro'],
    ['Sale como un látigo', 'El codo apunta al objetivo y el puño cae hacia delante.', 'm', 'tra man.a'],
    ['Toca y vuelve', 'Golpeas la cara con el dorso de los nudillos. El codo no se estira del todo y el puño vuelve enseguida.', 'x', 'niv boca Altura de la cara;ins uraken Dorso de los nudillos']] },
  uchiu: { c: [30, 7], f: [
    ['Puño junto a la oreja', 'El puño sube junto a la oreja de su lado, con el codo abierto y atrás.', 'p', 'aro man.a Puño arriba'],
    ['Cruza con la cadera', 'El antebrazo baja en diagonal hacia el centro mientras la cadera gira.', 'm', 'tra man.a'],
    ['Para en el centro', 'El puño queda a la altura del hombro, delante de tu centro. El codo, cerca de las costillas.', 'x', 'niv hom.a Altura del hombro;ins antem Lado del meñique']] },
  hiji: { c: [36, 8], f: [
    ['Abre la mano de delante', 'La mano de delante se abre, como si agarrara a alguien. El codo que golpea espera atrás.', 'p', 'aro man.o Agarras'],
    ['Gira la cadera', 'La cadera gira y lleva el codo hacia delante, con el puño pegado al pecho.', 'm', 'aro man.a Puño pegado al pecho'],
    ['Codo contra la palma', 'El codo choca con tu palma. El puño queda junto al pecho, con la palma hacia abajo.', 'x', 'aro cod.a Choca con la palma;ins codo Punta del codo']] },
  ushiro: { c: [-28, 8], f: [
    ['Puños en las caderas', 'Los pies quedan a la anchura de los hombros y los puños salen de las caderas.', 'p', 'aro man.a Este sube'],
    ['Un puño por encima del hombro', 'El puño pasa por encima del hombro contrario, hacia la cara de quien te agarra por detrás.', 'm', 'tra man.a'],
    ['El otro codo, atrás', 'El otro codo golpea hacia atrás a la vez. La mirada sigue al frente.', 'x', 'fle cod.o 0,-.04,0 0,-.24,0 Codo atrás;ins codo Punta del codo', [-76, 8]]] },
  jujig: { c: [-14, 12], f: [
    ['Puños en las caderas', 'Los dos puños salen de las caderas con la palma hacia arriba.', 'p', 'aro man.a Palma arriba'],
    ['Bajan al centro', 'Los dos brazos bajan a la vez hacia el centro.', 'm', 'tra man.a;tra man.o'],
    ['Se cruzan por las muñecas', 'Las muñecas se cruzan a la altura del bajo vientre, con los brazos casi estirados.', 'x', 'aro mun.a Muñecas cruzadas'],
    ['La espalda, recta', 'Mira al frente, no al suelo. El tronco no se inclina.', 'x', 'lin pe+pec0+cab', [-86, 7]]] },
  kakiwake: { c: [14, 7], f: [
    ['Cruza delante del pecho', 'Los puños se cruzan delante del pecho, con las palmas hacia ti.', 'p', 'aro man.a Cruzados'],
    ['Sube y abre', 'Los antebrazos suben por el centro y se separan girando.', 'm', 'tra man.a;tra man.o'],
    ['Para en los hombros', 'Los puños quedan a la altura y a la anchura de los hombros. Los codos, bajos.', 'x', 'niv hom.a Altura del hombro;ins antem Lado del meñique']] },
  nagashi: { c: [-30, 7], f: [
    ['Sale a buscar el golpe', 'La mano abierta sale por delante de la cara.', 'p', 'aro man.a Palma hacia dentro'],
    ['Acompaña', 'La palma toca el puño y lo lleva hacia tu oreja, sin chocar.', 'm', 'tra man.a'],
    ['Deja pasar', 'El golpe pasa junto a tu oreja. La cabeza no se aparta.', 'x', 'ins palma Palma de la mano']] },
  osae: { c: [34, 8], f: [
    ['Mano alta', 'La mano sube abierta delante del hombro.', 'p', 'aro man.a Mano abierta'],
    ['Baja y presiona', 'La palma cae sobre el antebrazo del otro y lo baja.', 'm', 'tra man.a'],
    ['Para en el plexo', 'El antebrazo queda horizontal delante del plexo, con el codo doblado.', 'x', 'niv ple Altura del plexo;ins palma Palma de la mano']] },
  shutou: { c: [-34, 7, 0, .1], f: [
    ['Mano junto a la oreja', 'La mano se abre junto a la oreja de su lado, con el codo atrás.', 'p', 'aro man.a Mano abierta;fle cod.a .08,-.02,0 .1,-.2,0'],
    ['La cadera va primero', 'La cadera gira y la mano llega después, en arco.', 'm', 'tra man.a'],
    ['Canto al cuello', 'Golpeas el lado del cuello con el canto de la mano, con la palma hacia arriba.', 'x', 'niv boca Altura del cuello;ins canto Canto de la mano']] },
  shotei: { c: [-60, 7, 0, .16], f: [
    ['Mano en la cadera', 'La mano se abre en la cadera con la palma hacia arriba.', 'p', 'aro man.a Mano abierta'],
    ['Sale recta', 'La palma avanza en línea recta y se levanta al llegar.', 'm', 'tra man.a'],
    ['Base de la palma', 'Golpeas con la base de la palma. Los dedos van hacia atrás para no tocar.', 'x', 'ins talonm Base de la palma']] },
  haiwan: { c: [40, 7], f: [
    ['Las manos se recogen', 'Las dos manos abiertas se juntan junto al costado. Toma aire.', 'p', 'aro man.a Manos abiertas'],
    ['Suben despacio', 'Las dos suben a la vez, sin prisa, mientras sueltas el aire.', 'm', 'tra man.a;tra man.o'],
    ['Una delante y otra sobre la frente', 'La de delante para a la altura de la cara. La de atrás cubre la frente.', 'x', 'niv boca Altura de la cara;aro man.o Cubre la frente;ins dorso Dorso de la mano'],
    ['El peso, detrás', 'Estás en neko-ashi-dachi: el peso sigue en la pierna de atrás durante todo el movimiento.', 'x', 'plo Peso detrás', [80, 7]]] },
  agesh: { c: [-30, 8, 0, .06], f: [
    ['Una mano barre y la otra se prepara', 'La mano de delante barre abajo. La de atrás se abre junto a su oreja, con el codo atrás.', 'p', 'aro man.a Esta golpea;aro man.o Esta barre'],
    ['Gira la cadera', 'La cadera gira y las dos manos salen: una sube a cubrirte y la otra avanza en arco.', 'm', 'tra man.a;tra man.o'],
    ['Cubre y golpea', 'Una mano queda abierta sobre la frente. El canto de la otra llega a la altura del cuello.', 'x', 'aro man.o Cubre la frente;ins canto Canto de la mano']] },
  jujij: { c: [-24, 9], f: [
    ['Las muñecas, cruzadas', 'Vienes del cruce de abajo. Las muñecas siguen juntas y las manos se abren.', 'p', 'aro mun.a Muñecas juntas'],
    ['Sube por delante de la cara', 'Los brazos suben por el centro sin separarse.', 'm', 'tra man.a'],
    ['Para sobre la frente', 'Ves por el hueco que dejan los antebrazos. Los codos no se estiran del todo.', 'x', 'niv fre Altura de la frente;aro mun.a Sin separarse']] },
  mizu: { c: [-26, 8], act: 'o', f: [
    ['Los puños se juntan', 'Los pies se juntan y los brazos se recogen delante del pecho.', 'p', 'aro man.o Este queda delante'],
    ['Baja despacio', 'Un puño va a la cadera y el otro antebrazo baja delante del cuerpo. Es un movimiento lento.', 'm', 'tra man.o;tra man.a'],
    ['Antebrazo delante del plexo', 'El antebrazo queda casi horizontal, con el puño algo más bajo que el codo, como si el agua corriera por él.', 'x', 'niv ple Altura del plexo;aro cod.o Codo algo más alto']] },
  haishu: { c: [-30, 7, 0, .1], f: [
    ['Mano en el hombro contrario', 'La mano abierta sale de junto al hombro contrario, con la palma hacia ti.', 'p', 'aro man.a Mano abierta'],
    ['Abre desde el codo', 'El antebrazo se abre hacia fuera despacio, con el codo como bisagra.', 'm', 'tra man.a'],
    ['Para delante del hombro', 'El brazo queda casi estirado, a la altura del hombro. Tocas con el dorso y la mano ya puede agarrar.', 'x', 'niv hom.a Altura del hombro;ins dorso Dorso de la mano']] },
  tsukiage: { c: [-46, 8], f: [
    ['Los puños, abajo', 'Los dos puños esperan delante del vientre y los pies se juntan.', 'p', 'aro man.a Este sube'],
    ['Sube recto', 'El puño sube pegado al centro del cuerpo y el otro lo acompaña.', 'm', 'tra man.a'],
    ['Por encima de la cabeza', 'El brazo acaba arriba y el otro puño queda junto al codo. La espalda no se arquea.', 'x', 'aro man.o Junto al codo;lin pe+pec0+cab']] },
  manji: { c: [84, 8], f: [
    ['Los brazos se cruzan', 'El que va a barrer se recoge en el hombro contrario. El otro baja delante del vientre.', 'p', 'aro man.a Este barre;aro man.o Este sube'],
    ['Se separan', 'Un brazo barre hacia abajo y el otro sube por detrás. Salen a la vez.', 'm', 'tra man.a;tra man.o'],
    ['Uno abajo y otro arriba', 'Delante, gedan-barai. Detrás, el codo a la altura del hombro y el puño junto a la cabeza.', 'x', 'aro man.a Barre abajo;aro man.o Brazo alto'],
    ['El peso, detrás', 'La pierna de atrás se dobla y el tronco sigue vertical.', 'x', 'plo Más peso detrás;lin pe+pec0+cab']] },
  kakete: { c: [34, 8], f: [
    ['La mano sale por debajo', 'La mano de delante empieza junto al codo del otro brazo, con la palma arriba.', 'p', 'aro man.a Esta engancha'],
    ['Dibuja un círculo', 'Sube por dentro y se abre hacia fuera, despacio, girando la palma.', 'm', 'tra man.a'],
    ['Engancha', 'La muñeca se dobla como un gancho a la altura del hombro. La otra mano se queda debajo, con la palma arriba.', 'x', 'niv hom.a Altura del hombro;aro man.o Palma arriba;ins canto Canto y muñeca']] },
  sukui: { c: [62, 9, 0, .06], f: [
    ['Puño junto al hombro contrario', 'El brazo se recoge delante del pecho antes de bajar.', 'p', 'aro man.a Este recoge'],
    ['Baja en arco', 'El brazo dibuja un arco por delante de la rodilla. Bajas con las piernas, no con la espalda.', 'm', 'tra man.a'],
    ['Recoge por debajo', 'El antebrazo pasa por debajo de la pierna que te ataca. El tronco sigue recto.', 'x', 'aro man.a Recoge la patada;lin pe+pec0+cab']] },
  yama: { c: [-70, 7, 0, .16], f: [
    ['Los dos puños en la cadera', 'Los puños se juntan en el mismo costado, uno encima del otro.', 'p', 'aro man.a Puños juntos'],
    ['Salen a la vez', 'Uno va a la cara y el otro al plexo, en línea recta.', 'm', 'tra man.a;tra man.o'],
    ['Uno arriba y otro abajo', 'Los nudillos quedan en la misma vertical: el de abajo, con la palma hacia arriba.', 'x', 'lin man.a+man.o;ins seiken Los dos primeros nudillos'],
    ['La cara no se adelanta', 'El tronco sigue vertical y miras entre los dos brazos.', 'x', 'lin pe+pec0+cab']] },
  kagi: { c: [-82, 8], f: [
    ['Puño en la cadera', 'El puño espera en la cadera con la palma hacia arriba.', 'p', 'aro man.a Palma arriba'],
    ['Cruza por delante', 'El puño cruza delante del cuerpo y el codo se va cerrando.', 'm', 'tra man.a'],
    ['Codo en ángulo recto', 'El antebrazo queda horizontal delante del plexo, a un palmo del cuerpo. El puño pasa un poco del costado contrario.', 'x', 'niv ple Altura del plexo;aro cod.a Ángulo recto;ins seiken Los dos primeros nudillos'],
    ['La otra mano tira', 'El otro puño vuelve a la cadera a la vez. El pecho sigue de frente y solo la cabeza mira al lado.', 'x', 'aro man.o A la cadera']] },
  yokozu: { c: [-46, 7, 0, .12], f: [
    ['Un puño en la cadera y otro escondido', 'El que va a golpear espera en la cadera. El que defiende se recoge debajo de la axila contraria.', 'p', 'aro man.a Este golpea;aro man.o Este defiende'],
    ['Un solo golpe de cadera', 'La cadera gira una vez y mueve los dos brazos.', 'm', 'tra man.a;tra man.o'],
    ['Defiendes y golpeas a la vez', 'Un brazo queda en yoko-uke y el otro puño llega al plexo en el mismo instante.', 'x', 'niv ple Altura del plexo;ins seiken Los dos primeros nudillos']] },
};
/* Posturas: a = la pierna de delante, o = la de atrás */
const FZP = {
  heiko: [['Los pies', 'Paralelos, a la anchura de los hombros. Los bordes de fuera quedan rectos.', 'fan;cox bor.a bor.o Ancho de hombros', [180, 89, 0, 0, 2.7]], ['El cuerpo', 'Rodillas sueltas, hombros abajo y mirada al frente. El peso, repartido.', 'plo Peso en el centro;aro rod.a Rodilla suelta', [24, 7]]],
  musubi: [['Los pies', 'Talones juntos y puntas abiertas. Es la postura del saludo.', 'fan;ang tob.a Puntas abiertas', [180, 89, 0, 0, 3]], ['El cuerpo', 'Espalda larga, hombros abajo y mirada al frente.', 'lin pe+pec0+cab', [24, 7]]],
  heisoku: [['Los pies', 'Juntos: se tocan los talones y las puntas.', 'fan', [180, 89, 0, 0, 3]], ['El cuerpo', 'Rodillas sueltas, sin bloquear. El peso, repartido.', 'plo Peso en el centro', [24, 7]]],
  moto: [['Los pies', 'Un paso natural. Entre el talón de delante y la punta de atrás cabe un pie, y a lo ancho, la cadera.', 'fan;coy tal.a pun.o Cabe un pie', [180, 89, 0, 0, 2.15]], ['Las puntas', 'El pie de delante mira al frente. El de atrás se abre un poco, unos 30 grados.', 'fan;ang tob.o 30°', [180, 89, 0, 0, 2.15]], ['Las rodillas', 'Las dos un poco dobladas, cada una hacia la punta de su pie.', 'aro rod.a Doblada;aro rod.o Doblada', [-72, 7]], ['El peso', 'Casi repartido, un poco más delante. El tronco, vertical.', 'plo Casi en el centro;lin pe+pec0+cab', [-88, 7]]],
  zenkutsu: [['Los pies', 'Un paso largo. A lo ancho, los pies siguen a la anchura de la cadera: no los pongas en la misma línea.', 'fan;coy tal.a tal.o Paso largo;cox tob.a tob.o Ancho de cadera', [180, 89, 0, 0, 1.62]], ['La rodilla de delante', 'Queda encima del pie. Si miras abajo, te tapa los dedos.', 'ver rod.a Rodilla sobre el pie', [-86, 7]], ['La pierna de atrás', 'Estirada y con el talón pegado al suelo.', 'lin cad.o+rod.o+tob.o;aro tal.o Talón en el suelo', [-80, 7, 0, -.1]], ['El peso', 'Más delante que detrás: unas seis partes de cada diez. El tronco no se inclina.', 'plo Más peso delante;lin pe+pec0+cab', [-88, 7]]],
  shiko: [['Los pies', 'Separados unas dos veces la anchura de los hombros, con las puntas a 45 grados.', 'fan;ang tob.a 45°;cox tal.a tal.o Dos veces los hombros', [180, 89, 0, 0, 1.7]], ['Las rodillas', 'Se abren hacia los dedos de los pies. No las dejes caer hacia dentro.', 'fle rod.a .1,.04,0 .22,.02,0;fle rod.o -.1,.04,0 -.22,.02,0;aro rod.a Hacia fuera', [0, 7]], ['La espalda', 'Baja la cadera sin sacar los glúteos. El tronco sigue vertical.', 'lin pe+pec0+cab;fle pe 0,-.24,.12 0,0,-.26 Baja recta', [-84, 7]], ['El peso', 'En el centro, igual en las dos piernas.', 'plo En el centro', [0, 7]]],
  neko: [['Los pies', 'El pie de atrás mira en diagonal. El de delante queda cerca, a un palmo, y mira al frente.', 'fan;ang tob.o En diagonal', [180, 89, 0, 0, 2.35]], ['La pierna de atrás', 'Dóblala como si fueras a sentarte. La rodilla mira hacia donde apunta su pie.', 'aro rod.o Muy doblada', [66, 7]], ['El talón de delante', 'Apoyas solo la parte de delante del pie, con el talón levantado.', 'aro tal.a Talón levantado', [-80, 5]], ['El peso', 'Casi todo detrás: nueve partes de cada diez.', 'plo Casi todo detrás', [-88, 7]], ['Compruébalo', 'Levanta el pie de delante. Si tienes que echarte atrás para hacerlo, el peso no estaba en su sitio.', 'fle pun.a 0,.12,-.1 0,0,.26 Sube sin esfuerzo', [-80, 7], 'alza']],
  kosa: [['Los pies', 'El de delante apoya entero. El otro cruza por detrás y apoya solo la punta.', 'fan', [180, 89, 0, 0, 2.7]], ['Las rodillas', 'Dobladas. La de atrás encaja en el hueco de la de delante.', 'aro rod.o Encaja detrás', [70, 7]], ['El peso', 'Casi todo delante. No subas al llegar.', 'plo Casi todo delante', [-84, 7]]],
  kokutsu: [['Los pies', 'Largos como en zenkutsu-dachi. El de atrás se abre bastante.', 'fan;coy tal.a tal.o Paso largo;ang tob.o Abierto', [180, 89, 0, 0, 1.6]], ['Las piernas', 'Al revés que en zenkutsu-dachi: se dobla la de atrás y se alarga la de delante.', 'aro rod.o Doblada;aro rod.a Casi estirada', [-82, 7]], ['El peso', 'Detrás: unas siete partes de cada diez. El tronco sigue vertical.', 'plo Más peso detrás;lin pe+pec0+cab', [-88, 7]]],
  renoji: [['Los pies', 'Dibujan una L. El talón de delante apunta al de atrás.', 'fan;ang tob.o Abierto', [180, 89, 0, 0, 2.5]], ['El cuerpo', 'Casi de pie, con las rodillas sueltas y el peso algo más atrás.', 'plo Algo más atrás', [-80, 7]]],
  sanchin: [['Los pies', 'A la anchura de los hombros, con las puntas un poco hacia dentro. La punta de atrás llega al talón de delante.', 'fan;cox bor.a bor.o Ancho de hombros', [180, 89, 0, 0, 2.35]], ['Las rodillas', 'Dobladas y un poco hacia dentro, como si apretaras algo entre ellas.', 'fle rod.a .16,.06,0 -.13,0,0;fle rod.o -.16,.06,0 .13,0,0', [0, 7]], ['El peso', 'Repartido. Mete la pelvis y alarga la espalda.', 'plo En el centro;lin pe+pec0+cab', [-84, 7]]],
  naif: [['Los pies', 'Algo más anchos que los hombros, con las puntas un poco hacia dentro.', 'fan;cox bor.a bor.o Más que los hombros', [180, 89, 0, 0, 2.05]], ['Las rodillas', 'Dobladas, con la cadera baja y la espalda recta.', 'aro rod.a Doblada;aro rod.o Doblada', [14, 7]], ['El peso', 'En el centro. Cuando te mueves de lado, la cabeza no sube.', 'plo En el centro;niv cor La cabeza no sube', [0, 7]]],
};
/* Las técnicas sueltas reutilizan lo que comparten con las de arriba */
Object.assign(FZT, {
  oi: { c: FZT.zuki.c, f: FZT.zuki.f }, gyaku: { c: FZT.zuki.c, f: [['Puño atrás, cadera de lado', 'El puño que golpea es el contrario a la pierna adelantada. Espera en la cadera con la palma hacia arriba.', 'p', 'aro man.a Palma arriba'], ['Empuja con el talón', 'El talón de atrás empuja el suelo y la cadera gira al frente. El codo roza las costillas.', 'm', 'tra man.a;aro cod.a Codo pegado'], FZT.zuki.f[2]] },
  kizami: { c: [-58, 7, 0, .14], f: [['Desde la guardia', 'Los puños están en guardia y el peso, casi repartido.', 'p', 'aro man.a Este golpea'], ['Sale sin aviso', 'El puño de delante avanza recto. No lo recojas antes de lanzarlo.', 'm', 'tra man.a'], ['Llega a la cara', 'El cuerpo queda algo de lado y ganas distancia. El puño vuelve enseguida a la guardia.', 'x', 'niv boca Altura de la cara;ins seiken Los dos primeros nudillos']] },
  tate: { c: [-58, 7, 0, .14], f: [['Puño en la cadera', 'El puño espera con la palma hacia arriba.', 'p', 'aro man.a Palma arriba'], ['Sale recto', 'El codo roza las costillas y va siempre por debajo del puño.', 'm', 'tra man.a;aro cod.a Codo abajo'], ['Medio giro', 'El puño para en vertical, con el pulgar hacia arriba y el codo algo doblado.', 'x', 'niv ple Altura del plexo;aro man.a Pulgar arriba']] },
  furi: { c: [-20, 14], f: [['Puño por fuera', 'El puño sale de la cadera hacia el lado, con el codo atrás.', 'p', 'aro man.a Por fuera'], ['Dibuja un arco', 'La cadera gira y el puño rodea la guardia del otro.', 'm', 'tra man.a'], ['Gira al final', 'La muñeca gira en el último palmo y los nudillos llegan a la sien.', 'x', 'niv fre Altura de la sien;aro cod.a Codo alto']] },
  agez: { c: [-64, 7, 0, .1], f: [['Puño en la cadera', 'El puño espera con la palma hacia arriba.', 'p', 'aro man.a Palma arriba'], ['Sube en curva', 'Sale hacia delante y va subiendo por el centro.', 'm', 'tra man.a'], ['A la barbilla', 'El codo queda abajo y la espalda, recta.', 'x', 'niv boca Altura de la barbilla;lin pe+pec0+cab']] },
  morote: { c: [-40, 9, 0, .12], f: [['Los dos puños en las caderas', 'Los codos miran atrás y las palmas, arriba.', 'p', 'aro man.a Palma arriba'], ['Salen juntos', 'Los dos avanzan rectos y los codos rozan las costillas.', 'm', 'tra man.a;tra man.o'], ['Llegan a la vez', 'Los dos puños giran y paran a la misma altura.', 'x', 'niv ple Altura del plexo']] },
  haito: { c: [-22, 14], f: [['Mano abierta por fuera', 'El brazo se abre hacia el lado con el pulgar metido bajo la palma.', 'p', 'aro man.a Pulgar metido'], ['Entra en arco', 'La cadera gira y la mano la sigue, con la palma hacia abajo.', 'm', 'tra man.a'], ['Canto del pulgar', 'Golpeas con la base del índice, a la altura de la sien o del cuello.', 'x', 'niv boca Altura del cuello;aro man.a Base del índice']] },
  haishuu: { c: FZT.haishu.c, f: [FZT.haishu.f[0], ['Sale como un látigo', 'Primero va el codo y después la mano.', 'm', 'tra man.a'], ['Toca con el dorso', 'El dorso llega a la altura del hombro o de la cara y la mano vuelve.', 'x', 'niv hom.a Altura del hombro;ins dorso Dorso de la mano']] },
  hijiy: { c: [82, 8], f: [['El puño cruza el pecho', 'El puño va hacia el lado contrario y el codo queda delante.', 'p', 'aro man.a Puño cruzado'], ['Sale el codo', 'El codo viaja en línea recta hacia el lado mientras bajas en shiko-dachi.', 'm', 'tra cod.a'], ['Codo al costado del otro', 'El puño queda delante del pecho, con la palma hacia abajo, y el antebrazo, horizontal.', 'x', 'niv hom.a Altura del hombro;ins codo Punta del codo'], ['La otra mano tira', 'El otro puño vuelve a la cadera a la vez. La espalda sigue recta en shiko-dachi.', 'x', 'aro man.o A la cadera']] },
  hijit: { c: [-68, 8], f: [['Puño en la cadera', 'El codo sale desde abajo.', 'p', 'aro cod.a Codo abajo'], ['Sube pegado al cuerpo', 'El puño sube hacia la oreja y el codo dibuja un arco hacia arriba.', 'm', 'fle cod.a 0,.16,-.24 0,.04,.36 El codo sube'], ['Codo a la barbilla', 'El puño queda junto a la oreja y el codo, delante y alto.', 'x', 'aro cod.a El codo golpea;ins codo Punta del codo']] },
  hijib: { c: [66, 8], f: [['Estira el brazo', 'El brazo sale hacia delante para tomar recorrido.', 'p', 'aro man.a Brazo delante'], ['Vuelve pegado', 'El codo roza las costillas en el camino de vuelta.', 'm', 'tra cod.a'], ['Codo atrás', 'El codo pasa de la línea de la espalda. El puño queda en el costado con la palma arriba.', 'x', 'aro cod.a El codo golpea;ins codo Punta del codo']] },
  hijio: { c: [-52, 8], f: [['Brazo arriba', 'El puño sube por encima de la cabeza y el codo apunta al frente.', 'p', 'aro man.a Puño arriba'], ['Cae en vertical', 'El codo baja a la vez que la cadera.', 'm', 'tra cod.a'], ['Baja con las piernas', 'El codo para delante del plexo y la espalda sigue recta.', 'x', 'ins codo Punta del codo;lin pe+pec0+cab']] },
  mawau: { c: [26, 9], f: [['Las manos se cruzan', 'Una mano queda arriba y la otra abajo, las dos delante del cuerpo.', 'p', 'aro man.a Esta sube;aro man.o Esta baja'], ['Un solo círculo', 'Las dos giran a la vez delante del pecho, como un volante.', 'm', 'tra man.a;tra man.o'], ['Empujan las dos palmas', 'Una acaba a la altura del hombro con los dedos hacia arriba y la otra, abajo con los dedos hacia el suelo.', 'x', 'niv hom.a Altura del hombro;aro man.o Dedos abajo;ins talonm Base de la palma']] },
  shoteiu: { c: [24, 8], f: [['Mano abierta por fuera', 'La mano sale desde el lado, a la altura del hombro.', 'p', 'aro man.a Mano abierta'], ['Cruza al centro', 'La cadera gira y la palma va hacia dentro.', 'm', 'tra man.a'], ['Para en tu línea', 'La base de la palma aparta el golpe y no pasa del centro.', 'x', 'niv hom.a Altura del hombro;ins talonm Base de la palma']] },
  koken: { c: [-56, 8], f: [['Muñeca doblada', 'La mano espera delante del vientre, con los dedos juntos y hacia abajo.', 'p', 'aro mun.a Muñeca doblada'], ['Sube por el centro', 'La muñeca va delante y los dedos cuelgan.', 'm', 'tra mun.a'], ['Toca con la muñeca', 'La parte alta de la muñeca desvía el golpe hacia arriba, delante de la cara.', 'x', 'niv boca Altura de la cara;aro mun.a Aquí tocas']] },
});
Object.assign(FZG, {
  kansetsu: { ...FZG.yoko, x: { p: [0, .74, .42], k: [-.4, .6, 1], f: [-.95, .25, -.05], y: 80, ap: 100, inc: -2, lat: 9 }, f: FZG.yoko.f.map((q, i) => (i === 3 ? ['Baja en diagonal', 'El canto del pie baja en línea recta hacia la rodilla del otro. El cuerpo sigue casi recto.', 'x', 'lin cad.a+rod.a+tal.a;ins sokuto Canto del pie y talón'] : q)), z: 'Rodilla alta, giro, golpe bajo y recoge. Con compañero, solo se marca.' },
  uramika: { ...FZG.mika, c: [34, 9, 0, .16], ro: { p: [-.14, .26, .52], k: [-.2, 1, .8], f: [-.1, .9, -.1], y: 10, ap: 6 }, x: { p: [.2, .64, .88], k: [.25, 1, .8], f: [.6, .1, .78], y: -12, ap: 4, inc: -8 }, re: { p: [.12, .3, .54], k: [.2, 1, .85], f: [0, .9, -.2], y: 0, ap: 8 }, f: [FZG.mika.f[0], ['Sube por dentro', 'La pierna sube cruzada por delante del cuerpo, con la rodilla doblada.', 'ro', 'tra pun.a'], ['Abre en arco', 'El pie cruza por delante de ti, de dentro afuera, y golpea con el borde de fuera.', 'x', 'tra pun.a;ins sokuto Borde de fuera'], FZG.mika.f[3], ['Apoya', 'Baja el pie delante y vuelve a la guardia.', 'ca', 'plo Peso repartido']], z: 'Sube por dentro, abre y recoge. La espalda sigue recta.' },
  uramawa: { ...FZG.yoko, c: [28, 24, 0, .2], x: { p: [-.3, .84, .98], k: [-.3, .8, .9], f: [-.6, .2, .75], y: 80, ap: 105, inc: -3, lat: 20 }, he: { p: [.2, .56, .98], k: [-.3, 1, .7], f: [.2, -.2, .95], y: 74, ap: 105, inc: -3, lat: 20 }, f: [...FZG.yoko.f.slice(0, 3), ['Estira por delante', 'La pierna se estira al lado del objetivo, por el lado contrario al que vas a golpear.', 'x', 'tra tal.a'], ['Vuelve en gancho', 'La rodilla se dobla y el talón, o la planta, vuelve en arco. Ese es el golpe.', 'he', 'tra tal.a;ins kakato Talón'], ...FZG.yoko.f.slice(4)], z: 'Rodilla, giro, estira y gancho. Muy despacio y baja al principio.' },
  ashiba: { c: [-50, 10, 0, .14], ro: { p: [.24, .06, .22], k: [.4, 1, .3], f: [.2, .9, -.1], y: 0, ap: 8 }, x: { p: [-.12, .6, .17], k: [.4, 1, .3], f: [-.75, .5, .35], y: 26, ap: 28, inc: -3 }, re: { p: [.02, .3, .42], k: [.1, 1, .85], f: [0, .9, -.2], y: 10, ap: 20 }, f: [
    ['Carga el peso', 'Pasa el peso a la pierna de delante sin subir el cuerpo.', 'pe', 'plo Peso en esta pierna'],
    ['Sale por fuera', 'El pie de atrás sale bajo y abierto, casi rozando el suelo.', 'ro', 'tra pun.a'],
    ['Barre con la planta', 'La planta engancha el tobillo del otro y lo arrastra. La cadera empuja.', 'x', 'tra pun.a;ins planta Planta del pie'],
    ['Recoge', 'Recoge enseguida la pierna para poder golpear.', 're', 'tra pun.a'],
    ['Apoya', 'Apoya delante, firme y en guardia.', 'ca', 'plo Peso repartido']], z: 'Bajo, rápido y con la cadera. Se practica con cuidado, y quien cae debe saber caer.' },
});
Object.assign(FZP, {
  hachiji: [['Los pies', 'Los talones quedan a la anchura de los hombros y las puntas se abren.', 'fan;ang tob.a Puntas fuera;cox tal.a tal.o Ancho de hombros', [180, 89, 0, 0, 2.5]], ['El cuerpo', 'Rodillas sueltas, hombros abajo y mirada al frente.', 'plo Peso en el centro', [24, 7]]],
  uchihachi: [['Los pies', 'Las puntas miran un poco hacia dentro y los talones se abren.', 'fan;ang tob.a Puntas dentro', [180, 89, 0, 0, 2.4]], ['El cuerpo', 'Rodillas algo dobladas y espalda recta. El peso, repartido.', 'plo Peso en el centro;aro rod.a Algo doblada', [24, 7]]],
  teiji: [['Los pies', 'Dibujan una T: el pie de delante apunta al centro del de atrás.', 'fan;ang tob.o En cruz', [180, 89, 0, 0, 2.5]], ['El cuerpo', 'Casi de pie, con las rodillas sueltas y el peso algo más atrás.', 'plo Algo más atrás', [-80, 7]]],
  sagi: [['Sube el pie', 'Recoge un pie hasta la altura de la rodilla de apoyo.', 'aro tob.a Junto a la rodilla', [40, 7]], ['La pierna de apoyo', 'Un poco doblada y con el pie entero en el suelo.', 'aro rod.o Algo doblada', [-60, 7]], ['El peso', 'Todo sobre una pierna, con el tronco vertical y la mirada en un punto fijo.', 'plo Todo aquí;lin pe+pec0+cab', [16, 7]]],
});
const conFases = (id) => { const [t, x] = id.split(':'); return !!(t === 'G' ? FZG : t === 'T' ? FZT : FZP)[x]; };
const FZN = {}; // ya preparadas

/* ---------- posturas de cada fase ---------- */
const giraPose = (p, v) => ({ ...p, by: p.by + v, ty: p.ty + v, hy: p.hy + v, f: Object.fromEntries(['i', 'd'].map((l) => [l, [p.f[l][0], p.f[l][1], p.f[l][2], p.f[l][3] + v, p.f[l][4]]])) });
function posesPata(id, kl) {
  const Z = FZG[id], a = otro(kl), sg = sig(kl), e = (v) => [v[0] * sg, v[1], v[2]], gu = arma({ g: 0, st: Z.st || 'moto', l: a, t: Z.t0 || 'kamae', tl: a }, null, [0, 0]), b = gu.f[a], r0 = gu.f[kl], O = { gu };
  O.pe = { ...gu, pe: [lerp(gu.pe[0], b[0], .9), lerp(gu.pe[1], b[1], .92), Z.st ? gu.pe[2] : .81], f: { [a]: b, [kl]: Z.st ? [r0[0], r0[1], r0[2] + .03, r0[3], 12] : [r0[0], r0[1] + .03, TOB + .055, r0[3] + sg * 14, 26] } };
  for (const [n, o] of Object.entries(Z)) {
    if (!o || typeof o !== 'object' || Array.isArray(o)) continue;
    const ty = sg * (o.y || 0), pe = o.quieto ? gu.pe : [b[0] + sg * (o.dx || 0), b[1] + .02, o.z || .845], w = o.p && [pe[0] + sg * o.p[0], pe[1] + o.p[1], o.p[2]], hy = o.mi !== undefined ? sg * o.mi : Math.max(ty - 88, Math.min(ty + 88, 0));
    O[n] = { ...gu, pe, by: o.quieto ? gu.by : ty * .82, ty: o.quieto ? 0 : ty, inc: o.inc ?? 2, lat: (o.lat || 0) * sg, hy, m: o.m ? manosDe(o.m, kl, 0, ty) : gu.m,
      f: { [a]: o.quieto ? b : [b[0], b[1], TOB, sg * (o.ap || 0) + (Z.st ? b[3] : 0), 0], [kl]: w ? [...w, Math.abs(o.y || 0) > 90 ? ty : 0, 0] : o.quieto ? r0 : [r0[0], r0[1] + .04, TOB + .05, ty, 24] }, aire: w ? { l: kl, dir: uni3(e(o.f)), k: uni3(e(o.k)), u: 1 } : null };
  }
  O.re ??= O.gi || O.ro || O.x; const vu = id === 'ushi' ? -360 * sg : 0;
  O.ca = Z.st ? gu : arma({ g: 0, st: 'moto', l: kl, mv: kl, t: 'kamae', tl: kl }, gu.f); O.va = vu ? giraPose(O.ca, vu) : O.ca; return O;
}
const pasoFz = (s, ini, K, fin) => ({ s, K, ini, fin: fin || K[K.length - 1].p, dur: K.reduce((t, k) => t + k.d, 0) });
const fzPartes = (m) => (m ? m.split(';').map((q) => { const T = q.trim().split(' '), n = { plo: 0, fan: 0, fle: 3, tra: 1, lin: 1, niv: 1, med: 2, aro: 1, coy: 2, cox: 2, ang: 1, ver: 1, ins: 1 }[T[0]]; return { q: T[0], a: T.slice(1, 1 + n), t: T.slice(1 + n).join(' ') }; }) : []);
/* fases de una técnica para el lado l: [{ n, t, r = paso para la escena, m = marcas, c = cámara }] */
function fzDe(id, l = 'd') {
  const cl = id + l; if (FZN[cl]) return FZN[cl]; const [T, x] = id.split(':'), sg = sig(l), F = [], cam = (c) => [c[0] * (T === 'P' && c[1] > 45 ? 1 : sg), c[1], (c[2] || 0) * sg, c[3] || 0, c[4] || (T === 'T' ? 1.12 : 1)];
  const pon = (n, t, r, m, c, z, via) => { const f = { n, t, r, m: fzPartes(m), c: cam(c), l, z }; for (const q of f.m) if (q.q === 'tra') { const [pt, dx] = q.a[0].split('>'); q.a[0] = pt; q.p = []; for (let i = 0; i <= 26; i++) { const P = via ? via(i / 26) : enTiempo(r, r.dur * i / 26); q.p.push(fzPunto(huesos(P), P, q.a[0], l)); } if (r.K.length === 2 && r.K[0].e === lineal) { const e = (P) => fzPunto(huesos(P), P, q.a[0], l), a = e(r.ini), m = e(r.K[0].p), b = e(r.fin), c = men(por(m, 2), por(mas(a, b), .5)); q.p = Array.from({ length: 25 }, (_, i) => { const u = i / 24; return mas(mas(por(a, (1 - u) ** 2), por(c, 2 * u * (1 - u))), por(b, u * u)); }); } if (dx) q.p = q.p.map((p) => [p[0] + dx * sg, p[1], p[2]]); } F.push(f); };
  if (T === 'G') {
    const Z = FZG[x], O = posesPata(x, l), s = { g: 0, st: Z.st || 'moto', l: otro(l), k: x, kl: l, tl: l, t: Z.t0 || 'kamae', act: ['p' + l] }; let P = O.gu;
    for (const [n, t, q, m, c] of Z.f) {
      const K = q === 'ca' ? [...(['ro', 're', 'gi'].includes(P.fz) ? [] : [{ d: .35, p: O.re, e: suave }]), { d: .55, p: O.va, e: suave }] : [...(q === 'x' && O.x0 ? [{ d: .22, p: O.x0, e: lineal }] : []), { d: q === 'x' ? .5 : .7, p: O[q], e: q === 'x' ? golpe : suave }];
      const r = pasoFz(s, P, K, q === 'ca' ? O.ca : null); pon(n, t, r, m, c || Z.c); P = { ...r.fin, fz: q };
    }
    const N = ['pe', 'g1', 'g2', 'ag', 'ro', 'gi', 'x0', 'x', 'he', 're', 'va'].filter((n) => O[n]), D = { pe: .3, g1: .38, g2: .12, ag: .4, ro: .3, gi: .18, x0: .09, x: .16, he: .18, re: .22, va: .42 };
    pon('Todo seguido', Z.z, pasoFz(s, O.gu, [{ d: .35, p: O.gu, e: suave }, ...N.map((n) => ({ d: D[n], p: O[n], e: n === 'x' ? golpe : n === 'x0' ? lineal : suave, pega: n === 'x' }))], O.ca), '', Z.c, 1);
  } else if (T === 'T') {
    const Z = FZT[x], b = demo(id)[0].s, par = parejo(b.st), dl = par && !DACHI[b.st].b ? b.l : b.tl === b.l ? l : otro(l), s = { ...b, g: 0, l: dl, tl: l, mv: par ? undefined : dl, act: SINLADO.has(x) ? ['bi', 'bd'] : ['b' + (Z.act ? otro(l) : l)] };
    const R = compila([s], { st: par ? b.st : 'moto', yoi: par ? 'yoi' : 'kamae' })[0], fin = R.fin, D = DACHI[s.st].b, tp = D ? s.g + dachi(s.st, s.l).b : -sg * (x === 'hiji' || x === 'hijiu' ? 6 : 22), pre = { ...fin, by: lerp(fin.by, tp, D ? 0 : .4), ty: tp, m: manosDe(x, l, 0, tp, 1) }, O = { p: pre, m: entrePoses(pre, fin, .55), x: fin }; let P = { ...pre, m: manosDe('kamae', l, 0, tp) };
    const L = [...Z.f]; if (TEC[x].o === HIKI && L.length < 4) L.push(['La otra mano tira', TEC[x].h < 15 ? 'El otro puño vuelve a la cadera en el mismo instante: es el hikite. Los hombros quedan de frente y a la misma altura.' : 'El otro puño vuelve a la cadera en el mismo instante: es el hikite. El cuerpo queda medio de lado, en hanmi.', 'x', `fle man.o 0,-.08,0 0,-.26,0;ins ${TEC[x].h < 15 ? 'frente Hombros de frente' : 'hanmi Hanmi, desde arriba'}`, [70, 7]]);
    for (const [n, t, q, m, c] of L) { const r = pasoFz(s, P, [{ d: q === 'x' ? .4 : .75, p: O[q], e: q === 'x' && P !== fin ? golpe : suave }]); pon(n, t, r, m, c || Z.c, 0, q === 'm' ? (u) => entrePoses(pre, fin, u) : null); P = r.fin; }
    pon('Todo seguido', par ? 'Hazla despacio, sin parar entre una fase y otra.' : 'Ahora con el paso. La mano y el pie llegan a la vez.', pasoFz(s, R.ini, [{ d: .4, p: R.ini, e: suave }, ...R.K], fin), '', Z.c, 1);
  } else {
    const par = parejo(x), s = { g: 0, st: x, l, t: 'morohiki', tl: l, act: [] }, P0 = arma({ ...s, st: x === 'heiko' ? 'musubi' : 'heiko' }, null, [0, 0]), fin = arma(s, null, [0, 0]); let P = P0;
    FZP[x].forEach(([n, t, m, c, q]) => { let p = fin; if (q === 'alza') { const f = fin.f[l]; p = { ...fin, f: { ...fin.f, [l]: [f[0], f[1] - .02, f[2] + .16, f[3], 18] } }; } const r = pasoFz(s, P, [{ d: P === p ? .05 : .7, p, e: suave }]); pon(n, t, r, m, c); P = p; });
    const D = demo(id), r = D[0], z = l === 'd' || par ? 0 : 1; pon('Entra y sal', par ? 'Ponte, aguanta tres respiraciones y sal.' : 'Entra con un paso, aguanta tres respiraciones y cambia de pie.', z ? pasoFz(D[1].s, D[1].ini, D[1].K, D[1].fin) : pasoFz({ ...r.s, act: [] }, r.ini, [{ d: .4, p: r.ini, e: suave }, ...r.K], r.fin), '', [30, 8], 1);
  }
  return (FZN[cl] = F);
}

/* ---------- marcas ---------- */
function fzPunto(J, P, t, l) {
  const [n, s] = t.split('.'), k = s === 'o' ? otro(l) : l, q = J[k], c = sig(k);
  if (n === 'tal' || n === 'pun' || n === 'bor') { const baja = q.tob[2] < .2, a = baja ? [q.tob[0] - q.dir[0] * .05, q.tob[1] - q.dir[1] * .05, Math.max(.036, q.tob[2] - .045)] : mas(q.tob, por(uni3(men(q.tob, q.rod)), .035)); return n === 'bor' ? mas([q.tob[0], q.tob[1], 0], por(rt(P.f[k][3]), c * .045)) : mas(a, por(q.dir, n === 'pun' ? .215 : -.03)); }
  if (s && n in q) return q[n];
  const u = (f, a, r = 0) => mas(J.pecho, mas(mas(por(J.f, f), por(J.arr, a)), por(J.r, r)));
  return { cab: J.cab, cor: mas(J.cab, por(J.arr, .135)), fre: mas(J.cab, mas(por(J.cara, .1), por(J.arr, .06))), boca: mas(J.cab, mas(por(J.cara, .1), por(J.arr, -.06))), ple: u(.12, -.2), pec0: u(0, -.02), pe: J.pe, cos: u(.02, -.29, c * .15), ant: s && mix(q.cod, q.mun, .62) }[n];
}
const FZC = { tin: '#211517', luz: '#ffffff' };
function fzTrazo(x, P, { u = 1, w = 4, k = 1, pta = 1, ini = 0, ray = 0 } = {}) { // línea con borde blanco y punta de flecha; P en píxeles
  let L = 0; const D = P.slice(1).map((p, i) => { const d = Math.hypot(p[0] - P[i][0], p[1] - P[i][1]); L += d; return d; }), Q = [P[0]]; if (L < 3) return; let r = L * u;
  for (let i = 0; i < D.length && r > 0; i++) { const v = Math.min(1, r / (D[i] || 1)); Q.push([lerp(P[i][0], P[i + 1][0], v), lerp(P[i][1], P[i + 1][1], v)]); r -= D[i]; } if (Q.length < 2) return;
  const cab = (b, R) => { let a = R.find((p) => Math.hypot(p[0] - b[0], p[1] - b[1]) > 11 * k) || R[R.length - 1]; const d = Math.atan2(b[1] - a[1], b[0] - a[0]), h = 14 * k, m = .5; return [[b[0], b[1]], [b[0] - h * Math.cos(d - m), b[1] - h * Math.sin(d - m)], [b[0] - h * Math.cos(d + m), b[1] - h * Math.sin(d + m)], [b[0] - h * .72 * Math.cos(d), b[1] - h * .72 * Math.sin(d)]]; };
  const pf = pta && L * u > 12 * k ? cab(Q[Q.length - 1], [...Q].reverse().slice(1)) : null, pi = ini && L > 24 * k ? cab(Q[0], Q.slice(1)) : null, R = Q.map((p) => [...p]); if (pf) R[R.length - 1] = pf[3]; if (pi) R[0] = pi[3];
  x.lineJoin = x.lineCap = 'round'; const li = () => { x.beginPath(); R.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); }, tr = (c) => { x.beginPath(); x.moveTo(c[0][0], c[0][1]); x.lineTo(c[1][0], c[1][1]); x.lineTo(c[2][0], c[2][1]); x.closePath(); };
  x.strokeStyle = FZC.luz; x.lineWidth = (w + 5) * k; li(); x.stroke(); x.lineWidth = 5 * k; for (const c of [pf, pi]) if (c) { tr(c); x.stroke(); }
  x.strokeStyle = x.fillStyle = FZC.tin; x.lineWidth = w * k; if (ray) x.setLineDash([ray * k, ray * 1.5 * k]); li(); x.stroke(); x.setLineDash([]); for (const c of [pf, pi]) if (c) { tr(c); x.fill(); }
}
const fzPunta = (x, p, r, k) => { x.beginPath(); x.arc(p[0], p[1], (r + 2.5) * k, 0, 7); x.fillStyle = FZC.luz; x.fill(); x.beginPath(); x.arc(p[0], p[1], r * k, 0, 7); x.fillStyle = FZC.tin; x.fill(); };
const fzCaja = (x, X, Y, w, h, r) => { x.beginPath(); if (x.roundRect) x.roundRect(X, Y, w, h, r); else x.rect(X, Y, w, h); };
let fzLetra = ''; const fzFuente = (n) => `700 ${n}px ${(fzLetra ||= color('--t'))}`;
function fzLineas(x, t, max) { const L = ['']; for (const p of t.split(' ')) { const n = L[L.length - 1], v = n ? n + ' ' + p : p; if (n && x.measureText(v).width > max) L.push(p); else L[L.length - 1] = v; } return L; }
function fzCoste(X, Y, w, h, Z, W, H, k) { // cuánto molesta un texto en ese sitio
  const d2 = (c) => Math.hypot(c[0] - Math.max(X, Math.min(X + w, c[0])), c[1] - Math.max(Y, Math.min(Y + h, c[1]))), fu = Math.max(0, 5 * k - X) + Math.max(0, X + w + 5 * k - W) + Math.max(0, Z.alto - Y) + Math.max(0, Y + h + 5 * k - H); let c = fu > 1 ? 200 + fu * 4 : 0;
  for (const q of Z.c) { const o = q[2] + 3 * k - d2(q); if (o > 0) c += Math.min(o, 26 * k) / k * 1.6; }
  for (const q of Z.l) if (d2(q) < q[2]) c += 45;
  for (const q of Z.r) if (X < q[0] + q[2] + 5 * k && q[0] < X + w + 5 * k && Y < q[1] + q[3] + 4 * k && q[1] < Y + h + 4 * k) c += 160;
  return c;
}
// busca un sitio libre para un texto cerca de lo que señala
function fzSitio(A, w, h, Z, W, H, k, ult) {
  let me = null;
  for (let i = 0; i < 16; i++) for (const d of [20, 34, 52, 74, 100]) {
    const an = i / 16 * 2 * Math.PI, X = A[0] + Math.cos(an) * (d * k + w / 2) - w / 2, Y = A[1] + Math.sin(an) * (d * k + h / 2) - h / 2, id = i * 10 + d, c = d * .3 - (ult === id ? 9 : 0) + fzCoste(X, Y, w, h, Z, W, H, k);
    if (!me || c < me.c) me = { c, X, Y, id };
  }
  return me;
}
function fzRotulo(x, t, A, Z, W, H, k, u, o = {}) {
  if (!t) return; x.font = fzFuente(14.5 * k); const L = fzLineas(x, t, 132 * k), w = Math.max(...L.map((l) => x.measureText(l).width)) + 16 * k, h = (L.length * 18 + 8) * k, s = o.en || fzSitio(A, w, h, Z, W, H, k, o.ult), { X, Y } = s; Z.r.push([X, Y, w, h]);
  x.globalAlpha = u; const c = [Math.max(X + 4 * k, Math.min(X + w - 4 * k, A[0])), Math.max(Y + 4 * k, Math.min(Y + h - 4 * k, A[1]))];
  const lj = Math.hypot(c[0] - A[0], c[1] - A[1]); if (o.r) A = mix(A, c, Math.min(1, o.r / (lj || 1))); if (lj > (o.sin ? 40 : 9) * k + (o.r || 0)) { x.lineCap = 'round'; for (const [g, q] of [[6, FZC.luz], [2.5, FZC.tin]]) { x.strokeStyle = q; x.lineWidth = g * k; x.beginPath(); x.moveTo(A[0], A[1]); x.lineTo(c[0], c[1]); x.stroke(); } }
  if (o.p !== 0) fzPunta(x, A, 3.5, k); fzCaja(x, X, Y, w, h, 6 * k); x.fillStyle = FZC.tin; x.fill(); x.strokeStyle = FZC.luz; x.lineWidth = 2 * k; x.stroke(); x.fillStyle = FZC.luz; x.textAlign = 'center'; x.textBaseline = 'middle'; L.forEach((l, i) => x.fillText(l, X + w / 2, Y + (4 + 9.5 + i * 18) * k)); x.globalAlpha = 1; return s;
}

/* ---------- con qué se golpea o se para: dibujos de 100 × 100 ---------- */
const fzCap = (a, b, r, s = r) => capsula(a, b, r, s), fzL = (d, w = 3, c = TINTA) => [d, 'none', c, w], fzP = (d) => [d, PIEL, TINTA, 3], fzB = (d) => [d, GI, TINTA, 3], fzR = (d) => [d, 'rojo', 'none', 0], fzRL = (d, w) => [d, 'none', 'rojo', w];
const fzElip = (a, b, r, s, g = 0) => { const c = Math.cos(g * RAD), n = Math.sin(g * RAD); return `M${n1(a - r * c)} ${n1(b - r * n)}A${r} ${s} ${g} 1 0 ${n1(a + r * c)} ${n1(b + r * n)}A${r} ${s} ${g} 1 0 ${n1(a - r * c)} ${n1(b - r * n)}Z`; };
const fzPie = 'M25 -8L51 -8L50 26C50 37 56 42 64 45C72 48 79 48 84 42C88 36 92 31 96 34C100 39 97 50 93 58C90 67 84 74 75 75C62 76 52 71 43 73C37 78 27 79 21 75C13 69 15 57 19 47C22 39 24 29 25 18Z';
const fzMano = [fzP(fzCap([51, 104], [51, 80], 14)), fzP(fzCap([33, 58], [31, 28], 6.5, 6)), fzP(fzCap([45, 54], [44, 14], 6.8, 6.2)), fzP(fzCap([57, 54], [57, 11], 6.8, 6.2)), fzP(fzCap([69, 56], [70, 19], 6.6, 6)), fzP('M26 60C26 54 32 52 38 53L64 52C71 52 76 55 76 62L74 80C72 90 64 94 52 94C40 94 30 90 28 80Z')];
const fzPuno = [fzB(fzCap([-20, 52], [16, 52], 17, 16)), fzP(fzCap([12, 52], [34, 52], 12)), fzP('M34 34C34 28 40 25 48 25L74 25C84 25 89 31 89 40L89 66C89 75 84 79 75 79L46 79C38 79 34 75 34 68Z'), fzP(fzCap([54, 71], [80, 71], 7)), fzP(fzCap([54, 58], [82, 58], 7)), fzP(fzCap([54, 45], [82, 45], 7)), fzP(fzCap([54, 33], [80, 33], 7)), fzP(fzCap([42, 30], [68, 41], 7.5, 7))];
const fzZona = {
  koshi: [fzP(fzPie), fzR(fzElip(82, 65, 11, 8, -38))], kakato: [fzP(fzPie), fzR(fzElip(24, 66, 10, 12, 20))], sokuto: [fzP(fzPie), fzRL('M20 70C28 77 38 73 46 70C56 68 66 72 78 70', 9)],
  haisoku: [fzB('M2 -4L34 -10L42 10L14 26Z'), fzP('M13 14L38 4L50 34C55 46 66 57 78 66C88 74 96 83 92 89C87 95 76 92 66 88C54 84 45 78 38 72C31 76 21 74 18 65C15 56 19 48 19 40Z'), fzRL('M49 36C55 48 66 59 77 67', 9)],
  planta: [fzP('M50 96C38 96 33 87 34 76C35 64 38 58 35 46C31 34 33 22 45 20C58 18 70 24 70 38C70 52 66 62 66 76C66 88 62 96 50 96Z'), ...[[38, 13, 7], [50, 9, 5], [59, 11, 4.6], [66.5, 16, 4.2], [72, 23, 3.8]].map(([a, b, r]) => fzP(circ([a, b], r))), fzR(fzElip(48, 56, 9, 17, -4))],
  rodilla: [fzB(fzCap([66, 38], [60, 110], 18, 15)), fzB(fzCap([-12, 44], [66, 36], 23, 19)), fzR(fzElip(72, 24, 15, 9, 28))],
  seiken: [...[0, 1, 2, 3].map((i) => fzP(`M${12 + i * 19} 34C${12 + i * 19} 24 ${31 + i * 19} 24 ${31 + i * 19} 34L${31 + i * 19} 62C${31 + i * 19} 70 ${12 + i * 19} 70 ${12 + i * 19} 62Z`)), fzP(fzCap([84, 74], [46, 77], 8.5, 7.5)), fzR(fzElip(59.5, 38, 8, 9)), fzR(fzElip(78.5, 38, 8, 9))],
  uraken: [fzB(fzCap([51, 112], [51, 92], 17)), fzP(fzCap([51, 90], [51, 72], 13)), fzP('M30 76C25 62 21 50 21 38C21 27 28 23 35 26C38 19 48 18 52 24C56 19 66 20 68 27C75 25 82 30 81 41C80 53 77 64 72 76C66 81 37 81 30 76Z'), fzL('M36 38L38 56M51 36L51 56M66 39L64 56', 2.4, '#b98b6c'), fzR(fzElip(31, 33, 7.5, 6.5)), fzR(fzElip(45, 28, 7.5, 6.5))],
  tettsui: [...fzPuno, fzRL('M42 80C52 82 66 82 78 80', 9)], canto: [...fzMano, fzP(fzCap([70, 72], [56, 60], 6.5, 5.5)), fzRL('M27 60C26 70 28 80 34 89', 9)], dedos: [...fzMano, fzP(fzCap([72, 72], [80, 50], 6.5, 5.5)), ...[[31, 26], [44, 12], [57, 9], [70, 17]].map(([a, b]) => fzR(circ([a, b], 6)))],
  dorso: [...fzMano, fzP(fzCap([31, 74], [17, 54], 7, 5.8)), ...[[31, 27], [44, 13], [57, 10], [70, 18]].map(([a, b]) => [fzElip(a, b, 3, 4.2), '#f7ddcb', '#b98b6c', 1.6]), fzL('M33 54Q36 50 40 54M45 51Q49 47 53 51M57 51Q61 47 65 52', 2.4, '#b98b6c'), fzR(fzElip(51, 69, 13, 10))],
  palma: [...fzMano, fzP(fzCap([72, 74], [86, 54], 7, 5.8)), fzR(fzElip(51, 70, 15, 13))], talonm: [...fzMano, fzP(fzCap([72, 74], [86, 54], 7, 5.8)), fzR(fzElip(51, 84, 16, 8))],
  codo: [fzB(fzCap([18, -6], [58, 66], 18, 15)), fzB(fzCap([58, 66], [98, 8], 14, 12)), fzR(fzElip(58, 73, 12, 8))],
};
const fzBrazo = [fzB(fzCap([-20, 50], [22, 50], 17, 15)), fzP(fzCap([18, 50], [62, 50], 11.5, 10)), fzP('M58 36C60 31 66 30 72 30L84 30C93 30 97 36 97 43L97 60C97 67 93 71 85 71L70 71C62 71 58 67 58 61Z'), fzP(fzCap([76, 64.5], [91, 64.5], 5.6)), fzP(fzCap([76, 54.5], [92, 54.5], 5.6)), fzP(fzCap([76, 44.5], [92, 44.5], 5.6)), fzP(fzCap([64, 36], [84, 38], 6.4, 6))];
fzZona.antem = [...fzBrazo, fzRL('M26 60L58 59', 9)]; fzZona.antep = [...fzBrazo, fzRL('M26 40L56 41', 9)];
const fzCol = { rojo: '#d3352e' }, fzDibZ = (x, z, cx, cy, r) => { x.save(); x.translate(cx - r * .74, cy - r * .86); x.scale(r * 1.48 / 100, r * 1.48 / 100); x.lineJoin = x.lineCap = 'round'; for (const [d, f, s, w] of fzZona[z]) { const p = new Path2D(d); if (f !== 'none') { x.fillStyle = fzCol[f] || f; x.fill(p); } if (s !== 'none') { x.strokeStyle = fzCol[s] || s; x.lineWidth = w; x.stroke(p); } } x.restore(); };

/* detalle desde arriba: el giro del pie de apoyo o la línea de los hombros */
function fzDibA(x, z, F, f, cx, cy, r) {
  const l = F.l, a = otro(l), S = r * (z === 'pivote' ? 2.9 : 1.85), C = [f.pe[0], f.pe[1], 0], p2 = (q) => [cx + (q[0] - C[0]) * S, cy - (q[1] - C[1]) * S, 0, S], cam = { S, C: [0, 0, 1], pr: p2 }, J = huesos(f);
  if (z === 'pivote') {
    const g1 = F.r.ini.f[a], g2 = f.f[a], c = [g2[0], g2[1], 0]; C[0] = c[0]; C[1] = c[1] - .06; aLienzo(x, [huella([c[0], c[1], 0, g1[3]], cam, 'none', '#a08f86')]); aLienzo(x, [huella([c[0], c[1], 0, g2[3]], cam, '#6c7aa0', TINTA)]);
    const N = 18, P = []; for (let i = 0; i <= N; i++) { const g = lerp(g1[3], g2[3], .1 + .86 * i / N); P.push(p2(mas(c, por(fw(g), .24)))); } fzTrazo(x, P, { w: 3, k: r / 58 }); return;
  }
  x.save(); aLienzo(x, figura(f, { ...cam, C: [0, 0, 1], pr: (q) => [cx + (q[0] - C[0]) * S, cy - (q[1] - C[1]) * S, q[2], S] }, { act: ['b' + l], obi: '#1b1b1f' })); x.restore();
  const h = [J.i.hom, J.d.hom], m = mix(h[0], h[1], .5), v = men(h[1], h[0]), e = [mas(m, por(v, -.95)), mas(m, por(v, .95))]; fzTrazo(x, e.map(p2), { w: 3, k: r / 58, pta: 0 }); fzTrazo(x, [p2(mas([m[0], m[1], 0], [0, .16, 0])), p2(mas([m[0], m[1], 0], [0, .55, 0]))], { w: 3, k: r / 58 });
}

/* pinta las marcas de una fase. o: k = tamaño, alto = margen de arriba */
function fzMarcas(x, cam, f, W, H, u, F, o = {}) {
  if (u <= 0 || !F.m.length) return; const k = o.k || 1, l = F.l, J = huesos(f), pt = (t) => fzPunto(J, f, t, l), pr = (q) => cam.pr(q), Z = { c: [], l: [], r: [], alto: o.alto ?? 28 * k }, ul = (F.ul ??= {});
  const hue = (a, b, r, n = 4) => { for (let i = 0; i <= n; i++) { const q = pr(mix(a, b, i / n)); Z.c.push([q[0], q[1], r * q[3]]); } };
  const act = F.r.s.act || []; for (const s of ['i', 'd']) if (act.includes('b' + s)) for (let i = 0; i < 3; i++) hue(J[s].cod, J[s].man, .07); else if (act.includes('p' + s)) for (let i = 0; i < 3; i++) hue(J[s].rod, mas(J[s].tob, por(J[s].dir, .12)), .07);
  for (const s of ['i', 'd']) { const q = J[s]; hue(q.cad, q.rod, .1); hue(q.rod, q.tob, .085); hue(q.tob, mas(q.tob, por(q.dir, .16)), .06, 2); hue(q.hom, q.cod, .078); hue(q.cod, q.man, .06); } hue(J.pe, J.pecho, .17, 5); hue(J.cab, mas(J.cab, [0, 0, .02]), .14, 5);
  const e = 1 - (1 - u) ** 3, tarde = Math.max(0, Math.min(1, (u - .45) / .4)), rot = (n, t, A, q) => { const s = fzRotulo(x, t, A, Z, W, H, k, tarde, { ult: ul[n], ...q }); if (s) ul[n] = s.id; };
  const usa = (P) => { let a = null; for (const p of P) if (!a || Math.hypot(p[0] - a[0], p[1] - a[1]) > 11 * k) { Z.l.push([p[0], p[1], 7 * k]); a = p; } };
  for (const q of F.m) { // qué ocupa cada trazo
    if (q.q === 'plo' || q.q === 'ver') { const a = q.q === 'plo' ? J.pe : pt(q.a[0]), A = pr(a), B = pr([a[0], a[1], 0]); q.P = [A, B]; usa(Array.from({ length: 16 }, (_, i) => mix(A, B, i / 15))); }
    else if (q.q === 'fle') { const c = sig(l), d = q.a[1].split(',').map(Number), v = q.a[2].split(',').map(Number), a = mas(pt(q.a[0]), [d[0] * c, d[1], d[2]]), A = pr(a), B = pr(mas(a, [v[0] * c, v[1], v[2]])); q.P = [A, B]; usa(Array.from({ length: 9 }, (_, i) => mix(A, B, i / 8))); }
    else if (q.q === 'tra') usa((q.P = q.p.map(pr)));
    else if (q.q === 'lin') { const P = (q.P = q.a[0].split('+').map((t) => pr(pt(t)))); P.slice(1).forEach((b, i) => usa([0, .33, .66, 1].map((v) => mix(P[i], b, v)))); }
    else if (q.q === 'niv') { const a = pr(pt(q.a[0])), an = .62 * cam.S, P = (q.P = [[a[0] - an, a[1]], [a[0] + an, a[1]]].map((p) => [Math.max(4 * k, Math.min(W - 4 * k, p[0])), p[1]])); usa(Array.from({ length: 13 }, (_, i) => mix(P[0], P[1], i / 12))); }
    else if (q.q === 'med') { q.P = q.a.map((t) => pr(pt(t))); usa(Array.from({ length: 7 }, (_, i) => mix(q.P[0], q.P[1], i / 6))); for (let i = 0; i < 4; i++) Z.l.push([...q.P[1], 9 * k]); }
    else if (q.q === 'aro') { const p = pr(pt(q.a[0])); q.P = [p]; Z.l.push([p[0], p[1], 17 * k]); }
  }
  // primero el círculo de detalle: elige la esquina más libre
  const ins = F.m.find((q) => q.q === 'ins'); if (ins) {
    const r = Math.min(62 * k, W * .165, H * .165), L = (x.font = fzFuente(14.5 * k), fzLineas(x, ins.t, 132 * k)), w = Math.max(...L.map((t) => x.measureText(t).width)) + 16 * k, h = (L.length * 18 + 8) * k, al = h - 9 * k, B = [[r + 10 * k, Z.alto + r + 4 * k], [W - r - 10 * k, Z.alto + r + 4 * k], [r + 10 * k, H - r - al - 6 * k], [W - r - 10 * k, H - r - al - 6 * k]], RX = (c) => Math.max(5 * k, Math.min(W - w - 5 * k, c[0] - w / 2)); let me = null;
    B.forEach((c, i) => { let s = (i < 2 ? 4 : 0) - (ul.ins === i ? 20 : 0); for (const q of Z.c) s += Math.max(0, r + q[2] - Math.hypot(q[0] - c[0], q[1] - c[1])) / k; for (const q of Z.l) if (Math.hypot(q[0] - c[0], q[1] - c[1]) < r + 8 * k) s += 14; s += fzCoste(RX(c), c[1] + r - 9 * k, w, h, Z, W, H, k); if (!me || s < me.s) me = { s, c, i }; }); ul.ins = me.i; const [cx, cy] = me.c;
    x.save(); x.globalAlpha = tarde; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fillStyle = '#fff'; x.fill(); x.save(); x.clip(); if (fzZona[ins.a[0]]) fzDibZ(x, ins.a[0], cx, cy, r); else fzDibA(x, ins.a[0], F, f, cx, cy, r); x.restore(); x.beginPath(); x.arc(cx, cy, r, 0, 7); x.lineWidth = 3 * k; x.strokeStyle = FZC.tin; x.stroke(); x.restore();
    Z.c.push([cx, cy, r + 4 * k]); Z.r.push([cx - r, cy - r, 2 * r, 2 * r]); fzRotulo(x, ins.t, [cx, cy + r], Z, W, H, k, tarde, { p: 0, en: { X: RX(me.c), Y: cy + r - 9 * k, id: 0 } });
  }
  F.m.forEach((q, n) => {
    if (q.q === 'plo') { const P = q.P; fzTrazo(x, P, { u: e, w: 3, k, ray: 5 }); rot(n, q.t, P[1], { p: 0 }); }
    else if (q.q === 'ver') { const P = q.P; fzTrazo(x, P, { u: e, w: 3, k, ray: 5 }); rot(n, q.t, P[0]); }
    else if (q.q === 'fle') { const P = q.P; fzTrazo(x, P, { u: e, w: 5, k }); rot(n, q.t, mix(P[0], P[1], .5), { p: 0, sin: 1 }); }
    else if (q.q === 'tra') { const P = q.P; fzTrazo(x, P, { u: e, w: 4.5, k }); rot(n, q.t, P[P.length >> 1], { p: 0 }); }
    else if (q.q === 'lin') { const P = q.P, T = q.t ? q.t.split(',') : []; fzTrazo(x, P, { u: e, w: 3.5, k, pta: 0 }); P.forEach((p, i) => { if (e > i / P.length) fzPunta(x, p, 5, k); }); P.forEach((p, i) => rot(n + '.' + i, T[i], p)); }
    else if (q.q === 'niv') { const P = q.P; fzTrazo(x, [P[0], mix(P[0], P[1], e)], { w: 2.5, k, pta: 0, ray: 7 }); x.font = fzFuente(14.5 * k); const L = fzLineas(x, q.t, 132 * k), w = Math.max(...L.map((l) => x.measureText(l).width)) + 16 * k, h = (L.length * 18 + 8) * k, y0 = P[0][1], C = []; [[P[0][0] - w * .55, 5 * k], [P[1][0] - w * .45, W - w - 5 * k]].forEach((x2, i) => [0, -1, 1].forEach((v) => x2.forEach((x1, j) => { const X = Math.max(5 * k, Math.min(W - w - 5 * k, x1)), Y = y0 - h / 2 + v * (h / 2 + 5 * k), id = i * 6 + j * 3 + v + 1; C.push({ X, Y, id, c: fzCoste(X, Y, w, h, { ...Z, l: [] }, W, H, k) + (v ? 5 : 0) + j * 3 - (ul[n] === id ? 8 : 0) }); }))); const s = C.reduce((a, b) => (b.c < a.c ? b : a)); rot(n, q.t, [s.X + w / 2, Math.max(s.Y, Math.min(s.Y + h, y0))], { p: 0, en: s }); }
    else if (q.q === 'med') { const P = q.P; fzTrazo(x, P, { u: e, w: 3, k, ini: 1 }); rot(n, q.t, mix(P[0], P[1], .5), { p: 0 }); }
    else if (q.q === 'aro') { const p = q.P[0]; x.globalAlpha = e; x.lineWidth = 6 * k; x.strokeStyle = FZC.luz; x.beginPath(); x.arc(p[0], p[1], 13 * k * (1.6 - .6 * e), 0, 7); x.stroke(); x.lineWidth = 3 * k; x.strokeStyle = FZC.tin; x.stroke(); x.globalAlpha = 1; rot(n, q.t, p, { p: 0, r: 13 * k }); }
    else if (q.q === 'coy' || q.q === 'cox') { const y = q.q === 'coy', [a, b] = q.a.map((t) => { const v = pt(t); return [v[0], v[1], 0]; }), s = sig(l), z = y ? Math.max(a[0] * s, b[0] * s) * s + .13 * s : Math.min(a[1], b[1]) - .13, A = y ? [z, a[1], 0] : [a[0], z, 0], B = y ? [z, b[1], 0] : [b[0], z, 0]; for (const [c, d] of [[a, A], [b, B]]) fzTrazo(x, [pr(c), pr(d)], { u: e, w: 1.5, k, pta: 0, ray: 3 }); fzTrazo(x, [pr(A), pr(B)], { u: e, w: 3.5, k, ini: 1 }); usa(Array.from({ length: 13 }, (_, i) => pr(mix(A, B, i / 12)))); rot(n, q.t, pr(mix(A, B, .5)), { p: 0, sin: 1 }); }
    else if (q.q === 'ang') { const s = q.a[0].split('.')[1], c = f.f[s === 'o' ? otro(l) : l], o3 = [c[0], c[1], 0], P = []; for (let i = 0; i <= 12; i++) P.push(pr(mas(o3, por(fw(c[3] * i / 12), .29)))); fzTrazo(x, [pr(o3), P[0]], { u: e, w: 2, k, pta: 0, ray: 4 }); fzTrazo(x, P, { u: e, w: 3.5, k }); usa(P); rot(n, q.t, P[6], { p: 0, sin: 1 }); }
  });
}

/* ---------- pantalla ---------- */
const fzTxt = (F) => F.n + '. ' + F.t;
function fzHtml(id) {
  vk ??= { vel: 0 }; if (vk.fid !== id) Object.assign(vk, { fid: id, f: 0, l: 'd', lee: 0 }); // cada técnica empieza por su primera fase
  const F = fzDe(id, vk.l), n = F.length, i = vk.f || 0, o = id[0] === 'G' ? 'Otra pierna' : id[0] === 'T' ? 'Otro brazo' : 'Otro pie';
  return `<div class="jug fz"><canvas id="cv" role="img" aria-label="Figura de karate que explica la técnica por fases"></canvas><div class="fb" role="group" aria-label="Fases">${F.map((f, j) => `<button data-a="fVe" data-x="${j}" aria-label="Fase ${j + 1}: ${f.n}"${j === i ? ' aria-current="step"' : ''}></button>`).join('')}</div></div>
    <div class="fa" id="fa" aria-live="polite">${F.map((f, j) => `<div${j === i ? ' class="si"' : ''}><h2><b>${j + 1}</b>${f.n}</h2><p>${f.t}</p></div>`).join('')}</div>
    <div class="mando">${btn('fAnt', 'Anterior')}${btn('fSeg', 'Ver seguido', '', '', 'id="fseg"')}${btn('fSig', 'Siguiente', 'p', '', 'id="fsig"')}</div>
    <div class="f">${parejo(id.slice(2)) || (id[0] === 'T' && SINLADO.has(id.slice(2))) ? '' : btn('fLado', o, 'g')}${btn('fOye', 'Escuchar', 'g')}${btn('fVel', 'Despacio', 'g', '', `aria-pressed="${!!vk.vel}"`)}</div>`;
}
function fzMonta(id) {
  const F = fzDe(id, vk.l || 'd'), R = F.map((f) => f.r), n = F.length - 1; R.ini = R[0].ini;
  const fan = (E) => (E.i >= 0 && F[E.i].m.some((q) => q.q === 'fan') ? .1 : 1);
  const E = jugada = escena($('#cv'), R, { vista: 'fase', i: -1, desde: 0, cam: (i) => F[Math.max(0, i)].c, lee: (i) => 1.6 + F[i].t.length * .052, letras: (E) => fan(E) < 1, alfa: fan, flecha: (E) => id[0] !== 'P' || E.i === n,
    encima: (x, cam, f, W, H, E) => E.i >= 0 && fzMarcas(x, cam, f, W, H, E.mk, F[E.i]),
    cambia: (E) => { if (E.i < 0) return; vk.f = E.i; $$('#fa>div').forEach((d, j) => d.classList.toggle('si', j === E.i)); $$('.fb button').forEach((b, j) => { b.classList.toggle('ya', j <= E.i); if (j === E.i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); }); const s = $('#fseg'); if (s) s.textContent = E.seguido ? 'Parar' : 'Ver seguido'; const g = $('#fsig'); if (g) g.textContent = E.i === n ? 'Repetir' : 'Siguiente'; if (S.cfg.guia && vk.lee) dice(fzTxt(F[E.i]), 'es', 1); },
    acaba: () => { const s = $('#fseg'); if (s) s.textContent = 'Ver seguido'; } });
  E.vel = vk.vel ? .42 : 1; E.F = F; E.ve(vk.f || 0, 1); return E;
}
