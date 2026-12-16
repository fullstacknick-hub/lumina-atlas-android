/* ================= community: feed, your posts, Daily Picks, new post (P26, P107, P108) =================
   POSTS (screens2.js) are sample neighbours and are referred to by index, so only ever add to the end.
   X.myposts are yours: real in this app, kept per account, never sent anywhere. */
POSTS.push(
 {u:'Ines',img:'coffee',place:'Old Town Café',dist:'3.1 km away',cap:'The corner table gets eleven minutes of direct sun. I have stopped telling people which eleven.',l:64,c:9},
 {u:'Ravi',img:'trail',place:'Riverside Jogging Path · East',dist:'1.8 km away',cap:'Fog until the second bridge, then all of it at once. Slowest run of the month and the best one.',l:39,c:5},
 {u:'Mina',img:'tulips',place:'Southgate Lane',dist:'2.9 km away',cap:'The florist gives away the bent ones after six. Bent ones last longer, I think.',l:57,c:8},
 {u:'Odile',img:'pottery',place:'Linden District · Clay Studio',dist:'1.2 km away',cap:'My fourth bowl. The first three are holding paperclips and I am proud of them.',l:33,c:3},
 {u:'Jordan',img:'library',place:'Old Library',dist:'3.6 km away',cap:'Second floor, rain on the tall window, nobody speaking. Four hundred people and it sounds like one.',l:81,c:12},
 {u:'Sam',img:'rain',place:'Southgate Lane · Corner Café',dist:'2.8 km away',cap:'Waited out the shower behind this glass. It stopped twenty minutes before I noticed.',l:45,c:6});
// [key, label, sample posts, words that count as writing about it yourself]
const TOPICS=[['rain','Rain & windows',[0,9,8],/rain|window|umbrella/i],['water','By the water',[3,5],/river|pier|sea|tide|water/i],['cafe','Café corners',[4,9],/café|coffee|latte|table/i],['morning','Slow mornings',[1,4],/morning|sunlight|slow/i],['books','Reading rooms',[8,1],/library|book|read/i],['night','Night walks',[0,2],/streetlight|night|lamp/i],['run','Easy miles',[5],/run|jog|path|ride|bike/i],['flowers','Flowers & gardens',[6],/tulip|flower|ginkgo|garden/i],['hand','Made by hand',[7],/clay|bowl|bread|letter/i],['town','Old streets',[2,6],/old town|market|lane|street/i]];
const PTIMES=['06:30','07:00','07:30','08:00','08:30','09:00'];
const wroteOf=k=>{const t=TOPICS.find(x=>x[0]===k);return allE().filter(e=>t[3].test(e.title+' '+e.body+' '+e.tags.join(' ')))};
// up to three posts, each from a different chosen topic, with the reason it was picked
const picksOf=()=>{const used=new Set(X.hidden),out=[];for(let r=0;r<3&&out.length<3;r++)for(const k of X.picks.topics){if(out.length>2)break;const t=TOPICS.find(x=>x[0]===k),i=t&&t[2][r];if(i===undefined||used.has(i))continue;used.add(i);const n=wroteOf(k).length;out.push({i,k,why:n?`You chose ${t[1]}, and wrote about it ${n===1?'once':n+' times'}`:`You chose ${t[1]}`})}return out};
const picksOn=()=>X.picks.on&&X.picks.topics.length>0;

const areaOf=loc=>(loc||'').split(' · ')[0];
const isHome=loc=>/^Home/.test(loc||'');
const myPost=id=>X.myposts.find(p=>p.id===id);
// false when the browser has no room left; nothing is half-saved
function addPost(p){const o={id:'m'+Date.now(),cap:(p.cap||'').trim(),img:p.img||null,cover:p.cover||null,place:p.place&&!isHome(p.loc)?areaOf(p.loc):'',t:'Today '+new Date().toTimeString().slice(0,5),l:0,me:false};X.myposts=[o,...X.myposts];if(save())return true;X.myposts=X.myposts.filter(x=>x!==o);save();return false}
let delAsk=null;

