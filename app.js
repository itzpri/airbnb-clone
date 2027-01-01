'use strict';
if (process.env.NODE_ENV !== 'production') require('dotenv').config({quiet:true});
const express = require('express');
const path = require('node:path');
const app = express();
const mode = process.env.APP_MODE || 'demo';
app.disable('x-powered-by');
const required = ['SESSION_SECRET','SESSION_STORE_SECRET','DEMO_SIGNUP_SECRET'];
const configured = !!((process.env.MONGODB_URI || process.env.ATLASDB_URL) && process.env.DB_NAME==='wanderlust_portfolio' && required.every(k=>typeof process.env[k]==='string' && process.env[k].length>=32) && new Set(required.map(k=>process.env[k])).size===required.length);
app.get('/health', (_req,res)=>{
  const ok=mode==='demo'||(mode==='full'&&configured);
  res.status(ok?200:503).json({ok,mode,configured:mode==='demo'||configured,databaseVerified:false});
});
if (mode === 'demo') {
  app.use((req,res,next) => {
    res.set('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'none'; form-action 'self'; frame-ancestors 'none'; base-uri 'self'");
    res.set('Referrer-Policy','no-referrer');
    res.set('X-Content-Type-Options','nosniff');
    next();
  });
  app.use(express.static(path.join(__dirname,'public')));
  app.get(['/', '/listings', '/listings/new', '/listings/:id', '/login', '/signup'], (_req,res)=>res.sendFile(path.join(__dirname,'public','demo','index.html')));
  app.use((_req,res)=>res.status(404).send('This is a local-only portfolio demo. Visit /listings.'));
} else if(mode==='full') {
  app.use(express.static(path.join(__dirname,'public')));
  if (!configured) {
    app.use((_req,res)=>res.status(503).send('Full backend is not configured. Set the required environment variables.'));
  } else app.use(require('./full-app.js'));
} else {
  app.use((_req,res)=>res.status(503).send('Unknown application mode.'));
}
module.exports = app;
if (require.main === module && !process.env.VERCEL) {
  app.listen(Number(process.env.PORT)||8080,()=>console.log('Wanderlust running in '+mode+' mode'));
}
