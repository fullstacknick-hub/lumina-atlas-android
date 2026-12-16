/* ================= Dynamic Island, the stage and the tray: send-off, targets, review, publishing =================
   Three layers beside the phone's content (#islw), so re-rendering a screen never restarts them.
   Island: only reports progress, at its own small size. Stage: where the cover is folded; it keeps SAFE px clear of the top.
   Tray: every choice, rising from the bottom. Nothing large is ever drawn behind or against the island. */
const islw=document.getElementById('islw');
islw.innerHTML='<div class="isls" hidden></div><div class="iscap" id="iscap" aria-hidden="true"></div><div class="tray" id="tray" hidden><div class="islc"></div></div><div class="isl" id="isl"><div class="islp"></div></div>';
const islEl=document.getElementById('isl'),islP=islEl.firstElementChild,islS=islw.firstElementChild,trEl=document.getElementById('tray'),islC=trEl.firstElementChild,capEl=document.getElementById('iscap');
const SAFE=()=>stH()+49,PHH=()=>islw.offsetHeight||874,STW=220,STH=275; // clear air under the island; the cover's size on stage
// community is this app's own feed; the others are simulated
const TARGETS=[['com','Lumina Community','In this app'],['ig','Instagram','Square, caption'],['th','Threads','Text first'],['x','X','Short'],['pin','Pinterest','Tall image'],['wa','WhatsApp','To one chat']];
let isl=null,islPrev=null;
const islWait=ms=>new Promise(r=>setTimeout(r,RM()?Math.min(ms,60):ms));
const adapt=(t,p)=>{const c=p.cover,tag='#'+(c.kw||'lumina').replace(/[^\p{L}\p{N}]/gu,'');return{com:`${c.title}. ${c.sum}`,ig:`${c.title}\n\n${c.sum}\n\n${tag} #photojournal`,th:`${c.sum}`,x:firstS(`${c.title}: ${c.sum}`,230)+' '+tag,pin:`${c.title} · ${c.lab}`,wa:`A small thing from my ${c.mast==='Weekly'?'week':'month'}: “${c.title}”. ${c.sum}`}[t]};
// the tray grows and shrinks from the bottom edge; whatever is on stage re-centres in the room that is left
function trayShow(html){const first=trEl.hidden;trEl.hidden=false;islC.innerHTML=html;const h=islC.offsetHeight;trEl.style.height=h+'px';
 if(first)mxA(trEl,[{translate:'0 112%'},{translate:'0 0'}],{duration:760,easing:SPR.soft});mxA(islC,[{opacity:0,translate:'0 12px'},{opacity:1,translate:'0 0'}],{duration:380,delay:first?160:70,fill:'backwards'});stageFit(h)}
let stObj=null;
const stageAt=(cy,s,x=0)=>`translate(${x}px,${(cy-PHH()/2).toFixed(1)}px) scale(${s.toFixed(4)})`;
function stageFit(h,o=stObj){if(!o)return;const low=PHH()-12-h-30,room=low-SAFE(),s=Math.min(.92,room/(STH*1.1));o.style.opacity=room<90?0:1;o.style.transform=stageAt(SAFE()+room/2,s)}
function islPill(html,w,h,r){clearTimeout(islPill.h);islP.style.width=w+'px';islP.innerHTML=html;islEl.style.width=w+'px';islEl.style.height=h+'px';islEl.style.borderRadius=r+'px';islEl.classList.add('open');mxA(islP,[{opacity:0},{opacity:1}],{duration:300,delay:RM()?0:130,fill:'backwards'})}
function islIdle(){islP.innerHTML='';['width','height','borderRadius'].forEach(k=>islEl.style[k]='');islEl.classList.remove('open','busy')}
function islModal(on){ph.inert=on;if(on){islS.hidden=false;islS.classList.remove('out');trEl.setAttribute('role','dialog');trEl.setAttribute('aria-modal','true');trEl.setAttribute('aria-label','Share')}else{islS.classList.add('out');setTimeout(()=>{if(!isl)islS.hidden=true},RM()?0:320)}}
function islClose(){if(!isl)return;const p=isl.p;isl=null;islModal(false);islIdle();capEl.textContent='';const o=stObj;stObj=null;
 const a=mxA(trEl,[{translate:'0 0'},{translate:'0 112%'}],{duration:360,easing:'cubic-bezier(.5,0,.8,.4)',fill:'forwards'}),end=()=>{if(!isl){trEl.hidden=true;islC.innerHTML='';trEl.style.height=''}a&&a.cancel()};a?setTimeout(end,350):end();
 if(o){p.from.style.visibility='';const b=mxA(o,[{opacity:1},{opacity:0}],{duration:260,fill:'forwards'});b?setTimeout(()=>o.remove(),260):o.remove()}
 if(islPrev&&islPrev.isConnected)islPrev.focus({preventScroll:true});islPrev=null}
