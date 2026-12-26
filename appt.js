// Appointment (clinic) and table booking (restaurant/hotel) with time slots and token numbers.
// Each token has a fixed document ID, so two people can never get the same one.
import {S,A,F,CH,t,esc,fdb,db,doc,updateDoc,toast,me,notify,isUser,render,userById,placeOf,lic} from './core.js';
import {collection,query,where,getDocs,writeBatch,setDoc,onSnapshot} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const DAYS=7;
const pick={}; // chosen date per business
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const mins=s=>{const[h,m]=String(s||'').split(':').map(Number);return h*60+m};
const hm=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
const isDine=l=>!(l.subs||[]).includes('clinic');
export const canBook=l=>l.cat==='svc_biz'&&(l.subs||[]).some(x=>x==='clinic'||x==='restaurant');
const times=b=>{const out=[];[[b.s1,b.e1],[b.s2,b.e2]].forEach(([s,e])=>{if(!s||!e)return;for(let x=mins(s);x+b.mins<=mins(e);x+=b.mins)out.push(hm(x))});return out};
const find=id=>db().listings.find(x=>x.id===id);
const rows=async(c,...w)=>(await getDocs(query(collection(fdb,c),...w.map(([k,v])=>where(k,'==',v))))).docs.map(d=>({...d.data(),id:d.id}));

const isClinic=l=>(l.subs||[]).includes('clinic');
const G={m:'Male',f:'Female',o:'Other'},VT={new:'New patient',old:'Follow-up'};
/* Number that receives WhatsApp booking messages: the business WhatsApp number, else the owner's if shown */
const waNum=l=>{const o=userById(l.ownerId)||{};const n=String(l.whatsapp||(o.showPhone!==false&&o.mobile)||'').replace(/\D/g,'').slice(-10);return n.length===10?n:''};
const info=a=>[a.age!=null?a.age+' '+t('yrs'):'',a.gender?t(G[a.gender]):'',a.village||'',a.visit?t(VT[a.visit]):''].filter(Boolean).join(' · ');
const waText=(l,a)=>[`*${l.title}* - ${t('New booking')}`,`${t('Token')}: ${a.token}`,`${a.date} · ${a.time}`,`${t('Name')}: ${a.name}`,`${t('Mobile number')}: ${a.mobile}`,
 a.age!=null?`${t('Age')}: ${a.age}`:'',a.gender?`${t('Gender')}: ${t(G[a.gender])}`:'',a.village?`${t('Village / town')}: ${a.village}`:'',a.visit?`${t('Visit type')}: ${t(VT[a.visit])}`:'',a.reason?`${t('Problem / reason')}: ${a.reason}`:'',a.people>1?`${t('Number of people')}: ${a.people}`:''].filter(Boolean).join('\n');
const waBtn=(l,a)=>{const n=waNum(l);return n?`<a class="btn navy sm" target="_blank" rel="noopener" href="https://wa.me/91${n}?text=${encodeURIComponent(waText(l,a))}">${t('Send details on WhatsApp')}</a>`:''};
const listed={},day={}; // owner's loaded bookings and chosen date
const dayList=id=>(listed[id]||[]).filter(a=>a.date===day[id]);
const ownerView=(l,list)=>{const id=l.id,today=ymd(new Date());listed[id]=list;
 const dates=[...new Set([today,...list.map(a=>a.date)])].sort();
 if(!dates.includes(day[id]))day[id]=list.some(a=>a.date===today)||!list.length?today:list[0].date;
 const d=dayList(id);
 return `<label>${t('Booking date')}<select data-ch="apday" data-id="${id}">${dates.map(x=>`<option value="${x}" ${x===day[id]?'selected':''}>${x} (${list.filter(a=>a.date===x).length})</option>`).join('')}</select></label>
 <b>${t('Total bookings')}: ${d.length}</b>
 ${d.length?`<div class="two"><button class="btn" data-act="approint" data-id="${id}">${t('Print / Save PDF')}</button><button class="btn ghost" data-act="apshare" data-id="${id}">${t('Share list')}</button></div>`:''}
 ${d.map(a=>line(a,1)).join('')||`<div class="muted">${t('No bookings yet')}</div>`}`};
