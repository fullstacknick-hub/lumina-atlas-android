/* ---------- P38 Health Data ---------- */
const TR=[
 {k:'steps',t:'Steps',u:'steps',v:[6120,7480,5890,4680,9090,6885,8420],dec:0,c:'var(--acc)',ic:'walk'},
 {k:'hr',t:'Resting heart rate',u:'bpm',v:[60,59,61,62,58,57,58],dec:0,c:'#C33662',ic:'pulse'},
 {k:'sleep',t:'Sleep',u:'hr',v:[7.1,6.8,7.6,6.3,7.2,8.1,7.4],dec:1,c:'#2776C6',ic:'bed'},
 {k:'vo2',t:'Cardio fitness',u:'ml/kg/min',v:[44.3,44.6,45.0,45.2,45.6,45.9,46.2],dec:1,c:'#28795C',ic:'run'},
 {k:'pace',t:'Running pace',u:'sec/km',v:[372,368,365,360,359,368,352],dec:0,c:'#AA6627',ic:'run'}];
const DAYN=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],DAYE=['e8','e7','e6','e5','e3','e2','e0'];
const DAYF=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const nf=(x,d)=>d?x.toFixed(d):Math.round(x).toLocaleString('en-US');
V['health']=()=>{const F=X.favs;
 const cards=[['steps','Steps','17:05','8,420','steps','walk',0],['hr','Heart rate','14:32','72','bpm','pulse',1],['sleep','Sleep','Today','7:24','hr','bed',2]].filter(c=>F[c[0]]);
 const stp=TR[0].v,best=stp.indexOf(Math.max(...stp)),lk=byId('e3');
 return `${H('Health data')}
  <div class="hcards">${cards.map(([k,t,tm,v,u,i,ti],j)=>`<button class="hc lit" style="--i:${j}" data-a="trend:${ti}"><span class="tlb"><span style="color:${TR[ti].c}">${ic(i)}</span>${t}</span><span class="fig" style="--fs:124px">${v}${u?`<small>${u}</small>`:''}</span>${spark(TR[ti].v,TR[ti].c)}</button>`).join('')||'<div class="one sub">No favorites selected.</div>'}</div>
 <button class="btn ghost" style="margin-top:14px" data-a="go:favorites">Edit favorites</button>
 <div class="sec"><h2>Walking &amp; running distance</h2></div>
 <div class="cmp2">${[['Today','9.8',100,'on'],['Average','5.1',52,'']].map(([t,v,w,c])=>`<div class="${c}" style="--w:${w}%"><i></i><b class="ser">${v}<small> km</small></b><span>${t}</span></div>`).join('')}</div>
 ${lk?`<button class="card selc" style="margin-top:22px" data-a="open:e3">${pf('rain')}<div class="sp"><div class="ser">${esc(lk.title)}</div><div class="one" style="margin-top:6px">Heart rate 72 when you wrote it</div></div></button>`:''}
 <button class="lit rowc" data-a="go:run"><span class="ser sp">Outdoor run<br>6.42 km</span>${ic('run')}</button>
 <div class="sec"><h2>Weekly overview</h2></div>
 <div class="wov">${stp.map((s,i)=>`<div><i style="height:${Math.round(s/stp[best]*100)}%;--i:${i}"></i><span class="lbl">${DAYN[i]}</span></div>`).join('')}</div>`};

/* ---------- P39 Edit Health Favorites ---------- */
V['favorites']=()=>`${H('Edit health favorites')}
 <div class="list" style="margin-top:16px">${[['steps','walk','Steps'],['hr','pulse','Resting heart rate'],['sleep','bed','Sleep']].map(([k,i,t])=>`<button class="li" data-a="hfav:${k}"><span class="ico">${ic(i)}</span><div class="sp t">${t}</div>${chk(X.favs[k])}</button>`).join('')}</div>`;

