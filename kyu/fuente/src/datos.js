/* ================= CONTENIDO: lo que debe revisar un sensei ================= */

/* Técnicas de brazo: [nombre, qué es, cómo se hace, en qué fijarse, error típico, para qué sirve, otro nombre] */
const TXT = {
  yoi: ['Yoi', 'posición de preparado', 'Puños delante de los muslos y brazos sueltos.', 'Hombros abajo y mirada al frente.', 'Llegar con tensión: respira antes de empezar.', 'Avisa de que puedes empezar.'],
  rei: ['Rei', 'saludo', 'Manos abiertas junto a los muslos e inclinación corta desde la cadera.', 'La espalda baja recta.', 'Doblar solo el cuello.', 'Muestra respeto y te centra.'],
  kamae: ['Kamae', 'guardia', 'Una mano delante a la altura del hombro y la otra protege el plexo.', 'Codos cerca del cuerpo.', 'Bajar las manos.', 'Te cubre mientras te mueves.'],
  zuki: ['Chudan zuki', 'puñetazo directo a la altura del plexo', 'El puño sale de la cadera con la palma arriba y gira al llegar. La otra mano vuelve a la cadera en el mismo instante.', 'El codo roza el costado y los dos hombros quedan a la misma altura.', 'Adelantar el hombro o abrir el codo.', 'Golpe directo al plexo.'],
  zukij: ['Jodan zuki', 'puñetazo directo a la cara', 'Igual que el de altura media, pero el puño acaba delante de tu propia boca.', 'El hombro no sube con el puño.', 'Echar la cabeza hacia delante.', 'Golpe directo a la cara.'],
  zukig: ['Gedan zuki', 'puñetazo directo hacia abajo', 'El puño baja hacia el bajo vientre con el codo casi estirado.', 'Espalda recta: baja el puño, no el tronco.', 'Inclinarte para llegar.', 'Golpe bajo.'],
  ura: ['Ura-zuki', 'puñetazo corto con la palma hacia arriba', 'El puño avanza sin girar y para con el codo doblado.', 'El codo queda a un puño de las costillas.', 'Estirar el brazo del todo.', 'Golpe a corta distancia.'],
  kagi: ['Kagi-zuki', 'puñetazo en gancho', 'El puño cruza por delante del pecho y acaba al otro lado con el codo en ángulo recto.', 'Antebrazo horizontal, a un palmo del cuerpo.', 'Dejar caer el codo.', 'Golpe lateral corto con quien está a tu lado.'],
  age: ['Age-uke', 'defensa alta', 'El antebrazo sube por delante de la cara, gira y para un puño por encima y por delante de la frente.', 'Ves por debajo del antebrazo y el codo queda algo más bajo que la muñeca.', 'Pegar el brazo a la cabeza.', 'Desvía hacia arriba un golpe a la cara.'],
  yokou: ['Yoko-uke', 'defensa media de dentro afuera', 'El puño sale de debajo de la axila contraria y el antebrazo barre hacia fuera con el codo como bisagra.', 'Puño a la altura del hombro y codo a un puño de las costillas.', 'Pasarte de la línea de tu hombro.', 'Aparta un puño que viene al pecho.', 'uchi-uke en algunos dojos'],
  uchiu: ['Yoko-uchi-uke', 'defensa media de fuera adentro', 'El puño baja desde junto a la oreja y el antebrazo cruza hasta el centro del cuerpo.', 'El codo acaba delante, cerca de las costillas.', 'Mover solo el brazo: la cadera gira con él.', 'Corta un puño al pecho desde fuera.', 'yoko-uchi, y soto-uke en algunos dojos'],
  gedan: ['Gedan-barai', 'defensa que barre abajo', 'El puño sale del hombro contrario y barre en diagonal hasta quedar encima de la rodilla adelantada.', 'Un puño y medio entre tu mano y la rodilla.', 'Echar el cuerpo sobre la pierna.', 'Aparta una patada o un golpe bajo.'],
  shuto: ['Shuto-uke', 'defensa con el canto de la mano', 'La mano abierta sale de junto a la oreja contraria y corta hacia delante. La otra queda delante del plexo con la palma arriba.', 'Dedos juntos a la altura del hombro y codo a un puño de las costillas.', 'Doblar la muñeca.', 'Corta un puño y te deja la mano lista para agarrar.'],
  shutob: ['Gedan shuto-barai', 'barrido bajo con el canto de la mano', 'La mano abierta sale del hombro contrario y barre hasta la rodilla. La otra protege el plexo con la palma arriba.', 'El tronco sigue recto aunque estés muy abajo.', 'Inclinarte hacia la mano.', 'Aparta una patada baja.'],
  otoshi: ['Uchi-otoshi', 'martillo hacia abajo', 'El puño sube junto a la oreja y cae como un martillo hasta la altura del plexo.', 'Golpeas con la parte blanda del puño y el codo queda doblado.', 'Dejar caer solo el brazo: la cadera gira a la vez.', 'Golpea el antebrazo de quien te ataca y se lo baja.', 'tettsui'],
  yokot: ['Yoko-tettsui', 'golpe de martillo hacia el lado', 'El puño sale del hombro contrario y se abre hacia fuera casi hasta estirar el brazo.', 'Puño a la altura del hombro. Las escápulas se juntan al llegar.', 'Subir el hombro.', 'Golpe a quien está a tu lado.', 'kentsui'],
  tetj: ['Yoko-tettsui', 'martillo hacia delante con la cadera girada', 'Gira la cadera y abre el puño hacia delante, a la altura del hombro.', 'El brazo llega con el giro, no después.', 'Separar el golpe de la cadera.', 'Aparta y golpea en un solo gesto.', 'kentsui'],
  uraken: ['Tate-uraken', 'golpe con el dorso del puño', 'El puño sube por el centro y cae hacia delante con el dorso, como un látigo.', 'El codo apunta abajo y no se estira del todo.', 'Empujar en vez de latigar.', 'Golpe rápido a la cara.'],
  urakens: ['Tate-uraken', 'golpe con el dorso del puño y apoyo bajo el codo', 'El puño sube por el centro y golpea al frente. El otro antebrazo queda horizontal bajo el codo.', 'Los dos brazos llegan a la vez.', 'Levantar los hombros.', 'Golpe a la cara con el brazo asegurado.'],
  urakenj: ['Jodan uraken-uchi', 'golpe con el dorso del puño a la cara', 'El puño se recoge junto a la oreja y cae al frente mientras el otro queda bajo el codo.', 'Mira a la altura de tus ojos.', 'Bajar la barbilla.', 'Remate a la cara.'],
  tettsuiy: ['Tettsui-uchi lateral', 'martillo hacia el lado', 'Abre el puño hacia el lado con el codo un poco doblado, sin mover la otra mano.', 'Solo se mueven la cadera y ese brazo.', 'Levantar el talón de apoyo.', 'Aparta y golpea a quien viene de lado.'],
  sotoy: ['Soto-uke lateral', 'defensa que cruza hacia el otro lado', 'El mismo brazo cruza por delante hasta el lado contrario con el codo doblado.', 'El tronco gira y las piernas no se mueven.', 'Perder la postura de piernas.', 'Defiende el otro lado sin cambiar de brazo.'],
  nukite: ['Shihon-nukite', 'punta de los dedos', 'Una mano presiona hacia abajo y la otra entra recta por encima con los dedos juntos y el pulgar arriba.', 'La mano que presiona queda debajo del codo.', 'Dejar los dedos flojos: hazlo sin contacto.', 'Presionas el brazo contrario y entras al plexo.'],
  soete: ['Morote-uke', 'yoko-uke con apoyo', 'Haces yoko-uke y el otro puño acompaña hasta quedar junto al codo con la palma arriba.', 'El puño de apoyo mira al codo, sin tocarlo.', 'Llegar primero con un brazo y luego con el otro.', 'Defensa media reforzada.', 'soete-uke'],
  soetey: ['Sasae-uke', 'yoko-uke con la palma en el antebrazo', 'El puño sube al centro y la mano contraria apoya la palma en el antebrazo.', 'Los dos brazos empujan juntos.', 'Encoger los hombros.', 'Entra dentro del ataque y lo abre.'],
  jujig: ['Gedan juji-uke', 'cruce abajo', 'Los dos puños salen de la cadera y se cruzan por las muñecas a la altura del bajo vientre.', 'Brazos casi estirados y espalda recta.', 'Mirar al suelo.', 'Para una patada antes de que suba.', 'kosa-uke'],
  jujij: ['Jodan juji-uke', 'cruce arriba con las manos abiertas', 'Las muñecas siguen cruzadas y suben por delante de la cara hasta la frente.', 'Ves por el hueco que dejan los brazos.', 'Separar las muñecas al subir.', 'Atrapa un golpe que baja a la cabeza.'],
  jujic: ['Jodan juji-uke', 'cruce arriba con los puños', 'Los puños suben cruzados por delante de la cara.', 'Codos algo doblados.', 'Echar la cabeza atrás.', 'Para un golpe que baja.', 'kosa-uke'],
  ryowan: ['Yoko-uke doble', 'una defensa al pecho y otra sobre la frente a la vez', 'El brazo de delante hace yoko-uke y el de atrás sube hasta la frente. Los dos a la vez.', 'El puño de atrás queda junto a la sien con la palma hacia fuera.', 'Levantar el codo de atrás.', 'Aparta un golpe y te cubre la cabeza.'],
  nagate: ['Tettsui con nagashi-uke', 'martillo mientras la otra mano se recoge en el hombro', 'El brazo de atrás golpea con el martillo a la altura del plexo y el de delante vuelve al hombro contrario.', 'Las dos manos se cruzan: una va y otra vuelve.', 'Hacer dos tiempos.', 'Arrastras el brazo contrario y golpeas.'],
  haiwan: ['Haishu-uke doble', 'dos defensas con las manos abiertas, una delante y otra sobre la frente', 'La mano de delante sube abierta a la altura de la cara y la de atrás cubre la frente. Es lento, con respiración.', 'Las dos manos llegan al final a la vez.', 'Correr: aquí se respira.', 'Apartas un golpe alto y te cubres.'],
  hasami: ['Hasami-uke', 'yoko-uke y gedan-barai a la vez', 'Un brazo sube a yoko-uke y el otro baja a gedan-barai. Se cruzan por delante del pecho.', 'Los dos paran en el mismo instante.', 'Mover el cuerpo de lado a lado.', 'Defiende arriba y abajo a la vez, o suelta un agarre.', 'kosa-uke'],
  koshi: ['Koshi-gamae', 'los dos puños en la cadera', 'Un puño se apoya en la cadera y el otro queda encima.', 'Mira ya hacia donde vas a salir.', 'Girar los hombros con las manos.', 'Recoge y prepara lo que viene.', 'morote-hikite'],
  morohiki: ['Morote-hikite', 'los dos puños a sus caderas', 'Recoge los dos puños a la vez, cada uno a su cadera.', 'Codos hacia atrás.', 'Abrir los codos.', 'Prepara la entrada.'],
  mizu: ['Mizu-nagare', 'antebrazo delante del plexo', 'Un puño va a la cadera y el otro antebrazo se queda horizontal delante del plexo, un poco inclinado. Es lento.', 'El puño queda algo más bajo que el codo.', 'Levantar el codo.', 'Controla el brazo de quien has golpeado.', 'kagi-zuki en algunos dojos'],
  manos: ['Puños en las caderas', 'codos abiertos a los lados', 'Pega los nudillos a las caderas y abre los codos. Es lento.', 'Hombros abajo y talones juntos.', 'Echar los codos hacia atrás.', 'Los codos serán tu defensa en el paso siguiente.'],
  hijiu: ['Hiji-uke', 'defensa con el codo', 'El puño sigue en la cadera y el giro del tronco lleva el codo hacia delante.', 'La rodilla adelantada sigue abierta.', 'Mover el codo sin girar la cadera.', 'Desvía un puño con el codo.', 'empi-uke'],
  ushiro: ['Ushiro-zuki', 'puño por encima del hombro y codo hacia atrás', 'Un puño pasa por encima del hombro contrario y el otro codo golpea hacia atrás.', 'El puño queda junto a tu oreja.', 'Girar la cabeza hacia el puño.', 'Te suelta de quien te agarra por detrás.'],
  agesh: ['Age-shuto-uke y shuto-uchi', 'una mano cubre la frente y la otra golpea', 'Primero una mano barre abajo. Después sube a cubrir la frente mientras el canto de la otra golpea a la altura del cuello.', 'La cadera gira del todo con el golpe.', 'Quedarte de perfil.', 'Cubres la cabeza y golpeas al cuello.'],
  hiji: ['Mae-hiji-ate', 'codo al frente contra tu palma', 'La mano de delante se abre como si agarrara y el codo contrario va a chocar con ella.', 'El puño queda junto al pecho con la palma hacia abajo.', 'Subir el hombro.', 'Tiras de alguien hacia ti y golpeas con el codo.', 'empi-uchi'],
  kakiwake: ['Kakiwake-uke', 'los dos antebrazos separan', 'Los puños se cruzan delante del pecho y se abren hasta la anchura de los hombros.', 'Codos bajos y cerca de las costillas.', 'Abrir más allá de los hombros.', 'Abre los brazos de quien quiere agarrarte de la solapa.'],
  agarra: ['Agarre alto', 'las dos manos suben a la cabeza', 'Las manos suben abiertas y agarran a la altura de la cabeza.', 'Mira entre las manos.', 'Levantar los hombros.', 'Sujetas la cabeza para el rodillazo.'],
  osaem: ['Osae-uke', 'las manos giran y presionan hacia abajo', 'Las muñecas siguen juntas, giran y bajan hacia el pecho.', 'La mano de arriba manda.', 'Soltar el contacto.', 'Atrapas el brazo y lo bajas.'],
  haishu: ['Haishu-uke', 'defensa con el dorso de la mano', 'La mano se abre hacia fuera hasta quedar casi estirada delante del hombro.', 'La palma queda de lado y los dedos juntos.', 'Doblar la muñeca.', 'Aparta un puño y lo agarra.'],
  tsukiage: ['Tsuki-age', 'puño hacia arriba mirando atrás', 'El puño sube recto por encima de la cabeza y el otro lo acompaña hasta el codo.', 'Miras hacia donde vas a saltar.', 'Arquear la espalda.', 'Golpe a la barbilla.'],
  manji: ['Manji-uke', 'gedan-barai delante y brazo alto detrás', 'Un brazo barre abajo hacia donde miras y el otro sube por detrás, con el codo a la altura del hombro.', 'El peso está en la pierna de atrás.', 'Bajar el brazo de atrás.', 'Desequilibra tirando con un brazo y empujando con el otro.'],
  uchiut: ['Jodan uchi-tettsui', 'martillo de fuera adentro a la cara', 'El puño se abre hacia fuera y vuelve hasta el centro a la altura de la cara.', 'La cadera gira con cada paso.', 'Subir la postura al avanzar.', 'Golpe a la sien.', 'otoshi-uke en algunos dojos'],
  sukuib: ['Sukui-uke', 'recogida con la palma', 'La mano abierta pasa por abajo y termina con la palma hacia arriba.', 'El codo queda cerca de la cadera.', 'Agacharte para recoger.', 'Recoge una pierna o un brazo bajo.', 'teisho-uke en algunos dojos'],
  sukui: ['Sukui-uke', 'recogida baja', 'El brazo dibuja un arco por abajo, por delante de la rodilla.', 'Baja con las piernas y no con la espalda.', 'Inclinar el tronco.', 'Recoge una patada.'],
  sukuia: ['Sukui-dome', 'el brazo que ha recogido sube', 'Junta el pie y sube el puño a la altura de la cabeza.', 'El movimiento sigue sin parar desde abajo.', 'Cortar el arco en dos.', 'Levanta la pierna recogida.'],
  sukuio: ['Sukui-otoshi-uke', 'recogida y descarga', 'El brazo sube, recoge y baja por dentro de la rodilla adelantada con el tronco girado.', 'El puño acaba con la palma hacia arriba.', 'Doblar la espalda.', 'Atrapa una pierna y la lleva al suelo.'],
  kakete: ['Kakete-uke', 'defensa que engancha', 'La mano de delante dibuja un círculo y engancha hacia fuera. La otra sigue debajo con la palma arriba.', 'La muñeca se dobla como un gancho.', 'Ir demasiado deprisa.', 'Defiendes, enganchas y controlas la muñeca.'],
  shotei: ['Shotei-uchi', 'golpe con la base de la palma', 'La palma sale recta con los dedos hacia atrás.', 'Golpea la base de la mano y no los dedos.', 'Estirar los dedos hacia delante.', 'Empuja o golpea sin hacerte daño en los nudillos.', 'teisho'],
  wa: ['Wa-uke', 'los dos brazos suben en círculo', 'Los puños suben por el centro y se abren por encima de la frente.', 'Respira mientras suben.', 'Encoger el cuello.', 'Abre un agarre a dos manos.'],
  hasamit: ['Hasami-uchi', 'los dos martillos golpean hacia dentro', 'Los brazos bajan en círculo y los puños se cierran a la altura de las costillas.', 'Los dos llegan a la vez.', 'Golpear por encima del pecho.', 'Golpe doble a los costados.'],
  yokoz: ['Yoko-zuki', 'puñetazo hacia el lado', 'Deslizas el pie y el puño sale hacia el lado del pie de delante.', 'Hombro, codo y puño quedan en línea.', 'Girar el tronco hacia el puño.', 'Golpe directo de perfil.'],
  yokom: ['Morote yoko-zuki', 'los dos puños hacia el mismo lado', 'Un puño va recto al lado y el otro cruza por delante del pecho.', 'Los dos a la altura de los hombros.', 'Mover la cadera.', 'Golpe doble hacia el lado.'],
  kagig: ['Gedan-barai con kagi-zuki', 'un brazo barre y el otro cruza', 'Un brazo barre abajo y el otro puño queda junto al codo.', 'El tronco sigue recto en shiko-dachi.', 'Inclinarte hacia el barrido.', 'Barre una pierna y golpea cerca.'],
  yama: ['Awase-zuki', 'puño alto y puño bajo a la vez', 'Los dos puños salen de la cadera: uno a la cara y otro al plexo.', 'Los nudillos quedan en la misma vertical.', 'Echar la cara hacia delante.', 'Golpe doble mientras apartas.', 'yama-zuki'],
  soeteg: ['Soete gedan-barai', 'gedan-barai con el otro puño en el bíceps', 'Un brazo barre abajo y el otro puño queda junto al bíceps. En el siguiente se cambian.', 'La cadera marca el ritmo.', 'Subir y bajar el cuerpo.', 'Tres barridos seguidos para soltarte.'],
  alas: ['Morote yoko-tettsui', 'los dos brazos se abren a los lados', 'Desde el cruce, los brazos se abren hasta la altura de los hombros.', 'Los puños quedan delante de tu línea, no detrás.', 'Arquear la espalda.', 'Abre un agarre a dos manos.'],
  yokozu: ['Yoko-uke y gyaku-zuki juntos,', 'defiendes y golpeas en el mismo tiempo', 'Un brazo hace yoko-uke mientras el otro golpea al plexo.', 'Un solo golpe de cadera para los dos.', 'Hacer dos tiempos.', 'Contraataque en el mismo instante: es hangeki, uno de los cinco principios.'],
  nukig: ['Nagashi-uke y shotei bajo', 'una mano recoge arriba y la otra entra abajo', 'Una mano pasa junto a la oreja y la otra baja abierta hacia delante.', 'Pies juntos y rodillas algo dobladas.', 'Agachar la cabeza.', 'Desvías arriba y agarras abajo.'],
  chudan: ['Manos delante del pecho', 'puño envuelto en la otra mano', 'El puño derecho queda dentro de la mano izquierda, delante del pecho.', 'Codos bajos y espalda larga.', 'Separar los codos.', 'Es el saludo propio de este kata.'],
  bassai: ['Manos delante del vientre', 'puño derecho cubierto por la mano izquierda', 'Junta los pies y cubre el puño derecho con la mano izquierda, brazos algo estirados.', 'Respira y mira al frente.', 'Tensar los hombros.', 'Es la preparación de este kata.'],
  naify: ['Manos cruzadas abajo', 'una palma sobre la otra', 'Las manos abiertas quedan una sobre otra delante del bajo vientre.', 'Hombros sueltos.', 'Mirar al suelo.', 'Es la preparación de este kata.'],
  oi: ['Oi-zuki', 'puñetazo directo con el brazo de la pierna que avanza', 'Das un paso y el puño del mismo lado sale de la cadera, recto, y gira al llegar.', 'Pie, puño e hikite terminan en el mismo instante.', 'Golpear antes de que apoye el pie.', 'Entrar con todo el peso del paso.', 'jun-zuki'],
  gyaku: ['Gyaku-zuki', 'puñetazo directo con el brazo contrario a la pierna adelantada', 'La cadera gira al frente y el puño de atrás sale recto desde el costado.', 'El talón de atrás empuja contra el suelo.', 'Dejar la cadera de lado o levantar el talón.', 'Es el contraataque más usado después de una defensa.'],
  kizami: ['Kizami-zuki', 'puñetazo corto con el puño de delante', 'Desde la guardia, el puño de delante sale recto a la cara sin dar un paso.', 'El cuerpo se pone algo de lado para llegar más lejos.', 'Bajar la otra mano.', 'Marca la distancia y abre camino al gyaku-zuki.'],
  tate: ['Tate-zuki', 'puñetazo con el puño vertical', 'El puño sale recto y para a medio giro, con el pulgar hacia arriba.', 'El codo queda bajo y un poco doblado.', 'Doblar la muñeca hacia arriba o hacia abajo.', 'Golpe a media distancia, entre el ura-zuki y el oi-zuki.', 'tate-ken-zuki'],
  furi: ['Furi-zuki', 'puñetazo en arco a la sien', 'El puño sale por fuera, dibuja un arco y gira la muñeca al final.', 'El codo acompaña al puño a la misma altura.', 'Abrir tanto el brazo que se vea venir.', 'Rodea la guardia y llega a la sien.'],
  agez: ['Age-zuki', 'puñetazo que sube', 'El puño sale de la cadera y sube en curva hasta la barbilla.', 'La cadera empuja hacia delante y hacia arriba.', 'Echar la espalda hacia atrás.', 'Golpe a la barbilla cuando estás cerca.'],
  morote: ['Morote-zuki', 'los dos puños a la vez, a la misma altura', 'Los dos puños salen juntos de las caderas y llegan al plexo.', 'Hombros de frente y a la misma altura.', 'Echar el cuerpo hacia delante.', 'Golpe doble al tronco.'],
  haito: ['Haito-uchi', 'golpe con el canto interior de la mano, el lado del pulgar', 'La mano abierta sale por fuera y entra en arco, con el pulgar metido bajo la palma.', 'Golpeas con la base del índice.', 'Dejar el pulgar fuera: te lo puedes lesionar.', 'Golpe a la sien o al cuello.'],
  haishuu: ['Haishu-uchi', 'golpe con el dorso de la mano abierta', 'La mano sale del hombro contrario y se abre como un látigo desde el codo.', 'Dedos juntos y muñeca recta.', 'Golpear con los dedos en vez de con el dorso.', 'Golpe rápido a la cara o a las costillas.'],
  hijiy: ['Yoko-hiji-ate', 'codazo hacia el lado', 'El puño cruza delante del pecho y el codo sale hacia el lado.', 'El puño queda pegado al pecho, con la palma hacia abajo.', 'Subir el hombro.', 'Golpe a quien está a tu lado, muy cerca.', 'yoko-empi'],
  hijit: ['Tate-hiji-ate', 'codazo que sube', 'El puño sube junto a la oreja y el codo se levanta por delante.', 'La cadera sube con el codo.', 'Arquear la espalda.', 'Golpe a la barbilla o al plexo a corta distancia.', 'age-empi o age-hiji-ate'],
  hijib: ['Ushiro-hiji-ate', 'codazo hacia atrás', 'Desde el brazo estirado, el codo vuelve atrás pegado al costado.', 'Mira por encima del hombro antes de golpear.', 'Abrir el codo hacia fuera.', 'Golpe a quien te agarra por la espalda.', 'ushiro-empi'],
  hijio: ['Otoshi-hiji-ate', 'codazo hacia abajo', 'El brazo sube y el codo cae en vertical mientras bajas la cadera.', 'Baja con las piernas y con la espalda recta.', 'Doblarte hacia delante.', 'Golpe a alguien que está inclinado delante de ti.', 'otoshi-empi'],
  mawau: ['Mawashi-uke', 'defensa circular con las dos manos', 'Las manos abiertas dibujan un círculo delante del cuerpo y acaban empujando, una arriba y otra abajo.', 'Los codos no se separan del cuerpo.', 'Hacer dos círculos sueltos en vez de uno solo.', 'Desvía, controla el brazo y empuja.'],
  shoteiu: ['Shotei-uke', 'defensa con la base de la palma', 'La palma va de fuera adentro y aparta el golpe con la base de la mano.', 'Los dedos quedan hacia arriba y el codo, abajo.', 'Dar un manotazo que se pasa del centro.', 'Aparta un puño al pecho y te deja la mano abierta.', 'teisho-uke'],
  koken: ['Koken-uke', 'defensa con el dorso de la muñeca doblada', 'La mano sube por el centro con la muñeca doblada y los dedos hacia abajo.', 'Tocas con la parte alta de la muñeca.', 'Subir el hombro con la mano.', 'Desvía hacia arriba un golpe a la cara.'],
  shutou: ['Shuto-uchi', 'golpe con el canto de la mano', 'La mano se abre junto a la oreja y golpea al cuello con el canto y la palma arriba.', 'La cadera gira antes que el brazo.', 'Doblar la muñeca.', 'Golpe al cuello.'],
  osae: ['Osae-uke', 'defensa que presiona', 'La palma baja y presiona el brazo contrario delante del plexo.', 'Codo doblado y antebrazo horizontal.', 'Empujar hacia delante.', 'Baja un puño y te deja entrar.'],
  nagashi: ['Nagashi-uke', 'defensa que deja pasar', 'La palma acompaña el golpe hasta pasar junto a tu oreja.', 'Acompañas, no chocas.', 'Apartar la cabeza.', 'Desvía un golpe a la cara con muy poca fuerza.'],
};
const REFS = { 'G:yoko': ['https://www.instagram.com/reel/Dg3Zb2PPlbm/', 'Vídeo por fases del dojo Pinando Ryu, en francés'] }; // vídeos de otros: solo enlazados
const SINLADO = new Set(['yoi', 'rei', 'jujig', 'jujij', 'jujic', 'manos', 'kakiwake', 'agarra', 'osaem', 'wa', 'hasamit', 'alas', 'morohiki', 'chudan', 'bassai', 'naify', 'kamae', 'morote']);

