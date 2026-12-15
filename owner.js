// RentMitra owner screens: dashboard, my listings, add/edit listing, enquiries received, plans and payments.
import {pickerInit} from './geo.js';
import {verifyBadge,S,V,A,F,CH,t,esc,inr,dt,db,me,DB,go,render,topbar,nav,imgs,catName,CATS,visCats,DISTRICTS,DISTRICT_NAMES,STATE,selectHtml,toast,uid,now,DAY,fdb,doc,setDoc,onErr,notify,expAt,daysLeft,stateOf,statusPill,placeOf,isFeat,newEnq,markEnqSeen,threadUnread,SVC,SUBS,subName,AMEN,needMobile} from './core.js';

const clk=(id,type)=>(DB.mem.clicks||[]).filter(c=>c.listingId===id&&c.type===type).length;
const mine=()=>db().listings.filter(l=>l.ownerId===S.user.id).sort((a,b)=>(b.created||0)-(a.created||0));
const brokerActive=()=>(me()?.brokerUntil||0)>now();

V.dash=()=>{const ls=mine(),es=db().enquiries.filter(e=>e.ownerId===S.user.id),o=me()||{};const set=db().settings;
 const soon=ls.filter(l=>l.status==='approved'&&daysLeft(l)<=7);
 return topbar(t('Dashboard'))+`<main>${needMobile(me())}<div class="dhero"><div class="muted2">${t('Welcome')}</div><h2>${esc(o.name||'')}</h2>${o.verified?`<span class="vbadge">✔ ${t('Verified owner')}</span>`:`<span class="vbadge off">${t('Verification pending')}</span>`}</div>
 ${newEnq()?`<div class="note"><b>${newEnq()}</b> ${t('New enquiries')} <button class="link" data-act="go" data-r="oenq">${t('View')}</button></div>`:''}
 ${soon.map(l=>`<div class="note warn">${daysLeft(l)>0?`"${esc(l.title)}" expires in ${daysLeft(l)} day(s).`:`"${esc(l.title)}" has expired and is hidden.`} <button class="link" data-act="renew" data-id="${l.id}">${t('Renew')}</button></div>`).join('')}
 <div class="stats"><button class="stat s-all" data-act="stat" data-v="all"><b>${ls.length}</b>${t('Total listings')}</button><button class="stat s-ok" data-act="stat" data-v="approved"><b>${ls.filter(l=>stateOf(l)==='approved').length}</b>${t('Approved')}</button><button class="stat s-warn" data-act="stat" data-v="pending"><b>${ls.filter(l=>l.status==='pending').length}</b>${t('Pending')}</button><button class="stat s-nav" data-act="stat" data-v="all"><b>${ls.reduce((a,l)=>a+(l.views||0),0)}</b>${t('Views')}</button><button class="stat s-or" data-act="stat" data-v="oenq"><b>${es.length}</b>${t('Enquiries')}</button></div>
 <button class="btn ghost full" data-act="go" data-r="oenq">💬 ${t('Enquiries on my listings')}${newEnq()?' <b>•</b>':''}</button><button class="btn ghost full" data-act="go" data-r="enquiries">${t('My enquiries')}</button><button class="btn full" data-act="nav" data-r="add">+ ${t('Add Property')}</button><button class="btn ghost full" data-act="go" data-r="addsvc">+ ${t('Add Service')}</button><button class="btn ghost full" data-act="go" data-r="receipt">${t('Rent receipt')}</button><button class="btn navy full" data-act="go" data-r="plans">${t('Plans and payments')}</button>
 <div class="muted">${set.maxFree>0?'Free plan: up to '+set.maxFree+' listings':t('Free launch period: no listing limit')}${brokerActive()?'. Broker plan active until '+dt(o.brokerUntil)+'.':'.'}</div></main>`+nav()};