/* ---------- P40–P44 Trends ---------- */
// Steps are counted from zero, so they are bars. The others never come near zero: a line, on an axis cut to round values around the week
const trF=(T,x)=>T.k==='pace'?`${Math.floor(Math.round(x)/60)}'${String(Math.round(x)%60).padStart(2,'0')}"`:nf(x,T.dec);
const trAxis=(T,mn,mx)=>{if(T.k==='steps')return [0,Math.ceil(mx/2500)*2500];const r=mx-mn,st=[.5,1,2,5,10,20,50].find(s=>r/s<=3)||100;return [Math.floor(mn/st)*st,Math.ceil(mx/st)*st]};
TR.forEach((T,ti)=>{V['trend-'+ti]=()=>{const sel=X.tsel[ti];const v=T.v;const mx=Math.max(...v),mn=Math.min(...v);const avg=v.reduce((a,b)=>a+b,0)/7;const e=byId(DAYE[sel]);
 const bars=T.k==='steps',u=T.k==='pace'?'per km':T.u,[lo,hi]=trAxis(T,mn,mx),W=354,Hh=250,G=40,bw=(W-G)/7,px=i=>+(G+i*bw+bw/2).toFixed(1),py=x=>+(34+(hi-x)/(hi-lo)*(Hh-34)).toFixed(1),C=T.c;
 const tick=(y,t)=>`<text x="0" y="${y+3.5}">${t}</text>`,ys=py(v[sel]);
 return `${SK(T.t,`<div class="one" style="margin-top:22px">${DAYF[sel]}</div>
 <div class="fig" style="--fs:${trF(T,v[sel]).length>4?158:176}px">${trF(T,v[sel])}<small>${u}</small></div>
 ${T.k==='pace'?'<div class="one" style="margin-top:14px">Lower is faster</div>':''}
 <svg class="chart tchart scrub" tabindex="0" viewBox="0 0 ${W} ${Hh+26}" width="100%" style="margin-top:26px" role="img" aria-label="${T.t} per day">
  ${[hi,lo].map(x=>tick(py(x),T.k==='pace'?trF(T,x):x.toLocaleString('en-US'))).join('')}${tick(py(avg),'avg')}
  <line x1="${px(sel)}" x2="${px(sel)}" y1="4" y2="${Hh}" stroke="var(--ink)" stroke-opacity=".28"/><line x1="${G}" x2="${W}" y1="${py(hi)}" y2="${py(hi)}" stroke="var(--line)"/><line x1="${G}" x2="${W}" y1="${py(lo)}" y2="${py(lo)}" stroke="var(--line)"/>
  ${bars?v.map((x,i)=>`<rect x="${(px(i)-13).toFixed(1)}" y="${py(x)}" width="26" height="${(Hh-py(x)).toFixed(1)}" rx="9" class="cbar" fill="${i===sel?C:'var(--ink)'}" opacity="${i===sel?1:.16}" style="--i:${i}"/>`).join(''):''}
  <line x1="${G}" x2="${W}" y1="${py(avg)}" y2="${py(avg)}" stroke="${C}" stroke-opacity=".75" stroke-width="2" stroke-linecap="round" stroke-dasharray=".1 6"/>
  ${bars?'':(()=>{const d=curve(v.map((x,i)=>[px(i),py(x)]));return `<path class="ar" d="${d}L${px(6)},${Hh}L${px(0)},${Hh}Z" fill="${C}"/><path class="ln" d="${d}" stroke="${C}"/>${v.map((x,i)=>`<circle cx="${px(i)}" cy="${py(x)}" r="${i===sel?9:3.6}" fill="${C}"/>`).join('')}`})()}
  ${DAYN.map((d,i)=>`<text x="${px(i)}" y="${Hh+20}" text-anchor="middle" class="${i===sel?'on':''}">${d}</text>`).join('')}
  ${v.map((x,i)=>`<rect data-a="tsel:${ti}:${i}" x="${(px(i)-bw/2).toFixed(1)}" y="0" width="${bw.toFixed(1)}" height="${Hh+24}" fill="transparent" style="cursor:pointer"/>`).join('')}</svg>
`)}
 <div class="sec"><h2>Note from that day</h2></div>
 ${e?`<button class="card selc" data-a="open:${e.id}">${e.img?pf(e.img):tNote(e).replace('style=""','style="--ts:84px"')}<div class="sp ser">${esc(e.title)}</div></button>`:''}
 ${ti===1?'<p class="one sub" style="margin:18px 0 0">Not a medical reading</p>':''}`}});

