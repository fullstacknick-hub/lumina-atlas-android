/* ---------- motion, part two ----------
   render() and fxDiff() call into these. Anything that plays by itself checks RM() first;
   drags stay available under "reduce motion" because the finger drives them. */
/* --- springs: solved once, then handed to CSS and WAAPI as linear() curves ---
   z is the damping ratio. 1 never overshoots; lower swings further past the end before it settles. */
const spring=(z,n=44)=>{const s=[];for(let i=0;i<=n;i++){const t=i/n;let x;if(z>=1){const w=9.2;x=1-Math.exp(-w*t)*(1+w*t)}else{const w=6.9/z,d=w*Math.sqrt(1-z*z);x=1-Math.exp(-z*w*t)*(Math.cos(d*t)+z*w/d*Math.sin(d*t))}s.push(+(i===n?1:x).toFixed(4))}return `linear(${s.join(',')})`};
const SPR=CSS.supports('animation-timing-function','linear(0,1)')?{glide:spring(1),soft:spring(.86),snap:spring(.7),pop:spring(.5)}:{glide:'cubic-bezier(.16,1,.3,1)',soft:'cubic-bezier(.2,1.05,.3,1)',snap:'cubic-bezier(.34,1.3,.64,1)',pop:'cubic-bezier(.34,1.56,.64,1)'};
[document.documentElement,ph].forEach(n=>{n.style.setProperty('--spring',SPR.snap);n.style.setProperty('--out',SPR.glide);n.style.setProperty('--soft',SPR.soft);n.style.setProperty('--pop',SPR.pop)});
const EASE=SPR.glide;

const mxK=()=>ph.offsetWidth/ph.getBoundingClientRect().width||1; // the phone may be scaled to fit
const mxA=(el,kf,o)=>RM()||!el.animate?null:el.animate(kf,{easing:EASE,...o});

/* --- photo continuity: card -> hero -> card --- */
let mxFrom=null,mxOrigin=null;
// called before the DOM is replaced; decides whether this navigation can be a zoom
function mxZoom(old,s){
 const from=mxFrom;
 if(dir==='push'&&s==='photo-note'){
  mxOrigin=null;const g=from&&old.contains(from)&&entry(S.cur).img&&from.querySelector('img.lz');if(!g)return null;
  const box=g.parentElement,r=box.getBoundingClientRect();if(r.width<30)return null;
  const act=from.dataset.a;mxOrigin={scr:lastScreen,act,i:[...old.querySelectorAll('[data-a]')].filter(n=>n.dataset.a===act).indexOf(from)};
  g.classList.add('mx-hide');return {d:'zoom',src:g.getAttribute('src'),r,rad:getComputedStyle(box).borderTopLeftRadius,pos:g.style.objectPosition}}
 if(dir==='pop'&&lastScreen==='photo-note'&&mxOrigin&&mxOrigin.scr===s&&mxOrigin.act==='open:'+S.cur&&old.scrollTop<300){
  const g=old.querySelector('.hero img');if(!g)return null;
  return {d:'unzoom',src:g.getAttribute('src'),r:g.parentElement.getBoundingClientRect(),rad:'0px',pos:g.style.objectPosition,old:g}}
 return null}
/* --- full-screen rooms open out of the thing you touched, and close back into it --- */
const BLOOM=['agent','sanctuary','breathe','let-go','camera-life','camera-pro','weather'],mxOrg={};
function mxBloom(old,s){const set=o=>Object.entries(o).forEach(([k,v])=>ph.style.setProperty(k,v));
 if(dir==='push'&&BLOOM.includes(s)){const f=mxFrom&&mxFrom.isConnected?mxFrom.querySelector('.lens')||mxFrom:null;delete mxOrg[s];if(!f)return '';const b=ph.getBoundingClientRect(),k=mxK(),r=f.getBoundingClientRect();if(r.width<20)return '';
  const px=v=>Math.max(0,v*k).toFixed(1)+'px',rad=f.matches('.agb,.lens')?'60px':getComputedStyle(f).borderTopLeftRadius||'20px';
  set(mxOrg[s]={'--bt':px(r.top-b.top),'--bl':px(r.left-b.left),'--bb':px(b.bottom-r.bottom),'--brt':px(b.right-r.right),'--brd':rad});mxOrg[s].from=lastScreen;return 'bloom'}
 const o=dir==='pop'&&mxOrg[lastScreen];if(o&&o.from===s){const{from,...v}=o;set(v);return 'unbloom'}return ''}
