/* ---------- actions for P04–P92 ---------- */
const rr=()=>{save();render()};
const tgl=(arr,v)=>{const i=arr.indexOf(v);i<0?arr.push(v):arr.splice(i,1)};

// every action has a name of its own. A second one with the same name would silently take its place, so a test build reports it
const addActs=(...l)=>l.forEach(o=>{for(const k in o){if(BUILD.debug&&k in A)console.error('two actions are called '+k);A[k]=o[k]}});

addActs({
 // a gathered pin opens by zooming in; when its photos share one spot, each tap shows the next
 mapsel:id=>{const n=mapEl('atlas').querySelector(`[data-a="mapsel:${id}"]`),m=n&&n._m;let to=id;
  if(m&&m.length>1&&!mapOpen('atlas',n)&&X.mapSel===id){const l=m.map(x=>x.dataset.a.slice(7)).sort((a,b)=>ATL.findIndex(x=>x[0]===a)-ATL.findIndex(x=>x[0]===b));to=l[(l.indexOf(id)+1)%l.length]}X.mapSel=to;rr()},
 mzoom:a=>{const [id,k]=a.split(','),el=mapEl(id);if(!el)return;const w=el.clientWidth,h=el.clientHeight;mapEase(id,k==='fit'?mapHome(id,w,h):zoomAt(id,k==='in'?1.9:1/1.9,w/2,h/2),420)},
 mspot:i=>{if(!mapOpen('footprints',mapEl('footprints').querySelector(`[data-a="mspot:${i}"]`)))A.spot(i)},
 calview:v=>{X.calView=v;rr()},
 calsel:d=>{X.calSel=d;rr()},
 kchip:c=>{X.kq=c;X.khist=[c.toLowerCase(),...X.khist.filter(h=>h!==c.toLowerCase())].slice(0,10);rr()},
 kclear:()=>{X.khist=[];rr()},
 fsort:v=>{X.fsort=v;rr()},

 todo:i=>{X.todos[+i].d=!X.todos[+i].d;rr()},
 ckp:v=>{X.ck=+v;rr()},
 checkin:()=>{X.checked=!X.checked;X.quiet=false;X.ckd=15;rr();if(X.checked){burst();toast('Checked in. Good to see you')}},
 importaudio:()=>document.getElementById('afile').click(),

 tagsfor:k=>{X.tagFor=k;go('tags')},
 lifelink:v=>{X.lifeLink=v;rr()},

 linkas:k=>{X.linked[k]=!X.linked[k];rr()},
 cover:k=>{X.cover=k;rr();toast('Cover updated')},
 tagrm:t=>{const L=X.tags[X.tagFor];L.splice(L.indexOf(t),1);rr()},

 follow:u=>{tgl(X.follow,u);rr()},
 like:i=>{tgl(X.liked,+i);rr()},
 post:i=>{X.post=+i;go('post-options')},
 popt:k=>{const i=X.post;if(k==='later'){tgl(X.later,i);rr()}else if(k==='save'){tgl(X.saved,i);rr()}else if(k==='share'){const p=POSTS[i];if(p.img){sendPhoto({img:p.img,title:p.cap.split(/[.!?]/)[0].slice(0,44),text:p.cap,loc:'',from:ph.querySelector('.scr:not(.leave) .pf')});return}shareText(p.cap).then(shareSaid)}else if(k==='less'){if(!X.hidden.includes(i))X.hidden.push(i);back();setTimeout(()=>toast('Hidden from your feed · undo in Reduced recommendations'),60)}},
 restore:i=>{X.hidden=X.hidden.filter(x=>x!==+i);rr();toast('Restored to the feed')},
 wh:t=>{X.wh=t;rr()},

 titlenext:()=>{X.titleIdx=(X.titleIdx+2)%TITLES.length;rr()},
 titlepick:t=>{if(!leNew()&&!leSmp()){leFresh({title:t});return}X.lifeTitle=t;go('editor-life');setTimeout(()=>toast('Title set'),60)},
 trend:i=>{X.trend=+i;go('trend-'+i)},
 tsel:v=>{const [ti,i]=v.split(':').map(Number);X.tsel[ti]=i;rr()},
 hfav:k=>{X.favs[k]=!X.favs[k];rr()},
 devpri:d=>{X.devPri=d;rr()},
 fp:v=>{X.fp=v;rr()},
 spot:i=>{X.spot=+i;go('spot-'+i)},
 prolink:v=>{X.proLink=v;rr()},

 insertdraft:()=>{const d=toneText();if(!X.proBody.includes(d))X.proBody=(X.proBody.trim()+'\n\n'+d).trim();X.inserted=true;S.stack=S.stack.filter(s=>s!=='draft');if(!S.stack.includes('editor-pro'))S.stack.push('editor-pro');dir='pop';save();render(true);setTimeout(()=>toast('Draft added at the end'),60)},
 shareto:k=>{X.share[k]=!X.share[k];rr()},
 // the two networks are a demo. The card and the GPX file are real: they go to whichever app you pick
 publish:async()=>{const names={ig:'Instagram (demo)',th:'Threads (demo)',long:'Long-image card',gpx:'GPX'},sh=X.share,w=shrOf(),to=Object.keys(sh).filter(k=>sh[k]).map(k=>names[k]).join(', '),card=document.getElementById('shcard');
  X.past=[{to,t:hhmm(WTNOW.h),k:w.p[0]||null,title:w.t},...X.past].slice(0,40);const more=sh.gpx?[{name:'lumina-workouts.gpx',text:gpxDoc()}]:[];let pic=null;if(sh.long)try{pic=await cardPng(card,w)}catch(_){toast('The image could not be drawn here')}
  rr();burst();if(pic||more.length){shareSaid(pic?await shareBlob(pic,'lumina-card.png',{text:w.b.slice(0,900),title:w.t,more}):await shareBlob(new Blob([more[0].text],{type:'application/gpx+xml'}),more[0].name,{title:w.t}));return}toast('Demo: no outside service was contacted')},
 signupmode:v=>{X.signup=v==='1';rr()},
 signinas:a=>{switchAcct(a);S.signedIn=true;S.stack=[root()];dir='fade';save();render(true);toast(Tn('Signed in as {}',X.nick))},
 len:v=>{X.len=v;rr()},
 lang:l=>{X.lang=l;rr()},

 region:r=>{X.region=r;rr()},
 exp:k=>{X.exp=k;rr()},
 download:()=>{if(X.exp==='gpx'){saveFile('lumina-workouts.gpx','application/gpx+xml',gpxDoc(),'Exported '+TRN.length+' workouts');return}const es=allE().slice().sort((a,b)=>whenOf(b)-whenOf(a));let txt,type,name;if(X.exp==='md'){txt='# Lumina Atlas · journal export\n\n'+es.map(e=>`## ${e.title}\n${e.dw||''} ${e.d} 2026, ${e.t} · ${e.loc}${wtOf(e)?' · '+e.wx.replace(' · ',', '):''}\n\n${e.body||'(no text)'}\n`).join('\n');type='text/markdown';name='lumina-journals.md'}else{txt=JSON.stringify(es.map(({id,d,t,title,loc,body,cats,tags,wx})=>({id,date:d+' 2026',time:t,title,place:loc,weather:wtOf({wx})?wx:null,body,categories:cats,tags})),null,2);type='application/json';name='lumina-journals.json'}
  saveFile(name,type,txt,'Exported '+es.length+' entries')},
 plan:k=>{X.plan=k;rr()},
 faq:i=>{X.faq=X.faq===+i?-1:+i;const f=[...ph.querySelectorAll('.fq')];f.forEach((n,k)=>{n.classList.toggle('open',k===X.faq);n.querySelector('button').setAttribute('aria-expanded',k===X.faq)});save()},
 fbs:s=>{X.fb.s=s;rr()},
 copyinv:()=>copyText(document.getElementById('invtx').textContent).then(ok=>toast(ok?'Invite copied':'The text could not be copied')),
 shareinv:()=>shareText(document.getElementById('invtx').textContent,'Lumina Atlas').then(shareSaid),
});
function burst(){const b=ph.querySelector('.btn.acc,.btn.line');const r=document.createElement('div');r.className='burst';for(let i=0;i<12;i++){const s=document.createElement('i');s.style.setProperty('--a',(i*30)+'deg');r.appendChild(s)}ph.appendChild(r);setTimeout(()=>r.remove(),900)}
ph.addEventListener('submit',e=>{const f=e.target.closest('form[data-f]');if(!f)return;e.preventDefault();const k=f.dataset.f,val=id=>(document.getElementById(id)||{}).value||'';
 if(k==='ksubmit'){const q=val('kq').trim();if(q){X.khist=[q.toLowerCase(),...X.khist.filter(h=>h!==q.toLowerCase())].slice(0,10);X.kq=q;rr()}}
 if(k==='todoadd'){const t=val('tdi').trim();if(!t){nope('tdi');toast('Type a task first');return}X.todos.unshift({t,d:false});rr();document.getElementById('tdi').focus()}
 if(k==='tagadd'){const t=val('tgi').trim().replace(/^#/,'');const L=X.tags[X.tagFor];if(!t){nope('tgi');toast('Tag can’t be blank');return}if(L.includes(t)){nope('tgi');toast('Already on this note');return}L.push(t);rr();document.getElementById('tgi').focus()}
 if(k==='whadd'){const t=val('whi').trim();if(!t){nope('whi');toast('Write something first');return}X.whispers.unshift([X.wh==='All'?'Slow Mornings':X.wh,t.split(/[.!?\n]/)[0].slice(0,32),t]);rr();toast('Demo: nothing was sent')}
 if(k==='chatsend'){const t=val('cin').trim();X.chatTone=val('ctone')||X.chatTone;if(!t)return;X.chat.push(['me',t]);rr();chEnd();
  const who=S.who;setTimeout(()=>{if(S.who!==who)return;const a=chatSay(t,X.chatTone);X.chat.push(['ai',a.t,a.id]);if(cur()==='assistant-chat'){rr();chEnd()}else save()},1100)}
 if(k==='signup'){const n=val('nick').trim();if(!n){nope('nick');toast('Nickname can’t be blank');return}if(X.accounts.map(a=>a.toLowerCase()).includes(n.toLowerCase())||n.toLowerCase()===X.nick.toLowerCase()){nope('nick');toast('That nickname is taken on this device');return}X.accounts.push(n);X.signup=false;A.signinas(n);A.marks()}
 if(k==='profile'){const n=val('pn').trim();if(!n){nope('pn');toast('Nickname can’t be blank');return}const ht=document.getElementById('pht');if(ht){const num=(id,lo,hi)=>{const v=val(id).trim().replace(',','.');return v===''?'':+v>=lo&&+v<=hi?String(+v):null},h=num('pht',50,260),w=num('pwt',2,400);if(h===null||w===null){nope(h===null?'pht':'pwt');toast(h===null?'Height should be between 50 and 260 cm':'Weight should be between 2 and 400 kg');return}X.body={...X.body,h,w}}X.nick=n;X.bio=val('pbio');save();back();setTimeout(()=>toast('Profile saved'),60)}
 if(k==='fbsave'){X.fb.t=val('fbt');rr();toast('Saved as a local draft')}
});
ph.addEventListener('input',e=>{const id=e.target.id;
 if(id==='kq'){X.kq=e.target.value;save();const q=X.kq.trim();fxPatch(document.getElementById('kres'),q?kres(allE().filter(x=>match(x,q)),q):kempty())}
 if(id==='fq'){X.fq=e.target.value;save();fxPatch(document.getElementById('fres'),fres())}
 if(id==='lb'){X.lifeBody=e.target.value;const nw=document.getElementById('ltnew');if(nw&&!leSmp())nw.hidden=!leIdeas().length;if(X.lifeAi){X.lifeAi=false;e.target.classList.remove('gsi');document.getElementById('lbai')?.remove()}save()}
 if(id==='lt'){X.lifeTitle=e.target.value;save()}
 if(id==='locq'){X.locq=e.target.value;save();fxPatch(document.getElementById('locres'),locres())}
 if(id==='fpq'){X.fpq=e.target.value;save();const p=e.target.selectionStart;render();const n=document.getElementById('fpq');if(n){n.focus();n.setSelectionRange(p,p)}}
});
ph.addEventListener('change',e=>{if(e.target.id==='afile'&&e.target.files[0]){const f=e.target.files[0];e.target.value='';importAudio(f)}});
// the file is copied into the journal, with the shape of its own sound
async function importAudio(f){const name=f.name;let dur=0,lv=[];try{f=await still(f);const c=new OfflineAudioContext(1,1,8000),b=await c.decodeAudioData(await f.arrayBuffer());dur=b.duration;const d=b.getChannelData(0),n=48,w=Math.floor(d.length/n)||1;for(let i=0;i<n;i++){let m=0;for(let j=i*w;j<(i+1)*w&&j<d.length;j+=8)m=Math.max(m,Math.abs(d[j]));lv.push(+Math.max(.05,m).toFixed(2))}const top=Math.max(...lv);lv=lv.map(x=>+(x/top).toFixed(2))}catch(_){}
 if(!dur){toast('That file could not be read as audio');return}const id=stampId(),url=await keepFile('a_'+id+'.'+extOf(f,(/\.(\w{2,4})$/.exec(name)||[])[1]?.toLowerCase()||'m4a'),f);if(!url){toast('This phone is full. The recording was not kept');return}
 X.media=[{kind:'audio',id:'r'+id,name,dur:Math.max(1,Math.round(dur*10)/10),lv,url},...X.media];if(cur()!=='media')go('media');else rr();toast('Added to the library')}
ph.addEventListener('scroll',e=>{const g=e.target;if(g.id!=='gal')return;const w=g.firstElementChild?g.firstElementChild.offsetWidth+12:1;const i=Math.round(g.scrollLeft/w);g.parentElement.querySelectorAll('.gdots i').forEach((d,k)=>d.classList.toggle('on',k===i));[...g.children].forEach((c,k)=>c.classList.toggle('cur',k===i))},true);
A.mimport=()=>document.getElementById('mfile').click();
ph.addEventListener('change',e=>{if(e.target.id==='mfile'&&e.target.files[0]){const f=e.target.files[0];e.target.value='';addPic(f).then(k=>{if(!k)return;X.media=[{kind:'photo',id:'r'+stampId(),name:f.name,key:k},...X.media];rr();toast('Added to the library')})}});

addActs(worldActs,timeActs,repActs,comActs,vaultActs,agentActs,quietActs,islActs,sendActs,skyActs,camActs,noteActs,fitActs,phoneActs);

/* ---------- actions for P93–P99, atlas playback and quiet days ---------- */
addActs({
 thread:i=>{X.thr=+i;go('thread')},
 tlink:v=>{const [k,s]=v.split(':'),i=X.thr,was=kept(i);X.tl={...X.tl,[lkey(i,k)]:s};rr();
  if(s==='no')toast('Unlinked. Both notes stay as they are');else if(s==='yes')toast(!was&&kept(i)?'Kept as one of your stories':'Linked. Marked as confirmed by you')},
 threadhide:i=>{if(!X.thide.includes(+i))X.thide.push(+i);back();setTimeout(()=>toast('Hidden. You can bring it back below'),60)},
 threadback:()=>{X.thide=[];rr()},
 ckday:d=>{X.ckd=+d;rr()},
 quiet:()=>{X.quiet=!X.quiet;if(X.quiet)X.checked=false;X.ckd=15;rr()},
 atplay:()=>{atOn?atStop():atPlay()},
 // the same card goes on with your words. Words for another one can be brought back
 pcnew:v=>{if(held(()=>A.pcnew(v)))return;const [id,to]=v.split(':'),was=X.pc,same=id===was.id,words=!same&&(was.msg||'').trim();X.pc={id,to:to||was.to,msg:same?was.msg:null,flip:false};go('postcard');if(words)setTimeout(()=>toast('A new card',()=>{X.pc=was;rr()}),60)},
 pcpick:id=>{const l=ph.querySelector('.scr:not(.leave) .pcs').scrollLeft;X.pc.id=id;X.pc.flip=false;rr();ph.querySelector('.scr:not(.leave) .pcs').scrollLeft=l},
 pcflip:()=>{X.pc.flip=!X.pc.flip;save();document.getElementById('pcard').classList.toggle('flip',X.pc.flip)},
 pcto:n=>{X.pc.to=n;rr()},
 pcplace:()=>{X.pcPlace=!X.pcPlace;X.pc.flip=true;rr()},
 pcsend:()=>{const p=X.pc,to=p.to.trim(),m=pcMsg().trim();if(!to){nope('pcname');toast('Add a name first');return}if(!m){nope('pcmsg');toast('Write a few words first');return}
  if(A.pcsend.busy)return;A.pcsend.busy=true;const sc=ph.querySelector('.scr:not(.leave)'),w=ph.querySelector('.scr:not(.leave) .pcw');sc.scrollTo({top:0,behavior:RM()?'auto':'smooth'});
  setTimeout(()=>w.classList.add('gone'),RM()?0:380);
  const e=pcOf(),pic=pcardPng(e).catch(()=>null);
  // Android does not say whether it was sent in the end, so the words stay and the card is listed as made
  setTimeout(async()=>{X.pc={...X.pc,flip:false};if(cur()==='postcard')rr();else save();const b=await pic,r=b?await shareBlob(b,'lumina-postcard.png',{text:m,title:e.title}):await shareText(m,e.title);A.pcsend.busy=false;shareSaid(r);if(r.ok&&!(X.sent[0]&&X.sent[0].id===e.id&&X.sent[0].to===to&&X.sent[0].m===m)){X.sent=[{id:e.id,to,m},...X.sent];if(cur()==='postcard')rr();else save()}},RM()?0:1250)},
 isscover:()=>{X.iss++;const g=document.getElementById('iss'),l=g.scrollLeft;rr();const n=document.getElementById('iss');n.scrollLeft=l;issGo(0)},
 isspage:n=>issGo(+n),
 lix:id=>{X.lix=id;rr()},
 sby:k=>{X.sdraft.by=k;rr()},
 seal:()=>{const d=X.sdraft,b=d.b.trim();if(!b){nope('sdb');toast('Write something to seal first');return}if(d.by==='date'&&!(d.date>'2026-11-15')){nope('sdon');toast('Pick a date after today');return}
  X.seals.unshift({by:d.by,on:d.by==='date'?d.date:d.place,made:'2026-11-15',b});d.b='';rr();const sc=ph.querySelector('.scr:not(.leave)');sc.scrollTo({top:0,behavior:RM()?'auto':'smooth'});toast('Sealed. See you then')},
 // the seal breaks and the flap lifts first; then the letter takes the envelope's place
 unseal:i=>{const el=ph.querySelector(`.scr:not(.leave) .env[data-k="${i}"]`),end=()=>cur()==='sealed'?rr():save();X.seals[+i].open=true;if(!el||RM()){end();return}el.classList.add('opening');setTimeout(end,950)},
 marks:()=>{X.mkok='';go('marks')},
 mkans:v=>{X.mkok=v;rr()},
 mkdone:()=>{S.stack.length>1?back():tab(root())},
});
ph.addEventListener('input',e=>{const id=e.target.id,v=e.target.value,tx=(k,t)=>{document.getElementById(k).textContent=t};
 if(id==='atr'){if(atOn)atStop();atSet(+v)}
 if(id==='tend'){X.tend={...X.tend,[X.thr]:v};save()}
 if(id==='pcmsg'){const first=X.pc.msg===null;X.pc.msg=v;save();tx('pcm',v);tx('pcn',v.length+' / '+PCMAX);const c=document.getElementById('pcard');if(!X.pc.flip){X.pc.flip=true;c.classList.add('flip')}if(first){const c=document.getElementById('pcwho');if(c){c.textContent='Your words';fxPlay(c,'fx-txt')}}}
 if(id==='pcname'){X.pc.to=v;save();document.getElementById('pcto').toggleAttribute('data-nt',!!v);tx('pcto',v||'Someone');tx('pcgo',Tn('Send to {}',v||'…'));ph.querySelectorAll('.scr:not(.leave) .chips button').forEach(b=>b.classList.toggle('on',b.textContent===v))}
 if(id==='isnote'){X.issNote=v;if(X.rep.m10)delete X.rep.m10.close;save()}
 if(id==='sdb'){X.sdraft.b=v;save()}
 if(id==='sdon'){X.sdraft.date=v;save()}
 if(id==='sdpl'){X.sdraft.place=v;save()}
});
ph.addEventListener('change',e=>{if(e.target.id==='atr')save()});
ph.addEventListener('keydown',e=>{const id=e.target.id,d=/^Arrow(Right|Up)$/.test(e.key)?1:/^Arrow(Left|Down)$/.test(e.key)?-1:0;
 if(id==='atr'&&d){e.preventDefault();if(atOn)atStop();atSet(Math.max(0,Math.min(ATL.length-1,Math.round(mapT())+d)));save()}
 if(id==='iss'&&/^Arrow(Left|Right)$/.test(e.key)){e.preventDefault();if(!e.repeat||performance.now()-issT>280)issGo(issP+d)}
 const g=e.target.closest&&e.target.closest('.lxd');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();const a=g.dataset.a;A.lix(a.slice(4));const n=ph.querySelector(`.scr:not(.leave) [data-a="${a}"]`);n&&n.focus({preventScroll:true})}});
// the page is remembered, not read back from a scroll that is still moving, so quick key presses never skip or lose one
const issDots=()=>document.querySelectorAll('#issdots i').forEach((d,k)=>d.classList.toggle('on',k===issP));
function issGo(n){const g=document.getElementById('iss');if(!g)return;issP=Math.max(0,Math.min(g.children.length-1,n));issT=performance.now();issDots();mxSlide(g,issP*g.clientWidth)}
ph.addEventListener('scroll',e=>{const g=e.target;if(g.id!=='iss'||g._slide)return;issP=Math.round(g.scrollLeft/g.clientWidth);issDots()},true);
