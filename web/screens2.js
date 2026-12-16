/* ---------- P17 Lifestyle Note Editor ---------- */
V['editor-life']=()=>`${backbar(`<button class="lnk" data-a="sharelife">${ic('share','style="width:15px;height:15px"')} Share to community</button>`)}
 ${leSmp()?'':leHead()}
 ${ttlBox('lt',X.lifeTitle,ttlGs()?'gs':'','Title')}
 <button class="lnk" id="ltnew" data-a="lifetitle" ${leSmp()||leIdeas().length?'':'hidden'}>${ic('refresh')}${leSmp()||X.lifeTitle?'Use another':'Suggest a title'}</button>
 <textarea class="ed ${X.lifeAi?'gsi':''}" id="lb" aria-label="Body" placeholder="What do you want to keep?" style="min-height:${leSmp()?270:220}px;margin-top:10px">${esc(X.lifeBody)}</textarea>
 <div class="row" style="gap:8px;margin-top:12px">${[...leSmp()?['Rewrite warmer']:[],'Make shorter','Add the weather'].map(t=>`<button class="chip2" data-a="rew:${t}">${t}</button>`).join('')}</div>
 ${leSmp()?'':leMore()}
 <button class="tagl" data-nt data-a="tagsfor:life" aria-label="Manage tags">${X.tags.life.map(t=>`<span>#${esc(t)}</span>`).join('')}<span>${ic('tag')}</span></button>
 ${leSmp()?`<div class="sec"><h2>Suggested link</h2></div>
 <div class="lnkcard ${X.lifeLink==='on'?'ok':X.lifeLink==='off'?'no':''}">${X.lifeLink==='pending'?`<div class="row"><span class="ico2">${ic('route')}</span><div class="sp"><b class="ser">16:52 walk · 1.3 km</b></div></div><div class="acts" style="margin-top:16px"><button class="btn sm" data-a="lifelink:on">Link walk</button><button class="btn sm line" data-a="lifelink:off">Dismiss</button></div>`:`<div class="row">${ic(X.lifeLink==='on'?'link':'x')}<span class="sp">${X.lifeLink==='on'?'Walk linked by you':'Dismissed. Nothing linked.'}</span><button class="lnk" data-a="lifelink:pending">Undo</button></div>`}</div>`:''}
 <button class="btn acc" style="margin-top:18px" data-a="lifesave">Save note</button>
 ${leSmp()?`<div class="sec"><h2>Today’s assets</h2><button class="lnk" data-a="go:sources">Manage ${ic('right','style="width:14px;height:14px"')}</button></div>
 <div class="mini3">${['rain','coffee','street'].map(k=>pf(k)).join('')}</div>`:''}`;
// a title can run over two lines, so it is a text box that grows; Enter leaves it
const ttlBox=(id,v,c='',hint='')=>`<textarea class="ttlin ${c}" id="${id}" rows="${v.length>16?2:1}" aria-label="Title" placeholder="${hint}" enterkeyhint="done">${esc(v)}</textarea>`;
// a title Lumina proposed stays in its voice until you type in it
const ttlGs=()=>!!X.lifeTitle&&[...TITLES,'Second Latte, Same Window','Streetlamps Through the Glass',...leSmp()?[]:leIdeas()].includes(X.lifeTitle);

/* ---------- P19 Sync Conflict ---------- */
V['sync-conflict']=()=>{const c=X.conflict,own=c?X.cfl:X.formalBody;
 const vcard=(k,dev,time,ex,diff,on)=>`<button class="card vcard ${c===k?'on':''}" data-a="conflict:${k}"><div class="row"><span class="ico2">${ic(k==='local'?'phone':'cloud')}</span><b class="sp">${k==='local'?'Local version':'Cloud version'}</b>${c===k||c==='both'?chk(true):''}</div><p class="ser">${ex}</p></button>`;
 return `${H('Sync conflict')}
 <p class="one" style="margin:14px 0 22px">Both sides edited “The Long Way Home”</p>
 ${vcard('local','This device','Today 18:42',own?esc(own):'Rain stopped right as I left, so I took the river path instead of the bus. <mark class="add">The water filled with scattered light.</mark>','+2 sentences')}
 ${vcard('cloud','iPad','Nov 14, 22:10','Rain stopped right as I left. <mark class="del">I waited under the bridge</mark> until the lights came on.','1 sentence changed')}
 <div class="grid1" style="margin-top:16px"><button class="btn ${c==='local'?'acc':''}" data-a="conflict:local">Keep local version</button><button class="btn ${c==='cloud'?'acc':'line'}" data-a="conflict:cloud">Keep cloud version</button><button class="btn ${c==='both'?'acc':'ghost'}" data-a="conflict:both">Keep both</button></div>