// called once the new screen is laid out
function mxLand(z,sc){
 let g;if(z.d==='zoom')g=sc.querySelector('.hero img');
 else{const t=[...sc.querySelectorAll('[data-a]')].filter(n=>n.dataset.a===mxOrigin.act)[mxOrigin.i];g=t&&t.querySelector('img.lz');mxOrigin=null}
 if(!g)return;const box=g.parentElement,b=ph.getBoundingClientRect(),k=mxK(),t=box.getBoundingClientRect();
 if(t.bottom<b.top||t.top>b.bottom||t.right<b.left||t.left>b.right)return;
 const kf=(r,rad)=>({left:(r.left-b.left)*k+'px',top:(r.top-b.top)*k+'px',width:r.width*k+'px',height:r.height*k+'px',borderRadius:rad});
 const f=document.createElement('div'),c=document.createElement('img');f.className='mxfly';c.src=z.src;c.alt='';c.style.objectPosition=z.pos;f.appendChild(c);
 const end=kf(t,getComputedStyle(box).borderTopLeftRadius);Object.assign(f.style,end);ph.insertBefore(f,fxLayer);
 g.classList.add('mx-hide');if(z.old)z.old.classList.add('mx-hide');
 const done=()=>{g.classList.remove('mx-hide');f.remove()};
 const a=mxA(f,[kf(z.r,z.rad),end],{duration:540});if(a)a.onfinish=done;setTimeout(done,a?700:0)}

/* --- gliding layout: measure before, compare after, play the difference --- */
let mxSnap=null;
const mxMeasure=root=>{const m=new Map();root.querySelectorAll('*').forEach(n=>{if(!n.ownerSVGElement)m.set(n,n.getBoundingClientRect())});return m};
// side-scrolling strips keep their place across a re-render
const MXSTRIP='.strip,.cats,.rel,.tone,.gal,.iss,.typerow,.chips,.row';
const mxStrips=sc=>[...sc.querySelectorAll(MXSTRIP)].map(n=>n.scrollLeft);
const mxStripsBack=(sc,l)=>{const n=[...sc.querySelectorAll(MXSTRIP)];if(n.length===l.length)n.forEach((x,i)=>{if(l[i])x.scrollLeft=l[i]})};
// pairs run parent-first; a child only plays what its parent isn't already moving it by
function mxGlide(pairs,snap){
 const b=ph.getBoundingClientRect(),k=mxK(),off=new Map(),seen=r=>r.bottom>b.top-80&&r.top<b.bottom+80;
 const plan=pairs.map(([n,o,ok])=>{const a=snap.get(o),z=a&&n.getBoundingClientRect(),up=off.get(n.parentElement)||[0,0];off.set(n,up);
  if(!a||!ok||!a.width||!z.width||(!seen(a)&&!seen(z)))return null;
  const dx=a.left-z.left,dy=a.top-z.top,x=dx-up[0],y=dy-up[1];
  if(Math.abs(x)+Math.abs(y)<2||Math.abs(y)>520)return null;off.set(n,[dx,dy]);return [n,x*k,y*k]}).filter(Boolean);
 if(plan.length<140)plan.forEach(([n,x,y])=>mxA(n,[{translate:`${x}px ${y}px`},{translate:'0px 0px'}],{duration:480}))}
