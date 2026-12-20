// GharDar Founder / Admin dashboard. Every action is also checked again by the Firestore security rules.
import {epapers,CATS,S,V,A,F,CH,t,esc,inr,dt,db,me,DB,go,render,topbar,statusPill,placeOf,stateOf,expAt,isFeat,toast,uid,now,DAY,fdb,doc,setDoc,updateDoc,deleteDoc,onErr,notify,logAct,can,isFounder,PERMS,userById,catName,subName,imgs} from './core.js';

const TABS=[['overview','Overview',()=>true],['listings','Listings',()=>can('listings')],['users','Users',()=>can('users')],['reports','Reports',()=>can('reports')],['requests','Requests',()=>can('reports')],['pics','Photos',()=>can('listings')],['notices','Notices',()=>true],['plans','Plans',()=>can('plans')],['payments','Payments',()=>can('payments')],['notify','Notify',()=>can('notify')],['admins','Admins',()=>isFounder()],['logs','Logs',()=>isFounder()],['settings','Settings',()=>isFounder()]];
const ownerName=id=>(userById(id)||{}).name||'Owner';
const confirmTap=(b,label)=>{if(!b.dataset.sure){b.dataset.sure='1';const old=b.textContent;b.textContent='Tap again to confirm';setTimeout(()=>{b.dataset.sure='';b.textContent=old},3000);return false}return true};

import {feedBtn,feedMore,feedReset,feedState,syncListing,dropListing,ADMC} from './core.js';
const MOD_ICON={listings:'📋',users:'👥',reports:'🚩',requests:'🙋',pics:'📷',notices:'📢',plans:'💎',payments:'💳',notify:'🔔',admins:'🛡️',logs:'🕘',settings:'⚙️'};
const MOD_BADGE={
 listings:()=>ADMC.pending+' pending',
 users:()=>db().users.filter(u=>u.role==='owner'||u.role==='customer').length+' members',
 reports:()=>db().reports.length+' open',
 plans:()=>db().plans.length+' plans',
 payments:()=>db().payments.filter(p=>p.status==='pending').length+' to verify',
 notify:()=>'Send a message',
 admins:()=>db().users.filter(u=>u.role==='admin').length+' admins',
 logs:()=>db().adminLogs.length+' entries',
 settings:()=>'Prices and links'};
const homeMenu=()=>`<h3>Modules</h3><div class="adm-menu">${TABS.filter(x=>x[0]!=='overview'&&x[2]()).map(x=>`<button class="adm-mi" data-act="atab" data-v="${x[0]}"><span class="adm-ico">${MOD_ICON[x[0]]||'•'}</span><b>${x[1]}</b><small>${MOD_BADGE[x[0]]?MOD_BADGE[x[0]]():''}</small></button>`).join('')}</div>`;
V.admin=()=>{const avail=TABS.filter(x=>x[2]());if(!avail.some(x=>x[0]===S.tab))S.tab='overview';
 const home=S.tab==='overview';const body=(V['a_'+S.tab]||V.a_overview)();const cur=avail.find(x=>x[0]===S.tab);
 const head=home?`<div class="adm-hero"><span class="adm-kicker">${isFounder()?'Founder':'Admin'} access</span><h2>WELCOME, ${isFounder()?'FOUNDER':'ADMINISTRATOR'}</h2><span class="pill ok">● Online</span></div>`
  :`<div class="adm-sub"><button class="btn ghost sm" data-act="atab" data-v="overview">← Home</button><b class="adm-subt">${cur?cur[1]:''}</b></div><div class="tabs">${avail.map(x=>`<button class="${S.tab===x[0]?'on':''}" data-act="atab" data-v="${x[0]}">${x[1]}</button>`).join('')}</div>`;
 return topbar(isFounder()?'Founder dashboard':'Admin dashboard')+`<main>${head}${body}<button class="btn bad full" data-act="logout">${t('Log out')}</button></main>`};
A.atab=b=>{S.tab=b.dataset.v;render()};
A.astat=b=>{const d=b.dataset;S.tab=d.tab;if(d.l)S.ltab=d.l;if(d.u)S.utab=d.u;if(d.p)S.ptab=d.p;render()};

