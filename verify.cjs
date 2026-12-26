const assert=require('node:assert/strict'),pool=require('./pool.cjs')
for(const stakes of [[500],[50000,500],[500,500],[500,1000,1500],...[10,100,1000].map(n=>Array.from({length:n},(_,i)=>500*(1+i%100)))]){
 const sum=a=>a.reduce((x,y)=>x+y,0),total=sum(stakes)
 for(let j=0;j<100;j++){
 const {pay,fee,refund}=pool(stakes)
 assert.equal(refund,Math.max(...stakes)*2>total)
 assert.equal(fee,refund?0:total/5)
 assert.equal(sum(pay)+fee,total)
 if(refund)assert.deepEqual(pay,stakes)
 pay.forEach((p,i)=>assert(Number.isInteger(p)&&p>=stakes[i]/10&&p<=stakes[i]*1.5))
 }
}
for(const s of [0,501,50500,NaN])assert.throws(()=>pool([s]))
const {selection}=require('./engine.cjs')
const choice={model:"pool-v2",cycle:10,stake:500,wire:0}
for(const wire of [-1,0,1,2,3,4])assert.equal(selection({...choice,wire},254999,500,0),'')
for(const t of [239999,255000,259999,260000,264000])assert.ok(selection(choice,t,500,0))
for(const b of [{wire:5},{wire:1.2},{stake:0},{stake:501},{stake:1000},{cycle:9}])assert.ok(selection({...choice,...b},240001,500,0))
assert.ok(selection(choice,240001,500,240002))