// rows that were removed fade where they stood while their neighbours close the gap
const MXROW='.li,.tagx,.post,.wcard,.env,.tcard,.asset,.jc,.hc,.chips>*,.bub';
function mxLeave(gone,parent,snap){
 const l=gone.filter(o=>snap.has(o)&&o.matches(MXROW));if(!parent||!l.length||l.length>4)return;const k=mxK(),b=ph.getBoundingClientRect();
 l.forEach(o=>{const r=snap.get(o);if(!r.width||r.bottom<b.top||r.top>b.bottom)return;
  o.className=clsOf(o).join(' ')+' fx-ghost';o.inert=true;o.setAttribute('aria-hidden','true');o.removeAttribute('id');o.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));
  Object.assign(o.style,{position:'absolute',margin:0,left:0,top:0,width:r.width*k+'px',height:r.height*k+'px',animation:'none',zIndex:0});parent.appendChild(o);
  const q=o.getBoundingClientRect();o.style.left=(r.left-q.left)*k+'px';o.style.top=(r.top-q.top)*k+'px';
  const a=mxA(o,[{opacity:1,scale:1},{opacity:0,scale:.92}],{duration:260,fill:'forwards'});if(a)a.onfinish=()=>o.remove();setTimeout(()=>o.remove(),a?400:0)})}

/* --- numbers roll, charts morph, words arrive --- */
const mxTween=(ms,fn)=>{const t0=performance.now(),f=now=>{const p=Math.max(0,Math.min(1,(now-t0)/ms));if(fn(p>=1?1:1-Math.pow(2,-10*p))!==false&&p<1)requestAnimationFrame(f)};fn(0);requestAnimationFrame(f)};
const NUMRE=/^([^A-Za-z\d]*)(\d[\d,]*(?:\.\d+)?)(\D*)$/;
function mxNumbers(n,o){
 const tx=e=>[...e.childNodes].filter(c=>c.nodeType===3),a=tx(n),b=tx(o);if(a.length!==b.length)return false;let hit=false;
 a.forEach((t,i)=>{const to=t.data.match(NUMRE),fr=b[i].data.match(NUMRE);if(!to||!fr||t.data===b[i].data||/^0\d/.test(to[2]))return;
  const v=s=>parseFloat(s.replace(/,/g,'')),x=v(fr[2]),y=v(to[2]),dec=(to[2].split('.')[1]||'').length,comma=(to[2]+fr[2]).includes(',');
  if(!dec&&Math.abs(x-y)<2)return;hit=true;const last=t.data;
  mxTween(650,p=>{if(p===1){t.data=last;return false}if(p&&!t.isConnected)return false;const c=x+(y-x)*p;t.data=to[1]+(dec?c.toFixed(dec):comma?Math.round(c).toLocaleString('en-US'):Math.round(c))+to[3]})});
 return hit}
function mxShape(n,o){
 const g=(e,a)=>e.getAttribute(a),tag=n.tagName;
 if(tag==='rect'||tag==='circle'){const A={},B={};
  (tag==='rect'?['x','y','width','height']:['cx','cy','r']).forEach(a=>{if(g(n,a)!==g(o,a)&&g(n,a)&&g(o,a)&&!/%/.test(g(n,a)+g(o,a))){A[a]=g(o,a)+'px';B[a]=g(n,a)+'px'}});
  [['fill','fill'],['opacity','opacity'],['stroke','stroke'],['stroke-dasharray','strokeDasharray']].forEach(([a,c])=>{if(g(n,a)!==g(o,a)&&g(n,a)&&g(o,a)){A[c]=g(o,a);B[c]=g(n,a)}});
  if(Object.keys(A).length)mxA(n,[A,B],{duration:620})}
 else if(tag==='text'){const dx=g(o,'x')-g(n,'x'),dy=g(o,'y')-g(n,'y');if((dx||dy)&&n.classList.contains('say'))mxA(n,[{translate:`${dx}px ${dy}px`},{translate:'0px 0px'}],{duration:420})}
 else if(tag==='path'){const to=g(n,'d'),fr=g(o,'d'),R=/-?\d*\.?\d+/g;if(!to||!fr||to===fr||to.replace(R,'#')!==fr.replace(R,'#'))return;const x=fr.match(R).map(Number),y=to.match(R).map(Number);
  mxTween(620,p=>{if(p===1){n.setAttribute('d',to);return false}if(p&&!n.isConnected)return false;let i=0;n.setAttribute('d',to.replace(R,()=>{const k=i++;return +(x[k]+(y[k]-x[k])*p).toFixed(2)}))})}
 else if(tag==='line'||tag==='polyline'){(tag==='line'?['x1','x2','y1','y2']:['points']).forEach(a=>{const to=g(n,a),fr=g(o,a);if(to===fr||!to||!fr)return;
  const x=fr.trim().split(/[\s,]+/).map(Number),y=to.trim().split(/[\s,]+/).map(Number);if(x.length!==y.length||x.concat(y).some(isNaN))return;
  mxTween(620,p=>{if(p===1){n.setAttribute(a,to);return false}if(p&&!n.isConnected)return false;n.setAttribute(a,y.map((v,i)=>(x[i]+(v-x[i])*p).toFixed(2)).join(' '))})})}}
