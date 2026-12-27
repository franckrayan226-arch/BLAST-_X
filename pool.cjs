const {randomInt}=require('node:crypto')
function pool(stakes){
 if(stakes.length<2||stakes.some(s=>!Number.isInteger(s)||s<500||s>50000||s%500))throw Error('Mises invalides')
 const total=stakes.reduce((a,b)=>a+b,0)
 const fee=total/20*3
 const pot=total-fee
 // One round in three is a jackpot round: a single winner gets up to 3x their stake.
 if(randomInt(3)===0){
  const pay=new Array(stakes.length).fill(0)
  const eligible=stakes.map((s,i)=>i).filter(i=>3*stakes[i]<=pot)
  let w
  if(eligible.length){
   w=eligible[randomInt(eligible.length)]
   pay[w]=3*stakes[w]
  }else{
   w=randomInt(stakes.length)
   pay[w]=pot
  }
  const rest=pot-pay[w]
  if(rest>0){
   const others=total-stakes[w],shares=[]
   let given=0
   stakes.forEach((s,i)=>{
    if(i===w)return
    const exact=rest*s/others,fl=Math.floor(exact)
    pay[i]=fl;given+=fl;shares.push([i,exact-fl])
   })
   shares.sort((a,b)=>b[1]-a[1]||a[0]-b[0])
   for(let k=0;given<rest;k++,given++)pay[shares[k][0]]++
  }
  return {refund:false,fee,pay,jackpot:true}
 }
 // Normal round: each stake occupies a segment on a ring. Half the ring pays 1.5, half pays 0.2.
 const order=stakes.map((_,i)=>i)
 for(let i=order.length-1;i>0;i--){const j=randomInt(i+1);[order[i],order[j]]=[order[j],order[i]]}
 let pos=randomInt(total/250)*250
 const pay=[]
 for(const i of order){
  const end=pos+stakes[i]
  const high=Math.max(0,Math.min(total/2,end)-pos)+Math.min(total/2,Math.max(0,end-total))
  pay[i]=stakes[i]/5+13*high/10
  pos=end%total
 }
 return {refund:false,fee,pay,jackpot:false}
}
pool.solo=(stake,before)=>{
 if(!Number.isInteger(stake)||stake<500||stake>50000||stake%500||!Number.isInteger(before)||before<0||before>25000)throw Error('Mises invalides')
 return before>0&&randomInt(2)===1?stake+Math.min(stake/2,before):stake/5
}
module.exports=pool
