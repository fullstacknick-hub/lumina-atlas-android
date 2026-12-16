/* ================= frames, weekly and monthly reports, share covers (P09, P95, P96, P103, P104) ================= */
/* ---------- frames: one set for postcards, issue covers and share covers; sizes hang on --u, so a thumbnail is the real thing ---------- */
const FRAMES=[['none','Full bleed'],['mat','Gallery mat'],['pola','Polaroid'],['gilt','Gilt rule'],['stamp','Postage stamp'],['film','35 mm film'],['corner','Photo corners'],['herb','Botanical'],['wood','Walnut'],['ink','Editorial ink']];
const SPRIG='<svg viewBox="0 0 60 60" aria-hidden="true"><g fill="none" stroke="#5f7a4c" stroke-width="1.3" stroke-linecap="round"><path d="M3 57C14 40 30 22 57 4"/><path d="M14 42c-8-2-10-9-9-15 6 2 10 8 9 15zM25 29c-7-4-8-11-5-17 6 4 8 10 5 17zM38 18c-5-5-5-11-1-15 4 5 5 10 1 15z" fill="#8fa777" fill-opacity=".55"/><path d="M17 40c6 4 13 2 17-3-6-3-13-3-17 3zM29 27c6 3 12 1 16-4-6-2-12-1-16 4z" fill="#a9bd90" fill-opacity=".55"/></g><g fill="#c98d7a"><circle cx="8" cy="22" r="2"/><circle cx="36" cy="38" r="1.8"/><circle cx="49" cy="22" r="1.8"/></g></svg>';
const frame=(k,inner,cap='',cls='')=>`<span class="fr fr-${FRAMES.some(f=>f[0]===k)?k:'none'} ${cls}"><span class="fri">${inner}</span>${k==='corner'?'<i></i><i></i><i></i><i></i>':k==='herb'?`<i>${SPRIG}</i><i>${SPRIG}</i>`:k==='pola'&&cap?`<span class="frc ser">${cap}</span>`:''}</span>`;
const framePick=(cur,act,img)=>`<div class="frp hscr" role="radiogroup" aria-label="Frame">${FRAMES.map(([k,n])=>`<button role="radio" aria-checked="${cur===k}" class="${cur===k?'on':''}" data-a="${act}:${k}"><span class="frt">${frame(k,pim(img,'s'))}</span><small>${n}</small></button>`).join('')}</div>`;
// a picture from the sample set, or one the user added
const pim=(k,sz='l')=>/^data:/.test(k||'')?`<img class="lz ok" src="${k}" alt="Your photo">`:im(k||'ginkgo','',sz);

/* ---------- report data: drafted from the notes, replaced field by field by what you type ---------- */
const REPX={w46:{title:'From desk to ginkgo walk',kw:['the long way','rain','ginkgo'],img:'ginkgo',sum:'Monday belonged to photos under the lamp. Midweek you crossed the bridge into a headwind and kept a slow morning at the café. The week ended outside, by the river and then twice under the ginkgos.'},
 w45:{title:'Things made by hand',kw:['bread','bowls','red tulips'],img:'pottery',sum:'A baguette that did not make it home, a first lopsided bowl, and a neighbour finally getting one phrase right through the wall.'},
 m10:{title:'Autumn moves slowly',kw:['autumn','the long way','rain'],img:'ginkgo',sum:'The long way home, rain on two windows, and the morning a baguette did not make it to the door.'},
 m9:{title:'The same table, four times',kw:['library','rain','the river'],img:'library',sum:'October settled into a habit: Saturday, the Old Library, the table by the tall window. In between, one yellow leaf and a pair of wet shoes.'},
 m8:{title:'The last warm evenings',kw:['sea','market','first page'],img:'pier',sum:'Plums from a careful stack, a pier where nobody wanted to leave, and a new notebook with nothing in it yet.'}};
