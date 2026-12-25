self.addEventListener('push',event=>event.waitUntil(self.registration.showNotification('BLAST X',{body:event.data?.json().body||'Nouveau message',icon:'/logo.png'})))
self.addEventListener('notificationclick',event=>{event.notification.close();event.waitUntil(clients.openWindow('/game#inbox'))})
