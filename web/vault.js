/* ================= private vault (P105, P106) =================
   Encrypted for real with the browser's own WebCrypto: passcode -> PBKDF2 -> AES-GCM, one random iv per save.
   The key and everything opened with it live only in the variables below. Never copy them into S or X (those are saved as plain text).
   One store per account: "lumina-vault:<account>" holds salt, a check value and ciphertext, nothing readable. */
const VSUB=globalThis.crypto&&crypto.subtle,VIT=310000,VP='lumina-vault:';
let vKey=null,vItems=null,vStage='',vPin='',vFirst='',vMsg='',vBusy=false,vSel=null,vCat='all',vShow={},vDel=null,vTimer=0,vPicking=false,vGen=0;
const vMem={}; // session-only fallback when the browser has no WebCrypto
const b64=u=>{let s='';new Uint8Array(u).forEach(c=>s+=String.fromCharCode(c));return btoa(s)},ub64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const vRead=()=>{if(!VSUB)return vMem[S.who]||null;try{return JSON.parse(store.get(VP+S.who)||'null')}catch(e){return null}};
const vSet=r=>{if(VSUB)store.set(VP+S.who,JSON.stringify(r));else vMem[S.who]=r},vDone=()=>VSUB?store.flush():true;
const vWrite=r=>{vSet(r);return vDone()}; // whether it is safely written
// what did not fit is taken out again, so it cannot turn up later as if it had been kept
const vUndo=id=>{const r=vRead();if(vItems)vItems=vItems.filter(o=>o.id!==id);if(!r||!r.items.some(q=>q.id===id))return;r.items=r.items.filter(q=>q.id!==id);vWrite(r)};
const vAny=()=>Object.keys(vMem).length>0||store.keys().some(k=>k.startsWith(VP));
function vLock(){if(!vKey&&!vPin&&!vFirst&&!vStage)return;vGen++;vKey=vItems=vSel=vDel=null;vPin=vFirst=vStage=vMsg='';vShow={};vBusy=false;clearTimeout(vTimer)}
function vWipeAll(){vLock();Object.keys(vMem).forEach(k=>delete vMem[k]);store.keys().filter(k=>k.startsWith(VP)).forEach(k=>store.del(k))}
const vEnc=async(key,id,o)=>{if(!VSUB)return{id,iv:'',ct:JSON.stringify(o)};const iv=crypto.getRandomValues(new Uint8Array(12)),ct=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:new TextEncoder().encode(id)},key,new TextEncoder().encode(JSON.stringify(o)));return{id,iv:b64(iv),ct:b64(ct)}};
const vDec=async(key,r)=>JSON.parse(VSUB?new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:ub64(r.iv),additionalData:new TextEncoder().encode(r.id)},key,ub64(r.ct))):r.ct);
// the passcode is stretched here, then mixed with a key that never leaves this phone's secure hardware (VaultKey.kt, hw).
// A copied file is therefore of no use without the phone it came from
const vDerive=async(pin,salt,it=VIT,hw=0)=>{if(!VSUB)return{pin};const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveBits']);let b=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:ub64(salt),iterations:it},k,256));
 if(hw){const r=await native.ask('vault',{key:b64(b)});if(!r.ok)throw Error('no key');b=ub64(r.key)}return crypto.subtle.importKey('raw',b,'AES-GCM',false,['encrypt','decrypt'])};

