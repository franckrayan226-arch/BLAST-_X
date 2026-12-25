// Ten equally likely outcomes, in tenths of the stake.
function payout(stake,index){
 if(!Number.isInteger(stake)||stake<500||stake>50000||stake%500||!Number.isInteger(index)||index<0||index>9)throw RangeError()
 return (stake/10)*(index<5?index+1:index+6)
}
module.exports={payout}
