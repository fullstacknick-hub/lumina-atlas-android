/* ================= Sanctuary: mood check-in, mood diary, breathing, letting go (P111–P115) =================
   X.moods holds one light per day: {d, v heavy 0..1 light, e still 0..1 stirred, w words, a about, n one line}.
   Moods never reach a cover, a post, an export or the Agent. What is written in Let it go is never stored at all. */
const MOODS0=()=>[['Nov 1',.66,.42,['Easy'],['Body'],''],['Nov 3',.72,.4,['Warm'],['Home'],''],['Nov 4',.6,.3,['Relieved'],['People'],'The piano next door finally got through it.'],['Nov 5',.84,.55,['Glad'],['Small things'],'Crumbs in every pocket.'],['Nov 6',.56,.34,['Curious'],['Places'],''],['Nov 7',.8,.5,['Light'],['Small things'],''],['Nov 8',.34,.62,['Scattered','Tired'],['Work'],'Ten things on the list. Three now.'],['Nov 9',.4,.36,['Foggy'],['Work'],''],['Nov 10',.9,.46,['At peace'],['Places','People'],'We stayed until the orange was gone.'],['Nov 11',.7,.86,['Awake'],['Body'],''],['Nov 12',.62,.26,['Tender','Missing someone'],['People'],'I had not written her name by hand in so long.'],['Nov 13',.46,.2,['Quiet'],['Weather'],''],['Nov 14',.82,.28,['Settled'],['Places','Weather'],'']].map(([d,v,e,w,a,n])=>({d,v,e,w,a,n,s:1}));
if(!Array.isArray(S.x.moods))S.x.moods=MOODS0();
const MNAME=[['Heavy','Low','Stormy'],['Foggy','Unsettled','Restless'],['Quiet','Even','Alert'],['Settled','Tender','Hopeful'],['At peace','Warm','Radiant']];
const moodName=(v,e)=>MNAME[v<.2?0:v<.4?1:v<.58?2:v<.78?3:4][e<.36?0:e<.68?1:2];
const MWORDS={hs:['Tired','Numb','Lonely','Missing someone','Foggy','Sad','Empty','Slow'],ht:['Anxious','Scattered','Angry','Overwhelmed','Restless','Ashamed','Tense','Stretched'],ls:['Settled','Grateful','Relieved','Tender','At peace','Rested','Safe','Soft'],lt:['Awake','Glad','Proud','Hopeful','Curious','Playful','In love','Light']};
const MABOUT=['People','Work','Home','Body','Places','Weather','Small things','No reason'];
const moodOf=d=>X.moods.find(m=>m.d===d),moodToday=()=>moodOf('Nov 15');
const mquad=(v,e)=>(v<.5?'h':'l')+(e<.5?'s':'t');
const moodLit=(m,s,o={})=>lum(s,{mood:[m.v,m.e],e:.15+m.e*.7,k:'m'+m.d.replace(' ',''),...o});
const QSCENE=m=>!m?'q_lily':m.v<.45?m.e<.5?'q_mist':'q_sea':m.e<.5?'q_lake':'q_cloud';
const qTop=(right='',x='qclose')=>`<header class="qt"><button class="agx g" data-a="${x}" aria-label="Close">${ic('x')}</button><span class="sp"></span>${right}</header>`;