const VK={note:['Notes','text'],photo:['Photos','img'],id:['IDs','user'],health:['Health','pulse'],place:['Places','pin']};
// [label, value, hidden until revealed]
const VSEED=()=>[
 {k:'id',t:'Passport (sample)',f:[['Number','X00000042',1],['Name','Alex Rivera',0],['Expires','12 Mar 2031',0]],b:''},
 {k:'id',t:'Health insurance card (sample)',f:[['Member no.','SAMPLE-884-201',1],['Group','LA-0001',1]],b:'Bring this one to the clinic on Linden Street.'},
 {k:'note',t:'What I did not say on the phone',f:[],b:'She asked if I was all right and I said yes too quickly. I will tell her in the letter, not on a call.'},
 {k:'health',t:'Blood test, 4 November (sample)',f:[['Ferritin','22 µg/L',1],['Vitamin D','41 nmol/L',1]],b:'A little low. Repeat in January.'},
 {k:'place',t:'The bench',f:[['Where','North Park, behind the glasshouse',1]],b:'Nobody else needs to know about this one.'},
 {k:'photo',t:'Grandma’s handwriting',f:[],img:'desk',b:'The last page of the recipe book.'}];
async function vCreate(pin){const g=++vGen,salt=VSUB?b64(crypto.getRandomValues(new Uint8Array(16))):'',hw=native.on?1:0,key=await vDerive(pin,salt,VIT,hw),items=VSEED().map((o,i)=>({...o,id:'v'+i,at:'Nov '+(4+i*2)})),r={v:1,salt,it:VIT,hw,chk:await vEnc(key,'chk',{ok:1}),items:[],n:0,until:0,...(VSUB?{}:{pin})};for(const o of items)r.items.push(await vEnc(key,o.id,o));if(g!==vGen)return;
 const ok=await vWrite(r);if(!ok)store.del(VP+S.who);if(g!==vGen)return;if(!ok){vMsg='This phone is full';return}vStage=vPin=vFirst=vMsg='';if(document.hidden)return;vKey=key;vItems=items;vTouch()}
async function vOpen(pin){const g=++vGen,r=vRead();let key;try{key=await vDerive(pin,r.salt,r.it||VIT,r.hw)}catch(e){if(g===vGen){vPin='';vMsg='This phone no longer has the key to this vault'}return}let ok=false;try{ok=VSUB?(await vDec(key,r.chk)).ok===1:r.pin===pin}catch(e){}
 if(g!==vGen)return;if(!ok){r.n=(r.n||0)+1;if(r.n>=3)r.until=Date.now()+5000*2**Math.min(r.n-3,6);vWrite(r);vPin='';vMsg=r.n>=3?'':'That is not the passcode';return}
 const l=[];for(const q of r.items)l.push(await vDec(key,q));if(g!==vGen)return;r.n=0;r.until=0;vWrite(r);if(document.hidden)return; // the app was left while the passcode was checked: it stays locked
 vKey=key;vItems=l;vPin=vStage=vMsg='';vTouch()}
// one save at a time, so a slow older save can never land on top of a newer one. The disk is waited for outside the queue:
// what is typed meanwhile is handed over at once, before the vault can lock
let vQ=Promise.resolve();
const vPut=o=>(vQ=vQ.catch(()=>{}).then(async()=>{const g=vGen;if(!vKey)return false;const q=await vEnc(vKey,o.id,o);if(g!==vGen)return false;if(!vItems.some(x=>x.id===o.id))return true;const r=vRead(),i=r.items.findIndex(x=>x.id===o.id);i<0?r.items.unshift(q):r.items[i]=q;vSet(r);return true})).then(ok=>ok&&vDone());
// any touch restarts the clock; when it runs out the key is dropped
function vTouch(){clearTimeout(vTimer);if(vKey)vTimer=setTimeout(vAway,X.vauto*1000)}
function vAway(){if(!vKey)return;if(vPicking&&document.hidden){vTouch();return}const on=/^vault/.test(cur());vLock();if(on){S.stack=S.stack.filter(s=>s!=='vault-item');if(cur()!=='vault')S.stack.push('vault');save();render();toast('Vault locked')}}
['pointerdown','keydown','input'].forEach(t=>document.addEventListener(t,()=>vKey&&vTouch(),{passive:true}));
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(!vPicking)vAway()}else vPicking=false});

