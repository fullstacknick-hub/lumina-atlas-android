/* ================= cameras (P02, P37), the recorder (P14), and the player every recording uses =================
   pl… plays, rc… records, cam… is the viewfinder, lens… the phone's own camera behind it.
   Camera and microphone are used only if you allow them, and what they take stays in the app's private storage.
   Without them the viewfinder shows a sample scene and the recorder makes a sample take, so every screen can still be tried. */

/* ---------- player: one thing plays at a time. A finger on the waveform moves through it ---------- */
let pl=null,hum=null;
const plAt={};
const fmtS=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
const memoLv=i=>.14+Math.abs(Math.sin(i*1.7)*.6+Math.sin(i*.6)*.24); // the shape of the sample memo
// 'memo' is the sample voice memo, 'e:<id>' an entry's own recording, 'm:<id>' one in the media library
const plOf=id=>id==='memo'?{dur:42}:id.startsWith('e:')?(byId(id.slice(2))||{}).voice:X.media.find(m=>m.id===id.slice(2));
const plNow=id=>pl&&pl.id===id?pl.t:plAt[id]||0;
const plIs=id=>!!pl&&pl.id===id;
const plBtn=(id,cls='pbt')=>`<button class="icb ${cls}" data-a="pl:${id}" data-plb="${id}" aria-label="${plIs(id)?'Pause':'Play'}">${plIs(id)?ic('pause'):fic('play')}</button>`;
const plWave=(id,n=44,h=30,cls='sp')=>{const o=plOf(id)||{dur:1},t=plNow(id);return `<div class="wave wvp ${cls}" data-pl="${id}" tabindex="0" role="slider" aria-label="Position" aria-valuemin="0" aria-valuemax="${Math.round(o.dur)}" aria-valuenow="${Math.round(t)}">${Array.from({length:n},(_,i)=>`<i class="${i<t/o.dur*n?'pl':''}" style="height:${(4+h*(o.lv&&o.lv.length?o.lv[Math.floor(i/n*o.lv.length)]:memoLv(i))).toFixed(0)}px"></i>`).join('')}</div>`};
const plTime=id=>{const o=plOf(id)||{dur:0},t=plNow(id);return `<span class="num plt" data-plt="${id}">${fmtS(t>0?t:o.dur)}</span>`};
const plRow=id=>`<div class="row plr">${plBtn(id)}${plWave(id)}${plTime(id)}</div>`;
function plShow(id){const sc=ph.querySelector('.scr:not(.leave)'),o=plOf(id);if(!sc||!o)return;const t=plNow(id);
 sc.querySelectorAll(`[data-pl="${id}"]`).forEach(w=>{const n=w.children.length,k=Math.ceil(t/o.dur*n);if(w._k!==k){w._k=k;[...w.children].forEach((b,i)=>b.classList.toggle('pl',i<k));w.setAttribute('aria-valuenow',Math.round(t))}});
 sc.querySelectorAll(`[data-plt="${id}"]`).forEach(n=>{const v=fmtS(t>0?t:o.dur);if(n.textContent!==v)n.textContent=v});
 sc.querySelectorAll(`[data-plb="${id}"]`).forEach(b=>{const on=plIs(id);if(b._on===on)return;b._on=on;b.innerHTML=on?ic('pause'):fic('play');b.setAttribute('aria-label',T(on?'Pause':'Play'))})}
function plStop(end){const p=pl;if(!p)return;pl=null;cancelAnimationFrame(p.raf);if(p.a)p.a.pause();memoHum(false);if(end)delete plAt[p.id];else plAt[p.id]=p.t;plShow(p.id);phoneSync()}
function plPlay(id){const o=plOf(id);if(!o)return;if(plIs(id)){plStop();return}plStop();const t=plAt[id]||0,p=pl={id,t:t>o.dur-.2?0:t,a:null,last:performance.now()};
 if(o.url){const a=p.a=new Audio;a.onloadedmetadata=()=>{if(p.t)a.currentTime=p.t;p.ok=true};mediaUrl(o.url).then(u=>{if(pl!==p)return;a.src=u;return a.play()}).catch(()=>{if(pl===p){plStop(true);toast('This recording cannot be played')}})}else memoHum(true);
 const f=now=>{if(pl!==p)return;if(!ph.querySelector(`.scr:not(.leave) [data-pl="${id}"]`)){plStop(true);return}
  p.t=p.a?p.ok?p.a.currentTime:p.t:p.t+Math.max(0,Math.min(.25,(now-p.last)/1000));p.last=now;if(p.t>=o.dur||p.a&&p.a.ended){plStop(true);return}plShow(id);p.raf=requestAnimationFrame(f)};p.raf=requestAnimationFrame(f);plShow(id)}
function plSeek(id,t){const o=plOf(id);if(!o)return;t=Math.max(0,Math.min(o.dur-.05,t));if(plIs(id)){pl.t=t;if(pl.a)pl.a.currentTime=t}else plAt[id]=t;plShow(id)}
// the sample memo has no file: the river and a few steps on a wet path, made here
function memoHum(on){if(hum){const h=hum;hum=null;h.g.gain.setTargetAtTime(0,h.c.currentTime,.1);setTimeout(()=>h.c.close(),600)}if(!on)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
 const c=new AC,n=c.sampleRate*4,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);let z=0;for(let i=0;i<n;i++){z=z*.985+(Math.random()*2-1)*.05;d[i]=z}
 for(let s=0;s<7;s++){const o=Math.floor((s*.56+.1)*c.sampleRate);for(let i=0;i<2600;i++)d[o+i]+=(Math.random()*2-1)*Math.exp(-i/420)*.16}
 const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b;s.loop=true;f.type='lowpass';f.frequency.value=1300;g.gain.value=0;g.gain.setTargetAtTime(.5,c.currentTime,.25);s.connect(f).connect(g).connect(c.destination);s.start();hum={c,g}}