const TABS=[['all','All'],['pending','Pending'],['approved','Approved'],['rejected','Rejected'],['suspended','Suspended'],['expired','Expired']];
V.listings=()=>{const tab=S.tab&&TABS.some(x=>x[0]===S.tab)?S.tab:'all';const ls=mine().filter(l=>tab==='all'||stateOf(l)===tab);
 return topbar(t('My Listings'))+`<main><div class="tabs">${TABS.map(x=>`<button class="${tab===x[0]?'on':''}" data-act="otab" data-v="${x[0]}">${t(x[1])}</button>`).join('')}</div>
 ${ls.length?ls.map(l=>`<div class="card pad grid" style="gap:8px"><div class="row sp"><b class="grow">${esc(l.title)}</b>${statusPill(l)}</div>
 <div class="muted">${inr(l.rent)} · ${esc(placeOf(l))} · ${t('Views')} ${l.views||0}</div>${l.cat==='svc_biz'?`<div class="muted">📞 ${clk(l.id,'call')} · 💬 ${clk(l.id,'whatsapp')} · 📍 ${clk(l.id,'directions')}</div>`:''}
 ${l.status==='rejected'&&l.rejectReason?`<div class="note warn">Rejected: ${esc(l.rejectReason)}</div>`:''}${l.status==='suspended'?`<div class="note warn">Suspended by the RentMitra team. Contact support.</div>`:''}
 <div class="muted">${l.status==='approved'?t('Expires on')+' '+dt(expAt(l))+(isFeat(l)?' · Featured till '+dt(l.featuredUntil):''):'Not live'}</div>
 <div class="row"><button class="btn ghost sm" data-act="open" data-id="${l.id}">View</button><button class="btn ghost sm" data-act="edit" data-id="${l.id}" ${l.status==='suspended'?'disabled':''}>${t('Edit')}</button><button class="btn ghost sm" data-act="avail" data-id="${l.id}">${l.kind==='service'?(l.avail?t('Not available'):t('Available')):(l.avail?t('Rented out'):t('Available'))}</button><button class="btn sm" data-act="renew" data-id="${l.id}">${t('Renew')}</button><button class="btn bad sm" data-act="del" data-id="${l.id}">${t('Delete')}</button></div></div>`).join(''):'<div class="empty">No listings here.</div>'}</main>`+nav()};
A.otab=b=>{S.tab=b.dataset.v;render()};
A.stat=b=>{const v=b.dataset.v;if(v==='oenq'){go('oenq');return}S.tab=v;S.hist=[];go('listings',{},false)};
A.edit=b=>{const l=db().listings.find(x=>x.id===b.dataset.id);go(l&&l.kind==='service'?'addsvc':'add',{id:b.dataset.id})};
A.avail=b=>{const l=db().listings.find(x=>x.id===b.dataset.id);l.avail=!l.avail;DB.save();render()};
A.del=b=>{const id=b.dataset.id;const l=db().listings.find(x=>x.id===id);if(!l)return;
 if(!b.dataset.sure){b.dataset.sure='1';b.textContent='Tap again to delete';setTimeout(()=>{b.dataset.sure='';b.textContent=t('Delete')},3000);return}
 db().listings=db().listings.filter(x=>x.id!==id);DB.save();toast('Deleted');render()};
A.renew=b=>go('plans',{listingId:b.dataset.id});

