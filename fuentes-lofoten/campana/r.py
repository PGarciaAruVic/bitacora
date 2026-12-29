import sys,base64,subprocess,os,time
from playwright.sync_api import sync_playwright as S
modo,ids=sys.argv[1],sys.argv[2:]
os.makedirs('out',exist_ok=True)
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files']);g=b.new_page();g.on('pageerror',lambda e:print('ERR',e))
    g.goto('file:///home/claude/cap/camp2/c.html')
    print(g.evaluate("""async()=>{const f=(n,u,w)=>new FontFace(n,u,{weight:w});const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:wght@400;500;700;800&display=swap';document.head.append(l);await new Promise(r=>{l.onload=r;l.onerror=r});await Promise.all(['500 40px "Schibsted Grotesk"','700 40px "Schibsted Grotesk"','800 40px "Schibsted Grotesk"'].flatMap(q=>[document.fonts.load(q),document.fonts.load(q,'ñáéø')]));return[...document.fonts].filter(f=>f.status=='loaded').length}"""))
    g.evaluate("carga().then(()=>1)")
    G=lambda js:base64.b64decode(g.evaluate(js+";cv.toDataURL('image/jpeg',.92).split(',')[1]"))
    if modo=='fijas':
        L=ids or g.evaluate("Object.keys(F)")
        for i in L:open(f'out/{i}.jpg','wb').write(G(f"F['{i}']()"))
    elif modo=='ver':
        for a in ids:
            i,t=a.split('@');open(f'/tmp/v-{i}-{t}.jpg','wb').write(G(f"cv.width=1080;cv.height=H=1920;cuadro('{i}',{t})"))
    else:
        for i in ids:
            d=g.evaluate(f"S['{i}'].d");t0=time.time();g.evaluate("cv.width=1080;cv.height=H=1920;0")
            f=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-crf','19','-preset','veryfast','-pix_fmt','yuv420p',f'out/tmp-{i}.mp4'],stdin=subprocess.PIPE)
            for n in range(int(d*30)):f.stdin.write(G(f"cuadro('{i}',{n/30})"))
            f.stdin.close();assert f.wait()==0;os.rename(f'out/tmp-{i}.mp4',f'out/mudo-{i}.mp4');print(i,round(time.time()-t0),'s',flush=True)
    b.close()
