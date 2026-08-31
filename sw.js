/* Najah Pressing - service worker geofencing */
const GEO = { lat: 31.6721418, lng: -8.0118697, radius: 100 };
const COOLDOWN = 6 * 60 * 60 * 1000; // 6h entre deux notifications

self.addEventListener('install', (e) => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

function notify() {
  return self.registration.showNotification('Bonjour 👋 Vous êtes à côté de Najah Pressing', {
    body: 'Le meilleur des pressings à Marrakech. Venez profiter de nos offres exclusives !',
    icon: 'icon-192.png',
    badge: 'icon-192.png',
    tag: 'najah-geofence',
    renotify: true,
    requireInteraction: true,
    vibrate: [200, 100, 200],
    data: { url: '/' },
  });
}

// Notification déclenchée par la page (géolocalisation)
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'NAJAH_GEOFENCE_ENTER') {
    event.waitUntil(notify(event.data));
  }
});

// Push serveur (si un jour un serveur push est branché)
self.addEventListener('push', (event) => {
  let payload = {};
  try { payload = event.data ? event.data.json() : {}; } catch (_) {}
  event.waitUntil(
    self.registration.showNotification(
      payload.title || 'Najah Pressing',
      {
        body: payload.body || 'Venez profiter de nos offres exclusives !',
        icon: 'icon-192.png',
        tag: 'najah-push',
        data: { url: payload.url || '/' },
      },
    ),
  );
});

// Réveil périodique en arrière-plan : demande une position aux onglets ouverts,
// et sur Chrome Android installé, garde le geofencing vivant.
self.addEventListener('periodicsync', (event) => {
  if (event.tag !== 'najah-geofence') return;
  event.waitUntil((async () => {
    const clientsList = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    clientsList.forEach((c) => c.postMessage({ type: 'NAJAH_CHECK_POSITION' }));
  })());
});

self.addEventListener('sync', (event) => {
  if (event.tag !== 'najah-geofence') return;
  event.waitUntil((async () => {
    const clientsList = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    clientsList.forEach((c) => c.postMessage({ type: 'NAJAH_CHECK_POSITION' }));
  })());
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || '/';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const c of list) { if ('focus' in c) return c.focus(); }
      return self.clients.openWindow(url);
    }),
  );
});

self.GEO = GEO;
self.COOLDOWN = COOLDOWN;
