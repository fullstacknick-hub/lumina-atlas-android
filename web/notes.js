/* ================= writing, changing and letting go of notes; comments, GPX, the guided walk, the note chat =================
   newE() is the only way an entry is made, delentry the only way one goes. What is deleted waits in S.bin (P119) until you clear it. */

/* ---------- sheets: one table, opened with sheet='name:argument' ---------- */
const SHEET={
 signout:()=>`<div class="ser" style="font-size:28px;line-height:1.1"><span data-nt>${Tn('Sign out of {}?',esc(X.nick))}</span></div><p class="sub" style="margin:10px 0 22px;font-size:17px">Your journals stay on this phone.</p><button class="signout" style="margin-top:0" data-a="dosignout">Sign out</button><button class="btn line" style="margin-top:10px" data-a="closesheet">Cancel</button>`,
 cm:i=>cmSheet(+i),
 ask:()=>askOn?`<div class="ser" style="font-size:28px;line-height:1.1">${esc(askOn.t)}</div><p class="sub" style="margin:10px 0 22px;font-size:17px">${esc(askOn.p||'')}</p><button class="btn" data-a="askyes">${esc(askOn.yes)}</button><button class="btn line" style="margin-top:10px" data-a="${askOn.g?'askno':'closesheet'}">${esc(askOn.no)}</button>`:'',
 leave:()=>`<div class="ser" style="font-size:28px;line-height:1.1">Keep your changes?</div><button class="btn" style="margin-top:22px" data-a="leavesave">Save</button><button class="btn line" style="margin-top:10px" data-a="leavedrop">Don’t save</button><button class="btn ghost" style="margin-top:6px" data-a="closesheet">Go on writing</button>`};
const sheetHtml=kept=>{const i=sheet.indexOf(':'),f=SHEET[i<0?sheet:sheet.slice(0,i)];return f?`<div class="scrim ${kept?'mx-kept':''}" data-a="closesheet"><div class="sheet" data-stop="1" role="dialog" aria-modal="true"><div class="grab"></div>${f(i<0?'':sheet.slice(i+1))}</div></div>`:''};

/* ---------- making an entry ---------- */
const whenOf=e=>+dateOf(e)+hourOf(e)*36e5;
const catOf=s=>/rain|umbrella|drizzle/i.test(s)?'Rain':/coffee|café|bread|lunch|dinner|breakfast|latte|cake/i.test(s)?'Food':/\brun|ride|cycl|jog|hike/i.test(s)?'Fitness':/book|library|read|study/i.test(s)?'Study':/walk|path|park|river|street/i.test(s)?'Walks':'Thoughts';
// every note made here is yours unless it says otherwise, carries the sky it was written under, and takes its place in time
function newE(o){const e={id:'n'+Date.now().toString(36),d:'Nov 15',dw:'Sun',t:'09:41',title:'Untitled',img:null,cats:['Thoughts'],loc:'Home',body:'',tags:[],wx:wtStamp(),edited:false,fav:false,src:'user',n:S.entries.length+1,...o};e.dw=WTDW[dateOf(e).getDay()].slice(0,3);
 const l=e.d.startsWith('Nov')?S.entries:S.arch,k=whenOf(e),i=l.findIndex(x=>whenOf(x)<=k);l.splice(i<0?l.length:i,0,e);return e}
// a photo of your own is kept twice: as it came, and at a size that is quick to show. o.zoom and o.mirror are the camera's
async function addPic(f,o={}){let pic;try{f=await still(f);pic=await picOf(f,2048,o.zoom,o.mirror).catch(async()=>{const j=await asJpeg(f),p=await picOf(j,2048);if(!extOf(f,''))f=j;return p})}catch(_){toast('That file could not be read as a photo');return ''}
 const k='u_'+stampId(),src=await keepFile(k+'.webp',pic);if(!src){toast('This phone is full. The photo was not kept');return ''}
 if(native.on)try{const orig=await keepFile(k+'-o.'+extOf(f,'jpg'),o.zoom>1||o.mirror?await picOf(f,9999,o.zoom,o.mirror):f);if(orig)S.orig={...S.orig,[k]:orig}}catch(_){}
 PH[k]={src,alt:'Your photo'};S.pics={...S.pics,[k]:src};save();return k}
// the photo table knows the photos of the account that is open
const picsIn=()=>Object.entries(S.pics||{}).forEach(([k,src])=>{PH[k]={src,alt:'Your photo'}});
picsIn();


/* ---------- deleting, with a way back ---------- */
const listOf=id=>S.entries.some(e=>e.id===id)?'entries':S.arch.some(e=>e.id===id)?'arch':'';
function binBack(id){const k=S.bin.findIndex(b=>b.e.id===id);if(k<0)return null;const {e,l}=S.bin[k];S.bin=S.bin.filter((_,i)=>i!==k);const L=S[l],w=whenOf(e),i=L.findIndex(x=>whenOf(x)<w);L.splice(i<0?L.length:i,0,e);return e}
let binAsk='';
const binWait=k=>{binAsk=k;rr();clearTimeout(binWait.h);binWait.h=setTimeout(()=>{if(binAsk===k){binAsk='';if(cur()==='bin')rr()}},3200)};
// a photo of your own is let go when nothing shows it any more: no entry, post, cover, library or other account. Its files go at the next start
// The history of what was shared names its photos too, but does not keep them
const picUse=()=>JSON.stringify([S.entries,S.arch,S.bin,S.x,S.accts],(k,v)=>k==='past'?0:v);
const picFree=k=>{if(!k||!(S.pics||{})[k]||picUse().includes(`"${k}"`))return;const r={...S.pics},o={...S.orig};delete r[k];delete o[k];S.pics=r;S.orig=o;if(S.lastShot===k)S.lastShot=null};
// at the start: photos nothing shows any more, after the last chance to take something back
function picSweep(){const t=picUse(),r={...S.pics},o={...S.orig};Object.keys(r).forEach(k=>{if(!t.includes(`"${k}"`)){delete r[k];delete o[k];if(S.lastShot===k)S.lastShot=null}});S.pics=r;S.orig=o}
V['bin']=()=>`${H('Recently deleted')}
 ${S.bin.length?`<div class="list bnl" style="margin-top:20px">${S.bin.map(({e})=>`<div class="li" data-sw="unbin:${e.id}|Restore">${e.img?pf(e.img):tNote(e)}<div class="sp"><div class="t ser">${esc(e.title)}</div><div class="d">${e.d}</div></div><button class="lnk" data-a="unbin:${e.id}">Restore</button><button class="icb ${binAsk===e.id?'ask':''}" data-a="binx:${e.id}" aria-label="Delete for good">${ic('trash')}</button></div>`).join('')}</div>
 <button class="btn line" style="margin-top:16px" data-a="binall">${binAsk==='all'?'Tap again to delete':'Delete all for good'}</button>`
 :`<div class="emptyst"><div class="eh">${ic('trash')}</div><b>Nothing is waiting here</b></div>`}`;

