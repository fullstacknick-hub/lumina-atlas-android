/* ================= the city: one map behind every map view =================
   A fictional town generated once from a fixed seed, in metres (x east, y south).
   P03, P04, P46 and P53 are windows onto it, so a place sits in the same spot everywhere.
   Order: geography -> streets (recursive block splitting) -> street graph -> painting -> views. */
const CITY_SEED=20261115;
const rng=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// smooth curve through [t,value] knots
const knot=k=>t=>{let i=0;while(i<k.length-2&&k[i+1][0]<t)i++;const a=k[i],b=k[i+1],p=k[i-1]||a,n=k[i+2]||b,h=b[0]-a[0],u=(t-a[0])/h,m=(b[1]-p[1])/(b[0]-p[0])*h,q=(n[1]-a[1])/(n[0]-a[0])*h;
 return a[1]*(2*u**3-3*u*u+1)+m*(u**3-2*u*u+u)+b[1]*(3*u*u-2*u**3)+q*(u**3-u*u)};
const hyp=Math.hypot,WORLD={x0:40,y0:-260,x1:4580,y1:4680};

/* ---------- geography ---------- */
const riverY=knot([[-500,2460],[300,2390],[900,2560],[1500,2780],[2100,2740],[2700,2480],[3200,2400],[3700,2560],[4700,2700]]);
const riverW=knot([[-500,96],[900,112],[2100,128],[3200,150],[3700,196],[4700,330]]);
const coastX=knot([[-500,4040],[300,3990],[900,3840],[1500,3890],[2050,3960],[2500,3860],[2950,3850],[3500,3740],[4100,3600],[5000,3440]]);
const railY=knot([[-500,3990],[900,3800],[2000,3860],[3200,4160],[4000,4760],[4600,5200]]);
const quayN=x=>riverY(x)-riverW(x)/2-30,quayS=x=>riverY(x)+riverW(x)/2+30;
// main roads: meridians x=f(y), parallels y=f(x)
const MER=[knot([[-500,-320],[5000,-280]]),knot([[-500,900],[500,800],[1300,770],[2300,880],[3200,790],[5000,640]]),knot([[-500,1500],[500,1620],[1300,1580],[2300,1640],[3100,1590],[5000,1380]]),
 knot([[-500,2520],[700,2400],[1500,2490],[2400,2390],[3300,2460],[5000,2220]]),knot([[-500,3240],[800,3110],[1600,3190],[2400,3110],[3400,3060],[5000,2900]]),y=>coastX(y)-105];
const PAR=[knot([[-500,-420],[5000,-380]]),knot([[-500,360],[800,430],[1700,380],[2600,470],[4200,400]]),knot([[-500,1150],[800,1260],[1700,1230],[2600,1080],[4200,1120]]),knot([[-500,1870],[800,1800],[1700,1950],[2600,1820],[4200,1760]]),
 quayN,quayS,knot([[-500,3420],[800,3350],[1700,3480],[2600,3400],[4200,3540]]),knot([[-500,4860],[4200,4900]])];
const roadX=(m,p)=>{let y=1500,x=0;for(let i=0;i<14;i++){x=MER[m](y);y=PAR[p](x)}return[x,y]};
const MERN=['','Linden Avenue','Bridge Street','Lantern Street','Harbour Road','Shore Drive'],PARN=['','Northgate Road','Park Road','Cathedral Road','North Embankment','South Embankment','Southgate Road',''];
const BRGN=['','Linden Bridge','Old Bridge','Willow River Bridge','Harbour Bridge','Bay Bridge'];

/* ---------- places: every location named in the journal ---------- */
const MIDR=riverY(2390);
const PLACE={ginkgo:[1150,722,'Ginkgo Walk'],zoo:[1420,1000,'North Park Zoo'],stop14:[500,1960,'Stop 14'],studio:[590,1500,'Clay Studio'],alley:[420,2190,'Linden District'],
 prom:[2060,quayN(2060)+15,'Promenade'],cafe:[2030,3235,'Corner Café'],florist:[2190,3250,'Flower Shop'],oldcafe:[1880,1590,'Old Town Café'],bakery:[2290,1400,'Weekend Bakery'],market:[2150,1990,'Used Bookstall'],
 bridge:[MER[3](MIDR),MIDR,'Willow River Bridge'],pier:[coastX(1500)+196,1500,'East Shore Pier'],home:[2830,1480,'Home'],oldlib:[1790,2240,'Old Library'],lib3:[1160,1660,'Library No. 3'],east:[3440,quayN(3440)+15,'Jogging Path'],
 hill:[2790,640,'Lantern Hill Lookout'],gardens:[3420,800,'Harbour Gardens'],station:[2000,railY(2000)-34,'Southgate Station'],south:[2050,3120,'Southgate Lane'],town:[2010,1700,'Old Town'],linden:[560,1800,'Linden District'],park:[1120,905,'North Park']};
// higher ground: [x, y, reach, height in metres]
const HILLS=[[2790,660,520,62],[620,3120,460,26],[1150,760,380,14]];
// while "Hide 300 m around home" is on, the map shows only a circle, and home is not at its centre
const HOMEZ=[2925,1580];
const LOCP={'North Park · Ginkgo Walk':'ginkgo','North Park · Zoo':'zoo','Linden District · Stop 14':'stop14','Linden District · Clay Studio':'studio','Willow River Promenade':'prom','Southgate Lane · Corner Café':'cafe','Southgate Lane':'florist','Old Town Café':'oldcafe','Old Town Weekend Bakery':'bakery','Old Town · Market Street':'market','Willow River Bridge':'bridge','East Shore Pier':'pier','Old Library · 2nd Floor Reading Room':'oldlib','Riverside Jogging Path · East':'east'};
const LOCQ=[[/^home/i,'home'],[/north park/i,'park'],[/southgate/i,'south'],[/old town/i,'town'],[/linden/i,'linden'],[/old library/i,'oldlib'],[/library/i,'lib3'],[/bridge/i,'bridge'],[/river/i,'prom'],[/shore|pier/i,'pier']];
const placeKey=loc=>LOCP[loc]||(LOCQ.find(([r])=>r.test(loc||''))||[])[1]||null;
const placeXY=k=>k==='home'&&S.priv.home?HOMEZ:PLACE[k];

/* ---------- polygons ---------- */
const bbox=p=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const[x,y]of p){if(x<a)a=x;if(x>c)c=x;if(y<b)b=y;if(y>d)d=y}return[a,b,c,d]};
const polyA=p=>{let s=0;for(let i=0,n=p.length;i<n;i++){const a=p[i],b=p[(i+1)%n];s+=a[0]*b[1]-b[0]*a[1]}return s/2};
const polyC=p=>{let x=0,y=0;for(const q of p){x+=q[0];y+=q[1]}return[x/p.length,y/p.length]};
const inPoly=(p,x,y)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if(a[1]>y!==b[1]>y&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
// keep the part of p where n·q<=c; cut points are pushed to hits
const clipP=(p,nx,ny,c,hits)=>{const o=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],u=a[0]*nx+a[1]*ny-c,v=b[0]*nx+b[1]*ny-c;if(u<=0)o.push(a);if(u<0!==v<0&&u!==v){const t=u/(u-v),q=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];o.push(q);if(hits)hits.push(q)}}return o};
const insetP=(p,d)=>{const g=polyA(p)>0?1:-1;let o=p;
 for(let i=0;i<p.length&&o.length;i++){const a=p[i],b=p[(i+1)%p.length],l=hyp(b[0]-a[0],b[1]-a[1]);if(l<.5)continue;const nx=(b[1]-a[1])/l*g,ny=-(b[0]-a[0])/l*g;o=clipP(o,nx,ny,a[0]*nx+a[1]*ny-d)}return o};
