// Gym memberships. The gym owner manages members; each member sees only their own record.
// The record ID is long and random. It is sent to the member as a link; opening it connects the record to their account.
import {S,V,A,F,CH,t,esc,inr,fdb,db,doc,getDoc,setDoc,updateDoc,deleteDoc,toast,me,go,notify,isUser,topbar,nav,localize} from './core.js';
import {collection,query,where,getDocs} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

export const isGym=l=>l.cat==='svc_biz'&&(l.subs||[]).includes('gym');
const find=id=>db().listings.find(x=>x.id===id);
const rows=async(...w)=>(await getDocs(query(collection(fdb,'gymMembers'),...w.map(([k,v])=>where(k,'==',v))))).docs.map(d=>({...d.data(),id:d.id}));
const ref=id=>doc(fdb,'gymMembers',id);
const el=id=>document.getElementById(id);
const val=id=>(el(id)?.value||'').trim();

/* Dates are kept as yyyy-mm-dd text, so they compare correctly */
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const day=s=>{const[y,m,d]=String(s).split('-').map(Number);return new Date(y,m-1,d)};
export const endDate=(start,months)=>{const s=day(start),e=new Date(s.getFullYear(),s.getMonth()+months,1);
 const last=new Date(e.getFullYear(),e.getMonth()+1,0).getDate();
 e.setDate(Math.min(s.getDate(),last+1)-1);return ymd(e)};
const nextDay=s=>{const d=day(s);d.setDate(d.getDate()+1);return ymd(d)};
const left=m=>Math.round((day(m.end)-day(ymd(new Date())))/864e5);
const shown=s=>day(s).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
const state=m=>{const n=left(m);return n<0?['bad',t('Membership expired')]:n<=7?['warn',t('Ending soon')]:['ok',t('Active member')]};
const pill=m=>{const[c,x]=state(m);return `<span class="pill ${c}">${x}</span>`};

const link=id=>location.origin+location.pathname+'#gym='+id;
const reminder=(l,m)=>[`नमस्कार ${m.name},`,`${l.title} - ${m.plan}`,left(m)<0?`तुमची मेंबरशिप ${shown(m.end)} रोजी संपली आहे.`:`तुमची मेंबरशिप ${shown(m.end)} पर्यंत आहे.`,
 m.due>0?`बाकी फी: ${inr(m.due)}`:'',`तुमची मेंबरशिप येथे पहा: ${link(m.id)}`].filter(Boolean).join('\n');

/* ----- Business page section ----- */
export const gymPlace=l=>{setTimeout(()=>load(l.id),0);return '<section class="card pad grid" id="gym" style="gap:10px"></section>'};
const paint=(box,html)=>{box.innerHTML=localize(html)};
const view={},loaded={}; // owner's chosen filter and loaded members

async function load(id){const box=el('gym'),l=find(id);if(!box||!l)return;const u=me();
 if(!u){paint(box,`<b>${t('Gym membership')}</b><button class="btn full" data-act="portal" data-p="customer">${t('Log in')}</button>`);return}
 try{
  if(u.id===l.ownerId){const list=(await rows(['ownerId',u.id],['listingId',id])).sort((a,b)=>a.end.localeCompare(b.end));
   let upi='';try{const g=await getDoc(doc(fdb,'gyms',id));if(g.exists())upi=g.data().upi||''}catch(e){}
   if(box.isConnected){loaded[id]=list;paint(box,ownerHtml(l,list,upi))}return}
  const own=isUser()?(await rows(['uid',u.id])).filter(m=>m.listingId===id):[];
  const cards=await Promise.all(own.map(memberCard));
  if(box.isConnected)paint(box,cards.join('')||`<b>${t('Gym membership')}</b><div class="muted">${t('Already a member? Ask the gym to send you your membership link on WhatsApp.')}</div>`);
 }catch(e){console.error('gym',(e&&e.code)||'error');paint(box,`<b>${t('Gym membership')}</b><div class="muted">${t('Membership is not available right now')}</div>`)}}

