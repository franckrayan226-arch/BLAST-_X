const assert=require('node:assert/strict'),{payout}=require('./engine.cjs')
let trials=0
for(let stake=500;stake<=50000;stake+=500){
 const values=Array.from({length:10},(_,i)=>payout(stake,i))
 assert.deepEqual(values,[1,2,3,4,5,11,12,13,14,15].map(n=>stake*n/10))
 assert.equal(values.reduce((x,y)=>x+y),8*stake)
 assert.equal(values.filter(x=>x>stake).length,5)
 trials+=values.length
}
for(const stake of [0,-500,501,50500,NaN])assert.throws(()=>payout(stake,0))
for(const x of [-1,.5,10])assert.throws(()=>payout(500,x))
console.log(trials+' cas vérifiés. RTP 80 %, gains 50 %, pertes 50 %.')
const {selection}=require('./engine.cjs')
const choice={cycle:10,stake:500,wire:0}
for(const wire of [-1,0,1,2,3,4])assert.equal(selection({...choice,wire},254999,500,0),'')
for(const t of [239999,255000,259999,260000,264000])assert.ok(selection(choice,t,500,0))
for(const b of [{wire:5},{wire:1.2},{stake:0},{stake:501},{stake:1000},{cycle:9}])assert.ok(selection({...choice,...b},240001,500,0))
assert.ok(selection(choice,240001,500,240002))
for(const stakes of [[500],[50000],[500,5000,50000]]){
 let loss=0,total=0,possible=0
 function visit(i,net){
 if(i===stakes.length){total+=net;possible++;loss=Math.max(loss,-net);return}
 for(let j=0;j<10;j++)visit(i+1,net+stakes[i]-payout(stakes[i],j))
 }
 visit(0,0)
 const sum=stakes.reduce((a,b)=>a+b)
 assert.equal(loss,sum/2);assert.equal(total/possible,sum/5)
 console.log({sum,possible,loss,expected:total/possible})
}