// those words were drafted from the sample journals, so they hold only while all of that period are still there
const SMPD=[...E0,...ARCH0()].map(e=>[e.id,e.d]),smpIn=P=>{const l=SMPD.filter(([,d])=>P.kind==='w'?P.days.some(x=>dkey(x)===d):d.startsWith(MONS[P.M.m]));return l.length>0&&l.every(([id])=>byId(id))};
const perOf=kind=>{if(kind==='w'){const w=weekOf(X.wk);return{kind,key:'w'+w.no,es:w.es,lab:w.lab,no:'No. '+w.no,name:'Weekly',long:'Week '+w.no,days:w.days}}
 const m=monthOf(X.rpM);return{kind,key:'m'+X.rpM,es:m.es,lab:m.name+' 2026',no:'No. '+(X.rpM+1),name:'Monthly',long:m.name,M:m}};
const repDef=P=>{const es=P.es,by=es.slice().sort((a,b)=>words(b.body)-words(a.body)),pic=es.find(e=>e.img),top=tally(es,placeOf)[0];
 return{title:es.length?by[0].title:'A quiet '+(P.kind==='w'?'week':'month'),kw:tally(es,e=>e.tags||[]).slice(0,3).map(x=>x[0]),sum:es.length?`${plural(es.length,'note')} from ${plural(placeCount(es),'place')}, most often ${top[0]}. The longest was “${by[0].title}”.`:'Nothing was written, and that is allowed. The days still belong in the book.',img:pic?pic.img:'river',fr:'none',hi:by.slice(0,3).map(e=>firstS(e.body,130)),hid:by.slice(0,3).map(e=>e.id),plan:'',close:P.key==='m10'?X.issNote:'',priv:'',...smpIn(P)?REPX[P.key]:{}}};
const repOf=P=>({...repDef(P),...X.rep[P.key]});
const repEd=(P,f)=>!!(X.rep[P.key]&&f in X.rep[P.key]);
const repSet=(P,f,v)=>{X.rep={...X.rep,[P.key]:{...(X.rep[P.key]||{}),[f]:v}};if(P.key==='m10'&&f==='close')X.issNote=v;save()};
const repKind=()=>cur()==='month-report'?'m':cur()==='week'?'w':X.cv.kind;
// a draft is in pencil (.gs); once you change it, it is in ink and can be undone
const repMark=(P,f)=>`<span class="rmk" data-f="${f}">${repEd(P,f)?`<button class="lnk" data-a="repundo:${f}">Use the draft</button>`:''}</span>`;
const repVoice=(P,f)=>repEd(P,f)?'ser':'gs';

/* ---------- the share cover: it is given these fields and nothing else ---------- */
const coverOf=P=>{const r=repOf(P);return{mast:P.name,no:P.no,lab:P.lab,kw:r.kw[0]||'',title:r.title,sum:firstS(r.sum,150),img:r.img,fr:r.fr,st:[[P.es.length,'notes'],[photoCount(P.es),'photos'],[placeCount(P.es),'places']],own:['kw','title','sum'].filter(f=>repEd(P,f))}};
const coverHTML=(c,cls='')=>`<div class="mcov ${cls}">${frame(c.fr,`<span class="mci">${pim(c.img)}<span class="mcs"></span><span class="mct"><span class="mcm ser">Lumina</span><span class="mcx ser">${c.no.replace(/\D/g,'')}</span></span><span class="mcb">${c.kw?`<span class="mck ser" data-cv="kw" ${(c.own||[]).includes('kw')?'data-nt':''}>${esc(c.kw)}</span>`:''}<span class="mch ser" data-cv="title" ${(c.own||[]).includes('title')?'data-nt':''}>${esc(c.title)}</span></span></span>`,esc(c.lab))}</div>`;

// the report opens on its cover, standing in front of its own number
const repHead=P=>{const w=P.kind==='w',can=w?[X.wk>WKMIN,X.wk<0]:[X.rpM>MMIN,X.rpM<MMAX];
 return `${backbar()}<section class="lit sky rep"><div class="row"><h1 class="sp">${w?X.wk===0?'This week':'Week '+P.no.slice(4):P.long}</h1>${stepper(w?'wk':'rpm',can[0],can[1],w?'week':'month')}</div>
 ${seg2([['week','Weekly'],['month-report','Monthly']],w?'week':'month-report','repkind','margin-top:20px')}
 <div class="rcs"><span class="fig" aria-hidden="true">${P.no.slice(4)}</span><button class="rcv" data-a="cvopen:${P.kind}" aria-label="Open the share cover">${coverHTML(coverOf(P))}</button></div></section>`};
