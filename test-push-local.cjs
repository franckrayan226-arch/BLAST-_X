const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),http=require('http')
const origin='https://127.0.0.1:4559'
Object.assign(process.env,{PUBLIC_ORIGIN:origin,VERCEL:'1',DATABASE_URL:'postgresql://bench:'+encodeURIComponent(process.env.PGPASSWORD)+'@127.0.0.1:54983/postgres'})
const alerts=require('./alerts.cjs')
let message,cookie=''
alerts.key='fixture'
alerts.deliver=async(db,m)=>{message=m;return 'Interne · Push accepté 1/1'}
const server=http.createServer(require('./server.cjs'))
async function api(path,body,status=200){
 const res=await fetch('http://127.0.0.1:4559'+path,{method:body?'POST':'GET',headers:{origin,cookie,'content-type':'application/json'},body:body&&JSON.stringify(body)})
 if(res.headers.has('set-cookie'))cookie=res.headers.get('set-cookie').split(';')[0]
 assert.equal(res.status,status,path)
 return res.json()
}
;(async()=>{
 const c=new(require('pg').Client)({connectionString:process.env.DATABASE_URL})
 await c.connect();await c.query(fs.readFileSync('delivery.sql','utf8'));await c.query(fs.readFileSync('risk.sql','utf8'));await c.end()
 await new Promise(r=>server.listen(4559,'127.0.0.1',r))
 await api('/register',{name:'P'+Date.now(),pw:crypto.randomUUID()})
 await api('/push-test',{},409)
 await api('/subscribe',{sub:{endpoint:'https://fcm.googleapis.com/test/'+crypto.randomUUID(),keys:{p256dh:'A'.repeat(87),auth:'B'.repeat(22)}}})
 const r=await api('/push-test',{})
 const proof=message.proof
 assert.equal(r.testId,message.id)
 await api('/push-receipt',{proof:'a'.repeat(64)},409)
 let handler,display=false
 vm.runInNewContext(fs.readFileSync('push.js','utf8'),{self:{addEventListener:(k,h)=>{if(k==='push')handler=h},registration:{showNotification:async()=>{display=true}}},fetch:(path,opt)=>{assert(display);return api(path,JSON.parse(opt.body))}})
 await new Promise((ok,fail)=>handler({data:{json:()=>({proof})},waitUntil:p=>p.then(ok,fail)}))
 assert.equal((await api('/messages')).messages[0].delivery,'Notification affichée par le navigateur')
 await api('/push-receipt',{proof},409)
 console.log('OK ACK')
})().then(()=>server.close(),e=>{console.error(e.message);process.exit(1)})

