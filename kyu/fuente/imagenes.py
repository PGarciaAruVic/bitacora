"""Iconos, imagen para compartir y capturas de la ventana de instalación. Necesita Playwright y Chromium.

    python3 imagenes.py iconos|compartir|capturas [carpeta de destino]"""
import base64, functools, http.server, json, pathlib, sys, threading
from playwright.sync_api import sync_playwright
B = pathlib.Path(__file__).resolve().parent; QUE = sys.argv[1]
D = pathlib.Path(sys.argv[2]).resolve() if len(sys.argv) > 2 else (B.parent if B.name == 'fuente' else B.parent / 'bitacora' / 'kyu'); D.mkdir(parents=True, exist_ok=True)

def iconos(b):
    svg = (B / 'web/icono.svg').read_text(encoding='utf8')
    for n in (32, 180, 192, 512):
        p = b.new_page(viewport={'width': n, 'height': n}); p.set_content(f'<body style="margin:0">{svg.replace("<svg ", f"<svg width={n} height={n} style=display:block ", 1)}'); p.screenshot(path=str(D / f'icono-{n}.png')); p.close()

def compartir(b):
    h = (B / 'index.html').read_text(encoding='utf8'); js = h[h.rindex('<script>') + 8:h.rindex('</script>')].strip()[1:-1]; js = js[:js.index('/* ================= ESTADO Y PLAN')]
    l = lambda f: base64.b64encode((B / 'web/letras' / f).read_bytes()).decode()
    css = ''.join(f"@font-face{{font-family:{n};font-weight:{w};src:url(data:font/woff2;base64,{l(f)})}}" for n, w, f in [('Dela', 400, 'dela-gothic-one-400.woff2'), ('Zen', 700, 'zen-kaku-gothic-new-700.woff2')])
    p = b.new_page(viewport={'width': 1200, 'height': 630}); p.on('pageerror', lambda e: print('ERR', e))
    p.set_content(f'<!DOCTYPE html><meta charset=utf-8><style>{css}body{{margin:0}}</style><p style="font:20px Dela">a<b style="font:700 20px Zen">a</b></p><canvas width=1200 height=630></canvas><script>{js}\n' + r'''
const x = document.querySelector('canvas').getContext('2d'), P = pasosDe('p1').find((y) => y.s.c === '7').fin, cam = camara(48, 4, [P.pe[0], P.pe[1], .93], 1840, 630, 400);
window.pinta = () => { x.fillStyle = '#c9302c'; x.fillRect(0, 0, 1200, 630); aLienzo(x, figura(P, cam, { obi: '#f7c925' })); x.fillStyle = '#fff'; x.font = '400 92px Dela'; x.fillText('Próximo', 70, 210); x.fillText('Kyu', 70, 315); x.font = '700 38px Zen'; ['Karate Shito-ryu en el móvil', 'Cada kata, paso a paso', 'Tu plan hasta el examen'].forEach((t, i) => x.fillText(t, 72, 410 + i * 54)); };
</script>'''); p.evaluate('document.fonts.ready'); p.wait_for_timeout(400); p.evaluate('pinta()')
    (D / 'compartir.jpg').write_bytes(base64.b64decode(p.evaluate("document.querySelector('canvas').toDataURL('image/jpeg', .9)").split(',')[1])); p.close()

def capturas(b):
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=str(D))); threading.Thread(target=s.serve_forever, daemon=True).start()
    (D / 'capturas').mkdir(exist_ok=True); E = (B / 'web/ejemplo.json').read_text(encoding='utf8')
    c = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True, locale='es-ES', timezone_id='Europe/Madrid', reduced_motion='reduce', service_workers='block'); p = c.new_page(); p.on('pageerror', lambda e: print('ERR', e)); p.clock.install(time='2026-12-28T18:00:00')
    p.add_init_script('localStorage.setItem("proximokyu-1",%s)' % json.dumps(E))
    for n, r, f in (('hoy', '', None), ('kata', '#katas', lambda: (p.get_by_role('button', name='Pinan Nidan').first.click(), p.wait_for_timeout(400), [p.locator('[data-a=pSig]').first.click() or p.wait_for_timeout(250) for _ in range(7)])), ('tecnica', '#tecnicas', lambda: (p.locator('[data-a=tec][data-x="G:mae"]').first.click(), p.wait_for_timeout(400), [p.locator('[data-a=fSig]').first.click() or p.wait_for_timeout(250) for _ in range(2)]))):
        p.goto(f'http://127.0.0.1:{s.server_port}/{r}'); p.reload(); p.wait_for_timeout(700); f and f(); p.wait_for_timeout(700); p.evaluate('scrollTo(0,0)'); p.screenshot(path=str(D / 'capturas' / f'{n}.jpg'), type='jpeg', quality=82)
    c.close()

with sync_playwright() as pw:
    b = pw.chromium.launch(); {'iconos': iconos, 'compartir': compartir, 'capturas': capturas}[QUE](b); b.close()
