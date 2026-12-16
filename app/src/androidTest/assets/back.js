// Back closes the top thing and stays on the page; with nothing open it goes to the page before
const L=LAB,wrong=[],wait=ms=>new Promise(r=>setTimeout(r,ms)),back=async()=>{L.phoneBack.start(0);L.phoneBack.commit();await wait(420)};
const press=s=>{const b=document.querySelector(s);if(!b){wrong.push('no '+s+' on '+L.cur());return}b.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}))};
const top=async(what,screen,open,closed)=>{L.jumpTo(screen);await wait(250);await open();await wait(700);if(closed())wrong.push(what+' did not open');await back();if(!closed())wrong.push(what+' stays open after Back');if(L.cur()!==screen)wrong.push(`Back from ${what} went to ${L.cur()}`)};
const none=s=>()=>!document.querySelector(s);
await top('the quick menu','assistant-home',()=>press('.fab[data-a]'),()=>!L.qm);
await top('a sheet','storage',()=>press('[data-a="wipe"]'),()=>!L.sheet);
await top('the photo sender','photo-note',()=>press('[data-a^="sendpic"]'),none('.snd:not([hidden])'));
await top('the country list','world',async()=>{if(!document.querySelector('.scr:not(.leave) .wside.open'))press('.scr:not(.leave) [data-a="wside"]')},none('.scr:not(.leave) .wside.open'));
await top('a dial','camera-pro',()=>press('[data-a^="dial:"]'),()=>!L.X.dial);
await top('a step of the mood check-in','mood-check',()=>press('.scr:not(.leave) [data-a="qstep:1"]'),none('.scr:not(.leave) .qflow.s1'));
await top('an untouched edit box','photo-note',()=>press('[data-a="edit"]'),()=>!L.editing);
// every screen can be left, and home leaves the app
for(const k of L.SECTIONS.flatMap(s=>s[1].map(x=>x[0]))){if(k==='signin')continue;L.jumpTo(k);await wait(20);let n=0;while(L.canBack()&&n<8){L.phoneBack.commit();await wait(20);n++}if(L.canBack())wrong.push('no way out of '+k);if(L.cur()!==L.root())wrong.push(k+' ends at '+L.cur())}
return wrong.join('\n');