// cut a block across its longer side, roughly in the middle
const halve=(p,th,r,jit)=>{const ext=a=>{const c=Math.cos(a),s=Math.sin(a);let lo=1e9,hi=-1e9;for(const q of p){const v=q[0]*c+q[1]*s;if(v<lo)lo=v;if(v>hi)hi=v}return[lo,hi]};
 const u=ext(th),v=ext(th+Math.PI/2),a=(u[1]-u[0]>=v[1]-v[0]?th:th+Math.PI/2)+(r()-.5)*jit,[lo,hi]=ext(a),c=lo+(hi-lo)*(.4+r()*.2),nx=Math.cos(a),ny=Math.sin(a),h=[];
 return{a:clipP(p,nx,ny,c,h),b:clipP(p,-nx,-ny,-c),cut:h.sort((m,n)=>(m[1]-n[1])*nx-(m[0]-n[0])*ny)}};
const trail=(k,step=6)=>{const o=[];for(let i=0;i<k.length-1;i++){const p=k[i-1]||k[i],a=k[i],b=k[i+1],n=k[i+2]||b;for(let j=0;j<step;j++){const t=j/step,f=d=>.5*(2*a[d]+(b[d]-p[d])*t+(2*p[d]-5*a[d]+4*b[d]-n[d])*t*t+(3*a[d]-p[d]-3*b[d]+n[d])*t**3);o.push([f(0),f(1)])}}o.push(k[k.length-1]);return o};
const p2=(pts,close,p=new Path2D())=>{pts.forEach((q,i)=>i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1]));if(close)p.closePath();return p};
const pAll=(l,close)=>{const p=new Path2D();l.forEach(q=>p2(q,close,p));return p};
const blob=(x,y,rx,ry,r,n=14)=>{const k=Array.from({length:n},()=>.88+r()*.24);return trail(Array.from({length:n+1},(_,i)=>{const a=i/n*Math.PI*2;return[x+Math.cos(a)*rx*k[i%n],y+Math.sin(a)*ry*k[i%n]]}),3)};
const footOn=(a,b,q)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,((q[0]-a[0])*dx+(q[1]-a[1])*dy)/l)):0,f=[a[0]+dx*t,a[1]+dy*t];return[f,hyp(f[0]-q[0],f[1]-q[1]),t]};

