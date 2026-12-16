/* ================= Send a photo to someone =================
   The photo lifts off the page as a print. Drag it to a person, flick it at them, or tap them; it lands in their portrait.
   Lives in #islw like the share stage, so a re-render never disturbs it. Everything here is a demo: nothing is sent.
   Positions are drawn for a page of 402 x 874 and laid out again for the height of this phone each time the sender opens.
   One small spring moves the print; the finger only moves its target. */
const PPL=['Mina','Jordan','Theo','Ines','Ravi','Odile','Sam'],PSPOT0=[[86,236],[201,196],[316,236],[74,372],[201,340],[328,372]],PRW=216;
let PSPOT=PSPOT0,PHOME=[201,622];
const sndFit=()=>{const k=PHH()/874;PSPOT=PSPOT0.map(([x,y])=>[x,Math.round(y*k)]);PHOME=[201,Math.round(622*k)]};
const sndEl=document.createElement('div');sndEl.className='snd';sndEl.hidden=true;sndEl.setAttribute('role','dialog');sndEl.setAttribute('aria-modal','true');sndEl.setAttribute('aria-label','Send this photo');islw.insertBefore(sndEl,islEl);
let snd=null;
const sndK=()=>402/islw.getBoundingClientRect().width;
const sndAt=e=>{const b=islw.getBoundingClientRect(),k=402/b.width;return[(e.clientX-b.left)*k,(e.clientY-b.top)*k]};
const sndSay=t=>{const n=sndEl.querySelector('#sndc');if(n&&n.textContent!==t){n.textContent=t;fxPlay(n,'fx-txt')}};
const sndPlace=()=>{const l=snd.loc;return !l?'No place on this photo':isHome(l)?'Home is never sent':snd.place?'With its place, '+esc(areaOf(l)):'Place stays with you'};
// {img, title, loc, from: the element the photo is lifted from}
function sendPhoto(p){if(snd||isl)return;sndFit();const me=snd={...p,place:false,ok:[],mode:'home',x:201,y:PHH()/2,vx:0,vy:0,r:0,vr:0,s:1,vs:0,tx:PHOME[0],ty:PHOME[1],ppl:PPL.filter(n=>n!==S.who.split(' ')[0]).slice(0,6),prev:document.activeElement};
 const r=p.from&&p.from.getBoundingClientRect(),b=islw.getBoundingClientRect(),k=sndK();if(r&&r.width&&!RM()){me.x=(r.left+r.width/2-b.left)*k;me.y=(Math.max(r.top,b.top)+Math.min(r.bottom,b.bottom))/2*k-b.top*k;me.s=Math.min(2,r.width*k/PRW)}else{me.x=PHOME[0];me.y=PHOME[1]}
 sndEl.innerHTML=`<div class="sndb">${im(p.img,'','s')}</div>
 <header class="sndt"><button class="agx g" data-s="close" aria-label="Close">${ic('x')}</button><h2 class="ser" id="sndc" aria-live="polite">Who is it for?</h2><button class="sndd" data-s="close">Done</button></header>
 ${me.ppl.map((n,i)=>`<button class="sndp" data-s="to:${n}" style="left:${PSPOT[i][0]}px;top:${PSPOT[i][1]}px;--i:${i}" aria-label="Send to ${n}"><span class="sndr">${portraitOf(n,74)}<svg viewBox="0 0 92 92" aria-hidden="true"><circle cx="46" cy="46" r="43" pathLength="1"/></svg><i>${ic('check')}</i></span><b>${n}</b></button>`).join('')}
 <div class="sndf" id="sndf" aria-hidden="true"><span class="sndi">${im(p.img,'','l')}</span><em class="ser">${esc(p.title)}</em></div>
 <footer class="sndo"><button data-s="place" ${!p.loc||isHome(p.loc)?'disabled':''}>${ic('pin')}<span>${sndPlace()}</span></button><button data-s="out">${ic('share')}<span>Another app</span></button></footer>`;
 me.el=sndEl.querySelector('#sndf');sndEl.hidden=false;sndEl.classList.remove('out');ph.inert=true;sndPaint();sndRun();
 sndEl.querySelectorAll('.sndp').forEach((n,i)=>mxA(n,[{opacity:0,scale:.3,translate:'0 60px'},{opacity:1,scale:1,translate:'0 0'}],{duration:760,delay:160+i*55,easing:SPR.snap,fill:'backwards'}));
 sndEl.tabIndex=-1;sndEl.focus({preventScroll:true});
 // a small hop towards the people shows that it can be moved
 if(!RM())setTimeout(()=>{if(snd===me&&me.mode==='home'&&!me.ok.length){me.vy=-760;sndRun()}},1500)}
