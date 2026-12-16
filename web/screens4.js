/* ---------- P77 Local Sign-in ---------- */
V['signin']=()=>`<section class="lit sky top signs"><div class="wm" aria-label="Lumina">Lumina</div><div class="stack3">${['ginkgo','night','coffee'].map((k,i)=>`<div class="sp3" style="--r:${[-9,3,12][i]}deg;--x:${[-86,0,86][i]}px;--i:${i}">${pf(k,'height:100%')}</div>`).join('')}</div></section>
 <h1 style="margin-top:30px">${X.signup?'Make a nickname':'Welcome back'}</h1>
 ${X.signup?`<form data-f="signup" style="margin-top:22px"><div class="field"><input id="nick" placeholder="Nickname" autocomplete="off" aria-label="Nickname"></div><button class="btn acc" style="margin-top:12px" type="submit">Create &amp; sign in</button><button class="btn line" style="margin-top:8px" type="button" data-a="signupmode:0">I already have one</button></form>`
 :`<div class="list" style="margin-top:22px">${X.accounts.map((a,i)=>`<button class="li" data-a="signinas:${esc(a)}">${portraitOf(a,58)}<div class="sp t ser" data-nt>${esc(acctName(a))}</div><span class="chev">${ic('right')}</span></button>`).join('')}</div>
 <button class="btn acc" style="margin-top:14px" data-a="signinas:${esc(S.who)}" data-nt>${Tn('Continue as {}',esc(X.nick))}</button><button class="btn line" style="margin-top:8px" data-a="signupmode:1">Sign up</button>`}`;

/* ---------- P78 Profile ---------- */
V['profile']=()=>`${SK('Profile',`<div class="prf">${portraitOf(X.nick,190)}</div>`)}
 <form data-f="profile" style="margin-top:26px"><div class="field"><label class="sub" for="pn" style="display:block;margin:0 4px 8px;font-size:16px">Nickname</label><input id="pn" value="${esc(X.nick)}" autocomplete="off"></div>
 <div class="field" style="margin-top:12px"><label class="sub" for="pbio" style="display:block;margin:0 4px 8px;font-size:16px">Bio</label><textarea id="pbio" class="ser" rows="3" style="font-size:25px;line-height:1.24">${esc(X.bio)}</textarea></div>
 ${S.mode==='pro'?`<div class="glabel" style="margin-left:0">Body metrics</div><div class="row" style="gap:10px"><label class="field sp bmf"><span class="sub" style="font-size:15px">Height</span><input id="pht" inputmode="decimal" maxlength="5" value="${esc(X.body.h)}" aria-label="Height in centimetres"><em>cm</em></label><label class="field sp bmf"><span class="sub" style="font-size:15px">Weight</span><input id="pwt" inputmode="decimal" maxlength="5" value="${esc(X.body.w)}" aria-label="Weight in kilograms"><em>kg</em></label></div>`:''}
 <button class="btn" style="margin-top:16px" type="submit">Save profile</button></form>`;

/* ---------- P80 Writing Tone ---------- */
const LENS={Short:1,Medium:2,Detailed:3};
// the sample run, told in the chosen tone and at the chosen length (P68, P70 and P80)
function toneText(){const base=TONES[S.tone],s=S.tone==='Bullet Points'?base.split('\n'):base.split(/(?<=\.)\s/);return X.len==='Short'?s[0]:X.len==='Medium'?base:base+(S.tone==='Bullet Points'?'\nLegs heavy for 2 km, then easy':' Legs were heavy for the first two kilometres; after that the pace looked after itself.')}
V['tone']=()=>{const txt=toneText();
 return `${H('Writing tone')}
 <div class="glabel">Narrative style</div><div class="tone">${Object.keys(TONES).map(t=>`<button class="${S.tone===t?'on':''}" data-a="tone:${t}">${t}</button>`).join('')}</div>
 <div class="glabel">Journal length</div>${seg2([['Short','Short'],['Medium','Medium'],['Detailed','Detailed']],X.len,'len')}
 <div class="glabel">How a draft would read</div><p class="preview gs" key="${S.tone}${X.len}" style="margin:6px 0 0">${esc(txt)}</p>
 <div class="list" style="margin-top:12px"><button class="li" data-a="go:writing-model">${gly('models')}<div class="sp"><div class="t">Writing &amp; models</div></div><span class="chev">${ic('right')}</span></button></div>`};