/* ----- Overview: only real records. Revenue counts only payments with status "verified". ----- */
V.a_overview=()=>{const D=db();const ls=D.listings,us=D.users.filter(u=>u.role);const ver=D.payments.filter(p=>p.status==='verified');const rev=ver.reduce((a,p)=>a+(+p.amount||0),0);
 const c=s=>ls.filter(l=>stateOf(l)===s).length;
 return `<div class="adm-slides">${can('listings')?`<button class="stat adm-slide" data-act="astat" data-tab="listings" data-l="pending"><b>${ADMC.pending}</b>Listings pending</button><button class="stat adm-slide" data-act="astat" data-tab="listings" data-l="approved"><b>${ADMC.live}</b>Live listings</button>`:''}
 ${can('users')?`<button class="stat adm-slide" data-act="astat" data-tab="users" data-u="customer"><b>${us.filter(u=>u.role==='customer').length}</b>Customers</button><button class="stat adm-slide" data-act="astat" data-tab="users" data-u="owner"><b>${us.filter(u=>u.role==='owner').length}</b>Owners</button>`:''}
 ${can('reports')?`<button class="stat adm-slide" data-act="astat" data-tab="reports"><b>${D.reports.length}</b>Open reports</button>`:''}
 ${can('payments')?`<button class="stat adm-slide" data-act="astat" data-tab="payments" data-p="pending"><b>${D.payments.filter(p=>p.status==='pending').length}</b>Payments to verify</button><button class="stat adm-slide" data-act="astat" data-tab="payments" data-p="verified"><b>${inr(rev)}</b>Verified revenue (${ver.length} payments)</button>`:''}</div>
 ${homeMenu()}<div class="note">Revenue shows only payments you have marked as verified. Nothing here is estimated.</div>
 ${can('payments')&&ver.length?`<h3>Recent verified payments</h3>${ver.sort((a,b)=>(b.verifiedAt||0)-(a.verifiedAt||0)).slice(0,10).map(p=>`<div class="card pad row sp"><div><b>${esc(p.planName)}</b><div class="muted">${esc(p.ownerName)} · ${dt(p.verifiedAt)}</div></div><b>${inr(p.amount)}</b></div>`).join('')}`:''}`};