const vDots=()=>`<div class="vdots ${vBusy?'busy':''}" id="vdots" role="status" aria-label="${vPin.length} of 6 digits">${[0,1,2,3,4,5].map(i=>`<i class="${i<vPin.length?'on':''}"></i>`).join('')}</div>`;
const vWait=()=>{const r=vRead();return r?Math.max(0,Math.ceil(((r.until||0)-Date.now())/1000)):0};
const vPad=(t,d)=>{const w=vStage?0:vWait();return `${backbar('')}<div class="vpad"><span class="vseal ${vBusy?'busy':''}">${ic('lock')}</span><h1>${t}</h1><p id="vmsg">${w?`Too many tries. Wait ${w} s`:vMsg||d}</p>${vDots()}
 <div class="vkeys ${w?'off':''}">${[1,2,3,4,5,6,7,8,9,'',0,'del'].map(k=>k===''?'<span></span>':`<button data-a="vk:${k}" ${w||vBusy?'disabled':''} aria-label="${k==='del'?'Delete':k}">${k==='del'?ic('left'):k}</button>`).join('')}</div></div>`};
const vMask=s=>s.replace(/[^\s-]/g,(c,i)=>i<s.length-2?'•':c);

/* ---------- P105 ---------- */
V['vault']=()=>{const r=vRead();
 if(vStage==='new')return vPad('Choose a passcode','Six digits. It cannot be recovered, by anyone.');
 if(vStage==='again')return vPad('Once more','So a slip of the thumb does not lock you out.');
 if(!r)return `${SK('Private vault',`<div class="vdoor">${ic('lock')}</div>`)}
 <div class="list tobl" style="margin-top:18px">${[[tCard(),'IDs and cards'],[tPrint(['desk','tulips']),'Notes and photos'],[tPulse(),'Health and place records']].map(([i,t])=>`<div class="li">${i}<div class="sp t">${t}</div></div>`).join('')}</div>
 <button class="btn acc" style="margin-top:18px" data-a="vstart">Create the vault</button>
 <p class="one sub" style="margin:18px 0 0">${VSUB?'It opens only on this phone, with your passcode. A lost passcode cannot be recovered.':'This browser cannot encrypt, so the vault lasts only until the page closes.'}</p>`;
 if(!vKey){const w=vWait();if(w)setTimeout(()=>{if(cur()==='vault'&&!vKey&&!vStage)render()},1000);return vPad('Vault is locked',`${plural(r.items.length,'item')} inside`)}
 const l=vItems.filter(o=>vCat==='all'||o.k===vCat);
 return `${SK('Private vault',`<div class="fig" style="--fs:200px;margin-top:20px">${vItems.length}<small>kept here</small></div><button class="btn" style="margin-top:28px" data-a="vlock">${ic('lock')}Lock now</button>`)}
 <div class="cats" style="margin-top:20px">${[['all','All'],...Object.entries(VK).map(([k,v])=>[k,v[0]])].map(([k,n])=>`<button class="${vCat===k?'on':''}" data-a="vcat:${k}">${n}<span class="c">${k==='all'?vItems.length:vItems.filter(o=>o.k===k).length}</span></button>`).join('')}</div>
 ${l.length?`<div class="list tobl" style="margin-top:12px">${l.map(o=>`<button class="li" data-a="vopen:${o.id}">${o.img?`<span class="pf">${pim(o.img,'s')}</span>`:`${tVault[o.k]()}`}<div class="sp t ser" ${o.t?'data-nt':''}>${esc(o.t)||'Untitled'}</div><span class="chev">${ic('right')}</span></button>`).join('')}</div>`:'<div class="empty">Nothing of this kind yet.</div>'}
 <div class="glabel">Put something away</div><div class="vadd">${Object.entries(VK).map(([k,[n,i]])=>`<button data-a="vadd:${k}">${tVault[k]()}<span>${n.replace(/s$/,'')}</span></button>`).join('')}</div><input type="file" id="vf" accept="image/*" hidden>

 <div class="glabel">Lock after</div>${seg2([['30','30 s'],['60','1 min'],['300','5 min']],String(X.vauto),'vauto')}
 <div class="list" style="margin-top:12px"><div class="li"><span class="ico">${ic('cloud')}</span><div class="sp"><div class="t">Encrypted cloud copy</div>${X.vcloud?'<div class="d">Demo: nothing was sent</div>':''}</div>${tg(X.vcloud,'vcloud','Encrypted cloud copy')}</div></div>

 <button class="signout" style="margin-top:20px" data-a="vwipe">${vDel==='all'?'Tap again. This cannot be undone':'Erase the vault'}</button>`};

