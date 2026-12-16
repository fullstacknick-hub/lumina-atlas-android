/* ---------- motion, part three: what a hand can do (3.2) ----------
   Hold a journal to look inside it. Swipe a row away. Turn from one photograph to the next. Pull the first page down to see the sky.
   Tap a photograph twice to keep it. Every one of these has a button or a key that does the same.
   Drags follow the finger even when motion is reduced; only what plays by itself is left out. */
const tkR=e=>{const b=ph.getBoundingClientRect(),k=mxK();return{x:(e.clientX-b.left)*k,y:(e.clientY-b.top)*k,k}};
const tkSc=()=>ph.querySelector('.scr:not(.leave)');
const buzz=n=>{if(navigator.vibrate)try{navigator.vibrate(n)}catch(_){}};
let tkStop=false; // a gesture has just ended on top of something: the click that follows is not meant for it
const tkEnd=()=>{tkStop=true;setTimeout(()=>{tkStop=false},60)};
addEventListener('click',e=>{if(tkStop&&e.detail){e.stopPropagation();e.preventDefault()}tkStop=false},true);
addEventListener('pointerdown',()=>{tkStop=false},true);

/* --- hold a journal: it comes forward, with the things you can do to it. Slide to one and let go, or tap --- */
let pkW=null;
const pkStop=()=>{if(pkW){clearTimeout(pkW.h);pkW.t.classList.remove('mx-hold');pkW=null}};
function pkOpen(t,held){const id=t.dataset.a.slice(5),e=byId(id);if(!e||pk||sheet||qm||mxD&&mxD.on)return;const r=(t.querySelector('img.lz')?.parentElement||t).getBoundingClientRect(),el=document.createElement('div');
 const acts=[['fav','Favorite','heart'],['edit','Edit','pen'],...e.img&&PH[e.img]?[['send','Send','send']]:[],['del','Delete','trash']];
 el.className='pk';el.innerHTML=`<div class="pkv" data-a="pkx"></div><button class="pkj ${e.img?'':'pap'}" data-a="pkdo:open">${e.img?`<span class="pkp">${im(e.img)}${evLayer(e)}</span>`:''}<b class="ser">${esc(e.title)}</b><span class="${voiceOf(e)} pkl">${esc(firstS(e.body,120))}</span></button>
 <div class="pkm" role="menu">${acts.map(([k,l,i],n)=>`<button role="menuitem" style="--i:${n}" data-a="pkdo:${k}">${k==='fav'&&e.fav?fic(i):ic(i)}<span>${l}</span></button>`).join('')}</div>`;
 ph.appendChild(el);trDom(el);pk={el,id,t,held};buzz(12);const c=el.querySelector('.pkj'),q=c.getBoundingClientRect(),k=mxK();t.classList.add('mx-lift');
 mxA(el.firstElementChild,[{opacity:0},{opacity:1}],{duration:260,easing:'ease'});mxA(c,[{transform:`translate(${((r.left+r.width/2-q.left-q.width/2)*k).toFixed(1)}px,${((r.top+r.height/2-q.top-q.height/2)*k).toFixed(1)}px) scale(${Math.min(1.2,r.width/q.width).toFixed(3)})`,opacity:.2},{transform:'none',opacity:1}],{duration:520,easing:SPR.soft});
 el.querySelectorAll('.pkm button').forEach((b,i)=>mxA(b,[{translate:'0 26px',scale:.86,opacity:0},{translate:'0 0',scale:1,opacity:1}],{duration:520,delay:90+i*45,easing:SPR.snap,fill:'backwards'}));
 if(!held)el.querySelector('.pkm button').focus({preventScroll:true})}
function pkClose(then){const p=pk;if(!p)return;pk=null;p.t.classList.remove('mx-lift');p.el.inert=true;const c=p.el.querySelector('.pkj'),a=mxA(p.el,[{opacity:1},{opacity:0}],{duration:200,easing:'ease',fill:'forwards'});mxA(c,[{transform:'none'},{transform:'scale(.9)'}],{duration:200,easing:'ease-in'});setTimeout(()=>p.el.remove(),a?240:0);if(!then&&!p.held&&p.t.isConnected)p.t.focus({preventScroll:true});then&&then()}
ph.addEventListener('pointerdown',e=>{pkStop();if(e.button>0||pk)return;const t=e.target.closest('.scr [data-a^="open:"]');if(!t||t.closest('.cmap,svg'))return;const w=pkW={t,x:e.clientX,y:e.clientY,id:e.pointerId};setTimeout(()=>{if(pkW===w)t.classList.add('mx-hold')},130);w.h=setTimeout(()=>{if(pkW!==w)return;pkStop();mxUntilt();if(t.isConnected&&!t.closest('.leave')){pkOpen(t,true);if(pk)pk.pid=e.pointerId}},440)});
addEventListener('pointermove',e=>{if(pkW&&pkW.id===e.pointerId&&Math.hypot(e.clientX-pkW.x,e.clientY-pkW.y)>8)pkStop();
 if(pk&&pk.held&&pk.pid===e.pointerId){const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('.pkm button')||null;if(b!==pk.b){pk.b&&pk.b.classList.remove('hot');pk.b=b;if(b){b.classList.add('hot');buzz(5)}}}});
