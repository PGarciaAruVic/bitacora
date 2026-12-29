// Todo lo que cambia en la tienda esta aqui. No poner nunca rutas de archivos de pago.
// pago: enlace de compra de cada historia. Vacio = el boton avisa de que la tienda aun no cobra.
// ep: episodios que se ven gratis en la web (solo el 1 y el 2).
// pag 0 y muestra vacia = el libro aun se esta escribiendo.
// completo: true cuando el video de la historia entera este listo para descargar.
const TIENDA={precio:'1,99 €',cuenta:'',abierta:false};
const HISTORIAS=[
{id:'noventa',t:'Noventa noches contigo',g:'Romance por contrato en un hotel de Madrid',autora:'Vega Valdeluna',pag:143,muestra:'Leer gratis los dos primeros capítulos',
 s:'Marta restaura cuadros y debe ochenta y seis mil euros. Jaime necesita estar casado noventa noches para que el hotel de su familia no acabe en manos de su primo, y le ofrece pagar la deuda. Ella odia ese apellido, porque en ese hotel llamaron ladrona a su madre. Dice que sí para ver los cuadros de cerca. Él sabe quién es ella y no se lo cuenta.',
 q:'Cuando me dijo cómo se llamaba, yo tenía un bisturí en la mano y a san Jerónimo con media barba limpia.',ep:[],completo:false,pago:''},
{id:'rey',t:'El rey que no podía tocarme',g:'Fantasía romántica con una maldición de hielo',autora:'Vega Valdeluna',pag:0,muestra:'',
 s:'Todo lo que toca el rey Beltrán se hiela. Mencía lo agarra de las manos en mitad de una plaza y no le pasa nada. Él se la lleva a palacio y ella acepta porque alguien de allí mató a su hermana. Cada minuto que pasan tocándose, algo despierta debajo del hielo.',
 q:'',ep:[],completo:false,pago:''},
{id:'padrino',t:'Mi ex es el padrino',g:'Comedia romántica en un pueblo gallego',autora:'Vega Valdeluna',pag:0,muestra:'',
 s:'Sabela hace la tarta de la boda de su mejor amiga. Brais, que la dejó plantada hace seis años, es el padrino. Tienen una semana, una sola cocina y un pueblo de cuatrocientos doce vecinos que ya ha empezado a apostar.',
 q:'',ep:[],completo:false,pago:''},
{id:'amor',t:'Amor de temporada',g:'Telenovela de enredo, protagonizada por fruta',autora:'Vega Valdeluna',pag:0,muestra:'',
 s:'La víspera de su boda, Rosalinda del Fresal descubre a su prometido con su mejor amiga y lo echa de casa. Esa misma noche se entera de que, si no se casa con él, pierde la finca de su padre. Ella es una fresa. Él, un mango.',
 q:'',ep:[],completo:false,pago:''},
{id:'peso',t:'Peso neto',g:'Novela policíaca para adultos, en los olivares de Jaén',autora:'',pag:181,muestra:'Leer gratis el comienzo',
 s:'Un remolque de aceituna pasa la noche encima de la báscula de una cooperativa de Jaén. Por la mañana, al descargarlo, cae el cadáver del jefe de bodega, y la báscula no ha apuntado ni un kilo de más. La sargento primero Robles ya estuvo en ese patio hace seis años. En la cabina del tractor había un hombre, y nadie se lo ha dicho.',
 q:'Entonces, bajo la aceituna, alguien tosió.',ep:[],completo:false,pago:''}
];
