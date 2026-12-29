// Guarda la app entera y los trozos de mapa que ya se han visto, para usarla sin cobertura
const V='lofoten-app-3',MAPA='lofoten-mapa',TOPE=1500;
const BASE=['./','index.html','anterior.html','app.css','app.js','datos.js','servicios.js','manifest.json','cielo.jpg','Bangers-Regular.ttf','icono-192.png','leaflet/leaflet.js','leaflet/leaflet.css'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(BASE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('lofoten-app-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET')return;
  if(u.hostname==='tile.openstreetmap.org'){
    e.respondWith(caches.open(MAPA).then(async c=>{
      const g=await c.match(r); if(g)return g;
      const f=await fetch(r);
      if(f.ok||f.type==='opaque'){await c.put(r,f.clone());const k=await c.keys();if(k.length>TOPE)await c.delete(k[0]);}
      return f;
    }));
  }else if(u.origin===location.origin){
    e.respondWith(caches.open(V).then(async c=>{
      const g=await c.match(r,{ignoreSearch:true});
      const red=fetch(r).then(f=>{if(f.ok)c.put(r,f.clone());return f;});
      if(g){red.catch(()=>{});return g;}
      return red;
    }));
  }
});
