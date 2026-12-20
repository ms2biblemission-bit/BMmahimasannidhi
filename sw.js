const CACHE = 'bm-v11';
const CORE_FILES = ['index.html','bible.html','kids.html','daily.html','quiz.html','gallery.html','archive.html','prayer.html','prayer-chat.html','books.html','songs.html','voice.html','videos.html','calendar.html','events.html','admin-chat.html','kathalu-cover.html','kathalu.html','sponsors.html','posts.json','manifest.json','icon-192.png','icon-512.png','logo.png','jesus.jpg','devadasu.jpg','kathalu-top.jpg'];
const OPTIONAL_FILES = ['bible.json','bible-audio.json','books.json','songs.json','videos.json','voice.json','gallery.json','sponsors.json','kathalu.json','prarthana.json','bommalu.json','kids.json','posts.json','IMG-20260824-WA0007.jpg','IMG-20261106-WA0037.jpg'];
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(async c => {
      try { await c.add('./'); } catch (err) {}
      for (let f of CORE_FILES.concat(OPTIONAL_FILES)) {
        try { await c.add(f); } catch (err) {}
      }
    }).then(() => self.skipWaiting())
  );
});
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.map(k => {
      if (k.indexOf('bm-v') === 0 && k !== CACHE) return caches.delete(k);
    }))).then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  let url = e.request.url;
  if (url.indexOf('ntfy.sh') >= 0) return;
  if (url.indexOf('script.google.com') >= 0) return;
  if (url.indexOf('firebaseio.com') >= 0) {
    e.respondWith(fetch(e.request).then(res => {
      if (res && res.status === 200) {
        let copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request.url.split('?')[0], copy));
      }
      return res;
    }).catch(() => caches.match(e.request.url.split('?')[0])));
    return;
  }
  if (url.includes('.json')) {
    e.respondWith(fetch(e.request).then(res => {
      if (res && res.status === 200) {
        let copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request.url.split('?')[0], copy));
      }
      return res;
    }).catch(() => caches.match(e.request, {ignoreSearch:true})));
    return;
  }
  if (e.request.destination === 'document' || e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).then(res => {
      if (res && res.status === 200) {
        let copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request.url.split('?')[0], copy));
      }
      return res;
    }).catch(() => caches.match(e.request, {ignoreSearch:true}).then(r => r || caches.match('./index.html')).then(r => r || caches.match('index.html'))));
    return;
  }
  e.respondWith(caches.match(e.request, {ignoreSearch:true}).then(r => r || fetch(e.request).then(res => {
    if (res && res.status === 200) {
      let copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
    }
    return res;
  })).catch(() => caches.match(e.request, {ignoreSearch:true})));
});