const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs')
const name='Test'+Date.now().toString().slice(-10)
const origin='https://127.0.0.1:4559',local='http://127.0.0.1:4559'
Object.assign(process.env,{PUBLIC_ORIGIN:origin,VERCEL:'1',SASPAY_TEST_PLAYER:name,SASPAY_TEST_KEY:'sk_test_fixture',DATABASE_URL:'postgresql://bench:'+encodeURIComponent(process.env.PGPASSWORD)+'@127.0.0.1:54983/postgres'})
const native=fetch,server=http.createServer(require('./server.cjs')),ids=new Map()
let cookie='',calls=0
global.fetch=async(url,opt)=>{
 assert(url.startsWith('https://sandbox-api.saspay.me/api/v1/'))
 assert.equal(opt.redirect,'error')
 if(opt.method==='POST'){
 const input=JSON.parse(opt.body),id=crypto.randomUUID()
 assert(opt.headers['Idempotency-Key'])
 ids.set(id,input.customer.phone.slice(-1));calls++
 return Response.json({success:true,data:{id}})
 }
 const id=url.split('/').at(-3),k=ids.get(id)
 return Response.json({success:true,data:{id,currency:'XOF',requested_amount:k==='2'?999:1000,status:k==='9'?'PENDING':k==='1'?'FAILED':'SUCCESS'}})
}
async function api(p,b){
 const res=await native(local+p,{method:b?'POST':'GET',headers:{origin,cookie,'content-type':'application/json'},body:b&&JSON.stringify(b)})
 if(res.headers.has('set-cookie'))cookie=res.headers.get('set-cookie').split(';')[0]
 assert.equal(res.status,200)
 return res.json()
}
;(async()=>{
 const c=new(require('pg').Client)({connectionString:process.env.DATABASE_URL})
 await c.connect();await c.query(fs.readFileSync('delivery.sql','utf8'));await c.query(fs.readFileSync('guard.sql','utf8'));await c.query(fs.readFileSync('risk.sql','utf8'));await c.end()
 await new Promise(r=>server.listen(4559,'127.0.0.1',r))
 process.env.BX_FACTOR_KEY=require('crypto').randomBytes(32).toString('hex')
 const password=crypto.randomUUID()
 await api('/register',{name,pw:password})
 const factor=await api('/factor',{password})
 const totp=new (require('otpauth').TOTP)({secret:factor.secret})
 const now=Date.now(),otp=totp.generate({timestamp:now-30000})
 const kit=await api('/factor',{activate:true,otp})
 assert(kit.ok&&kit.spare&&kit.rescue!==kit.spare)
 const replay=await api('/request',{password,otp,kind:'Retrait',provider:'SasPay sandbox',amount:1000,ref:crypto.randomUUID()})
 assert(replay.retryPassword)
 // Remaining tests isolate the settlement logic after checking real enrollment and replay rejection.
 const originalVerify=require('./guard.cjs').verify
 require('./guard.cjs').verify=async()=>true
 const refused=await api('/request',{kind:'Retrait',provider:'SasPay sandbox',amount:1000,ref:crypto.randomUUID()})
 assert(refused.retryPassword);assert.equal((await api('/state')).balance,50000)
 const b={kind:'Dépôt',amount:1000,network:'moov_bf',provider:'SasPay sandbox'}
 for(const scenario of ['1','2','9']){
 const r=await api('/request',{...b,scenario,ref:crypto.randomUUID()})
 assert(r.error);assert.equal(r.pending,scenario==='9')
 assert.equal((await api('/state')).balance,50000)
 }
 const history=await api('/history')
 const waiting=history.pending.find(x=>x.status==='PENDING')
 assert(waiting)
 const resumed=await api('/request',{ref:waiting.ref,resume:true,provider:b.provider})
 assert(resumed.pending)
 const key=process.env.SASPAY_WEBHOOK_SECRET=crypto.randomUUID()
 const id=[...ids].find(x=>x[1]==='9')[0]
 ids.set(id,'0')
 let payload=JSON.stringify({event:'transaction.success',data:{id}})
 const hook=async (age,invalid=false)=>{
 const ts=String(Math.floor(Date.now()/1000)-age)
 const sig=require('crypto').createHmac('sha256',key).update(ts+'.'+payload).digest('hex')
 return (await native(local+'/sas-webhook',{method:'POST',headers:{'x-webhook-timestamp':ts,'x-webhook-signature':sig},body:payload+(invalid?' ':'')})).status
 }
 assert.equal(await hook(400),401);assert.equal(await hook(0,true),401)
 assert.deepEqual(await Promise.all([hook(0),hook(0)]),[200,200])
 assert.equal((await api('/state')).balance,51000)
 const req={...b,scenario:'0',ref:crypto.randomUUID()}
 const first=await api('/request',req);assert(first.id)
 assert.equal((await api('/request',req)).id,first.id)
 assert.equal((await api('/state')).balance,52000)
 assert((await api('/request',{...req,password,kind:'Retrait',network:'orange_bf',ref:crypto.randomUUID()})).id)
 assert.equal((await api('/state')).balance,51000)
 assert.equal(calls,5)
 assert.equal((await api('/history')).requests.length,3)
 const payout={...b,password,kind:'Retrait',ref:crypto.randomUUID(),scenario:'9'}
 assert((await api('/request',payout)).pending)
 assert.equal(Number((await api('/state')).held),1000)
 const payoutId=[...ids.keys()].at(-1)
 ids.set(payoutId,'0')
 payload=JSON.stringify({event:'settlement.success',data:{id:payoutId}})
 assert.deepEqual(await Promise.all([hook(0),hook(0)]),[200,200])
 const final=await api('/history')
 assert.equal(final.balance,50000)
 assert.equal(Number(final.held),0)
 assert.equal(final.requests.filter(t=>t.ref===payout.ref).length,1)
 assert((await api('/request',{...payout,ref:crypto.randomUUID(),scenario:'1'})).error)
 assert.equal(Number((await api('/state')).held),0)
 assert.equal((await api('/state')).balance,50000)
 process.env.CRON_SECRET=crypto.randomUUID()
 const sweep=()=>native(local+'/reconcile',{headers:{authorization:'Bearer '+process.env.CRON_SECRET}})
 assert.equal((await native(local+'/reconcile')).status,401)
 const late={...payout,ref:crypto.randomUUID()}

 const db=new(require('pg').Client)({connectionString:process.env.DATABASE_URL})
 await db.connect()
 // The preceding eight requests exhaust this fixture's minute bucket.
 assert.match((await api('/request',late)).error,/minute/)
 await db.query("DELETE FROM bx_limits WHERE bucket=$1",[require('crypto').createHash('sha256').update('sandbox|'+name+'|undefined').digest('hex')])
 await db.query("DELETE FROM bx_limits WHERE bucket=$1",[require('crypto').createHash('sha256').update('withdraw|'+name+'|global').digest('hex')])
 assert((await api('/request',late)).pending)
 ids.set([...ids.keys()].at(-1),'0')
 await db.query("update bx_sas_tests set checked=now()-interval '2 minutes' where ref=$1",[late.ref])
 await db.end()
 assert.deepEqual(await (await sweep()).json(),{checked:1,errors:0})
 assert.equal((await api('/state')).balance,49000)
 assert.equal(Number((await api('/state')).held),0)
 assert.equal((await (await sweep()).json()).checked,0)
 assert((await api('/factor',{recover:true,rescue:kit.spare,password})).ok)
 assert((await api('/factor',{recover:true,rescue:kit.rescue,password})).error)
 const frozen=await api('/request',{...payout,password,ref:crypto.randomUUID()})
 assert.match(frozen.error,/24 h/)
 require('./guard.cjs').verify=originalVerify
 process.env.SASPAY_TEST_KEY='sk_live_fixture'
 assert(!require('./saspay.cjs').enabled(name))
 console.log('OK sandbox mock')
})().then(()=>server.close(),e=>{console.error(e);process.exit(1)})
