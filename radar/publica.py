"""Crea radar/datos.json, la parte pública del radar. Uso: python3 radar/publica.py ruta/radar.json
Este repositorio es público: solo pasa lo de la lista y se detiene si aparece algo privado."""
import json, re, sys, pathlib
r = json.load(open(sys.argv[1], encoding='utf-8'))
d = {k: r[k] for k in ('actualizado', 'pasada', 'titular', 'historial')}
d['resumen'] = r['resumen_publico']
d['videos'] = [{k: v[k] for k in ('id', 'titulo', 'canal', 'visitas', 'dias', 'bloque', 'clave')} for v in r['videos']]
d['noticias'] = [{k: n[k] for k in ('t', 'd', 'f', 'u')} for n in r['noticias']]
d['formatos'] = [{k: f[k] for k in ('t', 'x', 'c', 'd', 'u')} for f in r['formatos']]
d['avisos'] = ['Visitas redondeadas y antigüedad aproximada, tal como las muestra YouTube.', 'Los multiplicadores son de Volume y comparan cada vídeo con lo habitual en su cuenta.']
t = json.dumps(d, ensure_ascii=False, indent=1)
cuentas = {i['c'] for i in r.get('ideas', []) + r.get('propuestas', [])} | {'DOCE', 'tus cuentas', 'tu app', 'Pablo'}
mal = [c for c in cuentas if re.search(r'(?<!\w)' + re.escape(c) + r'(?!\w)', t)]
if mal: sys.exit('No se publica, hay texto privado: ' + ', '.join(mal))
pathlib.Path(__file__).with_name('datos.json').write_text(t, encoding='utf-8')
print('datos.json listo')