const myCard=(p,k,mine)=>`<article class="post mine" style="--i:${k}">${p.cover?coverHTML(p.cover):p.img?`<div class="pf">${pim(p.img)}</div>`:''}
 <div class="row pwho">${avatar(X.nick||'Y',50)}<b class="sp ser" data-nt>${esc(X.nick)}</b></div>
 ${p.cap?`<p class="ser ${p.img||p.cover?'pcap':'ptx'}" style="white-space:pre-line" data-nt>${esc(p.cap)}</p>`:''}
 <div class="row"><button class="rx ${p.me?'on':''}" data-a="mylike:${p.id}" aria-pressed="${p.me}" aria-label="Like your post">${p.me?fic('heart'):ic('heart')}<span class="num">${p.l+(p.me?1:0)}</span></button><span class="sp"></span>${mine?`<button class="delb ${delAsk===p.id?'ask':''}" data-a="mydel:${p.id}">${ic('trash')}${delAsk===p.id?'Tap again to delete':'Delete'}</button>`:''}</div></article>`;
const nbCard=(p,k,why)=>`<article class="post" style="--i:${k}"><div class="pf">${im(p.img,'','l')}</div>
 <div class="row pwho">${avatar(p.u,50)}<b class="sp ser">${p.u}</b><button class="btn sm ${X.follow.includes(p.u)?'line':''}" data-a="follow:${p.u}">${X.follow.includes(p.u)?'Following':'Follow'}</button></div>
 <p class="ser pcap">${p.cap}</p>
 <div class="row"><button class="rx ${X.liked.includes(p.i)?'on':''}" data-a="like:${p.i}">${X.liked.includes(p.i)?fic('heart'):ic('heart')}<span class="num">${p.l+(X.liked.includes(p.i)?1:0)}</span></button><button class="rx" data-a="cmopen:${p.i}" aria-label="Comments">${ic('chat')}<span class="num">${cmN(p.i)}</span></button><span class="sp"></span><button class="icb" data-a="post:${p.i}" aria-label="Post options">${ic('more')}</button></div></article>`;
const picksCard=()=>{const l=picksOf();return picksOn()&&l.length?`<button class="pkc" data-a="go:picks"><b class="sp">${plural(l.length,'post')} for this morning</b><span class="pks">${l.map(p=>`<i>${im(POSTS[p.i].img,'','s')}</i>`).join('')}</span></button>`:`<button class="pkc" data-a="go:picks"><b class="sp">Daily picks</b><span class="lnk">Choose</span></button>`};

/* ---------- P26 Community ---------- */
V['community']=()=>{const t=X.comTab,all=POSTS.map((p,i)=>({...p,i})).filter(p=>!X.hidden.includes(p.i)),pk=picksOn()?picksOf():[];
 const tools=`<button class="icb" data-a="go:collection5" aria-label="Community activity">${ic('bookmark')}</button><button class="icb" data-a="newpost" aria-label="New post">${ic('pen')}</button>`;
 const score=p=>(X.follow.includes(p.u)?3:0)+(X.liked.includes(p.i)?1:0)+X.picks.topics.filter(k=>TOPICS.find(x=>x[0]===k)[2].includes(p.i)).length*2+p.l/100;
 const km=p=>parseFloat(p.dist),list=t==='near'?all.sort((a,b)=>km(a)-km(b)):t==='follow'?all.filter(p=>X.follow.includes(p.u)):all.sort((a,b)=>score(b)-score(a));
 const body=t==='mine'?(X.myposts.length?X.myposts.map((p,i)=>myCard(p,i,true)).join(''):`<div class="emptyst" style="padding-top:44px"><div class="eh">${ic('pen')}</div><b>Nothing posted yet</b><button class="btn" style="width:auto;padding:0 22px" data-a="newpost">Write a post</button></div>`)
  :`${t==='you'?picksCard()+X.myposts.slice(0,1).map((p,i)=>myCard(p,i)).join(''):''}${list.length?list.map((p,k)=>{const w=t==='you'&&pk.find(x=>x.i===p.i);return nbCard(p,k,w?w.why:'')}).join(''):`<div class="empty">${t==='follow'?'Follow someone from Nearby to see them here.':'Every post is hidden. Restore them from Reduced recommendations.'}</div>`}`;
 return `${S.mode==='pro'?TH('Community','',`<span class="row" style="gap:8px">${tools}</span>`):`${backbar(tools)}<h1>Community</h1>`}
 ${seg2([['you','For you'],['near','Nearby'],['follow','Following'],['mine','Mine']],t,'comtab','margin-top:14px')}
 ${body}`};

