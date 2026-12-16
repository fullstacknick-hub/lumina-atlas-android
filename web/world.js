/* ================= P100 World Atlas: the real world, by country and region =================
   Outlines come from world-data.js (made by geo.ps1). The map is Web Mercator, 1000 units wide, and repeats
   sideways without end; z is pixels per unit. Pan, pinch, wheel and keys are the handlers in map.js (id "world"). */
const WU=1000,wX=lon=>(lon+180)/360*WU,wY=lat=>(.5-Math.log(Math.tan(Math.PI/4+Math.max(-85,Math.min(85,lat))*Math.PI/360))/(2*Math.PI))*WU;
const WTOP=wY(84),WBOT=wY(-78),WZMAX=14;
const RNAME={'002':'Africa','015':'Northern Africa','011':'Western Africa','017':'Middle Africa','014':'Eastern Africa','018':'Southern Africa','019':'Americas','021':'Northern America','013':'Central America','029':'Caribbean','005':'South America','142':'Asia','143':'Central Asia','030':'Eastern Asia','035':'South-eastern Asia','034':'Southern Asia','145':'Western Asia','150':'Europe','151':'Eastern Europe','154':'Northern Europe','039':'Southern Europe','155':'Western Europe','009':'Oceania','053':'Australia and New Zealand','054':'Melanesia','057':'Micronesia','061':'Polynesia'};
const WSUB={},WCON={},WIN={}; // sub-region -> countries, continent -> sub-regions, country -> [sub-region, continent]
Object.entries(WREG).forEach(([c,subs])=>{WCON[c]=Object.keys(subs);Object.entries(subs).forEach(([s,l])=>{WSUB[s]=l.split(' ');WSUB[s].forEach(k=>WIN[k]=[s,c])})});
const rName=r=>r==='AQ'?cName('AQ'):T(RNAME[r]);
const wList=r=>WCON[r]?WCON[r].flatMap(s=>WSUB[s]):WSUB[r]||[];
const wIsR=k=>!!k&&k!=='AQ'&&!!RNAME[k];
const wSort=l=>{const c=memo('col|'+LG(),()=>new Intl.Collator(LG()));return l.slice().sort((a,b)=>c.compare(cName(a),cName(b)))};

/* ---------- shapes ---------- */
let WORLDG=null;
// the widest open stretch inside a ring, for the country's name
const inner=r=>{const b=bbox(r);let best=[0,(b[0]+b[2])/2,(b[1]+b[3])/2];for(let i=2;i<=8;i++){const y=b[1]+(b[3]-b[1])*i/10,xs=[];for(let j=0,k=r.length-1;j<r.length;k=j++){const p=r[j],q=r[k];if(p[1]>y!==q[1]>y)xs.push(p[0]+(y-p[1])/(q[1]-p[1])*(q[0]-p[0]))}xs.sort((a,b)=>a-b);
 for(let j=0;j+1<xs.length;j+=2){const w=(xs[j+1]-xs[j])*(1-Math.abs(i-5)*.06);if(w>best[0])best=[w,(xs[j]+xs[j+1])/2,y]}}return best};
