// GharDar customer screens: home, search, favourites, enquiries, property details, reports.
import {talukaOf,KOLHAPUR_TALUKAS} from './maharashtra.js';
import {unread,liveOffers,verifyBadge,S,V,A,F,CH,t,esc,inr,dt,db,me,DB,go,render,topbar,nav,card,list,imgs,catName,CATS,visCats,DISTRICTS,DISTRICT_NAMES,STATE,isLive,isFeat,distOf,placeOf,statusPill,selectHtml,toast,uid,now,fdb,doc,setDoc,updateDoc,onErr,notify,resetF,isStaff,expAt,threadUnread,SVC,subName,isUser,AMEN,revsFor,saveRev,needMobile,isMr,userById,lic} from './core.js';
import './chat.js';
import {feedAuto,feedBtn,needIds,hydState,ADMC} from './core.js';
import {lostFor,lostSave,lostDel,shrinkImg} from './core.js';
const PTL={flat:'Flat',builder:'Builder Floor',house:'Independent House',villa:'Villa',plot:'Plot',penthouse:'Penthouse',studio:'Studio Apartment',farm:'Farm House',office:'Office',shop:'Shop',showroom:'Showroom',comland:'Commercial Land',indland:'Industrial Land',itpark:'Office in IT Park/SEZ',warehouse:'Warehouse/Godown',agriland:'Agricultural Land',indbuild:'Industrial Building',indshed:'Industrial Shed',pgsingle:'Single room (PG)',pgdouble:'Double sharing',pgtriple:'Triple sharing',pgfour:'Four sharing'};
import {increment} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import './services.js';
import './madat.js';
import {areaBox,mapInit} from './geo.js';

const allCities=()=>[...new Set(DISTRICT_NAMES.flatMap(d=>DISTRICTS[d]))].sort();


/* Search intents: words a person may type (English, Marathi, short forms) mapped to the service or property type they mean. */
const INTENTS=[
 {w:['plumber','plumbing','plumb','नळ','प्लंबर','प्लंबिंग','पाईप'],c:'svc_repair',s:'plumbing'},
 {w:['electrician','electric','electrical','wiring','इलेक्ट्रिशियन','वायरिंग','विजेचे'],c:'svc_repair',s:'electrician'},
 {w:['carpenter','carpentry','सुतार','सुतारकाम'],c:'svc_repair',s:'carpenter'},
 {w:['painter','painting','paint','रंगकाम','रंगारी'],c:'svc_repair',s:'painting'},
 {w:['ac','appliance','एसी'],c:'svc_repair',s:'appliance'},
 {w:['washing','वॉशिंग'],c:'svc_repair',s:'washing'},
 {w:['fridge','refrigerator','फ्रीज'],c:'svc_repair',s:'fridge'},
 {w:['ro','purifier','आरओ'],c:'svc_repair',s:'ro'},
 {w:['geyser','geezer','गिझर','गीझर','हीटर'],c:'svc_repair',s:'geyser'},
 {w:['chimney','चिमणी','चिमनी'],c:'svc_repair',s:'chimney'},
 {w:['microwave','मायक्रोवेव्ह','ओव्हन'],c:'svc_repair',s:'microwave'},
 {w:['tv','television','टीव्ही','एलईडी'],c:'svc_repair',s:'tv'},
 {w:['salon','beauty','makeup','mehndi','मेकअप','सलून','मेहंदी','ब्युटी','पार्लर'],c:'svc_beauty',s:'salon_home'},
 {w:['used','second hand','secondhand','जुनी','जुने','जुन्या','सेकंड हँड'],c:'svc_used'},
 {w:['school','शाळा'],c:'svc_edu',s:'school'},
 {w:['college','कॉलेज'],c:'svc_edu',s:'college'},
 {w:['coaching','mpsc','upsc','कोचिंग','स्पर्धा परीक्षा'],c:'svc_edu',s:'coaching'},
 {w:['tuition','tutor','शिकवणी','ट्यूशन'],c:'svc_edu',s:'tuition'},
 {w:['preschool','nursery','play school','नर्सरी','प्ले स्कूल'],c:'svc_edu',s:'preschool'},
 {w:['computer class','computer training','संगणक'],c:'svc_edu',s:'computer'},
 {w:['driving school','ड्रायव्हिंग स्कूल'],c:'svc_edu',s:'driving'},
 {w:['education','study','class','classes','शिक्षण','क्लास'],c:'svc_edu'},
 {w:['leakage','waterproofing','गळती','वॉटरप्रूफिंग'],c:'svc_repair',s:'leakage'},
 {w:['tiles','flooring','फरशी','टाइल्स'],c:'svc_repair',s:'tiles'},
 {w:['pest','कीड','झुरळ'],c:'svc_repair',s:'pest'},
 {w:['repair','repairs','mistri','मिस्त्री','दुरुस्ती'],c:'svc_repair'},
 {w:['cleaning','cleaner','clean','sweeping','साफसफाई','स्वच्छता','सफाई','maid','housekeeping','tank','टाकी'],c:'svc_clean'},
 {w:['wedding','marriage','lagna','लग्न','विवाह'],c:'svc_event',s:'wedding'},
 {w:['photographer','photography','photo','photoshoot','videography','video','फोटोग्राफी','फोटोग्राफर','फोटो','व्हिडिओ','व्हिडिओग्राफी'],c:'svc_event',s:'photo'},
 {w:['birthday','वाढदिवस','बर्थडे'],c:'svc_event',s:'birthday'},
 {w:['engagement','साखरपुडा'],c:'svc_event',s:'engagement'},
 {w:['mandap','मंडप','shamiana','शामियाना'],c:'svc_event',s:'mandap'},
 {w:['catering','caterer','केटरिंग'],c:'svc_event',s:'catering'},
 {w:['decoration','decorator','decor','सजावट'],c:'svc_event',s:'decoration'},
 {w:['dj','sound','डीजे','साउंड'],c:'svc_event',s:'sound'},
 {w:['hall','सभागृह','हॉल'],c:'svc_event',s:'hall'},
 {w:['event','events','party','इव्हेंट','कार्यक्रम','पार्टी'],c:'svc_event'},
 {w:['shifting','shift','movers','packers','packer','शिफ्टिंग'],c:'svc_shift'},
 {w:['tempo','truck','टेम्पो','ट्रक'],c:'svc_shift',s:'tempo'},
 {w:['furniture','sofa','bed','फर्निचर','सोफा','पलंग','गादी','कपाट'],c:'svc_furn'},
 {w:['cab','taxi','car','bus','van','travel','travels','vehicle','गाडी','बस','प्रवास','टॅक्सी'],c:'svc_travel'},
 {w:['job','jobs','work','worker','workers','hiring','vacancy','naukri','नोकरी','नोकऱ्या','कामगार','मजूर','काम'],c:'svc_jobs'},
 {w:['tiffin','dabba','meals','food','mess','जेवण','टिफिन','डबा','मेस','भोजन'],c:'svc_tiffin'},
 {w:['milk','grocery','vegetables','vegetable','medical','medicine','stationery','gas','cylinder','newspaper','दूध','किराणा','भाजीपाला','औषध','मेडिकल','गॅस','सिलेंडर','वर्तमानपत्र'],c:'svc_daily'},
 {w:['eseva','e-seva','certificate','ration','aadhaar','दाखला','रेशन','आधार','ई-सेवा'],c:'svc_eseva'},
 {w:['shop','shops','store','business','showroom','दुकान','दुकाने','व्यवसाय','शोरूम'],c:'svc_biz'},
 {w:['hotel','restaurant','हॉटेल','रेस्टॉरंट','लॉज'],c:'svc_biz',s:'restaurant',pg:1},
 {w:['pg','hostel','paying','पीजी','हॉस्टेल'],pg:1},
 {w:['plot','land','प्लॉट','जमीन','शेत'],c:'svc_sell',sale:1},
 {w:['sell','sale','buy','विक्री','विकणे','विकत'],c:'svc_sell',sale:1},
];
const tokOK=(tok,w)=>tok===w||(w.length>=4&&(tok.includes(w)||(tok.length>=4&&w.includes(tok))));
const tokensOf=q=>String(q||'').toLowerCase().trim().split(/\s+/).filter(Boolean);
const intentsOf=q=>{const tk=tokensOf(q);return tk.length?INTENTS.filter(i=>tk.some(x=>i.w.some(w=>tokOK(x,w)))):[]};
const propOK=(l,tk,its)=>{const hay=((l.title||'')+' '+(l.area||'')+' '+(l.city||'')+' '+(l.address||'')+' '+(l.desc||'')).toLowerCase();
 return (tk.length&&tk.every(x=>hay.includes(x)))||its.some(i=>(i.pg&&l.purpose==='pg')||(i.sale&&l.purpose==='sell'))};
const svcSearch=()=>{const f=S.f;const tk=tokensOf(f.q);const its=intentsOf(f.q);
 return db().listings.filter(l=>l.kind==='service'&&isLive(l)&&(!f.district||distOf(l)===f.district)&&(!f.cat||l.cat===f.cat)).filter(l=>{
  if(!tk.length)return true;
  const subs=l.subs||[];
  const hit=its.some(i=>l.cat===i.c&&(!i.s||!subs.length||subs.includes(i.s)));
  const hay=((l.title||'')+' '+(l.desc||'')+' '+catName(l.cat)+' '+subs.map(x=>subName(l.cat,x)).join(' ')).toLowerCase();
  return hit||tk.every(x=>hay.includes(x))}).sort((a,b)=>isFeat(b)-isFeat(a)||(b.created||0)-(a.created||0))};
