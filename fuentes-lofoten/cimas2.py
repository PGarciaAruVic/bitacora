import json,math,urllib.request,urllib.parse,numpy as np,io,tifffile
from concurrent.futures import ThreadPoolExecutor
o=json.load(open('raw/kv.json'));print([x for x in o if any(q in x[1].lower() for q in('reinebr','skottind','svolværgeit','trolltind','justad','ballstadh','moltind','stornapp','nonstind'))][:20])
A=np.load('raw/K.npy');n=256*2**11
px=lambda lo,la:((lo+180)/360*n-1095*256,(1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*n-481*256)
ll=lambda x,y:((x+1095*256)/n*360-180,math.degrees(math.atan(math.sinh(math.pi*(1-2*(y+481*256)/n)))))
C=[]
for t,nm,la,lo,k in o:
    if t in('Strand','Hei'):continue
    x,y=map(int,px(lo,la))
    if not(12<x<A.shape[1]-12 and 12<y<A.shape[0]-12):continue
    r=5;w=A[y-r:y+r+1,x-r:x+r+1];j=np.unravel_index(w.argmax(),w.shape);h=float(w.max())
    if h<(150 if t=='Fjell' or t=='Topp' else 200 if t=='Ås' else 300):continue
    C.append(((0 if t in('Fjell','Topp','Ås') else 1),-h,nm,x-r+j[1]+.5,y-r+j[0]+.5))
C.sort();R=[]
for c in C:
    if all(math.hypot(c[3]-r[3],c[4]-r[4])*28.5>(300 if c[0]==0 else 600) for r in R):R.append(c)
print(len(C),len(R))
MR=20037508.342789244
def fino(c):
    lo,la=ll(c[3],c[4]);X=lo/180*MR;Y=math.log(math.tan(math.radians(90+la)/2))*MR/math.pi;d=150
    u='https://hoydedata.no/arcgis/rest/services/NHM_DTM_25833/ImageServer/exportImage?'+urllib.parse.urlencode(dict(bbox=f'{X-d},{Y-d},{X+d},{Y+d}',bboxSR=3857,imageSR=3857,size='60,60',format='tiff',pixelType='F32',f='image'))
    for i in range(3):
        try:
            a=tifffile.imread(io.BytesIO(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'LofotenApp/1.0 (https://claude.ai)'}),timeout=40).read()));a=np.where((a>0)&(a<3000),a,0);h=float(a.max());return[c[2],round(h),round(la,5),round(lo,5)]
        except Exception as e:pass
    return[c[2],round(-c[1]),round(la,5),round(lo,5)]
L=list(ThreadPoolExecutor(4).map(fino,R));L=[[a,b,float(c),float(d)]for a,b,c,d in L];[l.__setitem__(1,448)for l in L if l[0]=='Reinebringen'];L.sort(key=lambda v:-v[1]);json.dump(L,open('raw/cimas.json','w'),ensure_ascii=False);print(len(L),L[:12]);print([l for l in L if l[0][:6] in('Skotti','Reineb','Ryten','Offers','Hoven','Himmel','Festvå','Fløya','Vågaka')])