const islFocus=()=>{trEl.tabIndex=-1;trEl.focus({preventScroll:true})}; // the tray itself, so no button looks pre-chosen

function islTargets(){const n=isl.to.length,all=n===TARGETS.length;trayShow(`<div class="ish"><b class="sp">Share the cover</b><button class="isx" data-i="close" aria-label="Cancel">${ic('x')}</button></div>
 <button class="isa" role="checkbox" aria-checked="${all?'true':n?'mixed':'false'}" data-i="all"><i class="isk ${all?'on':''}">${ic(all?'check':'minus')}</i><span class="sp">Select all</span></button>
 <div class="isg">${TARGETS.map(([k,t,d])=>`<button role="checkbox" aria-checked="${isl.to.includes(k)}" class="${isl.to.includes(k)?'on':''}" data-i="to:${k}"><i class="isk ${isl.to.includes(k)?'on':''}">${ic('check')}</i><span><b ${k==='com'?'':'data-nt'}>${t}</b></span></button>`).join('')}</div>
 <button class="isb" data-i="review" ${n?'':'disabled'}>${n?'Review before sending':'Choose at least one'}</button><button class="isb g" data-i="out">Another app</button>`)}
// choosing a target only flips its tick, so the panel doesn't replay its entrance
function islTick(){const n=isl.to.length,all=n===TARGETS.length;islC.querySelectorAll('[data-i^="to:"]').forEach(b=>{const on=isl.to.includes(b.dataset.i.slice(3));b.classList.toggle('on',on);b.setAttribute('aria-checked',on);b.querySelector('.isk').classList.toggle('on',on)});
 const a=islC.querySelector('[data-i="all"]');a.setAttribute('aria-checked',all?'true':n?'mixed':'false');const k=a.querySelector('.isk');k.classList.toggle('on',all);k.innerHTML=ic(all?'check':'minus');const b=islC.querySelector('[data-i="review"]');b.disabled=!n;b.textContent=n?'Review before sending':'Choose at least one'}

function islReview(){const p=isl.p,t=isl.tab=isl.to.includes(isl.tab)?isl.tab:isl.to[0];isl.to.forEach(k=>{if(!(k in isl.txt))isl.txt[k]=adapt(k,p)});
 trayShow(`<div class="ish"><b class="sp">What will leave this phone</b><button class="isx" data-i="close" aria-label="Cancel">${ic('x')}</button></div>
 <p class="isq">The cover and these words. Home, photo details, private notes and the vault stay here.</p>
 <div class="ist" role="tablist">${isl.to.map(k=>`<button role="tab" ${k==='com'?'':'data-nt'} aria-selected="${k===t}" class="${k===t?'on':''}" data-i="tab:${k}">${TARGETS.find(x=>x[0]===k)[1].replace('Lumina ','')}</button>`).join('')}</div>
 <textarea id="istx" rows="4" maxlength="400" aria-label="Post text">${esc(isl.txt[t])}</textarea>
 <div class="isf"><button class="isb g" data-i="back">Back</button><button class="isb" data-i="send">Publish to ${isl.to.length}</button></div>`)}
