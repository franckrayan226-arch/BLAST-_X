const crypto=require('node:crypto')
const {selection,payout}=require('./engine.cjs')

// Lock each unpaid round before drawing. The ledger, balance and audit commit together.
async function settle(c,now){
 const due=Math.floor((now-20000)/24000)
 const {rows}=await c.query('SELECT name,stake FROM users WHERE wire>=0 AND pay<0 AND cycle<=$1 ORDER BY name LIMIT 256 FOR UPDATE SKIP LOCKED',[due])
 if(!rows.length)return 0
 const amounts=rows.map(r=>payout(r.stake,crypto.randomInt(10)))
 await c.query(`WITH paid AS (
 UPDATE users u SET pay=x.amount,balance=u.balance+x.amount-u.stake
 FROM unnest($1::text[],$2::int[]) AS x(name,amount)
 WHERE u.name=x.name AND u.pay<0 AND u.wire>=0 AND u.cycle<=$3
 RETURNING u.name,u.cycle,u.wire,u.stake,u.pay,u.balance
 ), ledger AS (
 INSERT INTO rounds(name,cycle,wire,stake,pay,balance) SELECT * FROM paid RETURNING *
 )
 INSERT INTO audit(stamp,actor,event,subject,detail)
 SELECT $4,'Moteur','Partie réglée',name,concat('Cycle ',cycle,' · Mise ',stake,' · Versé ',pay) FROM ledger`,
 [rows.map(r=>r.name),amounts,due,now])
 return rows.length
}

module.exports=function live(pool,transaction,services,origin){
 let queue=[],busy=false,lastScan=0
 async function batch(items){
 const now=Date.now(),cycle=Math.floor(now/24000)
 const writing=items.some(i=>i.body)
 if(now-lastScan>=200||Math.floor((lastScan-20000)/24000)<Math.floor((now-20000)/24000)){
 let n
 for(let k=0;k<4;k++){
  n=await transaction(c=>settle(c,now))
  if(n<256)break
 }
 lastScan=n===256?0:now
 }
 async function processBatch(c){
 const {rows}=await c.query(`SELECT s.token,u.name,u.balance,u.cycle,u.wire,u.stake,u.pay,
 b.name IS NOT NULL blocked,coalesce(p.until,0) as until,
 coalesce((SELECT max(id) FROM inbox WHERE name=u.name),0) as notice
 FROM sessions s JOIN users u ON u.name=s.name
 LEFT JOIN blocks b ON b.name=u.name LEFT JOIN pauses p ON p.name=u.name
 WHERE s.token=ANY($1::text[]) AND s.expiry>$2 ORDER BY u.name ${writing?'FOR UPDATE OF u':''}`,
 [items.map(i=>i.token),now])
 const sessions=new Map(rows.map(r=>[r.token,r])), users=new Map(),changes=new Map(),answers=[]
 for(const i of items){
 const r=sessions.get(i.token)
 if(!r||r.blocked){answers.push([{},r?403:401]);continue}
 if(r.wire>=0&&r.pay<0&&now>=r.cycle*24000+20000){
 // A concurrent worker may hold this row. Recheck under the original lock.
 answers.push(null);continue
 }
 let u=users.get(r.name)
 if(!u){
 u={name:r.name,balance:Number(r.balance),cycle:r.cycle,wire:r.wire,stake:r.stake,pay:r.pay,until:Number(r.until),noticeId:r.notice}
 if(u.cycle<cycle){
 if(u.pay>=0&&u.cycle===cycle-1)u.previous={cycle:u.cycle,pay:u.pay,stake:u.stake}
 Object.assign(u,{cycle,wire:-1,stake:0,pay:-1})
 }
 users.set(r.name,u)
 }
 let error=''
 if(i.body){
 error=selection(i.body,i.received,u.balance,u.until)
 if(u.cycle!==i.body.cycle||now>=cycle*24000+20000||u.pay>=0)error='Sélection terminée'
 if(!error){
 Object.assign(u,{wire:i.body.wire,stake:i.body.wire===-1?0:i.body.stake})
 changes.set(u.name,u)
 }
 }
 answers.push([{...u,error,now}])
 }
 if(changes.size){
 const a=[...changes.values()]
 const result=await c.query(`UPDATE users u SET cycle=$1,wire=x.wire,stake=x.stake,pay=-1
 FROM unnest($2::text[],$3::int[],$4::int[]) x(name,wire,stake)
 WHERE u.name=x.name AND u.balance>=x.stake AND u.cycle<=$1 AND NOT EXISTS
 (SELECT 1 FROM pauses p WHERE p.name=u.name AND p.until>$5)`,
 [cycle,a.map(u=>u.name),a.map(u=>u.wire),a.map(u=>u.stake),now])
 if(result.rowCount!==a.length)throw Error('Changement concurrent')
 }
 return answers
 }
 let answers
 for(let attempt=0;;attempt++){
 try{answers=await (writing?transaction(processBatch):processBatch(pool));break}
 catch(e){
 if(!writing||attempt>=2||!['40P01','40001'].includes(e.code)||Date.now()>=cycle*24000+20000)throw e
 await new Promise(resolve=>setTimeout(resolve,10+crypto.randomInt(25)))
 }
 }
 for(let j=0;j<items.length;j++){
 const i=items[j]
 if(answers[j])i.send(...answers[j])
 else await transaction(async c=>{
 const r=await c.query('SELECT name FROM sessions WHERE token=$1 AND expiry>$2',[i.token,Date.now()])
 if(!r.rows.length)return [{},401]
 return [await services(c).state(r.rows[0].name,i.body)]
 }).then(a=>i.send(...a))
 }
 }
 async function drain(){
 while(queue.length){
 const items=queue.splice(0,256)
 try{await batch(items)}catch(e){
 console.error('batch',e.code||e.message)
 for(const i of items)if(!i.res.headersSent)i.send({error:'Réessayer'},503)
 }
 }
 busy=false
 }
 return async(req,res,send)=>{
 const token=req.headers.cookie?.match(/(?:^|; *)bx4=([a-f0-9]{64})(?:;|$)/)?.[1]
 if(!token)return send({},401)
 let body
 if(req.url==='/choice'){
 if(req.method!=='POST'||req.headers.origin!==origin()||req.headers['content-type']!=='application/json')return send({},403)
 let raw='';req.setEncoding('utf8')
 for await(const part of req){raw+=part;if(raw.length>2048)return send({},413)}
 body=JSON.parse(raw)
 if(!body||typeof body!=='object'||Array.isArray(body))return send({},400)
 }else if(req.method!=='GET')return send({},405)
 const received=Date.now()
 if(queue.length>=4096)return send({error:'Serveur occupé'},503)
 return new Promise(resolve=>{
 queue.push({token:crypto.createHash('sha256').update(token).digest('hex'),body,received,res,send:(...args)=>{send(...args);resolve()}})
 if(!busy){busy=true;setTimeout(drain,6)}
 })
 }
}