const svcrow=l=>{const c=SVC.find(x=>x[0]===l.cat);const pic=imgs(l)[0];return `<article class="lrow" data-act="open" data-id="${l.id}" role="button" tabindex="0"><div class="lim">${pic?`<img src="${pic}" alt="" loading="lazy">`:`<span class="ph">${c?c[3]:'🛠️'}</span>`}</div><div class="lb2">${l.rent?`<div class="pr">${inr(l.rent)}<small> ${esc(t(l.unit||''))}</small></div>`:''}<div class="tt">${esc(l.title)}</div><div class="lc2">${esc(catName(l.cat))}</div><div class="lc2">📍 ${esc(placeOf(l))}</div></div></article>`};
const isVer=l=>!!db().users.find(u=>u.id===l.ownerId)?.verified;
const km=l=>{if(!S.geo||!l.lat||!l.lng)return 1e9;const R=6371,r=x=>x*Math.PI/180;const a=Math.sin(r(l.lat-S.geo.lat)/2)**2+Math.cos(r(S.geo.lat))*Math.cos(r(l.lat))*Math.sin(r(l.lng-S.geo.lng)/2)**2;return 2*R*Math.asin(Math.sqrt(a))};
function filtered(){const f=S.f;const tk=tokensOf(f.q),its=intentsOf(f.q),ar=f.area.toLowerCase();
 return db().listings.filter(isLive).filter(l=>l.kind!=='service'&&(f.deal==='sell'?l.purpose==='sell':f.deal==='pg'?l.purpose==='pg':f.deal==='rent'?(!l.purpose||l.purpose==='rent'):l.purpose!=='sell')).filter(l=>(!f.district||distOf(l)===f.district)&&(!f.city||l.city===f.city)&&(!f.taluka||(l.taluka||talukaOf(l.city))===f.taluka)&&(!ar||((l.area||'')+' '+(l.address||'')).toLowerCase().includes(ar))&&(!f.cat||l.cat===f.cat)
  &&(!f.min||l.rent>=+f.min)&&(!f.max||l.rent<=+f.max)&&(!f.dmax||l.deposit<=+f.dmax)&&(!f.bhk||l.bhk>=+f.bhk)&&(!f.furn||l.furn===f.furn)&&(!f.pref||l.pref===f.pref||l.pref==='any')&&(!f.park||l.parking)&&(f.avail!=='1'||l.avail)&&(!(f.amen&&f.amen.length)||f.amen.every(a=>(l.amen||[]).includes(a)))
  &&propOK(l,tk,its)).sort((a,b)=>(b.avail!==false)-(a.avail!==false)||isFeat(b)-isFeat(a)||(f.sort?0:isVer(b)-isVer(a))||(f.sort==='near'?km(a)-km(b):f.sort==='low'?(a.rent||0)-(b.rent||0):f.sort==='high'?(b.rent||0)-(a.rent||0):0)||(b.created||0)-(a.created||0))}
const rowcard=l=>`<article class="lrow" data-act="open" data-id="${l.id}" role="button" tabindex="0"><div class="lim"><img src="${imgs(l)[0]}" alt="" loading="lazy"><span class="tg">${l.avail===false&&l.purpose!=='sell'?t('Rented out'):l.purpose==='sell'?t('For sale'):l.purpose==='pg'?t('PG'):t('For rent')}</span></div><div class="lb2"><div class="pr">${inr(l.rent)}<small>${l.purpose==='sell'?'':'/'+t('mo')}</small></div><div class="tt">${esc(l.title)}</div><div class="lc2">📍 ${esc(placeOf(l))}${isVer(l)?' <span class="vtag">✔ '+t('Verified')+'</span>':''}</div><div class="lc2">${[l.bhk?l.bhk+' BHK':'',l.furn?esc(l.furn):''].filter(Boolean).join(' · ')}</div></div></article>`;
V.searchResults=()=>{const r=filtered();const sv=S.f.deal?[]:svcSearch();feedAuto('pub',r.length,12);const its=intentsOf(S.f.q);
 const hints=S.f.q.trim()?its.filter(i=>i.c).slice(0,2).map(i=>`<button class="chip" data-act="svc" data-v="${i.c}">${t('Services')}: ${esc(catName(i.c))}</button>`).join(''):'';
 const both=sv.length&&r.length;
 const svBlock=sv.length?`${both?`<h3>${t('Services')}</h3>`:''}<div class="rows">${sv.slice(0,20).map(svcrow).join('')}</div>`:'';
 const prBlock=r.length?`${both?`<h3>${t('Homes and rooms')}</h3>`:''}<div class="rows">${r.map(rowcard).join('')}</div>`:'';
 const none=!sv.length&&!r.length;
 return (hints?`<div class="chips" style="margin:6px 0">${hints}</div>`:'')+(none?`<div class="empty">${t('No results. Try another word, or post your request.')}</div><button class="btn full" data-act="postany">${t('Post Request')} →</button>`:svBlock+prBlock)+`<div class="feedbar">${feedBtn('pub')}</div>`};

const offerCard=o=>{const l=db().listings.find(x=>x.id===o.listingId)||{};const ow=userById(l.ownerId)||{};const mob=(ow.showPhone!==false&&ow.mobile)?String(ow.mobile).replace(/\D/g,'').slice(-10):'';const catL={food:'Food',medical:'Medical',shop:'Shops',other:'Other'}[o.cat]||'';return `<div class="ocw"><article class="ocard" data-act="open" data-id="${o.listingId}" role="button" tabindex="0"><div class="ob">${o.discount?esc(o.discount):'🎁'}</div><div class="oi"><div class="kind">${catL?esc(t(catL))+' · ':''}${esc(l.title||'')}</div><div class="ttl">${esc(o.title)}</div>${o.desc?`<div class="loc">${esc(o.desc)}</div>`:''}<div class="muted ov">${t('Valid till')}: ${dt(o.expiresAt)}</div></div></article>${(mob||l.lat)?`<div class="oacts">${mob?`<a class="btn ghost sm" href="tel:+91${mob}">${t('Call')}</a><a class="btn ghost sm" target="_blank" rel="noopener" href="https://wa.me/91${mob}">WhatsApp</a>`:''}${l.lat?`<a class="btn ghost sm" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${l.lat},${l.lng}">${t('Directions')}</a>`:''}</div>`:''}</div>`};
const svcAll=()=>db().listings.filter(isLive).filter(l=>l.kind==='service'&&(!S.f.district||distOf(l)===S.f.district)).sort((a,b)=>isFeat(b)-isFeat(a)||isVer(b)-isVer(a)||(b.created||0)-(a.created||0));
const svcOf=c=>svcAll().filter(l=>l.cat===c).slice(0,10);
const otherSvc=()=>svcAll().filter(l=>l.cat!=='svc_travel'&&l.cat!=='svc_biz'&&l.cat!=='svc_sell').slice(0,10);
const hsec=(title,ls,seeAll)=>ls.length?`<div class="row sp" style="margin:18px 0 8px"><h3 style="margin:0">${title}</h3>${seeAll}</div><div class="hslide">${ls.map(l=>`<div>${card(l)}</div>`).join('')}</div>`:'';
const bannerHtml=()=>{const b=db().settings.banner;return b&&b.on&&b.title?`<div class="fbanner"><b>${esc(b.title)}</b>${b.text?`<span>${esc(b.text)}</span>`:''}</div>`:''};
const hic=k=>`<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${{home:'<path d="M3 11l9-7 9 7M5 10v10h14V10M10 20v-5h4v5"/>',tool:'<path d="M14 6a4 4 0 0 0 5 5l-9 9a2.8 2.8 0 0 1-4-4l9-9"/>',bag:'<path d="M4 9h16l-2 11H6zM8 9l4-6 4 6"/>',truck:'<path d="M2 6h12v10H2zM14 10h4l3 3v3h-7"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',party:'<path d="M4 20l5-13 8 8zM14 4v2M19 9h2M17 6l2-2"/>',job:'<path d="M3 8h18v12H3zM8 8V4h8v4M3 13h18"/>',shop:'<path d="M4 4h16l1 5H3zM5 9v11h14V9M10 20v-6h4v6"/>',grid:'<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>',pin:'<path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',bell:'<path d="M6 17V11a6 6 0 0 1 12 0v6l2 2H4zM10 21h4"/>',find:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>'}[k]}</svg>`;
V.home=()=>{const ap=filtered();feedAuto('pub',ap.length,10);feedAuto('svc',svcAll().length,20);const mo=new Date().getMonth();
 const season=(mo>=5&&mo<=8)?{t:t('Monsoon: leaks, waterproofing and repairs'),c:'svc_repair',i:'🌧️'}:(mo>=9&&mo<=10)?{t:t('Diwali: home cleaning and painting'),c:'svc_repair',i:'🪔'}:(mo===11||mo<=1)?{t:t('Wedding season: mandap, catering and photography'),c:'svc_event',i:'💐'}:{t:t('Summer: AC and fridge service'),c:'svc_repair',i:'❄️'};
 const liveN=ADMC.live,verN=db().users.filter(u=>u.verified).length;
 const live=db().listings.filter(isLive);
 const lead=ap[0]||live[0];
 const svcTiles=[`<button class="jd-cat" data-act="go" data-r="search"><span class="jd-ic">${lic('home')}</span><span>${t('Home Rent')}</span></button>`].concat(SVC.map(c=>`<button class="jd-cat" data-act="svc" data-v="${c[0]}"><span class="jd-ic">${lic(c[0])}</span><span>${esc(catName(c[0]))}</span></button>`)).join('');
 const featL=(ap.length?ap:live).filter(l=>l.kind!=='service').slice(0,6);
const featHtml=featL.length?`<section class="feat"><div class="feat-h"><b>${t('Featured homes')}</b><button class="link" data-act="go" data-r="search">${t('See all')}</button></div><div class="feat-row">${featL.map(l=>`<button class="feat-card" data-act="open" data-id="${l.id}">${imgs(l)[0]?`<img src="${imgs(l)[0]}" alt="">`:'<span class="feat-im"></span>'}<span class="feat-tx"><b>${l.rent?inr(l.rent)+'<small> '+t('/ month')+'</small>':esc(t('Price on request'))}</b><span class="muted">${esc(l.title||'')}</span></span></button>`).join('')}</div></section>`:'';
const cats=[['go','search','home',t('Property')],['svc','svc_repair','tool',t('Home services')],['svc','svc_daily','bag',t('Daily Needs')],['svc','svc_travel','truck',t('Transport')],['svc','svc_event','party',t('Events')],['svc','svc_jobs','job',t('Jobs')],['ftype','biz','shop',t('Local Business')],['go','allsvc','grid',t('View All')]];
 const catHtml=cats.map(([a,v,i,l])=>`<button class="hm-cat" data-act="${a}" ${a==='go'?'data-r':'data-v'}="${v}"><span class="hm-ic">${hic(i)}</span><span>${esc(l)}</span></button>`).join('');
return `<main class="jd-home hm">
  <header class="hm-head"><div><div class="hm-brand">${t('GharDar')}</div><label class="hm-loc">${hic('pin')}${selectHtml('hdist',DISTRICT_NAMES,S.f.district,t('Kolhapur district'))}</label></div>
  <div class="hm-actions">${S.user?`<button class="hm-round" data-act="go" data-r="notifs" aria-label="Notifications">${hic('bell')}${unread()?'<i></i>':''}</button>`:''}<button class="hm-round" data-act="lang">${isMr()?'EN':'म'}</button></div></header>
  <div class="hm-search">${hic('find')}<input id="hq" placeholder="${t('Search services, homes, jobs...')}" value="${esc(S.f.q)}">${hasVoice?'<button class="jd-mic" data-act="voice" aria-label="Voice search">🎤</button>':''}<button class="hm-go" data-act="hsearch">${t('Search')}</button></div>
  ${window.__ip?`<button class="btn navy full" data-act="install">${t('Install GharDar on this phone')}</button>`:''}
  <section class="hm-hero"><h1>${t('Everything You Need, All in One Place.')}</h1><p>${t('Rent, buy or hire local services')}</p><div><button class="hm-cta" data-act="go" data-r="search">${t('Explore Now')}</button><button class="hm-cta2" data-act="postbiz">${t('List a property')}</button></div></section>
  ${savedBlock()}
  <div class="jd-h"><span>${t('Explore Categories')}</span></div><div class="hm-cats">${catHtml}</div>
  <div class="hm-deals">${[['rent',t('Rent')],['sell',isMr()?'खरेदी':'Buy'],['pg',t('PG and hostel')]].map(([v,l])=>`<button type="button" data-act="dealtab" data-v="${v}">${l}</button>`).join('')}${[1,2,3].map(n=>`<button type="button" data-act="hbhk" data-v="${n}">${n}+ BHK</button>`).join('')}</div>
  ${featHtml}
  <button class="jd-post" data-act="postbiz"><span><b>${t('List your business free')}</b><small>${t('Reach local customers in Kolhapur district')}</small></span><span class="jd-btn">${t('Start now')}</span></button>
  ${bannerHtml()}
  <button class="season" data-act="svc" data-v="${season.c}"><span>${season.i}</span><b>${esc(season.t)}</b><span>›</span></button>
  ${homeExtras()}<div class="jd-h"><span>${t('Home services')}</span><button class="jd-link" data-act="go" data-r="allsvc">${t('See all')}</button></div>
  <div class="jd-svc">${svcTiles}</div>
  <div class="need"><div><b>${t('Need Any Service?')}</b><p>${t('Get it done easily!')}</p><button class="btn" data-act="postany">${t('Post Request')} →</button></div><span class="need-ic">🧑‍🔧</span></div>
  <div class="chips" style="margin:12px 0 6px"><button data-act="go" data-r="calc">🧮 ${t('How much rent can I afford?')}</button><button data-act="go" data-r="map">📍 ${t('View on map')}</button><button data-act="go" data-r="lost">🔎 ${t('Lost and found')}</button><button data-act="guide">🗺️ ${t('City guide')}</button></div>
  <div class="chips">${visCats().map(c=>`<button data-act="hcat" data-v="${c[0]}">${esc(catName(c[0]))}</button>`).join('')}</div>
  <div class="trust"><span>✔ ${verN} ${t('Verified')}</span>${liveN?`<span>${liveN} ${t('Live')}</span>`:''}</div>
  ${liveOffers().length?`<h3>${t('Local offers')}</h3><div class="grid">${liveOffers().slice(0,6).map(offerCard).join('')}</div>`:''}${hsec(t('Property for Sale'),db().listings.filter(l=>isLive(l)&&l.purpose==='sell').slice(0,10),'')}${hsec(t('Home Rent'),ap.slice(0,10),`<button class="btn ghost sm" data-act="go" data-r="search">${t('See all')}</button>`)}${hsec('🚐 '+t('Travel and Vehicles'),svcOf('svc_travel'),`<button class="btn ghost sm" data-act="svc" data-v="svc_travel">${t('See all')}</button>`)}${hsec('🏡 '+t('Property for Sale'),svcOf('svc_sell'),`<button class="btn ghost sm" data-act="svc" data-v="svc_sell">${t('See all')}</button>`)}${hsec('🏪 '+t('Shop and Business Ads'),svcOf('svc_biz'),`<button class="btn ghost sm" data-act="svc" data-v="svc_biz">${t('See all')}</button>`)}${hsec(t('Other services'),otherSvc(),'')}</main>`+nav()};
