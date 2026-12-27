const pg=require('pg'),fs=require('fs'),assert=require('node:assert/strict'),settle=require('./settle.cjs')
const db=new pg.Pool({host:'127.0.0.1',port:54983,user:'bench',database:'postgres',password:process.env.PGPASSWORD})
const schema='test_pool_'+Date.now()
async function tx(fn){
 const c=await db.connect()
 try{await c.query('BEGIN;SET LOCAL search_path='+schema);const r=await fn(c);await c.query('COMMIT');return r}
 catch(e){await c.query('ROLLBACK');throw e}finally{c.release()}
}
;(async()=>{
 await db.query('CREATE SCHEMA '+schema)
 await tx(c=>c.query(fs.readFileSync('schema.sql','utf8')+fs.readFileSync('risk.sql','utf8')))
 await tx(c=>c.query("insert into users(name,salt,hash) values('partner','t','x')"))
 let i=0
 for(const stakes of [[500],[500,50000],[500,500,1000],Array.from({length:1000},(_,j)=>500*(1+j%100)),[50000]]){
 const cycle=++i
 await tx(c=>c.query("insert into users(name,salt,hash,cycle,pool_cycle,stake,wire) select concat($1::int,'_',n),'t','x',$1,$1,s,0 from unnest($2::int[]) with ordinality t(s,n)",[cycle,stakes]))
 await tx(c=>c.query("insert into invites values($1,'partner')",[cycle+'_1']))
 const counts=await Promise.all(Array.from({length:8},()=>tx(c=>settle(c,Date.now(),cycle))))
 assert.deepEqual(counts.filter(Boolean),[stakes.length])
 const [row]=await tx(async c=>(await c.query('select p.*,count(*) n,sum(r.pay) actual,bool_and(u.balance=50000-r.stake+r.pay and r.balance=u.balance) ok from bx_admin_cycles p join rounds r using(cycle) join users u using(name,cycle) where p.cycle=$1 group by p.cycle,p.players,p.stakes,p.paid,p.fee,p.refunded,p.solo,p.after_amount,p.reserve_change',[cycle])).rows)
 assert(row.ok&&+row.n===stakes.length&&row.actual===row.paid&&!row.refunded)
 const fees=await tx(async c=>(await c.query('select base_fee from bx_referrals where cycle=$1',[cycle])).rows)
 assert.deepEqual(fees,stakes.length===1?[]:[{base_fee:stakes[0]*3/20}])
 if(stakes.length===1){
  const s=stakes[0],before=row.after_amount-row.reserve_change,paid=+row.paid
  assert(row.solo&&(paid===s/5||paid===s+Math.min(s/2,before)))
  assert.notEqual(paid,s)
  if(before===0)assert.equal(paid,s/5)
  assert.equal(row.after_amount,Math.min(25000,before+s-paid))
 }else assert.ok(!row.solo&&Number(row.fee)===stakes.reduce((a,b)=>a+b,0)*3/20)
 console.log(row.players,row.fee,row.refunded)
 }
})().finally(async()=>{await db.query('DROP SCHEMA '+schema+' CASCADE');await db.end()})
