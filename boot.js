import {boot} from './core.js';
import './customer.js';
import './owner.js';
import './admin.js';
boot();
if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))}