const repWords=(P,r)=>`<textarea class="rtt ${repVoice(P,'title')}" id="rep-title" rows="2" maxlength="60" aria-label="Cover title">${esc(r.title)}</textarea>${repMark(P,'title')}
 <div class="chips" style="margin-top:20px">${r.kw.map((k,i)=>`<button class="tagx ${i?'':'on'}" ${repEd(P,'kw')?'data-nt':''} data-a="repkwx:${i}" aria-label="Remove ${esc(k)}">${esc(k)}${ic('x','style="width:17px;height:17px"')}</button>`).join('')}${r.kw.length<5?`<form class="kwf" data-f="repkw"><input id="repkw" maxlength="18" placeholder="Add a word" autocomplete="off" aria-label="Add a keyword"></form>`:''}${repMark(P,'kw')}</div>
 <textarea class="ink ${repVoice(P,'sum')}" id="rep-sum" rows="5" maxlength="360" style="margin-top:18px" aria-label="Summary">${esc(r.sum)}</textarea>${repMark(P,'sum')}`;
const repHi=(P,r)=>r.hi.length?`<div class="sec"><h2>Highlights</h2>${repMark(P,'hi')}</div><div class="hil">${r.hi.map((h,i)=>{const e=byId(r.hid[i]);return `<div class="hir">${e?`<button data-a="open:${e.id}" aria-label="Open ${esc(e.title)}">${e.img?pf(e.img):`<span class="txtthumb ser">${esc(e.title)}</span>`}</button>`:''}<textarea class="${e&&!repEd(P,'hi')?voiceOf(e):'ser'}" id="rep-hi-${i}" rows="3" maxlength="150" aria-label="Highlight ${i+1}">${esc(h)}</textarea></div>`}).join('')}</div>`:'';
const repPriv=(P,r)=>{const w=P.kind==='w',f=w?'plan':'close';return `<div class="pvb lit"><div class="row"><h2 class="sp">Only for you</h2>${ic('lock')}</div>
 <label class="glabel" for="rep-${f}">${w?'Next week':'Closing note'}</label><textarea class="ink" id="rep-${f}" rows="3" maxlength="400" placeholder="${w?'One or two things, kindly sized':'What do you want to remember about '+P.long+'?'}">${esc(f==='close'&&P.key==='m10'?X.issNote:r[f])}</textarea>
 <label class="glabel" for="rep-priv">Private reflection</label><textarea class="ink" id="rep-priv" rows="3" maxlength="600" placeholder="What you would not put on a cover">${esc(r.priv)}</textarea></div>`};
const repGo=P=>`<div class="row" style="margin-top:18px;gap:8px"><button class="btn acc" data-a="cvopen:${P.kind}">${ic('share')}Make the cover</button>${P.kind==='m'&&P.key==='m10'?`<button class="btn line" data-a="go:issue">${ic('book')}Read the issue</button>`:''}</div>`;

/* ---------- P09 Weekly Report ---------- */
// the week across one day: each column is a day, from first light at the top to midnight at the bottom
const rhythm=P=>{const W=362,H=440,L=42,cw=(W-L-10)/7,y=h=>44+(h-6)/18*(H-70);return `<svg class="lix rhy" viewBox="0 0 ${W} ${H}" width="100%" role="group" aria-label="Notes by day and hour">
 <defs><linearGradient id="dayv" x1="0" y1="0" x2="0" y2="1">${SKYAT.map(([h,c])=>`<stop offset="${(y(h)/H).toFixed(3)}" style="stop-color:${c}"/>`).join('')}</linearGradient></defs><rect width="${W}" height="${H}" rx="28" fill="url(#dayv)"/>
 ${[[6,'6 am'],[12,'noon'],[18,'6 pm'],[24,'12 am']].map(([h,t])=>`<text x="12" y="${y(h)+(h===24?-4:4)}">${t}</text>`).join('')}${P.days.map((d,i)=>`<text x="${(L+cw*i+cw/2+4).toFixed(1)}" y="24" text-anchor="middle">${DAYN[i]}</text>`).join('')}
 ${P.es.map((e,i)=>{const d=(dateOf(e).getDay()+6)%7,cx=+(L+cw*d+cw/2+4).toFixed(1),cy=+y(hourOf(e)).toFixed(1);return `<g class="lxd" data-a="open:${e.id}" role="button" tabindex="0" aria-label="${esc(e.title)}, ${e.d} ${e.t}, ${words(e.body)} words" style="--i:${i}">${ptSvg(e,cx,cy)}</g>`}).join('')}</svg>`};