const pillRing=k=>`<svg class="isring" viewBox="0 0 30 30"><circle cx="15" cy="15" r="11.5"/><circle class="a" cx="15" cy="15" r="11.5" pathLength="1" style="stroke-dasharray:${k} 1"/></svg>`;
async function islPublish(){const me=isl,p=me.p,names=me.to.map(k=>TARGETS.find(t=>t[0]===k));me.step='send';islEl.classList.add('busy');
 trayShow(`<div class="ish"><b class="sp">On its way</b></div><ul class="isd" role="status">${names.map(([k,n])=>`<li data-t="${k}"><span class="sp" ${k==='com'?'':'data-nt'}>${n}</span><small>Waiting</small><i class="isdot"></i></li>`).join('')}</ul><div style="height:18px"></div>`);
 islPill(`<span class="isth">${pim(p.cover.img,'s')}</span>${pillRing(0)}`,196,37,19);let i=0;
 for(const [k] of names){const li=islC.querySelector(`[data-t="${k}"]`);li.classList.add('now');li.children[1].textContent=k==='com'?'Posting':'Preparing';islP.querySelector('.a').style.strokeDasharray=(i+.5)/names.length+' 1';await islWait(780);if(isl!==me)return;li.classList.replace('now','ok');li.children[1].textContent='Done';i++;islP.querySelector('.a').style.strokeDasharray=i/names.length+' 1'}
 let posted=false;if(me.to.includes('com')){const r=addPost({cap:me.txt.com,cover:p.cover});posted=r}
 X.past.unshift({to:names.map(n=>n[0]==='com'?n[1]:n[1]+' (demo)').join(', '),t:'Today '+new Date().toTimeString().slice(0,5),k:PH[p.cover.img]?p.cover.img:'ginkgo',title:p.cover.title});save();me.step='done';islEl.classList.remove('busy');
 islPill(`<span class="isth">${pim(p.cover.img,'s')}</span><span class="istick">${ic('check')}</span>`,196,37,19);setTimeout(()=>{if(isl===me||!isl)islIdle()},1900);stageLeave();
 trayShow(`<div class="ish"><span class="isok">${ic('check')}</span><span class="sp"><b>Done</b><small>${me.to.includes('com')?posted?me.to.length>1?'In your Community feed. The rest is a demo; nothing was sent':'In your Community feed. Demo: nothing was sent':'Storage is full, so the Community post was not kept':'Demo: no outside service was contacted'}</small></span></div>
 <ul class="isd">${names.map(([k,n])=>`<li><span class="sp" ${k==='com'?'':'data-nt'}>${n}</span><small>${k==='com'?posted?'Posted':'Not kept':'Ready (demo)'}</small>${ic(k==='com'&&!posted?'x':'check')}</li>`).join('')}</ul>
 <div class="isf">${posted?`<button class="isb g" data-i="view">See the post</button>`:''}<button class="isb" data-i="close">Done</button></div>`);islFocus()}
// it leaves into the distance, across the stage and away from the island
function stageLeave(){const o=stObj;stObj=null;if(!o)return;if(isl)isl.p.from.style.visibility='';const t=o.style.transform,a=mxA(o,[{transform:t,opacity:1,filter:'blur(0)'},{transform:t+' translate(-26px,14px) scale(1.06) rotate(-5deg)',opacity:1,filter:'blur(0)',offset:.3},{transform:t+' translate(430px,-70px) scale(.35) rotate(16deg)',opacity:0,filter:'blur(5px)'}],{duration:900,easing:'cubic-bezier(.55,0,.35,1)',fill:'forwards'});a?setTimeout(()=>o.remove(),900):o.remove()}

// a small note in the island for things that need no choices
function islPing(t,d='',icon='check'){if(isl)return;islPill(`<span class="isok">${ic(icon)}</span><span class="sp"><b>${t}</b><small>${d}</small></span>`,292,62,31);islPill.h=setTimeout(()=>{if(!isl)islIdle()},2300)}