/* Posturas: [nombre, dónde van los pies, peso y rodillas, en qué fijarse, error típico] */
const DTXT = {
  heisoku: ['Heisoku-dachi', 'Pies juntos y paralelos.', 'Peso repartido y rodillas sueltas.', 'Talones y puntas se tocan.', 'Bloquear las rodillas.'],
  musubi: ['Musubi-dachi', 'Talones juntos y puntas abiertas.', 'Peso repartido.', 'Es la postura del saludo.', 'Abrir demasiado las puntas.'],
  heiko: ['Heiko-dachi', 'Pies paralelos, a la anchura de los hombros.', 'Peso repartido y rodillas sueltas.', 'Los bordes de fuera de los pies quedan paralelos.', 'Girar las puntas hacia fuera.'],
  moto: ['Moto-dachi', 'Un paso natural y corto, con los pies separados a la anchura de la cadera.', 'Rodillas un poco dobladas y peso casi repartido.', 'Entre el talón de delante y la punta de atrás cabe un pie.', 'Alargarla hasta convertirla en zenkutsu-dachi.'],
  zenkutsu: ['Zenkutsu-dachi', 'Paso largo, con los pies a la anchura de la cadera.', 'Rodilla de delante sobre el pie y pierna de atrás estirada. Más peso delante.', 'Si miras abajo, la rodilla te tapa los dedos del pie.', 'Levantar el talón de atrás.'],
  shiko: ['Shiko-dachi', 'Pies muy abiertos y puntas a 45 grados.', 'Baja la cadera con la espalda recta. Peso en el centro.', 'Las rodillas miran hacia los dedos de los pies.', 'Dejar caer las rodillas hacia dentro.'],
  neko: ['Neko-ashi-dachi', 'El pie de atrás aguanta casi todo el peso y el de delante apoya solo la punta.', 'Rodilla de atrás doblada y talón de delante levantado.', 'Puedes levantar el pie de delante sin caerte.', 'Repartir el peso entre los dos pies.'],
  kosa: ['Kosa-dachi', 'El pie de delante apoya entero y el otro queda cruzado detrás, con el talón levantado.', 'Rodillas dobladas. El peso va delante.', 'La rodilla de atrás encaja en el hueco de la de delante.', 'Dejar las rodillas separadas.'],
  kokutsu: ['Kokutsu-dachi', 'Como zenkutsu-dachi al revés: la pierna de atrás se dobla y la de delante se alarga.', 'El peso va atrás.', 'La rodilla de atrás mira hacia su pie.', 'Inclinarte hacia atrás.'],
  renoji: ['Renoji-dachi', 'Pies en forma de L, casi de pie.', 'Peso algo más atrás.', 'El talón de delante apunta al de atrás.', 'Separarlos demasiado.'],
  sanchin: ['Sanchin-dachi', 'Pies a la anchura de los hombros, algo metidos hacia dentro, y el de delante medio paso adelantado.', 'Rodillas dobladas y peso repartido.', 'La punta de atrás queda a la altura del talón de delante.', 'Sacar los glúteos.'],
  naif: ['Naifanchin-dachi', 'Pies separados algo más que los hombros, con las puntas un poco hacia dentro.', 'Rodillas dobladas y peso en el centro.', 'La cabeza no sube cuando te mueves de lado.', 'Abrir las puntas.'],
  hachiji: ['Soto-hachiji-dachi', 'Talones a la anchura de los hombros y puntas hacia fuera, como el carácter 八.', 'Peso repartido y rodillas sueltas.', 'Es una postura natural, de espera.', 'Bloquear las rodillas.'],
  uchihachi: ['Uchi-hachiji-dachi', 'Pies algo más anchos que los hombros, con las puntas hacia dentro.', 'Rodillas un poco dobladas y peso repartido.', 'Los bordes de fuera de los pies agarran el suelo.', 'Juntar las rodillas.'],
  teiji: ['Teiji-dachi', 'Pies en forma de T: el de delante apunta al centro del de atrás.', 'Peso casi repartido, algo más atrás.', 'Se parece a renoji-dachi, pero allí se alinean los talones.', 'Separarlos demasiado.'],
  sagi: ['Sagi-ashi-dachi', 'De pie sobre una pierna, con el otro pie recogido junto a la rodilla de apoyo.', 'Todo el peso en la pierna de apoyo, un poco doblada.', 'Mira a un punto fijo para no perder el equilibrio.', 'Estirar del todo la rodilla de apoyo.'],
  cruce: ['Kosa-dachi lateral', 'Un pie cruza por delante del otro.', 'Rodillas dobladas, sin subir.', 'Cruza en silencio y a la misma altura.', 'Dar un salto.'],
};
const BASE = { shikoy: 'shiko', heikoy: 'heiko', kokutsuy: 'kokutsu', naify: 'naif', juntoy: 'heisoku' };
const dtxt = (st) => DTXT[BASE[st] || st];

