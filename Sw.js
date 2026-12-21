/* ChatApp Service Worker - Background Push & Notification Click */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('push', (event) => {
  let payload = {};
  try { payload = event.data ? event.data.json() : {}; } catch (e) {}
  const data = payload.data || payload;
  const title = data.title || (payload.notification && payload.notification.title) || 'رسالة جديدة - شات آب';
  const body = data.body || (payload.notification && payload.notification.body) || 'لديك إشعار جديد';
  const isCall = data.type === 'call';
  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      tag: isCall ? 'chatapp-incoming-call' : ('chatapp-msg-' + (data.roomId || 'general')),
      requireInteraction: isCall,
      renotify: true,
      vibrate: isCall ? [400, 150, 400, 150, 400] : [180, 100, 180],
      data
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const data = event.notification.data || {};
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientsArr) => {
      for (const client of clientsArr) {
        if ('focus' in client) {
          if (data.type === 'call') client.postMessage({ type: 'OPEN_CALL', data });
          return client.focus();
        }
      }
      if (self.clients.openWindow) return self.clients.openWindow('./index.html');
    })
  );
});