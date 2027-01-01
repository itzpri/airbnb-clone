'use strict';
const mongoose=require('mongoose');
const Listing=require('../models/listing');
(async()=>{
 if(process.env.SEED_PORTFOLIO!=='1'||process.env.APP_MODE!=='full'||process.env.DB_NAME!=='wanderlust_portfolio'||!(process.env.MONGODB_URI||process.env.ATLASDB_URL))throw Error('Explicit isolated fictional seed configuration required');
 await mongoose.connect(process.env.MONGODB_URI||process.env.ATLASDB_URL,{dbName:'wanderlust_portfolio',serverSelectionTimeoutMS:8000,maxPoolSize:2});
 const presets=[['Fictional Cedar House','country'],['Fictional Sea Loft','coast'],['Fictional Garden Cabin','country'],['Fictional Hill Retreat','mountain'],['Fictional Skyline Studio','city'],['Fictional Shore Cottage','coast']];
 for(let i=0;i<presets.length;i++){
   const [title,image]=presets[i];
   const id=new mongoose.Types.ObjectId('7f00f00d00000000000000'+(i+1).toString(16).padStart(2,'0'));
   const value={title,description:'Illustrative portfolio stay. No real booking or payment.',price:1200+i*350,location:'Sample destination '+(i+1),country:'Fictional location',geometry:{type:'Point',coordinates:[0,0]},image:{url:'/demo/'+image+'.svg',filename:''},reviews:[]};
   await Listing.updateOne({_id:id},{$setOnInsert:value},{upsert:true,runValidators:true});
 }
 console.log('Fictional portfolio seed completed.');
})().catch(()=>{console.error('Fictional portfolio seed failed.');process.exitCode=1;}).finally(()=>mongoose.disconnect());