V.search=()=>{const f=S.f;const cities=f.district?DISTRICTS[f.district]:allCities();
 return topbar(t('Search'))+`<main><input id="sq" class="asq" type="search" value="${esc(f.q||'')}" placeholder="${t('Search services, homes, jobs...')}" aria-label="${t('Search services, homes, jobs...')}" autocomplete="off"><div class="rhead"><h2>${esc(f.city||f.district||t('Kolhapur district'))}</h2><span class="muted">${t('Rent and PG')}</span></div><div class="chips rchips"><button type="button" data-act="openfilt">${t('Price')} ▾</button><button type="button" data-act="openfilt">${t('BHK')} ▾</button><button type="button" data-act="openfilt">${t('Type')} ▾</button></div><div class="grid">
 <div class="dtabs" role="tablist" aria-label="${t('Deal type')}">${[['','Rent & PG'],['rent','Rent'],['pg','PG'],['sell','Sale']].map(([v,l])=>`<button type="button" role="tab" class="${(f.deal||'')===v?'on':''}" data-act="dealtab" data-v="${v}">${t(l)}</button>`).join('')}</div>
 <label hidden>${t('Deal type')}${selectHtml('fdeal',[['rent','For rent (homes)'],['pg','PG / hostel'],['sell','For sale']],f.deal,t('Rent and PG'))}</label>
 <details class="fdet"><summary>${t('Filters')}</summary><div class="two"><label>${t('District')}${selectHtml('fdist',DISTRICT_NAMES,f.district,t('All'))}</label><label>${t('City')}${selectHtml('fcity',cities,f.city,t('All'))}</label></div>
 ${f.district==='Kolhapur'?`<label>${t('Taluka')}${selectHtml('ftal',KOLHAPUR_TALUKAS.map(x=>[x,x]),f.taluka,t('All'))}</label>`:''}
 <label>${t('Location / area')}<input id="farea" value="${esc(f.area)}" placeholder="e.g. Station Road"></label>
 <label>${t('Property type')}${selectHtml('fcat',visCats().map(c=>[c[0],catName(c[0])]),f.cat,t('All'))}</label>
 <div class="two"><label>${t('Min rent')}<input id="fmin" inputmode="numeric" value="${esc(f.min)}"></label><label>${t('Max rent')}<input id="fmax" inputmode="numeric" value="${esc(f.max)}"></label></div>
 <div class="two"><label>${t('Max deposit')}<input id="fdmax" inputmode="numeric" value="${esc(f.dmax)}"></label><label>BHK${selectHtml('fbhk',[[1,'1+'],[2,'2+'],[3,'3+']],f.bhk,t('All'))}</label></div>
 <div class="two"><label>${t('Furnishing')}${selectHtml('ffurn',[['furnished','Furnished'],['semi','Semi'],['unfurnished','Unfurnished']],f.furn,t('All'))}</label><label>${t('Preference')}${selectHtml('fpref',[['family','Family'],['bachelor','Bachelor'],['girls','Girls only'],['boys','Boys only']],f.pref,t('All'))}</label></div>
 <div class="two"><label>${t('Parking')}${selectHtml('fpark',[['1','Yes']],f.park,t('All'))}</label><label>Availability${selectHtml('favail',[['1','Available only']],f.avail,'Show all')}</label></div>
 <label>${t('Sort by')}${selectHtml('fsort',[['near',t('Nearest first')],['low',t('Rent: low to high')],['high',t('Rent: high to low')]],f.sort||'',t('Newest first'))}</label>
 <button class="btn ghost sm" data-act="resetf">Clear filters</button></div></details><div class="chips" style="margin:6px 0">${AMEN.map(a=>`<button class="${(S.f.amen||[]).includes(a[0])?'on':''}" data-act="amen" data-v="${a[0]}">${t(a[1])}</button>`).join('')}</div><div id="res">${V.searchResults()}</div></main>`+nav()};
