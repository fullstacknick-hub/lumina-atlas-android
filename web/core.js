{
/*BUILD*/
/*ICONS*/
const ic=(n,ex='')=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true" ${ex}>${P[n]||''}</svg>`;
const fic=n=>`<svg class="i" data-f viewBox="0 0 24 24" aria-hidden="true" style="fill:currentColor;stroke:none">${P[n]}</svg>`;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/*PHOTOS*/
const LOADED=new Set();
// a photo is shown once it has arrived (capture: load does not bubble)
document.addEventListener('load',e=>{const t=e.target;if(t.matches&&t.matches('img.lz')){t.classList.add('ok');LOADED.add(t.getAttribute('src'))}},true);
const im=(k,alt='',sz='l')=>{const p=PH[k];if(!p)return '';if(p.pending)return `<span class="ph-pend" role="img" aria-label="Photo to come: ${esc(p.alt)}"><span>${esc(p.alt)}</span></span>`;const src=p.src||(`img/${sz}/${k}.webp`);const ok=LOADED.has(src)||/^data:/.test(src);
 return `<img class="lz ${ok?'ok':''}" src="${esc(src)}" alt="${esc(alt||p.alt||'')}" ${sz==='l'?'fetchpriority="high"':ok?'':'loading="lazy"'} decoding="${ok?'sync':'async'}" style="object-position:${p.pos||'50% 50%'};${p.q&&!ok?`background-image:url(${p.q})`:''}">`};
const pf=(k,style='',cls='',sz='s')=>`<div class="pf ${cls}" style="${style}">${im(k,'',sz)}</div>`;

/* ================= data ================= */
const E0=[
['Nov 15','Sun','08:32','Autumn Moves Slowly','ginkgo',['Walks'],'North Park · Ginkgo Walk','Sunlight filtered through the ginkgo trees and landed right at my feet. I only meant to cut through the park, yet ended up walking this path twice.',['ginkgo','morning','park'],'9°C · clear'],
['Nov 15','Sun','08:02','Ten Minutes Waiting for the Bus',null,['Thoughts'],'Linden District · Stop 14','Skipped headphones today. A kid beside me recited multiplication tables the whole way, then right at seven times eight is fifty-six turned to ask Mom why the bus still wasn\'t here.',['commute','overheard'],'8°C · clear'],
['Nov 14','Sat','18:10','The Long Way Home','night',['Walks','Night','Rain'],'Willow River Promenade','Rain stopped right as I left, so I took the river path instead of the bus. The streetlights came on one after another, and the water held every one of them. Home an hour late, not sorry.',['river','after rain','dusk'],'11°C · wet'],
['Nov 13','Fri','16:40','Rain on the Window','rain',['Rain'],'Southgate Lane · Corner Café','Drops on the glass merged into tiny streams. Looking through the rain, the streetlamps across the road lit up one by one.',['café','rain'],'10°C · rain'],
['Nov 12','Thu','18:36','A Slow Letter',null,['Thoughts'],'Home','Wrote a letter to Grandma. Halfway through, I realized how long it had been since I last wrote her name by hand.',['letters','family'],'12°C · cloudy'],
['Nov 12','Thu','09:16','Morning, Kept for Myself','coffee',['Food'],'Old Town Café','The coffee is still steaming, and sunlight is inching across the table toward the cup. I want to sit here a little longer today.',['coffee','slow morning'],'10°C · sun'],
['Nov 11','Wed','08:20','Biking Across That Bridge','bike',['Fitness'],'Willow River Bridge','Took a different route to class today. Headwind the whole way up the bridge, and then the downhill took barely ten seconds.',['cycling','commute'],'7°C · windy'],
['Nov 10','Tue','17:42','The Pier Before Sunset','pier',['Walks'],'East Shore Pier','As the tide pulled back, both the pier and the setting sun mirrored on the wet sand. We stayed on the shore until the last trace of orange faded.',['sea','sunset'],'13°C · clear'],
['Nov 9','Mon','20:15','Monday Under the Lamp','desk',['Study','Night'],'Home · Desk','Shifted the stack of books to one side and finally cleared enough desk space for those unsorted photos.',['desk','prints'],'9°C · clear'],
['Nov 8','Sun','22:18','Saved for Next Week',null,['Thoughts','Night'],'Home','Trimmed my to-do list from ten things down to three: fix the desk lamp first, mail the postcards next, and pick a sunny day for a bike ride.',['lists'],'8°C · clear'],
['Nov 8','Sun','14:20','My First Little Bowl','pottery',['Crafts'],'Linden District · Clay Studio','The moment I pressed too hard, the rim tilted. The instructor smiled and said not to rush—let the clay follow my hands first.',['clay','class'],'12°C · cloudy'],
['Nov 7','Sat','10:35','Outside the Flower Shop','tulips',['Walks'],'Southgate Lane','Passed the florist and saw fresh red tulips just opening. Turned back to pick up three stems—they fit right into an empty milk bottle.',['flowers','home'],'11°C · sun'],
['Nov 6','Fri','15:40','Looking Up','library',['Study'],'Old Library · 2nd Floor Reading Room','Only when I looked up while hunting for a book did I notice the shelves wrapped all the way around the tall windows.',['library','architecture'],'10°C · cloudy'],
['Nov 5','Thu','07:25','Fresh Out of the Oven','bread',['Food'],'Old Town Weekend Bakery','Kept tearing off pieces of the warm baguette all the way home—only half was left by the front door, and my coat pocket was full of crumbs.',['bakery','morning'],'6°C · clear'],
['Nov 4','Wed','21:30','Piano Next Door',null,['Night','Thoughts'],'Home','That phrase that always tripped them up finally played smoothly from start to finish tonight. Even through the wall, I let out a quiet sigh of relief.',['neighbours','music'],'9°C · clear'],
['Nov 4','Wed','16:50','Afternoon at the Used Bookstall','books',['Study'],'Old Town · Market Street','The bookseller had spread loose prints across an entire wall. Tucked inside the book I bought was a transit ticket from ten years ago.',['books','finds'],'11°C · sun'],
['Nov 3','Tue','09:11','Strawberry Milk','straw',['Food'],'Home Kitchen','Blended the last handful of strawberries into two pale pink glasses of milk.',['kitchen'],'10°C · sun'],
['Nov 2','Mon','15:05','Half an Hour on the Balcony','balcony',['Thoughts'],'Home · Balcony','The camera battery is fully charged, yet my book just hit the best chapter. Staying in for the afternoon.',['reading','home'],'13°C · sun'],
['Nov 1','Sun','19:30','An Easy Three Kilometers',null,['Fitness','Night'],'Riverside Jogging Path · East','Didn\'t check my watch on the last lap—just matched the easy pace of the white sneakers ahead of me. The breeze felt cool, so I grabbed a hot oat latte on the walk back.',['running','easy pace'],'9°C · breeze'],
['Nov 1','Sun','13:12','Nap Interrupted','tiger',['Walks'],'North Park · Zoo','Right as a kid outside the fence let out a tiny meow, the tiger napping under the tree cracked one eye open.',['zoo','animals'],'12°C · sun'],
].map((r,i)=>({id:'e'+i,d:r[0],dw:r[1],t:r[2],title:r[3],img:r[4],cats:r[5],loc:r[6],body:r[7],tags:r[8],wx:r[9],fav:i===0||i===7,edited:false,src:i?'user':'ai',n:20-i})); // you wrote them all, except today's, which is still Lumina's draft

const ACC=[['Sunset Orange','#E55524','#BC421A','#FF946C'],['Pine Green','#28795C','#22664D','#7CD6AA'],['Lake Blue','#2776C6','#165EAA','#80BEFF'],['Iris Purple','#7856C6','#6743AD','#C1A5FF'],['Camellia Red','#C33662','#A52C53','#FF91B7'],['Amber Brown','#AA6627','#88501C','#F4BD7A']];
const CATS=['All','Thoughts','Walks','Food','Study','Fitness','Crafts','Night','Rain'];
const TONES={
Documentary:'Evening run along Willow River, 17:05 to 17:43. 6.42 km at 5:56 per kilometre, average heart rate 146. The path was still wet from the afternoon rain; the last kilometre ran under the bridge lights.',
Concise:'6.42 km by the river. 38 minutes, heart rate 146. Wet path, bridge lights at the end.',
Warm:'The river path was still damp from the rain, and by the last kilometre the bridge lights had come on. I didn\'t chase the pace tonight. Six kilometres, and I came home lighter than I left.',
'Bullet Points':'6.42 km in 38:08, 5:56 per km\nAverage heart rate 146, peak 171\nPath wet after afternoon rain\nFinished under Willow River Bridge lights'};
const K='lumina-atlas-v2';
const DEF=()=>({entries:structuredClone(E0),mode:'life',scheme:'light',acc:0,auto:true,cat:'All',q:'',stack:['assistant-home'],cur:'e0',zoom:1,raw:true,shots:0,
 voice:'failed',video:58,link:'pending',draftMode:'assisted',weather:{state:'ai',text:'Rain just stopped'},synced:false,
 period:7,metric:'steps',sel:6,priv:{home:true,exif:true,local:true,cloudstrip:true,e2e:false},gen:'gemma',whisper:true,tone:'Documentary',
 who:'Alex Rivera',accts:{},arch:null,bin:[],pics:{},hist:[['Evening run','Documentary','Nov 14 · 19:52'],['The Long Way Home','Warm','Nov 14 · 18:46'],['Morning, Kept for Myself','Concise','Nov 12 · 09:20']],signedIn:true,lastShot:null,day:'Nov 15'});
let S,broken=false;try{S=Object.assign(DEF(),JSON.parse(store.get(K)||'null')||{})}catch(e){S=DEF();broken=true;store.set(K+'-broken',store.get(K))} // what could not be read is put aside, not written over
// saved before 2.9, when every sample journal was marked as a draft
if(!S.voices){S.entries.forEach(e=>{if(/^e[1-9]\d*$/.test(e.id)&&e.src==='ai')e.src='user'});S.voices=1}
const save=()=>store.set(K,JSON.stringify(S)); // false when storage is full
let qm=false,editing=false,editText=null,sheet=null,flash=false,undoFn=null,pk=null,nvM='';

const ph=document.getElementById('ph');
const cur=()=>S.stack[S.stack.length-1];
// the last one stands in when every journal has been deleted, so no screen is left without an entry
const entry=id=>S.entries.find(e=>e.id===id)||(S.arch||[]).find(e=>e.id===id)||S.entries[0]||{id:'',d:'Nov 15',dw:'Sun',t:'09:41',title:'Untitled',img:null,cats:[],loc:'Home',body:'',tags:[],wx:'—',src:'user'};
const pcount=()=>['home','exif','local','cloudstrip'].filter(k=>S.priv[k]).length;
const tg=(on,act,label)=>`<button class="tg" role="switch" aria-checked="${!!on}" aria-label="${esc(label)}" data-a="${act}"></button>`;
const pv=(k,t)=>`<span class="pv ${k}">${t}</span>`;

// the days of a period side by side, each a slice of that day's photograph. A day of words is a plain bar, a quiet day a faint one
const lightStrip=(days,es,lab)=>`<div class="lstrip" role="img" aria-label="${esc(lab)}">${days.map(d=>{const l=es.filter(e=>e.d===d),p=l.find(e=>e.img);return `<i class="${p?'':l.length?'w':'q'}" ${p?`style="background-image:url(${srcOf(p.img)})"`:''}></i>`}).join('')}</div>`;
// a suggestion that can be taken over: the pencil is gone over in ink when it becomes yours
const draftNote=()=>`<button class="btn sm ghost keep" data-a="keepdraft">${ic('pen')}Keep Lumina’s words</button>`;
const FORMAL={assisted:['Rain stopped right as I left, so I took the river path instead of the bus. ','When the streetlights flickered on, the water filled with scattered light.'],auto:['','The rain had just stopped, so I detoured along the river before heading home. When the streetlights flickered on, the water filled with scattered light.']};
const formalBody=()=>X.formalBody??FORMAL[S.draftMode].join('');
const editBox=t=>`<textarea class="ed" id="edt" aria-label="Journal text">${esc(editText??t)}</textarea><div class="row" style="margin-top:10px"><button class="btn line" data-a="cancel">Cancel</button><button class="btn" data-a="saveedit">Save changes</button></div>`;
const backbar=(right='',label='Back')=>`<div class="bar"><button class="back" data-a="back">${ic('left')}${label}</button><span class="sp"></span>${right}</div>`;
// Android says itself whether the phone is dark: a web view goes by the app's own colours
const sysDark=()=>native.on&&typeof PHONE.night==='boolean'?PHONE.night:matchMedia('(prefers-color-scheme: dark)').matches;
window.phoneNight=n=>{if(PHONE.night===n)return;PHONE.night=n;if(S.scheme==='system')render()};
// a message that can be taken back carries its own Undo, and stays a little longer
function toast(m,undo){const t=ph.querySelector('.toast');if(!t)return;const was=t.classList.contains('on');t.textContent=m;undoFn=undo||null;t.classList.toggle('undoable',!!undo);if(undo){const b=document.createElement('button');b.dataset.a='undo';b.textContent='Undo';t.appendChild(b)}t.classList.add('on');if(was)fxPlay(t,'bump');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),undo?5200:2400)}
/* The history remembers what each screen was showing (which journal, thread, post), not only its name,
   so Back from a related journal returns to the one you came from. */