/* ----- Listings ----- */
const LT=[['pending','Pending'],['approved','Live'],['rejected','Rejected'],['suspended','Suspended'],['expired','Expired'],['all','All']];
const det=l=>`<details class="ldet"><summary>Full details (check before approve)</summary>
<div class="grid" style="gap:6px;margin-top:8px">
${l.cat==='svc_biz'?'<div class="note">Business ad. Free for the first 3 months after approval.</div>':''}
<div><b>Category:</b> ${esc(catName(l.cat||''))}</div>${l.regNo?`<div><b>Reg / licence no:</b> ${esc(l.regNo)}</div>`:''}${l.declared?'<div><b>Declaration:</b> ✔ ticked</div>':''}
${l.kind==='service'?`<div><b>Types:</b> ${esc((l.subs||[]).map(x=>subName(l.cat,x)).join(', ')||'-')}</div>`:`<div><b>BHK:</b> ${esc(l.bhk?String(l.bhk):'-')} · <b>Furnishing:</b> ${esc(l.furn||'-')}</div>`}
<div><b>Area:</b> ${esc(placeOf(l)||'-')}</div>
<div><b>Address:</b> ${esc(l.address||'-')}</div>
<div><b>Owner mobile:</b> ${esc((userById(l.ownerId)||{}).mobile||'-')}</div>
${l.rent?`<div><b>Price:</b> ${inr(l.rent)}${l.unit?' '+esc(l.unit):''}</div>`:(l.cat==='svc_biz'?'':'<div><b>Price:</b> not set (free ad)</div>')}
<div><b>Description:</b> ${esc(l.desc||'-')}</div>
<div class="row" style="flex-wrap:wrap;gap:6px">${imgs(l).slice(0,4).map(s=>`<img src="${s}" alt="" style="width:96px;height:72px;object-fit:cover;border-radius:10px">`).join('')}</div>
</div></details>`;
V.a_listings=()=>{const tab=S.ltab||'pending';const fk='adm:'+tab;if(!feedState(fk).loaded&&!feedState(fk).busy)feedMore(fk);const ls=db().listings.filter(l=>tab==='all'||stateOf(l)===tab).sort((a,b)=>(b.created||0)-(a.created||0));
 return `<div class="tabs">${LT.map(x=>`<button class="${tab===x[0]?'on':''}" data-act="ltab" data-v="${x[0]}">${x[1]}</button>`).join('')}</div>
 ${ls.map(l=>{const s=stateOf(l);return `<div class="card pad grid" style="gap:8px"><div class="row sp"><b class="grow">${esc(l.title)}</b>${statusPill(l)}</div><div class="muted">${l.cat==='svc_biz'&&!l.rent?'':inr(l.rent)+' · '}${esc(placeOf(l))} · ${esc(ownerName(l.ownerId))}</div>
 <div class="muted">${s==='approved'||s==='expired'?'Expires '+dt(expAt(l))+(isFeat(l)?' · Featured till '+dt(l.featuredUntil):''):''}${l.rejectReason?' Reason: '+esc(l.rejectReason):''}</div>
 ${det(l)}<div class="row"><button class="btn ghost sm" data-act="open" data-id="${l.id}">View</button>
 ${s!=='approved'?`<button class="btn sm" data-act="lapprove" data-id="${l.id}">Approve</button>`:`<button class="btn ghost sm" data-act="lextend" data-id="${l.id}">+30 days</button>`}
 ${s==='approved'?`<button class="btn bad sm" data-act="lsuspend" data-id="${l.id}">Suspend</button>`:''}<button class="btn bad sm" data-act="ldel" data-id="${l.id}">Remove</button></div>
 ${s==='pending'||s==='approved'?`<div class="row"><select id="rr_${l.id}" style="flex:1"><option>Incomplete details</option><option>Photos missing or unclear</option><option>Looks fake or duplicate</option><option>Wrong price or location</option></select><button class="btn bad sm" data-act="lreject" data-id="${l.id}">Reject</button></div>`:''}</div>`}).join('')||(feedState(fk).loaded?'<div class="empty">Nothing here.</div>':'')}${feedBtn(fk)}<button class="btn ghost full" data-act="feedrefresh" data-v="${fk}">⟳ ताजी यादी आणा</button>`};
A.ltab=b=>{S.ltab=b.dataset.v;render()};
const L=id=>db().listings.find(x=>x.id===id);
A.lapprove=b=>{const l=L(b.dataset.id);const free=l.cat==='svc_biz'?(db().settings.bizFreeDays||90):(db().settings.freeDays||90);l.status='approved';l.rejectReason='';if(!(l.expiresAt>now()))l.expiresAt=now()+free*DAY;DB.save();notify(l.ownerId,`Your listing "${l.title}" is approved and live until ${dt(l.expiresAt)}.`);logAct('approve listing',l.id,l.title);render()};
A.lreject=b=>{const l=L(b.dataset.id);const r=document.getElementById('rr_'+l.id).value;l.status='rejected';l.rejectReason=r;DB.save();notify(l.ownerId,`Your listing "${l.title}" was rejected: ${r}. You can edit and submit it again.`);logAct('reject listing',l.id,r);render()};
A.lsuspend=b=>{const l=L(b.dataset.id);l.status='suspended';DB.save();notify(l.ownerId,`Your listing "${l.title}" was suspended by the GharDar team.`);logAct('suspend listing',l.id,l.title);render()};
A.lextend=b=>{const l=L(b.dataset.id);l.expiresAt=Math.max(now(),expAt(l))+30*DAY;DB.save();notify(l.ownerId,`Your listing "${l.title}" was extended until ${dt(l.expiresAt)}.`);logAct('extend listing',l.id,'+30 days');render()};
A.ldel=b=>{if(!confirmTap(b))return;const l=L(b.dataset.id);if(!l)return;db().listings=db().listings.filter(x=>x.id!==l.id);dropListing(l.id);db().reports=db().reports.filter(r=>r.listingId!==l.id);DB.save();notify(l.ownerId,`Your listing "${l.title}" was removed by the GharDar team.`);logAct('remove listing',l.id,l.title);render()};