/* ---------- P03 while it is being edited: title, words, tags ---------- */
let editX=null,edFocus=false;
const edOf=e=>editX||(editX={id:e.id,t:e.title,tags:[...(e.tags||[])]});
const edForm=e=>{const x=edOf(e);return `<div class="edf">${ttlBox('edtt',x.t,'','Title')}
 <textarea class="ed" id="edt" aria-label="Journal text" placeholder="What do you want to keep?">${esc(editText??e.body)}</textarea>
 <div class="chips edtg">${x.tags.map((t,i)=>`<button class="tagx" data-nt data-a="etrm:${i}" aria-label="Remove ${esc(t)}">#${esc(t)}${ic('x','style="width:17px;height:17px"')}</button>`).join('')}<form class="kwf" data-f="etadd"><input id="etin" maxlength="24" placeholder="New tag" autocomplete="off" aria-label="New tag"></form></div>
 <div class="row" style="margin-top:16px"><button class="btn line" data-a="cancel">Cancel</button><button class="btn" data-a="saveedit">Save changes</button></div>
 ${e.src!=='ai'||e.edited||(S.pics||{})[e.img]?`<button class="btn ghost" style="margin-top:14px" data-a="ledit:${e.id}">${ic('img')}Photo and place</button>`:''}
 <button class="btn ghost edel" data-a="delentry:${e.id}">${ic('trash')}Delete journal</button></div>`};

// what is being typed is kept as it stands, so it is still there when Android has ended the app in between
function edKeep(){const d=editing&&edDirty()?{s:cur(),id:cur()==='entry-detail'?'':editX&&editX.id||S.cur,t:editText,x:editX&&{...editX,tags:[...editX.tags]}}:null;if(JSON.stringify(d)===JSON.stringify(X.edt||null))return;X.edt=d;save()}
function edBack(){const d=X.edt;if(!d)return;if(!S.signedIn||d.s!=='entry-detail'&&!byId(d.id)){X.edt=null;return}if(d.id)S.cur=d.id;if(cur()!==d.s)S.stack=[...S.stack.filter(s=>s!==d.s),d.s];editing=true;editText=d.t;editX=d.x}
/* The full editors keep a copy of the note they opened. Whatever is not unsaved there follows a change made elsewhere, field by field.
   Where the text was changed in both places, leMix or peMix remembers it, and nothing is written over without asking. */
function inStep(e,f){if(e.id==='e3'&&leSmp()){if(leOpen())X.le='new';else leClear()}
 const g=l=>(l||[]).join('|'),body=e.body,title=e.title,tags=g(e.tags),at=(k,t,b,l)=>X[k]===e.id&&{t:X[t].trim()===e.title,b:X[b].trim()===(e.body||''),g:g(X.tags[l])===g(e.tags)},L=at('le','lifeTitle','lifeBody','life'),P=at('pe','proTitle','proBody','pro'),pic=L&&(X.lePic||null)===(e.img||null);
 f();
 [[L,'lifeTitle','lifeBody','life','leMix'],[P,'proTitle','proBody','pro','peMix']].forEach(([m,t,b,l,x])=>{if(!m)return;if(m.t)X[t]=e.title;else if(e.title!==title)X[x]=true;if(m.b)X[b]=e.body||'';else if(e.body!==body)X[x]=true;if(m.g)X.tags={...X.tags,[l]:[...e.tags||[]]};else if(g(e.tags)!==tags)X[x]=true});
 if(pic)X.lePic=e.img||null;if(L&&L.b)X.lifeAi=e.src==='ai'&&!e.edited}
const mixAsk=(k,go)=>{if(!X[k])return false;ask('Replace the newer words?','This note was changed on its page since.','Replace them',()=>{X[k]=false;go()});return true};

/* ---------- P17: a note of your own ---------- */
const PLS=()=>[...new Set([...tally(allE(),placeOf).map(x=>x[0].replace(/^Home .*/,'Home')),'Home'])].slice(0,9);
const leNew=()=>X.le==='new',leSmp=()=>X.le==='sample'; // sample: the draft P17 shows until it is saved as the journal e3
const leDay=()=>X.leD||'Nov 15',leN=()=>leDay().startsWith('Nov')?+leDay().slice(4):0;
const leOld=()=>!leNew()&&!leSmp()&&byId(X.le)||null;
const leHour=()=>leOld()?hourOf(leOld()):leDay()==='Nov 15'?WTNOW.h:12;
const leSky=()=>leN()?{c:wtSky(leN(),leHour()),t:wtTemp(leN(),leHour())}:null;
const cap1=s=>s?s[0].toUpperCase()+s.slice(1):s;
const WEAKW=/^(a|an|the|of|and|or|but|to|in|on|at|by|for|from|with|than|that|which|was|were|is|are|had|has|my|his|her|their|its|i|as|so|if)$/i;
const bite=(s,n=5)=>{const w=firstS(s||'').replace(/[.!?…]+$/,'').split(/\s+/).filter(Boolean).slice(0,n);while(w.length>2&&WEAKW.test(w[w.length-1]))w.pop();const t=w.join(' ').replace(/[,;:–—、，。！？]$/,'');return w.length?cap1(/[\u3040-\u30ff\u3400-\u9fff]/.test(t)&&t.length>14?t.slice(0,14)+'…':t):''};
const leIdeas=()=>{const b=X.lifeBody.trim(),p=(X.lePl||'').split(' · ')[0],s=leSky(),h=leHour(),part=h<11?'Morning':h<17?'Afternoon':'Evening';return [...new Set([bite(b),p&&p!=='Home'?`${part} at ${p}`:part+' at Home',s?`${{clear:'Clear Sky',partly:'A Little Cloud',cloudy:'Under the Cloud',drizzle:'Drizzle',rain:'Rain',wet:'After Rain',wind:'Wind',fog:'Fog',snow:'Snow'}[s.c]}, ${p||'Home'}`:'',bite(sents(b).pop())].filter(Boolean))]};
const leMore=()=>`<div class="cats lepl" role="radiogroup" aria-label="Place">${[...new Set([X.leP0||'Home',...PLS()])].map(p=>`<button role="radio" aria-checked="${X.lePl===p}" class="${X.lePl===p?'on':''}" data-a="lepl:${esc(p)}">${esc(p)}</button>`).join('')}</div>
 <div class="list" style="margin-top:14px">${leSky()?`<div class="li"><span class="ico">${wi(leSky().c,leHour(),leN())}</span><div class="sp t">${deg(leSky().t)}° · ${WTN[leSky().c]}</div>${tg(X.leWx!==false,'lewx','Keep the weather with this note')}</div>`:''}
 <button class="li" data-a="lepick"><span class="ico">${ic('img')}</span><div class="sp t">${X.lePic?'Change the photo':'Add a photo'}</div><span class="chev">${ic('right')}</span></button></div>`;
const leHead=()=>X.lePic?`<div class="lepic">${im(X.lePic)}<button class="icb glass" data-a="lepicx" aria-label="Remove the photo">${ic('x')}</button></div>`:'';

// is something written here that is not in the journal yet?
const leOpen=()=>{if(leSmp()){const D=XDEF();return X.lifeTitle!==D.lifeTitle||X.lifeBody!==D.lifeBody}const e=leOld(),t=X.lifeTitle.trim(),b=X.lifeBody.trim();return e?t!==e.title||b!==(e.body||'')||(X.lePic||null)!==(e.img||null)||X.tags.life.join('|')!==(e.tags||[]).join('|')||!!X.leP0&&X.lePl!==X.leP0:!!(t||b||X.lePic)};
const peOpen=()=>{const e=X.pe&&byId(X.pe),D=XDEF();return e?X.proTitle!==e.title||X.proBody.trim()!==e.body||X.tags.pro.join('|')!==(e.tags||[]).join('|'):!!(X.proTitle+X.proBody).trim()&&(X.proTitle!==D.proTitle||X.proBody!==D.proBody)};
const leClear=()=>{Object.assign(S.x,{le:'new',lifeTitle:'',lifeBody:'',lifeAi:false,lePic:null,leD:'Nov 15',leWx:true,leMix:false});X.tags={...X.tags,life:[]}};
const leFocus=()=>{if(!RM())setTimeout(()=>document.getElementById('lt')?.focus({preventScroll:true}),520)};
// a new note; one that is not saved is only given up after asking
function leFresh({d,pic,pl,tags,title}={}){const f=()=>{leClear();Object.assign(S.x,{lifeTitle:title||'',lePic:pic||null,lePl:pl||PLS()[0],leP0:pl||PLS()[0],leD:d||'Nov 15'});X.tags={...X.tags,life:tags||[]};go('editor-life');if(!pic&&!title)leFocus()};
 leOpen()?ask('Start a new note?','The one you were writing is not saved.','Start a new one',f,'Go on writing',()=>go('editor-life')):f()}
const PROI={stroll:{t:'Evening stroll and coffee',k:{img:'coffee',loc:'Southgate Lane · Corner Café',cats:['Walks','Food']},g:['stroll','café']}};

/* ---------- comments: sample neighbours, and yours ---------- */
const CMT=[
 [['Ravi','The third puddle from the left is the best one. I have checked.'],['Odile','I walked past this and saw only the bins. Thank you.'],['Mina','Was the cinema sign still on?'],['Sam','Only the E.']],
 [['Ines','8:10 in November, 7:40 in spring. I keep a list.'],['Theo','Which book?'],['Jordan','I would rather not say how long it has been.']],
 [['Sam','They had the rye with seeds. I was there at the same time, I think.'],['Odile','The lights go down on the sixth of January. I always notice a week late.'],['Jordan','Open late twice, then. I will take it as a trend.'],['Theo','Saved me a walk home in the dark.'],['Ines','I can smell this photograph.']],
 [['Mina','The good thermos or the one that leaks?'],['Theo','The one that leaks.'],['Ravi','Low tide is at 16:50 on Thursday, if anybody wants to go again.']],
 [['Odile','Eleven minutes is plenty.'],['Sam','I know which eleven.'],['Ines','Then you know not to say.'],['Jordan','I had the seat next to it and got four.']],
 [['Mina','That is the moment I run for.'],['Jordan','I only ever see the fog half.'],['Ravi','Leave ten minutes later.']],
 [['Ines','Can confirm. Mine are on day nine.'],['Theo','I did not know she did that.'],['Sam','Please do not tell everyone about the bent ones.'],['Mina','Too late.']],
 [['Sam','Paperclips need a home too.'],['Ines','I would buy the second one.']],
 [['Theo','The radiator is the one that hums in B flat.'],['Mina','I was the person who dropped the pencil. Sorry.'],['Odile','Four hundred and one. I was late.'],['Ravi','Third table from the window?'],['Jordan','Always.']],
 [['Jordan','That is the whole point of that window.'],['Odile','I have the same photograph from the other side.'],['Mina','Twenty minutes well spent.']]];
POSTS.forEach((p,i)=>{p.c=(CMT[i]||[]).length});
const cmMine=i=>(X.cmts&&X.cmts[i])||[],cmN=i=>(CMT[i]||[]).length+cmMine(i).length;
const cmSheet=i=>`<div class="row cmh"><h2 class="ser sp">Comments</h2><button class="icb" data-a="closesheet" aria-label="Close">${ic('x')}</button></div>
 <div class="cml" id="cml">${(CMT[i]||[]).map(([u,t],k)=>`<div class="cmi" style="--i:${k}">${avatar(u,42)}<div class="sp"><b>${u}</b><p class="ser">${t}</p></div></div>`).join('')}${cmMine(i).map((t,k)=>`<div class="cmi">${avatar(X.nick||'Y',42)}<div class="sp"><b data-nt>${esc(X.nick)}</b><p class="ser" data-nt>${esc(t)}</p></div><button class="icb" data-a="cmdel:${i},${k}" aria-label="Delete">${ic('x')}</button></div>`).join('')}</div>
 <form class="addbar" data-f="cmadd" data-i="${i}"><input id="cmi" maxlength="240" placeholder="Say something kind" autocomplete="off" aria-label="Comment"><button class="btn sm" type="submit">Send</button></form>`;

/* ---------- files leave only when you ask: one way to save any of them. Android asks where to put it ---------- */
async function saveFile(name,type,txt,ok){const b=new Blob([txt],{type});if(native.on){const r=await native.ask('save',{name,type},await b.arrayBuffer());if(r.ok)toast(ok);else if(!r.cancelled)toast('The file could not be written');return}const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);toast(ok)}
// the workouts as GPX 1.1. The town is invented, so its metres are laid out from 0° N, 0° E. Points near home are left out while that protection is on
const GPST=[17.08,7.6,21.1,10.2,9.5];
function gpxDoc(){const K=111320,home=PLACE.home,iso=(d,s)=>new Date(Date.UTC(2026,MONS.indexOf(d.slice(0,3)),+d.slice(4),0,0,Math.round(s))).toISOString().replace('.000','');
 const trk=TRN.map((w,i)=>{const R=wkTrace(i),n=R.p.length,du=w.dur.split(':').reduce((a,x)=>a*60+ +x,0),pt=R.p.map(([x,y],j)=>{if(S.priv.home&&Math.hypot(x-home[0],y-home[1])<300)return '';const f=j/(n-1)*60,a=Math.floor(f),el=R.el[a]+((R.el[a+1]??R.el[a])-R.el[a])*(f-a);return `<trkpt lat="${(-y/K).toFixed(6)}" lon="${(x/K).toFixed(6)}"><ele>${el.toFixed(1)}</ele><time>${iso(w.d,GPST[i]*3600+du*j/(n-1))}</time></trkpt>`}).filter(Boolean);
  return `<trk><name>${esc(w.t)}, ${esc(w.p)}</name><type>${{run:'running',walk:'walking',bike:'cycling',mountain:'hiking'}[w.ic]}</type><trkseg>\n${pt.join('\n')}\n</trkseg></trk>`});
 return `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Lumina Atlas" xmlns="http://www.topografix.com/GPX/1/1"><metadata><name>Lumina Atlas workouts</name><desc>Sample data. The town is invented, so its coordinates start at 0, 0.</desc></metadata>\n${trk.join('\n')}\n</gpx>\n`}

/* ---------- P35: the walk, taken step by step ---------- */
const WG=5,wgM=()=>wgM.m||(wgM.m=measured(wkTrace(WG).p)),wgXY=d=>along(wgM(),Math.max(1,d)).pop();
let wg=null; // {d: metres walked, next: stop, at: standing at a stop, on}
const wgEnd=()=>wg&&wg.next>=WKR[WG].st.length;
const wgCard=()=>{const st=WKR[WG].st;if(!wg)return `<button class="btn acc" data-a="wgo">${ic('walk')}Start the walk</button>`;
 if(wgEnd())return `<div class="wgc done"><b class="ser">You are there</b><div class="row"><button class="btn" data-a="wgwrite">Write about it</button><button class="btn line" data-a="wgstop">Finish</button></div></div>`;
 if(wg.at!==null){const s=st[wg.at],e=byId(s[4]);return `<div class="wgc" key="at${wg.at}">${pf(s[3],'','','l')}<b class="ser">${s[1]}</b><div class="row"><button class="btn" data-a="wgnext">Keep walking</button>${e?`<button class="btn line" data-a="open:${e.id}">Last time here</button>`:''}</div></div>`}
 return `<div class="wgc go"><span class="one">Next, ${st[wg.next][1]}</span><div class="fig" style="--fs:128px"><span id="wgn">${wgLeft()}</span><small>m</small></div><div class="wgb"><i id="wgb" style="scale:${(wg.d/wgM().len).toFixed(3)} 1"></i></div><div class="row"><button class="btn line" data-a="wgpause">${wg.on?ic('pause')+'Pause':ic('play')+'Go on'}</button><button class="btn line" data-a="wgstop">Stop</button></div></div>`};
const wgLeft=()=>Math.max(0,Math.round((WKR[WG].st[wg.next][0]-wg.d)/10)*10);
function wgDot(){const el=mapEl('wk-'+WG),n=el&&el.querySelector('.wgd'),v=MV['wk-'+WG];if(!n||!v||!wg)return;const q=wgXY(wg.d);n.dataset.x=q[0];n.dataset.y=q[1];n.style.left=((q[0]-v.x)*v.z+el.clientWidth/2).toFixed(1)+'px';n.style.top=((q[1]-v.y)*v.z+el.clientHeight/2).toFixed(1)+'px'}
// four kilometres take about twenty seconds here; a real walk would follow your position instead
function wgRun(){if(!wg||!wg.on)return;const run=wgRun.n=(wgRun.n||0)+1;let last=performance.now();const f=now=>{if(!wg||!wg.on||run!==wgRun.n)return;if(cur()!=='walk'||!document.getElementById('wgn')){wg.on=false;return}
 const s=WKR[WG].st[wg.next],dt=Math.min(.1,Math.max(0,(now-last)/1000));last=now;const left=s[0]-wg.d;wg.d=RM()?s[0]:Math.min(s[0],wg.d+dt*Math.max(46,Math.min(230,left*1.3+20)));wgDot();document.getElementById('wgn').textContent=wgLeft();document.getElementById('wgb').style.scale=(wg.d/wgM().len).toFixed(3)+' 1';
 if(wg.d>=s[0]-.5){wgAt();return}requestAnimationFrame(f)};requestAnimationFrame(f)}
function wgAt(){const st=WKR[WG].st,k=wg.next;wg.on=false;wg.at=k;if(navigator.vibrate)try{navigator.vibrate(20)}catch(_){}const n=ph.querySelector('.scr:not(.leave) .wgd');if(n)fxPlay(n,'fx-on');if(k===st.length-1){wg.next=st.length;wg.at=null;save();render();burst()}else render();const q=wkTrace(WG).st[k];mapEase('wk-'+WG,{x:q[0],y:q[1]-30,z:.5},820)}
V['walk']=()=>{const st=WKR[WG].st,T0=wkTrace(WG);return `${H('Weekend walk')}
 ${wg?'':`<div style="margin-top:22px">${cover('trail','North Park to Old Town','4 km')}</div>
 <button class="lit rowc" data-a="go:weather">${wi(wtSky(15,WTNOW.h),WTNOW.h)}<span class="ser sp">${wtSay(15,WTNOW.h)}</span></button>`}
 <div class="wkbox wgx" style="${wg?'margin-top:18px':''}">${mapBox('wk-'+WG,wg?310:340,'Route of the weekend walk',st.map((s,k)=>`<button class="scn ${wg&&wg.at===k?'on':''}" data-x="${T0.st[k][0].toFixed(0)}" data-y="${T0.st[k][1].toFixed(0)}" style="--i:${k}" ${byId(s[4])?`data-a="open:${s[4]}"`:''} aria-label="${s[1]}">${im(s[3],'','s')}</button>`).join('')+(wg?`<span class="wgd" data-x="${wgXY(wg.d)[0].toFixed(0)}" data-y="${wgXY(wg.d)[1].toFixed(0)}"><i></i></span>`:''))}</div>
 ${wgCard()}
 <div class="sec"><h2>Stops along the way</h2></div>
 <div class="stops">${st.map((s,i)=>{const e=byId(s[4]);return `<button class="stop ${wg&&(wg.next>i)?'been':''}" style="--i:${i}" data-a="${e?'open:'+e.id:'tab:map'}" aria-label="${s[1]}"><div class="sn">${wg&&wg.next>i?ic('check'):i+1}</div><div class="sp">${pf(s[3],'','','l')}<div class="ser">${s[1]}</div></div></button>`}).join('')}</div>`};

// follow the talk to its last line, also while a bubble is still opening
const chEnd=()=>{const s=ph.querySelector('.scr:not(.leave)'),f=b=>s.isConnected&&s.scrollTo({top:s.scrollHeight,behavior:b});f('auto');setTimeout(()=>f(RM()?'auto':'smooth'),420)};
/* ---------- P34: answers come from the note being written and from your own journal, by simple rules ---------- */
const CHS='what when where which who how did does was were have has had the and for you your about with last see saw write wrote notes note ever time often many much tell show find any been from that this there can could would should more most into some start begin'.split(' ');
function chatSay(q,tone){const s=q.toLowerCase(),e=byId('e2')||S.entries[0],b=e?e.body:'',ss=sents(b);
 if(/\b(titles?|names?|call it)\b/.test(s)){const i=X.titleIdx%TITLES.length;return{t:`“${TITLES[i]}”, or “${TITLES[(i+2)%TITLES.length]}”. The first says what happened, the second says how it felt.`}}
 if(/\b(short(er|en)?|trim|cut|less|fewer)\b/.test(s)&&ss.length)return{t:ss.length>2?`Keep the first line and the last: “${ss[0]} ${ss[ss.length-1]}” Everything between them, the photograph already shows.`:`It is short already. I would leave it.`,id:e.id};
 if(/\b(weather|sky|rain(ing)? (that|then)|temperature)\b/.test(s)&&e&&wtOf(e))return{t:`It was ${deg(wtOf(e).t)}° and ${WTN[wtOf(e).c].toLowerCase()} at ${e.t}. One short clause is enough: the reader will feel the rest.`,id:e.id};
 if(/\b(open(ing)?|first (line|sentence)|begin(ning)?|start)\b/.test(s)&&ss.length)return{t:`You already have the opening: “${ss[0]}” It starts with something stopping, and that is when people look up.`,id:e.id};
 if(/\b(end(ing)?|finish|last (line|sentence)|clos(e|ing))\b/.test(s)&&ss.length)return{t:`Stop at “${ss[ss.length-1]}” and add nothing. It does not need a lesson.`,id:e.id};
 const ws=s.replace(/[^\p{L}\s]/gu,' ').split(/\s+/).filter(w=>w.length>2&&!CHS.includes(w)),hit=ws.map(w=>{const r=wordRe(w);return allE().filter(x=>r.test(x.title+' '+x.body+' '+(x.tags||[]).join(' ')))}).filter(l=>l.length).sort((x,y)=>x.length-y.length)[0];
 if(hit){const h=hit.slice().sort((x,y)=>whenOf(y)-whenOf(x))[0];return{t:`You have been here before, on ${h.d}: “${firstS(h.body,120)||h.title}” You could start from what has changed since then.`,id:h.id}}
 return{t:{Warm:'That sounds like something to keep. Start with how the light changed, then say why you chose the longer way.',Concise:'Lead with the river. Two sentences on the light, one on why.',Documentary:'18:10, rain stopped. River path. Streetlights on at 18:26. Start there.'}[tone]||'Start with the thing you noticed first.'}}

/* ---------- actions ---------- */
const FB0={local:'Rain stopped right as I left, so I took the river path instead of the bus. The water filled with scattered light.',cloud:'Rain stopped right as I left. I waited under the bridge until the lights came on.'};
const noteActs={
 undo:()=>{const f=undoFn,t=ph.querySelector('.toast');undoFn=null;if(t)t.classList.remove('on');f&&f()},
 // the pencil goes on with a note that is not finished; everything else starts a new one, after asking
 write:d=>leNew()&&leOpen()&&(!d||d===leDay())?(go('editor-life'),leFocus()):leFresh({d}),
 // the full editor, with whatever was typed a moment ago
 ledit:id=>{const e=byId(id);if(!e)return;const x=editing&&editX,typed=edDirty();if(X.le===id&&leOpen()&&!typed){editing=false;if(X.leMix){ask('Open the saved note?','The editor still holds another version.','Open it',()=>{leClear();A.ledit(id)},'Open the other version',()=>go('editor-life'));return}go('editor-life');return}if(leOpen()){ask('Put the other note away?','A note you were writing is not saved.','Edit this one',()=>{leClear();A.ledit(id)});return}editing=false;Object.assign(S.x,{le:id,lifeTitle:x?x.t:e.title,lifeBody:x&&editText!==null?editText:e.body,lifeAi:!typed&&e.src==='ai'&&!e.edited,lePic:e.img,lePl:placeOf(e).replace(/^Home .*/,'Home'),leP0:placeOf(e).replace(/^Home .*/,'Home'),leD:e.d,leWx:!!wtOf(e),leMix:false});X.tags={...X.tags,life:[...(x?x.tags:e.tags||[])]};go('editor-life')},
 lepl:p=>{X.lePl=p;rr()},
 lewx:()=>{X.leWx=X.leWx===false;rr()},
 lepick:()=>A.gal('note'),
 // the photo list, for a note, for the capture session (cap, or cap and a number to change one) or for what is shared
 gal:m=>{X.gp=m;go('gallery')},
 share:k=>{if(X.shr!==k)X.cover=null;X.shr=k;go('share-pro')},
 lepicx:()=>{X.lePic=null;rr()},
 gpick:k=>{const g=X.gp;if(g==='cover'){X.cover=k;rr();toast('Cover updated');return}if(g.startsWith('cap')){const l=X.capPics.filter((x,i)=>x!==k||String(i)===g.slice(3));if(g==='cap')l.push(k);else l[+g.slice(3)]=k;X.capPics=l.filter(Boolean).slice(-6);S.synced=false}else X.lePic=k;back()},
 gpown:()=>document.getElementById('gpf').click(),
 lifetitle:()=>{const t=leSmp()?['Rain on the Window','Second Latte, Same Window','Streetlamps Through the Glass']:leIdeas();if(!t.length)return;X.lifeTitle=t[(t.indexOf(X.lifeTitle)+1)%t.length];rr()},
 rew:t=>{const b=X.lifeBody.trim();if(!b){nope('lb');toast('Write a line first');return}const was=X.lifeBody,ai=X.lifeAi,ss=sents(b);
  if(t==='Add the weather'){const w=leSmp()?{c:'rain',t:10}:leSky();if(!w)return;const s=` (${deg(w.t)}°${X.wxu==='f'?'F':'C'}, ${WTW[w.c]})`;X.lifeBody=b.replace(/\s*\(-?\d+°[CF], [^)]*\)$/,'')+s}
  else if(t==='Make shorter')X.lifeBody=leSmp()?'Rain on the glass. Streetlamps coming on across the road. I stayed for a second latte.':ss.length>2?ss[0]+' '+ss[ss.length-1]:b;
  else X.lifeBody='The rain wrote little rivers down the glass while I watched the streetlamps wake up one at a time. I ordered a second latte, mostly as an excuse to stay.';
  if(X.lifeBody===was){toast('It is short already');return}X.lifeAi=t!=='Add the weather'&&leSmp()||ai;rr();toast('Changed on this device',()=>{X.lifeBody=was;X.lifeAi=ai;rr()})},
 lifesave:()=>{const t=(document.getElementById('lt')||{}).value||'',b=((document.getElementById('lb')||{}).value||'').trim(),smp=leSmp(),old=!leNew()&&byId(smp?'e3':X.le);if(!t.trim()&&!b&&!X.lePic){nope('lb');toast('Write a line first');return}if(old&&mixAsk('leMix',()=>A.lifesave()))return;let e;
  if(old){e=old;const same=X.lifeAi&&!smp&&b===e.body,tags=[...X.tags.life];inStep(e,()=>Object.assign(e,{title:t.trim()||e.title,body:b,tags,...same?{}:{src:'user',edited:true}}));if(e.id==='e2'&&!same)X.formalBody=b;if(!smp)Object.assign(e,{img:X.lePic||null,...X.lePl&&X.lePl!==placeOf(e).replace(/^Home .*/,'Home')?{loc:X.lePl}:{},wx:X.leWx===false?'—':wtOf(e)?e.wx:leN()?wtStamp(leN(),hourOf(e)):'—'})}
  else e=newE({d:leDay(),t:hhmm(leHour()),title:t.trim()||bite(b,6)||'Untitled',body:b,img:X.lePic||null,tags:[...X.tags.life],cats:[catOf(t+' '+b)],loc:X.lePl||'Home',wx:X.leWx===false||!leN()?'—':wtStamp(leN(),leHour())});
  X.le=e.id;X.leMix=false;X.tags={...X.tags,life:[...e.tags]};X.lifeTitle=e.title;X.lifeBody=e.body;X.lePic=e.img||null;X.lePl=X.leP0=placeOf(e).replace(/^Home .*/,'Home');X.leD=e.d;X.leWx=!!wtOf(e);X.lifeAi=e.src==='ai'&&!e.edited;S.cur=e.id;S.day=e.d;S.stack=S.stack.filter(s=>s!=='editor-life'&&s!=='photo-note');if(!S.stack.length)S.stack=[root()];S.stack.push('photo-note');dir='fade';save();render(true);fxPlay(ph.querySelector('.scr:not(.leave) .read'),'fx-voice');toast(old&&!X.lifeAi?'Saved in your words':'Kept in your journal')},
 // a Pro note: blank, or from an idea. One that is not saved is only given up after asking
 prowrite:k=>{const p=PROI[k],e=X.pe&&byId(X.pe),open=peOpen();
  const fresh=()=>{Object.assign(S.x,{proTitle:p?p.t:'',proBody:'',pe:null,peMix:false,...X.shr==='pro'?{cover:null}:{},inserted:false,proLink:'pending',proK:p?p.k:{img:null,loc:'Home',cats:['Thoughts']}});X.tags={...X.tags,pro:p?[...p.g]:[]};go('editor-pro')};
  if(!open)fresh();else if(!p&&!e)go('editor-pro');else ask('Start a new note?','The one you were writing is not saved.','Start a new one',fresh,'Go on writing',()=>go('editor-pro'))},
 prosave:()=>{const t=document.getElementById('pt'),b=document.getElementById('pb');if(t)X.proTitle=t.value.trim();if(b)X.proBody=b.value;if(!(X.proTitle+X.proBody).trim()){nope('pb');toast('Write a line first');return}X.proTitle=X.proTitle||bite(X.proBody,6);let e=X.pe&&byId(X.pe);if(e&&mixAsk('peMix',()=>A.prosave()))return;X.inserted=false;const o={title:X.proTitle,body:X.proBody.trim(),tags:[...X.tags.pro]};if(e){inStep(e,()=>Object.assign(e,o,{edited:true}))}else{e=newE({...o,t:hhmm(WTNOW.h),...X.proK});X.pe=e.id}
  X.peMix=false;S.cur=e.id;S.stack=S.stack.filter(s=>s!=='editor-pro'&&s!=='photo-note');S.stack.push('photo-note');dir='fade';save();render(true);fxPlay(ph.querySelector('.scr:not(.leave) .read'),'fx-voice');toast('Kept in your journal')},
 etrm:i=>{editX.tags.splice(+i,1);render()},
 // a copy in a full editor goes with its note; words that were not saved yet come back with Undo
 delentry:id=>{const l=listOf(id);if(!l)return;const i=S[l].findIndex(e=>e.id===id),e=S[l][i],here=cur()==='photo-note'&&S.cur===id,mine=X.le===id||id==='e3'&&leSmp(),kept=mine&&leOpen()?{x:Object.fromEntries(['le','lifeTitle','lifeBody','lifeAi','lePic','lePl','leP0','leD','leWx','leMix'].map(k=>[k,X[k]])),g:[...X.tags.life]}:null,pro=X.pe===id,proOpen=pro&&peOpen(),pt=X.proTitle+'\n'+X.proBody,pm=X.peMix;S[l].splice(i,1);S.bin=[{e,l},...S.bin];if(mine){if(kept&&leSmp())X.le='new';else leClear()}if(pro){X.pe=null;X.peMix=false;if(!proOpen){Object.assign(S.x,{proTitle:'',proBody:'',inserted:false,proK:{img:null,loc:'Home',cats:['Thoughts']}});X.tags={...X.tags,pro:[]}}}if(here||editX&&editX.id===id)editing=false;
  if(here){const p=ph.querySelector('.scr:not(.leave)');p&&p.classList.add('mx-drop');if(S.stack.length>1)pop();else S.stack=[root()];while(S.stack.length>1&&cur()==='photo-note'&&!byId(S.cur))pop();dir='pop';keepTop=true;save();render(true)}else rr();
  setTimeout(()=>toast('Moved to Recently deleted',()=>{if(kept&&(!leOpen()||X.lifeTitle===kept.x.lifeTitle&&X.lifeBody===kept.x.lifeBody)){Object.assign(S.x,kept.x);X.tags={...X.tags,life:kept.g}}if(proOpen&&!X.pe&&pt===X.proTitle+'\n'+X.proBody){X.pe=id;X.peMix=pm}noteActs.unbin(id)}),60)},
 unbin:id=>{if(!binBack(id))return;rr();toast('Back in your journal')},
 binx:id=>{if(binAsk!==id){binWait(id);toast('Tap again to delete');return}binAsk='';const b=S.bin.find(x=>x.e.id===id);S.bin=S.bin.filter(x=>x!==b);b&&picFree(b.e.img);rr()},
 binall:()=>{if(binAsk!=='all'){binWait('all');return}binAsk='';const l=S.bin.map(b=>b.e.img);S.bin=[];l.forEach(picFree);rr()},
 cmopen:i=>{sheet='cm:'+i;render()},
 cmdel:a=>{const [i,k]=a.split(',').map(Number);X.cmts={...X.cmts,[i]:cmMine(i).filter((_,j)=>j!==k)};rr()},
 rxw:a=>{const i=a.indexOf(','),k=a.slice(0,i),t=a.slice(i+1),r={...X.wrx},c=r[t]||[];r[t]=c.includes(k)?c.filter(x=>x!==k):[...c,k];X.wrx=r;rr()},
 whdel:i=>{const w=X.whispers[+i];X.whispers=X.whispers.filter((_,k)=>k!==+i);rr();toast('Taken back',()=>{const l=X.whispers.slice();l.splice(+i,0,w);X.whispers=l;rr()})},
 tdel:i=>{const t=X.todos[+i];if(!t)return;X.todos=X.todos.filter((_,k)=>k!==+i);rr();toast('Removed',()=>{const l=X.todos.slice();l.splice(+i,0,t);X.todos=l;rr()})},
 tclear:()=>{const was=X.todos;X.todos=was.filter(t=>!t.d);rr();toast('Cleared',()=>{X.todos=was;rr()})},
 unfav:id=>{const e=byId(id);if(!e)return;e.fav=false;rr();toast('Removed from Favorites',()=>{e.fav=true;rr()})},
 mdel:id=>{const i=X.media.findIndex(m=>m.id===id),m=X.media[i];if(!m)return;X.media=X.media.filter(x=>x!==m);rr();toast('Removed',()=>{const l=X.media.slice();l.splice(i,0,m);X.media=l;rr()})},
 // a recording or a photo from the library becomes a note
 muse:id=>{const m=X.media.find(x=>x.id===id);if(!m)return;const e=m.kind==='photo'?null:newE({title:'Voice note',voice:{dur:m.dur||1,lv:m.lv||[],url:m.url}});if(!e){leFresh({pic:m.key});return}S.cur=e.id;go('photo-note')},
 aslater:()=>{X.asl=true;rr();toast('Kept for later',()=>{X.asl=false;rr()})},
 asback:()=>{X.asl=false;rr()},
 conflict:k=>{const e2=byId('e2'),was={c:X.conflict,f:X.formalBody,e:e2&&{body:e2.body,src:e2.src,edited:e2.edited,wx:e2.wx,wxw:e2.wxw}};let copy=null;if(!X.conflict)X.cfl=X.formalBody;X.conflict=k;X.formalBody=k==='cloud'?FB0.cloud:X.cfl??FB0.local;fmlKeep(false);if(k==='both'&&!allE().some(e=>e.title==='The Long Way Home (2)'))copy=newE({d:'Nov 14',t:'18:09',title:'The Long Way Home (2)',img:'river',cats:['Walks','Night','Rain'],loc:'Willow River Promenade',body:FB0.cloud,tags:['river'],wx:'11°C · wet'});
  rr();toast(k==='both'?'Kept both. The copy is in your journal':'This version is the entry now',()=>{X.conflict=was.c;X.formalBody=was.f;if(e2)inStep(e2,()=>Object.assign(e2,was.e));if(copy)S.entries=S.entries.filter(e=>e!==copy);rr()})},
 expgo:k=>{X.exp=k;go('export')},
 wgo:()=>{wg={d:0,next:1,at:0,on:false};render();const sc=ph.querySelector('.scr:not(.leave)');sc.scrollTo({top:0,behavior:RM()?'auto':'smooth'});const q=wkTrace(WG).st[0];mapEase('wk-'+WG,{x:q[0],y:q[1]-30,z:.5},900)},
 wgnext:()=>{wg.next=wg.at+1;wg.at=null;wg.on=true;render();const el=mapEl('wk-'+WG);if(el)mapEase('wk-'+WG,mapHome('wk-'+WG,el.clientWidth,el.clientHeight),760);wgRun()},
 wgpause:()=>{wg.on=!wg.on;render();wgRun()},
 wgstop:()=>{wg=null;delete MV['wk-'+WG];render()},
 wgwrite:()=>{wg=null;leFresh({pl:'Old Town Café',tags:['weekend walk']})}};