// shapes that cross 180° are unrolled so they stay in one piece, then brought next to x; a ring round the pole closes along the foot of the map
const unroll=r=>{const o=[r[0]];for(let i=1;i<r.length;i++){const p=o[i-1][0];o.push([near1(r[i][0],p),r[i][1]])}return o};
const beside=(r,x)=>{const b=bbox(r),c=(b[0]+b[2])/2,d=near1(c,x)-c;return d?r.map(p=>[p[0]+d,p[1]]):r};
const wRing=r=>{const o=unroll(r),a=o[0],z=o[o.length-1];if(Math.abs(z[0]-a[0])>WU/2)o.push([z[0],WU],[a[0],WU],a);return o};
function worldGeo(){if(WORLDG)return WORLDG;
 const code={};'0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_'.split('').forEach((c,i)=>code[c]=i);
 const arcs=WGEO.a.split(' ').map(s=>{const o=[];let i=0,x=0,y=0;const num=()=>{let v=0,m=1,c;do{c=code[s[i++]];v+=(c&31)*m;m*=32}while(c&32);return v%2?-(v+1)/2:v/2};while(i<s.length){x+=num();y+=num();o.push([x/100,y/100])}return o});
 const pts=arcs.map(a=>a.map(([x,y])=>[wX(x),wY(y)])),use=arcs.map(()=>[]),C={};
 WGEO.c.split('|').forEach(t=>{const [k,g]=t.split(':'),polys=g.split(';').map(p=>p.split('/').map(r=>{const o=[];r.split(',').forEach(n=>{n=+n;const a=n<0?~n:n;use[a].push(k);const l=n<0?pts[a].slice().reverse():pts[a];o.push(...(o.length?l.slice(1):l))});return o}));
  let big=polys.map(p=>p.map(wRing)).map(p=>[Math.abs(polyA(p[0])),p]).sort((a,b)=>b[0]-a[0]);const b1=bbox(beside(big[0][1][0],WU/2)),mid=(b1[0]+b1[2])/2;big=big.map(([a,p])=>{p=p.map(r=>beside(r,mid));return[a,p,bbox(p[0])]});const [A0,P0,B0]=big[0],path=new Path2D();big.forEach(b=>b[1].forEach(r=>p2(r,true,path)));
  // "main" is what a visit to the country should frame: its largest part and big parts nearby, not far territories
  const main=big.filter(b=>b===big[0]||(b[0]>A0*.12&&Math.abs(b[2][0]-B0[0])<90)).map(b=>b[2]).reduce((a,b)=>[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[2],b[2]),Math.max(a[3],b[3])]);
  C[k]={k,path,polys:big.map(b=>[b[2],b[1]]),b:bbox(big.flatMap(b=>b[1][0])),main,area:A0,at:inner(P0[0])}});
 // two members too small for the source file, kept as points
 [['TV',179.2,-8.52],['GI',-5.35,36.14]].forEach(([k,x,y])=>{const a=wX(x),b=wY(y);C[k]={k,path:new Path2D(),polys:[],b:[a-.1,b-.1,a+.1,b+.1],main:[a-.1,b-.1,a+.1,b+.1],area:0,at:[0,a,b]}});
 // a line shared by two countries is a border, any other a coast; the cut at 180° and the foot of the map are neither
 const edge=(a,b)=>[0,WU].some(x=>[a,b].every(p=>Math.abs(p[0]-x)<.02))||[a,b].every(p=>p[1]>WU-.5),tiles=Array.from({length:24},()=>({b:[1e9,1e9,-1e9,-1e9],coast:new Path2D(),line:new Path2D()}));
 pts.forEach((a,i)=>{const p=beside(unroll(a),WU/2),o=use[i];if(!o.length||(o.length>1&&o[0]===o[1]))return;const b=bbox(p),t=tiles[Math.max(0,Math.min(23,Math.floor((b[0]+b[2])/2/WU*12)+((b[1]+b[3])/2>430?12:0)))],q=o.length>1?t.line:t.coast;t.b=[Math.min(t.b[0],b[0]),Math.min(t.b[1],b[1]),Math.max(t.b[2],b[2]),Math.max(t.b[3],b[3])];
  let pen=false;for(let j=0;j<p.length;j++){if(!pen||edge(p[j-1],p[j])){q.moveTo(...p[j]);pen=true}else q.lineTo(...p[j])}});
 const list=Object.values(C).filter(c=>c.k).sort((a,b)=>b.area-a.area);
 return WORLDG={C,list,tiles,all:Object.values(C)}}

/* ---------- view ---------- */
const clampW=(v,w,h)=>{const z=Math.max(w/WU,Math.min(WZMAX,v.z)),span=WBOT-WTOP,half=h/2/z;return{x:v.x,y:half*2>=span?(WTOP+WBOT)/2:Math.max(WTOP+half,Math.min(WBOT-half,v.y)),z}};
const wHome=(w,h)=>({x:WU/2+20,y:(WTOP+WBOT)/2,z:w/WU});
const near1=(x,r)=>x-WU*Math.round((x-r)/WU); // the copy of x closest to r
function wBox(k){const G=worldGeo();if(!wIsR(k))return k==='AQ'?[0,wY(-62),WU,WBOT]:G.C[k]&&G.C[k].main;
 // Russia reaches the Pacific, so it would push the rest of Europe out of view
 const l=wList(k).filter(c=>G.C[c]&&!(c==='RU'&&k!=='RU')),ref=G.C[l.slice().sort((a,b)=>G.C[b].area-G.C[a].area)[0]].at[1];
 return l.map(c=>{const b=G.C[c].main,d=near1(b[0],ref)-b[0];return[b[0]+d,b[1],b[2]+d,b[3]]}).reduce((a,b)=>[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[2],b[2]),Math.max(a[3],b[3])])}