/* ---------- P107 Daily Picks ---------- */
V['picks']=()=>{const K=X.picks,l=picksOf();return `${H('Daily picks')}
 <div class="list" style="margin-top:16px"><div class="li"><div class="sp t">Deliver every morning</div>${tg(K.on,'pkon','Daily picks')}</div></div>
 <div class="glabel">What you like</div>
 <div class="tpg">${TOPICS.map(([k,n,p],i)=>{const on=K.topics.includes(k);return `<button class="${on?'on':''}" style="--i:${i}" data-a="pktopic:${k}" aria-pressed="${on}">${im(POSTS[p[0]].img,'','s')}<span>${n}</span>${on?`<i>${ic('check')}</i>`:''}</button>`}).join('')}</div>
 <div class="glabel">Arrives at</div>
 <div class="pkt" role="radiogroup" aria-label="Delivery time">${PTIMES.map((t,i)=>`<button role="radio" aria-checked="${K.time===t}" class="${K.time===t?'on':''}" data-a="pktime:${t}"><i style="--h:${i/(PTIMES.length-1)}"></i><span>${t}</span></button>`).join('')}</div>
 ${l.length?`<div class="sec"><h2>This morning</h2><button class="lnk" data-a="pktest">Preview the alert</button></div><div class="list">${l.map(p=>`<button class="li" data-a="post:${p.i}">${pf(POSTS[p.i].img)}<div class="sp t ser">${POSTS[p.i].u}</div><span class="chev">${ic('right')}</span></button>`).join('')}</div>`:''}
`};

/* ---------- P108 New Post ---------- */
const drPrev=()=>{const d=X.dr;return `<div class="dpv">${d.img?`<div class="pf" style="height:300px">${pim(d.img)}</div>`:''}<div class="row pwho">${avatar(X.nick||'Y',50)}<div class="sp"><b class="ser" data-nt>${esc(X.nick)}</b>${d.place&&d.loc&&!isHome(d.loc)?`<div class="one">${esc(areaOf(d.loc))}</div>`:''}</div></div><p class="ser ${d.img?'pcap':'ptx'}" id="dpc" ${d.cap?'data-nt':''} style="white-space:pre-line">${d.cap?esc(d.cap):'<span class="faint">Your words appear here</span>'}</p></div>`};
V['compose']=()=>{const d=X.dr,src=d.src||(d.img?/^data:/.test(d.img)?'up':'j':'t'),js=allE().filter(e=>e.img),home=isHome(d.loc),ok=d.cap.trim()||d.img;
 return `${backbar(`<button class="btn sm acc" id="drgo" data-a="drpost" ${ok?'':'disabled'}>Post</button>`,'Cancel')}<h1>New post</h1>
 <textarea class="ink" id="drcap" rows="5" maxlength="400" style="margin-top:14px" placeholder="What did you notice?" aria-label="Post text">${esc(d.cap)}</textarea>
 ${seg2([['j','From journal'],['up','Upload'],['t','Text only']],src,'drsrc','margin-top:8px')}
 ${src==='j'?`<div class="jpk hscr">${js.map(e=>`<button class="${d.img===e.img?'on':''}" data-a="drpick:${e.id}" aria-pressed="${d.img===e.img}" aria-label="${esc(e.title)}">${pf(e.img)}</button>`).join('')}</div>`:src==='up'?`<button class="upb" data-a="drup">${ic('img')}<b class="sp">${d.src==='up'&&d.img?'Choose another photo':'Choose a photo'}</b></button>`:''}
 <input type="file" id="drf" accept="image/*" hidden>
 <div class="list" style="margin-top:14px"><div class="li"><span class="ico">${ic('pin')}</span><div class="sp"><div class="t">Show the area</div>${home||!d.loc?`<div class="d">${home?'Written at home. Home is never shown':'This post has no place'}</div>`:''}</div>${home||!d.loc?'':tg(d.place,'drplace','Show the area')}</div></div>
 <div class="glabel">How it will look</div>${drPrev()}
`};

