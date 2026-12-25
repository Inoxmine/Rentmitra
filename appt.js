// Appointment (clinic) and table booking (restaurant/hotel) with time slots and token numbers.
// Each token has a fixed document ID, so two people can never get the same one.
import {S,A,F,CH,t,esc,fdb,db,doc,updateDoc,toast,me,notify,isUser,render} from './core.js';
import {collection,query,where,getDocs,writeBatch} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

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

export const apptPlace=l=>{if(!canBook(l))return '';setTimeout(()=>load(l.id),0);return '<section class="card pad grid" id="appt" style="gap:8px"></section>'};

const setupForm=(l,b)=>`<form id="fApptSet" class="grid" data-id="${l.id}" style="gap:8px">
 <label class="row"><input type="checkbox" id="apon" ${b.on?'checked':''}> <span>${t('Take bookings in GharDar')}</span></label>
 <div class="two"><label>${t('Morning from')}<input id="aps1" type="time" value="${esc(b.s1||'10:00')}" required></label><label>${t('Morning to')}<input id="ape1" type="time" value="${esc(b.e1||'13:00')}" required></label></div>
 <div class="two"><label>${t('Evening from')}<input id="aps2" type="time" value="${esc(b.s2||'')}"></label><label>${t('Evening to')}<input id="ape2" type="time" value="${esc(b.e2||'')}"></label></div>
 <div class="two"><label>${t('Minutes per slot')}<input id="apmins" type="number" min="5" max="240" value="${b.mins||(isDine(l)?60:15)}" required></label><label>${isDine(l)?t('Tables per slot'):t('Patients per slot')}<input id="apcap" type="number" min="1" max="20" value="${b.cap||(isDine(l)?5:1)}" required></label></div>
 <button class="btn navy full">${t('Save booking timings')}</button></form>`;

const line=(a,who)=>`<div class="card pad grid" style="gap:4px"><div class="row sp"><b>${t('Token')} ${a.token}</b><span>${esc(a.date)} · ${esc(a.time)}</span></div>
 ${who?`<div>${esc(a.name)}${a.people>1?' · '+a.people+' '+t('people'):''} · <a href="tel:+91${esc(a.mobile)}">${esc(a.mobile)}</a></div>`:''}
 <button class="btn bad sm" data-act="apcancel" data-id="${a.id}" data-l="${a.listingId}">${t('Cancel booking')}</button></div>`;

