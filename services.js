// GharDar services: Home Repair, Cleaning, Event Management, Home Shifting, Furniture on Rent.
// Services are stored as listings with kind:'service', so approval, expiry, photos, enquiries and chat all work the same way.
import {apptPlace,canBook} from './appt.js';
import {gymPlace,isGym} from './gym.js';
import {feedAuto,feedBtn,qnaFor,qnaSave,qnaAnswer,picsFor,picSave,shrinkImg,recommendL,revsFor} from './core.js';
import {isMr,S,V,A,CH,F,t,esc,inr,db,DB,dt,now,epapers,safeSrc,me,go,render,topbar,nav,card,imgs,userById,catName,SUBS,subName,DISTRICT_NAMES,STATE,isLive,isFeat,distOf,placeOf,selectHtml,toast,isUser,needMobile,SVC,notify,lic} from './core.js';

// All services page: the full list of services with a search box and a "Post request" banner.
CH['input:asq']=el=>{const q=el.value.trim().toLowerCase();document.querySelectorAll('#asg .ctile').forEach(b=>{b.hidden=!!q&&!b.dataset.n.includes(q)})};
const ALLG=[['Homes and rooms',[]],['Cleaning and maintenance',['svc_repair','svc_clean']],['Moving and storage',['svc_shift','svc_furn']],['Events and lifestyle',['svc_event','svc_beauty','svc_tiffin','svc_daily']],['Learning and jobs',['svc_edu','svc_jobs','svc_eseva']],['Shops and trade',['svc_biz','svc_used','svc_travel','svc_sell']]];
const allTile=([ic,n,act,v])=>`<button class="ctile" data-n="${esc(n.toLowerCase())}" data-act="${act}" data-${act==='go'?'r':'v'}="${esc(v)}"><span class="ci">${ic}</span><span>${esc(n)}</span></button>`;
function allGroups(items){const byId={};items.slice(1).forEach(x=>byId[x[3]]=x);const used=new Set();
 const secs=ALLG.map(([h,ids],gi)=>{const its=(gi===0?[items[0]]:ids.map(i=>byId[i])).filter(Boolean);its.forEach(x=>used.add(x[3]));return its.length?`<h3 class="gh">${t(h)}</h3><p class="gsub muted">${its.map(x=>esc(x[1])).join(' · ')}</p><div class="cgrid g3">${its.map(allTile).join('')}</div>`:''});
 const rest=items.slice(1).filter(x=>!used.has(x[3]));if(rest.length)secs.push(`<h3 class="gh">${t('Other services')}</h3><div class="cgrid g3">${rest.map(allTile).join('')}</div>`);
 return secs.join('')}
V.allsvc=()=>{const items=[[lic('home'),t('Home Rent'),'go','search']].concat(SVC.map(c=>[lic(c[0]),catName(c[0]),'svc',c[0]]));
 return topbar(t('Services'),{back:1})+`<main><input id="asq" class="asq" type="search" placeholder="${t('Plumber, painting, pest control')}" aria-label="${t('Search services')}" autocomplete="off">
 <div id="asg">${allGroups(items)}</div>
 <div class="need"><div><b>${t("Can't find it?")}</b><p>${t('Tell us what you need.')}</p><button class="btn" data-act="postany">${t('Post Request')} →</button></div></div></main>`+nav()};

A.svc=b=>go('services',{cat:b.dataset.v,dist:'',sub:''});
A.ssub=b=>{S.p.sub=b.dataset.v;render();window.scrollTo(0,0)};
CH.svdist=el=>{S.p.dist=el.value;render()};

const epaperBox=()=>`<section class="card pad" style="margin-bottom:12px"><b>📰 ${t('E-paper')}</b><div class="muted" style="margin-top:2px">${t('Read the newspaper online')}</div><div class="grid" style="margin-top:10px;gap:8px">${epapers().map(e=>`<a class="btn ghost" target="_blank" rel="noopener" href="${esc(e.url)}">${esc(e.name)}</a>`).join('')}</div></section>`;
const BIZICON={shop:'🏪',showroom:'🛋️',restaurant:'🍽️',salon:'💇',office:'🏢',clinic:'🏥',gym:'🏋️',other:'🏷️',bakery:'🥐',cake:'🎂',dairy:'🥛',bazar:'🛒',clothing:'👕',fashion:'💍',bag:'👜',footwear:'👟',electronics:'📺',electrical:'🔌',furniture:'🪑',homedecor:'🖼️',gift:'🎁',books:'📚'};
const bizTiles=cat=>`<h3 style="margin:12px 0 8px">${t('Business types')}</h3><div class="cgrid g3">${(SUBS[cat]||[]).map(x=>`<button class="ctile" data-act="ssub" data-v="${x[0]}"><span class="ci">${BIZICON[x[0]]||'🏷️'}</span><span>${esc(subName(cat,x[0]))}</span></button>`).join('')}</div>`;
/* Service types show one per line, with the number of providers */
const subList=(cat,sb,dist)=>{if(sb)return `<div class="sublist"><button data-act="ssub" data-v="">← ${t('All types')}</button></div><h3>${esc(subName(cat,sb))}</h3>`;
 const all=db().listings.filter(l=>l.kind==='service'&&isLive(l)&&l.cat===cat&&(!dist||distOf(l)===dist));
 return `<div class="sublist">${(SUBS[cat]||[]).map(x=>`<button data-act="ssub" data-v="${x[0]}"><span>${esc(subName(cat,x[0]))}</span><b>${all.filter(l=>(l.subs||[]).includes(x[0])).length}</b><i>›</i></button>`).join('')}</div>`};
