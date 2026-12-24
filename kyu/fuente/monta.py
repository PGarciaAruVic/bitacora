# junta src/ en index.html: python3 monta.py
import re, pathlib
B = pathlib.Path(__file__).parent; S = B / 'src'; lee = lambda n: (S / n).read_text(encoding='utf8')
JS = ['motor.js', 'katas.js', 'datos.js', 'plan.js', 'base.js', 'textos.js', 'fases.js', 'vistas.js', 'sesion.js', 'foto.js', 'acciones.js', 'web.js']
js = '\n'.join(lee(n).strip() for n in JS)
assert '</script' not in js
html = lee('pagina.html').replace('/*CSS*/', lee('estilo.css').strip()).replace('/*JS*/', js)
(B / 'index.html').write_text(html, encoding='utf8'); print(len(html.encode()), 'bytes')

import subprocess, tempfile
with tempfile.NamedTemporaryFile('w', suffix='.js', encoding='utf8', delete=False) as t: t.write('{\n' + js + '\n}')
r = subprocess.run(['node', '--check', t.name], capture_output=True, text=True); print(r.stderr[:600] or 'sintaxis bien')