function mxGrow(n){if(n.tagName!=='rect'||!n.dataset.a)return;const o={transformBox:'fill-box',transformOrigin:'50% 100%'};mxA(n,[{transform:'scaleY(0)',...o},{transform:'scaleY(1)',...o}],{duration:620})}
function mxWords(el){
 if(RM()||el.children.length)return;const t=el.textContent,w=t.split(/(\s+)/),step=Math.min(34,900/w.length);el.textContent='';
 w.forEach((s,i)=>{if(!s.trim()){el.append(s);return}const n=document.createElement('span');n.className='mxw';n.style.setProperty('--w',Math.round(i*step));n.textContent=s;el.append(n)});
 setTimeout(()=>{if(el.isConnected)el.textContent=t},1500)}

const stH=()=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--phone-top'))||51; // the height of the status bar, as the page counts it
/* --- after every render --- */
let mxFocus=null,mxTab=null;
function mxAfter(sc,nav,top){
 if(!sc)return;
 if(cur()==='agent')agDeck(sc);
 // the page title moves up into the bar once it has scrolled away
 // it lives in the free space between the bar's two ends: centred on the screen when there is room, cut short when there is not
 const tb=sc.querySelector(':scope>.bar'),gap=tb&&tb.querySelector(':scope>.sp'),h=gap&&sc.querySelector(':scope>h1,:scope>.row>h1,:scope>.sky h1');if(h&&gap.offsetWidth>70){const t=document.createElement('span'),mid=tb.offsetWidth/2-gap.offsetLeft,half=Math.min(mid,gap.offsetWidth-mid),at=h.getBoundingClientRect().bottom*mxK()-sc.getBoundingClientRect().top*mxK()+sc.scrollTop-tb.offsetHeight-parseFloat(getComputedStyle(sc).paddingTop);
  t.className='mx-ttl';t.textContent=h.textContent;t.setAttribute('aria-hidden','true');if(half>60){t.style.left=mid-half+'px';t.style.right=gap.offsetWidth-mid-half+'px'}gap.appendChild(t);const f=()=>t.classList.toggle('mx-on',sc.scrollTop>at);sc.addEventListener('scroll',f,{passive:true});f()}
 // moving between tabs slides a little in the direction you moved
 const ti=BAR[S.mode].findIndex(x=>x[0]===lastScreen);if(nav){if(ti>=0&&mxTab&&mxTab[0]===S.mode&&mxTab[1]!==ti&&sc.classList.contains('in-fade')){sc.classList.add('mx-dirx');sc.style.setProperty('--dx',ti>mxTab[1]?1:-1)}
  const ind=ph.querySelector(':scope>.nav>.ind');if(ti>=0&&mxTab&&mxTab[1]!==ti&&ind)mxA(ind,[{scale:'1 1'},{scale:'1.34 .86',offset:.22},{scale:'1 1'}],{duration:620,easing:'ease-out'});mxTab=ti>=0?[S.mode,ti]:mxTab}
 // the header turns to frosted paper as soon as something passes under it; over a full-height photo, once the photo has passed
 // over a large field (.sky) the paper takes the field's own colour (mx-over)
 const bar=sc.querySelector(':scope>.bar,:scope>.hbar,:scope>.agt'),hero=bar&&bar.matches('.hbar')&&sc.querySelector('.hero'),sky=sc.querySelector(':scope>.sky'),sb=document.getElementById('sb');
 if(bar||!sc.matches('.full,.imm')){const lim=hero?hero.offsetHeight-bar.offsetHeight:0,end=sky?sky.offsetHeight-(bar?stH()+52:stH()):0,n=bar||sb,f=()=>{const y=sc.scrollTop,on=y>lim;n.classList.toggle(bar?'mx-stuck':'scrolled',on);n.classList.toggle('mx-over',on&&y<end);if(hero)sb.classList.toggle('w',!on)};sc.addEventListener('scroll',f,{passive:true});f()}
 // the quick-menu button steps out of the way while you read down
 const fb=ph.querySelector(':scope>.fab:not(.fx-ghost)');if(fb&&!qm){let y0=top;sc.addEventListener('scroll',()=>{const y=sc.scrollTop;if(Math.abs(y-y0)>10){fb.classList.toggle('mx-tuck',y>y0&&y>120);y0=y}},{passive:true})}
 navTurn();if(nav)mxFocus=null;const fo=sc.querySelector('.focus');if(fo&&mxFocus)Object.assign(fo.style,mxFocus);
 mxEdge.classList.toggle('on',mxCanBack())}
