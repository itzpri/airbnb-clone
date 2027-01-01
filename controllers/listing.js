'use strict';
const Listing=require('../models/listing');
const axios=require('axios');
const {uploadImage,removeOwnedImage}=require('../cloudConfig');
const sampleImage=(name)=>({url:'/demo/'+(['city','coast','country','mountain'].includes(name)?name:'country')+'.svg',filename:''});
const ExpressError=require('../utils/ExpressError');
const fields=(b)=>({title:b.title,description:b.description,price:b.price,location:b.location,country:b.country});
async function geometry(b,existing) {
  if (b.latitude!==undefined && b.longitude!==undefined) return {type:'Point',coordinates:[b.longitude,b.latitude]};
  if(existing && existing.location===b.location && existing.country===b.country && existing.geometry) return existing.geometry;
  // No geocoder called by default. An approved, quota-managed compatible provider can be opted in.
  if (!process.env.GEOCODER_URL) throw new ExpressError(400,'Enter valid latitude and longitude for the location.');
  const url=new URL(process.env.GEOCODER_URL);
  if(url.protocol!=='https:' || url.hostname==='nominatim.openstreetmap.org') throw new ExpressError(503,'A quota-managed HTTPS geocoding provider is required.');
  const {data}=await axios.get(url.href,{params:{format:'json',q:b.location+', '+b.country,limit:1},timeout:5000,maxRedirects:0});
  const lat=Number(data?.[0]?.lat),lon=Number(data?.[0]?.lon);
  if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180) throw new ExpressError(400,'Location not found. Enter coordinates manually.');
  return {type:'Point',coordinates:[lon,lat]};
}
exports.index=async(req,res)=>{
  let filter={}; const q=typeof req.query.q==='string'?req.query.q.trim().slice(0,80):'';
  if(q){const safe=q.replace(/[.*+?^$${}()|[\]\\]/g,'\\$&');const re=new RegExp(safe,'i');filter={$or:[{title:re},{location:re},{country:re}]};}
  const allListings=await Listing.find(filter).limit(100);res.render('listings/index.ejs',{allListings});
};
exports.renderNewForm=(_req,res)=>res.render('listings/new.ejs');
exports.showListing=async(req,res)=>{
  const listing=await Listing.findById(req.params.id).populate({path:'reviews',populate:{path:'author'}}).populate('owner');
  if(!listing) return res.redirect('/listings');
  res.render('listings/show.ejs',{listing});
};
exports.createListing=async(req,res)=>{
  const b=req.body.listing;
  const geo=await geometry(b);
  if(await Listing.countDocuments({owner:req.user._id})>=10) throw new ExpressError(429,'Demo listing limit reached.');
  const image=req.file?await uploadImage(req.file):sampleImage(b.sampleImage);
  try{await new Listing({...fields(b),image,geometry:geo,owner:req.user._id}).save();}
  catch(err){if(req.file)await removeOwnedImage(image);throw err;}
  req.flash('success','New Listing Created!');res.redirect('/listings');
};
exports.renderEditForm=async(req,res)=>{
  res.render('listings/edit.ejs',{listing:req.listing});
};
exports.updateListing=async(req,res)=>{
  const listing=req.listing,b=req.body.listing;
  const geo=await geometry(b,listing);
  const changes={...fields(b),geometry:geo};
  const oldImage=listing.image?.toObject?listing.image.toObject():listing.image;
  if(req.file) changes.image=await uploadImage(req.file);
  else if(b.sampleImage) changes.image=sampleImage(b.sampleImage);
  Object.assign(listing,changes);
  try{await listing.save();}catch(err){if(req.file)await removeOwnedImage(changes.image);throw err;}
  if(changes.image)await removeOwnedImage(oldImage);
  req.flash('success','Listing Updated!');res.redirect('/listings/'+listing._id);
};
exports.destroyListing=async(req,res)=>{
  const deleted=await Listing.findOneAndDelete({_id:req.listing._id,owner:req.user._id});
  if(deleted)await removeOwnedImage(deleted.image);
  req.flash('success','Listing Deleted!');res.redirect('/listings');
};