/* ---------- sound, made here from noise: nothing is downloaded or recorded ---------- */
const QSND=[['tide','Tide'],['rain','Rain'],['wind','Wind']];
let qAC=null,qNode=null,qKind='';
function qSound(k){if(k===qKind)k='';qKind=k;if(qNode){const n=qNode,t=qAC.currentTime;qNode=null;n.g.gain.cancelScheduledValues(t);n.g.gain.setTargetAtTime(0,t,.35);setTimeout(()=>n.s.forEach(x=>{try{x.stop()}catch(_){}}),1800)}
 if(!k)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC){qKind='';toast('This phone has no sound engine');return}qAC=qAC||new AC;qAC.resume();const c=qAC,L=c.sampleRate*6,b=c.createBuffer(2,L,c.sampleRate);
 for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);let l=0;for(let i=0;i<L;i++){const w=Math.random()*2-1;if(k==='rain')d[i]=w*.5+(Math.random()<.0006?(Math.random()-.5)*2.4:0);else{l=(l+.02*w)/1.02;d[i]=l*3.4}}const f=c.sampleRate*.25|0;for(let i=0;i<f;i++){const q=i/f;d[i]=d[i]*q+d[L-f+i]*(1-q)}}
 const s=c.createBufferSource(),f=c.createBiquadFilter(),sw=c.createGain(),g=c.createGain(),o=c.createOscillator(),og=c.createGain(),of=c.createGain();s.buffer=b;s.loop=true;s.loopEnd=5.7;
 f.type=k==='rain'?'highpass':'lowpass';f.frequency.value=k==='rain'?900:k==='tide'?620:420;sw.gain.value=k==='rain'?.5:.55;o.frequency.value=k==='tide'?.1:k==='wind'?.063:.04;og.gain.value=k==='rain'?.06:.38;of.gain.value=k==='tide'?320:k==='wind'?260:0;
 o.connect(og).connect(sw.gain);o.connect(of).connect(f.frequency);s.connect(f).connect(sw).connect(g).connect(c.destination);g.gain.value=0;g.gain.setTargetAtTime(k==='rain'?.16:.5,c.currentTime,.9);s.start();o.start();qNode={g,s:[s,o]}}
const qSnd=()=>`<div class="qsnd" role="group" aria-label="Sound">${QSND.map(([k,n])=>`<button class="${qKind===k?'on':''}" data-a="qsnd:${k}" aria-pressed="${qKind===k}"><i><b></b><b></b><b></b></i>${n}</button>`).join('')}</div>`;

/* ---------- P111 Sanctuary ---------- */
V['sanctuary']=()=>{const m=moodToday(),wk=[9,10,11,12,13,14,15].map(d=>['Nov '+d,moodOf('Nov '+d)]),warm=[...new Set([...X.moods.slice().sort((a,b)=>b.v-a.v).map(x=>S.entries.find(e=>e.d===x.d&&e.img)),...allE().filter(e=>e.fav)].filter(e=>e&&e.img))].slice(0,6);
 return `<div class="qbg">${im(QSCENE(m),'','l')}</div>${qTop(qSnd())}
 <section class="qh"><button class="qlight" data-a="go:${m?'mood-diary':'mood-check'}" aria-label="${m?'Open today in the mood diary':'Check in'}">${m?moodLit(m,300):lum(300,{mood:[.62,.3],e:.16,k:'q0'})}</button>
 <h1>${m?moodName(m.v,m.e)+', today.':'How is the light<br>in you today?'}</h1>
 <button class="qcta" data-a="go:mood-check">${m?'Look again':'Show the light'}</button></section>
 <button class="qweek" data-a="go:mood-diary" aria-label="Open the mood diary">${wk.map(([d,x],i)=>`<span style="--i:${i}">${x?lum(40,{mood:[x.v,x.e],e:.2,still:1,k:'w'}):'<i></i>'}<small>${wkL()[i]}</small></span>`).join('')}</button>
 <div class="qsec"><h2 class="ser">A few minutes, if you want them</h2></div>
 <div class="qrooms"><button class="qroom big" data-a="go:breathe">${im('q_sea','','l')}<span><b class="ser">Breathe with the tide</b></span></button>
 <button class="qroom" data-a="go:let-go">${im('q_shore','','l')}<span><b class="ser">Let it go</b></span></button>
 <button class="qroom" data-a="go:mood-diary">${im('q_stars','','l')}<span><b class="ser">Mood diary</b></span></button></div>
 ${warm.length?`<div class="qsec"><h2 class="ser">Kept warm</h2></div><div class="hscr qwarm">${warm.map((e,i)=>`<button data-a="open:${e.id}" style="--r:${[-2.2,1.4,-1,2,-1.6,1][i]}deg;--i:${i}">${im(e.img,'','l')}<b class="ser">${esc(e.title)}</b></button>`).join('')}</div>`:''}
 <div class="qcare"><p>If today is heavier than a journal can hold, tell someone you trust, or find a free helpline for your country. In danger right now? Call your local emergency number.</p><button class="btn sm" data-a="web:${HELPLINE}">Find a line</button><small>Lumina is a journal, not medical care. Moods stay on this phone.</small></div>`};