const planList=l=>(((l.bi||{}).gym||{}).plans||[]);
const monthsOf=unit=>/per year/.test(unit)?12:/6 months/.test(unit)?6:/3 months/.test(unit)?3:1;
const FILTERS=[['all','All members',()=>true],['soon','Ending soon',m=>left(m)>=0&&left(m)<=7],['exp','Membership expired',m=>left(m)<0],['due','Fee pending',m=>m.due>0]];

const addForm=l=>{const plans=planList(l);
 return `<details><summary>${t('Add member')}</summary><form id="fGymAdd" class="grid" data-id="${l.id}" style="gap:8px">
 <label>${t('Member name')}<input id="gname" required minlength="2" maxlength="60"></label>
 <label>${t('Mobile number')}<input id="gmob" type="tel" inputmode="numeric" pattern="[0-9]{10}" required></label>
 ${plans.length?`<label>${t('Saved plans')}<select id="gpick" data-ch="gpick" data-id="${l.id}"><option value="">${t('Select')}</option>${plans.map((p,i)=>`<option value="${i}">${esc(p.name)} - ${inr(p.price)}</option>`).join('')}</select></label>`:''}
 <label>${t('Plan name')}<input id="gplan" required maxlength="60"></label>
 <div class="two"><label>${t('Months')}<input id="gmonths" type="number" min="1" max="36" value="1" required></label><label>${t('Fee (₹)')}<input id="gfee" type="number" min="0" max="1000000" required></label></div>
 <div class="two"><label>${t('Start date')}<input id="gstart" type="date" value="${ymd(new Date())}" required></label><label>${t('Paid now (₹)')}<input id="gpaid" type="number" min="0" max="1000000" value="0" required></label></div>
 <button class="btn full">${t('Save member')}</button></form></details>`};

const ownerCard=(l,m)=>`<div class="card pad grid" style="gap:6px"><div class="row sp"><b>${esc(m.name)}</b>${pill(m)}</div>
 <div class="muted">${esc(m.plan)} · ${t('Valid till')}: ${shown(m.end)}</div>
 <div><a href="tel:+91${esc(m.mobile)}">${esc(m.mobile)}</a>${m.due>0?` · <b>${t('Fee pending')}: ${inr(m.due)}</b>`:''}${m.uid?` · ${t('App connected')}`:''}</div>
 <div class="two"><a class="btn navy sm" target="_blank" rel="noopener" href="https://wa.me/91${esc(m.mobile)}?text=${encodeURIComponent(reminder(l,m))}">${t('WhatsApp reminder')}</a><button class="btn ghost sm" data-act="gymrenew" data-id="${m.id}" data-l="${l.id}">${t('Renew')}</button></div>
 <div class="two">${m.due>0?`<button class="btn sm" data-act="gympaid" data-id="${m.id}" data-l="${l.id}">${t('Fee received')}</button>`:''}${m.uid?`<button class="btn ghost sm" data-act="gymunlink" data-id="${m.id}" data-l="${l.id}">${t('Disconnect app')}</button>`:''}<button class="btn bad sm" data-act="gymdel" data-id="${m.id}" data-l="${l.id}">${t('Remove member')}</button></div></div>`;

const ownerHtml=(l,list,upi)=>{const cur=FILTERS.find(f=>f[0]===view[l.id])||FILTERS[0];const d=list.filter(cur[2]);
 return `<b>${t('Gym members')}</b>
 <details><summary>${t('UPI ID for fees')}</summary><form id="fGymUpi" class="grid" data-id="${l.id}" style="gap:8px"><label>${t('Your UPI ID')}<input id="gupi" maxlength="80" placeholder="name@bank" value="${esc(upi)}"></label><div class="note">${t('Fees go straight to this UPI ID. Check your bank before marking a fee as received.')}</div><button class="btn navy full">${t('Save UPI ID')}</button></form></details>
 ${addForm(l)}
 <div class="chips">${FILTERS.map(([v,n,fn])=>`<button class="${cur[0]===v?'on':''}" data-act="gymfilter" data-id="${l.id}" data-v="${v}">${t(n)} (${list.filter(fn).length})</button>`).join('')}</div>
 ${d.map(m=>ownerCard(l,m)).join('')||`<div class="muted">${t('No members here yet')}</div>`}`};

