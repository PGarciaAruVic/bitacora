"""Escribe la versión instalable de la app (la carpeta kyu/).

    python3 web.py [carpeta de destino]

Junta src/ con monta.py y le añade lo que solo vale fuera de Claude: letras dentro del archivo,
manifiesto, service worker y una política de seguridad que impide que salga nada del móvil."""
import base64, datetime, hashlib, json, pathlib, re, runpy, shutil, sys, zoneinfo
B = pathlib.Path(__file__).resolve().parent
D = pathlib.Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else (B.parent if B.name == 'fuente' else B.parent / 'bitacora' / 'kyu')
URL = 'https://pgarciaaruvic.github.io/bitacora/kyu/'
DESC = 'Karate Shito-ryu en el móvil: cada kata dibujado paso a paso, 80 técnicas por fases y un plan hasta tu examen. Gratis, sin cuenta y sin conexión.'
runpy.run_path(str(B / 'monta.py')); D.mkdir(parents=True, exist_ok=True)
lee = lambda p: (B / p).read_text(encoding='utf8')
h = lee('index.html')

LETRAS = [('Dela Gothic One', 400, 'dela-gothic-one-400'), ('Zen Kaku Gothic New', 400, 'zen-kaku-gothic-new-400'), ('Zen Kaku Gothic New', 500, 'zen-kaku-gothic-new-500'), ('Zen Kaku Gothic New', 700, 'zen-kaku-gothic-new-700'), ('Zen Kaku Gothic New', 900, 'zen-kaku-gothic-new-900')]
b64 = lambda p: base64.b64encode((B / p).read_bytes()).decode()
letras = ''.join(f'@font-face{{font-family:"{n}";font-weight:{w};font-display:swap;src:url(data:font/woff2;base64,{b64("web/letras/" + a + ".woff2")}) format("woff2")}}\n' for n, w, a in LETRAS)

ahora = datetime.datetime.now(zoneinfo.ZoneInfo('Europe/Madrid')).strftime('%d/%m/%Y, %H:%M')
i, j = h.index('<title>'), h.index('<style>')
cabeza = f'''<title>Próximo Kyu</title>
<meta http-equiv="Content-Security-Policy" content="%CSP%">
<meta name="version" content="{ahora}"><meta name="description" content="{DESC}"><meta name="robots" content="noindex">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" media="(prefers-color-scheme: light)" content="#ffffff"><meta name="theme-color" media="(prefers-color-scheme: dark)" content="#1c1113">
<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Próximo Kyu">
<link rel="manifest" href="./manifest.webmanifest"><link rel="apple-touch-icon" href="./icono-180.png"><link rel="icon" type="image/png" sizes="32x32" href="./icono-32.png"><link rel="icon" type="image/png" sizes="192x192" href="./icono-192.png">
<meta property="og:type" content="website"><meta property="og:locale" content="es_ES"><meta property="og:url" content="{URL}"><meta property="og:title" content="Próximo Kyu"><meta property="og:description" content="{DESC}"><meta property="og:image" content="{URL}compartir.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
'''
h = h[:i] + cabeza + '<style>\n' + letras + h[j + len('<style>\n'):]
G = re.findall(r'<script>(.*?)</script>', h, re.S); assert len(G) == 1
huella = base64.b64encode(hashlib.sha256(G[0].encode()).digest()).decode()
CSP = f"default-src 'none'; script-src 'self' 'wasm-unsafe-eval' 'sha256-{huella}'; style-src 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' data: blob:; font-src data:; connect-src 'self' data: blob:; worker-src 'self' blob:; manifest-src 'self'; frame-src https://www.youtube-nocookie.com; base-uri 'none'; form-action 'none'"
h = h.replace('%CSP%', CSP); assert 'fonts.googleapis' not in h
(D / 'index.html').write_text(h, encoding='utf8')

icono = lambda n: {'src': f'./icono-{n}.png', 'sizes': f'{n}x{n}', 'type': 'image/png'}
man = {
    'id': '/bitacora/kyu/', 'name': 'Próximo Kyu', 'short_name': 'Próximo Kyu', 'description': DESC, 'lang': 'es', 'dir': 'ltr',
    'start_url': './', 'scope': './', 'display': 'standalone', 'background_color': '#c9302c', 'theme_color': '#c9302c', 'categories': ['sports', 'education', 'health'],
    'icons': [{**icono(n), 'purpose': p} for n in (192, 512) for p in ('any', 'maskable')],
    'shortcuts': [{'name': n, 'url': f'./?ir={r}', 'icons': [icono(192)]} for n, r in (('Katas', 'katas'), ('Técnicas por fases', 'tecnicas'), ('Corregir mi postura', 'foto'))],
    'screenshots': [{'src': f'./capturas/{a}.jpg', 'sizes': '780x1688', 'type': 'image/jpeg', 'form_factor': 'narrow', 'label': t} for a, t in (('kata', 'Cada kata, paso a paso'), ('tecnica', 'Cada técnica, por fases'), ('hoy', 'Lo que toca hoy'))],
}
(D / 'manifest.webmanifest').write_text(json.dumps(man, ensure_ascii=False, indent=1) + '\n', encoding='utf8')

ofl = lambda a: lee(f'web/letras/{a}-LICENSE.txt').strip()
(D / 'LICENCIAS.txt').write_text(lee('LICENCIAS.txt').strip() + '\n\n\n=== Dela Gothic One ===\n' + ofl('dela-gothic-one') + '\n\n\n=== Zen Kaku Gothic New ===\n' + ofl('zen-kaku-gothic-new') + '\n', encoding='utf8')
shutil.copy(B / 'web/qr.svg', D / 'qr.svg')
(D / 'README.md').write_text(lee('web/README.md'), encoding='utf8')
if (B / 'pose').is_dir() and D != B.parent: # las imágenes y la detección de postura se guardan una sola vez
    shutil.copytree(B / 'pose', D / 'pose', dirs_exist_ok=True)
for f in (D / 'pose').glob('*'): f.chmod(0o644)

PRE = ['./', './manifest.webmanifest', './icono-32.png', './icono-180.png', './icono-192.png', './icono-512.png', './qr.svg', './LICENCIAS.txt']
sw = lee('web/sw.js').replace('%ARCHIVOS%', json.dumps(PRE))
marca = hashlib.sha256(sw.encode() + b''.join((D / (a[2:] or 'index.html')).read_bytes() for a in PRE)).hexdigest()[:10]
(D / 'sw.js').write_text(sw.replace('%HUELLA%', marca), encoding='utf8')
print('versión', marca, ahora, '·', len(h.encode()), 'bytes en', D)