let plD=null;const plAtX=(w,e)=>{const r=w.getBoundingClientRect(),o=plOf(w.dataset.pl);if(o)plSeek(w.dataset.pl,(e.clientX-r.left)/r.width*o.dur)};
ph.addEventListener('pointerdown',e=>{const w=e.target.closest('.wvp');if(!w||e.button>0)return;plD={w,id:e.pointerId,x:e.clientX,on:e.pointerType==='mouse'};if(plD.on)plAtX(w,e)});
addEventListener('pointermove',e=>{if(!plD||plD.id!==e.pointerId)return;if(!plD.on&&Math.abs(e.clientX-plD.x)<5)return;plD.on=true;plAtX(plD.w,e)});
['pointerup','pointercancel'].forEach(t=>addEventListener(t,e=>{if(!plD||plD.id!==e.pointerId)return;if(!plD.on&&t==='pointerup')plAtX(plD.w,e);plD=null}));
ph.addEventListener('keydown',e=>{const w=e.target.closest&&e.target.closest('.wvp');if(!w)return;const d={ArrowRight:2,ArrowUp:2,ArrowLeft:-2,ArrowDown:-2}[e.key];if(d){e.preventDefault();plSeek(w.dataset.pl,plNow(w.dataset.pl)+d)}if(e.key===' '||e.key==='Enter'){e.preventDefault();plPlay(w.dataset.pl)}});

/* ---------- recorder ---------- */
let rcd=null;
async function rcStart(){const r=rcd={t0:0,lv:[],ch:[]};
 // Android always ends its question with an answer. A browser may not: there a sample take starts after a while
 const ask=navigator.mediaDevices&&window.MediaRecorder?navigator.mediaDevices.getUserMedia({audio:true}).then(s=>{if(rcd!==r||r.t0){s.getTracks().forEach(t=>t.stop());return null}return s}):Promise.reject();
 const st=await Promise.race([ask.catch(()=>null),...native.on?[]:[new Promise(f=>setTimeout(()=>f(null),20000))]]);if(rcd!==r)return false; // given up, or another take has begun since: that one is left alone
 if(st){r.st=st;r.mr=new MediaRecorder(st,{mimeType:mimeOf(['audio/mp4;codecs=mp4a.40.2','audio/webm;codecs=opus']),audioBitsPerSecond:96e3});r.mr.ondataavailable=e=>e.data.size&&r.ch.push(e.data);r.mr.start();try{r.ac=new (window.AudioContext||window.webkitAudioContext);r.an=r.ac.createAnalyser();r.an.fftSize=512;r.ac.createMediaStreamSource(st).connect(r.an);r.bf=new Uint8Array(512)}catch(_){r.an=null}}
 r.t0=performance.now();clearInterval(rcStart.h);rcStart.h=setInterval(rcTick,90);return true}
const rcLevel=r=>{if(!r.an){const i=r.lv.length;return Math.max(.05,.1+Math.abs(Math.sin(i*.43)*.5+Math.sin(i*.17)*.34)*(.45+.55*Math.abs(Math.sin(i*.061))))}r.an.getByteTimeDomainData(r.bf);let s=0;for(const v of r.bf)s+=(v-128)**2;return Math.min(1,Math.sqrt(s/r.bf.length)/34+.04)};
const rcT=()=>rcd&&rcd.t0?(performance.now()-rcd.t0)/1000:0;
function rcTick(){const r=rcd;if(!r){clearInterval(rcStart.h);return}const sc=ph.querySelector('.scr:not(.leave)'),w=sc&&sc.querySelector('[data-rc]');if(!w){rcDrop();return}
 r.lv.push(rcLevel(r));sc.querySelectorAll('.livewave.lv').forEach(l=>{const n=l.children.length,a=r.lv.slice(-n);[...l.children].forEach((b,i)=>b.style.setProperty('--v',(a[a.length-n+i]??.06).toFixed(3)))});
 const t=fmtT(Math.floor(rcT()));sc.querySelectorAll('[data-rct]').forEach(n=>{if(n.textContent!==t){n.textContent=t;fxPlay(n,'fx-tick')}})}
const rcFree=r=>{clearInterval(rcStart.h);if(r.st)r.st.getTracks().forEach(t=>t.stop());if(r.ac)r.ac.close().catch(()=>{})};
function rcDrop(){const r=rcd;if(!r)return;rcd=null;if(r.mr&&r.mr.state!=='inactive')r.mr.stop();rcFree(r);X.rec=false;phoneSync()}
const mimeOf=l=>window.MediaRecorder&&l.find(m=>MediaRecorder.isTypeSupported(m))||'';
// {dur, lv, url}
async function rcStop(){const r=rcd;if(!r||!r.t0)return null;rcd=null;const dur=Math.max(1,Math.round((performance.now()-r.t0)/100)/10),n=Math.min(48,r.lv.length),lv=Array.from({length:n},(_,i)=>+Math.max(...r.lv.slice(Math.floor(i*r.lv.length/n),Math.floor((i+1)*r.lv.length/n))).toFixed(2)),o={dur,lv,url:''};
 if(r.mr){await new Promise(f=>{r.mr.onstop=f;r.mr.stop()});const b=new Blob(r.ch,{type:r.mr.mimeType||'audio/webm'});o.url=await keepFile('r_'+stampId()+'.'+extOf(b,'webm'),b)}
 rcFree(r);if(r.mr&&!o.url){setTimeout(()=>toast('This phone is full. The sound was not kept'));return null}return o}