V.favs=()=>{const u=me();if(!u)return V.welcome();needIds(u.saved||[]);const ft=['enq','req','mine'].includes(S.p.ft)?S.p.ft:'saved';const tabs=`<div class="dseg fv" role="tablist">${[['saved','Saved'],['enq','Enquiries'],['req','Requests'],['mine','My listings']].map(([k,lb])=>`<button type="button" class="${ft===k?'on':''}" data-act="favTab" data-v="${k}">${t(lb)}</button>`).join('')}</div>`;if(ft==='enq')return V.enquiries().replace('<main>','<main>'+tabs);if(ft==='req')return V.myreq().replace('<main>','<main>'+tabs);if(ft==='mine')return V.listings().replace('<main>','<main>'+tabs);const all=db().listings.filter(l=>(u.saved||[]).includes(l.id)&&isLive(l));const homes=all.filter(l=>l.kind!=='service'),provs=all.filter(l=>l.kind==='service');return topbar(t('Saved & Activity'))+`<main>${tabs}${S.cmp.length>=2?`<button class="btn navy full" data-act="cmpview">${t('Compare')} (${S.cmp.length})</button>`:''}${homes.length?list(homes):`<div class="empty">${t('No saved homes yet')}</div>`}<h3 class="fsec">${t('Saved providers')}</h3>${provs.length?list(provs):`<div class="note">${t('No providers saved yet. Save a plumber or painter you like and they will appear here.')}</div><button class="btn full" data-act="go" data-r="allsvc">${t('Browse services')} →</button>`}</main>`+nav()};
A.favTab=b=>{S.p={...S.p,ft:b.dataset.v};render()};
V.enquiries=()=>{const es=db().enquiries.filter(e=>e.customerId===S.user.id).sort((a,b)=>b.date-a.date);needIds(es.map(e=>e.listingId));
 return topbar(t('Enquiries'))+`<main>${es.length?`<div class="elist">${es.map(e=>{const l=db().listings.find(x=>x.id===e.listingId);const unread=threadUnread(e.id);return `<div class="ecard" ${l?`data-act="open" data-id="${l.id}" role="button" tabindex="0"`:''}><div class="eh"><b class="et">${esc(l?l.title:(e.listingTitle||'Listing'))}</b><span class="muted">${dt(e.date)}</span></div><div class="em">${esc(e.msg)}</div><div class="erow"><button class="btn sm" data-act="chat" data-id="${e.id}">${t('Chat')}${unread?' ('+unread+')':''}</button></div></div>`}).join('')}</div>`:`<div class="empty">${t('No enquiries yet')}</div>`}</main>`+nav()};

/* Local rent insight: average rent of live listings of the same type in the same city. Shown only when there are at least 5 of them. */
function areaInsight(l){if(!(l.rent>0))return '';
 const peers=db().listings.filter(x=>isLive(x)&&x.kind!=='service'&&x.id!==l.id&&x.city===l.city&&x.cat===l.cat&&(x.rent||0)>0);
 if(peers.length<5)return '';
 const avg=Math.round(peers.reduce((a,x)=>a+x.rent,0)/peers.length);
 const diff=Math.round((l.rent-avg)/avg*100);
 const note=Math.abs(diff)<=5?'सरासरीइतकंच':diff<0?`सरासरीपेक्षा ${-diff}% कमी`:`सरासरीपेक्षा ${diff}% जास्त`;
 return `<div class="card pad grid" style="gap:4px"><b>${esc(l.city)} मधील भाडं</b><div>सरासरी <b>${inr(avg)}</b> / महिना · ${esc(note)}</div><div class="muted">${peers.length} live listings वरून काढलेली माहिती. ही फक्त माहितीसाठी आहे.</div></div>`}
const capw=s=>s?String(s).charAt(0).toUpperCase()+String(s).slice(1).replace(/-/g,' '):'';
const factsBox=l=>{const r=[];const add=(k,v)=>{if(v!==undefined&&v!==null&&v!=='')r.push(`<div><span>${t(k)}</span>${esc(String(v))}</div>`)};
 const yn=b=>b==null?null:(b?t('Yes'):t('No'));
 add('Property type',l.ptype?(PTL[l.ptype]||capw(l.ptype)):null);add('Carpet area',l.carpet?l.carpet+' sq ft':null);add('Built-up area',l.builtup?l.builtup+' sq ft':null);add('Super built-up',l.superBuilt?l.superBuilt+' sq ft':null);
 add('Floor',l.floors?(l.floor?capw(l.floor)+' / ':'')+l.floors:null);add('Facing',l.facing?capw(l.facing):null);add('Age of property',l.age?l.age+' '+t('years'):null);add('Flooring',l.flooring?capw(l.flooring):null);
 add('Available from',l.availFrom||null);add('Ownership',l.own?capw(l.own):null);add('Negotiable',yn(l.negotiable));add('Pet friendly',yn(l.pet));add('Lock-in',l.lockin?capw(l.lockin):null);add('Notice period',l.notice?l.notice+' '+t('months'):null);
 return r.length?`<div class="kv">${r.join('')}</div>`+(l.nearby&&l.nearby.length?`<div class="muted">${esc(l.nearby.map(capw).join(' · '))}</div>`:''):''};
const ago=ms=>{if(!ms)return '-';const d=Math.round((new Date().setHours(0,0,0,0)-new Date(ms).setHours(0,0,0,0))/864e5);return d<=0?t('Today'):d===1?t('Yesterday'):d<30?d+' '+t('days ago'):dt(ms)};
V.detail=()=>{const l=db().listings.find(x=>x.id===S.p.id);if(!l){const hs=hydState(S.p.id);if(!hs)needIds([S.p.id]);return topbar('',{back:1})+(hs==='done'?'<main class="empty">Not found</main>':'<main class="empty"><span class="spin"></span> लोड होत आहे…</main>')}if(l.kind==='service')return V.sdetail(l);setTimeout(()=>mapInit(l),60);const o=db().users.find(u=>u.id===l.ownerId)||{};const u=me();
 const canCall=o.showPhone!==false&&o.mobile&&u;const fav=u?.saved?.includes(l.id);const mine=u&&u.id===l.ownerId;
 return topbar(l.title,{back:1})+`<main><div class="gwrap"><button type="button" class="gback" data-act="back">← ${t('Back')}</button><div class="gal">${imgs(l).map((s,i)=>`<img src="${s}" alt="" data-act="zoom" data-i="${i}">`).join('')}</div>${imgs(l).length>1?`<span class="gcount">1 / ${imgs(l).length}</span>`:''}</div>
 <div class="row sp"><span class="price" style="font-size:24px">${inr(l.rent)}${l.purpose==='sell'?'':`<span class="muted"> /${t('mo')}</span>`}</span>${isUser()?`<button class="btn ghost sm" data-act="fav" data-id="${l.id}">${fav?'♥ Saved':'♡ Save'}</button>`:''}<button class="btn ghost sm" data-act="share" data-id="${l.id}">${t('Share on WhatsApp')}</button></div>
 <h2 class="dtitle">${esc(l.title)}</h2>
 <div class="row"><span class="pill">${esc(catName(l.cat))}</span>${isFeat(l)?`<span class="pill or">${t('Featured')}</span>`:''}${statusPill(l)}<span class="pill ${l.avail?'ok':'bad'}">${l.avail?t('Available'):t('Rented out')}</span></div>
 <div class="muted">${esc(placeOf(l))}${l.address?' · '+esc(l.address):''}</div>
 <div class="muted">${t('Last updated')}: ${ago(l.updated||l.created)}</div>
 <h3 class="fsec">${t('Neighbourhood')}</h3>
 <div id="dmap" class="dmap" ${l.lat&&l.lng?'':'hidden'}></div>${areaBox(l)}
 <div class="row">${l.video&&/^https:\/\//.test(l.video)?`<a class="btn sm" target="_blank" rel="noopener" href="${esc(l.video)}">▶ ${t('Watch video')}</a>`:''}<button class="btn ghost sm" data-act="cmp" data-id="${l.id}">${S.cmp.includes(l.id)?'✓ ':''}${t('Compare')}</button></div>
 <div class="row"><a class="btn ghost sm" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([l.address,l.area,l.city,distOf(l),STATE].filter(Boolean).join(', '))}">📍 ${t('Map')}</a><button class="btn ghost sm" data-act="share" data-id="${l.id}">${t('Share')}</button></div>
 <div class="specs"><div><b>${esc(String(l.bhk||'-'))}</b>${t('BHK')}</div><div><b>${inr(l.deposit)}</b>${t('Deposit')}</div><div><b>${esc(l.furn||'-')}</b>${t('Furnishing')}</div></div>
 <div class="kv"><div><span>${t('Bathrooms')}</span>${l.bath??'-'}</div><div><span>${t('Preference')}</span>${esc(l.pref||'-')}</div><div><span>${t('Parking')}</span>${l.parking?'Yes':'No'}</div><div><span>${t('Expires on')}</span>${dt(expAt(l))}</div></div>
 ${factsBox(l)}
 ${areaInsight(l)}
 <p style="margin:0">${esc(l.desc)}</p>
 <div class="card pad own-card"><span class="oav">${esc((o.name||'O').trim().charAt(0).toUpperCase())}</span><div><b>${esc(o.name||'Owner')}</b><div class="muted">${o.verified?'✔ '+t('Verified owner'):t('Not verified yet')}</div></div></div>
 ${!u?`<button class="btn full" data-act="portal" data-p="customer">${t('Log in')}</button>`:u.role==='customer'?`${canCall?`<div class="muted">+91 ${esc(o.mobile)}</div>`:`<div class="note">The owner keeps the phone number private. Send an enquiry below.</div>`}
 ${needMobile(u)}<form id="fEnq" class="grid" data-id="${l.id}"><label>${t('Your message')}<textarea id="emsg" required>Hello, is this property still available?</textarea></label><button class="btn full">${t('Send enquiry')}</button></form><div class="note warn"><b>भेटीआधी सावधान:</b> भेटीआधी कोणालाही advance किंवा token पैसे देऊ नका. मालमत्ता प्रत्यक्ष पाहा, मालकाची ओळख आणि कागदपत्रे तपासा, आणि लेखी करार करा.</div>${amenHtml(l)}${revPlace(l)}<button class="btn bad sm" data-act="report" data-id="${l.id}">${t('Report listing')}</button><div id="repBox"></div>`
 :mine?`<button class="btn ghost full" data-act="edit" data-id="${l.id}">${t('Edit')}</button>`:''}
 ${mine?'':`<div class="dbar">${u&&u.role==='customer'&&canCall?`<a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/91${esc(o.mobile)}?text=${encodeURIComponent('नमस्कार, GharDar वरील "'+l.title+'" अजून उपलब्ध आहे का? मला पाहायला यायचं आहे.')}">${t('WhatsApp')}</a><a class="btn" href="tel:+91${esc(o.mobile)}">${t('Call')}</a>`:!u?`<button class="btn" data-act="portal" data-p="customer">${t('Log in to contact')}</button>`:''}<button class="btn sh" data-act="share" data-id="${l.id}">${t('Share')}</button></div>`}</main>`};