const CTX={cur:()=>S.cur,day:()=>S.day,thr:()=>X.thr,post:()=>X.post,connId:()=>X.connId,trend:()=>X.trend};
function ctxKeep(){const l=S.ctx=S.ctx||[];l.length=Math.min(l.length,S.stack.length);l[S.stack.length-1]=Object.fromEntries([['s',cur()],...Object.entries(CTX).map(([k,f])=>[k,f()])])}
function ctxBack(){const c=(S.ctx||[])[S.stack.length-1];if(!c||c.s!==cur())return;if(byId(c.cur)){S.cur=c.cur;S.day=c.day}['thr','post','connId','trend'].forEach(k=>{if(c[k]!==undefined)X[k]=c[k]})}
const pop=()=>{if(S.stack.length>1){S.stack.pop();ctxBack()}};
// a change that has not been saved is never dropped without asking: the sheet 'leave' holds the way on
let leaveTo=null;
const edDirty=()=>{if(!editing)return false;const formal=cur()==='entry-detail',e=editX&&byId(editX.id)||entry(S.cur);return formal?editText!==null&&editText!==formalBody():editText!==null&&editText!==e.body||!!editX&&(editX.t!==e.title||editX.tags.join('|')!==(e.tags||[]).join('|'))};
const held=f=>{if(!edDirty())return false;leaveTo=f;sheet='leave';render();return true};
function go(s){if(held(()=>go(s)))return;dir='push';S.stack.push(s);qm=false;editing=false;sheet=null;save();render(true)}
function back(){if(held(back))return;if(cur()==='voice'&&X.rec===true){A.rec();return}if(cur()==='camera-life'&&camOn()){camR?A.clip():A.vnote();return}dir='pop';keepTop=true;pop();qm=false;editing=false;sheet=null;save();render(true)}
function tab(s){if(held(()=>tab(s)))return;dir='fade';S.stack=[s];qm=false;editing=false;sheet=null;save();render(true)}
const root=()=>S.mode==='pro'?'summary':'assistant-home';

const LABEL={};
const SECTIONS=[
 ['Lifestyle · capture to reflection',[['assistant-home','P01','Quick Notes'],['camera-life','P02','Lifestyle Camera'],['photo-note','P03','Journal Detail'],['map','P04','Memory Atlas'],['journal-calendar','P05','Calendar'],['keywords','P06','Search Journals'],['find','P07','Search Notes & Filter'],['album','P08','Light Gallery'],['week','P09','Weekly Report'],['stars','P10','My Favorites'],['todos','P11','To-Do List'],['checkin','P12','Daily Check-In']]],
 ['Capture tools · human confirmation',[['media','P13','Media Library'],['voice','P14','Voice Recorder'],['capture-hub','P15','Capture Session'],['organize','P16','Organize Entry'],['editor-life','P17','Lifestyle Note Editor'],['entry-detail','P18','Formal Entry Detail'],['sync-conflict','P19','Sync Conflict'],['sources','P20','Linked Assets'],['audio','P21','Voice Asset'],['gallery','P22','Choose Photo'],['tags','P23','Manage Tags'],['correction','P24','Correct Entry'],['event','P25','Old Town Walk']]],
 ['Community',[['community','P26','Stroll Community'],['post-options','P27','Post Options'],['collection5','P28','Community Activity'],['later5','P29','Read Later'],['saved5','P30','Saved Posts'],['less5','P31','Reduced Recommendations'],['tree-hole','P32','Whisper Wall']]],
 ['Writing assistant',[['assistant-tools','P33','Note Assistant'],['assistant-chat','P34','Smart Note Chat'],['walk','P35','Weekend Walk']]],
 ['Pro · overview, fitness & metrics',[['summary','P36','Data Overview'],['camera-pro','P37','Pro Camera'],['health','P38','Health Data'],['favorites','P39','Edit Health Favorites'],['trend-0','P40','Steps Trend'],['trend-1','P41','Resting Heart Rate'],['trend-2','P42','Sleep Trend'],['trend-3','P43','Cardio Fitness'],['trend-4','P44','Running Pace'],['fitness','P45','Fitness'],['run','P46','Run Detail'],['devices','P47','Data Sources'],['sessions','P48','Workout Log'],['training-0','P49','Outdoor Run Brief'],['training-1','P50','Morning Walk Brief'],['training-2','P51','Night Run Brief'],['training-3','P52','Cycling Brief']]],
 ['Footprints · places',[['footprints','P53','Footprints'],['locations','P54','Location Index'],['spot-0','P55','Southgate Lane · Corner Café'],['spot-1','P56','North Park · Ginkgo Walk'],['spot-2','P57','Willow River Promenade'],['spot-3','P58','Library No. 3'],['spot-4','P59','Old Town Bakery'],['spot-5','P60','Riverside Path · East'],['spot-6','P61','Old Library · Reading Room'],['spot-7','P62','Willow River Bridge'],['spot-8','P63','Old Town Café'],['spot-9','P64','Linden District']]],
 ['Pro notes · writing & sharing',[['pro-journal','P65','Pro Journal'],['ideas','P66','Note Ideas'],['editor-pro','P67','Pro Note Editor'],['writing-model','P68','Writing & Models'],['models','P69','Models & Inference'],['draft','P70','Writing Draft'],['memo-0','P71','Southgate Lane Note'],['memo-1','P72','North Park Note'],['memo-2','P73','Library Note'],['share-pro','P74','Publish & Share'],['past','P75','Share Preview History']]],
 ['Settings · account & data',[['settings','P76','Me & Settings'],['signin','P77','Local Sign-In & Sign-Up'],['profile','P78','Profile'],['appearance','P79','Appearance & Theme'],['tone','P80','Writing Tone'],['lang','P81','App Language'],['region','P82','Country & Region'],['report','P83','Data & Privacy'],['privacy','P84','Privacy Dashboard'],['storage','P85','Data & Storage'],['export','P86','Export Notes'],['subscription','P87','Subscription'],['support-plan','P88','Subscription Details'],['about','P89','About Lumina'],['help','P90','Help & FAQ'],['feedback','P91','Feedback'],['invite','P92','Share App']]],
 ['Giving it back · look back & pass on',[['threads','P93','Threads'],['thread','P94','Thread'],['postcard','P95','Postcard'],['issue','P96','The Monthly Issue'],['light-index','P97','Light Index'],['sealed','P98','Sealed Notes'],['marks','P99','Three Voices']]],
 ['World · countries & regions',[['world','P100','World Atlas']]],
 ['Personal · agent, reports, vault & community',[['agent','P101','Personal Agent'],['agent-bounds','P102','What the Agent Can Read'],['month-report','P103','Monthly Report'],['cover-studio','P104','Cover Studio'],['vault','P105','Private Vault'],['vault-item','P106','Vault Item'],['picks','P107','Daily Picks'],['compose','P108','New Post'],['conn','P109','Connected App'],['training-4','P110','Lantern Hill Hike']]],
 ['Sanctuary · emotional well-being',[['sanctuary','P111','Sanctuary'],['mood-check','P112','Mood Check-In'],['mood-diary','P113','Mood Diary'],['breathe','P114','Breathe with the Tide'],['let-go','P115','Let It Go']]],
 ['Weather · sky and light',[['weather','P116','Weather'],['light-today','P117','Today’s Light'],['skies','P118','November Skies']]],
 ['What you let go',[['bin','P119','Recently Deleted']]]];
SECTIONS.forEach(([t,l])=>l.forEach(([k,p,n])=>LABEL[k]=[p,n]));
const LATER={map:['Memory Atlas','P04','map'],'journal-calendar':['Calendar','P05','cal'],footprints:['Footprints','P53','pin'],fitness:['Fitness','P45','run'],voice:['Voice Recorder','P14','mic'],stars:['My Favorites','P10','heart'],todos:['To-Do List','P11','list'],checkin:['Daily Check-In','P12','check'],community:['Stroll Community','P26','chat'],album:['Light Gallery','P08','img'],event:['Old Town Walk','P25','map'],health:['Health Data','P38','pulse'],sources:['Data Sources','P47','phone'],export:['Export Notes','P86','share'],'pro-journal':['Pro Journal','P65','notes'],run:['Run Detail','P46','run'],storage:['Data & Storage','P85','db'],profile:['Profile','P78','user'],lang:['App Language','P81','globe'],region:['Country & Region','P82','pin'],about:['About Lumina','P89','star'],help:['Help & FAQ','P90','help'],feedback:['Feedback','P91','chat'],subscription:['Subscription','P87','star'],search:['Search Journals','P06','search']};
const BAR={life:[['assistant-home','Journal','notes'],['map','Atlas','map'],['journal-calendar','Calendar','cal'],['settings','Me','user']],pro:[['summary','Overview','pulse'],['footprints','Footprints','pin'],['community','Community','chat'],['settings','Settings','gear']]};
const hasBar=s=>isTab(s); // the tab bar belongs to the tabs; every other screen has a way back
// a screen whose top is one large field (.sky in light.css): the title and one big thing stand in it
const SK=(t,inner='',right='',cls='')=>`${backbar(right)}<section class="lit sky ${cls}"><h1>${t}</h1>${inner}</section>`;
const srcOf=k=>PH[k]?PH[k].src||`img/s/${k}.webp`:'';
const IMM=['agent','sanctuary','mood-check','breathe','let-go'];
const isTab=s=>BAR[S.mode].some(b=>b[0]===s);
const EXIF={ginkgo:['24 mm','ƒ/1.78','1/640 s','ISO 64'],night:['24 mm','ƒ/1.78','1/30 s','ISO 1250'],rain:['48 mm','ƒ/1.78','1/60 s','ISO 640'],coffee:['24 mm','ƒ/1.78','1/250 s','ISO 80']};
const exifOf=k=>EXIF[k]||['24 mm','ƒ/1.78',['1/120 s','1/200 s','1/500 s'][(k||'').length%3],['ISO 100','ISO 200','ISO 320'][(k||'').length%3]];

/* ================= screens ================= */
const V={};
const emblem=(s=30)=>`<svg viewBox="0 0 40 40" width="${s}" height="${s}" aria-hidden="true"><circle cx="20" cy="20" r="18.5" fill="none" stroke="currentColor" stroke-width="1"/>${Array.from({length:24},(_,i)=>`<path d="M20 ${i%2?7:4} V11" stroke="currentColor" stroke-width="1" transform="rotate(${i*15} 20 20)"/>`).join('')}<circle cx="20" cy="20" r="4" fill="var(--acc)"/></svg>`;

