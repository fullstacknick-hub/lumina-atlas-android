/* ================= before anything is drawn =================
   native: the door to the Kotlin side (Bridge.kt). ask(op, {…}, bytes) answers {ok, …}. In a plain browser nothing is there and ok is false.
   store:  what is kept. Everything is read once, from /boot/, so reading never waits. Writing goes to the phone's storage a moment later.
   phoneFit: the height of the bars, in the page's own pixels (the page is 402 wide, as designed). */
const PHONE=window.PHONE||{saved:null,fit:{top:47,bottom:24,keyboard:false}};
const native=(()=>{const door=window.LuminaPhone,wait=new Map;let n=0;
 if(door)door.onmessage=e=>{const m=JSON.parse(e.data),f=wait.get(m.id);wait.delete(m.id);if(f)f(m)};
 const ask=(op,o={},bytes)=>{if(!door)return Promise.resolve({ok:false,none:true});const head=JSON.stringify({id:++n,op,...o}),id=n;
  return new Promise(f=>{wait.set(id,f);if(bytes===undefined){door.postMessage(head);return}
   const h=new TextEncoder().encode(head),b=new Uint8Array(4+h.length+bytes.byteLength);new DataView(b.buffer).setUint32(0,h.length,true);b.set(h,4);b.set(new Uint8Array(bytes),4+h.length);door.postMessage(b.buffer)})};
 return {on:!!door,ask}})();
const store=(()=>{const here=!native.on,ls=f=>{try{return f()}catch(_){return null}};
 const saved=PHONE.saved||Object.fromEntries(ls(()=>Object.keys(localStorage).filter(k=>k.startsWith('lumina-')).map(k=>[k,localStorage.getItem(k)]))||[]),dirty=new Set;let h=0,full=false,held=false,run=null;
 const write=async k=>{if(here)return ls(()=>{k in saved?localStorage.setItem(k,saved[k]):localStorage.removeItem(k);return true})===true;return (await native.ask(k in saved?'set':'delete',k in saved?{key:k,value:saved[k]}:{key:k})).ok};
 // answers whether everything is safely written; each change that is not says so
 const flush=async()=>{clearTimeout(h);h=0;if(held)return true;const l=[...dirty];if(!l.length){await run;return !full}dirty.clear();const r=await(run=Promise.all(l.map(async k=>{const ok=await write(k);if(!ok)dirty.add(k);return ok})));full=r.includes(false);if(full&&store.onfull)store.onfull();return !full};
 const later=k=>{dirty.add(k);if(held)return true;if(!h)h=setTimeout(flush,120);return !full};
 const store={get:k=>k in saved?saved[k]:null,keys:()=>Object.keys(saved),set:(k,v)=>saved[k]===v&&!dirty.has(k)?!full:(saved[k]=v,later(k)),del:k=>{delete saved[k];later(k)},flush,hold:on=>{held=on;if(!on&&dirty.size)flush()},onfull:null};
 // nothing written in the last moment is lost when the app is put away
 document.addEventListener('visibilitychange',()=>{if(document.hidden||dirty.size)flush()});addEventListener('pagehide',flush); // and what a full phone refused is tried again on return
 return store})();
function phoneFit(f){PHONE.fit=f;const r=document.documentElement;r.style.setProperty('--phone-top',Math.max(30,f.top+5)+'px');r.style.setProperty('--phone-bottom',f.bottom+'px');r.classList.toggle('kb',!!f.keyboard)}
phoneFit(PHONE.fit);
const motionFirst=()=>document.documentElement.dataset.motion=store.get('lumina-motion')||(matchMedia('(prefers-reduced-motion: reduce)').matches?'reduced':'full');
motionFirst();
