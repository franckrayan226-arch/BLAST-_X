const assert=require('node:assert/strict')
const {fixieOptions}=require('./fixie.cjs')
const sas=require('./saspay.cjs')
const {ProxyAgent}=require('undici')
process.env.FIXIE_URL='http://user:p%40ss@sample.usefixie.com:80'
assert.deepEqual(fixieOptions(process.env.FIXIE_URL),{uri:'https://sample.usefixie.com',token:'Basic '+Buffer.from('user:p@ss').toString('base64')})
for(const url of ['https://user:p@sample.usefixie.com.invalid','http://localhost','https://sample.usefixie.com'])assert.throws(()=>fixieOptions(url))
process.env.SASPAY_TEST_PLAYER='fixture'
process.env.SASPAY_TEST_KEY='sk_test_fixture'
;(async()=>{
 for(const kind of ['Dépôt','Retrait']){
 const id=crypto.randomUUID(),dispatch=[]
 const r=await sas.run({kind,name:'fixture',amount:1000,ref:crypto.randomUUID(),network:'moov_bf',scenario:'0'},null,async(url,options)=>{
 assert.equal(new URL(url).hostname,'sandbox-api.saspay.me')
 assert.equal(options.redirect,'error')
 dispatch.push(options.dispatcher instanceof ProxyAgent)
 return Response.json({success:true,data:{id,status:'SUCCESS',requested_amount:'1000',currency:'XOF'}})
 })
 assert.equal(r.status,'SUCCESS')
 assert.deepEqual(dispatch,Array(2).fill(kind==='Retrait'))
 }
 console.log('OK Fixie')
})()