V['assistant-home']=()=>{
 const today=S.entries.find(e=>e.img),plain=!S.q&&S.cat==='All';
 const wk=weekOf(X.wk);
 const day=new Date(2026,10,15);
 return `<div class="mast"><div class="wm">Lumina<i>.</i></div>${wtMast()}<button class="icb" data-a="go:stars" aria-label="My Favorites">${ic('heart')}</button>
  <div class="when" data-nt>${dfmt({weekday:'long'}).format(day)}<br>${dfmt({month:'long'}).format(day)}</div><div class="sun" aria-hidden="true">${day.getDate()}</div></div>
 <label class="search">${ic('search')}<input id="q" type="search" placeholder="Search journals" value="${esc(S.q)}" data-in="q" aria-label="Search journals"></label>
 ${plain&&today?`<button class="cover" data-a="open:${today.id}">${im(today.img)}${airE(today,'cover')}${evLayer(today)}<div class="sh"></div><div class="bt"><h3>${esc(today.title)}</h3></div></button>`:''}
 <div class="tools">
  <button data-a="import">${ic('img')}Photo</button>
  <button data-a="importaudio">${ic('music')}Audio</button>
  <button data-a="go:voice">${ic('mic')}Record</button>
  <button data-a="go:media">${ic('lib')}Library</button>
 </div>
 ${plain?qCard():''}
 ${(()=>{const i=THREADS.findIndex((_,k)=>!kept(k)&&!X.thide.includes(k));return i<0?`<button class="tease" data-a="go:threads"><span class="ser">Your stories from November</span></button>`:tcard(i,'go:threads')})()}
 <div class="auto"><b class="sp">Write a journal after each photo</b>${tg(S.auto,'auto','Write a journal with AI after each photo')}</div>
 <div class="sec wkh"><button class="sp" style="text-align:start" data-a="go:week"><h2>${X.wk===0?'This week':X.wk===-1?'Last week':wk.lab}</h2></button>${stepper('wk',X.wk>WKMIN,X.wk<0,'week')}</div>
 <div class="strip" data-pull="${X.wk>WKMIN?'wk:-1':''}|${X.wk<0?'wk:1':''}" aria-label="Days, ${wk.lab}">${wk.days.map((dt,i)=>{const d=dkey(dt),l=wk.es.filter(x=>x.d===d),e=l.find(x=>x.img)||l[0];return `<button class="day ${S.day===d?'on':''}" data-a="${e?'open:'+e.id:'toast:A quiet day. Nothing was written'}" aria-label="${d}${e?', '+esc(e.title):', quiet day'}">${e&&e.img?pf(e.img):e?`<div class="empty wd ser">${esc(e.title)}</div>`:`<div class="empty qd"></div>`}<div class="n">${dt.getDate()}</div><div class="lbl">${DAYN[i]}</div></button>`}).join('')}</div>
 ${byId('e11')?`<div class="sec"><h2>One year ago</h2></div>
 <button class="memory" data-a="open:e11">${pf('tulips','','','l')}<div class="ser">The first tulips on Southgate Lane</div></button>`:''}
 <div class="sec"><h2>Look back</h2></div>
 <div class="lookb"><button data-a="go:issue"><span class="lbi">${im('ginkgo','','s')}<b class="ser">Lumina</b></span><b class="ser">November issue</b></button>${today?`<button data-a="pcnew:${today.id}"><span class="lbi pcmini"><span>${im(today.img,'','s')}</span></span><b class="ser">Send a postcard</b></button>`:''}<button data-a="go:sealed"><span class="lbi sealmini"><i>${ic('lock')}</i></span><b class="ser">Sealed notes</b></button></div>
 <div class="sec"><h2>Recent journals</h2><button class="lnk" data-a="go:album">Gallery</button></div>
 <div class="cats" role="tablist">${CATS.map(c=>`<button role="tab" aria-selected="${S.cat===c}" class="${S.cat===c?'on':''}" data-a="cat:${c}">${c}</button>`).join('')}</div>
 <div id="feed">${feed()}</div>
 <input type="file" id="file" accept="image/*" hidden>`;
};
function feed(){
 const q=S.q.trim().toLowerCase();
 let list=(q?allE():S.entries).filter(e=>(S.cat==='All'||e.cats.includes(S.cat))&&(!q||match(e,q)||(e.img?'photo':'text-only text only').includes(q)));
 if(!q&&S.cat==='All'){const first=S.entries.find(x=>x.img);list=list.filter(e=>e!==first)}
 if(!list.length) return `<div class="empty"><div class="ser" style="font-size:27px;color:var(--ink)">Nothing here yet</div></div>`;
 const cols=[[],[]],h=[0,0],H=[214,160,248,188];
 list.forEach((e,i)=>{const ih=e.img?H[i%4]:0;const est=e.img?ih+64:170;const c=h[0]<=h[1]?0:1;cols[c].push([e,ih]);h[c]+=est+26});
 return `<div class="mas">${cols.map(c=>`<div class="col">${c.map(([e,ih])=>e.img?`<button class="jc" data-a="open:${e.id}">${pf(e.img,`height:${ih}px`)}<h3>${esc(e.title)}</h3></button>`
  :`<button class="jc txt" data-a="open:${e.id}"><h3>${esc(e.title)}</h3><p style="-webkit-line-clamp:5">${esc(e.body)}</p></button>`).join('')}</div>`).join('')}</div>`;
}
const qmenu=()=>!qm?'':`<div class="qmv" data-a="qm"></div><div class="qb" role="menu" aria-label="Quick menu">${[['write','Write','pen'],['go:sanctuary','Sanctuary','moon'],['go:checkin','Check-in','check'],['go:todos','To-do','list'],['go:stars','Favorites','heart'],['go:community','Community','chat']].map(([s,l,i],k)=>`<button role="menuitem" style="--i:${k}" data-a="${s}"><span class="c">${ic(i)}</span><b>${l}</b></button>`).join('')}</div>`;

const zoomScale=()=>S.zoom===0.5?0.84:S.zoom===2?1.55:1.08;
V['photo-note']=()=>{
 const e=entry(S.cur);
 const draft=e.src==='ai'&&!e.edited&&!!e.body,cl=e.img?'glass':'';
 const same=S.entries.filter(x=>x.id!==e.id&&x.img&&(x.loc.split(' · ')[0]===e.loc.split(' · ')[0]||x.cats.some(c=>e.cats.includes(c)))).slice(0,6);
 const actions=`<button class="icb ${cl} ${e.fav?'favd':''}" data-a="fav" aria-pressed="${e.fav}" aria-label="${e.fav?'Favorited':'Favorite'}">${e.fav?fic('heart'):ic('heart')}</button><button class="icb ${cl}" data-a="edit" aria-label="Edit">${ic('pen')}</button>${e.img?`<button class="icb glass" data-a="sendpic:${e.id}" aria-label="Send this photo to someone">${ic('send')}</button>`:''}`;
 const when=`${e.d}, ${e.t}`;
 return `${e.img?`<div class="hbar"><button class="icb glass" data-a="back" aria-label="Back">${ic('left')}</button><span class="sp"><span class="mx-ttl" aria-hidden="true">${esc(e.title)}</span></span>${actions}</div><div class="hero" data-flip="1">${im(e.img)}${airE(e,'hero')}${evLayer(e)}<div class="sh"></div>
  <div class="bt"><h2 data-nt>${esc(editing?edOf(e).t:e.title)}</h2><div class="one">${when}</div>${CLIPT(e)}</div></div>`
 :`${backbar(actions)}${editing?'':`<div class="ttl2">${esc(e.title)}</div>`}<div class="one sub">${when}</div>`}
 ${editing?edForm(e):e.body?`<p class="read cap ${draft?'gs':''}">${esc(e.body)}</p>${draft?draftNote():''}`:`<button class="read ser wr1" data-a="edit">What do you want to keep?</button>`}
 ${e.voice&&!editing?`<div class="lit vplay">${plRow('e:'+e.id)}</div>`:''}
 ${(e.tags||[]).length&&!editing?`<div class="tagl" data-nt>${e.tags.map(t=>`<span>#${esc(t)}</span>`).join('')}</div>`:''}
 <div class="sec"><h2>${esc(e.loc.split(' · ')[0])}</h2></div>
 ${miniMap(e)}
 ${wtLine(e)}
 ${threadsFor(e.id).length?`<div class="sec"><h2>Part of a thread</h2></div><div class="tlist">${threadsFor(e.id).map(i=>tcard(i)).join('')}</div>`:''}
 ${same.length?`<div class="sec"><h2>From the same light</h2></div><div class="rel">${same.map(x=>`<button data-a="open:${x.id}">${pf(x.img)}<b>${esc(x.title)}</b></button>`).join('')}</div>`:''}
 ${e.img?`<button class="btn line" style="margin-top:34px" data-a="pcnew:${e.id}">${ic('send')}Send as a postcard</button>`:'<div style="height:24px"></div>'}
 <button class="btn acc" style="margin-top:10px" data-a="go:${S.mode==='pro'?'camera-pro':'camera-life'}">${ic('cam')}Take another photo</button>`;
};

const vtxt={failed:'The recording is safe. It just has no transcript yet.',retrying:'Transcribing',done:'“Streetlights just came on. The whole river is full of little lights. I’m taking the long way.”',skipped:''};
V['capture-hub']=()=>`${backbar()}
 <h1 class="ttl2">Evening by the river</h1>
 <div class="steps" role="img" aria-label="Step 1 of 3"><i class="on"></i><i></i><i></i></div>
 <div class="asset"><div class="ahd">Photographs<span class="sp"></span><button class="lnk" data-a="gal:cap">Add</button></div>
  <div class="ph3">${X.capPics.map((k,i)=>`<button data-a="gal:cap${i}" aria-label="Choose photo">${im(k,'','s')}</button>`).join('')}</div></div>
 <div class="asset"><div class="ahd">Note</div><div class="ser" style="font-size:22px;line-height:1.4">Rain stopped right as I left. Took the river path instead of the bus.</div></div>
 <div class="asset ${S.voice==='failed'?'need':''}"><div class="ahd">Voice memo<span class="sp"></span><span class="sub">${plTime('memo')}</span></div>
  <div class="row">${plBtn('memo')}${plWave('memo')}</div>
  ${vtxt[S.voice]?`<div class="${S.voice==='done'?'ser':'sub'}" style="${S.voice==='done'?'font-size:19px;line-height:1.4':''}">${S.voice==='retrying'?`<span class="row">${ic('refresh','class="i spin" style="width:18px;height:18px"')}${vtxt.retrying}</span>`:vtxt[S.voice]}</div>`:''}
  ${S.voice==='failed'?`<div class="acts"><button class="btn sm" data-a="voice:retry">Retry</button><button class="btn sm line" data-a="voice:skip">Skip</button><span class="sp"></span><button class="lnk" data-a="go:audio">Inspect audio</button></div>`:''}
  ${S.voice==='skipped'?`<div class="acts"><button class="lnk" data-a="voice:undo">Transcribe after all</button></div>`:''}</div>
 <div class="asset"><div class="ahd">Video<span class="sp"></span><span class="st ${S.video<100?'busy':''}" id="vst">${S.video<100?'Processing '+S.video+'%':'Ready'}</span></div><div class="prog"><i id="vbar" style="width:${S.video}%"></i></div></div>
 <div class="asset"><div class="ahd">Willow River Promenade<span class="sp"></span>${tMap('prom')}</div></div>
 <div class="row" style="margin-top:26px"><button class="btn line" data-a="draftleave">Save draft</button><button class="btn acc" data-a="go:organize">Done &amp; organize</button></div>`;

function wxRow(){const w=S.weather;
 if(w.state==='removed')return '';
 return `<div class="lg"><span class="k">Weather</span><span class="v"><span class="num" style="margin-inline-end:12px">${deg(wtTemp(14,18.17))}°</span>${w.state==='user'?`<span class="ser">${esc(w.text)}</span>`:`<span class="gs">${esc(w.text)}</span>`}</span></div>`}