V.services=()=>{const cat=S.p.cat,dist=S.p.dist||'',sb=S.p.sub||'';
 const ls=db().listings.filter(l=>l.kind==='service'&&isLive(l)&&l.cat===cat&&(!dist||distOf(l)===dist)&&(!sb||(l.subs||[]).includes(sb))).sort((a,b)=>isFeat(b)-isFeat(a)||(b.created||0)-(a.created||0));
 feedAuto('svc',ls.length,10);return topbar(catName(cat),{back:1})+`<main>${cat==='svc_biz'?`<button class="btn full" data-act="postbiz" style="margin-bottom:10px">+ ${t('Post your business ad')}</button><div class="note">${t('Free for the first 3 months')}</div>`:''}${cat==='svc_daily'?epaperBox():''}${cat==='svc_biz'&&!sb?bizTiles(cat):cat!=='svc_biz'&&(SUBS[cat]||[]).length?subList(cat,sb,dist):`<div class="chips"><button class="${sb?'':'on'}" data-act="ssub" data-v="">${t('All types')}</button>${(SUBS[cat]||[]).map(x=>`<button class="${sb===x[0]?'on':''}" data-act="ssub" data-v="${x[0]}">${esc(subName(cat,x[0]))}</button>`).join('')}</div>`}${selectHtml('svdist',DISTRICT_NAMES,dist,STATE+' – '+t('All'))}${ls.length?(cat==='svc_biz'?`<div class="rows">${ls.map(bizrow).join('')}</div>`:`<div class="grid">${ls.map(card).join('')}</div>`):`<div class="empty">${t('No services found yet')}</div>`}<div class="feedbar">${feedBtn('svc')}</div></main>`+nav()};

const bizrow=l=>{const pic=safeSrc(l.logo)||imgs(l)[0];const kinds=(l.subs||[]).map(x=>subName('svc_biz',x)).join(', ');
 return `<article class="lrow" data-act="open" data-id="${l.id}" role="button" tabindex="0"><div class="lim">${pic?`<img src="${pic}" alt="" loading="lazy">`:'<span class="ph">🏪</span>'}</div><div class="lb2"><div class="tt">${esc(l.title)}</div>${openTag(l)}${l.kind==='service'&&l.todayOn===todayStr()?`<span class="ptag ok">${l.cat==='svc_jobs'?t('Free today'):t('Available today')}</span>`:''}${kinds?`<div class="lc2">${esc(kinds)}</div>`:''}<div class="lc2">📍 ${esc(placeOf(l))}</div>${l.hopen||l.hclose?`<div class="lc2">🕒 ${esc(l.hopen||'')} – ${esc(l.hclose||'')}</div>`:''}</div></article>`};