V.add=()=>{const l=S.p.id?db().listings.find(x=>x.id===S.p.id):{};setTimeout(()=>pickerInit(+l.lat,+l.lng),60);const v=(k,d='')=>esc(l[k]??d);const dist=l.district||'Kolhapur';const city=l.city||(DISTRICTS[dist]||[])[0];
 const sel=(id,opts,cur)=>`<select id="${id}">${opts.map(x=>`<option value="${x[0]}" ${cur===x[0]?'selected':''}>${esc(x[1])}</option>`).join('')}</select>`;
 return topbar(l.id?t('Edit'):t('Add Property'),{back:S.p.id?1:0})+`<main>${verifyBadge()}<form id="fAdd" class="grid" data-id="${l.id||''}"><label>${t('Title')}<input id="atitle" value="${v('title')}" required maxlength="80"></label><label>${t('Property type')}${sel('acat',visCats().map(c=>[c[0],catName(c[0])]),l.cat)}</label>
 <div class="two"><label>${t('Rent / month')} (₹)<input id="arent" inputmode="numeric" value="${v('rent')}" required></label><label>${t('Deposit')} (₹)<input id="adep" inputmode="numeric" value="${v('deposit')}" required></label></div>
 <div class="note">State: ${STATE}</div><div class="two"><label>${t('District')}${selectHtml('adist',DISTRICT_NAMES,dist)}</label><label>${t('City')}<select id="acity">${(DISTRICTS[dist]||[]).map(c=>`<option ${city===c?'selected':''}>${esc(c)}</option>`).join('')}</select></label></div>
 <label>${t('Location / area')}<input id="aarea" value="${v('area')}" required placeholder="e.g. Station Road"></label>
 <label>${t('Full address')}<input id="aaddr" value="${v('address')}" required></label><div class="two"><label>BHK<input id="abhk" type="number" min="0" max="10" value="${v('bhk',1)}"></label><label>${t('Bathrooms')}<input id="abath" type="number" min="0" max="10" value="${v('bath',1)}"></label></div>
 <div class="two"><label>${t('Furnishing')}${sel('afurn',[['furnished','Furnished'],['semi','Semi'],['unfurnished','Unfurnished']],l.furn)}</label><label>${t('Preference')}${sel('apref',[['any','Any'],['family','Family'],['bachelor','Bachelor'],['girls','Girls only'],['boys','Boys only']],l.pref)}</label></div>
 <label>${t('Parking')}${sel('apark',[['1','Yes'],['0','No']],l.parking?'1':'0')}</label><div><b>${t('Amenities')}</b><div class="subs">${AMEN.map(a=>`<label><input type="checkbox" name="amen" value="${a[0]}" ${(l.amen||[]).includes(a[0])?'checked':''}>${t(a[1])}</label>`).join('')}</div></div><label>${t('Description')}<textarea id="adesc">${v('desc')}</textarea></label>
 <div><b>${t('Pin on map')}</b> <span class="muted">(${t('optional')})</span></div><div id="pick" class="pick"></div><input type="hidden" id="alat" value="${v('lat')}"><input type="hidden" id="alng" value="${v('lng')}"><div class="muted">${t('Tap the map where the property is. This pin shows on the map and gives nearby places.')}</div>
 <label>${t('Video link')} <span class="muted">(optional)</span><input id="avideo" value="${v('video')}" placeholder="https://youtu.be/..."></label>
 <label>${t('Photos')} (up to 4)<input id="aphotos" type="file" accept="image/*" multiple></label>${l.photos&&l.photos.length?`<div class="muted">${l.photos.length} photo(s) saved. Choose new photos only if you want to replace them.</div>`:''}
 <label class="chk"><input type="checkbox" id="adecl" ${l.declared?'checked':''}> मी या मालमत्तेचा मालक किंवा अधिकृत प्रतिनिधी आहे, आणि माहिती खरी आहे.</label>
 <div class="note">New and edited listings are reviewed by the RentMitra team before they appear.</div><button class="btn full">${t('Save')}</button></form></main>`+(S.p.id?'':nav())};
