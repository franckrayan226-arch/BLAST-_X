const assert=require('node:assert/strict'),crypto=require('node:crypto'),lp=require('./live-pay.cjs')
const {Readable}=require('node:stream')
const schema='qa_'+crypto.randomBytes(9).toString('hex')
async function run(){
 const db=new(require('pg').Pool)({connectionString:process.env.BX_CHECK,max:6,options:'-c search_path='+schema})
 const tx=async fn=>{
 const c=await db.connect()
 try{await c.query('BEGIN');const r=await fn(c);await c.query('COMMIT');return r}
 catch(e){await c.query('ROLLBACK');throw e}finally{c.release()}
 }
 try{
 await db.query('create schema '+schema)
 assert.equal((await db.query('select current_schema() s')).rows[0].s,schema)
 await db.query("create table users(name text primary key,balance bigint,held bigint,wire integer,pay integer); insert into users values('qa',1500,0,-1,0);create table bx_switch(singleton boolean,paused boolean);insert into bx_switch values(true,false);create table audit(stamp bigint,actor text,event text,subject text,detail text);create table requests(id serial primary key,name text,ref text unique,kind text,amount integer,provider text,created bigint,reviewed bigint,status text)")
 await db.query(require('fs').readFileSync('live-pay.sql','utf8'))
 const state=async(b,h,n)=>assert.deepEqual((await db.query('select balance::int b,held::int h,(select count(*)::int from requests) n from users')).rows[0],{b,h,n})
 const prepare=(ref,network='orange_bf')=>tx(c=>lp.prepare(async(q,...args)=>(await c.query(q,args)).rows[0],'qa',{kind:'Retrait',network,ref,amount:1000,phone:'70000000'}))
 const many=fn=>Promise.all(Array.from({length:20},fn))
 const orders=(await many(()=>prepare(crypto.randomUUID()))).filter(r=>r.liveOrder)
 assert.equal(orders.length,1)
 const ref=orders[0].liveOrder
 await state(1500,1000,0)
 let posts=0
 const call=async o=>{
 if(o.external_id)throw Error('timeout')
 posts++;return {id:crypto.randomUUID()}
 }
 await many(()=>lp.processOrder(db,tx,ref,call))
 assert.equal(posts,1)
 await state(1500,1000,0)
 const verify=status=>async o=>({id:o.external_id,status,requested_amount:'1000.00',currency:'XOF'})
 await many(()=>lp.processOrder(db,tx,ref,verify('SUCCESS')))
 await state(500,0,1)
 await db.query('update users set balance=1500')
 const next=crypto.randomUUID()
 await prepare(next,'moov_bf')
 await lp.processOrder(db,tx,next,call)
 await lp.processOrder(db,tx,next,verify('FAILED'))
 await state(1500,0,1)
 const last=crypto.randomUUID()
 await prepare(last)
 await many(()=>lp.processOrder(db,tx,last,async()=>{posts++;throw Error('POST timeout')}))
 assert.equal(posts,3)
 await state(1500,1000,1)
 const secret=process.env.SASPAY_LIVE_WEBHOOK_SECRET=crypto.randomUUID()
 const test=async(delta,change)=>{
 const t=String(Math.floor(Date.now()/1000)+delta),raw='{"event":"webhook.test"}'
 const req=Readable.from([Buffer.from(raw+change)])
 req.method='POST';req.headers={'x-webhook-timestamp':t,'x-webhook-signature':crypto.createHmac('sha256',secret).update(t+'.'+raw).digest('hex')}
 return lp.hook(req,(_,s=200)=>s,db,tx)
 }
 assert.equal(await test(0,''),200);assert.equal(await test(-600,''),401);assert.equal(await test(0,' '),401)
 console.log('PASS 20 reservations, 20 initiations, 20 confirmations, GET + POST timeout, refusal, signature/timestamp')
 }finally{await db.query('drop schema if exists '+schema+' cascade');await db.end()}
}
run().catch(e=>{console.error(e.code||e.name,e.stack.split('\n').filter(x=>x.includes('test-live')).slice(0,2));process.exitCode=1})
