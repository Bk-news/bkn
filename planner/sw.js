// يفتح البلانر بدون نت: الشبكة أول، والنسخة المحفوظة إذا ما فيه نت
const C = 'planner-1', F = ['./', 'app.js', 'parse.js', 'icon.png', ...['sans-Regular', 'sans-Medium', 'sans-Bold', 'serif-display-Light', 'serif-display-Regular'].map(f => 'fonts/thmanyah-' + f + '.woff2')];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(F))) });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => { if (e.request.method !== 'GET') return; e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)) } return r }).catch(() => caches.open(C).then(c => c.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? c.match('./') : Response.error()))))) });