V['week']=()=>{const P=perOf('w'),r=repOf(P),wd=wordsIn(P.es);
 return `${repHead(P)}
 ${repWords(P,r)}
 <div class="sec"><h2>Writing rhythm</h2></div>
 <div>${P.es.length?rhythm(P):'<p class="ser lead">Seven blank pages. They belong in the book too.</p>'}</div>
 ${wtWeek(P.days)}
 ${repHi(P,r)}${repPriv(P,r)}${repGo(P)}
 ${P.es.length?`<div class="sec"><h2>Every note</h2></div><div class="list">${P.es.map(e=>erow(e)).join('')}</div>`:''}`};

/* ---------- P103 Monthly Report ---------- */
// the month as a contact sheet, in the same cells as the calendar (P05): a photo of the day, a paper cell for words only, a plain number if it was quiet
const dayKey=(M,d)=>MONS[M.m]+' '+d;
const heat=P=>{const M=P.M,rows=Math.ceil((M.first+M.days)/7)*7;
 return `<div class="cg7 lbl">${wkL().map(d=>`<span>${d}</span>`).join('')}</div><div class="cg7 days hmc">${Array.from({length:rows},(_,i)=>{const d=i-M.first+1;if(d<1||d>M.days)return '<span></span>';if(new Date(2026,M.m,d)>TODAY)return `<span class="cd later" style="--i:${i}">${d}</span>`;const l=M.es.filter(e=>e.d===dayKey(M,d)),p=l.find(e=>e.img);return l.length?`<button class="cd ${p?'':'pap'}" style="--i:${i}" data-a="open:${(p||l[0]).id}" aria-label="${dayKey(M,d)}, ${plural(l.length,'note')}">${p?pf(p.img,'','cdp'):''}<span>${d}</span></button>`:`<span class="cd" style="--i:${i}">${d}</span>`}).join('')}</div>`};
V['month-report']=()=>{const P=perOf('m'),r=repOf(P);
 return `${repHead(P)}
 ${repWords(P,r)}
 <div class="sec"><h2>The shape of ${P.long}</h2></div>${heat(P)}
 <div style="margin:22px 0 12px">${lightStrip(Array.from({length:P.M.days},(_,i)=>dayKey(P.M,i+1)),allE(),`The light of ${P.long}, day by day`)}</div>
 ${stat3([[P.es.length,'notes'],[wordsIn(P.es),'words'],[photoCount(P.es),'photos']])}
 ${repHi(P,r)}${repPriv(P,r)}${repGo(P)}`};

/* ---------- P104 Cover Studio ---------- */
const OBJS=[['mag','Magazine'],['env','Letter'],['film','Contact sheet']];
V['cover-studio']=()=>{const P=perOf(X.cv.kind),r=repOf(P),c=coverOf(P),ks=[...new Set([r.img,...P.es.filter(e=>e.img).map(e=>e.img),...(P.es.length<3?['river','ginkgo','oldtown']:[])])];
 return `${SK('Cover studio',`<div class="cvs" id="cvs">${coverHTML(c)}</div><div class="one" style="text-align:center">Only the cover leaves this phone.</div>`,`<button class="lnk" data-a="cvpng">${ic('dl')}Save image</button>`)}
 <div class="glabel">Frame</div>${framePick(r.fr,'cvframe',r.img)}
 <div class="glabel">Photo</div><div class="rel pcs">${ks.map(k=>`<button class="${k===r.img?'on':''}" data-a="cvimg:${k}" aria-pressed="${k===r.img}" aria-label="Use this photo">${pf(k)}</button>`).join('')}</div>
 <div class="glabel">Send it as</div>${seg2(OBJS,X.cv.obj,'cvobj')}

 <button class="btn acc" id="cvgo" style="margin-top:18px" data-a="cvpub">${ic('send')}Publish</button><button class="btn line" style="margin-top:8px" data-a="${X.cv.kind==='w'?'repjump:week':'repjump:month-report'}">Edit the words</button>`};


