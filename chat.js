// GharDar chat: one conversation per enquiry, plus visit requests, user report and block.
import {S,V,A,F,t,esc,db,me,go,topbar,uid,now,fdb,doc,setDoc,updateDoc,onErr,notify,userById,markChatSeen,render,toast} from './core.js';

const enqOf=id=>db().enquiries.find(e=>e.id===id);
const msgsOf=id=>db().messages.filter(m=>m.enq===id).sort((a,b)=>a.date-b.date);
const when=ms=>new Date(ms).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});
const otherOf=e=>S.user.id===e.ownerId?e.customerId:e.ownerId;
const isBlocked=id=>((me()||{}).blockedUsers||[]).includes(id);

V.chatMsgs=()=>{const e=enqOf(S.p.id);if(!e)return '';const ms=msgsOf(e.id);markChatSeen(e.id);
 const mineOwner=S.user.id===e.ownerId;
 const all=[{id:'first',from:e.customerId,kind:'text',text:e.msg,date:e.date},...ms];
 return all.map(m=>{const mine=m.from===S.user.id;let body='';
  if(m.kind==='visit'){const rep=ms.find(x=>x.kind==='visitreply'&&x.ref===m.id);
   body=`<div class="vcard"><b>📅 ${t('Visit request')}</b><div>${when(m.when)}</div>`+(rep?`<div class="muted">${rep.ok?'✅ '+t('Visit accepted'):'❌ '+t('Visit declined')}</div>`:(mineOwner?`<div class="row"><button class="btn sm" data-act="vreply" data-id="${m.id}" data-ok="1">${t('Accept')}</button><button class="btn bad sm" data-act="vreply" data-id="${m.id}" data-ok="0">${t('Decline')}</button></div>`:''))+'</div>'}
  else if(m.kind==='visitreply')body=m.ok?'✅ '+t('Visit accepted'):'❌ '+t('Visit declined');
  else body=esc(m.text);
  return `<div class="bub ${mine?'me':'ot'}">${body}<small>${when(m.date)}</small></div>`}).join('')};

V.chat=()=>{const e=enqOf(S.p.id);if(!e)return topbar(t('Chat'),{back:1})+'<main class="empty">Not found</main>';
 const owner=S.user.id===e.ownerId;const o=userById(e.ownerId)||{};
 const name=owner?(e.customerName||'Customer'):(o.name||'Owner');
 const ph=owner?e.customerMobile:(o.showPhone!==false?o.mobile:'');
 const other=otherOf(e);const blocked=isBlocked(other);
 setTimeout(()=>{const m=document.getElementById('msgs');if(m)m.scrollTop=m.scrollHeight},30);
 return topbar(e.listingTitle||'Chat',{back:1})+`<main class="chatm"><div class="chead"><div class="epp"><span class="oav sm">${esc((name||'?').trim().charAt(0).toUpperCase())}</span><b style="min-width:0;overflow-wrap:anywhere">${esc(name)}</b>${!owner&&o.verified?`<small class="muted" style="display:block">✔ ${t('Verified provider')}</small>`:''}</div>${ph?`<span class="row"><a class="btn navy sm" href="tel:+91${esc(ph)}">${t('Call')}</a><a class="btn ghost sm" target="_blank" rel="noopener" href="https://wa.me/91${esc(ph)}">${t('WhatsApp')}</a></span>`:''}</div>
 <div class="row" style="gap:8px"><button class="btn ghost sm" data-act="ureport" data-id="${esc(other)}">⚠️ तक्रार करा</button><button class="btn bad sm" data-act="ublock" data-id="${esc(other)}">${blocked?'Unblock':'Block'}</button></div>
 <div id="uBox"></div>
 <div id="msgs" class="msgs">${V.chatMsgs()}</div>
 ${owner||blocked?'':`<button class="btn ghost sm" data-act="visitform">📅 ${t('Request visit')}</button><div id="visitBox"></div>`}
 ${blocked?'<div class="note warn">तुम्ही या व्यक्तीला block केलं आहे. पुन्हा बोलण्यासाठी Unblock करा.</div>':`<form id="fChat" class="chatf"><input id="cmsg" maxlength="500" autocomplete="off" placeholder="${t('Type a message')}" required><button class="btn">${t('Send')}</button></form>`}</main>`};

