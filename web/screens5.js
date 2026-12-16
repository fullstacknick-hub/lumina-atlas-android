/* ================= giving it back (P93–P99) ================= */
/* ---------- shared helpers ---------- */
const dayOf=e=>parseInt(e.d.split(' ')[1]);
const hourOf=e=>{const [h,m]=e.t.split(':').map(Number);return h+m/60};
const placeOf=e=>e.loc.split(' · ')[0];
const weekEntries=()=>S.entries.filter(e=>dayOf(e)>=9&&dayOf(e)<=15);
const photoCount=l=>l.filter(e=>e.img).length;
const placeCount=l=>new Set(l.map(e=>placeOf(e).replace(/^Home .*/,'Home'))).size;
const plural=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
// wrap the words that made the AI suggest a link; silently skipped if the text was edited
const hlt=(s,w)=>{const t=esc(s),k=w?esc(w):'';const i=k?t.toLowerCase().indexOf(k.toLowerCase()):-1;return i<0?t:`${t.slice(0,i)}<mark class="why">${t.slice(i,i+k.length)}</mark>${t.slice(i+k.length)}`};

/* ---------- P93 Threads / P94 Thread ---------- */
const THREADS=[
 {t:'The Lamp on the Desk',sub:'A small repair that keeps coming up',
  ch:[{id:'e9',w:'fix the desk lamp first'},{id:'e8',w:'cleared enough desk space'},{todo:'Fix the desk lamp'}],
  ln:[['Strong','You planned to fix the desk lamp. The next evening’s note is titled “Monday Under the Lamp”.'],['Strong','The same words, “fix the desk lamp”, are in your to-do list.']],
  open:()=>todoBy('Fix the desk lamp').d?'The lamp is fixed. All this story needs is a last line.':'Still open. The lamp is on your list, so this story has no ending yet.'},
 {t:'Letters to Grandma',sub:'Something you have been meaning to send',
  ch:[{id:'e9',w:'mail the postcards next'},{id:'e4',w:'Wrote a letter to Grandma'},{todo:'Mail the postcards to Grandma'}],
  ln:[['Weak','Postcards on Sunday, a letter on Thursday. The first note never says who they were for.'],['Strong','Both name Grandma, and both are about writing to her.']],
  open:()=>todoBy('Mail the postcards to Grandma').d?'The postcards are ticked off. There may be room for one more.':'The letter is written. The postcards are still waiting.',card:'Grandma'},
 {t:'Overheard',sub:'Three voices that were not talking to you',
  ch:[{id:'e19',w:'a tiny meow'},{id:'e14',w:'Even through the wall'},{id:'e1',w:'recited multiplication tables'}],
  ln:[['Weak','Both notes turn on a sound made by someone you never met.'],['Strong','A neighbour practising, then a child reciting. You wrote down what you heard, not what you saw.']],
  open:'You take fewer photos when you are listening. Two of these three have no picture.'},
 {t:'What the River Does',sub:'Two evenings and one headwind',
  ch:[{id:'e18',w:'matched the easy pace'},{id:'e6',w:'Headwind the whole way'},{id:'e2',w:'took the river path'}],
  ln:[['Weak','The riverside path and the bridge are on the same stretch of the Willow River.'],['Strong','GPS puts the bridge and the promenade on one riverside route.']],
  open:'Each time, you took the longer way on purpose.'}];