// up to three facts side by side, the figure first
const fac3=l=>`<div class="fac3">${l.map(([a,b])=>`<div><b class="ser">${b}</b><span>${a}</span></div>`).join('')}</div>`;
/* ---------- activity ring (P45, P47 are in routes.js) ---------- */
const ring=(r,p,c,i)=>{const L=2*Math.PI*r;return `<circle cx="60" cy="60" r="${r}" fill="none" stroke="${c}" stroke-opacity=".18" stroke-width="11"/><circle class="arc" style="--L:${L.toFixed(1)};--i:${i}" cx="60" cy="60" r="${r}" fill="none" stroke="${c}" stroke-width="11" stroke-linecap="round" stroke-dasharray="${(L*p).toFixed(1)} ${L.toFixed(1)}" transform="rotate(-90 60 60)"/>`};
/* ---------- P46 Run Detail ---------- */
V['run']=()=>{
 return `${SK('Run detail',`<div class="fig" style="--fs:206px;margin-top:22px">6.42<small>km</small></div>${fac3([['Moving','38:08'],['Avg pace',"5'56\""],['Avg heart rate','146']])}`)}
 ${wkMap(0,360)}
 <div class="card" style="margin-top:24px"><div class="row"><span class="ser sp" style="font-size:29px;line-height:1">Felt easy, 8 of 10</span>${byId('e2')?`<button class="lnk" data-a="open:e2">View note</button>`:''}</div><div class="effort">${Array.from({length:10},(_,i)=>`<i class="${i<8?'on':''}" style="--i:${i}"></i>`).join('')}</div></div>
 <div class="sec"><h2>Splits</h2></div>
 <div class="list">${[["6'08\"",.82,138,166,4],["5'59\"",.88,143,167,6],["5'54\"",.92,146,168,19],["5'51\"",.95,149,169,3],["5'46\"",1,155,171,6]].map(([p,w,h,c,u],i)=>fold('sp'+i,`<div class="spl sp"><span class="ser">${i+1}</span><div class="sbar"><i style="width:${w*100}%;--i:${i}"></i></div><span class="num">${p}</span></div>`,`<div class="fin">${fac3([['Avg heart rate',h],['Cadence',c],['Climb','+'+u+' m']])}</div>`)).join('')}</div>

 <div class="lit recov"><span class="tlb">${ic('pulse')}Heart rate recovery</span><span class="fig" style="--fs:150px">−38<small>bpm</small></span></div>
 <div class="list" style="margin-top:16px">${li('route','Stops along the route','','','go:training-0')}</div>`};

/* ---------- workouts (P48–P52 and P110 are in routes.js) ---------- */
const TRN=[{t:'Outdoor run',p:'Willow River Trail',km:'6.42 km',dur:'38:08',hr:146,img:'trail',d:'Nov 15',ic:'run',notes:['e2','e6']},{t:'Morning walk',p:'North Park',km:'2.10 km',dur:'27:36',hr:98,img:'ginkgo',d:'Nov 7',ic:'walk',notes:['e11','e0']},{t:'Night run',p:'Riverside Trail',km:'4.00 km',dur:'24:20',hr:138,img:'night',d:'Nov 4',ic:'run',notes:['e18','a3']},{t:'Cycling',p:'Old Town Loop',km:'12.6 km',dur:'45:16',hr:124,img:'bike',d:'Nov 1',ic:'bike',notes:['e15','e6']}];
/* ---------- P53 Footprints ---------- */
const SPOTS=[
 {n:'Southgate Lane · Corner Café',a:'Southgate Lane',cap:'Nov 7 · Stayed 42 min',img:'coffee',rel:['e3','e11'],v:14,p:'cafe'},
 {n:'North Park · Ginkgo Walk',a:'North Park',cap:'Nov 7 · Morning walk 2.1 km',img:'ginkgo',rel:['e0','e19'],v:11,p:'ginkgo'},
 {n:'Willow River Promenade',a:'Willow River',cap:'Nov 15 · Outdoor run 6.42 km',img:'river',rel:['e2','a3'],v:18,p:'prom',run:true},
 {n:'Library No. 3 · South Window',a:'Library No. 3',cap:'Nov 2 · Includes 2 voice memos',img:'desk',rel:['e8'],v:6,p:'lib3'},
 {n:'Old Town Weekend Bakery',a:'Old Town',cap:'Oct 28 · Morning regular spot',img:'bread',rel:['e13','a1'],v:9,p:'bakery'},
 {n:'Riverside Jogging Path · East Section',a:'Riverside',cap:'Nov 12 · Evening walk 3.4 km',img:'trail',rel:['e18','a10'],v:7,p:'east',run:true},
 {n:'Old Library · 2nd Floor Reading Room',a:'Old Library',cap:'Nov 9 · Stayed 1 hr 18 min',img:'library',rel:['e12','a0'],v:5,p:'oldlib'},
 {n:'Willow River Bridge · Shelter',a:'Willow River',cap:'Nov 6 · Stayed 22 min after rain stopped',img:'bike',rel:['e6','e2'],v:4,p:'bridge'},
 {n:'Old Town Café',a:'Old Town',cap:'Nov 12 · Morning light by the window',img:'oldtown',rel:['e5'],v:8,p:'oldcafe'},
 {n:'Linden District',a:'Linden District',cap:'Nov 10 · Rainy night alley',img:'street',rel:['e1','e10'],v:3,p:'alley'}];
