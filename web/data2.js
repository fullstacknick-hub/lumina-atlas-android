/* ================= older entries, dates, local accounts =================
   S.entries holds November; S.arch holds September and October, so November's own counts stay right.
   allE() is both. Everything that looks further back than this month reads allE(). */
const ARCH0=()=>[
['Oct 31','Sat','16:20','The Third Chair','library',['Study'],'Old Library · 2nd Floor Reading Room','Third Saturday in a row at the same table. The radiator clicks every four minutes; I have started to write in time with it.',['library','reading'],'10°C · rain',1],
['Oct 28','Wed','08:05','The Regular','bread',['Food'],'Old Town Weekend Bakery','She reached for the rye before I had opened my mouth. I did not know I had become someone who has a usual.',['bakery','morning'],'9°C · cloudy',0],
['Oct 24','Sat','15:10','Rain Against the Tall Window','library',['Study','Rain'],'Old Library · 2nd Floor Reading Room','Rain all afternoon. I read forty pages and then spent an hour watching one drop choose a path down the glass, changing its mind at every join in the lead. When I looked up the lamps were on and nobody had moved.',['library','rain'],'10°C · rain',1],
['Oct 20','Tue','19:15','Wet Shoes, Good Mood','night',['Walks','Night','Rain'],'Willow River Promenade','Meant to go straight home. The rain was soft enough to ignore, so I followed the river as far as the second bridge and back, counting the windows that were lit. My shoes are drying on the radiator and I am not sorry.',['river','rain'],'9°C · rain',0],
['Oct 17','Sat','14:40','A Table by the Window','books',['Study'],'Old Library · 2nd Floor Reading Room','Found the table I want. Tall window on the left, a wall at my back.',['library'],'12°C · cloudy',1],
['Oct 11','Sun','09:10','First Yellow Leaf','ginkgo',['Walks'],'North Park · Ginkgo Walk','One leaf, on one tree, at the far end. Everyone else walked past it.',['ginkgo','autumn'],'13°C · clear',0],
['Oct 6','Tue','18:50','Grandma on the Phone',null,['Thoughts'],'Home','She asked whether I was eating and whether the river was high. I said yes to both. I should write to her properly.',['family','calls'],'12°C · cloudy',1],
['Oct 3','Sat','17:30','Low Water','river',['Walks'],'Willow River Promenade','The river had dropped far enough to show the old steps. A heron was using them.',['river'],'15°C · clear',0],
['Sep 26','Sat','10:45','Market, Before the Crowd','oldtown',['Food','Walks'],'Old Town · Market Street','Bought plums I did not need because the man had stacked them so carefully.',['market','morning'],'17°C · clear',0],
['Sep 19','Sat','18:05','The Last Warm Evening','pier',['Walks'],'East Shore Pier','Everyone seemed to know it was the last one. Nobody left until the light did.',['sea','dusk'],'19°C · clear',1],
['Sep 13','Sun','08:30','Forty Minutes, No Music','trail',['Fitness'],'Riverside Jogging Path · East','Left the headphones at home. Heard my own feet, two dogs and a rowing crew being shouted at.',['running','morning'],'14°C · clear',0],
['Sep 9','Wed','21:10','New Notebook',null,['Thoughts','Night'],'Home','The first page is always the worst one, so I wrote the date and closed it.',['writing'],'16°C · clear',1]
].map((r,i)=>({id:'a'+i,d:r[0],dw:r[1],t:r[2],title:r[3],img:r[4],cats:r[5],loc:r[6],body:r[7],tags:r[8],wx:r[9],fav:false,edited:!!r[10],src:'user',n:0})); // all written by you, like the November ones
if(!Array.isArray(S.arch))S.arch=ARCH0();else S.arch.forEach(e=>{if(e.src==='ai')e.src='user'}); // saved before 2.9

const MONS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],MONL=['January','February','March','April','May','June','July','August','September','October','November','December'];
const TODAY=new Date(2026,10,15),WKMIN=-9,MMIN=8,MMAX=10;
const dkey=d=>MONS[d.getMonth()]+' '+d.getDate(),addD=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const dateOf=e=>new Date(2026,MONS.indexOf(e.d.slice(0,3)),+e.d.slice(4));
const allE=()=>S.entries.concat(S.arch);
const span=(a,b)=>a.getMonth()===b.getMonth()?`${dkey(a)} – ${b.getDate()}`:`${dkey(a)} – ${dkey(b)}`;
const weekOf=off=>{const a=addD(new Date(2026,10,9),off*7),b=addD(a,6);return{off,a,b,no:46+off,days:[0,1,2,3,4,5,6].map(i=>addD(a,i)),lab:span(a,b),es:allE().filter(e=>{const d=dateOf(e);return d>=a&&d<=b})}};
// "November report": in Chinese and Japanese the month is a number inside the phrase
const monRep=m=>{const v=T('Report for month '+(m+1));return v.startsWith('Report for')?MONL[m]+' report':v};
const monthOf=m=>({m,name:MONL[m],days:new Date(2026,m+1,0).getDate(),first:(new Date(2026,m,1).getDay()+6)%7,es:allE().filter(e=>dateOf(e).getMonth()===m)});
// Chinese and Japanese are written without spaces: each character counts as a word
const words=s=>(s||'').replace(/[぀-ヿ㐀-鿿豈-﫿]/g,' x ').trim().split(/\s+/).filter(Boolean).length;
const wordsIn=l=>l.reduce((a,e)=>a+words(e.body),0);
const tally=(l,f)=>{const m=new Map();l.forEach(e=>[].concat(f(e)).forEach(k=>m.set(k,(m.get(k)||0)+1)));return[...m].sort((a,b)=>b[1]-a[1])};
const firstS=(s,max=120)=>{const m=/^.+?(?:[.!?](?=\s|$)|[。！？])/.exec(s||''),t=m?m[0]:s||'',i=t.lastIndexOf(' ',max);return t.length>max?t.slice(0,i>max/2?i:max)+'…':t};
const sents=s=>(s||'').split(/(?<=[.!?])\s+|(?<=[。！？])\s*/).filter(Boolean);
const stepper=(act,prev,next,what)=>`<span class="stepr"><button data-a="${act}:-1" ${prev?'':'disabled'} aria-label="Previous ${what}">${ic('left')}</button><button data-a="${act}:1" ${next?'':'disabled'} aria-label="Next ${what}">${ic('right')}</button></span>`;