/* ----- Users ----- */
V.a_users=()=>{const tab=S.utab||'owner';const q=(S.uq||'').toLowerCase();const us=db().users.filter(u=>u.role===tab&&(!q||((u.name||'')+(u.email||'')+(u.mobile||'')).toLowerCase().includes(q)));
 return `<div class="tabs"><button class="${tab==='owner'?'on':''}" data-act="utab" data-v="owner">Owners</button><button class="${tab==='customer'?'on':''}" data-act="utab" data-v="customer">Customers</button></div>
 <input id="uq" placeholder="Search name, email, mobile" value="${esc(S.uq||'')}">
 ${us.map(u=>`<div class="card pad grid" style="gap:6px"><div class="row sp"><b>${esc(u.name)}</b>${u.verified?'<span class="pill ok">✔ Verified</span>':''}${u.blocked?'<span class="pill bad">Blocked</span>':''}</div><div class="muted">+91 ${esc(u.mobile||'')} · ${esc(u.email||'')}</div>
 <div class="row">${(u.role==='owner'||db().listings.some(l=>l.ownerId===u.id))?`<button class="btn ghost sm" data-act="verify" data-id="${u.id}">${u.verified?'Remove verification':'Verify provider'}</button>`:''}<button class="btn ${u.blocked?'ghost':'bad'} sm" data-act="block" data-id="${u.id}">${u.blocked?'Unblock':'Block'}</button></div></div>`).join('')||'<div class="empty">No users.</div>'}`};
A.utab=b=>{S.utab=b.dataset.v;render()};
CH['input:uq']=el=>{S.uq=el.value;const p=el.selectionStart;render();const n=document.getElementById('uq');if(n){n.focus();n.setSelectionRange(p,p)}};
A.verify=b=>{const u=userById(b.dataset.id);u.verified=!u.verified;updateDoc(doc(fdb,'profiles',u.id),{verified:u.verified}).catch(onErr);notify(u.id,u.verified?'Your owner account is now verified.':'Your owner verification was removed.');logAct(u.verified?'verify owner':'unverify owner',u.id,u.name);render()};
A.block=b=>{const u=userById(b.dataset.id);u.blocked=!u.blocked;updateDoc(doc(fdb,'users',u.id),{blocked:u.blocked}).catch(onErr);logAct(u.blocked?'block user':'unblock user',u.id,u.name);render()};

/* ----- Reports ----- */
V.a_reports=()=>{const rs=db().reports.slice().sort((a,b)=>b.date-a.date);
 return rs.map(r=>{const l=L(r.listingId);return `<div class="card pad grid" style="gap:6px"><b>${esc(r.kind==='user'?'👤 User report: '+(r.userName||'')+(r.listingTitle?' · '+r.listingTitle:''):(l?l.title:(r.listingTitle||'Listing removed')))}</b><div>${esc(r.reason)}</div><div class="muted">By ${esc(r.byName||'customer')} · ${dt(r.date)}</div>
 <div class="row">${l?`<button class="btn ghost sm" data-act="open" data-id="${l.id}">View</button>`:''}${l&&can('listings')?`<button class="btn bad sm" data-act="rsuspend" data-id="${l.id}" data-rid="${r.id}">Suspend listing</button>`:''}<button class="btn ghost sm" data-act="rdismiss" data-id="${r.id}">Dismiss</button></div></div>`}).join('')||'<div class="empty">No reports.</div>'};
V.a_requests=()=>{const rs=(db().requests||[]).slice().sort((a,b)=>b.date-a.date);
 return rs.map(r=>{const where=[r.area,r.city,r.district].filter(Boolean).join(', ');return `<div class="card pad grid" style="gap:6px"><b>${esc(catName(r.svc)||r.svc)}</b>${r.photo?`<img src="${esc(r.photo)}" alt="" style="max-width:100%;border-radius:10px">`:''}<div>${esc(r.what)}</div><div class="muted">${esc(r.byName||'Customer')} · +91 ${esc(r.mobile)} · ${dt(r.date)}</div>${where?`<div class="muted">📍 ${esc(where)}</div>`:''}${r.budget?`<div class="muted">Budget: ${inr(r.budget)}</div>`:''}<div class="row"><input id="rqn-${r.id}" placeholder="Note for customer" value="${esc(r.note||'')}" style="flex:1"><button class="btn ghost sm" data-act="rqnote" data-id="${r.id}">Save note</button></div><div class="row"><span class="pill ${r.status==='done'?'ok':'warn'}">${r.status==='done'?'Done':'Open'}</span><a class="btn navy sm" href="tel:+91${esc(r.mobile)}">Call</a><a class="btn ghost sm" target="_blank" rel="noopener" href="https://wa.me/91${esc(r.mobile)}">WhatsApp</a><button class="btn ghost sm" data-act="rqstatus" data-id="${r.id}" data-v="${r.status==='done'?'open':'done'}">${r.status==='done'?'Reopen':'Mark done'}</button><button class="btn bad sm" data-act="rqdone" data-id="${r.id}">Remove</button></div></div>`}).join('')||'<div class="empty">No requests yet.</div>'};
