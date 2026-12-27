const crypto=require('node:crypto')
module.exports=async function limited(query,req,scope,max,globalScope=false){
 const ip=process.env.VERCEL?req.headers['x-vercel-forwarded-for']||req.headers['x-forwarded-for']:req.socket?.remoteAddress
 const bucket=crypto.createHash('sha256').update(scope+'|'+(globalScope?'global':String(ip).split(',')[0].trim())).digest('hex')
 const {rows}=await query(`INSERT INTO bx_limits VALUES($1,1,now()+interval '1 minute')
 ON CONFLICT(bucket) DO UPDATE SET hits=CASE WHEN bx_limits.expires<=now() THEN 1 ELSE bx_limits.hits+1 END,
 expires=CASE WHEN bx_limits.expires<=now() THEN excluded.expires ELSE bx_limits.expires END RETURNING hits`,[bucket])
 if(rows[0].hits===1)await query('DELETE FROM bx_limits WHERE expires<now()')
 return rows[0].hits>max
}
