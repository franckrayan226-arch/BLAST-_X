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