V['footprints']=()=>{const q=X.fpq.toLowerCase();const sp=SPOTS.map((s,i)=>({...s,i})).filter(s=>!q||(s.n+' '+s.cap).toLowerCase().includes(q));
 return `${TH('Footprints','',seg2([['map','Map'],['album','Album']],X.fp,'fp','width:150px'))}
 <label class="sbox" style="margin-top:14px">${ic('search')}<input id="fpq" type="search" value="${esc(X.fpq)}" placeholder="Search places" aria-label="Search places"><button class="icb" type="button" data-a="go:world" aria-label="World atlas">${ic('globe')}</button><button class="icb" type="button" data-a="go:locations" aria-label="Location index">${ic('list')}</button></label>
 ${X.fp==='map'?`${mapBox('footprints',470,'Map of visited places',spotPins(sp))}
`
 :`<div class="alb">${sp.map((s,k)=>`<button style="--i:${k}" data-a="spot:${s.i}">${pf(s.img)}<b>${esc(s.a)}</b></button>`).join('')}</div>`}
 <div class="sec"><h2>Frequent places</h2><button class="lnk" data-a="go:locations">Location index ${ic('right','style="width:14px;height:14px"')}</button></div>
 <div class="list">${sp.slice(0,5).map(s=>`<button class="li" data-a="spot:${s.i}">${pf(s.img)}<div class="sp"><div class="t ser">${esc(s.n.split(' · ')[0])}</div></div><span class="vn ser">${s.v}</span></button>`).join('')||'<div class="li sub">No places match.</div>'}</div>
 <div class="sec"><h2>Place insights</h2></div>
 ${stat3([['6','Frequent spots'],['2','New this week'],['9.4 h','Time out']])}`};
// three figures side by side, each on its own card
const stat3=l=>`<div class="stats3">${l.map(([a,b])=>`<div class="pap"><b class="ser">${a}</b><span>${b}</span></div>`).join('')}</div>`;

/* ---------- P54 Location Index ---------- */
V['locations']=()=>`${H('Location index')}
 <label class="sbox" style="margin-top:14px">${ic('search')}<input id="locq" type="search" value="${esc(X.locq)}" placeholder="Place, date or activity" aria-label="Filter places"></label>
 <div id="locres">${locres()}</div>`;
const locres=()=>{const q=X.locq.toLowerCase();const r=SPOTS.map((s,i)=>({...s,i})).filter(s=>!q||(s.n+' '+s.cap).toLowerCase().includes(q));
 return r.length?`<div class="list" style="margin-top:14px">${r.map(s=>`<button class="li" data-a="spot:${s.i}">${pf(s.img)}<div class="sp t ser">${esc(s.n.split(' · ')[0])}</div><span class="chev">${ic('right')}</span></button>`).join('')}</div>`:`<div class="empty">No place matches “${esc(X.locq)}”. Try another keyword.</div>`};