function sndClose(){if(!snd)return;const me=snd;snd=null;ph.inert=false;sndEl.classList.add('out');setTimeout(()=>{if(!snd){sndEl.hidden=true;sndEl.innerHTML=''}},RM()?0:330);if(me.prev&&me.prev.isConnected)me.prev.focus({preventScroll:true})}

/* ---------- the print: position, tilt and size each follow a spring ---------- */
function sndPaint(){const m=snd;m.el.style.transform=`translate(${m.x.toFixed(1)}px,${m.y.toFixed(1)}px) translate(-50%,-50%) rotate(${m.r.toFixed(2)}deg) scale(${m.s.toFixed(4)})`}
function sndRun(){const m=snd;if(!m||m.run||m.mode==='fly')return;if(RM()){m.x=m.tx;m.y=m.ty;m.r=0;m.s=1;sndPaint();return}m.run=true;let last=performance.now();
 const step=now=>{if(snd!==m||m.mode==='fly'){m.run=false;return}let left=Math.min(.1,(now-last)/1000);last=now;const held=m.mode==='drag',K=held?620:150,D=held?42:17.5,near=m.near,st=held?near?.42:1.05:1;
  while(left>0){const h=Math.min(left,1/120);left-=h;m.vx+=((m.tx-m.x)*K-m.vx*D)*h;m.vy+=((m.ty-m.y)*K-m.vy*D)*h;m.x+=m.vx*h;m.y+=m.vy*h;const tr=held?Math.max(-15,Math.min(15,m.vx*.02)):-2;m.vr+=((tr-m.r)*170-m.vr*15)*h;m.r+=m.vr*h;m.vs+=((st-m.s)*240-m.vs*24)*h;m.s+=m.vs*h}
  sndPaint();const still=!held&&Math.abs(m.vx)+Math.abs(m.vy)+Math.abs(m.vr)<1.5&&Math.hypot(m.tx-m.x,m.ty-m.y)<.4&&Math.abs(st-m.s)<.002;
  if(still){m.run=false;return}requestAnimationFrame(step)};requestAnimationFrame(step)}
const sndSpot=n=>PSPOT[snd.ppl.indexOf(n)];
// who is closest to a point, if anyone is within reach and does not have it yet
const sndNear=(x,y,reach)=>{let b=null,d=reach;snd.ppl.forEach(n=>{if(snd.ok.includes(n))return;const[a,c]=sndSpot(n),q=Math.hypot(x-a,y-c);if(q<d){d=q;b=n}});return b};
function sndMark(n){if(snd.near===n)return;snd.near=n;sndEl.querySelectorAll('.sndp').forEach(b=>b.classList.toggle('near',b.dataset.s==='to:'+n));sndEl.classList.toggle('aim',!!n);sndSay(n?'Let go for '+n:'Who is it for?')}

sndEl.addEventListener('pointerdown',e=>{if(!snd||e.button>0||snd.mode!=='home'||!e.target.closest('#sndf'))return;const[x,y]=sndAt(e);Object.assign(snd,{mode:'drag',pid:e.pointerId,gx:x-snd.x,gy:y-snd.y,h:[[performance.now(),x,y]],near:null});try{sndEl.setPointerCapture(e.pointerId)}catch(_){}snd.tx=snd.x;snd.ty=snd.y;sndEl.classList.add('held');sndRun()});
sndEl.addEventListener('pointermove',e=>{const m=snd;if(!m||m.mode!=='drag'||e.pointerId!==m.pid)return;const[x,y]=sndAt(e);m.h.push([performance.now(),x,y]);if(m.h.length>8)m.h.shift();const n=sndNear(x,y,78);sndMark(n);
 if(n){const[a,c]=sndSpot(n);m.tx=a+(x-a)*.3;m.ty=c+78+(y-c)*.3}else{m.tx=x-m.gx;m.ty=y-m.gy}sndRun()});
['pointerup','pointercancel'].forEach(t=>sndEl.addEventListener(t,e=>{const m=snd;if(!m||m.mode!=='drag'||e.pointerId!==m.pid)return;sndEl.classList.remove('held');const[x,y]=m.h[m.h.length-1],now=performance.now(),o=m.h.find(q=>now-q[0]<110),l=m.h[m.h.length-1];let n=m.near;
 // a flick counts too: carry the last movement on a little and see who it was meant for
 if(!n&&t==='pointerup'&&o&&l[0]>o[0]){const dt=(l[0]-o[0])/1000,vx=(l[1]-o[1])/dt,vy=(l[2]-o[2])/dt;if(Math.hypot(vx,vy)>520)for(let k=.04;k<=.42&&!n;k+=.04)n=sndNear(l[1]+vx*k,l[2]+vy*k,66)}
 sndMark(null);m.tx=PHOME[0];m.ty=PHOME[1];if(n&&t==='pointerup')sndTo(n);else{m.mode='home';sndRun()}}));
