import json,urllib.request,time,datetime
UA={'User-Agent':'LofotenApp/1.0 (https://claude.ai)'}
P={'Ballstad':(68.074,13.540),'Leknes':(68.147,13.611),'Svolvær':(68.234,14.568),'Henningsvær':(68.155,14.204),'Reine':(67.933,13.089),'Å':(67.880,12.983),'Ramberg':(68.090,13.228),'Nusfjord':(68.035,13.349),'Stamsund':(68.128,13.843),'Unstad':(68.268,13.580),'Eggum':(68.306,13.655),'Laukvik':(68.386,14.416),'Evenes':(68.490,16.690)}
g=lambda u:json.load(urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=40))
o={}
for k,(a,b) in P.items():
    d=g(f'https://api.met.no/weatherapi/locationforecast/2.0/complete?lat={a}&lon={b}');T=[]
    for x in d['properties']['timeseries']:
        i=x['data']['instant']['details'];n=x['data'].get('next_1_hours')or x['data'].get('next_6_hours')or{}
        T.append([x['time'][:13],round(i['air_temperature']),round(i['cloud_area_fraction_low']),round(i['cloud_area_fraction_medium']),round(i['cloud_area_fraction_high']),round(i['wind_speed']),round(i.get('wind_speed_of_gust',0)),n.get('details',{}).get('precipitation_amount',0),n.get('summary',{}).get('symbol_code',''),1 if 'next_1_hours'in x['data']else 6,round(i['wind_from_direction'])])
    o[k]=[a,b,T];time.sleep(.4)
kp=[[x['time_tag'][:13],x['kp']]for x in g('https://services.swpc.noaa.gov/products/noaa-planetary-k-index-forecast.json')if x['observed']!='observed'or x['time_tag']>'2026-12-28']
c=g('https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/eur.min.json');R={k:c['eur'][k]for k in('nok','usd','gbp','sek','dkk','chf','mxn','ars','cop','clp')}
json.dump({'f':datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%MZ'),'t':o,'kp':kp,'eur':R,'eurF':c['date']},open('app/directo.json','w'),ensure_ascii=False,separators=(',',':'));print(c['date'],R,kp[-3:],len(json.dumps(o)),o['Ballstad'][2][0],o['Ballstad'][2][-1])
