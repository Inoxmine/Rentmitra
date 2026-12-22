// GharDar owner screens: dashboard, my listings, add/edit listing, enquiries received, plans and payments.
import {dropListing} from './core.js';
import {pickerInit} from './geo.js';
import {BIZF} from './services.js';
import {PAYMENTS_ON,verifyBadge,S,V,A,F,CH,t,esc,inr,dt,db,me,DB,go,render,topbar,nav,imgs,catName,CATS,visCats,DISTRICTS,DISTRICT_NAMES,STATE,selectHtml,toast,uid,now,DAY,fdb,doc,setDoc,onErr,notify,expAt,daysLeft,stateOf,statusPill,placeOf,isFeat,newEnq,markEnqSeen,threadUnread,SVC,SUBS,subName,AMEN,needMobile} from './core.js';

const clk=(id,type)=>(DB.mem.clicks||[]).filter(c=>c.listingId===id&&c.type===type).length;
const mine=()=>db().listings.filter(l=>l.ownerId===S.user.id).sort((a,b)=>(b.created||0)-(a.created||0));
const brokerActive=()=>(me()?.brokerUntil||0)>now();

V.dash=()=>{const ls=mine(),es=db().enquiries.filter(e=>e.ownerId===S.user.id),o=me()||{};const set=db().settings;
 const soon=ls.filter(l=>l.status==='approved'&&daysLeft(l)<=7);
 return topbar(t('Dashboard'))+`<main>${needMobile(me())}<div class="dhero"><div class="muted2">${t('Welcome')}</div><h2>${esc(o.name||'')}</h2>${o.verified?`<span class="vbadge">✔ ${t('Verified owner')}</span>`:`<span class="vbadge off">${t('Verification pending')}</span>`}</div>
 ${newEnq()?`<div class="note"><b>${newEnq()}</b> ${t('New enquiries')} <button class="link" data-act="go" data-r="oenq">${t('View')}</button></div>`:''}
 ${soon.map(l=>`<div class="note warn">${daysLeft(l)>0?`"${esc(l.title)}" expires in ${daysLeft(l)} day(s).`:`"${esc(l.title)}" has expired and is hidden.`} <button class="link" data-act="renew" data-id="${l.id}">${t('Renew')}</button></div>`).join('')}
 <div class="stats"><button class="stat s-all" data-act="stat" data-v="all"><b>${ls.length}</b>${t('Total listings')}</button><button class="stat s-ok" data-act="stat" data-v="approved"><b>${ls.filter(l=>stateOf(l)==='approved').length}</b>${t('Approved')}</button><button class="stat s-warn" data-act="stat" data-v="pending"><b>${ls.filter(l=>l.status==='pending').length}</b>${t('Pending')}</button><button class="stat s-nav" data-act="stat" data-v="all"><b>${ls.reduce((a,l)=>a+(l.views||0),0)}</b>${t('Views')}</button><button class="stat s-or" data-act="stat" data-v="oenq"><b>${es.length}</b>${t('Enquiries')}</button><button class="stat s-ok" data-act="stat" data-v="all"><b>${(DB.mem.clicks||[]).filter(c=>c.type==='call'||c.type==='whatsapp').length}</b>कॉल / WhatsApp</button></div>
 <div class="qgrid two"><button data-act="nav" data-r="add"><span class="qi">＋</span>${t('Add Property')}</button><button data-act="go" data-r="addsvc"><span class="qi o">🛠️</span>${t('Add Service')}</button><button data-act="go" data-r="oenq"><span class="qi o">💬</span>${t('Enquiries on my listings')}${newEnq()?' <b>•</b>':''}</button><button data-act="go" data-r="receipt"><span class="qi">🧾</span>${t('Rent receipt')}</button></div><button class="btn ghost full" data-act="go" data-r="enquiries">${t('My enquiries')}</button>${PAYMENTS_ON?`<button class="btn navy full" data-act="go" data-r="plans">${t('Plans and payments')}</button>`:''}
 <div class="muted">${set.maxFree>0?'Free plan: up to '+set.maxFree+' listings':t('Free launch period: no listing limit')}${brokerActive()?'. Broker plan active until '+dt(o.brokerUntil)+'.':'.'}</div></main>`+nav()};

const TABS=[['all','All'],['pending','Pending'],['approved','Approved'],['rejected','Rejected'],['suspended','Suspended'],['expired','Expired']];
V.submitted=()=>topbar(t('My Listings'))+`<main class="grid"><div class="card pad grid" style="text-align:center"><div style="font-size:48px">✅</div><h2>${t('Sent for review')}</h2><p>${t('Our team will check your listing. It will be visible to everyone after approval.')}</p><button class="btn full" data-act="stat" data-v="pending">${t('View my listings')}</button><button class="btn ghost full" data-act="go" data-r="home">${t('Go to Home')}</button></div></main>`+nav();
V.listings=()=>{const tab=S.tab&&TABS.some(x=>x[0]===S.tab)?S.tab:'all';const ls=mine().filter(l=>tab==='all'||stateOf(l)===tab);
 const all=mine();const liveN=all.filter(l=>stateOf(l)==='approved').length,pendN=all.filter(l=>l.status==='pending').length,rentN=all.filter(l=>l.kind!=='service'&&l.avail).length;return topbar(t('My Listings'))+`<main><div class="stats lstats"><div class="stat s-ok"><b>${liveN}</b>${t('Live')}</div><div class="stat s-warn"><b>${pendN}</b>${t('Pending review')}</div><div class="stat s-or"><b>${rentN}</b>${t('Rented or sold')}</div></div><div class="tabs">${TABS.map(x=>`<button class="${tab===x[0]?'on':''}" data-act="otab" data-v="${x[0]}">${t(x[1])}</button>`).join('')}</div>
 ${ls.length?ls.map(l=>`<div class="card pad grid" style="gap:8px"><div class="row sp"><b class="grow">${esc(l.title)}</b>${statusPill(l)}</div>
 <div class="muted">${l.cat==='svc_biz'&&!l.rent?'':inr(l.rent)+' · '}${esc(placeOf(l))} · ${t('Views')} ${l.views||0} · चौकशी ${db().enquiries.filter(e=>e.listingId===l.id).length}</div>${l.cat==='svc_biz'?`<div class="muted">📞 ${clk(l.id,'call')} · 💬 ${clk(l.id,'whatsapp')} · 📍 ${clk(l.id,'directions')}</div>`:''}
 ${l.status==='rejected'&&l.rejectReason?`<div class="note warn">Rejected: ${esc(l.rejectReason)}</div>`:''}${l.status==='suspended'?`<div class="note warn">Suspended by the GharDar team. Contact support.</div>`:''}
 <div class="muted">${l.status==='approved'?(daysLeft(l)>0?t('Expires in')+' '+daysLeft(l)+' '+t('days')+' · ':'')+t('Expires on')+' '+dt(expAt(l))+(isFeat(l)?' · Featured till '+dt(l.featuredUntil):''):'Not live'}</div>
 <div class="row"><button class="btn ghost sm" data-act="open" data-id="${l.id}">View</button>${l.kind==='service'?`<button class="btn ghost sm" data-act="today" data-id="${l.id}">${l.todayOn===(()=>{const n=new Date();return n.getFullYear()+'-'+String(n.getMonth()+1).padStart(2,'0')+'-'+String(n.getDate()).padStart(2,'0')})()?t('Available today')+' ✓':t('Make available today')}</button>`:''}<button class="btn ghost sm" data-act="edit" data-id="${l.id}" ${l.status==='suspended'?'disabled':''}>${t('Edit')}</button><button class="btn ghost sm" data-act="avail" data-id="${l.id}">${l.kind==='service'?(l.avail?t('Not available'):t('Available')):(l.avail?t('Mark available'):t('Mark rented'))}</button><button class="btn sm" data-act="renew" data-id="${l.id}">${t('Renew')}</button><button class="btn bad sm" data-act="del" data-id="${l.id}">${t('Delete')}</button></div></div>`).join(''):'<div class="empty">No listings here.</div>'}<button class="btn navy full" data-act="nav" data-r="add">${t('Add a new listing')}</button></main>`+nav()};
A.otab=b=>{S.tab=b.dataset.v;render()};
A.stat=b=>{const v=b.dataset.v;if(v==='oenq'){go('oenq');return}S.tab=v;S.hist=[];go('listings',{},false)};
A.edit=b=>{const l=db().listings.find(x=>x.id===b.dataset.id);go(l&&l.kind==='service'?'addsvc':'add',{id:b.dataset.id})};
A.avail=b=>{const l=db().listings.find(x=>x.id===b.dataset.id);l.avail=!l.avail;DB.save();render()};
A.del=b=>{const id=b.dataset.id;const l=db().listings.find(x=>x.id===id);if(!l)return;
 if(!b.dataset.sure){b.dataset.sure='1';b.textContent='Tap again to delete';setTimeout(()=>{b.dataset.sure='';b.textContent=t('Delete')},3000);return}
 db().listings=db().listings.filter(x=>x.id!==id);dropListing(id);DB.save();toast('Deleted');render()};