/* ---------- send-off: the cover comes forward to the middle of the screen, becomes an object there, then makes room for the tray ---------- */
const OBJCAP={mag:'Bound as a magazine',env:'Sealed in a letter',film:'Laid out as a contact sheet'};
async function islFly(p){const b=islw.getBoundingClientRect(),k=402/b.width,r=p.from.getBoundingClientRect(),w=r.width*k,cx=(r.left+r.width/2-b.left)*k-201,cy=(r.top+r.height/2-b.top)*k;
 const out=stObj=document.createElement('div');out.className='fly fly-'+p.obj;out.setAttribute('aria-hidden','true');Object.assign(out.style,{left:(402-STW)/2+'px',top:(PHH()-STH)/2+'px',width:STW+'px',height:STH+'px'});
 const pics=[...new Set([p.cover.img,...p.pics,'river','night','ginkgo','oldtown','coffee','pier'])].slice(0,6);
 out.innerHTML=`<div class="flb">${p.obj==='mag'?`<div class="flp"></div><div class="flp"></div><div class="flp"></div><div class="flc">${coverHTML(p.cover)}</div><div class="flh"></div>`:p.obj==='env'?`<div class="flk"></div><div class="flc">${coverHTML(p.cover)}</div><div class="flf"></div><div class="flt"></div><div class="flw">L</div>`:`<div class="flc">${coverHTML(p.cover)}</div><div class="fls">${pics.map((q,i)=>`<span>${pim(q,'s')}<em>${i+11}A</em></span>`).join('')}</div>`}</div>`;
 islw.insertBefore(out,capEl);p.from.style.visibility='hidden';const q=s=>out.querySelector(s),bd=q('.flb'),an=(n,kf,o)=>{const a=n.animate(kf,{fill:'forwards',easing:EASE,...o});return a.finished.catch(()=>{})},stage=stageAt(PHH()/2-33,1);
 if(RM()){out.style.transform=stage;if(p.obj==='env')['.flk','.flf','.flt','.flw'].forEach(s=>q(s).style.opacity=1),q('.flt').style.transform='none',q('.flt').style.zIndex=4,q('.flc').style.transform='translateY(15%) scale(.58)';if(p.obj==='film')q('.fls').style.opacity=1;return}
 out.style.transition='none';out.style.transform=stage;
 await an(out,[{transform:stageAt(cy,w/STW,cx)},{transform:stage}],{duration:720,easing:SPR.soft,fill:'none'});out.style.transition='';
 capEl.textContent=OBJCAP[p.obj];mxA(capEl,[{opacity:0,translate:'0 10px',filter:'blur(4px)'},{opacity:1,translate:'0 0',filter:'blur(0)'}],{duration:520});
 if(p.obj==='mag'){out.querySelectorAll('.flp').forEach((n,i)=>an(n,[{transform:'none',opacity:0},{transform:`translate(${(3-i)*3.2}px,${(3-i)*1.4}px)`,opacity:1}],{duration:520,delay:i*50,easing:SPR.soft}));
  await Promise.all([an(q('.flh'),[{opacity:0},{opacity:1}],{duration:500}),an(bd,[{transform:'perspective(1100px)'},{transform:'perspective(1100px) rotateY(-46deg) rotateZ(1deg)',offset:.45},{transform:'perspective(1100px) rotateY(-19deg) rotateZ(2deg)'}],{duration:1050,easing:'cubic-bezier(.45,0,.2,1)'})])}
 else if(p.obj==='env'){an(q('.flk'),[{opacity:0},{opacity:1}],{duration:240});an(q('.flf'),[{opacity:0,transform:'translateY(50px)'},{opacity:1,transform:'none'}],{duration:420});an(q('.flt'),[{opacity:0},{opacity:1}],{duration:240});await an(q('.flc'),[{transform:'none'},{transform:'translateY(15%) scale(.58)'}],{duration:560,easing:SPR.soft});
  q('.flt').style.zIndex=4;await an(q('.flt'),[{transform:'rotateX(180deg)'},{transform:'rotateX(0)'}],{duration:400,easing:'cubic-bezier(.4,0,.2,1)'});await an(q('.flw'),[{opacity:0,transform:'scale(2.1)'},{opacity:1,transform:'scale(1)'}],{duration:460,easing:SPR.pop});an(bd,[{transform:'none'},{transform:'rotate(-2.5deg)'}],{duration:500,easing:SPR.soft})}
 else{await Promise.all([an(q('.flc'),[{opacity:1},{opacity:0,transform:'scale(.92)'}],{duration:340}),an(q('.fls'),[{opacity:0,transform:'scale(1.06)'},{opacity:1,transform:'none'}],{duration:460})]);await an(bd,[{transform:'none'},{transform:'rotate(2.5deg)'}],{duration:520,easing:SPR.soft})}
 await islWait(420);mxA(capEl,[{opacity:1},{opacity:0}],{duration:240,fill:'forwards'})}
