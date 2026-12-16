// every screen: it opens, it is itself, nothing is missing, broken, unknown or wider than the phone
const L=LAB,wrong=[],wait=ms=>new Promise(r=>setTimeout(r,ms));
if(o.lang)L.X.lang=o.lang;if(o.scheme)L.S.scheme=o.scheme;if(o.empty)L.S.entries=[],L.S.arch=[];
const ids=L.SECTIONS.flatMap(s=>s[1].map(x=>[x[0],x[1]])).concat([['credits','Credits'],['all-screens','All screens']]);
for(const [k,p] of ids){
 const say=t=>wrong.push(`${p} ${k}: ${t}`);
 try{if(o.mode)L.S.mode=o.mode;L.jumpTo(k)}catch(e){say('throws '+e.stack.split('\n').slice(0,3).join(' | '));continue}
 await wait(45);
 const sc=L.ph.querySelector('.scr:not(.leave)');
 if(!sc||!sc.innerText.trim()){say('is empty');continue}
 if(k!=='signin'&&L.cur()!==k)say('shows '+L.cur());
 const t=sc.innerText,odd=/.{0,30}(Coming soon|undefined|NaN|\[object).{0,20}/.exec(t);
 if(odd)say('says '+odd[0]);
 for(const b of sc.querySelectorAll('[data-a]')){const [a,g]=b.dataset.a.split(':');if(!L.A[a])say('unknown action '+b.dataset.a);else if(a==='go'&&!L.V[g])say('leads nowhere: '+g)}
 if(sc.scrollWidth>sc.clientWidth+1)say('is too wide: '+sc.scrollWidth);
 for(const i of sc.querySelectorAll('img'))if(i.complete&&!i.naturalWidth&&i.getAttribute('src'))say('broken picture '+i.src)}
if(ids.length<120)wrong.push('only '+ids.length+' screens');
return [...new Set(wrong)].join('\n');