ph.addEventListener('submit',e=>{const f=e.target.dataset.f;
 if(f==='cmadd'){e.preventDefault();const i=+e.target.dataset.i,n=document.getElementById('cmi'),t=n.value.trim();if(!t){nope('cmi');return}X.cmts={...X.cmts,[i]:[...cmMine(i),t]};rr();const l=document.getElementById('cml');l.scrollTo({top:l.scrollHeight,behavior:RM()?'auto':'smooth'});document.getElementById('cmi').focus({preventScroll:true})}
 if(f==='etadd'){e.preventDefault();const t=document.getElementById('etin').value.trim().replace(/^#/,'');if(!t||editX.tags.includes(t)){nope('etin');return}editX.tags.push(t);render();document.getElementById('etin').focus({preventScroll:true})}});
ph.addEventListener('input',e=>{const v=e.target.value;if(e.target.id==='pt'){X.proTitle=v;save()}if(e.target.id==='pb'){X.proBody=v;save()}if(e.target.id==='edtt'&&editX){editX.t=e.target.value;const h=ph.querySelector('.scr:not(.leave) .hero h2');if(h)h.textContent=e.target.value||' ';edKeep()}});
ph.addEventListener('change',async e=>{if(e.target.id!=='gpf'||!e.target.files[0])return;const k=await addPic(e.target.files[0]);if(k&&cur()==='gallery')noteActs.gpick(k)});
// Delete on a row does what a swipe does
ph.addEventListener('keydown',e=>{if(e.key!=='Delete'||/INPUT|TEXTAREA/.test(e.target.tagName))return;const r=e.target.closest('[data-sw]');if(r){e.preventDefault();const [v]=r.dataset.sw.split('|'),i=v.indexOf(':');A[v.slice(0,i)](v.slice(i+1))}});