/* Patadas: [nombre, qué es, cómo se hace, en qué fijarse, error típico] */
const GTXT = {
  mae: ['Mae-geri', 'patada frontal', 'Sube la rodilla, estira la pierna, recoge y apoya.', 'Golpea la base de los dedos. Recoger cuenta tanto como dar.', 'Dejar caer la pierna estirada.'],
  mawa: ['Mawashi-geri', 'patada circular', 'Sube la rodilla hacia el lado, gira el pie de apoyo y golpea en arco.', 'El pie de apoyo tiene que girar. La altura da igual.', 'Girar sin mover el pie de apoyo.'],
  yoko: ['Yoko-geri', 'patada lateral', 'Sube la rodilla al frente y estira la pierna hacia el lado con el canto del pie.', 'Miras por encima del hombro.', 'Golpear con la planta.'],
  ushi: ['Ushiro-geri', 'patada hacia atrás', 'Da la espalda, mira por encima del hombro y estira la pierna hacia atrás con el talón.', 'Las rodillas se rozan al salir.', 'Abrir la cadera.'],
  hiza: ['Hiza-geri', 'rodillazo', 'La rodilla sube recta mientras las manos bajan.', 'El pie de apoyo queda plano.', 'Echar el cuerpo atrás.'],
  mika: ['Mikazuki-geri', 'patada en media luna', 'La planta del pie dibuja un arco de fuera adentro.', 'Golpea la planta, no el empeine.', 'Doblar la espalda.'],
  fumi: ['Fumikomi', 'pisotón', 'Sube la rodilla y baja el pie con fuerza hacia delante.', 'La postura al caer tiene que ser firme.', 'Caer con todo el peso delante.'],
  kansetsu: ['Kansetsu-geri', 'patada lateral baja, a la rodilla', 'Sube la rodilla y baja el canto del pie en diagonal hacia la rodilla del otro.', 'El cuerpo sigue casi recto.', 'Tocar: con compañero solo se marca, porque lesiona la rodilla.'],
  uramawa: ['Ura-mawashi-geri', 'patada circular al revés, con el talón o la planta', 'Sube la rodilla cruzada, estira la pierna por delante del objetivo y vuelve en gancho.', 'El golpe llega a la vuelta, al doblar la rodilla.', 'Hacer el gancho sin haber girado el pie de apoyo.'],
  uramika: ['Ura-mikazuki-geri', 'patada en media luna de dentro afuera', 'La pierna sube por dentro, cruza por delante y se abre hacia fuera.', 'Golpea el borde de fuera del pie.', 'Doblar la espalda.'],
  ashiba: ['Ashi-barai', 'barrido del pie', 'La planta barre pegada al suelo contra el tobillo del otro.', 'Barre cuando el otro está apoyando su peso.', 'Levantar el pie: deja de ser un barrido.'],
  nami: ['Nami-ashi', 'el pie sube y vuelve', 'El pie barre hacia dentro delante de la otra rodilla y vuelve a su sitio.', 'La cabeza no se mueve.', 'Inclinarte hacia el lado.'],
};