/* ---------- P106 ---------- */
V['vault-item']=()=>{const o=vItems&&vItems.find(x=>x.id===vSel);if(!o)return V['vault']();const cov=o.f.some(f=>f[2]);
 return `${backbar('','Vault')}
 <div class="sub" style="margin-top:8px">${esc(o.at||'')}</div>
 <input class="ttlin" id="vt" value="${esc(o.t)}" maxlength="60" placeholder="Name it" aria-label="Name" autocomplete="off">
 ${o.img?`<div class="pf" style="height:360px;margin-top:16px;border-radius:var(--r)">${pim(o.img)}</div>`:''}
 ${o.f.length?`<div class="card vcard2">${cov?`<div class="row"><span class="sp"></span><button class="lnk" data-a="vshow">${ic(vShow.on?'eyeoff':'eye','style="width:15px;height:15px;margin-right:4px"')}${vShow.on?'Cover':'Reveal for 10 s'}</button></div>`:''}${o.f.map(([n,v,h],i)=>`<label class="vfd"><span class="lbl">${esc(n)}</span>${h&&!vShow.on&&v?`<span class="ser vmk">${esc(vMask(v))}</span>`:`<input class="ser" id="vf-${i}" value="${esc(v)}" maxlength="60" placeholder="Made-up details only" autocomplete="off" aria-label="${esc(n)}">`}</label>`).join('')}</div>`:''}
 <textarea class="ink" id="vb" rows="${o.k==='note'?9:4}" maxlength="2000" style="margin-top:14px" placeholder="${o.k==='note'?'Write here. Nobody else reads this.':'A note to yourself'}" aria-label="Note">${esc(o.b)}</textarea>
 <button class="delb ${vDel===o.id?'ask':''}" style="display:flex;margin:18px auto 0" data-a="vdel">${ic('trash')}${vDel===o.id?'Tap again to delete for good':'Delete'}</button>`};

