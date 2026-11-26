/* ===== Standalone (Netlify) mode: data lives in this browser's localStorage ===== */
const LOCAL=!(window.claude&&window.claude.use);
const ADMIN_PASS='fuel42';
let adminOK=false;try{adminOK=sessionStorage.getItem('fuel42-admin')==='1'}catch(e){}
const LocalDB=(()=>{
  const KEY='fuel42-db-v1';let st={};
  try{st=JSON.parse(localStorage.getItem(KEY)||'null')||null}catch(e){st=null}
  if(!st){st=JSON.parse(JSON.stringify(SEED));try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}}
  const subs=new Set();
  const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){toast('瀏覽器空間不足，資料可能沒存到')}};
  const notify=()=>setTimeout(()=>subs.forEach(f=>f()),0);
  const md={fromCache:false,hasPendingWrites:false};
  const clone=o=>JSON.parse(JSON.stringify(o));
  const dsnap=p=>({id:p.split('/').pop(),exists:p in st,data:()=>p in st?clone(st[p]):undefined,metadata:md});
  const csnap=c=>{const n=c.split('/').length+1;const docs=Object.keys(st).filter(k=>k.startsWith(c+'/')&&k.split('/').length===n).sort().map(dsnap);return {docs,size:docs.length,empty:!docs.length,metadata:md,docChanges:()=>[]}};
  const doc=p=>({id:p.split('/').pop(),path:p,
    get:async()=>dsnap(p),
    set:async d=>{st[p]=clone(d);save();notify()},
    update:async d=>{if(!(p in st))throw {code:'invalid_argument'};Object.assign(st[p],clone(d));save();notify()},
    delete:async()=>{delete st[p];save();notify()},
    onSnapshot:(n)=>{const f=()=>n(dsnap(p));subs.add(f);setTimeout(f,0);return ()=>subs.delete(f)},
    collection:s=>col(p+'/'+s)});
  const col=c=>({path:c,doc:id=>doc(c+'/'+(id||Math.random().toString(36).slice(2,10))),
    add:async d=>{const r=doc(c+'/'+Math.random().toString(36).slice(2,10));await r.set(d);return r},
    get:async()=>csnap(c),
    onSnapshot:(n)=>{const f=()=>n(csnap(c));subs.add(f);setTimeout(f,0);return ()=>subs.delete(f)}});
  return {doc,collection:col};
})();
const LocalUser={id:async()=>'local',canEdit:async()=>adminOK,isOwner:async()=>adminOK,can:async()=>true};
function unlockAdmin(pw){
  if(pw!==ADMIN_PASS){toast('密碼不對');return false}
  adminOK=true;isAdmin=true;try{sessionStorage.setItem('fuel42-admin','1')}catch(e){}
  dbRef.collection('orders').onSnapshot(s=>{allOrders=s.docs.map(d=>Object.assign({uid:d.id},d.data()));renderBack()});
  renderBack();return true;
}
async function resizeToDataURL(file,max){
  const url=URL.createObjectURL(file);const img=new Image();img.src=url;await img.decode();
  const k=Math.min(1,max/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);
  c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);return c.toDataURL('image/jpeg',.82);
}
