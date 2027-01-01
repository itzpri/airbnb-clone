'use strict';
const mongoose=require('mongoose');
const {timingSafeEqual,createHmac}=require('node:crypto');
const ExpressError=require('./utils/ExpressError');
function allowedInvite(value, expected=process.env.DEMO_SIGNUP_SECRET) {
 if(typeof value!=='string'||typeof expected!=='string'||value.length>256)return false;
 const a=Buffer.from(value),b=Buffer.from(expected);
 return a.length===b.length&&timingSafeEqual(a,b);
}
function demoIdentity(username){
 return typeof username==='string'&&/^demo-[a-z0-9-]{3,30}$/.test(username)?username+'@example.invalid':null;
}
async function rateLimit(req,res,next){
 if(['GET','HEAD','OPTIONS'].includes(req.method)) return next();
 try{
  const now=Date.now(),windowMs=15*60*1000,window=Math.floor(now/windowMs);
  const collection=mongoose.connection.db.collection('portfolioRateLimits');
  // Global mutation budget restricts public resource usage without persisting visitor IP addresses.
  const key='mutation:'+window;
  const counted=await collection.findOneAndUpdate({_id:key},{$inc:{n:1},$setOnInsert:{expires:new Date((window+2)*windowMs)}},{upsert:true,returnDocument:'after'});
  if(counted.value.n>150){res.set('Retry-After','900');return next(new ExpressError(429,'Demo usage limit reached. Try later.'));}
  if(['/login','/signup'].includes(req.path)){
   const ipHash=createHmac('sha256',process.env.SESSION_STORE_SECRET).update(req.ip||'unknown').digest('hex');
   const authId='auth:'+window+':'+ipHash;
   const auth=await collection.findOneAndUpdate({_id:authId},{$inc:{n:1},$setOnInsert:{expires:new Date((window+2)*windowMs)}},{upsert:true,returnDocument:'after'});
   if(auth.value.n>10){res.set('Retry-After','900');return next(new ExpressError(429,'Too many sign-in attempts. Try later.'));}
  }
  next();
 }catch{next(new ExpressError(503,'Usage limit service temporarily unavailable'));}
}
module.exports={allowedInvite,demoIdentity,rateLimit};