/* ---------- build ---------- */
const GREENS=[[2960,3790,9e4,'Southgate Common'],[3420,800,6e4,'Harbour Gardens'],[560,1660,2.6e4,'Linden Green'],[2740,2090,2.2e4,'Lantern Gardens'],[1250,3080,3.4e4,'Willow Fields']];
const SMALL='Copper Tanner Bell Orchard Mill Chapel Weaver Fern Quarry Anchor Juniper Saddler Well Heron Ivy Candle Foundry Rose Cooper Maple Swan Glover Station Barley Cherry Ferry Thistle Garden Vine Almond Beacon Birch Brewer Clover Cobbler Dove Elder Falcon Fletcher Granary Hazel Kiln Lark Laurel Linen Magpie Mason Mulberry Nettle Oak Pearl Plum Potter Printer Rowan Sparrow Tailor Tulip Violet Walnut Wharf Yarrow'.split(' '),SMALLS=['Street','Lane','Road','Row','Street'];
let CITY_=null;
const city=()=>CITY_||(CITY_=buildCity());
function buildCity(){
 const r=rng(CITY_SEED),C={blocks:[],streets:[],trees:[],gold:[],labels:[]};
 const J=MER.map((_,m)=>PAR.map((_,p)=>roadX(m,p)));
 const span=(a,b,f)=>{const n=Math.max(2,Math.ceil(hyp(b[0]-a[0],b[1]-a[1])/55)),o=[a];for(let i=1;i<n;i++)o.push(f(i/n));o.push(b);return o},join=l=>l.flatMap((s,i)=>i?s.slice(1):s);
 const down=MER.map((f,m)=>PAR.slice(1).map((_,p)=>{const a=J[m][p],b=J[m][p+1];return span(a,b,t=>{const y=a[1]+(b[1]-a[1])*t;return[f(y),y]})}));
 const over=PAR.map((f,p)=>MER.slice(1).map((_,m)=>{const a=J[m][p],b=J[m+1][p];return span(a,b,t=>{const x=a[0]+(b[0]-a[0])*t;return[x,f(x)]})}));
 down.forEach((l,m)=>C.streets.push({p:join(l),c:0,n:MERN[m]}));over.forEach((l,p)=>C.streets.push({p:join(l),c:0,n:PARN[p]}));
 C.bridges=down.slice(1).map((l,m)=>({p:l[4],n:BRGN[m+1]}));
 const ring=(m,p)=>[...over[p][m],...down[m+1][p].slice(1),...over[p+1][m].slice().reverse().slice(1),...down[m][p].slice().reverse().slice(1,-1)];
 C.park=ring(1,1); // North Park takes a whole cell
 const cut=(poly,th,depth,o)=>{const A=Math.abs(polyA(poly)),c=polyC(poly);if(A<500)return;
  const g=GREENS.find(g=>A<g[2]*1.9&&inPoly(poly,g[0],g[1]));if(g){C.blocks.push({p:poly,k:'green'});C.labels.push({t:g[3],x:c[0],y:c[1],z:.17});return}
  if(A<o.sz*(.75+r()*.6)){const sq=o.old&&inPoly(poly,2040,1830);C.blocks.push({p:poly,th,k:sq?'plaza':r()<.045?'green':'built',s:1+r()*1e9|0,old:o.old,b:bbox(poly)});return}
  const h=halve(poly,th,r,o.jit);for(let i=0;i+1<h.cut.length;i+=2)C.streets.push({p:[h.cut[i],h.cut[i+1]],c:depth<2?1:2});
  const t2=th+(r()-.5)*o.jit*.8;cut(h.a,t2,depth+1,o);cut(h.b,t2,depth+1,o)};
 for(let m=0;m<5;m++)for(let p=0;p<7;p++){if(p===4||(m===1&&p===1))continue;const a=J[m][p],b=J[m+1][p],old=m===2&&(p===2||p===3);
  cut(ring(m,p),Math.atan2(b[1]-a[1],b[0]-a[0]),0,old?{sz:6200,jit:.5,old}:{sz:m===0||p>5||p===0?15500:11500,jit:m===3?.16:.07})}
 // water: the bay and the river as one shape
 const bank=(s,x)=>riverY(x)+s*riverW(x)/2,mouth=s=>{let x=3850;for(let i=0;i<9;i++)x=coastX(bank(s,x));return x},mN=mouth(-1),mS=mouth(1),w=[];
 for(let y=-500;y<bank(-1,mN)-30;y+=40)w.push([coastX(y),y]);for(let x=mN-24;x>-400;x-=40)w.push([x,bank(-1,x)]);for(let x=-400;x<mS-24;x+=40)w.push([x,bank(1,x)]);for(let y=bank(1,mS)+30;y<5000;y+=40)w.push([coastX(y),y]);
 w.push([5400,5000],[5400,-500]);C.water=p2(w,1);
 const beach=(y0,y1,d)=>{const a=[],b=[];for(let y=y0;y<=y1;y+=30){const k=Math.sin((y-y0)/(y1-y0)*Math.PI)**.6;a.push([coastX(y)+12,y]);b.push([coastX(y)-d*(k||0),y])}return[...a,...b.reverse()]};
 C.sand=pAll([beach(760,2260,74),beach(3010,4000,60)],1);
 C.pier=[[coastX(1500)-105,1500],[coastX(1500)+190,1500]];
 const rail=[];for(let x=-400;x<4300;x+=50)rail.push([x,railY(x)]);
 // North Park: paths, pond, zoo, trees, and the double row of ginkgos
 const gk=[[830,610],[950,690],[1050,700],[1150,722],[1250,735],[1340,690],[1470,600],[1575,560]];
 C.paths=[gk,[[1150,722],[1165,800],[1120,905],[1170,1010],[1200,1100],[1180,1215]],[[1340,690],[1370,840],[1420,1000],[1480,1110],[1555,1130]],[[1120,905],[1030,950],[910,930],[870,810],[950,690]],[[1170,1010],[1290,1030],[1420,1000]],[[1150,722],[1180,590],[1150,425]]].map(k=>trail(k));
 const pond=blob(1005,822,72,50,r),zoo=blob(1425,985,112,92,r),pens=[[1385,940,30,20],[1465,950,26,24],[1378,1025,24,26],[1470,1035,32,20]].map(a=>blob(...a,r,9));
 const nearPath=(x,y,d)=>C.paths.some(p=>p.some(q=>hyp(q[0]-x,q[1]-y)<d)),inPark=insetP(C.park,22),pb=bbox(C.park);
 for(let i=0;i<1700;i++){const x=pb[0]+r()*(pb[2]-pb[0]),y=pb[1]+r()*(pb[3]-pb[1]),grove=Math.sin(x/83)+Math.cos(y/71+x/190);if(grove<r()*1.5-.6||!inPoly(inPark,x,y)||nearPath(x,y,17)||inPoly(pond,x,y)||inPoly(zoo,x,y))continue;C.trees.push([x,y,4+r()*4])}
 for(let i=0;i<gk.length-1;i++){const a=gk[i],b=gk[i+1],l=hyp(b[0]-a[0],b[1]-a[1]);for(let d=0;d<l;d+=15)for(const s of[-1,1])C.gold.push([a[0]+(b[0]-a[0])*d/l-(b[1]-a[1])/l*10*s,a[1]+(b[1]-a[1])*d/l+(b[0]-a[0])/l*10*s,5+r()*2.5])}
 for(let x=100;x<3640;x+=19){if(r()<.8)C.trees.push([x,quayN(x)+22,4+r()*2]);if(r()<.8)C.trees.push([x,quayS(x)-22,4+r()*2])}
 C.blocks.forEach(b=>{if(b.k!=='green')return;const g=insetP(b.p,13);if(g.length<3)return;const q=bbox(g);for(let i=0;i<Math.abs(polyA(g))/330;i++){const x=q[0]+r()*(q[2]-q[0]),y=q[1]+r()*(q[3]-q[1]);if(inPoly(g,x,y))C.trees.push([x,y,4+r()*4])}});
 buildGraph(C);
 // small street names; the two the journal mentions go where the journal puts them
 const long=C.streets.filter(s=>s.c>0&&hyp(s.p[1][0]-s.p[0][0],s.p[1][1]-s.p[0][1])>150);
 [['cafe','Southgate Lane'],['market','Market Street']].forEach(([k,n])=>{let b=null;long.forEach(s=>{const d=footOn(s.p[0],s.p[1],PLACE[k])[1];if(!s.n&&(!b||d<b[1]))b=[s,d]});if(b){b[0].n=n;b[0].j=1}});
 let k=0;long.forEach(s=>{if(!s.n){s.n=SMALL[k*23%SMALL.length]+' '+SMALLS[(k/SMALL.length+k)%5|0];k++}});
 // longer streets, and the journal's own, get first call on label space
 C.streets.forEach(s=>{s.b=bbox(s.p);s.len=s.c?hyp(s.b[2]-s.b[0],s.b[3]-s.b[1]):0});C.streets.sort((a,b)=>a.c*a.c-b.c*b.c||(b.j|0)-(a.j|0)||b.len-a.len);
 // one path per layer keeps every repaint to a few dozen draw calls; streets and trees are picked per view
 const kind=k=>pAll(C.blocks.filter(b=>b.k===k).map(b=>b.p),1);
 C.L={built:kind('built'),green:kind('green'),plaza:kind('plaza'),park:p2(C.park,1),path:pAll(C.paths),pond:p2(pond,1),zoo:p2(zoo,1),pens:pAll(pens,1),rail:p2(rail)};
 return C}
// buildings are cut the first time their block is drawn close up: lots around a courtyard
function lotsOf(b){if(b.lots)return b.lots;const r=rng(b.s),p=new Path2D(),yard=new Path2D(),hull=insetP(b.p,9),tgt=b.old?260:420+r()*420;b.lots={p,yard};if(hull.length<3)return b.lots;
 const edge=q=>hull.some((a,i)=>footOn(a,hull[(i+1)%hull.length],q)[1]<1);
 const go=(q,th,n)=>{if(q.length<3)return;const A=Math.abs(polyA(q));if(A<45)return;if(A>tgt*(.7+r()*.9)&&n<9){const h=halve(q,th,r,b.old?.12:.03);go(h.a,th,n+1);go(h.b,th,n+1);return}
  const c=polyC(q);if(Math.abs(railY(c[0])-c[1])<34)return;if(!q.some(edge)||r()<.05){if(r()<.5){yard.moveTo(c[0]+5,c[1]);yard.arc(c[0],c[1],4+r()*2,0,7)}return}const s=insetP(q,.9+r()*1.4);if(s.length>2)p2(s,1,p)};
 go(hull,b.th,0);return b.lots}