A.rqstatus=b=>{const id=b.dataset.id,v=b.dataset.v;const r=(db().requests||[]).find(x=>x.id===id);
 updateDoc(doc(fdb,'requests',id),{status:v}).then(()=>{if(v==='done'&&r)notify(r.by,`तुमची सेवा विनंती पूर्ण झाली आहे: ${catName(r.svc)}.`)}).catch(onErr)};
A.rqnote=b=>{const id=b.dataset.id;const el=document.getElementById('rqn-'+id);const r=(db().requests||[]).find(x=>x.id===id);const v=(el?el.value:'').trim().slice(0,300);updateDoc(doc(fdb,'requests',id),{note:v}).then(()=>{toast('Note saved');if(v&&r)notify(r.by,`तुमच्या सेवा विनंतीवर नवीन नोंद: ${v.slice(0,200)}`)}).catch(onErr)};
A.rqdone=b=>{if(!confirmTap(b))return;deleteDoc(doc(fdb,'requests',b.dataset.id)).then(()=>toast('Request removed')).catch(onErr)};
A.rdismiss=b=>{db().reports=db().reports.filter(r=>r.id!==b.dataset.id);DB.save();logAct('dismiss report',b.dataset.id,'');render()};
A.rsuspend=b=>{const l=L(b.dataset.id);if(l){l.status='suspended';DB.save();notify(l.ownerId,`Your listing "${l.title}" was suspended after a report.`);logAct('suspend listing (report)',l.id,l.title)}db().reports=db().reports.filter(r=>r.id!==b.dataset.rid);DB.save();render()};

/* ----- Plans ----- */
const DEFAULT_PLANS=[['7-day Featured Listing','featured',7,99],['15-day Featured Listing','featured',15,149],['30-day Featured Listing','featured',30,199],['Monthly Broker Plan','broker',30,499]];
V.a_plans=()=>{const ps=db().plans.slice().sort((a,b)=>a.price-b.price);
 return `<div class="note">Plans are what owners can buy. Prices and days are yours to set. Owners pay by UPI and you verify each payment in the Payments tab.</div>
 ${!ps.length?`<button class="btn full" data-act="pldefault">Add the four plans from my spec (₹99, ₹149, ₹199, ₹499)</button>`:''}
 ${ps.map(p=>`<div class="card pad grid" style="gap:8px"><label>Name<input id="pl_${p.id}_name" value="${esc(p.name)}"></label><div class="two"><label>Days<input id="pl_${p.id}_days" inputmode="numeric" value="${p.days}"></label><label>Price (₹)<input id="pl_${p.id}_price" inputmode="numeric" value="${p.price}"></label></div>
 <label>Type<select id="pl_${p.id}_kind"><option value="featured" ${p.kind==='featured'?'selected':''}>Featured listing</option><option value="renew" ${p.kind==='renew'?'selected':''}>Listing renewal</option><option value="broker" ${p.kind==='broker'?'selected':''}>Broker subscription</option></select></label>
 <label class="chk"><input type="checkbox" id="pl_${p.id}_on" ${p.active!==false?'checked':''}> Available to owners</label><button class="btn sm" data-act="plsave" data-id="${p.id}">Save plan</button></div>`).join('')}
 <h3>New plan</h3><form id="fPlan" class="grid"><label>Name<input id="npname" required></label><div class="two"><label>Days<input id="npdays" inputmode="numeric" required></label><label>Price (₹)<input id="npprice" inputmode="numeric" required></label></div>
 <label>Type<select id="npkind"><option value="featured">Featured listing</option><option value="renew">Listing renewal</option><option value="broker">Broker subscription</option></select></label><button class="btn full">Add plan</button></form>`};