// a blocked submit shakes the field it is about
function nope(id){const n=document.getElementById(id);if(n){fxPlay(n.closest('.addbar,.sbox,.whin')||n,'fx-nope');n.focus({preventScroll:true})}}

/* --- tap to focus in the viewfinder --- */
ph.addEventListener('click',e=>{const vf=e.target.closest('.vf');if(!vf||e.target.closest('button,.camb,.camtop'))return;const fo=vf.querySelector('.focus');if(!fo)return;
 const b=ph.getBoundingClientRect(),k=mxK(),lim=(v,a,z)=>Math.max(a,Math.min(z,v));
 mxFocus={left:lim((e.clientX-b.left)*k-59,8,276)+'px',top:lim((e.clientY-b.top)*k-59,160,470)+'px'};Object.assign(fo.style,mxFocus);fxPlay(fo,'fx-lock')});

/* --- drags: swipe back from the left edge, pull the sheet down --- */
const mxEdge=document.createElement('b');mxEdge.className='mx-edge';fxLayer.appendChild(mxEdge);
const mxCanBack=()=>S.signedIn&&S.stack.length>1&&!sheet&&!qm&&!edDirty();
let mxD=null;
ph.addEventListener('dragstart',e=>e.preventDefault());
ph.addEventListener('pointerdown',e=>{
 if(e.button>0||mxD)return;const k=mxK(),x=(e.clientX-ph.getBoundingClientRect().left)*k,sh=e.target.closest('.sheet');
 if(sh&&!e.target.closest('button,input,textarea,.cml'))mxD={kind:'sheet',el:sh};
 else if(!native.on&&x<26&&mxCanBack()&&!e.target.closest('input,textarea,select'))mxD={kind:'back',el:ph.querySelector('.scr:not(.leave)')};
 if(mxD)Object.assign(mxD,{id:e.pointerId,x:e.clientX,y:e.clientY,k,t:e.timeStamp,v:0,last:0,on:false})});
function mxBegin(d){
 d.on=true;ph.classList.add('mx-drag');try{ph.setPointerCapture(d.id)}catch(_){}
 d.el.classList.remove('in-push','in-pop','in-fade','in-zoom','enter');d.el.style.animation='none';
 if(d.kind==='back'){const top=S.stack.pop(),p=cur(),now=Object.entries(CTX).map(([k,f])=>[k,f()]);let html='';ctxBack();try{html=(V[p]||(()=>later(p)))()}finally{S.stack.push(top);now.forEach(([k,v])=>{if(k==='cur'||k==='day')S[k]=v;else X[k]=v})}
  // the screen underneath is a still copy; the real one is rendered when the swipe completes
  const u=d.under=document.createElement('div');u.className='scr leave s-'+p+(IMM.includes(p)?' imm':'')+(hasBar(p)?' hasbar':'')+(/^camera/.test(p)?' full':'')+(p==='photo-note'&&html.includes('class="hero"')?' top0':'');u.innerHTML=html;trDom(u);u.inert=true;u.setAttribute('aria-hidden','true');
  u.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));d.el.before(u);mapMount(u);u.scrollTop=SCROLLS.get(p)||0;d.el.classList.add('mx-top')}}