const repActs={
 rpm:n=>{X.rpM=Math.max(MMIN,Math.min(MMAX,X.rpM+ +n));rr()},
 reportm:m=>{X.rpM=+m;go('month-report')},
 repkind:s=>{if(cur()===s)return;S.stack.pop();S.stack.push(s);dir='cut';save();render(true)},
 repjump:s=>{const i=S.stack.lastIndexOf(s);if(i>=0){S.stack=S.stack.slice(0,i+1);dir='pop';keepTop=true;save();render(true)}else go(s)},
 repundo:f=>{const P=perOf(repKind()),o={...X.rep[P.key]};delete o[f];X.rep={...X.rep,[P.key]:o};rr();toast('Back to the draft')},
 repkwx:i=>{const P=perOf(repKind()),k=repOf(P).kw.slice();k.splice(+i,1);repSet(P,'kw',k);rr()},
 cvopen:k=>{X.cv={...X.cv,kind:k};go('cover-studio')},
 cvframe:k=>{repSet(perOf(X.cv.kind),'fr',k);rr()},
 cvimg:k=>{repSet(perOf(X.cv.kind),'img',k);rr()},
 cvobj:k=>{X.cv={...X.cv,obj:k};rr()},
 cvpub:()=>{const P=perOf(X.cv.kind),c=coverOf(P);islSend({cover:c,obj:X.cv.obj,from:document.querySelector('#cvs .mcov'),pics:P.es.filter(e=>e.img).map(e=>e.img)})},
 cvpng:async()=>{toast('Drawing the cover…');try{const P=perOf(X.cv.kind),ok=await saveImage(await coverPng(coverOf(P)),`lumina-${P.key}.png`);toast(ok?'Saved to your photos':'The image could not be saved')}catch(_){toast('The image could not be drawn here')}},
 pcframe:k=>{X.pcf=k;X.pc.flip=false;rr()},
 issframe:k=>{X.issF=k;rr();issGo(0)}};
ph.addEventListener('input',e=>{const id=e.target.id||'';if(!/^rep-/.test(id))return;const P=perOf(repKind()),v=e.target.value;let f=id.slice(4);
 if(/^hi-/.test(f)){const h=repOf(P).hi.slice();h[+f.slice(3)]=v;f='hi';repSet(P,f,h)}else repSet(P,f,v);
 // the field itself is never redrawn while you type: it changes voice, and its mark is renewed beside it
 if(e.target.classList.contains('gs'))e.target.classList.replace('gs','ser');
 const sc=ph.querySelector('.scr:not(.leave)'),mk=()=>sc&&sc.querySelector(`.rmk[data-f="${f}"]`),m=mk();if(m&&!m.querySelector('button')){m.outerHTML=repMark(P,f);fxPlay(mk(),'fx-on')}
 const c=coverOf(P);['title','sum'].forEach(k=>ph.querySelectorAll(`[data-cv="${k}"]`).forEach(n=>{n.toggleAttribute('data-nt',c.own.includes(k));n.textContent=c[k]}));});
ph.addEventListener('submit',e=>{if(!e.target.matches('[data-f="repkw"]'))return;e.preventDefault();const P=perOf(repKind()),i=document.getElementById('repkw'),v=i.value.trim().replace(/^#/,''),k=repOf(P).kw;if(!v||k.includes(v)){nope('repkw');return}repSet(P,'kw',[...k,v]);rr();const n=document.getElementById('repkw');n&&n.focus()});