A.pldefault=()=>{DEFAULT_PLANS.forEach(p=>db().plans.push({id:uid(),name:p[0],kind:p[1],days:p[2],price:p[3],active:true}));DB.save();logAct('add default plans','','');render()};
A.plsave=b=>{const id=b.dataset.id,p=db().plans.find(x=>x.id===id),g=k=>document.getElementById(`pl_${id}_${k}`);const days=+g('days').value,price=+g('price').value;if(!(days>0)||!(price>=0)){toast('Enter valid days and price');return}
 p.name=g('name').value.trim();p.days=days;p.price=price;p.kind=g('kind').value;p.active=g('on').checked;DB.save();logAct('edit plan',id,p.name+' '+price);toast('Plan saved')};
F.fPlan=()=>{const g=i=>document.getElementById(i).value.trim();db().plans.push({id:uid(),name:g('npname'),kind:g('npkind'),days:+g('npdays'),price:+g('npprice'),active:true});DB.save();logAct('add plan','',g('npname'));render()};

/* ----- Payments: manual verification. Verifying applies the plan to the listing or the owner. ----- */
const PT=[['pending','To verify'],['verified','Verified'],['rejected','Rejected']];
V.a_payments=()=>{const tab=S.ptab||'pending';const ps=db().payments.filter(p=>p.status===tab).sort((a,b)=>b.createdAt-a.createdAt);
 return `<div class="tabs">${PT.map(x=>`<button class="${tab===x[0]?'on':''}" data-act="ptab" data-v="${x[0]}">${x[1]}</button>`).join('')}</div>
 ${ps.map(p=>`<div class="card pad grid" style="gap:6px"><div class="row sp"><b>${esc(p.planName)}</b><b>${inr(p.amount)}</b></div><div class="muted">${esc(p.ownerName)} · ${dt(p.createdAt)}${p.listingTitle?' · '+esc(p.listingTitle):''}</div><div>UPI reference: <b>${esc(p.ref)}</b></div>
 ${p.status==='pending'?`<div class="note">Verify only after you see this amount and reference in your bank or UPI app.</div><div class="row"><button class="btn sm" data-act="payok" data-id="${p.id}">Mark verified</button><button class="btn bad sm" data-act="payno" data-id="${p.id}">Reject</button></div>`:`<div class="muted">${p.status==='verified'?'Verified '+dt(p.verifiedAt):'Rejected'}</div>`}</div>`).join('')||'<div class="empty">Nothing here.</div>'}`};
A.ptab=b=>{S.ptab=b.dataset.v;render()};
A.payok=async b=>{const p=db().payments.find(x=>x.id===b.dataset.id);if(!p||p.status!=='pending')return;p.status='verified';p.verifiedBy=S.user.id;p.verifiedAt=now();DB.save();
 try{if(p.kind==='broker'){const o=userById(p.ownerId)||{};const until=Math.max(now(),o.brokerUntil||0)+p.days*DAY;await updateDoc(doc(fdb,'profiles',p.ownerId),{brokerUntil:until});o.brokerUntil=until}
  else{const l=L(p.listingId);if(l){if(p.kind==='featured'){l.featuredUntil=Math.max(now(),l.featuredUntil||0)+p.days*DAY;if(expAt(l)<l.featuredUntil)l.expiresAt=l.featuredUntil}else{l.expiresAt=Math.max(now(),expAt(l))+p.days*DAY}DB.save()}}
  notify(p.ownerId,`Payment of ${inr(p.amount)} for ${p.planName} is verified.`);logAct('verify payment',p.id,p.planName+' '+p.amount)}catch(e){onErr(e)}render()};
A.payno=b=>{const p=db().payments.find(x=>x.id===b.dataset.id);p.status='rejected';p.verifiedBy=S.user.id;p.verifiedAt=now();DB.save();notify(p.ownerId,`Your payment for ${p.planName} could not be verified. Please contact support.`);logAct('reject payment',p.id,p.planName);render()};