['pointerup','pointercancel'].forEach(n=>addEventListener(n,e=>{pkStop();if(pk&&pk.held&&pk.pid===e.pointerId){pk.held=false;if(n==='pointerup'){tkEnd();if(pk.b)A.pkdo(pk.b.dataset.a.slice(5))}}}));
addEventListener('touchmove',e=>{if(pk&&pk.held&&e.cancelable)e.preventDefault()},{passive:false});
ph.addEventListener('contextmenu',e=>{const t=e.target.closest('.scr [data-a^="open:"]');if(!t||t.closest('.cmap,svg'))return;e.preventDefault();if(!pk){pkStop();pkOpen(t,false)}});
addEventListener('keydown',e=>{if(!pk)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();pkClose()}if(/^Arrow(Up|Down|Left|Right)$/.test(e.key)){const l=[...pk.el.querySelectorAll('.pkm button')],i=l.indexOf(document.activeElement);e.preventDefault();e.stopPropagation();l[(i+(/Down|Right/.test(e.key)?1:-1)+l.length)%l.length].focus()}},true);
addEventListener('blur',pkStop);
addActs({pkx:()=>pkClose(),pkdo:k=>{const p=pk;if(!p)return;const e=byId(p.id),t=p.t;pkClose(()=>{if(!e)return;
 if(k==='open'){mxFrom=t;A.open(p.id)}else if(k==='fav'){e.fav=!e.fav;rr();toast(e.fav?'Added to Favorites':'Removed from Favorites',()=>{e.fav=!e.fav;rr()})}
 else if(k==='edit'){mxFrom=t;A.open(p.id);setTimeout(()=>cur()==='photo-note'&&!editing&&A.edit(),RM()?0:420)}else if(k==='send')sendPhoto({img:e.img,title:e.title,loc:e.loc,from:t.querySelector('img')||t});else if(k==='del')A.delentry(p.id)})}});

/* --- swipe a row towards the start of the line --- */
let sw=null;const SWGO=104;
ph.addEventListener('pointerdown',e=>{if(e.button>0||pk)return;const r=e.target.closest('.scr:not(.leave) [data-sw]');if(!r||e.target.closest('input,textarea'))return;sw={r,id:e.pointerId,x:e.clientX,y:e.clientY,k:mxK(),on:false,v:0,t:e.timeStamp,last:0,dir:ph.dir==='rtl'?-1:1}});
addEventListener('pointermove',e=>{const d=sw;if(!d||d.id!==e.pointerId)return;if(!d.r.isConnected||mxD&&mxD.on||pk){sw=null;return}const dx=(e.clientX-d.x)*d.k*d.dir,dy=(e.clientY-d.y)*d.k;
 if(!d.on){if(Math.abs(dy)>9&&Math.abs(dy)>=Math.abs(dx)){sw=null;return}if(Math.abs(dx)<10)return;d.on=true;pkStop();try{ph.setPointerCapture(d.id)}catch(_){}getSelection()?.removeAllRanges();const b=d.b=document.createElement('div'),l=d.r.parentElement;b.className='swx';b.innerHTML=`<span>${esc(T(d.r.dataset.sw.split('|')[1]))}</span>`;b.setAttribute('aria-hidden','true');l.classList.add('swl');l.insertBefore(b,d.r);Object.assign(b.style,{top:d.r.offsetTop+'px',height:d.r.offsetHeight+'px'});d.r.classList.add('sw-on')}
 const dt=Math.max(1,e.timeStamp-d.t);d.v=d.v*.5+(dx-d.last)/dt*.5;d.last=dx;d.t=e.timeStamp;d.p=dx<0?dx:dx*.14;d.r.style.translate=d.p*d.dir+'px 0';const go=-d.p>SWGO;if(go!==d.go){d.go=go;d.b.classList.toggle('go',go);if(go)buzz(6)}d.b.firstElementChild.style.opacity=Math.max(0,Math.min(1,-d.p/70))});
