self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()))
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
self.addEventListener('push',event=>event.waitUntil((async()=>{
 let data
 try{data=event.data?.json()}catch{}
 await self.registration.showNotification('BLAST X',{body:data?.body||'Nouveau message',icon:'/logo.png'})
 if(/^[a-f0-9]{64}$/.test(data?.proof||'')){
 for(const delay of [0,1200,4000]){
 if(delay)await new Promise(resolve=>setTimeout(resolve,delay))
 const response=await fetch('/push-receipt',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({proof:data.proof})}).catch(()=>null)
 if(response&&(response.ok||[403,409].includes(response.status)))break
 }
 }
})()))
self.addEventListener('notificationclick',event=>{
 event.notification.close()
 event.waitUntil(clients.openWindow('/game#inbox'))
})
