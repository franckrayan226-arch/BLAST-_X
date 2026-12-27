const crypto=require('node:crypto')
const digest=(purpose,...parts)=>crypto.createHmac('sha256',process.env.RESEND_API_KEY).update(JSON.stringify([purpose,...parts])).digest('hex')
const ready=()=>!!process.env.RESEND_API_KEY
const normalize=v=>typeof v==='string'&&v.trim().length<=254&&/^[a-z0-9_.+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(v.trim())?v.trim().toLowerCase():''
async function issue(one,scope,address,label){
 const tag=digest('scope',scope)
 const ok=await one("INSERT INTO bx_limits VALUES($1,1,now()+interval '60 seconds') ON CONFLICT(bucket) DO UPDATE SET expires=excluded.expires WHERE bx_limits.expires<=now() RETURNING hits",'cool:'+tag)
 if(!ok)return false
 const code=crypto.randomInt(1000000000,10000000000).toString()
 const r=await fetch('https://api.resend.com/emails',{method:'POST',redirect:'error',signal:AbortSignal.timeout(5500),headers:{Authorization:'Bearer '+process.env.RESEND_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({from:process.env.BX_MAIL_FROM||'BLAST X <securite@niiva.site>',to:[address],subject:'BLAST X · '+label,text:label+'\nCode à usage unique : '+code+'\nExpire dans 3 minutes. Ne partage jamais ce code. Si tu n’as rien demandé, ignore ce message.'})})
 if(!r.ok||!(await r.json()).id)throw Error('Envoi indisponible')
 await one("DELETE FROM bx_limits WHERE bucket LIKE $1",tag+':%')
 await one("INSERT INTO bx_limits VALUES($1,1,now()+interval '3 minutes')",tag+':'+digest('otp',scope,code))
 return true
}
async function consume(one,scope,code){
 if(typeof code!=='string'||!/^\d{10}$/.test(code))return false
 return !!await one('DELETE FROM bx_limits WHERE bucket=$1 AND expires>now() RETURNING hits',digest('scope',scope)+':'+digest('otp',scope,code))
}
module.exports={ready,normalize,issue,consume}
