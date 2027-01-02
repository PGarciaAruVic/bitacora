// Sirve las apps ya descifradas en este dispositivo. El resto va siempre a la red
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(u.origin!==location.origin||!u.pathname.includes('/mis-proyectos/v/'))return;
e.respondWith(caches.open('mp-abierto').then(c=>c.match(u.origin+u.pathname)).then(async r=>{if(!r)return new Response('No disponible',{status:404});
const g=e.request.headers.get('range');if(!g)return r;const b=await r.arrayBuffer(),m=/bytes=(\d*)-(\d*)/.exec(g)||[],a=m[1]?+m[1]:Math.max(0,b.byteLength-(+m[2]||0)),z=m[1]&&m[2]?Math.min(+m[2],b.byteLength-1):b.byteLength-1;
return new Response(b.slice(a,z+1),{status:206,headers:{'content-type':r.headers.get('content-type'),'content-range':`bytes ${a}-${z}/${b.byteLength}`,'accept-ranges':'bytes'}})}))});