/* ---------- local accounts: each keeps its own settings, body metrics, posts, reports and Agent memory ---------- */
// each account has its own journals, photos, recordings and everything written in it. A new one starts with the sample journals, so there is something to show; the vault has its own store (vault.js)
const ACS=['entries','arch','bin','pics','orig','lastShot','cur','day','shots','cat','q','voice','video','link','draftMode','weather','synced','mode','scheme','acc','auto','gen','whisper','tone','priv','hist'],ACX=['khist','kq','fq','locq','fpq','whispers','chat','media','pc','proTitle','proBody','proK','inserted','quiet','checked','conflict','linked','cover','capPics','lifeAi','lifeLink','proLink','shr','mapSel','calSel','ckd','lix','iss','rpM','calM','wk','nick','bio','body','todos','tags','favs','follow','liked','later','saved','hidden','myposts','dr','picks','ag','rep','cv','pcf','issF','conn','devPri','seals','sdraft','sent','issNote','len','plan','fb','share','past','tl','tend','thide','comTab','moods','formalBody','cmts','wrx','wxu','wxs','wxa','wxr','le','lifeTitle','lifeBody','lePic','lePl','leD','leWx','leP0','leMix','pe','peMix','asl','edt','cfl'];
const acctName=a=>a===S.who?X.nick:S.accts[a]?S.accts[a].x.nick:a;
function switchAcct(n){if(n===S.who)return;const pick=(o,l)=>Object.fromEntries(l.map(k=>[k,o[k]]));S.accts[S.who]=JSON.parse(JSON.stringify({s:pick(S,ACS),x:pick(S.x,ACX)}));
 const b=S.accts[n]||{s:{...pick(DEF(),ACS),arch:ARCH0()},x:{...pick(XDEF(),ACX),nick:n,bio:'',todos:[],seals:[],issNote:'',conn:{},follow:[],moods:[],ag:{...XDEF().ag}}}; // a copy, so two accounts never share an object
 const c=JSON.parse(JSON.stringify({s:b.s,x:b.x}));plStop(true);editing=false;S.ctx=[];Object.assign(S,JSON.parse(JSON.stringify({...pick(DEF(),ACS),arch:ARCH0(),orig:{}})),c.s);Object.assign(S.x,JSON.parse(JSON.stringify(Object.fromEntries(ACX.map(k=>[k,XDEF()[k]])))),{moods:[]},c.x);delete S.accts[n];S.who=n;picsIn();vLock()}
// the app speaks the phone's language if it is one that is fully translated
const phoneLang=()=>{const l=navigator.language||'';return /^zh/.test(l)?/hant|tw|hk|mo/i.test(l)?'zh-Hant':'zh-Hans':/^ja/.test(l)?'ja':'en'};
function resetAll(){qSound('');rcDrop();plStop(true);wg=null;if(atOn)atStop();S=DEF();S.voices=1;S.arch=ARCH0();S.x=XDEF();S.x.lang=phoneLang();S.x.moods=MOODS0();vWipeAll();qm=false;sheet=null;editing=false}

const timeActs={
 wk:n=>{X.wk=Math.max(WKMIN,Math.min(0,X.wk+ +n));rr();const s=ph.querySelector('.scr:not(.leave) .strip[data-pull]');if(s)s.scrollLeft=+n<0?s.scrollWidth:0},
 calm:n=>{const m=Math.max(MMIN,Math.min(MMAX,X.calM+ +n));if(m===X.calM)return;X.calM=m;const l=monthOf(m).es;X.calSel=l.length?l[0].d:MONS[m]+' 1';rr()},
 fold:k=>{const on=!X.fold[k];X.fold={...X.fold,[k]:on};save();ph.querySelectorAll(`.scr:not(.leave) .fold[data-k="${k}"]`).forEach(n=>{n.classList.toggle('open',on);n.querySelector('.foldh').setAttribute('aria-expanded',on)})}};
// a row that opens in place; the state survives re-renders
const fold=(k,head,body,cls='')=>`<div class="fold ${cls} ${X.fold[k]?'open':''}" data-k="${k}"><button class="li foldh" data-a="fold:${k}" aria-expanded="${!!X.fold[k]}">${head}<span class="chev fch">${ic('right')}</span></button><div class="foldb"><div>${body}</div></div></div>`;
