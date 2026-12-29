import json,math,re
def L(f):
    try:return json.load(open(f'raw/{f}.json'))['elements']
    except Exception:print('falta',f);return[]
C={'supermarket':'super','convenience':'super','general':'super','bakery':'cafe','alcohol':'vino','sports':'ropa','outdoor':'ropa','seafood':'comer','laundry':'lava','fuel':'gas','charging_station':'carga','pharmacy':'farma','hospital':'medico','clinic':'medico','doctors':'medico','atm':'cajero','bank':'cajero','toilets':'aseo','shower':'ducha','sanitary_dump_station':'vacia','water_point':'agua','drinking_water':'agua','ferry_terminal':'ferri','car_rental':'coche','police':'poli','restaurant':'comer','fast_food':'comer','pub':'bar','bar':'bar','cafe':'cafe','hotel':'dormir','hostel':'dormir','guest_house':'dormir','motel':'dormir','apartment':'dormir','chalet':'dormir','cabin':'dormir','camp_site':'camping','caravan_site':'camping','viewpoint':'mirador','museum':'museo','gallery':'museo','aquarium':'museo','attraction':'ver','picnic_site':'mesa','wilderness_hut':'refugio','library':'biblio'}
G={'super':'Supermercado','vino':'Vinmonopolet','gas':'Gasolinera','carga':'Punto de carga','farma':'Farmacia','medico':'Centro médico','cajero':'Cajero','aseo':'Aseos','ducha':'Ducha','vacia':'Vaciado de autocaravanas','agua':'Agua potable','ferri':'Embarcadero','coche':'Alquiler de coches','poli':'Policía','comer':'Restaurante','bar':'Bar','cafe':'Cafetería','dormir':'Alojamiento','camping':'Camping','mirador':'Mirador','museo':'Museo','ver':'Lugar de interés','mesa':'Merendero','refugio':'Cabaña abierta','ropa':'Ropa y deporte','lava':'Lavandería','biblio':'Biblioteca','playa':'Playa','aero':'Aeropuerto'}
PL=[(e['tags']['name'],e['lat'],e['lon'],e['tags']['place'])for e in L('lugares')if e['tags']['place']!='island']
ES=[('Sortland',68.696,15.415,''),('Lødingen',68.413,15.99,''),('Evenes',68.49,16.69,''),('Evenskjer',68.585,16.56,''),('Bogen',68.526,16.99,''),('Ballangen',68.34,16.83,''),('Kongsvik',68.565,16.27,''),('Gullesfjord',68.531,15.74,''),('Sigerfjord',68.667,15.475,''),('Harstad',68.76,16.55,''),('Kjeldebotn',68.408,16.67,''),('Digermulen',68.31,15.0,''),('Hanøy',68.33,15.6,''),('Tovik',68.68,16.87,'')]
km=lambda a,b,c,d:math.hypot((a-c)*111.2,(b-d)*111.2*math.cos(math.radians(68.1)))
S=[];V=set()
for f in('p1','p2','p3','p4','p5','p6','p7b','p7c','este2'):
    for e in L(f):
        t=e['tags'];k=C.get(t.get('shop')or'')or C.get(t.get('amenity')or'')or C.get(t.get('tourism')or'')
        if t.get('natural')=='beach':k='playa'
        if t.get('aeroway'):k='aero'
        if not k or (e['type'],e['id'])in V:continue
        if t.get('access')in('private','no')or t.get('disused')=='yes':continue
        la,lo=(e['lat'],e['lon'])if'lat'in e else(e['center']['lat'],e['center']['lon'])
        if f!='este2' and (la<67.8 or (la<68.02 and lo>13.9) or (lo>14.75 and la<68.05) or la>68.48):continue   # fuera de Lofoten
        if (k=='gas'and not(t.get('name')or t.get('brand')))or 'Ballangen fly'in t.get('name','')or 'Ølutsalg'in t.get('name','')or (k in('gas','carga','super')and la>68.6):continue
        V.add((e['type'],e['id']));n=t.get('name')or t.get('brand')or t.get('operator')or''
        if k=='mirador' and not n:n=''
        p=min(PL if f!='este2' else ES,key=lambda q:km(la,lo,q[1],q[2]));x={}
        if t.get('opening_hours')and len(t['opening_hours'])<90:x['h']=t['opening_hours']
        w=t.get('website')or t.get('contact:website')
        if w and re.match(r'^https?://[^\s"<>]+$',w)and len(w)<110:x['w']=w
        ph=t.get('phone')or t.get('contact:phone')
        if ph and re.match(r'^[+\d ();-]{5,30}$',ph):x['t']=ph.split(';')[0]
        if k=='carga':
            so={'socket:type2_combo':'CCS','socket:chademo':'CHAdeMO','socket:type2':'Type 2','socket:type2_cable':'Type 2','socket:tesla_supercharger':'Tesla','socket:tesla_supercharger_ccs':'Tesla CCS'}
            q=sorted({v for a,v in so.items()if t.get(a)and t[a]!='no'});o=[]
            for a in t:
                m=re.match(r'^(\d+)',t[a].replace('.',' '))if a.endswith(':output')and a.startswith('socket')else None
                if m:o.append(int(m[1])//(1000 if int(m[1])>1000 else 1))
            if q:x['c']=', '.join(q)
            if o:x['p']=max(o)
            if (t.get('capacity')or'').isdigit():x['n']=int(t['capacity'])
        if k=='gas':
            if t.get('fuel:diesel')=='yes':x['d']=1
        if t.get('fee')in('yes','no'):x['f']=1 if t['fee']=='yes' else 0
        if t.get('cuisine'):x['q']=t['cuisine'].split(';')[0].replace('_',' ')
        S.append([k,n[:60],round(la,5),round(lo,5),p[0],x])
# duplicados: misma categoría a menos de 60 m y nombre parecido
O=[]
for s in sorted(S,key=lambda s:(-len(s[5]),-len(s[1]))):
    if any(o[0]==s[0]and km(o[2],o[3],s[2],s[3])<(.09 if s[0]in('gas','carga','super','cajero')else .03)and(not s[1]or (s[1].lower().split()or[''])[0]==(o[1].lower().split()or[''])[0])for o in O):continue
    O.append(s)
import collections;print(len(S),len(O),collections.Counter(o[0]for o in O))
json.dump(O,open('app/lugares.json','w'),ensure_ascii=False,separators=(',',':'));E_=0
json.dump([[a,round(b,5),round(c,5),d]for a,b,c,d in PL if 67.8<b<68.5 and not(b<68.02 and c>13.9) and not(c>14.75 and b<68.05)],open('raw/pueblos.json','w'),ensure_ascii=False)