V['organize']=()=>`${backbar()}
 <h1 class="ttl2">Organize this entry</h1>
 <div class="steps" role="img" aria-label="Step 2 of 3"><i class="on"></i><i class="on"></i><i></i></div>
 <div class="ledger" style="margin-top:22px">
  <div class="lg"><span class="k">Time</span><span class="v num">Sat Nov 14, 18:10</span></div>
  <div class="lg"><span class="k">Place</span><span class="v">Willow River Promenade</span></div>
  ${wxRow()}
  ${S.voice==='done'||S.voice==='skipped'?'':`<div class="lg"><span class="k">Voice</span><span class="v row">Not transcribed<span class="sp"></span><button class="lnk" data-a="back" style="min-height:0">Retry</button></span></div>`}
 </div>
 <div class="sec"><h2>Suggested link</h2></div>
 <div class="lnkcard ${S.link==='confirmed'?'ok':S.link==='dismissed'?'no':''}">
  ${S.link==='pending'?`<button class="row" style="width:100%;text-align:start;gap:16px" data-a="go:event">${pf('oldtown','width:84px;height:84px;flex:none')}<span class="sp"><span class="ser" style="font-size:25px;line-height:1.1;display:block">Old Town Walk</span><span class="one" style="display:block;margin-top:7px">2 of your photos were taken along it.</span></span></button>
  <div class="row" style="margin-top:18px"><button class="btn line" data-a="link:dismissed">Not now</button><button class="btn" data-a="link:confirmed">Link</button></div>`
  :`<div class="row">${S.link==='confirmed'?ic('link'):''}<b class="sp">${S.link==='confirmed'?'Linked to Old Town Walk':'Not linked'}</b><button class="lnk" style="color:inherit" data-a="link:pending">Undo</button></div>`}
 </div>
 ${X.formalBody!==null?`<div class="sec"><h2>The words</h2></div>
 <div class="read" style="margin-top:4px">${esc(X.formalBody)}</div><button class="lnk" style="margin-top:10px" data-a="freshdraft">Use Lumina’s draft instead</button>`:`<div class="sec"><h2>The words</h2><div class="seg" style="width:184px">${['assisted','auto'].map(m=>`<button class="${S.draftMode===m?'on':''}" data-a="dm:${m}">${m==='assisted'?'Assisted':'Auto'}</button>`).join('')}</div></div>
 <div class="read" style="margin-top:4px">${esc(FORMAL[S.draftMode][0])}<span class="gs">${esc(FORMAL[S.draftMode][1])}</span></div>`}
 <button class="btn" style="margin-top:26px" data-a="saveentry">Save as entry</button>
 <div class="row" style="justify-content:center;gap:28px;margin-top:8px"><button class="lnk" style="color:var(--sub)" data-a="capkeep">Save assets only</button><button class="lnk" style="color:var(--sub)" data-a="go:entry-detail">Preview first</button></div>`;

V['entry-detail']=()=>{const w=S.weather,mine=X.formalBody!==null,[a,b]=FORMAL[S.draftMode];
 return `${backbar(editing?'':`<button class="lnk" data-a="edit">Edit</button>`)}
 <h1 class="ttl2">The Long Way Home</h1>
 <div class="one" style="margin:14px 0 24px">Nov 14, 18:10</div>
 ${X.linked.photos?`<div class="collage">${X.capPics.slice(0,3).map(k=>pf(k)).join('')}</div>`:''}
 ${editing?editBox(formalBody()):`<p class="read cap">${mine?esc(formalBody())||'<span class="sub">No words yet.</span>':`${esc(a)}<span class="gs">${esc(b)}</span>`}</p>${mine?'':draftNote()}`}
 <div class="sec"><h2>${w.state==='user'?'Weather, in your words':'Lumina’s guess'}</h2></div>
 ${w.state==='removed'?`<div class="row"><span class="sp sub">Removed</span><button class="lnk" data-a="winf:restore">Undo</button></div>`
 :`<div style="margin-bottom:12px">${wtHours(14,[15,16,17,18,19])}</div><div class="infer ${w.state==='user'?'u':''}"><div class="infw">${w.state==='user'?`<span class="ser">${esc(w.text)}</span>`:`<span class="gs">${esc(w.text)}</span>`}</div>
  <div class="acts" style="margin-top:16px">${w.state==='user'?`<button class="btn sm line" data-a="go:correction">Edit</button><button class="lnk" style="color:inherit" data-a="winf:revert">Use Lumina’s guess again</button>`:`<button class="btn sm" data-a="go:correction">Correct</button><button class="btn sm line" data-a="winf:remove">Remove</button>`}</div></div>`}
 <div class="sec"><h2>Sources</h2><button class="lnk" data-a="go:sources">Manage links</button></div>
 <div class="list tobl">
  ${[X.linked.photos&&[tPrint(['night','rain','river']),'Photographs'],X.linked.voice&&[tSound(9,2),'Voice memo'],[tClip('river'),'Video'],X.linked.text&&[tNote('Rain stopped right as I left.'),'Note'],X.linked.loc&&[tMap('prom'),'Willow River Promenade']].filter(Boolean).map(([i,t])=>`<div class="li">${i}<div class="sp"><div class="t">${t}</div></div></div>`).join('')}
 </div>
 <div class="row" style="margin-top:26px">${ic(S.synced?'cloud':'phone')}<b class="sp" style="font-weight:500">${S.synced?'Synced (demo)':'Saved on this phone'}</b>${S.synced?'':`<button class="btn sm line" data-a="sync">Sync now</button>`}</div>
 <div class="row" style="margin-top:22px"><button class="btn line" data-a="go:capture-hub">Add assets</button><button class="btn" data-a="share:entry">Share copy</button></div>
 ${X.conflict?'':`<div class="list" style="margin-top:16px">${li('layers','Two versions of this entry','','','go:sync-conflict')}</div>`}
`};
// P16 and P18 are one entry, e2 in the journal. make: also when it is not there any more
function fmlKeep(make=true){let e=byId('e2');const p=X.capPics[0];if(!e){if(!make)return;e=binBack('e2')||newE({...structuredClone(E0[2]),img:p||null})}
 if(make||X.formalBody!==null)inStep(e,()=>{if(make&&p&&p!==XDEF().capPics[0])e.img=p;e.body=formalBody();e.src=X.formalBody!==null?'user':'ai';e.edited=X.formalBody!==null});
 const w=S.weather;e.wxw=w.state==='user'?w.text:undefined;if(w.state==='removed')e.wx='—';else if(!wtOf(e))e.wx=wtStamp(14,18.17);S.cur=e.id}

V['correction']=()=>`${backbar('','Cancel')}<h1 class="ttl2">Correct entry</h1>
 <div style="margin-top:26px">${wtHours(14,[15,16,17,18,19])}</div>
 <div class="field" style="margin-top:14px"><input id="wx" aria-label="Weather &amp; environment" value="${esc(S.weather.state==='removed'?'':S.weather.text)}" autocomplete="off"></div>
 <div class="list" style="margin:10px 0 24px">${['Rain just stopped','Light drizzle','Clear after rain','Misty, wet pavement'].map(s=>`<button class="li" data-a="fill:${s}"><span class="sp ser" style="font-size:21px">${s}</span></button>`).join('')}</div>
 <button class="btn acc" data-a="correct">Confirm change</button>`;

/* ---------- Pro ---------- */
const D7=['11/09','11/10','11/11','11/12','11/13','11/14','11/15'];
function series(metric=S.metric,n=S.period){
 const base={steps:[6120,7480,5890,4680,9090,6885,8420],walk:[4.1,5.2,3.7,3.2,6.4,3.4,9.8],cap:[3,5,2,4,1,6,2],hr:TR[1].v,sleep:[7.1,6.8,7.6,6.3,7.2,8.1,7.4]}[metric];
 let v=n===7?base.slice():Array.from({length:30},(_,i)=>{const b=base[i%7],f=(0.84+((i*37)%30)/100);return metric==='steps'?Math.round(b*f):metric==='cap'?Math.max(0,Math.round(b*(0.6+((i*13)%9)/10))):+(b*(metric==='hr'?(0.97+((i*7)%7)/100):f)).toFixed(1)});
 if(n===30)v.splice(23,7,...base);
 if(metric==='cap')v[v.length-1]+=S.shots;
 const labels=n===7?D7:Array.from({length:30},(_,i)=>{const d=new Date(2026,9,17+i);return String(d.getMonth()+1).padStart(2,'0')+'/'+String(d.getDate()).padStart(2,'0')});
 return {v,labels};
}
const fmt=x=>S.metric==='walk'?x.toFixed(1):Math.round(x).toLocaleString('en-US');
const unit=()=>({steps:'steps',walk:'km',cap:'captures'})[S.metric];
// a line that passes through every reading and never overshoots one (monotone cubic)
const curve=p=>{const n=p.length,f=x=>+x.toFixed(1);if(n<3)return 'M'+p.map(q=>q.map(f).join()).join('L');
 const s=[],m=[];for(let i=0;i<n-1;i++)s[i]=(p[i+1][1]-p[i][1])/(p[i+1][0]-p[i][0]);m[0]=s[0];m[n-1]=s[n-2];for(let i=1;i<n-1;i++)m[i]=s[i-1]*s[i]<=0?0:2*s[i-1]*s[i]/(s[i-1]+s[i]);
 return `M${f(p[0][0])},${f(p[0][1])}`+p.slice(1).map((q,i)=>{const a=p[i],h=(q[0]-a[0])/3;return `C${f(a[0]+h)},${f(a[1]+m[i]*h)} ${f(q[0]-h)},${f(q[1]-m[i+1]*h)} ${f(q[0])},${f(q[1])}`}).join('')};
// the first round number at or above the tallest reading
const niceTop=x=>{const p=10**Math.floor(Math.log10(x||1));return [1,1.2,1.6,2,3,4,5,6,8,10].find(k=>k*p>=x)*p};
const spark=(v,color='var(--ink)')=>{const mx=Math.max(...v),mn=Math.min(...v),w=150,h=44,p=v.map((x,i)=>[4+i/(v.length-1)*(w-8),h-6-(x-mn)/((mx-mn)||1)*(h-14)]),d=curve(p),e=p[p.length-1];return `<svg class="spk" viewBox="0 0 ${w} ${h}" aria-hidden="true"><path class="ar" d="${d}L${e[0]},${h}L4,${h}Z" fill="${color}"/><path class="ln" d="${d}" stroke="${color}"/><circle cx="${e[0]}" cy="${e[1].toFixed(1)}" r="3.4" fill="${color}"/></svg>`};
V['summary']=()=>{
 const {v,labels}=series();const sel=Math.min(S.sel,v.length-1);
 const avg=v.reduce((a,b)=>a+b,0)/v.length,top=niceTop(Math.max(...v)),pc=pcount();
 const W=354,G=34,Hh=196,T0=36,bw=(W-G)/v.length,bar=Math.min(bw*.66,26),y=x=>+(Hh-x/top*(Hh-T0)).toFixed(1),cx=i=>+(i*bw+bw/2).toFixed(1);
 const tk=x=>x>=1000?x/1000+'k':x,say=fmt(v[sel]),hw=say.length*5.6,sx=Math.max(hw,Math.min(W-G-hw,cx(sel)));
 const tile=(c,act,i,t,val,un,d)=>`<button class="lit" data-a="${act}"><span class="tlb">${ic(i)}${t}</span><span class="vv">${val}${un?`<small>${un}</small>`:''}</span>${spark(d,c)}</button>`;
 return `<section class="lit sky top"><div class="row"><h1 class="sp">Overview</h1>${wtMast()}<button class="icb" data-a="go:pro-journal" aria-label="All notes">${ic('notes')}</button></div>
 <div class="seg" style="margin-top:22px">${[['steps','Steps'],['walk','Walk & run'],['cap','Captures']].map(([k,l])=>`<button class="${S.metric===k?'on':''}" data-a="metric:${k}">${l}</button>`).join('')}</div>
 <div class="row fcap"><span class="sp">Daily average</span><div class="seg mini">${[7,30].map(p=>`<button class="${S.period===p?'on':''}" data-a="period:${p}" aria-label="${p} days">${p}d</button>`).join('')}</div></div>
 <div class="fig" style="--fs:150px">${fmt(avg)}${S.metric==='walk'?`<small>km</small>`:''}</div>
 <svg class="chart scrub" tabindex="0" id="chart" viewBox="0 0 ${W} ${Hh+26}" width="100%" style="margin-top:20px" role="img" aria-label="${unit()} per day. Use left and right arrow keys to step through days.">
  ${[top,top/2].map(x=>`<line x1="0" x2="${W-G}" y1="${y(x)}" y2="${y(x)}" stroke="var(--line)"/><text x="${W}" y="${y(x)+4}" text-anchor="end">${tk(x)}</text>`).join('')}
  ${v.map((x,i)=>{const h=Math.max(bar/2,Hh-y(x));return `<rect x="${(cx(i)-bar/2).toFixed(1)}" y="${(Hh-h).toFixed(1)}" width="${bar.toFixed(1)}" height="${h.toFixed(1)}" rx="${Math.min(bar/2,9).toFixed(1)}" fill="${i===sel?'var(--acc)':'var(--ink)'}" opacity="${i===sel?1:.16}" class="cbar" style="--i:${i}"/>`}).join('')}
  <line x1="0" x2="${W-G}" y1="${y(avg)}" y2="${y(avg)}" stroke="var(--acc)" stroke-dasharray="1 5" stroke-linecap="round" stroke-width="2"/>
  <text class="say num" x="${sx.toFixed(1)}" y="${Math.max(20,y(v[sel])-9)}" text-anchor="middle">${say}</text>
  ${(v.length===7?labels.map((l,i)=>i):[1,8,15,22,28]).map(i=>`<text class="${i===sel?'on':''}" x="${cx(i)}" y="${Hh+19}" text-anchor="middle">${v.length===7?DAYN[i]:labels[i]}</text>`).join('')}
  ${v.map((x,i)=>`<rect data-a="sel:${i}" x="${(i*bw).toFixed(1)}" y="0" width="${bw.toFixed(1)}" height="${Hh+26}" fill="transparent" style="cursor:pointer"/>`).join('')}
 </svg></section>
 <div class="bento"><div>${tile('#C33662','go:trend-1','pulse','Resting heart rate',58,'bpm',series('hr',7).v)}${tile('var(--ink)','metric:walk','route','Distance','35.8','km',series('walk',7).v)}</div><div>${tile('#2776C6','go:trend-2','bed','Sleep','7:24','',series('sleep',7).v)}${tile('var(--acc)','metric:cap','cam','Captures',23+S.shots,'',series('cap',7).v)}</div></div>
 <div class="sec"><h2>Today’s activity</h2><button class="lnk" data-a="go:fitness">Fitness</button></div>
 ${fitRings()}
 <div class="sec"><h2>Latest workout</h2><button class="lnk" data-a="go:sessions">All workouts</button></div>
 ${fitLatest()}
 ${fitLoad()}
 <div class="list" style="margin-top:26px">${li('sun','Light index','','','go:light-index')}${li('book','Reports','','','go:week')}${li('watch','Sources &amp; fitness apps','','','go:devices')}${li('shield','Data &amp; privacy','',pc<4?pc+'/4':'','go:report')}</div>`;
};

