const {valid}=require('./payments.cjs')
const pending={pending:true,error:'Confirmation en attente. Ne recommence pas cette opération.'}
const uuid=x=>typeof x==='string'&&/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(x)
const enabled=()=>process.env.BX_LIVE_APPROVED==='yes'&&process.env.VERCEL_ENV==='production'&&/^sk_live_[\w-]+$/.test(process.env.SASPAY_LIVE_KEY||'')&&!!process.env.SASPAY_LIVE_WEBHOOK_SECRET&&!!process.env.FIXIE_URL
async function prepare(one,name,b){
 const {kind,amount,ref,network,phone}=b
 if(!uuid(ref))return {error:'Référence invalide'}
 const u=await one('select balance,held,wire,pay from users where name=$1 for update',name)
 const prev=await one('select * from bx_live_orders where ref=$1',ref)
 if(prev){
 if(prev.name!==name||(!b.resume&&['kind','amount','network','phone'].some(k=>prev[k]!==b[k])))return {error:'Référence indisponible'}
 return {liveOrder:ref}
 }
 if(b.resume||!['Dépôt','Retrait'].includes(kind)||!Number.isInteger(amount)||amount<1000||amount>50000||!['orange_bf','moov_bf'].includes(network)||typeof phone!=='string'||!/^\d{8}$/.test(phone))return {error:'Opération invalide'}
 const debit=kind==='Retrait'
 if(debit&&(u.balance-u.held<amount||u.wire>=0&&u.pay<0))return {error:'Solde insuffisant ou partie en cours'}
 if(!await one('insert into bx_live_orders(name,ref,amount,kind,network,phone) values($1,$2,$3,$4,$5,$6) on conflict do nothing returning ref',name,ref,amount,kind,network,phone))return {error:'Une opération est déjà en cours.'}
 if(debit)await one('update users set held=held+$2 where name=$1 returning name',name,amount)
 return {liveOrder:ref}
}
async function api(o){
 if(!enabled())throw Error('closed')
 const debit=o.kind==='Retrait',id=o.external_id
 if(debit&&!process.env.FIXIE_URL)throw Error('proxy')
 const path=(debit?'payouts/':'payments/')+(id?id+'/verify/':debit?'initialize/':'softpay/')
 const customer={phone:'+226'+o.phone}
 const data={amount:o.amount.toFixed(2),currency:'XOF',country:'BF',customer,description:'BLAST X '+o.ref,...(debit?{method:o.network,recipient:{msisdn:o.phone}}:{network:o.network})}
 const r=await fetch('https://api.saspay.me/api/v1/'+path,{...(debit?require('./fixie.cjs').payoutOptions():{}),method:id?'GET':'POST',redirect:'error',signal:AbortSignal.timeout(7500),headers:{Authorization:'Bearer '+process.env.SASPAY_LIVE_KEY,'Content-Type':'application/json',...(!id?{'Idempotency-Key':o.ref}:{})},body:id?undefined:JSON.stringify(data)})
 if(!r.ok)throw Error('provider')
 const j=await r.json()
 if(j.success!==true||!uuid(j.data?.id))throw Error('provider')
 return j.data
}
async function processOrder(db,tx,ref,call=api){
 const one=async(q,...args)=>(await db.query(q,args)).rows[0]
 // Commit the claim before any POST. An ambiguous POST is never repeated.
 let o=await one("update bx_live_orders set status='SENDING',checked=now() where ref=$1 and status='NEW' and (kind='Dépôt' or exists(select 1 from bx_switch where singleton and not paused)) returning *",ref)
 if(o){
 let init
 try{init=await call(o);if(!uuid(init.id))throw Error()}catch{
 await one("update bx_live_orders set status='REVIEW' where ref=$1 and status='SENDING'",ref)
 return pending
 }
 o=await one("update bx_live_orders set external_id=$2,status='PENDING' where ref=$1 and status='SENDING' returning *",ref,init.id)
 }else o=await one('select * from bx_live_orders where ref=$1',ref)
 if(!o)return {error:'Introuvable'}
 const receipt=()=>one('select id from requests where name=$1 and ref=$2',o.name,ref)
 if(o.status==='SUCCESS')return receipt()
 if(['FAILED','EXPIRED','CANCELLED'].includes(o.status))return {error:'Opération non aboutie'}
 if(o.status!=='PENDING')return pending
 await one('update bx_live_orders set checked=now() where ref=$1',ref)
 let v
 try{v=await call(o)}catch{return pending}
 const match=v.id===o.external_id&&v.currency==='XOF'&&Number(v.requested_amount)===o.amount&&(!v.network||v.network===o.network)&&(!v.recipient?.msisdn||String(v.recipient.msisdn).replace(/^\+?226(?=\d{8}$)/,'')===o.phone)
 const status=match?v.status:'REVIEW'
 if(!['SUCCESS','FAILED','CANCELLED','EXPIRED','REVIEW'].includes(status))return pending
 return tx(async c=>{
 const q=async(sql,...args)=>(await c.query(sql,args)).rows[0]
 await q('select name from users where name=$1 for update',o.name)
 if(!await q("update bx_live_orders set status=$2 where ref=$1 and status='PENDING' returning ref",ref,status))return (await q('select id from requests where name=$1 and ref=$2',o.name,ref))||pending
 if(status==='REVIEW')return pending
 const held=o.kind==='Retrait'?o.amount:0,delta=status==='SUCCESS'?(held?-held:o.amount):0
 if(!await q('update users set held=held-$2,balance=balance+$3 where name=$1 and held>=$2 and balance+$3>=held-$2 returning name',o.name,held,delta))throw Error('balance')
 const t=Date.now()
 await q("insert into audit(stamp,actor,event,subject,detail) values($1,'SasPay Live',$2,$3,$4)",t,status,o.name,ref)
 if(status!=='SUCCESS')return {error:'Opération non aboutie'}
 return q("insert into requests(name,ref,kind,amount,provider,created,reviewed,status) values($1,$2,$3,$4,'SasPay Live',$5,$5,'Validée') returning id",o.name,ref,o.kind,o.amount,t)
 })
}
async function hook(req,send,db,tx){
 if(['GET','HEAD'].includes(req.method))return send({ok:true})
 if(req.method!=='POST')return send({},405)
 const secret=process.env.SASPAY_LIVE_WEBHOOK_SECRET

 let size=0,parts=[]
 for await(const p of req){size+=p.length;if(size>65536)return send({},413);parts.push(Buffer.from(p))}
 const raw=Buffer.concat(parts)
 // Registration probes cannot authenticate with a secret issued only after creation.
 // Never enter reconciliation on this path, even if the payload contains payment fields.
 if(!secret){
 // Installation only. Acknowledge reachability without trusting any input.
 // Request redelivery for recognizable financial events.
 let probe
 try{probe=JSON.parse(raw.toString())}catch{}
 const financial=[probe?.event,probe?.type,probe?.event_type].some(v=>typeof v==='string'&&/^(transaction|settlement|payout|payment)[._]/i.test(v))
 if(financial||process.env.BX_LIVE_APPROVED==='yes')return send({},503)
 return send({ok:true,success:true})
 }
 if(secret===process.env.SASPAY_WEBHOOK_SECRET)return send({},503)
 if(!valid(raw,req.headers,secret))return send({},401)
 let b
 try{b=JSON.parse(raw.toString())}catch{return send({},400)}
 if(typeof b?.event!=='string')return send({},400)
 console.info('SasPay Live signature valide',b.event==='webhook.test'?'test':'notification')
 if(b.event==='webhook.test')return send({ok:true})
 if(!/^(transaction|settlement|payout)\./.test(b.event))return send({ok:true})
 if(!enabled())return send({},503)
 const kind=b.event.startsWith('transaction.')?'Dépôt':'Retrait'
 const rows=(await db.query("select ref from bx_live_orders where status='PENDING' and kind=$1 order by (external_id=$2) desc nulls last,checked nulls first limit 3",[kind,uuid(b.data?.id)?b.data.id:null])).rows
 for(const r of rows)await processOrder(db,tx,r.ref)
 return send({ok:true})
}
module.exports={enabled,prepare,processOrder,hook}
