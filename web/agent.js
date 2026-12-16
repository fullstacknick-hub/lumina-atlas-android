/* ================= Lumen, the personal agent (P101, P102) =================
   There is no model behind this. Observations are counted from the journal in this page, and replies are chosen by simple rules;
   every one links to the entries it used. A source switched off in X.ag.src is not looked at. The vault has no switch: nothing here can reach it. */
const AGS=[['journal','Journal text','Titles, notes and tags','text'],['history','Earlier months','September and October','clock'],['photos','Photos','Which notes have one, not what is in them','img'],['places','Places','Named places. Home is only “home”','pin'],['weather','Weather','The sky over each note, and today’s','cloudsun'],['workouts','Workouts','Distance, time and route names','run'],['health','Health summary','Sleep and heart rate, daily totals','pulse']];
const agSrc=k=>X.ag.src[k]!==false;
const agE=()=>!agSrc('journal')?[]:agSrc('history')?allE():S.entries;
const agHas=re=>agE().filter(e=>re.test(e.title+' '+e.body+' '+e.tags.join(' ')+(agSrc('places')?' '+e.loc:'')));
const avgW=l=>l.length?Math.round(wordsIn(l)/l.length):0;
const isRain=e=>/rain/i.test(e.wx||'')||e.cats.includes('Rain');
const daysTo=(a,b)=>Math.round((dateOf(b)-dateOf(a))/864e5);
// each returns null when its evidence is not there, so nothing is claimed that the journal doesn't show
const OBS=[
 {k:'rain',n:'Rain and longer notes',src:['journal','weather'],f(){const l=agE().filter(e=>e.body),r=l.filter(isRain),d=l.filter(e=>!isRain(e)),a=avgW(r),b=avgW(d);return r.length<3||a<=b?null:{t:`You write more when it rains.`,d:`${a} words on a wet day, ${b} on a dry one. The longest is “${r.sort((x,y)=>words(y.body)-words(x.body))[0].title}”, from ${r[0].d}.`,ev:r.slice(0,4),s:'Rain seems to give you permission to stay put. Is that it, or is it only that there is less to photograph?'}}},
 {k:'clear',n:'Photos under a clear sky',src:['journal','photos','weather'],f(){const l=agE().filter(e=>e.img&&wtOf(e)),c=l.filter(e=>/clear|partly/.test(wtOf(e).c)),r=l.filter(e=>WET.test(wtOf(e).c)||wtOf(e).c==='wet');return l.length<8||c.length<=l.length/2?null:{t:'You reach for the camera when the sky is clear.',d:`${c.length} of your ${l.length} photos were taken under one. Rain got ${r.length}.`,ev:c.slice(0,4),s:'It may only be that good light asks for a picture. On wet days you use more words instead.',act:['go:skies','November skies']}}},
 {k:'grandma',n:'The letter to Grandma',src:['journal','history'],f(){const a=byId('a6'),b=S.entries.find(e=>/letter to Grandma/i.test(e.body));if(!a||!b||!/write to her/.test(a.body))return null;return{t:'You said you should write to her. You did.',d:`It took ${daysTo(a,b)} days, from ${a.d} to ${b.d}.`,ev:[a,b],s:'Plans like that usually slip out of a journal without a word. This one came back.',act:['pcnew:e0','Send a postcard']}}},
 {k:'library',n:'Saturdays at the library',src:['journal','places','history'],f(){const l=agE().filter(e=>/^Old Library/.test(e.loc)),sat=l.filter(e=>e.dw==='Sat'&&e.d.startsWith('Oct')),n=l.filter(e=>e.dw==='Sat'&&e.d.startsWith('Nov'));return sat.length<2||n.length?null:{t:`Your Saturday table has been empty.`,d:`${sat.length} Saturdays in October at the same window. None yet in November.`,ev:l.slice(0,4),s:'You wrote there for hours at a time. It may just be the weather holding, or it may be something you miss.'}}},
 {k:'river',n:'Always back to the river',src:['journal','places'],f(){const l=agHas(/\briver\b/i);return l.length<4?null:{t:'You keep coming back to the river.',d:`It is in ${l.length} notes, the first on ${l.slice().sort((a,b)=>dateOf(a)-dateOf(b))[0].d}.`,ev:l.slice(0,4),s:'It is rarely the plan. It is what you do instead of going straight home.',act:['go:threads','See the thread']}}},
 {k:'move',n:'Workout days are writing days',src:['journal','workouts'],f(){const w=TRN.filter(t=>t.d.startsWith('Nov')),h=w.filter(t=>S.entries.some(e=>e.d===t.d));return h.length<3?null:{t:h.length===w.length?'You have written something on every workout day.':`You wrote on ${h.length} of ${w.length} workout days.`,d:`${h.map(t=>t.d).join(', ')}. Running and cycling first, words after.`,ev:h.map(t=>S.entries.find(e=>e.d===t.d)),s:'It could be the moving that loosens the words, or only that both belong to the same free evening. You would know better than I do.',act:['go:sessions','Workout log']}}},
 {k:'nophoto',n:'When there is no photo',src:['journal','photos'],f(){const l=agE().filter(e=>e.body),a=l.filter(e=>!e.img),b=l.filter(e=>e.img),x=a.filter(e=>/phone|wall|sound|heard|recited|whole way|said|asked/i.test(e.body));return x.length<3?null:{t:'You leave the camera alone when you are listening.',d:`${x.length} of your ${a.length} notes without a photo are about something heard: a voice, a wall, a phone call.`,ev:x.slice(0,4),s:'Pictures for what you saw, sentences for what you heard. That is a quiet kind of rule.'}}}];
