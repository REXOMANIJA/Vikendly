// Vikendly Tim – service worker for the admin app (/admin). Only shows push notifications and
// opens the right card when one is tapped; it caches nothing, so the admin always shows live data.

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { title: 'Vikendly', body: event.data ? event.data.text() : '' };
  }
  event.waitUntil(
    self.registration.showNotification(data.title || 'Vikendly', {
      body: data.body || '',
      icon: '/tim/icon-192.png',
      badge: '/tim/badge-96.png',
      // Android: big picture under the text (e.g. the house of a new request)
      image: data.image || undefined,
      lang: 'sr',
      timestamp: Date.now(),
      vibrate: [120, 60, 120],
      tag: data.tag || undefined,
      renotify: !!data.tag,
      data: { url: data.url || '/admin/sanduce' },
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.url || '/admin/sanduce', self.location.origin).href;
  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      const open = windows.find((w) => new URL(w.url).pathname.startsWith('/admin'));
      if (open) {
        await open.focus();
        return open.navigate(url);
      }
      return self.clients.openWindow(url);
    })()
  );
});