/* Cómo se escribe cada nombre: carácter y lectura. Contrastado con Shito-kai, Seito Shito-ryu, Shito-kai Québec y la JKF (ver NOTAS.md) */
const KJ = {
  'P:heisoku': '閉足立ち へいそくだち', 'P:musubi': '結び立ち むすびだち', 'P:heiko': '平行立ち へいこうだち', 'P:moto': '基立ち もとだち', 'P:zenkutsu': '前屈立ち ぜんくつだち', 'P:shiko': '四股立ち しこだち', 'P:neko': '猫足立ち ねこあしだち', 'P:kosa': '交差立ち こうさだち', 'P:kokutsu': '後屈立ち こうくつだち', 'P:renoji': 'レの字立ち れのじだち', 'P:sanchin': '三戦立ち さんちんだち', 'P:naif': 'ナイファンチン立ち ないふぁんちんだち', 'P:hachiji': '外八字立ち そとはちじだち', 'P:uchihachi': '内八字立ち うちはちじだち', 'P:teiji': '丁字立ち ていじだち', 'P:sagi': '鷺足立ち さぎあしだち',
  'T:oi': '追い突き おいづき', 'T:gyaku': '逆突き ぎゃくづき', 'T:kizami': '刻み突き きざみづき', 'T:zuki': '中段突き ちゅうだんづき', 'T:zukij': '上段突き じょうだんづき', 'T:zukig': '下段突き げだんづき', 'T:tate': '縦突き たてづき', 'T:ura': '裏突き うらづき', 'T:kagi': '鉤突き かぎづき', 'T:furi': '振り突き ふりづき', 'T:agez': '揚げ突き あげづき', 'T:tsukiage': '突き上げ つきあげ', 'T:morote': '諸手突き もろてづき', 'T:yama': '合わせ突き あわせづき', 'T:yokoz': '横突き よこづき', 'T:yokom': '諸手横突き もろてよこづき', 'T:nukite': '四本貫手 しほんぬきて', 'T:ushiro': '後ろ突き うしろづき', 'T:uraken': '縦裏拳 たてうらけん', 'T:urakens': '縦裏拳 たてうらけん', 'T:urakenj': '上段裏拳打ち じょうだんうらけんうち', 'T:yokot': '横鉄槌 よこてっつい', 'T:tetj': '横鉄槌 よこてっつい', 'T:tettsuiy': '鉄槌打ち てっついうち', 'T:alas': '諸手横鉄槌 もろてよこてっつい', 'T:hasamit': '鋏打ち はさみうち', 'T:shutou': '手刀打ち しゅとううち', 'T:haito': '背刀打ち はいとううち', 'T:haishuu': '背手打ち はいしゅうち', 'T:shotei': '掌底打ち しょうていうち', 'T:hiji': '前肘当て まえひじあて', 'T:hijiy': '横肘当て よこひじあて', 'T:hijit': '縦肘当て たてひじあて', 'T:hijib': '後ろ肘当て うしろひじあて', 'T:hijio': '落とし肘当て おとしひじあて', 'T:age': '揚げ受け あげうけ', 'T:yokou': '横受け よこうけ', 'T:uchiu': '横打ち受け よこうちうけ', 'T:gedan': '下段払い げだんばらい', 'T:shuto': '手刀受け しゅとううけ', 'T:shutob': '下段手刀払い げだんしゅとうばらい', 'T:otoshi': '打ち落とし うちおとし', 'T:soete': '諸手受け もろてうけ', 'T:soetey': '支え受け ささえうけ', 'T:jujig': '下段十字受け げだんじゅうじうけ', 'T:jujij': '上段十字受け じょうだんじゅうじうけ', 'T:jujic': '上段十字受け じょうだんじゅうじうけ', 'T:hasami': '鋏受け はさみうけ', 'T:mizu': '水流れ みずながれ', 'T:hijiu': '肘受け ひじうけ', 'T:kakiwake': '掻き分け受け かきわけうけ', 'T:osaem': '押さえ受け おさえうけ', 'T:osae': '押さえ受け おさえうけ', 'T:haishu': '背手受け はいしゅうけ', 'T:manji': '卍受け まんじうけ', 'T:sukuib': '掬い受け すくいうけ', 'T:sukui': '掬い受け すくいうけ', 'T:sukuia': '掬い止め すくいどめ', 'T:sukuio': '掬い落とし受け すくいおとしうけ', 'T:kakete': '掛け手受け かけてうけ', 'T:wa': '輪受け わうけ', 'T:soeteg': '添え手下段払い そえてげだんばらい', 'T:nagashi': '流し受け ながしうけ', 'T:mawau': '回し受け まわしうけ', 'T:shoteiu': '掌底受け しょうていうけ', 'T:koken': '弧拳受け こけんうけ', 'T:yoi': '用意 ようい', 'T:rei': '礼 れい', 'T:kamae': '構え かまえ', 'T:koshi': '腰構え こしがまえ', 'T:morohiki': '諸手引き手 もろてひきて',
  'G:mae': '前蹴り まえげり', 'G:mawa': '回し蹴り まわしげり', 'G:yoko': '横蹴り よこげり', 'G:ushi': '後ろ蹴り うしろげり', 'G:hiza': '膝蹴り ひざげり', 'G:mika': '三日月蹴り みかづきげり', 'G:fumi': '踏み込み ふみこみ', 'G:nami': '波足 なみあし', 'G:kansetsu': '関節蹴り かんせつげり', 'G:uramawa': '裏回し蹴り うらまわしげり', 'G:uramika': '裏三日月蹴り うらみかづきげり', 'G:ashiba': '足払い あしばらい',
};
/* Los apartados de técnica: [nombre, en japonés, qué son, grupos: [título, técnicas]] */
const GRUPO = {
  dachi: ['Posiciones', 'Dachi', '立ち方', 'Cómo se colocan los pies y dónde va el peso. Todo lo demás se apoya aquí.', 'P', [['De pie', 'heisoku musubi heiko hachiji uchihachi renoji teiji'], ['De avance y defensa', 'moto zenkutsu shiko neko kokutsu sanchin naif'], ['Cruzadas y a una pierna', 'kosa cruce sagi']]],
  tsuki: ['Ataques directos', 'Tsuki', '突き', 'Golpes de puño o de dedos que van hacia delante. Casi todos salen de la cadera y siguen una línea recta.', 'T', [['Los básicos', 'oi gyaku kizami zuki zukij zukig'], ['Cortos y en curva', 'tate ura kagi furi agez tsukiage'], ['Con los dos puños', 'morote yama yokom'], ['Otros', 'yokoz ushiro nukite']]],
  uchi: ['Ataques circulares', 'Uchi', '打ち', 'Golpes en arco, con el codo como bisagra. Aquí entran también los codazos, que en Shito-ryu se llaman hiji-ate.', 'T', [['Dorso del puño', 'uraken urakens urakenj'], ['Puño de martillo', 'yokot tetj tettsuiy uchiut hasamit alas nagate'], ['Mano abierta', 'shutou haito haishuu shotei agesh'], ['Codo', 'hiji hijiy hijit hijib hijio']]],
  uke: ['Defensas', 'Uke', '受け', 'Paran, desvían o acompañan el ataque.', 'T', [['Las básicas', 'age yokou uchiu gedan shuto shutob'], ['Con la mano abierta', 'kakete nagashi osae haishu shoteiu koken sukuib'], ['Con los dos brazos', 'soete soetey jujig jujij jujic kakiwake hasami ryowan haiwan mawau wa osaem manji soeteg nukig'], ['Que recogen o caen', 'otoshi sukui sukuia sukuio'], ['Con el codo y el antebrazo', 'hijiu mizu sotoy'], ['Defensa y golpe a la vez', 'yokozu kagig']]],
  geri: ['Patadas', 'Geri', '蹴り', 'Todas empiezan subiendo la rodilla y acaban recogiendo.', 'G', [['Las básicas', 'mae mawa yoko ushi hiza'], ['En arco', 'mika uramika uramawa'], ['Bajas', 'kansetsu fumi ashiba nami']]],
};
for (const g of Object.values(GRUPO)) for (const x of g[5]) x[1] = x[1].split(' ').map((k) => g[4] + ':' + k);
const DEMOT = { oi: 'moto:d <d oi:d', gyaku: 'zenkutsu:i <i gyaku:d', kizami: 'moto:d <d kizami:d', hijiy: 'shikoy:d <d hijiy:d', hijio: 'shiko:d <d hijio:d', haishuu: 'moto:d <d haishuu:d', mawau: 'sanchin:d <d mawau:d', koken: 'neko:d <d koken:d' }; // en qué postura se enseñan

