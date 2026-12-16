/* ---------- Android: the Back gesture, the colour of the bars, and the app put away ----------
   One list decides what Back closes, from the top down. The phone is told whether there is anything left to close:
   if not, Back leaves the app, with Android's own animation. */
const overlay=()=>{
 if(snd)return sndClose;
 if(isl)return isl.step==='fly'||isl.step==='send'?()=>{}:isl.step==='rev'?()=>{isl.step='to';islTargets();islFocus()}:islClose;
 if(pk)return ()=>pkClose();
 if(camShut.on)return ()=>{};
 if(sheet)return ()=>A.closesheet();
 if(qm)return ()=>A.qm();
 if(!S.signedIn)return X.signup?()=>A.signupmode('0'):null;
 const s=cur();
 if(s==='world'&&wOpen)return ()=>wSide(false);
 if(/^camera/.test(s)){if(camR)return ()=>A.clip();if(X.dial)return ()=>A.dial(X.dial);if(rcd)return rcd.t0&&s==='camera-life'?()=>A.vnote():()=>{rcDrop();rr()}}
 if(s==='voice'&&X.rec===true)return ()=>A.rec();
 if(s==='mood-check'&&qm2&&qm2.step)return ()=>A.qstep('-1');
 if(s==='vault'&&vStage)return ()=>{vLock();render()};
 if(s==='walk'&&wg)return ()=>A.wgstop();
 if(editing&&!edDirty())return ()=>A.cancel();
 return null};
// what leaves a full-screen room has its own way out
const wayBack=()=>{const s=cur();if(s==='agent'&&A.agclose)return A.agclose;if(['sanctuary','mood-check','breathe','let-go'].includes(s)&&A.qclose)return A.qclose;return null};
const canBack=()=>!!overlay()||S.signedIn&&(S.stack.length>1||cur()!==root()||edDirty());
function backOne(){const o=overlay();if(o){o();return}if(!S.signedIn)return;const w=wayBack();if(w&&S.stack.length>1){w();return}if(S.stack.length>1)back();else if(cur()!==root())tab(root())}

// the page under your thumb while the gesture is being made: the swipe back from motion.js, driven by Android
window.phoneBack={d:null,
 start(){this.d=null;if(overlay()||wayBack()||edDirty()||!mxCanBack()||mxD||RM())return;const el=ph.querySelector('.scr:not(.leave)');if(!el)return;this.d=mxD={kind:'back',el,id:-1,k:1,x:0,y:0,v:0,last:0,pos:0};mxBegin(this.d)},
 move(p){if(this.d&&this.d===mxD)mxMove(this.d,ph.offsetWidth*.34*(1-(1-p)**2))},
 cancel(){const d=this.d;this.d=null;if(!d||d!==mxD)return;d.settle=true;const from=d.pos||0;mxTween(260,p=>{if(mxD!==d)return false;mxMove(d,from*(1-p));if(p===1)mxStop(d)})},
 commit(){const d=this.d;this.d=null;if(!d||d!==mxD){backOne();phoneSync();return}d.settle=true;const from=d.pos||0,to=ph.offsetWidth;
  mxTween(260,p=>{if(mxD!==d)return false;if(!d.el.isConnected){mxStop(d);return false}mxMove(d,from+(to-from)*p);if(p===1){mxD=null;ph.classList.remove('mx-drag');pop();editing=false;dir='cut';save();render(true)}})}};

/* --- the bars: white signs over a photo or a dark room, dark ones over paper --- */
let barsWas='';
const rgbOf=c=>{const m=/(\d+)[, ]+(\d+)[, ]+(\d+)/.exec(c);return m?(255<<24|m[1]<<16|m[2]<<8|+m[3])|0:-1};
function phoneSync(){if(!native.on)return;const sb=document.getElementById('sb'),s=S.signedIn?cur():'signin',dark=ph.classList.contains('dark'),room=/^camera/.test(s)||IMM.includes(s)&&s!=='agent',veil=!!snd||!!isl;
 const b={top:!(dark||veil||sb&&sb.classList.contains('w')),bottom:!(dark||veil||room),colour:room?rgbOf('0,0,0'):rgbOf(getComputedStyle(ph).backgroundColor)},on=canBack(),safe=/^vault/.test(s),up=!!(rcd&&rcd.t0||camR||pl||qB.on),now=JSON.stringify([b,on,safe,up]); // up: the screen stays on while something is recorded, played or breathed along with
 if(now===barsWas)return;const was=barsWas?JSON.parse(barsWas):[];barsWas=now;if(JSON.stringify(was[0])!==JSON.stringify(b))native.ask('bars',b);if(was[1]!==on)native.ask('back',{on});if(was[2]!==safe)native.ask('secure',{on:safe});if(!!was[3]!==up)native.ask('awake',{on:up})}
new MutationObserver(phoneSync).observe(ph,{subtree:true,attributes:true,attributeFilter:['class'],attributeOldValue:false});
new MutationObserver(phoneSync).observe(islw,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden']});
['click','pointerup'].forEach(t=>addEventListener(t,()=>setTimeout(phoneSync,0)));

/* --- the app is put away: nothing keeps playing, listening or drawing --- */
document.addEventListener('visibilitychange',()=>{const s=cur();if(!document.hidden){lensNo=false;camAfter(ph.querySelector('.scr:not(.leave)'));phoneSync();return}
 if(pl)plStop();
 // what was being recorded is kept, as if you had pressed stop. A photo being taken keeps its camera and its sound until it is done
 const busy=camShut.on;Promise.resolve(busy?0:camR?A.clip():rcd&&rcd.t0?s==='voice'?A.rec():s==='camera-life'?A.vnote():(rcDrop(),rr()):0).then(()=>store.flush());
 if(!busy)lensClose();if(qKind){qSound('');render()}if(atOn)atStop();if(wg&&wg.on){wg.on=false;render()}});
