// Notifications quand l'application est fermée. Rien n'est mis en cache.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});

self.addEventListener('push', event => {
  event.waitUntil(self.registration.showNotification('Sama GP', {
    body: 'Vous avez une nouvelle notification. Touchez pour la lire.',
    icon: '/icon-192.png',
    tag: 'samagp',
    renotify: true,
  }));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(self.clients.matchAll({ type: 'window' }).then(windows =>
    windows.length ? windows[0].focus() : self.clients.openWindow('/')));
});
