const fs=require('fs'),crypto=require('crypto'),http=require('http'),path=require('path'),derive=require('util').promisify(crypto.scrypt)
const port=Number(process.env.PORT||4386), host='127.0.0.1:'+port
const emailService=require('./email.cjs')
const payments=require('./payments.cjs')
const guard=require('./guard.cjs')
const sas=require('./saspay.cjs')
const alerts=require('./alerts.cjs')
const hosted=!!process.env.VERCEL
const lp=require('./live-pay.cjs'),real=lp.enabled()
const paymentsClosed=!real&&!/^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(process.env.PUBLIC_ORIGIN||'')
const origin=()=>process.env.PUBLIC_ORIGIN||(fs.existsSync('.origin')?fs.readFileSync('.origin','utf8').trim():'http://'+host)
const secure=()=>origin().startsWith('https:')?'; Secure':''
const settle=require('./settle.cjs')
async function main(){
const url=process.env.DATABASE_URL
if(hosted&&(!url||!/^https:\/\/[^/]+$/.test(process.env.PUBLIC_ORIGIN||'')))throw Error('Configuration privée manquante')
const pool=url?new(require('pg').Pool)({connectionString:url,max:4}):new(require('@electric-sql/pglite').PGlite)('./private-pg')
const schema=fs.readFileSync(path.join(__dirname,'schema.sql'),'utf8')+'\n'+fs.readFileSync(path.join(__dirname,'guard.sql'),'utf8')+'\n'+fs.readFileSync(path.join(__dirname,'risk.sql'),'utf8')+'\n'+fs.readFileSync(path.join(__dirname,'email.sql'),'utf8')+'\n'+fs.readFileSync(path.join(__dirname,'delivery.sql'),'utf8')
if(!url)await pool.exec(schema);else if(!hosted)await pool.query(schema)
async function transaction(fn){
 if(!url)return pool.transaction(fn)
 const client=await pool.connect()
 try{await client.query('BEGIN');const r=await fn(client);await client.query('COMMIT');return r}
 catch(e){await client.query('ROLLBACK');throw e}finally{client.release()}
}
function services(client,out=[]){
async function query(sql,...values){
 const r=await client.query(sql,values)
 for(const row of r.rows)for(const f of r.fields||[])if([20,1700].includes(f.dataTypeID)&&row[f.name]!=null)row[f.name]=Number(row[f.name])
 return r.rows
}
const one=async(...args)=>(await query(...args))[0]
const audit=(a,b,c='',d='')=>query('INSERT INTO audit(stamp,actor,event,subject,detail) VALUES($1,$2,$3,$4,$5)',Date.now(),a,b,c,d)
async function transfer(n,b){
 if(!['Dépôt','Retrait'].includes(b.kind)||!['Orange Money BF','Moov Money BF','SaaS Pay','SasPay sandbox'].includes(b.provider)||!Number.isInteger(b.amount)||b.amount<1||b.amount>1e7||!/^[-a-z0-9]{36}$/.test(b.ref))return {error:'Paramètres invalides'}
 const u=await state(n)
 const prev=await one('SELECT * FROM requests WHERE name=$1 AND ref=$2',n,b.ref)
 if(prev)return prev.amount===b.amount&&prev.kind===b.kind&&prev.provider===b.provider?{id:prev.id}:{error:'Référence utilisée'}
 if(b.kind==='Retrait'&&(u.balance-u.held<b.amount||(b.provider!=='SasPay sandbox'&&u.wire>=0&&u.pay<0)))return {error:'Partie en cours ou solde insuffisant'}
 if(!Number.isSafeInteger(u.balance+b.amount))return {error:'Limite de solde'}
 const now=Date.now()
 const r=await one('INSERT INTO requests(name,ref,kind,amount,provider,created,reviewed) VALUES($1,$2,$3,$4,$5,$6,$6) RETURNING id',n,b.ref,b.kind,b.amount,b.provider,now)
 await query('UPDATE users SET balance=balance+$1 WHERE name=$2',b.kind==='Dépôt'?b.amount:-b.amount,n)
 const m=await one('INSERT INTO inbox(name,stamp,body) VALUES($1,$2,$3) RETURNING id',n,now,b.kind+' de test · '+b.amount+' crédits')
 out.push({id:m.id,name:n,alert:b.kind+' simulé confirmé. Détails dans le jeu.'})
 return r
}
async function standings(name) {
 const joined=!!(await one('SELECT 1 FROM leaderboard_members WHERE name=$1',name))
 async function leaders(op){
  const rows=(await query(`WITH results AS (
    SELECT r.name, ${op}(r.pay-r.stake) AS gain FROM rounds r JOIN leaderboard_members m ON m.name=r.name
    GROUP BY r.name
  ), placed AS (SELECT name,gain,RANK() OVER(ORDER BY gain DESC) AS place,ROW_NUMBER() OVER(ORDER BY gain DESC,name ) AS seq FROM results)
  SELECT p.name,p.gain,p.place,coalesce(f.face,0) AS face FROM placed p LEFT JOIN portraits f ON f.name=p.name
  WHERE (p.seq<=50 AND p.gain>0) OR p.name=$1 ORDER BY seq`,name))
  return {list:rows.filter(r=>r.gain>0).slice(0,50),mine:rows.find(r=>r.name===name)?.place||null}
 }
 const net=await leaders('SUM'),best=await leaders('MAX')
 return {joined,net:net.list,best:best.list,ranks:{net:net.mine,best:best.mine}}
}
const {selection}=require('./engine.cjs')
const newSalt=()=>'v2:'+rand()
const key=(pw,salt)=>derive(pw,salt,64,salt.startsWith('v2:')?{N:32768,r:8,p:3,maxmem:67108864}:{})
const resetError={error:'Pseudo ou code de secours incorrect.'}
const paused=async name=>(await one('SELECT until FROM pauses WHERE name=$1',name))?.until||0
const rand=()=>crypto.randomBytes(32).toString('hex'), digest=s=>crypto.createHash('sha256').update(s).digest('hex')
const read=async name=>(await one('SELECT name,balance,held,cycle,wire,stake,pay FROM users WHERE lower(name)=lower($1) FOR UPDATE',name))
async function state(name,body){
const pending=await one('SELECT cycle FROM users WHERE name=$1 AND wire>=0 AND pay<0',name)
if(pending)await settle(client,Date.now(),pending.cycle)
const lockedCycle=Math.floor(Date.now()/24000)
if(body)await query('SELECT pg_advisory_xact_lock_shared($1::bigint)',lockedCycle)
let u=await read(name),now=Date.now(),cycle=Math.floor(now/24000)
if(u.wire>=0&&u.pay<0&&now>=u.cycle*24000+20000)throw Error('Réessayer')
if(u.cycle!==cycle)Object.assign(u,{cycle,wire:-1,stake:0,pay:-1})
let error=''
if(body){
let {wire,stake}=body
const until=await paused(name)
error=cycle!==lockedCycle?"Sélection terminée":selection(body,now,u.balance-u.held,until)
if(!error){
 await query('UPDATE users SET pool_cycle=$1 WHERE name=$2',cycle,name)
 Object.assign(u,{wire,stake:wire===-1?0:stake})
}
}
;(await query('UPDATE users SET balance=$1,cycle=$2,wire=$3,stake=$4,pay=$5 WHERE name=$6',u.balance,u.cycle,u.wire,u.stake,u.pay,u.name))
return {...u,noticeId:(await one('SELECT max(id) id FROM inbox WHERE name=$1',name)).id||0,now,error,until:await paused(name)}
}
async function paymentAlert(name,alert){
 const m=await one('INSERT INTO inbox(name,stamp,body) VALUES($1,$2,$3) RETURNING id',name,Date.now(),alert)
 out.push({id:m.id,name,alert})
 await audit('SasPay',alert,name)
}
return {state,transfer,paymentAlert,async handle(req,res,send){
const go=url=>{res.writeHead(303,{Location:url});res.end()}
res.setHeader('Referrer-Policy','no-referrer');res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; object-src 'none'; form-action 'self'")

let route=req.url.split('?')[0],token=digest((req.headers.cookie||'').match(/(?:^|; *)bx4=([a-f0-9]{64})/)?.[1]||'')
let user=(await one('SELECT name FROM sessions WHERE token=$1 AND expiry>$2',token,Date.now()))
if(user&&await one('select 1 from blocks where name=$1',user.name))return send({},403)
let body
if(req.method==='POST'){
if(req.headers.origin!==origin()||req.headers['content-type']!=='application/json')return send({},403)
let raw='';req.setEncoding('utf8');for await(let chunk of req){raw+=chunk;if(raw.length>2048)return send({},413)}
body=JSON.parse(raw)
if(!body||typeof body!=='object'||Array.isArray(body))return send({},400)
if(user&&['/request','/subscribe','/push-test','/factor'].includes(route)){
 const budget=route==='/request'?45:12
 if(await require('./limits.cjs')(client.query.bind(client),req,'action:'+route+':'+user.name,budget,true))return send({error:'Trop de demandes. Patiente une minute.'},429)
}
if(route==='/email-code'){
 const limit=(scope,max,global)=>require('./limits.cjs')(client.query.bind(client),req,'mail:'+scope,max,global)
 return send(await emailService.request(one,limit,req,user,body))
}
if(route==='/push-receipt'){
 if(!user||typeof body?.proof!=='string'||!/^[0-9a-f]{64}$/.test(body.proof))return send({},403)
 const result=await one(`WITH ack AS (
 DELETE FROM bx_push_tests WHERE proof=$1 AND sid=$2 AND expires>now() RETURNING id
 ) UPDATE inbox SET delivery='Notification affichée par le navigateur'
 WHERE id IN (SELECT id FROM ack) AND name=$3 RETURNING id`,digest(body.proof),token,user.name)
 if(result)return send({ok:true})
 const device=await one('SELECT endpoint FROM bx_devices WHERE sid=$1 AND name=$2',token,user.name)
 if(!device)return send({},409)
 const ack=await one(`WITH receipt AS (
 DELETE FROM bx_delivery WHERE proof=$1 AND device=$2 AND expires>now() RETURNING id
 ) UPDATE inbox SET delivery='Notification affichée par le navigateur'
 WHERE id IN (SELECT id FROM receipt) AND name=$3 RETURNING id`,digest(body.proof),digest(device.endpoint),user.name)
 return ack?send({ok:true}):send({},409)
}
if(route==='/push-test'){
 if(!user)return send({},401)
 if(await require('./limits.cjs')(client.query.bind(client),req,'test-push|'+user.name,3))return send({error:'Limite atteinte'},429)
 const device=await one('SELECT subscription FROM bx_devices WHERE sid=$1 AND name=$2',token,user.name)
 if(!device)return send({error:'Active les alertes sur cet appareil.'},409)
 const m=await one("INSERT INTO inbox(name,stamp,body) VALUES($1,$2,'Test de notification sur cet appareil') RETURNING id",user.name,Date.now())
 const proof=rand()
 await query('DELETE FROM bx_push_tests WHERE expires<=now()')
 await query("INSERT INTO bx_push_tests VALUES($1,$2,$3,now()+interval '6 minutes')",digest(proof),token,m.id)
 out.push({id:m.id,name:user.name,device,proof,alert:'Les alertes BLAST X fonctionnent sur cet appareil.'})
 return send({ok:true})
}
if(route==='/subscribe'){
 if(!user)return send({},401)
 if(body.off===true){await query('delete from bx_devices where sid=$1',token);return send({ok:true})}
 const s=body.sub
 if(!alerts.key||!alerts.valid(s))return send({error:'Abonnement non reconnu'},400)
 await query('delete from bx_devices where sid=$1 or endpoint=$2',token,s.endpoint)
 await query('insert into bx_devices(endpoint,name,sid,subscription) values($1,$2,$3,$4)',s.endpoint,user.name,token,JSON.stringify({endpoint:s.endpoint,keys:s.keys}))
 return send({ok:true})
}
if(route==='/factor'&&user&&body){
 const name=user.name
 if(await require('./limits.cjs')(client.query.bind(client),req,'factor|'+name,5,true))return send({error:'Réessaie dans une minute.'})
 const auth=await one('SELECT salt,hash FROM users WHERE name=$1 FOR UPDATE',name)
 if(!await one('SELECT 1 FROM sessions WHERE name=$1 AND token=$2 AND expiry>$3',name,token,Date.now()))return send({},401)
 const issue=async()=>{
 const codes=Array.from({length:2},()=>crypto.randomBytes(16).toString('hex'))
 const hashes=codes.map(raw=>digest('factor:'+name+':'+raw))
 if(!await one('UPDATE bx_guard SET recovery_hash=$2 WHERE name=$1 AND active RETURNING name',name,hashes.join(':')))return send({error:'Activation requise.'},409)
 const [rescue,spare]=codes.map(raw=>raw.match(/.{4}/g).join('-'))
 return send({ok:true,rescue,spare})
 }
 if(body.activate===true){
 if(!await guard.verify(one,name,body.otp,true))return send({error:'Code incorrect ou expiré.'})
 await audit('Sécurité','Double vérification activée',name)
 return await issue()
 }
 if(typeof body.password!=='string'||body.password.length>128||!crypto.timingSafeEqual(await key(body.password,auth.salt),auth.hash))return send({error:'Mot de passe incorrect.'})
 if(body.bindEmail===true){
 if(await one('SELECT 1 FROM bx_guard WHERE name=$1 AND active',name)&&!await guard.verify(one,name,body.otp))return send({error:'Code Authenticator requis.'})
 if(!await emailService.verify(one,'bind',name,body))return send({error:'Code e-mail invalide ou expiré.'})
 const saved=await one('INSERT INTO bx_verified_email(name,fingerprint) VALUES($1,$2) ON CONFLICT DO NOTHING RETURNING name',name,emailService.fingerprint(emailService.mail.normalize(body.email)))
 if(!saved)return send({error:'Une adresse est déjà associée.'})
 await audit('Sécurité','Adresse vérifiée',name)
 const alert='Une adresse de récupération a été associée à ton compte.'
 const m=await one('INSERT INTO inbox(name,stamp,body) VALUES($1,$2,$3) RETURNING id',name,Date.now(),alert)
 out.push({id:m.id,name,alert})
 return send({ok:true})
 }
 if(body.recover===true||body.rotate===true){
 if(body.recover===true){
 const raw=String(body.rescue||'').toLowerCase().replace(/[ -]/g,'')
 if(body.mailCode){
 if(!await emailService.verify(one,'factor',name,body))return send({error:'Code e-mail invalide ou expiré.'})
 await query('DELETE FROM bx_guard WHERE name=$1',name)
 }else if(!/^[0-9a-f]{32}$/.test(raw)||!await one("DELETE FROM bx_guard WHERE name=$1 AND active AND $2=ANY(string_to_array(recovery_hash,':')) RETURNING name",name,digest('factor:'+name+':'+raw)))return send({error:'Code invalide ou déjà utilisé.'})
 await query('DELETE FROM sessions WHERE name=$1 AND token<>$2',name,token)
 await audit('Sécurité','Gel retrait après récupération',name)
 }else if(!await guard.verify(one,name,body.otp))return send({error:'Saisis un nouveau code Authenticator.'})
 const alert=body.recover?'Double vérification réinitialisée. Retraits suspendus 24 h. Configure ton nouveau téléphone.':'Nouveau code de secours de retrait créé. L’ancien est annulé.'
 const m=await one('INSERT INTO inbox(name,stamp,body) VALUES($1,$2,$3) RETURNING id',name,Date.now(),alert)
 out.push({id:m.id,name,alert})
 await audit('Sécurité',alert,name)
 if(body.rotate)return await issue()
 return send({ok:true})
 }
 return send(await guard.enroll(one,name))
}
if(route==='/revoke-others'&&user&&body){
 const removed=await query('DELETE FROM sessions WHERE name=$1 AND token<>$2 RETURNING name',user.name,token)
 await audit('Compte','Autres sessions fermées',user.name)
 return send({removed:removed.length})
}
if(route==='/request'&&user&&body){
 if(paymentsClosed)return send({error:'Paiements temporairement indisponibles.'},503)
 const limit=require('./limits.cjs'),run=client.query.bind(client)
 const sandbox=!real&&sas.enabled(user.name)
 if(real&&(body.provider!=='SasPay Live'||await one("select 1 from pg_constraint where conrelid='requests'::regclass and conname='pending_live_review'")))return send({error:'Paiements suspendus.'},503)
 if(sandbox!==(body.provider==='SasPay sandbox'))return send({error:'Mode de paiement indisponible.'},403)
 if(body.resume!==undefined&&body.resume!==true)return send({},400)
 if(!real&&!sandbox&&body.resume)return send({},400)
 if(!body.resume){
 if(body.amount<1000)return send({error:body.kind==='Dépôt'?'Dépôt minimum de 1 000 FCFA.':'Retrait minimum de 1 000 FCFA.'})
 if(!['Dépôt','Retrait'].includes(body.kind)||!Number.isSafeInteger(body.amount)||body.amount<1||body.amount>50000||
 typeof body.ref!=='string'||!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(body.ref))return send({error:'Opération invalide.'})
 if(!sandbox&&await limit(run,req,'simulation|'+user.name,10,true))return send({error:'Réessaie dans une minute.'})
 if(body.kind==='Retrait'){
 if((await one('SELECT paused FROM bx_switch WHERE singleton FOR SHARE'))?.paused!==false)return send({error:'Retraits temporairement suspendus.'})
 if(await limit(run,req,'withdraw|'+user.name,6,true))return send({error:'Trop de demandes. Réessaie dans une minute.'})
 const auth=await one('SELECT salt,hash FROM users WHERE name=$1 FOR UPDATE',user.name)
 if(typeof body.password!=='string'||body.password.length>128||body.password.length<10||
 !crypto.timingSafeEqual(await key(body.password,auth.salt),auth.hash)){
 await audit('Sécurité','Confirmation du retrait refusée',user.name)
 if(await limit(run,req,'password-risk|'+user.name,2,true)&&!await limit(run,req,'password-notified|'+user.name,1,true)){
 const alert='Plusieurs confirmations de retrait ont échoué. Vérifie les sessions actives et change ton mot de passe si nécessaire.'
 const m=await one('INSERT INTO inbox(name,stamp,body) VALUES($1,$2,$3) RETURNING id',user.name,Date.now(),alert)
 out.push({id:m.id,name:user.name,alert})
 }
 return send({error:'Vérifie ton mot de passe.',retryPassword:true})
 }
 if(!await one('SELECT 1 FROM sessions WHERE name=$1 AND token=$2 AND expiry>$3',user.name,token,Date.now()))return send({},401)
 if(await one("SELECT 1 FROM audit WHERE subject=$1 AND actor='Sécurité' AND event IN ('Gel retrait après récupération','Mot de passe réinitialisé') AND stamp>$2",user.name,Date.now()-86400000))return send({error:'Retraits suspendus pendant 24 h après récupération du compte.'})
 if(!await guard.verify(one,user.name,body.otp)){
 if(await limit(run,req,'risk-alert|'+user.name,2,true)&&!await limit(run,req,'risk-sent|'+user.name,1,true)){
 const alert='Plusieurs codes de retrait refusés. Vérifie tes sessions.'
 const m=await one('INSERT INTO inbox(name,stamp,body) VALUES($1,$2,$3) RETURNING id',user.name,Date.now(),alert)
 out.push({name:user.name,id:m.id,alert})
 }
 await audit('Sécurité','Code retrait refusé',user.name)
 return send({error:'Code incorrect ou déjà utilisé. Attends le prochain code et ressaisis ton mot de passe.',retryPassword:true})
 }
 if(!await one('SELECT 1 FROM requests WHERE name=$1 AND ref=$2 UNION ALL SELECT 1 FROM bx_sas_tests WHERE name=$1 AND ref=$2',user.name,body.ref)){
 const usage=await one(`SELECT held+coalesce((SELECT sum(amount) FROM requests WHERE name=$1 AND kind='Retrait' AND status='Validée' AND created >= $2),0) used FROM users WHERE name=$1`,user.name,Date.now()-86400000)
 if(Number(usage.used)+body.amount>100000)return send({error:'Plafond de test atteint (100 000 crédits sur 24 h, réservations incluses).'})
 }
 }
 }

 if(real)return send(await lp.prepare(one,user.name,body))
 if(body.provider==='SasPay sandbox'){
 const name=user.name
 if(!sas.enabled(name))return send({},403)
 if(await require('./limits.cjs')(client.query.bind(client),req,(body.resume?'sandbox-check|':'sandbox|')+name,body.resume?20:8))return send({error:'Réessaie dans une minute.'})
 return send(await payments.prepare(one,name,body))
 }
 if(!['Orange Money BF','Moov Money BF'].includes(body.provider)||typeof body.ref!=='string'||await one('SELECT ref FROM bx_sas_tests WHERE name=$1 AND ref=$2',user.name,body.ref))return send({error:'Référence indisponible.'})
 return send(await transfer(user.name,body))
}
if(['/login','/register','/recover','/backup'].includes(route)){
const limit=require('./limits.cjs'),run=client.query.bind(client)
if(await limit(run,req,'access',30)||await limit(run,req,route+'|'+String(body?.name||user?.name||'').toLowerCase(),8))return send({error:'Réessaie dans une minute.'},429)
if(['/register','/login','/recover'].includes(route)){
 const scope=route+'|'+String(body.name||'').toLowerCase().slice(0,16)
 if(await limit(run,req,'challenge|'+scope,3,true)||await limit(run,req,'challenge-ip',6)){
 const challenge=await guard.challenge(one,scope,body)
 if(challenge)return send(challenge,400)
 }
}
let {name,pw}=body||{}
const account=route==='/backup'?user?.name:name
if(route!=='/register'&&typeof account==='string'&&/^[A-Za-z0-9_]{3,16}$/.test(account)&&
 await limit(run,req,'account|'+route+'|'+account.toLowerCase(),12,true))return send({error:'Trop de tentatives. Réessaie dans une minute.'},429)
if(route==='/backup'){
 if(!user)return send({},401)
 name=user.name
}
if(route==='/recover'){
 const code=String(body.code||'').trim().toLowerCase().replace(/[- ]/g,'')
 const viaEmail=!!body.mailCode
 if(typeof name!=='string'||typeof pw!=='string'||pw.length<10||pw.length>128||(!viaEmail&&!/^[0-9a-f]{32}$/.test(code)))return send(resetError,400)
 const hash=digest(code)
 if(viaEmail?!await emailService.verify(one,'recover',name,body):!(await one('SELECT 1 FROM recovery WHERE name=$1 AND hash=$2',name,hash)))return send(resetError,400)
 const salt=newSalt(),next=await key(pw,salt)
 
 try{
  if(viaEmail)await query('DELETE FROM recovery WHERE name=$1',name)
  else if(!(await query('DELETE FROM recovery WHERE name=$1 AND hash=$2 RETURNING name',name,hash)).length){return send(resetError,400)}
;(await query('UPDATE users SET salt=$1,hash=$2 WHERE name=$3',salt,next,name))
;(await query('DELETE FROM sessions WHERE name=$1 ',name))
  await audit('Sécurité','Mot de passe réinitialisé',name)
 await one('INSERT INTO inbox(name,stamp,body) VALUES($1,$2,$3) RETURNING id',name,Date.now(),'Mot de passe réinitialisé. Retraits suspendus 24 h.')
  
 }catch(e){throw e}
 return send({ok:true})
}
if(typeof name!=='string'||!/^[A-Za-z0-9_]{3,16}$/.test(name)||typeof pw!=='string'||pw.length<10||pw.length>128)return send({error:'Vérifie le pseudo et le mot de passe.'},400)
let row=(await one('SELECT name,salt,hash FROM users WHERE lower(name)=lower($1) FOR UPDATE',name)),salt=row?.salt||newSalt(),hash=await key(pw,salt)
if(row)name=row.name
if(row&&(await one('SELECT salt FROM users WHERE name=$1',name))?.salt!==salt)return send({error:'Réessaie.'},409)
if(route==='/register'){
const withMail=!!body.email||!!body.mailCode
if(withMail&&!await emailService.verify(one,'register',name,body))return send({error:'Code e-mail invalide ou expiré.'},400)
let code=body.ref
if(code&&(typeof code!=='string'||!await read(code)))return send({error:'Code de parrainage inconnu.'},400)
if(!(await query('INSERT INTO users(name,salt,hash) VALUES($1,$2,$3) ON CONFLICT DO NOTHING RETURNING name',name,salt,hash)).length)return send({error:'Pseudo déjà utilisé.'},409)
if(withMail)await query('INSERT INTO bx_verified_email(name,fingerprint) VALUES($1,$2)',name,emailService.fingerprint(emailService.mail.normalize(body.email)))
if(code)code=(await read(code)).name
if(code)(await query('INSERT INTO invites VALUES($1,$2)',name,code))
}else if(!row||!crypto.timingSafeEqual(hash,row.hash))return send({error:'Identifiants incorrects.'},401)
if(await one('select 1 from blocks where name=$1',name))return send({error:'Compte suspendu.'},403)
if(route==='/backup'){
 if(!(await one('SELECT 1 FROM sessions WHERE token=$1 AND expiry>$2',token,Date.now())))return send({},401)
 const code=crypto.randomBytes(16).toString('hex')
;(await query('INSERT INTO recovery VALUES($1,$2) ON CONFLICT(name) DO UPDATE SET hash=excluded.hash',name,digest(code)))
 await audit('Compte','Code de secours renouvelé',name)
 return send({code:code.match(/.{4}/g).join('-')})
}
if(route==='/login'&&!salt.startsWith('v2:')){
 const upgraded=newSalt(),v=await key(pw,upgraded)
 if(!(await query('UPDATE users SET salt=$1,hash=$2 WHERE name=$3 AND salt=$4 RETURNING name',upgraded,v,name,salt)).length)return send({error:'Réessaie.'},409)
}
if(await one('select 1 from blocks where name=$1',name))return send({error:'Compte suspendu.'},403)
await audit('Joueur · '+(row?.name||name),route==='/register'?'Inscription':'Connexion joueur')
if(route==='/login'){
 const alert='Nouvelle connexion le '+new Date().toISOString().slice(0,16).replace('T',' à ')+' UTC. Si ce n’est pas toi, ferme les autres sessions dans Sécurité du compte.'
 const m=await one('INSERT INTO inbox(name,stamp,body) VALUES($1,$2,$3) RETURNING id',name,Date.now(),alert)
 out.push({id:m.id,name,alert})
}
const fresh=rand()
;(await query('DELETE FROM sessions WHERE token=$1 OR expiry<=$2',token,Date.now()))
;(await query('INSERT INTO sessions VALUES($1,$2,$3)',digest(fresh),row?.name||name,Date.now()+86400000))
const cookies=['bx4='+fresh+'; Path=/; HttpOnly; SameSite=Strict; Max-Age=86400'+secure()]
if(route==='/register')cookies.push('bxIntro='+digest('intro:'+fresh)+'; Path=/game; HttpOnly; SameSite=Strict; Max-Age=86400'+secure())
res.setHeader('Set-Cookie',cookies);return send({ok:true})
}
if(route==='/logout'){(await query('DELETE FROM sessions WHERE token=$1',token));res.setHeader('Set-Cookie','bx4=; Path=/; Max-Age=0; HttpOnly; SameSite=Strict'+secure());return send({})}
if(route==='/pause'&&user){
const hours=Number(body?.hours)
if(![1,24,168].includes(hours))return send({},400)
let current=await state(user.name)
if(await paused(user.name)>Date.now())return send({error:'Une pause est déjà active.'},409)
if(current.wire>=0&&current.pay<0)return send({error:'Termine la partie ou annule ton choix avant de prendre une pause.'},409)
let until=Date.now()+hours*3600000
;(await query('INSERT INTO pauses VALUES($1,$2) ON CONFLICT(name) DO UPDATE SET until=excluded.until',user.name,until));return send({until})
}
if(route==='/portrait'&&user){
 if(!Number.isInteger(body?.face)||body.face<0||body.face>=9)return send({},400)
;(await query('INSERT INTO portraits VALUES($1,$2) ON CONFLICT(name) DO UPDATE SET face=excluded.face',user.name,body.face))
 return send({ok:true})
}
if(route==='/ranking'&&user){
 if(typeof body?.joined!=='boolean')return send({},400)
 await query(body.joined?'INSERT INTO leaderboard_members(name) VALUES($1) ON CONFLICT DO NOTHING':'DELETE FROM leaderboard_members WHERE name=$1',user.name)
 return send(await standings(user.name))
}
if(route!=='/choice'||!body)return send({},400)
}else if(req.method!=='GET')return send({},405)
if(route==='/favicon.ico'){res.writeHead(204);return res.end()}
if(route.startsWith('/u/')){
let p=await read(route.slice(3));if(!p)return send({},404)
res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(`<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Profil public · BLAST X</title><link rel="stylesheet" href="/screens.css"><body style="text-align:center;margin:0;background:radial-gradient(ellipse at 18% 5%,#223956,#080c14 68%);min-height:100vh;color:#f4f7ff;font:16px Arial,sans-serif;padding:14vh 5%"><div style="background:linear-gradient(135deg,#ffffff20,#18233888);box-shadow:inset 0 1px 1px #ffffff66,inset 0 0 0 1px #ffffff22;border-radius:28px;padding:32px 14px;max-width:360px;margin:auto"><img src="/logo.png" width="134" style="background:#171719;padding:10px 16px;border-radius:12px"><div style="margin:30px auto 15px;background:linear-gradient(135deg,#ffa16c,#61250d);width:86px;border-radius:50%;font:800 28px/86px DM,Arial">${p.name.slice(0,2).toUpperCase()}</div>Profil public<h1 style="word-break:break-all;font-size:24px">${p.name}</h1><a href="/" style="display:inline-block;padding:16px 22px;background:#ff8f50;color:#161313;text-decoration:none;border-radius:13px">Ouvrir BLAST X</a></div>` )
}
if(route==='/')route=user?'/game':'/access'
let publicFiles={'/alpine.svg':'alpine.svg','/orange-bf.svg':'orange-bf.svg','/moov-bf.png':'moov-bf.png','/access':'access.html','/screens.css':'screens.css','/logo.png':'logo.png','/cover.png':'cover.png'}
publicFiles['/manifest.webmanifest']='manifest.webmanifest';publicFiles['/push.js']='push.js'
let file=Object.hasOwn(publicFiles,route)?publicFiles[route]:null
if(!file&&!user)return route==='/game'?go('/'):send({},401)
if(hosted&&route==='/state')await settleDue(client)
if(route==='/state'||(route==='/choice'&&body))return send(await state(user.name,body))
if(route==='/messages')return send({messages:await query('SELECT * FROM inbox WHERE name=$1 ORDER BY id DESC LIMIT 30',user.name),key:alerts.key,active:!!await one('select 1 from bx_devices where sid=$1',token)})
if(route==='/portrait')return send((await one('SELECT face FROM portraits WHERE name=$1',user.name))||{})
if(route==='/ranking')return send(await standings(user.name))
if(route==='/wallet-trend'){
 const since=Date.now()-86400000
 return send(await one(`SELECT balance,
 coalesce((SELECT sum(pay-stake) FROM rounds WHERE name=$1 AND cycle>=$2),0)
 +coalesce((SELECT sum(CASE WHEN kind='Dépôt' THEN amount ELSE -amount END)
 FROM requests WHERE name=$1 AND status='Validée' AND reviewed>=$3),0) delta
 FROM users WHERE name=$1`,user.name,Math.ceil((since-20000)/24000),since))
}
if(route==='/history'){
let a=await state(user.name)
let history=(await query('SELECT cycle,wire,stake,pay,balance,refunded,solo FROM rounds LEFT JOIN bx_admin_cycles USING(cycle) WHERE name=$1 ORDER BY cycle DESC LIMIT 100',user.name))
let summary=(await one('SELECT count(*) games,coalesce(sum(pay-stake),0) net,coalesce(sum(stake),0) volume FROM rounds WHERE name=$1',user.name))
let invited=(await one('SELECT count(*) n FROM invites WHERE inviter=$1',user.name)).n
const referral=await one('SELECT count(*) entries,coalesce(sum(base_fee),0) fees FROM bx_referrals WHERE partner=$1',user.name)
const pending=real?await query("select ref,json_build_array(kind,amount,network)::text params,status from bx_live_orders where name=$1 and status in ('NEW','SENDING','PENDING','REVIEW')",user.name):await query("SELECT ref,params,status FROM bx_sas_tests t WHERE name=$1 AND (status IN ('INIT','PENDING','MISMATCH') OR (status='SUCCESS' AND NOT EXISTS(SELECT 1 FROM requests r WHERE r.name=t.name AND r.ref=t.ref))) ORDER BY created DESC LIMIT 20",user.name)
return send({factor:!!await one('SELECT 1 FROM bx_guard WHERE name=$1 AND active',user.name),paused:(await one('SELECT paused FROM bx_switch WHERE singleton'))?.paused!==false,pending,held:a.held,paymentsClosed,livePay:real,sasTest:!real&&sas.enabled(user.name),referral,requests:await query('SELECT r.*,t.params::jsonb->>2 network FROM requests r LEFT JOIN bx_sas_tests t USING(name,ref) WHERE r.name=$1 ORDER BY r.id DESC LIMIT 100',user.name),history,summary,invited,balance:a.balance,until:a.until})
}
if(!file)file=new Map([['/push.js','push.js'],['/game','game.html'],['/scene.js','scene.js'],['/plumes.png','plumes.png'],['/rounded.js','rounded.js'],['/cut.wav','cut.wav'],['/screens.js','screens.js'],['/screens.css','screens.css'],['/boom.wav','boom.wav'],['/three.module.min.js','three.module.min.js'],['/three.core.min.js','three.core.min.js']]).get(route)
if(!file)return send({},404)
let buf=fs.readFileSync(path.join(__dirname,file))
if(file==='game.html'&&user){
 const session=req.headers.cookie?.match(/(?:^|; *)bx4=([a-f0-9]{64})/)?.[1]
 if(session&&req.headers.cookie.split(/; */).includes('bxIntro='+digest('intro:'+session))){
 res.setHeader('Set-Cookie','bxIntro=; Path=/game; HttpOnly; SameSite=Strict; Max-Age=0'+secure())
 buf=Buffer.from(buf.toString().replace('<main>','<main data-intro>'))
 }
}
res.setHeader('Content-Type',({svg:'image/svg+xml',webmanifest:'application/manifest+json',html:'text/html; charset=utf-8',png:'image/png',css:'text/css',js:'text/javascript',wav:'audio/wav'})[file.split('.').pop()]);res.end(buf)
}}
}

let busy=false
async function settleDue(existing){
 if(busy)return
 busy=true
 try{const run=existing?fn=>fn(existing):transaction;await run(async c=>{
 await settle(c,Date.now())
 })}catch(e){if(existing)throw e;console.error(e.code)}finally{busy=false}
}
const live=url?require('./live.cjs')(pool,transaction,services,origin):null
if(!hosted)setInterval(()=>settleDue(),1000)
return async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 res.setHeader('Referrer-Policy','no-referrer')
 res.setHeader('X-Frame-Options','DENY')
 const send=(obj,status=200)=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(obj))}
 try{
 if(req.headers.host!==new URL(origin()).host||req.url.startsWith('/admin'))return send({},404)
 const processPayment=async job=>{
 const events=[]
 const result=await transaction(async c=>{
 const r=await payments.reconcile(c,job,services(c,events))
 if(job.webhook&&r.id&&events.length)await c.query("INSERT INTO audit(stamp,actor,event,subject,detail) VALUES($1,'SasPay','Confirmation webhook',$2,$3)",[Date.now(),job.name,'Opération '+r.id])
 return r
 })
 for(const event of events)await alerts.deliver(pool,event).catch(()=>console.warn('Push deferred'))
 return result
 }
 if(req.url==='/reconcile'&&real&&req.method==='GET'&&process.env.CRON_SECRET&&req.headers.authorization==='Bearer '+process.env.CRON_SECRET){
 const {rows}=await pool.query("select ref from bx_live_orders where status='PENDING' order by checked nulls first limit 5")
 for(const r of rows)await lp.processOrder(pool,transaction,r.ref)
 }
 if(req.url==='/reconcile')return await payments.sweep(req,send,pool,processPayment)
 if(req.url==='/sas-webhook-live')return await lp.hook(req,send,pool,transaction)
 if(req.url==='/sas-webhook')return await payments.webhook(req,send,pool,processPayment)
 if(live&&(req.url==='/state'||req.url==='/choice'))return await live(req,res,send)
 let reply,out=[]
 await transaction(c=>services(c,out).handle(req,res,(obj,status)=>{reply=[obj,status]}))
 if(reply?.[0]?.liveOrder)return send(await lp.processOrder(pool,transaction,reply[0].liveOrder))
 if(reply?.[0]?.processPayment)return send(await processPayment(reply[0].processPayment))
 if(out.length){
 const [delivery]=await Promise.all(out.map(event=>alerts.deliver(pool,event).catch(()=>'Interne')))
 if(out[0].device&&reply)Object.assign(reply[0],{delivery,testId:out[0].id})
 }
 if(reply)send(...reply)
 }catch(e){console.error(e.message);if(!res.headersSent)send({error:'Requête impossible.'},400)}
}
}
let init
module.exports=async(req,res)=>{
 try{init??=main();const handler=await init;await handler(req,res)}
 catch{res.writeHead(503);res.end('Service indisponible')}
}
if(require.main===module)main().then(handler=>http.createServer(handler).listen(port,'127.0.0.1',4096,()=>console.log('ready',port))).catch(e=>{console.error(e.message);process.exit(1)})
