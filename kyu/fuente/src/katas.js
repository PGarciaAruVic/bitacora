/* ================= KATAS =================
   Cada línea: número, dirección acumulada, postura:pie de delante, pie que se mueve, técnica:brazo (ver motor.js).
   Contrastados con Seishin-Kan (Shito-ryu) y con los tutoriales de Haki Karate. */
const KATA = {
  juni: { st: 'heiko', yoi: 'yoi', p: `
1 90 zenkutsu:i <i gedan:i
2 90 moto:d <d zuki:d
3 -90 zenkutsu:d <d gedan:d
4 -90 moto:i <i zuki:i
5 0 zenkutsu:i <i gedan:i
6 0 moto:d <d zuki:d
7 0 moto:i <i zuki:i
8 0 moto:d <d zuki:d kiai
9 270 zenkutsu:i <i gedan:i
10 270 moto:d <d zuki:d
11 90 zenkutsu:d <d gedan:d
12 90 moto:i <i zuki:i
13 180 zenkutsu:i <i gedan:i
14 180 moto:d <d zuki:d
15 180 moto:i <i zuki:i
16 180 moto:d <d zuki:d kiai
17 450 zenkutsu:i <i gedan:i
18 450 moto:d <d zuki:d
19 270 zenkutsu:d <d gedan:d
20 270 moto:i <i zuki:i
F 360 heiko <i yoi` },
  p1: { st: 'heiko', yoi: 'yoi', p: `
1 90 neko:i <i otoshi:i
2 90 moto:d <d zuki:d
3 -90 zenkutsu:d <d gedan:d
4 -90 moto:d <d otoshi:d
5 -90 moto:i <i zuki:i
6 0 zenkutsu:i <i gedan:i
7 0 zenkutsu:d <d age:d
8 0 zenkutsu:i <i age:i
9 0 zenkutsu:d <d age:d kiai
10 225 zenkutsu:i <i gedan:i
11 225 moto:d <d zuki:d
12 135 zenkutsu:d <d gedan:d
13 135 moto:i <i zuki:i
14 180 zenkutsu:i <i gedan:i
15 180 moto:d <d zuki:d
16 180 moto:i <i zuki:i
17 180 moto:d <d zuki:d kiai
18 405 shikoy:i <i shutob:i
19 405 shikoy:d <d shutob:d
20 315 shikoy:d <d shutob:d
21 315 shikoy:i <i shutob:i
F 360 heiko <i yoi` },
  p2: { st: 'heiko', yoi: 'yoi', p: `
1 90 neko:i <i ryowan:i
2 90 neko:i nagate:d rap
3 90 heikoy:i <i yokot:i
4 -90 neko:d <d ryowan:d
5 -90 neko:d nagate:i rap
6 -90 heikoy:d <d yokot:d
7 -180 neko:d <d yokou:d
8 0 neko:i <d k=mae:d@-180 shuto:i
9 0 neko:d <d shuto:d
10 0 neko:i <i shuto:i
11 0 moto:d <d nukite:d kiai
12 225 neko:i <i shuto:i
13 225 neko:d <d shuto:d rap
14 135 neko:d <d shuto:d
15 135 neko:i <i shuto:i rap
16 180 zenkutsu:i <i yokou:d
17 180 zenkutsu:d <d k=mae:d zuki:i
18 180 zenkutsu:d yokou:i rap
19 180 zenkutsu:i <i k=mae:i zuki:d
20 180 zenkutsu:d <d soete:d
21 405 zenkutsu:i <i gedan:i
22 405 zenkutsu:d <d age:d
23 315 zenkutsu:d <d gedan:d
24 315 zenkutsu:i <i age:i kiai
F 360 heiko <i yoi` },
  p3: { st: 'heiko', yoi: 'yoi', p: `
1 90 neko:i <i yokou:i
2 90 heisoku <d hasami:d
3 90 heisoku hasami:i rap
4 -90 neko:d <d yokou:d
5 -90 heisoku <i hasami:i
6 -90 heisoku hasami:d rap
7 0 neko:i <i yokou:i
8 0 moto:d <d nukite:d
9 360 shikoy:i <i yokot:i
10 360 moto:d <d zuki:d kiai
11 540 heisoku <i manos len
12 540 shikoy:d <d k=mika:d hijiu:d
13 540 shikoy:d yokot:d rap
14 540 shikoy:i <i k=mika:i hijiu:i
15 540 shikoy:i yokot:i rap
16 540 shikoy:d <d k=mika:d hijiu:d
17 540 shikoy:d yokot:d rap
18 540 moto:i <i zuki:i kiai
19 540 heiko <d zuki:i
20 720 heiko <i ushiro:d
21 720 heiko <a.34,0 ushiro:i
F 720 heiko <i yoi` },
  p4: { st: 'heiko', yoi: 'yoi', p: `
1 90 neko:i <i haiwan:i len
2 -90 neko:d <d haiwan:d len
3 0 zenkutsu:i <i jujig:d
4 0 neko:d <d soete:d
5 0 heisoku <i koshi:d
6 90 zenkutsu:i <i k=mae:i kt=yokot:i hiji:d
7 0 heisoku <d koshi:i
8 -90 zenkutsu:d <d k=mae:d kt=yokot:d hiji:i
9 0 zenkutsu:i <i agesh:d
10 0 kosa:d <a0,.62 k=mae:d uraken:d kiai
11 225 neko:i <i yokou:i
12 225 moto:d <d k=mae:d zuki:d
13 225 moto:d zuki:i rap
14 135 neko:d <d yokou:d
15 135 moto:i <i k=mae:i zuki:i
16 135 moto:i zuki:d rap
17 180 neko:i <i soete:i
18 180 neko:d <d soete:d
19 180 neko:i <i soete:i
20 180 neko:i agarra:d
21 405 neko:i <d k=hiza:d@225 shuto:i kiai
22 315 neko:d <d shuto:d
F 360 heiko <i yoi` },
  p5: { st: 'heiko', yoi: 'yoi', p: `
1 90 neko:i <i yokou:i
2 90 neko:i zuki:d rap
3 0 heisoku <d mizu:d len
4 -90 neko:d <d yokou:d
5 -90 neko:d zuki:i rap
6 0 heisoku <i mizu:i len
7 0 neko:d <d soete:d
8 0 zenkutsu:i <i jujig:d
9 0 zenkutsu:i jujij:d rap
10 0 zenkutsu:i osaem:d
11 0 heiko <d yokot:i
12 0 moto:d <d zuki:d kiai
13 180 shikoy:d <d gedan:d
14 360 renoji:i <i haishu:i len
15 360 moto:d <d k=mika:d hiji:d
16 360 kosa:d <a0,.25 soete:d
17 540 renoji:i <i tsukiage:d
18 630 kosa:d <a.6,0 salto jujig:d kiai
19 540 zenkutsu:d <d soete:d
20 720 heisoku <i nukig:d
21 720 kokutsuy:i <i manji:i
22 720 heisoku <i nukig:i
23 720 kokutsuy:d <d manji:d kiai
F 720 heiko <d yoi` },
  bassai: { st: 'heisoku', yoi: 'bassai', p: `
1 0 kosa:d <a0,.8 soetey:d
2 180 zenkutsu:i <i yokou:i
3 180 moto:i <i yokou:d rap
4 0 zenkutsu:d <d uchiu:i
5 0 moto:d <d yokou:d rap
6 -90 shiko:d <d sukui:d
7 -90 heiko:d <d sukuia:d rap
8 -90 neko:d <d uchiu:d
9 -90 neko:d yokou:i rap
10 0 heiko <d koshi:d len
11 0 heiko tetj:i len
12 0 heiko zuki:d
13 0 heiko yokou:d rap
14 0 heiko zuki:i
15 0 heiko yokou:i rap
16 0 neko:d <d shutob:d
17 0 neko:i <i shutob:i
18 0 neko:d <d shutob:d
19 0 neko:i <d kakete:i
20 0 moto:i <i shotei:d len
21 0 moto:d <d k=fumi:d koshi:i kiai
22 180 neko:i <i shuto:i
23 180 neko:d <d shuto:d
24 180 heisoku <d wa:d len
25 180 moto:d <d hasamit:d
26 180 shikoy:d <d yokoz:d rap
27 360 juntoy:i <i manji:i
28 360 shikoy:d <d kagig:d
29 540 moto:i <i tetj:i
30 540 moto:d <d k=mika:d hiji:d
31 540 moto:d soeteg:d rap
32 540 moto:d soeteg:i rap
33 540 moto:d soeteg:d rap
34 540 moto:d koshi:i
35 540 moto:d yama:i
36 540 heisoku <d koshi:d
37 540 moto:i <i yama:d
38 540 heisoku <i koshi:i
39 540 moto:d <d yama:i kiai
40 810 zenkutsu:i <i sukuio:d
41 630 zenkutsu:d sukuio:i
42 675 neko:d <d kakete:d
43 675 neko:d shutob:d
44 765 neko:i <d kakete:i
F 720 heisoku <i bassai` },
  naif: { st: 'heisoku', yoi: 'naify', p: `
1 -90 cruce:i <i naify:d
2 -90 naify:d <d haishu:d
3 -90 naify:d hiji:i
4 90 naify:i koshi:d
5 90 naify:i gedan:i
6 90 naify:i kagi:d rap
7 90 cruce:d <d kagi:d
8 0 naif <i yokou:d
9 0 naif hasami:i
10 0 naif urakens:i rap
11 90 naify:i k=nami:i tettsuiy:i
12 -90 naify:d k=nami:d sotoy:i
13 90 naify:i koshi:d
14 90 naify:i yokom:i kiai
15 90 naify:i haishu:i len
16 90 naify:i hiji:d
17 -90 naify:d koshi:i
18 -90 naify:d gedan:d
19 -90 naify:d kagi:i rap
20 -90 cruce:i <i kagi:i
21 0 naif <d yokou:i
22 0 naif hasami:d
23 0 naif urakens:d rap
24 -90 naify:d k=nami:d tettsuiy:d
25 90 naify:i k=nami:i sotoy:d
26 -90 naify:d koshi:i
27 -90 naify:d yokom:d kiai
F 0 heisoku <d naify` },
  jion: { st: 'heisoku', yoi: 'chudan', p: `
1 0 zenkutsu:d <i hasami:d
2 45 neko:i <i kakiwake:d len
3 45 moto:d <d k=mae:d zuki:d
4 45 moto:d zuki:i rap
5 45 moto:d zuki:d rap
6 -45 neko:d <d kakiwake:d len
7 -45 moto:i <i k=mae:i zuki:i
8 -45 moto:i zuki:d rap
9 -45 moto:i zuki:i rap
10 0 zenkutsu:i <i age:i
11 0 zenkutsu:i zuki:d rap
12 0 zenkutsu:d <d age:d
13 0 zenkutsu:d zuki:i rap
14 0 zenkutsu:i <i age:i
15 0 zenkutsu:d <d zuki:d kiai
16 270 kokutsuy:i <i manji:i
17 270 moto:i <d zuki:d
18 90 kokutsuy:d <i manji:d
19 90 moto:d <i zuki:i
20 180 shikoy:i <i gedan:i
21 180 shikoy:d <d sukuib:d
22 180 shikoy:i <i sukuib:i
23 180 shikoy:d <d sukuib:d
24 450 kokutsu:i <i gedan:i
25 450 moto:i <d yokozu:d
26 270 kokutsu:d <i gedan:d
27 270 moto:d <i yokozu:i
28 360 heisoku <d morohiki:d len
29 360 kosa:d <a0,.7 jujig:d
30 360 zenkutsu:d <i alas:d
31 360 neko:i <i kakiwake:d
32 360 neko:d <d jujic:d
33 360 neko:d soeteg:d rap
34 360 neko:d soeteg:i rap
35 360 neko:d urakenj:d kiai
36 630 neko:i <i yokou:i
37 630 moto:d <d zuki:d
38 450 neko:d <d yokou:d
39 450 moto:i <i zuki:i
40 540 shikoy:i <i gedan:i
41 540 shikoy:d <d uchiut:d
42 540 shikoy:i <i uchiut:i
43 540 shikoy:d <d uchiut:d
44 810 heikoy:i <i yokom:i len
45 630 heikoy:d <a0,.35 yokom:d kiai
F 720 heisoku <d chudan` },
};
const KPASOS = {};
let cambiaPaso = (id, s) => s; // la app lo sustituye para adaptar un paso al dojo de cada persona
const pasosDe = (id) => (KPASOS[id] ??= compila(KATA[id].p.trim().split('\n').map(lee).map((s) => cambiaPaso(id, s)), { ...KATA[id], cierra: 1 }));