/* Notas por paso: x = explicación extra, v = variante de otros dojos, b = aplicación */
const NOTA = {
  juni: { 1: { x: 'Mira primero a la izquierda y después mueve el pie.' }, 9: { x: 'Es un giro largo por la espalda: el pie izquierdo pasa por detrás.' }, 17: { x: 'El mismo giro largo que en el paso 9.' } },
  p1: {
    1: { x: 'Mira, gira la cadera y golpea en un solo tiempo.', b: 'Te atacan al vientre desde la izquierda: le bajas el brazo con el martillo.' },
    2: { v: 'Muchos dojos hacen los puños en zenkutsu-dachi.' },
    3: { x: 'Junta los pies antes de girar y saldrás con equilibrio.' },
    4: { x: 'Recoge medio paso el pie de delante mientras el puño sube y cae.', v: 'Hay dojos que lo hacen en heiko-dachi, de lado.', b: 'Te agarran la muñeca: recoges el pie, sueltas y golpeas.' },
    6: { x: 'Vuelves a mirar al frente.' },
    9: { x: 'La tercera defensa remata: hazla como un golpe con el antebrazo.' },
    10: { x: 'El pie izquierdo pasa por detrás del derecho. Mira por encima del hombro izquierdo antes de girar.' },
    14: { x: 'Ahora caminas hacia atrás de la sala, dando la espalda a quien te mira.' },
    17: { v: 'En algunos dojos este kiai se hace en el paso siguiente.' },
    18: { x: 'Otro giro largo por la espalda. Baja mucho en shiko-dachi y mantén esa altura hasta el final.' },
    19: { x: 'Avanza sin subir la cabeza.' } },
  p2: {
    1: { x: 'Los dos brazos suben a la vez que el pie sale.', b: 'Paras un golpe a la cara y te cubres con el otro brazo.' },
    2: { x: 'Seguido, sin pausa con el anterior.' }, 3: { x: 'Te levantas al golpear: la fuerza sale de la espalda.' },
    7: { x: 'Miras hacia atrás de la sala.' },
    8: { x: 'Patea hacia atrás, apoya el pie detrás y gira para mirar al frente.' },
    11: { b: 'Bajas su puño con una mano y entras con la otra.', v: 'En muchos dojos es zenkutsu-dachi.' },
    12: { x: 'Los cuatro shuto-uke van de dos en dos: rápido, pausa, rápido.' },
    16: { x: 'Defiendes con el brazo contrario a la pierna: la cadera gira mucho.' },
    17: { x: 'Patada, apoyo y puño en un solo impulso.' }, 24: { x: 'Hazlo como un golpe con el antebrazo.' } },
  p3: {
    2: { x: 'Junta el pie derecho con el izquierdo.', v: 'En algunos dojos es musubi-dachi, con las puntas abiertas.', b: 'Te agarran las dos muñecas: un brazo sube, el otro baja y te sueltas.' },
    8: { x: 'La mano izquierda presiona antes de que avance el pie.' },
    9: { x: 'Te han agarrado la mano: gírala, llévala a la cadera y da la vuelta completa por la izquierda.', b: 'Te sueltas girando y golpeas con el martillo.' },
    10: { v: 'Hay dojos que hacen el kiai en el nukite.' },
    12: { x: 'El pie dibuja una media luna y cae en shiko-dachi. Es más fácil si antes alargas el paso.', v: 'Hay dojos que solo levantan la rodilla y pisan fuerte.' },
    13: { x: 'Golpea y vuelve a la cadera.', v: 'En otros dojos es uraken o yoko-zuki.' },
    17: { x: 'Esta vez deja el brazo estirado un momento.' }, 19: { x: 'El pie derecho se pone a la altura del izquierdo y el puño no se mueve.' },
    20: { x: 'Gira por la espalda hasta mirar al frente.' }, 21: { x: 'Deslízate un paso corto hacia la derecha y cambia de brazo.' } },
  p4: {
    1: { x: 'Son unos cuatro segundos, con respiración.' }, 3: { x: 'Rápido, después de dos movimientos lentos.' },
    6: { x: 'Martillo y patada salen juntos. Al caer, el codo choca con la palma.' },
    9: { x: 'La mano izquierda barre abajo antes de subir a la frente.' },
    10: { x: 'Cae lejos y arrastra el pie izquierdo hasta cruzarlo detrás.' },
    11: { x: 'Gira sobre la punta de los dos pies.', v: 'En otros dojos es kakiwake-uke, con los dos brazos.' },
    20: { v: 'Hay dojos que cruzan las manos en jodan juji-uke.' },
    21: { x: 'El rodillazo va en diagonal a la izquierda y las manos bajan hacia la rodilla. Apoya, gira por la espalda y defiende.', b: 'Le sujetas la cabeza y subes la rodilla.' },
    22: { x: 'Da un paso largo en ángulo recto.' } },
  p5: {
    3: { x: 'Lento. Miras ya hacia el otro lado al terminar.' }, 7: { v: 'En algunos dojos es zenkutsu-dachi.' },
    8: { x: 'Los tres pasos siguientes van seguidos: abajo, arriba y recoger.' }, 11: { x: 'Junta el pie derecho a la altura del izquierdo.' },
    13: { x: 'El pie derecho pasa hacia atrás de la sala y caes de lado, bajo.' }, 14: { x: 'Levántate despacio mirando al frente.' },
    15: { x: 'El pie derecho golpea tu palma izquierda y el codo la sigue.' }, 17: { x: 'Mira atrás y prepárate para el salto.' },
    18: { x: 'Salta hacia atrás de la sala girando a la izquierda y cae con las piernas cruzadas. Si te molestan las rodillas, da un paso en vez de saltar.', v: 'Hay dojos que hacen el kiai en el paso siguiente.', b: 'Saltas por encima de un barrido.' },
    20: { x: 'Junta los pies y mira al frente.' }, 21: { x: 'Lleva el pie izquierdo al frente y siéntate atrás.' }, 23: { x: 'Lo mismo por el otro lado.' } },
  bassai: {
    1: { x: 'Lánzate lo más lejos que puedas. El pie izquierdo cae cruzado detrás.' }, 3: { x: 'Acorta un poco el paso y cambia de brazo sin parar.' },
    6: { x: 'El pie derecho va hacia atrás y miras a la derecha.' }, 10: { x: 'Lento. Las manos se juntan en la cadera derecha.' },
    11: { x: 'Los cinco siguientes se hacen sin mover los pies: todo sale de la cadera.' }, 19: { x: 'Retrocede el pie derecho. Es lento y engancha.' },
    21: { x: 'Las manos tiran hacia la cadera izquierda mientras el pie pisa.', b: 'Le agarras el brazo y le pisas la rodilla.' },
    24: { x: 'Lento, con respiración.' }, 27: { x: 'Junta los pies de lado y mira a la izquierda.' }, 29: { x: 'Gira media vuelta y abre la mano al terminar.' },
    31: { x: 'Los tres barridos van seguidos.' }, 36: { x: 'Junta los pies y cambia las manos de cadera.' }, 40: { x: 'Gira por la espalda tres cuartos de vuelta.' },
    42: { x: 'Acerca el pie derecho y mira en diagonal.' }, 44: { x: 'Lento, hacia la otra diagonal.' } },
  naif: {
    1: { x: 'Mira a la derecha y cruza el pie izquierdo por delante.' }, 2: { x: 'Todo el kata va de lado: la cabeza siempre a la misma altura.' },
    8: { x: 'El puño que estaba cruzado sube a yoko-uke.' }, 10: { v: 'En algunos dojos aquí hay kiai.' },
    11: { b: 'Levantas el pie para esquivar un pisotón o un barrido.' }, 15: { x: 'Empieza la segunda mitad: lo mismo hacia el otro lado.' } },
  jion: {
    1: { x: 'El pie izquierdo va hacia atrás.' }, 2: { x: 'Lento, en diagonal.' }, 3: { x: 'Patada y tres puños seguidos.' }, 17: { x: 'Trae el pie derecho y golpea.' },
    21: { x: 'Los tres van avanzando sin subir.' }, 28: { x: 'Lento, los dos puños a la cadera.' }, 29: { x: 'Entra con un paso largo y cruza el pie izquierdo detrás.' },
    30: { x: 'El pie izquierdo vuelve atrás y los brazos se abren.' }, 33: { x: 'Los tres siguientes van seguidos.' }, 44: { x: 'Lento, hacia la izquierda.' } },
};

/* Datos de cada kata animado: tramos = [desde, hasta, nombre] */
const FICHA = {
  juni: { n: 'Juni no Kata', g: 'inicio', d: 'Un kata de iniciación: gedan-barai, oi-zuki y giros. No entra en los exámenes de la Federación, pero prepara el primer Pinan.', tr: [[1, 4, 'A los lados'], [5, 8, 'Tres puños al frente'], [9, 12, 'Giro largo'], [13, 16, 'Tres puños atrás'], [17, 20, 'Final']] },
  p1: { n: 'Pinan Nidan', g: 'basico', d: 'El de las tres defensas altas seguidas. Es el primero que se aprende.', tr: [[1, 5, 'A los lados'], [6, 9, 'Tres defensas altas'], [10, 13, 'Diagonales de atrás'], [14, 17, 'Tres puños'], [18, 21, 'Shiko-dachi y final']] },
  p2: { n: 'Pinan Shodan', g: 'basico', d: 'El de los shuto-uke. Trabaja neko-ashi-dachi y las manos abiertas.', tr: [[1, 6, 'Doble defensa a los lados'], [7, 11, 'Patada atrás y shuto'], [12, 15, 'Shuto en diagonal'], [16, 20, 'Patada, puño y defensa'], [21, 24, 'Final en diagonal']] },
  p3: { n: 'Pinan Sandan', g: 'basico', d: 'Dos brazos a la vez y defensas con el codo en shiko-dachi.', tr: [[1, 6, 'Hasami-uke a los lados'], [7, 10, 'Nukite, vuelta y puño'], [11, 17, 'Codos en shiko-dachi'], [18, 21, 'Final']] },
  p4: { n: 'Pinan Yondan', g: 'basico', d: 'Alterna movimientos lentos y rápidos, con patadas, codos y un rodillazo.', tr: [[1, 4, 'Manos abiertas y cruce'], [5, 10, 'Patada y codo'], [11, 16, 'Patada y dos puños'], [17, 22, 'Morote-uke y rodillazo']] },
  p5: { n: 'Pinan Godan', g: 'basico', d: 'El último Pinan: defensa y puño en el sitio, un salto y manji-uke.', tr: [[1, 6, 'Defensa y puño'], [7, 12, 'Cruce abajo y arriba'], [13, 16, 'Barrido, haishu y codo'], [17, 19, 'Salto'], [20, 23, 'Manji-uke']] },
  bassai: { n: 'Bassai Dai', g: 'superior', d: '«Asaltar la fortaleza». Cambios de brazo con la cadera y entradas fuertes.', tr: [[1, 5, 'Entrada y cambios'], [6, 9, 'Sukui-uke'], [10, 15, 'Cadera en heiko-dachi'], [16, 21, 'Manos abiertas y fumikomi'], [22, 26, 'Wa-uke y yoko-zuki'], [27, 35, 'Manji, patada y barridos'], [36, 39, 'Awase-zuki'], [40, 44, 'Sukui-uke y final']] },
  naif: { n: 'Naifanchin Shodan', g: 'superior', d: 'Todo de lado, en dos metros y sin saltos. Es corto y cabe en el salón.', tr: [[1, 7, 'Hacia la derecha'], [8, 14, 'Al frente y nami-ashi'], [15, 20, 'Empieza la segunda mitad'], [21, 27, 'Al frente y final']] },
  jion: { n: 'Jion', g: 'superior', d: 'Técnica básica hecha con mucha limpieza: patadas, puños y defensas altas.', tr: [[1, 5, 'Diagonal izquierda'], [6, 9, 'Diagonal derecha'], [10, 15, 'Defensa alta y puño'], [16, 19, 'Manji y puño'], [20, 23, 'Shiko-dachi'], [24, 28, 'Barrido y doble técnica'], [29, 35, 'Cruces y uraken'], [36, 39, 'Defensa y puño'], [40, 45, 'Final']] },
};
const ANIM = Object.keys(FICHA);

