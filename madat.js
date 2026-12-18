// GharDar Madat: a rule-based listing finder. No AI service and no data is written.
// It answers only from approved, live listings already loaded in this app.
import {S,V,A,F,t,esc,inr,db,go,render,topbar,nav,isLive,placeOf,DISTRICTS,DISTRICT_NAMES} from './core.js';

const norm=s=>String(s||'').toLowerCase().normalize('NFC');

// Words people may type (Marathi, Roman Marathi, English) and what each one means in a listing.
const KINDS=[
 {w:['gym','जिम','जीम','फिटनेस','fitness','व्यायाम'],cat:'svc_biz',sub:'gym',label:'जिम'},
 {w:['salon','सलून','पार्लर','parlour','parlor','हेअर'],cat:'svc_biz',sub:'salon',label:'सलून'},
 {w:['clinic','क्लिनिक','दवाखाना','डॉक्टर','doctor','हॉस्पिटल','hospital'],cat:'svc_biz',sub:'clinic',label:'दवाखाना'},
 {w:['restaurant','रेस्टॉरंट','हॉटेल','hotel','जेवण'],cat:'svc_biz',sub:'restaurant',label:'हॉटेल'},
 {w:['tiffin','टिफिन','डबा','mess','मेस'],cat:'svc_tiffin',label:'टिफिन'},
 {w:['grocery','किराणा','भाजी','veg','फळ','fruit','दूध','milk'],cat:'svc_daily',label:'किराणा / भाजी'},
 {w:['dukan','दुकान','दुकाने','shop'],cat:'svc_biz',sub:'shop',label:'दुकान'},
 {w:['electronics','इलेक्ट्रॉनिक','मोबाईल','mobile','फ्रिज','fridge'],cat:'svc_biz',sub:'electronics',label:'इलेक्ट्रॉनिक्स'},
 {w:['repair','दुरुस्ती','plumber','प्लंबर','electrician','इलेक्ट्रिशियन'],cat:'svc_repair',label:'दुरुस्ती'},
 {w:['travel','ट्रॅव्हल','गाडी','vehicle'],cat:'svc_travel',label:'प्रवास / गाडी'},
 {w:['विक्री','sell','प्लॉट','plot','जमीन'],cat:'svc_sell',label:'घर / प्लॉट विक्री'},
 {w:['भाडे','भाड्याने','rent','flat','खोली','घर'],prop:true,label:'भाड्याने घर'},
];

// Marathi names for the cities the app knows, mapped to the English name stored in listings.
const PLACE_ALIAS={'जयसिंगपूर':'Jaysingpur','शिरोळ':'Shirol','कोल्हापूर':'Kolhapur','इचलकरंजी':'Ichalkaranji'};
const PLACES=[...new Set(DISTRICT_NAMES.flatMap(d=>DISTRICTS[d]||[]))];

function placeIn(s){
 for(const [mr,en] of Object.entries(PLACE_ALIAS)) if(s.includes(norm(mr))) return en;
 return PLACES.find(p=>s.includes(norm(p)))||null;
}

function parse(q){
 const s=norm(q);
 return {kind:KINDS.find(k=>k.w.some(w=>s.includes(norm(w)))),place:placeIn(s)};
}

function find(k,place){
 return db().listings.filter(isLive).filter(l=>l.purpose!=='sell').filter(l=>{
  if(k.prop){if(l.kind==='service')return false}
  else{if(l.cat!==k.cat)return false;if(k.sub&&!(l.subs||[]).includes(k.sub))return false}
  if(place){const txt=norm(placeOf(l)+' '+(l.city||'')+' '+(l.area||''));if(!txt.includes(norm(place)))return false}
  return true;
 }).slice(0,5);
}

// Price line; a business ad with no single price shows nothing here.
const priceOf=l=>{
 if(!l.rent)return '';
 return inr(l.rent)+(l.kind==='service'?(l.unit?' '+esc(t(l.unit)):''):' / महिना');
};
const card=l=>`<div class="madat-r" data-act="open" data-id="${esc(l.id)}"><b>${esc(l.title)}</b><div class="muted">${esc(placeOf(l))}${priceOf(l)?' · '+priceOf(l):''}</div></div>`;

function reply(q){
 const p=parse(q);
 if(!p.kind)return {html:'<b>कोणती गोष्ट हवी आहे?</b><br>उदा.: जिम, टिफिन, किराणा, सलून, दवाखाना, दुकान, भाड्याने घर, विक्री.'};
 const res=find(p.kind,p.place);
 const where=p.place?` ${esc(p.place)} मध्ये`:'';
 if(!res.length)return {html:`${esc(p.kind.label)}${where} सध्या app मध्ये listing नाही. तुमच्या ओळखीत असेल तर त्यांना app बद्दल सांगा.`};
 return {html:`${esc(p.kind.label)}${where} ${res.length} listing सापडल्या:${res.map(card).join('')}<div class="muted" style="margin-top:6px">फक्त app मधील मंजूर listings मधून उत्तर. भेटीआधी स्वतः खात्री करा.</div>`};
}

import {feedAwait} from './core.js';
let MSGS=[];
const INTRO='नमस्कार! काय शोधताय? उदा. "जयसिंगपूर मध्ये जिम" किंवा "कोल्हापूर मध्ये टिफिन".';

async function ask(q){
 q=String(q||'').trim().slice(0,100);
 if(!q)return;
 MSGS.push({me:true,html:esc(q)});
 const ph={me:false,html:'<span class="muted">शोधत आहे…</span>'};MSGS.push(ph);render();
 const p0=parse(q);if(p0.kind)await feedAwait(p0.kind.prop?'pub':'svc',()=>find(p0.kind,p0.place).length,5);
 ph.html=reply(q).html;
 MSGS=MSGS.slice(-30);
 render();
}

A.madatq=b=>ask(b.dataset.q);
F.fMadat=()=>{const i=document.getElementById('mq');ask(i?i.value:'')};

V.madat=()=>{
 if(!MSGS.length)MSGS=[{me:false,html:esc(INTRO)}];
 const chips=['जिम','सलून','टिफिन','किराणा','भाड्याने घर','दुकान'].map(c=>`<button class="chip" data-act="madatq" data-q="${esc(c)}">${esc(c)}</button>`).join('');
 return topbar('मदत',{back:1})+`<main><div class="madat-log">${MSGS.map(m=>`<div class="bub ${m.me?'me':'ot'}">${m.html}</div>`).join('')}</div><div class="wquick">${chips}</div><form id="fMadat" class="wsearch" autocomplete="off"><input id="mq" placeholder="उदा. जयसिंगपूर मध्ये जिम" aria-label="मदत" autocomplete="off"><button class="btn navy" type="submit">पाठवा</button></form></main>`+nav();
};