['pointerup','pointercancel'].forEach(n=>addEventListener(n,e=>{const d=sw;if(!d||d.id!==e.pointerId)return;sw=null;if(!d.on)return;tkEnd();const go=n==='pointerup'&&(d.go||d.v<-.7&&d.p<-34),w=d.r.offsetWidth,clean=()=>{d.b.remove();d.r.classList.remove('sw-on');d.r.style.translate='';d.r.parentElement?.classList.remove('swl')};
 const a=mxA(d.r,[{translate:d.p*d.dir+'px 0'},{translate:(go?-w*d.dir:0)+'px 0'}],{duration:go?240:460,easing:go?'cubic-bezier(.3,0,.6,1)':SPR.snap});d.r.style.translate=go?-w*d.dir+'px 0':'';const fin=()=>{const [v]=d.r.dataset.sw.split('|'),i=v.indexOf(':');clean();if(go)A[v.slice(0,i)](v.slice(i+1))};a?setTimeout(fin,go?230:380):fin()}));

/* --- turn from one photograph to the next, in the order they were taken --- */
let fl=null;
const flList=()=>allE().filter(e=>e.img&&PH[e.img]).sort((a,b)=>whenOf(b)-whenOf(a));
ph.addEventListener('pointerdown',e=>{if(e.button>0||editing||fl)return;const h=e.target.closest('.scr:not(.leave) .hero[data-flip]');if(!h||e.target.closest('button')||tkR(e).x<26)return;fl={h,id:e.pointerId,x:e.clientX,y:e.clientY,k:mxK(),on:false,v:0,t:e.timeStamp,last:0}});
function flAt(d,x){const w=d.h.offsetWidth,p=x/w;d.p=x;d.im.style.transform=`translateX(${(x*.42).toFixed(1)}px)`;if(d.sd)d.sd.style.opacity=Math.min(.5,Math.abs(p)*.5);if(d.nx)d.nx.style.transform=`translateX(${(x+(d.dir>0?w:-w)).toFixed(1)}px)`;if(d.ni)d.ni.style.transform=`translateX(${(-(x+(d.dir>0?w:-w))*.58).toFixed(1)}px)`;d.bt.forEach(n=>{n.style.opacity=Math.max(0,1-Math.abs(p)*2.4);n.style.transform=`translateX(${(x*.5).toFixed(1)}px)`})}
const flNext=(d,dir)=>{if(d.dir===dir)return;d.dir=dir;d.nx&&d.nx.remove();d.nx=d.ni=null;const l=flList(),i=l.findIndex(e=>e.id===S.cur),e=d.e=i<0?null:l[i+dir]||null;if(!e)return;const n=d.nx=document.createElement('div');n.className='hnx';n.innerHTML=im(e.img)+'<div class="sh"></div>';d.ni=n.firstElementChild;d.h.insertBefore(n,d.h.querySelector('.bt'))};
addEventListener('pointermove',e=>{const d=fl;if(!d||d.id!==e.pointerId||d.out)return;if(!d.h.isConnected||mxD&&mxD.on){fl=null;return}const dx=(e.clientX-d.x)*d.k,dy=(e.clientY-d.y)*d.k;
 if(!d.on){if(Math.abs(dy)>9&&Math.abs(dy)>=Math.abs(dx)){fl=null;return}if(Math.abs(dx)<10)return;d.on=true;pkStop();try{ph.setPointerCapture(d.id)}catch(_){}d.im=d.h.querySelector('img.lz');d.bt=[...d.h.querySelectorAll('.bt>*')];d.sd=document.createElement('div');d.sd.className='hsd';d.im.after(d.sd)}
 const dt=Math.max(1,e.timeStamp-d.t);d.v=d.v*.5+(dx-d.last)/dt*.5;d.last=dx;d.t=e.timeStamp;flNext(d,dx<0?1:-1);flAt(d,d.e?dx:dx*.2)});