/* ---------- P65 Pro Journal ---------- */
const MEMOS=[{d:'Sat, Nov 14',p:'Southgate Lane',r:'72 bpm',img:'street',b:'Ran 6 km along Willow River; crisp air after the rain. Afterwards I sat by the café window sorting film photos until the light went orange.'},{d:'Fri, Nov 6',p:'North Park',r:'4.0 km, 118 bpm',img:'ginkgo',b:'Early morning at North Park was quiet, a thin layer of ginkgo leaves on the path. Two birds kept calling across the pond like they were checking in.'},{d:'Mon, Nov 2',p:'Library No. 3',r:'',img:'desk',b:'Monday night desk. Sorting this week’s photos under the lamp; the stack of books moved to the floor so the prints could dry.'}];
V['pro-journal']=()=>`${H('Journal','',`<button class="icb" data-a="go:find" aria-label="Search">${ic('search')}</button><button class="icb" data-a="prowrite" aria-label="Write a note">${ic('pen')}</button><button class="icb camb1" data-a="go:camera-pro" aria-label="Open Pro camera">${ic('cam')}</button>`)}
 <div style="margin-top:22px">${stat3([['1,284','entries since 2023'],['48,200','words written'],[new Set(S.entries.map(e=>e.d)).size,'days in November']])}</div>
 <div class="sec"><h2>Journal review</h2></div>
 <div class="list">${S.entries.slice(0,4).map(e=>erow(e)).join('')}</div>
 <div class="sec"><h2>Note ideas</h2><button class="lnk" data-a="go:ideas">All ideas ${ic('right','style="width:14px;height:14px"')}</button></div>
 <button class="card" style="width:100%;text-align:start" data-a="prowrite:stroll"><div class="mini3" style="margin-top:0">${['coffee','street','rain'].map(k=>pf(k)).join('')}</div><div class="gs" style="margin-top:16px;font-size:33px;line-height:1">Evening stroll and coffee</div></button>
 <button class="lit rowc" data-a="go:run"><span class="ser sp">Outdoor run<br>6.42 km</span>${ic('run')}</button>
 <div class="sec"><h2>Recent entries</h2></div>
 <div class="list">${MEMOS.map((m,i)=>`<button class="li" data-a="go:memo-${i}">${pf(m.img)}<div class="sp"><div class="d ser clamp2" style="margin-top:0">${m.b}</div></div></button>`).join('')}</div>`;

/* ---------- P66 Note Ideas ---------- */
V['ideas']=()=>`${H('Note ideas')}
 <div class="ideas">${[['Stroll &amp; coffee','Southgate Lane · photos &amp; audio','coffee','prowrite:stroll'],['Six kilometres by the river','Willow River · run + 2 photos','trail','go:run'],['Street scenes this week','Old Town · 9 photos','oldtown','go:week']].map(([t,d,k,a],i)=>`<button class="idea" style="--i:${i}" data-a="${a}">${pf(k,'','','l')}<span class="sh"></span><span class="gs">${t}</span></button>`).join('')}</div>
 <div class="sec"><h2>Moments to revisit</h2></div>
 <div class="list">${['e0','e7','e12'].map(id=>erow(byId(id))).join('')}</div>`;