function wFit(k,w,h){const b=wBox(k);if(!b)return wHome(w,h);const t=132,d=236,z=Math.min((w-56)/Math.max(.5,b[2]-b[0]),(h-t-d)/Math.max(.5,b[3]-b[1]),9);return clampW({x:(b[0]+b[2])/2,y:(b[1]+b[3])/2+(d-t)/2/z,z},w,h)}
function wStart(w,h){const k=X.wsel;if(k)return wFit(k,w,h);const c=worldGeo().C[X.region];return clampW({x:c?c.at[1]:WU/2,y:c?c.at[2]:380,z:w/WU*2.1},w,h)}
function wFly(k){const el=mapEl('world');if(!el)return;const to=wFit(k,el.clientWidth,el.clientHeight),v=MV.world;if(v)to.x=near1(to.x,v.x);mapEase('world',to,820)}

/* ---------- painting ---------- */
function worldPaint(el){const w=el.clientWidth,h=el.clientHeight,cv=el.querySelector('.mb');if(!w||!h||!cv)return;
 const v=MV.world=clampW(MV.world||wStart(w,h),w,h),G=worldGeo(),dark=ph.classList.contains('dark'),K=dark?INKS.dark:INKS.light,[g,k]=mapCtx(cv,w,h),z=v.z,acc=getComputedStyle(ph).getPropertyValue('--acc').trim();
 const sel=X.wsel,inR=wIsR(sel)?new Set(wList(sel)):null,oy=h/2-v.y*z,first=Math.floor((v.x-w/2/z)/WU)-1,last=Math.floor((v.x+w/2/z)/WU)+1,marks=[],names=[];
 const ice=dark?'#2b3236':'#fbfbf9',foot=(WU-1)*z+oy;g.fillStyle=K.water;g.fillRect(0,0,w,h);if(foot<h){g.fillStyle=ice;g.fillRect(0,foot,w,h-foot)}
 for(let n=first;n<=last;n++){const ox=w/2-(v.x-n*WU)*z,see=b=>b[2]*z+ox>-8&&b[0]*z+ox<w+8&&b[3]*z+oy>-8&&b[1]*z+oy<h+8;
  g.setTransform(k*z,0,0,k*z,k*ox,k*oy);g.lineJoin='round';
  g.strokeStyle=K.bank;g.globalAlpha=.28;g.lineWidth=.6/z;g.beginPath();for(let a=0;a<12;a++){g.moveTo(a*WU/12,0);g.lineTo(a*WU/12,WU)}[60,30,0,-30,-60].forEach(a=>{g.moveTo(0,wY(a));g.lineTo(WU,wY(a))});g.stroke();g.globalAlpha=1;
  const vis=G.all.filter(c=>see(c.b)),ts=G.tiles.filter(t=>see(t.b));
  g.strokeStyle=K.shoal;g.lineWidth=5/z;ts.forEach(t=>g.stroke(t.coast));
  vis.forEach(c=>{g.fillStyle=c.k==='AQ'?ice:K.land;g.fill(c.path,'evenodd')});
  if(inR||sel){g.fillStyle=acc;vis.forEach(c=>{if(c.k===sel||(inR&&inR.has(c.k))){g.globalAlpha=inR?.3:.82;g.fill(c.path,'evenodd')}});g.globalAlpha=1}
  g.strokeStyle=dark?'#50565a':'#b9b09f';g.lineWidth=.8/z;ts.forEach(t=>g.stroke(t.line));g.strokeStyle=K.bank;g.lineWidth=.9/z;ts.forEach(t=>g.stroke(t.coast));
  const s=sel&&!inR&&G.C[sel];if(s&&see(s.b)){g.strokeStyle=acc;g.lineWidth=2/z;g.stroke(s.path)}
  G.list.forEach(c=>{const x=c.at[1]*z+ox,y=c.at[2]*z+oy;if(x<-20||y<-20||x>w+20||y>h+20)return;const on=c.k===sel,size=Math.max(c.main[2]-c.main[0],c.main[3]-c.main[1])*z;if(size<9&&(z>1.3||on))marks.push([c,x,y,on]);names.push([c,x,y,size,on])})}
 g.setTransform(k,0,0,k,0,0);g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';if('letterSpacing'in g)g.letterSpacing='0px';
 // islands and city states too small to fill get a dot that can be tapped
 marks.forEach(([c,x,y,on])=>{g.beginPath();g.arc(x,y,on?6:3.2,0,7);g.fillStyle=on||(inR&&inR.has(c.k))?acc:K.txt;g.fill();g.lineWidth=1.6;g.strokeStyle=K.halo;g.stroke()});el._m=marks;
 const used=[[0,0,w,108],[w-60,108,w,252]],put=(t,x,y,f,o)=>{g.font=`${o.w} ${f}px ${MSANS}`;const tw=g.measureText(t).width;if(o.max&&tw>o.max)return;const b=[x-tw/2-3,y-f*.65,x+tw/2+3,y+f*.65];if(!o.must&&(b[0]<2||b[2]>w-2||used.some(u=>u[0]<b[2]&&u[2]>b[0]&&u[1]<b[3]&&u[3]>b[1])))return;used.push(b);g.lineWidth=3;g.strokeStyle=o.h;g.strokeText(t,x,y);g.fillStyle=o.c;g.fillText(t,x,y)};
 const hm=G.C[X.region];names.filter(([c])=>c===hm).forEach(([c,x,y])=>{g.beginPath();g.arc(x,y-15,5,0,7);g.fillStyle=acc;g.fill();g.lineWidth=2.2;g.strokeStyle='#fff';g.stroke();used.push([x-9,y-24,x+9,y-7])});
 names.sort((a,b)=>b[4]-a[4]||(b[0]===hm)-(a[0]===hm)).forEach(([c,x,y,size,on])=>{const small=size<9;if(small&&z<5&&!on)return;const f=on?14:Math.max(10,Math.min(14,8.5+size/60));put(cName(c.k),x,small?y+13:y,f,{w:on?700:600,c:on?'#fff':K.txt,h:on?'rgba(40,20,10,.55)':K.halo,max:on||small||c===hm?0:(c.main[2]-c.main[0])*z*1.05,must:on})})}

