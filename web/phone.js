/* ================= what the phone does for the page: files, sharing, the credits page =================
   Photos, clips and recordings are files in the app's private storage, served under /media/. The state only holds their addresses.
   In a plain browser (no native side) they stay data URLs, so the page can still be tried there. */
const MEDIA='/media/',stampId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,5);
const dataUrl=b=>new Promise((ok,no)=>{const f=new FileReader;f.onload=()=>ok(f.result);f.onerror=no;f.readAsDataURL(b)});
const EXT={'image/webp':'webp','image/jpeg':'jpg','image/png':'png','image/gif':'gif','image/heic':'heic','image/avif':'avif','video/webm':'webm','video/mp4':'mp4','audio/webm':'webm','audio/mp4':'m4a','audio/x-m4a':'m4a','audio/aac':'aac','audio/mpeg':'mp3','audio/ogg':'ogg','audio/wav':'wav','audio/x-wav':'wav','audio/flac':'flac','audio/amr':'amr','audio/3gpp':'3gp'};
const extOf=(b,other)=>EXT[(b.type||'').split(';')[0]]||other;
// keeps a file and gives back its address, or '' when the phone is full
async function keepFile(name,b){if(!native.on)return b.size<3e6?dataUrl(b):URL.createObjectURL(b);const r=await native.ask('put',{name},await b.arrayBuffer());return r.ok?MEDIA+name:''}
// sound and film are played from memory: an address under /media/ cannot be wound back and forth
const MURL=new Map;
async function mediaUrl(u){if(!u||!u.startsWith(MEDIA))return u||'';let v=MURL.get(u);if(!v){v=URL.createObjectURL(await (await fetch(u)).blob());MURL.set(u,v);if(MURL.size>6){const [k,o]=MURL.entries().next().value;MURL.delete(k);URL.revokeObjectURL(o)}}return v}
// files nothing refers to are cleared when the app starts, never while something can still be undone
function sweepMedia(){if(!native.on||broken)return;save();const keep=new Set;store.keys().forEach(k=>{for(const m of (store.get(k)||'').matchAll(/\/media\/([\w-]+\.\w+)/g))keep.add(m[1])});native.ask('sweep',{keep:[...keep]})}
// Android lends a picked file for one reading only, so it is read once, into memory
const still=async f=>f instanceof File?new Blob([await f.arrayBuffer()],{type:f.type}):f;
// a picture that can be drawn at once: turned the right way up, its longest side at most max, optionally only its middle (zoom)
async function picOf(b,max,zoom=1,mirror=false){const i=await createImageBitmap(b),w=i.width/zoom,h=i.height/zoom,k=Math.min(1,max/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.imageSmoothingQuality='high';if(mirror){g.translate(c.width,0);g.scale(-1,1)}g.drawImage(i,(i.width-w)/2,(i.height-h)/2,w,h,0,0,c.width,c.height);i.close();
 return new Promise((ok,no)=>c.toBlob(o=>o?ok(o):no(Error('blank')),'image/webp',.86))}

// some phones take photos as HEIC, which a web page cannot read. Android can: it hands back a JPEG, in memory only
async function asJpeg(b){const r=await native.ask('jpeg',{},await b.arrayBuffer());if(!r.ok)throw Error('unreadable');return new Blob([Uint8Array.from(atob(r.jpeg),c=>c.charCodeAt(0))],{type:'image/jpeg'})}

/* ---------- leaving the app: Android shows where it goes ---------- */
// what there is to say once Android has taken over, or could not
const shareSaid=r=>{if(r&&!r.ok&&!r.cancelled)toast(r.why==='file'?'The file could not be written':'There is no app to share with')};
const copyText=async t=>native.on?(await native.ask('copy',{text:t})).ok:navigator.clipboard?navigator.clipboard.writeText(t).then(()=>true,()=>false):false;
const shareText=(text,title)=>native.on?native.ask('share',{text,title:title||null}):navigator.share?navigator.share({text}).then(()=>({ok:true}),()=>({ok:false})):Promise.resolve({ok:false});
const shareBlob=async(b,name,{text,title,more}={})=>native.ask('share',{name,type:b.type,text:text||null,title:title||null,more:more||[]},await b.arrayBuffer());
// a photo: yours from its original, without its details while that protection is on; a sample as a plain JPEG
async function sharePic(k,o={}){const own=(S.orig||{})[k]||(S.pics||{})[k];if(native.on&&own&&own.startsWith(MEDIA))return native.ask('share',{media:own.slice(MEDIA.length),clean:!!S.priv.exif,text:o.text||null,title:o.title||null});
 const i=new Image;i.src=PH[k]&&PH[k].src||`img/l/${k}.webp`;await i.decode();const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;c.getContext('2d').drawImage(i,0,0);return shareBlob(await new Promise(f=>c.toBlob(f,'image/jpeg',.92)),'lumina-photo.jpg',o)}
const openOut=url=>native.on?native.ask('open',{url}).then(r=>{if(!r.ok)toast('No browser on this phone')}):window.open(url,'_blank','noopener');
// into the phone's own gallery
const saveImage=async(b,name)=>{if(native.on)return (await native.ask('gallery',{name,type:b.type},await b.arrayBuffer())).ok;const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);return true};

