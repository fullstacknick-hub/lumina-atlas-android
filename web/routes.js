/* ================= workouts on the map, scenic stops, connected fitness apps (P45–P52, P109, P110) =================
   Every workout is a real path through the city in map.js, cut at its recorded distance. Map ids are wk-0 … wk-4. */
// [metres along the route, name, caption, photo, journal entry]
const WKR=[
 {km:6.42,gain:38,near:['prom','bridge','east','oldlib','alley'],st:[[620,'Promenade benches','The low sun comes straight down the water here. You slowed for it without noticing: 14 seconds on this kilometre.','river','e2'],[1960,'East bank, open sky','The trees stop and the river widens. Your heart rate settled to 141.','trail','e18'],[2760,'Bay Bridge','Highest point of the run, and the only headwind.','pier','e7'],[5350,'South bank lamps','Lights on at 17:31. They were the reason for Saturday’s photograph too.','night','e2']]},
 {km:2.1,gain:9,loop:['park','ginkgo','zoo','park'],near:['ginkgo','zoo','park'],st:[[240,'Ginkgo Walk','Brightest before nine. One tree was already bare.','ginkgo','e0'],[760,'The tiger fence','Asleep, one eye open.','tiger','e19']]},
 {km:4,gain:12,loop:['prom','east','bridge','prom','oldlib'],near:['prom','bridge','east','oldlib'],st:[[420,'Second bridge','The rowing club was putting its boats away.','river','e2'],[1380,'East section, unlit','Three hundred metres with only the far bank for light.','night','e18'],[3000,'Willow River Bridge','Rain started here, and you kept going.','bike','e6']]},
 {km:12.6,gain:64,loop:['oldcafe','bakery','pier','east','bridge','cafe','station','alley','stop14','lib3','zoo','oldcafe'],near:['oldcafe','bakery','pier','bridge','cafe','station','lib3'],step:2,st:[[900,'Weekend Bakery','The smell carries two streets.','bread','e13'],[3000,'East Shore Pier','Turned the bike round on the boards and looked for a minute.','pier','e7'],[6900,'Southgate Lane','Cobbles. Slowest kilometre of the ride.','tulips','e11'],[10600,'Library No. 3','South window lit, nobody in it.','books','e15']]},
 {km:5.8,gain:124,loop:['pier','gardens','hill','bakery','oldcafe','zoo'],near:['pier','gardens','hill'],st:[[500,'Shore path','Gulls level with the railing.','pier','a9'],[1700,'Harbour Gardens','Last shade before the climb.','tulips','e11'],[2700,'Lantern Hill lookout','The whole town at once. You can pick out the ginkgos in North Park.','oldtown','a8'],[4500,'Down through Old Town','Steps, then bread.','bread','a1']]},
 // the weekend walk (P35). It has no workout in TRN, because it has not been walked yet
 {km:4,gain:22,loop:['ginkgo','prom','oldcafe'],near:['ginkgo','prom','oldcafe','lib3'],st:[[40,'North Park Ginkgo Walk','','ginkgo','e0'],[2716,'Willow River Promenade','','river','e2'],[3990,'Old Town Café','','coffee','e5']]}];
TRN.push({t:'Hike',p:'Shore to Lantern Hill',km:'5.80 km',dur:'1:34:20',hr:112,img:'river',d:'Oct 25',ic:'mountain',notes:['a3','a5'],via:'komoot'});
TRN[0].via=TRN[2].via='garmin';TRN[1].via=TRN[3].via='apple';
const WKT={};
const wkTrace=i=>{if(WKT[i])return WKT[i];const R=WKR[i],L=R.km*1000;let p;
 if(!i)p=runTrace().p;else{city();let q=[],n=0;const k=R.loop;while(n<k.length*4){const a=PLACE[k[n%k.length]],b=PLACE[k[(n+1)%k.length]];n++;if(a===b)continue;const s=routeXY(a,b).p;q=q.concat(q.length?s.slice(1):s);if(measured(q).len>=L)break}p=along(measured(q),L)}
 const M=measured(p),at=d=>along(M,d).pop(),step=R.step||1,km=[];for(let d=step;d<R.km;d+=step)km.push([d,at(d*1000)]);
 // height along the way: hills plus a little texture, scaled so the climbs add up to the recorded gain
 const h=Array.from({length:61},(_,j)=>{const[x,y]=at(M.len*j/60);return HILLS.reduce((s,[a,b,r,z])=>s+z*Math.exp(-((x-a)**2+(y-b)**2)/(r*r)),0)+Math.sin(j*.9+i)*1.6+Math.sin(j*.37)*2.4});let up=0;h.forEach((v,j)=>{if(j&&v>h[j-1])up+=v-h[j-1]});const f=R.gain/(up||1),lo=Math.min(...h);
 return WKT[i]={p:M.p,km,el:h.map(v=>(v-lo)*f),st:R.st.map(s=>at(s[0]))}};