/* ----- Notifications ----- */
V.a_notify=()=>`<form id="fNotify" class="grid"><label>Send to<select id="nto"><option value="all">Everyone</option><option value="owner">All owners</option><option value="customer">All customers</option></select></label><label>Message<textarea id="ntext" required maxlength="280"></textarea></label><button class="btn full">Send</button></form>`;
F.fNotify=()=>{const to=document.getElementById('nto').value,tx=document.getElementById('ntext').value.trim();notify(to,tx);logAct('send notification',to,tx);toast('Sent');document.getElementById('ntext').value=''};

/* ----- Admin accounts (Founder only). The Founder role itself can only be set in the Firebase console. ----- */
V.a_admins=()=>{const admins=db().users.filter(u=>u.role==='admin'),cands=db().users.filter(u=>u.role==='customer'||u.role==='owner');
 return `<div class="note">Use a separate email for each admin. Admins can do only what you tick. They can never change roles or become Founder.</div>
 ${admins.map(u=>`<div class="card pad grid" style="gap:8px"><b>${esc(u.name)}</b><div class="muted">${esc(u.email)}</div><div class="perm">${PERMS.map(p=>`<label class="chk"><input type="checkbox" id="pm_${u.id}_${p[0]}" ${(u.perms||{})[p[0]]?'checked':''}> ${p[1]}</label>`).join('')}</div>
 <div class="row"><button class="btn sm" data-act="permsave" data-id="${u.id}">Save permissions</button><button class="btn bad sm" data-act="adminremove" data-id="${u.id}">Remove admin</button></div></div>`).join('')||'<div class="empty">No admins yet.</div>'}
 <h3>Make an admin</h3><form id="fMakeAdmin" class="grid"><label>Registered user<select id="mauser">${cands.map(u=>`<option value="${u.id}">${esc(u.name)} · ${esc(u.email)}</option>`).join('')}</select></label>
 <div class="perm">${PERMS.map(p=>`<label class="chk"><input type="checkbox" id="mp_${p[0]}"> ${p[1]}</label>`).join('')}</div><button class="btn full">Make admin</button></form>`};
const readPerms=pre=>Object.fromEntries(PERMS.map(p=>[p[0],!!document.getElementById(pre+p[0])?.checked]));
F.fMakeAdmin=async()=>{const id=document.getElementById('mauser')?.value;if(!id)return;const perms=readPerms('mp_');try{await updateDoc(doc(fdb,'users',id),{role:'admin',perms});const u=userById(id);u.role='admin';u.perms=perms;logAct('make admin',id,JSON.stringify(perms));toast('Admin created');render()}catch(e){onErr(e)}};
A.permsave=async b=>{const id=b.dataset.id,perms=readPerms(`pm_${id}_`);try{await updateDoc(doc(fdb,'users',id),{perms});userById(id).perms=perms;logAct('change permissions',id,JSON.stringify(perms));toast('Saved')}catch(e){onErr(e)}};
A.adminremove=async b=>{if(!confirmTap(b))return;const id=b.dataset.id;try{await updateDoc(doc(fdb,'users',id),{role:'customer',perms:{}});const u=userById(id);u.role='customer';u.perms={};logAct('remove admin',id,u.name);render()}catch(e){onErr(e)}};