async function sndTo(n){const m=snd;if(!m||m.mode==='fly')return;const b=sndEl.querySelector(`[data-s="to:${n}"]`);if(m.ok.includes(n)){sndSay('Demo: nothing was sent');fxPlay(b,'fx-nope');return}
 m.mode='fly';m.ok.push(n);const[tx,ty]=sndSpot(n),x0=m.x,y0=m.y,d=Math.hypot(tx-x0,ty-y0),cx=(x0+tx)/2+(tx<=x0?1:-1)*d*.16,cy=Math.min(y0,ty)-d*.12,kf=[];
 for(let i=0;i<=16;i++){const t=i/16,u=1-t,x=u*u*x0+2*u*t*cx+t*t*tx,y=u*u*y0+2*u*t*cy+t*t*ty;kf.push({transform:`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%) rotate(${(m.r*u+(tx-x0)*.05*Math.sin(Math.PI*t)).toFixed(1)}deg) scale(${(m.s+(.2-m.s)*t*t).toFixed(3)})`,opacity:t>.86?1-(t-.86)/.14:1})}
 const a=mxA(m.el,kf,{duration:260+d*.75,easing:'cubic-bezier(.5,.05,.75,.75)',fill:'forwards'});if(a)await a.finished.catch(()=>{});if(snd!==m)return;
 // caught
 if(navigator.vibrate)try{navigator.vibrate(12)}catch(_){}
 b.classList.add('sending');const r=b.querySelector('.sndr');mxA(r,[{scale:1},{scale:1.2,offset:.28},{scale:1}],{duration:620,easing:'ease-out'});
 if(!RM()){const s=document.createElement('s');s.className='sndw';r.prepend(s);mxA(s,[{scale:.8,opacity:.8},{scale:2,opacity:0}],{duration:800,easing:'cubic-bezier(.2,.7,.3,1)'}).onfinish=()=>s.remove()}
 sndSay(`On its way to ${n} (demo)`);
 // another print comes up, so it can go to someone else as well
 const more=m.ok.length<m.ppl.length;Object.assign(m,{x:PHOME[0],y:PHH()+(more?136:326),vx:0,vy:0,r:5,vr:0,s:1,vs:0,tx:PHOME[0],ty:more?PHOME[1]:PHH()+326,mode:'home'});sndPaint();if(a)a.cancel();if(more)setTimeout(()=>{if(snd===m)sndRun()},RM()?0:420);
 await islWait(1150);X.past.unshift({to:n+' (demo)',t:'Today '+new Date().toTimeString().slice(0,5),k:m.img,title:m.title});save();if(snd!==m){islPing('Demo: nothing was sent');return}
 b.classList.replace('sending','ok');b.setAttribute('aria-label',n+' (demo)');sndEl.classList.add('some');sndSay('Demo: nothing was sent')}
sndEl.addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(!b||!snd)return;const[v,a]=b.dataset.s.split(':');if(v==='close')sndClose();else if(v==='to'){if(snd.mode==='home')sndTo(a)}
 else if(v==='out'){const p=snd;sndClose();sharePic(p.img,{title:p.title,text:[p.text,p.place&&p.loc&&!isHome(p.loc)?areaOf(p.loc):''].filter(Boolean).join('\n')||null}).then(shareSaid)}
 else if(v==='place'){snd.place=!snd.place;b.classList.toggle('on',snd.place);b.setAttribute('aria-pressed',snd.place);b.lastElementChild.innerHTML=sndPlace();fxPlay(b.lastElementChild,'fx-txt')}});
addEventListener('keydown',e=>{if(!snd)return;if(e.key==='Escape'){e.stopPropagation();sndClose()}
 if(e.key==='Tab'){const l=[...sndEl.querySelectorAll('button:not([disabled])')].filter(n=>n.offsetParent),i=l.indexOf(document.activeElement);if(e.shiftKey?i<=0:i===l.length-1||i<0){e.preventDefault();l[e.shiftKey?l.length-1:0].focus()}}},true);
const sendActs={
 sendpic:id=>{const e=byId(id)||entry(S.cur);if(e&&e.img)sendPhoto({img:e.img,title:e.title,loc:e.loc,from:ph.querySelector('.scr:not(.leave) .hero')})},
 sendgal:()=>{const g=document.getElementById('gal'),c=g&&[...g.children].sort((a,b)=>{const m=g.getBoundingClientRect(),x=n=>{const r=n.getBoundingClientRect();return Math.abs(r.left+r.width/2-m.left-m.width/2)};return x(a)-x(b)})[0];if(!c)return;const e=byId(c.dataset.a.slice(5));sendPhoto({img:e.img,title:e.title,loc:e.loc,from:c.querySelector('.pf')})}};