// a take made without a microphone has no sound of its own, and says so, before and after
const rcHint=()=>{if(rcd&&!rcd.st)toast('Without the microphone this is only a sample')};
const rcSaid=(v,ok)=>v.url?ok:'Nothing was heard. A sample was saved';
const lvBars=n=>`<div class="livewave lv" data-rc="1" aria-hidden="true">${Array.from({length:n},(_,i)=>`<i style="--v:${(rcd&&rcd.lv[rcd.lv.length-n+i])||.06}"></i>`).join('')}</div>`;
V['voice']=()=>{const on=X.rec===true,w=X.rec==='wait';return `${SK('Voice recorder',`<div class="micwrap ${on?'rec':''}"><div class="mic">${ic('mic')}</div><i></i><i></i><i></i></div>
 ${lvBars(44)}
 <div class="fig" data-rct>${fmtT(Math.floor(rcT()))}</div>
 <button class="btn ${on?'acc':''}" data-a="rec" ${w?'disabled':''}>${on?ic('stop')+'Stop &amp; save':w?'Waiting for the microphone':ic('rec')+'Start recording'}</button>`,'','vrec'+(on?' rec':''))}
 <button class="btn ghost" style="margin-top:16px" data-a="importaudio">${ic('music')}Import audio from file</button>`};

/* ---------- the phone's camera ----------
   One <video> is carried from drawing to drawing (camAfter). lens.hw says how far the phone lets light be set:
   'manual' (shutter and ISO), 'comp' (a step lighter or darker) or '' (the picture is adjusted instead). */
let lens=null,lensNo=false,lensFace='environment';
const lensCan=()=>!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)&&!lensNo;
const lensWant=()=>S.signedIn&&(cur()==='camera-pro'||cur()==='camera-life'&&camM()!=='voice')&&!document.hidden;
async function lensOpen(){if(lens||!lensCan())return;const l=lens={v:document.createElement('video'),ok:false};l.up=new Promise(f=>l.done=f);l.v.muted=true;l.v.playsInline=true;l.v.className='lensv';
 try{const st=await navigator.mediaDevices.getUserMedia({video:{facingMode:lensFace,width:{ideal:1920},height:{ideal:1440}}});if(lens!==l){st.getTracks().forEach(t=>t.stop());return}
  l.st=st;l.t=st.getVideoTracks()[0];l.caps=l.t.getCapabilities?l.t.getCapabilities():{};const c=l.caps;l.hw=(c.exposureMode||[]).includes('manual')&&c.exposureTime&&c.iso?'manual':c.exposureCompensation?'comp':'';l.zoom=!!c.zoom&&c.zoom.max>1;
  l.v.srcObject=st;await l.v.play();if(lens!==l)return;l.ok=true;l.done();if(window.ImageCapture)lensSize(l);l.face=(l.t.getSettings().facingMode||lensFace)==='user';l.n=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='videoinput').length;
  l.t.onended=()=>{if(lens===l){lensClose();render()}};if(lensWant()){if(S.zoom===.5&&!(l.zoom&&c.zoom.min<1))S.zoom=1;render();lensSet()}}
 catch(x){if(lens!==l)return;lensClose();lensNo=true;toast(/NotReadable|Abort/.test(x.name)?'The camera is busy. You see a sample scene':'Without the camera you see a sample scene')}}
function lensClose(){const l=lens;if(!l)return;lens=null;l.done();clearTimeout(l.h);if(l.st)l.st.getTracks().forEach(t=>t.stop());l.v.srcObject=null;l.v.remove()}
const lensOn=()=>!!lens&&lens.ok;
// pressed while the camera is still opening: wait for it, so a real moment is never answered with a sample picture
async function lensReady(){if(!lens||lens.ok)return true;if(lensReady.on)return false;lensReady.on=true;const at=cur();await lens.up;lensReady.on=false;return cur()===at&&!document.hidden}
// puts the picture into the viewfinder that was just drawn
function lensPut(sc){if(!lensWant()){lensClose();return}if(!lens){lensOpen();return}if(!lens.ok)return;const b=sc&&sc.querySelector('#bgv');if(!b)return;sc.querySelector('#vf').classList.add('live');lens.v.classList.toggle('me',lens.face);if(lens.v.parentNode!==b)b.prepend(lens.v);lens.v.play().catch(()=>{});
 clearTimeout(lens.h);if(cur()==='camera-pro')lens.h=setTimeout(lensHis,420)}
// shutter and ISO as the dials stand, a step of light, or the zoom, as far as this phone can
function lensSet(){const l=lens;if(!lensOn())return;const c=l.caps,a={},within=(r,v)=>Math.max(r.min,Math.min(r.max,v)),pro=cur()==='camera-pro',ev=pro?proStops():X.ev,p=X.pro3;
 if(l.zoom)a.zoom=within(c.zoom,S.zoom);
 if(l.hw==='manual'&&pro)Object.assign(a,ev?{exposureMode:'manual',exposureTime:within(c.exposureTime,1e4/+PSH[p.s]),iso:within(c.iso,+PIS[p.i])}:{exposureMode:'continuous'});
 else if(c.exposureCompensation)a.exposureCompensation=within(c.exposureCompensation,ev);
 if(Object.keys(a).length)l.t.applyConstraints({advanced:[a]}).catch(()=>{const z=l.zoom;l.hw='';l.zoom=false;proLive();if(z&&lens===l&&lensWant())render()})}
