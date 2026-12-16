// a note can be open in more than one place. Whatever is saved last must never bring back older words
const L=LAB,X=()=>L.X,wrong=[],wait=ms=>new Promise(r=>setTimeout(r,ms)),is=(what,a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b))wrong.push(`${what}: ${JSON.stringify(a)} instead of ${JSON.stringify(b)}`)};
const type=(id,v)=>{const n=document.getElementById(id);if(!n){wrong.push('no field '+id+' on '+L.cur());return}n.value=v;n.dispatchEvent(new Event('input',{bubbles:true}))},val=id=>(document.getElementById(id)||{}).value;
const page=async id=>{L.S.cur=id;L.jumpTo('photo-note');L.S.cur=id;L.render(true);await wait(120)},onPage=async(id,v)=>{await page(id);L.A.edit();await wait(120);type('edt',v);L.A.saveedit();await wait(150)};
// a photo chosen in the full editor and not saved, then new words on the page
await page('e1');L.A.ledit('e1');await wait(150);X().lePic='rain';L.A.back();await wait(150);
await onPage('e1','Newer words');L.A.ledit('e1');await wait(150);is('the full editor has the newer words and the other photo',[val('lb'),X().lePic],['Newer words','rain']);
L.A.lifesave();await wait(200);is('and saves both',[L.byId('e1').body,L.byId('e1').img],['Newer words','rain']);
// the words changed in both places
L.A.ledit('e1');await wait(150);type('lb','Written in the editor');L.A.back();await wait(150);if(L.sheet){L.sheet=null;L.render()}
await onPage('e1','Written on the page');L.A.ledit('e1');await wait(150);is('a question which words to go on with',!!L.sheet,true);L.A.askyes();await wait(150);is('the saved ones',val('lb'),'Written on the page');
type('lb','Written in the editor, again');L.A.back();await wait(150);await onPage('e1','On the page, again');L.A.ledit('e1');await wait(150);L.A.askno();await wait(150);is('or the other ones',val('lb'),'Written in the editor, again');
L.A.back();await wait(150);L.A.ledit('e1');await wait(150);is('it asks again after a look',!!L.sheet,true);L.A.askno();await wait(150);L.A.lifesave();await wait(200);is('and before newer words are replaced',[!!L.sheet,L.byId('e1').body],[true,'On the page, again']);L.A.askyes();await wait(200);is('saved',[L.byId('e1').body,X().leMix],['Written in the editor, again',false]);
// only the title changed in both places
L.A.ledit('e1');await wait(150);type('lt','Title in the editor');L.A.back();await wait(150);await page('e1');L.A.edit();await wait(120);type('edtt','Title on the page');L.A.saveedit();await wait(150);L.A.ledit('e1');await wait(150);is('a question about the title too',!!L.sheet,true);L.A.askyes();await wait(150);is('the saved title',val('lt'),'Title on the page');
// deleted and taken back, with words waiting in the editor
type('lb','Waiting words');L.A.back();await wait(150);L.A.delentry('e1');await wait(250);L.A.undo();await wait(200);L.A.ledit('e1');await wait(150);is('the waiting words are back too',[!!L.byId('e1'),val('lb')],[true,'Waiting words']);L.A.lifesave();await wait(200);if(L.sheet){L.A.askyes();await wait(200)}
// the sample draft does not go over your own words
X().le='sample';const D=[X().lifeTitle,X().lifeBody];L.resetAll();document.documentElement.dataset.motion='reduced';L.render(true);await onPage('e3','My own rain');L.jumpTo('editor-life');await wait(150);is('no old draft is waiting',val('lb'),'');
type('lb','Another line');L.A.lifesave();await wait(200);is('your own words stay',L.byId('e3').body,'My own rain');
// one note in both full editors
L.A.prowrite();await wait(150);if(L.sheet){L.A.askyes();await wait(150)}type('pt','In both');type('pb','First');L.A.prosave();await wait(200);const p=L.S.entries.find(e=>e.title==='In both');
L.A.ledit(p.id);await wait(150);type('lb','Second');L.A.lifesave();await wait(200);is('the Pro editor follows',[X().proBody,X().peMix],['Second',false]);
X().inserted=false;X().pe=p.id;L.jumpTo('editor-pro');await wait(150);type('pb','Third');L.A.prosave();await wait(200);is('and the other way round',[p.body,X().lifeBody,X().leMix],['Third','Third',false]);
// a deleted Pro note does not wait in its editor, and unsaved words can be gone on with
L.A.delentry(p.id);await wait(200);L.A.prowrite();await wait(200);is('an empty page after deleting',[!!L.sheet,val('pt'),val('pb')],[false,'','']);type('pt','Another');type('pb','One');L.A.prosave();await wait(200);const p2=L.S.entries.find(e=>e.title==='Another');L.jumpTo('editor-pro');await wait(150);type('pb','One and more');L.A.back();await wait(150);L.A.prowrite();await wait(150);L.A.askno();await wait(150);is('going on',[val('pb'),X().pe],['One and more',p2.id]);L.A.prosave();await wait(200);
// changed in both places, deleted and taken back: newer words are still not replaced without asking
L.jumpTo('editor-pro');await wait(150);type('pb','Older, in the editor');L.A.back();await wait(150);await onPage(p2.id,'Newer, on the page');L.A.delentry(p2.id);await wait(250);L.A.undo();await wait(200);L.jumpTo('editor-pro');await wait(150);L.A.prosave();await wait(200);
is('a question before the newer words go',[!!L.sheet,(L.byId(p2.id)||{}).body],[true,'Newer, on the page']);L.A.closesheet();await wait(100);
// Undo after choosing a version
L.A.ledit('e2');await wait(150);type('lb','My long way');L.A.lifesave();await wait(200);is('the formal page has the same words',X().formalBody,'My long way');L.jumpTo('sync-conflict');await wait(100);L.A.conflict('cloud');await wait(200);const cloud=L.byId('e2').body;L.A.undo();await wait(200);
is('undone everywhere',[cloud!=='My long way',L.byId('e2').body,X().lifeBody],[true,'My long way','My long way']);
// Lumina's draft instead of your words, and back
L.A.freshdraft();await wait(150);is('the draft',L.byId('e2').body!=='My long way',true);L.A.undo();await wait(150);is('your words again',[L.byId('e2').body,X().formalBody,X().lifeBody],['My long way','My long way','My long way']);
// deleting another journal leaves the open edit alone
await page('e1');L.A.edit();await wait(120);type('edt','Still typing');L.A.delentry('e5');await wait(150);is('the edit is still open',[L.editing,val('edt')],[true,'Still typing']);L.A.saveedit();await wait(150);is('and is saved',L.byId('e1').body,'Still typing');
// a place whose name starts the old one
const c=L.S.entries.find(e=>/^Old Town ./.test(e.loc));L.A.ledit(c.id);await wait(150);L.A.lepl('Old Town');L.A.lifesave();await wait(200);is('the new place',c.loc,'Old Town');
// a post written from a note is your own once you change it
L.A.ledit('e1');await wait(150);L.A.sharelife();await wait(200);if(L.sheet){L.A.askyes();await wait(150)}type('drcap','My own caption');L.A.back();await wait(150);L.A.newpost();await wait(150);is('the caption waits',val('drcap'),'My own caption');
// postcard words stay with their card, and those for another one come back with Undo
L.A.pcnew('e1');await wait(150);type('pcmsg','Dear Grandma');L.A.back();await wait(100);L.A.pcnew('e1');await wait(150);is('the same card',val('pcmsg'),'Dear Grandma');L.A.pcnew('e2');await wait(250);is('another card',val('pcmsg')!=='Dear Grandma',true);L.A.undo();await wait(150);is('and back',[val('pcmsg'),X().pc.id],['Dear Grandma','e1']);
// a photo that was shared is let go with its journal
const px=document.createElement('canvas');px.width=px.height=40;const k=await L.addPic(new File([await new Promise(r=>px.toBlob(r,'image/png'))],'p.png',{type:'image/png'}));
const own=L.newE({title:'Shared',body:'x',img:k});X().past=[{to:'Mina (demo)',t:'09:41',k,title:'Shared'},...X().past];L.A.delentry(own.id);L.S.bin=[];L.picSweep();is('its photo is gone',!!L.S.pics[k],false);L.jumpTo('past');await wait(100);is('and the history still opens',/Shared/.test(L.ph.innerText),true);
return wrong.join('\n');
