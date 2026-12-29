import json,math,numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as nd
from shapely.geometry import LineString,Polygon,box,Point
from shapely.ops import linemerge,polygonize,unary_union
Image.MAX_IMAGE_PIXELS=None
def px(lon,lat,z):n=256*2**z;return (lon+180)/360*n,(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n
def ll(x,y,z):n=256*2**z;return x/n*360-180,math.degrees(math.atan(math.sinh(math.pi*(1-2*y/n))))
def dem(z,x0,y0,x1,y1):
    A=np.zeros(((y1-y0+1)*256,(x1-x0+1)*256),np.float32)
    for x in range(x0,x1+1):
        for y in range(y0,y1+1):
            a=np.asarray(Image.open(f'dem/{z}_{x}_{y}.png').convert('RGB')).astype(np.float32);A[(y-y0)*256:(y-y0+1)*256,(x-x0)*256:(x-x0+1)*256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
    return A
costa=json.load(open('raw/costa.json'))['elements'];print(len(costa))
W=[LineString([(p['lon'],p['lat'])for p in e['geometry']])for e in costa if len(e.get('geometry',[]))>1]
m=linemerge(W);G=list(m.geoms);cer=[g for g in G if g.is_ring];ab=[g for g in G if not g.is_ring];print('anillos',len(cer),'abiertas',len(ab))
def tierra(z,x0,y0,x1,y1,S):
    w=(x1-x0+1)*256*S;h=(y1-y0+1)*256*S;im=Image.new('L',(w,h),0);d=ImageDraw.Draw(im)
    f=lambda c:[((a-x0*256)*S,(b-y0*256)*S)for a,b in(px(*q,z)for q in c)]
    for g in cer:d.polygon(f(g.coords),fill=255)
    return im,d,f
agua=json.load(open('raw/agua.json'))['elements']
def pinta(z,x0,y0,x1,y1,S,out,q):
    A=np.load('raw/K.npy') if z==11 else dem(z,x0,y0,x1,y1);print(z,A.shape,A.min(),A.max())
    im,d,f=tierra(z,x0,y0,x1,y1,S);w,h=im.size
    # tierra abierta (cortada por el borde de la descarga): usa el relieve
    Z=np.asarray(Image.fromarray(np.maximum(A,0)).resize((w,h),Image.BICUBIC));L=np.asarray(im)>0
    bx=box(12.3,67.6,17.1,68.85);lin=unary_union([g for g in ab]+[bx.boundary]);
    for p in polygonize(lin):
        r=p.representative_point();X,Y=px(r.x,r.y,z);i,j=int((Y-y0*256)*1),int((X-x0*256)*1)
        ma=Image.new('L',(w,h),0);ImageDraw.Draw(ma).polygon(f(p.exterior.coords),fill=255);M=np.asarray(ma)>0
        if M.sum()>50:
            v=(Z[M]>2).mean()
            if v>.6:L=L|M;print('abierta tierra',round(v,2),M.sum())
    lk=Image.new('L',(w,h),0);dl=ImageDraw.Draw(lk)
    for e in agua:
        gs=[e['geometry']]if e.get('geometry')else[m_['geometry']for m_ in e.get('members',[])if m_.get('role')=='outer'and m_.get('geometry')]
        for g in gs:
            if len(g)>2:dl.polygon(f([(p['lon'],p['lat'])for p in g]),fill=255)
    K=(np.asarray(lk)>0)&L
    llano=nd.binary_opening((Z<=.08)&L,iterations=4);lb,nn=nd.label(llano);sz=nd.sum(llano,lb,range(1,nn+1))if nn else[];K=K|np.isin(lb,[i+1 for i,v in enumerate(sz) if v>600]) if z==11 else K
    # sombreado doble
    mp=156543.03*math.cos(math.radians(68.1))/2**z/S;Zs=nd.gaussian_filter(Z,.8*S);gy,gx=np.gradient(Zs,mp);
    def som(az,al,ex):
        a=math.radians(az);b=math.radians(al);n=np.sqrt(1+(ex*gx)**2+(ex*gy)**2);return (math.sin(b)+math.cos(b)*(-ex*gx*math.sin(a)+ex*gy*math.cos(a)))/n
    s=np.clip(.68*som(315,42,1.5)+.32*som(260,60,1.2),0,1)
    s=.5+(s-math.sin(math.radians(45)))*1.15
    al=np.array([0,40,120,240,400,560,850,1300]);
    C=np.array([(205,214,190),(196,208,180),(186,198,168),(190,192,172),(206,204,192),(236,236,234),(250,250,250),(255,255,255)],float)
    T=np.stack([np.interp(Zs,al,C[:,c])for c in range(3)],-1)
    k=s[...,None];R=np.where(k<.5,T*(.28+1.44*k),T+(255-T)*(k-.5)*.9);R=np.where(k<.5,R*np.array([.97,.99,1.06]),R)
    dist=nd.distance_transform_edt(~L)*mp;
    M1=np.array([150,200,214.]);M2=np.array([70,128,160.]);u=1-np.clip(nd.gaussian_filter(L.astype(np.float32),520/mp)*1.15+nd.gaussian_filter(L.astype(np.float32),2600/mp)*.75,0,1)[...,None];mar=M1*(1-u)+M2*u
    bor=np.exp(-dist/(mp*2.2))[...,None];mar=mar+(np.array([232,244,247.])-mar)*bor*.6
    R=np.where(L[...,None],R,mar);R=np.where(K[...,None],np.array([150,196,214.]),R)
    Image.fromarray(np.clip(R,0,255).astype('uint8')).save(out,quality=q,progressive=True,optimize=True)
    lo,la=ll(x0*256,y0*256,z);lo2,la2=ll((x1+1)*256,(y1+1)*256,z);print(out,w,h,[la2,lo,la,lo2]);return A,L,[la2,lo,la,lo2]
import sys,os
g=pinta(9,272,118,280,124,2,'app/mapa-lejos.jpg',84)
A,L,b=pinta(11,1095,481,1110,494,1,'app/mapa.jpg',84)
json.dump({'lejos':g[2],'cerca':b},open('raw/lim.json','w'));np.save('raw/A.npy',A);np.save('raw/L.npy',L);np.save('raw/A9.npy',g[0])

h=np.asarray(Image.fromarray(np.maximum(A,0)).resize((2048,1792),Image.BOX));Image.fromarray(np.round(np.sqrt(np.clip(h,0,1200)/1200)*255).astype('uint8')).save('app/alturas.png',optimize=True)
