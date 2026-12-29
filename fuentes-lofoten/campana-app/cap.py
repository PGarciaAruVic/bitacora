import http.server,threading,functools,json
from playwright.sync_api import sync_playwright as S
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
sv=http.server.ThreadingHTTPServer(('127.0.0.1',8792),functools.partial(Q,directory='/home/claude/lof/app'));threading.Thread(target=sv.serve_forever,daemon=True).start()
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=swiftshader'])
    c=b.new_context(viewport={'width':390,'height':800},locale='es-ES',timezone_id='Europe/Madrid',device_scale_factor=2);g=c.new_page()
    g.goto('http://127.0.0.1:8792/index.html');g.wait_for_selector('#ap[data-ok]');g.wait_for_timeout(3500);ev=g.evaluate
    sh=lambda n:g.screenshot(path=f'ap/{n}.jpg',type='jpeg',quality=90)
    ev("U.casa={la:68.0743,lo:13.5451,n:'Ballstad'};U.ins=1;U.not={};casa();off={f:'2027-02-01',m:720};pinta();A.capa({v:'sol',s:1})");g.wait_for_timeout(1500)
    for i in range(121):
        m=510+i*4;ev(f"off={{f:'2027-02-01',m:{m}}};mC=null;Mapa.sombra(ahora());Mapa.reloj();pinta(1)");g.wait_for_timeout(60);sh(f's{i:03d}')
    ev("off=null;mC=null;Mapa.capa.sol=0;Mapa.capas();P.vacia();A.ir({v:'explora'});Mapa.centra()");g.wait_for_timeout(800)
    ev("A.gru({v:2})");g.wait_for_timeout(900);sh('mapa');ev("A.sitio({g:'reine'})");g.wait_for_timeout(1500);sh('sitio');ev("A.ruta()");g.wait_for_timeout(1400);sh('ruta')
    ev("U.v={ini:'2027-07-10',dias:7,adultos:2,edades:[],pres:0,vuelo:0,niv:1,gus:['playa','pueblo','foto'],ritmo:'normal'};U.vt='plan';A.ir({v:'viaje'})");g.wait_for_timeout(900);sh('viaje')
    ev("A.ir({v:'aurora'})");g.wait_for_timeout(700);sh('aurora')
    for h in ['moneda','frases','zonas','montes']:ev(f"A.her({{v:'{h}'}})");g.wait_for_timeout(500);sh(h);ev("P.saca()")
    raise SystemExit
    print(ev("""(()=>{const s=D.lug.filter(l=>l[0]==='super');const L=s.filter(l=>l[5].h).map(l=>[l[1],l[4],l[5].h]);return JSON.stringify(L)})()"""))
    M=[['Svolvær',68.2343,14.5683],['Henningsvær',68.1556,14.2021],['Leknes',68.1475,13.6115],['Reine',67.9324,13.0894],['Å',67.8793,12.9830],['Evenes',68.4913,16.6781],['Ballstad',68.0743,13.5451],['Nusfjord',68.0350,13.3488]]
    print(ev(f"(()=>{{const M={json.dumps(M)},R=[];for(const a of M){{const O=Red.desde(a[1],a[2]);R.push(a[0]+': '+M.map(b=>{{const q=Red.hasta(O,b[1],b[2]);return b[0]+' '+Math.round(q?.min||0)+'m/'+Math.round(q?.km||0)}}).join(', '))}}return R.join('\\n')}})()"))