const lkey=(i,k)=>i+'-'+k;
const lstate=(i,k)=>X.tl[lkey(i,k)]||'ai';
const lcount=i=>THREADS[i].ln.filter((_,k)=>lstate(i,k)==='yes').length;
const lopen=i=>THREADS[i].ln.filter((_,k)=>lstate(i,k)==='ai').length;
const kept=i=>!lopen(i)&&lcount(i)>0;
const threadsFor=id=>THREADS.map((t,i)=>i).filter(i=>!X.thide.includes(i)&&THREADS[i].ch.some(c=>c.id===id));
const todoBy=t=>X.todos.find(x=>x.t===t)||{t,d:false};
// three things hung on one thread. It is dotted while it is Lumina's guess, solid once you agree, and cut where you said no
const PIN=[[64,44],[184,62],[300,38]];
const strand=i=>{const q=(a,b,s)=>[`M${a[0]} ${a[1]}Q${(a[0]+b[0])/2} ${(a[1]+b[1])/2+20} ${b[0]} ${b[1]}`,lstate(i,s)];
 return `<svg class="strand" viewBox="0 0 362 200" aria-hidden="true">${[q([-14,14],PIN[0],0),q(PIN[0],PIN[1],0),q(PIN[1],PIN[2],1),q(PIN[2],[378,8],1)].map(([d,s])=>s==='no'?'':`<path class="${s}" d="${d}"/>`).join('')}${PIN.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5"/>`).join('')}</svg>`};
const hung=(c,k)=>{const at=`style="--x:${(PIN[k][0]/3.62).toFixed(1)}%;--y:${PIN[k][1]}px;--r:${[-4,2.5,5][k]}deg;--i:${k}"`,e=c.todo?null:byId(c.id);return e&&e.img?`<span class="prt" ${at}>${im(e.img,'','s')}</span>`:`<span class="prt pap" ${at}><span class="ser">${esc(e?e.title:c.todo||'')}</span></span>`};
// a story's title is Lumina's until you keep the story
const ttl=i=>kept(i)?THREADS[i].t:`<span class="gs">${THREADS[i].t}</span>`;
const tcard=(i,act='thread:'+i)=>`<button class="tcard" data-a="${act}"><span class="hang">${THREADS[i].ch.map(hung).join('')}${strand(i)}</span><span class="tct ${kept(i)?'ser':''}">${ttl(i)}</span></button>`;
V['threads']=()=>{const vis=THREADS.map((_,i)=>i).filter(i=>!X.thide.includes(i)),sg=vis.filter(i=>!kept(i)),kp=vis.filter(kept);
 return `${H('Threads')}
 ${kp.length?`<div class="sec"><h2>Your stories</h2></div><div class="tlist">${kp.map(i=>tcard(i)).join('')}</div>`:''}
 ${sg.length?`<div class="sec"><h2>Noticed this month</h2></div><div class="tlist">${sg.map(i=>tcard(i)).join('')}</div>`:''}
 ${X.thide.length?`<button class="lnk" style="margin-top:14px" data-a="threadback">Bring back ${plural(X.thide.length,'hidden thread')}</button>`:''}`};
V['thread']=()=>{const i=X.thr,t=THREADS[i],n=lcount(i),at=k=>k%2?22:78;
 const chap=(c,k)=>{if(c.todo){const d=todoBy(c.todo);return `<button class="thc pap" data-a="go:todos"><span class="row" style="gap:14px;align-items:flex-start">${chk(d.d)}<span class="ser thh sp">${esc(d.t)}</span></span></button>`}
  const e=byId(c.id);if(!e)return '';return `<button class="thc ${e.img?'':'pap'}" data-a="open:${e.id}">${e.img?pf(e.img,'','','l'):''}<span class="lbl">${e.d}</span><span class="ser thh">${esc(e.title)}</span><span class="tht">${hlt(e.body,c.w)}</span></button>`};
 const link=k=>{const s=lstate(i,k),[q,why]=t.ln[k];return `<div class="thl ${s}">${s==='no'?'':`<p>${why}</p>`}<div class="row thb">${s==='ai'?`<button class="btn sm" data-a="tlink:${k}:yes">Yes, linked</button><button class="btn sm line" data-a="tlink:${k}:no">Not related</button>`:`<button class="lnk" data-a="tlink:${k}:ai">Undo</button>`}</div></div>`};
 return `${H(ttl(i))}
 <div class="thr">${t.ch.map((c,k)=>{const nx=k<t.ln.length;return `<div class="knot ${nx?lstate(i,k):''}" style="--p:${at(k)}%;--r:${k%2?1.3:-1.5}deg">${nx?`<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M${at(k)} 0C${at(k)} 60 ${at(k+1)} 62 ${at(k+1)} 100" vector-effect="non-scaling-stroke"/></svg>`:''}${chap(c,k)}${nx?link(k):''}</div>`}).join('')}</div>
 <div class="sec"><h2>How it stands</h2></div><p class="gs lead">${typeof t.open==='function'?t.open():t.open}</p>
 ${t.card?`<button class="btn acc" style="margin-top:16px" data-a="pcnew:e0:${t.card}">${ic('send')}Make ${t.card} a postcard</button>`:''}
 ${n?`<div class="sec"><h2>Your last line</h2></div><textarea class="ink" id="tend" rows="3" maxlength="240" placeholder="How would you end it?" aria-label="Your last line">${esc(X.tend[i]||'')}</textarea>`:''}
 <button class="lnk" style="margin-top:16px;color:var(--sub)" data-a="threadhide:${i}">This isn’t a story. Hide it</button>`};

/* ---------- P95 Postcard ---------- */
const PCMAX=180;
// the journal on the card: the one chosen, or the first with a photo
const pcOf=()=>{const e=byId(X.pc.id);return e&&e.img?e:S.entries.find(x=>x.img)||{...entry(''),id:'',img:'ginkgo',title:'North Park',body:''}};
const pcMsg=()=>{const p=X.pc;if(p.msg!==null)return p.msg;const b=pcOf().body||'';if(b.length<=PCMAX)return b;const c=b.slice(0,PCMAX);const s=Math.max(c.lastIndexOf('. '),c.lastIndexOf('? '),c.lastIndexOf('! '));return s>40?c.slice(0,s+1):c.slice(0,c.lastIndexOf(' '))+'…'};
const postmark=e=>{const pl=X.pcPlace?placeOf(e):'Lumina Atlas';return `<svg class="pmk" viewBox="0 0 150 78" aria-hidden="true"><defs><path id="pmarc" d="M12 39 a27 27 0 0 1 54 0"/><path id="pmarc2" d="M8.5 39 a30.5 30.5 0 0 0 61 0"/></defs><g fill="none" stroke="currentColor" stroke-width="1.3"><circle cx="39" cy="39" r="36"/><circle cx="39" cy="39" r="22"/>${[24,34,44,54].map(y=>`<path d="M78 ${y} q9 -7 18 0 t18 0 t18 0 t18 0"/>`).join('')}</g><g fill="currentColor" font-family="Geist,sans-serif" text-anchor="middle"><text font-size="7.6" font-family="Geist,sans-serif" letter-spacing=".3"><textPath href="#pmarc" startOffset="50%">${esc(pl.slice(0,17))}</textPath></text><text font-size="6.4" letter-spacing=".2"><textPath href="#pmarc2" startOffset="50%">${esc(wtTxt(e).slice(0,20))}</textPath></text><text x="39" y="38" font-size="10" font-weight="600">${e.d}</text><text x="39" y="48" font-size="7.5">${e.t}</text></g></svg>`};
V['postcard']=()=>{const p=X.pc,e=pcOf(),m=pcMsg();
 const mine=p.msg!==null||e.edited||e.src==='user';
 return `${SK('Postcard',`<div class="pcw"><button class="pcard ${p.flip?'flip':''}" id="pcard" data-a="pcflip" aria-label="Turn the postcard over">
  <span class="pcf">${frame(X.pcf,`${im(e.img,'','l')}<span class="pct ser">${esc(e.title)}</span>`,esc(e.title))}</span>
  <span class="pcb"><span class="pcm ser" id="pcm" data-nt>${mine?esc(m):`<span class="gs">${esc(m)}</span>`}</span><span class="pcr"><span class="stamp">${im(e.img,'','s')}</span>${postmark(e)}<span class="pca"><small>To</small><span class="ser" id="pcto" ${p.to?'data-nt':''}>${esc(p.to||'Someone')}</span><i></i><i></i></span></span></span></button></div>
 <button class="lnk" style="margin:18px auto -8px;display:flex" data-a="pcflip">${ic('refresh','style="width:18px;height:18px;margin-right:7px"')}Turn it over</button>`)}
 <div class="rel pcs" style="margin-top:22px">${S.entries.filter(x=>x.img).map(x=>`<button class="${x.id===e.id?'on':''}" data-a="pcpick:${x.id}" aria-pressed="${x.id===e.id}" aria-label="Use ${esc(x.title)}">${pf(x.img)}</button>`).join('')}</div>
 <div class="glabel">Frame</div>${framePick(X.pcf,'pcframe',e.img)}
 <div class="sec"><h2>Words</h2></div>
 <textarea class="ink ${mine?'':'gsi'}" id="pcmsg" rows="4" maxlength="${PCMAX}" aria-label="Postcard message">${esc(m)}</textarea>
 <div class="lbl" style="margin-top:8px;text-align:end" id="pcn">${m.length} / ${PCMAX}</div>
 <div class="sec"><h2>Who is it for?</h2></div>
 <div class="field"><input id="pcname" value="${esc(p.to)}" maxlength="22" placeholder="One name" autocomplete="off" aria-label="Recipient"></div>
 <div class="chips" style="margin-top:8px">${['Grandma','Mina','Sam'].map(n=>`<button class="${p.to===n?'on':''}" data-a="pcto:${n}">${n}</button>`).join('')}</div>
 <div class="row" style="margin-top:24px"><div class="sp">Place on the postmark</div>${tg(X.pcPlace,'pcplace','Show place on the postmark')}</div>
 <button class="btn acc" style="margin-top:14px" data-a="pcsend">${ic('send')}<span id="pcgo" data-nt>${Tn('Send to {}',esc(p.to||'…'))}</span></button>

 ${X.sent.length?`<div class="sec"><h2>Made</h2><span class="lbl">${X.sent.length}</span></div><div class="list">${X.sent.map(s=>{const x=byId(s.id)||e;return `<div class="li">${pf(x.img,'width:60px;height:42px;flex:none')}<div class="sp"><div class="t" data-nt>${esc(s.to)}</div><div class="d ser clamp2" data-nt>${esc(s.m)}</div></div></div>`}).join('')}</div>`:''}`};

/* ---------- P96 The Monthly Issue ---------- */
const ICOV=['ginkgo','pier','night','oldtown'];
let issP=0,issT=0;
V['issue']=()=>{const es=S.entries,ct=c=>es.filter(e=>e.cats.includes(c)),q=byId('e3'),q2=byId('e2'),M=monthOf(10),P={kind:'m',key:'m10',es:M.es,M},tb=['e5','e13','e16'].map(byId).filter(Boolean),cov=smpIn(P)?ICOV:[...new Set([...es.filter(e=>e.img).map(e=>e.img),...ICOV])],nd=new Set(es.map(e=>e.d)).size;
 const times=es.slice().sort((a,b)=>hourOf(a)-hourOf(b)),first=times[0],last=times[times.length-1];
 // the two chapters about sample journals are only there while those journals are
 const ch=[...q||q2?[['Rain, twice','',`${pf('rain','height:56%;flex:none;margin:-20px -20px 0','','l')}<h2 class="ser ih" style="margin-top:18px">Rain, twice</h2>${q?`<blockquote class="ser">“${esc(firstS(q.body))}”</blockquote>`:''}<div class="i2"><p class="ser">${q2?esc(firstS(q2.body)):''}</p>${pf('night','height:96px')}</div>`]]:[],
  ...tb.length?[['The morning table','',`<h2 class="ser ih">The morning table</h2><div class="itb">${tb.map(e=>`<button data-a="open:${e.id}">${e.img?pf(e.img,'','','l'):tNote(e)}<span class="lbl num">${e.t}</span><span class="ser">${esc(e.title)}</span></button>`).join('')}</div>`]]:[],
  ['The month in figures','ifg lit',`<h2 class="ser ih">The month in figures</h2><dl>${[[es.length,es.length===1?'note, on one day':nd===1?'notes, all on one day':'notes, over '+nd+' days'],[photoCount(es),'of them began as a photograph'],[placeCount(es),placeCount(es)===1?'place in all':'places, counting home as one'],...first?[[first.t,T('the earliest')+': '+esc(first.title)],[last.t,T('the latest')+': '+esc(last.title)]]:[]].map(([a,b])=>`<div><dt class="ser">${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`],
  ['Closing note','',`<h2 class="ser ih">Closing note</h2><textarea class="ink" id="isnote" rows="7" maxlength="400" placeholder="What do you want to remember about November?" aria-label="Closing note">${esc(X.issNote)}</textarea><div style="flex:1"></div>${emblem(40)}`]],toc=[['In this issue'],...ch];
 const pg=(c,h)=>`<section class="ipg ${c}">${h}</section>`,fol=n=>`<span class="fol lbl">${n}</span>`;
 return `${backbar(`<button class="lnk" data-a="isscover">Change cover</button>`)}
 <div class="iss" id="iss" tabindex="0" aria-label="November issue, swipe or use arrow keys to turn pages">
 ${pg('icv',frame(X.issF,`<div class="icvi">${im(cov[X.iss%cov.length],'','l')}<span class="covsh"></span><div class="ict"><div class="ser imh">Lumina</div><div class="icn" aria-hidden="true">11</div></div><div class="icb2"><div class="ser" ${repEd(P,'title')?'data-nt':''}>${smpIn(P)&&!repEd(P,'title')?'Autumn<br>moves slowly':esc(repOf(P).title)}</div>${lightStrip(Array.from({length:30},(_,i)=>'Nov '+(i+1)),es,'The light of November, day by day')}</div></div>`,'November 2026'))}
 ${pg('',`<h2 class="ser ih">In this issue</h2><div class="itoc">${ch.map(([t],i)=>`<button data-a="isspage:${i+2}"><span class="num">${i+3}</span><span class="ser">${t}</span></button>`).join('')}</div>${pf('library','flex:1;margin-top:18px','','l')}${fol(2)}`)}
 ${ch.map(([,c,h],i)=>pg(c,h+fol(i+3))).join('')}
 </div><div class="gdots" id="issdots">${toc.concat([0]).map((_,i)=>`<i class="${i===issP?'on':''}"></i>`).join('')}</div>
 <div class="glabel">Cover frame</div>${framePick(X.issF,'issframe',cov[X.iss%cov.length])}
 <button class="btn line" style="margin-top:16px" data-a="reportm:10">${ic('pen')}Edit in the November report</button>`};

/* ---------- P97 Light Index (Pro) ---------- */
const HFMT=h=>(h%12||12)+(h<12||h===24?' am':' pm');
// one note as a point of light: a small round print if it has a photo, a sheet of paper if it is words only
const ptSvg=(e,cx,cy)=>{const r=12.5;return `<circle cx="${cx}" cy="${cy}" r="16" fill="transparent"/><g class="pt">${e.img?`<circle cx="${cx}" cy="${cy}" r="${r+1.8}" fill="#fff"/><image href="${srcOf(e.img)}" x="${cx-r}" y="${cy-r}" width="${r*2}" height="${r*2}" preserveAspectRatio="xMidYMid slice"/>`:`<rect x="${cx-7}" y="${cy-9}" width="14" height="18" rx="3" fill="#fff" stroke="rgba(33,32,28,.38)" stroke-width=".75"/><path d="M${cx-3.6} ${cy-3.8}h7.2M${cx-3.6} ${cy}h7.2M${cx-3.6} ${cy+3.8}h4" stroke="#63635e" stroke-width="1.2" stroke-linecap="round"/>`}</g>`};
// the month laid across one day: left is early morning, right is midnight, and the ground is as bright as that hour (--day and --night in light.css)
const SKYAT=[[6,.3],[8.5,.75],[12,1],[15.5,.75],[18.5,.3],[21,.08],[24,0]].map(([h,k])=>[h,`color-mix(in oklab,var(--day) ${k*100}%,var(--night))`]);
V['light-index']=()=>{const es=S.entries.slice().sort((a,b)=>dayOf(a)-dayOf(b)||hourOf(a)-hourOf(b)),sel=byId(X.lix)||es[es.length-1];
 const parts=[['Morning',0,11],['Afternoon',11,17],['Evening',17,24]].map(([n,a,b])=>{const l=es.filter(e=>hourOf(e)>=a&&hourOf(e)<b);return {n,l,t:l.length,p:photoCount(l)}});
 const share=p=>p.t?p.p/p.t:0,head=share(parts[0])>share(parts[2])?'You photograph mornings and write evenings.':'You reach for the camera at every hour.';
 const W=402,RH=27,T=46,x=h=>26+(h-6)/18*(W-46),y=d=>T+(d-.5)*RH,H2=T+15*RH+46,pt=e=>[+x(hourOf(e)).toFixed(1),y(dayOf(e))];
 return `${H('Light index')}
 <div class="ser lead" style="margin-top:14px">${head}</div>
 <div class="lixw"><svg class="lix" viewBox="0 0 ${W} ${H2}" width="100%" role="group" aria-label="Notes by day and time of day, November 1 to 15">
  <defs><linearGradient id="dayl">${SKYAT.map(([h,c])=>`<stop offset="${(x(h)/W).toFixed(3)}" style="stop-color:${c}"/>`).join('')}</linearGradient></defs>
  <rect class="dayl" width="${W}" height="${H2}" fill="url(#dayl)"/>
  <polyline class="path" points="${es.map(e=>pt(e).join()).join(' ')}"/>
  ${[1,5,10,15].map(d=>`<text x="10" y="${y(d)+4}">${d}</text>`).join('')}
  ${[6,9,12,15,18,21,24].map(h=>`<text x="${h===6?10:h===24?W-10:x(h)}" y="26" text-anchor="${h===6?'start':h===24?'end':'middle'}">${h===12?'noon':h===24?'12 am':HFMT(h)}</text>`).join('')}
  ${es.map((e,i)=>{const on=e.id===sel.id,[cx,cy]=pt(e);return `<g class="lxd ${on?'on':''}" style="--i:${i}" data-a="lix:${e.id}" tabindex="0" role="button" aria-pressed="${on}" aria-label="${esc(e.title)}, ${e.d}, ${e.t}, ${e.img?'photo':'words only'}"><title>${esc(e.title)} · ${e.d}, ${e.t}</title>${ptSvg(e,cx,cy)}</g>`}).join('')}
 </svg>
 ${sel?`<button class="card selc" data-a="open:${sel.id}">${sel.img?pf(sel.img):tNote(sel).replace('style=""','style="--ts:84px"')}<div class="sp"><div class="ser" style="font-size:27px;line-height:1.02">${esc(sel.title)}</div><div class="one sub" style="margin-top:7px">${sel.d}, ${sel.t}</div></div></button>`:''}</div>
 <div class="sec"><h2>Photo or words</h2></div>
 ${parts.map(p=>`<div class="lxb"><h3>${p.n}</h3><div class="lxt">${p.l.map(e=>`<button data-a="open:${e.id}" aria-label="${esc(e.title)}" class="${e.img?'':'pap'}">${e.img?im(e.img,'','s'):''}</button>`).join('')}</div></div>`).join('')}
 <details class="lxv"><summary class="lnk">View as a table</summary><table><thead><tr><th>Day</th><th>Time</th><th>Note</th><th>Photo</th></tr></thead><tbody>${es.map(e=>`<tr><td>${e.d}</td><td class="num">${e.t}</td><td>${esc(e.title)}</td><td>${e.img?'Yes':'No'}</td></tr>`).join('')}</tbody></table></details>`};

/* ---------- P98 Sealed Notes ---------- */
const longD=v=>{const d=new Date(v+'T12:00');return isNaN(d)?v:d.toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})};
V['sealed']=()=>{const D=X.sdraft,TODAY='2026-11-15';
 const env=(n,i)=>{const due=n.by==='date'&&n.on<=TODAY,w=n.by==='date'?(due?'Ready to open today':'Opens '+longD(n.on)):'Opens when you return to '+esc(n.on);
  return n.open?`<article class="let"><p class="ser" data-nt>${esc(n.b)}</p><div class="one">Sealed ${longD(n.made)}</div></article>`
  :`<article class="env ${due?'due':''}" data-k="${i}"><i class="fl"></i><span class="seal">${ic(n.by==='date'?'clock':'pin')}</span><div class="ser">${w}</div>${due?`<button class="btn" data-a="unseal:${i}">Open it</button>`:`<button class="lnk" data-a="unseal:${i}">${n.by==='date'?'Demo: skip to that day':'Demo: arrive there'}</button>`}</article>`};
 return `${H('Sealed notes')}
 <div class="envs">${X.seals.map(env).join('')}</div>
 <div class="sec"><h2>Seal a new one</h2></div>
 <textarea class="ink" id="sdb" rows="5" maxlength="500" placeholder="Dear later me," aria-label="Sealed note text">${esc(D.b)}</textarea>
 <div style="margin-top:12px">${seg2([['date','On a date'],['place','At a place']],D.by,'sby')}</div>
 <div class="field" style="margin-top:10px">${D.by==='date'?`<input type="date" id="sdon" min="2026-11-16" value="${D.date}" aria-label="Opening date">`:`<select id="sdpl" aria-label="Opening place">${[...new Set(SPOTS.map(s=>s.a))].map(p=>`<option ${D.place===p?'selected':''}>${esc(p)}</option>`).join('')}</select>`}</div>
 <button class="btn acc" style="margin-top:14px" data-a="seal">${ic('lock')}Seal it</button>`};

