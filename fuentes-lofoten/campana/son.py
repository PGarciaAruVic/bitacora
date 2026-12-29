# Música propia: acorde suave y notas sueltas. Sin muestras de terceros
import numpy as np,wave,sys
def pista(d,modo,sem):
    sr=44100;n=int(d*sr);t=np.arange(n)/sr;L=np.zeros(n);R=np.zeros(n);hz=lambda m:440*2**((m-69)/12)
    P={'min':[[45,52,57,60,64],[41,48,57,60,65],[48,55,60,64,67],[43,50,59,62,67]],'may':[[48,55,60,64,67],[43,50,59,62,67],[45,52,60,64,69],[41,48,57,60,65]]}
    ac=P['min' if modo!='may' else 'may']
    if modo=='mix':ac=P['min'][:2]+P['may'][:2]
    s=d/len(ac)
    for i,c in enumerate(ac):
        e=np.clip((t-i*s+.6)/1.0,0,1)*np.clip(((i+1)*s-t+.6)/1.0,0,1)
        for j,m in enumerate(c):
            for k,q in((0,1.0),(1,1.004)):
                w=np.sin(2*np.pi*hz(m)*q*t)+.35*np.sin(4*np.pi*hz(m)*q*t)+.12*np.sin(6*np.pi*hz(m)*q*t);(L if k==0 else R).__iadd__(w*e*.05);(R if k==0 else L).__iadd__(w*e*.02)
    r=np.random.default_rng(sem);b=.4
    while b<d-1.6:
        i=min(int(b/s),len(ac)-1);m=r.choice(ac[i][2:])+12;u=np.clip(t-b,0,None);w=np.sin(2*np.pi*hz(m)*u)*np.exp(-u*3.2)*(t>=b)*.13;p=r.random();L+=w*(1-p*.6);R+=w*(.4+p*.6);b+=r.choice([.5,.5,1.0])
    f=np.clip(t/.5,0,1)*np.clip((d-t)/1.4,0,1);y=np.stack([L,R],1)*f[:,None];y=np.tanh(y/np.abs(y).max()*1.1)*.62
    return(y*32767).astype('<i2').tobytes()
for a in sys.argv[1:]:
    i,d,m=a.split(':');w=wave.open(f'out/{i}.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(44100);w.writeframes(pista(float(d),m,len(i)));w.close()
