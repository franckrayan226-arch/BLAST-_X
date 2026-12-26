const {ProxyAgent}=require('undici')
let agent
function fixieOptions(value){
 let url
 try{url=new URL(value)}catch{throw Error('Configuration Fixie invalide')}
 if(!['http:','https:'].includes(url.protocol)||!url.username||!url.password||
 !/^[a-z0-9-]+\.usefixie\.com$/.test(url.hostname)||url.port||url.pathname!=='/'||url.search||url.hash)
 throw Error('Configuration Fixie invalide')
 const auth=decodeURIComponent(url.username)+':'+decodeURIComponent(url.password)
 return {uri:'https://'+url.hostname,token:'Basic '+Buffer.from(auth).toString('base64')}
}
function payoutOptions(){
 if(!process.env.FIXIE_URL)return {}
 agent??=new ProxyAgent(fixieOptions(process.env.FIXIE_URL))
 return {dispatcher:agent}
}
module.exports={payoutOptions,fixieOptions}