async function load(id){const box=document.getElementById('appt');const l=find(id);if(!box||!l)return;
 const u=me(),b=l.book||{},mine=!!(u&&u.id===l.ownerId),today=ymd(new Date());
 const head=`<b>${isDine(l)?t('Book a table'):t('Book an appointment')}</b>`;
 if(!mine&&!b.on){box.remove();return}
 if(!u){box.innerHTML=head+`<button class="btn full" data-act="portal" data-p="customer">${t('Log in')}</button>`;return}
 try{
  if(mine){const list=(await rows('appts',['ownerId',u.id],['listingId',id])).filter(a=>a.date>=today).sort((x,y)=>(x.date+x.time).localeCompare(y.date+y.time)||x.token-y.token);
   box.innerHTML=head+`<details ${b.on?'':'open'}><summary>${t('Booking timings')}</summary>${setupForm(l,b)}</details><b>${t('Upcoming bookings')} (${list.length})</b>${list.map(a=>line(a,1)).join('')||`<div class="muted">${t('No bookings yet')}</div>`}`;return}
  if(!isUser()){box.remove();return}
  const days=[...Array(DAYS)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()+i);return d})
   .filter(d=>d.toLocaleDateString('en-US',{weekday:'long'})!==l.woff);
  const date=days.some(d=>ymd(d)===pick[id])?pick[id]:ymd(days[0]);pick[id]=date;
  const [taken,own]=await Promise.all([rows('slots',['listingId',id],['date',date]),rows('appts',['by',u.id],['listingId',id])]);
  const used=new Set(taken.map(x=>x.id));const now=new Date(),cur=now.getHours()*60+now.getMinutes();
  const opts=times(b).map((tm,i)=>{if(date===today&&mins(tm)<=cur)return '';let free=0;for(let k=1;k<=b.cap;k++)if(!used.has(`${id}_${date}_${i}_${k}`))free++;
   return free?`<option value="${i}">${tm}${b.cap>1?' ('+free+' '+t('left')+')':''}</option>`:''}).join('');
  const has=own.some(a=>a.date===date);
  box.innerHTML=head+own.filter(a=>a.date>=today).map(a=>line(a)).join('')+
   `<label>${t('Booking date')}<select id="apdate" data-ch="apdate" data-id="${id}">${days.map(d=>`<option value="${ymd(d)}" ${ymd(d)===date?'selected':''}>${d.toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'})}</option>`).join('')}</select></label>`+
   (has?`<div class="note">${t('You already have a booking on this day')}</div>`:!opts?`<div class="note">${t('No free slots on this day')}</div>`:
   `<form id="fAppt" class="grid" data-id="${id}" style="gap:8px"><label>${t('Time slot')}<select id="apslot">${opts}</select></label>
   <label>${t('Your name')}<input id="apname" required minlength="2" maxlength="60" value="${esc(u.name||'')}"></label>
   <label>${t('Mobile number')}<input id="apmob" type="tel" inputmode="numeric" pattern="[0-9]{10}" required value="${esc(u.mobile||'')}"></label>
   ${isDine(l)?`<label>${t('Number of people')}<input id="appeople" type="number" min="1" max="20" value="2" required></label>`:''}
   <button class="btn full">${t('Get token')}</button></form>`);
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
 busy.add(id);let done=null;
 // try each seat in the slot; a seat already taken is refused by the rules
 for(let k=1;k<=l.book.cap&&!done;k++){const key=`${id}_${date}_${slot}_${k}`;const token=slot*l.book.cap+k;
  const w=writeBatch(fdb);
  w.set(doc(fdb,'appts',key),{listingId:id,ownerId:l.ownerId,by:u.id,name,mobile,date,slot,seat:k,token,time,people:+v('appeople')||1,created:Date.now()});
  w.set(doc(fdb,'slots',key),{listingId:id,date});
  w.set(doc(fdb,'apptlocks',`${id}_${date}_${u.id}`),{appt:key});
  try{await w.commit();done={token,time}}catch(e){if(e.code!=='permission-denied')break}}
 busy.delete(id);
 if(done){toast(`${t('Your token number is')} ${done.token} · ${done.time}`);notify(l.ownerId,`नवीन बुकिंग: ${l.title} · ${date} ${done.time} · टोकन ${done.token} · ${name}`)}
 else toast(t('Booking failed. Please choose another slot'));
 load(id)};

const drop=a=>{const w=writeBatch(fdb);w.delete(doc(fdb,'appts',a.id));w.delete(doc(fdb,'slots',a.id));w.delete(doc(fdb,'apptlocks',`${a.listingId}_${a.date}_${a.by}`));return w.commit()};
A.apcancel=async btn=>{const u=me(),id=btn.dataset.l,l=find(id);if(!u||!l||!confirm(t('Cancel this booking?')))return;
 const mine=u.id===l.ownerId;
 try{const a=(await rows('appts',[mine?'ownerId':'by',u.id],['listingId',id])).find(x=>x.id===btn.dataset.id);if(!a)return;
  await drop(a);toast(t('Booking cancelled'));
  notify(mine?a.by:l.ownerId,`बुकिंग रद्द: ${l.title} · ${a.date} ${a.time} · टोकन ${a.token}`)}catch(e){toast(t('Could not cancel'))}
 load(id)};

/* Used by Delete account: removes this person's bookings */
export async function dropMyAppts(uid){for(const a of await rows('appts',['by',uid]))await drop(a)}