// the light the picture itself still has to be given
const lensEv=ev=>lensOn()&&(lens.hw==='manual'&&cur()==='camera-pro'||lens.caps.exposureCompensation)?0:ev;
const lensZoom=()=>lensOn()&&lens.zoom?1:Math.max(1,S.zoom);
// the largest photo the camera offers, up to twelve megapixels; unasked, some phones hand over a very small one
async function lensSize(l){try{const p=await new ImageCapture(l.t).getPhotoCapabilities(),w=p.imageWidth,h=p.imageHeight;if(w&&w.max&&h&&h.max){const k=Math.min(1,4096/Math.max(w.max,h.max));l.size={imageWidth:Math.round(w.max*k),imageHeight:Math.round(h.max*k)}}}catch(_){}}
async function lensShot(){const l=lens,o={zoom:lensZoom(),mirror:false};let b=null;
 if(window.ImageCapture)try{b=await Promise.race([new ImageCapture(l.t).takePhoto(l.size||{}),new Promise((_,no)=>setTimeout(()=>no(Error('slow')),4500))]);
  if(b&&b.size<4e5){const i=await createImageBitmap(b);if(i.width*i.height<l.v.videoWidth*l.v.videoHeight)b=null;i.close()}}catch(_){b=null}
 if(!b||b.size<2000){const c=document.createElement('canvas');c.width=l.v.videoWidth;c.height=l.v.videoHeight;if(!c.width){toast('The photo could not be saved');return ''}c.getContext('2d').drawImage(l.v,0,0);b=await new Promise(f=>c.toBlob(f,'image/jpeg',.93))}
 // the picture is in hand and the page is about to change: without the camera running it is saved sooner
 if(camShut.on&&lens===l)lensClose();
 return addPic(b,o)}
// what the light really is, sixteen columns from dark to bright. It rests while a photo is taken, and looks less often where looking takes long
function lensHis(){const n=document.getElementById('his'),at=performance.now();if(!lensOn()||!n)return;if(camShut.on||document.hidden||!lens.v.videoWidth){lens.h=setTimeout(lensHis,420);return}const c=lensHis.c||(lensHis.c=Object.assign(document.createElement('canvas'),{width:40,height:30})),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(lens.v,0,0,40,30);const d=g.getImageData(0,0,40,30).data,o=Array(16).fill(0),f=Math.pow(2,lensEv(proStops())*.5);
 for(let i=0;i<d.length;i+=4)o[Math.min(15,Math.floor((d[i]*.3+d[i+1]*.59+d[i+2]*.11)*f/16))]++;const m=Math.max(...o);[...n.children].forEach((b,i)=>b.style.height=Math.max(1,o[i]/m*20).toFixed(1)+'px');lens.h=setTimeout(lensHis,Math.min(4000,Math.max(420,(performance.now()-at)*12)));gfxDrew()}

/* ---------- viewfinder ---------- */
let camR=null; // a clip being recorded; its time runs from the first picture kept, not from the touch
const clipT=c=>c.t0?(performance.now()-c.t0)/1000:0;
const CAMM=['video','photo','voice'],camM=()=>CAMM.includes(X.camM)?X.camM:'photo',camOn=()=>!!camR||!!(rcd&&rcd.t0),CLIPMAX=15;
const PA=['1.4','2','2.8','4','5.6','8','11'],PSH=['1000','500','250','125','60','30','15'],PIS=['100','200','400','800','1600','3200'];
const DIAL={a:['Aperture',PA,v=>'ƒ/'+v],s:['Shutter',PSH,v=>'1/'+v],i:['ISO',PIS,v=>v]};
const PRO0={a:0,s:2,i:2}; // the metered exposure
const proStops=()=>{const p=X.pro3;return (p.s-PRO0.s)+(p.i-PRO0.i)-(p.a-PRO0.a)};
const evF=ev=>Math.abs(ev)<.05?'':`brightness(${Math.pow(2,ev*.5).toFixed(3)})`;
// what the sensor would do: light, a soft background at wide apertures, grain at high ISO, shake at slow shutters
const proFx=()=>{const p=X.pro3,sh=lensOn()&&lens.hw==='manual'?0:Math.max(0,p.s-4)*1.5;return{bg:`filter:${[evF(lensEv(proStops())),sh?`blur(${sh}px)`:''].filter(Boolean).join(' ')||'none'}`,dof:`--b:${((6-p.a)*1.15).toFixed(1)}px`,grain:`opacity:${[0,.04,.1,.2,.34,.5][p.i]}`}};
const HIS=[3,5,8,12,16,20,18,14,10,12,16,22,26,20,12,6];
const hisBars=()=>{const s=proStops()*1.7,o=Array(16).fill(0);HIS.forEach((h,i)=>{const x=Math.max(0,Math.min(15,i+s)),a=Math.floor(x),f=x-a;o[a]+=h*(1-f);if(a<15)o[a+1]+=h*f});return o.map(h=>Math.max(2,Math.min(28,h)).toFixed(1))};
const grainU=(()=>{let u='';return()=>{if(u)return u;const c=document.createElement('canvas');c.width=c.height=110;const g=c.getContext('2d'),d=g.createImageData(110,110);for(let i=0;i<d.data.length;i+=4){d.data[i]=d.data[i+1]=d.data[i+2]=Math.random()*255;d.data[i+3]=255}g.putImageData(d,0,0);return u=c.toDataURL()}})();
// light added or held back when the picture was taken stays with the picture
const evLayer=e=>e.ev?`<div class="evl" style="background:${e.ev<0?`rgba(6,7,10,${Math.min(.72,-e.ev*.19).toFixed(2)})`:`rgba(255,250,240,${Math.min(.6,e.ev*.16).toFixed(2)})`}"></div>`:'';
const zoomRow=(l)=>`<div class="zooms">${l.filter(([z])=>z!==.5||!lensOn()||lens.zoom&&lens.caps.zoom.min<1).map(([z,t])=>`<button class="num ${S.zoom===z?'on':''}" data-a="zoom:${z}">${t}</button>`).join('')}</div>`;
V['camera-life']=()=>{const m=camM(),on=camOn(),k=CAMM.indexOf(m);return `<div class="vf m-${m} ${on?'busy':''} ${X.ev?'adj':''}" id="vf"><div class="bgv" id="bgv" style="transform:scale(${lensOn()?lensZoom():zoomScale()});filter:${evF(lensEv(X.ev))||'none'}">${im('vf_life')}</div><div class="vig"></div><div class="grid3"></div>
 <div class="camtop"><button class="icb glass" data-a="back" aria-label="Close camera">${ic('x')}</button><span class="sp camloc">${on?`<span class="camrec"><i></i><b class="num" data-rct>${fmtT(Math.floor(camR?clipT(camR):rcT()))}</b></span>`:lensOn()?'':'North Park Ginkgo Walk'}</span>${lensOn()&&lens.n>1&&!on?`<button class="icb glass" data-a="camface" aria-label="Turn the camera around">${ic('refresh')}</button>`:'<span class="icb" aria-hidden="true"></span>'}</div>
 ${m==='voice'?`<div class="vcam">${lvBars(38)}</div>`:`<div class="focus" style="top:343px"><span class="evs" id="evs" tabindex="0" role="slider" aria-label="Exposure" aria-valuemin="-2" aria-valuemax="2" aria-valuenow="${X.ev}"><b style="--v:${X.ev}">${ic('sun')}</b></span></div>`}
 <div class="camb">
  ${m==='voice'?'':zoomRow([0.5,1,2].map(z=>[z,S.zoom===z?z+'×':z===0.5?'.5':z]))}
  <div class="modes" role="tablist" style="--m:${k}">${[['video','Video'],['photo','Photo'],['voice','Voice']].map(([q,l])=>`<button role="tab" aria-selected="${q===m}" class="${q===m?'on':''}" data-a="camm:${q}">${l}</button>`).join('')}</div>
  <div class="shrow"><button class="thumb" data-a="go:capture-hub" aria-label="Open capture session">${im(S.lastShot||'night','','s')}</button>
  <button class="bigsh sh-${m} ${on?'on':''}" data-a="${m==='photo'?'shoot:life':m==='video'?'clip':'vnote'}" aria-label="${m==='photo'?'Take photo':on?'Stop':m==='video'?'Record a clip':'Record a voice note'}"><svg viewBox="0 0 78 78" aria-hidden="true"><circle id="clr" cx="39" cy="39" r="37" pathLength="1"/></svg><i></i></button>
  <span style="justify-self:end"><button class="icb glass" data-a="go:voice" aria-label="Voice recorder">${ic('mic')}</button></span></div></div></div>`};
