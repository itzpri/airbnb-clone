'use strict';
const express = require('express');
const mongoose = require('mongoose');
const path = require('node:path');
const methodOverride = require('method-override');
const ejsMate = require('ejs-mate');
const ExpressError = require('./utils/ExpressError');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const flash = require('connect-flash');
const passport = require('passport');
const LocalStrategy = require('passport-local');
const User = require('./models/user');
const app = express();
const dbUrl = process.env.MONGODB_URI || process.env.ATLASDB_URL;
const dbName=process.env.DB_NAME;
const {rateLimit}=require('./portfolio-guard');
const {uploadsEnabled}=require('./cloudConfig');
let dbPromise, sessions;
function connect() {
  if (!dbPromise) dbPromise = mongoose.connect(dbUrl,{dbName,maxPoolSize:5,serverSelectionTimeoutMS:8000}).catch(err=>{dbPromise=undefined;throw err;});
  return dbPromise;
}
app.set('trust proxy', process.env.VERCEL ? 1 : false);
app.disable('x-powered-by');
app.use((req,res,next)=>{res.set('Referrer-Policy','no-referrer');res.set('X-Content-Type-Options','nosniff');res.set('X-Frame-Options','DENY');res.set('Cache-Control','no-store');next();});
app.engine('ejs',ejsMate);
app.set('view engine','ejs');
app.set('views',path.join(__dirname,'views'));
app.use(express.urlencoded({extended:true,limit:'128kb'}));
// Reject cross-origin state changes before file uploads or DB writes.
app.use((req,res,next)=>{
  if (!['GET','HEAD','OPTIONS'].includes(req.method)) {
    const source=req.get('origin')||req.get('referer');
    try { if(!source || new URL(source).host!==req.get('host')) throw Error(); }
    catch { return next(new ExpressError(403,'Request origin not permitted')); }
  }
  next();
});
app.use(methodOverride('_method',{methods:['POST']}));
app.use(async(req,res,next)=>{
  try {
    await connect();
    if (!sessions) {
      await mongoose.connection.db.collection('portfolioRateLimits').createIndex({expires:1},{expireAfterSeconds:0});
      const store=MongoStore.create({clientPromise:Promise.resolve(mongoose.connection.getClient()),dbName,collectionName:'wanderlustEncryptedSessions',crypto:{secret:process.env.SESSION_STORE_SECRET},touchAfter:3600});
      store.on('error',()=>console.error('Session store unavailable'));
      sessions=session({name:'wanderlust.sid',store,secret:process.env.SESSION_SECRET,resave:false,saveUninitialized:false,
        cookie:{maxAge:7*24*60*60*1000,httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production' || !!process.env.VERCEL}});
    }
    sessions(req,res,next);
  } catch { next(new ExpressError(503,'Database temporarily unavailable')); }
});
app.use(rateLimit);
app.use(flash());
app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());
app.use((req,res,next)=>{
  res.locals.uploadsEnabled=uploadsEnabled;
  res.locals.success=req.flash('success');
  res.locals.error=req.flash('error');
  res.locals.currUser=req.user;
  next();
});
app.get('/',(_req,res)=>res.redirect('/listings'));
app.use('/listings',require('./routes/listing'));
app.use('/listings/:id/reviews',require('./routes/review'));
app.use('/',require('./routes/user'));
app.use((_req,_res,next)=>next(new ExpressError(404,'Page Not Found!')));
app.use((err,req,res,next)=>{
  if(res.headersSent) return next(err);
  let status=err.statusCode||500;
  if (!Number.isInteger(status)||status<400||status>599) status=500;
  if(status>=500) console.error('Request failed', status);
  res.locals.uploadsEnabled ??= false; res.locals.success ??= [];res.locals.error ??= [];res.locals.currUser ??= null;
  res.status(status).render('error.ejs',{message:status>=500?'Service temporarily unavailable.':err.message});
});
module.exports=app;
