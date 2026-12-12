const CACHE = 'bm-v6';
const CORE_FILES = ['index.html','kids.html','daily.html','quiz.html','gallery.html','archive.html','prayer.html','books.html','songs.html','voice.html','videos.html','calendar.html','kathalu-cover.html','sponsors.html','posts.json','manifest.json','icon-192.png','icon-512.png','logo.png','jesus.jpg','devadasu.jpg','kathalu-top.jpg'];
const OPTIONAL_FILES = ['bible.json','books.json','songs.json','videos.json','voice.json','gallery.json','sponsors.json','kathalu.json','prarthana.json','bommalu.json','IMG-20260824-WA0007.jpg','IMG-20261106-WA0037.jpg'];
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(async c => {
      for(let f of CORE_FILES){
        try{ await c.add(f); }catch(err){}
      }
      for(let f of OPTIONAL_FILES){
        try{ await c.add(f); }catch(err){}
      }
    })
  );
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.map(k => {
    if(k !== CACHE) return caches.delete(k);
  })));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  let url = e.request.url;
  // JSON - ఎప్పుడూ కొత్తది
  if(url.includes('.json')){
    e.respondWith(fetch(e.request).then(res => {
      if(res && res.status===200){
        let copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match(e.request)));
    return;
  }
  // HTML కోసం - ముందు నెట్, నెట్ లేకపోతే కాష్
  if(e.request.destination === 'document' || e.request.mode === 'navigate'){
    e.respondWith(fetch(e.request).then(res => {
      if(res && res.status===200){
        let copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
    return;
  }
  // ఫోటోలు / CSS / JS - ముందు కాష్, లేకపోతే నెట్
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => {
    if(res && res.status===200){
      let copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
    }
    return res;
  })).catch(() => caches.match(e.request)));
});