const obsOf=o=>o.src.every(agSrc)?o.f():null;
const agSettled=k=>X.ag.kept.includes(k)||X.ag.gone.includes(k)||!!X.ag.fix[k];
const agPending=()=>OBS.filter(o=>!agSettled(o.k)&&obsOf(o));
const agNew=()=>agPending().length>0;
let agFix='';
// what Lumen says is the app's type; anything it quotes from your notes keeps your serif, unless the line was Lumina's own draft
const agQt=s=>esc(s).replace(/“([^”]*)”/g,(q,t)=>S.entries.some(e=>voiceOf(e)==='gs'&&esc(e.body).includes(t.replace(/…$/,'')))?q:`<span class="ser">${q}</span>`);
const evs=l=>`<div class="evs">${l.filter(Boolean).map(e=>`<button data-a="open:${e.id}">${e.img?pf(e.img):tNote(e)}<span><b class="ser">${esc(e.title)}</b></span></button>`).join('')}</div>`;

/* ---------- P101: a room of its own, with three parts: Today, Talk, Memory ----------
   No tab bar. The cross at the top left always leaves; the screen opens out of the light in the bar and closes back into it. */
const agHello=()=>{const n=esc((X.nick||'').split(' ')[0]);return `Good morning${n?', '+n:''}.`};
const agOff=()=>!agSrc('journal');
const agBusy=()=>{const c=X.ag.chat;return c.length>0&&c[c.length-1].r==='me'};
if(agBusy())X.ag.chat.pop(); // the page was closed while it was answering
const agTop=t=>`<header class="agt"><button class="agx" data-a="agclose" aria-label="Close Lumen">${ic('x')}</button><div class="agtabs" role="tablist">${[['today','Today'],['talk','Talk'],['chron','Memory']].map(([k,l])=>`<button role="tab" aria-selected="${t===k}" class="${t===k?'on':''}" data-a="agtab:${k}">${l}</button>`).join('')}</div><button class="agx" data-a="go:agent-bounds" aria-label="What Lumen can read">${ic('shield')}</button></header>`;
const agComposer=ph0=>`<form class="agcomp" data-f="agsend"><input id="agin" placeholder="${ph0}" autocomplete="off" maxlength="200" aria-label="Message Lumen"><button class="agsend" type="submit" aria-label="Send"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5.500M6 11.200l6-6 6 6"/></svg></button></form>`;
// an insight is laid out around its own evidence: the photos and notes it was counted from
const agCard=(o,i)=>{const v=obsOf(o);if(!v)return '';const l=v.ev.filter(Boolean),uniq=l.filter((e,j)=>!e.img||l.findIndex(x=>x.img===e.img)===j),main=uniq.find(e=>e.img),rest=uniq.filter(e=>e!==main).slice(0,2),open=agFix===o.k;
 return `<article class="ins" data-k="${o.k}" style="--i:${i}"><div class="insp ${rest.length?'':'solo'}">${[main,...rest].filter(Boolean).map((e,j)=>`<button class="${e.img?'':'w'}" data-a="open:${e.id}" aria-label="Open ${esc(e.title)}">${e.img?im(e.img,'',j?'s':'l'):`<span class="ser">${esc(firstS(e.body,86))}</span>`}</button>`).join('')}</div>
 <div class="insb"><h2><span class="gs">${v.t}</span></h2><p>${agQt(v.d)}</p>
 ${open?`<form class="agfx" data-f="agfix" data-k="${o.k}"><label class="lbl" for="agfx">What is closer to the truth?</label><textarea class="ink" id="agfx" rows="2" maxlength="160" placeholder="In your own words"></textarea><div class="row" style="margin-top:8px;gap:8px"><button type="button" class="btn sm line" data-a="agfixx">Cancel</button><button class="btn sm" type="submit">Remember this</button></div></form>`
 :`<button class="insm" data-a="agmore:${o.k}">What might it mean?${ic('right')}</button><div class="agr"><button class="k" data-a="agkeep:${o.k}">${ic('check')}Keep</button><button data-a="agwrong:${o.k}">Not quite</button><button data-a="aggo:${o.k}">Let it go</button></div>`}</div></article>`};