A.renew=b=>{if(PAYMENTS_ON)return go('plans',{listingId:b.dataset.id});const l=db().listings.find(x=>x.id===b.dataset.id);if(!l)return;notify('admin','Renewal request: "'+l.title+'" from '+((me()||{}).name||'owner'));toast('Renewal request sent to the GharDar team.')};

/* ---- Shared 'step wizard' helpers, used by Add property and Add service ---- */
const W={form:'fAdd',steps:[],reqs:[]};
const setW=(form,steps,reqs,check)=>{W.form=form;W.steps=steps;W.reqs=reqs;W.check=check||null};
const fl=(label,inner,req)=>`<div class="pf"><div class="pl">${t(label)}${req?' <span class="req">*</span>':''}</div>${inner}</div>`;
const inp=(id,label,val,o={})=>fl(label,`<input id="${id}"${o.type?` type="${o.type}"`:''}${o.mode?` inputmode="${o.mode}"`:''}${o.ph?` placeholder="${esc(o.ph)}"`:''}${o.max?` maxlength="${o.max}"`:''} value="${val}">`,o.req);
const sel=(id,label,opts,cur,req)=>fl(label,`<select id="${id}">${opts.map(x=>`<option value="${esc(x[0])}" ${String(cur??'')===String(x[0])?'selected':''}>${esc(t(x[1]))}</option>`).join('')}</select>`,req);
const sec=(n,body)=>`<section class="pst" data-step="${n}"${n===1?'':' hidden'}><div class="card pad pcard">${body}</div></section>`;
const cnt=(id,label,n)=>`<div class="cnt"><span>${t(label)}</span><div class="cstep"><button type="button" data-act="pstep" data-d="-1" data-id="${id}" aria-label="-">−</button><input id="${id}" type="number" inputmode="numeric" min="0" max="20" value="${+n||0}"><button type="button" data-act="pstep" data-d="1" data-id="${id}" aria-label="+">+</button></div></div>`;
const pHas=id=>{const e=document.getElementById(id);if(e)return e.type==='checkbox'?e.checked:e.value.trim()!=='';return !!document.querySelector(`#${W.form} input[name="${id}"]:checked`)};
const pFirstBad=n=>(W.reqs[n-1]||[]).find(([id])=>!pHas(id));
const wizHead=()=>`<div class="pwiz"><div class="pbar"><i id="pbi" style="width:${100/W.steps.length}%"></i></div><div class="pinfo"><span id="pno">${t('Step')} 1 / ${W.steps.length}</span><b id="pwname">${t(W.steps[0])}</b></div></div>`;
const wizNav=()=>`<div class="pnav"><button type="button" class="btn ghost" id="pbk" data-act="pprev" hidden>${t('Back')}</button><button type="button" class="btn navy" id="pnx" data-act="pnext">${t('Next')}</button><button class="btn navy" id="psub" hidden>${t('Save')}</button></div>`;
function pShow(n){const f=document.getElementById(W.form);if(!f)return;const N=W.steps.length;
 f.querySelectorAll('.pst').forEach(s=>{s.hidden=+s.dataset.step!==n});
 document.getElementById('pbi').style.width=(n/N*100)+'%';
 document.getElementById('pno').textContent=t('Step')+' '+n+' / '+N;
 document.getElementById('pwname').textContent=t(W.steps[n-1]);
 document.getElementById('pbk').hidden=n===1;
 document.getElementById('pnx').hidden=n===N;
 document.getElementById('psub').hidden=n!==N;
 if(n===2)setTimeout(()=>window.dispatchEvent(new Event('resize')),60); // lets the property map pin size itself once its step is visible
 window.scrollTo(0,0)}
const pChips=(name,opts,cur,multi)=>{const cs=multi?(cur||[]):null;return `<div class="pchips">${opts.map(([v,l])=>{const on=multi?cs.includes(v):String(cur??'')===String(v);return `<label class="pchip"><input type="${multi?'checkbox':'radio'}" name="${name}" value="${esc(v)}"${on?' checked':''}><span>${esc(t(l))}</span></label>`}).join('')}</div>`};
const pYB=b=>b==null?'':(b?'1':'0');
const ch=(name,label,opts,cur,req,multi)=>fl(label,pChips(name,opts,cur,multi),req);

