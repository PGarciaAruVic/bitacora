// Fotos reales con licencia. t qué se ve, au autor, l licencia, u página
const W_='https://commons.wikimedia.org/wiki/File:',C0=['CC0','https://creativecommons.org/publicdomain/zero/1.0/deed.es'],B4=['CC BY 4.0','https://creativecommons.org/licenses/by/4.0/deed.es'],LB=(n,t,x='Reinebringen')=>({t,au:'Lukas Beck',l:B4,u:W_+n});
const FOT={
invierno:{t:'Cabañas en Flakstad, con nieve',au:'Andreea Chidu',l:C0,u:W_+'Cabins_(Unsplash).jpg'},
lago:{t:'Orilla en Flakstad, final del invierno',au:'Federico Bottos',l:C0,u:W_+'Lofoten,_Norway_(Unsplash_Vtii5AjWNIQ).jpg'},
hielo:{t:'Hielo en la orilla, Lofoten',au:'Johannes Groll',l:C0,u:W_+'Bottom_of_mountain_snow_pond_(Unsplash).jpg'},
aurora:{t:'Aurora sobre Lofoten',au:'Johannes Groll',l:C0,u:W_+'Lofoten,_Norway_(Unsplash_dVV1h3odR9s).jpg'},
verano:LB('Reine_Gravdalsbukta_lub_2025-07-21_img01.jpg','Reine desde Gravdalsbukta, en julio'),
reine:LB('Reine_Gravdalsbukta_lub_2025-07-21_img03.jpg','Bahía de Reine, en julio'),
escaleras:LB('Moskenes_Reinebringen_lub_2025-07-21_img14_Aufstieg.jpg','Escalones de Reinebringen'),
fiordo:LB('Moskenes_Reinebringen_lub_2025-07-21_img02_Aussicht.jpg','Reinefjorden desde Reinebringen'),
aereo:LB('Moskenes_Reinebringen_lub_2025-07-21_img05_Aussicht.jpg','Reine desde Reinebringen'),
carretera:LB('Moskenes_Reinebringen_lub_2025-07-21_img07_Aussicht.jpg','La carretera E10 entre las islas de Reine')};
const DEL={reine:'reine',rbr:'escaleras',bunes:'fiordo',ramb:'invierno',skag:'invierno'};