`};

/* ---------- P20 Linked Assets ---------- */
V['sources']=()=>{const L=X.linked;const rows=[['photos',tPrint(['night','rain','river']),'Photos'],['voice',tSound(15,2),'Voice'],['loc',tMap('prom'),'Location'],['text',tNote('Rain stopped right as I left. Took the river path'),'Text']];
 return `${H('Linked assets')}
 <div style="margin:22px 0 14px">${cover('night','The Long Way Home','',300)}</div>
 <div class="list tobl">${rows.map(([k,i,t])=>`<button class="li" data-a="linkas:${k}">${i}<div class="sp"><div class="t">${t}</div></div>${chk(L[k])}</button>`).join('')}</div>`};

/* ---------- P21 Voice Asset ---------- */
V['audio']=()=>`${SK('Voice asset',`${plWave('memo',48,120,'big')}
 <div class="row" style="align-items:flex-end"><span class="sp">${plBtn('memo','pbt big')}</span><span class="fig" style="--fs:96px">${plTime('memo')}</span></div>`)}
 <h2 class="ser" style="font-size:37px;line-height:1;margin:26px 0 0;font-weight:400">Willow River Promenade</h2>
 ${S.voice==='done'?`<p class="ser lead" style="margin:26px 0 8px">${vtxt.done}</p>`:`<p class="one" style="margin:24px 0 8px">Not transcribed</p>`}
 <div class="row" style="margin-top:16px"><button class="btn line" data-a="go:sources">Manage links</button><button class="btn" data-a="go:capture-hub">Capture session</button></div>`;

/* ---------- P22 Choose Photo ---------- */
V['gallery']=()=>{const note=X.gp!=='cover',ci=X.gp.startsWith('cap')?X.gp.slice(3):null,at=ci!==null?X.capPics[ci]:note?X.lePic:X.cover||shrOf().p[0],ks=[...new Set([...Object.keys(S.pics||{}).reverse(),'night','rain','river','oldtown','street','coffee','ginkgo','pier','trail','bike','books','balcony',...note?['tulips','library','bread','pottery','desk','straw','tiger']:[]])].filter(k=>PH[k]);
 return `${H('Choose photo','',`<button class="lnk" data-a="gpown">Your own</button><input type="file" id="gpf" accept="image/*" hidden>`)}
 <div class="pgrid">${ks.map((k,i)=>`<button class="${at===k?'on':''}" style="--i:${i}" data-a="gpick:${k}" aria-pressed="${at===k}">${pf(k)}${at===k?`<span class="pick">${ic('check')}</span>`:''}</button>`).join('')}</div>`};

/* ---------- P23 Manage Tags ---------- */
V['tags']=()=>{const t=X.tags[X.tagFor];
 return `${H('Manage tags')}
 <form class="addbar" data-f="tagadd" style="margin-top:16px"><span class="faint" style="padding-left:6px">#</span><input id="tgi" placeholder="New tag" aria-label="New tag" autocomplete="off"><button class="btn sm acc" type="submit">Add to this note</button></form>
 <div class="sec"><h2>Added</h2></div>
 <div class="chips">${t.map((x,i)=>`<button class="tagx" style="--i:${i}" data-a="tagrm:${esc(x)}">#${esc(x)}${ic('x','style="width:17px;height:17px"')}</button>`).join('')||'<span class="one sub">No tags yet.</span>'}</div>`};

/* ---------- P25 Old Town Walk ---------- */
V['event']=()=>`${H('Old Town Walk')}
 <div style="margin-top:22px">${cover('oldtown','Passed through 3 times')}</div>
 <div class="sec"><h2>Related entries</h2></div>
 <div class="list">${['e2','e5','e15'].map(id=>erow(byId(id))).join('')}</div>`;

/* ---------- posts (the P26 screen is in community.js) ---------- */
const POSTS=[
 {u:'Sam',img:'street',place:'Riverside · Linden District',dist:'2.1 km away',cap:'In the alley behind the old cinema, right after the rain. Every puddle had its own streetlight.',l:48,c:6},
 {u:'Jordan',img:'books',place:'North Park · Morning reading nook',dist:'2.6 km away',cap:'Found a bench where the sun arrives at 8:10 exactly. Brought the book I keep failing to finish.',l:31,c:4},
 {u:'Mina',img:'oldtown',place:'Old Town · Market Street',dist:'3.4 km away',cap:'Saturday lights strung over the lane. The bakery stayed open late for once.',l:72,c:11},
 {u:'Theo',img:'pier',place:'East Shore Pier',dist:'5.0 km away',cap:'Low tide, two of us, one thermos. We stayed until the orange was gone.',l:55,c:7}];
const avatar=portraitOf; // lumen.js

/* ---------- P27 Post Options ---------- */
V['post-options']=()=>{const p=POSTS[X.post];const i=X.post;const rl=X.later.includes(i),sv=X.saved.includes(i);
 return `${H('Post options')}
 <div class="pf" style="height:330px;margin-top:22px;border-radius:var(--r)">${im(p.img)}</div>
 <div class="row" style="margin-top:18px;gap:14px">${avatar(p.u,52)}<b class="sp ser" style="font-size:29px;font-weight:400">${p.u}</b></div>
 <p class="ser" style="font-size:25px;line-height:1.26;margin:14px 0 0">${p.cap}</p>
 <div class="act3">${[['later','book',rl?'Remove':'Read later',rl],['save','bookmark',sv?'Unsave':'Save',sv],['share','share','Share',false]].map(([k,ico,l,on])=>`<button class="${on?'on':''}" data-a="popt:${k}"><span>${ic(ico)}</span>${l}</button>`).join('')}</div>
 <div class="list" style="margin-top:16px">${li('eyeoff','Show less like this','','','popt:less')}${li('bookmark','Community activity','','','go:collection5')}</div>`};

/* ---------- P28–P31 Community lists ---------- */
V['collection5']=()=>`${H('Community activity')}
 <div class="list" style="margin-top:16px">${li('chat','Whisper wall','','','go:tree-hole')}${li('book','Read later','',String(X.later.length),'go:later5')}${li('bookmark','Saved posts','',String(X.saved.length),'go:saved5')}${li('eyeoff','Reduced recommendations','',String(X.hidden.length),'go:less5')}</div>`;
const plist=(arr,act)=>arr.length?`<div class="favs">${arr.map((i,k)=>{const p=POSTS[i];return `<div class="favc" style="--i:${k}"><button data-a="${act}:${i}">${im(p.img)}<span class="sh"></span><span class="ser">${p.place.split(' · ')[0]}</span></button></div>`}).join('')}</div>`:`<div class="emptyst"><div class="eh">${ic('bookmark')}</div><b>No items yet</b><button class="btn sm" style="margin-top:18px" data-a="go:community">Open community</button></div>`;
V['later5']=()=>`${H('Read later')}${plist(X.later,'post')}`;
V['saved5']=()=>`${H('Saved posts')}${plist(X.saved,'post')}`;
V['less5']=()=>`${H('Reduced recommendations')}${plist(X.hidden,'restore')}`;

/* ---------- P32 Whisper Wall ---------- */
// a directory of free lines in most countries; it opens in the phone's own browser
const HELPLINE='https://findahelpline.com',helpCard=`<div class="help">${ic('chat')}<div class="sp"><b>Need someone to listen?</b><div>Free support lines, country by country.</div></div><button class="btn sm" data-a="web:${HELPLINE}">Find a line</button></div>`;
const WH=[['Slow Mornings','18 min ago','Early autumn','No alarm, a window cracked open, the radiator ticking. I let the coffee go cold on purpose.'],['Unsent Words','1 hr ago','Deleted it again','Deleted the same message for the third time. Maybe some words are meant to stay drafts.'],['Late Night','1 hr ago','Corner store','Said goodnight to the corner store cat. It did not say it back, which felt fair.'],['Slow Mornings','2 hr ago','No plans','No alarm set today. The light got to decide when I woke up.']];
V['tree-hole']=()=>{const all=[...X.whispers.map((w,k)=>[w[0],'now',w[1],w[2],k]),...WH].filter(w=>X.wh==='All'||w[0]===X.wh);
 return `${SK('Whisper wall',`<form class="whin" data-f="whadd"><textarea id="whi" placeholder="Say it here. No name, no photo." aria-label="Anonymous note"></textarea><div class="row"><span class="sp"></span><button class="btn sm" type="submit">${ic('send')}Post</button></div></form>`)}
 <div class="cats" style="margin-top:20px">${['All','Slow Mornings','Unsent Words','Late Night'].map(t=>`<button class="${X.wh===t?'on':''}" data-a="wh:${t}">${t}</button>`).join('')}</div>
 ${all.length?'':helpCard}
 <div class="whl">${all.map((w,i)=>`${i===Math.min(2,all.length-1)?helpCard:''}<div class="wcard" style="--i:${i}"><p class="ser" ${w[4]!==undefined?'data-nt':''}>${esc(w[3])}</p><div class="row" style="margin-top:18px;gap:10px">${w[4]!==undefined?`<button class="rx" data-a="whdel:${w[4]}">${ic('trash')}Take it back</button>`:[['hug','heart','Hug'],['me','smile','Me too']].map(([k,i,l])=>{const on=(X.wrx[w[2]]||[]).includes(k);return `<button class="rx ${on?'on':''}" data-a="rxw:${k},${esc(w[2])}" aria-pressed="${on}">${ic(i)}${l}</button>`}).join('')}</div></div>`).join('')}</div>`};

/* ---------- P33 Note Assistant ---------- */
V['assistant-tools']=()=>`${H('Note assistant')}
 ${X.asl?`<button class="lit rowc" data-a="asback"><span class="ser sp">3 new photos in Old Town</span>${ic('right')}</button>`:`<div class="lit asug"><div class="fan">${['oldtown','street','night'].map(k=>`<i>${im(k,'','s')}</i>`).join('')}</div>
  <div class="ser">3 new photos in Old Town. Turn them into today’s journal?</div>
  <div class="row" style="margin-top:20px"><button class="btn" data-a="go:capture-hub">Write today’s journal</button><button class="btn line" style="flex:none;width:auto;padding:0 24px" data-a="aslater">Later</button></div></div>`}
 <div class="chips" style="margin-top:16px">${[['Summarize my week','go:week'],['Find a place','tab:map'],['Polish draft','go:editor-life'],['Plan a walk','go:walk']].map(([t,a],i)=>`<button style="--i:${i}" data-a="${a}">${t}</button>`).join('')}</div>
 <button class="askbar" data-a="go:assistant-chat">${ic('chat')}<span class="sp">Ask anything about your atlas…</span>${ic('send')}</button>
 <div class="sec"><h2>Recent notes</h2><button class="lnk" data-a="tab:journal-calendar">Show all</button></div>
 <div class="list">${[byId('e2'),byId('e5'),byId('e0')].map(e=>erow(e)).join('')}</div>`;

/* ---------- P34 Smart Note Chat ---------- */
const TITLES=['Rainy Walk Home','The River Kept the Lights','A Longer Route, On Purpose','After the Rain, Before Dinner'];
V['assistant-chat']=()=>`${backbar('','Assistant')}
 <div class="chat">
  <div class="bub me" style="--i:0">What should I write about today?</div>
  <div class="bub ai" style="--i:1">Raindrops on the window made the evening streetlights feel softer. You took the long way home by the river, so start there.</div>
  <div class="card bubc selc" style="--i:2">${pf('rain')}<div class="ser">The Long Way Home</div></div>
  <div class="card bubc" style="--i:3"><h3>Writing outline</h3><ol class="ol">${['The longer route, chosen because the rain stopped','Streetlights coming on, one by one, on the water','What you heard: the 0:42 voice memo','Arriving home lighter than you left'].map(t=>`<li>${t}</li>`).join('')}</ol></div>
  <div class="card bubc" style="--i:4"><div class="row"><h3 class="sp">Title ideas</h3><button class="lnk" data-a="titlenext">${ic('refresh')}Refresh</button></div>
   ${[0,1].map(k=>{const t=TITLES[(X.titleIdx+k)%TITLES.length];return `<button class="tpick" data-a="titlepick:${t}"><span class="gs">${t}</span>${ic('right','style="width:14px;height:14px"')}</button>`}).join('')}</div>
  ${X.chat.map((m,i)=>{const e=m[2]&&byId(m[2]);return `<div class="bub ${m[0]}" ${m[0]==='me'?'data-nt':''} style="--i:${i}">${esc(m[1])}</div>${e?`<button class="card bubc selc" style="--i:${i}" data-a="open:${e.id}">${e.img?pf(e.img):tNote(e).replace('style=""','style="--ts:84px"')}<div class="ser">${esc(e.title)}</div></button>`:''}`}).join('')}
  ${X.chat.length&&X.chat[X.chat.length-1][0]==='me'?`<div class="bub ai typing"><i></i><i></i><i></i></div>`:''}
 </div>
 <form class="composer" data-f="chatsend"><select id="ctone" aria-label="Tone">${['Warm','Concise','Documentary'].map(t=>`<option ${X.chatTone===t?'selected':''}>${t}</option>`).join('')}</select><input id="cin" placeholder="Message" autocomplete="off" aria-label="Message"><button class="sendb" type="submit" aria-label="Send">${ic('send')}</button></form>`;