/* ---------- street graph: routes follow streets, paths and bridges ---------- */
function buildGraph(C){
 const segs=[],add=(p,w)=>{for(let i=0;i<p.length-1;i++)segs.push([p[i],p[i+1],w])};
 C.streets.forEach(s=>add(s.p,s.c?1:.85));const base=segs.length;C.paths.forEach(p=>add(p,.8));add(C.pier,.8);
 const tie=(q,n)=>{let b=null;for(let i=0;i<n;i++){const f=footOn(segs[i][0],segs[i][1],q);if(!b||f[1]<b[1])b=f}segs.push([q,b[0],1.5]);return b[0]};
 const loose=(p,q)=>!C.paths.some(o=>o!==p&&o.some(v=>hyp(v[0]-q[0],v[1]-q[1])<1));
 // paths that end inside the park edge run on to the gate
 C.paths.forEach(p=>{const a=p[0],b=p[p.length-1],la=loose(p,a),lb=loose(p,b);if(la)p.unshift(tie(a,base));if(lb)p.push(tie(b,base))});tie(C.pier[0],base);
 const n=segs.length;Object.keys(PLACE).forEach(k=>tie(PLACE[k],n));tie(HOMEZ,n);
 const G=120,grid=new Map(),fl=v=>Math.floor(v/G);
 segs.forEach(s=>[s[0],s[1]].forEach(q=>{const k=fl(q[0])+','+fl(q[1]);(grid.get(k)||grid.set(k,[]).get(k)).push(q)}));
 const id=new Map(),pts=[],E=[],node=q=>{const k=Math.round(q[0])+','+Math.round(q[1]);let i=id.get(k);if(i===undefined){id.set(k,i=pts.length);pts.push(q);E.push([])}return i};
 segs.forEach(([a,b,w])=>{const on=[[0,a],[1,b]];for(let x=fl(Math.min(a[0],b[0])-1);x<=fl(Math.max(a[0],b[0])+1);x++)for(let y=fl(Math.min(a[1],b[1])-1);y<=fl(Math.max(a[1],b[1])+1);y++)(grid.get(x+','+y)||[]).forEach(q=>{const f=footOn(a,b,q);if(f[1]<.8)on.push([f[2],q])});
  on.sort((m,n)=>m[0]-n[0]);for(let i=1;i<on.length;i++){const u=node(on[i-1][1]),v=node(on[i][1]);if(u===v)continue;const l=hyp(pts[u][0]-pts[v][0],pts[u][1]-pts[v][1])*w;E[u].push([v,l]);E[v].push([u,l])}});
 C.node=node;C.pts=pts;C.E=E}
const measured=p=>{const L=[0];for(let i=1;i<p.length;i++)L.push(L[i-1]+hyp(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return{p,L,len:L[L.length-1]}};
const ROUTES=new Map();
function routeXY(a,b){const key=a+'|'+b;if(ROUTES.has(key))return ROUTES.get(key);const C=city(),s=C.node(a),t=C.node(b);let out=[a,b];
 if(s!==t){const D=new Map([[s,0]]),from=new Map(),heap=[[0,s]],done=new Set();
  const push=e=>{let i=heap.push(e)-1;while(i){const p=i-1>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}},pop=()=>{const top=heap[0],l=heap.pop();if(heap.length){heap[0]=l;let i=0;for(;;){let c=2*i+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1][0]<heap[c][0])c++;if(heap[i][0]<=heap[c][0])break;[heap[c],heap[i]]=[heap[i],heap[c]];i=c}}return top};
  while(heap.length){const[d,u]=pop();if(u===t)break;if(done.has(u))continue;done.add(u);for(const[v,l]of C.E[u]){const n=d+l;if(n<(D.has(v)?D.get(v):1e9)){D.set(v,n);from.set(v,u);push([n,v])}}}
  if(from.has(t)){out=[];for(let u=t;u!==undefined;u=u===s?undefined:from.get(u))out.push(C.pts[u]);out.reverse()}}
 const R=measured(out);ROUTES.set(key,R);return R}
const along=(R,d)=>{const o=[R.p[0]];for(let i=1;i<R.p.length;i++){if(R.L[i]<d){o.push(R.p[i]);continue}const k=(d-R.L[i-1])/(R.L[i]-R.L[i-1]||1),a=R.p[i-1],b=R.p[i];o.push([a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]);break}return o};
// Sunday's run: along the north bank, over the bay bridge, back along the south bank; cut at the recorded 6.42 km
let RUN_=null;
const runTrace=()=>{if(RUN_)return RUN_;const f=[],w=roadX(1,4)[0],e=roadX(5,4)[0],e2=roadX(5,5)[0],w2=roadX(1,5)[0];
 for(let x=1500;x<e;x+=30)f.push([x,quayN(x)+14]);f.push(roadX(5,4),roadX(5,5));for(let x=e2-20;x>w2;x-=30)f.push([x,quayS(x)-14]);f.push(roadX(1,5),roadX(1,4));for(let x=w+20;x<=2400;x+=30)f.push([x,quayN(x)+14]);
 const R=measured(f),end=d=>along(R,d).pop();return RUN_={p:along(R,6420),km:[1,2,3,4,5,6].map(k=>end(k*1000)),full:R.len}};

/* ---------- painting ---------- */
const INKS={light:{land:'#f4f1ea',built:'#ece7dd',green:'#d3e3c0',plaza:'#f3e9d6',sand:'#f3e6c4',water:'#a8d0e2',shoal:'#c0dfea',bank:'#8dbccf',park:'#cde0b8',zoo:'#dfe2bd',pen:'#cfd3a6',tree:'#a3c48b',lit:'#b7d3a0',gold:'#e3b23c',path:'#f7f3e6',
  bld:'#dcd5c8',edge:'#cbc2b2',shade:'rgba(96,80,56,.2)',case:['#e0c48c','#d9d2c4','#ddd6c9'],road:['#fdeec9','#ffffff','#ffffff'],rail:'#a9a399',tie:'#f4f1ea',pier:'#c3ab88',txt:'#5d574c',sub:'#8a8375',halo:'rgba(255,255,255,.9)',wtxt:'#3f7d98',ptxt:'#4f7a3a',poi:'#8a6f4d',home:'rgba(88,84,120,.13)',homel:'rgba(88,84,120,.55)'},
 dark:{land:'#1c1e20',built:'#222527',green:'#20301f',plaza:'#2b2a25',sand:'#39352a',water:'#12303f',shoal:'#183b4b',bank:'#0c2430',park:'#1f311f',zoo:'#2a3323',pen:'#333c29',tree:'#2d4a2c',lit:'#38593a',gold:'#8d6f27',path:'#39402f',
  bld:'#2e3235',edge:'#3b4043',shade:'rgba(0,0,0,.32)',case:['#14100a','#141617','#141617'],road:['#5b4d33','#3d4246','#34393c'],rail:'#6b6f70',tie:'#1c1e20',pier:'#5d5141',txt:'#c4c0b6',sub:'#8f8d85',halo:'rgba(18,20,22,.88)',wtxt:'#6fa9c2',ptxt:'#8fb57c',poi:'#c9a878',home:'rgba(170,165,220,.13)',homel:'rgba(180,176,225,.55)'}};