/* ---------- P112 Mood check-in: drag the light, name it, add a line ---------- */
let qm2=null; // the light being shown; it is only written to X when kept
const qNew=()=>{const m=moodToday();return m?{...m,w:m.w.slice(),a:m.a.slice(),step:0}:{d:'Nov 15',v:.56,e:.34,w:[],a:[],n:'',step:0}};
V['mood-check']=()=>{const q=qm2||(qm2=qNew()),dots=`<span class="qdots" aria-label="Step ${q.step+1} of 3">${[0,1,2].map(i=>`<i class="${i<=q.step?'on':''}"></i>`).join('')}</span>`;
 const body=[()=>`<section class="qs"><h1>Where is your light?</h1></section>
  <div class="qpad" id="qpad" tabindex="0" role="slider" aria-label="Mood" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(q.v*100)}" aria-valuetext="${moodName(q.v,q.e)}"><i class="qx"></i><i class="qy"></i><small style="left:0;top:50%">Heavy</small><small style="right:0;top:50%">Light</small><small style="left:50%;top:0">Stirred</small><small style="left:50%;bottom:0">Still</small><span class="qorb" style="left:${q.v*100}%;top:${(1-q.e)*100}%">${lum(176,{mood:[q.v,q.e],e:.15+q.e*.75,k:'chk',id:'qlum'})}</span></div>
  <div class="qname ser" id="qname" data-n="${moodName(q.v,q.e)}" aria-live="polite">${moodName(q.v,q.e)}</div><button class="qcta wide" data-a="qstep:1">That is it</button>`,
 ()=>`<section class="qs sm2">${lum(132,{mood:[q.v,q.e],e:.15+q.e*.75,k:'chk'})}<h1>${moodName(q.v,q.e)}. Is there a closer word?</h1></section><div class="qch">${MWORDS[mquad(q.v,q.e)].map(w=>`<button class="${q.w.includes(w)?'on':''}" aria-pressed="${q.w.includes(w)}" data-a="qword:${w}">${w}</button>`).join('')}</div>
  <div class="qlb">What is it about?</div><div class="qch s">${MABOUT.map(w=>`<button class="${q.a.includes(w)?'on':''}" aria-pressed="${q.a.includes(w)}" data-a="qabout:${w}">${w}</button>`).join('')}</div><button class="qcta wide" data-a="qstep:2">${q.w.length||q.a.length?'Go on':'Leave it unnamed'}</button>`,
 ()=>{const e=S.entries.find(x=>x.d==='Nov 15'&&x.img);return `<section class="qs sm2">${lum(132,{mood:[q.v,q.e],e:.15+q.e*.75,k:'chk'})}<h1>One line, or none.</h1></section><textarea class="qline ser" id="qline" rows="3" maxlength="160" placeholder="${q.v<.45?'What would you say to a friend who felt this?':'What helped it be like this?'}" aria-label="One line">${esc(q.n)}</textarea>${e?`<div class="qside">${pf(e.img)}<span><b class="ser">${esc(e.title)}</b></span></div>`:''}<button class="qcta wide" data-a="qkeep">Keep this light</button>`}][q.step]();
 return `<div class="qwash" id="qwash" style="${moodVars(q.v,q.e)}"></div>${qTop(dots,q.step?'qstep:-1':'qclose').replace(q.step?`aria-label="Close">${ic('x')}`:'\0',`aria-label="Back">${ic('left')}`)}<div class="qflow s${q.step}">${body}</div>`};
function qMove(v,e){const q=qm2;q.v=Math.max(0,Math.min(1,v));q.e=Math.max(0,Math.min(1,e));const c=document.getElementById('qlum'),n=document.getElementById('qname'),w=document.getElementById('qwash'),p=document.getElementById('qpad');if(!c)return;
 c.dataset.mood=q.v.toFixed(3)+','+q.e.toFixed(3);c.dataset.e=(.15+q.e*.75).toFixed(2);c.parentElement.style.left=q.v*100+'%';c.parentElement.style.top=(1-q.e)*100+'%';w.setAttribute('style',moodVars(q.v,q.e));if(RM())lumMount();
 // the shown name may be translated, so the English one is kept beside it and compared
 const t=moodName(q.v,q.e);p.setAttribute('aria-valuenow',Math.round(q.v*100));p.setAttribute('aria-valuetext',t);if(n.dataset.n!==t){n.dataset.n=t;n.textContent=t;fxPlay(n,'fx-txt');q.w=[]}}
