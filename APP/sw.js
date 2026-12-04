/* Releases activate when the learner chooses Update now. Only this worker cleans caches. */
importScripts('./version.js');
const CACHE = 'salama-v' + self.SALAMA_VERSION;
const CORE = ['./', './index.html', './version.js', './styles.css', './app.js',
  './data/content.js', './data/study.js', './js/core.js', './js/speech.js', './js/ui.js',
  './js/study-core.js', './js/views/today.js'];
const OPTIONAL = ['./fresh.html', './study.css', './board.css', './manifest.webmanifest',
  './js/views/study-hub.js', './js/views/study-lesson.js', './js/views/course.js',
  './js/views/session.js', './js/views/review.js', './js/views/quiz.js', './js/views/words.js',
  './js/views/library.js', './js/views/edit.js', './js/views/progress.js', './js/views/settings.js',
  './js/views/record.js', './js/views/board.js', './data/custom_voices.json',
  './media/icon.svg', './media/icon-192.png', './media/icon-512.png'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(async cache => {
    // An incomplete core cannot safely replace a working release. Optional screens
    // and icons fail independently, so one missing asset cannot reject installation.
    await cache.addAll(CORE.map(url => new Request(url, {cache:'reload'})));
    await Promise.allSettled(OPTIONAL.map(url => cache.add(new Request(url, {cache:'reload'}))));
  }));
});
self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const current = await caches.open(CACHE);
    const keys = await caches.keys();
    const old = keys.filter(key => key.startsWith('salama-v') && key !== CACHE);
    // Carry cached audio forward: updates must not erase an offline voice library.
    for (const name of old) {
      const cache = await caches.open(name);
      for (const request of await cache.keys()) {
        if (/\/media\/.*\.(?:wav|mp3|ogg|webm)(?:\?|$)/i.test(request.url)) {
          const response = await cache.match(request);
          if (response && !(await current.match(request))) await current.put(request, response);
        }
      }
    }
    await Promise.all(old.map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const dynamic = /\/media\//.test(url.pathname) || /\/custom_voices\.json$/.test(url.pathname);
    const cached = await cache.match(req, {ignoreSearch:true});
    // Audio elements request byte ranges. Serve those from a cached full clip
    // offline; never store a 206 response as if it were the complete recording.
    if (req.headers.has('range')) {
      if (!cached) return fetch(req);
      const match = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range'));
      if (!match) return new Response(null, {status:416});
      const bytes = await cached.arrayBuffer();
      const start = match[1] ? Number(match[1]) : Math.max(0, bytes.byteLength - Number(match[2]));
      const end = match[1] ? Math.min(bytes.byteLength - 1, match[2] ? Number(match[2]) : bytes.byteLength - 1) : bytes.byteLength - 1;
      if (start > end || start >= bytes.byteLength) return new Response(null, {status:416, headers:{'Content-Range':'bytes */' + bytes.byteLength}});
      return new Response(bytes.slice(start, end + 1), {status:206, headers:{
        'Content-Type':cached.headers.get('Content-Type') || 'audio/wav',
        'Content-Range':'bytes ' + start + '-' + end + '/' + bytes.byteLength,
        'Content-Length':String(end - start + 1), 'Accept-Ranges':'bytes'
      }});
    }
    // Shell and code belong to one release; online requests must not mix versions.
    if (cached && !dynamic) return cached;
    try {
      const response = await fetch(req, {cache:'no-cache'});
      if (!response.ok && cached) return cached;
      if (response.ok && response.status === 200) await cache.put(req, response.clone());
      return response;
    } catch (error) {
      if (cached) return cached;
      if (req.mode === 'navigate') return (await cache.match('./index.html')) || Response.error();
      return new Response('Not available offline yet.', {status:503});
    }
  })());
});
