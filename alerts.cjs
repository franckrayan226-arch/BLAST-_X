
const crypto=require('node:crypto')
const digest=v=>crypto.createHash('sha256').update(v).digest('hex')
const keys=process.env.BX_VAPID?JSON.parse(process.env.BX_VAPID):null
function valid(s){
 try{
 const u=new URL(s.endpoint)
 return u.protocol==='https:'&&!u.port&&!u.username&&!u.password&&!u.hash&&
 ['fcm.googleapis.com','wns2-bl2p.notify.windows.com','updates.push.services.mozilla.com','web.push.apple.com'].includes(u.hostname)&&
 /^[\w-]{87}$/.test(s.keys.p256dh)&&/^[\w-]{22}$/.test(s.keys.auth)
 }catch{return false}
}
async function deliver(db,msg){
 if(!keys||!msg)return 'Interne'
 try{
 const {rows}=msg.device?{rows:[msg.device]}:await db.query('select subscription from bx_active_devices where name=$1 limit 20',[msg.name])
 if(!rows.length)return 'Interne'
 const results=await Promise.allSettled(rows.map(async({subscription:s})=>{
 if(!valid(s))throw Error('Abonnement incorrect')
 let proof=msg.proof
 if(!proof){
 proof=crypto.randomBytes(32).toString('hex')
 try{await db.query('INSERT INTO bx_delivery(proof,id,device) VALUES($1,$2,$3)',[digest(proof),msg.id,digest(s.endpoint)])}
 catch{proof=undefined}
 }
 await (await import("web-push")).sendNotification(s,JSON.stringify({body:msg.alert,proof}),{TTL:300,timeout:3500,vapidDetails:{subject:'https://niiva.site',...keys}})
 }))
 for(const [i,r] of results.entries()){
 if(r.status==='rejected'&&[404,410].includes(r.reason?.statusCode)){
 const s=rows[i].subscription
 await db.query('DELETE FROM bx_devices WHERE endpoint=$1 AND name=$2 AND subscription=$3::jsonb',[s.endpoint,msg.name,JSON.stringify(s)]).catch(()=>{})
 }
 }
 const n=results.filter(r=>r.status==='fulfilled').length
 const delivery=n?'Interne · Push accepté '+n+'/'+rows.length:'Interne · Échec push'
 await db.query("update inbox set delivery=$1 where id=$2 and delivery='Interne'",[delivery,msg.id])
 return delivery
 }catch{return 'Interne'}
}
module.exports={deliver,valid,key:keys?.publicKey}