/* ----- Logs and settings (Founder only) ----- */
V.a_logs=()=>`<div class="note">Latest admin actions. Entries cannot be edited or deleted.</div>${db().adminLogs.slice(0,100).map(l=>`<div class="logline"><b>${esc(l.action)}</b> · ${esc(l.byName||'')} (${esc(l.role||'')})<div class="muted">${esc(l.detail||'')} · ${new Date(l.at).toLocaleString('en-IN')}</div></div>`).join('')||'<div class="empty">No actions yet.</div>'}`;
V.a_settings=()=>{const s=db().settings,b=s.banner||{};return `<form id="fSettings" class="grid"><label>Free listing days (how long an approved listing stays live)<input id="sfree" inputmode="numeric" value="${s.freeDays||90}"></label><label>Free listings per owner (0 = no limit)<input id="smax" inputmode="numeric" value="${s.maxFree??3}"></label>
 <div class="card pad grid" style="gap:6px"><b>Property types shown to members (untick to hide)</b>${CATS.map(c=>`<label class="row" style="gap:8px"><input type="checkbox" name="showcat" value="${c[0]}" ${(s.hiddenCats||[]).includes(c[0])?'':'checked'}> ${esc(c[1])}</label>`).join('')}</div><label>E-paper links (one per line: name | https://...)<textarea id="sepapers">${esc(epapers().map(e=>e.name+' | '+e.url).join('\n'))}</textarea></label><label>Your UPI ID for payments<input id="supi" value="${esc(s.upi||'')}" placeholder="name@bank"></label><label>Payment note shown to owners<textarea id="snote">${esc(s.payNote||'')}</textarea></label><div class="card pad grid" style="gap:6px"><b>Home page banner (festival offer)</b><label class="row" style="gap:8px"><input type="checkbox" id="sbon" ${b.on?'checked':''}> Show banner on home</label><input id="sbtitle" placeholder="e.g. Diwali offer" value="${esc(b.title||'')}"><textarea id="sbtext" placeholder="Short detail (optional)">${esc(b.text||'')}</textarea></div><button class="btn full">${t('Save')}</button></form>`};
F.fSettings=async()=>{const g=i=>document.getElementById(i).value.trim();const parseEp=()=>document.getElementById('sepapers').value.split('\n').map(x=>x.split('|').map(v=>v.trim())).filter(a=>a.length===2&&/^https:\/\//.test(a[1])).map(a=>({name:a[0],url:a[1]}));const hiddenCats=[...document.querySelectorAll('input[name=showcat]')].filter(x=>!x.checked).map(x=>x.value);const s={freeDays:+g('sfree')||90,maxFree:g('smax')===''?3:+g('smax'),upi:g('supi'),payNote:g('snote'),hiddenCats,epapers:parseEp(),banner:{on:document.getElementById('sbon').checked,title:g('sbtitle').slice(0,80),text:g('sbtext').slice(0,200)}};try{await setDoc(doc(fdb,'settings','main'),s);db().settings={...db().settings,...s};logAct('change settings','','');toast('Saved')}catch(e){onErr(e)}};

/* ----- Customer photo suggestions: approve before they show on a listing ----- */
V.a_pics=()=>{const ps=(db().pics||[]).filter(p=>p.status==='pending').sort((a,b)=>(a.date||0)-(b.date||0));return ps.map(p=>{const l=db().listings.find(x=>x.id===p.listingId);return `<div class="card pad grid" style="gap:6px"><b>${esc(l?l.title:'Listing')}</b><img src="${esc(p.img)}" alt="" style="max-width:100%;border-radius:10px"><div class="muted">${esc(p.byName||'Customer')} · ${dt(p.date)}</div><div class="row"><button class="btn sm" data-act="picok" data-id="${p.id}" data-by="${esc(p.by)}">Approve</button><button class="btn bad sm" data-act="picno" data-id="${p.id}">Reject</button></div></div>`}).join('')||'<div class="empty">No photo suggestions waiting.</div>'};
A.picok=b=>{updateDoc(doc(fdb,'pics',b.dataset.id),{status:'approved'}).then(()=>{notify(b.dataset.by,'तुमचा सुचवलेला फोटो मंजूर झाला आहे.');toast('Approved')}).catch(onErr)};
A.picno=b=>{updateDoc(doc(fdb,'pics',b.dataset.id),{status:'rejected'}).then(()=>toast('Rejected')).catch(onErr)};

V.a_notices=()=>{const ns=(db().notifs||[]).filter(n=>n.to==='all').slice(0,20);
 return `<div class="card pad grid" style="gap:8px"><b>${t('Send notice')}</b><textarea id="ntext" maxlength="280" placeholder="${t('Write the notice (max 280 characters)')}"></textarea><button class="btn navy" data-act="sendnotice">${t('Send notice')}</button></div>`+ns.map(n=>`<div class="card pad">📢 ${esc(n.text)}<div class="muted">${dt(n.date)}</div></div>`).join('')};
A.sendnotice=()=>{const v=(document.getElementById('ntext')?.value||'').trim();if(!v){toast(t('Write the notice'));return}notify('all',v);toast(t('Notice sent'));render()};
