// sw.js - Service Worker لاستقبال إشعارات المكالمات والرسائل في الخلفية (حتى لو النافذة مقفولة)

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// استقبال إشعارات Web Push / Firebase Cloud Messaging في الخلفية
self.addEventListener('push', (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch (e) {
    payload = { title: 'مكالمة صوتية واردة', body: event.data ? event.data.text() : 'شخص يتصل بك الآن' };
  }

  const notif = payload.notification || payload;
  const data = payload.data || {};
  const title = notif.title || data.title || 'مكالمة صوتية واردة';
  const body = notif.body || data.body || 'اضغط للرد على المكالمة';

  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      tag: data.tag || 'chatapp-incoming-call',
      requireInteraction: true,
      renotify: true,
      vibrate: [300, 150, 300, 150, 300],
      data: {
        url: data.url || './index.html',
        callId: data.callId || '',
        callerName: data.callerName || ''
      }
    })
  );
});

// عند الضغط على الإشعار: افتح أو فعّل نافذة الموقع فوراً
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || './index.html';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          client.focus();
          client.postMessage({ type: 'OPEN_CALL', data: event.notification.data || {} });
          return;
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});
