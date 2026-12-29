import json,math,collections,heapq
from shapely.geometry import LineString
R=json.load(open('raw/vias.json'))['elements']+[e for e in json.load(open('raw/este.json'))['elements']]
V={'trunk':80,'primary':80,'secondary':70,'tertiary':60,'unclassified':45,'residential':32,'living_street':15,'trunk_link':50,'primary_link':50}
def d(a,b):
    k=math.cos(math.radians((a[1]+b[1])/2));return math.hypot((a[0]-b[0])*111320*k,(a[1]-b[1])*110540+(a[1]-b[1])*900)
seen=set();S=[]
for e in R:
    if e['id'] in seen or len(e.get('geometry',[]))<2:continue
    seen.add(e['id']);t=e['tags'];
    if t.get('access') in('private','no') or t.get('motor_vehicle') in('no','private'):continue
    ms=t.get('maxspeed','');v=int(ms) if ms.isdigit() else V[t['highway']]
    v=min(v,V[t['highway']]+15)
    f=.86 if v>=70 else .8 if v>=50 else .72
    S.append(([(round(p['lon'],6),round(p['lat'],6))for p in e['geometry']],v*f,t))
cnt=collections.Counter()
for g,_,_ in S:
    for p in set(g):cnt[p]+=1
    cnt[g[0]]+=1;cnt[g[-1]]+=1
E=[]
for g,v,t in S:
    c=[g[0]]
    for p in g[1:]:
        c.append(p)
        if cnt[p]>1 or p==g[-1]:E.append([c,sum(d(a,b)for a,b in zip(c,c[1:])),v,t]);c=[p]
adj=collections.defaultdict(list)
for i,e in enumerate(E):adj[e[0][0]].append(i);adj[e[0][-1]].append(i)
# une nodos de grado 2
ch=True;al=[True]*len(E);E=[[e[0],e[1],e[1]/(e[2]/3.6),e[3].get('highway'),e[3].get('name','')=='Nappstraumtunnelen',e[3].get('ref','')]for e in E]
for n in list(adj):
    l=[i for i in adj[n] if al[i]]
    if len(l)==2 and l[0]!=l[1]:
        a,b=E[l[0]],E[l[1]]
        if a[4]!=b[4] or a[3]!=b[3]:continue
        ga=a[0] if a[0][-1]==n else a[0][::-1];gb=b[0] if b[0][0]==n else b[0][::-1]
        if ga[0]==gb[-1]:continue
        k=len(E);E.append([ga+gb[1:],a[1]+b[1],a[2]+b[2],a[3],a[4],a[5] or b[5]]);al.append(True);al[l[0]]=al[l[1]]=False;adj[ga[0]].append(k);adj[gb[-1]].append(k)
E=[e for i,e in enumerate(E) if al[i]]
# mayor componente conexa
ady=collections.defaultdict(list)
for i,e in enumerate(E):ady[e[0][0]].append((e[0][-1],i));ady[e[0][-1]].append((e[0][0],i))
comp={};c=0
for n in ady:
    if n in comp:continue
    c+=1;st=[n];comp[n]=c
    while st:
        u=st.pop()
        for w,_ in ady[u]:
            if w not in comp:comp[w]=c;st.append(w)
top=collections.Counter(comp.values()).most_common(6);print('comp',top);kc=top[0][0]
print([(k,[x for x in comp if comp[x]==k][0])for k,_ in top])
E=[e for e in E if comp[e[0][0]]==kc]
ids={};N=[]
def nid(p):
    if p not in ids:ids[p]=len(N);N.append(p)
    return ids[p]
o=[];cl={'trunk':0,'trunk_link':0,'primary':1,'primary_link':1,'secondary':1,'tertiary':2,'unclassified':2,'residential':3,'living_street':3}
for g,m,s,h,t,r in E:
    a,b=nid(g[0]),nid(g[-1]);q=list(LineString(g).simplify(.00006).coords);pts=[];px=py=0
    for x,y in q:
        X,Y=round(x*1e5),round(y*1e5);pts+=[X-px,Y-py];px,py=X,Y
    o.append([a,b,round(m),round(s),cl[h],1 if t else 0,pts])
json.dump({'n':[[round(x,5),round(y,5)]for x,y in N],'e':o},open('app/red.json','w'),separators=(',',':'));print(len(N),len(o),sum(e[1]for e in E)/1000,'km', sum(1 for e in E if e[4]))
def dij(a):
    D={a:0};h=[(0,a)];G=collections.defaultdict(list)
    for e in o:G[e[0]].append((e[1],e[3],e[2]));G[e[1]].append((e[0],e[3],e[2]))
    M={a:0}
    while h:
        t,u=heapq.heappop(h)
        if t>D[u]:continue
        for v,s,m in G[u]:
            if t+s<D.get(v,1e18):D[v]=t+s;M[v]=M[u]+m;heapq.heappush(h,(t+s,v))
    return D,M
ne=lambda la,lo:min(range(len(N)),key=lambda i:d(N[i],(lo,la)))
P={'Ballstad':(68.074,13.540),'Leknes':(68.147,13.611),'Reine':(67.933,13.089),'Å':(67.8796,12.983),'Svolvær':(68.2343,14.568),'Henningsvær':(68.1553,14.2035),'Evenes':(68.489,16.68)}
D,M=dij(ne(*P['Ballstad']))
for k,p in P.items():n=ne(*p);print(k,round(D.get(n,0)/60),'min',round(M.get(n,0)/1000,1),'km')
D,M=dij(ne(*P['Svolvær']));n=ne(*P['Å']);print('Svolvær-Å',D[n]/60,M[n]/1000)