A.track=b=>{const u=me();if(!u||!['customer','owner'].includes(u.role))return;const l=db().listings.find(x=>x.id===b.dataset.id);if(!l)return;const id='c'+uid();setDoc(doc(fdb,'clicks',id),{id,listingId:l.id,ownerId:l.ownerId,type:b.dataset.type,by:u.id,at:now()}).catch(()=>{})};
A.open=b=>{const id=b.dataset.id;const l=db().listings.find(x=>x.id===id);
 if(l&&S.user&&isUser()&&isLive(l)&&typeof l.views==='number'){l.views++;DB.last['listings/'+id]=JSON.stringify(l);updateDoc(doc(fdb,'listings',id),{views:increment(1)}).catch(()=>{})}go('detail',{id})};
A.fav=b=>{if(!S.user){go('login');return}const u=me(),id=b.dataset.id;u.saved=(u.saved||[]).includes(id)?u.saved.filter(x=>x!==id):[...(u.saved||[]),id];updateDoc(doc(fdb,'users',u.id),{saved:u.saved}).catch(onErr);render()};
A.hbhk=b=>{resetF();S.f.deal='rent';S.f.bhk=b.dataset.v;go('search')};
A.hcat=b=>{resetF();S.f.cat=b.dataset.v;go('search')};
A.dealtab=b=>{S.f.deal=b.dataset.v;go('search',{},false)};
A.ftype=b=>{const d=b.dataset.v;if(d==='biz'){go('services',{cat:'svc_biz',dist:'',sub:''});return}resetF();S.f.deal=d;go('search')};
A.resetf=()=>{const q=S.f.q;resetF();S.f.q=q;render()};
A.report=b=>{document.getElementById('repBox').innerHTML=`<form id="fRep" class="grid" data-id="${b.dataset.id}"><label>Reason<select id="rrs"><option>Fake listing</option><option>Duplicate listing</option><option>Wrong price or details</option><option>Already rented</option><option>Suspicious owner</option></select></label><button class="btn full">${t('Report listing')}</button></form>`};
F.fRep=async form=>{const id=form.dataset.id;const l=db().listings.find(x=>x.id===id)||{};const rid=uid();
 try{await setDoc(doc(fdb,'reports',rid),{listingId:id,listingTitle:l.title||'',by:S.user.id,byName:(me()||{}).name||'',reason:document.getElementById('rrs').value,date:now()});notify('admin','A listing was reported: '+(l.title||id));toast('Report sent to the GharDar team');document.getElementById('repBox').innerHTML=''}catch(e){onErr(e)}};
F.fEnq=form=>{const l=db().listings.find(x=>x.id===form.dataset.id);const u=me();if(!u.mobile){toast(t('Add your mobile number first'));go('profile');return}
 db().enquiries.unshift({id:uid(),listingId:l.id,listingTitle:l.title,customerId:u.id,customerName:u.name,customerMobile:u.mobile||'',ownerId:l.ownerId,msg:document.getElementById('emsg').value.trim(),date:now()});DB.save();
 notify(l.ownerId,`New enquiry on "${l.title}".`);toast('Enquiry sent');go('enquiries',{},false)};

/* filters */
const read=()=>{const g=id=>document.getElementById(id)?.value??'';Object.assign(S.f,{deal:g('fdeal'),taluka:g('ftal'),district:g('fdist'),city:g('fcity'),area:g('farea'),cat:g('fcat'),min:g('fmin'),max:g('fmax'),dmax:g('fdmax'),bhk:g('fbhk'),furn:g('ffurn'),pref:g('fpref'),park:g('fpark'),avail:g('favail'),sort:g('fsort')})};
const upd=()=>{const r=document.getElementById('res');if(r)r.innerHTML=V.searchResults()};
CH.fdist=()=>{read();S.f.city='';S.f.taluka='';render()};
['fdeal','ftal','fcity','fcat','fbhk','ffurn','fpref','fpark','favail','fsort'].forEach(id=>CH[id]=()=>{read();upd()});
CH.fsort=()=>{read();if(S.f.sort==='near'&&!S.geo){navigator.geolocation?navigator.geolocation.getCurrentPosition(p=>{S.geo={lat:p.coords.latitude,lng:p.coords.longitude};upd()},()=>{toast(t('Location not allowed. Nearest sort is not available.'));S.f.sort='';upd()},{timeout:8000}):(toast(t('Location not allowed. Nearest sort is not available.')),S.f.sort='',upd())}else upd()};
['farea','fmin','fmax','fdmax'].forEach(id=>CH['input:'+id]=()=>{read();upd()});
CH.hdist=el=>{S.f.district=el.value;render()};
CH['input:hq']=el=>{S.f.q=el.value};
CH['input:sq']=el=>{S.f.q=el.value.trim();upd()};
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='hq'){S.f.q=e.target.value;go('search')}});

/* share, zoom, shared links */
A.share=b=>{const l=db().listings.find(x=>x.id===b.dataset.id);if(!l)return;
 const url=location.origin+location.pathname+'#l='+l.id;
 const text='GharDar: '+l.title+(l.cat==='svc_biz'&&!l.rent?'':' - '+(l.kind==='service'?'from '+inr(l.rent)+' '+(l.unit||''):inr(l.rent)+'/mo'))+', '+placeOf(l);
 if(navigator.share){navigator.share({title:l.title,text,url}).catch(()=>{})}
 else window.open('https://wa.me/?text='+encodeURIComponent(text+'\n'+url),'_blank')};
A.zoom=b=>{const l=db().listings.find(x=>x.id===S.p.id);if(!l)return;const i=+b.dataset.i||0;
 const o=document.createElement('div');o.className='zoom';o.dataset.act='unzoom';
 o.innerHTML='<button class="x" data-act="unzoom" aria-label="Close">✕</button><div class="zs">'+imgs(l).map(x=>'<img src="'+x+'" alt="">').join('')+'</div>';
 document.body.appendChild(o);const z=o.querySelector('.zs');z.scrollLeft=i*z.clientWidth};
A.unzoom=()=>document.querySelector('.zoom')?.remove();
(()=>{const m=/^#l=([\w-]+)/.exec(location.hash);if(!m)return;let n=0,done=false;
 const iv=setInterval(()=>{n++;const l=db().listings.find(x=>x.id===m[1]);
  if(!done&&n>=5&&l&&S.route!=='splash'){done=true;history.replaceState(history.state,'',location.pathname);go('detail',{id:l.id})}
  if(n>40||done)clearInterval(iv)},400)})();

/* compare: up to 3 listings side by side (kept per phone in localStorage) */
const saveCmp=()=>{try{localStorage.setItem('rm_cmp',JSON.stringify(S.cmp))}catch(e){}};
S.cmp=(()=>{try{const v=JSON.parse(localStorage.getItem('rm_cmp')||'[]');return Array.isArray(v)?v:[]}catch(e){return[]}})();
A.cmp=b=>{const id=b.dataset.id;if(S.cmp.includes(id))S.cmp=S.cmp.filter(x=>x!==id);else{if(S.cmp.length>=3){toast(t('You can compare up to 3'));return}S.cmp=[...S.cmp,id]}saveCmp();render()};
A.cmpview=()=>go('compare');
A.cmpclear=()=>{S.cmp=[];saveCmp();go('favs',{},false)};
V.compare=()=>{needIds(S.cmp);const ls=S.cmp.map(id=>db().listings.find(l=>l.id===id)).filter(l=>l&&isLive(l));
 const rows=[['Rent',l=>inr(l.rent)+' /'+t('mo')],['Deposit',l=>inr(l.deposit)],['Place',l=>placeOf(l)],['BHK',l=>l.bhk||'-'],['Bathroom',l=>l.bath||'-'],['Furnishing',l=>l.furn||'-'],['Parking',l=>l.parking?'✔':'✘'],['Preference',l=>l.pref||'-']];
 return topbar(t('Compare'),{back:1})+`<main>${ls.length<2?`<div class="empty">${t('Add at least 2 to compare')}</div>`:`<div class="cmpwrap"><table class="cmp"><tr><th></th>${ls.map(l=>`<td><b>${esc(l.title)}</b></td>`).join('')}</tr>${rows.map(r=>`<tr><th>${t(r[0])}</th>${ls.map(l=>`<td>${esc(String(r[1](l)))}</td>`).join('')}</tr>`).join('')}</table></div><button class="btn ghost full" data-act="cmpclear">${t('Clear')}</button>`}</main>`+nav()};

/* welcome search bar */
F.wsearch=f=>{const q=(f.querySelector('input')||{}).value||'';resetF();S.f.q=q.trim();go('search')};

A.hsearch=()=>{const el=document.getElementById('hq');S.f.q=el?el.value.trim():S.f.q;go('search')};

A.howdone=()=>{if(!S.user){S.portal='customer';go('login');return}go('myreq')};
A.postany=()=>{if(!S.user){S.portal='customer';go('login');return}go('request')};
V.post=()=>{const card=(act,r,ic,ttl,sub)=>`<button class="mcard" data-act="${act}" ${r?`data-r="${r}"`:''}><span class="mi">${ic}</span><span class="mt"><b>${t(ttl)}</b><small>${t(sub)}</small></span><span class="ma">›</span></button>`;
 return topbar(t('Post your ad'),{back:1})+`<main class="wmenu">${verifyBadge()}
 ${card('go','add',lic('home'),'Rent out a home or room','Flat, room, PG, hostel')}
 ${card('postbiz','',lic('svc_biz'),'Shop and Business Ads','Shops, hotels, clinics and offices')}
 ${card('go','addsvc',lic('svc_repair'),'Service ad','Repair, cleaning, shifting, events')}
 ${card('go','dash',lic('list'),'Your ads and enquiries','My Space')}
</main>`+nav()};

