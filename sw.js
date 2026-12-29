const prefix='sf-garden-'+self.registration.scope+'-',cacheName=prefix+'9e6b89297641'
const assets=["again.mp3","anki-worker.js","app.css","bach.png","bloom.mp3","bundle.js","config.js","garden.mp3","icon-192.png","icon-512.png","index.html","manifest.webmanifest","pixel.woff2","query.js","sakura.png","sql.js","tap.mp3","yes.mp3"]
const root=self.registration.scope
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const store=await caches.open(cacheName)
 await store.addAll(assets.map(f=>new Request(new URL(f,root),{cache:'reload'})))
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(let k of await caches.keys())if(k.startsWith(prefix)&&k!==cacheName)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 let req=event.request,u=new URL(req.url)
 if(req.method!=='GET'||!u.href.startsWith(root))return
 const file=u.pathname.slice(new URL(root).pathname.length)||'index.html'
 if(!assets.includes(file))return
 event.respondWith((async()=>{
 let store=await caches.open(cacheName)
 let match=await store.match(new URL(file,root))
 if(req.mode==='navigate'||!match)return fetch(req).catch(()=>match||Response.error())
 if(!req.headers.has('Range'))return match
 let m=/^bytes=(\d+)-(\d*)$/.exec(req.headers.get('Range'))
 if(!m)return fetch(req)
 let buf=await match.arrayBuffer(),start=+m[1],end=m[2]?Math.min(+m[2],buf.byteLength-1):buf.byteLength-1
 if(start>end)return new Response(null,{status:416})
 return new Response(buf.slice(start,end+1),{status:206,headers:{'Content-Type':match.headers.get('Content-Type'),'Content-Length':String(end-start+1),'Content-Range':'bytes '+start+'-'+end+'/'+buf.byteLength,'Accept-Ranges':'bytes'}})
 })())
})