const wkSel=i=>X.wst[i]??-1;
const wkCap=i=>{const k=wkSel(i),s=WKR[i].st[k];if(!s)return '';const e=byId(s[4]);
 return `<${e?`button data-a="open:${e.id}"`:'div'} class="wkc" key="${k}">${pf(s[3],'','','l')}<span class="wkt ser">${s[1]}</span><span class="gs">${s[2]}</span></${e?'button':'div'}>`};
const wkElev=i=>{const T=wkTrace(i),mx=Math.max(...T.el,8),W=330,pt=T.el.map((v,j)=>`${(j/60*W).toFixed(1)},${(40-v/mx*34).toFixed(1)}`),k=wkSel(i),s=WKR[i].st[k];
 return `<div class="wkel"><svg viewBox="0 0 ${W} 42" preserveAspectRatio="none" aria-hidden="true"><path class="ar" d="M0,42 L${pt.join(' L')} L${W},42Z" fill="var(--acc)"/><path class="ln" d="M${pt.join(' L')}" stroke="var(--acc)" vector-effect="non-scaling-stroke"/></svg><i class="${s?'on':''}" style="left:${s?(s[0]/WKR[i].km/10).toFixed(1):0}%"></i><div class="row"><span class="sp">Elevation</span><b class="ser">+${WKR[i].gain} m</b></div></div>`};
const wkMap=(i,h=300)=>{const T=wkTrace(i),R=WKR[i];return `<div class="wkbox">${mapBox('wk-'+i,h,`Route of the ${TRN[i].t.toLowerCase()}, ${TRN[i].km}`,R.st.map((s,k)=>`<button class="scn ${wkSel(i)===k?'on':''}" data-x="${T.st[k][0].toFixed(0)}" data-y="${T.st[k][1].toFixed(0)}" style="--i:${k}" data-a="wstop:${i}:${k}" aria-label="${s[1]}, kilometre ${(s[0]/1000).toFixed(1)}">${im(s[3],'','s')}</button>`).join(''))}
 <div class="wkst hscr">${R.st.map((s,k)=>`<button class="${wkSel(i)===k?'on':''}" data-a="wstop:${i}:${k}" aria-pressed="${wkSel(i)===k}"><span class="num">${(s[0]/1000).toFixed(1)}</span>${s[1]}</button>`).join('')}</div><div id="wkcap">${wkCap(i)}</div>${wkElev(i)}</div>`};
// what is drawn where on screen: worked out before the city, so its labels keep clear of the route's own marks
function wkLay(i,v,w,h){const T=wkTrace(i),sx=q=>[(q[0]-v.x)*v.z+w/2,(q[1]-v.y)*v.z+h/2],a=sx(T.p[0]),b=sx(T.p[T.p.length-1]),st=T.st.map(sx),used=[[a,13],[b,13],...st.map(q=>[[q[0],q[1]-25],24])],km=[];
 T.km.forEach(([n,q])=>{const c=sx(q),j=T.p.findIndex(p=>hyp(p[0]-q[0],p[1]-q[1])<60),p=sx(T.p[Math.max(0,j-1)]),r=sx(T.p[Math.min(T.p.length-1,j+2)]),l=hyp(r[0]-p[0],r[1]-p[1])||1,nx=-(r[1]-p[1])/l,ny=(r[0]-p[0])/l;
  for(const d of[0,17,-17,27,-27]){const t=[c[0]+nx*d,c[1]+ny*d];if(used.every(([u,m])=>hyp(u[0]-t[0],u[1]-t[1])>m+8)){used.push([t,8]);km.push([n,t,c]);return}}});
 return{a,b,km,sx,T,keep:used.map(([q,m])=>[q[0]-m,q[1]-m,q[0]+m,q[1]+m])}}