V['writing-model']=()=>`${S.stack.length>1?backbar():'<div style="height:8px"></div>'}<h1 class="ttl2">Writing &amp; models</h1>
 <div class="tone" style="margin-top:24px">${Object.keys(TONES).map(t=>`<button class="${S.tone===t?'on':''}" data-a="tone:${t}">${t}</button>`).join('')}</div>
 <div class="glabel">Journal length</div>${seg2([['Short','Short'],['Medium','Medium'],['Detailed','Detailed']],X.len,'len')}
 <button class="preview gs" style="margin-top:22px;display:block;width:100%;text-align:start" data-a="go:draft">${esc(toneText())}</button>
 <div class="row" style="margin-top:20px"><button class="btn sm" data-a="savedraft">Save draft</button><button class="btn sm line" data-a="go:draft">Open the draft</button></div>
 <div class="sec"><h2>Models &amp; inference</h2></div>
 <div class="list">
  <button class="li" data-a="go:models">${gly(S.gen==='gemma'?'core':'cloud')}<div class="sp"><div class="t">${S.gen==='gemma'?'On device':'Cloud'}</div></div><span class="chev">${ic('right')}</span></button>
  <button class="li" data-a="go:models">${gly('voice')}<div class="sp"><div class="t">Voice transcription</div></div><span class="v">${S.whisper?'On':'Off'}</span><span class="chev">${ic('right')}</span></button>
  <div class="li">${gly('local')}<div class="sp"><div class="t">Process photos &amp; audio on device only</div></div>${tg(S.priv.local,'priv:local','Process on device only')}</div>
  <div class="li">${gly('redact')}<div class="sp"><div class="t">Strip coordinates before cloud</div></div>${tg(S.priv.cloudstrip,'priv:cloudstrip','Strip coordinates before cloud')}</div>
 </div>
 ${S.hist.length?`<div class="sec"><h2>Generation history</h2><button class="lnk" data-a="clearhist">Clear</button></div>
 <div class="list">${S.hist.map(([n,t,d],i)=>`<div class="li"><div class="sp"><div class="t">${esc(n)}</div><div class="d">${esc(t)}</div></div><button class="lnk" data-a="restorestyle:${i}">Restore</button></div>`).join('')}</div>`:''}`;

V['models']=()=>`${backbar()}<h1 class="ttl2">Models &amp; inference</h1>
 <div class="list" role="radiogroup" aria-label="Note generation" style="margin-top:22px">
  ${[['gemma','On device','core'],['gemini','Cloud','cloud']].map(([k,t,i])=>`<button class="li" role="radio" aria-checked="${S.gen===k}" data-a="gen:${k}">${gly(i)}<div class="sp"><div class="t">${t}</div></div><span class="radio ${S.gen===k?'on':''}"></span></button>`).join('')}
 </div>
 ${S.gen==='gemini'?`<div class="warnb" style="margin:10px 0">${ic('cloud')}<span>Cloud is a demo. Nothing leaves this phone.</span></div>`:''}
 <div class="list" style="margin-top:14px">
  <div class="li">${gly('voice')}<div class="sp"><div class="t">Voice transcription</div></div>${tg(S.whisper,'whisper','Whisper on-device transcription')}</div>
  <button class="li" data-a="go:privacy">${gly('redact')}<div class="sp"><div class="t">Processing &amp; redaction</div></div><span class="chev">${ic('right')}</span></button>
 </div>`;

V['report']=()=>{const logs=S.who!=='Alex Rivera'?[]:[['09:41','Wrote a description for 1 photo','img'],['08:32','Tagged a journal place','pin'],['Sat','Transcribed a 0:42 voice memo','mic'],['Sat','Linked a run to an evening note','run'],['Thu','Organized 3 photos into an entry','img']];
 return `${backbar()}<h1 class="ttl2">Data &amp; privacy</h1>
 <div class="list" style="margin-top:20px">
  <button class="li" data-a="go:privacy"><span class="ico">${ic('shield')}</span><div class="sp"><div class="t">Privacy protection</div></div><span class="chev">${ic('right')}</span></button>
  ${li('lock','Private vault','','','go:vault')}
  ${li('eye','What the Agent can read','','','go:agent-bounds')}
  ${li('phone','Device sources','','','go:devices')}
  ${li('db','Storage &amp; backup','','','go:storage')}
  ${li('share','Export notes','','','go:export')}
 </div>
 ${logs.length?`<div class="sec"><h2>Recent access (example)</h2></div>
 <div class="list">${logs.map(([t,w,i])=>`<div class="li"><span class="ico">${ic(i)}</span><div class="sp"><div class="t">${w}</div></div><span class="v">${t}</span></div>`).join('')}</div>`:''}`};

V['privacy']=()=>{const pc=pcount();
 return `${SK('Privacy dashboard',`<div class="fig" style="--fs:210px;margin-top:20px">${pc}<small>of 4 active</small></div>
 <div class="row pbars" role="img" aria-label="${pc} of 4 protections active">${['home','exif','local','cloudstrip'].map(k=>`<i class="${S.priv[k]?'on':''}"></i>`).join('')}</div>`)}
 <div class="list" style="margin-top:18px">${[['home','Hide 300 m around home','map'],['exif','Strip photo EXIF when sharing','img'],['local','Process photos and audio on device','phone'],['cloudstrip','Strip coordinates before cloud','pin'],['e2e','Encrypt the cloud copy (demo)','key']].map(([k,t,i])=>`<div class="li"><span class="ico">${ic(i)}</span><div class="sp"><div class="t">${t}</div></div>${tg(S.priv[k],'priv:'+k,t)}</div>`).join('')}
 ${li('lock','Private vault','','','go:vault')}${li('shield','Agent boundaries','','','go:agent-bounds')}</div>`};

V['settings']=()=>{const pro=S.mode==='pro';
 const grp=(t,rows)=>`<div class="glabel">${t}</div><div class="list">${rows.map(([i,tt,d,to])=>`<button class="li" data-a="go:${to}"><span class="ico">${ic(i)}</span><div class="sp"><div class="t">${tt}</div></div>${d?`<span class="v">${d}</span>`:''}<span class="chev">${ic('right')}</span></button>`).join('')}</div>`;
 return `<button class="lit sky top prof" data-a="go:profile" aria-label="Profile">${portraitOf(X.nick,104)}<span class="ser" data-nt>${esc(X.nick)}</span></button>
 <div class="modecards" role="radiogroup" aria-label="Mode">${[['life','Lifestyle'],['pro','Pro']].map(([k,t])=>`<button role="radio" aria-checked="${S.mode===k}" class="${S.mode===k?'on':''}" data-a="mode:${k}"><div class="pv2">${k==='life'?im('ginkgo'):`<svg viewBox="0 0 160 74" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%;background:var(--card)"><g fill="var(--ink)" opacity=".2">${[30,44,26,50,38,56,42].map((h,i)=>`<rect x="${14+i*20}" y="${64-h}" width="10" height="${h}" rx="5"/>`).join('')}</g><rect x="134" y="8" width="10" height="56" rx="5" fill="var(--acc)"/></svg>`}</div><div class="tx"><b>${t}</b></div></button>`).join('')}</div>
 ${grp('Personalization',[['sun','Appearance',{light:'Light',dark:'Dark',system:'System'}[S.scheme],'appearance'],['globe','App language',LANGS.find(l=>l[0]===LG())[1],'lang'],['pin','Country &amp; region',cName(X.region),'region'],['cloudsun','Weather',`${deg(wtTemp(15,WTNOW.h))}°`,'weather']])}
 ${grp('Writing',[['pen','Writing tone',S.tone,'tone'],['layers','Writing &amp; models','','writing-model'],['chip','Models &amp; inference',S.gen==='gemma'?'On device':'Cloud','models'],['text','Three Voices','','marks']])}
 ${grp(pro?'Atlas &amp; data':'Data',pro?[['shield','Data &amp; privacy','','report'],['lock','Private vault','','vault'],['phone','Device sources','','devices'],['db','Data &amp; storage','','storage'],['star','Lumina Atlas Pro','','subscription']]:[['shield','Data &amp; privacy','','report'],['lock','Private vault','','vault'],['db','Data &amp; storage','','storage'],['moon','Sanctuary &amp; mood diary','','sanctuary'],['check','Daily check-in','','checkin'],['chat','Community &amp; saved','','community'],['notes','Note assistant','','assistant-tools'],['star','Lumina Atlas Pro','','subscription']])}
 ${grp('Support',[['help','Help &amp; FAQ','','help'],['chat','Send feedback','','feedback'],['share','Share Lumina','','invite'],['leaf','About Lumina',BUILD.v,'about'],...BUILD.debug?[['grid','All screens','','all-screens']]:[]])}
 <button class="signout" data-a="signout">Sign out</button>`};

V['appearance']=()=>`${backbar()}<h1 class="ttl2">Appearance</h1>
 <div class="lit" style="height:250px;margin-top:24px;padding:22px 24px;display:flex;align-items:flex-end;justify-content:space-between;gap:10px"><span class="ser" style="font-size:44px;line-height:.92">Autumn Moves Slowly</span><span class="fig" style="--fs:190px;margin:0 0 -30px;color:var(--acc)" aria-hidden="true">15</span></div>
 <div class="seg" style="margin-top:26px">${[['light','Light','sun'],['dark','Dark','moon'],['system','System','phone']].map(([k,l,i])=>`<button class="${S.scheme===k?'on':''}" style="min-height:46px;display:flex;align-items:center;justify-content:center;gap:7px" data-a="scheme:${k}">${ic(i,'style="width:18px;height:18px"')}${l}</button>`).join('')}</div>
 <div class="glabel">Accent</div>
 <div class="sw">${ACC.map((a,i)=>`<button class="${S.acc===i?'on':''}" data-a="acc:${i}" aria-pressed="${S.acc===i}"><span class="dot"><i style="background:${a[1]}">${S.acc===i?ic('check','style="width:28px;height:28px;stroke-width:2"'):''}</i></span>${a[0]}</button>`).join('')}</div>
 <div class="glabel">Motion</div>${seg2([['full','Full'],['reduced','Reduced']],RM()?'reduced':'full','motion')}
 <button class="btn line" style="margin-top:26px" data-a="resettheme">Reset to default</button>`;