let qD=null;const qAt=e=>{const r=document.getElementById('qpad').getBoundingClientRect();qMove((e.clientX-r.left)/r.width,1-(e.clientY-r.top)/r.height)};
ph.addEventListener('pointerdown',e=>{const p=e.target.closest('#qpad');if(!p||e.button>0)return;qD=e.pointerId;p.classList.add('held');try{p.setPointerCapture(qD)}catch(_){}qAt(e)});
addEventListener('pointermove',e=>{if(qD===e.pointerId&&document.getElementById('qpad'))qAt(e)});
['pointerup','pointercancel'].forEach(t=>addEventListener(t,e=>{if(qD!==e.pointerId)return;qD=null;const p=document.getElementById('qpad');p&&p.classList.remove('held')}));
ph.addEventListener('keydown',e=>{if(e.target.id!=='qpad')return;const k={ArrowLeft:[-.05,0],ArrowRight:[.05,0],ArrowUp:[0,.05],ArrowDown:[0,-.05]}[e.key];if(k){e.preventDefault();qMove(qm2.v+k[0],qm2.e+k[1])}});
ph.addEventListener('input',e=>{if(e.target.id==='qline'&&qm2)qm2.n=e.target.value});

/* ---------- P113 Mood diary ---------- */
let qSel='Nov 14';
const qWave=()=>{const W=354,Hh=120,l=X.moods.slice().sort((a,b)=>dateOf(a)-dateOf(b)),x=d=>14+(+d.slice(4)-1)/14*(W-28),y=v=>Hh-16-v*(Hh-34),p=l.map(m=>[x(m.d),y(m.v)]);if(p.length<2)return '';
 const path='M'+p[0].join(' ')+p.slice(1).map((q,i)=>{const a=p[i],c=(a[0]+q[0])/2;return `C${c.toFixed(1)} ${a[1].toFixed(1)} ${c.toFixed(1)} ${q[1].toFixed(1)} ${q[0].toFixed(1)} ${q[1].toFixed(1)}`}).join('');
 return `<svg class="qwv" viewBox="0 0 ${W} ${Hh}" width="100%" role="img" aria-label="How light each day felt, November 1 to 15"><defs><linearGradient id="qwg" gradientUnits="userSpaceOnUse" x1="0" x2="${W}" y1="0" y2="0">${l.map(m=>`<stop offset="${(x(m.d)/W).toFixed(3)}" stop-color="${css3(moodPal(m.v,m.e)[1])}"/>`).join('')}</linearGradient><linearGradient id="qwf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="qwm"><rect width="${W}" height="${Hh}" fill="url(#qwf)"/></mask></defs><line x1="0" x2="${W}" y1="${y(.5)}" y2="${y(.5)}" stroke="var(--line)" stroke-dasharray="2 4"/><path d="${path}L${p[p.length-1][0]} ${Hh}L${p[0][0]} ${Hh}Z" fill="url(#qwg)" mask="url(#qwm)"/><path class="qwl" pathLength="1" d="${path}" fill="none" stroke="url(#qwg)" stroke-width="3" stroke-linecap="round"/>${l.map((m,i)=>`<circle cx="${p[i][0].toFixed(1)}" cy="${p[i][1].toFixed(1)}" r="${m.d===qSel?6:3.2}" fill="${m.d===qSel?css3(moodPal(m.v,m.e)[1]):'var(--bg)'}" stroke="${m.d===qSel?'var(--bg)':css3(moodPal(m.v,m.e)[1])}" stroke-width="2"/>`).join('')}</svg>`};