const AGQ=[['How was my week?','week'],['When did I last see the sea?','pier'],['What do I write about rain?','rain'],['Do I need an umbrella today?','street'],['What do you know about me?','desk']];
const agAsk=()=>`<div class="agq">${AGQ.map(([q,k],i)=>`<button style="--i:${i}" data-a="agask:${q}">${im(k==='week'?'ginkgo':k,'','s')}<span>${q}</span></button>`).join('')}</div>`;

const agToday=()=>{const p=agPending(),off=agOff();
 return `<section class="agp">${orb(190,{cls:'aghero'})}<h1>${agHello()}</h1></section>
 ${p.length?`<div class="hscr insd" id="insd" aria-label="Things Lumen noticed">${p.map(agCard).join('')}</div><div class="insx" aria-hidden="true">${p.length>1?p.map((_,i)=>`<i class="${i?'':'on'}"></i>`).join(''):''}</div>`
 :`<div class="aghush">${off?`<p>Turn on your journal and I will look for things worth mentioning.</p><button class="btn sm" data-a="go:agent-bounds">Choose sources</button>`:`<p>I will speak when something connects. Until then, ask me anything about your own notes.</p>`}</div>`}
 <div class="agsec"><h2 class="ser">Ask your own notes</h2></div>${agAsk()}
`};

const agTalk=()=>{const c=X.ag.chat,busy=agBusy();
 if(!c.length)return `<section class="agp talk">${orb(150)}<h1>Ask me about your own notes.</h1></section>${agAsk()}`;
 return `<div class="agc" id="agc" role="log" aria-live="polite">${c.map((m,i)=>m.r==='me'?`<div class="agme" ${AGQ.some(q=>q[0]===m.t)?'':'data-nt'} style="--i:${i%4}">${esc(m.t)}</div>`:`<div class="agai" style="--i:${i%4}"><p class="bub ai">${agQt(m.t)}</p>${m.ev&&m.ev.length?`<div class="hscr agev">${m.ev.map(byId).filter(Boolean).map(e=>`<button data-a="open:${e.id}">${e.img?pf(e.img):`<span class="w ser">${esc(firstS(e.body,80))}</span>`}<b class="ser">${esc(e.title)}</b></button>`).join('')}</div>`:''}${m.act?`<button class="insm" data-a="${m.act[0]}">${m.act[1]}${ic('right')}</button>`:''}</div>`).join('')}${busy?`<div class="agthink">${orb(38,{think:1})}<span>Reading back…</span></div>`:`<div class="agrest">${orb(38)}<button class="lnk" data-a="agfresh">Start over</button></div>`}</div>`};

