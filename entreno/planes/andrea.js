/* Plan de Andrea · propuesta inicial. La app guarda aparte los cambios que hagas en "Editar día". */
window.PLAN = {
  version: "2026-12-23",
  perfil: "andrea",
  nombre: "Andrea",
  titulo: "Glúteo y pierna, 12 semanas",
  objetivo: "Recuperar el ritmo y volver a ganar masa muscular con prioridad en glúteo y pierna, en sesiones de unos 45–55 minutos y con una semana que se adapta a 4 o a 3 días.",
  semanasTotal: 12,
  inicio: null,
  acento: "rojo",
  estilos: ["disciplina", "pastel", "clasico"],
  medidas: ["cintura", "cadera", "muslo", "brazo", "pecho"],
  variantes: [
    { id: "4d", nombre: "4 días", dias: ["d1", "d2", "d3", "d4"], reparto: "Por ejemplo lunes, martes, jueves y sábado. Si puedes, deja un día libre entre el día 3 y el día 4." },
    { id: "3d", nombre: "3 días", dias: ["t1", "t2", "t3"], reparto: "Por ejemplo lunes, miércoles y viernes, con un día de descanso entre sesiones." }
  ],
  bloques: [
    { id: "b1", nombre: "Base", desde: 1, hasta: 4, objetivo: "Coger ritmo, fijar la técnica y los pesos de partida. Nada al fallo." },
    { id: "b2", nombre: "Construcción", desde: 5, hasta: 8, objetivo: "Más carga y, al final, una serie más en los ejercicios de glúteo y pierna que mandan." },
    { id: "b3", nombre: "Consolidación", desde: 9, hasta: 12, objetivo: "Descarga, vuelta y semana de récords." }
  ],
  /* aj: −1 = una serie menos en los ejercicios de 3 o más series · +1 = una serie más en los prioritarios */
  semanas: [
    { rir: "3", aj: -1, nota: "Semana de toma de contacto: una serie menos en los ejercicios de 3 series y todo con 3 repeticiones en reserva. Sirve para fijar los pesos de partida y la técnica de lo que cambia (peso muerto rumano con agarraderas, curl femoral sentado y zancada atrás). Nada al fallo." },
    { rir: "2–3", aj: -1, nota: "Mismas series que la semana pasada. Intenta sacar una repetición más con el mismo peso." },
    { rir: "2", aj: 0, nota: "Ya con todas las series. Los kilos que propone la app salen de lo que registraste." },
    { rir: "2", aj: 0, nota: "Cierra el bloque: busca el tope del rango de repeticiones en los ejercicios principales. Cuando lo consigas en todas las series, la app te sube el peso." },
    { rir: "2", aj: 0, nota: "Empieza el bloque de trabajo: mismo esquema y algo más de carga donde hayas cerrado el rango." },
    { rir: "1–2", aj: 0, nota: "Aprieta un poco más: los aislamientos (curl femoral, abducción, extensión de cuádriceps y laterales) a 1 repetición del fallo." },
    { rir: "1", aj: 1, nota: "Una serie más en hip thrust, peso muerto rumano, hack y extensión 45º. Si duermes mal o vas justa de tiempo, quédate con las series de la semana pasada." },
    { rir: "1", aj: 1, nota: "La semana más dura del bloque. La última serie de cada aislamiento, al fallo técnico." },
    { rir: "3–4", aj: 0, descarga: true, nota: "Descarga: la mitad de series con los mismos pesos y lejos del fallo. Si en las últimas 4 semanas faltaste una semana entera o más, sáltate la descarga y repite la semana 8: el descanso ya lo has hecho." },
    { rir: "1–2", aj: 0, nota: "Vuelta con las series normales. Deberías notar los pesos más ligeros que en la semana 8." },
    { rir: "1", aj: 1, nota: "Una serie más en los principales, como en las semanas 7 y 8." },
    { rir: "0–1", aj: 1, nota: "Semana de récords: busca tu mejor marca de repeticiones en hip thrust, hack y peso muerto rumano con la técnica limpia. Al terminar, haz una copia de seguridad y revisa el progreso antes de decidir el siguiente ciclo." }
  ],
  rutinas: [{
    desde: 1, hasta: 12,
    dias: {
      d1: { titulo: "Glúteo y femoral", foco: "El día pesado: hip thrust y peso muerto rumano", grupo: "gf", ejercicios: [
        { id: "ht", nombre: "Hip thrust con barra", series: 3, lo: 6, hi: 8, inc: 5, descanso: 150, prio: true, nota: "Barbilla recogida, costillas abajo y 1 segundo de pausa arriba." },
        { id: "rdl", nombre: "Peso muerto rumano con barra", series: 3, lo: 8, hi: 10, inc: 5, descanso: 150, prio: true, nota: "Con agarraderas (straps), para que manden el glúteo y el femoral y no el agarre. Empieza con 30–40 kg y sube hasta quedarte a 3 repeticiones del fallo. Cadera atrás, espalda neutra y la barra pegada a las piernas hasta media tibia." },
        { id: "bulg", nombre: "Sentadilla búlgara sesgo glúteo", series: 2, lo: 8, hi: 10, inc: 2.5, unidad: "por mano", lado: true, descanso: 120, nota: "Paso largo, tronco algo inclinado hacia delante y empuja con el talón. Series por pierna." },
        { id: "cfs", nombre: "Curl femoral sentado", series: 3, lo: 8, hi: 12, inc: 5, descanso: 75, nota: "Sentado, el femoral trabaja estirado y crece más que tumbado. Si tu gimnasio solo tiene el tumbado, úsalo aquí también." },
        { id: "abd", nombre: "Abducción en máquina", series: 2, lo: 15, hi: 20, inc: 5, descanso: 60, nota: "Tronco algo inclinado hacia delante y 1 segundo con las piernas abiertas." }
      ] },
      d2: { titulo: "Tren superior", foco: "Espalda, hombro, pecho y brazos", grupo: "ts", ejercicios: [
        { id: "jal", nombre: "Jalón al pecho", series: 3, lo: 8, hi: 10, inc: 5, descanso: 120, nota: "Baja los hombros antes de tirar y lleva la barra al pecho alto sin balancearte." },
        { id: "pinc", nombre: "Press inclinado con mancuernas", series: 3, lo: 8, hi: 12, inc: 2.5, unidad: "por mano", descanso: 120, nota: "Banco a 30–45º. El salto de mancuerna es grande: no subas de peso hasta hacer 12 repeticiones en todas las series." },
        { id: "remo", nombre: "Remo Gironda", series: 3, lo: 8, hi: 12, inc: 5, descanso: 120, nota: "Pecho alto, tira con los codos y estira bien al volver." },
        { id: "mil", nombre: "Press militar con mancuernas", series: 2, lo: 8, hi: 12, inc: 2.5, unidad: "por mano", descanso: 120, nota: "Sentada, con la espalda apoyada. Baja a 2 series porque el hombro anterior ya trabaja en el press inclinado." },
        { id: "lat", nombre: "Elevaciones laterales", series: 3, lo: 12, hi: 20, inc: 1, unidad: "por mano", descanso: 60, nota: "Con mancuernas o en polea. Sube hasta la altura del hombro sin encoger el cuello." },
        { id: "curl", nombre: "Curl de bíceps", series: 2, lo: 8, hi: 12, inc: 1, unidad: "por mano", descanso: 60, nota: "En superserie con el tríceps para ahorrar tiempo: una serie de cada y descansas." },
        { id: "tri", nombre: "Tríceps en polea", series: 2, lo: 10, hi: 15, inc: 2.5, descanso: 60, nota: "Codos pegados al costado y extiende del todo." }
      ] },
      d3: { titulo: "Cuádriceps y glúteo", foco: "Hack profundo, hip thrust ligero y prensa", grupo: "cg", ejercicios: [
        { id: "hack", nombre: "Hack squat", series: 3, lo: 6, hi: 10, inc: 2.5, unidad: "por lado", descanso: 150, prio: true, nota: "Baja todo lo que puedas sin despegar la cadera del respaldo: la sentadilla profunda trabaja el glúteo tanto como el hip thrust. Mismo peso en todas las series." },
        { id: "ht2", nombre: "Hip thrust 2ble", series: 3, lo: 8, hi: 12, inc: 5, descanso: 120, nota: "Tu variante de siempre, más ligera que la del día pesado y con 1 segundo de pausa arriba. Si la llamas de otra forma, toca el nombre y cámbialo." },
        { id: "prensa", nombre: "Prensa 45º", series: 2, lo: 8, hi: 12, inc: 10, descanso: 120, nota: "Pies a media altura y recorrido completo sin despegar la zona lumbar." },
        { id: "extc", nombre: "Extensión de cuádriceps", series: 3, lo: 10, hi: 15, inc: 5, descanso: 75, nota: "Aguanta 1 segundo arriba y baja lento." },
        { id: "abd", nombre: "Abducción en máquina", series: 2, lo: 15, hi: 20, inc: 5, descanso: 60 },
        { id: "abs", nombre: "Abdomen: crunch en polea o máquina", series: 2, lo: 10, hi: 15, inc: 5, descanso: 60, nota: "Enrolla la columna llevando el pecho hacia la pelvis, sin tirar con los brazos." }
      ] },
      d4: { titulo: "Glúteo y femoral ligero, más espalda y hombro", foco: "Glúteo estirado, bombeo y un toque de torso", grupo: "gf2", ejercicios: [
        { id: "e45", nombre: "Extensión 45º sesgo glúteo", series: 3, lo: 10, hi: 15, inc: 2.5, descanso: 90, prio: true, nota: "Espalda redondeada arriba, puntas hacia fuera y aprieta el glúteo sin hiperextender la zona lumbar. Mancuerna pegada al pecho." },
        { id: "zan", nombre: "Zancada atrás en Smith sesgo glúteo", series: 2, lo: 8, hi: 12, inc: 5, lado: true, descanso: 120, nota: "Sustituye al pull-through, que repetía el gesto de la extensión 45º. Paso largo hacia atrás y tronco algo inclinado. Si prefieres el pull-through, cámbialo en «Editar día»." },
        { id: "cft", nombre: "Curl femoral tumbado", series: 3, lo: 10, hi: 15, inc: 5, descanso: 75, nota: "Aquí buscas 10–15 repeticiones: empieza una placa por debajo de la que usas a 8–12." },
        { id: "pat", nombre: "Patada de glúteo en polea", series: 2, lo: 10, hi: 15, inc: 2.5, lado: true, descanso: 45, nota: "Sin arquear la zona lumbar. Series por pierna, sin descanso entre una y otra." },
        { id: "abd", nombre: "Abducción en máquina", series: 3, lo: 15, hi: 20, inc: 5, descanso: 60, nota: "En máquina o en polea." },
        { id: "remom", nombre: "Remo en máquina con pecho apoyado", series: 2, lo: 10, hi: 12, inc: 5, descanso: 90, opc: true, nota: "Segundo estímulo de espalda de la semana. Si vas justa de tiempo, es lo primero que puedes quitar." },
        { id: "lat", nombre: "Elevaciones laterales", series: 2, lo: 15, hi: 20, inc: 1, unidad: "por mano", descanso: 60, opc: true }
      ] },
      t1: { titulo: "Glúteo y femoral", foco: "El día pesado, con el jalón al final", grupo: "gf", ejercicios: [
        { id: "ht", nombre: "Hip thrust con barra", series: 3, lo: 6, hi: 8, inc: 5, descanso: 150, prio: true, nota: "Barbilla recogida, costillas abajo y 1 segundo de pausa arriba." },
        { id: "rdl", nombre: "Peso muerto rumano con barra", series: 3, lo: 8, hi: 10, inc: 5, descanso: 150, prio: true, nota: "Con agarraderas (straps). Empieza con 30–40 kg y sube hasta quedarte a 3 repeticiones del fallo. Cadera atrás, espalda neutra y la barra pegada a las piernas." },
        { id: "bulg", nombre: "Sentadilla búlgara sesgo glúteo", series: 2, lo: 8, hi: 10, inc: 2.5, unidad: "por mano", lado: true, descanso: 120, nota: "Paso largo, tronco algo inclinado hacia delante y empuja con el talón. Series por pierna." },
        { id: "cfs", nombre: "Curl femoral sentado", series: 3, lo: 8, hi: 12, inc: 5, descanso: 75, nota: "Si tu gimnasio solo tiene el tumbado, úsalo aquí también." },
        { id: "abd", nombre: "Abducción en máquina", series: 3, lo: 15, hi: 20, inc: 5, descanso: 60, nota: "Tronco algo inclinado hacia delante y 1 segundo con las piernas abiertas." },
        { id: "jal", nombre: "Jalón al pecho", series: 3, lo: 8, hi: 10, inc: 5, descanso: 120, nota: "Va aquí para que el día de tren superior no se alargue." }
      ] },
      t2: { titulo: "Tren superior y glúteo ligero", foco: "El día de torso, con dos ejercicios de glúteo al final", grupo: "ts", ejercicios: [
        { id: "pinc", nombre: "Press inclinado con mancuernas", series: 3, lo: 8, hi: 12, inc: 2.5, unidad: "por mano", descanso: 120, nota: "Banco a 30–45º. No subas de peso hasta hacer 12 repeticiones en todas las series." },
        { id: "remo", nombre: "Remo Gironda", series: 3, lo: 8, hi: 12, inc: 5, descanso: 120, nota: "Pecho alto, tira con los codos y estira bien al volver." },
        { id: "mil", nombre: "Press militar con mancuernas", series: 2, lo: 8, hi: 12, inc: 2.5, unidad: "por mano", descanso: 120 },
        { id: "lat", nombre: "Elevaciones laterales", series: 3, lo: 12, hi: 20, inc: 1, unidad: "por mano", descanso: 60 },
        { id: "curl", nombre: "Curl de bíceps", series: 2, lo: 8, hi: 12, inc: 1, unidad: "por mano", descanso: 60, nota: "En superserie con el tríceps." },
        { id: "tri", nombre: "Tríceps en polea", series: 2, lo: 10, hi: 15, inc: 2.5, descanso: 60 },
        { id: "e45", nombre: "Extensión 45º sesgo glúteo", series: 3, lo: 10, hi: 15, inc: 2.5, descanso: 90, prio: true, nota: "Glúteo sin cargar el cuádriceps, para llegar fresca al día 3." },
        { id: "pat", nombre: "Patada de glúteo en polea", series: 2, lo: 10, hi: 15, inc: 2.5, lado: true, descanso: 45, opc: true, nota: "Si vas justa de tiempo, es lo primero que puedes quitar." }
      ] },
      t3: { titulo: "Cuádriceps y glúteo", foco: "Hack profundo, hip thrust ligero y femoral", grupo: "cg", ejercicios: [
        { id: "hack", nombre: "Hack squat", series: 3, lo: 6, hi: 10, inc: 2.5, unidad: "por lado", descanso: 150, prio: true, nota: "Baja todo lo que puedas sin despegar la cadera del respaldo. Mismo peso en todas las series." },
        { id: "ht2", nombre: "Hip thrust 2ble", series: 3, lo: 8, hi: 12, inc: 5, descanso: 120, nota: "Tu variante de siempre, con 1 segundo de pausa arriba." },
        { id: "prensa", nombre: "Prensa 45º", series: 2, lo: 8, hi: 12, inc: 10, descanso: 120 },
        { id: "extc", nombre: "Extensión de cuádriceps", series: 3, lo: 10, hi: 15, inc: 5, descanso: 75 },
        { id: "cft", nombre: "Curl femoral tumbado", series: 2, lo: 10, hi: 15, inc: 5, descanso: 75, nota: "Segundo estímulo de femoral de la semana." },
        { id: "abd", nombre: "Abducción en máquina", series: 2, lo: 15, hi: 20, inc: 5, descanso: 60 },
        { id: "abs", nombre: "Abdomen: crunch en polea o máquina", series: 2, lo: 10, hi: 15, inc: 5, descanso: 60 }
      ] }
    }
  }],
  /* La tabla que traías, para comparar el reparto de series */
  anterior: {
    nombre: "Tu tabla anterior (4 días)",
    dias: [
      [["Hip thrust", 3], ["Peso muerto rumano", 3], ["Sentadilla búlgara sesgo glúteo", 2], ["Curl femoral tumbado", 3], ["Extensión 45º sesgo glúteo", 2], ["Abducción en máquina", 2]],
      [["Jalón al pecho", 3], ["Remo Gironda", 3], ["Press inclinado con mancuernas", 2], ["Press militar", 3], ["Elevaciones laterales", 3], ["Curl de bíceps", 2], ["Tríceps en polea", 2]],
      [["Hack squat", 3], ["Hip thrust 2ble", 3], ["Prensa 45º", 3], ["Sentadilla búlgara sesgo cuádriceps", 2], ["Extensión de cuádriceps", 3], ["Abducción en máquina", 2], ["Abdomen", 2]],
      [["Extensión 45º sesgo glúteo", 3], ["Pull-through", 3], ["Curl femoral tumbado", 3], ["Patada de glúteo en polea", 2], ["Abducción en máquina", 3]]
    ]
  },
  cambios: [
    "Se queda lo que funciona: hip thrust, hack, peso muerto rumano, búlgara, curl femoral, abducción y tus rangos de repeticiones. Cambian el reparto, el orden y la forma de progresar.",
    "Glúteo: tu tabla sumaba 30 series semanales (1 por cada serie directa y media por las indirectas), una cifra muy alta para arrancar. La nueva empieza en 20 series, pasa a 25,5 desde la semana 3 y llega a 29,5 en las semanas duras: menos cantidad de entrada y más carga y progresión. Tu día 4 tenía tres ejercicios ligeros del mismo gesto (extensión 45º, pull-through y patada); el pull-through deja su sitio a una zancada atrás, que carga el glúteo estirado y con más peso.",
    "Peso muerto rumano: ahora lo limita el agarre y no el glúteo. Con agarraderas pasa a ser el segundo ejercicio fuerte del día 1, que es donde más margen de mejora tienes.",
    "Día 3: sale la búlgara de cuádriceps (ya hay hack, prensa y extensión) y la prensa baja a 2 series. La sesión se acorta sin perder estímulo.",
    "Tren superior: el press inclinado sube de 2 a 3 series y el militar baja de 3 a 2. Con 4 días, la espalda y el hombro reciben un segundo estímulo corto el día 4.",
    "Progresión: tu tabla no tenía regla. Ahora cada ejercicio tiene un rango; cuando llegas al tope en todas las series, sube el peso y vuelves a la parte baja del rango.",
    "Semana de 3 días: el tren superior va en el día 2 junto a dos ejercicios de glúteo que no cansan el cuádriceps, y el jalón pasa al día 1 para repartir el tiempo. Conserva el 90 % de las series de glúteo, cuádriceps y femoral de la semana de 4."
  ],
  porque: [
    "El volumen manda, pero cada serie extra rinde menos. En la mayor revisión disponible (67 estudios, 2.058 personas), más series semanales dan más músculo y más fuerza con rendimientos decrecientes (Pelland 2024). Por eso tu prioridad, el glúteo, lleva el volumen alto y el resto se queda en dosis moderada.",
    "No existe un «volumen máximo para mujeres» fiable. El único estudio que lo buscó en mujeres entrenadas (Barbalho 2019) está cuestionado por patrones de datos improbables, y otros dos trabajos del mismo grupo se retractaron, así que no lo uso. Lo sólido: con el mismo programa, mujeres y hombres ganan el mismo porcentaje de músculo (Refalo 2025, 29 estudios).",
    "Recuperación. En mujeres y hombres entrenados, la fuerza y las agujetas se recuperaron al mismo ritmo después de entrenar; ellas hicieron casi el doble de repeticiones en un protocolo de series repetidas, es decir, se recuperan antes entre series (Nuckols 2026, solo en press banca: es una pista, no una ley). Una revisión de 34 estudios encuentra diferencias pequeñas o nulas (Amdi 2025). En la práctica: 2–3 minutos de descanso en hip thrust, rumano y hack, y 45–75 segundos en los accesorios.",
    "No periodizo por el ciclo menstrual. La evidencia actual no muestra que la fase cambie la fuerza ni las adaptaciones al entrenamiento (Colenso-Semple 2023). Si un día vas peor, lo regula el RIR: mismo esfuerzo con menos kilos.",
    "El esfuerzo se mide en repeticiones en reserva (RIR). Acercarse al fallo ayuda a la hipertrofia y casi no cambia la fuerza (Robinson 2024). Las primeras semanas van a RIR 3–2 y el fallo se reserva para la última serie de los aislamientos al final de cada bloque.",
    "Entrenar 3 días no es entrenar peor. Con las mismas series semanales, repartirlas en más o menos días apenas cambia la hipertrofia (Pelland 2024). La semana de 3 días conserva casi todo el trabajo de glúteo y pierna; solo salen sesiones algo más largas.",
    "Glúteo desde tres ángulos: carga alta con el glúteo acortado (hip thrust), estirado (peso muerto rumano, búlgara, zancada y hack profundo) y abducción. El hip thrust y la sentadilla dieron el mismo crecimiento de glúteo en 9 semanas (Plotkin 2023, en principiantes), así que el hack profundo cuenta como trabajo de glúteo y no hace falta un tercer hip thrust pesado.",
    "Femoral: curl sentado en el día principal. Con la cadera flexionada el músculo trabaja estirado y creció más que tumbado, +14 % frente a +9 % en 12 semanas (Maeo 2021). El tumbado se queda en el otro día.",
    "Agarraderas en el peso muerto rumano: en mujeres entrenadas permitieron más repeticiones y menos fatiga de agarre (Trahey 2023).",
    "Los parones no borran lo ganado. Tras 10 semanas sin entrenar, lo perdido volvió rápido y el resultado final fue el mismo que sin parar (Halonen 2024). Faltar una semana no estropea nada: si llevas 3 semanas o más sin hacer un ejercicio, la app te propone un 10 % menos de carga y sigues.",
    "Una sola descarga, en la semana 9, y la puedes saltar. Una semana de descanso a mitad de programa no mejoró la hipertrofia y restó algo de fuerza frente a seguir entrenando (Coleman 2024). Sirve para llegar fresca al último bloque.",
    "Sesiones cortas. Para progresar basta un mínimo de unas 4 series semanales por grupo muscular, y las superseries de músculos opuestos recortan el tiempo a la mitad sin perder volumen (Iversen 2021). Por eso el tren superior va en dosis baja y con bíceps y tríceps en superserie."
  ],
  fuentes: [
    { t: "Pelland et al. 2024 · Dosis-respuesta de volumen y frecuencia semanal (meta-regresiones, 67 estudios)", u: "https://sportrxiv.org/index.php/server/preprint/view/460" },
    { t: "Refalo et al. 2025 · Diferencias entre sexos en la ganancia de músculo (meta-análisis, PeerJ)", u: "https://peerj.com/articles/19042" },
    { t: "Nuckols et al. 2026 · Sexo, fatiga y recuperación tras entrenar fuerza (PeerJ)", u: "https://peerj.com/articles/20542" },
    { t: "Amdi et al. 2025 · Diferencias de sexo en la fatiga en personas entrenadas (revisión, Int J Sports Med)", u: "https://www.thieme-connect.de/products/ejournals/abstract/10.1055/a-2563-9449" },
    { t: "Colenso-Semple et al. 2023 · La fase del ciclo menstrual no cambia la fuerza ni las adaptaciones", u: "https://www.frontiersin.org/articles/10.3389/fspor.2023.1054542" },
    { t: "Robinson et al. 2024 · Proximidad al fallo, fuerza e hipertrofia (Sports Med)", u: "https://rke.abertay.ac.uk/en/publications/exploring-the-dose-response-relationship-between-estimated-resist/" },
    { t: "Plotkin et al. 2023 · Hip thrust frente a sentadilla: mismo crecimiento de glúteo", u: "https://www.frontiersin.org/journals/physiology/articles/10.3389/fphys.2023.1279170/full" },
    { t: "Maeo et al. 2021 · Curl femoral sentado frente a tumbado", u: "https://pubmed.ncbi.nlm.nih.gov/33009197/" },
    { t: "Trahey et al. 2023 · Agarraderas en el peso muerto en mujeres", u: "https://pubmed.ncbi.nlm.nih.gov/37729509/" },
    { t: "Halonen et al. 2024 · Entrenar con un parón de 10 semanas frente a no parar", u: "https://pubmed.ncbi.nlm.nih.gov/39364857/" },
    { t: "Coleman et al. 2024 · Efecto de una semana de descarga (PeerJ)", u: "https://peerj.com/articles/16777" },
    { t: "Iversen et al. 2021 · Programas eficientes en tiempo para fuerza e hipertrofia (Sports Med)", u: "https://pubmed.ncbi.nlm.nih.gov/34125411/" },
    { t: "Retraction Watch 2020 · Petición de retractación de siete artículos de Barbalho", u: "https://retractionwatch.com/2020/07/21/calling-exercise-data-atypical-improbable-and-to-put-it-bluntly-pretty-weird-sleuths-call-for-seven-retractions/" },
    { t: "Zourdos et al. 2016 · Escala de esfuerzo basada en repeticiones en reserva", u: "https://openrepository.aut.ac.nz/items/efef3b25-6701-4fb5-bb82-55fcd2a26027" }
  ]
};