function send(extra){const e=enqOf(S.p.id);if(!e)return;const to=S.user.id===e.ownerId?e.customerId:e.ownerId;
 const recent=db().messages.some(m=>m.enq===e.id&&m.from===S.user.id&&m.date>now()-5*60000);
 const m={id:uid(),enq:e.id,listingId:e.listingId||'',from:S.user.id,fromName:(me()||{}).name||'',to,kind:'text',text:'',date:now(),...extra};
 db().messages.push(m);
 setDoc(doc(fdb,'messages',m.id),m).catch(onErr);
 if(!recent)notify(to,`New message on "${e.listingTitle||'a listing'}".`);
 const r=document.getElementById('msgs');if(r){r.innerHTML=V.chatMsgs();r.scrollTop=r.scrollHeight}}

A.chat=b=>go('chat',{id:b.dataset.id});
F.fChat=form=>{const i=document.getElementById('cmsg');const text=i.value.trim();if(!text)return;i.value='';send({text})};
A.visitform=()=>{const d=new Date();const day=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
 document.getElementById('visitBox').innerHTML=`<form id="fVisit" class="grid"><div class="two"><label>${t('Visit date')}<input id="vdate" type="date" min="${day}" required></label><label>${t('Visit time')}<input id="vtime" type="time" required></label></div><button class="btn full">${t('Request visit')}</button></form>`};
F.fVisit=()=>{const w=Date.parse(document.getElementById('vdate').value+'T'+document.getElementById('vtime').value);if(!w||w<now()){document.getElementById('vdate').focus();return}
 send({kind:'visit',text:'Visit request',when:w});document.getElementById('visitBox').innerHTML=''};
A.vreply=b=>{const ok=b.dataset.ok==='1';send({kind:'visitreply',ref:b.dataset.id,ok,text:ok?'Visit accepted':'Visit declined'})};

/* User report: goes to the Reports tab in admin, where staff with the reports permission review it. */
A.ureport=()=>{document.getElementById('uBox').innerHTML=`<form id="fUReport" class="card pad grid" style="gap:8px"><label>तक्रारीचं कारण<select id="urs"><option>पैसे किंवा advance मागितले</option><option>बनावट किंवा चुकीची माहिती</option><option>शिवीगाळ किंवा धमकी</option><option>स्पॅम किंवा इतर</option></select></label><div class="row"><button class="btn bad sm">तक्रार पाठवा</button><button type="button" class="btn ghost sm" data-act="ureportclose">रद्द करा</button></div></form>`};
A.ureportclose=()=>{const b=document.getElementById('uBox');if(b)b.innerHTML=''};
F.fUReport=async()=>{const e=enqOf(S.p.id);if(!e)return;const other=otherOf(e);const reason=document.getElementById('urs').value;
 const rep={id:uid(),kind:'user',enq:e.id,listingId:e.listingId||'',listingTitle:e.listingTitle||'',userId:other,
  userName:S.user.id===e.ownerId?(e.customerName||'Customer'):((userById(e.ownerId)||{}).name||'Owner'),
  by:S.user.id,byName:(me()||{}).name||'',reason,date:now()};
 try{await setDoc(doc(fdb,'reports',rep.id),rep);toast('तक्रार पाठवली. आम्ही तपासू.');const b=document.getElementById('uBox');if(b)b.innerHTML=''}catch(err){onErr(err)}};

/* Block: stored in your own user record. The database rules stop that person from sending you messages. */
A.ublock=async b=>{const m=me();if(!m)return;const other=b.dataset.id;const list=m.blockedUsers||[];const was=list.includes(other);
 const next=was?list.filter(x=>x!==other):[...list,other];
 try{await updateDoc(doc(fdb,'users',S.user.id),{blockedUsers:next});m.blockedUsers=next;toast(was?'Unblocked':'Blocked. ही व्यक्ती आता तुम्हाला संदेश पाठवू शकणार नाही.');render()}catch(err){onErr(err)}};
