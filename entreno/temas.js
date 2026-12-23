/* Apps de entreno · estilos visuales. Cada app ofrece los suyos (PLAN.estilos); el primero es el que trae puesto.
   tema: claro u oscuro con el que abre · acentos: [id, nombre, color de la muestra] · fotos: archivo de img/ para la portada,
   el plan, el final del entreno (también en Progreso), el entreno libre (también en Cuerpo) y cada tipo de día (el «grupo» del plan) · creditos: [título, autor, página original y, si su autor lo pide,
   su web] de cada foto, que la app enseña en «Más». Todas son CC BY 2.0; el detalle de cada una está en img/CREDITOS.md.
   Opcionales, para la portada: collage (las fotos que la componen, de izquierda a derecha y de arriba abajo), rotulos (frase suelta sobre una de ellas),
   neon (cartel luminoso, una línea por palabra o grupo, sobre la última) y marca (dibujo propio encima del nombre del estilo). */
window.TEMAS = {
  disciplina: {
    nombre: "Disciplina", tema: "oscuro", color: "Color",
    acentos: [["lino", "Lino", "#DCCFBC"], ["vela", "Vela", "#E8C069"], ["cafe", "Café", "#CB9468"], ["rosa", "Rosa palo", "#DFAFA9"]],
    saludo: () => "Disciplina",
    collage: ["portada", "mancuernas", "plan", "cafe", "libre", "sala"],
    rotulos: { portada: "a la primera", cafe: "primero, café" },
    neon: ["No lo", "sueñes,", "entrénalo"],
    fotos: { portada: "disciplina/portada.jpg", mancuernas: "disciplina/mancuernas.jpg", plan: "disciplina/plan.jpg", cafe: "disciplina/cafe.jpg", libre: "disciplina/libre.jpg", sala: "disciplina/sala.jpg", gf: "disciplina/gf.jpg", ts: "disciplina/ts.jpg", cg: "disciplina/cg.jpg", gf2: "disciplina/gf2.jpg", fin: "disciplina/fin.jpg" },
    creditos: {
      portada: ["Comfyness", "Guilherme Tavares", "https://www.flickr.com/photos/guitavares/3929606859"],
      mancuernas: ["Weights", "Christopher Adams", "https://www.flickr.com/photos/christopheradams/8192810093"],
      plan: ["Another day at the desk.", "young shanahan", "https://www.flickr.com/photos/youngshanahan/20226449002"],
      cafe: ["Early morning tea", "Stephen Cummings", "https://www.flickr.com/photos/spcummings/2798604222"],
      libre: ["treadmill", "Jeff Blackler", "https://www.flickr.com/photos/uprating/11140836255"],
      sala: ["20130414_-17", "Goksan Ozman", "https://www.flickr.com/photos/goksanozman/9105693515"],
      gf: ["1x5x275", "Kid Clutch", "https://www.flickr.com/photos/30901506@N06/8575341709"],
      ts: ["Gym equipment at Kittitian Hill", "St Kitts & Nevis Government", "https://www.flickr.com/photos/skngov/14651690601"],
      cg: ["Gregory Commons", "Walter Burns", "https://www.flickr.com/photos/hobokencondos/3731479779"],
      gf2: ["Day 47: Weights", "Keith McDuffee", "https://www.flickr.com/photos/gudlyf/6889488365"],
      fin: ["Sự êm dịu của gia đình", "Giang Đông Du", "https://www.flickr.com/photos/nhatgiangphoto/15257383437"]
    }
  },
  pastel: {
    nombre: "Pastel", tema: "claro", color: "Color",
    acentos: [["rosa", "Rosa", "#F6A6C1"], ["lila", "Lila", "#CDB5F2"], ["menta", "Menta", "#A5DEC6"], ["melocoton", "Melocotón", "#FFC3A1"], ["cielo", "Cielo", "#A9D2F5"]],
    saludo: (plan) => "Hola, " + plan.nombre,
    hecha: "corazon",
    fotos: { portada: "pastel/portada.jpg", gf: "pastel/gf.jpg", ts: "pastel/ts.jpg", cg: "pastel/cg.jpg", gf2: "pastel/gf2.jpg", plan: "pastel/plan.jpg", fin: "pastel/fin.jpg", libre: "pastel/libre.jpg" },
    creditos: {
      portada: ["Fitness Equipment Weights 3kg", "Jonathan Rolande", "https://www.flickr.com/photos/jonathanrolande/16687985374", "http://jonathanrolande.co.uk/"],
      gf: ["Weights", "Christopher Adams", "https://www.flickr.com/photos/christopheradams/8192810093"],
      ts: ["Free weight close up", "sportsandsocial", "https://www.flickr.com/photos/sportsandsocial/2945528116"],
      cg: ["40kg", "Naoharu", "https://www.flickr.com/photos/s_naoharu/4863277090"],
      gf2: ["Day 47: Weights", "Keith McDuffee", "https://www.flickr.com/photos/gudlyf/6889488365"],
      plan: ["陽明山-淡水-櫻花", "Sinchen.Lin", "https://www.flickr.com/photos/linsinchen/8466255197"],
      fin: ["Crystal Pink", "Sharon Mollerus", "https://www.flickr.com/photos/clairity/1234603480"],
      libre: ["Pollen - it's the bees knees.", "Peter Halling Hilborg", "https://www.flickr.com/photos/philborg/13819950053"]
    }
  },
  winter: {
    nombre: "Winter arc", tema: "oscuro", color: "Color",
    acentos: [["nieve", "Nieve", "#F2F6FC"], ["hielo", "Hielo", "#9ACBF7"], ["aurora", "Aurora", "#7FE0C3"], ["brasa", "Brasa", "#FF9166"]],
    saludo: () => "Winter arc",
    /* una barra cargada que, en medio, se levanta como una cumbre */
    marca: '<svg viewBox="0 0 120 58" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 42h31L54 9l9 14 6-8 17 27h31"/><path d="M45.5 23l6.5 5.5 5-5 5 4.5" stroke-width="2.6"/><path d="M15.5 29v26M24.5 34v16M104.5 29v26M95.5 34v16" stroke-width="5.5"/></svg>',
    fotos: { portada: "winter/portada.jpg", push: "winter/push.jpg", pull: "winter/pull.jpg", legs: "winter/legs.jpg", torso: "winter/torso.jpg", opc: "winter/opc.jpg", plan: "winter/plan.jpg", fin: "winter/fin.jpg", libre: "winter/libre.jpg" },
    creditos: {
      portada: ["20070204_glatten-5", "Franco Pecchio", "https://www.flickr.com/photos/aiace/380428393/"],
      push: ["20040523_bortelhorn08", "Franco Pecchio", "https://www.flickr.com/photos/aiace/113318321"],
      pull: ["paso antes del camp. alto alpamayo", "Cristian Ordenes", "https://www.flickr.com/photos/rastachango/2842701643"],
      legs: ["IMG_0018", "Franco Pecchio", "https://www.flickr.com/photos/aiace/130402461/"],
      torso: ["Cascade à Heas", "Jean-Baptiste Bellet", "https://www.flickr.com/photos/jibees/5421462037"],
      opc: ["matterhorn", "paula le dieu", "https://www.flickr.com/photos/deity/8601350294"],
      plan: ["DS1_8904-08_HDR_Monte_Rosa_Glacier", "Christoph Koch", "https://www.flickr.com/photos/christoph_koch/5127241330/"],
      fin: ["IMG_3740", "LinuxMaster Club", "https://www.flickr.com/photos/linuxmasterclub/14352884209"],
      libre: ["Midas skinnaa auringonpaisteessa Payannelle", "Heikki Rauhala", "https://www.flickr.com/photos/hvrauhal/389359985"]
    }
  },
  clasico: {
    nombre: "Clásico", tema: "auto", color: "Color de los discos",
    acentos: [["rojo", "Rojo", "#C22F28"], ["azul", "Azul", "#1F5FBF"], ["amarillo", "Amarillo", "#E3B009"], ["verde", "Verde", "#1B7341"]]
  }
};
