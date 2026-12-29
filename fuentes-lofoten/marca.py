from playwright.sync_api import sync_playwright
import re
s=open('/home/claude/cap/app/iconos.js').read()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for n in(192,512):
        g=b.new_page(viewport={'width':n,'height':n});g.set_content(f'<body style="margin:0;background:#0b3550"><script>{s.split("if(typeof module")[0]};document.body.innerHTML=`<svg viewBox="0 0 96 96" width="{n}" height="{n}">${{ICO.lofoten.s}}</svg>`</script>');g.screenshot(path=f'/home/claude/lof/app/icono-{n}.png')