/* ---------- any piece of a screen as a picture ----------
   It is redrawn inside an SVG with its photos and fonts packed in, then turned into a PNG.
   It stands in a bare copy of the phone, because the serif, the accent and the theme are variables on .ph. */
let fontCss='';
async function nodePng(el,W,H,extra='',scale=1){const n=document.createElement('div');n.className='ph'+(ph.classList.contains('dark')?' dark':'');n.lang=ph.lang;n.dir=ph.dir;[...ph.style].filter(k=>k.startsWith('--')).forEach(k=>n.style.setProperty(k,ph.style.getPropertyValue(k)));
 Object.assign(n.style,{position:'static',width:W+'px',height:H+'px',margin:'0',background:'none',overflow:'hidden'});n.appendChild(el.cloneNode(true));
 const b64=async u=>dataUrl(await (await fetch(u)).blob());
 const cv=[...el.querySelectorAll('canvas')];[...n.querySelectorAll('canvas')].forEach((c,i)=>{const g=document.createElement('img');g.className=c.className;try{g.src=cv[i].toDataURL()}catch(_){}g.style.cssText=c.style.cssText;c.replaceWith(g)});
 for(const i of n.querySelectorAll('img')){i.style.backgroundImage='';if(i.matches('.lz'))i.className='lz ok';const s=i.getAttribute('src');if(s&&!/^data:/.test(s))i.src=await b64(s)}
 if(!fontCss)fontCss=(await Promise.all([['Instrument Serif','InstrumentSerif-Regular','normal','400'],['Instrument Serif','InstrumentSerif-Italic','italic','400'],['Geist','Geist','normal','100 900']].map(async([f,u,s,w])=>`@font-face{font-family:"${f}";font-style:${s};font-weight:${w};src:url(${await b64('fonts/'+u+'.ttf')})}`))).join('\n');
 const css=[...document.querySelectorAll('style')].map(s=>s.textContent).join('\n').replace(/@font-face{[^}]*}/g,'').replace(/@keyframes[^{]+{(?:[^{}]*{[^{}]*})*[^{}]*}/g,''),xml=new XMLSerializer().serializeToString(n);
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W*scale}" height="${H*scale}" viewBox="0 0 ${W} ${H}"><foreignObject width="${W}" height="${H}"><div xmlns="http://www.w3.org/1999/xhtml" style="width:${W}px;height:${H}px;font-family:Geist,sans-serif"><style><![CDATA[${fontCss}\n${css}\n${extra}]]></style>${xml}</div></foreignObject></svg>`;
 const i=new Image;i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);await i.decode();await new Promise(r=>setTimeout(r,160));const c=document.createElement('canvas');c.width=W*scale;c.height=H*scale;c.getContext('2d').drawImage(i,0,0,c.width,c.height);
 return new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(Error('blank')),'image/png'))}

// the report cover (P104), the card of P74 with its words, and the front of a postcard
const laid=h=>{const d=document.createElement('div');d.innerHTML=h;return d.firstElementChild};
const coverPng=c=>nodePng(laid(coverHTML(c)),1080,1350,'.mcov{width:1080px!important;box-shadow:none!important}');
const cardPng=(card,w)=>{const c=card.cloneNode(true),b=w.b.trim();c.querySelectorAll('button').forEach(n=>n.remove());c.style.marginTop='0';if(b)c.insertAdjacentHTML('beforeend',`<p class="ser" style="font-size:22px;line-height:1.36;margin:18px 6px 4px;white-space:pre-line">${esc(b)}</p>`);
 const box=laid(`<div style="padding:20px;background:var(--bg)"></div>`);box.appendChild(c);return tallPng(box)};
// as tall as it turns out to be
const tallPng=box=>{const m=laid('<div style="position:absolute;visibility:hidden;width:402px"></div>');m.appendChild(box.cloneNode(true));ph.appendChild(m);const h=Math.ceil(m.offsetHeight);m.remove();return nodePng(box,402,h,'',2.7)};
const pcardPng=e=>nodePng(laid(`<div style="width:402px;height:268px;background:#fbf9f4"><span class="pcf" style="position:static;display:block;width:402px;height:268px;border-radius:0;box-shadow:none">${frame(X.pcf,`${im(e.img||'ginkgo','','l')}<span class="pct ser">${esc(e.title)}</span>`,esc(e.title))}</span></div>`),402,268,'',3);