/* ---------- P85 Data & Storage ---------- */
// what this account's journal really takes up on the phone: {p photos, a sound and clips, t tracks, n notes} in bytes
let used=null;
function usedRead(){if(!native.on)return;native.ask('usage').then(r=>{if(!r.ok)return;const l=r.files||{},n=re=>Object.keys(l).filter(k=>re.test(k)).reduce((a,k)=>a+l[k],0),u={p:n(/^[uv]_/),a:n(/^[arc]_/),t:gpxDoc().length,n:r.text||0};if(JSON.stringify(u)===JSON.stringify(used))return;used=u;if(cur()==='storage')render()})}
const sizeOf=b=>b<1e6?[Math.max(1,Math.round(b/1e3)),'KB']:b<1e9?[(b/1e6).toFixed(b<1e7?1:0),'MB']:[(b/1e9).toFixed(2),'GB'];
V['storage']=()=>{const u=used||{p:0,a:0,t:gpxDoc().length,n:JSON.stringify(S).length},[sz,un]=sizeOf(u.p+u.a+u.t+u.n);usedRead();return `${SK('Data &amp; storage',`<div class="fig" style="--fs:${sz.length>3||sz>99?150:200}px;margin-top:24px">${sz}<small>${un}</small></div>
  <div class="stor">${[['Photos',u.p,'var(--acc)'],['Audio',u.a,'#2776C6'],['Tracks',u.t,'#28795C'],['Notes',u.n,'var(--ink)']].filter(x=>x[1]).map(([t,g,c],i)=>`<i style="flex:${Math.sqrt(g).toFixed(0)};background:${c};--i:${i}" title="${t}"></i>`).join('')}</div>
  <div class="storl">${[['Photos','var(--acc)'],['Audio','#2776C6'],['Tracks','#28795C'],['Notes','var(--ink)']].map(([t,c])=>`<span><i style="background:${c}"></i>${t}</span>`).join('')}</div>`)}
 <div class="glabel">What is in it</div>
 <div class="stgrid"><button class="sc1" data-a="go:album"><span class="scm">${['ginkgo','night','pier','coffee','oldtown'].map(k=>`<i>${im(k,'','s')}</i>`).join('')}</span><b>Photos</b></button>
 <button data-a="go:audio"><span class="sca">${im('night','','s')}<span class="twv">${Array.from({length:26},(_,i)=>`<i style="height:${(14+Math.abs(Math.sin(i*1.7)*54+Math.sin(i*.6)*28)).toFixed(0)}%"></i>`).join('')}</span><em class="num">0:42</em></span><b>Voice &amp; sound</b></button>
 <button data-a="go:sessions"><span class="scr1"><span class="cmap" data-map="mini" data-r="0"><canvas class="mb"></canvas><svg class="trl"></svg></span><em class="num">6.42 km</em></span><b>Tracks</b></button>
 <button data-a="go:find"><span class="scn1"><span class="ser">${esc(firstS((S.entries.find(e=>!e.img&&e.body)||{body:'The first page is always the worst one.'}).body,90))}</span></span><b>Notes</b></button></div>
 <div class="glabel">Take it with you</div>
 <div class="list tobl">${[[tDoc('md'),'Markdown archive','expgo:md'],[tDoc('json'),'Structured JSON','expgo:json'],[tRoute(0),'GPX tracks','expgo:gpx'],...S.bin.length?[[`<span class="ico">${ic('trash')}</span>`,'Recently deleted','go:bin']]:[]].map(([i,t,a])=>`<button class="li" data-a="${a}">${i}<div class="sp"><div class="t">${t}</div></div><span class="chev">${ic('right')}</span></button>`).join('')}</div>
 <div class="glabel">Backup</div>
 <div class="list">${li('dl','Back up your journals','','','backup')}${li('refresh','Restore a backup','','','unpack')}</div>
 ${S.mode==='pro'?`<div class="glabel">Privacy redaction &amp; sync</div><div class="list"><div class="li"><div class="sp"><div class="t">Hide 300 m around home</div></div>${tg(S.priv.home,'priv:home','Hide 300 m around home')}</div><div class="li"><div class="sp"><div class="t">Strip shared photo EXIF</div></div>${tg(S.priv.exif,'priv:exif','Strip EXIF')}</div><div class="li"><div class="sp"><div class="t">Encrypt the cloud copy (demo)</div></div>${tg(S.priv.e2e,'priv:e2e','Encrypt the cloud copy (demo)')}</div></div>`:''}
 <button class="btn line" style="margin-top:24px" data-a="wipe">Reset demo data</button>`};

/* ---------- P86 Export ---------- */
V['export']=()=>{const g=X.exp==='gpx';return `${SK('Export notes',`<div class="fig" style="--fs:230px;margin-top:22px">${g?TRN.length:allE().length}<small>${g?'workouts':'entries'}</small></div>`)}
 <div class="glabel">Format</div>
 <div class="list tobl">${[['md','Markdown'],['json','JSON'],['gpx','GPX']].map(([k,t])=>`<button class="li" data-a="exp:${k}">${tDoc(k)}<div class="sp"><div class="t">${t}</div></div>${radio(X.exp===k)}</button>`).join('')}</div>
 <p class="one sub" style="margin:16px 2px 18px">${g?S.priv.home?'The last 300 m to your home are left out.':'Your way home is included.':'Original photos are not included.'}</p>
 <button class="btn acc" data-a="download">${ic('dl')}${g?'Save tracks':'Save notes'}</button>`};

