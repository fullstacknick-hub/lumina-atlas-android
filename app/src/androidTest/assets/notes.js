// what someone writes is never lost, mixed up or shown to another account
const L=LAB,wrong=[],wait=ms=>new Promise(r=>setTimeout(r,ms)),is=(what,a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b))wrong.push(`${what}: ${JSON.stringify(a)} instead of ${JSON.stringify(b)}`)};
const type=(id,v)=>{const n=document.getElementById(id);if(!n){wrong.push('no field '+id+' on '+L.cur());return}n.value=v;n.dispatchEvent(new Event('input',{bubbles:true}))},text=()=>L.ph.querySelector('.scr:not(.leave)').innerText,press=s=>{const b=L.ph.querySelector(s);if(!b){wrong.push('no '+s+' on '+L.cur());return}b.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}))};
const note=async(t,b)=>{L.A.write();await wait(200);type('lt',t);type('lb',b);L.A.lifesave();await wait(250);return L.S.entries.find(e=>e.title===t)};
const n0=L.S.entries.length,e=await note('First <i>own</i> note','One & two "three"');
is('a saved note',[!!e,L.S.entries.length],[true,n0+1]);if(!e)return wrong.join('\n');
is('its text is shown as written',/First <i>own<\/i> note/.test(text()),true);
// a half-written note waits, also when another one is opened
L.jumpTo('assistant-home');L.A.write();await wait(200);type('lt','Half');type('lb','a sentence that');L.jumpTo('map');await wait(100);L.A.ledit(e.id);await wait(200);
is('a question before the half-written note is put away',!!L.sheet,true);L.phoneBack.commit();await wait(200);
L.A.write();await wait(200);is('the half-written note',[document.getElementById('lt').value,document.getElementById('lb').value],['Half','a sentence that']);
// Back in the middle of an edit asks first
L.S.cur=e.id;L.jumpTo('photo-note');L.S.cur=e.id;L.render(true);await wait(100);L.A.edit();await wait(150);type('edt','Changed words');L.phoneBack.commit();await wait(250);
is('a question before changes are dropped',!!L.sheet,true);L.A.leavesave&&L.A.leavesave();await wait(250);is('the kept change',L.byId(e.id).body,'Changed words');
// deleting, and taking it back
L.A.delentry(e.id);await wait(150);is('deleted',!!L.byId(e.id),false);is('and in Deleted',L.S.bin.length,1);L.A.undo();await wait(150);is('undone',!!L.byId(e.id),true);
// two Pro notes are two notes
const pro=async(t,b)=>{L.A.prowrite?L.A.prowrite():L.jumpTo('editor-pro');await wait(200);if(L.sheet){L.A.askyes();await wait(200)}type('pt',t);type('pb',b);L.A.prosave();await wait(200)};
const n1=L.S.entries.length;await pro('Pro one','First body');await pro('Pro two','Second body');is('Pro notes',[L.S.entries.length-n1,(L.S.entries.find(x=>x.title==='Pro one')||{}).body,(L.S.entries.find(x=>x.title==='Pro two')||{}).body],[2,'First body','Second body']);
// older months are found and count as favourites
const sep=L.S.arch.find(x=>/^Sep/.test(x.d));sep.fav=true;L.jumpTo('stars');await wait(150);is('a September favourite',text().includes(sep.title),true);
L.S.mode='life';L.jumpTo('find');await wait(100);const q=L.ph.querySelector('.scr:not(.leave) input');q.value='September';q.dispatchEvent(new Event('input',{bubbles:true}));await wait(400);is('search by month',text().includes(sep.title),true);
// a related journal opened in the middle of an edit: the words stay with the journal they were written in
const other2=L.S.entries.find(x=>x.id!==e.id&&x.body),was2=other2.body;L.S.cur=e.id;L.jumpTo('photo-note');L.S.cur=e.id;L.render(true);await wait(100);L.A.edit();await wait(150);type('edt','Only for the first one');L.A.open(other2.id);await wait(150);
is('a question before another journal opens',[!!L.sheet,L.S.cur],[true,e.id]);L.A.leavesave();await wait(250);is('each journal keeps its own words',[L.byId(e.id).body,other2.body,L.S.cur],['Only for the first one',was2,other2.id]);
// the pencil pressed again does not drop what was typed
L.S.cur=e.id;L.render(true);L.A.edit();await wait(150);type('edt','Typed and not saved');L.A.edit();await wait(100);is('a question at the pencil',[!!L.sheet,L.editing],[true,true]);L.A.closesheet();await wait(100);
// what is open when Android ends the app is there again
is('the open edit is on record',(L.X.edt||{}).t,'Typed and not saved');const rec=JSON.parse(JSON.stringify(L.X.edt));L.editing=false;L.render();L.S.stack=['assistant-home'];L.X.edt=rec;L.edBack();L.render(true);await wait(150);
is('the edit goes on',[L.cur(),(document.getElementById('edt')||{}).value],['photo-note','Typed and not saved']);L.A.saveedit();await wait(150);is('and is saved',[L.byId(e.id).body,L.X.edt],['Typed and not saved',null]);
// the formal page and its journal are one; choosing a side of a conflict keeps both the same
const e2=L.byId('e2');if(e2){const b0=e2.body,f0=L.X.formalBody;L.X.formalBody='My own formal words';L.A.conflict('cloud');is('the cloud side reaches the journal',L.byId('e2').body,L.X.formalBody);L.A.conflict('local');is('the words on this phone come back',L.byId('e2').body,'My own formal words');L.X.formalBody=f0;L.X.conflict=null;L.byId('e2').body=b0}
// an entry of the sample editor opens like any other
L.A.ledit('e3');await wait(200);if(L.sheet){L.A.askyes();await wait(200)}is('Rain on the Window has its photo and place',!!L.ph.querySelector('.scr:not(.leave) .lepic'),true);
// a report only says what the journals still show
const wk=L.S.entries.filter(x=>/^Nov (9|1[0-5])$/.test(x.d)),keep=L.S.entries;L.S.entries=keep.filter(x=>!wk.includes(x));L.X.wk=0;is('a report of an empty week',/desk to ginkgo/.test(L.repOf(L.perOf('w')).title),false);L.S.entries=keep;
// parts of words are not words
is('brunch is no run',/workouts in November/.test(L.agReply('When did I last have brunch?').t),false);is('laundry is no weather',/°/.test(L.agReply('When did I do the laundry?').t),false);
// the two links that share a word: the suggested walk, and the way out to a page
L.S.link='pending';L.A.link('confirmed');is('the suggested walk is linked',L.S.link,'confirmed');
// the postcard carries the journal it shows
L.S.entries.unshift({...L.byId(e.id),id:'noimg',img:null,title:'Private words'});L.X.pc={...L.X.pc,id:'noimg',msg:null};is('a postcard of a journal with a photo',[!!L.pcOf().img,L.pcOf().title==='Private words'],[true,false]);L.S.entries.shift();
// another account has its own journal
const mine=L.S.entries.length,me=L.S.who,other=Object.keys(L.S.accts)[0]||'Sam';L.A.signinas(other);await wait(200);is('someone else does not see it',!!L.byId(e.id),false);await note('From the other account','x');L.A.signinas(me);await wait(200);is('back in the first account',[L.S.entries.length,!!L.byId(e.id),L.S.entries.some(x=>x.title==='From the other account')],[mine,true,false]);
return wrong.join('\n');