function wkPaint(el,L,w,h){const[g]=mapCtx(el.querySelector('.mo'),w,h),cs=getComputedStyle(ph),acc=cs.getPropertyValue('--acc'),dark=ph.classList.contains('dark'),path=p2(L.T.p.map(L.sx));g.clearRect(0,0,w,h);g.lineJoin=g.lineCap='round';
 g.strokeStyle=dark?'rgba(16,18,20,.8)':'rgba(255,255,255,.92)';g.lineWidth=8;g.stroke(path);g.strokeStyle=acc;g.lineWidth=4;g.stroke(path);
 const dot=(q,r,f,s,lw)=>{g.beginPath();g.arc(q[0],q[1],r,0,7);g.fillStyle=f;g.fill();g.strokeStyle=s;g.lineWidth=lw;g.stroke()};
 g.textAlign='center';g.textBaseline='middle';g.font='600 9px Geist,system-ui,sans-serif';L.km.forEach(([n,t,c])=>{if(hyp(t[0]-c[0],t[1]-c[1])>2){dot(c,2.2,'#fff',acc,1)}dot(t,7.5,'#fff',acc,1.4);g.fillStyle='#21201c';g.fillText(n,t[0],t[1]+.5)});
 dot(L.a,6,'#fff',acc,2.8);dot(L.b,6.5,acc,'#fff',2.4)}

/* ---------- P49–P52, P110 workout briefs ---------- */
const trnFig=w=>`<div class="fig" style="--fs:200px;margin-top:22px">${w.km.split(' ')[0].replace(/(\.\d)0$/,'$1')}<small>km</small></div>`;
// the card that leaves: the photo, the distance and the time. No route and no heart rate
const trnPng=w=>{const n=laid(`<div style="padding:20px;background:var(--bg)"><div class="pf" style="height:300px;border-radius:var(--rp)">${im(w.img,'','l')}</div><section class="lit sky" style="margin:12px 0 0;padding:26px 24px 30px;border-radius:var(--r)"><h1>${w.t}</h1>${trnFig(w)}${fac3([['Time',w.dur],['Place',w.p]])}</section></div>`);trDom(n);return tallPng(n)};
TRN.forEach((w,i)=>{V['training-'+i]=()=>`${SK(w.t,`${trnFig(w)}${fac3([['Time',w.dur],['Avg heart rate',w.hr]])}`,`<button class="icb" data-a="trshare:${i}" aria-label="Share">${ic('share')}</button>`)}
 ${wkMap(i,360)}
 <div class="list" style="margin-top:16px">${fold('tr-hr'+i,`<span class="ico">${ic('pulse')}</span><div class="sp t">Heart-rate zones</div>`,`<div class="fin">${zones(w.hr)}</div>`)}</div>
 <div class="sec"><h2>Notes along the route</h2></div>
 <div class="list">${w.notes.map(id=>erow(byId(id))).join('')}</div>`});
const zones=hr=>{const z=hr>140?[6,18,44,27,5]:hr>120?[12,38,35,13,2]:[34,46,17,3,0];return `<div class="zones">${['#8d8d86','#2776C6','#28795C','#E55524','#C33662'].map((c,i)=>z[i]?`<i style="flex:${z[i]};background:${c}"></i>`:'').join('')}</div><div class="zl">${z.map((v,i)=>`<span>Z${i+1} ${v}%</span>`).join('')}</div>`};

/* ---------- P48 Workout Log ---------- */
const trnShown=()=>TRN.map((w,i)=>[w,i]).filter(([w])=>X.conn[w.via]&&X.conn[w.via].on&&X.conn[w.via].w);
V['sessions']=()=>{const l=trnShown();return `${H('Workout log','',`<button class="lnk" data-a="go:devices">Sources</button>`)}
 <div class="list" style="margin-top:16px">${l.map(([w,i])=>fold('wk'+i,`<span class="ico">${ic(w.ic)}</span><div class="sp t">${w.t}</div><span class="vn ser">${w.km.split(' ')[0].replace(/(\.\d)0$/,'$1')}</span>`,`<div class="fin">${fac3([['Time',w.dur],['Avg heart rate',w.hr],['Climb','+'+WKR[i].gain+' m']])}${zones(w.hr)}<button class="btn acc" style="margin-top:16px" data-a="go:${i?'training-'+i:'run'}">Open route</button></div>`)).join('')||'<div class="li sub">No source is sending workouts. Connect one under Sources.</div>'}</div>
 <div class="glabel">Trends</div>
 <div class="list">${li('run','Cardio fitness (last 7 days)','','','trend:3')}${li('clock','Running pace (last 7 days)','','','trend:4')}</div>`};

