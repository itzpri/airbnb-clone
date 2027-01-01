'use strict';
const mongoose=require('mongoose');
const Listing=require('./models/listing');
const Review=require('./models/review');
const ExpressError=require('./utils/ExpressError');
const {listingSchema,reviewSchema}=require('./schema');
exports.isLoggedIn=(req,res,next)=>{
  if(!req.isAuthenticated()){
    req.session.redirectUrl=req.method==='GET'?req.originalUrl:'/listings';
    req.flash('error','Please log in first.');return res.redirect('/login');
  }
  next();
};
exports.saveRedirectUrl=(req,res,next)=>{
  const p=req.session.redirectUrl;
  if(typeof p==='string'&&p.startsWith('/')&&!p.startsWith('//')) res.locals.redirectUrl=p;
  delete req.session.redirectUrl;
  next();
};
exports.isOwner=async(req,res,next)=>{
  if(!mongoose.isValidObjectId(req.params.id)) throw new ExpressError(404,'Listing not found');
  const listing=await Listing.findOne({_id:req.params.id,owner:req.user._id});
  if(!listing) throw new ExpressError(403,'Listing does not exist or you are not its owner.');
  req.listing=listing;next();
};
function validated(schema){
  return (req,res,next)=>{
    const {error,value}=schema.validate(req.body,{stripUnknown:false,abortEarly:false});
    if(error) throw new ExpressError(400,error.details.map(x=>x.message).join(', '));
    req.body=value;next();
  };
}
exports.validateListing=validated(listingSchema);
exports.validateReview=validated(reviewSchema);
exports.isReviewAuthor=async(req,res,next)=>{
  const {id,reviewId}=req.params;
  if(!mongoose.isValidObjectId(id)||!mongoose.isValidObjectId(reviewId)) throw new ExpressError(404,'Review not found');
  const [listing,review]=await Promise.all([Listing.exists({_id:id,reviews:reviewId}),Review.exists({_id:reviewId,author:req.user._id})]);
  if(!listing||!review) throw new ExpressError(403,'Review does not exist or you are not its author.');
  next();
};