/* ---------- choosing ---------- */
function wAt(el,px,py){const G=worldGeo(),v=MV.world;const d=(el._m||[]).map(([c,x,y])=>[hyp(x-px,y-py),c]).sort((a,b)=>a[0]-b[0])[0];if(d&&d[0]<14)return d[1].k;
 const x=(((v.x+(px-el.clientWidth/2)/v.z)%WU)+WU)%WU,y=v.y+(py-el.clientHeight/2)/v.z;
 for(const u of[x,x-WU,x+WU]){const c=G.all.find(c=>c.k&&u>=c.b[0]&&u<=c.b[2]&&y>=c.b[1]&&y<=c.b[3]&&c.polys.some(([b,p])=>u>=b[0]&&u<=b[2]&&y>=b[1]&&y<=b[3]&&p.reduce((s,r)=>s!==inPoly(r,u,y),false)));if(c)return c.k}return null}
let wOpen=false,wQ='';const wExp=new Set();
const wPick=(k,fly=true)=>{X.wsel=k;save();wSync();if(fly&&k)wFly(k);else mapTick('world')};
const wCard=()=>{const k=X.wsel;if(!k)return '';
 if(wIsR(k)){const c=WCON[k]?null:Object.keys(WCON).find(c=>WCON[c].includes(k));return `<div class="row"><div class="sp"><div class="ser wnm" data-nt>${esc(rName(k))}</div></div><button class="icb" data-a="wsel:" aria-label="Clear">${ic('x')}</button></div><button class="btn sm wact" data-a="wside:${k}">${ic('list')}<span>Open the list</span></button>`}
 const home=k===X.region,[s,c]=WIN[k]||[];
 return `<div class="row"><div class="sp"><div class="ser wnm" data-nt>${esc(cName(k))}</div></div><button class="icb" data-a="wsel:" aria-label="Clear">${ic('x')}</button></div>
 <p class="sub" style="margin:8px 0 12px" data-nt>${home?`${esc(T('Journals'))}: ${allE().length}`:esc(T('No journals here yet'))}</p>
 ${home?`<button class="btn sm wact" data-a="watlas">${ic('map')}<span>Open memory atlas</span></button>`:`<button class="btn sm acc wact" data-a="whome:${k}">${ic('pin')}<span>Set as my country</span></button>`}`};