A.gymfilter=b=>{view[b.dataset.id]=b.dataset.v;load(b.dataset.id)};
CH.gpick=s=>{const l=find(s.dataset.id),p=l&&planList(l)[+s.value];if(!p||s.value==='')return;
 el('gplan').value=p.name;el('gfee').value=p.price;el('gpaid').value=p.price;el('gmonths').value=monthsOf(p.unit||'')};

const newId=()=>{const abc='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';return [...crypto.getRandomValues(new Uint8Array(24))].map(n=>abc[n%abc.length]).join('')};
const busy=new Set();
const run=async(key,listingId,fn)=>{if(busy.has(key))return;busy.add(key);
 try{await fn();await load(listingId)}catch(e){console.error('gym',(e&&e.code)||'error');toast(t('Could not save'))}
 busy.delete(key)};

F.fGymAdd=form=>{const id=form.dataset.id,l=find(id),u=me();if(!l||!u||l.ownerId!==u.id)return;
 const name=val('gname'),mobile=val('gmob'),plan=val('gplan'),months=Math.round(+val('gmonths')),price=Math.round(+val('gfee')),paid=Math.round(+val('gpaid')),start=val('gstart');
 if(name.length<2||!/^[0-9]{10}$/.test(mobile)||!plan||!(months>=1&&months<=36)||!(price>=0&&price<=1000000)||!(paid>=0&&paid<=price)||!start){toast(t('Please check the member details'));return}
 if((loaded[id]||[]).some(m=>m.mobile===mobile)&&!confirm(t('This mobile number is already a member. Add again?')))return;
 run('add'+id,id,async()=>{await setDoc(ref(newId()),{listingId:id,ownerId:u.id,uid:'',gym:l.title.slice(0,150),name,mobile,plan,months,price,start,end:endDate(start,months),due:price-paid,created:Date.now()});toast(t('Member added. Now send the WhatsApp reminder.'))})};

F.fGymUpi=form=>{const id=form.dataset.id,u=me(),upi=val('gupi');
 if(upi&&!/^[A-Za-z0-9._-]{2,50}@[A-Za-z0-9.-]{2,30}$/.test(upi)){toast(t('Please check the UPI ID'));return}
 run('upi'+id,id,async()=>{await setDoc(doc(fdb,'gyms',id),{ownerId:u.id,upi});toast(t('Saved'))})};

const member=b=>(loaded[b.dataset.l]||[]).find(m=>m.id===b.dataset.id);
A.gymrenew=b=>{const m=member(b);if(!m||!confirm(`${m.name}: ${t('Renew for the same plan?')} (${m.plan}, ${inr(m.price)})`))return;
 const paid=m.price===0||confirm(t('Is the fee already received? OK = yes, Cancel = no'));
 const today=ymd(new Date()),after=nextDay(m.end),start=after>today?after:today;
 run(m.id,m.listingId,async()=>{await updateDoc(ref(m.id),{start,end:endDate(start,m.months),due:m.due+(paid?0:m.price)});toast(t('Membership renewed'))})};
A.gympaid=b=>{const m=member(b);if(!m||!confirm(`${m.name}: ${inr(m.due)} ${t('received?')}`))return;run(m.id,m.listingId,()=>updateDoc(ref(m.id),{due:0}))};
A.gymunlink=b=>{const m=member(b);if(!m||!confirm(t('Disconnect this member from the app?')))return;run(m.id,m.listingId,()=>updateDoc(ref(m.id),{uid:''}))};
A.gymdel=b=>{const m=member(b);if(!m||!confirm(`${m.name}: ${t('Remove this member?')}`))return;run(m.id,m.listingId,()=>deleteDoc(ref(m.id)))};