// Lista de la normativa RFEK de kata por estilos, 2025: 7 básicos y 52 superiores
const SUP = ['Ananko', 'Annan', 'Aoyagi (Seiryu)', 'Bassai Dai', 'Bassai Sho', 'Chatanyara Kushanku', 'Chinte', 'Chinto', 'Gojushiho', 'Hakkaku', 'Haffa', 'Heiku', 'Ishimine no Bassai', 'Itosu no Rohai Shodan', 'Itosu no Rohai Nidan', 'Itosu no Rohai Sandan', 'Jiin', 'Jion', 'Jitte', 'Juroku', 'Kosokun Dai', 'Kosokun Sho', 'Kururunfa', 'Matsukaze', 'Matsumura Bassai', 'Matsumura no Rohai', 'Myojo', 'Naifanchin Shodan', 'Naifanchin Nidan', 'Naifanchin Sandan', 'Nipaipo', 'Niseishi', 'Ohan', 'Pachu', 'Paiku', 'Papuren', 'Saifa', 'Sanchin', 'Sanseiru', 'Seienchin', 'Seipai', 'Seisan', 'Shiho Kosokun', 'Shinpa', 'Shisochin', 'Sochin', 'Suparinpei', 'Tensho', 'Tomari no Bassai', 'Tomari no Chinto', 'Unshu', 'Wanshu'];
const OTROS = ['Shinsei Dai Ichi', 'Shinsei Dai Ni', ...SUP.filter((k) => !['Bassai Dai', 'Naifanchin Shodan', 'Jion'].includes(k))];

/* Vídeos reales en YouTube: [id, qué es, canal] */
const HK = 'Haki Karate';
const VID = {
  p1: [['ouyO2H63NRQ', 'Tutorial paso a paso', HK], ['6d1GlFfza8w', 'El kata completo', HK], ['G-0hJCMb_iQ', 'Aplicaciones básicas', HK]],
  p2: [['aMum7UGs_vk', 'Tutorial paso a paso', HK], ['4wVVQ-jr_Po', 'El kata completo', HK]],
  p3: [['Oz-BlwVQdF4', 'Tutorial paso a paso', HK], ['cMkVOVA0urs', 'El kata completo', HK]],
  p4: [['xkFYZfF0e20', 'Tutorial paso a paso', HK], ['JRnD9e8dqp0', 'El kata completo', HK]],
  p5: [['Oh3x_MSAaL8', 'Tutorial paso a paso', HK], ['xt6vBJd3KMc', 'El kata completo', HK]],
  bassai: [['_yN69n0eVA8', 'Tutorial paso a paso', HK], ['diCwM96xjgc', 'El kata completo', HK]],
  naif: [['h7SEhEWx--Y', 'Tutorial paso a paso', HK], ['hGbacZXylzk', 'El kata completo', HK]],
  jion: [['BfEiGIURsIQ', 'El kata completo', 'Escuela de Amosar Karate']],
  dan: [['fB9DCYNlQBQ', 'Ejemplo de henka waza para 1.er dan', HK]],
  'Juroku': [['a7i1ygir_NU', 'Tutorial', HK]], 'Ananko': [['WsL6mbfsG3o', 'Tutorial', HK]], 'Shinpa': [['natuk5dmBTk', 'El kata completo', HK]], 'Wanshu': [['O-nmvxRUAoY', 'Tutorial', HK]],
  'Naifanchin Nidan': [['wr7jj6vwE3c', 'El kata completo', HK]], 'Shinsei Dai Ichi': [['mVlyxwnthvE', 'Tutorial de Shinsei', HK]], 'Itosu no Rohai Shodan': [['scPAi0UeKFw', 'Tutorial', HK]], 'Matsukaze': [['MRglB8cpmQQ', 'El kata completo', HK]],
  'Sanseiru': [['n26Y940-sbM', 'El kata completo', HK]], 'Kosokun Sho': [['3wbKw0UQM_U', 'Tutorial', HK]], 'Kosokun Dai': [['yz498HkTkSg', 'Tutorial', HK]], 'Seipai': [['HEFgyNPqBY0', 'El kata completo', HK]], 'Tensho': [['W3YekQE3qXw', 'El kata completo', HK]],
  'Seienchin': [['dTuhflgpemk', 'El kata completo', 'Katas by Miriam Cogolludo']],
};

/* Combinaciones de kihon por etapa (0 amarillo … 5 negro). Se dibujan con el mismo muñeco. */
const COMBI = {
  c1: { e: 0, n: 'Tres oi-zuki avanzando', d: 'Tres pasos y tres puños. Cadera siempre a la misma altura.', p: '1 0 moto:d <d zuki:d|2 0 moto:i <i zuki:i|3 0 moto:d <d zuki:d kiai' },
  c2: { e: 0, n: 'Tres age-uke avanzando', d: 'Cada paso termina en zenkutsu-dachi con el talón de atrás en el suelo.', p: '1 0 zenkutsu:d <d age:d|2 0 zenkutsu:i <i age:i|3 0 zenkutsu:d <d age:d kiai' },
  c3: { e: 0, n: 'Tres gedan-barai retrocediendo', d: 'Mueve primero el pie de delante hacia atrás y defiende al apoyar.', p: '1 0 zenkutsu:d <i gedan:d|2 0 zenkutsu:i <d gedan:i|3 0 zenkutsu:d <i gedan:d' },
  c4: { e: 0, n: 'Yoko-uke y gyaku-zuki', d: 'Defiende con la cadera de lado y golpea con la cadera de frente.', p: '1 0 moto:d <d yokou:d|2 0 moto:d zuki:i|3 0 moto:i <i yokou:i|4 0 moto:i zuki:d kiai' },
  c5: { e: 0, n: 'Mae-geri y oi-zuki', d: 'Recoge la pierna antes de apoyar. El puño llega con el pie.', p: '1 0 moto:d <d k=mae:d zuki:d|2 0 moto:i <i k=mae:i zuki:i kiai' },
  c6: { e: 1, n: 'Age-uke y gyaku-zuki', d: 'Termina la defensa antes de golpear.', p: '1 0 zenkutsu:d <d age:d|2 0 zenkutsu:d zuki:i|3 0 zenkutsu:i <i age:i|4 0 zenkutsu:i zuki:d kiai' },
  c7: { e: 1, n: 'Tres shuto-uke en neko-ashi-dachi', d: 'El peso se queda siempre en la pierna de atrás.', p: '1 0 neko:d <d shuto:d|2 0 neko:i <i shuto:i|3 0 neko:d <d shuto:d' },
  c8: { e: 1, n: 'Mae-geri, oi-zuki y gyaku-zuki', d: 'Una patada y dos puños con el mismo ritmo.', p: '1 0 moto:d <d k=mae:d zuki:d|2 0 moto:d zuki:i rap|3 0 moto:i <i k=mae:i zuki:i|4 0 moto:i zuki:d rap kiai' },
  c9: { e: 1, n: 'Gedan-barai en shiko-dachi y gyaku-zuki', d: 'Retrocede bajando y sal hacia delante al golpear.', p: '1 0 shikoy:i <d gedan:i|2 0 zenkutsu:i zuki:d|3 0 shikoy:d <i gedan:d|4 0 zenkutsu:d zuki:i kiai' },
  c10: { e: 2, n: 'Mawashi-geri, uraken y gyaku-zuki', d: 'Gira el pie de apoyo en la patada y golpea al caer.', p: '1 0 moto:d <d k=mawa:d uraken:d|2 0 moto:d zuki:i rap kiai' },
  c11: { e: 2, n: 'Shuto-uke, patada con el pie de delante y nukite', d: 'En neko-ashi-dachi la pierna de delante está libre: úsala.', p: '1 0 neko:d <d shuto:d|2 0 moto:d <d k=mae:d nukite:i kiai' },
  c12: { e: 2, n: 'Yoko-uchi-uke y codo', d: 'Defiende retrocediendo y entra con el codo contrario.', p: '1 0 moto:d <i uchiu:d|2 0 zenkutsu:d hiji:i|3 0 moto:i <d uchiu:i|4 0 zenkutsu:i hiji:d kiai' },
  c13: { e: 2, n: 'Yoko-uke en neko-ashi-dachi, mae-geri y dos puños', d: 'Sale tal cual en Pinan Yondan.', p: '1 0 neko:i <d yokou:i|2 0 moto:d <d k=mae:d zuki:d|3 0 moto:d zuki:i rap kiai' },
  c14: { e: 3, n: 'Cruce abajo, cruce arriba y patada', d: 'Los dos cruces van seguidos y la patada sale de atrás.', p: '1 0 zenkutsu:d <i jujig:d|2 0 zenkutsu:d jujij:d rap|3 0 moto:i <i k=mae:i zuki:i|4 0 moto:i zuki:d rap kiai' },
  c15: { e: 3, n: 'Kakiwake-uke, mae-geri y tres puños', d: 'Es la entrada de Jion.', p: '1 0 neko:i <d kakiwake:d|2 0 moto:d <d k=mae:d zuki:d|3 0 moto:d zuki:i rap|4 0 moto:d zuki:d rap kiai' },
  c16: { e: 3, n: 'Yoko-geri, tettsui y gyaku-zuki', d: 'Patea de lado, cae en shiko-dachi y gira la cadera al frente.', p: '1 0 shikoy:d <d k=yoko:d yokot:d|2 0 zenkutsu:d zuki:i kiai' },
  c17: { e: 3, n: 'Mae-geri y mawashi-geri seguidos', d: 'Dos patadas avanzando, una con cada pierna.', p: '1 0 moto:d <d k=mae:d kamae:d|2 0 moto:i <i k=mawa:i uraken:i|3 0 moto:i zuki:d rap kiai' },
  c18: { e: 4, n: 'Morote-uke, uraken y gyaku-zuki', d: 'El mismo brazo defiende y golpea. Remata el otro.', p: '1 0 neko:d <d soete:d|2 0 moto:d uraken:d|3 0 moto:d zuki:i rap kiai' },
  c19: { e: 4, n: 'Ushiro-geri, uraken y gyaku-zuki', d: 'Mira por encima del hombro antes de patear.', p: '1 0 moto:d <d k=ushi:d uraken:d|2 0 moto:d zuki:i rap kiai' },
  c20: { e: 4, n: 'Shuto-uke, mawashi-geri y shuto-uchi', d: 'Retrocede, patea y entra con el canto de la mano.', p: '1 0 neko:d <i shuto:d|2 0 moto:i <i k=mawa:i shutou:i|3 0 moto:i zuki:d rap kiai' },
  c21: { e: 4, n: 'Agarre, rodillazo y codo', d: 'Las manos bajan a la vez que sube la rodilla.', p: '1 0 moto:i agarra:d|2 0 moto:d <d k=hiza:d hiji:d|3 0 moto:d zuki:i rap kiai' },
  d1: { e: 5, n: 'Uke waza: seis defensas', d: 'Tres avanzando y tres retrocediendo, en cuatro posturas.', p: '1 0 zenkutsu:d <d age:d|2 0 moto:i <i yokou:i|3 0 neko:d <d shuto:d|4 0 shikoy:i <d gedan:i|5 0 neko:d <i soete:d|6 0 zenkutsu:i <d jujig:d' },
  d2: { e: 5, n: 'Geri waza: seis patadas', d: 'Frontal, circular, lateral, frontal con el pie de delante, hacia atrás y rodillazo.', p: '1 0 moto:d <d k=mae:d kamae:d|2 0 moto:i <i k=mawa:i kamae:i|3 0 shikoy:d <d k=yoko:d kamae:d|4 0 neko:d <i k=mae:d kamae:d|5 0 zenkutsu:i <i k=ushi:i kamae:i|6 0 moto:d <d k=hiza:d kamae:d' },
  d3: { e: 5, n: 'Tsuki y uchi waza: ocho ataques', d: 'Alterna golpes directos e indirectos, en cuatro posturas.', p: '1 0 moto:d <d zuki:d|2 0 moto:i <i uraken:i|3 0 zenkutsu:i zuki:d|4 0 zenkutsu:d <d shutou:d|5 0 zenkutsu:d nukite:i|6 0 shikoy:i <i yokot:i|7 0 neko:i <d shotei:d|8 0 moto:d <d hiji:d kiai' },
  d4: { e: 5, n: 'Renzoku 1: age-uke, gyaku-zuki y mae-geri', d: 'Defensa, mano y pierna, con sentido ante alguien que te ataca a la cara.', p: '1 0 zenkutsu:i <d age:i|2 0 zenkutsu:i zuki:d|3 0 moto:d <d k=mae:d zuki:d kiai' },
  d5: { e: 5, n: 'Renzoku 2: shuto-uke, mawashi-geri y uraken', d: 'Defensa, pierna y mano ante un golpe al pecho.', p: '1 0 neko:d <i shuto:d|2 0 moto:i <i k=mawa:i uraken:i|3 0 moto:i zuki:d rap kiai' },
};