V['camera-pro']=()=>{const f=proFx(),k=X.dial,armed=!!(rcd&&rcd.t0),st=proStops();return `<div class="vf pro" id="vf"><div class="bgv" id="bgv" style="transform:scale(${lensOn()?lensZoom():zoomScale()});${f.bg}">${im('vf_pro')}<div class="dof" id="dof" style="${f.dof}">${im('vf_pro')}</div></div><div class="grain" id="grn" style="${f.grain};background-image:url(${grainU()})"></div><div class="vig"></div><div class="grid3"></div>
 <div class="camtop"><button class="icb glass" data-a="back" aria-label="Close camera">${ic('x')}</button><span class="sp camloc">${armed?`<span class="camrec"><i></i><b class="num" data-rct>${fmtT(Math.floor(rcT()))}</b></span>`:`<span class="camhr">${fic('heart')}<span class="num" id="hr">72</span></span>`}</span><button class="raw ${S.raw?'on':''}" data-a="raw" aria-pressed="${S.raw}">RAW</button></div>
 <div style="position:absolute;top:calc(var(--status-height) + 61px);left:20px;z-index:3"><div class="histo" id="his" aria-hidden="true">${hisBars().map(h=>`<i style="height:${h}px"></i>`).join('')}</div></div>
 <div class="focus y" style="top:361px"></div>${armed?`<div class="vnp">${lvBars(26)}</div>`:''}
 <div class="camb"><div class="evm" id="evm" style="--v:${Math.max(-3,Math.min(3,st))}" aria-hidden="true">${Array.from({length:13},(_,i)=>`<s class="${i%2?'':'l'}"></s>`).join('')}<b></b></div>
  <div class="exif">${['a','s','i'].map(q=>`<button class="${k===q?'on':''}" data-a="dial:${q}" data-dv="${q}" aria-pressed="${k===q}" aria-label="${DIAL[q][0]}"><span class="num">${q==='i'?'ISO ':''}${DIAL[q][2](DIAL[q][1][X.pro3[q]])}</span></button>`).join('')}</div>
  ${k?`<div class="dialw"><div class="dial hscr" id="dial" tabindex="0" role="slider" aria-label="${DIAL[k][0]}" aria-valuemin="0" aria-valuemax="${DIAL[k][1].length-1}" aria-valuenow="${X.pro3[k]}" aria-valuetext="${DIAL[k][2](DIAL[k][1][X.pro3[k]])}">${DIAL[k][1].map((v,i)=>`<button tabindex="-1" class="num ${i===X.pro3[k]?'on':''}" data-a="dset:${i}">${DIAL[k][2](v)}</button>`).join('')}</div></div>`:zoomRow([[0.5,'13'],[1,'24'],[2,'48']])}
  <div class="shrow"><button class="thumb" data-a="go:capture-hub" aria-label="Open capture session">${im(S.lastShot||'river','','s')}</button>
  <button class="bigsh pro" data-a="shoot:pro" aria-label="Take photo"><i></i></button>
  <span style="justify-self:end;display:flex;gap:8px">${st?`<button class="icb glass" data-a="dauto" aria-label="Back to the metered exposure">${ic('refresh')}</button>`:''}<button class="icb glass ${armed?'live':''}" data-a="provoice" aria-pressed="${armed}" aria-label="Record voice with photo">${ic('mic')}</button></span></div></div></div>`};