/* amenities */
A.amen=b=>{const v=b.dataset.v;const a=S.f.amen||[];S.f.amen=a.includes(v)?a.filter(x=>x!==v):[...a,v];render()};
const amenHtml=l=>{const xs=(l.amen||[]).map(k=>{const x=AMEN.find(a=>a[0]===k);return x?`<span>✓ ${t(x[1])}</span>`:''}).join('');return xs?`<h3 class="fsec">${t('Amenities')}</h3><div class="amgrid">${xs}</div>`:''};

/* reviews: one per customer per listing, only after an enquiry */
const revPlace=l=>{setTimeout(()=>loadRevs(l.id),0);return '<section class="card pad" id="revs" style="margin:10px 0"><b>'+t('Reviews')+'</b></section>'};
async function loadRevs(id){const box=document.getElementById('revs');if(!box)return;
 let rs=[];try{rs=await revsFor(id)}catch(e){box.innerHTML='<b>'+t('Reviews')+'</b><div class="muted">'+t('Reviews are not available right now')+'</div>';return}
 const avg=rs.length?(rs.reduce((s,r)=>s+(+r.rating||0),0)/rs.length).toFixed(1):'';
 const l=db().listings.find(x=>x.id===id);const u=me();
 const enq=u&&l?db().enquiries.find(e=>e.listingId===id&&e.customerId===u.id):null;
 const mine=u&&rs.find(r=>r.customerId===u.id);
 const canWrite=isUser()&&u&&l&&u.id!==l.ownerId&&enq&&!mine;
 box.innerHTML=`<div class="row sp"><b>${t('Reviews')}</b><span>${rs.length?'★ '+avg+' ('+rs.length+')':t('No reviews yet')}</span></div>
 ${rs.map(r=>`<div style="margin-top:8px"><b>${esc(r.customerName||'')}</b> <span>${'★'.repeat(+r.rating||0)}</span><div class="muted">${esc(r.text||'')}</div></div>`).join('')}
 ${canWrite?`<form id="fRev" class="grid" data-id="${id}" data-enq="${enq.id}" style="margin-top:10px"><label>${t('Your rating')}<select id="rrate">${[5,4,3,2,1].map(n=>`<option value="${n}">${n} ★</option>`).join('')}</select></label><label>${t('Your review')}<textarea id="rtext" maxlength="300" required></textarea></label><button class="btn full">${t('Submit review')}</button></form>`:''}`}
F.fRev=async form=>{const u=me();const id=form.dataset.id;const l=db().listings.find(x=>x.id===id)||{};
 try{await saveRev({id:id+'_'+u.id,listingId:id,ownerId:l.ownerId||'',customerId:u.id,customerName:u.name||'',enqId:form.dataset.enq,rating:+document.getElementById('rrate').value,text:document.getElementById('rtext').value.trim(),date:now()});toast(t('Review saved'));loadRevs(id)}
 catch(e){toast(t('Could not save review. Try again later.'))}};

/* rent calculator */
V.calc=()=>topbar(t('Rent calculator'),{back:1})+`<main><form id="fCalc" class="grid"><label>${t('Monthly take-home salary')} (₹)<input id="csal" type="number" min="0" required></label><label>${t('Existing EMI per month')} (₹)<input id="cemi" type="number" min="0" value="0"></label><button class="btn full">${t('Calculate')}</button></form><div id="cres" style="margin-top:12px"></div><div class="note">${t('This is only an estimate. Check your own budget before you sign.')}</div></main>`+nav();
F.fCalc=()=>{const sal=+document.getElementById('csal').value||0,emi=+document.getElementById('cemi').value||0;const left=Math.max(0,sal-emi);const maxRent=Math.round(left*0.3);const dep=maxRent*2;
 document.getElementById('cres').innerHTML=`<div class="card pad"><b>${t('Suggested maximum rent')}</b><div class="price">₹${maxRent.toLocaleString('en-IN')} / ${t('mo')}</div><div class="muted">${t('About 30% of money left after EMI')}</div><div>${t('Deposit to plan for')}: ~₹${dep.toLocaleString('en-IN')}</div></div>`};

/* city guide, student and commercial shortcuts */
A.guide=()=>go('guide');
A.findcat=b=>{resetF();S.f.cat=b.dataset.v;go('search')};

/* ===== City guide data (from public sources; check timings before visiting) ===== */
const CITY_ORDER=['Jaysingpur','Kolhapur','Ichalkaranji','Shirol','Kurundwad'];
const CITY_MR={Jaysingpur:'जयसिंगपूर',Kolhapur:'कोल्हापूर',Ichalkaranji:'इचलकरंजी',Shirol:'शिरोळ',Kurundwad:'कुरुंदवाड'};
const CITY_GUIDE={
 Jaysingpur:{famous:'तंबाखू बाजार, बुद्धिबळाच्या पटासारखी रस्त्यांची रचना आणि सिद्धेश्वर मंदिर',places:[
  {n:'सिद्धेश्वर मंदिर',k:'मंदिर',w:'जयसिंगपूर शहरात',i:'शहराचे ग्रामदैवत. भेटीपूर्वी वेळा तपासा.',m:'Siddheshwar Temple'},
  {n:'तंबाखू बाजार',k:'बाजार',w:'जयसिंगपूर शहर',i:'देशातील मोठ्या तंबाखू बाजारांपैकी एक. तंबाखू, तांदूळ, मका आणि धान्याचा मोठा व्यापार.'},
  {n:'बुद्धिबळाच्या पटासारखी रचना',k:'वैशिष्ट्य',w:'संपूर्ण शहर',i:'शहराची आखणी काटकोनात रस्त्यांनी केलेली आहे. महाराष्ट्रातील थोड्या शहरांमध्ये अशी रचना आहे.'},
  {n:'जयसिंगपूर रेल्वे स्टेशन (JSP)',k:'वाहतूक',w:'कोल्हापूर–मिरज मार्गावर',i:'रेल्वेने येणाऱ्यांसाठी जवळचं स्टेशन.',m:'Jaysingpur railway station'}
 ]},
 Kolhapur:{famous:'अंबाबाई मंदिर, कोल्हापुरी चप्पल, गूळ, मिसळ आणि कुस्ती',places:[
  {n:'महालक्ष्मी (अंबाबाई) मंदिर',k:'मंदिर',w:'कोल्हापूर शहर',i:'शहराला "दक्षिण काशी" म्हटलं जातं. मंदिराची प्राचीनता यासाठी महत्त्वाची मानली जाते.',m:'Mahalaxmi Ambabai Temple'},
  {n:'रंकाळा तलाव',k:'ठिकाण',w:'कोल्हापूर शहर',i:'पूर्वी दगडाची खाण होती. आता शहराच्या पिण्याच्या पाण्याच्या दोन तलावांपैकी एक.',m:'Rankala Lake'},
  {n:'न्यू पॅलेस (नवीन राजवाडा)',k:'ठिकाण',w:'कोल्हापूर शहर',i:'शहरातील प्रमुख पर्यटनस्थळ.',m:'New Palace Kolhapur'},
  {n:'पन्हाळा किल्ला',k:'किल्ला',w:'कोल्हापूरपासून सुमारे 21 किमी',i:'डोंगरावरचा ऐतिहासिक किल्ला.',m:'Panhala Fort'},
  {n:'ज्योतिबा मंदिर',k:'मंदिर',w:'कोल्हापूरपासून सुमारे 19 किमी',i:'प्रसिद्ध देवस्थान.',m:'Jyotiba Temple'},
  {n:'कोल्हापुरी चप्पल',k:'खरेदी',w:'शहरातील बाजारपेठ',i:'हाताने बनवलेली चामड्याची चप्पल. 2019 मध्ये भौगोलिक मानांकन (GI) मिळालं.'},
  {n:'कोल्हापुरी मिसळ, मटण आणि गूळ',k:'खाद्य',w:'शहरभर',i:'कोल्हापुरी मिसळ आणि मटण प्रसिद्ध आहेत. कोल्हापुरी गुळालाही GI मानांकन आहे.'},
  {n:'खासबाग कुस्ती मैदान',k:'क्रीडा',w:'कोल्हापूर शहर',i:'भारतातील सर्वात मोठं कुस्ती मैदान म्हणून ओळखलं जातं.',m:'Khasbag Wrestling Stadium'}
 ]},
 Ichalkaranji:{famous:'यंत्रमाग आणि कापड उद्योग, "महाराष्ट्राचे मँचेस्टर"',places:[
  {n:'कापड उद्योग (यंत्रमाग)',k:'उद्योग',w:'इचलकरंजी शहरभर',i:'डेनिम, कॅनव्हास, शिफॉन असे कापड बनते. देशभर विकलं जातं आणि निर्यातही होतं.'},
  {n:'डेक्कन को-ऑपरेटिव्ह स्पिनिंग मिल (1962)',k:'उद्योग',w:'इचलकरंजी',i:'आशियातील पहिली सहकारी सूत गिरणी म्हणून ओळखली जाते.'},
  {n:'इचलकरंजी राजवाडा',k:'ठिकाण',w:'इचलकरंजी शहर',i:'शहरातील राजवाडा. भेटीपूर्वी वेळा आणि माहिती तपासा.',m:'Ichalkaranji Palace'}
 ]},
 Shirol:{famous:'साखर कारखाने, ऑटो उद्योग आणि जवळचं नृसिंहवाडी दत्त मंदिर',places:[
  {n:'शिरोळ औद्योगिक परिसर',k:'उद्योग',w:'शिरोळ शहर',i:'साखर कारखाने आणि ऑटो सुट्या भागांचे उद्योग वेगाने वाढत आहेत. जयसिंगपूरपासून सुमारे 7 किमी.'},
  {n:'श्री नृसिंह सरस्वती दत्त मंदिर (नृसिंहवाडी)',k:'मंदिर',w:'शिरोळ तालुका, कृष्णा नदीच्या काठावर',i:'दत्तावतार श्री नृसिंह सरस्वती यांचं मंदिर. इथे मूर्ती नाही, दोन पादुका आहेत. पहाटे 5 वाजता काकड आरती, रात्री 10 वाजता शेज आरती (वेळा बदलू शकतात). दत्त जयंती आणि नृसिंह जयंती प्रमुख उत्सव.',m:'Narsinhwadi Datta Mandir'},
  {n:'नृसिंहवाडीचे खाद्यपदार्थ',k:'खाद्य',w:'मंदिराजवळ',i:'बासुंदी, कंदी पेढे आणि कवठाची बर्फी प्रसिद्ध आहेत. राहण्याची सोय स्थानिक घरांमध्ये मिळू शकते.'}
 ]},
 Kurundwad:{famous:'कुरुंदवाड घाट, संताजी घोरपडे समाधी आणि सर्कसचे जनक विष्णुपंत छत्रे',places:[
  {n:'कुरुंदवाड घाट',k:'ठिकाण',w:'कृष्णा नदीजवळ',i:'सुमारे 1795 मध्ये पटवर्धन राजांनी बांधलेला घाट.',m:'Kurundwad Ghat'},
  {n:'संताजी घोरपडे यांची समाधी',k:'ऐतिहासिक',w:'कुरुंदवाड',i:'औरंगजेबाच्या काळातील मराठा सरसेनापती. समाधीची नेमकी जागा भेटीपूर्वी तपासा.'},
  {n:'विष्णुपंत छत्रे',k:'व्यक्ती',w:'कुरुंदवाडशी संबंधित',i:'भारतात सर्कसचे शोधक मानले जाणारे रिंगमास्टर.'},
  {n:'विष्णू दिगंबर पलुस्कर',k:'व्यक्ती',w:'कुरुंदवाडशी संबंधित',i:'प्रसिद्ध हिंदुस्थानी शास्त्रीय गायक. कुरुंदवाडच्या प्रसिद्ध व्यक्तींच्या यादीत नाव आहे.'},
  {n:'नृसिंहवाडी (दत्त मंदिर)',k:'मंदिर',w:'कुरुंदवाडपासून सुमारे 2 किमी',i:'जवळचं प्रसिद्ध दत्त क्षेत्र. तपशील शिरोळ विभागात आहे.'}
 ]}
};
function cityGuideHtml(){const c=(S.p&&S.p.city)||'Jaysingpur';const g=CITY_GUIDE[c]||{famous:'',places:[]};
 const kinds=[...new Set(g.places.map(p=>p.k))];const gk=S.p&&S.p.gk&&kinds.includes(S.p.gk)?S.p.gk:'';
 const shown=gk?g.places.filter(p=>p.k===gk):g.places;
 return `<div class="chips" style="margin:10px 0">${CITY_ORDER.map(x=>`<button class="${x===c?'on':''}" data-act="guidecity" data-v="${x}">${CITY_MR[x]}</button>`).join('')}</div>
 <section class="card pad"><b>${CITY_MR[c]}</b><div class="muted" style="margin-top:4px">${t('Famous for')}: ${g.famous}</div></section>
 <div class="chips gchips" style="margin:14px 0 10px"><button class="${gk?'':'on'}" data-act="guidekind" data-v="">${t('All')}</button>${kinds.map(k=>`<button class="${gk===k?'on':''}" data-act="guidekind" data-v="${esc(k)}">${esc(k)}</button>`).join('')}</div>
 <div class="card glist">${shown.map(p=>`<details><summary><span class="gname"><b>${p.n}</b><span class="muted">${p.k}</span></span><span class="muted">›</span></summary><div class="gbody"><div class="muted">📍 ${p.w}</div><div style="margin-top:6px">${p.i}</div>${p.m?`<a class="btn ghost sm" style="margin-top:10px" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.m+' '+c)}">${t('Show on map')}</a>`:''}</div></details>`).join('')}</div>`;}
