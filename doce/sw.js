const C="doce-355db2e23a",P="pose-doce-1",A=["./","./manifest.webmanifest","./icono-180.png","./icono-192.png","./icono-512.png"];
addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(A)).then(()=>skipWaiting())));
addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("doce-")&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin)return;
if(u.pathname.includes("/pose/")){e.respondWith(caches.open(P).then(c=>c.match(e.request).then(r=>r||fetch(e.request).then(q=>{if(q.ok)c.put(e.request,q.clone());return q}))));return}
e.respondWith(caches.open(C).then(c=>c.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==="navigate"?c.match("./"):undefined)).then(r=>r||fetch(e.request))))});
