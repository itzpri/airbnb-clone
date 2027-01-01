'use strict';
const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const path=require('node:path');
const appEntry=path.resolve(__dirname,'../app.js');
const baseEnv={...process.env};
for(const k of ['APP_MODE','DB_NAME','SESSION_STORE_SECRET','DEMO_SIGNUP_SECRET','ENABLE_IMAGE_UPLOAD','MONGODB_URI','ATLASDB_URL','SESSION_SECRET','CLOUD_NAME','CLOUD_API_KEY','CLOUD_API_SECRET','GEOCODER_URL','VERCEL','PORT'])delete baseEnv[k];
const wait=(ms)=>new Promise(r=>setTimeout(r,ms));
async function check(env,fn){
 const child=spawn(process.execPath,['-e',`const app=require(${JSON.stringify(appEntry)});const s=app.listen(0,'127.0.0.1',()=>console.log('TEST_PORT='+s.address().port))`],{env:{...baseEnv,...env},stdio:['ignore','pipe','pipe']});
 let stdout='',stderr='';child.stdout.on('data',x=>stdout+=x);child.stderr.on('data',x=>stderr+=x);
 try{for(let i=0;i<100&&!stdout.includes('TEST_PORT=');i++){if(child.exitCode!==null)throw Error('App exited before listening: '+stderr);await wait(50);}
 const port=stdout.match(/TEST_PORT=(\d+)/)?.[1];assert.ok(port,'Local server started');
 await fn('http://127.0.0.1:'+port);
 }finally{child.kill();}
}
(async()=>{
 await check({},async origin=>{
    const health=await fetch(origin+'/health');assert.equal(health.status,200);assert.equal((await health.json()).mode,'demo');
    const page=await fetch(origin+'/listings');assert.equal(page.status,200);assert.match(await page.text(),/All listings, profiles and reviews are fictional/);assert.match(page.headers.get('content-security-policy'),/connect-src 'none'/);
    assert.equal((await fetch(origin+'/demo/demo.js')).status,200);
    assert.equal((await fetch(origin+'/listings',{method:'POST',body:'fictional'})).status,404);
 });
 await check({APP_MODE:'full'},async origin=>{
    const health=await fetch(origin+'/health');assert.equal(health.status,503);assert.equal((await health.json()).configured,false);
    assert.equal((await fetch(origin+'/')).status,503);
 });
 // Fake values and loopback URI only. Only inspect metadata and module load, never invoke DB-bound routes.
 for(const k of ['MONGODB_URI','ATLASDB_URL'])await check({APP_MODE:'full',[k]:'mongodb://127.0.0.1:1/fictional_test',DB_NAME:'wanderlust_portfolio',SESSION_SECRET:'local-test-only-0123456789-abcdefghij',SESSION_STORE_SECRET:'local-store-only-0123456789-abcdefghij',DEMO_SIGNUP_SECRET:'local-invite-only-0123456789-abcdefghij'},async origin=>{
    const health=await fetch(origin+'/health');assert.equal(health.status,200);const body=await health.json();assert.equal(body.mode,'full');assert.equal(body.configured,true);assert.equal(body.databaseVerified,false);
 });
 console.log('PASS: demo server, CSP, assets, no POST mutations; full missing config 503; MONGODB_URI and ATLASDB_URL both load full app without database/service calls.');
})().catch(e=>{console.error(e);process.exitCode=1;});