A.guidekind=b=>{S.p={...S.p,gk:b.dataset.v};render()};
A.guidecity=b=>go('guide',{city:b.dataset.v},false);
V.guide=()=>topbar(t('City guide'),{back:1})+`<main>
<div class="note">${t('This information is from public sources. Check timings and addresses before you visit.')}</div>${cityGuideHtml()}
<section class="card pad" style="margin-top:10px"><b>${t('Helpful numbers')}</b><div style="margin-top:8px">${t('Police, fire, ambulance')}: <b>112</b></div><div class="muted">${t('Fire')}: 101 · ${t('Ambulance')}: 108</div></section>
<section class="card pad" style="margin-top:10px"><b>${t('Move-in checklist')}</b><ol style="padding-left:20px;line-height:1.7">
<li>भाडे करार लिहा आणि दोघांच्या सह्या घ्या. मुद्रांक शुल्क (stamp duty) नियम वकिलाकडून तपासा.</li>
<li>घरमालकाकडून रहिवासी पत्त्याचा पुरावा आणि डिपॉझिटची पावती घ्या.</li>
<li>वीज मीटर कोणाच्या नावावर आहे ते तपासा आणि नवीन जोडणी असेल तर अर्ज करा.</li>
<li>गॅस कनेक्शन आणि सिलेंडरची नोंदणी करा.</li>
<li>इंटरनेट कनेक्शन बसवा आणि पाण्याची वेळ विचारा.</li>
<li>नकाशावर जवळचे बस स्टॉप, दवाखाना, बँक आणि ATM पहा.</li>
<li>स्थानिक पोलीस ठाण्याचा नंबर फोनमध्ये सेव्ह करा.</li>
</ol></section>
</main>`+nav();
V.offers=()=>{const oc=S.p&&S.p.oc||'';const os=liveOffers().filter(o=>!oc||o.cat===oc);const cats=[['','All'],['food','Food'],['medical','Medical'],['shop','Shops']];return topbar(t('Local offers'))+`<main><p class="muted" style="margin:4px 0 0">${t('Shops and services near you')}</p><div class="chips" style="margin:12px 0 6px">${cats.map(([v,l])=>`<button class="${oc===v?'on':''}" data-act="offcat" data-v="${v}">${t(l)}</button>`).join('')}</div><div class="olist">${os.length?os.map(offerCard).join(''):`<div class="empty">${t('No active offers')}</div>`}</div></main>`+nav()};
A.offcat=b=>{S.p={...S.p,oc:b.dataset.v};render()};

/* Customer service request: a customer says what they need. Staff read it in the Firebase console (or the admin tools) and help find a provider. */
V.request=()=>{const u=me();if(!u)return V.welcome();
 const opts=SVC.map(c=>[c[0],catName(c[0])]).concat([['other',t('Other services')]]);
 return topbar(t('Request a service'),{back:1})+`<main><div class="note">${t('Tell us what you need. Our team will look at it and help you find a provider.')}</div>
 <div class="note">${t('Verified providers in this category will get your request as an alert.')}</div><form id="fReq" class="grid" style="margin-top:12px"><h3 class="fsec">${t('What needs fixing?')}</h3><label>${t('What service do you need?')}${selectHtml('rqsvc',opts,'',t('Select service'))}</label>
 <label>${t('Describe what you need')}<textarea id="rqwhat" maxlength="300" required placeholder="${t('e.g. Kitchen tap leaking, need plumber this week')}"></textarea></label>
 <h3 class="fsec">${t('Where and when')}</h3><div class="two"><label>${t('District')}${selectHtml('rqdist',DISTRICT_NAMES,'',t('Select'))}</label><label>${t('City')}<input id="rqcity" placeholder="${t('Town or village')}"></label></div>
 <label>${t('Area (optional)')}<input id="rqarea"></label>
 <label>${t('Budget (optional)')}<input id="rqbud" inputmode="numeric" placeholder="₹"></label>
 <label>${t('Photo (optional)')}<input id="rqphoto" type="file" accept="image/*"></label><div class="two"><label>${t('When needed')}<select id="rqwhen"><option value="आज">${t('Today')}</option><option value="उद्या">${t('Tomorrow')}</option><option value="या आठवड्यात">${t('This week')}</option><option value="लवकरात लवकर">${t('As soon as possible')}</option></select></label><label>${t('Time')}<select id="rqtime"><option value="सकाळी">${t('Morning')}</option><option value="दुपारी">${t('Afternoon')}</option><option value="संध्याकाळी">${t('Evening')}</option></select></label></div><label>${t('Address (optional)')}<input id="rqaddr" maxlength="120"></label><h3 class="fsec">${t('Your contact')}</h3><label>${t('Mobile number')}<input id="rqmob" inputmode="numeric" maxlength="10" value="${esc(u.mobile||'')}" required></label>
 <button class="btn full">${t('Send request')}</button></form></main>`+nav()};
F.fReq=async()=>{const u=me();if(!u){go('login');return}
 const g=id=>(document.getElementById(id)?.value||'').trim();
 const svc=g('rqsvc'),what=g('rqwhat'),dist=g('rqdist'),city=g('rqcity'),area=g('rqarea'),bud=g('rqbud').replace(/\D/g,''),mob=g('rqmob').replace(/\D/g,'').slice(-10);
 if(!svc){toast(t('Select service'));return}
 if(mob.length!==10){toast(t('Enter a valid 10-digit mobile number'));return}
 const slot=g('rqtime');const id=uid();
 const pf=document.getElementById('rqphoto')?.files?.[0];let photoData='';if(pf){try{photoData=await shrinkImg(pf)}catch(e){photoData=''}}
 const when=g('rqwhen'),addr=g('rqaddr');const full=(what+(when?'\nकधी: '+when:'')+(addr?'\nपत्ता: '+addr:'')).slice(0,300);
 const r={id,by:u.id,byName:u.name||'',mobile:mob,svc,what:full+(slot?'\nवेळ: '+slot:''),...(photoData?{photo:photoData}:{}),district:dist,city,area,budget:bud?+bud:'',status:'open',date:now()};
 try{await setDoc(doc(fdb,'requests',id),r);notify('admin',`New service request: ${catName(svc)} in ${city||dist||STATE}.`);[...new Set(db().listings.filter(l=>isLive(l)&&l.cat===svc&&isVer(l)&&l.ownerId!==u.id).map(l=>l.ownerId))].slice(0,30).forEach(o=>notify(o,`नवीन सेवा विनंती: ${catName(svc)}, ${city||dist||STATE}. अ‍ॅपमध्ये पहा.`));toast(t('Request sent. We will contact you soon.'));go('home',{},false)}catch(e){onErr(e)}};