/* ---------- fitness blocks shared by P36 and P45 ---------- */
const fitRings=()=>`<div class="lit rings"><svg viewBox="0 0 120 120" aria-hidden="true">${ring(52,.87,'#E55524',0)}${ring(38,1,'#28795C',1)}${ring(24,.75,'#2776C6',2)}</svg>
  <div class="sp">${[['Move','520','kcal','#E55524'],['Exercise','42','min','#28795C'],['Stand','9','h','#2776C6']].map(([t,a,b,c])=>`<div class="rl"><b class="ser">${a}<small> ${b}</small></b><span><i style="background:${c}"></i>${t}</span></div>`).join('')}</div></div>`;
const fitLatest=()=>{const f=trnShown()[0];if(!f)return `<button class="lit rowc" data-a="go:devices"><span class="ser sp">No source is sending workouts</span>${ic('right')}</button>`;const [w,i]=f;return `<button class="favc" style="display:block;width:100%;height:390px" data-a="go:${i?'training-'+i:'run'}">${im(w.img)}<span class="sh"></span><span class="fitl"><span class="ser">${w.p}</span>${fac3([['km',w.km.split(' ')[0]],['min',w.dur],['bpm',w.hr]])}</span></button>`};
const fitLoad=()=>`<div style="margin-top:40px"><div class="sec" style="margin:0 0 18px"><h2>Training load</h2><span class="one">Optimal</span></div><div class="wov">${[30,55,20,0,70,45,88].map((h,i)=>`<div><i style="height:${Math.max(h,3)}%;--i:${i};${i===6?'opacity:1':''}"></i><span class="lbl">${DAYN[i][0]}</span></div>`).join('')}</div></div>`;
V['fitness']=()=>`${H('Fitness')}
 <div style="margin-top:22px">${fitRings()}</div>
 <div class="sec"><h2>Workouts</h2><button class="lnk" data-a="go:sessions">All workouts ${ic('right','style="width:14px;height:14px"')}</button></div>${fitLatest()}
 <div style="margin-top:12px">${fitLoad()}</div>
 <div class="sec"><h2>Trends</h2></div>
 <div class="list">${li('run','Cardio fitness','','','trend:3')}${li('clock','Running pace','','','trend:4')}</div>
 <div class="sec"><h2>Connected apps</h2><button class="lnk" data-a="go:devices">Manage ${ic('right','style="width:14px;height:14px"')}</button></div>${appStrip()}`;

/* ---------- P47 Data Sources, P109 Connected App ---------- */
// names only: no logos are copied and nothing is contacted
const APPS=[
 {k:'strava',n:'Strava',d:'Runs, rides and segments',c:'#B8431A',kinds:['Workouts','Routes'],got:[['Outdoor run','Nov 15 · 6.42 km','dup'],['Lunch ride','Nov 10 · 8.3 km',''],['Easy 5','Nov 5 · 5.0 km','']]},
 {k:'apple',n:'Health Connect',d:'Steps, sleep and heart rate',c:'#A52C53',kinds:['Workouts','Routes','Body & sleep'],got:[['Morning walk','Nov 7 · 2.10 km',''],['Cycling','Nov 1 · 12.6 km',''],['Sleep','Last night · 7 h 24 min','']]},
 {k:'garmin',n:'Garmin Connect',d:'Pace, cadence and training load',c:'#165EAA',kinds:['Workouts','Routes','Body & sleep'],got:[['Outdoor run','Nov 15 · 6.42 km',''],['Night run','Nov 4 · 4.00 km','']]},
 {k:'nike',n:'Nike Run Club',d:'Guided runs and personal bests',c:'#3a3935',kinds:['Workouts'],got:[['Guided run: First Light','Nov 8 · 3.1 km',''],['Night run','Nov 4 · 4.00 km','dup']]},
 {k:'komoot',n:'Komoot',d:'Planned tours and highlights',c:'#4C6B1F',kinds:['Workouts','Routes'],got:[['Shore to Lantern Hill','Oct 25 · 5.80 km','']]},
 {k:'alltrails',n:'AllTrails',d:'Hikes, trail notes and photos',c:'#22664D',kinds:['Workouts','Routes'],got:[['Willow Fields loop','Sep 27 · 7.2 km',''],['Lantern Hill, saved trail','Not walked yet','']]}];
