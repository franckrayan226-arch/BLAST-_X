const {randomInt}=require('node:crypto')
function pool(stakes){
 if(!stakes.length||stakes.some(s=>!Number.isInteger(s)||s<500||s>50000||s%500))throw Error('Mises invalides')
 const total=stakes.reduce((a,b)=>a+b,0)
 if(stakes.some(s=>2*s>total))return {refund:true,fee:0,pay:[...stakes]}
 const order=stakes.map((_,i)=>i)
 for(let i=order.length-1;i>0;i--){let j=randomInt(i+1);[order[i],order[j]]=[order[j],order[i]]}
 // Each stake occupies a segment on a ring. Half the ring pays 1.5, half pays 0.1.
 let pos=randomInt(total/250)*250
 const pay=[]
 for(const i of order){
 const end=pos+stakes[i]
 const high=Math.max(0,Math.min(total/2,end)-pos)+Math.max(0,end-total)
 pay[i]=stakes[i]/10+14*high/10
 pos=end%total
 }
 return {refund:false,fee:total/5,pay}
}
module.exports=pool