/* ---------- P99 Three Voices: why the typeface changes ----------
   One photo, three lines. X.mkok is 'yes' while the suggested line has been kept here; it changes nothing in the journal. */
V['marks']=()=>{const k='ginkgo',x=exifOf(k),w=[byId('e3'),...S.entries].find(e=>e&&e.src==='user'&&e.body),mine=X.mkok==='yes',
  row=(t,ex)=>`<section class="vo"><h3>${t}</h3>${ex}</section>`;
 return `<div class="bar"><button class="back" data-a="mkdone">${ic('left')}Back</button><span class="sp"></span></div>
 <h1>Three voices</h1>
 ${pf(k,'height:230px;margin-top:22px','','l')}
 ${row('Recorded by the phone',`<div class="vox rec"><span>08:32</span><span>${x[1]}</span></div>`)}
 ${row('Written by you',`<div class="ser vox">${esc(w?(w.body.match(/^.*?[.?!](?=\s|$)/)||[w.body])[0]:'Your own sentence.')}</div>`)}
 ${row('Suggested by Lumina',`<div class="vox ${mine?'ser kept':''}">${mine?'':'<span class="gs">'}Sunlight filtered through the ginkgo trees and landed right at my feet.${mine?'':'</span>'}</div>`)}
 ${mine?`<button class="btn line" data-a="mkans:">Undo</button>`:`<button class="btn acc" data-a="mkans:yes">${ic('pen')}Go over it in ink</button>`}
 <button class="btn ghost" style="margin-top:10px" data-a="mkdone">Done</button>`};