// drawing to a canvas also drops everything the file knew about time, camera and place
const imgOf=async b=>{const u=URL.createObjectURL(b),i=new Image;i.src=u;try{await i.decode()}finally{URL.revokeObjectURL(u)}return i};
async function shrink(f){f=await still(f);const i=await imgOf(f).catch(async()=>imgOf(await asJpeg(f))),k=Math.min(1,1080/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(i,0,0,c.width,c.height);const w=c.toDataURL('image/webp',.78);return /^data:image\/webp/.test(w)?w:c.toDataURL('image/jpeg',.8)}
const comActs={
 comtab:t=>{X.comTab=t;delAsk=null;rr()},
 newpost:()=>{if(X.dr.from)X.dr={cap:'',img:null,loc:'',place:false};go('compose')},
 sharelife:()=>{const t=document.getElementById('lt'),b=document.getElementById('lb');if(t)X.lifeTitle=t.value;if(b)X.lifeBody=b.value;const smp=leSmp(),full=(X.lifeTitle+'\n\n'+X.lifeBody).trim(),d=X.dr,on=()=>{X.dr={cap:full.slice(0,400),img:smp?'rain':X.lePic,loc:smp?'Southgate Lane · Corner Café':X.lePl||'',place:false,src:smp||X.lePic?'j':'t',from:'life'};go('compose');if(full.length>400)toast('The first 400 characters were taken')};
  if(!d.from&&(d.cap.trim()||d.img)){ask('Replace your post draft?','The one you were writing is not posted yet.','Replace it',on);return}on()},
 drsrc:s=>{const d=X.dr;X.dr={...d,from:undefined,src:s,img:s===d.src?d.img:null,loc:s==='j'?d.loc:'',place:false};rr();if(s==='up')comActs.drup()},
 drpick:id=>{const e=byId(id),d=X.dr,off=d.img===e.img;X.dr={...d,from:undefined,img:off?null:e.img,loc:off?'':e.loc,place:false};keepTop=true;rr()},
 drplace:()=>{X.dr={...X.dr,place:!X.dr.place};rr()},
 drup:()=>{const f=document.getElementById('drf');f&&f.click()},
 drpost:()=>{const d=X.dr;if(!d.cap.trim()&&!d.img)return;if(!addPost(d)){toast('This phone is full. The post was not kept');return}X.dr={cap:'',img:null,loc:'',place:false};X.comTab='mine';delAsk=null;
  const i=S.stack.lastIndexOf('community');S.stack=i>=0?S.stack.slice(0,i+1):[...S.stack.slice(0,-1),'community'];dir='pop';save();render(true);islPing('Posted to Community','Demo: nothing was sent')},
 mylike:id=>{const p=myPost(id);p.me=!p.me;rr()},
 mydel:id=>{if(delAsk!==id){delAsk=id;rr();clearTimeout(comActs.h);comActs.h=setTimeout(()=>{if(delAsk===id){delAsk=null;if(cur()==='community')rr()}},3200);return}clearTimeout(comActs.h);delAsk=null;X.myposts=X.myposts.filter(p=>p.id!==id);rr();toast('Post deleted')},
 pkon:()=>{X.picks={...X.picks,on:!X.picks.on};rr();if(X.picks.on)toast('Demo: no reminder is sent')},
 pktopic:k=>{const t=X.picks.topics.slice(),was=X.picks.on;tgl(t,k);if(t.length>5){toast('Five is the limit. Let one go first');return}X.picks={...X.picks,topics:t,on:t.length?X.picks.on||X.picks.topics.length===0:X.picks.on};rr();if(X.picks.on&&!was)toast('Demo: no reminder is sent')},
 pktime:t=>{X.picks={...X.picks,time:t};rr()},
 pktest:()=>islPing('Your three for this morning',picksOf().map(p=>POSTS[p.i].u).join(', '),'sun')};
ph.addEventListener('input',e=>{if(e.target.id!=='drcap')return;const v=X.dr.cap=e.target.value;delete X.dr.from;save();const p=document.getElementById('dpc');p.toggleAttribute('data-nt',!!v);if(v)p.textContent=v;else p.innerHTML='<span class="faint">Your words appear here</span>';document.getElementById('drgo').disabled=!v.trim()&&!X.dr.img});
ph.addEventListener('change',async e=>{if(e.target.id!=='drf'||!e.target.files[0])return;const k=await addPic(e.target.files[0]);if(!k)return;const was=X.dr.src==='up'&&X.dr.img;X.dr={...X.dr,from:undefined,img:k,src:'up',loc:'',place:false};picFree(was);rr()});
