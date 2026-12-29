import json,urllib.request,urllib.parse,time,numpy as np,math
from PIL import Image
o=[];TT={'Fjell','Topp','Fjelltopp','Strand','Haug','Berg','Fjellkant (aksel)','Egg','Rygg','Ås','Hei'};vis=set()
import collections
from concurrent.futures import ThreadPoolExecutor
def pide(a):
    k,c=a;r=[];p=1
    while p<12:
        u='https://ws.geonorge.no/stedsnavn/v1/navn?'+urllib.parse.urlencode(dict(sok=c+'*',knr=k,treffPerSide=500,side=p,utkoordsys=4258))
        for i in range(3):
            try:d=json.load(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'LofotenApp/1.0 (https://claude.ai)'}),timeout=40));break
            except Exception as e:d={};time.sleep(2)
        l=d.get('navn',[]);r+=[(x['navneobjekttype'],x['skrivemåte'],x['representasjonspunkt']['nord'],x['representasjonspunkt']['øst'],k)for x in l if x['kommuner'][0]['kommunenummer']==str(k)]
        if len(l)<500:break
        p+=1
    return r
for r in ThreadPoolExecutor(3).map(pide,[(k,c)for k in(1859,1860,1865,1874,1857)for c in'abcdefghijklmnopqrstuvwxyzæøå']):o+=r
print(collections.Counter(x[0]for x in o).most_common(25));o=[x for x in o if x[0]in TT]
json.dump(o,open('raw/kv.json','w'),ensure_ascii=False)
import collections;print(len(o),collections.Counter(x[0]for x in o))
A=np.load('raw/K.npy');n=256*2**11
def px(lo,la):return (lo+180)/360*n-1095*256,(1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*n-481*256
def ll(x,y):return (x+1095*256)/n*360-180,math.degrees(math.atan(math.sinh(math.pi*(1-2*(y+481*256)/n))))
P={}
for t,nm,la,lo,k in o:
    if t in('Strand',):continue
    x,y=map(int,px(lo,la))
    if not(12<x<A.shape[1]-12 and 12<y<A.shape[0]-12):continue
    r=10;w=A[y-r:y+r+1,x-r:x+r+1];j=np.unravel_index(w.argmax(),w.shape);h=float(w.max());X,Y=x-r+j[1],y-r+j[0]
    if h<130:continue
    q=(X,Y)
    if q not in P or t!='Haug':P[q]=(nm,round(h),ll(X+.5,Y+.5),t)
# quita duplicados a menos de 250 m quedándose el más alto
L=sorted(P.values(),key=lambda v:-v[1]);R=[]
for v in L:
    if all(math.hypot((v[2][0]-r[2][0])*41500,(v[2][1]-r[2][1])*111000)>260 for r in R):R.append(v)
print(len(P),len(R),[(r[0],r[1])for r in R[:15]])
for q in('Reinebringen','Himmeltind','Ryten','Offersøykammen','Mannen','Festvågtind','Fløya','Svolværgeita','Skottind','Hermannsdalstind','Munken','Vågakallen','Hoven','Olstind'):print(q,[(r[0],r[1])for r in R if q.lower()[:7] in r[0].lower()][:3])
json.dump([[r[0],r[1],round(r[2][1],5),round(r[2][0],5)]for r in R],open('raw/cimas.json','w'),ensure_ascii=False)
