function selection(body,now,balance,until){
 if(body.model!=='pool-v2')return 'Nouvelles règles, recharge la page'
 const {wire,stake,cycle}=body
 if(until>now)return 'Pause en cours'
 if(cycle!==Math.floor(now/24000)||now%24000>=15000)return 'Sélection terminée'
 if(!Number.isInteger(wire)||wire< -1||wire>4||!Number.isInteger(stake)||stake<500||stake>50000||stake%500||stake>balance)return 'Mise non disponible'
 return ''
}
module.exports.selection=selection
