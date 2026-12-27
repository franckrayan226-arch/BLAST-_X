const crypto=require('node:crypto'),{TOTP,Secret}=require('otpauth')
const hash=x=>crypto.createHash('sha256').update(x).digest('hex')
const key=()=>{const k=process.env.BX_FACTOR_KEY;if(!/^[0-9a-f]{64}$/.test(k))throw Error('Missing factor key');return Buffer.from(k,'hex')}
function seal(name,secret){
 const iv=crypto.randomBytes(12),c=crypto.createCipheriv('aes-256-gcm',key(),iv)
 c.setAAD(Buffer.from(name))
 return Buffer.concat([iv,c.update(secret),c.final(),c.getAuthTag()]).toString('base64')
}
function unseal(name,value){
 const b=Buffer.from(value,'base64'),c=crypto.createDecipheriv('aes-256-gcm',key(),b.subarray(0,12))
 c.setAAD(Buffer.from(name));c.setAuthTag(b.subarray(-16))
 return Buffer.concat([c.update(b.subarray(12,-16)),c.final()]).toString()
}
const factor=(label,secret)=>new TOTP({issuer:'BLAST X',label,secret,period:30,digits:6})
async function enroll(one,name){
 const secret=new Secret({size:20}).base32
 const row=await one("INSERT INTO bx_guard(name,sealed) VALUES($1,$2) ON CONFLICT(name) DO UPDATE SET sealed=excluded.sealed,created=now() WHERE NOT bx_guard.active RETURNING name",name,seal(name,secret))
 if(!row)return {error:'Déjà activé.'}
 return {secret,qr:await require('qrcode').toDataURL(factor(name,secret).toString(),{width:210})}
}
async function verify(one,name,otp,activate=false){
 if(typeof otp!=='string'||!/^\d{6}$/.test(otp))return false
 const r=await one("SELECT sealed FROM bx_guard WHERE name=$1 AND active=$2 AND (active OR created>now()-interval '10 minutes') FOR UPDATE",name,!activate)
 if(!r)return false
 const timestamp=Date.now(),delta=factor(name,unseal(name,r.sealed)).validate({token:otp,timestamp,window:1})
 if(delta===null)return false
 return !!await one('UPDATE bx_guard SET step=$2,active=true WHERE name=$1 AND step<$2 RETURNING name',name,Math.floor(timestamp/30000)+delta)
}
async function challenge(one,scope,b){
 if(typeof b.challenge==='string'){
 const r=await one('DELETE FROM bx_challenges WHERE id=$1 AND scope=$2 AND expires>now() RETURNING answer',b.challenge,scope)
 if(r&&r.answer===hash(b.challenge+String(b.answer).trim().toUpperCase()))return null
 }
 const id=crypto.randomUUID(),img=require('svg-captcha').create({size:5,noise:2,charPreset:'ACDEFGHJKMNPQRTUVWXY23456789',background:'#ffffff'})
 await one('DELETE FROM bx_challenges WHERE expires<=now()')
 await one("INSERT INTO bx_challenges VALUES($1,$2,$3,now()+interval '3 minutes')",id,scope,hash(id+img.text.toUpperCase()))
 return {error:'Recopie les caractères de l’image.',challenge:id,image:'data:image/svg+xml;base64,'+Buffer.from(img.data).toString('base64')}
}
module.exports={verify,enroll,challenge}
