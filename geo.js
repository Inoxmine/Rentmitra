// RentMitra map and nearby-area info. Leaflet + OpenStreetMap, both free and without a key.
import {S,V,A,t,esc,inr,db,go,topbar,nav,placeOf,isLive,catName} from './core.js';

const START=[16.7,74.2], START_Z=9;
let LP=null;
export function loadLeaflet(){
 if(window.L)return Promise.resolve(window.L);
 if(LP)return LP;
 LP=new Promise((res,rej)=>{
  const css=document.createElement('link');css.rel='stylesheet';css.href='https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css';document.head.appendChild(css);
  const js=document.createElement('script');js.src='https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js';
  js.onload=()=>res(window.L);js.onerror=()=>{LP=null;rej(new Error('map'))};document.head.appendChild(js);
 });
 return LP;
}
const tiles=L=>L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'});

// owner form: tap the map to place the pin
export function pickerInit(lat,lng){
 const el=document.getElementById('pick');if(!el)return;
 loadLeaflet().then(L=>{
  if(!document.getElementById('pick'))return;
  const has=isFinite(lat)&&isFinite(lng)&&lat&&lng;
  const m=L.map('pick',{scrollWheelZoom:false}).setView(has?[lat,lng]:START,has?15:START_Z);
  tiles(L).addTo(m);let mk=null;
  const put=(a,b)=>{if(mk)mk.setLatLng([a,b]);else mk=L.circleMarker([a,b],{radius:10,color:'#fff',weight:3,fillColor:'#e8741a',fillOpacity:1}).addTo(m);
   document.getElementById('alat').value=a.toFixed(6);document.getElementById('alng').value=b.toFixed(6)};
  if(has)put(lat,lng);
  m.on('click',e=>put(e.latlng.lat,e.latlng.lng));
  setTimeout(()=>m.invalidateSize(),200);
 }).catch(()=>{el.innerHTML='<div class="muted">नकाशा उघडला नाही. इंटरनेट तपासा.</div>'});
}

// listing detail: small map with the pin
export function mapInit(l){
 if(!isFinite(l.lat)||!isFinite(l.lng)||!l.lat||!l.lng)return;
 const el=document.getElementById('dmap');if(!el)return;
 loadLeaflet().then(L=>{
  if(!document.getElementById('dmap'))return;
  const m=L.map('dmap',{scrollWheelZoom:false,dragging:true}).setView([l.lat,l.lng],15);tiles(L).addTo(m);
  L.circleMarker([l.lat,l.lng],{radius:10,color:'#fff',weight:3,fillColor:'#e8741a',fillOpacity:1}).addTo(m);
  setTimeout(()=>m.invalidateSize(),200);
 }).catch(()=>{});
}

// all live listings that have a pin
V.map=()=>{setTimeout(bigMapInit,60);return topbar(t('Map'),{back:1})+`<main><div class="muted">${t('Tap a pin to open the listing')}</div><div id="bigmap" class="bigmap"></div></main>`+nav()};
export function bigMapInit(){
 const el=document.getElementById('bigmap');if(!el)return;
 const ls=db().listings.filter(l=>isLive(l)&&isFinite(l.lat)&&isFinite(l.lng)&&l.lat&&l.lng);
 loadLeaflet().then(L=>{
  if(!document.getElementById('bigmap'))return;
  const m=L.map('bigmap').setView(START,START_Z);tiles(L).addTo(m);
  const pts=[];
  ls.forEach(l=>{const c=L.circleMarker([l.lat,l.lng],{radius:9,color:'#fff',weight:2,fillColor:l.kind==='service'?'#12305a':'#e8741a',fillOpacity:1}).addTo(m);
   c.bindPopup(`<b>${esc(l.title)}</b><br>${esc(l.kind==='service'?t('From')+' ':'')}${inr(l.rent)}<br><button class="btn sm" data-act="mapopen" data-id="${l.id}">${t('View')}</button>`);pts.push([l.lat,l.lng])});
  if(pts.length>1)m.fitBounds(pts,{padding:[30,30]});
  setTimeout(()=>m.invalidateSize(),200);
 }).catch(()=>{el.innerHTML='<div class="empty">नकाशा उघडला नाही. इंटरनेट तपासा.</div>'});
}
A.mapopen=b=>go('detail',{id:b.dataset.id});