/*SCREENS*/
const later=s=>{const [t,p,i]=LATER[s]||['Coming soon','P—','clock'];return `${isTab(s)?`<h1 style="margin-top:8px">${t}</h1>`:backbar()+`<h1 style="margin-top:8px">${t}</h1>`}
 <div class="slot"><div><div style="width:76px;height:76px;border-radius:24px;box-shadow:inset 0 0 0 1px var(--line);display:grid;place-items:center;margin:0 auto 16px">${ic(i,'style="width:30px;height:30px"')}</div>
 <p class="sm" style="max-width:250px;margin:8px auto 18px">Coming soon</p>
 ${s==='stars'?`<div class="list" style="text-align:left;margin-bottom:16px">${S.entries.filter(e=>e.fav).map(e=>`<button class="li" data-a="open:${e.id}">${e.img?pf(e.img,'width:44px;height:44px;flex:none'):''}<div class="sp"><div class="t ser" style="font-size:18px">${esc(e.title)}</div><div class="d">${e.d}</div></div></button>`).join('')||'<div class="li sm sub">No favorited journals yet</div>'}</div>`:''}
 <button class="btn sm" data-a="${isTab(s)?'tab:'+root():'back'}" style="margin:auto">${isTab(s)?'Go to '+(S.mode==='pro'?'Overview':'Journal'):'Go back'}</button></div></div>`};

/* ================= render ================= */
let lastScreen=null,dir='fade',navX=null,keepTop=false;
const SCROLLS=new Map(); // where each screen was left, so going back returns there
function applyTheme(){const dark=S.scheme==='dark'||(S.scheme==='system'&&sysDark());const a=ACC[S.acc];
 ph.classList.toggle('dark',dark);ph.style.setProperty('--acc',a[1]);ph.style.setProperty('--acci',dark?a[3]:a[2]);document.documentElement.style.setProperty('--acc',a[1])}
function render(nav){
 const typed=nav?null:typedIn();
 applyTheme();applyLang();if(!editing)editText=editX=null;const hadSheet=!nav&&!!ph.querySelector(':scope>.scrim:not(.fx-ghost)'); // what is being typed survives a redraw, and goes when editing ends
 const s=S.signedIn?cur():'signin';
 const old=ph.querySelector('.scr:not(.leave)');const cut=dir==='cut',oldTop=old?old.scrollTop:0;if(nav&&old)SCROLLS.set(lastScreen,oldTop);
 const st=!nav&&old&&lastScreen===s?oldTop:nav&&(cut||keepTop)&&lastScreen!==s?SCROLLS.get(s)||0:0;keepTop=false;
 const anim=nav&&!cut&&old&&lastScreen!==null&&lastScreen!==s&&!RM(),zoom=anim?mxZoom(old,s):null,bloom=anim&&!zoom?mxBloom(old,s):'',d=zoom?zoom.d:bloom||(anim?(s==='album'&&dir==='push'?'fade':dir):'fade'); // the gallery fills the width, so it opens in place
 // a screen you return to by swipe or by photo is shown as you left it, without its entrance
 const fresh=nav&&!cut&&d!=='unzoom'&&d!=='unbloom';
 const prevKids=(!nav&&old&&lastScreen===s&&!RM())?[...ph.children].filter(n=>n!==fxLayer&&!n.matches('.fx-ghost,.mxfly,.leave')):null;
 const said=!nav&&!prevKids&&ph.querySelector(':scope>.toast.on'); // without animations nothing else carries a message over
 const snap=prevKids?mxMeasure(old):null,strips=prevKids?mxStrips(old):null;
 const wasNav=ph.querySelector(':scope>.nav:not(.fx-ghost)'),wasFab=ph.querySelector(':scope>.fab:not(.fx-ghost)'),arrive=nav&&!RM();
 const cam=s==='camera-life'||s==='camera-pro';if(nav&&cam&&lastScreen!==s)lensNo=false; // each visit may ask again
 const heroTop=s==='weather'||s==='photo-note'&&entry(S.cur).img,imm=IMM.includes(s),dusk=imm&&s!=='agent';qLeave(s);wtLeave(s,nav);
 const body=(V[s]||(()=>later(s)))();if(s==='issue'&&nav)issP=0;
 const bar=S.signedIn&&hasBar(s)?`<nav class="nav ${arrive&&!wasNav?'mx-in':''}" aria-label="${S.mode==='pro'?'Pro':'Lifestyle'} tabs"><i class="ind"></i>${BAR[S.mode].slice(0,2).map(b=>tabBtn(b,s)).join('')}${S.mode==='pro'?`<button class="agb" data-a="go:agent" aria-label="Lumen, your personal agent${agNew()?', has something to show you':''}">${orb(56)}</button>`:`<button class="shut" data-a="go:camera-life" aria-label="Open camera">${LENS_BTN}</button>`}${BAR[S.mode].slice(2).map(b=>tabBtn(b,s)).join('')}</nav>`:'';
 if(!/^vault/.test(s))vLock(); // leaving the vault locks it
 ph.innerHTML=`<div class="sb ${cam||heroTop||dusk?'w':imm?'t':s==='world'?'wb':''}" id="sb"></div>
 <div class="scr s-${s} ${cam?'full':''} ${imm?'imm':''} ${heroTop?'top0':''} ${bar?'hasbar':''} ${fresh?'enter':''} ${fresh&&(!anim||d==='fade')?'in-fade':''} ${anim&&d!=='fade'?'in-'+d:''}" id="scr">${body}</div>
 ${s==='assistant-home'?`${qmenu()}<button class="fab ${arrive&&!wasFab?'mx-in':''}" data-a="qm" aria-expanded="${qm}" aria-label="${qm?'Close quick menu':'Open quick menu'}" style="${qm?'transform:rotate(45deg)':''}">${ic('plus')}</button>`:''}
 ${bar}
 ${sheet?sheetHtml(hadSheet):''}
 ${flash?'<div class="flash"></div>':''}
 <div class="toast" role="status" aria-live="polite"></div><input type="file" id="afile" accept="audio/*" hidden><input type="file" id="mfile" accept="image/*" hidden>`;
 ctxKeep();if(typed)typedBack(typed);
 if(said){const n=ph.querySelector('.toast');n.innerHTML=said.innerHTML;n.className=said.className;clearTimeout(toast.h);toast.h=setTimeout(()=>n.classList.remove('on'),said.matches('.undoable')?4200:1800)}
 flash=false;trDom(ph);lumMount();airMount();
 const sc=ph.querySelector('.scr:not(.leave)');if(sc){stagger(sc,fresh);if(st)sc.scrollTop=st}
 lastScreen=s;
 if(editing&&edFocus){edFocus=false;const t=document.getElementById('edt');t&&t.focus({preventScroll:!!document.getElementById('edtt')})}
 if(strips)mxStripsBack(sc,strips);
 const top=sc&&(st||editing)?sc.scrollTop:0;afterRender(sc,fresh,top);mxAfter(sc,nav,top);
 ph.appendChild(fxLayer);
 if(anim)[[wasNav,'.nav'],[wasFab,'.fab']].forEach(([g,q])=>{if(!g||ph.querySelector(':scope>'+q))return;g.classList.remove('mx-in');g.classList.add('fx-ghost');g.inert=true;g.setAttribute('aria-hidden','true');ph.insertBefore(g,fxLayer);setTimeout(()=>g.remove(),290)});
 if(prevKids)fxDiff(prevKids,snap);else lastAct=null;
 if(fresh)wtArrive(s);camAfter(sc);phoneSync();edKeep();
 if(anim){old.classList.add('leave','out-'+d);old.classList.remove('in-push','in-pop','in-fade','in-zoom','in-bloom','in-unbloom','enter');old.removeAttribute('id');old.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));old.setAttribute('aria-hidden','true');old.inert=true;
  if(d==='pop'||d==='fade'||d==='unzoom'||d==='unbloom')sc.after(old);else sc.before(old);if(oldTop)old.scrollTop=oldTop;old.addEventListener('animationend',e=>{if(e.target===old)old.remove()});setTimeout(()=>old.remove(),800);if(zoom)mxLand(zoom,sc)}
 dir='fade';mxFrom=null;
}
const RM=()=>document.documentElement.dataset.motion==='reduced';
/* A field whose text is not kept in the state would come back empty after a redraw. What was typed in it is carried over,
   with the place of the cursor, unless it has just been sent. */
let typedSent=new Set;
const typedIn=()=>{const l=[...ph.querySelectorAll(':scope>.scr:not(.leave) :is(input,textarea)[id],:scope>.scrim:not(.fx-ghost) :is(input,textarea)[id]')].filter(n=>!/^(file|checkbox|radio|range)$/.test(n.type)),a=document.activeElement;
 return l.filter(n=>n===a||n.value!==n.defaultValue).map(n=>({id:n.id,v:n.value,d:n.defaultValue,on:n===a,s:n.selectionStart,e:n.selectionEnd}))};
function typedBack(l){l.forEach(o=>{const n=document.getElementById(o.id);if(!n||!ph.contains(n))return;if(!typedSent.has(o.id)&&n.defaultValue===o.d&&n.value!==o.v)n.value=o.v;
 if(o.on){n.focus({preventScroll:true});if(o.s!==null&&n.setSelectionRange)try{n.setSelectionRange(Math.min(o.s,n.value.length),Math.min(o.e,n.value.length))}catch(_){}}})}
addEventListener('submit',e=>{typedSent=new Set([...e.target.querySelectorAll('[id]')].map(n=>n.id));setTimeout(()=>typedSent=new Set,0)},true);
/* ---------- event motion ----------
   Every action re-renders the phone from state, so nothing would ever transition.
   fxDiff pairs the new DOM with the previous frame and animates what changed:
   state flips replay their CSS transitions (old attrs -> reflow -> new attrs) plus a pop,
   new items rise in, changed text fades in, and closed overlays play an exit. */
const fxLayer=document.createElement('div');fxLayer.className='fxl';fxLayer.setAttribute('aria-hidden','true');
let lastAct=null,mxPairs=[];
const FXIGN=/^(fx-.*|mx-.*|rv|in|ok|enter|in-fade|in-push|in-pop|in-bloom|in-unbloom|knobbed|bump)$/;
const ONC=/^(on|done|sel|act|active|open|cur|liked|fav|acc|checked|playing|pl|busy)$/;
const STA=['aria-pressed','aria-checked','aria-selected','aria-expanded','aria-current'];
// the diff asks for the same few class strings thousands of times, so each is parsed once (treat the arrays as read-only)
const CLS=new Map();
const clsOf=el=>{const k=el.getAttribute('class')||'';let l=CLS.get(k);if(!l)CLS.set(k,l=k.split(/\s+/).filter(c=>c&&!FXIGN.test(c)));return l};
const stySig=s=>!s?'':s.includes('--')?s.replace(/--[\w-]+:[^;]*;?/g,''):s;
const stOf=el=>clsOf(el).join(' ')+'|'+STA.map(a=>el.getAttribute(a)).join(',')+'|'+stySig(el.getAttribute('style'));
const onness=el=>clsOf(el).filter(c=>ONC.test(c)).length+STA.filter(a=>{const v=el.getAttribute(a);return v&&v!=='false'}).length;
// content signature: list rows carry index-based actions (todo:3), so match on what they show
const fxSig=el=>el.tagName+'.'+clsOf(el).join('.')+'|'+(el.tagName==='IMG'?el.getAttribute('src'):el.textContent.trim().slice(0,240));
// controls sharing an action are told apart by tag and first class, so a scrim never stands in for its button
const fxKey=n=>n.getAttribute('data-a')+'|'+n.tagName+'|'+(clsOf(n)[0]||'');
const fxSame=k=>[...ph.querySelectorAll('[data-a]')].filter(n=>!n.classList.contains('fx-ghost')&&fxKey(n)===k.k);
function fxPlay(el,c){if(!el||!el.classList||RM())return;if(el.classList.contains(c)){el.classList.remove(c);void el.offsetWidth}el.classList.add(c);
 const done=e=>{if(e&&e.target!==el)return;el.classList.remove(c);el.removeEventListener('animationend',done)};el.addEventListener('animationend',done);setTimeout(done,1200)}