let connStep='';
const appMark=(a,s=38)=>`<span class="apm" style="width:${s}px;height:${s}px;background:${a.c}">${a.n[0]}</span>`;
const appOn=k=>!!(X.conn[k]&&X.conn[k].on);
const appStrip=()=>`<div class="aps hscr">${APPS.map(a=>`<button data-a="app:${a.k}">${appMark(a,66)}<b>${a.n}</b></button>`).join('')}</div>`;
V['devices']=()=>{const smp=S.who==='Alex Rivera'; // the sample account has sample devices
 return `${H('Data sources')}
 ${smp?`<div class="glabel">Recording devices</div>
 <div class="list" data-nt>${[['watch','Pixel Watch 4'],['run','Garmin Forerunner 265'],['phone','Pixel 10 Pro']].map(([i,t])=>`<div class="li"><span class="ico">${ic(i)}</span><div class="sp t">${t}</div></div>`).join('')}</div>`:''}
 <div class="glabel">Fitness &amp; outdoor apps</div>
 <div class="list">${APPS.map(a=>`<button class="li" data-a="app:${a.k}">${appMark(a)}<div class="sp t">${a.n}</div>${appOn(a.k)?'<span class="v">Connected</span>':'<span class="lnk">Connect</span>'}<span class="chev">${ic('right')}</span></button>`).join('')}</div>
 ${smp?`<div class="glabel">When two sources record the same workout, keep</div>
 <div class="list" data-nt>${['Pixel Watch','Garmin','Pixel'].map(d=>`<button class="li" data-a="devpri:${d}">${radio(X.devPri===d)}<div class="sp t">${d}</div></button>`).join('')}</div>`:''}
`};
V['conn']=()=>{const a=APPS.find(x=>x.k===X.connId)||APPS[0],c=X.conn[a.k]||{},on=c.on,kk=['w','r','h'],head=`${backbar()}<div class="cnh">${appMark(a,104)}<span class="cnl ${on?'on':connStep==='busy'?'busy':''}"><i></i><i></i><i></i></span><span class="apm" style="width:104px;height:104px;background:var(--card);color:var(--acci)">${emblem(62)}</span></div><h1 style="text-align:center">${a.n}</h1>`;
 if(!on)return `${head}
 <div class="card" style="margin-top:26px"><h3>Lumina would read</h3>${a.kinds.map(k=>`<div class="row cnr">${ic('check')}<span class="sp">${k}</span></div>`).join('')}<h3 style="margin-top:26px">Lumina would never</h3>${['Post without asking you each time','Read your followers or messages','Share your home area'].map(k=>`<div class="row cnr no">${ic('x')}<span class="sp">${k}</span></div>`).join('')}</div>
 <button class="btn acc" style="margin-top:14px" data-a="connon:${a.k}" ${connStep==='busy'?'disabled':''}>${connStep==='busy'?'Connecting…':'Connect '+a.n}</button>`;
 return `${head}
 <div class="glabel">What to bring in</div><div class="list">${a.kinds.map((k,i)=>`<div class="li"><div class="sp"><div class="t">${esc(k)}</div></div>${tg(c[kk[i]],'conntg:'+kk[i],'Import '+k)}</div>`).join('')}</div>
 <div class="glabel">Direction</div>${seg2([['in','Into Lumina only'],['both','Both ways, ask first']],c.dir,'conndir')}
 ${c.dir==='both'?`<p class="one sub" style="margin:14px 0 0">You see a preview before anything is sent.</p>`:''}
 <div class="sec"><h2>Brought in</h2></div>
 <div class="list">${a.got.map(([t,d,x])=>`<div class="li"><span class="ico">${ic(/sleep/i.test(t)?'bed':/walk|hill|loop/i.test(t)?'mountain':/ride|cycl/i.test(t)?'bike':'run')}</span><div class="sp"><div class="t">${t}</div><div class="d">${d}</div></div>${x?'<span class="v">Merged</span>':''}</div>`).join('')}</div>

 <button class="btn line" style="margin-top:18px" data-a="connoff:${a.k}">Disconnect</button>`};

