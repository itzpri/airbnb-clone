'use strict';
const joi=require('joi');
const nn=(max)=>joi.string().trim().min(1).max(max).required();
module.exports.listingSchema=joi.object({listing:joi.object({
  title:nn(120),description:nn(3000),location:nn(120),country:nn(80),
  sampleImage:joi.string().valid('city','coast','country','mountain'),
  price:joi.number().min(0).max(10000000).required(),
  latitude:joi.number().min(-90).max(90).empty(''),
  longitude:joi.number().min(-180).max(180).empty('')
}).and('latitude','longitude').required()});
module.exports.reviewSchema=joi.object({review:joi.object({rating:joi.number().integer().min(1).max(5).required(),comment:nn(1000)}).required()});
