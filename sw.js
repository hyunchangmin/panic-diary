// 공황일지 서비스워커: 한 번 열면 인터넷이 없어도 앱이 열리도록 파일을 저장해 둡니다.
// 화면을 고친 뒤에는 아래 버전 숫자를 올려야 휴대폰에 새 화면이 반영됩니다.
const CACHE = 'panic-diary-v1';
const CORE = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
  );
  self.clients.claim();
});

// 인터넷이 되면 최신 파일을 받고, 안 되면 저장해 둔 파일로 엽니다.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