/* ---------- P53 pins, P55–P64 visit logs ---------- */
const spotPins=sp=>sp.map((s,k)=>{const[x,y]=placeXY(s.p);return `<button class="clu fpn" data-x="${x}" data-y="${y}" data-v="${s.v}" data-l="${esc(s.n)}, ${plural(s.v,'visit')}" style="--i:${k};--d:${(34+Math.sqrt(s.v)*5.4).toFixed(0)}px" data-a="mspot:${s.i}" aria-label="${esc(s.n)}, ${plural(s.v,'visit')}"><span class="fpi">${im(s.img,'','s')}</span><span class="num">${s.v}</span></button>`}).join('');
const visits=s=>{const a=allE().filter(e=>placeOf(e)===s.a||placeKey(e.loc)===s.p).slice(0,5);return a.length?a:s.rel.map(byId).filter(Boolean)};
SPOTS.forEach((s,i)=>{V['spot-'+i]=()=>{const l=visits(s);const[pa,pb]=s.n.split(' · ');return `${H(esc(pa),pb?esc(pb):'')}
 <div style="margin-top:22px">${cover(s.img,esc(s.cap.split(' · ')[1]))}</div>
 <div class="sec"><h2>${s.v} visits</h2></div>
 <div class="list">${l.map((e,k)=>fold('v'+i+'-'+e.id,`<span class="vdt"><b class="ser">${e.d.split(' ')[1]}</b><span data-nt>${dfmt({month:'short'}).format(dateOf(e))}</span></span><div class="sp t">Stayed ${[42,25,18,64,33][(i+k)%5]} min</div>`,`<div class="fin">${e.img?pf(e.img,'height:220px;border-radius:22px','','l'):''}<div class="ser" style="font-size:31px;line-height:1;margin-top:16px">${esc(e.title)}</div><p class="${voiceOf(e)} pcap">${esc(firstS(e.body,150))}</p><button class="btn sm ghost" style="background:var(--bg);margin-top:14px" data-a="open:${e.id}">Read the note</button></div>`)).join('')}</div>
 <div class="list" style="margin-top:12px">${s.run?li('run','Outdoor run','','','go:run'):''}${li('route','Nearby walk route','','','go:walk')}</div>
 <div class="sec"><h2>Related photo journals</h2></div>
 <div class="list">${s.rel.map(id=>erow(byId(id))).join('')}</div>`}});

const fitActs={
 wstop:a=>{const[i,k]=a.split(':').map(Number),on=wkSel(i)===k;X.wst={...X.wst,[i]:on?-1:k};save();const sc=ph.querySelector('.scr:not(.leave)');
  sc.querySelectorAll('.scn,.wkst button').forEach(n=>{const o=n.dataset.a==='wstop:'+i+':'+wkSel(i);n.classList.toggle('on',o);if(n.matches('.wkst *'))n.setAttribute('aria-pressed',o)});
  fxPatch(document.getElementById('wkcap'),wkCap(i));const cb=sc.querySelector(".wkst button.on");if(cb){const r=cb.parentElement;mxSlide(r,cb.offsetLeft-r.offsetLeft-20,420)}const d=sc.querySelector('.wkel>i');d.classList.toggle('on',!on);if(!on)d.style.left=(WKR[i].st[k][0]/WKR[i].km/10).toFixed(1)+'%';
  const el=mapEl('wk-'+i),q=wkTrace(i).st[k];mapEase('wk-'+i,on?mapHome('wk-'+i,el.clientWidth,el.clientHeight):{x:q[0],y:q[1]-40,z:.5},820)},
 trshare:async i=>{if(fitActs.busy)return;fitActs.busy=true;const w=TRN[i];try{shareSaid(await shareBlob(await trnPng(w),'lumina-workout.png',{text:`${w.t}, ${w.p}, ${w.km}`,title:w.t}))}catch(_){toast('The image could not be drawn here')}finally{fitActs.busy=false}},
 app:k=>{X.connId=k;connStep='';go('conn')},
 connon:k=>{connStep='busy';render();setTimeout(()=>{if(connStep!=='busy'||X.connId!==k)return;connStep='';X.conn={...X.conn,[k]:{on:true,dir:'in',w:true,r:true,h:true}};if(cur()==='conn')rr();else save();toast(APPS.find(a=>a.k===k).n+' connected (demo)')},RM()?0:1300)},
 connoff:k=>{const c={...X.conn};delete c[k];X.conn=c;rr();toast('Disconnected. Items already brought in are hidden')},
 conntg:p=>{const c=X.conn[X.connId];X.conn={...X.conn,[X.connId]:{...c,[p]:!c[p]}};rr()},
 conndir:v=>{X.conn={...X.conn,[X.connId]:{...X.conn[X.connId],dir:v}};rr()}};