/* Con compañero. at = quien ataca, de = quien defiende; los pasos van a la par */
const KUMI = {
  k1: { e: 0, n: 'Ippon: puño al pecho', d: 'Retrocede medio paso más de lo que crees y golpea sin tocar.', q: ['Quien ataca da un paso con oi-zuki.', 'Retrocedes con yoko-uke.', 'Contestas con gyaku-zuki y paras a un puño de distancia.'], dist: 1.27, at: '1 180 moto:d <d zuki:d|2 180 moto:d zuki:d', de: '1 0 moto:i <d yokou:i|2 0 moto:i zuki:d kiai' },
  k2: { e: 1, n: 'Ippon: puño a la cara', d: 'Defiende hacia arriba y hacia delante, no encima de tu cabeza.', q: ['Quien ataca da un paso con jodan zuki.', 'Retrocedes con age-uke.', 'Contestas con gyaku-zuki al plexo.'], dist: 1.22, at: '1 180 moto:d <d zukij:d|2 180 moto:d zukij:d', de: '1 0 zenkutsu:i <d age:i|2 0 zenkutsu:i zuki:d kiai' },
  k3: { e: 2, n: 'Ippon: patada frontal', d: 'Barre la pierna hacia fuera y entra cuando el pie toca el suelo.', q: ['Quien ataca lanza mae-geri.', 'Retrocedes con gedan-barai.', 'Contestas con gyaku-zuki.'], dist: 1.24, at: '1 180 moto:d <d k=mae:d kamae:d|2 180 moto:d kamae:d', de: '1 0 zenkutsu:i <d gedan:i|2 0 zenkutsu:i zuki:d kiai' },
  k4: { e: 3, n: 'Bunkai: cruce contra patada', d: 'Aplicación del paso 3 de Pinan Yondan.', q: ['Quien ataca lanza mae-geri.', 'Paras la pierna con gedan juji-uke antes de que suba.', 'Avanzas medio paso y golpeas con uraken, sin tocar.'], dist: 1.24, at: '1 180 moto:d <d k=mae:d kamae:d|2 180 moto:d kamae:d', de: '1 0 zenkutsu:i <d jujig:d|2 0 moto:i <a0,.34 uraken:d kiai' },
  k5: { e: 4, n: 'Bunkai: primera línea del primer Pinan', d: 'Sirve como bunkai de una línea, que se pide para 1.er dan.', q: ['Quien ataca golpea al vientre.', 'Bajas su brazo con uchi-otoshi en neko-ashi-dachi.', 'Avanzas con oi-zuki.'], dist: 1.28, at: '1 180 moto:d <d zuki:d|2 180 moto:i <d kamae:i', de: '1 0 neko:i <d otoshi:i|2 0 moto:d <d zuki:d kiai' },
  k6: { e: 5, n: 'Sanbon kumite: tres pasos', d: 'Tres ataques, tres defensas y un contraataque al final.', q: ['Primer paso: puño a la cara y age-uke.', 'Segundo: puño al pecho y yoko-uke.', 'Tercero: patada y gedan-barai.', 'Avanzas un poco y contestas con gyaku-zuki.'], dist: 1.24, at: '1 180 moto:d <d zukij:d|2 180 moto:i <i zuki:i|3 180 moto:d <d k=mae:d kamae:d|4 180 moto:d kamae:d', de: '1 0 zenkutsu:i <d age:i|2 0 moto:d <i yokou:d|3 0 zenkutsu:i <d gedan:i|4 0 zenkutsu:i <a0,.33 zuki:d kiai' },
  k7: { e: 5, n: 'Oyo waza: contraataque en el mismo tiempo', d: 'Es la doble técnica de Jion: defiendes y golpeas a la vez.', q: ['Quien ataca golpea al pecho.', 'Apartas con yoko-uke y golpeas a la vez.', 'Rematas con el codo sin llegar a tocar.'], dist: 1.29, at: '1 180 moto:d <d zuki:d|2 180 moto:d zuki:d', de: '1 0 moto:i <d yokozu:d|2 0 zenkutsu:i hiji:d kiai' },
};

/* Teoría: [etapa, pregunta, respuesta] */
const TEO = [
  [0, '¿Qué significa karate?', 'Mano vacía: kara, vacía; te, mano.'], [0, '¿Qué estilo practicas y quién lo fundó?', 'Shito-ryu, fundado por Kenwa Mabuni.'],
  [0, '¿Cómo se dice empezad y parad?', 'Hajime y yame.'], [0, '¿Cuáles son los tres niveles?', 'Jodan, la cara; chudan, el tronco; gedan, de la cintura para abajo.'],
  [0, 'Cuenta hasta diez.', 'Ichi, ni, san, shi, go, roku, shichi, hachi, ku, ju.'], [0, '¿Qué es un kata?', 'Una secuencia fija de técnicas contra adversarios imaginarios.'],
  [0, '¿Qué es el hikite?', 'La mano que vuelve a la cadera mientras la otra golpea o defiende.'], [0, '¿Cómo se dice izquierda y derecha?', 'Hidari, izquierda; migi, derecha.'],
  [1, '¿De dónde sale el nombre Shito-ryu?', 'Del primer carácter de los dos maestros de Mabuni: Itosu (糸, shi) y Higaonna (東, to).'], [1, '¿Qué es el kime?', 'Concentrar toda la energía en el instante final de la técnica.'],
  [1, '¿Qué es el kiai?', 'El grito que une respiración y técnica en el momento decisivo.'], [1, '¿Qué es zanshin?', 'Seguir alerta después de terminar.'],
  [1, '¿Qué es el embusen?', 'La línea que dibuja un kata en el suelo.'], [1, '¿Qué es rei?', 'El saludo. De pie es ritsu-rei y de rodillas, za-rei.'],
  [2, '¿Qué es el bunkai?', 'El análisis y la aplicación de las técnicas de un kata.'], [2, '¿Qué es kihon?', 'La técnica básica, que se practica suelta o en combinaciones.'],
  [2, '¿Qué es kumite?', 'El trabajo con compañero, del ataque pactado al combate libre.'], [2, '¿Qué es chakugan?', 'Dirigir bien la mirada: miras hacia donde va la técnica, sin bajar la vista.'],
  [2, 'Diferencia entre uke, tsuki, uchi y geri.', 'Uke defiende; tsuki golpea recto; uchi golpea en arco; geri es patada.'],
  [3, '¿Cuáles son los cinco principios de la defensa en Shito-ryu?', 'Rakka, ryusui, kusshin, ten’i y hangeki.'], [3, '¿Qué es rakka?', 'Parar en seco y con fuerza, como algo que cae y rompe.'],
  [3, '¿Qué es ryusui?', 'Fluir y desviar, como el agua.'], [3, '¿Qué es kusshin?', 'Controlar el ataque subiendo y bajando con las rodillas.'], [3, '¿Qué es ten’i?', 'Cambiar de sitio para salir de la línea del ataque.'], [3, '¿Qué es hangeki?', 'Contraatacar en el mismo tiempo de la defensa.'],
  [4, '¿Qué katas vienen de Itosu y cuáles de Higaonna?', 'De Itosu, los de Shuri, como los Pinan o Bassai Dai. De Higaonna, los de Naha, como Sanchin o Seienchin.'], [4, '¿Para qué sirve el kata?', 'Para fijar técnica, ritmo, respiración y equilibrio, y para conservar las aplicaciones.'],
  [4, '¿Qué es el ki?', 'La energía o voluntad que pones en lo que haces.'], [4, '¿Qué es mokuso?', 'La meditación en silencio al empezar y al acabar la clase.'], [4, '¿Qué tiene que tener un buen kata?', 'Orden correcto, embusen, ritmo, respiración, mirada, kime y zanshin.'],
  [5, '¿Qué es henka waza?', 'La parte del examen con técnicas encadenadas: defensas, patadas, ataques y dos combinaciones.'], [5, '¿Qué es oyo waza?', 'Aplicaciones libres contra los ataques de un compañero.'],
  [5, '¿Qué partes tiene el sanbon kumite?', 'Tres ataques, a la cara, al pecho y abajo; tres defensas y un contraataque.'], [5, '¿Qué valora el tribunal?', 'Actitud, control, kime, kiai, zanshin y coordinación.'],
  [5, '¿Cuántos katas presentas para 1.er dan?', 'Cinco básicos y tres superiores. El tribunal elige y haces al menos uno de cada grupo.'], [5, '¿Qué puntos clave tiene una patada?', 'Subir la rodilla, extender, recoger y apoyar sin perder el equilibrio.'],
];