/* ---------- P67 Pro Note Editor ---------- */
V['editor-pro']=()=>`${backbar(`<button class="lnk" data-a="share:pro">${ic('share','style="width:15px;height:15px"')} Publish</button>`)}

 ${ttlBox('pt',X.proTitle)}
 <textarea class="ed" id="pb" aria-label="Body" style="min-height:270px;margin-top:12px">${esc(X.proBody)}</textarea>
 <button class="tagl" data-nt data-a="tagsfor:pro" aria-label="Manage tags">${X.tags.pro.map(t=>`<span>#${esc(t)}</span>`).join('')}<span>${ic('tag')}</span></button>
 <div class="row" style="margin-top:16px"><button class="btn ghost" data-a="go:draft">${ic('pen')}Writing draft</button><button class="btn ghost" data-a="go:writing-model">${ic('chip')}Writing &amp; models</button></div>
 <div class="sec"><h2>Suggested link</h2></div>
 <div class="lnkcard ${X.proLink==='on'?'ok':''}">${X.proLink==='pending'?`<div class="row"><span class="ico2">${ic('run')}</span><div class="sp"><b class="ser">Today 17:05 · outdoor run</b></div><button class="lnk" data-a="go:run">Track</button></div><div class="acts" style="margin-top:16px"><button class="btn sm" data-a="prolink:on">Confirm link</button><button class="btn sm line" data-a="prolink:later">Later</button></div>`:`<div class="row">${ic(X.proLink==='on'?'link':'clock')}<span class="sp">${X.proLink==='on'?'Run linked by you':'Deferred. Ask again tomorrow.'}</span><button class="lnk" data-a="prolink:pending">Undo</button></div>`}</div>
 <button class="btn acc" style="margin-top:16px" data-a="prosave">Save note</button>`;

/* ---------- P70 Writing Draft ---------- */
V['draft']=()=>`${H('Writing draft')}
 <p class="gs lead" style="margin:26px 0 0;white-space:pre-line">${esc(toneText())}</p>
 <button class="btn acc" style="margin-top:28px" data-a="insertdraft">${ic('pen')}Insert into Pro note</button>`;

/* ---------- P71–P73 Memos ---------- */
MEMOS.forEach((m,i)=>{V['memo-'+i]=()=>`${H('Note detail')}
 <div style="margin-top:22px">${cover(m.img,m.p,m.d,330)}</div>
 <p class="read cap">${m.b}</p>

 <button class="btn line" style="margin-top:20px" data-a="share:memo-${i}">${ic('share')}Share settings</button>`});

/* ---------- P74 Publish & Share ---------- */
// what P74 is about to share: the formal entry, the Pro note or one of the memos
// the networks and the people keep their names in every language
const demoOf=n=>T('Instagram (demo)').replace('Instagram',n);
const shrOf=()=>{const k=X.shr,m=/^memo-/.test(k)&&MEMOS[+k.slice(5)],w=k==='pro'?{t:X.proTitle||'Untitled',b:X.proBody,p:[X.proK.img]}:m?{t:m.p,b:m.b,p:[m.img]}:{t:'The Long Way Home',b:formalBody(),p:[...X.capPics,'night','rain','river']};w.p=[...new Set([X.cover,...w.p])].filter(k=>PH[k]).slice(0,3);return w};
V['share-pro']=()=>{const sh=X.share,w=shrOf();const n=Object.values(sh).filter(Boolean).length;
 return `${H('Publish &amp; share','',`<button class="lnk" data-a="go:past">History</button>`)}
 <div class="card" id="shcard" style="margin-top:22px;padding:14px 14px 20px">
  ${w.p.length?`<div class="collage" style="height:280px;margin:0">${w.p.map(k=>pf(k,'','','l')).join('')}</div>`:''}
  <div class="row" style="margin:16px 6px 0"><div class="ser sp" style="font-size:37px;line-height:.96;letter-spacing:-.024em">${esc(w.t)}</div><button class="lnk" data-a="gal:cover">Adjust photos</button></div></div>
 <div class="okb">${ic('shield')}<span class="sp">${sh.gpx?'Photos leave without GPS and EXIF. GPX contains the route.':'Exact GPS and EXIF are removed from every copy.'}</span></div>
 <div class="glabel">Target platforms</div>
 <div class="list" data-nt>${[['ig',demoOf('Instagram')],['th',demoOf('Threads')],['long',T('Long-image card')],['gpx','GPX']].map(([k,t])=>`<button class="li" data-a="shareto:${k}">${chk(sh[k])}<div class="sp"><div class="t">${t}</div></div></button>`).join('')}</div>
 <button class="btn acc" style="margin-top:16px" ${n?'':'disabled'} data-a="publish">${n?`Publish to ${n} selected platform${n>1?'s':''}`:'Select a platform'}</button>
`};

/* ---------- P75 Share Preview History ---------- */
V['past']=()=>`${H('Share preview history')}
 ${X.past.length?`<div class="list" style="margin-top:16px">${X.past.map(p=>`<div class="li">${p.k&&PH[p.k]?pf(p.k):tNote(p.title||'')}<div class="sp"><div class="t ser" ${/^(Untitled|A quiet (week|month))$/.test(p.title)?'':'data-nt'}>${esc(p.title||'The Long Way Home')}</div><div class="d" data-nt>${p.to.split(', ').map(x=>x.endsWith(' (demo)')?demoOf(x.slice(0,-7)):T(x)).join(', ')}</div></div></div>`).join('')}</div>`
 :`<div class="emptyst"><div class="eh">${ic('share')}</div><b>No share previews yet</b><button class="btn sm" style="margin-top:18px" data-a="back">Choose platforms</button></div>`}`;
