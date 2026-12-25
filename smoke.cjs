const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8').trim(),o=read('.origin'),assert=require('assert/strict')
let cookie=''
async function api(p,b,status=200){
 const r=await fetch(o+p,{method:b?'POST':'GET',headers:{cookie,origin:o,'Content-Type':'application/json',...(p==='/invite'?{'X-Test':read('.key')}:{})},body:b&&JSON.stringify(b)})
 if(r.headers.has('set-cookie'))cookie+='; '+r.headers.get('set-cookie').split(';')[0]
 const t=await r.text();console.log(p,r.status,t.slice(0,112));assert.equal(r.status,status)
 return t.startsWith('{')?JSON.parse(t):t
}
;(async()=>{
await api('/state',null,403);await api('/invite',{});await api('/admin',null,404)
let name='Test'+Date.now().toString().slice(-6),pw=crypto.randomUUID()
await api('/register',{name,pw});await api('/game')
let b={ref:crypto.randomUUID(),kind:'Dépôt',provider:'Lomopay',amount:500}
await Promise.all([api('/request',b),api('/request',b)])
await api('/ranking');await api('/portrait',{face:3})
let u=await api('/state');assert.equal(u.balance,50500)
if(u.now%24000>=13000)await new Promise(r=>setTimeout(r,24300-u.now%24000))
u=await api('/state')
u=await api('/choice',{wire:2,stake:500,cycle:u.cycle});assert.equal(u.wire,2)
await new Promise(r=>setTimeout(r,21500-u.now%24000))
await Promise.all([api('/state'),api('/state')])
const h=await api('/history');assert.equal(h.history.length,1);assert.equal(h.balance,50000+h.history[0].pay)
console.log('OK')
})()