/* ---------- P87 Subscription / P88 details ---------- */
V['subscription']=()=>`${H('Subscription')}
 <div class="card procard"><div class="ser">Lumina<br>Atlas Pro</div><div class="one">Demo plan, no payment</div></div>
 <div class="glabel">Included Pro benefits</div>
 <div class="list">${[['core','Dual-engine AI'],['watch','Wearable data'],['out','Open export']].map(([g,t])=>`<div class="li">${gly(g)}<div class="sp"><div class="t">${t}</div></div></div>`).join('')}</div>
 <div class="glabel">Plan</div>
 <div class="plans">${[['annual','Annual','$14.99','/ year'],['monthly','Monthly','$1.99','/ month']].map(([k,t,p,u])=>`<button class="plan ${X.plan===k?'on':''}" data-a="plan:${k}"><div class="row"><b class="sp">${t}</b>${X.plan===k?chk(true):''}</div><div class="ser plp">${p}<small> ${u}</small></div></button>`).join('')}</div>
 <button class="btn line" style="margin-top:14px" data-a="go:support-plan">Subscription details</button>
 <div class="glabel">Free vs Pro</div>
 <div class="cmp">${[['','Free','Pro'],['Photo journals','✓','✓'],['On-device AI','✓','✓'],['Cloud model option','–','✓'],['Health &amp; workouts','–','✓'],['GPX &amp; JSON export','–','✓']].map((r,i)=>`<div class="${i?'':'h'}">${r.map(c=>`<span>${c}</span>`).join('')}</div>`).join('')}</div>`;
V['support-plan']=()=>`${H('Subscription details')}
 <div class="card procard"><div class="ser">Lumina<br>Atlas Pro</div></div>
 <div class="list" style="margin-top:12px">${li('db','Data &amp; storage','','','go:storage')}${S.mode==='pro'?li('shield','Privacy dashboard','','','go:privacy'):''}</div>`;

/* ---------- P89 About / P90 Help / P91 Feedback / P92 Invite ---------- */
V['about']=()=>`${SK('About Lumina',`<div class="embs"><div class="embspin">${emblem(230)}</div></div><div class="fig" style="--fs:118px">${BUILD.v}</div>`)}
 <div class="sec"><h2>What’s new</h2></div>
 <div class="ser wnew">${['Your own camera, photos and sound','Share to any app','Back up and restore','Weather that moves through your photos'].map(t=>`<p>${t}</p>`).join('')}</div>
 <div class="list" style="margin-top:28px">${li('text','Three voices','','','marks')}${li('help','Help &amp; FAQ','','','go:help')}${li('share','Share Lumina','','','go:invite')}${li('img','Credits','','','go:credits')}</div>`;
const FAQ=[['How do I start my first journal?','In Lifestyle mode, tap the camera in the centre of the bar and take a photo. In Pro, the camera is at the top of Journal. If “Write a journal after each photo” is on, a draft appears, and it is yours to change.'],['Where can I find earlier photos?','Calendar shows every day with a thumbnail. Search finds titles, places and words; Memory Atlas finds them by place.'],['How do I switch to Pro mode?','Me → Mode → Pro. You stay on the same screen and keep every journal; only the tabs and the depth change.'],['Does sharing include my exact location?','No. Publish & Share removes exact GPS and EXIF, and hides 300 m around home if that protection is on. Only a GPX file contains the route.']];
V['help']=()=>`${H('Help &amp; FAQ')}
 <div class="faq" style="margin-top:16px">${FAQ.map(([q,a],i)=>`<div class="fq ${X.faq===i?'open':''}"><button data-a="faq:${i}" aria-expanded="${X.faq===i}"><span class="sp">${q}</span><span class="pm">${ic('plus')}</span></button><div class="fa"><div><p>${a}</p></div></div></div>`).join('')}</div>
 <div class="list" style="margin-top:16px">${li('sun','Appearance &amp; theme','','','go:appearance')}${S.mode==='pro'?li('shield','Privacy dashboard','','','go:privacy'):''}</div>`;
V['feedback']=()=>`${H('Feedback')}
 <div class="faces">${[['Okay','check'],['Good','smile'],['Love It','heart']].map(([t,i],k)=>`<button class="${X.fb.s===t?'on':''}" data-a="fbs:${t}"><span>${k===2?fic('heart'):ic(i)}</span>${k===2?'Love it':t}</button>`).join('')}</div>
 <form data-f="fbsave"><div class="field" style="margin-top:16px"><label class="sub" for="fbt" style="display:block;margin:0 4px 8px;font-size:16px">What could be improved?</label><textarea id="fbt" class="ser" rows="5" style="font-size:25px;line-height:1.24" placeholder="Anything at all">${esc(X.fb.t)}</textarea></div>
 <button class="btn acc" style="margin-top:14px" type="submit">Save locally</button></form>`;
V['invite']=()=>`${H('Share app')}
 <div class="lit invc">${emblem(64)}<p class="ser" id="invtx">I’ve been using Lumina Atlas to capture small moments: a photo, a place, a few honest words. It keeps everything on my phone. Try it with me?</p></div>
 <button class="btn acc" style="margin-top:14px" data-a="shareinv">${ic('share')}Share</button><button class="btn line" style="margin-top:8px" data-a="copyinv">${ic('copy')}Copy invite text</button>`;