/* ---- Post your property: 1) purpose 2) residential / commercial 3) type (icon tiles) ---- */
const PIC={house:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',flat:'<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2"/>',floor:'<path d="M3 9l9-5 9 5-9 5z"/><path d="M3 14l9 5 9-5"/>',villa:'<path d="M3 21V11l9-6 9 6v10"/><path d="M9 21v-5h6v5M3 11h18"/>',land:'<path d="M3 18c3-3 6-3 9 0s6 3 9 0"/><path d="M3 14c3-3 6-3 9 0s6 3 9 0"/>',penthouse:'<rect x="4" y="8" width="16" height="13" rx="1"/><path d="M4 8V4h16v4M8 12h2M14 12h2M8 16h8"/>',studio:'<rect x="6" y="3" width="12" height="18" rx="1"/><path d="M10 21v-4h4v4M9 7h6"/>',farm:'<path d="M3 20h18M5 20v-7l7-5 7 5v7"/><path d="M9 20v-4h6v4"/>',office:'<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M8 7h2M14 7h2M8 11h2M14 11h2M10 21v-3h4v3"/>',shop:'<path d="M4 9l1.5-5h13L20 9"/><path d="M4 9h16v12H4zM10 21v-5h4v5"/>',warehouse:'<path d="M3 21V10l9-6 9 6v11z"/><path d="M7 21v-6h10v6"/>',factory:'<path d="M3 21V9l5 3V9l5 3V6h4v15z"/><path d="M3 21h18"/>',bed:'<path d="M3 18V7M3 13h18v5M21 13v-2a3 3 0 0 0-3-3h-6v5"/><circle cx="7" cy="11" r="1.5"/>',key:'<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M15 8l2 2"/>',users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.5 3.2-5.5 6.5-5.5s5.9 2 6.5 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14c2.5 0 4 1.6 4.5 4"/>'};
const ico=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PIC[k]||PIC.house}</svg>`;
const PURP=[['sell','Sell your property','house'],['rent','Rent out your property','key'],['pg','List as PG accommodation','users']];
const PKIND=[['res','Residential','house'],['com','Commercial','office']];
const PRES=[['flat','Flat','flat'],['builder','Builder Floor','floor'],['house','Independent House','house'],['villa','Villa','villa'],['plot','Plot','land'],['penthouse','Penthouse','penthouse'],['studio','Studio Apartment','studio'],['farm','Farm House','farm']];
const PCOM=[['office','Office Space','office'],['shop','Shop','shop'],['showroom','Showroom','shop'],['comland','Commercial Land','land'],['indland','Industrial Land','land'],['itpark','Office in IT Park/SEZ','office'],['warehouse','Warehouse/Godown','warehouse'],['agriland','Agricultural Land','land'],['indbuild','Industrial Building','factory'],['indshed','Industrial Shed','warehouse']];
const PPG=[['pgsingle','Single room','bed'],['pgdouble','Double sharing','bed'],['pgtriple','Triple sharing','bed'],['pgfour','Four sharing','bed']];
const OLD_TYPE={house:'house',flat:'flat',floor:'builder',duplex:'house',villa:'villa',penthouse:'penthouse',rk:'studio',farm:'farm',other:'house'};
const COM_CATS=['office','shop','comm','godown'];
let PK=null;
const pkList=pk=>pk.purpose==='pg'?PPG:(pk.kind==='com'?PCOM:PRES);
function pkInit(l){const id=l.id||'new';if(PK&&PK.id===id&&PK.p===S.p)return PK;
 if(!l.id)return PK={id,p:S.p,purpose:'',kind:'',ptype:'',step:'purpose',more:false,done:false};
 const purpose=l.purpose||(l.cat==='pg'?'pg':'rent');
 const kind=purpose==='pg'?'res':(l.kind2||(COM_CATS.includes(l.cat)?'com':'res'));
 const known=[...PRES,...PCOM].some(x=>x[0]===l.ptype);
 const ptype=purpose==='pg'?(PPG.some(x=>x[0]===l.ptype)?l.ptype:'pgsingle'):(known?l.ptype:(OLD_TYPE[l.ptype]||(kind==='com'?'office':'flat')));
 return PK={id,p:S.p,purpose,kind,ptype,step:'type',more:false,done:true}}
function catFor(purpose,kind,ptype,bhk){
 if(purpose==='pg')return 'pg';
 if(kind==='com'){if(ptype==='office'||ptype==='itpark')return 'office';if(ptype==='shop'||ptype==='showroom')return 'shop';if(ptype==='warehouse'||ptype==='indshed')return 'godown';return 'comm'}
 if(ptype==='studio')return 'room';
 if(ptype==='flat'||ptype==='builder')return bhk>=3?'3bhk':bhk===2?'2bhk':'1bhk';
 return 'house'}
const pkLabel=pk=>{const p=PURP.find(x=>x[0]===pk.purpose);const ty=pkList(pk).find(x=>x[0]===pk.ptype);
 return [p?p[1]:'',pk.purpose==='pg'?'':(pk.kind==='com'?'Commercial':'Residential'),ty?ty[1]:''].filter(Boolean).join(' · ')};
const pkSummary=pk=>`<div class="pk-sum"><div><small>${t('Property type')}</small><b>${esc(pkLabel(pk))}</b></div><button type="button" class="btn ghost sm" data-act="ptchange">${t('Change')}</button></div>`;
function pkHtml(pk){
 const dots=['purpose','kind','type'].map(s=>`<i class="${pk.step===s||(pk.step==='kind'&&s==='purpose')?'on':''}"></i>`).join('');
 let body='';
 if(pk.step==='purpose')body=`<h2 class="pk-h">${t('What are you looking to do?')}</h2><div class="pk-list">${PURP.map(([v,l,ic])=>`<button type="button" class="pk-opt" data-act="pkpurp" data-v="${v}"><span class="pk-ic">${ico(ic)}</span><span class="pk-tx">${t(l)}</span><span class="pk-go">›</span></button>`).join('')}</div>`;
 else if(pk.step==='kind')body=`<h2 class="pk-h">${t('Residential or commercial?')}</h2><div class="pk-two">${PKIND.map(([v,l,ic])=>`<button type="button" class="pk-opt pk-col" data-act="pkkind" data-v="${v}"><span class="pk-ic">${ico(ic)}</span><span class="pk-tx">${t(l)}</span></button>`).join('')}</div>`;
 else{const list=pkList(pk);const shown=pk.more?list:list.slice(0,6);
  body=`<h2 class="pk-h">${t('Select property type')}</h2><div class="pk-grid">${shown.map(([v,l,ic])=>`<button type="button" class="pk-tile${pk.ptype===v?' on':''}" data-act="pktype" data-v="${v}">${ico(ic)}<span>${t(l)}</span></button>`).join('')}</div>${list.length>6?`<button type="button" class="pk-more" data-act="pkmore">${t(pk.more?'Show less':'Show all types')}</button>`:''}`}
 const back=pk.step==='purpose'?'':`<button type="button" class="btn ghost pk-back" data-act="pkback">${t('Back')}</button>`;
 const stepNo=pk.step==='purpose'?1:pk.step==='kind'?2:3;
 return topbar(t('Add Property'),{back:1})+`<main class="pk"><div class="pk-bar">${dots}</div><p class="pk-step muted">${t('Step')} ${stepNo} ${t('of')} 3</p>${body}${back}</main>`}
A.pkpurp=b=>{PK.purpose=b.dataset.v;PK.more=false;if(PK.purpose==='pg'){PK.kind='res';PK.step='type'}else PK.step='kind';render()};
A.pkkind=b=>{PK.kind=b.dataset.v;PK.more=false;PK.step='type';render()};
A.pktype=b=>{PK.ptype=b.dataset.v;PK.done=true;render()};
A.pkmore=()=>{PK.more=!PK.more;render()};
A.pkback=()=>{PK.step=(PK.step==='type'&&PK.purpose!=='pg')?'kind':'purpose';render()};
A.ptchange=()=>{PK.done=false;PK.more=false;PK.step=PK.purpose==='pg'?'purpose':'purpose';render()};
function reqsFor(pk){const r=PREQ.map(x=>x.slice());r[0]=r[0].filter(([id])=>id!=='acat'&&id!=='ptype');if(pk&&pk.purpose==='sell')r[2]=r[2].filter(([id])=>id!=='adep');return r}

/* ---- Add property: 4 steps (matches the design: Basic, Property details, Furnishing & pricing, Photos & submit) ---- */
const PSTEP=['Basic','Property details','Furnishing & pricing','Photos & submit'];
const PTYPE=[['house','Independent House'],['flat','Apartment/Flat'],['floor','Independent Floor'],['duplex','Duplex'],['villa','Villa'],['penthouse','Penthouse'],['rk','1RK/Studio'],['farm','Farm House'],['other','Other']];
const PBHK=[['1','1 BHK'],['2','2 BHK'],['3','3 BHK'],['4','4 BHK'],['0','Other']];
const PNUM=[['1','1'],['2','2'],['3','3'],['4','4']];
const PBALC=[['0','0'],['1','1'],['2','2'],['3','3']];
const PFLOOR=[['basement','Basement'],['ground','Ground'],...[1,2,3,4,5,6,7,8,9,10].map(n=>[String(n),String(n)]),['10+','10+']];
const PFACING=[['east','East'],['west','West'],['north','North'],['south','South'],['north-east','North-East'],['north-west','North-West'],['south-east','South-East'],['south-west','South-West']];
const PAGE=[['0-1','0-1 years'],['1-5','1-5 years'],['5-10','5-10 years'],['10+','10+ years']];
const PFLOORING=[['concrete','Concrete'],['marble','Marble'],['vitrified','Vitrified tiles'],['granite','Granite'],['wooden','Wooden'],['mosaic','Mosaic'],['other','Other']];
const PTENANT=[['family','Family'],['bachelor','Bachelors'],['company','Company'],['any','Any'],['girls','Girls only'],['boys','Boys only']];
const PYN=[['1','Yes'],['0','No']];
const PAGREE=[['lease','Company lease'],['any','Any']];
const PPARK=[['car','Car'],['bike','Bike'],['na','NA']];
const POWN=[['freehold','Freehold'],['leasehold','Leasehold'],['poa','Power of attorney'],['coop','Co-operative society']];
const PCHG=(withConsume)=>[['fixed','Fixed'],...(withConsume?[['consume','As per consumption']]:[]),['incl','Included in rent'],['na','Not available']];
const PLOCK=[['none','None'],['1','1 month'],['6','6 months'],['custom','Custom']];
const PNEAR=[['railway','Nearby railway station'],['metro','Nearby metro station'],['airport','Nearby airport'],['highway','Nearby highway'],['mall','Nearby mall'],['market','Nearby market'],['school','Nearby school'],['hospital','Nearby hospital']];
const PAMEN=[['power','Power backup'],['water','Water supply'],['balcony','Balcony'],['pool','Swimming pool'],['gym','Gym'],['lift','Lift'],['intercom','Intercom'],['garden','Garden / Park'],['sports','Sports'],['kids','Kids area'],['cctv','CCTV'],['gated','Gated community'],['club','Club house'],['hall','Community hall'],['water247','24/7 water supply'],['visitor','Visitor parking'],['vastu','Vastu friendly'],['security','Security']];
const FURN=[['fans','Fans'],['ac','AC'],['tv','TV'],['beds','Beds'],['wardrobe','Wardrobe'],['geyser','Geyser'],['curtains','Curtains'],['exhaust','Exhaust fan'],['dining','Dining table'],['washing','Washing machine'],['sofa','Sofa'],['microwave','Microwave'],['stove','Stove'],['fridge','Fridge'],['purifier','Water purifier'],['chimney','Chimney'],['modular','Modular kitchen']];
// Required fields per step: [id or radio/checkbox group name, label]
const PREQ6=[
 [['atitle','Title'],['acat','Property category'],['ptype','Property type'],['adist','District'],['acity','City']],
 [['aarea','Locality'],['acarpet','Carpet area'],['afloors','Total floors'],['aflat','Flat / House no.'],['aaddr','Full address']],
 [['afacing','Property facing'],['apref','Preferred tenant type']],
 [['afurn','Furnish type']],
 [['arent','Rent'],['adep','Security deposit']],
 [['adecl','Owner declaration']]];
// Required fields per displayed step (six sections merged into four)
const PREQ=[PREQ6[0],[...PREQ6[1],...PREQ6[2]],[...PREQ6[3],...PREQ6[4]],PREQ6[5]];
V.add=()=>{setW('fAdd',PSTEP,PREQ);const l=S.p.id?db().listings.find(x=>x.id===S.p.id):{};const pk=pkInit(l);if(!pk.done)return pkHtml(pk);setW('fAdd',PSTEP,reqsFor(pk));setTimeout(()=>pickerInit(+l.lat,+l.lng),60);
 const v=(k,d='')=>esc(l[k]??d);const dist=l.district||'Kolhapur';const city=l.city||(DISTRICTS[dist]||[])[0];
 const park=l.parkType??(l.parking?'car':'');
 const pet=l.pet??(l.amen||[]).includes('pet');
 const s1=`${verifyBadge()}${inp('atitle','Title',v('title'),{req:1,max:80,ph:'e.g. 2 BHK flat near station'})}${pkSummary(pk)}
  ${fl('District',selectHtml('adist',DISTRICT_NAMES,dist),1)}${fl('City',`<select id="acity">${(DISTRICTS[dist]||[]).map(c=>`<option ${city===c?'selected':''}>${esc(c)}</option>`).join('')}</select>`,1)}<div class="note">State: ${STATE}</div>`;
 const s2=`${inp('aproj','Apartment / project name',v('project'),{ph:'Optional'})}${inp('aarea','Locality',v('area'),{req:1,ph:'e.g. Rk Chowk'})}
  ${ch('bhk','BHK type',PBHK,l.bhk!=null?String(l.bhk):'',1)}${ch('bath','Bathrooms',PNUM,l.bath!=null?String(l.bath):'')}${ch('balc','Balconies',PBALC,l.balc!=null?String(l.balc):'')}
  ${inp('acarpet','Carpet area (sq ft)',v('carpet'),{req:1,mode:'numeric'})}${inp('abuilt','Built-up area (sq ft)',v('builtup'),{mode:'numeric'})}${inp('asuper','Super built-up area (sq ft)',v('superBuilt'),{mode:'numeric'})}
  ${inp('afloors','Total floors',v('floors'),{req:1,mode:'numeric'})}${sel('afloor','Property on floor',PFLOOR,l.floor,0)}${inp('aflat','Flat / House no.',v('flatNo'),{req:1})}
  ${fl('Full address',`<textarea id="aaddr">${v('address')}</textarea>`,1)}${ch('nearby','Location advantages',PNEAR,l.nearby||[],0,1)}
  ${fl('Pin on map (optional)',`<div id="pick" class="pick"></div><input type="hidden" id="alat" value="${v('lat')}"><input type="hidden" id="alng" value="${v('lng')}"><div class="muted">${t('Tap the map where the property is. This pin shows on the map and gives nearby places.')}</div>`)}`;
 const s3=`${fl('Property description',`<textarea id="adesc" maxlength="300">${v('desc')}</textarea><div class="muted">${t('Up to 300 characters')}</div>`)}
  ${ch('afacing','Property facing',PFACING,l.facing,1)}${ch('aage','Age of property',PAGE,l.age,0)}${sel('aflr','Flooring type',PFLOORING,l.flooring,0)}
  ${ch('apref','Preferred tenant type',PTENANT,l.pref,1)}${ch('pet','Pet friendly',PYN,pYB(pet))}${ch('servant','Servant room',PYN,pYB(l.servant))}${ch('store','Store room',PYN,pYB(l.store))}${ch('pooja','Pooja room',PYN,pYB(l.pooja))}${ch('study','Study room',PYN,pYB(l.study))}
  ${ch('agree','Preferred agreement type',PAGREE,l.agree||'any')}${ch('broker','Ok with broker contacting you?',PYN,pYB(l.broker))}
  ${ch('ptpark','Reserved parking',PPARK,park)}${cnt('pcov','Covered parking',l.parkCov)}${cnt('popen','Open parking',l.parkOpen)}${sel('aown','Ownership type',POWN,l.own,0)}`;
 const fu=l.furnItems||{};
 const s4=`${ch('afurn','Furnish type',[['furnished','Furnished'],['semi','Semi-furnished'],['unfurnished','Unfurnished']],l.furn,1)}
  ${fl('Furnishings',FURN.map(([k,lab])=>cnt('f_'+k,lab,fu[k])).join(''))}${ch('amen','Amenities',PAMEN,l.amen||[],0,1)}`;
 const s5=`${inp('arent',pk.purpose==='sell'?'Price (₹)':pk.purpose==='pg'?'Rent per bed per month (₹)':'Rent per month (₹)',v('rent'),{req:1,mode:'numeric'})}${ch('nego','Rent negotiable',PYN,pYB(l.negotiable))}${inp('aavail','Available from',v('availFrom'),{type:'date'})}
  ${pk.purpose==='sell'?'':fl('Security deposit (₹)',`<input id="adep" inputmode="numeric" value="${v('deposit')}"><div class="pchips"><button type="button" class="pchip" data-act="pdep" data-m="0"><span>${t('None')}</span></button><button type="button" class="pchip" data-act="pdep" data-m="1"><span>${t('1 month')}</span></button><button type="button" class="pchip" data-act="pdep" data-m="2"><span>${t('2 months')}</span></button></div>`,1)}
  ${ch('chg_maint','Maintenance charges',PCHG(false),l.chg?.maint)}${ch('chg_elec','Electricity charge',PCHG(true),l.chg?.elec)}${ch('chg_water','Water charges',PCHG(true),l.chg?.water)}${ch('chg_park','Parking charges',PCHG(false),l.chg?.park)}${ch('chg_dg','DG & UPS charges',PCHG(true),l.chg?.dg)}
  ${fl('Other charges',`<input id="ochgn" placeholder="${esc(t('Name (optional)'))}" value="${esc(l.otherChg?.name||'')}"><input id="ochga" inputmode="numeric" placeholder="${esc(t('Amount'))}" value="${l.otherChg?.amt||''}">`)}
  ${ch('lock','Lock-in period',PLOCK,l.lockin,0)}${inp('anotice','Notice period (months)',v('notice'),{mode:'numeric'})}`;
 const s6=`${inp('avideo','Video link (optional)',v('video'),{ph:'https://youtu.be/...'})}
  ${fl('Photos (up to 4)',`<input id="aphotos" type="file" accept="image/*" multiple>`+(l.photos&&l.photos.length?`<div class="muted">${l.photos.length} photo(s) saved. Choose new photos only if you want to replace them.</div>`:''))}
  <label class="chk"><input type="checkbox" id="adecl" ${l.declared?'checked':''}> मी या मालमत्तेचा मालक किंवा अधिकृत प्रतिनिधी आहे, आणि माहिती खरी आहे.</label>
  <div class="note">New and edited listings are reviewed by the GharDar team before they appear.</div>`;
 return topbar(l.id?t('Edit'):t('Add Property'),{back:1})+`<main><form id="fAdd" class="pform" data-id="${l.id||''}">${wizHead()}${sec(1,s1)}${sec(2,s2+s3)}${sec(3,s4+s5)}${sec(4,s6)}${wizNav()}</form></main>`};
A.pnext=()=>{const cur=document.querySelector(`#${W.form} .pst:not([hidden])`);if(!cur)return;const n=+cur.dataset.step;const b=pFirstBad(n);if(b){toast(t('Please fill')+': '+t(b[1]));document.getElementById(b[0])?.focus?.();return}const m=W.check&&W.check(n);if(m){toast(m);return}pShow(n+1)};
A.pprev=()=>{const cur=document.querySelector(`#${W.form} .pst:not([hidden])`);if(cur)pShow(+cur.dataset.step-1)};
A.pstep=b=>{const el=document.getElementById(b.dataset.id);if(el)el.value=Math.max(0,Math.min(20,(+el.value||0)+ +b.dataset.d))};
A.pdep=b=>{const r=+document.getElementById('arent').value||0;document.getElementById('adep').value=Math.round(r*+b.dataset.m)};
CH.adist=el=>{document.getElementById('acity').innerHTML=(DISTRICTS[el.value]||[]).map(c=>`<option>${esc(c)}</option>`).join('')};
function shrink(file){return new Promise(res=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');const k=Math.min(1,560/im.width);c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.5))};im.onerror=()=>res(null);im.src=r.result};r.onerror=()=>res(null);r.readAsDataURL(file)})}
F.fAdd=async form=>{setW('fAdd',PSTEP,reqsFor(PK));const id=form.dataset.id,own=S.user.id,g=i=>{const e=document.getElementById(i);return e?e.value.trim():''};const title=g('atitle'),area=g('aarea');const set=db().settings;
 for(let n=1;n<=PSTEP.length;n++){const b=pFirstBad(n);if(b){pShow(n);toast(t('Please fill')+': '+t(b[1]));document.getElementById(b[0])?.focus?.();return}}
 if(!id){const all=db().listings.filter(l=>l.ownerId===own);
  if(all.some(l=>l.title.toLowerCase()===title.toLowerCase()&&(l.area||'').toLowerCase()===area.toLowerCase())){toast('You already have a listing like this');return}
  if(set.maxFree>0&&all.length>=set.maxFree&&!brokerActive()){toast(PAYMENTS_ON?'Free limit reached. See Plans and payments.':'Free listing limit reached. Contact the GharDar team.');return}}
 const files=[...document.getElementById('aphotos').files].slice(0,4);const photos=(await Promise.all(files.map(shrink))).filter(Boolean);
 const radio=n=>(document.querySelector(`#fAdd input[name="${n}"]:checked`)||{}).value||'';
 const checks=n=>[...document.querySelectorAll(`#fAdd input[name="${n}"]:checked`)].map(x=>x.value);
 const yes=n=>radio(n)==='1';const num=i=>+g(i)||0;
 const park=radio('ptpark');const amen=checks('amen');if(yes('pet')&&!amen.includes('pet'))amen.push('pet');
 const furnItems={};FURN.forEach(([k])=>{furnItems[k]=+document.getElementById('f_'+k).value||0});
 const data={title,purpose:PK.purpose,kind2:PK.kind,cat:catFor(PK.purpose,PK.kind,PK.ptype,+radio('bhk')||0),ptype:PK.ptype,project:g('aproj'),rent:num('arent'),deposit:num('adep'),negotiable:yes('nego'),availFrom:g('aavail'),
  state:STATE,district:g('adist'),city:g('acity'),area,address:g('aaddr'),flatNo:g('aflat'),floor:g('afloor'),floors:num('afloors'),
  bhk:+radio('bhk')||0,bath:+radio('bath')||0,balc:+radio('balc')||0,carpet:num('acarpet'),builtup:num('abuilt'),superBuilt:num('asuper'),nearby:checks('nearby'),
  facing:radio('afacing'),age:radio('aage'),flooring:g('aflr'),pref:radio('apref'),pet:yes('pet'),servant:yes('servant'),store:yes('store'),pooja:yes('pooja'),study:yes('study'),
  agree:radio('agree'),broker:yes('broker'),parkType:park,parkCov:num('pcov'),parkOpen:num('popen'),parking:!!park&&park!=='na',own:g('aown'),
  furn:radio('afurn'),furnItems,amen,
  chg:{maint:radio('chg_maint'),elec:radio('chg_elec'),water:radio('chg_water'),park:radio('chg_park'),dg:radio('chg_dg')},
  otherChg:{name:g('ochgn'),amt:num('ochga')},lockin:radio('lock'),notice:num('anotice'),
  lat:parseFloat(g('alat'))||0,lng:parseFloat(g('alng'))||0,video:/^https:\/\//.test(g('avideo'))?g('avideo'):'',desc:g('adesc'),status:'pending',updated:now(),declared:true};
 if(id){const l=db().listings.find(x=>x.id===id);Object.assign(l,data);if(photos.length)l.photos=photos}
 else db().listings.unshift({id:'l'+uid(),ownerId:own,avail:true,featuredUntil:0,expiresAt:0,views:0,photos,created:now(),...data});
 DB.save();notify('admin','A listing is waiting for review: '+title);S.hist=[];go('submitted',{},false)};

const subBoxes=(cat,cur)=>pChips('ssub',(SUBS[cat]||[]).map(x=>[x[0],subName(cat,x[0])]),cur,true);
const DECL_CATS=['svc_eseva','svc_jobs','svc_tiffin','svc_sell'];
const UNITS=['per visit','per day','per hour','per event','per shifting','per month','fixed price','per trip','per seat'];
// Units depend on the service type: vegetables are sold per kg, milk per litre, gas per cylinder and so on.
const SUBU={veg:['per kg','per dozen','per bunch','per piece'],medical:['per piece','per strip','per bottle','per packet'],stationery:['per piece','per packet','per dozen','per set'],
 grocery:['per kg','per litre','per packet','per piece'],bakery:['per piece','per packet','per kg','per dozen','per box'],dairy:['per litre','per kg','per packet','per piece'],
 household:['per piece','per packet','per litre','per kg','per bottle'],milk:['per litre','per month'],newspaper:['per month','per copy'],water:['per jar','per month'],
 gas:['per cylinder','per delivery'],laundry:['per piece','per kg','per dozen'],cake:['per kg','per piece','per box'],other:['per piece','per kg','per litre','per packet','fixed price'],
 meals:['per plate','per piece','per month'],tiffin:['per tiffin','per day','per month'],breakfast:['per plate','per cup','per month'],office:['per tiffin','per month'],mess:['per tiffin','per month'],monthly:['per month']};
// Items sold under each Daily Needs service type, with a default unit for each item.
const ITEMS={
 veg:[['Tomato','per kg'],['Onion','per kg'],['Potato','per kg'],['Brinjal (Vangi)','per kg'],['Cabbage','per kg'],['Cauliflower','per kg'],['Lady finger (Bhendi)','per kg'],['Carrot','per kg'],['Capsicum','per kg'],['Green beans','per kg'],['Green chilli','per kg'],['Garlic','per kg'],['Ginger','per kg'],['Pumpkin','per kg'],['Bottle gourd','per piece'],['Coriander','per bunch'],['Methi','per bunch'],['Spinach (Palak)','per bunch'],['Banana','per dozen'],['Apple','per kg'],['Orange','per kg'],['Mosambi','per kg'],['Pomegranate','per kg'],['Grapes','per kg'],['Papaya','per piece'],['Watermelon','per piece'],['Chikoo','per kg'],['Guava','per kg']],
 grocery:[['Rice','per kg'],['Wheat flour (Atta)','per kg'],['Tur dal','per kg'],['Moong dal','per kg'],['Sugar','per kg'],['Salt','per packet'],['Tea powder','per packet'],['Coffee powder','per packet'],['Edible oil','per litre'],['Besan','per kg'],['Rava','per kg'],['Poha','per kg'],['Masala','per packet'],['Turmeric (Haldi)','per packet'],['Biscuits','per packet'],['Matchbox','per packet']],
 bakery:[['Bread','per piece'],['Pav','per packet'],['Bun','per packet'],['Cake','per kg'],['Puff','per piece'],['Khari','per packet'],['Cookies','per packet'],['Rusk','per packet'],['Shrewsbury','per packet'],['Birthday cake','per kg']],
 dairy:[['Milk (cow)','per litre'],['Milk (buffalo)','per litre'],['Curd','per kg'],['Paneer','per kg'],['Butter','per packet'],['Ghee','per kg'],['Cheese','per packet'],['Buttermilk','per litre'],['Lassi','per piece'],['Shrikhand','per kg']],
 household:[['Soap','per piece'],['Detergent powder','per kg'],['Dishwash liquid','per bottle'],['Toothpaste','per piece'],['Shampoo','per packet'],['Phenyl','per litre'],['Toilet cleaner','per bottle'],['Tissue roll','per packet'],['Brush','per piece']],
 medical:[['Paracetamol','per strip'],['Cough syrup','per bottle'],['Bandage','per piece'],['Cotton roll','per packet'],['Hand sanitizer','per bottle'],['ORS','per packet'],['Thermometer','per piece']],
 stationery:[['Notebook','per piece'],['Pen','per piece'],['Pencil','per piece'],['Eraser','per piece'],['Geometry box','per set'],['Ruled paper','per packet'],['A4 paper','per packet'],['File','per piece'],['Glue stick','per piece']],
 milk:[['Cow milk','per litre'],['Buffalo milk','per litre'],['Monthly milk subscription','per month']],
 water:[['20 litre water jar','per jar'],['Monthly jar subscription','per month']],
 gas:[['Domestic LPG refill','per cylinder'],['Commercial cylinder','per cylinder'],['Cylinder delivery','per delivery']],
 newspaper:[['Marathi daily','per month'],['English daily','per month'],['Weekly magazine','per copy']],
 laundry:[['Shirt','per piece'],['Pant','per piece'],['Saree','per piece'],['Kurta','per piece'],['Bedsheet','per piece'],['Blanket','per piece'],['Ironing only','per piece'],['Wash (per kg)','per kg']],
 meals:[['Veg thali (lunch / dinner)','per plate'],['Non-veg thali','per plate'],['Extra chapati','per piece'],['Extra rice','per plate'],['Extra dal / bhaji','per plate']],
 tiffin:[['Lunch tiffin','per tiffin'],['Dinner tiffin','per tiffin'],['Lunch + dinner tiffin','per day'],['Monthly lunch tiffin','per month'],['Monthly lunch + dinner tiffin','per month']],
 breakfast:[['Poha','per plate'],['Upma','per plate'],['Idli sambar','per plate'],['Misal pav','per plate'],['Sabudana khichdi','per plate'],['Tea','per cup']],
 office:[['Office lunch tiffin','per tiffin'],['Office tiffin (monthly)','per month']],
 mess:[['Mess lunch','per tiffin'],['Mess dinner','per tiffin'],['Monthly mess (lunch + dinner)','per month']],
 monthly:[['Veg monthly plan','per month'],['Non-veg monthly plan','per month'],['Lunch + dinner monthly plan','per month']]
};
const unitOpts=(sub,u)=>[...new Set([u,...(SUBU[sub]||UNITS)])].map(x=>`<option value="${esc(x)}" ${x===u?'selected':''}>${esc(t(x))}</option>`).join('');
const ITEM_CATS=['svc_daily','svc_tiffin'];
const itemsHtml=(l,pc)=>{const li=l.items||[];
 return ITEM_CATS.flatMap(c=>(SUBS[c]||[]).map(([sub])=>{const cat=ITEMS[sub]||[];const sel=c===pc&&(l.subs||[]).includes(sub);
  const rows=cat.map(([name,du],i)=>{const f=li.find(x=>x.sub===sub&&x.name===name);
   return `<div class="irow"><label class="pchip"><input type="checkbox" name="sitem" value="${sub}|${i}"${f?' checked':''}><span>${esc(t(name))}</span></label><input id="ip_${sub}_${i}" class="iprice" inputmode="numeric" placeholder="₹" value="${f?f.price:''}"><select id="iu_${sub}_${i}">${unitOpts(sub,f?f.unit:du)}</select></div>`}).join('');
  const cf=li.find(x=>x.sub===sub&&!cat.some(it=>it[0]===x.name));
  const custom=`<div class="irow"><input id="icn_${sub}" placeholder="${esc(t('Other item name'))}" maxlength="40" value="${esc(cf?cf.name:'')}"><input id="icp_${sub}" class="iprice" inputmode="numeric" placeholder="₹" value="${cf?cf.price:''}"><select id="icu_${sub}">${unitOpts(sub,cf?cf.unit:(SUBU[sub]||UNITS)[0])}</select></div>`;
  return `<div class="igrp" data-cat="${c}" data-sub="${sub}"${sel?'':' hidden'}><div class="pl">${esc(subName(c,sub))}</div>${rows}${custom}</div>`})).join('')};
// Reads the ticked items (only for selected service types) with their prices and units.
const svcItems=subs=>{const out=[];
 subs.forEach(sub=>{(ITEMS[sub]||[]).forEach((it,i)=>{const cb=document.querySelector(`input[name=sitem][value="${sub}|${i}"]`);
   if(cb&&cb.checked){const p=+document.getElementById(`ip_${sub}_${i}`).value||0;if(p>0)out.push({sub,name:it[0],price:p,unit:document.getElementById(`iu_${sub}_${i}`).value})}});
  const cn=(document.getElementById(`icn_${sub}`)?.value||'').trim(),cp=+(document.getElementById(`icp_${sub}`)?.value)||0;
  if(cn&&cp>0)out.push({sub,name:cn,price:cp,unit:document.getElementById(`icu_${sub}`).value})});
 return out};
const selSubs=()=>[...document.querySelectorAll('input[name=ssub]:checked')].map(x=>x.value);
const svcStepCheck=n=>{if(n!==2)return '';const cat=document.getElementById('scat')?.value;if(cat==='svc_biz')return '';
 if(ITEM_CATS.includes(cat))return svcItems(selSubs()).length?'':t('Tick at least one item and enter its price');
 return (+document.getElementById('sprice')?.value>0)?'':t('Enter the price')};
const subUnits=(cat,subs)=>{const list=subs&&subs.length?subs:(SUBS[cat]||[]).map(x=>x[0]);const out=[];list.forEach(s=>(SUBU[s]||UNITS).forEach(u=>{if(!out.includes(u))out.push(u)}));return out.length?out:UNITS};
const unitBox=(cat,subs,cur)=>{const us=subUnits(cat,subs);const c=us.includes(cur)?cur:us[0];return pChips('sunit',us.map(u=>[u,u]),c,false)};
const needsDetails=c=>c==='svc_travel'||DECL_CATS.includes(c)||c==='svc_sell'||c==='svc_biz';
document.addEventListener('change',e=>{if(e.target.name!=='ssub')return;const subs=selSubs();
 const scat=document.getElementById('scat')?.value;document.querySelectorAll('.igrp').forEach(g=>{g.hidden=!(g.dataset.cat===scat&&subs.includes(g.dataset.sub))});
 const box=document.getElementById('sunits');if(!box)return;const cat=document.getElementById('scat')?.value;
 const cur=(document.querySelector('input[name=sunit]:checked')||{}).value;box.innerHTML=unitBox(cat,subs,cur)});
const SSTEP=['Basic','Price & location','Details','Description & photos'];
const SREQ=[[['stitle','Service name'],['scat','Category'],['ssub','Service types']],[['sarea','Location / area']],[],[['sdesc','Description']]];
CH.scat=el=>{const c=el.value;document.getElementById('ssubs').innerHTML=subBoxes(c,[]);
 document.getElementById('tbox').style.display=c==='svc_travel'?'':'none';
 document.getElementById('dbox').style.display=DECL_CATS.includes(c)?'':'none';
 document.getElementById('sregw').style.display=(c==='svc_eseva'||c==='svc_tiffin')?'':'none';
 document.getElementById('sellbox').style.display=c==='svc_sell'?'':'none';
 document.getElementById('bizbox').style.display=c==='svc_biz'?'':'none';
 document.getElementById('nodet').style.display=needsDetails(c)?'none':'';
 document.getElementById('sunits').innerHTML=unitBox(c,[],'');document.getElementById('pricebox').style.display=(ITEM_CATS.includes(c)||c==='svc_biz')?'none':'';document.getElementById('itembox').style.display=ITEM_CATS.includes(c)?'':'none';document.getElementById('modebox').style.display=ITEM_CATS.includes(c)?'':'none';document.querySelectorAll('.igrp').forEach(g=>{g.hidden=true})};
const declBox=(l,pc)=>{const show=DECL_CATS.includes(pc),regShow=pc==='svc_eseva'||pc==='svc_tiffin';
 return `<div id="dbox" class="grid card pad" style="display:${show?'':'none'}"><b>${t('Declaration')}</b>
 <label id="sregw" style="display:${regShow?'':'none'}">${t('Registration or licence number (if any)')}<input id="sreg" value="${esc(l.regNo||'')}" placeholder="e.g. FSSAI or centre number"></label>
 <label class="chk"><input type="checkbox" id="sdecl" ${l.declared?'checked':''}>${t('I confirm the information is true and I am authorised to give this service.')}</label>
 <div class="note">${t('GharDar only lists your details. We do not give government services, ask for OTP or Aadhaar, or guarantee jobs or meals.')}</div></div>`};
const travelBox=(l,pc)=>{const v=k=>esc(l[k]??'');const on=k=>l[k]?'checked':'';
 return `<div id="tbox" class="grid card pad" style="display:${pc==='svc_travel'?'':'none'}"><b>${t('Travel details')}</b>
 <div class="two"><label>${t('From (city)')}<input id="tfrom" value="${v('tfrom')}" placeholder="e.g. Jaysingpur"></label><label>${t('To (city)')}<input id="tto" value="${v('tto')}" placeholder="e.g. Pune"></label></div>
 <div class="two"><label>${t('Seats')}<input id="tseats" type="number" min="1" max="60" value="${v('seats')}" placeholder="e.g. 4"></label><label>${t('Vehicle model')}<input id="tvehicle" value="${v('vehicle')}" placeholder="e.g. Innova, Ertiga"></label></div>
 <label>${t('Departure timings')}<input id="ttime" value="${v('timings')}" placeholder="e.g. 6 AM, 2 PM, 6 PM"></label>
 <div class="row"><label class="chk"><input type="checkbox" id="tac" ${on('ac')}>${t('AC')}</label><label class="chk"><input type="checkbox" id="tdriver" ${on('driver')}>${t('Driver included')}</label><label class="chk"><input type="checkbox" id="tret" ${on('ret')}>${t('Return trip also')}</label></div></div>`};
const sellBox=(l,pc)=>{const vv=(k,d='')=>esc(l[k]??d);
 return `<div id="sellbox" class="pcard" style="display:${pc==='svc_sell'?'':'none'}">
  ${ch('sbhk','BHK type',PBHK,l.bhk!=null&&l.bhk!==''?String(l.bhk):'')}${ch('sbath','Bathrooms',PNUM,l.bath!=null&&l.bath!==''?String(l.bath):'')}
  ${inp('scarpet','Carpet area (sq ft)',vv('carpet'),{mode:'numeric'})}${inp('sbuilt','Built-up area (sq ft)',vv('builtup'),{mode:'numeric'})}${inp('sfloors','Total floors',vv('floors'),{mode:'numeric'})}
  ${ch('sfacing','Property facing',PFACING,l.facing)}${ch('sage','Age of property',PAGE,l.age)}${sel('sown','Ownership type',POWN,l.own,0)}
  ${fl('Full address',`<textarea id="saddr">${vv('address')}</textarea>`)}</div>`};
// Business-type specific fields (gym batches and membership plans, restaurant cuisine, salon services, clinic doctor and so on)
const planRows=(sub,plans,units)=>Array.from({length:5},(_,i)=>{const p=plans[i]||{};return `<div class="irow"><input id="bxp_${sub}_${i}_n" placeholder="${esc(t('Name'))}" maxlength="40" value="${esc(p.name||'')}"><input id="bxp_${sub}_${i}_p" class="iprice" inputmode="numeric" placeholder="₹" value="${p.price||''}"><select id="bxp_${sub}_${i}_u">${units.map(u=>`<option value="${esc(u)}" ${(p.unit||units[0])===u?'selected':''}>${esc(t(u))}</option>`).join('')}</select></div>`}).join('');
const bizExtra=(l,pc)=>SUBS.svc_biz.map(([sub])=>{const bi=(l.bi||{})[sub]||{};
 const body=(BIZF[sub]||BIZF.other).map(([k,type,label,opt])=>{const nm=`bx_${sub}_${k}`;
   if(type==='text')return inp(nm,label,esc(bi[k]||''));
   if(type==='num')return inp(nm,label,esc(bi[k]||''),{mode:'numeric'});
   if(type==='yn')return ch(nm,label,PYN,pYB(bi[k]));
   if(type==='chips')return ch(nm,label,opt,bi[k]||[],0,1);
   if(type==='chip1')return ch(nm,label,opt,bi[k]||'',0,0);
   return fl(label,planRows(sub,bi.plans||[],opt))}).join('');
 return `<div class="igrp" data-cat="svc_biz" data-sub="${sub}"${pc==='svc_biz'&&(l.subs||[]).includes(sub)?'':' hidden'}><div class="pl">${esc(subName('svc_biz',sub))}</div>${body}</div>`}).join('');
const bizRead=subs=>{const out={};subs.forEach(sub=>{const o={};(BIZF[sub]||BIZF.other).forEach(([k,type])=>{const nm=`bx_${sub}_${k}`;
 if(type==='text'||type==='num'){const v=(document.getElementById(nm)?.value||'').trim();if(v)o[k]=type==='num'?(+v||0):v}
 else if(type==='yn'){const r=(document.querySelector(`input[name="${nm}"]:checked`)||{}).value;if(r!=null)o[k]=r==='1'}
 else if(type==='chips'){const c=[...document.querySelectorAll(`input[name="${nm}"]:checked`)].map(x=>x.value);if(c.length)o[k]=c}
 else if(type==='chip1'){const r=(document.querySelector(`input[name="${nm}"]:checked`)||{}).value;if(r)o[k]=r}
 else if(type==='rows'){const plans=[];for(let i=0;i<5;i++){const n=(document.getElementById(`bxp_${sub}_${i}_n`)?.value||'').trim();const p=+(document.getElementById(`bxp_${sub}_${i}_p`)?.value)||0;
   if(n&&p>0)plans.push({name:n,price:p,unit:document.getElementById(`bxp_${sub}_${i}_u`).value})}if(plans.length)o.plans=plans}
 });out[sub]=o});return out};
const bizBox=l=>{const v=k=>esc(l[k]||'');const wd=['','Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','None'];
 return `<div class="card pad grid" style="gap:8px"><b>${t('Business details (only for business ads)')}</b>
 <label>किती वर्षांपासून (सुरू वर्ष)<input id="ssince" inputmode="numeric" maxlength="4" value="${v('since')}" placeholder="उदा. 2015"></label>
 <label>${t('WhatsApp number')}<input id="swa" inputmode="numeric" maxlength="10" value="${v('whatsapp')}" placeholder="10 digits"></label>
 <div class="two"><label>${t('Opens at')}<input id="sopen" type="time" value="${v('hopen')}"></label><label>${t('Closes at')}<input id="sclose" type="time" value="${v('hclose')}"></label></div>
 <label>${t('Weekly off')}<select id="soff">${wd.map(x=>`<option value="${x}" ${(l.woff||'')===x?'selected':''}>${x?esc(x==='None'?t('No weekly off'):x):'—'}</option>`).join('')}</select></label>
 <label>${t('Business logo')} (${t('optional')})<input id="slogo" type="file" accept="image/*"></label>${l.logo?`<div class="muted">${t('Logo saved. Choose a new one only to replace it.')}</div>`:''}</div>`};
V.addsvc=()=>{setW('fSvc',SSTEP,SREQ,svcStepCheck);const l=S.p.id?db().listings.find(x=>x.id===S.p.id):{};const v=(k,d='')=>esc(l[k]??d);const dist=l.district||'Kolhapur';const city=l.city||(DISTRICTS[dist]||[])[0];
 const pc=l.cat||S.p.cat||SVC[0][0];
 const s1=`${verifyBadge()}${inp('stitle','Service name',v('title'),{req:1,max:80,ph:'e.g. Patil Plumbing Service'})}
  ${sel('scat','Service category',SVC.map(c=>[c[0],catName(c[0])]),pc,1)}
  ${fl('Service types',`<div id="ssubs">${subBoxes(pc,l.subs||[])}</div>`,1)}`;
 const s2=`<div id="pricebox" style="display:${(ITEM_CATS.includes(pc)||pc==='svc_biz')?'none':''}">${inp('sprice','Price (₹)',v('rent'),{mode:'numeric'})}
  ${fl('Per',`<div id="sunits">${unitBox(pc,l.subs||[],l.unit||(pc==='svc_travel'?'per seat':pc==='svc_sell'?'fixed price':''))}</div>`)}</div>
  <div id="itembox" style="display:${ITEM_CATS.includes(pc)?'':'none'}"><div class="note">${t('Tick the items you sell and enter the price for each. You can change the unit.')}</div>${itemsHtml(l,pc)}</div>
  <div id="modebox" style="display:${ITEM_CATS.includes(pc)?'':'none'}">${ch('smode',t('Service mode'),[['delivery','Home delivery'],['pickup','Pickup from shop'],['both','Delivery and pickup']],l.mode||'',0)}</div>
  <div class="note">State: ${STATE}</div>
  ${fl('District',selectHtml('sdist',DISTRICT_NAMES,dist))}
  ${fl('City',`<select id="scity">${(DISTRICTS[dist]||[]).map(c=>`<option ${city===c?'selected':''}>${esc(c)}</option>`).join('')}</select>`)}
  ${inp('sarea','Location / area',v('area'),{req:1,ph:'e.g. Station Road'})}`;
 const s3=`${declBox(l,pc)}${travelBox(l,pc)}${sellBox(l,pc)}<div id="bizbox" style="display:${pc==='svc_biz'?'':'none'}">${bizBox(l)}${bizExtra(l,pc)}</div><div id="nodet" class="muted" style="display:${needsDetails(pc)?'none':''}">${t('No extra details needed for this category. Tap Next.')}</div>`;
 const s4=`${fl('Description',`<textarea id="sdesc" placeholder="${esc(t('What work do you do? Experience, timings, areas you serve.'))}">${v('desc')}</textarea>`,1)}
  ${fl('Photos (up to 4)',`<input id="sphotos" type="file" accept="image/*" multiple>`+(l.photos&&l.photos.length?`<div class="muted">${l.photos.length} photo(s) saved. Choose new photos only if you want to replace them.</div>`:''))}
  <div class="note">New and edited services are reviewed by the GharDar team before they appear.</div>`;
 return topbar(l.id?t('Edit'):(pc==='svc_biz'?t('Post business ad'):t('Add Service')),{back:1})+`<main><form id="fSvc" class="pform" data-id="${l.id||''}">${wizHead()}${sec(1,s1)}${sec(2,s2)}${sec(3,s3)}${sec(4,s4)}${wizNav()}</form></main>`};
CH.sdist=el=>{document.getElementById('scity').innerHTML=(DISTRICTS[el.value]||[]).map(c=>`<option>${esc(c)}</option>`).join('')};
F.fSvc=async form=>{setW('fSvc',SSTEP,SREQ,svcStepCheck);const id=form.dataset.id,own=S.user.id,g=i=>{const e=document.getElementById(i);return e?e.value.trim():''};const radio=n=>(document.querySelector(`#fSvc input[name="${n}"]:checked`)||{}).value||'';
 const title=g('stitle'),area=g('sarea');const set=db().settings;
 for(let n=1;n<=SSTEP.length;n++){const b=pFirstBad(n);if(b){pShow(n);toast(t('Please fill')+': '+t(b[1]));document.getElementById(b[0])?.focus?.();return}}
 if(!id){const all=db().listings.filter(l=>l.ownerId===own);
  if(all.some(l=>l.title.toLowerCase()===title.toLowerCase()&&(l.area||'').toLowerCase()===area.toLowerCase())){toast('You already have a listing like this');return}
  if(set.maxFree>0&&all.length>=set.maxFree&&!brokerActive()){toast(PAYMENTS_ON?'Free limit reached. See Plans and payments.':'Free listing limit reached. Contact the GharDar team.');return}}
 const subs=[...document.querySelectorAll('input[name=ssub]:checked')].map(x=>x.value);
 const pe=svcStepCheck(2);if(pe){pShow(2);toast(pe);return}
 const cat=g('scat');const sell=cat==='svc_sell';
 const files=[...document.getElementById('sphotos').files].slice(0,4);const photos=(await Promise.all(files.map(shrink))).filter(Boolean);
 const data={kind:'service',title,cat,rent:+g('sprice'),deposit:0,unit:radio('sunit'),subs,state:STATE,district:g('sdist'),city:g('scity'),area,
  address:sell?g('saddr'):'',bhk:sell?(+radio('sbhk')||0):0,bath:sell?(+radio('sbath')||0):0,furn:'',pref:'any',parking:false,desc:g('sdesc'),status:'pending',updated:now()};
 if(cat==='svc_biz')Object.assign(data,{rent:0,unit:''});
 if(ITEM_CATS.includes(cat)){const its=svcItems(subs);const best=its.reduce((a,b)=>(!a||b.price<a.price)?b:a,null);Object.assign(data,{items:its,rent:best?best.price:0,unit:best?best.unit:''})}else data.items=[];
 data.mode=ITEM_CATS.includes(cat)?radio('smode'):'';
 if(cat==='svc_biz')data.bi=bizRead(subs);
 if(sell)Object.assign(data,{carpet:+g('scarpet')||0,builtup:+g('sbuilt')||0,floors:+g('sfloors')||0,facing:radio('sfacing'),age:radio('sage'),own:radio('sown')||g('sown')});
 const bz=cat==='svc_biz'?{whatsapp:g('swa').replace(/\D/g,'').slice(-10),hopen:g('sopen'),hclose:g('sclose'),woff:g('soff'),since:(+g('ssince').replace(/\D/g,'').slice(0,4))||0}:{};
 if(cat==='svc_biz'&&bz.whatsapp&&bz.whatsapp.length!==10){pShow(3);toast('WhatsApp number must be 10 digits');return}
 const lf=document.getElementById('slogo')?.files?.[0];if(cat==='svc_biz'&&lf)bz.logo=await shrink(lf);
 const tv=cat==='svc_travel'?{tfrom:g('tfrom'),tto:g('tto'),seats:+g('tseats')||0,vehicle:g('tvehicle'),timings:g('ttime'),ac:!!document.getElementById('tac')?.checked,driver:!!document.getElementById('tdriver')?.checked,ret:!!document.getElementById('tret')?.checked}:{};
 if(cat==='svc_travel'&&(!tv.tfrom||!tv.tto)){pShow(3);toast('Enter the from and to cities');return}
 const dk=DECL_CATS.includes(cat);if(dk&&!document.getElementById('sdecl')?.checked){pShow(3);toast(t('Tick the declaration box to continue'));return}
 const rx=(cat==='svc_eseva'||cat==='svc_tiffin')?{regNo:g('sreg')}:{};const dc=dk?{declared:true}:{};
 Object.assign(data,bz,tv,rx,dc);
 if(id){const l=db().listings.find(x=>x.id===id);Object.assign(l,data);if(photos.length)l.photos=photos}
 else db().listings.unshift({id:'l'+uid(),ownerId:own,avail:true,featuredUntil:0,expiresAt:0,views:0,photos,created:now(),...data});
 DB.save();notify('admin','A service is waiting for review: '+title);S.hist=[];go('submitted',{},false)};

V.oenq=()=>{markEnqSeen();const es=db().enquiries.filter(e=>e.ownerId===S.user.id).sort((a,b)=>b.date-a.date);
 return topbar(t('Enquiries'))+`<main>${es.length?`<div class="elist">${es.map(e=>{const l=db().listings.find(x=>x.id===e.listingId)||{title:e.listingTitle};const nm=e.customerName||'Customer';const unread=threadUnread(e.id);return `<div class="ecard"><div class="eh"><b class="et">${esc(l.title)}</b><span class="muted">${dt(e.date)}</span></div><div class="epp"><span class="oav sm">${esc(nm.trim().charAt(0).toUpperCase())}</span><div style="min-width:0"><b>${esc(nm)}</b>${e.customerMobile?`<div class="muted">+91 ${esc(e.customerMobile)}</div>`:''}</div></div><div class="em">${esc(e.msg)}</div><div class="erow"><button class="btn sm" data-act="chat" data-id="${e.id}">${t('Chat')}${unread?' ('+unread+')':''}</button>${e.customerMobile?`<a class="btn navy sm" href="tel:+91${esc(e.customerMobile)}">${t('Call')}</a><a class="btn ghost sm" target="_blank" rel="noopener" href="https://wa.me/91${esc(e.customerMobile)}">${t('WhatsApp')}</a>`:''}</div></div>`}).join('')}</div>`:`<div class="empty">${t('No enquiries yet')}</div>`}</main>`+nav()};

/* ===== Plans and payments: the owner pays by UPI and enters the reference; the Founder/Admin verifies it manually ===== */
V.plans=()=>{if(!PAYMENTS_ON)return V.dash();const set=db().settings;const plans=db().plans.filter(p=>p.active!==false).sort((a,b)=>a.price-b.price);const ls=mine().filter(l=>l.status==='approved');const pays=db().payments.filter(p=>p.ownerId===S.user.id).sort((a,b)=>b.createdAt-a.createdAt);
 const pre=S.p.listingId;
 return topbar(t('Plans and payments'),{back:1})+`<main>${plans.length?`<div class="note">${set.upi?`Pay by UPI to <b>${esc(set.upi)}</b>, then enter the UPI reference number below. `:'The payment details have not been added yet. Ask the GharDar team. '}${esc(set.payNote||'')} A payment counts only after the team verifies it.</div>
 <form id="fPay" class="grid"><label>Plan<select id="payplan">${plans.map(p=>`<option value="${p.id}">${esc(p.name)} · ${p.days} days · ${inr(p.price)}</option>`).join('')}</select></label>
 <label>Listing (for featured or renewal)<select id="paylist"><option value="">— none (broker plan) —</option>${ls.map(l=>`<option value="${l.id}" ${pre===l.id?'selected':''}>${esc(l.title)}</option>`).join('')}</select></label>
 <label>UPI reference number<input id="payref" required minlength="6" maxlength="40"></label><button class="btn full">Submit payment for verification</button></form>`:'<div class="note">No plans are available yet.</div>'}
 <h3>${t('Payment history')}</h3>${pays.map(p=>`<div class="card pad row sp"><div><b>${esc(p.planName)}</b><div class="muted">${esc(p.listingTitle||'')} · ${dt(p.createdAt)}</div></div><div style="text-align:right"><b>${inr(p.amount)}</b><div><span class="pill ${p.status==='verified'?'ok':p.status==='rejected'?'bad':'warn'}">${p.status==='verified'?'Verified':p.status==='rejected'?'Rejected':'Pending'}</span></div></div></div>`).join('')||'<div class="muted">No payments yet.</div>'}</main>`};
F.fPay=async()=>{const plan=db().plans.find(p=>p.id===document.getElementById('payplan').value);const lid=document.getElementById('paylist').value;const ref=document.getElementById('payref').value.trim();
 if(!plan)return;if(plan.kind!=='broker'&&!lid){toast('Choose a listing for this plan');return}
 const l=db().listings.find(x=>x.id===lid);const id=uid();
 const p={id,ownerId:S.user.id,ownerName:(me()||{}).name||'',planId:plan.id,planName:plan.name,kind:plan.kind,days:plan.days,amount:plan.price,listingId:lid||'',listingTitle:l?l.title:'',ref,status:'pending',createdAt:now()};
 try{DB.last['payments/'+id]=JSON.stringify(p);await setDoc(doc(fdb,'payments',id),p);db().payments.unshift(p);notify('admin','New payment to verify: '+plan.name+' '+inr(plan.price));toast('Submitted. The team will verify it.');S.p={};render()}catch(e){onErr(e)}};

/* rent receipt: owner writes a receipt for a tenant; it is shown on screen and sent by WhatsApp. GharDar does not take the money. */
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
 const txt=`${t('Rent receipt')} / भाडे पावती\n`+rows.map(r=>r[0]+': '+r[1]).join('\n')+'\n\nGharDar';
 document.getElementById('recOut').innerHTML=`<div class="card pad grid" id="rcpt" style="gap:8px"><b style="font-size:17px">${t('Rent receipt')}</b>${rows.map(r=>`<div class="row sp" style="border-bottom:1px dashed var(--line);padding-bottom:6px"><span class="muted">${esc(r[0])}</span><b>${esc(r[1])}</b></div>`).join('')}<div class="muted" style="font-size:12px">मालकाने दिलेली पावती. GharDar कोणतेही पैसे स्वीकारत नाही. · Issued by the landlord. GharDar does not collect rent.</div></div>
 <div class="two" style="margin-top:10px"><a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(txt)}">${t('Share on WhatsApp')}</a><button class="btn ghost" data-act="printrec">${t('Print or save PDF')}</button></div>`};
A.printrec=()=>window.print();

/* ===== Local offers: an approved business ad can have offers with a valid-until date ===== */
A.addoffer=b=>{const l=db().listings.find(x=>x.id===b.dataset.id);if(!l||l.ownerId!==S.user.id){toast('Not allowed');return}go('addoffer',{id:l.id})};
V.addoffer=()=>{const l=db().listings.find(x=>x.id===S.p.id)||{};return topbar(t('Add offer'),{back:1})+`<main><form id="fOffer" class="grid" data-id="${esc(l.id||'')}"><div class="note">${esc(l.title||'')}</div>
 <label>${t('Category')}<select id="ocat">${[['food','Food'],['medical','Medical'],['shop','Shops'],['other','Other']].map(([v,l])=>`<option value="${v}">${t(l)}</option>`).join('')}</select></label>
 <label>${t('Offer title')}<input id="otitle" required maxlength="80" placeholder="e.g. 10% off on first visit"></label>
 <label>${t('Discount (optional)')}<input id="odisc" maxlength="30" placeholder="e.g. 10% OFF"></label>
 <label>${t('Offer details (optional)')}<textarea id="odesc" maxlength="300"></textarea></label>
 <label>${t('Valid until')}<input id="oend" type="date" required></label>
 <div class="note">${t('Offers stop showing automatically after the valid date.')}</div><button class="btn full">${t('Save offer')}</button></form></main>`};
F.fOffer=async form=>{const lid=form.dataset.id;const l=db().listings.find(x=>x.id===lid);if(!l||l.ownerId!==S.user.id){toast('Not allowed');return}
 const g=i=>document.getElementById(i).value.trim();const title=g('otitle'),end=new Date(g('oend')+'T23:59:59').getTime();
 if(!title||!(end>now())){toast(t('Choose a future date'));return}
 const id='o'+uid();const o={id,listingId:lid,ownerId:S.user.id,title,cat:g('ocat')||'other',discount:g('odisc'),desc:g('odesc'),expiresAt:end,created:now()};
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

const todayD=()=>{const n=new Date();return n.getFullYear()+'-'+String(n.getMonth()+1).padStart(2,'0')+'-'+String(n.getDate()).padStart(2,'0')};
A.today=b=>{const l=db().listings.find(x=>x.id===b.dataset.id);if(!l)return;const d=todayD();l.todayOn=l.todayOn===d?'':d;DB.save();render()};
