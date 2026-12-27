const {createHash}=require('node:crypto')
const base='https://sandbox-api.saspay.me/api/v1/'
const key=()=>process.env.SASPAY_TEST_KEY||''
const enabled=name=>/^sk_test_[\w-]+$/.test(key())&&!!name&&name===process.env.SASPAY_TEST_PLAYER
async function run({name,kind,amount,ref,network,scenario},prior,request=fetch){
 if(!enabled(name)||!['Dépôt','Retrait'].includes(kind)||!Number.isSafeInteger(amount)||(!prior&&amount<1000)||amount>50000||!['moov_bf','orange_bf'].includes(network)||!['0','1','2','9'].includes(scenario)||! /^[a-f0-9-]{36}$/.test(ref))throw Error('Test non autorisé')
 const deposit=kind==='Dépôt',resource=deposit?'payments':'payouts'
 const phone=(network==='moov_bf'?'7001234':'7601234')+scenario
 const customer={phone:'+226'+phone}
 const headers={Authorization:'Bearer '+key(),'Content-Type':'application/json'}
 async function api(path,body){
 const response=await request(base+path,{...(deposit?{}:require('./fixie.cjs').payoutOptions()),method:body?'POST':'GET',headers,redirect:'error',signal:AbortSignal.timeout(body?8500:6500),body:body&&JSON.stringify(body)})
 if(!response.ok)throw Object.assign(Error('SasPay indisponible'),{rejected:!!body&&[400,403,422].includes(response.status)})
 const json=await response.json()
 if(json.success!==true||!json.data)throw Error('Réponse invalide')
 return json.data
 }
 let id=prior
 if(!id){
 const hash=createHash('sha256').update(JSON.stringify([name,ref])).digest('hex')
 headers['Idempotency-Key']=[hash.slice(0,8),hash.slice(8,12),'4'+hash.slice(13,16),'8'+hash.slice(17,20),hash.slice(20,32)].join('-')
 const data=await api(deposit?'payments/softpay/':'payouts/initialize/',{
 amount:amount.toFixed(2),currency:'XOF',country:'BF',description:'BLAST X - test sandbox',
 ...(deposit?{network,customer:{...customer,first_name:'Test',last_name:'Sandbox',email:'sandbox@example.com'}}:{customer,method:network,recipient:{msisdn:phone}})
 })
 id=data.id
 }
 if(typeof id!=='string'||!/^[a-f0-9-]{36}$/i.test(id))throw Error('Identifiant invalide')
 delete headers['Idempotency-Key']
 let result
 try{result=await api(resource+'/'+id+'/verify/')}catch{return {id,status:'PENDING'}}
 if(result.id!==id||result.currency!=='XOF'||Number(result.requested_amount)!==amount)return {id,status:'MISMATCH'}
 return {id,status:['SUCCESS','FAILED','CANCELLED','EXPIRED'].includes(result.status)?result.status:'PENDING'}
}
module.exports={enabled,run}