CH.apday=el=>{day[el.dataset.id]=el.value;load(el.dataset.id)};
A.approint=btn=>{const id=btn.dataset.id,l=find(id),d=dayList(id);if(!l||!d.length)return;
 document.getElementById('printarea')?.remove();
 const box=document.createElement('div');box.id='printarea';
 box.innerHTML=`<h2>${esc(l.title)}</h2><p>${esc(placeOf(l)||'')}<br>${t('Booking date')}: ${esc(day[id])} · ${t('Total bookings')}: ${d.length}</p>
 <table><thead><tr>${['Token','Time','Name','Mobile number','Age','Gender','Village / town','Visit type','Problem / reason'].map(h=>`<th>${t(h)}</th>`).join('')}</tr></thead>
 <tbody>${d.map(a=>`<tr>${[a.token,a.time,a.name+(a.people>1?' ('+a.people+')':''),a.mobile,a.age??'',a.gender?t(G[a.gender]):'',a.village||'',a.visit?t(VT[a.visit]):'',a.reason||''].map(v=>`<td>${esc(String(v))}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
 document.body.appendChild(box);
 // remove it afterwards so rent receipt printing is not affected
 document.addEventListener('click',()=>box.remove(),{once:true,capture:true});window.print()};
A.apshare=async btn=>{const id=btn.dataset.id,l=find(id),d=dayList(id);if(!l||!d.length)return;
 const text=`${l.title} - ${day[id]} (${t('Total bookings')}: ${d.length})\n\n`+d.map(a=>`${a.token}) ${a.time} ${a.name}${a.mobile?', '+a.mobile:''}${info(a)?', '+info(a):''}${a.reason?', '+a.reason:''}`).join('\n');
 try{if(navigator.share)await navigator.share({text});else window.open('https://wa.me/?text='+encodeURIComponent(text),'_blank','noopener')}catch(e){}};

export const apptPlace=l=>{if(!canBook(l))return '';setTimeout(()=>load(l.id),0);return '<section class="card pad grid" id="appt" style="gap:8px"></section>'};

const setupForm=(l,b)=>`<form id="fApptSet" class="grid" data-id="${l.id}" style="gap:8px">
 <label class="row"><input type="checkbox" id="apon" ${b.on?'checked':''}> <span>${t('Take bookings in GharDar')}</span></label>
 <div class="two"><label>${t('Morning from')}<input id="aps1" type="time" value="${esc(b.s1||'10:00')}" required></label><label>${t('Morning to')}<input id="ape1" type="time" value="${esc(b.e1||'13:00')}" required></label></div>
 <div class="two"><label>${t('Evening from')}<input id="aps2" type="time" value="${esc(b.s2||'')}"></label><label>${t('Evening to')}<input id="ape2" type="time" value="${esc(b.e2||'')}"></label></div>
 <div class="two"><label>${t('Minutes per slot')}<input id="apmins" type="number" min="5" max="240" value="${b.mins||(isDine(l)?60:15)}" required></label><label>${isDine(l)?t('Tables per slot'):t('Patients per slot')}<input id="apcap" type="number" min="1" max="20" value="${b.cap||(isDine(l)?5:1)}" required></label></div>
 <button class="btn navy full">${t('Save booking timings')}</button></form>`;

const line=(a,who,l)=>`<div class="card pad grid" style="gap:4px"><div class="row sp"><b>${t('Token')} ${a.token}</b><span>${esc(a.date)} · ${esc(a.time)}</span></div>
 ${who?`<div>${esc(a.name)}${a.people>1?' · '+a.people+' '+t('people'):''}${a.mobile?` · <a href="tel:+91${esc(a.mobile)}">${esc(a.mobile)}</a>`:''}${a.walkin?` <span class="pill">${t('Walk-in')}</span>`:''}</div>`:''}
 ${info(a)?`<div class="muted">${esc(info(a))}</div>`:''}${a.reason?`<div>${esc(a.reason)}</div>`:''}${l?waBtn(l,a):''}
 <button class="btn bad sm" data-act="apcancel" data-id="${a.id}" data-l="${a.listingId}">${t('Cancel booking')}</button></div>`;

/* Live token queue: queue/{listing_date} holds only the token number being seen, no personal details. */
let qsub=null,qkey='',qnow=0;
const stopQ=()=>{if(qsub)qsub();qsub=null;qkey=''};
function watchQ(id){const key=id+'_'+ymd(new Date());if(qkey===key){paintQ(id);return}
 stopQ();qkey=key;qnow=0;
 qsub=onSnapshot(doc(fdb,'queue',key),s=>{qnow=s.exists()?s.data().now:0;paintQ(id)},()=>{const el=document.getElementById('apq');if(el)el.remove();stopQ()})}
async function paintQ(id){const el=document.getElementById('apq'),l=find(id);
 if(!el||!l||el.dataset.id!==id){stopQ();return}
 const today=ymd(new Date()),now=qnow;
 const big=`<div class="row sp"><b>${t('Now serving')}</b><span class="apq-no">${now||'–'}</span></div>`;
 if(el.dataset.owner){const list=(listed[id]||[]).filter(a=>a.date===today),cur=list.find(a=>a.token===now);
  el.innerHTML=big+(cur?`<div>${esc(cur.name)}</div>`:'')+`<div class="muted">${t('Patients waiting')}: ${list.filter(a=>a.token>now).length}</div>
   <div class="two"><button class="btn ghost" data-act="apprev" data-id="${id}">${t('Previous')}</button><button class="btn" data-act="apnext" data-id="${id}">${t('Next patient')}</button></div>`;return}
 const mine=Number(el.dataset.token||0);let extra=now?'':`<div class="muted">${t('Queue has not started')}</div>`;
 if(mine){let ahead=null;
  try{ahead=(await rows('slots',['listingId',id],['date',today])).map(x=>{const p=x.id.split('_');return Number(p[p.length-2])*l.book.cap+Number(p[p.length-1])}).filter(n=>n>now&&n<mine).length}catch(e){}
  if(!el.isConnected||now!==qnow)return;
  extra+=`<div><b>${t('Your token')}: ${mine}</b></div>`+(now===mine?`<div class="note">${t('It is your turn')}</div>`:now>mine?`<div class="muted">${t('Your token has passed. Please ask at the desk')}</div>`:ahead!=null?`<div class="muted">${t('Patients ahead of you')}: ${ahead}</div>`:'')}
 el.innerHTML=big+extra}
const step=async(id,dir)=>{const today=ymd(new Date()),tokens=(listed[id]||[]).filter(a=>a.date===today).map(a=>a.token).sort((a,b)=>a-b);
 const next=dir>0?tokens.find(n=>n>qnow):[...tokens].reverse().find(n=>n<qnow)||0;
 if(next===undefined){toast(t('No more patients'));return}
 try{await setDoc(doc(fdb,'queue',id+'_'+today),{listingId:id,date:today,now:next})}catch(e){toast(t('Could not save'))}};
A.apnext=btn=>step(btn.dataset.id,1);
A.apprev=btn=>step(btn.dataset.id,-1);

const walkForm=l=>`<details><summary>${t('Add walk-in patient')}</summary>${l.book?.count?`<form id="fWalk" class="grid" data-id="${l.id}" style="gap:8px">
 <label>${t('Patient name')}<input id="wname" required minlength="2" maxlength="60"></label>
 <label>${t('Mobile number (optional)')}<input id="wmob" type="tel" inputmode="numeric" pattern="[0-9]{10}"></label>
 <div class="two"><label>${t('Age')}<input id="wage" type="number" min="0" max="120" required></label><label>${t('Gender')}<select id="wgen" required><option value="">${t('Select')}</option>${Object.entries(G).map(([k,v])=>`<option value="${k}">${t(v)}</option>`).join('')}</select></label></div>
 <label>${t('Village / town')}<input id="wvil" required minlength="2" maxlength="60"></label>
 <label>${t('Visit type')}<select id="wvt">${Object.entries(VT).map(([k,v])=>`<option value="${k}">${t(v)}</option>`).join('')}</select></label>
 <label>${t('Problem / reason')}<textarea id="wwhy" maxlength="200"></textarea></label>
 <button class="btn full">${t('Give token')}</button></form>`:`<div class="note">${t('Save booking timings first')}</div>`}</details>`;

F.fWalk=async form=>{const id=form.dataset.id,l=find(id),u=me();if(!l||!u||l.ownerId!==u.id||!l.book||busy.has(id))return;
 const v=i=>(document.getElementById(i)?.value||'').trim();
 const name=v('wname'),mobile=v('wmob'),age=v('wage'),gender=v('wgen'),village=v('wvil');
 if(name.length<2||age===''||!(+age>=0&&+age<=120)||!G[gender]||village.length<2||(mobile&&!/^[0-9]{10}$/.test(mobile))){toast(t('Please fill age, gender and village'));return}
 busy.add(id);let done=null;
 try{const date=ymd(new Date()),d=new Date(),cur=d.getHours()*60+d.getMinutes();
  const used=new Set((await rows('slots',['listingId',id],['date',date])).map(x=>x.id));
  const free=[];times(l.book).forEach((time,slot)=>{for(let k=1;k<=l.book.cap;k++){const key=`${id}_${date}_${slot}_${k}`,token=slot*l.book.cap+k;if(!used.has(key)&&token>qnow)free.push({key,slot,k,token,time})}});
  // prefer a time that has not passed yet, so online patients keep their order
  const pickFrom=[...free.filter(x=>mins(x.time)+l.book.mins>cur),...free.filter(x=>mins(x.time)+l.book.mins<=cur)];
  for(const x of pickFrom.slice(0,3)){const w=writeBatch(fdb);
   w.set(doc(fdb,'appts',x.key),{listingId:id,ownerId:u.id,by:u.id,walkin:true,name,mobile,date,slot:x.slot,seat:x.k,token:x.token,time:x.time,people:1,created:Date.now(),age:Math.round(+age),gender,village,visit:v('wvt'),reason:v('wwhy').slice(0,200)});
   w.set(doc(fdb,'slots',x.key),{listingId:id,date});
   try{await w.commit();done=x;break}catch(e){if(e.code!=='permission-denied')break}}
  if(done)toast(`${t('Token')}: ${done.token} · ${name}`);else toast(t(pickFrom.length?'Could not save':'No free token left today'));
  if(done)day[id]=date}catch(e){toast(t('Could not save'))}
 busy.delete(id);if(done)load(id)};

async function load(id){const box=document.getElementById('appt');const l=find(id);if(!box||!l)return;
 const u=me(),b=l.book||{},mine=!!(u&&u.id===l.ownerId),today=ymd(new Date());
 const head=`<b>${isDine(l)?t('Book a table'):t('Book an appointment')}</b>`;
 if(!mine&&!b.on){box.remove();return}
 if(!u){box.innerHTML=head+`<button class="btn full" data-act="portal" data-p="customer">${t('Log in')}</button>`;return}
 try{
  if(mine){const list=(await rows('appts',['ownerId',u.id],['listingId',id])).filter(a=>a.date>=today).sort((x,y)=>(x.date+x.time).localeCompare(y.date+y.time)||x.token-y.token);
   box.innerHTML=head+`<details ${b.on?'':'open'}><summary>${t('Booking timings')}</summary>${setupForm(l,b)}</details>${isClinic(l)?`<div id="apq" class="apq" data-id="${id}" data-owner="1"></div>${walkForm(l)}`:''}${ownerView(l,list)}`;
   if(isClinic(l))watchQ(id);return}
  if(!isUser()){box.remove();return}
  const days=[...Array(DAYS)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()+i);return d})
   .filter(d=>d.toLocaleDateString('en-US',{weekday:'long'})!==l.woff);
  const date=days.some(d=>ymd(d)===pick[id])?pick[id]:ymd(days[0]);pick[id]=date;
  const [taken,own]=await Promise.all([rows('slots',['listingId',id],['date',date]),rows('appts',['by',u.id],['listingId',id])]);
  const used=new Set(taken.map(x=>x.id));const now=new Date(),cur=now.getHours()*60+now.getMinutes();
  const opts=times(b).map((tm,i)=>{if(date===today&&mins(tm)<=cur)return '';let free=0;for(let k=1;k<=b.cap;k++)if(!used.has(`${id}_${date}_${i}_${k}`))free++;
   return free?`<option value="${i}">${tm}${b.cap>1?' ('+free+' '+t('left')+')':''}</option>`:''}).join('');
  const has=own.some(a=>a.date===date);
  const nowAt=isClinic(l)?`<div id="apq" class="apq" data-id="${id}" data-token="${own.find(a=>a.date===today)?.token||''}"></div>`:'';
  box.innerHTML=head+nowAt+own.filter(a=>a.date>=today).map(a=>line(a,0,l)).join('')+
   `<label>${t('Booking date')}<select id="apdate" data-ch="apdate" data-id="${id}">${days.map(d=>`<option value="${ymd(d)}" ${ymd(d)===date?'selected':''}>${d.toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'})}</option>`).join('')}</select></label>`+
   (has?`<div class="note">${t('You already have a booking on this day')}</div>`:!opts?`<div class="note">${t('No free slots on this day')}</div>`:
   `<form id="fAppt" class="grid" data-id="${id}" style="gap:8px"><label>${t('Time slot')}<select id="apslot">${opts}</select></label>
   <label>${isClinic(l)?t('Patient name'):t('Your name')}<input id="apname" required minlength="2" maxlength="60" value="${esc(u.name||'')}"></label>
   <label>${t('Mobile number')}<input id="apmob" type="tel" inputmode="numeric" pattern="[0-9]{10}" required value="${esc(u.mobile||'')}"></label>
   ${isClinic(l)?`<div class="two"><label>${t('Age')}<input id="apage" type="number" min="0" max="120" required></label><label>${t('Gender')}<select id="apgen" required><option value="">${t('Select')}</option>${Object.entries(G).map(([k,v])=>`<option value="${k}">${t(v)}</option>`).join('')}</select></label></div>
   <label>${t('Village / town')}<input id="apvil" required minlength="2" maxlength="60"></label>
   <label>${t('Visit type')}<select id="apvt">${Object.entries(VT).map(([k,v])=>`<option value="${k}">${t(v)}</option>`).join('')}</select></label>
   <label>${t('Problem / reason')}<textarea id="apwhy" maxlength="200"></textarea></label>
   <div class="note">${t('These details are shared only with this hospital or clinic')}</div>`:''}
   ${isDine(l)?`<label>${t('Number of people')}<input id="appeople" type="number" min="1" max="20" value="2" required></label>`:''}
   <button class="btn full">${t('Get token')}</button></form>`);
  if(isClinic(l))watchQ(id);
 }catch(e){console.error('appt',(e&&e.code)||'error');box.innerHTML=head+`<div class="muted">${t('Booking is not available right now')}</div>`}}

CH.apdate=el=>{pick[el.dataset.id]=el.value;load(el.dataset.id)};

F.fApptSet=async form=>{const l=find(form.dataset.id);if(!l||l.ownerId!==S.user.id)return;const v=i=>document.getElementById(i).value;
 const book={on:document.getElementById('apon').checked,s1:v('aps1'),e1:v('ape1'),s2:v('aps2'),e2:v('ape2'),mins:Math.round(+v('apmins')),cap:Math.round(+v('apcap'))};
 book.count=times(book).length;
 if(!book.count||book.count>100){toast(t('Please check the timings'));return}
 try{await updateDoc(doc(fdb,'listings',l.id),{book});l.book=book;toast(t('Booking timings saved'));render()}catch(e){toast(t('Could not save'))}};

const busy=new Set();
F.fAppt=async form=>{const id=form.dataset.id,l=find(id),u=me();if(!l||!u||!l.book||busy.has(id))return;
 const v=i=>(document.getElementById(i)?.value||'').trim();
 const date=pick[id],slot=+v('apslot'),name=v('apname'),mobile=v('apmob'),time=times(l.book)[slot];
 if(!time||name.length<2||!/^[0-9]{10}$/.test(mobile)){toast(t('Please fill name and 10 digit mobile'));return}
 let extra={};
 if(isClinic(l)){const age=v('apage'),gender=v('apgen'),village=v('apvil');
  if(age===''||!(+age>=0&&+age<=120)||!G[gender]||village.length<2){toast(t('Please fill age, gender and village'));return}
  extra={age:Math.round(+age),gender,village,visit:v('apvt'),reason:v('apwhy').slice(0,200)}}
 busy.add(id);let done=null;
 // try each seat in the slot; a seat already taken is refused by the rules
 for(let k=1;k<=l.book.cap&&!done;k++){const key=`${id}_${date}_${slot}_${k}`;const token=slot*l.book.cap+k;
  const w=writeBatch(fdb);
  w.set(doc(fdb,'appts',key),{listingId:id,ownerId:l.ownerId,by:u.id,name,mobile,date,slot,seat:k,token,time,people:+v('appeople')||1,created:Date.now(),...extra});
  w.set(doc(fdb,'slots',key),{listingId:id,date});
  w.set(doc(fdb,'apptlocks',`${id}_${date}_${u.id}`),{appt:key});
  try{await w.commit();done={token,time}}catch(e){if(e.code!=='permission-denied')break}}
 busy.delete(id);
 if(done){toast(`${t('Your token number is')} ${done.token} · ${done.time}`);notify(l.ownerId,`नवीन बुकिंग: ${l.title} · ${date} ${done.time} · टोकन ${done.token} · ${name}`)}
 else toast(t('Booking failed. Please choose another slot'));
 load(id)};

const drop=a=>{const w=writeBatch(fdb);w.delete(doc(fdb,'appts',a.id));w.delete(doc(fdb,'slots',a.id));if(!a.walkin)w.delete(doc(fdb,'apptlocks',`${a.listingId}_${a.date}_${a.by}`));return w.commit()};
A.apcancel=async btn=>{const u=me(),id=btn.dataset.l,l=find(id);if(!u||!l||!confirm(t('Cancel this booking?')))return;
 const mine=u.id===l.ownerId;
 try{const a=(await rows('appts',[mine?'ownerId':'by',u.id],['listingId',id])).find(x=>x.id===btn.dataset.id);if(!a)return;
  await drop(a);toast(t('Booking cancelled'));
  if(!a.walkin)notify(mine?a.by:l.ownerId,`बुकिंग रद्द: ${l.title} · ${a.date} ${a.time} · टोकन ${a.token}`)}catch(e){toast(t('Could not cancel'))}
 load(id)};

/* Used by Delete account: removes this person's bookings */
export async function dropMyAppts(uid){for(const a of await rows('appts',['by',uid]))await drop(a)}
