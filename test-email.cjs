const fs=require('fs'),http=require('http'),assert=require('assert/strict'),crypto=require('crypto'),pg=require('pg')
const origin='https://127.0.0.1:4561',schema='mail_'+Date.now()
const db=new pg.Client({host:'127.0.0.1',port:54983,user:'bench',database:'postgres'})
Object.assign(process.env,{PUBLIC_ORIGIN:origin,VERCEL:'1',BX_FACTOR_KEY:crypto.randomBytes(32).toString('hex'),RESEND_API_KEY:'fixture',DATABASE_URL:'postgresql://bench:'+encodeURIComponent(process.env.PGPASSWORD)+'@127.0.0.1:54983/postgres?options=-csearch_path%3D'+schema})
let pin,cookie=''
const native=fetch
global.fetch=async(url,opt)=>{
 assert.equal(url,'https://api.resend.com/emails')
 pin=JSON.parse(opt.body).text.match(/\d{10}/)[0]
 return Response.json({id:'fixture'})
}
async function post(path,body,expected=200){
 const r=await native('http://127.0.0.1:4561/'+path,{method:'POST',headers:{origin,cookie,'content-type':'application/json'},body:JSON.stringify(body)})
 if(r.headers.has('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0]
 assert.equal(r.status,expected,path)
 return r.json()
}
;(async()=>{
 await db.connect()
 try{
 await db.query('CREATE SCHEMA '+schema+';SET search_path='+schema)
 for(const f of ['schema','guard','risk','push','email'])await db.query(fs.readFileSync(f+'.sql','utf8'))
 const server=http.createServer(require('./server.cjs'))
 await new Promise(r=>server.listen(4561,'127.0.0.1',r))
 const email='local@example.invalid',name='Tester',pw=crypto.randomUUID()
 await post('email-code',{purpose:'register',email,name})
 assert(pin)
 await post('register',{name,email,pw,mailCode:pin})
 const factor=await post('factor',{password:pw})
 assert((await post('factor',{activate:true,otp:new(require('otpauth').TOTP)({secret:factor.secret}).generate()})).ok)
 await post('email-code',{purpose:'factor',email})
 assert((await post('factor',{password:pw,recover:true,email,mailCode:pin})).ok)
 await db.query('TRUNCATE bx_limits')
 await post('email-code',{purpose:'recover',email,name})
 const next={email,name,pw:crypto.randomUUID(),mailCode:pin}
 assert((await post('recover',next)).ok)
 await post('recover',next,400)
 assert.equal((await db.query('select count(*) from sessions')).rows[0].count,'0')
 assert.equal((await db.query('select count(*) from bx_guard')).rows[0].count,'0')
 await post('login',{name,pw:next.pw})
 await db.query('TRUNCATE bx_limits')
 await post('email-code',{purpose:'register',name:'Second',email:'two@example.invalid'})
 await db.query("update bx_limits set expires=now()-interval '1 second'")
 await post('register',{name:'Second',email:'two@example.invalid',pw,mailCode:pin},400)
 console.log('OK email')
 }finally{await db.query('DROP SCHEMA '+schema+' CASCADE');await db.end()}
})().then(()=>process.exit(0),e=>{console.error(e.code,e.message?.slice(0,65),e.stack?.split('\n').find(l=>l.includes('test-email')));process.exit(1)})
