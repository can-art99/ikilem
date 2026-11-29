// İkilem service worker: yalnızca bildirimler. Sayfaları önbelleğe almaz.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { title: 'İkilem', body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'İkilem', {
    body: d.body || '',
    icon: 'icon-192.png',
    badge: 'icon-192.png',
    tag: d.tag || undefined,
    lang: 'tr',
    data: { url: d.url || './#duello' }
  }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  // Bildirimden açıldığı işaretlenir (uygulama normalde Türkiye sekmesinden başlar, bildirimde ilgili sekmeye gider)
  const u = new URL(e.notification.data?.url || './#duello', self.registration.scope); u.searchParams.set('src', 'bildirim'); const url = u.href;
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of all) { if (c.url.startsWith(self.registration.scope)) { await c.focus(); return c.navigate(url).catch(() => {}); } }
    return self.clients.openWindow(url);
  })());
});