const agMemory=()=>{const A0=X.ag,es=agE(),kept=OBS.filter(q=>A0.kept.includes(q.k)||A0.fix[q.k]);
 return `<section class="agmh"><h1>What I hold on to</h1></section>
 ${kept.length?`<div class="agk">${kept.map((q,i)=>{const fx=A0.fix[q.k],ob=obsOf(q),w=fx||(ob||{}).t||q.n,ev=ob?ob.ev.filter(e=>e&&e.img).slice(0,3):[];return `<article style="--i:${i}">${ev.length?tPrint(ev.map(e=>e.img)):tNote(w)}<div class="sp"><p class="ser" ${fx?'data-nt':''}>${esc(w)}</p></div><button class="icb" data-a="agforget:${q.k}" aria-label="Forget this">${ic('x')}</button></article>`}).join('')}</div>`:`<button class="agnone" data-a="agtab:today">${orb(48)}<b>Nothing yet</b></button>`}
 <div class="agsec"><h2 class="ser">Your months</h2></div>
 ${[10,9,8].map(m=>{const l=es.filter(e=>dateOf(e).getMonth()===m);if(!l.length)return '';const by=l.slice().sort((a,b)=>words(b.body)-words(a.body)),ls=by[0],pic=l.filter(e=>e.img);return `<section class="agm"><button class="agmc" data-a="reportm:${m}" aria-label="${MONL[m]} report">${im(pic.length?pic[0].img:'river','','l')}<span><b class="ser">${MONL[m]}</b></span></button><p class="ser">“${esc(firstS(ls.body,110))}”</p>${evs(by.slice(1,5))}</section>`}).join('')||'<p class="sub" style="padding:0 24px">Turn on your journal to see your months.</p>'}`};
V['agent']=()=>{const t=X.ag.tab==='chron'||X.ag.tab==='talk'?X.ag.tab:'today';
 return `<div class="aga" aria-hidden="true"></div>${agTop(t)}<main class="agb0 t-${t}">${t==='talk'?agTalk():t==='chron'?agMemory():agToday()}</main>${t==='chron'?'':agComposer(t==='talk'&&X.ag.chat.length?'Ask something else':'Ask about your notes')}`};
// the dots under the deck follow the card in view
const agDeck=sc=>{const d=sc.querySelector('#insd'),x=sc.querySelector('.insx');if(!d||!x)return;const f=()=>{const w=d.firstElementChild.offsetWidth+12,n=Math.round(Math.abs(d.scrollLeft)/w);[...x.children].forEach((i,k)=>i.classList.toggle('on',k===n))};d.addEventListener('scroll',f,{passive:true});f()};

/* ---------- P102 ---------- */
const agThumb={journal:()=>tNote(S.entries.find(e=>e.body)||'Today'),history:()=>tPrint(['library','pier']),photos:()=>tPrint(['ginkgo','night','coffee']),places:()=>tMap('prom'),weather:()=>tObj('tmo',`<span class="twx">${ic('cloudsun')}</span>`),workouts:()=>tRoute(0),health:()=>tPulse()};
V['agent-bounds']=()=>`${H('What Lumen can read')}
 <div class="list tobl" style="margin-top:16px">${AGS.map(([k,t,d])=>`<div class="li ${agSrc(k)?'':'offs'}">${agThumb[k]()}<div class="sp t">${t}</div>${tg(agSrc(k),'agsrc:'+k,t)}</div>`).join('')}</div>
 <div class="glabel">Never, and there is no switch</div>
 <div class="list never tobl">${[[tSeal(),'Private vault'],[tObj('tmo',lum(48,{mood:[.8,.3],still:1,k:'nv'})),'Sanctuary and mood diary'],[tNote('What you would not put on a cover'),'Private reflections and plans'],[tMap('home',.12),'Where you live']].map(([i,t])=>`<div class="li">${i}<div class="sp t">${t}</div></div>`).join('')}</div>
 <div class="glabel">What it has kept</div>
 <div class="list">${li('bookmark','Memories you confirmed','',`<span class="num">${X.ag.kept.length+Object.keys(X.ag.fix).length}</span>`,'agtab:chron')}<div class="li"><span class="ico">${ic('eyeoff')}</span><div class="sp t">Topics you let go</div>${X.ag.gone.length?`<button class="lnk" data-a="agback">Bring back</button>`:''}<span class="v num">${X.ag.gone.length}</span></div></div>
 <button class="btn line" style="margin-top:14px" data-a="agclear">Forget everything and start over</button>
`;

