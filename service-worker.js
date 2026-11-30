const CACHE_NAME='zoyra-v2.7.0-cache';
const urlsToCache=['./','./index.html','./manifest.json','./privacy.html','./terms.html'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE_NAME).then(c=>c.addAll(urlsToCache)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(names=>Promise.all(names.filter(n=>n!==CACHE_NAME).map(n=>caches.delete(n)))));self.clients.claim()});
// FIX: only handle GET requests for this site + Firebase JS libs. Firestore/API traffic must never be intercepted or cached.
// Pages are network-first (so updates show up), everything else cache-first.
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  const sameOrigin=url.origin===self.location.origin;
  const isFirebaseLib=url.hostname==='www.gstatic.com'&&url.pathname.startsWith('/firebasejs/');
  if(!sameOrigin&&!isFirebaseLib)return;
  if(req.mode==='navigate'){
    e.respondWith(fetch(req).then(res=>{const copy=res.clone();caches.open(CACHE_NAME).then(c=>c.put(req,copy));return res}).catch(()=>caches.match(req).then(r=>r||caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.match(req).then(r=>r||fetch(req).then(res=>{if(res&&(res.ok||res.type==='opaque')){const copy=res.clone();caches.open(CACHE_NAME).then(c=>c.put(req,copy))}return res})));
});
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch(_){d={body:e.data?e.data.text():''}}const opts={body:d.body||'New message',icon:'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="20" fill="%2364b5ef"/><text x="50" y="68" font-size="55" text-anchor="middle" fill="white" font-family="Arial" font-weight="bold">Z</text></svg>',badge:'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="20" fill="%2364b5ef"/><text x="50" y="68" font-size="55" text-anchor="middle" fill="white" font-family="Arial" font-weight="bold">Z</text></svg>',vibrate:[200,100,200],tag:'zoyra',requireInteraction:true};e.waitUntil(self.registration.showNotification(d.title||'ZOYRA',opts))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(l=>{if(l.length>0)return l[0].focus();return clients.openWindow('./')}))});
