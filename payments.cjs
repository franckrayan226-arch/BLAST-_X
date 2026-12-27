const crypto=require('node:crypto'),sas=require('./saspay.cjs')
const validRef=s=>typeof s==='string'&&/^[a-f0-9-]{36}$/.test(s)
const pending={pending:true,error:'Confirmation en attente. Reprends cette opération dans le portefeuille.'}
async function prepare(one,name,b){
 if(!sas.enabled(name)||!validRef(b.ref))return {error:'Test non autorisé'}
 const u=await one('SELECT balance,held,wire,pay FROM users WHERE name=$1 FOR UPDATE',name)
 const prior=await one('SELECT params FROM bx_sas_tests WHERE name=$1 AND ref=$2',name,b.ref)
 const params=JSON.stringify([b.kind,b.amount,b.network,b.scenario])
 if(prior){
 if(!b.resume&&prior.params!==params)return {error:'Référence utilisée.'}
 }else{
 if(b.resume||!['Dépôt','Retrait'].includes(b.kind)||!Number.isInteger(b.amount)||b.amount<1000||b.amount>50000||!['moov_bf','orange_bf'].includes(b.network)||!['0','1','2','9'].includes(b.scenario))return {error:'Minimum de 1 000 F au dépôt et 1 000 F au retrait. Maximum de 50 000 F. Réseau requis.'}
 if(await one('SELECT id FROM requests WHERE name=$1 AND ref=$2',name,b.ref))return {error:'Référence utilisée.'}
 const hold=b.kind==='Retrait'?b.amount:0
 if(hold&&(u.balance-u.held<hold||u.wire>=0&&u.pay<0))return {error:'Partie en cours ou solde disponible insuffisant.'}
 if(hold)await one('UPDATE users SET held=held+$2 WHERE name=$1 RETURNING name',name,hold)
 await one("INSERT INTO bx_sas_tests(name,ref,params,status,reserved) VALUES($1,$2,$3,'INIT',$4) RETURNING ref",name,b.ref,params,hold)
 }
 return {processPayment:{name,ref:b.ref}}
}
async function reconcile(c,{name,ref,verifyOnly=false},services){
 const one=async(q,...a)=>(await c.query(q,a)).rows[0]
 if(!sas.enabled(name))return {error:'Compte de test non configuré.'}
 const row=await one('SELECT *,created<now()-interval \'1 hour\' stale FROM bx_sas_tests WHERE name=$1 AND ref=$2 FOR UPDATE',name,ref)
 if(!row)return {error:'Référence inconnue.'}
 if(verifyOnly&&!row.external_id)return pending
 const [kind,amount,network,scenario]=JSON.parse(row.params)
 const b={name,ref,kind,amount,network,scenario,provider:'SasPay sandbox'}
 let status=row.status
 if(['INIT','PENDING'].includes(status)){
 if(!row.external_id&&kind==='Retrait'&&(await one('SELECT paused FROM bx_switch WHERE singleton FOR SHARE'))?.paused!==false)return pending
 if(!row.external_id&&row.stale)return {error:'Vérification manuelle nécessaire.'}
 let result
 try{result=await sas.run(b,row.external_id)}catch(e){
 if(e.rejected&&!row.external_id)result={status:'FAILED',id:null}
 else {await one('UPDATE bx_sas_tests SET checked=now() WHERE name=$1 AND ref=$2 RETURNING ref',name,ref);return pending}
 }
 status=result.status
 await one('UPDATE bx_sas_tests SET external_id=$3,status=$4,checked=now() WHERE name=$1 AND ref=$2 RETURNING ref',name,ref,result.id,status)
 }
 if(status==='PENDING')return pending
 if(status!==row.status&&['MISMATCH','FAILED','EXPIRED','CANCELLED'].includes(status)){
 const text=status==='MISMATCH'?'Écart à vérifier. Évite de refaire cette opération.':'Opération non aboutie. Consulte ton portefeuille.'
 await services.paymentAlert?.(name,kind+' · '+text)
 }
 if(status==='MISMATCH')return {pending:false,error:'Écart SasPay à contrôler.'}
 if(row.reserved){
 await one('UPDATE users SET held=held-$2 WHERE name=$1 RETURNING name',name,row.reserved)
 await one('UPDATE bx_sas_tests SET reserved=0 WHERE name=$1 AND ref=$2 RETURNING ref',name,ref)
 }
 if(status!=='SUCCESS')return {error:'Opération refusée. Solde inchangé.',pending:false}
 const r=await services.transfer(name,b)
 if(r.error&&row.reserved)throw Error('Règlement différé')
 return r
}
function valid(raw,h,secret){
 const t=h['x-webhook-timestamp'],sig=h['x-webhook-signature']
 if(!secret||!/^\d{10}$/.test(t)||Math.abs(Date.now()/1000-Number(t))>300||!/^[a-f0-9]{64}$/.test(sig))return false
 const mac=crypto.createHmac('sha256',secret).update(t+'.').update(raw).digest()
 return crypto.timingSafeEqual(mac,Buffer.from(sig,'hex'))
}
async function webhook(req,send,pool,processPayment){
 if(req.method!=='POST'||!process.env.SASPAY_WEBHOOK_SECRET)return send({},403)
 const chunks=[];let size=0
 for await(const part of req){size+=part.length;if(size>65536)return send({},413);chunks.push(Buffer.from(part))}
 const raw=Buffer.concat(chunks)
 if(!valid(raw,req.headers,process.env.SASPAY_WEBHOOK_SECRET))return send({},401)
 let body
 try{body=JSON.parse(raw.toString())}catch{return send({},400)}
 if(!body||typeof body.event!=='string')return send({},400)
 if(body.event==='webhook.test')return send({ok:true})
 if(!/^(transaction|settlement|payout)\./.test(body.event))return send({ok:true})
 const id=body.data?.id
 const kind=body.event.startsWith('transaction.')?'Dépôt':'Retrait'
 // A signed callback can arrive before the initiation transaction commits.
 // A callback is only a wake-up signal. Fetch each status independently from SasPay.
 const find=async()=> (await pool.query(`SELECT name,ref FROM bx_sas_tests
 WHERE name=$1 AND external_id IS NOT NULL AND status='PENDING'
 AND (external_id=$2 OR params::jsonb->>0=$3)
 ORDER BY (external_id=$2) DESC NULLS LAST,checked NULLS FIRST,created LIMIT 3`,
 [process.env.SASPAY_TEST_PLAYER,validRef(id)?id:null,kind])).rows
 let rows=await find()
 if(!rows.length&&/success|completed/i.test(body.event)){
 for(const wait of [700,1800,3000]){
 await new Promise(resolve=>setTimeout(resolve,wait))
 rows=await find()
 if(rows.length)break
 }
 }
 console.info('sandbox webhook',kind,rows.length)
 let retry=false
 for(const row of rows){
 const result=await processPayment({...row,verifyOnly:true,webhook:true})
 if(result.pending)retry=true
 }
 return retry?send({pending:true},503):send({ok:true})
}
async function sweep(req,send,pool,processPayment){
 const secret=process.env.CRON_SECRET
 if(!secret||req.method!=='GET'||req.headers.authorization!=='Bearer '+secret)return send({},401)
 await pool.query('DELETE FROM bx_delivery WHERE expires<=now()')
 // Verify existing provider IDs only. Never initiate a payout from a scheduled job.
 const {rows}=await pool.query(`SELECT name,ref FROM bx_sas_tests t
 WHERE name=$1 AND external_id IS NOT NULL AND
 ((status='PENDING' AND coalesce(checked,created)<now()-interval '1 minute')
 OR (status='SUCCESS' AND NOT EXISTS (SELECT 1 FROM requests r WHERE r.name=t.name AND r.ref=t.ref)))
 ORDER BY checked NULLS FIRST,created LIMIT 48`,[process.env.SASPAY_TEST_PLAYER])
 let errors=0
 const deadline=Date.now()+44000
 let checked=0
 for(let i=0;i<rows.length&&Date.now()<deadline;i+=2){
 await Promise.all(rows.slice(i,i+2).map(async row=>{
 checked++
 try{const r=await processPayment({...row,verifyOnly:true});if(r.error&&!r.pending)errors++}
 catch{errors++}
 }))
 }
 console.info('sandbox reconciliation',checked,errors)
 return send({checked,errors},errors||checked<rows.length?503:200)
}
module.exports={sweep,prepare,reconcile,webhook,valid}
