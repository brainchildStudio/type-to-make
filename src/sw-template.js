// 빌드 때 vite.config.ts 가 파일 목록과 버전을 채워 dist/sw.js 로 낸다
const CACHE = 'ttm-__VERSION__'
const PRECACHE = __PRECACHE__

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('ttm-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  // 페이지는 네트워크 먼저, 끊기면 캐시한 첫 화면
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).catch(() => caches.match('/index.html', { ignoreVary: true })))
    return
  }
  // 같은 출처 파일은 캐시 먼저
  if (url.origin === self.location.origin) {
    e.respondWith(caches.match(req, { ignoreVary: true }).then((hit) => hit || fetch(req)))
    return
  }
  // 웹폰트(CDN)는 캐시를 먼저 내주고 뒤에서 새로 받아 둔다
  if (/fonts\.(googleapis|gstatic)\.com|cdn\.jsdelivr\.net/.test(url.host)) {
    e.respondWith(
      caches.open(CACHE).then((c) =>
        c.match(req).then((hit) => {
          const net = fetch(req).then((res) => { if (res.ok || res.type === 'opaque') c.put(req, res.clone()); return res }).catch(() => hit)
          return hit || net
        }),
      ),
    )
  }
})