/* ---------- replies ---------- */
// a word at the start of a word; Chinese and Japanese have no such edges
const wordRe=w=>new RegExp((/[^\x00-\u024f]/.test(w)?'':'\\b')+w.replace(/s$/,''),'i');
function agReply(q){const s=q.toLowerCase(),ids=l=>l.slice(0,4).map(e=>e.id),need=(k,n)=>agSrc(k)?null:{t:`You have switched off ${n}, so I can’t look. You can change that under the shield, top right.`,act:['go:agent-bounds','Open boundaries']};
 if(/vault|passport|passcode|password|insurance|\bids?\b/.test(s))return{t:'That lives in your vault, and I can’t see into it. Not the contents, not the titles. You would have to open it yourself.',act:['go:vault','Open the vault']};
 // the sky, before the journal: these questions are about today and the days ahead, not about what you wrote
 const dn=WTDW.findIndex(w=>s.includes(w.toLowerCase())),wd=/tomorrow/.test(s)?16:dn>0?15+dn:15,tw=wd>15,wh=tw?8:WTNOW.h,dl=wd===16?'Tomorrow':tw?wtDow(wd):'Today';
 if(/golden|sunset|sunrise|best light|blue hour/.test(s))return need('weather','the weather')||(()=>{const w=wtSun(wd).win;return{t:`${tw&&wd>16?'On ':''}${dl} the golden light is from ${hhmm(w[2][1])} to ${hhmm(w[2][2])}, and the blue hour lasts until ${hhmm(w[3][2])}. ${/clear|partly/.test(wtSky(wd,17.3))?'The sky should be clear by then.':'It may be behind cloud.'}`,act:['go:light-today','Today’s light']}})();
 if(/\b(umbrellas?|weather|forecasts?|sunny|dr(y|ier|iest)|snow(s|ed|ing|y)?|cold(er|est)?|warm(er|est|th)?|degrees|temperatures?|bike ride|will it rain|rain (today|tomorrow|later))\b/.test(s)&&!/write|wrote|note/.test(s))return need('weather','the weather')||(()=>{
  const l=WTI[wd][2],p=l.find(x=>x[0]+.01>wh&&WET.test(x[1])),end=p&&l.find(x=>x[0]>p[0]&&!WET.test(x[1])),snow=/snow/.test(s),dry=wtDry();
  if(snow)return{t:'Saturday, for a few hours in the middle of the day. It would be the first of the winter, and it will probably not stay.',act:['wtday:21','See Saturday']};
  if(/bike|sunny|dry day/.test(s)&&dry)return{t:`${wtDow(dry)} looks right: ${WTN[wtMain(dry)].toLowerCase()} all day and ${deg(wtHi(dry))}° by the afternoon.`,act:['wtday:'+dry,'See '+wtDow(dry)]};
  if(tw){const wet=WET.test(wtSky(wd,wh))||p;return{t:`${dl}: ${/umbrella|rain/.test(s)?(wet?'yes. ':'no. '):''}${wtSay(wd,wh)}, with ${deg(wtHi(wd))}° at the warmest.`,act:['wtday:'+wd,'See '+wtDow(wd)]}}
  return{t:p?`${/umbrella/.test(s)?'Yes, if you are out after lunch. ':''}Dry until ${hhmm(p[0])}, then rain${end?` until about ${hhmm(end[0])}`:' into the night'}. ${deg(wtTemp(wd,wh))}° now, ${deg(wtHi(wd))}° at the warmest.`:`${/umbrella/.test(s)?'No. ':''}${wtSay(wd,wh)}, with ${deg(wtHi(wd))}° at the warmest.`,act:['go:weather','Weather']}})();
 const j=need('journal','your journal');
 if(/\b(sleep|slept|sleeping|heart|hr|tired)\b/.test(s))return need('health','the health summary')||{t:'Last night was 7 h 24 min, and Sunday’s run averaged 146 bpm. I only see daily totals, so I can’t tell you why.',act:['go:health','Health data']};
 if(/\b(runs?|running|ran|pace|workouts?|rides?|riding|hikes?|hiking|exercis(e|es|ed|ing)|training|trained)\b/.test(s))return need('workouts','workouts')||(()=>{const w=TRN.filter(t=>t.d.startsWith('Nov')),km=w.reduce((a,t)=>a+parseFloat(t.km),0);return{t:`${w.length} workouts in November, ${km.toFixed(1)} km in all. The longest was ${w.slice().sort((a,b)=>parseFloat(b.km)-parseFloat(a.km))[0].p}. The latest, along the Willow River, was 6.42 km.`,act:['go:sessions','Workout log']}})();
 if(j)return j;
 if(/know about me|remember|who am i/.test(s)){const k=OBS.filter(o=>X.ag.kept.includes(o.k)).map(o=>(obsOf(o)||{t:o.n}).t),f=Object.values(X.ag.fix);return{t:k.length+f.length?`What you have confirmed: ${[...k,...f].join(' ')} Everything else I count fresh each time.`:`Nothing you haven’t confirmed. I count from ${agE().length} notes each time you ask, and keep only what you tell me to.`,act:['agtab:chron','Open Memory']}}
 if(/\bweek\b/.test(s)){const off=/(last|previous|past) week|week (before|ago)/.test(s)?-1:0,l=weekOf(off).es.slice().sort((a,b)=>whenOf(a)-whenOf(b)),t=l.slice().sort((a,b)=>words(b.body)-words(a.body))[0],a=l[0],z=l[l.length-1];
  if(!l.length)return{t:off?'Nothing from last week. It may have been a quiet one.':'Nothing from this week yet.',act:['write','Write a note']};
  return{t:`${plural(l.length,'note')}${agSrc('places')?` from ${plural(placeCount(l),'place')}`:''}${off?' last week':''}.${l.length>1?` It began with “${a.title}” and ended with “${z.title}”.`:''}${words(t.body)?` You had the most to say about “${t.title}”.`:''}`,ev:ids(l.slice().reverse().filter(e=>e.img)),act:['wkgo:'+off,'Weekly report']}}
 if(/month|november|october|september/.test(s)){const m=/october|(last|previous) month/.test(s)?9:/september/.test(s)?8:10;if(m<10&&!agSrc('history'))return need('history','earlier months');const M=monthOf(m),top=tally(M.es,e=>e.cats)[0];if(!top)return{t:`Nothing from ${M.name}.`,act:['write','Write a note']};return{t:`${M.name}: ${plural(M.es.length,'note')}, ${wordsIn(M.es)} words, mostly ${top[0].toLowerCase()}.`,ev:ids(M.es),act:['reportm:'+m,M.name+' report']}}
 if(/^(hi|hello|hey|good (morning|evening))\b/.test(s))return{t:'Hello. I have been reading your last few weeks. Ask about a place, a person or a kind of day.'};
 if(/\bthank(s| you)\b/.test(s))return{t:'You did the writing. I only counted.'};
 const syn={sea:/\bsea\b|pier|shore|tide|beach/i,ocean:/\bsea\b|pier|shore/i,beach:/\bsea\b|pier|shore/i,grandma:/grandma/i,family:/grandma|family/i,rain:/rain/i,coffee:/coffee|latte|café/i,library:/library/i,river:/\briver\b/i,bread:/bread|baguette|bakery|rye/i},stop='what when where which who how did does do was were have has had the and for you your about with last see saw write wrote notes note ever time often many much tell show find any been from that this there can could would should more most into some will'.split(' ');
 const ws=s.replace(/[^\p{L}\s]/gu,' ').split(/\s+/).filter(w=>w.length>2&&!stop.includes(w)),hit=ws.map(w=>[w,agHas(syn[w]||wordRe(w))]).filter(x=>x[1].length).sort((a,b)=>a[1].length-b[1].length)[0];
 if(hit){const l=hit[1].slice().sort((a,b)=>dateOf(b)-dateOf(a)),e=l[0],n=daysTo(e,{d:dkey(TODAY)});return{t:`${/last|when/.test(s)?`The last time was ${e.d}${n?`, ${plural(n,'day')} ago`:', today'}: “${firstS(e.body,110)}”`:`${plural(l.length,'note')} about that. The latest, from ${e.d}: “${firstS(e.body,110)}”`}${l.length>1&&/last|when/.test(s)?` ${l.length-1} more before that.`:''}`,ev:ids(l)}}
 return{t:'I looked and there is nothing in your notes about that. I would rather say so than guess.'}}