const vShake=()=>{const n=document.getElementById('vdots');if(n)fxPlay(n,'fx-nope')};
const vaultActs={
 vstart:()=>{vStage='new';vPin=vMsg='';render()},
 vk:async k=>{if(vBusy||(!vStage&&vWait()))return;if(k==='del')vPin=vPin.slice(0,-1);else if(vPin.length<6)vPin+=k;
  const d=document.getElementById('vdots');d&&[...d.children].forEach((n,i)=>n.classList.toggle('on',i<vPin.length));if(vMsg){vMsg='';const m=document.getElementById('vmsg');if(m)m.textContent=vStage==='again'?'So a slip of the thumb does not lock you out.':vStage?'Six digits. It cannot be recovered, by anyone.':''}
  if(vPin.length<6)return;const pin=vPin;
  if(vStage==='new'){vFirst=pin;vPin='';vStage='again';setTimeout(render,RM()?0:160);return}
  if(vStage==='again'&&pin!==vFirst){vStage='new';vPin=vFirst='';vMsg='Those two did not match. Start again';render();vShake();return}
  const g=vGen;vBusy=true;d&&d.classList.add('busy');if(vStage==='again')await vCreate(pin);else await vOpen(pin);if(!/^vault/.test(cur())){vBusy=false;vLock();return}if(g+1!==vGen)return;vBusy=false;vPin='';render();if(!vKey)vShake()},
 vlock:()=>{vLock();render();toast('Vault locked')},
 vcat:c=>{vCat=c;render()},
 vopen:id=>{vSel=id;vShow={};vDel=null;go('vault-item')},
 vadd:async k=>{if(k==='photo'){vPicking=true;document.getElementById('vf').click();setTimeout(()=>{vPicking=false},60000);return}const o={id:'v'+Date.now(),k,t:'',b:'',f:k==='id'?[['Number','',1],['Expires','',0]]:k==='health'?[['Result','',1]]:k==='place'?[['Where','',1]]:[],at:dkey(TODAY)};if(vaultActs.adding)return;vaultActs.adding=true;const g=vGen,at=cur();vItems.unshift(o);let ok=false;try{ok=await vPut(o)}finally{vaultActs.adding=false}if(!ok){vUndo(o.id);if(vItems)toast('This phone is full');return}if(g!==vGen||cur()!==at)return;vaultActs.vopen(o.id);setTimeout(()=>{const n=document.getElementById('vt');n&&n.focus()},500)},
 vshow:()=>{clearTimeout(vaultActs.h);vShow={on:!vShow.on};render();if(vShow.on)vaultActs.h=setTimeout(()=>{if(vShow.on){vShow={};if(cur()==='vault-item'&&vKey)render()}},10000)},
 vdel:()=>{const id=vSel;if(vDel!==id){vDel=id;render();setTimeout(()=>{if(vDel===id){vDel=null;if(cur()==='vault-item'&&vKey)render()}},3200);return}vDel=null;vItems=vItems.filter(o=>o.id!==id);vQ=vQ.catch(()=>{}).then(()=>{const r=vRead();if(!r)return;r.items=r.items.filter(q=>q.id!==id);vWrite(r)});back();toast('Deleted')},
 vwipe:()=>{if(vDel!=='all'){vDel='all';render();setTimeout(()=>{if(vDel==='all'){vDel=null;if(cur()==='vault'&&vKey)render()}},3200);return}delete vMem[S.who];store.del(VP+S.who);X.vcloud=false;vLock();rr();toast('Vault erased')},
 vauto:n=>{X.vauto=+n;rr();vTouch()},
 vcloud:()=>{X.vcloud=!X.vcloud;rr()}};
let vSaveT=0;
ph.addEventListener('input',e=>{const id=e.target.id||'';if(cur()!=='vault-item'||!vKey||!/^v(t|b|f-\d+)$/.test(id))return;const o=vItems.find(x=>x.id===vSel);if(!o)return;if(id==='vt')o.t=e.target.value;else if(id==='vb')o.b=e.target.value;else o.f[+id.slice(3)][1]=e.target.value;
 vPut(o).then(ok=>{if(!ok&&vKey){clearTimeout(vSaveT);vSaveT=setTimeout(()=>toast('This phone is full'),300)}})});
ph.addEventListener('cancel',e=>{if(e.target.id==='vf')vPicking=false},true);
ph.addEventListener('change',async e=>{if(e.target.id!=='vf')return;vPicking=false;if(!e.target.files[0]||!vKey)return;try{const img=await shrink(e.target.files[0]);if(!vKey)return;const o={id:'v'+Date.now(),k:'photo',t:'',b:'',f:[],img,at:dkey(TODAY)},g=vGen,at=cur();vItems.unshift(o);if(!await vPut(o)){vUndo(o.id);if(vItems)toast('This phone is full. The photo was not kept');return}if(g!==vGen||cur()!==at){if(vItems)render();return}vaultActs.vopen(o.id)}catch(_){toast('That file could not be read as a photo')}});
addEventListener('keydown',e=>{if(!/^vault/.test(cur())||vKey||(!vStage&&!vRead())||e.target.matches('input,textarea')||e.ctrlKey||e.metaKey||e.altKey)return;if(/^\d$/.test(e.key)){e.preventDefault();vaultActs.vk(e.key)}else if(e.key==='Backspace'){e.preventDefault();vaultActs.vk('del')}});