// a pattern is only offered with at least three days on each side and a clear difference
const qPats=()=>{const av=l=>l.reduce((a,m)=>a+m.v,0)/l.length,on=d=>S.entries.filter(e=>e.d===d);
 return [['outside','Days you went out walking','night',e=>e.cats.includes('Walks')],['water','Days near the water','pier',e=>/river|pier|bridge|jogging/i.test(e.loc)],['home','Days with a note from home','desk',e=>/^home/i.test(e.loc)],['food','Days you wrote about food','bread',e=>e.cats.includes('Food')],['rain','Days with rain','rain',e=>/rain|wet/i.test(e.wx)]].map(([k,t,img,f])=>{const a=X.moods.filter(m=>on(m.d).some(f)),b=X.moods.filter(m=>!on(m.d).some(f));if(a.length<3||b.length<3)return null;const d=av(a)-av(b);return Math.abs(d)<.06?null:{t,img,n:a.length,a:av(a),b:av(b),d}}).filter(Boolean).sort((a,b)=>Math.abs(b.d)-Math.abs(a.d)).slice(0,3)};
V['mood-diary']=()=>{const m=moodOf(qSel),es=S.entries.filter(e=>e.d===qSel),pic=es.find(e=>e.img),P0=qPats();
 return `${H('Mood diary','',`<button class="lnk" data-a="go:mood-check">${moodToday()?'Change today':'Add today'}</button>`)}
 <div class="qcal"><div class="cg7 lbl">${wkL().map(d=>`<span>${d}</span>`).join('')}</div><div class="qcg">${Array.from({length:42},(_,i)=>{const d=i-5;if(d<1||d>30)return '<span></span>';const k='Nov '+d,x=moodOf(k);return d>15?`<span class="f"><em>${d}</em></span>`:`<button class="${k===qSel?'on':''} ${x?'':'none'}" style="--i:${d}" data-a="${!x&&d===15?'go:mood-check':'qday:'+k}" aria-label="November ${d}, ${x?moodName(x.v,x.e):d===15?'add today':'nothing kept'}">${x?lum(54,{mood:[x.v,x.e],e:.12+x.e*.5,still:1,k:'c'}):''}<em>${d===15&&!x?ic('plus'):d}</em></button>`}).join('')}</div></div>
 ${m?`<article class="qdc" style="${moodVars(m.v,m.e)}">${pic?`<button class="qdp" data-a="open:${pic.id}" aria-label="Open ${esc(pic.title)}">${im(pic.img,'','l')}</button>`:''}<div class="qdt">${moodLit(m,108)}<div class="lbl">${qSel}</div><h2 class="ser">${moodName(m.v,m.e)}</h2>${m.w.length?`<p>${esc(m.w.join(', '))}</p>`:''}${m.n?`<p class="ser qdn">“${esc(m.n)}”</p>`:''}<button class="lnk" style="margin-top:10px" data-a="qdel:${qSel}">Remove</button></div></article>`:`<div class="qdc none"><p class="ser">${qSel==='Nov 15'?'Today is still open.':'Nothing kept for '+qSel+', and that is fine.'}</p></div>`}
 <div class="sec"><h2>The tide of it</h2></div>${qWave()}
 ${P0.length?`<div class="sec"><h2>What the light follows</h2></div><div class="qpt">${P0.map((p,i)=>`<div style="--i:${i}">${im(p.img,'','s')}<span><b>${p.t}</b><small>${p.d>0?'A little lighter':'A little heavier'}</small><i class="qbar"><u style="left:${(p.b*100).toFixed(0)}%"></u><s style="left:${(p.a*100).toFixed(0)}%;background:${css3(moodPal(p.a,.5)[1])}"></s></i></span></div>`).join('')}</div>`:''}
 <div class="list tobl" style="margin-top:22px"><button class="li" data-a="go:breathe">${tPrint(['q_sea'])}<div class="sp"><div class="t">Breathe with the tide</div></div><span class="chev">${ic('right')}</span></button><button class="li" data-a="go:let-go">${tPrint(['q_shore'])}<div class="sp"><div class="t">Let it go</div></div><span class="chev">${ic('right')}</span></button></div>`};

