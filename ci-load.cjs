const fs=require('fs'),http=require('http'),crypto=require('crypto'),pg=require('pg')
if(process.env.GITHUB_ACTIONS!=='true')throw Error('CI only')
const url='postgresql://postgres:fixture@127.0.0.1:54983/blast_ci'
const db=new pg.Client({connectionString:url})
const origin='https://127.0.0.1:4507'
const wait=t=>new Promise(r=>setTimeout(r,Math.max(0,t-Date.now())))
const stats=a=>{a.sort((a,b)=>a-b);return {n:a.length,p50:a[Math.ceil(a.length*.5)-1],p95:a[Math.ceil(a.length*.95)-1],max:a.at(-1)}}
let logs=[]
async function run(n,burst=false){
const users=Array.from({length:n},(_,i)=>({agent:new http.Agent({keepAlive:true,maxSockets:2}),name:'F'+logs.length+'_'+n+(burst?'B':'N')+'_'+i,stake:500*(1+(n===10?11*i:37*i%100)),wire:i%5,token:crypto.randomBytes(32).toString('hex')}))
const names=users.map(x=>x.name)
await db.query("INSERT INTO users(name,salt,hash) select unnest($1::text[]),'test','x'",[names])
await db.query("insert into sessions select unnest($1::text[]),unnest($2::text[]),$3",[users.map(x=>crypto.createHash('sha256').update(x.token).digest('hex')),names,Date.now()+600000])
let cycle=Math.ceil((Date.now()+350)/24000),start=cycle*24000
const timing={choice:[],poll:[],result:[]},errors={},settled=[],lag=[]
let accepted=0,closed=0
console.log('starting',n,burst,new Date(start))
async function send(u,kind){
 const t=Date.now(),choice=kind==='choice'
 try{
 const data=await new Promise((resolve,reject)=>{
 const req=http.request({agent:burst===true||burst==='late'?u.agent:undefined,hostname:'127.0.0.1',port:4507,path:choice?'/choice':'/state',method:choice?'POST':'GET',headers:{cookie:'bx4='+u.token,origin,'content-type':'application/json'}},r=>{
 let s='';r.on('data',d=>s+=d);r.on('end',()=>{try{if(r.statusCode!==200)throw Error('HTTP '+r.statusCode);resolve(JSON.parse(s))}catch(e){reject(e)}})})
 req.on('error',reject);req.setTimeout(45000,()=>req.destroy(Error('timeout')))
 req.end(choice?JSON.stringify({model:'pool-v4',cycle,wire:u.wire,stake:u.stake}):undefined)
 })
 if(data.error){if(data.error==='Sélection terminée')closed++;else throw Error(data.error)}
 else if(choice){if(data.stake!==u.stake||data.wire!==u.wire)throw Error('choice mismatch');accepted++;u.ok=true}
 else if(kind==='result'&&data.cycle===cycle&&data.pay>=0)settled.push(Date.now()-start-20000)
 }catch(e){errors[e.message]=(errors[e.message]||0)+1}
 timing[kind].push(Date.now()-t)
}
await Promise.all(users.map(async(u,i)=>{
const at=burst==='late'?14750:burst===true?7000:500+Math.floor(13400*((i*73)%n)/n)
if(burst==='independent'){const place=async()=>{await wait(start+at);lag.push(Date.now()-start-at);await send(u,'choice')};const poll=async()=>{for(let t=i*931%2200;t<19900;t+=2200){await wait(start+t);if(Date.now()-start-t<300)await send(u,'poll')}};return Promise.all([place(),poll(),wait(start+20100).then(()=>send(u,'result'))])}
const times=[[at,'choice'],[20100,'result']]
for(let t=i*931%2200;t<19900;t+=2200)times.push([t,'poll'])
times.sort((a,b)=>a[0]-b[0])
for(const [t,kind] of times){await wait(start+t);if(kind==='choice')lag.push(Date.now()-start-t);await send(u,kind)}
}))
const rows=(await db.query('select r.*,u.balance actual from rounds r join users u using(name) where r.cycle=$1',[cycle])).rows
let stakes=0,paid=0,wins=0,bad=0
for(const u of users){const r=rows.find(r=>r.name===u.name);if(!r){if(u.ok)bad++;continue}
 if(!u.ok||r.stake!==u.stake||r.wire!==u.wire||+r.actual!==50000+r.pay-r.stake||+r.balance!==+r.actual)bad++
 stakes+=r.stake;paid+=r.pay;wins+=Number(r.pay>r.stake)}
for(const u of users)u.agent.destroy()
const report={n,burst,cycle,accepted,closed,errors,observed:settled.length,settledInWindow:settled.filter(t=>t<4000).length,resultDelivered:stats(settled),recorded:rows.length,bad,stakes,paid,wins,net:stakes-paid,rtp:paid/stakes,lag:stats(lag),...Object.fromEntries(Object.entries(timing).map(([k,a])=>[k,stats(a)]))}
console.log(JSON.stringify(report));logs.push(report);fs.writeFileSync('final.json',JSON.stringify(logs,null,2))
}
;(async()=>{
await db.connect()

for(const f of ['schema.sql','risk.sql','guard.sql'])await db.query(fs.readFileSync(f,'utf8'))
const server=require('child_process').spawn(process.execPath,['server.cjs'],{env:{...process.env,PORT:'4507',VERCEL:'1',DATABASE_URL:url,PUBLIC_ORIGIN:origin},stdio:['ignore','pipe','inherit']})
try{await new Promise(r=>server.stdout.once('data',r))

for(const n of [10,100,1000])await run(n,'independent')
await run(1000,true)
await run(1000,'late')
if(logs.some(r=>Object.keys(r.errors).length||r.bad||r.recorded!==r.accepted||r.paid+r.net!==r.stakes||r.accepted>1&&r.net!==r.stakes*3/20||r.burst!=='late'&&(r.accepted!==r.n||r.settledInWindow!==r.n)))throw Error('Check run results')

}finally{server.kill();await db.end()}
})().catch(e=>{console.error(e.message);process.exit(1)})
