const draw=require('./pool.cjs')
// Caller owns a single transaction. Never split a cycle across workers.
module.exports=async function settle(c,now,cycle){
 const due=Math.floor((now-20000)/24000)
 if(cycle==null)cycle=(await c.query('SELECT cycle FROM users WHERE wire>=0 AND pay<0 AND cycle<=$1 ORDER BY cycle LIMIT 1',[due])).rows[0]?.cycle
 if(cycle==null||cycle>due)return 0
 await c.query('SELECT pg_advisory_xact_lock($1::bigint)',[cycle])
 const {rows}=await c.query('SELECT name,stake,pool_cycle FROM users WHERE wire>=0 AND pay<0 AND cycle=$1 ORDER BY name FOR UPDATE',[cycle])
 if(!rows.length)return 0
 const stakes=rows.map(r=>r.stake)
 // Refund any pending legacy choices during the switch.
 let {pay:amounts,fee,refund}=rows.some(r=>r.pool_cycle!==cycle)?{pay:stakes,fee:0,refund:true}:draw(stakes)
 const sum=a=>a.reduce((x,y)=>x+y,0)
 const before=(await c.query('SELECT balance FROM bx_reserve WHERE singleton FOR UPDATE')).rows[0].balance
 const solo=rows.length===1&&rows[0].pool_cycle===cycle&&before>=stakes[0]/2
 if(solo){
 amounts=[stakes[0]*(require('node:crypto').randomInt(2)?15:1)/10]
 refund=false
 }
 const after=Math.min(25000,before+sum(stakes)-sum(amounts))
 if(after!==before)await c.query('UPDATE bx_reserve SET balance=$1 WHERE singleton',[after])
 await c.query('INSERT INTO bx_funding VALUES($1,$2,$3,$4,$5,$6)',[cycle,solo,sum(stakes),sum(amounts),before,after])
 if(!solo)await c.query('INSERT INTO bx_pools(cycle,players,stakes,paid,fee,refunded) VALUES($1,$2,$3,$4,$5,$6)',[cycle,rows.length,sum(stakes),sum(amounts),fee,refund])
 const result=await c.query(`WITH paid AS (
 UPDATE users u SET pay=x.amount,balance=u.balance+x.amount-u.stake
 FROM unnest($1::text[],$2::int[]) AS x(name,amount)
 WHERE u.name=x.name AND u.pay<0 AND u.wire>=0 AND u.cycle=$3
 RETURNING u.name,u.cycle,u.wire,u.stake,u.pay,u.balance
 ), ledger AS (
 INSERT INTO rounds(name,cycle,wire,stake,pay,balance) SELECT * FROM paid RETURNING *
 )
 INSERT INTO audit(stamp,actor,event,subject,detail)
 SELECT $4,'Moteur',$5,name,concat('Cycle ',cycle,' · Mise ',stake,' · Versé ',pay) FROM ledger`,
 [rows.map(r=>r.name),amounts,cycle,now,refund?'Mise remboursée':solo?'Partie solo':'Partie réglée'])
 if((result.rowCount??result.affectedRows)!==rows.length)throw Error('Règlement incomplet')
 // Measure eligible fees only. A future rate needs separate, prospective activation.
 if(!refund&&!solo)await c.query(`INSERT INTO bx_referrals(cycle,player,partner,base_fee)
 SELECT r.cycle,r.name,i.inviter,r.stake/5 FROM rounds r JOIN invites i USING(name)
 WHERE r.cycle=$1 AND r.name=ANY($2::text[])`,[cycle,rows.map(r=>r.name)])
 return rows.length
}

