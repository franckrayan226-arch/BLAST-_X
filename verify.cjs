const assert=require('node:assert/strict'),pool=require('./pool.cjs')
const sum=a=>a.reduce((x,y)=>x+y,0)
const sets=[[500,500],[50000,500],[1000,500],[500,1000,1500],[1000,1000,1000,1000],[500,500,500],[2500,7500,5000],[50000,50000],...[10,100,1000].map(n=>Array.from({length:n},(_,i)=>500*(1+i%100)))]
for(const stakes of sets){
 const total=sum(stakes),pot=total/20*17
 for(let j=0;j<100;j++){
 const {pay,fee,refund,jackpot}=pool(stakes)
 assert.equal(refund,false)
 assert.equal(fee,total/20*3)
 assert.equal(sum(pay)+fee,total)
 assert.equal(sum(pay),pot)
 pay.forEach((p,i)=>assert(Number.isInteger(p)&&p>=0&&p<=stakes[i]*3))
 if(jackpot){
  const eligible=stakes.map((s,i)=>i).filter(i=>3*stakes[i]<=pot)
  if(eligible.length)assert.ok(stakes.some((s,i)=>pay[i]===3*s))
  else assert.ok(pay.filter(p=>p===pot).length===1)
 }else pay.forEach((p,i)=>assert(p>=stakes[i]/5&&p<=stakes[i]*1.5))
 }
}
let jackpots=0
for(let k=0;k<30000;k++)if(pool([500,1000,1500,2000]).jackpot)jackpots++
assert.ok(Math.abs(jackpots/30000-1/3)<0.02)
for(let k=0;k<3000;k++){
 const st=Array.from({length:4},()=>500*(1+Math.floor(Math.random()*100)))
 const r=pool(st)
 if(r.jackpot)assert.ok(st.some((s,i)=>r.pay[i]===3*s))
}
for(const s of [500,1000,5000,50000])for(const before of [0,1,250,25000])for(let k=0;k<50;k++){
 const pay=pool.solo(s,before)
 assert.ok(Number.isInteger(pay)&&(pay===s/5||pay===s+Math.min(s/2,before)))
 assert.notEqual(pay,s)
 if(before===0)assert.equal(pay,s/5)
 assert.ok(pay>=s/5&&pay<=s*1.5)
 const after=Math.min(25000,before+s-pay)
 assert.ok(after>=0&&after<=25000)
}
let soloPaid=0,soloStake=0
for(let k=0;k<40000;k++){soloPaid+=pool.solo(1000,25000);soloStake+=1000}
assert.ok(Math.abs(soloPaid/soloStake-0.85)<0.02)
for(const s of [0,501,50500,NaN])assert.throws(()=>pool([s,500]))
assert.throws(()=>pool([500]))
assert.throws(()=>pool([500,501]))
assert.throws(()=>pool.solo(500,-1))
const {selection}=require('./engine.cjs')
const choice={model:"pool-v4",cycle:10,stake:500,wire:0}
for(const wire of [-1,0,1,2,3,4])assert.equal(selection({...choice,wire},254999,500,0),'')
for(const t of [239999,255000,259999,260000,264000])assert.ok(selection(choice,t,500,0))
for(const b of [{wire:5},{wire:1.2},{stake:0},{stake:501},{stake:1000},{cycle:9},{model:'pool-v3'}])assert.ok(selection({...choice,...b},240001,500,0))
assert.ok(selection(choice,240001,500,240002))