/* ---------- P114 Breathe ---------- */
const QPAT={tide:['Tide','4 in, 6 out',[['Breathe in',4],['Breathe out',6]]],square:['Square','4-4-4-4',[['Breathe in',4],['Hold',4],['Breathe out',4],['Hold',4]]],night:['Night','4-7-8',[['Breathe in',4],['Hold',7],['Breathe out',8]]]};
let qB={p:'tide',t0:0,on:false,done:false};
V['breathe']=()=>{const b=qB;return `<div class="qbg sea ${b.on?'run':''}">${im('q_sea','','l')}</div>${qTop(qSnd())}
 <section class="qbr ${b.on?'run':''}"><div class="qbo"><svg viewBox="0 0 300 300" aria-hidden="true"><circle cx="150" cy="150" r="146"/><circle id="qring" cx="150" cy="150" r="146" pathLength="1" stroke-dasharray="${b.done?1:0} 1" transform="rotate(-90 150 150)"/></svg><span id="qbl">${lum(286,{mood:[.74,.12],e:.1,k:'br'})}</span></div>
 <div class="qbt" aria-live="off"><b class="ser" id="qph" data-n="Breathe in">${b.done?'That was two minutes.':b.on?'Breathe in':'Two minutes with the sea'}</b><small id="qcn"></small></div></section>
 <div class="qbf">${b.on?`<button class="qcta" data-a="qbstop">Stop here</button>`:`<div class="qpk" role="radiogroup" aria-label="Pattern">${Object.entries(QPAT).map(([k,[n,d]])=>`<button role="radio" aria-checked="${b.p===k}" class="${b.p===k?'on':''}" data-a="qbp:${k}"><b>${n}</b><small>${d}</small></button>`).join('')}</div><button class="qcta wide" data-a="qbgo">${b.done?'Once more':'Begin'}</button>`}</div>`};
// a session lasts two minutes, then finishes the breath it is in: 120 s for Tide (10 s a breath), 128 for Square (16), 133 for Night (19)
const QLEN=120,qEnd=c=>Math.ceil(QLEN/c)*c;
function qbTick(now){if(!qB.on)return;if(cur()!=='breathe'){qB.on=false;return}const l=document.getElementById('qbl'),h=document.getElementById('qph'),n=document.getElementById('qcn'),r=document.getElementById('qring');if(!l){requestAnimationFrame(qbTick);return}
 const s=Math.max(0,(now-qB.t0)/1000),P0=QPAT[qB.p][2],c=P0.reduce((a,p)=>a+p[1],0),end=qEnd(c);if(s>=end){qB={...qB,on:false,done:true};render();return}
 let k=s%c,i=0;while(i<P0.length-1&&k>P0[i][1]){k-=P0[i][1];i++}const f=k/P0[i][1],ez=(1-Math.cos(Math.PI*f))/2,nm=P0[i][0],full=nm==='Breathe in'?ez:nm==='Breathe out'?1-ez:P0[i-1][0]==='Breathe in'?1:0;
 if(!RM())l.style.transform=`scale(${(.56+.44*full).toFixed(4)})`;const cv=l.firstElementChild;cv.dataset.e=(.06+.3*full).toFixed(2);if(h.dataset.n!==nm){h.dataset.n=nm;h.textContent=nm;fxPlay(h,'fx-txt')}const left=String(Math.ceil(P0[i][1]-k)||1);if(n.dataset.n!==left){n.dataset.n=left;n.textContent=left}r.setAttribute('stroke-dasharray',`${(s/end).toFixed(4)} 1`);requestAnimationFrame(qbTick)}

/* ---------- P115 Let it go: the words exist only in the field, and then not at all ---------- */
let qGone=false,qWT=0; // qWT is the timer of a running tide. While it runs a second tap does nothing
V['let-go']=()=>`<div class="qbg shore">${im('q_shore','','l')}</div>${qTop(qSnd())}<section class="qlg"><h1>${qGone?'The tide has it.':'Write it in the sand.'}</h1>${qGone?'<p>It was not saved. Not here, not anywhere.</p>':''}
 ${qGone?`<button class="qcta" data-a="qagain">Something else</button>`:`<div class="qsand"><textarea id="qsand" class="ser" rows="5" maxlength="240" placeholder="I keep thinking about…" aria-label="What you want to let go of" autocomplete="off"></textarea><div class="qwords ser" id="qwords" aria-hidden="true"></div></div><button class="qcta wide" data-a="qwash">Let the water come</button>`}</section><div class="qtide" id="qtide" aria-hidden="true">${im('q_shore','','l')}</div>`;
