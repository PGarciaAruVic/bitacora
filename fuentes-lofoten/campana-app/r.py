import sys,base64,subprocess,os,time
from playwright.sync_api import sync_playwright as S
modo,ids=sys.argv[1],sys.argv[2:]
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files']);g=b.new_page();g.on('pageerror',lambda e:print('ERR',e))
    g.goto('file:///home/claude/lof/camp3/v.html')
    g.evaluate("""async()=>{const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:wght@400;500;700;800&display=swap';document.head.append(l);await new Promise(r=>{l.onload=r;l.onerror=r});await Promise.all(['500','700','800'].flatMap(w=>[document.fonts.load(w+' 40px "Schibsted Grotesk"'),document.fonts.load(w+' 40px "Schibsted Grotesk"','ñáéøåÅ')]))}""")
    g.evaluate("carga3().then(()=>1)")
    G=lambda i,t:base64.b64decode(g.evaluate(f"cuadro3('{i}',{t}).then(()=>cv.toDataURL('image/jpeg',.92).split(',')[1])"))
    if modo=='ver':
        for a in ids:i,t=a.split('@');open(f'/tmp/w-{i}-{t}.jpg','wb').write(G(i,t))
    else:
        for i in ids:
            d=g.evaluate(f"V3['{i}'].d");t0=time.time();f=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-crf','20','-preset','veryfast','-pix_fmt','yuv420p',f'out/tmp-{i}.mp4'],stdin=subprocess.PIPE)
            for n in range(int(d*30)):f.stdin.write(G(i,n/30))
            f.stdin.close();assert f.wait()==0;os.rename(f'out/tmp-{i}.mp4',f'out/mudo-{i}.mp4');print(i,round(time.time()-t0),'s',flush=True)
    b.close()