// a dial is turned without rebuilding the viewfinder
function proLive(){const f=proFx(),$=id=>document.getElementById(id),b=$('bgv');if(!b||!$('dof'))return;b.style.filter=f.bg.slice(7);$('dof').style.setProperty('--b',f.dof.slice(4));$('grn').style.opacity=f.grain.slice(8);$('evm').style.setProperty('--v',Math.max(-3,Math.min(3,proStops())));clearTimeout(lensSet.h);lensSet.h=setTimeout(lensSet,90);
 const h=lensOn()?[...$('his').children].map(n=>parseFloat(n.style.height)):hisBars();[...$('his').children].forEach((n,i)=>n.style.height=h[i]+'px');ph.querySelectorAll('.scr:not(.leave) [data-dv]').forEach(n=>{const q=n.dataset.dv,t=(q==='i'?'ISO ':'')+DIAL[q][2](DIAL[q][1][X.pro3[q]]),s=n.firstElementChild;if(s.textContent!==t){s.textContent=t;fxPlay(s,'fx-tick')}})}
const DIW=72;
ph.addEventListener('scroll',e=>{const d=e.target;if(d.id!=='dial'||!X.dial||d.closest('.leave'))return;const l=DIAL[X.dial][1],i=Math.max(0,Math.min(l.length-1,Math.round(Math.abs(d.scrollLeft)/DIW)));if(i===X.pro3[X.dial])return;X.pro3={...X.pro3,[X.dial]:i};[...d.children].forEach((b,k)=>b.classList.toggle('on',k===i));d.setAttribute('aria-valuenow',i);d.setAttribute('aria-valuetext',DIAL[X.dial][2](l[i]));if(navigator.vibrate)try{navigator.vibrate(4)}catch(_){}proLive();clearTimeout(proLive.h);proLive.h=setTimeout(save,400)},true);
// called after each render
function camAfter(sc){lensPut(sc);const d=sc&&sc.querySelector('#dial');if(d&&X.dial)d.scrollLeft=X.pro3[X.dial]*DIW*(ph.dir==='rtl'?-1:1);if(camR&&!(sc&&sc.querySelector('#clr')))clipDrop()}
function evSet(v){X.ev=Math.abs(v)<.12?0:Math.max(-2,Math.min(2,Math.round(v*20)/20));const b=document.getElementById('bgv'),s=document.getElementById('evs');if(!b)return;b.style.filter=evF(lensEv(X.ev))||'none';clearTimeout(lensSet.h);lensSet.h=setTimeout(lensSet,60);document.getElementById('vf').classList.toggle('adj',!!X.ev);if(s){s.firstElementChild.style.setProperty('--v',X.ev);s.setAttribute('aria-valuenow',X.ev)}}
// up and down on the picture sets the light, left and right changes what the camera does
let camD=null,camMoved=false;
ph.addEventListener('pointerdown',e=>{camMoved=false;const v=e.target.closest('.vf:not(.pro)');if(!v||e.button>0||e.target.closest('button,.camb,.camtop')||camOn()||camShut.on)return;const r=ph.getBoundingClientRect();if((e.clientX-r.left)*mxK()<26)return;camD={id:e.pointerId,x:e.clientX,y:e.clientY,ev:X.ev,k:mxK(),ax:''}});
addEventListener('pointermove',e=>{const d=camD;if(!d||d.id!==e.pointerId)return;const dx=(e.clientX-d.x)*d.k,dy=(e.clientY-d.y)*d.k;if(!d.ax){if(Math.hypot(dx,dy)<9)return;d.ax=Math.abs(dy)>Math.abs(dx)?'y':'x';camMoved=true;document.getElementById('evs')?.classList.toggle('held',d.ax==='y')}if(d.ax==='y'&&camM()!=='voice')evSet(d.ev-dy/90)});
['pointerup','pointercancel'].forEach(t=>addEventListener(t,e=>{const d=camD;if(!d||d.id!==e.pointerId)return;camD=null;document.getElementById('evs')?.classList.remove('held');if(d.ax==='y')save();if(d.ax==='x'&&t==='pointerup'){const dx=(e.clientX-d.x)*d.k*(ph.dir==='rtl'?-1:1);if(Math.abs(dx)>46){const i=CAMM.indexOf(camM())+(dx<0?1:-1);if(CAMM[i])A.camm(CAMM[i])}}}));
addEventListener('click',e=>{if(camMoved&&e.detail&&e.target.closest&&e.target.closest('.vf')&&!e.target.closest('button')){e.stopPropagation();e.preventDefault()}camMoved=false},true);
ph.addEventListener('keydown',e=>{const d={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1}[e.key];if(!d)return;if(e.target.id==='evs'){e.preventDefault();evSet(X.ev+d*.25);save()}if(e.target.id==='dial'){e.preventDefault();A.dset(Math.max(0,Math.min(DIAL[X.dial][1].length-1,X.pro3[X.dial]+d)))}});
// the shutter closes over the viewfinder, and opens on the picture
const IRIS=CSS.supports('mask','radial-gradient(red,red)')&&!!window.CSS.registerProperty;
// while it is closed the viewfinder rests and nothing else answers. What was taken is on disk before Android can end the app
async function camSave(fn){const h=setTimeout(()=>{camShut.on=false;ph.classList.remove('vfoff')},40000);ph.classList.add('vfoff');
 try{await fn()}catch(_){render();toast('The photo could not be saved')}finally{clearTimeout(h);ph.classList.remove('vfoff');camShut.on=false;if(document.hidden)store.flush()}}
function camShut(fn){if(camShut.on)return;camShut.on=true;if(RM()||!IRIS||document.hidden){camSave(fn);return}const s=document.createElement('div');s.className='iris';ph.appendChild(s);
 let shut=false;const go=async()=>{if(shut)return;shut=true;await camSave(fn);ph.appendChild(s);s.style.pointerEvents='none';const b=s.animate([{'--ir':'0px'},{'--ir':'660px'}],{duration:620,delay:70,easing:'cubic-bezier(.2,.7,.2,1)',fill:'both'});b.onfinish=()=>s.remove()};
 s.animate([{'--ir':'620px'},{'--ir':'0px'}],{duration:170,easing:'cubic-bezier(.5,0,.9,.5)',fill:'forwards'}).onfinish=go;setTimeout(go,900)}