const foldS=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const wRow=k=>`<button class="wli ${X.wsel===k?'on':''}" data-a="wsel:${k}" ${X.wsel===k?'aria-current="true"':''}><span class="sp">${esc(cName(k))}</span>${k===X.region?ic('pin'):''}</button>`;
function wItems(){const q=foldS(wQ.trim());
 if(q){const hit=(n,e)=>[n,e].some(x=>foldS(x).includes(q)),rs=Object.keys(RNAME).filter(r=>hit(rName(r),RNAME[r])),cs=wSort(Object.keys(WIN)).filter(k=>hit(cName(k),cName(k,'en'))||k.toLowerCase()===q).sort((a,b)=>foldS(cName(b)).startsWith(q)-foldS(cName(a)).startsWith(q));
  return rs.map(r=>`<button class="wli wrg ${X.wsel===r?'on':''}" data-a="wsel:${r}"><span class="sp">${esc(rName(r))}</span></button>`).join('')+cs.map(wRow).join('')||`<p class="sub sm" style="padding:14px">${esc(T('Nothing found'))}</p>`}
 return Object.keys(WCON).map(c=>{if(c==='AQ')return wRow('AQ');const o=wExp.has(c);return `<div class="wcon ${o?'open':''}"><button class="wli wct ${X.wsel===c?'on':''}" data-a="wcon:${c}" aria-expanded="${o}"><span class="sp ser">${esc(rName(c))}</span><span class="wcv">${ic('right')}</span></button>${o?WCON[c].map(s=>`<button class="wli wrg ${X.wsel===s?'on':''}" data-a="wsel:${s}"><span class="sp">${esc(rName(s))}</span></button>${wSort(WSUB[s]).map(wRow).join('')}`).join(''):''}</div>`}).join('')}
// the list and card change in place, so the map and the list keep their position
function wSync(list=true){const sc=ph.querySelector('.scr:not(.leave)');if(!sc||!sc.querySelector('.wld'))return;fxPatch(sc.querySelector('.wcd'),wCard());if(list)sc.querySelector('.wlist').innerHTML=wItems()}
function wSide(o){const a=ph.querySelector('.scr:not(.leave) .wside');wOpen=o;if(!a)return;a.classList.toggle('open',o);a.querySelector('.wpan').inert=!o;const b=a.querySelector('.whand');b.setAttribute('aria-expanded',o);b.setAttribute('aria-label',T(o?'Close the list':'Open the list'))}
V['world']=()=>`<div class="wld"><div class="atlas cmap wmap" data-map="world" tabindex="0" role="group" aria-label="World atlas"><canvas class="mb" aria-hidden="true"></canvas>
 <div class="mctl"><button data-a="mzoom:world,in" aria-label="Zoom in">${mIcon('M12 5v14M5 12h14')}</button><button data-a="mzoom:world,out" aria-label="Zoom out">${mIcon('M5 12h14')}</button><button data-a="mzoom:world,fit" aria-label="Show the whole world">${ic('globe')}</button></div></div>
 <div class="wtop"><button class="icb" data-a="back" aria-label="Back"><span class="chev">${ic('left')}</span></button><h1 class="sp">World atlas</h1><button class="icb" data-a="wside" aria-label="Open the list">${ic('list')}</button></div>
 <div class="wcd" aria-live="polite">${wCard()}</div><i class="wedge" aria-hidden="true"></i>
 <aside class="wside ${wOpen?'open':''}" aria-label="Countries and regions"><button class="whand" data-a="wside" aria-expanded="${wOpen}" aria-label="${wOpen?'Close the list':'Open the list'}">${ic('left')}</button>
  <div class="wpan" ${wOpen?'':'inert'}><div class="ser wttl">Countries and regions</div><label class="sbox">${ic('search')}<input id="wq" type="search" autocomplete="off" placeholder="Search a country or region" aria-label="Search a country or region" value="${esc(wQ)}"></label><div class="wlist" data-nt>${wItems()}</div></div></aside></div>`;