async function qWash(){const t=document.getElementById('qsand'),w=document.getElementById('qwords');if(!t||qWT)return;const v=t.value.trim();if(!v){nope('qsand');return}
 t.value='';t.blur();t.style.visibility='hidden';if(RM()){qGone=true;render();return}
 w.innerHTML=[...v].map(c=>c==='\n'?'<br>':`<i>${c===' '?' ':esc(c)}</i>`).join('');const tide=document.getElementById('qtide');tide.classList.add('come');
 const l=[...w.querySelectorAll('i')];l.forEach((n,i)=>n.animate([{opacity:1,filter:'blur(0)',transform:'none'},{opacity:.7,filter:'blur(1.5px)',transform:`translate(${(Math.random()*14-7).toFixed(0)}px,${(Math.random()*10).toFixed(0)}px) rotate(${(Math.random()*16-8).toFixed(0)}deg)`,offset:.35},{opacity:0,filter:'blur(9px)',transform:`translate(${(Math.random()*90-20).toFixed(0)}px,${(70+Math.random()*90).toFixed(0)}px) rotate(${(Math.random()*70-35).toFixed(0)}deg)`}],{duration:2300,delay:700+(l.length-i)*9+Math.random()*260,easing:'cubic-bezier(.4,0,.3,1)',fill:'forwards'}));
 qWT=setTimeout(()=>{qWT=0;if(cur()==='let-go'){qGone=true;render()}},4400)}

// called on every render. Leaving the Sanctuary ends its sound and forgets an unfinished light. A redraw while the tide runs shows its end
const QIM=['sanctuary','mood-check','breathe','let-go'];
function qLeave(s){if(!QIM.includes(s)&&qKind)qSound('');if(s!=='mood-check')qm2=null;if(qWT){clearTimeout(qWT);qWT=0;qGone=true}if(s!=='let-go')qGone=false;if(s!=='breathe')qB={...qB,on:false,done:false}}
// the way in from the journal
const qCard=()=>{const m=moodToday();return `<button class="sanc" data-a="go:sanctuary">${im(QSCENE(m),'','l')}<span class="sanl">${m?moodLit(m,168):lum(168,{mood:[.62,.3],e:.18,k:'q0'})}</span><span class="sp"><b class="ser">${m?moodName(m.v,m.e)+', today':'How is the light in you?'}</b></span></button>`};
const quietActs={
 qclose:()=>{if(S.stack.length>1)back();else{dir='pop';S.stack=[root()];save();render(true)}},
 qsnd:k=>{qSound(k);render()},
 qstep:n=>{const t=qm2.step+(+n===-1?-1:0);qm2.step=+n===-1?t:+n;dir='cut';render();const sc=ph.querySelector('.scr:not(.leave)');if(sc)sc.scrollTop=0},
 qword:w=>{const l=qm2.w;l.includes(w)?l.splice(l.indexOf(w),1):l.length<3?l.push(w):toast('Three is plenty');render()},
 qabout:w=>{const l=qm2.a;l.includes(w)?l.splice(l.indexOf(w),1):l.push(w);render()},
 qkeep:()=>{const {step,s,...m}=qm2;m.n=m.n.trim();X.moods=[...X.moods.filter(x=>x.d!==m.d),m];qSel=m.d;qm2=null;S.stack=[...S.stack.filter(x=>x!=='mood-check'&&x!=='mood-diary'),'mood-diary'];dir='push';save();render(true);toast(m.v<.35?'Kept. That is a lot to carry. Breathe is below, if it helps':'Kept in your diary')},
 qday:d=>{qSel=d;render()},
 qdel:d=>{X.moods=X.moods.filter(m=>m.d!==d);rr();toast('Removed')},
 qbp:k=>{qB={...qB,p:k,done:false};render()},
 qbgo:()=>{qB={...qB,on:true,done:false,t0:performance.now()+700};render();requestAnimationFrame(qbTick)},
 qbstop:()=>{qB={...qB,on:false};render()},
 qwash:()=>{qWash()},qagain:()=>{qGone=false;render()}};