const bizInfo=(l,u,slim)=>{const mine=!!(u&&u.id===l.ownerId);const offs=(DB.mem.offers||[]).filter(o=>o.listingId===l.id&&o.expiresAt>now()).sort((a,b)=>(b.created||0)-(a.created||0));
 const q=encodeURIComponent([l.address,l.area,l.city,distOf(l),STATE].filter(Boolean).join(', '));
 const wd=l.woff==='None'?t('No weekly off'):(l.woff||'');
 return `${!slim&&safeSrc(l.logo)?`<img src="${safeSrc(l.logo)}" alt="" style="width:72px;height:72px;object-fit:cover;border-radius:12px">`:''}
 ${slim?'':`<div class="card pad grid" style="gap:6px">${l.hopen||l.hclose?`${openTag(l)}<div>🕒 ${esc(l.hopen||'')} – ${esc(l.hclose||'')}</div>`:''}${wd?`<div>📅 ${t('Weekly off')}: ${esc(wd)}</div>`:''}<a class="btn ghost sm" data-act="track" data-type="directions" data-id="${l.id}" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${q}">📍 ${t('Get Directions')}</a></div>`}
 ${(l.products||[]).length?`<h3>${t('Products')}</h3>${(l.products||[]).map(p=>`<div class="card pad grid" style="gap:4px"><b>${esc(p.name)}</b>${p.price?`<span class="pill or">${esc(p.price)}</span>`:''}${p.desc?`<div>${esc(p.desc)}</div>`:''}</div>`).join('')}`:''}
 <h3>${t('Local offers')}</h3>${offs.length?offs.map(o=>`<div class="card pad grid" style="gap:4px"><b>${esc(o.title)}</b>${o.discount?`<span class="pill or">${esc(o.discount)}</span>`:''}${o.desc?`<div>${esc(o.desc)}</div>`:''}<div class="muted">${t('Valid till')}: ${dt(o.expiresAt)}</div>${mine?`<button class="btn bad sm" data-act="stopoffer" data-id="${o.id}">${t('Stop offer')}</button>`:''}</div>`).join(''):`<div class="muted">${t('No active offers')}</div>`}
 ${mine?`<button class="btn ghost full" data-act="products" data-id="${l.id}">${t('Manage products')}</button><button class="btn navy full" data-act="addoffer" data-id="${l.id}">+ ${t('Add offer')}</button>`:''}`};
const travelInfo=l=>`<div class="card pad grid" style="gap:6px"><div>🛣️ <b>${esc(l.tfrom||'')} → ${esc(l.tto||'')}</b></div>${l.seats?`<div>💺 ${t('Seats')}: ${esc(String(l.seats))}</div>`:''}${l.vehicle?`<div>🚗 ${t('Vehicle model')}: ${esc(l.vehicle)}</div>`:''}<div>❄️ ${t('AC')}: ${l.ac?t('Yes'):t('No')} · 🧑‍✈️ ${t('Driver')}: ${l.driver?t('Included'):t('Not included')}</div>${l.timings?`<div>🕒 ${t('Departure timings')}: ${esc(l.timings)}</div>`:''}${l.ret?`<div>↩️ ${t('Return trip also available')}</div>`:''}</div>`;
const bookBox=(l,o)=>{const num=String(l.whatsapp||o.mobile||'').replace(/\D/g,'').slice(-10);
 if(num.length!==10)return `<div class="note">${t('Provider has not shared a WhatsApp number yet')}</div>`;
 return `<form id="fBook" class="grid card pad" data-id="${l.id}" data-num="${num}"><b>${t('Book this vehicle')}</b>
 <div class="two"><label>${t('Travel date')}<input id="bdate" type="date" required></label><label>${t('Passengers')}<input id="bpax" type="number" min="1" max="99" value="1" required></label></div>
 <div class="note">${t('Booking opens WhatsApp with your request. GharDar does not take payment. Confirm fare and payment with the provider.')}</div><button class="btn navy full">${t('Book on WhatsApp')}</button></form>`};
F.fBook=form=>{const l=db().listings.find(x=>x.id===form.dataset.id);if(!l)return;
 const d=document.getElementById('bdate').value,p=document.getElementById('bpax').value||'1';
 if(!d){toast(t('Choose a travel date'));return}
 const msg=`नमस्कार, GharDar वरून गाडी बुकिंग करायची आहे.\n${l.title}\nमार्ग: ${l.tfrom||''} → ${l.tto||''}\nतारीख: ${d}\nप्रवासी: ${p}\nकृपया उपलब्धता आणि भाडे कळवा.`;
 window.open(`https://wa.me/91${form.dataset.num}?text=${encodeURIComponent(msg)}`,'_blank','noopener')};
const sellFacts=l=>{if(l.cat!=='svc_sell')return '';const r=[];const add=(k,v)=>{if(v)r.push(`<div><span>${t(k)}</span>${esc(String(v))}</div>`)};
 add('BHK',l.bhk?l.bhk+' BHK':'');add('Carpet area',l.carpet?l.carpet+' sq ft':'');add('Built-up area',l.builtup?l.builtup+' sq ft':'');add('Total floors',l.floors||'');
 add('Facing',l.facing?String(l.facing).replace(/-/g,' '):'');add('Age of property',l.age||'');add('Ownership',l.own||'');
 return r.length?`<div class="kv">${r.join('')}</div>`:''};
// Business ad details: the fields shown for each business type. Used by the add form and the listing page.
const RET=[['products','text','Products you sell'],['brands','text','Brands (optional)'],['home','yn','Home delivery']];
const RET_REPAIR=[...RET,['repair','yn','Repair service']];
export const BIZF={
 gym:[['batches','text','Batch timings (e.g. 6-7 AM, 7-8 PM)'],['facilities','chips','Facilities',[['ac','AC'],['parking','Parking'],['locker','Locker'],['shower','Shower'],['trainer','Personal trainer'],['cardio','Cardio'],['weights','Weights'],['zumba','Zumba'],['yoga','Yoga'],['ladies','Ladies batch'],['sauna','Steam / sauna']]],['trial','yn','Free trial available'],['admission','num','Admission fee (₹)'],['plans','rows','Membership plans',['per month','per 3 months','per 6 months','per year','per day']]],
 restaurant:[['cuisine','chips','Cuisine',[['veg','Pure veg'],['nonveg','Non-veg'],['maha','Maharashtrian'],['south','South Indian'],['punjabi','Punjabi'],['chinese','Chinese'],['fast','Fast food'],['tea','Tea and snacks']]],['dine','yn','Dine-in seating'],['home','yn','Home delivery'],['cost','num','Average cost for two (₹)']],
 salon:[['gender','chip1','For',[['ladies','Ladies'],['gents','Gents'],['unisex','Unisex']]],['appt','yn','Appointment needed'],['plans','rows','Services and prices',['per service','per visit']]],
 clinic:[['doctor','text','Doctor name'],['spec','text','Specialist in'],['opd','text','OPD timings'],['fee','num','Consultation fee (₹)'],['emergency','yn','24 hour emergency']],
 office:[['plans','rows','Services and prices',['per month','per project','per visit','fixed price']]],
 electronics:RET_REPAIR,electrical:RET_REPAIR,furniture:RET_REPAIR,
 shop:RET,showroom:RET,bazar:RET,clothing:RET,fashion:RET,bag:RET,footwear:RET,homedecor:RET,gift:RET,books:RET,other:RET,bakery:RET,cake:RET,dairy:RET
};
const bizDetails=l=>{const bi=l.bi||{};
 return Object.keys(bi).filter(sub=>Object.keys(bi[sub]||{}).length).map(sub=>{const o=bi[sub];
  const lines=(BIZF[sub]||BIZF.other).map(([k,type,label,opt])=>{const v=o[k];if(v==null||v===''||(Array.isArray(v)&&!v.length))return '';
   if(type==='rows')return `<b>${t(label)}</b>`+v.map(p=>`<div class="row sp"><span>${esc(p.name)}</span><span>${inr(p.price)} ${esc(t(p.unit||''))}</span></div>`).join('');
   let vs;
   if(type==='yn')vs=v?t('Yes'):t('No');
   else if(type==='chips')vs=v.map(x=>{const f=(opt||[]).find(y=>y[0]===x);return f?t(f[1]):x}).join(', ');
   else if(type==='chip1'){const f=(opt||[]).find(y=>y[0]===v);vs=f?t(f[1]):String(v)}
   else if(type==='num')vs=inr(v);
   else vs=String(v);
   return `<div class="row sp"><span class="muted">${t(label)}</span><span>${esc(vs)}</span></div>`}).join('');
  return `<div class="card pad"><b>${esc(t(subName('svc_biz',sub)))}</b>${lines}</div>`}).join('')};
const MODES={delivery:'Home delivery',pickup:'Pickup from shop',both:'Delivery and pickup'};
const itemsList=l=>{const mode=l.mode?`<div class="row sp"><b>${t('Service mode')}</b><span>${esc(t(MODES[l.mode]||l.mode))}</span></div>`:'';
 const list=(l.items&&l.items.length)?l.items.map(i=>`<div class="row sp"><span>${esc(i.name)}</span><span>${inr(i.price)} ${esc(t(i.unit||''))}</span></div>`).join(''):'';
 return (mode||list)?`<div class="card pad"><b>${t('Price list')}</b>${mode}${list}</div>`:''};
const provHead=(l,o)=>`<div class="provhead"><span class="provav">${esc((o.name||'P').trim().charAt(0).toUpperCase())}</span><div class="provtx"><b>${esc(o.name||t('Provider'))}</b><div class="muted">${o.verified?'✔ '+t('Verified owner'):t('Not verified yet')}</div></div></div><div class="provstats"><div><b>${(l.recs||[]).length}</b><span>${t('Recommended')}</span></div><div><b>${(l.since>1900&&l.since<=new Date().getFullYear())?new Date().getFullYear()-l.since:'-'}</b><span>${t('Years')}</span></div><div><b>${l.avail?t('Available'):t('Not available')}</b><span>${t('Status')}</span></div></div>`;
/* Business page: works like the business's own app, with its own bottom tabs. Used for every business listing. */
const siteKind=l=>(l.subs||[]).includes('clinic')?'clinic':(l.subs||[]).includes('restaurant')?'food':'shop';
const sitePage=(l,o,u,mine,fav,canCall)=>{const k=siteKind(l),bi=l.bi||{},c=bi.clinic||{};
 const photos=(l.photos||[]).map(safeSrc).filter(Boolean),logo=safeSrc(l.logo),cover=photos[0];
 const wa=String(l.whatsapp||o.mobile||'').replace(/\D/g,'').slice(-10);
 const q=encodeURIComponent([l.address,l.area,l.city,distOf(l),STATE].filter(Boolean).join(', '));
 const dir=`https://www.google.com/maps/search/?api=1&query=${q}`;
 const tag=k==='clinic'?[c.doctor,c.spec].filter(Boolean).join(' · '):(l.subs||[]).map(x=>subName('svc_biz',x)).join(' · ');
 const since=l.since>1900&&l.since<=new Date().getFullYear()?new Date().getFullYear()-l.since:0;
 const facts=[[t('OPD timings'),c.opd],[t('Working hours'),l.hopen&&l.hclose?l.hopen+' – '+l.hclose:''],[t('Weekly off'),l.woff==='None'?t('No weekly off'):l.woff],[t('Consultation fee (₹)'),c.fee?inr(c.fee):''],[t('24 hour emergency'),c.emergency==null?'':c.emergency?t('Yes'):t('No')],[t('Experience'),since?since+' '+t('Years'):''],[t('Registration or licence number'),l.regNo]].filter(x=>x[1]);
 const call=canCall?`<a data-act="track" data-type="call" data-id="${l.id}" href="tel:+91${esc(o.mobile)}">${lic('phone',22)}<span>${t('Call')}</span></a>`:!u?`<button data-act="portal" data-p="customer">${lic('phone',22)}<span>${t('Call')}</span></button>`:'';
 const chat=canCall&&wa.length===10?`<a data-act="track" data-type="whatsapp" data-id="${l.id}" target="_blank" rel="noopener" href="https://wa.me/91${wa}">${lic('help',22)}<span>WhatsApp</span></a>`:'';
 const book=canBook(l)?`<button class="main" data-act="sitego" data-v="s-book">${lic('list',22)}<span>${k==='clinic'?t('Appointment'):t('Book a table')}</span></button>`:'';
 const tabs=[['home','home',t('Home')],canBook(l)?['book','list',k==='clinic'?t('Appointment'):t('Book a table')]:0,isGym(l)?['gym','svc_biz',mine?t('Members'):t('Membership')]:0,['photos','photo',t('Photos')],['reviews','star',t('Reviews')],['contact','pin',t('Contact')]].filter(Boolean);
 const cur=tabs.some(x=>x[0]===S.site[l.id])?S.site[l.id]:'home';
 const scr=(v,html)=>`<section class="st-screen" data-s="${v}"${v===cur?'':' hidden'}>${html}</section>`;
 const acts=[call,chat,`<a data-act="track" data-type="directions" data-id="${l.id}" target="_blank" rel="noopener" href="${dir}">${lic('pin',22)}<span>${t('Directions')}</span></a>`,canBook(l)?`<button class="main" data-act="sitetab" data-id="${l.id}" data-v="book">${lic('list',22)}<span>${k==='clinic'?t('Appointment'):t('Book a table')}</span></button>`:'',isGym(l)?`<button class="main" data-act="sitetab" data-id="${l.id}" data-v="gym">${lic('list',22)}<span>${mine?t('Members'):t('Membership')}</span></button>`:''].join('');
 return `<div class="site site-${k}">
 <header class="st-head"><button data-act="back" aria-label="${t('Back')}">←</button>${logo?`<img src="${logo}" alt="">`:`<i>${lic(k==='clinic'?'clinic':'svc_biz',20)}</i>`}<b>${esc(l.title)}</b><button data-act="lang">${isMr()?'EN':'म'}</button></header>
 <main>
 ${scr('home',`<div class="st-hero${cover?' pic':''}">${cover?`<img src="${cover}" alt="${esc(l.title)}" data-act="zoom" data-i="0">`:''}<div><h1>${esc(l.title)}</h1>${tag?`<p>${esc(tag)}</p>`:''}<div class="row">${openTag(l)}${o.verified?`<span class="ptag ok">${t('Verified')}</span>`:''}</div></div></div>
  <div class="st-acts">${acts}</div>
  ${l.desc?`<div><h2>${t('About us')}</h2><p>${esc(l.desc)}</p></div>`:''}
  ${facts.length?`<div class="card pad st-facts">${facts.map(([a,b])=>`<div><span class="muted">${a}</span><span>${esc(String(b))}</span></div>`).join('')}</div>`:''}
  ${k==='clinic'?'':bizDetails(l)}${itemsList(l)}${bizInfo(l,u,true)}`)}
 ${canBook(l)?scr('book',apptPlace(l)):''}
 ${isGym(l)?scr('gym',gymPlace(l)):''}
 ${scr('photos',`<h2>${t('Photos')}</h2>${photos.length?`<div class="st-grid">${photos.map((p,i)=>`<img src="${p}" alt="${esc(l.title)}" data-act="zoom" data-i="${i}">`).join('')}</div>`:''}${picsPlace(l)}`)}
 ${scr('reviews',`<h2>${t('Reviews')}</h2><div id="pvrev" class="prev"></div>${recBox(l,u)}${qaPlace(l)}`)}
 ${scr('contact',`<h2>${t('Contact')}</h2><div class="card pad grid" style="gap:8px"><div>${esc([l.address,l.area,l.city].filter(Boolean).join(', ')||placeOf(l))}</div>${canCall?`<div>+91 ${esc(o.mobile)}</div>`:!u?`<button class="btn" data-act="portal" data-p="customer">${t('Log in to call')}</button>`:''}<a class="btn ghost" data-act="track" data-type="directions" data-id="${l.id}" target="_blank" rel="noopener" href="${dir}">${t('Get Directions')}</a></div>
  <div class="row">${isUser()?`<button class="btn ghost sm" data-act="fav" data-id="${l.id}">${fav?'♥ Saved':'♡ Save'}</button>`:''}<button class="btn ghost sm" data-act="share" data-id="${l.id}">${mine?t('Share my page'):t('Share')}</button></div>
  ${u&&u.role==='customer'&&!mine?`${needMobile(u)}<form id="fEnq" class="grid" data-id="${l.id}"><label>${t('Your message')}<textarea id="emsg" required></textarea></label><button class="btn full">${t('Send enquiry')}</button></form><button class="btn bad sm" data-act="report" data-id="${l.id}">${t('Report listing')}</button><div id="repBox"></div>`:''}
  ${mine?`<button class="btn ghost full" data-act="edit" data-id="${l.id}">${t('Edit')}</button>`:''}
  <button class="st-by" data-act="nav" data-r="home">Powered by GharDar</button>`)}
 </main>
 <nav class="st-bar">${tabs.map(([v,i,n])=>`<button class="${v===cur?'on':''}" data-act="sitetab" data-id="${l.id}" data-v="${v}">${lic(i,22)}<span>${n}</span></button>`).join('')}</nav>
 </div>`};
A.sitetab=b=>{const v=b.dataset.v;S.site[b.dataset.id]=v;
 document.querySelectorAll('.st-screen').forEach(x=>x.hidden=x.dataset.s!==v);
 document.querySelectorAll('.st-bar button').forEach(x=>x.classList.toggle('on',x.dataset.v===v));window.scrollTo(0,0)};
V.sdetail=l=>{setTimeout(()=>loadProvRev(l),60);const o=userById(l.ownerId)||{};const u=me();const fav=u?.saved?.includes(l.id);const mine=u&&u.id===l.ownerId;const canCall=o.showPhone!==false&&o.mobile&&u;
 if(l.cat==='svc_biz')return sitePage(l,o,u,mine,fav,canCall);
 return topbar(l.title,{back:1})+`<main><div class="gal">${imgs(l).map((s,i)=>`<img src="${s}" alt="" data-act="zoom" data-i="${i}">`).join('')}</div>
 ${provHead(l,o)}
 <div class="pdet"><div><b>${t('Specialties')}</b><div class="pchips2">${(l.subs||[]).length?(l.subs||[]).map(x=>`<span>${esc(subName(l.cat,x))}</span>`).join(''):`<span class="muted">${t('Not added yet')}</span>`}</div></div><div><b>${t('Service area')}</b><div class="muted">${esc(placeOf(l)||'')}</div></div>${l.hopen&&l.hclose?`<div><b>${t('Working hours')}</b><div class="muted">${esc(l.hopen)} – ${esc(l.hclose)}</div></div>`:''}</div>
 <div id="pvrev" class="prev"></div>
 <div class="row sp">${l.cat==='svc_biz'&&!l.rent?'':`<span class="price" style="font-size:22px">${l.cat==='svc_sell'?'':t('From')+' '}${inr(l.rent)}<span class="muted"> ${esc(t(l.unit||''))}</span></span>`}${isUser()?`<button class="btn ghost sm" data-act="fav" data-id="${l.id}">${fav?'♥ Saved':'♡ Save'}</button>`:''}</div>
 <div class="row"><span class="pill">${esc(catName(l.cat))}</span>${isFeat(l)?`<span class="pill or">${t('Featured')}</span>`:''}<span class="pill ${l.avail?'ok':'bad'}">${l.avail?t('Available'):t('Not available')}</span></div>
 ${(l.subs||[]).length?`<div class="row">${l.subs.map(x=>`<span class="pill">${esc(subName(l.cat,x))}</span>`).join('')}</div>`:''}<div class="muted">${esc(placeOf(l))}</div>
 <div class="row"><button class="btn ghost sm" data-act="share" data-id="${l.id}">${t('Share')}</button></div>
 ${yrs(l)}
 ${itemsList(l)}${sellFacts(l)}${l.cat==='svc_biz'?bizDetails(l)+apptPlace(l)+bizInfo(l,u):''}${l.cat==='svc_travel'?travelInfo(l):''}${['svc_eseva','svc_jobs','svc_tiffin','svc_sell'].includes(l.cat)?`<div class="note">${t('GharDar only lists this provider. The service, payment and any guarantee are between you and the provider.')}</div>`:''}${l.regNo?`<div class="muted">${t('Registration or licence number')}: ${esc(l.regNo)}</div>`:''}
 <p style="margin:0">${esc(l.desc)}</p>
 ${recBox(l,u)}${picsPlace(l)}${qaPlace(l)}
 <div class="card pad"><b>${esc(o.name||'Provider')}</b><div class="muted">${o.verified?'✔ '+t('Verified owner'):'Not verified yet'}</div><button class="btn ghost sm" data-act="provider" data-id="${l.ownerId}">${t('See all listings by this provider')}</button></div>
 ${!u?`<button class="btn full" data-act="portal" data-p="customer">${t('Log in')}</button>`:u.role==='customer'?`${canCall?`<div class="two"><a class="btn" data-act="track" data-type="call" data-id="${l.id}" href="tel:+91${esc(o.mobile)}">${t('Call')}</a><a class="btn navy" data-act="track" data-type="whatsapp" data-id="${l.id}" target="_blank" rel="noopener" href="https://wa.me/91${esc(l.whatsapp||o.mobile)}?text=${encodeURIComponent('Hi, I need a quote for "'+l.title+'" on GharDar.')}">${t('Request a quote')}</a></div><div class="muted">+91 ${esc(o.mobile)}</div>`:`<div class="note">The provider keeps the phone number private. Send an enquiry below.</div>`}
 ${l.cat==='svc_travel'?bookBox(l,o):''}${needMobile(u)}<form id="fEnq" class="grid" data-id="${l.id}"><label>${t('Your message')}<textarea id="emsg" required>Hello, I need this service. Please share details and charges.</textarea></label><button class="btn full">${t('Send enquiry')}</button></form><button class="btn bad sm" data-act="report" data-id="${l.id}">${t('Report listing')}</button><div id="repBox"></div>`
 :mine?`<button class="btn ghost full" data-act="edit" data-id="${l.id}">${t('Edit')}</button>`:''}</main>`};

A.postbiz=()=>{const u=S.user;if(!u){S.portal='owner';go('login');return}if(!isUser()){toast(t('Sign in to post'));return}go('addsvc',{cat:'svc_biz'})};

/* ----- Business extras: years in business, recommend, Ask Anything, customer photo suggestions ----- */
const yrs=l=>(l.since>1900&&l.since<=new Date().getFullYear())?`<div class="muted">${new Date().getFullYear()-l.since} वर्षांचा अनुभव</div>`:'';
const recBox=(l,u)=>{const rs=l.recs||[];const did=!!(u&&rs.includes(u.id));const mine=!!(u&&u.id===l.ownerId);return `<div class="row sp" style="margin:10px 0"><span class="muted">👍 ${rs.length} जणांनी शिफारस केली</span>${u&&!mine?(did?'<span class="pill ok">✔ तुम्ही शिफारस केली</span>':`<button class="btn ghost sm" data-act="recommend" data-id="${l.id}">शिफारस करा</button>`):''}</div>`};
const qaPlace=l=>{setTimeout(()=>loadQA(l.id),0);return '<section class="card pad" id="qna" style="margin:10px 0"></section>'};
async function loadQA(id){const box=document.getElementById('qna');if(!box)return;let qs=[];try{qs=await qnaFor(id)}catch(e){box.innerHTML='<b>प्रश्न-उत्तरे</b><div class="muted">प्रश्न सध्या उपलब्ध नाहीत</div>';return}
 const l=db().listings.find(x=>x.id===id)||{};const u=me();const mine=!!(u&&u.id===l.ownerId);
 box.innerHTML='<b>प्रश्न-उत्तरे (Ask Anything)</b>'+(qs.length?qs.map(q=>`<div class="qa"><div><b>प्रश्न:</b> ${esc(q.q)}</div>${q.a?`<div class="muted"><b>उत्तर:</b> ${esc(q.a)}</div>`:(mine?`<div class="row"><input id="qa-${q.id}" placeholder="उत्तर लिहा"><button class="btn sm" data-act="qanswer" data-id="${q.id}" data-l="${id}" data-by="${esc(q.by)}">पाठवा</button></div>`:'<div class="muted">उत्तर बाकी आहे</div>')}</div>`).join(''):'<div class="muted">अजून प्रश्न नाही</div>')+(u&&!mine?`<div class="row" style="margin-top:8px"><input id="qnew" placeholder="तुमचा प्रश्न लिहा"><button class="btn sm" data-act="qask" data-id="${id}">पाठवा</button></div>`:'');
}
const picsPlace=l=>{setTimeout(()=>loadPics(l.id),0);return '<section class="card pad" id="pics" style="margin:10px 0"></section>'};
async function loadPics(id){const box=document.getElementById('pics');if(!box)return;let ps=[];try{ps=await picsFor(id)}catch(e){box.innerHTML='';return}
 const u=me();const l=db().listings.find(x=>x.id===id)||{};const canSug=!!(u&&u.id!==l.ownerId);
 box.innerHTML='<b>ग्राहकांनी दिलेले फोटो</b>'+(ps.length?`<div class="gal">${ps.map(p=>`<img src="${safeSrc(p.img)}" alt="">`).join('')}</div>`:'<div class="muted">अजून फोटो नाही</div>')+(canSug?`<div class="row" style="margin-top:8px"><input type="file" id="picin" accept="image/*"><button class="btn ghost sm" data-act="sugpic" data-id="${id}">फोटो सुचवा</button></div><div class="muted">सुचवलेला फोटो admin तपासल्यानंतरच दिसेल.</div>`:'');
}
A.recommend=b=>{const u=me();const id=b.dataset.id;const l=db().listings.find(x=>x.id===id);if(!u){toast('आधी login करा');return}if(!l||(l.recs||[]).includes(u.id))return;const arr=[...(l.recs||[]),u.id];recommendL(id,arr).then(()=>{l.recs=arr;toast('धन्यवाद! शिफारस नोंदवली');render()}).catch(()=>toast('शिफारस नोंदवता आली नाही'))};
A.qask=b=>{const u=me();const el=document.getElementById('qnew');const q=(el?el.value:'').trim();if(!u){toast('आधी login करा');return}if(q.length<5){toast('किमान 5 अक्षरे लिहा');return}const id=b.dataset.id;const l=db().listings.find(x=>x.id===id);if(!l)return;const qid='q'+now()+Math.random().toString(36).slice(2,6);qnaSave({id:qid,listingId:id,ownerId:l.ownerId,by:u.id,byName:u.name||'Customer',q:q.slice(0,300),a:'',date:now(),answeredAt:0}).then(()=>{toast('प्रश्न पाठवला');notify(l.ownerId,`नवीन प्रश्न (${l.title.slice(0,60)}): ${q.slice(0,150)}`);loadQA(id)}).catch(()=>toast('प्रश्न पाठवता आला नाही'))};
A.qanswer=b=>{const el=document.getElementById('qa-'+b.dataset.id);const a=(el?el.value:'').trim().slice(0,300);if(!a){toast('उत्तर लिहा');return}const lid=b.dataset.l;qnaAnswer(b.dataset.id,a).then(()=>{toast('उत्तर पाठवले');if(b.dataset.by)notify(b.dataset.by,'तुमच्या प्रश्नाचे उत्तर आले आहे');loadQA(lid)}).catch(()=>toast('उत्तर पाठवता आले नाही'))};
A.sugpic=async b=>{const u=me();const id=b.dataset.id;if(!u){toast('आधी login करा');return}const f=document.getElementById('picin')?.files?.[0];if(!f){toast('आधी फोटो निवडा');return}const img=await shrinkImg(f);if(!img||img.length>390000){toast('फोटो खूप मोठा आहे, दुसरा निवडा');return}const l=db().listings.find(x=>x.id===id);if(!l)return;const pid='p'+now()+Math.random().toString(36).slice(2,6);picSave({id:pid,listingId:id,ownerId:l.ownerId,by:u.id,byName:u.name||'Customer',img,status:'pending',date:now()}).then(()=>{toast('फोटो पाठवला. Admin तपासतील.');notify('admin',`नवीन फोटो सुचवला: ${l.title.slice(0,80)}`)}).catch(()=>toast('फोटो पाठवता आला नाही'))};


/* Open now: from weekly off, opening and closing times. Returns null when no hours are set. */
const openNow=l=>{if(!l.hopen||!l.hclose)return null;const n=new Date();const wd=n.toLocaleDateString('en-US',{weekday:'long'});if(l.woff&&l.woff===wd)return false;
 const cur=n.getHours()*60+n.getMinutes();const[a,b]=[l.hopen,l.hclose].map(x=>{const[h,m]=x.split(':').map(Number);return h*60+m});return b>a?(cur>=a&&cur<b):(cur>=a||cur<b)};
const openTag=l=>{if(l.hopen==='00:00'&&(l.hclose==='23:59'||l.hclose==='00:00'))return `<span class="ptag ok">${t('Open 24 hours')}</span>`;const o=openNow(l);return o===null?'':`<span class="ptag ${o?'ok':'no'}">${o?t('Open now'):t('Closed now')}</span>`};

const todayStr=()=>{const n=new Date();return n.getFullYear()+'-'+String(n.getMonth()+1).padStart(2,'0')+'-'+String(n.getDate()).padStart(2,'0')};

/* Provider reviews: average rating, count and the latest three reviews */
async function loadProvRev(l){const el=document.getElementById('pvrev');if(!el)return;
 try{const rs=await revsFor(l.id);if(!rs.length){el.innerHTML=`<div class="prev-h"><b>${t('Reviews')}</b></div><div class="muted">${t('No reviews yet')}</div>`;return}
  const avg=(rs.reduce((a,r)=>a+(+r.rating||0),0)/rs.length).toFixed(1);
  el.innerHTML=`<div class="prev-h"><b>★ ${avg}</b><span class="muted">${rs.length} ${t('reviews')}</span></div>${rs.slice(0,3).map(r=>`<div class="prev-i"><div class="muted">${'★'.repeat(+r.rating||0)} · ${esc(r.customerName||'')} · ${dt(r.date)}</div><div>${esc(r.text||'')}</div></div>`).join('')}`}
 catch(e){el.innerHTML=`<div class="muted">${t('Reviews are not available right now')}</div>`}}