function mxMove(d,v){
 d.pos=Math.max(0,v);
 if(d.kind==='sheet'){d.el.style.translate=`0 ${d.pos}px`;return}
 const p=Math.min(1,d.pos/ph.offsetWidth);d.el.style.translate=d.pos+'px 0';d.under.style.translate=-30*(1-p)+'% 0';d.under.style.filter=`brightness(${.82+.18*p})`}
function mxStop(d){mxD=null;ph.classList.remove('mx-drag');if(d.under)d.under.remove();d.el.classList.remove('mx-top');d.el.style.translate=''}
addEventListener('pointermove',e=>{const d=mxD;if(!d||e.pointerId!==d.id||d.settle)return;
 if(!d.el.isConnected){mxStop(d);return}
 const dx=(e.clientX-d.x)*d.k,dy=(e.clientY-d.y)*d.k,main=d.kind==='back'?dx:dy,cross=d.kind==='back'?dy:dx;
 if(!d.on){if(Math.abs(cross)>10&&Math.abs(cross)>Math.abs(main)){mxD=null;return}if(main<8)return;mxBegin(d)}
 const dt=Math.max(1,e.timeStamp-d.t);d.v=d.v*.5+(main-d.last)/dt*.5;d.last=main;d.t=e.timeStamp;mxMove(d,main)});
function mxEnd(e){const d=mxD;if(!d||e.pointerId!==d.id||d.settle)return;if(!d.on){mxD=null;return}
 if(!d.el.isConnected){mxStop(d);return}
 const size=d.kind==='back'?ph.offsetWidth:d.el.offsetHeight,v=e.timeStamp-d.t>80?0:d.v,go=e.type==='pointerup'&&(v>.45||d.pos>size*.4);
 if(d.kind==='sheet'&&go){mxD=null;ph.classList.remove('mx-drag');A.closesheet();return}
 const fin=()=>{if(!go||!d.el.isConnected){mxStop(d);return}mxD=null;ph.classList.remove('mx-drag');pop();editing=false;dir='cut';save();render(true)};
 if(RM()){fin();return}
 d.settle=true;const from=d.pos,to=go?size:0;
 mxTween(300,p=>{if(mxD!==d)return false;if(!d.el.isConnected){mxStop(d);return false}mxMove(d,from+(to-from)*p);if(p===1)fin()})}
addEventListener('pointerup',mxEnd);addEventListener('pointercancel',mxEnd);

/* --- horizontal strips: drag with a mouse, as a finger would --- */
// one glide at a time per strip; snapping is off while it runs so the two never fight
let mxSn=0;
function mxSlide(el,to,ms=420){const from=el.scrollLeft,run=el._slide=++mxSn,end=()=>{el._slide=0;el.style.scrollSnapType=''};
 if(RM()||Math.abs(to-from)<1){el.scrollLeft=to;end();return}el.style.scrollSnapType='none';
 mxTween(ms,p=>{if(el._slide!==run)return false;el.scrollLeft=from+(to-from)*p;if(p===1)end()})}
let mxS=null,mxSlid=false;
const mxStripAt=t=>{for(let n=t;n&&n!==ph;n=n.parentElement)if(n.matches(MXSTRIP+',.hscr')&&n.scrollWidth>n.clientWidth+2&&/auto|scroll/.test(getComputedStyle(n).overflowX))return n;return null};
ph.addEventListener('pointerdown',e=>{mxSlid=false;mxS=null;if(e.pointerType!=='mouse'||e.button>0||mxD||e.target.closest('input,textarea,select,.cmap'))return;
 const el=mxStripAt(e.target);if(!el)return;el._slide=0;mxS={el,x:e.clientX,y:e.clientY,from:el.scrollLeft,k:mxK(),t:e.timeStamp,last:e.clientX,v:0,on:false,id:e.pointerId}});