/* My service requests: the customer's own requests and their status. */
V.myreq=()=>{const u=me();if(!u)return V.welcome();
 const rs=(db().requests||[]).filter(r=>r.by===u.id).sort((a,b)=>b.date-a.date);
 return topbar(t('My service requests'),{back:1})+`<main>${rs.length?`<div class="elist">${rs.map(r=>`<div class="ecard"><div class="eh"><b class="et">${esc(catName(r.svc))}</b><span class="pill ${r.status==='done'?'ok':'warn'}">${t(r.status==='done'?'Done':'Open')}</span></div><div class="em">${esc(r.what)}</div>${r.note?`<div class="note"><b>टीमची नोंद:</b> ${esc(r.note)}</div>`:''}<div class="muted">${dt(r.date)}${(r.city||r.district)?' · '+esc([r.city,r.district].filter(Boolean).join(', ')):''}</div></div>`).join('')}</div>`:`<div class="empty">${t('No requests yet')}</div>`}</main>`+nav()};


/* ===== Saved searches (this phone only), share, voice, provider page ===== */
const loadSaved=()=>{try{return JSON.parse(localStorage.getItem('rm_saved')||'[]')}catch(e){return []}};
const putSaved=L=>{try{localStorage.setItem('rm_saved',JSON.stringify(L))}catch(e){}};
function savedBlock(){const L=loadSaved();
 const rows=L.map(s=>{const bak=S.f;let n=0;try{S.f=s.f;n=filtered().filter(l=>(l.created||0)>(s.seen||0)).length}catch(e){}finally{S.f=bak}
  return `<div class="sv-line"><button class="sv-row" data-act="opensaved" data-id="${s.id}">🔖 ${esc(s.label)}${n?` <b class="sv-n">${t('New')} ${n}</b>`:''}</button><button class="sv-x" data-act="delsaved" data-id="${s.id}" aria-label="remove">✕</button></div>`}).join('');
 return `<div class="sv"><div class="sv-acts"><button class="jd-link" data-act="savesearch">🔖 ${t('Save this search')}</button><button class="jd-link" data-act="shareapp">📤 ${t('Share GharDar with a friend')}</button></div>${rows}</div>`}
A.savesearch=()=>{const q=(document.getElementById('hq')?.value||'').trim();const f=Object.assign({},S.f,{q});const L=loadSaved();L.unshift({id:'s'+Date.now(),label:q||S.f.district||t('All'),f,seen:Date.now()});putSaved(L.slice(0,10));toast(t('Search saved'));render()};
A.opensaved=b=>{const L=loadSaved();const s=L.find(x=>x.id===b.dataset.id);if(!s)return;s.seen=Date.now();putSaved(L);S.f=Object.assign({},s.f);go('search')};
A.delsaved=b=>{putSaved(loadSaved().filter(x=>x.id!==b.dataset.id));render()};
A.shareapp=()=>{const url=location.origin+location.pathname;window.open('https://wa.me/?text='+encodeURIComponent(t('Share GharDar with a friend')+': '+url),'_blank','noopener')};
A.voice=()=>{const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R){toast(t('Voice not supported on this phone'));return}
 const r=new R();r.lang='mr-IN';r.interimResults=false;r.maxAlternatives=1;
 r.onresult=e=>{const x=e.results[0][0].transcript;const el=document.getElementById('hq');if(el)el.value=x;A.hsearch()};
 r.onerror=()=>toast(t('Voice not supported on this phone'));r.start()};
A.provider=b=>go('provider',{oid:b.dataset.id});
V.provider=()=>{const oid=S.p.oid;const o=db().users.find(u=>u.id===oid)||{};const ls=db().listings.filter(l=>isLive(l)&&l.ownerId===oid);
 return topbar(t('Provider'),{back:1})+`<main class="jd-home"><div class="card pad"><b>${esc(o.name||t('Provider'))}</b><div class="muted">${o.verified?'✔ '+t('Verified owner'):t('Not verified yet')}</div></div><div class="jd-h"><span>${t('Listings')}</span></div>${ls.length?ls.map(l=>card(l)).join(''):`<div class="note">${t('No listings yet')}</div>`}</main>`+nav()};

const hasVoice=!!(window.SpeechRecognition||window.webkitSpeechRecognition);


/* Today-availability date, in local time */
const todayStr=()=>{const n=new Date();return n.getFullYear()+'-'+String(n.getMonth()+1).padStart(2,'0')+'-'+String(n.getDate()).padStart(2,'0')};
/* Home: services with most providers, and a 3-step guide for new customers */
function homeExtras(){const cnt={};db().listings.filter(isLive).forEach(l=>{if(l.kind==='service'&&l.cat)cnt[l.cat]=(cnt[l.cat]||0)+1});
 const top=Object.entries(cnt).sort((a,b)=>b[1]-a[1]).slice(0,4);
 const chips=top.length?`<div class="jd-h"><span>${t('Providers in demand')}</span></div><div class="chips">${top.map(([c,n])=>`<button data-act="svc" data-v="${c}">${esc(catName(c))} · ${n}</button>`).join('')}</div>`:'';
 const steps=`<div class="jd-h"><span>${t('How it works')}</span></div><div class="howto"><button type="button" data-act="postany"><b>1</b> ${t('Tell us what you need.')}<i>›</i></button><button type="button" data-act="go" data-r="allsvc"><b>2</b> ${t('Choose a provider')}<i>›</i></button><button type="button" data-act="howdone"><b>3</b> ${t('Work gets done')}<i>›</i></button></div>`;
 return noticesHtml()+chips+steps}


/* Lost and found */
V.lost=()=>{const u=me();if(!u)return V.welcome();setTimeout(loadLost,0);
 return topbar(t('Lost and found'),{back:1})+`<main class="jd-home"><div class="dseg lt" role="tablist">${['lost','found'].map(k=>`<button type="button" class="${(S.p.lk||'lost')===k?'on':''}" data-act="lostTab" data-v="${k}">${k==='lost'?t('Lost'):t('Found')}</button>`).join('')}</div><div class="howto"><button class="btn navy full" data-act="lostnew">${t('Post lost or found item')}</button></div><div id="lostlist"><div class="note">${t('Loading…')}</div></div></main>`+nav()};
async function loadLost(){const el=document.getElementById('lostlist');if(!el)return;const u=me();
 try{const lk=S.p.lk||'lost';const rs=(await lostFor()).filter(r=>r.kind===lk);el.innerHTML=rs.length?rs.map(r=>`<div class="card pad"><span class="ptag ${r.kind==='lost'?'no':'ok'}">${r.kind==='lost'?t('Lost'):t('Found')}</span><b>${esc(r.title)}</b><div class="muted">${esc(r.text||'')}</div><div class="muted">📞 ${esc(r.mobile)} · ${esc(r.byName||'')}</div>${u&&(u.id===r.by||u.role==='founder')?`<button class="btn ghost sm" data-act="lostdel" data-id="${r.id}">${t('Remove')}</button>`:''}</div>`).join(''):`<div class="note">${t('No items posted yet')}</div>`}
 catch(e){el.innerHTML=`<div class="note">${t('Could not load. Try again.')}</div>`}}
A.lostnew=()=>go('lostform');
A.lostTab=b=>{S.p={...S.p,lk:b.dataset.v};render()};
V.lostform=()=>{const u=me();if(!u)return V.welcome();
 return topbar(t('Post lost or found item'),{back:1})+`<main class="jd-home"><label>${t('Lost or found')}<select id="lkind"><option value="lost">${t('Lost')}</option><option value="found">${t('Found')}</option></select></label><label>${t('Title')}<input id="ltitle" maxlength="100" placeholder="${t('e.g. Black wallet near Shivaji chowk')}"></label><label>${t('Describe the item')}<textarea id="ltext" maxlength="400"></textarea></label><label>${t('Mobile number')}<input id="lmob" inputmode="numeric" maxlength="10" value="${esc(u.mobile||'')}"></label><button class="btn navy full" data-act="lostsave">${t('Post')}</button></main>`+nav()};
A.lostsave=async()=>{const u=me();if(!u){go('login');return}const g=id=>(document.getElementById(id)?.value||'').trim();
 const kind=g('lkind'),title=g('ltitle'),text=g('ltext'),mob=g('lmob').replace(/\D/g,'').slice(-10);
 if(title.length<3){toast(t('Title'));return}if(mob.length!==10){toast(t('Enter a valid 10-digit mobile number'));return}
 try{await lostSave({id:uid(),by:u.id,byName:u.name||'',kind,title,text,mobile:mob,district:S.f.district||'',date:now()});toast(t('Posted'));go('lost',{},false)}catch(e){toast(t('Could not load. Try again.'))}};
A.lostdel=async b=>{try{await lostDel(b.dataset.id);toast(t('Remove'));loadLost()}catch(e){toast(t('Could not load. Try again.'))}};
/* Latest notices for everyone (sent by admin to all) */
function noticesHtml(){const ns=db().notifs.filter(n=>n.to==='all').slice(0,3);if(!ns.length)return '';
 return `<div class="jd-h"><span>${t('Latest notices')}</span></div><div class="howto">${ns.map(n=>`<div>📢 ${esc(n.text)}</div>`).join('')}</div>`}

/* Photo counter on property details: updates as the gallery scrolls sideways */
document.addEventListener('scroll',e=>{const g=e.target;if(!g||!g.classList||!g.classList.contains('gal'))return;const n=g.children.length;if(!n)return;const i=Math.min(n,Math.round(g.scrollLeft/Math.max(1,g.clientWidth))+1);const c=g.parentElement&&g.parentElement.querySelector('.gcount');if(c)c.textContent=i+' / '+n},true);

A.openfilt=()=>{const d=document.querySelector('.fdet');if(d){d.open=true;d.scrollIntoView({behavior:'smooth',block:'start'})}};
