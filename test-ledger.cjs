const fs=require('fs'),http=require('http'),assert=require('assert/strict'),crypto=require('crypto'),pg=require('pg')
const origin='https://127.0.0.1:4567',schema='mail_'+Date.now()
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
 const r=await native('http://127.0.0.1:4567/'+path,{method:body?'POST':'GET',headers:{origin,cookie,'content-type':'application/json'},body:JSON.stringify(body)})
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
 await new Promise(r=>server.listen(4567,'127.0.0.1',r))
 const pw=crypto.randomUUID()
 await post('register',{name:'Alpha',pw})
 const alpha=cookie
 cookie=''
 await post('register',{name:'Bravo',pw:crypto.randomUUID()})
 const bravo=cookie
 cookie=alpha
 const payment={kind:'Dépôt',provider:'Orange Money BF',ref:crypto.randomUUID(),amount:1000}
 const duplicate=await Promise.all(Array.from({length:4},()=>post('request',payment)))
 assert(duplicate[0].id&&duplicate.every(x=>x.id===duplicate[0].id))
 const distinct=await Promise.all(Array.from({length:3},()=>post('request',{...payment,ref:crypto.randomUUID()})))
 assert.equal(new Set(distinct.map(x=>x.id)).size,3)
 assert.equal((await post('history')).balance,54000)
 cookie=bravo
 const own=await post('history')
 assert.equal(own.balance,50000);assert.equal(own.requests.length,0)
 cookie=alpha
 const factor=await post('factor',{password:pw})
 const gen=new(require('otpauth').TOTP)({secret:factor.secret})
 const now=Date.now()
 assert((await post('factor',{activate:true,otp:gen.generate({timestamp:now-30000})})).ok)
 const withdrawal={...payment,password:pw,kind:'Retrait',otp:gen.generate(),amount:30000}
 const results=await Promise.all([1,2].map(()=>post('request',{...withdrawal,ref:crypto.randomUUID()})))
 assert.equal(results.filter(x=>x.id).length,1)
 assert.equal((await post('history')).balance,24000)
 await db.query('TRUNCATE bx_limits')
 for(let i=0;i<3;i++)await post('request',{...withdrawal,password:'',ref:crypto.randomUUID()})
 assert.equal((await db.query("select count(*) from inbox where body like 'Plusieurs confirmations%'")).rows[0].count,'1')
 cookie=bravo
 assert.equal((await post('history')).balance,50000)
 console.log('OK isolation + concurrency + fraud alert')
 }finally{await db.query('DROP SCHEMA '+schema+' CASCADE');await db.end()}
})().then(()=>process.exit(0),e=>{console.error(e.code,e.message?.slice(0,65),e.stack?.split('\n').find(l=>l.includes('test-ledger')));process.exit(1)})