/* ---------- actions and drags ---------- */
const worldActs={
 wside:k=>{if(k){const c=WCON[k]?k:Object.keys(WCON).find(c=>WCON[c].includes(k));wQ='';const q=document.getElementById('wq');if(q)q.value='';wExp.clear();wExp.add(c);wSync();wSide(true);const n=ph.querySelector(`.scr:not(.leave) .wlist [data-a$=":${k}"]`),l=ph.querySelector('.scr:not(.leave) .wlist');if(n)l.scrollTop=n.offsetTop-l.offsetTop;return}wSide(!wOpen)},
 wsel:k=>{wPick(k||null);if(k)wSide(false)},
 wcon:c=>{const o=!wExp.has(c);o?wExp.add(c):wExp.delete(c);if(o)wPick(c);else wSync()},
 whome:k=>{X.region=k;save();wSync();mapTick('world');toast(T('Your country')+': '+cName(k))},
 wopen:k=>{X.wsel=k;MV.world=null;wOpen=false;go('world')},
 watlas:()=>{if(S.mode==='pro')tab('footprints');else tab('map')}};
ph.addEventListener('input',e=>{if(e.target.id==='wq'){wQ=e.target.value;const l=ph.querySelector('.scr:not(.leave) .wlist');l.innerHTML=wItems();l.scrollTop=0}});
ph.addEventListener('keydown',e=>{if(e.key==='Escape'&&wOpen&&cur()==='world'){wSide(false);ph.querySelector('.scr:not(.leave) .whand').focus()}});
ph.addEventListener('click',e=>{const el=e.target.closest('.wmap');if(!el||e.target.closest('button')||!MV.world)return;if(wOpen){wSide(false);return}const k=wAt(el,...mapAt(el,e));if(k||X.wsel)wPick(k,!!k&&e.detail<2)});
// the list follows the finger from the handle, the screen's right edge, or the list itself
let wD=null,wDragged=false;
ph.addEventListener('pointerdown',e=>{wDragged=false;const a=e.target.closest('.wside,.wedge');if(!a||e.button>0||e.target.closest('input'))return;wD={id:e.pointerId,x:e.clientX,y:e.clientY,el:ph.querySelector('.scr:not(.leave) .wside'),k:mxK(),v:0,t:e.timeStamp,last:0,on:false}});
addEventListener('pointermove',e=>{const d=wD;if(!d||e.pointerId!==d.id)return;if(!d.el.isConnected){wD=null;return}const dx=(e.clientX-d.x)*d.k,dy=(e.clientY-d.y)*d.k,W=d.w||(d.w=d.el.offsetWidth);
 if(!d.on){if(Math.abs(dy)>8&&Math.abs(dy)>Math.abs(dx)){wD=null;return}if(Math.abs(dx)<7)return;d.on=wDragged=true;d.from=wOpen?0:W;d.el.classList.add('mx-pan');try{ph.setPointerCapture(d.id)}catch(_){}}
 const dt=Math.max(1,e.timeStamp-d.t);d.v=d.v*.5+(dx-d.last)/dt*.5;d.last=dx;d.t=e.timeStamp;d.pos=Math.max(0,Math.min(W,d.from+dx));d.el.style.transform=`translateX(${d.pos}px)`});
const wUp=e=>{const d=wD;if(!d||e.pointerId!==d.id)return;wD=null;if(!d.on)return;d.el.classList.remove('mx-pan');void d.el.offsetWidth;d.el.style.transform='';wSide(Math.abs(d.v)>.35&&e.timeStamp-d.t<90?d.v<0:d.pos<d.w/2)};
addEventListener('pointerup',wUp);addEventListener('pointercancel',wUp);
addEventListener('click',e=>{if(wDragged&&e.detail){e.stopPropagation();e.preventDefault()}wDragged=false},true);