// said once the page has changed, and only if it is true: a full phone has its own message
const camSaid=t=>setTimeout(async()=>{if(await store.flush())toast(t)},380);
const camTo=e=>{X.ev=0;S.lastShot=e.img||S.lastShot;if(!/^camera/.test(cur())){rr();return}S.cur=e.id;S.stack.pop();S.stack.push('photo-note');dir='fade';save();render(true)};
// what can honestly be drafted about a picture nobody has described yet: when, and under which sky, in the tone you chose
const shotWords=k=>{const t=deg(wtTemp(15,WTNOW.h))+'°',w=WTW[wtSky(15,WTNOW.h)],h=hhmm(WTNOW.h),body={Documentary:`${cap1(w)}, ${t}, at ${h}.`,Concise:`${cap1(w)}. ${h}.`,Warm:`A morning, ${t} and ${w}. I stopped for a ${k==='clip'?'moment':'photograph'}.`,'Bullet Points':`${cap1(w)}\n${t}\n${h}`}[S.tone];return{title:k==='clip'?'Untitled clip':'Untitled photo',cats:['Thoughts'],loc:'Home',...S.auto?{body,src:'ai'}:{body:'',src:'photo'}}};
/* a clip: what the camera sees and, if you allow it, what is heard */
async function clipStart(){const c=camR={t0:lensOn()?0:performance.now()};rr();
 if(lensOn()){const l=lens,g=document.createElement('canvas');g.width=l.v.videoWidth;g.height=l.v.videoHeight;g.getContext('2d').drawImage(l.v,0,0);c.pic=new Promise(f=>g.toBlob(f,'image/jpeg',.92));
  let au=null;try{au=await navigator.mediaDevices.getUserMedia({audio:true})}catch(_){}if(camR!==c){if(au)au.getTracks().forEach(t=>t.stop());return}
  c.au=au;clipRoll(c,new MediaStream([l.t,...au?au.getAudioTracks():[]]),clipRoll.n||0)}
 c.h=setInterval(()=>{if(camR!==c||!document.getElementById('clr')){clearInterval(c.h);return}const t=clipT(c);document.getElementById('clr').style.strokeDashoffset=1-Math.min(1,t/CLIPMAX);const n=ph.querySelector('.scr:not(.leave) [data-rct]'),s=fmtT(Math.floor(t));if(n&&n.textContent!==s)n.textContent=s;if(t>=CLIPMAX)A.clip()},90)}
// a phone may say it can write a format and still refuse the size of its own picture, so the next format is tried at once
const CLIPF=['video/mp4;codecs=avc1.42E032,mp4a.40.2','video/mp4;codecs=avc1.640032,mp4a.40.2','video/webm;codecs=vp8,opus','video/webm'];
function clipRoll(c,st,n){const t=CLIPF.slice(n).find(t=>MediaRecorder.isTypeSupported(t));c.mr=null;c.ch=[];if(!t){c.t0=c.t0||performance.now();return}n=CLIPF.indexOf(t);const on=()=>{if(camR===c&&c.mr===m)clipRoll(c,st,n+1)};let m;
 try{m=c.mr=new MediaRecorder(st,{mimeType:t,videoBitsPerSecond:6e6});m.ondataavailable=e=>{if(e.data.size&&c.mr===m)c.ch.push(e.data)};m.onerror=on;m.start();c.t0=performance.now();clipRoll.n=n}catch(_){clipRoll(c,st,n+1)}}
const clipEnd=c=>{clearInterval(c.h);if(c.au)c.au.getTracks().forEach(t=>t.stop())};
function clipDrop(){const c=camR;if(!c)return;camR=null;if(c.mr&&c.mr.state!=='inactive')c.mr.stop();clipEnd(c)}
// stopped at once, a file can hold sound and no picture
const filmOk=b=>new Promise(f=>{const v=document.createElement('video'),u=URL.createObjectURL(b),end=y=>{clearTimeout(h);v.removeAttribute('src');URL.revokeObjectURL(u);f(y)},h=setTimeout(()=>end(false),6000);v.muted=true;v.preload='metadata';v.onloadedmetadata=()=>end(v.videoWidth>0);v.onerror=()=>end(false);v.src=u});
async function clipKeep(c){if(!c.mr||c.mr.state==='inactive'){clipEnd(c);return null}await new Promise(f=>{c.mr.onstop=f;c.mr.stop()});clipEnd(c);const b=new Blob(c.ch,{type:c.mr.mimeType}),film=await filmOk(b)?await keepFile('c_'+stampId()+'.'+extOf(b,'webm'),b):'';if(!film)return null;const img=await addPic(await c.pic);return img?{film,img}:null}
// a clip you took plays in the place of its picture, with its sound
function filmPlay(h,e,i,b){if(h._film){h._film.end();return}plStop();const v=document.createElement('video');v.className='filmv';v.playsInline=true;const end=()=>{if(!h._film)return;h._film=null;v.pause();v.remove();b.classList.remove('rolling');b.firstElementChild.outerHTML=fic('play')};h._film={end};
 mediaUrl(e.film).then(u=>{if(!h._film)return;v.src=u;return v.play()}).then(()=>{if(!h._film)return;i.after(v);b.style.setProperty('--d',e.clip+'s');b.classList.add('rolling');b.firstElementChild.outerHTML=ic('pause')}).catch(()=>{end();toast('This clip cannot be played')});v.onended=end;const w=()=>{if(!h._film)return;if(!h.isConnected||h.closest('.leave')||document.hidden){end();return}setTimeout(w,300)};w()}