function agSay(t){const me=X.ag;me.tab='talk';agFix='';me.chat=[...me.chat,{r:'me',t}].slice(-24);rr();agDown();const who=S.who;setTimeout(()=>{if(S.who!==who||X.ag!==me||!me.chat.length)return;me.chat=[...me.chat,{r:'ai',...agReply(t)}];if(cur()==='agent'){rr();agDown()}else save()},RM()?0:900)}
const agDown=()=>{const sc=ph.querySelector('.scr:not(.leave)');if(sc)requestAnimationFrame(()=>sc.scrollTo({top:sc.scrollHeight,behavior:RM()?'auto':'smooth'}))};
const agTo=t=>{X.ag.tab=t;agFix='';rr();const sc=ph.querySelector('.scr:not(.leave)');if(sc)sc.scrollTop=0;if(t==='talk'&&X.ag.chat.length)agDown()};
const agentActs={
 wkgo:n=>{X.wk=+n;go('week')},
 agtab:t=>{if(cur()!=='agent'){X.ag.tab=t;go('agent');return}if(X.ag.tab!==t)agTo(t)},
 agclose:()=>{if(S.stack.length>1)back();else{dir='pop';S.stack=[root()];save();render(true)}},
 agfresh:()=>{X.ag.chat=[];rr()},
 agkeep:k=>{if(!X.ag.kept.includes(k))X.ag.kept.push(k);rr();toast('Kept in Memory')},
 aggo:k=>{X.ag.gone.push(k);rr();toast('I won’t bring it up again')},
 agwrong:k=>{agFix=k;rr();const n=document.getElementById('agfx');n&&n.focus({preventScroll:true})},
 agfixx:()=>{agFix='';rr()},
 agforget:k=>{X.ag.kept=X.ag.kept.filter(x=>x!==k);delete X.ag.fix[k];rr()},
 agmore:k=>{const o=OBS.find(x=>x.k===k),v=obsOf(o),me=X.ag;me.tab='talk';me.chat=[...me.chat,{r:'me',t:`What might it mean that ${v.t[0].toLowerCase()+v.t.slice(1).replace(/\.$/,"")}?`}].slice(-24);rr();agDown();setTimeout(()=>{if(X.ag!==me)return;me.chat=[...me.chat,{r:'ai',t:v.s,act:v.act}];if(cur()==='agent'){rr();agDown()}else save()},RM()?0:900)},
 agask:q=>agSay(q),
 agsrc:k=>{X.ag.src={...X.ag.src,[k]:!agSrc(k)};rr()},
 agback:()=>{X.ag.gone=[];rr()},
 agclear:()=>{X.ag={...X.ag,kept:[],gone:[],fix:{},chat:[]};rr();toast('Forgotten')}};
ph.addEventListener('submit',e=>{const f=e.target.dataset.f;if(f==='agsend'){e.preventDefault();const i=document.getElementById('agin'),t=i.value.trim();if(!t){nope('agin');return}i.value='';agSay(t);const n=document.getElementById('agin');n&&n.focus({preventScroll:true})}
 if(f==='agfix'){e.preventDefault();const t=document.getElementById('agfx').value.trim(),k=e.target.dataset.k;if(!t){nope('agfx');return}X.ag.fix={...X.ag.fix,[k]:t};agFix='';rr();toast('Thank you. I’ll remember it your way')}});