addEventListener('pointermove',e=>{const d=mxS;if(!d||e.pointerId!==d.id)return;if(!d.el.isConnected||!(e.buttons&1)){mxS=null;return}
 const dx=(e.clientX-d.x)*d.k,dy=(e.clientY-d.y)*d.k;if(!d.on){if(Math.abs(dy)>9&&Math.abs(dy)>Math.abs(dx)){mxS=null;return}if(Math.abs(dx)<6)return;d.on=mxSlid=true;d.el.style.scrollSnapType='none';d.el.classList.add('mx-grab');getSelection()?.removeAllRanges()}
 const dt=Math.max(1,e.timeStamp-d.t);d.v=d.v*.6+(e.clientX-d.last)*d.k/dt*.4;d.last=e.clientX;d.t=e.timeStamp;d.el.scrollLeft=d.from-dx;d.over=d.from-dx-d.el.scrollLeft});
function mxSlideEnd(e){const d=mxS;if(!d||e.pointerId!==d.id)return;mxS=null;if(!d.on)return;const el=d.el;el.classList.remove('mx-grab');el.style.scrollSnapType='';
 // pulled past its end: a strip can offer what comes next
 if(el.dataset.pull&&Math.abs(d.over||0)>56&&e.type==='pointerup'){const a=el.dataset.pull.split('|')[d.over<0?0:1];if(a){const i=a.indexOf(':');A[a.slice(0,i)](a.slice(i+1));return}}
 const still=e.timeStamp-d.t>70,max=el.scrollWidth-el.clientWidth;let to=Math.max(0,Math.min(max,el.scrollLeft-(still?0:Math.max(-2.2,Math.min(2.2,d.v))*230)));
 if(getComputedStyle(el).scrollSnapType!=='none'){const r=el.getBoundingClientRect(),pad=parseFloat(getComputedStyle(el).scrollPaddingLeft)||0,at=[...el.children].map(c=>Math.max(0,Math.min(max,(c.getBoundingClientRect().left-r.left)*d.k+el.scrollLeft-pad)));
  if(el.id==='iss'){const n=Math.round(d.from/el.clientWidth),m=el.scrollLeft-d.from;issGo(Math.abs(m)>el.clientWidth*.22||Math.abs(d.v)>.45&&!still?n+Math.sign(m):n);return}
  to=at.reduce((b,x)=>Math.abs(x-to)<Math.abs(b-to)?x:b,at[0]||0)}
 mxSlide(el,to)}
addEventListener('pointerup',mxSlideEnd);addEventListener('pointercancel',mxSlideEnd);
// letting go of a drag on top of a card must not open it
addEventListener('click',e=>{if(mxSlid&&e.detail){e.stopPropagation();e.preventDefault()}mxSlid=false},true);

/* --- appearance and accent open outward from the tap --- */
let mxPt=null;addEventListener('pointerdown',e=>{mxPt={x:e.clientX,y:e.clientY,t:performance.now()}},true);
function themeSwap(fn){
 if(!document.startViewTransition||RM()){fn();return}
 const b=ph.getBoundingClientRect(),p=mxPt&&performance.now()-mxPt.t<1500?mxPt:{x:b.left+b.width/2,y:b.top+b.height/2},R=Math.hypot(Math.max(p.x,innerWidth-p.x),Math.max(p.y,innerHeight-p.y));
 const t=document.startViewTransition(fn);
 t.ready.then(()=>document.documentElement.animate({clipPath:[`circle(0px at ${p.x}px ${p.y}px)`,`circle(${R}px at ${p.x}px ${p.y}px)`]},{duration:700,easing:'cubic-bezier(.4,0,.2,1)',pseudoElement:'::view-transition-new(root)'})).catch(()=>{});
 t.finished.catch(()=>{})}