/* ---------- a question with two answers, as a bottom sheet ---------- */
let askOn=null; // {t, p, yes, no, f}
const ask=(t,p,yes,f,no='Cancel',g)=>{askOn={t,p,yes,no,f,g};sheet='ask';render()};

/* ---------- P120 Credits ---------- */
V['credits']=()=>`${H('Credits')}
 <p class="one sub" style="margin:16px 0 0">Photographs from Unsplash, chosen through Lorem Picsum and used under the Unsplash License.</p>
 <div class="crd">${Object.entries(PH).filter(([k,p])=>p.creator&&!k.startsWith('vf_')).map(([k,p])=>`<button data-a="web:${esc(p.link)}">${pf(k)}<b data-nt>${esc(p.creator)}</b></button>`).join('')}</div>
 <div class="sec"><h2>Open source</h2></div>
 <div class="list">${[['Paper Shaders','Apache 2.0','https://github.com/paper-design/shaders'],['Instrument Serif','OFL 1.1','https://github.com/Instrument/instrument-serif'],['Geist','OFL 1.1','https://github.com/vercel/geist-font'],['Natural Earth','Public domain','https://www.naturalearthdata.com']].map(([n,l,u])=>`<button class="li" data-a="web:${u}" data-nt><div class="sp t">${n}</div><span class="v">${l}</span><span class="chev">${ic('right')}</span></button>`).join('')}</div>`;

/* ---------- every screen, for trying them out (debug builds only) ---------- */
V['all-screens']=()=>`${H('All screens')}${SECTIONS.map(([t,l])=>`<div class="glabel" data-nt>${t}</div><div class="list" data-nt>${l.map(([k,p,n])=>`<button class="li" data-a="jump:${k}"><span class="v num" style="width:44px;text-align:start">${p}</span><div class="sp t">${esc(n)}</div></button>`).join('')}</div>`).join('')}`;

// a suggestion turns into your own words with the first letter you change; Return ends a title
ph.addEventListener('input',e=>e.target.classList.remove('gs','gsi'));
ph.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.classList.contains('ttlin')&&!e.isComposing){e.preventDefault();e.target.blur()}});

const phoneActs={
 web:url=>openOut(url),
 jump:k=>jumpTo(k),
 motion:v=>motionSet(v),
 askyes:()=>{const f=askOn&&askOn.f;askOn=null;sheet=null;f?f():render()},
 askno:()=>{const g=askOn&&askOn.g;askOn=null;sheet=null;g?g():render()},
 leavesave:()=>{const f=leaveTo;leaveTo=null;sheet=null;A.saveedit();f&&f()},
 leavedrop:()=>{const f=leaveTo;leaveTo=null;sheet=null;editing=false;editText=editX=null;f?f():render()},
 wipe:()=>ask('Start over?',vAny()?'Every journal, photo and setting goes back to the samples. The private vault is erased too.':'Every journal, photo and setting goes back to the samples.','Erase and start over',()=>{store.del('lumina-motion');motionFirst();resetAll();sweepMedia();dir='fade';render(true);toast('Everything is as it was at the start')}),
 backup:()=>ask('Back up your journals?',vAny()?'The file is not encrypted. The private vault is not in it.':'The file is not encrypted.','Choose a place',async()=>{render();save();if(!await store.flush())return;const r=await native.ask('backup',{name:`lumina-backup-${new Date().toISOString().slice(0,10)}.zip`});if(r.ok)toast('Backup saved');else if(r.none)toast('Backups work in the app');else if(!r.cancelled)toast('The backup could not be written')}),
 unpack:()=>ask('Restore a backup?','It replaces the journals, photos and settings on this phone. The private vault stays as it is.','Choose the file',async()=>{render();save();await store.flush();store.hold(true);const r=await native.ask('restore');store.hold(false);if(r.none)toast('Backups work in the app');else if(!r.ok&&!r.cancelled)toast(r.why==='full'?'There is not enough space on this phone':r.why==='read'?'The file could not be read':'That file is not a Lumina backup')})};
// Android may end the app while its file screen is open. What became of that file is told when the app is back
const lateSay=()=>native.on&&native.ask('late').then(r=>{const t={backup:'Backup saved',nobackup:'The backup could not be written',save:'The file was not saved. Try again',restore:'Choose the backup again',pick:'Choose the file again'}[r.say];if(t)toast(t)});
