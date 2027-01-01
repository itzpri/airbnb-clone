'use strict';
// No network calls or credential collection. All demonstration persistence is browser local only.
const KEY='wanderlust-demo-v1';
const initial=[
  {id:'demo-1',title:'Sunset Cove Cottage',location:'Malibu',country:'United States',price:1500,category:'Beach',image:'/demo/coast.svg',description:'A fictional ocean-side retreat with an open veranda and peaceful evenings.',owner:'Sample Host',reviews:[{id:'r1',author:'Sample Guest',rating:5,comment:'Beautiful example listing!'}]},
  {id:'demo-2',title:'City View Loft',location:'New York',country:'United States',price:1200,category:'City',image:'/demo/city.svg',description:'A fictional modern loft design with a panoramic city view.',owner:'Sample Host',reviews:[]},
  {id:'demo-3',title:'Alpine Cabin Retreat',location:'Aspen',country:'United States',price:1800,category:'Mountain',image:'/demo/mountain.svg',description:'A fictional cabin nestled in a quiet alpine landscape.',owner:'Sample Host',reviews:[]},
  {id:'demo-4',title:'Countryside Villa',location:'Florence',country:'Italy',price:2500,category:'Countryside',image:'/demo/country.svg',description:'A fictional countryside stay with warm interiors and garden views.',owner:'Sample Host',reviews:[]},
  {id:'demo-5',title:'Coastal Hideaway',location:'Cancun',country:'Mexico',price:2100,category:'Beach',image:'/demo/coast.svg',description:'A fictional coastal stay for a peaceful weekend.',owner:'Sample Host',reviews:[]},
  {id:'demo-6',title:'Forest Valley Cabin',location:'Portland',country:'United States',price:800,category:'Mountain',image:'/demo/mountain.svg',description:'A fictional nature-inspired stay in a forest valley.',owner:'Sample Host',reviews:[]}
];
const categories=['All','Beach','City','Mountain','Countryside'];
const images={Beach:'/demo/coast.svg',City:'/demo/city.svg',Mountain:'/demo/mountain.svg',Countryside:'/demo/country.svg'};
const sampleUser='Demo Guest';
let state;
try{state=JSON.parse(localStorage.getItem(KEY));if(!state||!Array.isArray(state.listings))throw Error();}catch{state={active:false,listings:structuredClone(initial)};}
let category='All',query='',tax=false;
const app=document.getElementById('app'), login=document.getElementById('loginBtn');
const e=(tag,cls='',str='')=>{const n=document.createElement(tag);if(cls)n.className=cls;if(str)n.textContent=str;return n;};
const currency=n=>'₹'+Number(n).toLocaleString('en-IN',{maximumFractionDigits:0});
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));return true;}catch{return false;}}
function status(text){const n=document.querySelector('.status');if(n)n.textContent=text;}
function button(text,fn,cls=''){const n=e('button',cls,text);n.type='button';n.addEventListener('click',fn);return n;}
function link(text,href,cls=''){const n=e('a',cls,text);n.href=href;return n;}
function navigate(path){location.hash='#'+path;}
function loginRefresh(){login.textContent=state.active?'Exit demo':'Enter demo';}
login.onclick=()=>{state.active=!state.active;save();loginRefresh();render();};
document.getElementById('search').onsubmit=ev=>{ev.preventDefault();query=document.getElementById('query').value.trim().toLowerCase();category='All';navigate('/');render();};
document.getElementById('reset').onclick=()=>{if(confirm('Reset only fictional local demo data?')){state={active:false,listings:structuredClone(initial)};save();query='';category='All';navigate('/');render();}};
function makePhoto(o,container){
 const src=typeof o.image==='string'&&(/^\/demo\/(coast|city|mountain|country)\.svg$/.test(o.image)||/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(o.image))?o.image:images[o.category]||images.Beach;
 container.style.backgroundImage='url("'+src+'")';
}
function listingPrice(o){return currency(tax?o.price*1.18:o.price)+(tax?' including demo tax':' / night');}
function home(){
 const intro=e('section','intro');intro.append(e('h1','','Discover your next stay'),e('p','','Explore a fictional travel marketplace and try the listing workflow in a sandbox.'));
 const bar=e('div','toolbar'),fs=e('div','filters');categories.forEach(c=>fs.append(button(c,()=>{category=c;render();},'filter'+(c===category?' active':''))));
 const taxLabel=e('label','tax',' Show total after demo tax');const cb=e('input');cb.type='checkbox';cb.checked=tax;cb.onchange=()=>{tax=cb.checked;render();};taxLabel.prepend(cb);bar.append(fs,taxLabel);app.append(intro,bar);
 const grid=e('div','grid');const ls=state.listings.filter(o=>(category==='All'||category===o.category)&&(!query||[o.title,o.location,o.country].join(' ').toLowerCase().includes(query)));
 for (const o of ls){
  const n=document.getElementById('listing-card').content.cloneNode(true);
  n.querySelector('a').href='#/listing/'+encodeURIComponent(o.id);
  makePhoto(o,n.querySelector('.photo')); n.querySelector('.card-title').textContent=o.title;n.querySelector('.location').textContent=o.location+', '+o.country;n.querySelector('.price').textContent=listingPrice(o);grid.append(n);
 }
 app.append(ls.length?grid:e('div','empty','No demo stays match your search. Try another destination.'));
}
function detail(o){
 if(!o){app.append(e('h1','','Listing not found'),link('Back to stays','#/','btn'));return;}
 app.append(link('← Explore all stays','#/','muted'));
 const layout=e('div','detail');const photo=e('div','photo');makePhoto(o,photo);photo.append(e('span','photo-label','Illustrative demo'));
 const info=e('section');info.append(e('h1','',o.title),e('p','muted',o.location+', '+o.country+' · '+o.category),e('p','price',listingPrice(o)),e('p','',o.description),e('p','muted','Hosted by '+o.owner));
 if(o.owner===sampleUser&&state.active){const controls=e('div','row');controls.append(link('Edit listing','#/edit/'+encodeURIComponent(o.id),'btn'),button('Delete listing',()=>{if(confirm('Delete only this browser-local demo listing?')){state.listings=state.listings.filter(x=>x.id!==o.id);save();navigate('/');}},'outline'));info.append(controls);}
 const where=e('div','locations');where.append(e('strong','',o.location+', '+o.country),e('p','muted','Location only; live geocoding and online map tiles are disabled in this demo.'));
 info.append(where);layout.append(photo,info);app.append(layout);
 const panel=e('section','panel');panel.append(e('h2','','Demo reviews'));
 if(state.active){const form=e('form','form');const r=e('select');r.name='rating';for(let i=5;i>=1;i--){const opt=e('option','',i+' stars');opt.value=i;r.append(opt);}const comment=e('textarea');comment.name='comment';comment.maxLength=300;comment.required=true;comment.placeholder='Write a fictional review';const rl=e('label','','Rating');rl.append(r);const cl=e('label','','Comment');cl.append(comment);const b=e('button','','Add review');b.type='submit';form.append(rl,cl,b);form.onsubmit=ev=>{ev.preventDefault();const text=comment.value.trim();if(!text)return;o.reviews.push({id:crypto.randomUUID(),author:sampleUser,rating:+r.value,comment:text});save();render();};panel.append(form);}
 else panel.append(button('Enter demo to write a review',()=>{state.active=true;save();render();},'outline'));
 for(const r of o.reviews||[]){const card=e('article','review');card.append(e('strong','',r.author),e('div','rating','★'.repeat(r.rating)+'☆'.repeat(5-r.rating)),e('p','',r.comment));if(state.active&&r.author===sampleUser)card.append(button('Delete review',()=>{o.reviews=o.reviews.filter(x=>x.id!==r.id);save();render();},'outline'));panel.append(card);}
 if(!o.reviews?.length)panel.append(e('p','muted','No demo reviews yet.'));app.append(panel);
}
function formView(old){
 if(!state.active){app.append(e('h1','','Enter the fictional demo'),e('p','','No registration or password required. The demo guest can create browser-local listings and reviews.'),button('Enter demo and continue',()=>{state.active=true;save();render();}));return;}
 if(old&&old.owner!==sampleUser){app.append(e('h1','','Only the demo owner can edit this listing.'));return;}
 const section=e('section','form'); section.append(link('← Explore all stays','#/','muted'),e('h1','',old?'Edit demo stay':'Create demo stay'),e('p','muted','Use fictional values only. Changes are stored on this browser, not on a server.'));
 const form=e('form','form');const values={};
 function field(name,label,value,type='text',max=120){const l=e('label','',label);const n=e(type==='textarea'?'textarea':'input');if(type!=='textarea')n.type=type;n.name=name;n.value=value??'';n.required=true;n.maxLength=max;if(type==='number'){n.min='0';n.max='10000000';n.step='1';}l.append(n);form.append(l);values[name]=n;}
 field('title','Listing title',old?.title);field('description','Description',old?.description,'textarea',3000);field('location','City',old?.location);field('country','Country',old?.country);field('price','Nightly demo price (₹)',old?.price,'number');
 const categoryLabel=e('label','','Category');const cs=e('select');categories.slice(1).forEach(c=>{const o=e('option','',c);o.value=c;if(old?.category===c)o.selected=true;cs.append(o);});categoryLabel.append(cs);form.append(categoryLabel);
 const fileLabel=e('label','','Optional fictional picture (max 1 MB; browser local only)');const file=e('input');file.type='file';file.accept='image/jpeg,image/png,image/webp';fileLabel.append(file);form.append(fileLabel);
 const msg=e('div','status');const submit=e('button','',old?'Save demo changes':'Add demo listing');submit.type='submit';form.append(msg,submit);
 form.onsubmit=async ev=>{ev.preventDefault();try{const data={};Object.entries(values).forEach(([k,n])=>{data[k]=n.value.trim();if(!data[k])throw Error('Please complete all required fields.');});data.price=Number(data.price);data.category=cs.value;data.image=old?.image||images[cs.value];
 if(file.files[0]){const f=file.files[0];if(f.size>1024*1024||!['image/jpeg','image/png','image/webp'].includes(f.type))throw Error('Choose a JPEG, PNG or WebP under 1 MB.');data.image=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(f);});}
 const record={...data,id:old?.id||crypto.randomUUID(),owner:sampleUser,reviews:old?.reviews||[]};const next=state.listings.filter(x=>x.id!==record.id);next.push(record);const previous=state.listings;state.listings=next;if(!save()){state.listings=previous;throw Error('Browser storage is full. Choose a smaller photo or reset local demo data.');}navigate('/listing/'+record.id);
 }catch(err){msg.textContent=err.message||'Cannot save this demo listing.';}};
 section.append(form);app.append(section);
}
function render(){
 loginRefresh();app.replaceChildren();const parts=(location.hash.slice(1)||'/').split('/').filter(Boolean);
 if(parts[0]==='listing')detail(state.listings.find(x=>x.id===decodeURIComponent(parts[1]||'')));
 else if(parts[0]==='create')formView(null);
 else if(parts[0]==='edit'){const o=state.listings.find(x=>x.id===decodeURIComponent(parts[1]||''));if(o)formView(o);else detail(null);}
 else home();
}
window.addEventListener('hashchange',render);render();
