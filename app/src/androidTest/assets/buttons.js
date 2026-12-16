// every button on every screen is pressed once, from a fresh state, with Android's own side answering "cancelled"
const L=LAB,wrong=[],errs=[],wait=ms=>new Promise(r=>setTimeout(r,ms));
addEventListener('error',e=>errs.push((e.error&&e.error.stack||e.message).split('\n').slice(0,3).join(' | ')));
addEventListener('unhandledrejection',e=>errs.push((e.reason&&e.reason.stack||String(e.reason)).split('\n').slice(0,3).join(' | ')));
const ask=L.native.ask,click=HTMLInputElement.prototype.click;
L.native.ask=async(op,a,b)=>/^(set|bars|back|secure|usage)$/.test(op)?ask(op,a,b):op==='put'?{ok:true}:{ok:false,cancelled:true};
HTMLInputElement.prototype.click=function(){if(this.type!=='file')click.call(this)};
if(o.empty)L.S.entries=[],L.S.arch=[];
const fresh=JSON.stringify(L.S),ids=L.SECTIONS.flatMap(s=>s[1].map(x=>x[0])).concat(['credits']).slice(o.from,o.to);let n=0;
const open=k=>{Object.assign(L.S,JSON.parse(fresh));L.sheet=null;L.qm=false;L.editing=false;L.jumpTo(k)};
// nothing answers behind a closed shutter, so a press only counts once it is open again
const shut=async k=>{for(let i=0;L.camShutOn&&i<400;i++)await wait(20);if(L.camShutOn)wrong.push(k+' keeps the shutter closed')};
const all=()=>[...L.ph.querySelectorAll('.scr:not(.leave) [data-a],.nav [data-a],.fab[data-a]')];
for(const k of ids){
 open(k);await wait(20);
 const acts=[...new Set(all().map(b=>b.dataset.a))].slice(0,o.few?12:90);
 for(const a of acts){
  const c=errs.length;await shut(k);open(k);const b=all().find(x=>x.dataset.a===a);if(!b)continue;
  b.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));n++;await wait(10);
  const s=L.ph.querySelector('.scr:not(.leave)');if(!s||!s.innerHTML)wrong.push(`${k} [${a}] leaves an empty page`);
  document.querySelectorAll('.islw [data-i="close"],.snd [data-s="close"]').forEach(x=>x.click());
  if(errs.length>c)wrong.push(`${k} [${a}] ${[...new Set(errs.slice(c))].join(' ;; ')}`)}}
await wait(1500);
if(errs.length&&!wrong.length)wrong.push(...new Set(errs));
L.native.ask=ask;HTMLInputElement.prototype.click=click;
if(n<ids.length)wrong.push('only '+n+' buttons were pressed');
return [...new Set(wrong)].join('\n');