const CINT = [['Blanco', '#ffffff', '#211517'], ['Amarillo', '#f7c925', '#211517'], ['Naranja', '#f08a24', '#211517'], ['Verde', '#25864a', '#ffffff'], ['Azul', '#2a5fc4', '#ffffff'], ['Marrón', '#7a4526', '#ffffff'], ['Negro', '#1b1b1f', '#ffffff']];

/* Etapas: qué se aprende para pasar al cinturón siguiente */
const ETAPA = [
  { n: 'Amarillo', t: '3 a 4 meses', d: 'Moverte, defender y golpear sin perder el equilibrio.', kata: ['juni', 'p1'], pos: ['musubi', 'heiko', 'moto', 'zenkutsu', 'neko', 'shiko'], tec: ['zuki', 'gedan', 'age', 'yokou', 'otoshi', 'shutob'], pat: ['mae'], ord: ['P:musubi', 'P:heiko', 'T:zuki', 'P:moto', 'T:gedan', 'P:zenkutsu', 'T:age', 'G:mae', 'T:yokou', 'P:neko', 'T:otoshi', 'P:shiko', 'T:shutob'] },
  { n: 'Naranja', t: '4 meses', d: 'Manos abiertas y peso en la pierna de atrás.', kata: ['p2'], pos: ['heisoku'], tec: ['shuto', 'ryowan', 'nagate', 'yokot', 'nukite', 'soete'], pat: [] },
  { n: 'Verde', t: '4 meses', d: 'Dos brazos a la vez, codos y patada circular.', kata: ['p3'], pos: [], tec: ['hasami', 'hijiu', 'uraken', 'uchiu', 'hiji', 'ushiro'], pat: ['mawa', 'mika'] },
  { n: 'Azul', t: '5 meses', d: 'Cruces, cambios de ritmo y patada lateral.', kata: ['p4'], pos: ['kosa'], tec: ['haiwan', 'jujig', 'agesh', 'jujij', 'kakiwake'], pat: ['yoko', 'hiza'] },
  { n: 'Marrón', t: '5 a 6 meses', d: 'Giros, salto y el último Pinan.', kata: ['p5'], pos: ['kokutsu', 'renoji'], tec: ['mizu', 'haishu', 'tsukiage', 'manji', 'nagashi', 'osae', 'shutou'], pat: ['ushi'] },
  { n: 'Negro', t: 'al menos 1 año', d: 'Tres katas superiores y el examen de 1.er dan de la Federación.', kata: ['bassai', 'naif', 'jion'], pos: ['naif'], tec: ['kakete', 'shotei', 'sukui', 'yama', 'kagi', 'yokozu'], pat: ['fumi', 'nami'] },
];
const combDe = (e) => Object.keys(COMBI).filter((c) => COMBI[c].e === e), kumiDe = (e) => Object.keys(KUMI).filter((k) => KUMI[k].e === e);
const LOTE = 4, teoDe = (e) => TEO.map((x, i) => [x, i]).filter(([x]) => x[0] === e).map(([, i]) => i);

/* Preparación física: [id, nombre, grupo, unidad, base, molestias que lo descartan, cómo se hace, en qué fijarse] */
const EJ = [
  ['w1', 'Marcha con rodillas suaves', 'w', 's', 45, '', 'Camina en el sitio y suelta los brazos.', 'Sube el ritmo poco a poco.'],
  ['w2', 'Círculos de hombros y brazos', 'w', 's', 30, '', 'Círculos amplios, primero hacia atrás y luego hacia delante.', 'Hazlos pequeños si algo roza.'],
  ['w3', 'Giros de cadera', 'w', 's', 30, '', 'Manos en la cintura y círculos con la cadera a los dos lados.', 'La cadera mueve el puño: despiértala.'],
  ['w4', 'Tobillos', 'w', 's', 30, '', 'Apoya la punta y gira el tobillo. Cambia de pie a la mitad.', 'Con una mano en la pared si te hace falta.'],
  ['w5', 'Balanceo de pierna', 'w', 's', 30, 'cad', 'De lado a una pared, balancea una pierna y luego la otra.', 'El tronco se queda quieto.'],
  ['w6', 'Rotación de tronco', 'w', 's', 30, 'esp', 'Pies en heiko-dachi, gira el tronco con los brazos sueltos.', 'El talón contrario puede levantarse.'],
  ['c1', 'Shiko-dachi mantenido', 'c', 's', 20, 'rod,cad', 'Baja en shiko-dachi y aguanta.', 'Sube un poco si las rodillas se cierran.'],
  ['c2', 'Levantarse de una silla', 'c', 'r', 8, '', 'Siéntate y levántate sin usar las manos.', 'Baja en tres segundos.'],
  ['c3', 'Equilibrio a una pierna', 'c', 't', 20, '', 'Rodilla arriba, como en la mitad de un mae-geri. Ten una pared al lado.', 'Mira un punto fijo.'],
  ['c4', 'Talones arriba', 'c', 'r', 12, '', 'De pie junto a una pared, sube y baja los talones.', 'Baja más despacio de lo que subes.'],
  ['c5', 'Flexiones en la pared o en el suelo', 'c', 'r', 8, 'hom', 'Codos cerca del cuerpo, como en un puño.', 'Cuanto más lejos los pies de la pared, más cuesta.'],
  ['c6', 'Puente de glúteo', 'c', 'r', 12, '', 'Boca arriba, sube la cadera y para un segundo.', 'Aprieta el glúteo, no la espalda.'],
  ['c7', 'Plancha sobre antebrazos', 'c', 's', 20, 'hom', 'Apoya las rodillas si te hace falta.', 'Barriga firme y respiración normal.'],
  ['c9', 'Mae-geri muy lento', 'c', 'l', 4, 'cad', 'Cuatro segundos en subir, estirar, recoger y bajar.', 'Tan bajo como haga falta para no perder el equilibrio.'],
  ['c10', 'Neko-ashi-dachi mantenido', 'c', 't', 20, 'rod', 'Peso atrás y talón de delante levantado.', 'Los hombros no se inclinan.'],
].map((e) => ({ id: e[0], n: e[1], g: e[2], u: e[3], b: e[4], m: e[5] ? e[5].split(',') : [], h: e[6], o: e[7] }));
const MOL = { rod: 'Rodillas', cad: 'Cadera', hom: 'Hombros', esp: 'Espalda' };

const VOC = [['Rei', 'Saludo'], ['Hajime', 'Empezad'], ['Yame', 'Parad'], ['Mokuso', 'Meditación en silencio'], ['Kamae', 'Guardia'], ['Hikite', 'La mano que vuelve a la cadera'], ['Kime', 'Concentrar la energía al final de la técnica'], ['Zanshin', 'Seguir alerta al terminar'], ['Kiai', 'Grito que acompaña a la técnica'], ['Embusen', 'Línea que dibuja un kata en el suelo'], ['Bunkai', 'Aplicación de las técnicas de un kata'], ['Jodan', 'Nivel alto, la cara'], ['Chudan', 'Nivel medio, el tronco'], ['Gedan', 'Nivel bajo'], ['Mae', 'Delante'], ['Yoko', 'Lado'], ['Ushiro', 'Detrás'], ['Migi', 'Derecha'], ['Hidari', 'Izquierda'], ['Uke', 'Defensa'], ['Tsuki o zuki', 'Golpe directo'], ['Uchi', 'Golpe en arco'], ['Geri', 'Patada'], ['Dachi', 'Postura'], ['Oi-zuki', 'Puño del mismo lado que la pierna que avanza'], ['Gyaku-zuki', 'Puño contrario a la pierna adelantada'], ['Shuto', 'Canto de la mano'], ['Tettsui', 'Puño de martillo'], ['Uraken', 'Dorso del puño'], ['Hiji o empi', 'Codo'], ['Hiza', 'Rodilla'], ['Tai-sabaki', 'Mover el cuerpo para salir de la línea'], ['Tokui kata', 'El kata favorito'], ['Obi', 'Cinturón'], ['Karategi', 'El traje de karate'], ['Sensei', 'Profesor'], ['Dojo', 'Sala donde se practica']];

const NUM = ['ichi', 'ni', 'san', 'shi', 'go', 'roku', 'shichi', 'hachi', 'ku', 'ju'], KAN = ['いち', 'に', 'さん', 'し', 'ご', 'ろく', 'しち', 'はち', 'く', 'じゅう'];

/* Desde cero: lo que nadie te explica el primer día */
const CERO = [
  ['Qué necesitas', ['Un hueco de dos por dos metros, sin alfombras sueltas.', 'Ropa cómoda y los pies descalzos. El karategi puede esperar.', 'Una pared o una silla cerca para el equilibrio.', 'Agua y el móvil en un sitio donde lo veas de pie.']],
  ['Cómo cerrar el puño', ['Estira los dedos y dobla las dos primeras falanges.', 'Cierra hasta que las puntas toquen la palma.', 'Pon el pulgar por fuera, encima de los dedos índice y corazón. Nunca dentro.', 'La muñeca queda recta: golpean los nudillos del índice y del corazón.']],
  ['Cómo atarse el cinturón', ['Pon el centro del cinturón en el vientre y pasa los dos extremos por detrás.', 'Crúzalos en la espalda y tráelos delante.', 'Cruza uno sobre otro y pasa el de encima por debajo de todas las vueltas, hacia arriba.', 'Haz un nudo plano: el que sale por arriba baja y rodea al otro.', 'Tira de los dos. Tienen que quedar igual de largos.']],
  ['Cómo se saluda', ['De pie, en musubi-dachi y con las manos en los muslos, inclínate un poco y vuelve.', 'De rodillas, baja primero la rodilla izquierda y después la derecha. Al levantarte, al revés.', 'Se saluda al entrar y al salir del dojo, a tu sensei y a cada compañero.']],
  ['Cuándo parar', ['Si notas dolor en el pecho, mareo o falta de aire, para y pide ayuda.', 'Un dolor agudo en una articulación también es para parar. El cansancio de músculo es normal.', 'No bloquees rodillas ni codos al terminar una técnica.']],
  ['Qué te da esta app y qué no', ['Te enseña los movimientos, el orden de los katas, las combinaciones y la teoría, y te organiza el tiempo.', 'No ve lo que ve un sensei: el contacto, la distancia y el combate se aprenden con otra persona.', 'El cinturón lo da un tribunal. Para 1.er dan la Federación pide licencias, un año de marrón y el aval de un entrenador nacional.']],
];