/* ----- Member side ----- */
async function memberCard(m){let upi='';try{const g=await getDoc(doc(fdb,'gyms',m.listingId));if(g.exists())upi=g.data().upi||''}catch(e){}
 const n=left(m);
 const pay=m.due>0&&upi?`<a class="btn full" href="upi://pay?pa=${encodeURIComponent(upi)}&pn=${encodeURIComponent(m.gym)}&am=${Number(m.due)}&cu=INR">${t('Pay by UPI')} ${inr(m.due)}</a><div class="muted">UPI ID: ${esc(upi)}</div><div class="muted">${t('The gym will mark it as received after checking.')}</div>`:'';
 return `<div class="card pad grid" style="gap:6px"><div class="row sp"><b>${esc(m.gym)}</b>${pill(m)}</div>
 <div>${esc(m.name)} · ${esc(m.plan)}</div>
 <div>${t('Start date')}: ${shown(m.start)}</div><div>${t('Valid till')}: ${shown(m.end)}</div>
 ${n>=0?`<div><b>${t('Days left')}: ${n+1}</b></div>`:''}
 <div>${m.due>0?`<b>${t('Fee pending')}: ${inr(m.due)}</b>`:t('No fee pending')}</div>${pay}</div>`}

V.mygym=()=>{setTimeout(loadMine,0);return topbar(t('My gym membership'),{back:1})+'<main><div class="grid" id="mygym"></div></main>'+nav()};
async function loadMine(){const box=el('mygym'),u=me();if(!box||!u)return;
 try{const cards=await Promise.all((await rows(['uid',u.id])).map(memberCard));
  if(box.isConnected)paint(box,cards.join('')||`<div class="empty">${t('Already a member? Ask the gym to send you your membership link on WhatsApp.')}</div>`)}
 catch(e){paint(box,`<div class="empty">${t('Membership is not available right now')}</div>`)}}

/* ----- Opening the link the gym sent ----- */
const KEY='rm_gym';
const fromLink=()=>{const m=/^#gym=([A-Za-z0-9]{24})$/.exec(location.hash);if(!m)return false;
 try{localStorage.setItem(KEY,m[1])}catch(e){}history.replaceState(history.state,'',location.pathname+location.search);return true};
if(fromLink())setTimeout(()=>{if(S.user)claimGym();else toast(t('Log in or register to see your gym membership'))},3200);
window.addEventListener('hashchange',()=>{if(fromLink()){if(S.user)claimGym();else toast(t('Log in or register to see your gym membership'))}});

let claiming=false;
export async function claimGym(){let id='';try{id=localStorage.getItem(KEY)||''}catch(e){}
 if(!id||claiming||!isUser())return;claiming=true;const uid=S.user.id;
 const forget=()=>{try{localStorage.removeItem(KEY)}catch(e){}};
 try{await updateDoc(ref(id),{uid});forget();go('mygym');
  try{const m=(await getDoc(ref(id))).data();notify(m.ownerId,`${m.name} यांनी ${m.gym} मेंबरशिप अ‍ॅपमध्ये जोडली`)}catch(e){}}
 catch(e){if(e.code==='permission-denied'||e.code==='not-found'){forget();
   // opening the same link again: the record is already this person's
   let mine=false;try{mine=(await getDoc(ref(id))).data().uid===uid}catch(x){}
   if(mine)go('mygym');else toast(t('This membership link cannot be used. Ask the gym.'))}}
 claiming=false}

/* Used by Delete account: removes the gym records this person owns and disconnects their own memberships */
export async function dropMyGym(uid){
 for(const m of await rows(['ownerId',uid]))await deleteDoc(ref(m.id));
 for(const m of await rows(['uid',uid]))await updateDoc(ref(m.id),{uid:''});
 for(const d of (await getDocs(query(collection(fdb,'gyms'),where('ownerId','==',uid)))).docs)await deleteDoc(d.ref)}
