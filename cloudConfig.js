'use strict';
const cloudinary=require('cloudinary').v2;
const {randomUUID}=require('node:crypto');
const ExpressError=require('./utils/ExpressError');
const uploadsEnabled=process.env.ENABLE_IMAGE_UPLOAD==='true'&&['CLOUD_NAME','CLOUD_API_KEY','CLOUD_API_SECRET'].every(k=>!!process.env[k]);
if(uploadsEnabled) cloudinary.config({cloud_name:process.env.CLOUD_NAME,api_key:process.env.CLOUD_API_KEY,api_secret:process.env.CLOUD_API_SECRET,secure:true});
function validImage(file) {
  if(!file || !Buffer.isBuffer(file.buffer) || file.buffer.length<12) return false;
  const b=file.buffer;
  return (file.mimetype==='image/jpeg' && b[0]===255 && b[1]===216 && b[2]===255) ||
    (file.mimetype==='image/png' && b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) ||
    (file.mimetype==='image/webp' && b.subarray(0,4).toString()==='RIFF' && b.subarray(8,12).toString()==='WEBP');
}
function uploadImage(file) {
  if(!uploadsEnabled) throw new ExpressError(403,'Image uploading is disabled. Choose a bundled illustration.');
  if(!validImage(file)) throw new ExpressError(400,'Choose a JPEG, PNG or WebP image.');
  return new Promise((resolve,reject)=>{
    const stream=cloudinary.uploader.upload_stream({public_id:'wanderlust_portfolio/'+randomUUID(),overwrite:false,resource_type:'image',allowed_formats:['jpg','jpeg','png','webp']},
      (err,result)=>err?reject(new ExpressError(502,'Image upload failed.')):resolve({url:result.secure_url,filename:result.public_id}));
    stream.end(file.buffer);
  });
}
async function removeOwnedImage(image){
 if(!uploadsEnabled||!image||typeof image.filename!=='string'||!/^wanderlust_portfolio\/[a-zA-Z0-9_-]+$/.test(image.filename))return;
 try{await cloudinary.uploader.destroy(image.filename,{resource_type:'image',invalidate:true});}
 catch{console.error('Owned demo image cleanup deferred');}
}
module.exports={uploadImage,validImage,uploadsEnabled,removeOwnedImage};