function fxDiff(prev,snap){
 mxSnap=snap||null;mxPairs=[];
 const now=[...ph.children].filter(n=>n!==fxLayer),reverts=[],marks=[];
 // keep a visible toast alive across the re-render instead of letting it vanish
 const ot=prev.find(n=>n.classList.contains('toast')),nt=ph.querySelector('.toast');
 if(ot&&nt&&ot.classList.contains('on')){const un=ot.classList.contains('undoable');nt.innerHTML=ot.innerHTML;nt.classList.toggle('undoable',un);nt.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>nt.classList.remove('on'),un?4200:1800)}
 // overlays that closed get an exit animation from a ghost copy
 ['.scrim','.qmv','.qb'].forEach(q=>{if(ph.querySelector(':scope>'+q))return;prev.filter(n=>n.matches(q)).forEach((g,i)=>{g.classList.add('fx-ghost');g.inert=true;g.style.setProperty('--fx',i);ph.insertBefore(g,fxLayer);
  g.addEventListener('animationend',e=>{if(e.target===g)g.remove()});setTimeout(()=>g.remove(),600)})});
 fxWalk(now,prev,false,reverts,marks);
 // the control that was just pressed answers with a squeeze, unless it already animates
 if(lastAct){const c=fxSame(lastAct)[lastAct.i];if(c&&SPARK.test(c.dataset.a)&&lit(c)>lastAct.n)mxSpark(c);if(c&&!marks.some(m=>m[0]===c))marks.push([c,'fx-act'])}
 lastAct=null;
 if(snap)mxGlide(mxPairs,snap);mxSnap=null;
 fxApply(reverts,marks);
}
// pair new children with old ones (same content first, then same kind) and queue what changed
function fxWalk(nk,ok,svg,reverts,marks){
  const pool=new Map();ok.forEach((o,i)=>{const k=fxSig(o);(pool.get(k)||pool.set(k,[]).get(k)).push(i)});
  const used=new Set(),pairs=new Array(nk.length);
  nk.forEach((n,i)=>{const l=pool.get(fxSig(n));if(l&&l.length){const j=l.shift();used.add(j);pairs[i]=[ok[j],true]}});
  const loose=ok.map((o,j)=>used.has(j)?null:o);
  nk.forEach((n,i)=>{if(pairs[i])return;const da=n.getAttribute('data-a'),c0=clsOf(n)[0];
   let j=loose.findIndex(o=>o&&o.tagName===n.tagName&&(da?o.getAttribute('data-a')===da:clsOf(o)[0]===c0));
   if(j<0&&!da)j=loose.findIndex(o=>o&&o.tagName===n.tagName&&!o.getAttribute('data-a'));
   if(j>=0){pairs[i]=[loose[j],false];loose[j]=null}});
  if(mxSnap&&!svg&&nk.length)mxLeave(loose.filter(Boolean),nk[0].parentElement,mxSnap);
  let fresh=0;
  nk.forEach((n,i)=>{const p=pairs[i];
   if(!p){if(svg){mxGrow(n);return}if(n.matches('.bub.ai'))mxWords(n);if(nk.length<200&&getComputedStyle(n).animationName==='none'&&n.getClientRects().length)marks.push([n,'fx-new',Math.min(fresh++,8)]);return}
   const o=p[0],same=stOf(o)===stOf(n);if(svg)mxShape(n,o);
   else if(mxSnap&&n.tagName!=='IMG')mxPairs.push([n,o,same&&!n.matches('.sk,.scr,.pin,.clu,.mxw')]);
   if(!same){reverts.push([n,o]);const d=onness(n)-onness(o);
    // a pure style shift (layout, widths) only replays its transition; a state flip also pops
    if(!svg&&(d||clsOf(o).join(' ')!==clsOf(n).join(' ')))marks.push([n,d>0?'fx-on':d<0?'fx-off':'fx-act'])}
   else if(!p[1]&&!svg&&mxNumbers(n,o)){}
   else if(!p[1]&&!svg&&n.matches('.preview')&&n.textContent!==o.textContent)mxWords(n);
   else if(!p[1]&&!svg&&!n.children.length&&n.textContent.trim()!==o.textContent.trim())marks.push([n,'fx-txt']);
   if(n.children.length&&o.children.length)fxWalk([...n.children],[...o.children].filter(c=>!c.classList.contains('fx-ghost')),svg||n.tagName==='svg',reverts,marks)});
}
// style text without the stagger indexes, which only feed animation delays
const fxCss=el=>el.style.cssText.replace(/--(?:i|li|fx):[^;]*;\s*/g,'').trim();
const fxIdle=([n,o])=>clsOf(n).join(' ')===clsOf(o).join(' ')&&STA.every(a=>n.getAttribute(a)===o.getAttribute(a))&&fxCss(n)===fxCss(o);
function fxApply(reverts,marks){
 marks.forEach(([n,,i])=>{if(i!==undefined)n.style.setProperty('--fx',i)});
 // pairs that differ only in how the style attribute is written have nothing to replay; skipping them saves a full layout
 reverts=reverts.filter(p=>!fxIdle(p));
 // replay CSS transitions: paint the old state for one style pass, then restore the new one
 const keep=reverts.map(([n,o])=>{const s={cls:n.getAttribute('class'),style:n.getAttribute('style'),a:STA.map(a=>n.getAttribute(a))};
  const ign=(s.cls||'').split(/\s+/).filter(c=>FXIGN.test(c));n.setAttribute('class',[...clsOf(o),...ign].join(' '));
  const os=o.getAttribute('style');os===null?n.removeAttribute('style'):n.setAttribute('style',os);STA.forEach(a=>{const v=o.getAttribute(a);v===null?n.removeAttribute(a):n.setAttribute(a,v)});return [n,s]});
 if(keep.length){void ph.offsetWidth;keep.forEach(([n,s])=>{s.cls===null?n.removeAttribute('class'):n.setAttribute('class',s.cls);s.style===null?n.removeAttribute('style'):n.setAttribute('style',s.style);STA.forEach((a,k)=>{const v=s.a[k];v===null?n.removeAttribute(a):n.setAttribute(a,v)})})}
 marks.forEach(([n,c])=>fxPlay(n,c));
}
// swap a results container in place, animating only the rows that are new
function fxPatch(el,html){if(!el)return;if(RM()){el.innerHTML=html;trDom(el);return}const snap=mxMeasure(el),o=[...el.children].filter(c=>!c.classList.contains('fx-ghost'));el.innerHTML=html;trDom(el);
 const reverts=[],marks=[];mxSnap=snap;mxPairs=[];fxWalk([...el.children],o,false,reverts,marks);mxGlide(mxPairs,snap);mxSnap=null;fxApply(reverts,marks)}
ph.addEventListener('pointerdown',e=>{if(RM()||e.button>0)return;const t=e.target.closest('button,[data-a],a,label,summary,[role=tab],[role=switch]');if(!t||!ph.contains(t))return;
 if(!fxLayer.isConnected)ph.appendChild(fxLayer);const r=ph.getBoundingClientRect(),k=ph.offsetWidth/r.width||1,i=document.createElement('i');
 i.style.left=(e.clientX-r.left)*k+'px';i.style.top=(e.clientY-r.top)*k+'px';fxLayer.appendChild(i);setTimeout(()=>i.remove(),650)});
const SEGPOS=new Map();
// stagger indexes are written before the new screen is first laid out, so they cost no extra style pass
function stagger(sc,nav){
 if(nav)[...sc.children].forEach((c,i)=>c.style.setProperty('--i',Math.min(i,10)));
 sc.querySelectorAll('.zones>*').forEach((c,i)=>c.style.setProperty('--i',i));
 sc.querySelectorAll('.list').forEach(l=>[...l.children].forEach((c,i)=>c.style.setProperty('--li',Math.min(i,12))));
 sc.querySelectorAll('.wave').forEach(w=>[...w.children].forEach((c,i)=>c.style.setProperty('--i',i%12)));
 sc.querySelectorAll('.histo,.week,.steps,.lxt,.ledger,.kv,.camb,.cmp').forEach(g=>[...g.children].forEach((c,i)=>c.style.setProperty('--i',i)))}

function afterRender(sc,nav,top){
 if(!sc)return;
 mapMount(sc);
 // measure everything while the layout is clean; the writes below would each force a new pass
 const nv=ph.querySelector('.nav'),on=nv&&nv.querySelector('.tab.on'),ind=nv&&nv.querySelector('.ind'),onX=ind&&on?on.offsetLeft+on.offsetWidth/2-32:0;
 const segs=[...sc.querySelectorAll('.seg')].map(g=>{const on=g.querySelector('button.on');return on&&[g,on.offsetLeft,on.offsetWidth]});

 // sliding knob for every in-phone segmented control
 segs.forEach((sg,gi)=>{if(!sg)return;const [g,x,w]=sg,k=document.createElement('span');k.className='sk';g.prepend(k);g.classList.add('knobbed');const key=lastScreen+'|'+gi,prev=SEGPOS.get(key);
  if(prev&&(prev[0]!==x||prev[1]!==w)&&!nav){k.style.transition='none';k.style.left=prev[0]+'px';k.style.width=prev[1]+'px';k.offsetWidth;k.style.transition=''}k.style.left=x+'px';k.style.width=w+'px';SEGPOS.set(key,[x,w])});
 // sliding nav pill
 if(ind){if(on){const x=onX;if(navX!==null&&navX!==x){ind.style.transition='none';ind.style.left=navX+'px';ind.offsetWidth;ind.style.transition=''}ind.style.left=x+'px';navX=x}else{ind.style.display='none'}}

 // parallax on cover / hero
 const par=sc.querySelector('.wtp,.cover img,.hero img');
 if(par){const f=y=>{par.style.translate=`0 ${Math.min(y,600)*0.22}px`};sc.addEventListener('scroll',()=>requestAnimationFrame(()=>f(sc.scrollTop)),{passive:true});f(top)}

}
const tabBtn=([k,l,i],s)=>`<button class="tab ${s===k?'on':''}" data-a="tab:${k}" ${s===k?'aria-current="page"':''}>${ic(i)}${l}</button>`;

const GROUPS=SECTIONS.map(([t,l])=>[t,l.map(x=>x[0])]);
const proOnly=['summary','light-index','camera-pro','writing-model','health','favorites','fitness','run','devices','sessions','footprints','locations','pro-journal','ideas','editor-pro','draft','share-pro','past','subscription','support-plan'].concat([0,1,2,3,4].map(i=>'trend-'+i),[0,1,2,3,4].map(i=>'training-'+i),['agent','agent-bounds','conn'],[...Array(10)].map((_,i)=>'spot-'+i),[0,1,2].map(i=>'memo-'+i));
const lifeOnly=['assistant-home','camera-life','map','journal-calendar','editor-life','assistant-tools','assistant-chat','sanctuary','mood-check','mood-diary','breathe','let-go'];
const ORDER=GROUPS.flatMap(g=>g[1]);
const isTabAny=s=>s==='agent'||BAR[S.mode].some(b=>b[0]===s);
function jumpTo(sc){S.signedIn=true;editing=false;
 if(proOnly.includes(sc))S.mode='pro';if(lifeOnly.includes(sc))S.mode='life';
 const r=root();
 const parents={'photo-note':[r],'camera-life':['assistant-home'],'camera-pro':['summary'],'capture-hub':[r],'organize':[r,'capture-hub'],'entry-detail':[r,'capture-hub','organize'],'correction':[r,'entry-detail'],'models':['settings','writing-model'],'report':['summary'],'privacy':['summary','report'],'appearance':['settings'],'writing-model':['settings']};
 const was=ORDER.indexOf(cur());dir=ORDER.indexOf(sc)>=was?'push':'pop';
 if(sc==='signin'){S.signedIn=false;S.stack=[root()];sheet=null;qm=false;save();render(true);return}
 const extra={'world':[S.mode==='pro'?'footprints':'map'],'keywords':['journal-calendar'],'find':['journal-calendar'],'week':['journal-calendar'],'editor-life':['photo-note'],'sync-conflict':['entry-detail'],'sources':['entry-detail'],'audio':['capture-hub'],'gallery':['share-pro'],'tags':['editor-life'],'event':['organize'],'post-options':['community'],'collection5':['community'],'later5':['community','collection5'],'saved5':['community','collection5'],'less5':['community','collection5'],'assistant-chat':['assistant-tools'],'favorites':['health'],'run':['fitness'],'devices':['fitness'],'sessions':['fitness'],'locations':['footprints'],'ideas':['pro-journal'],'editor-pro':['pro-journal'],'draft':['writing-model'],'share-pro':['editor-pro'],'past':['share-pro'],'profile':['settings'],'tone':['settings'],'lang':['settings'],'region':['settings'],'storage':['settings','report'],'export':['settings','report'],'subscription':['settings'],'support-plan':['settings','subscription'],'about':['settings'],'help':['settings'],'feedback':['settings'],'invite':['settings','about'],'media':['assistant-home'],'voice':['assistant-home'],'stars':['assistant-home'],'todos':['assistant-home'],'checkin':['assistant-home'],'community':['assistant-home'],'album':['assistant-home'],'tree-hole':['assistant-home'],'walk':['map'],'map':[],'journal-calendar':[],'footprints':[],'fitness':[],'health':['summary'],'pro-journal':['summary'],'assistant-tools':['assistant-home'],'thread':['threads'],'light-index':['summary'],'issue':[r],'marks':[r]};if(sc==='marks'){X.mk=0;X.mkok=''}
 Object.assign(extra,{fitness:['summary'],run:['summary','fitness'],devices:['summary','fitness'],sessions:['summary','fitness'],'camera-pro':['pro-journal'],agent:['summary'],'agent-bounds':['summary','agent'],sanctuary:['assistant-home'],'mood-check':['assistant-home','sanctuary'],'mood-diary':['assistant-home','sanctuary'],breathe:['assistant-home','sanctuary'],'let-go':['assistant-home','sanctuary'],week:S.mode==='pro'?['summary']:['journal-calendar'],'month-report':S.mode==='pro'?['summary']:['journal-calendar'],'cover-studio':['week'],weather:[r],'light-today':[r,'weather'],skies:[r,'weather'],bin:['settings','storage'],vault:['settings','report'],'vault-item':['settings','vault'],community:S.mode==='pro'?[]:['assistant-home'],picks:['community'],compose:['community'],conn:['summary','devices']});
 if(/^trend-/.test(sc))extra[sc]=['health'];if(/^training-/.test(sc))extra[sc]=['summary','sessions'];if(/^spot-/.test(sc))extra[sc]=['footprints'];if(/^memo-/.test(sc))extra[sc]=['pro-journal'];
 Object.assign(parents,extra);if(sc==='tags')X.tagFor='life';if(/^trend-(\d)/.test(sc))X.trend=+sc.slice(6);
 S.stack=[...(parents[sc]||[root()]).filter(x=>x!==sc),sc];if(S.stack.length>1&&S.stack[0]!==root()&&!isTabAny(S.stack[0]))S.stack.unshift(root());sheet=null;qm=false;save();render(true)}