/* --- the Motion control: plays by default, Reduced turns it off, the choice is remembered --- */
// until you choose, the phone's own setting (Accessibility > Remove animations) decides
const stillWanted=matchMedia('(prefers-reduced-motion: reduce)');
function motionSet(v){store.set('lumina-motion',v);document.documentElement.dataset.motion=v;if(atOn)atStop();render()}
stillWanted.addEventListener('change',()=>{if(!store.get('lumina-motion')){document.documentElement.dataset.motion=stillWanted.matches?'reduced':'full';render()}});

/* --- surfaces lean towards the finger --- */
const TILT='.cover,.memory,.jc,.sanc,.qroom,.agmc,.insp>button,.rcv,.pkc,.stgrid>button,.lookb button,.qwarm button,.tpg button';let mxT=null;
const mxUntilt=()=>{if(!mxT)return;mxT.classList.remove('mx-tilt');mxT=null};
ph.addEventListener('pointerdown',e=>{if(RM()||e.button>0)return;const t=e.target.closest(TILT);if(!t)return;const r=t.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5,a=r.width>200?5:8;t.style.setProperty('--rx',(-y*a).toFixed(2)+'deg');t.style.setProperty('--ry',(x*a).toFixed(2)+'deg');t.classList.add('mx-tilt');mxT=t},{passive:true});
['pointerup','pointercancel','scroll'].forEach(t=>addEventListener(t,mxUntilt,{passive:true,capture:true}));

/* --- a yes gives off a little light --- */
const SPARK=/^(fav|like|mylike|todo|checkin|rx|linkas|save)/;
const lit=el=>onness(el)+el.matches('.done')+el.querySelectorAll('.on,.done').length; // how "yes" a control looks; a spark needs it to go up
function mxSpark(el){if(RM()||!el)return;const b=ph.getBoundingClientRect(),k=mxK(),r=(el.querySelector('svg')||el).getBoundingClientRect(),x=(r.left+r.width/2-b.left)*k,y=(r.top+r.height/2-b.top)*k;
 const ring=document.createElement('s');ring.className='mx-ring';ring.style.left=x+'px';ring.style.top=y+'px';fxLayer.appendChild(ring);ring.animate([{scale:.3,opacity:.7},{scale:1.5,opacity:0}],{duration:520,easing:'cubic-bezier(.2,.8,.3,1)'}).onfinish=()=>ring.remove();
 for(let i=0;i<9;i++){const n=document.createElement('s'),a=i/9*6.283+Math.random()*.5,d=24+Math.random()*20,z=3+Math.random()*3.5;n.className='mx-fleck';Object.assign(n.style,{left:x+'px',top:y+'px',width:z+'px',height:z+'px',background:['var(--acc)','#ffb45c','#ffe2a8'][i%3]});fxLayer.appendChild(n);
  n.animate([{transform:'translate(-50%,-50%) scale(.4)',opacity:1},{transform:`translate(${(Math.cos(a)*d).toFixed(1)}px,${(Math.sin(a)*d).toFixed(1)}px) scale(1)`,opacity:1,offset:.55},{transform:`translate(${(Math.cos(a)*d*1.16).toFixed(1)}px,${(Math.sin(a)*d*1.16+9).toFixed(1)}px) scale(0)`,opacity:0}],{duration:620+Math.random()*200,easing:'cubic-bezier(.15,.8,.35,1)'}).onfinish=()=>n.remove()}}

/* --- a chart is read by running a finger along it --- */
let mxCh=null;
const mxRead=e=>{const t=document.elementFromPoint(e.clientX,e.clientY),r=t&&t.closest('.scrub rect[data-a]');if(!r||r.dataset.a===mxCh)return;mxCh=r.dataset.a;const i=mxCh.indexOf(':');A[mxCh.slice(0,i)](mxCh.slice(i+1));if(navigator.vibrate)try{navigator.vibrate(4)}catch(_){}};
ph.addEventListener('pointerdown',e=>{const r=e.target.closest('.scrub rect[data-a]');if(r&&e.button<1)mxCh=r.dataset.a+' '},{passive:true});
addEventListener('pointermove',e=>{if(mxCh&&e.buttons)mxRead(e)},{passive:true});
['pointerup','pointercancel'].forEach(t=>addEventListener(t,()=>{mxCh=null},{passive:true}));