function flGo(d,go){const w=d.h.offsetWidth,from=d.p,to=go?(d.dir>0?-w:w):0,fin=()=>{if(go){const e=d.e;S.cur=e.id;S.day=e.d;dir='cut';save();render(true);const sc=tkSc();sc.scrollTop=d.top||0;sc.querySelectorAll('.hero .bt>*,.read,.tagl').forEach((n,i)=>mxA(n,[{opacity:0,translate:'0 16px'},{opacity:1,translate:'0 0'}],{duration:560,delay:i*50,easing:SPR.glide,fill:'backwards'}))}else{d.nx&&d.nx.remove();d.sd&&d.sd.remove();d.im.style.transform='';d.bt.forEach(n=>{n.style.opacity='';n.style.transform=''})}fl=null};
 d.out=true;d.top=tkSc().scrollTop;if(RM()){fin();return}mxTween(go?380:420,p=>{if(fl!==d)return false;if(!d.h.isConnected){fl=null;return false}flAt(d,from+(to-from)*p);if(p>=1){fin();return false}})}
['pointerup','pointercancel'].forEach(n=>addEventListener(n,e=>{const d=fl;if(!d||d.id!==e.pointerId||d.out)return;if(!d.on){fl=null;return}flGo(d,n==='pointerup'&&!!d.e&&(Math.abs(d.p)>d.h.offsetWidth*.3||Math.abs(d.v)>.45&&Math.sign(d.v)===Math.sign(d.p)))}));
ph.addEventListener('keydown',e=>{if(cur()!=='photo-note'||editing||fl||pk||!/^Arrow(Left|Right)$/.test(e.key)||e.target.closest('input,textarea,[role=slider],.cmap'))return;const h=tkSc().querySelector('.hero[data-flip]');if(!h)return;const d=fl={h,p:0,im:h.querySelector('img.lz'),bt:[...h.querySelectorAll('.bt>*')]};flNext(d,e.key==='ArrowRight'?1:-1);if(!d.e){fl=null;return}e.preventDefault();flGo(d,true)});

/* --- two taps on a photograph keep it --- */
let tp=null;
ph.addEventListener('pointerup',e=>{const f=e.target.closest('.scr:not(.leave) .hero[data-flip],.scr:not(.leave) .post .pf');if(!f||e.target.closest('button,[data-a]')||fl&&fl.on||editing){tp=null;return}const now=performance.now();if(!tp||now-tp.t>330||Math.hypot(e.clientX-tp.x,e.clientY-tp.y)>30||tp.f!==f){tp={t:now,x:e.clientX,y:e.clientY,f};return}tp=null;const at=tkR(e);
 if(f.matches('.hero')){const x=entry(S.cur);if(!x.fav){x.fav=true;rr()}}else{const b=f.closest('.post').querySelector('.rx[data-a^="like:"],.rx[data-a^="mylike:"]');if(b&&!b.classList.contains('on')){const [k,i]=b.dataset.a.split(':');A[k](i)}}heartAt(at.x,at.y)});
function heartAt(x,y){buzz(14);if(RM())return;const n=document.createElement('span');n.className='hrt';n.innerHTML=fic('heart');Object.assign(n.style,{left:x+'px',top:y+'px'});fxLayer.appendChild(n);const r=Math.random()*24-12;n.animate([{transform:`translate(-50%,-50%) rotate(${r-20}deg) scale(0)`,opacity:1},{transform:`translate(-50%,-50%) rotate(${r+6}deg) scale(1.25)`,opacity:1,offset:.2},{transform:`translate(-50%,-50%) rotate(${r}deg) scale(1)`,opacity:1,offset:.34},{transform:`translate(-50%,-50%) rotate(${r}deg) scale(1)`,opacity:1,offset:.62},{transform:`translate(-50%,-190%) rotate(${r+10}deg) scale(1.1)`,opacity:0}],{duration:1150,easing:'cubic-bezier(.3,.7,.4,1)'}).onfinish=()=>n.remove()}

/* --- pull the first page down: the sky is behind it --- */
let pull=null;const PLGO=96;
const plRub=d=>170*(1-Math.exp(-Math.max(0,d)/210));
ph.addEventListener('pointerdown',e=>{if(e.button>0||pk||qm||cur()!=='assistant-home')return;const sc=tkSc();if(!sc||!sc.contains(e.target)||sc.scrollTop>1||e.target.closest('input,.strip,.cats'))return;pull={sc,id:e.pointerId,x:e.clientX,y:e.clientY,k:mxK(),on:false,mouse:e.pointerType==='mouse'}});
function plMove(d,cx,cy){const dy=(cy-d.y)*d.k,dx=(cx-d.x)*d.k;if(pk||mxD&&mxD.on){pull=null;return false}if(!d.on){if(Math.abs(dx)>9&&Math.abs(dx)>Math.abs(dy)||dy<-6||d.sc.scrollTop>1){pull=null;return false}if(dy<9)return false;d.on=true;pkStop();mxUntilt();d.el=document.createElement('div');d.el.className='plw';const {d:n,h}=WTNOW;d.el.innerHTML=`${wi(wtSky(n,h),h,n)}<span class="num">${deg(wtTemp(n,h))}°</span><b class="ser">${esc(wtSay(n,h))}</b>`;ph.insertBefore(d.el,d.sc);trDom(d.el);d.sc.style.animation='none';d.sc.classList.add('mx-pull')}
 d.p=plRub(dy);d.sc.style.translate=`0 ${d.p.toFixed(1)}px`;d.el.style.setProperty('--p',Math.min(1,d.p/PLGO).toFixed(3));const go=d.p>PLGO;if(go!==d.go){d.go=go;d.el.classList.toggle('go',go);if(go)buzz(8)}return true}