// one thing at a time: isl is set before the first wait and cleared by islClose, so a second tap does nothing and the next share can start
async function islSend(p){if(isl||snd||!p.from)return;clearTimeout(islPill.h);islIdle();islPrev=document.activeElement;const me=isl={p,to:['com'],txt:{},ed:{},step:'fly'};capEl.getAnimations().forEach(a=>a.cancel());capEl.textContent='';islModal(true);islS.style.setProperty('--bk',`url("${PH[p.cover.img]?new URL(srcOf(p.cover.img),location.href):p.cover.img}")`);try{await islFly(p)}catch(_){islw.querySelectorAll('.fly').forEach(n=>n.remove());stObj=null;p.from.style.visibility=''}if(isl!==me)return;me.step='to';islTargets();islFocus()}
islw.addEventListener('click',e=>{if(e.target===islS){if(isl&&isl.step!=='send'&&isl.step!=='fly')islClose();return}const b=e.target.closest('[data-i]');if(!b||!isl)return;const[v,a]=b.dataset.i.split(':');
 if(v==='close')islClose();else if(v==='to'){tgl(isl.to,a);isl.to.sort((m,n)=>TARGETS.findIndex(t=>t[0]===m)-TARGETS.findIndex(t=>t[0]===n));islTick()}
 else if(v==='all'){isl.to=isl.to.length===TARGETS.length?[]:TARGETS.map(t=>t[0]);islTick()}
 // Android's own list of apps gets the cover as a picture, with the same words
 else if(v==='out'){const c=isl.p.cover,t=isl.ed[isl.tab]?isl.txt[isl.tab]:isl.ed.com?isl.txt.com:adapt('com',{cover:c});islClose();coverPng(c).then(p=>shareBlob(p,'lumina-cover.png',{text:t,title:c.title})).then(shareSaid,()=>toast('The image could not be drawn here'))}
 else if(v==='review'){isl.step='rev';islReview();islFocus()}else if(v==='back'){isl.step='to';islTargets();islFocus()}
 else if(v==='tab'){isl.tab=a;islC.querySelectorAll('.ist button').forEach(n=>{const on=n.dataset.i==='tab:'+a;n.classList.toggle('on',on);n.setAttribute('aria-selected',on)});document.getElementById('istx').value=isl.txt[a]}
 else if(v==='send')islPublish();else if(v==='view'){islPrev=null;islClose();X.comTab='mine';S.mode==='pro'?tab('community'):go('community')}});
islw.addEventListener('input',e=>{if(e.target.id!=='istx'||!isl)return;isl.txt[isl.tab]=e.target.value;isl.ed[isl.tab]=true});
addEventListener('keydown',e=>{if(!isl)return;if(e.key==='Escape'&&isl.step!=='send'&&isl.step!=='fly'){e.stopPropagation();islClose()}
 if(e.key==='Tab'){const l=[...islC.querySelectorAll('button:not([disabled]),textarea')];if(!l.length){e.preventDefault();return}const i=l.indexOf(document.activeElement);if(e.shiftKey?i<=0:i===l.length-1||i<0){e.preventDefault();l[e.shiftKey?l.length-1:0].focus()}}},true);
const islActs={};
