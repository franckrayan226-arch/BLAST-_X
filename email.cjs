const mail=require('./mail.cjs'),crypto=require('node:crypto')
function fingerprint(address){
 const key=process.env.BX_FACTOR_KEY
 if(!/^[a-f0-9]{64}$/.test(key))throw Error('Missing key')
 return crypto.createHmac('sha256',Buffer.from(key,'hex')).update('email:'+address).digest('hex')
}
const scope=(purpose,name,address)=>JSON.stringify(['player',purpose,name,fingerprint(address)])
async function verify(one,purpose,name,b){
 const address=mail.normalize(b.email)
 if(!mail.ready()||!address)return false
 if(['recover','factor'].includes(purpose)&&!await one('SELECT 1 FROM bx_verified_email WHERE name=$1 AND fingerprint=$2',name,fingerprint(address)))return false
 return mail.consume(one,scope(purpose,name,address),b.mailCode)
}
async function request(one,limit,req,user,b){
 const {purpose}=b,name=['bind','factor'].includes(purpose)?user?.name:b.name,address=mail.normalize(b.email)
 if(!mail.ready())return {error:'Service e-mail en attente de configuration.'}
 if(!address||typeof name!=='string'||!/^\w{3,16}$/.test(name)||!['bind','register','recover','factor'].includes(purpose))return {error:'Vérifie ton adresse et ton pseudo.'}
 const id=fingerprint(address)
 if(await limit('ip',5)||await limit(id,2,true)||await limit('global',30,true))return {error:'Réessaie dans une minute.'}
 const row=await one('SELECT name FROM bx_verified_email WHERE fingerprint=$1',id)
 if(['recover','factor'].includes(purpose)?row?.name===name:!row){
 await mail.issue(one,scope(purpose,name,address),address,{bind:'Vérification de ton adresse',register:'Création de ton compte',recover:'Récupération de ton compte',factor:'Réinitialisation de la sécurité des retraits'}[purpose])
 }
 return {notice:'Si les informations sont valides, un code est envoyé. Il expire dans 3 minutes.'}
}
module.exports={request,verify,fingerprint,mail}