addEventListener('touchmove',e=>{const d=pull;if(!d||d.mouse)return;const t=e.touches[0];if(e.touches.length>1){pull=null;return}if(plMove(d,t.clientX,t.clientY)&&e.cancelable)e.preventDefault()},{passive:false});
addEventListener('pointermove',e=>{const d=pull;if(d&&d.mouse&&d.id===e.pointerId)plMove(d,e.clientX,e.clientY)});
['pointerup','pointercancel'].forEach(n=>addEventListener(n,e=>{const d=pull;if(!d||d.id!==e.pointerId)return;pull=null;if(!d.on)return;tkEnd();
 if(d.go&&n==='pointerup'){mxFrom=d.el;go('weather');return}const y=d.p,el=d.el,sc=d.sc,fin=()=>{el.remove();sc.style.translate='';sc.classList.remove('mx-pull')};if(RM()){fin();return}const a=sc.animate([{translate:`0 ${y}px`},{translate:'0 0'}],{duration:620,easing:SPR.snap});sc.style.translate='';mxA(el,[{opacity:1},{opacity:0}],{duration:200,fill:'forwards'});a.onfinish=fin}));

/* --- a month is turned like a page --- */
let cl=null;
ph.addEventListener('pointerdown',e=>{const c=e.target.closest('.scr:not(.leave) .cal .days');if(!c||e.button>0)return;cl={c,id:e.pointerId,x:e.clientX,y:e.clientY,k:mxK(),on:false}});
addEventListener('pointermove',e=>{const d=cl;if(!d||d.id!==e.pointerId)return;if(mxD&&mxD.on){cl=null;return}const dx=(e.clientX-d.x)*d.k,dy=(e.clientY-d.y)*d.k;if(!d.on){if(Math.abs(dy)>9&&Math.abs(dy)>=Math.abs(dx)){cl=null;return}if(Math.abs(dx)<10)return;d.on=true;pkStop();try{ph.setPointerCapture(d.id)}catch(_){}}
 const s=dx<0?1:-1,f=ph.dir==='rtl'?-s:s,m=X.calM+f;d.s=f;d.can=m>=MMIN&&m<=MMAX;d.p=dx*(d.can?.8:.2);d.c.style.translate=d.p+'px 0';d.c.style.opacity=1-Math.min(.6,Math.abs(d.p)/300)});
['pointerup','pointercancel'].forEach(n=>addEventListener(n,e=>{const d=cl;if(!d||d.id!==e.pointerId)return;cl=null;if(!d.on)return;tkEnd();const p=d.p;if(n==='pointerup'&&d.can&&Math.abs(p)>54){d.c.style.translate=d.c.style.opacity='';A.calm(d.s);const c=tkSc().querySelector('.cal .days');mxA(c,[{translate:(p<0?150:-150)+'px 0',opacity:0},{translate:'0 0',opacity:1}],{duration:560,easing:SPR.soft})}else{mxA(d.c,[{translate:p+'px 0'},{translate:'0 0'}],{duration:460,easing:SPR.snap});d.c.style.translate=d.c.style.opacity=''}}));

/* --- changing mode, the bar turns over to its other side --- */
function navTurn(){const n=ph.querySelector(':scope>.nav:not(.fx-ghost)');if(!n)return;const m=S.mode,was=nvM;nvM=m;if(!was||m===was)return;[...n.querySelectorAll(':scope>button')].forEach((t,i)=>{const c=t.matches('.agb,.shut')&&t.firstElementChild||t;mxA(c,c===t?[{translate:'0 34px',opacity:0},{translate:'0 0',opacity:1}]:[{scale:.2,rotate:m==='pro'?'-160deg':'160deg'},{scale:1,rotate:'0deg'}],{duration:c===t?620:820,delay:i*55+60,easing:SPR.snap,fill:'backwards'})})}
