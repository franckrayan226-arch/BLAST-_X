// Ten equally likely outcomes, in tenths of the stake.
function payout(stake,index){
 if(!Number.isInteger(stake)||stake<500||stake>50000||stake%500||!Number.isInteger(index)||index<0||index>9)throw RangeError()
 return (stake/10)*(index<5?index+1:index+6)
}
module.exports={payout}
function selection(body,now,balance,until){
 const {wire,stake,cycle}=body
 if(until>now)return 'Pause en cours'
 if(cycle!==Math.floor(now/24000)||now%24000>=15000)return 'Sélection terminée'
 if(!Number.isInteger(wire)||wire< -1||wire>4||!Number.isInteger(stake)||stake<500||stake>50000||stake%500||stake>balance)return 'Mise non disponible'
 return ''
}
module.exports.selection=selection
