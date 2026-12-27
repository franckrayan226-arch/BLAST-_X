const assert=require('node:assert/strict'),{Readable}=require('node:stream'),{hook}=require('./live-pay.cjs')
async function check(method,event,status){
 const req=Readable.from(event?[Buffer.from(JSON.stringify({event}))]:[])
 req.method=method;req.headers={}
 assert.equal(await hook(req,(_,s=200)=>s),status)
}
;(async()=>{
 delete process.env.SASPAY_LIVE_WEBHOOK_SECRET
 delete process.env.BX_LIVE_APPROVED
 await check('POST','ping',200)
 await check('POST','webhook.verify',200)
 for(const m of ['GET','HEAD','POST'])await check(m,null,200)
 await check('POST','webhook.test',200)
 for(const e of ['transaction.success','settlement.success'])await check('POST',e,503)
 process.env.SASPAY_LIVE_WEBHOOK_SECRET='fixture-only'
 for(const e of ['webhook.test','transaction.success','settlement.success'])await check('POST',e,401)
 console.log('PASS 11')
})()