let vt=null;
const A={
 back,go,tab,
 open:id=>{const e=byId(id);if(!e){toast('That journal is no longer here');return}if(held(()=>A.open(id)))return;S.cur=id;S.day=e.d;go('photo-note')},
 qm:()=>{qm=!qm;render()},
 auto:()=>{S.auto=!S.auto;save();render()},
 cat:c=>{S.cat=c;save();render()},
 import:()=>document.getElementById('file').click(),
 zoom:z=>{S.zoom=+z;save();render();lensSet()},
 raw:()=>{S.raw=!S.raw;save();render();toast('Demo: no RAW file is made')},

 fill:v=>{const i=document.getElementById('wx');i.value=v;fxPlay(i,'fx-voice')},
 fav:()=>{const e=entry(S.cur);e.fav=!e.fav;save();render();toast(e.fav?'Added to Favorites':'Removed from Favorites')},
 edit:()=>{if(editing&&held(null))return;editing=!editing;editText=editX=null;edFocus=editing;render();const f=editing&&ph.querySelector('.scr:not(.leave) .edf');if(f){const sc=f.closest('.scr');sc.scrollTo({top:f.offsetTop-120,behavior:RM()?'auto':'smooth'})}},
 cancel:()=>{editing=false;render()},
 saveedit:()=>{const v=document.getElementById('edt').value.trim(),formal=cur()==='entry-detail',e=!formal&&editX&&byId(editX.id)||entry(S.cur),nt=!formal&&editX?{t:editX.t.trim()||e.title,g:editX.tags}:null,told=nt&&(nt.t!==e.title||nt.g.join('|')!==(e.tags||[]).join('|')),worded=v!==(formal?formalBody():e.body),changed=worded||told;if(formal&&worded){X.formalBody=v;S.synced=false;fmlKeep(false)}else if(changed)inStep(e,()=>{e.title=nt.t;e.tags=[...nt.g];if(worded){e.body=v;e.edited=true;if(e.id==='e2')X.formalBody=v}});editing=false;save();render();if(changed)toast('Saved in your words')},
 // the draft is taken as it is: nothing changes but whose it is, and so its typeface
 freshdraft:()=>{const f=X.formalBody,e=byId('e2'),was=e&&{body:e.body,src:e.src,edited:e.edited};X.formalBody=null;if(e)inStep(e,()=>{e.body=formalBody();e.src='ai';e.edited=false});save();render();toast('Changed on this device',()=>{const e=byId('e2');X.formalBody=f;if(e&&was)inStep(e,()=>Object.assign(e,was));save();render()})},
 keepdraft:()=>{if(cur()==='entry-detail'){X.formalBody=formalBody();fmlKeep(false)}else{const e=entry(S.cur);e.src='user';if(e.id==='e2')X.formalBody=e.body}save();render();fxPlay(ph.querySelector('.scr:not(.leave) .read'),'fx-voice')},
 voice:a=>{if(a==='retry'){S.voice='retrying';render();clearTimeout(vt);vt=setTimeout(()=>{S.voice='done';save();if(['capture-hub','organize','entry-detail'].includes(cur()))render();toast('Demo: a sample transcript')},1800)}else if(a==='skip'){S.voice='skipped';save();render()}else{S.voice='failed';save();render()}},
 draftleave:()=>{save();toast('Draft saved. Assets stay on this device');setTimeout(()=>{if(cur()!=='capture-hub')return;S.stack=[root()];save();render(true)},800)},
 link:v=>{S.link=v;save();render();if(v==='confirmed')toast('Linked to Old Town Walk')},
 dm:m=>{S.draftMode=m;save();render()},
 // the words, the link and the weather go into the journal as one entry; saving again changes that entry
 saveentry:()=>{fmlKeep();S.stack=[root(),'entry-detail'];save();render(true);toast('Saved as an entry, on this device first')},
 capkeep:()=>{const have=X.media.map(m=>m.key),l=[...new Set(X.capPics)].filter(k=>PH[k]&&!have.includes(k));X.media=[...l.map(k=>({kind:'photo',id:'r'+stampId(),name:PH[k].alt||'Your photo',key:k})),...X.media];go('media');toast('Added to the library')},
 sync:()=>{S.synced=true;save();render();toast('Demo: nothing was sent')},
 winf:a=>{if(a==='remove'){S.weather={state:'removed',text:S.weather.text,prev:{state:S.weather.state,text:S.weather.text}};toast('Inference removed')}else if(a==='restore'){S.weather=S.weather.prev||{state:'ai',text:'Rain just stopped'}}else{S.weather={state:'ai',text:'Rain just stopped'};toast('Using the AI suggestion again')}fmlKeep(false);save();render()},
 correct:()=>{const v=document.getElementById('wx').value.trim();if(!v){nope('wx');toast('Type a value, or cancel to keep it');return}S.weather={state:'user',text:v};fmlKeep(false);pop();dir='pop';save();render(true);toast('Updated everywhere')},
 period:p=>{S.period=+p;S.sel=+p-1;save();render()},
 metric:m=>{S.metric=m;S.sel=S.period-1;save();render()},
 sel:i=>{S.sel=+i;save();render();const c=document.getElementById('chart');c&&c.focus({preventScroll:true})},
 tone:t=>{S.tone=t;save();render()},
 savedraft:()=>{S.hist=[['Evening run',S.tone,'Nov 15 · '+hhmm(WTNOW.h),X.len],...S.hist].slice(0,6);save();render();toast('Draft saved')},
 restorestyle:i=>{const h=S.hist[i];S.tone=h[1];X.len=h[3]||X.len;save();render();ph.querySelector('.scr:not(.leave)').scrollTo({top:0,behavior:RM()?'auto':'smooth'});toast('Draft restored')},
 clearhist:()=>{S.hist=[];save();render()},
 gen:k=>{S.gen=k;save();render();toast(k==='gemma'?'Notes are written on this device':'Cloud is a demo. Nothing leaves this phone')},
 whisper:()=>{S.whisper=!S.whisper;save();render()},
 priv:k=>{S.priv[k]=!S.priv[k];save();render();if(k!=='e2e')toast(pcount()+' of 4 protections active')},
 mode:m=>{if(S.mode===m)return;S.mode=m;S.stack=['settings'];save();render();toast(m==='pro'?'Pro mode. Same journals, numbers first':'Lifestyle mode. Same journals, photos first')},
 scheme:k=>{S.scheme=k;save();themeSwap(()=>render())},
 acc:i=>{S.acc=+i;save();themeSwap(()=>render())},
 resettheme:()=>{S.scheme='light';S.acc=0;save();render();toast('Light · Sunset Orange')},
 signout:()=>{sheet='signout';render()},
 closesheet:()=>{sheet=null;render()},
 dosignout:()=>{sheet=null;S.signedIn=false;save();render(true)},
 signin:()=>{S.signedIn=true;S.stack=[root()];save();render(true);toast('Signed in as Alex Rivera')},
 toast:m=>toast(m),
};
/*ACTIONS*/
/*MOTION*/
ph.addEventListener('click',e=>{
 const t=e.target.closest('[data-a]');if(!t||camShut.on)return; // behind a closed shutter nothing answers
 if(t.dataset.a==='closesheet'&&e.target.closest('[data-stop]')&&!e.target.closest('button'))return;
 const v=t.dataset.a,i=v.indexOf(':'),k=i<0?v:v.slice(0,i),arg=i<0?undefined:v.slice(i+1);
 mxFrom=t;lastAct={k:fxKey(t),n:lit(t)};lastAct.i=fxSame(lastAct).indexOf(t);
 A[k]&&A[k](arg);
 // actions that don't re-render (toasts, file pickers, copy) still answer the press
 if(lastAct&&t.isConnected)fxPlay(t,'fx-act');lastAct=null;
});
ph.addEventListener('input',e=>{if(e.target.id==='edt'){editText=e.target.value;edKeep()}if(e.target.id==='q'){S.q=e.target.value;save();fxPatch(document.getElementById('feed'),feed())}});
ph.addEventListener('change',async e=>{if(e.target.id==='file'&&e.target.files[0]){const k=await addPic(e.target.files[0]);if(!k)return;const n=newE({title:'Imported photo',img:k,loc:'Imported · place unknown',tags:['imported'],wx:'—',src:'photo'});S.cur=n.id;go('photo-note');toast('Imported. It stays on this phone')}});
ph.addEventListener('keydown',e=>{if(e.target.id==='chart'&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();const n=series().v.length;S.sel=Math.max(0,Math.min(n-1,S.sel+(e.key==='ArrowRight'?1:-1)));save();render();document.getElementById('chart').focus({preventScroll:true})}
 if(e.key==='Escape'&&(qm||sheet)){qm=false;sheet=null;render()}});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>S.scheme==='system'&&render());
setInterval(()=>{const h=document.getElementById('hr');if(h&&!document.hidden){const v=String(70+Math.round(Math.random()*6));if(h.textContent!==v){h.textContent=v;fxPlay(h,'fx-tick')}}},1400);
setInterval(()=>{if(S.video<100&&cur()==='capture-hub'&&!document.hidden){S.video=Math.min(100,S.video+3);save();const b=document.getElementById('vbar'),st=document.getElementById('vst');
 if(b)b.style.width=S.video+'%';if(st){st.textContent=S.video<100?'Processing '+S.video+'%':'Ready';if(S.video>=100)st.classList.remove('busy')}}},700);
if(S.voice==='retrying')S.voice='failed';
// a photo of your own that could not be kept last time leaves its words behind
allE().forEach(e=>{if(String(e.img||'').startsWith('u_')&&!PH[e.img])e.img=null});



// the first time, the app speaks the phone's language if it is one that is fully translated
if(!store.get(K))X.lang=phoneLang();
store.onfull=()=>toast('This phone is full. The last change was not kept');
if(!broken)picSweep();
sweepMedia();
// writing that was open when Android ended the app goes on where it stopped
edBack();
// the app never opens straight onto the camera, the microphone or the vault
while(S.stack.length>1&&/^(camera-|voice|vault)/.test(cur()))S.stack.pop();
render(true);
requestAnimationFrame(()=>native.ask('shown'));
// the app's icon stays until the first pictures have really come out: ten frames are more than a phone draws ahead
{let n=0;const f=()=>{if(++n<10){requestAnimationFrame(f);return}native.ask('drawn');setTimeout(lateSay,300)};requestAnimationFrame(f)}
/*START*/
}