// nearby places from OpenStreetMap (Overpass), within 1.5 km
const AMEN={bus:['🚌','बस स्टॉप'],school:['🏫','शाळा'],college:['🎓','महाविद्यालय'],university:['🎓','विद्यापीठ'],hospital:['🏥','रुग्णालय'],clinic:['🩺','दवाखाना'],pharmacy:['💊','औषधालय'],bank:['🏦','बँक'],atm:['🏧','ATM'],marketplace:['🛒','बाजार'],fuel:['⛽','पेट्रोल पंप'],place_of_worship:['🛕','धार्मिक स्थळ']};
const CACHE={};
const hav=(a,b,c,d)=>{const R=6371000,r=x=>x*Math.PI/180;const x=Math.sin(r(c-a)/2)**2+Math.cos(r(a))*Math.cos(r(c))*Math.sin(r(d-b)/2)**2;return 2*R*Math.asin(Math.sqrt(x))};
export async function nearby(l){
 const key=l.id;if(CACHE[key])return CACHE[key];
 const q=`[out:json][timeout:25];(nwr(around:1500,${l.lat},${l.lng})["highway"="bus_stop"];nwr(around:1500,${l.lat},${l.lng})["amenity"~"^(school|college|university|hospital|clinic|pharmacy|bank|atm|marketplace|fuel|place_of_worship)$"];);out center 120;`;
 const r=await fetch('https://overpass-api.de/api/interpreter',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'data='+encodeURIComponent(q)});
 if(!r.ok)throw new Error('overpass');
 const j=await r.json();const g={};
 (j.elements||[]).forEach(e=>{const tg=e.tags||{};const k=tg.highway==='bus_stop'?'bus':tg.amenity;if(!AMEN[k])return;
  const la=e.lat??e.center?.lat,lo=e.lon??e.center?.lon;if(!isFinite(la)||!isFinite(lo))return;
  const d=hav(l.lat,l.lng,la,lo);(g[k]=g[k]||[]).push({name:tg.name||'',d})});
 const out=Object.keys(g).map(k=>{const arr=g[k].sort((a,b)=>a.d-b.d);return{k,count:arr.length,near:arr[0]}}).sort((a,b)=>a.near.d-b.near.d);
 CACHE[key]=out;return out;
}
A.area=async b=>{const l=db().listings.find(x=>x.id===b.dataset.id);const box=document.getElementById('areaBox');if(!l||!box)return;
 if(!(l.lat&&l.lng)){box.innerHTML=`<div class="muted">${t('No map pin for this listing yet')}</div>`;return}
 box.innerHTML=`<div class="muted">${t('Loading…')}</div>`;
 try{const rows=await nearby(l);
  box.innerHTML=rows.length?`<div class="grid" style="gap:6px">${rows.map(r=>`<div class="row sp" style="border-bottom:1px dashed var(--line);padding-bottom:6px"><span>${AMEN[r.k][0]} ${t(AMEN[r.k][1])} <span class="muted">× ${r.count}</span></span><span class="muted">${esc(r.near.name||'')} ${Math.round(r.near.d)} m</span></div>`).join('')}</div><div class="muted" style="font-size:12px">${t('Source: OpenStreetMap contributors. Check distances yourself.')}</div>`:`<div class="muted">${t('Nothing found within 1.5 km on the map')}</div>`;
 }catch(e){box.innerHTML=`<div class="muted">${t('Could not load nearby places. Try again later.')}</div><button class="btn ghost sm" data-act="area" data-id="${l.id}">${t('Try again')}</button>`}
};
export function areaBox(l){return `<div class="card pad grid" style="gap:8px"><b>${t('Nearby places')}</b><div id="areaBox"><button class="btn ghost sm" data-act="area" data-id="${l.id}">${t('Show nearby places')}</button></div></div>`}