const CLIPT=e=>e.clip?`<button class="clipb" data-a="roll" aria-label="Play the clip">${fic('play')}<span class="num">${fmtS(e.clip)}</span></button>`:'';
const camActs={
 pl:id=>plPlay(id),
 rec:async()=>{if(X.rec===true){if(A.rec.busy)return;A.rec.busy=true;let r=null;try{r=await rcStop()}finally{A.rec.busy=false}X.rec=false;if(!r){rr();return}X.media=[{kind:'audio',name:'Recording '+fmtT(Math.round(r.dur)),id:'r'+stampId(),...r},...X.media];if(cur()==='voice'){S.stack.pop();if(cur()!=='media')S.stack.push('media');dir='push';save();render(true)}else rr();toast(rcSaid(r,'Saved to Media library'))}
  else if(!X.rec){X.rec='wait';render();const ok=await rcStart();if(!ok)return;if(cur()!=='voice'){rcDrop();return}X.rec=true;render();rcHint()}},
 camm:m=>{if(camOn()||camShut.on)return;X.camM=m;rr()},
 dial:k=>{X.dial=X.dial===k?'':k;rr()},
 dset:i=>{const d=document.getElementById('dial');if(d)mxSlide(d,+i*DIW*(ph.dir==='rtl'?-1:1))},
 dauto:()=>{X.pro3={...PRO0};rr();lensSet()},
 camface:()=>{lensFace=lensFace==='user'?'environment':'user';lensClose();render()},
 provoice:async()=>{if(rcd){rcDrop();rr();return}const ok=await rcStart();if(!ok)return;if(cur()!=='camera-pro'){rcDrop();return}if(lensOn()&&!rcd.st){rcDrop();rr();toast('Allow the microphone to record sound');return}rr();rcHint()},
 shoot:async m=>{if(camShut.on||!await lensReady()||camShut.on)return;const pro=m==='pro',real=lensOn()?lens.t.getSettings():{},left=lensEv(pro?proStops():X.ev),shot=lensOn()?lensShot():null;camShut(async()=>{S.shots++;const own=shot?await shot:'';if(shot&&!own){render();return}const had=!!rcd,take=had?await rcStop():null,v=take&&(take.url||!own)?take:null,p=X.pro3,ex=`${{0.5:13,1:24,2:48}[S.zoom]||24} mm, f/${PA[p.a]}, 1/${PSH[p.s]} s, ISO ${PIS[p.i]}`,ev=own?left:pro?proStops():X.ev;
  const w=own?shotWords():null;if(own&&pro&&S.auto&&real.iso&&real.exposureTime)w.body+=` 1/${Math.round(1e4/real.exposureTime)} s, ISO ${Math.round(real.iso)}.`;
  const e=newE({...own?{...w,img:own}:pro?{t:'19:58',title:S.auto?'Southgate Lane After Dark':'Untitled · Southgate Lane',img:'street',cats:['Night'],loc:'Southgate Lane',body:S.auto?ex+'. Heart rate 74 after the walk back. The café window was the brightest thing on the street, so I stood there until the bus passed.':'',tags:['night','street'],wx:wtStamp(15,19.97)}
   :{title:S.auto?'A Second Lap Under the Ginkgos':'Untitled · North Park',img:'ginkgo',cats:['Walks'],loc:'North Park · Ginkgo Walk',body:S.auto?'Came back for one more photograph. The light had moved a little further down the path, and the leaves looked brighter than they had ten minutes ago.':'',tags:['ginkgo','morning']},
   ...own?{}:{src:S.auto?'ai':'photo'},...v?{voice:v}:{},...ev?{ev}:{}});
  flash=RM()||!IRIS;camTo(e);camSaid(had&&!v?'Photo saved. The sound was not kept':S.auto?'Saved. Lumina drafted a few words':'Saved the photo only. Auto-write is off')})},
 clip:async()=>{if(!camR){if(await lensReady()&&!camR)clipStart();return}
  if(!camR.t0){clipDrop();rr();return}
  const c=camR,d=Math.max(1,Math.round(clipT(c))),kept=clipKeep(c);clearInterval(c.h);camR=null;camShut(async()=>{const own=await kept;if(c.pic&&!own){render();toast('The clip could not be saved');return}const e=newE(own?{...shotWords('clip'),...own,clip:d,...lensEv(X.ev)?{ev:lensEv(X.ev)}:{}}:{title:S.auto?'Leaves Coming Down':'Untitled clip',img:'ginkgo',clip:d,cats:['Walks'],loc:'North Park · Ginkgo Walk',body:S.auto?'A few seconds of leaves coming down. Nobody on the path said anything until it was over.':'',tags:['ginkgo'],src:S.auto?'ai':'photo',...X.ev?{ev:X.ev}:{}});camTo(e);camSaid('Clip saved')})},
 vnote:async()=>{if(rcd&&rcd.t0){const v=await rcStop();if(!v){rr();return}camTo(newE({title:'Voice note',voice:v}));camSaid(rcSaid(v,'Voice note saved'));return}if(rcd)return;const ok=await rcStart();if(!ok)return;if(cur()!=='camera-life'){rcDrop();return}rr();rcHint()},
 // a clip is played inside its own frame: the camera moves over the picture for as long as it was held
 roll:()=>{const h=ph.querySelector('.scr:not(.leave) .hero'),e=entry(S.cur),i=h&&h.querySelector('img'),b=h&&h.querySelector('.clipb');if(!i||!e.clip)return;if(e.film){filmPlay(h,e,i,b);return}if(h._roll){h._roll.cancel();return}const ms=e.clip*1000,a=h._roll=i.animate([{scale:1.02,translate:'0 0'},{scale:1.2,translate:'-3% -2%',offset:.5},{scale:1.14,translate:'3% 1.5%'}],{duration:ms,easing:'ease-in-out'});b.style.setProperty('--d',ms+'ms');b.classList.add('rolling');b.firstElementChild.outerHTML=ic('pause');const end=()=>{h._roll=null;b.classList.remove('rolling');b.firstElementChild.outerHTML=fic('play')};a.onfinish=a.oncancel=end}};
