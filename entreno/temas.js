/* Apps de entreno · estilos visuales. Cada app ofrece los suyos (PLAN.estilos); el primero es el que trae puesto.
   tema: claro u oscuro con el que abre · acentos: [id, nombre, color de la muestra] · fotos: archivo de img/ para la portada,
   el plan, el final del entreno (también en Progreso), el entreno libre (también en Cuerpo) y cada tipo de día (el «grupo» del plan) · creditos: [título, autor, página original y, si su autor lo pide,
   su web] de cada foto, que la app enseña en «Más». Todas son CC BY 2.0; el detalle de cada una está en img/CREDITOS.md. */
window.TEMAS = {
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
    acentos: [["hielo", "Hielo", "#8CC4F2"], ["aurora", "Aurora", "#6FDDBF"], ["brasa", "Brasa", "#FF8F52"], ["acero", "Acero", "#E6ECF2"]],
    saludo: () => "Winter arc",
    fotos: { portada: "winter/portada.jpg", push: "winter/push.jpg", pull: "winter/pull.jpg", legs: "winter/legs.jpg", torso: "winter/torso.jpg", opc: "winter/opc.jpg", plan: "winter/plan.jpg", fin: "winter/fin.jpg", libre: "winter/libre.jpg" },
    creditos: {
      portada: ["Tunnel View, Yosemite, on a snowy morning", "Robbie Shade", "https://www.flickr.com/photos/rjshade/13554962825"],
      push: ["Kurzhantel", "Tobias Häring", "https://www.flickr.com/photos/apfelfred/4733281802"],
      pull: ["Workout", "Carlos Varela", "https://www.flickr.com/photos/c32/3173303193"],
      legs: ["weighing on my mind", "frankieleon", "https://www.flickr.com/photos/armydre2008/3772900831"],
      torso: ["No pain, no gain.", "dforseckorive", "https://www.flickr.com/photos/dforseckorive/15085018985"],
      opc: ["Ever Watchful", "USFWS / Tony and Ann Hough, National Elk Refuge volunteers", "https://www.flickr.com/photos/usfwsmtnprairie/16250745767"],
      plan: ["153", "Sergey Norin", "https://www.flickr.com/photos/5nap/5252205391"],
      fin: ["Agui du midi", "Martin F", "https://www.flickr.com/photos/marts-pics/23568541"],
      libre: ["from kalpa- the mountains--Himachal Pradesh", "ASIM KUMAR CHAUDHURI", "https://www.flickr.com/photos/asianu/4708738987"]
    }
  },
  clasico: {
    nombre: "Clásico", tema: "auto", color: "Color de los discos",
    acentos: [["rojo", "Rojo", "#C22F28"], ["azul", "Azul", "#1F5FBF"], ["amarillo", "Amarillo", "#E3B009"], ["verde", "Verde", "#1B7341"]]
  }
};