CH.adist=el=>{document.getElementById('acity').innerHTML=(DISTRICTS[el.value]||[]).map(c=>`<option>${esc(c)}</option>`).join('')};
function shrink(file){return new Promise(res=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');const k=Math.min(1,560/im.width);c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.5))};im.onerror=()=>res(null);im.src=r.result};r.onerror=()=>res(null);r.readAsDataURL(file)})}
F.fAdd=async form=>{const id=form.dataset.id,own=S.user.id,g=i=>document.getElementById(i).value.trim();const title=g('atitle'),area=g('aarea');const set=db().settings;
 if(!id){const all=db().listings.filter(l=>l.ownerId===own);
  if(all.some(l=>l.title.toLowerCase()===title.toLowerCase()&&(l.area||'').toLowerCase()===area.toLowerCase())){toast('You already have a listing like this');return}
  if(set.maxFree>0&&all.length>=set.maxFree&&!brokerActive()){toast('Free limit reached. See Plans and payments.');return}}
 if(!document.getElementById('adecl')?.checked){toast('कृपया मालक असल्याची खात्री करा');return}
 const files=[...document.getElementById('aphotos').files].slice(0,4);const photos=(await Promise.all(files.map(shrink))).filter(Boolean);
 const data={title,cat:g('acat'),rent:+g('arent'),deposit:+g('adep'),state:STATE,district:g('adist'),city:g('acity'),area,address:g('aaddr'),bhk:+g('abhk'),bath:+g('abath'),furn:g('afurn'),pref:g('apref'),parking:g('apark')==='1',amen:[...document.querySelectorAll('input[name=amen]:checked')].map(x=>x.value),lat:parseFloat(g('alat'))||0,lng:parseFloat(g('alng'))||0,video:/^https:\/\//.test(g('avideo'))?g('avideo'):'',desc:g('adesc'),status:'pending',updated:now(),declared:true};
 if(id){const l=db().listings.find(x=>x.id===id);Object.assign(l,data);if(photos.length)l.photos=photos}
 else db().listings.unshift({id:'l'+uid(),ownerId:own,avail:true,featuredUntil:0,expiresAt:0,views:0,photos,created:now(),...data});
 DB.save();notify('admin','A listing is waiting for review: '+title);toast('Saved. Sent for review.');S.hist=[];S.tab='pending';go('listings',{},false)};

const subBoxes=(cat,sel)=>(SUBS[cat]||[]).map(x=>`<label><input type="checkbox" name="ssub" value="${x[0]}" ${sel.includes(x[0])?'checked':''}>${esc(subName(cat,x[0]))}</label>`).join('');
CH.scat=el=>{document.getElementById('ssubs').innerHTML=subBoxes(el.value,[]);document.getElementById('tbox').style.display=el.value==='svc_travel'?'':'none';document.getElementById('dbox').style.display=DECL_CATS.includes(el.value)?'':'none';document.getElementById('sregw').style.display=(el.value==='svc_eseva'||el.value==='svc_tiffin')?'':'none'};
const DECL_CATS=['svc_eseva','svc_jobs','svc_tiffin','svc_sell'];
const declBox=(l,pc)=>{const show=DECL_CATS.includes(pc),regShow=pc==='svc_eseva'||pc==='svc_tiffin';
 return `<div id="dbox" class="grid card pad" style="display:${show?'':'none'}"><b>${t('Declaration')}</b>
 <label id="sregw" style="display:${regShow?'':'none'}">${t('Registration or licence number (if any)')}<input id="sreg" value="${esc(l.regNo||'')}" placeholder="e.g. FSSAI or centre number"></label>
 <label class="chk"><input type="checkbox" id="sdecl" ${l.declared?'checked':''}>${t('I confirm the information is true and I am authorised to give this service.')}</label>
 <div class="note">${t('RentMitra only lists your details. We do not give government services, ask for OTP or Aadhaar, or guarantee jobs or meals.')}</div></div>`};
const travelBox=(l,pc)=>{const v=k=>esc(l[k]??'');const on=k=>l[k]?'checked':'';
 return `<div id="tbox" class="grid card pad" style="display:${pc==='svc_travel'?'':'none'}"><b>${t('Travel details')}</b>
 <div class="two"><label>${t('From (city)')}<input id="tfrom" value="${v('tfrom')}" placeholder="e.g. Jaysingpur"></label><label>${t('To (city)')}<input id="tto" value="${v('tto')}" placeholder="e.g. Pune"></label></div>
 <div class="two"><label>${t('Seats')}<input id="tseats" type="number" min="1" max="60" value="${v('seats')}" placeholder="e.g. 4"></label><label>${t('Vehicle model')}<input id="tvehicle" value="${v('vehicle')}" placeholder="e.g. Innova, Ertiga"></label></div>
 <label>${t('Departure timings')}<input id="ttime" value="${v('timings')}" placeholder="e.g. 6 AM, 2 PM, 6 PM"></label>
 <div class="row"><label class="chk"><input type="checkbox" id="tac" ${on('ac')}>${t('AC')}</label><label class="chk"><input type="checkbox" id="tdriver" ${on('driver')}>${t('Driver included')}</label><label class="chk"><input type="checkbox" id="tret" ${on('ret')}>${t('Return trip also')}</label></div></div>`};
const UNITS=['per visit','per day','per hour','per event','per shifting','per month','fixed price','per trip','per seat'];
const bizBox=l=>{const v=k=>esc(l[k]||'');const wd=['','Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','None'];
 return `<div class="card pad grid" style="gap:8px"><b>${t('Business details (only for business ads)')}</b>
 <label>${t('WhatsApp number')}<input id="swa" inputmode="numeric" maxlength="10" value="${v('whatsapp')}" placeholder="10 digits"></label>
 <div class="two"><label>${t('Opens at')}<input id="sopen" type="time" value="${v('hopen')}"></label><label>${t('Closes at')}<input id="sclose" type="time" value="${v('hclose')}"></label></div>
 <label>${t('Weekly off')}<select id="soff">${wd.map(x=>`<option value="${x}" ${(l.woff||'')===x?'selected':''}>${x?esc(x==='None'?t('No weekly off'):x):'—'}</option>`).join('')}</select></label>
 <label>${t('Business logo')} (${t('optional')})<input id="slogo" type="file" accept="image/*"></label>${l.logo?`<div class="muted">${t('Logo saved. Choose a new one only to replace it.')}</div>`:''}</div>`};
V.addsvc=()=>{const l=S.p.id?db().listings.find(x=>x.id===S.p.id):{};const v=(k,d='')=>esc(l[k]??d);const dist=l.district||'Kolhapur';const city=l.city||(DISTRICTS[dist]||[])[0];
 const sel=(id,opts,cur)=>`<select id="${id}">${opts.map(x=>`<option value="${x[0]}" ${cur===x[0]?'selected':''}>${esc(x[1])}</option>`).join('')}</select>`;
 const pc=l.cat||S.p.cat||'';return topbar(l.id?t('Edit'):(pc==='svc_biz'?t('Post business ad'):t('Add Service')),{back:1})+`<main>${verifyBadge()}<form id="fSvc" class="grid" data-id="${l.id||''}"><label>${t('Service name')}<input id="stitle" value="${v('title')}" required maxlength="80" placeholder="e.g. Patil Plumbing Service"></label>
 <label>${t('Service category')}${sel('scat',SVC.map(c=>[c[0],catName(c[0])]),pc)}</label>
 <div><b>${t('Service types')}</b><div id="ssubs" class="subs">${subBoxes(pc||SVC[0][0],l.subs||[])}</div></div>
 <div class="two"><label>${t('Price')} (₹)<input id="sprice" inputmode="numeric" value="${v('rent')}" required></label><label>${t('Per')}${sel('sunit',UNITS.map(u=>[u,t(u)]),l.unit||(pc==='svc_travel'?'per seat':pc==='svc_sell'?'fixed price':'per visit'))}</label></div>
 <div class="note">State: ${STATE}</div><div class="two"><label>${t('District')}${selectHtml('sdist',DISTRICT_NAMES,dist)}</label><label>${t('City')}<select id="scity">${(DISTRICTS[dist]||[]).map(c=>`<option ${city===c?'selected':''}>${esc(c)}</option>`).join('')}</select></label></div>
 <label>${t('Location / area')}<input id="sarea" value="${v('area')}" required placeholder="e.g. Station Road"></label>
 <label>${t('Description')}<textarea id="sdesc" required placeholder="What work do you do? Experience, timings, areas you serve.">${v('desc')}</textarea></label>
 <label>${t('Photos')} (up to 4)<input id="sphotos" type="file" accept="image/*" multiple></label>${l.photos&&l.photos.length?`<div class="muted">${l.photos.length} photo(s) saved. Choose new photos only if you want to replace them.</div>`:''}
 ${declBox(l,pc)}${travelBox(l,pc)}${bizBox(l)}<div class="note">New and edited services are reviewed by the RentMitra team before they appear.</div><button class="btn full">${t('Save')}</button></form></main>`};
CH.sdist=el=>{document.getElementById('scity').innerHTML=(DISTRICTS[el.value]||[]).map(c=>`<option>${esc(c)}</option>`).join('')};
F.fSvc=async form=>{const id=form.dataset.id,own=S.user.id,g=i=>document.getElementById(i).value.trim();const title=g('stitle'),area=g('sarea');const set=db().settings;
 if(!id){const all=db().listings.filter(l=>l.ownerId===own);
  if(all.some(l=>l.title.toLowerCase()===title.toLowerCase()&&(l.area||'').toLowerCase()===area.toLowerCase())){toast('You already have a listing like this');return}
  if(set.maxFree>0&&all.length>=set.maxFree&&!brokerActive()){toast('Free limit reached. See Plans and payments.');return}}
 const subs=[...document.querySelectorAll('input[name=ssub]:checked')].map(x=>x.value);if(!subs.length){toast(t('Choose at least one service type'));return}
 const files=[...document.getElementById('sphotos').files].slice(0,4);const photos=(await Promise.all(files.map(shrink))).filter(Boolean);
 const data={kind:'service',title,cat:g('scat'),rent:+g('sprice'),deposit:0,unit:g('sunit'),subs,state:STATE,district:g('sdist'),city:g('scity'),area,address:'',bhk:0,bath:0,furn:'',pref:'any',parking:false,desc:g('sdesc'),status:'pending',updated:now()};
 const bz=data.cat==='svc_biz'?{whatsapp:g('swa').replace(/\D/g,'').slice(-10),hopen:g('sopen'),hclose:g('sclose'),woff:g('soff')}:{};
 if(data.cat==='svc_biz'&&bz.whatsapp&&bz.whatsapp.length!==10){toast('WhatsApp number must be 10 digits');return}
 const lf=document.getElementById('slogo')?.files?.[0];if(data.cat==='svc_biz'&&lf)bz.logo=await shrink(lf);
 const tv=data.cat==='svc_travel'?{tfrom:g('tfrom'),tto:g('tto'),seats:+g('tseats')||0,vehicle:g('tvehicle'),timings:g('ttime'),ac:!!document.getElementById('tac')?.checked,driver:!!document.getElementById('tdriver')?.checked,ret:!!document.getElementById('tret')?.checked}:{};
 if(data.cat==='svc_travel'&&(!tv.tfrom||!tv.tto)){toast('Enter the from and to cities');return}
 const dk=DECL_CATS.includes(data.cat);if(dk&&!document.getElementById('sdecl')?.checked){toast(t('Tick the declaration box to continue'));return}
 const rx=(data.cat==='svc_eseva'||data.cat==='svc_tiffin')?{regNo:g('sreg')}:{};const dc=dk?{declared:true}:{};
 Object.assign(data,bz,tv,rx,dc);
 if(id){const l=db().listings.find(x=>x.id===id);Object.assign(l,data);if(photos.length)l.photos=photos}
 else db().listings.unshift({id:'l'+uid(),ownerId:own,avail:true,featuredUntil:0,expiresAt:0,views:0,photos,created:now(),...data});
 DB.save();notify('admin','A service is waiting for review: '+title);toast('Saved. Sent for review.');S.hist=[];S.tab='pending';go('listings',{},false)};

V.oenq=()=>{markEnqSeen();const es=db().enquiries.filter(e=>e.ownerId===S.user.id).sort((a,b)=>b.date-a.date);
 return topbar(t('Enquiries'))+`<main>${es.length?es.map(e=>{const l=db().listings.find(x=>x.id===e.listingId)||{title:e.listingTitle};return `<div class="card pad grid" style="gap:6px"><b>${esc(l.title)}</b><div class="muted">${esc(e.customerName||'Customer')} · +91 ${esc(e.customerMobile||'')} · ${dt(e.date)}</div><div>${esc(e.msg)}</div><div class="row"><button class="btn sm" data-act="chat" data-id="${e.id}">${t('Chat')}${threadUnread(e.id)?' ('+threadUnread(e.id)+')':''}</button>${e.customerMobile?`<a class="btn navy sm" href="tel:+91${esc(e.customerMobile)}">${t('Call')}</a><a class="btn ghost sm" target="_blank" rel="noopener" href="https://wa.me/91${esc(e.customerMobile)}">${t('WhatsApp')}</a>`:''}</div></div>`}).join(''):`<div class="empty">${t('No enquiries yet')}</div>`}</main>`+nav()};

/* ===== Plans and payments: the owner pays by UPI and enters the reference; the Founder/Admin verifies it manually ===== */
V.plans=()=>{const set=db().settings;const plans=db().plans.filter(p=>p.active!==false).sort((a,b)=>a.price-b.price);const ls=mine().filter(l=>l.status==='approved');const pays=db().payments.filter(p=>p.ownerId===S.user.id).sort((a,b)=>b.createdAt-a.createdAt);
 const pre=S.p.listingId;
 return topbar(t('Plans and payments'),{back:1})+`<main>${plans.length?`<div class="note">${set.upi?`Pay by UPI to <b>${esc(set.upi)}</b>, then enter the UPI reference number below. `:'The payment details have not been added yet. Ask the RentMitra team. '}${esc(set.payNote||'')} A payment counts only after the team verifies it.</div>
 <form id="fPay" class="grid"><label>Plan<select id="payplan">${plans.map(p=>`<option value="${p.id}">${esc(p.name)} · ${p.days} days · ${inr(p.price)}</option>`).join('')}</select></label>
 <label>Listing (for featured or renewal)<select id="paylist"><option value="">— none (broker plan) —</option>${ls.map(l=>`<option value="${l.id}" ${pre===l.id?'selected':''}>${esc(l.title)}</option>`).join('')}</select></label>
 <label>UPI reference number<input id="payref" required minlength="6" maxlength="40"></label><button class="btn full">Submit payment for verification</button></form>`:'<div class="note">No plans are available yet.</div>'}
 <h3>${t('Payment history')}</h3>${pays.map(p=>`<div class="card pad row sp"><div><b>${esc(p.planName)}</b><div class="muted">${esc(p.listingTitle||'')} · ${dt(p.createdAt)}</div></div><div style="text-align:right"><b>${inr(p.amount)}</b><div><span class="pill ${p.status==='verified'?'ok':p.status==='rejected'?'bad':'warn'}">${p.status==='verified'?'Verified':p.status==='rejected'?'Rejected':'Pending'}</span></div></div></div>`).join('')||'<div class="muted">No payments yet.</div>'}</main>`};
F.fPay=async()=>{const plan=db().plans.find(p=>p.id===document.getElementById('payplan').value);const lid=document.getElementById('paylist').value;const ref=document.getElementById('payref').value.trim();
 if(!plan)return;if(plan.kind!=='broker'&&!lid){toast('Choose a listing for this plan');return}
 const l=db().listings.find(x=>x.id===lid);const id=uid();
 const p={id,ownerId:S.user.id,ownerName:(me()||{}).name||'',planId:plan.id,planName:plan.name,kind:plan.kind,days:plan.days,amount:plan.price,listingId:lid||'',listingTitle:l?l.title:'',ref,status:'pending',createdAt:now()};
 try{DB.last['payments/'+id]=JSON.stringify(p);await setDoc(doc(fdb,'payments',id),p);db().payments.unshift(p);notify('admin','New payment to verify: '+plan.name+' '+inr(plan.price));toast('Submitted. The team will verify it.');S.p={};render()}catch(e){onErr(e)}};

/* rent receipt: owner writes a receipt for a tenant; it is shown on screen and sent by WhatsApp. RentMitra does not take the money. */
V.receipt=()=>{const ls=db().listings.filter(l=>l.ownerId===S.user.id&&l.kind!=='service');const m=new Date().toISOString().slice(0,7);
 if(!ls.length)return topbar(t('Rent receipt'),{back:1})+`<main><div class="empty">${t('Add a property first')}</div></main>`+nav();
 return topbar(t('Rent receipt'),{back:1})+`<main><form id="fRec" class="grid"><label>${t('Property')}<select id="rprop">${ls.map(l=>`<option value="${l.id}">${esc(l.title)}</option>`).join('')}</select></label>
 <label>${t('Tenant name')}<input id="rten" required maxlength="60"></label>
 <div class="two"><label>${t('Month')}<input id="rmon" type="month" value="${m}" required></label><label>${t('Amount')} (₹)<input id="ramt" inputmode="numeric" value="${ls[0].rent}" required></label></div>
 <label>${t('Paid by')}<select id="rmode"><option>UPI</option><option>Cash</option><option>Bank transfer</option></select></label>
 <button class="btn full">${t('Make receipt')}</button></form><div id="recOut"></div></main>`+nav()};
F.fRec=()=>{const g=i=>document.getElementById(i).value.trim();const l=db().listings.find(x=>x.id===g('rprop'));if(!l)return;const o=me();
 const no='RM-'+Date.now().toString(36).toUpperCase().slice(-6);const mon=new Date(g('rmon')+'-01').toLocaleDateString('en-IN',{month:'long',year:'numeric'});
 const today=new Date().toLocaleDateString('en-IN');const amt='₹'+(+g('ramt')||0);
 const rows=[[t('Receipt no.'),no],[t('Landlord'),o.name||''],[t('Tenant'),g('rten')],[t('Property'),l.title+', '+placeOf(l)],[t('Month'),mon],[t('Amount'),amt],[t('Paid by'),g('rmode')],[t('Paid on'),today]];
 const txt=`${t('Rent receipt')} / भाडे पावती\n`+rows.map(r=>r[0]+': '+r[1]).join('\n')+'\n\nRentMitra';
 document.getElementById('recOut').innerHTML=`<div class="card pad grid" id="rcpt" style="gap:8px"><b style="font-size:17px">${t('Rent receipt')}</b>${rows.map(r=>`<div class="row sp" style="border-bottom:1px dashed var(--line);padding-bottom:6px"><span class="muted">${esc(r[0])}</span><b>${esc(r[1])}</b></div>`).join('')}<div class="muted" style="font-size:12px">मालकाने दिलेली पावती. RentMitra कोणतेही पैसे स्वीकारत नाही. · Issued by the landlord. RentMitra does not collect rent.</div></div>
 <div class="two" style="margin-top:10px"><a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(txt)}">${t('Share on WhatsApp')}</a><button class="btn ghost" data-act="printrec">${t('Print or save PDF')}</button></div>`};
A.printrec=()=>window.print();

/* ===== Local offers: an approved business ad can have offers with a valid-until date ===== */
A.addoffer=b=>{const l=db().listings.find(x=>x.id===b.dataset.id);if(!l||l.ownerId!==S.user.id){toast('Not allowed');return}go('addoffer',{id:l.id})};
V.addoffer=()=>{const l=db().listings.find(x=>x.id===S.p.id)||{};return topbar(t('Add offer'),{back:1})+`<main><form id="fOffer" class="grid" data-id="${esc(l.id||'')}"><div class="note">${esc(l.title||'')}</div>
 <label>${t('Offer title')}<input id="otitle" required maxlength="80" placeholder="e.g. 10% off on first visit"></label>
 <label>${t('Discount (optional)')}<input id="odisc" maxlength="30" placeholder="e.g. 10% OFF"></label>
 <label>${t('Offer details (optional)')}<textarea id="odesc" maxlength="300"></textarea></label>
 <label>${t('Valid until')}<input id="oend" type="date" required></label>
 <div class="note">${t('Offers stop showing automatically after the valid date.')}</div><button class="btn full">${t('Save offer')}</button></form></main>`};
F.fOffer=async form=>{const lid=form.dataset.id;const l=db().listings.find(x=>x.id===lid);if(!l||l.ownerId!==S.user.id){toast('Not allowed');return}
 const g=i=>document.getElementById(i).value.trim();const title=g('otitle'),end=new Date(g('oend')+'T23:59:59').getTime();
 if(!title||!(end>now())){toast(t('Choose a future date'));return}
 const id='o'+uid();const o={id,listingId:lid,ownerId:S.user.id,title,discount:g('odisc'),desc:g('odesc'),expiresAt:end,created:now()};
 try{await setDoc(doc(fdb,'offers',id),o);DB.mem.offers=[o,...(DB.mem.offers||[])];toast(t('Offer saved'));S.hist=[];go('detail',{id:lid},false)}catch(e){onErr(e)}};
A.stopoffer=async b=>{const o=(DB.mem.offers||[]).find(x=>x.id===b.dataset.id);if(!o||o.ownerId!==S.user.id)return;
 const s={...o,expiresAt:now()-1};try{await setDoc(doc(fdb,'offers',o.id),s);DB.mem.offers=DB.mem.offers.map(x=>x.id===o.id?s:x);toast(t('Offer stopped'));render()}catch(e){onErr(e)}};

/* ===== Business products (text catalogue) ===== */
A.products=b=>{const l=db().listings.find(x=>x.id===b.dataset.id);if(!l||l.ownerId!==S.user.id){toast('Not allowed');return}go('products',{id:l.id})};
V.products=()=>{const l=db().listings.find(x=>x.id===S.p.id)||{};const ps=l.products||[];return topbar(t('Products'),{back:1})+`<main><div class="note">${esc(l.title||'')}</div>
 <form id="fProduct" class="grid" data-id="${esc(l.id||'')}"><label>${t('Product name')}<input id="pname" required maxlength="80"></label>
 <label>${t('Price (optional)')}<input id="pprice" maxlength="30" placeholder="e.g. ₹1,200 / kg"></label>
 <label>${t('Product details (optional)')}<textarea id="pdesc" maxlength="200"></textarea></label>
 <button class="btn full">${t('Save product')}</button></form>
 <h3>${t('Products')} (${ps.length}/50)</h3>${ps.length?ps.map(p=>`<div class="card pad grid" style="gap:4px"><b>${esc(p.name)}</b>${p.price?`<span class="pill or">${esc(p.price)}</span>`:''}${p.desc?`<div class="muted">${esc(p.desc)}</div>`:''}<button class="btn bad sm" data-act="delproduct" data-id="${l.id}" data-pid="${p.id}">${t('Delete')}</button></div>`).join(''):`<div class="muted">${t('No products yet')}</div>`}</main>`};
F.fProduct=async form=>{const lid=form.dataset.id;const l=db().listings.find(x=>x.id===lid);if(!l||l.ownerId!==S.user.id){toast('Not allowed');return}
 const g=i=>document.getElementById(i).value.trim();const name=g('pname');if(!name)return;
 const ps=l.products||[];if(ps.length>=50){toast(t('Limit: 50 products'));return}
 const products=[...ps,{id:'p'+uid(),name,price:g('pprice'),desc:g('pdesc')}];
 try{await setDoc(doc(fdb,'listings',lid),{products},{merge:true});l.products=products;toast(t('Product saved'));render()}catch(e){onErr(e)}};
A.delproduct=async b=>{const l=db().listings.find(x=>x.id===b.dataset.id);if(!l||l.ownerId!==S.user.id)return;
 const products=(l.products||[]).filter(p=>p.id!==b.dataset.pid);
 try{await setDoc(doc(fdb,'listings',l.id),{products},{merge:true});l.products=products;toast(t('Product removed'));render()}catch(e){onErr(e)}};