const MSANS='Geist,"SF Pro Text",system-ui,sans-serif',MSERIF='"Instrument Serif","Lumina Latin",Georgia,"Songti SC","Noto Serif CJK SC",serif';
const DISTRICTS=[['OLD TOWN',2010,1700],['LINDEN',480,1560],['SOUTHGATE',1960,3330],['HARBOUR',3480,1300],['LANTERN HILL',2790,700],['WESTBANK',520,3060],['EASTFIELD',3080,3140],['NORTHGATE',1980,760]];
// size the canvas for the screen (the phone may be scaled) and start in CSS pixels
const mapCtx=(cv,w,h)=>{const k=Math.min(3,Math.max(1.5,(devicePixelRatio||1)/mxK())),W=Math.round(w*k),H=Math.round(h*k);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}const g=cv.getContext('2d');g.setTransform(k,0,0,k,0,0);return[g,k]};
function paintCity(cv,v,w,h,opt={}){
 const C=city(),L=C.L,K=ph.classList.contains('dark')?INKS.dark:INKS.light,[g,k]=mapCtx(cv,w,h),z=v.z,px=n=>n/z,ox=w/2-v.x*z,oy=h/2-v.y*z,vb=[v.x-w/2/z,v.y-h/2/z,v.x+w/2/z,v.y+h/2/z],near=Math.max(0,Math.min(1,(z-.15)/.09));
 g.fillStyle=K.land;g.fillRect(0,0,w,h);g.setTransform(k*z,0,0,k*z,k*ox,k*oy);g.lineJoin=z<.16?'bevel':'round';g.lineCap=z<.16?'butt':'round';
 const fill=(p,c)=>{g.fillStyle=c;g.fill(p)},line=(p,c,lw)=>{g.strokeStyle=c;g.lineWidth=lw;g.stroke(p)};
 fill(L.built,K.built);
 if(opt.rich)HILLS.forEach(([x,y,q,m])=>{for(let i=Math.ceil(m/13);i>0;i--){const p=new Path2D(),f=i/Math.ceil(m/13);for(let a=0;a<=40;a++){const t=a/40*Math.PI*2,d=q*f*(1+.13*Math.sin(t*3+x)+.07*Math.sin(t*5+i));a?p.lineTo(x+Math.cos(t)*d*1.12,y+Math.sin(t)*d):p.moveTo(x+d*1.12,y)}g.globalAlpha=.34;fill(p,K.green);g.globalAlpha=.55;line(p,K.tree,px(.9));g.globalAlpha=1}});
 fill(L.green,K.green);fill(L.plaza,K.plaza);fill(L.park,K.park);fill(C.sand,K.sand);
 // water with a pale shallow edge
 fill(C.water,K.water);g.save();g.clip(C.water);line(C.water,K.shoal,Math.max(38,px(4)));line(C.water,K.bank,Math.max(3,px(1)));g.restore();
 line(L.path,K.path,Math.max(5,px(1.1)));fill(L.pond,K.water);line(L.pond,K.bank,Math.max(1.5,px(.5)));fill(L.zoo,K.zoo);fill(L.pens,K.pen);
 // far out a tree is under a pixel wide, so a square does
 const see=b=>b[2]>vb[0]-20&&b[0]<vb[2]+20&&b[3]>vb[1]-20&&b[1]<vb[3]+20,dots=(l,c,d=0,m=1)=>{const p=new Path2D();l.forEach(([x,y,q])=>{if(x<vb[0]-9||x>vb[2]+9||y<vb[1]-9||y>vb[3]+9)return;const a=x-q*d,b=y-q*d,s=q*m;if(z<.16)p.rect(a-s*.85,b-s*.85,s*1.7,s*1.7);else{p.moveTo(a+s,b);p.arc(a,b,s,0,7)}});fill(p,c)};
 dots(C.trees,K.tree);if(z>.2)dots(C.trees,K.lit,.28,.5);dots(C.gold,K.gold);
 if(near>0){const vis=C.blocks.filter(b=>b.k==='built'&&see(b.b));g.globalAlpha=near;
  if(z>.3){g.save();g.translate(2.4,3.2);g.fillStyle=K.shade;vis.forEach(b=>g.fill(lotsOf(b).p));g.restore()}
  g.fillStyle=K.bld;g.strokeStyle=K.edge;g.lineWidth=px(.6);vis.forEach(b=>{const l=lotsOf(b);g.fill(l.p);if(z>.26)g.stroke(l.p)});g.fillStyle=K.tree;vis.forEach(b=>g.fill(lotsOf(b).yard));g.globalAlpha=1}
 // bridges: a shadow on the water, then parapets under the roadway
 g.lineCap='butt';C.bridges.forEach(b=>{const p=p2(b.p);g.save();g.translate(5,6);line(p,K.shade,Math.max(26,px(4)));g.restore();line(p,K.rail,Math.max(25,px(4.4)))});g.lineCap=z<.16?'butt':'round';
 const road=[0,1,2].map(c=>pAll(C.streets.filter(s=>s.c===c&&see(s.b)).map(s=>s.p))),wd=[Math.max(17,px(2.7)),Math.max(11,px(1.35)),Math.max(8,px(.8))];
 [2,1,0].forEach(c=>{if(c<2||z>=.13)line(road[c],K.case[c],wd[c]+px(c?1.1:1.5))});
 [2,1,0].forEach(c=>line(road[c],K.road[c],wd[c]));
 line(L.rail,K.rail,Math.max(7,px(1.8)));g.lineCap='butt';g.setLineDash([px(6),px(6)]);line(L.rail,K.tie,Math.max(3.4,px(.8)));g.setLineDash([]);
 {const[a,b]=C.pier,p=pAll([[a,b],[[b[0],b[1]-26],[b[0],b[1]+26]]]);line(p,K.shade,Math.max(15,px(3)));line(p,K.pier,Math.max(11,px(2.2)))}
 if(opt.home&&S.priv.home){const p=new Path2D();p.arc(HOMEZ[0],HOMEZ[1],300,0,7);fill(p,K.home);g.setLineDash([px(3),px(4)]);line(p,K.homel,px(1.2));g.setLineDash([])}
 // names, most important first; one that would touch another is left out
 g.setTransform(k,0,0,k,0,0);const used=(opt.keep||[]).slice();
 const name=(t,x,y,o)=>{const sx=x*z+ox,sy=y*z+oy+(o.dy||0);if(sx<0||sy<0||sx>w||sy>h)return false;g.font=`${o.i?'italic ':''}${o.w||500} ${o.s}px ${o.f||MSANS}`;if('letterSpacing'in g)g.letterSpacing=(o.ls||0)+'px';
  const tw=g.measureText(t).width,a=o.a||0,ca=Math.abs(Math.cos(a)),sa=Math.abs(Math.sin(a)),bw=(tw*ca+o.s*sa)/2+3,bh=(tw*sa+o.s*ca)/2+2,b=[sx-bw,sy-bh,sx+bw,sy+bh];
  if((o.max&&tw>o.max)||b[0]<3||b[1]<3||b[2]>w-3||b[3]>h-3)return false;
  // a sloped name is tested as a row of small boxes, so it only blocks the ground it covers
  const bs=a?Array.from({length:Math.ceil(tw/o.s)},(_,i)=>{const d=((i+.5)/Math.ceil(tw/o.s)-.5)*tw,q=o.s*.75;return[sx+Math.cos(a)*d-q,sy+Math.sin(a)*d-q,sx+Math.cos(a)*d+q,sy+Math.sin(a)*d+q]}):[b];
  if(used.some(u=>bs.some(b=>u[0]<b[2]&&u[2]>b[0]&&u[1]<b[3]&&u[3]>b[1])))return false;used.push(...bs);
  g.save();g.translate(sx,sy);g.rotate(a);g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';if(!o.nh){g.strokeStyle=K.halo;g.lineWidth=2.6;g.strokeText(t,0,0)}g.fillStyle=o.c;g.fillText(t,0,0);g.restore();return true};
 const up=a=>a>Math.PI/2?a-Math.PI:a<-Math.PI/2?a+Math.PI:a,slope=(a,b)=>up(Math.atan2(b[1]-a[1],b[0]-a[0]));
 // a district name steps aside for a marker before it gives up its place
 if(z<.42)DISTRICTS.forEach(([t,x,y])=>[[0,0],[0,26],[0,-30],[44,20],[-44,20],[48,-22],[-48,-22],[0,50],[0,-54],[70,0],[-70,0]].some(([dx,dy])=>name(t,x+dx/z,y+dy/z,{s:z<.12?9:11,w:600,ls:1,c:K.txt})));
 // landmarks beside a workout are named at any zoom
 if(opt.near)opt.near.forEach(k=>{const[x,y,t]=PLACE[k];if(k==='home')return;if([15,-15].some(dy=>name(t,x,y,{s:9.5,c:/park|zoo|ginkgo|gardens|hill/.test(k)?K.ptxt:K.poi,dy}))){g.beginPath();g.arc(x*z+ox,y*z+oy,3.2,0,7);g.fillStyle=/park|zoo|ginkgo|gardens|hill/.test(k)?K.ptxt:K.poi;g.fill();g.lineWidth=1.4;g.strokeStyle=K.halo;g.stroke()}});
 let lastR=[];[1150,2960,2240,560,1700,3400].forEach(x=>{if(lastR.every(o=>Math.abs(o-x)*z>190)&&name('Willow River',x,riverY(x),{s:z<.12?11:Math.min(19,11+z*14),w:400,f:MSERIF,i:1,c:K.wtxt,nh:1,a:Math.atan2(riverY(x+90)-riverY(x-90),180)}))lastR.push(x)});
 name('East Bay',4230,2080,{s:z<.12?12:16,w:400,f:MSERIF,i:1,c:K.wtxt,nh:1});
 name('North Park',1210,860,{s:z<.12?10:12,w:600,c:K.ptxt});C.labels.forEach(l=>z>=l.z&&name(l.t,l.x,l.y,{s:10.5,w:600,c:K.ptxt}));
 if(z>=.2){if(z>.28&&!opt.near)name('Ginkgo Walk',1240,722,{s:10,c:K.ptxt,dy:-16});
  Object.entries(PLACE).forEach(([id,[x,y,t]])=>{if(/^(south|town|linden|park|ginkgo|alley|bridge)$/.test(id)||(id==='home'&&S.priv.home)||(opt.near&&opt.near.includes(id)))return;
   if(name(t,x,y,{s:10.5,c:K.poi,dy:14})){g.beginPath();g.arc(x*z+ox,y*z+oy,3.6,0,7);g.fillStyle=K.poi;g.fill();g.lineWidth=1.4;g.strokeStyle=K.halo;g.stroke()}});
  C.bridges.forEach(b=>{const a=b.p[0],e=b.p[b.p.length-1];name(b.n,(a[0]+e[0])/2,(a[1]+e[1])/2,{s:10,c:K.txt,a:slope(a,e),max:210*z})})}
 const said=new Set();if(z>=.15)C.streets.forEach(s=>{if(!s.n||(s.c&&z<.42)||!see(s.b)||said.has(s.n))return;const n=s.p.length;
  if(s.c){const[a,b]=s.p;if(name(s.n,(a[0]+b[0])/2,(a[1]+b[1])/2,{s:z>.8?11:9.5,c:K.sub,a:slope(a,b),max:hyp(b[0]-a[0],b[1]-a[1])*z-8}))said.add(s.n);return}
  let gap=0;for(let i=3;i<n-3;i++){const[x,y]=s.p[i];gap-=hyp(x-s.p[i-1][0],y-s.p[i-1][1])*z;if(gap>0||x<vb[0]||x>vb[2]||y<vb[1]||y>vb[3]||(y>quayN(x)+5&&y<quayS(x)-5))continue;if(name(s.n,x,y,{s:z>.5?11.5:10,c:K.txt,a:slope(s.p[i-2],s.p[i+2])}))gap=300}})}

/* ---------- views: pan, zoom, pins ---------- */
const MV={},ZMAX=1.5; // MV holds where each map was left: centre in metres, z in pixels per metre
const clampV=(v,w,h,id)=>{if(id==='world')return clampW(v,w,h);const z=Math.max(w/(WORLD.x1-WORLD.x0),h/(WORLD.y1-WORLD.y0),Math.min(ZMAX,v.z)),c=(a,lo,hi,s)=>Math.max(lo+s/2/z,Math.min(hi-s/2/z,a));return{x:c(v.x,WORLD.x0,WORLD.x1,w),y:c(v.y,WORLD.y0,WORLD.y1,h),z}};
const fitTo=(pts,w,h,[t,r,b,l]=[64,34,58,34],zmax=.9)=>{const q=bbox(pts),z=Math.min((w-l-r)/Math.max(1,q[2]-q[0]),(h-t-b)/Math.max(1,q[3]-q[1]),zmax);return clampV({x:(q[0]+q[2])/2+(r-l)/2/z,y:(q[1]+q[3])/2+(b-t)/2/z,z},w,h)};
const mapEl=id=>ph.querySelector(`.scr:not(.leave) .cmap[data-map="${id}"]`);
const mapHome=(id,w,h)=>id==='world'?wHome(w,h):id==='atlas'?fitTo(ATL.map(([k])=>atXY(k)),w,h):/^wk-/.test(id)?fitTo(wkTrace(+id.slice(3)).p,w,h,[66,30,40,30]):fitTo(SPOTS.map(s=>placeXY(s.p)),w,h,[40,78,44,34]);
const mIcon=d=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const mapBox=(id,h,label,inner='',under='')=>`<div class="atlas cmap" data-map="${id}" style="height:${h}px" tabindex="0" role="group" aria-label="${label}. Arrow keys move the map, plus and minus zoom."><canvas class="mb" aria-hidden="true"></canvas>${under}<canvas class="mo" aria-hidden="true"></canvas>${inner}
 <div class="mscale lbl" aria-hidden="true"><b></b><i></i></div><div class="mctl"><button data-a="mzoom:${id},in" aria-label="Zoom in">${mIcon('M12 5v14M5 12h14')}</button><button data-a="mzoom:${id},out" aria-label="Zoom out">${mIcon('M5 12h14')}</button><button data-a="mzoom:${id},fit" aria-label="Show every place">${mIcon('M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5')}</button></div></div>`;
// markers closer than a fingertip gather under one; the count says how many are there
function mapPins(el,v,w,h){const id=el.dataset.map,at=id==='atlas',R=at?33:36,led=[],all=[...el.querySelectorAll('[data-x]')].map((n,i)=>({n,i,x:(+n.dataset.x-v.x)*v.z+w/2,y:(+n.dataset.y-v.y)*v.z+h/2,on:n.classList.contains('on')}));
 if(/^wk-/.test(id)){all.forEach(p=>{p.n.style.left=p.x.toFixed(1)+'px';p.n.style.top=p.y.toFixed(1)+'px'});return}
 all.sort((a,b)=>b.on-a.on||(at?b.i-a.i:b.n.dataset.v-a.n.dataset.v)).forEach(p=>{const n=p.n;n.style.left=p.x.toFixed(1)+'px';n.style.top=p.y.toFixed(1)+'px';n.removeAttribute('data-n');n._m=null;if(n.classList.contains('wait')){n.classList.remove('under');return}
  const l=led.find(q=>hyp(q.x-p.x,q.y-p.y)<R);if(l)l.m.push(n);else{p.m=[n];led.push(p)}n.classList.toggle('under',!!l)});
 led.forEach(({n,m})=>{n._m=m;const c=m.length;if(c>1)n.dataset.n=c;if(!at){n.querySelector('.num').textContent=m.reduce((s,n)=>s+ +n.dataset.v,0);n.setAttribute('aria-label',c>1?`${c} places here. Zoom in`:n.dataset.l)}})}
// screen boxes the markers cover, so names can be set beside them
const pinBoxes=(el,v,w,h)=>[...el.querySelectorAll('[data-x]:not(.under)')].map(n=>{const x=(+n.dataset.x-v.x)*v.z+w/2,y=(+n.dataset.y-v.y)*v.z+h/2;return n.classList.contains('pin')?[x-21,y-47,x+21,y+1]:(r=>[x-r,y-r,x+r,y+r])(parseFloat(n.style.getPropertyValue('--d'))/2||20)});
// the likely way between photos: dotted, because only its two ends were recorded
function paintTrail(el,v,w,h){const[g]=mapCtx(el.querySelector('.mo'),w,h);g.clearRect(0,0,w,h);if(el.dataset.map!=='atlas')return;
 const t=mapT(),acc=getComputedStyle(ph).getPropertyValue('--acc'),halo=ph.classList.contains('dark')?'rgba(16,18,20,.75)':'rgba(255,255,255,.85)',sx=q=>[(q[0]-v.x)*v.z+w/2,(q[1]-v.y)*v.z+h/2];g.lineJoin='round';g.lineCap='round';let tip=null;
 for(let i=Math.max(0,Math.ceil(t)-5);i<ATL.length-1;i++){const p=Math.max(0,Math.min(1,t-i));if(!p)break;const R=routeXY(atXY(ATL[i][0]),atXY(ATL[i+1][0]));if(R.len<1)continue;const q=along(R,R.len*p).map(sx),path=p2(q);
  g.globalAlpha=Math.max(0,1-Math.max(0,t-i-1)*.24);g.setLineDash([]);g.strokeStyle=halo;g.lineWidth=5.6;g.stroke(path);g.setLineDash([.1,5.2]);g.strokeStyle=acc;g.lineWidth=3.3;g.stroke(path);if(p<1)tip=q[q.length-1]}
 g.setLineDash([]);g.globalAlpha=1;if(tip){g.beginPath();g.arc(tip[0],tip[1],6,0,7);g.fillStyle=acc;g.fill();g.lineWidth=2.4;g.strokeStyle='#fff';g.stroke()}}
function mapPaint(el){const w=el.clientWidth,h=el.clientHeight,id=el.dataset.map,cv=el.querySelector('.mb');if(!w||!h||!cv)return;if(id==='world'){worldPaint(el);return}
 if(id==='mini'&&el.dataset.r){const T=wkTrace(+el.dataset.r),v=fitTo(T.p,w,h,[h*.16,w*.14,h*.16,w*.14],4),s=el.querySelector('.trl'),q=T.p.map(p=>((p[0]-v.x)*v.z+w/2).toFixed(1)+' '+((p[1]-v.y)*v.z+h/2).toFixed(1));paintCity(cv,v,w,h,{home:true,keep:[[0,0,w,h]]});s.setAttribute('viewBox',`0 0 ${w} ${h}`);s.innerHTML=`<path d="M${q.join('L')}"/><path class="a" pathLength="1" d="M${q.join('L')}"/>`;return}
 if(id==='mini'){const q=placeXY(el.dataset.p),hid=el.dataset.p==='home'&&S.priv.home;paintCity(cv,clampV({x:q[0],y:q[1],z:+el.dataset.z||(hid?.2:.34)},w,h),w,h,{home:true,keep:el.dataset.z?[[0,0,w,h]]:[[w/2-16,h/2-16,w/2+16,h/2+7],[0,h-34,210,h]]});return}
 const v=MV[id]=clampV(MV[id]||mapHome(id,w,h),w,h),ctl=[w-60,h-152,w,h];mapPins(el,v,w,h);
 if(/^wk-/.test(id)){const i=+id.slice(3),l=wkLay(i,v,w,h);paintCity(cv,v,w,h,{home:true,rich:true,near:WKR[i].near,keep:[ctl,...l.keep]});wkPaint(el,l,w,h)}
 else{paintCity(cv,v,w,h,{home:true,keep:[ctl,[0,h-36,w-60,h],...pinBoxes(el,v,w,h)]});paintTrail(el,v,w,h)}
 const m=[25,50,100,200,500,1000].filter(m=>m*v.z<=74).pop()||25,s=el.querySelector('.mscale');s.children[0].textContent=m>=1000?m/1000+' KM':m+' M';s.children[1].style.width=(m*v.z).toFixed(1)+'px'}
const mapMount=root=>root&&root.querySelectorAll('.cmap').forEach(mapPaint);
const mapRepaint=()=>mapMount(ph.querySelector('.scr:not(.leave)'));
const mapTick=id=>{if(mapTick[id])return;mapTick[id]=requestAnimationFrame(()=>{mapTick[id]=0;const el=mapEl(id);if(el)mapPaint(el)})};
function mapEase(id,to,ms=560){const el=mapEl(id);if(!el)return;const w=el.clientWidth,h=el.clientHeight,a=MV[id]||mapHome(id,w,h),b=clampV(to,w,h,id),run=mapEase.n=(mapEase.n||0)+1;if(RM()){MV[id]=b;mapPaint(el);return}
 const t0=performance.now(),f=now=>{if(run!==mapEase.n)return;const e=mapEl(id);if(!e)return;const k=Math.min(1,Math.max(0,(now-t0)/ms)),u=1-(1-k)**3,z=a.z*(b.z/a.z)**u,m=Math.abs(b.z/a.z-1)<.001?u:(1/z-1/a.z)/(1/b.z-1/a.z);MV[id]={x:a.x+(b.x-a.x)*m,y:a.y+(b.y-a.y)*m,z};mapPaint(e);if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
// bring a place into view only if it is off the edge
function mapSee(id,q){const el=mapEl(id),v=MV[id];if(!el||!v)return;const w=el.clientWidth,h=el.clientHeight,x=(q[0]-v.x)*v.z+w/2,y=(q[1]-v.y)*v.z+h/2;if(x<20||x>w-20||y<48||y>h-20)mapEase(id,{x:q[0],y:q[1],z:v.z})}
const zoomAt=(id,f,x,y)=>{const el=mapEl(id),v=MV[id],w=el.clientWidth,h=el.clientHeight,n=clampV({...v,z:v.z*f},w,h,id),dx=x-w/2,dy=y-h/2;return clampV({x:v.x+dx/v.z-dx/n.z,y:v.y+dy/v.z-dy/n.z,z:n.z},w,h,id)};
// opens a gathered marker by zooming in; false when its members share one spot
function mapOpen(id,n){const m=n&&n._m,c=mapEl(id);if(!c||!m||m.length<2)return false;const b=m.map(n=>[+n.dataset.x,+n.dataset.y]);let d=1e9;b.forEach((a,i)=>b.slice(i+1).forEach(e=>{const l=hyp(a[0]-e[0],a[1]-e[1]);if(l>1)d=Math.min(d,l)}));if(d===1e9||d*ZMAX<38)return false;
 const f=fitTo(b,c.clientWidth,c.clientHeight,[84,64,60,64],ZMAX);mapEase(id,{...f,z:Math.max(MV[id].z*1.2,Math.min(f.z,60/d))});return true}

let mapD=null,mapMoved=false;
ph.addEventListener('pointerdown',e=>{mapMoved=false;const el=e.target.closest('.cmap');if(!el||!MV[el.dataset.map]||e.button>0||e.target.closest('.mctl'))return;mapEase.n=(mapEase.n||0)+1;
 if(!mapD||mapD.id!==el.dataset.map)mapD={id:el.dataset.map,p:new Map(),vx:0,vy:0,t:e.timeStamp};mapD.p.set(e.pointerId,[e.clientX,e.clientY]);mapD.o=[e.clientX,e.clientY]});
addEventListener('pointermove',e=>{const d=mapD;if(!d||!d.p.has(e.pointerId))return;const el=mapEl(d.id);if(!el||(mxD&&mxD.on)){mapD=null;return}
 const k=mxK(),o=d.p.get(e.pointerId),n=[e.clientX,e.clientY],v=MV[d.id],w=el.clientWidth,h=el.clientHeight;if(!mapMoved&&d.p.size<2&&hyp(n[0]-d.o[0],n[1]-d.o[1])*k<5)return;
 mapMoved=true;el.classList.add('mx-pan');
 if(d.p.size>1){const r=el.getBoundingClientRect(),q=[...d.p].find(([i])=>i!==e.pointerId)[1],f=hyp(n[0]-q[0],n[1]-q[1])/Math.max(1,hyp(o[0]-q[0],o[1]-q[1])),u=zoomAt(d.id,f,((n[0]+q[0])/2-r.left)*k,((n[1]+q[1])/2-r.top)*k);MV[d.id]=clampV({x:u.x-(n[0]-o[0])*k/2/u.z,y:u.y-(n[1]-o[1])*k/2/u.z,z:u.z},w,h,d.id)}
 else{const dx=(n[0]-o[0])*k,dy=(n[1]-o[1])*k,dt=Math.max(1,e.timeStamp-d.t);d.vx=d.vx*.6+dx/dt*.4;d.vy=d.vy*.6+dy/dt*.4;d.t=e.timeStamp;MV[d.id]=clampV({x:v.x-dx/v.z,y:v.y-dy/v.z,z:v.z},w,h,d.id)}
 d.p.set(e.pointerId,n);mapTick(d.id)});
const mapUp=e=>{const d=mapD;if(!d||!d.p.delete(e.pointerId))return;if(d.p.size){d.vx=d.vy=0;return}mapD=null;const el=mapEl(d.id);if(!el)return;el.classList.remove('mx-pan');
 if(mapMoved&&e.timeStamp-d.t<60&&hyp(d.vx,d.vy)>.25&&!RM()){const v=MV[d.id];mapEase(d.id,{x:v.x-d.vx*190/v.z,y:v.y-d.vy*190/v.z,z:v.z},620)}};
addEventListener('pointerup',mapUp);addEventListener('pointercancel',mapUp);
// letting go of a drag on top of a marker must not open it
addEventListener('click',e=>{if(mapMoved&&e.detail&&e.target.closest&&e.target.closest('.cmap')){e.stopPropagation();e.preventDefault()}mapMoved=false},true);
const mapAt=(el,e)=>{const r=el.getBoundingClientRect(),k=mxK();return[(e.clientX-r.left)*k,(e.clientY-r.top)*k]};
ph.addEventListener('dblclick',e=>{const el=e.target.closest('.cmap');if(!el||!MV[el.dataset.map]||e.target.closest('button'))return;mapEase(el.dataset.map,zoomAt(el.dataset.map,2,...mapAt(el,e)),380)});
// plain scrolling still scrolls the page; pinch or Ctrl + wheel zooms the map
ph.addEventListener('wheel',e=>{const el=e.target.closest('.cmap');if(!el||!MV[el.dataset.map]||(!e.ctrlKey&&el.dataset.map!=='world'))return;e.preventDefault();const id=el.dataset.map;mapEase.n=(mapEase.n||0)+1;MV[id]=zoomAt(id,Math.exp(-Math.max(-60,Math.min(60,e.deltaY))*.008),...mapAt(el,e));mapTick(id)},{passive:false});
ph.addEventListener('keydown',e=>{const el=e.target;if(!el.classList.contains('cmap'))return;const id=el.dataset.map,v=MV[id],s={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!v)return;
 if(s)mapEase(id,{x:v.x+s[0]*80/v.z,y:v.y+s[1]*80/v.z,z:v.z},260);else if(/^[+=-]$/.test(e.key))A.mzoom(id+','+(e.key==='-'?'out':'in'));else return;e.preventDefault();e.stopPropagation()});
addEventListener('resize',mapRepaint);
if(document.fonts&&document.fonts.addEventListener)document.fonts.addEventListener('loadingdone',mapRepaint);

/* ---------- small still maps ---------- */
const miniMap=e=>{const k=placeKey(e.loc);if(!k)return `<div class="minimap none"><span class="sub sm">No location was saved with this entry.</span></div>`;const hid=k==='home'&&S.priv.home;
 return `<div class="minimap cmap" data-map="mini" data-p="${k}"><canvas class="mb" aria-hidden="true"></canvas>${hid?'':`<span class="mdot"></span>`}${hid?'<span class="lbl mcap">Home area</span>':''}</div>`};
