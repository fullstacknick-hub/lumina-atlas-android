/* ================= weather: the sky over the town, and what it does to the light (P116–P118) =================
   Sample weather for the fictional town, November 1 to 21. It agrees with the weather already written on the journals,
   so a note and the sky above it never disagree. "Now" is Sunday, November 15, 9:41, the same as the clock on the phone.
   wt… is the weather itself, wi() an icon, air() the weather drawn over a photograph. */
const WTNOW={d:15,h:9+41/60};
// day of November, temperatures [hour, °C], the sky from each hour on
const WTD=[
 [1,[[6.5,6],[13.2,12],[15,12],[19.5,9],[23,7]],[[0,'clear'],[18,'wind']]],
 [2,[[6.5,5],[15.1,13],[20,9]],[[0,'clear']]],
 [3,[[6.5,6],[9.2,10],[14.5,13],[21,9]],[[0,'clear']]],
 [4,[[6.5,6],[15,12],[16.8,11],[21.5,9]],[[0,'clear']]],
 [5,[[7.4,6],[14.5,12],[21,8]],[[0,'clear']]],
 [6,[[6.5,6],[14,11],[15.7,10],[21,8]],[[0,'clear'],[9,'cloudy'],[20,'clear']]],
 [7,[[6.5,6],[10.6,11],[14.5,13],[21,8]],[[0,'clear']]],
 [8,[[6.5,6],[14.3,12],[22.3,8]],[[0,'clear'],[11,'cloudy'],[19,'clear']]],
 [9,[[6.5,5],[14.5,13],[20.3,9]],[[0,'clear'],[8,'partly'],[16,'clear']]],
 [10,[[6.5,6],[14.5,15],[17.7,13],[22,9]],[[0,'clear']]],
 [11,[[6.5,6],[8.3,7],[14,10],[21,7]],[[0,'partly'],[6,'wind'],[17,'partly']]],
 [12,[[6.5,6],[9.3,10],[14.5,14],[18.6,12],[22,10]],[[0,'clear'],[13,'cloudy']]],
 [13,[[6.5,8],[13,11],[16.7,10],[22,9]],[[0,'cloudy'],[11,'drizzle'],[14,'rain'],[21,'cloudy']]],
 [14,[[6.5,8],[14,12],[18.2,11],[22,8]],[[0,'cloudy'],[12,'rain'],[18,'wet'],[21,'partly']]],
 [15,[[6,5],[8,8],[8.6,9],[9.7,10],[12.5,13],[15,11],[17.5,9],[20,7],[23,5]],[[0,'clear'],[11.5,'partly'],[13,'rain'],[16,'wet'],[17,'clear']]],
 [16,[[6.5,3],[14.5,11],[21,6]],[[0,'fog'],[10,'clear']]],
 [17,[[6.5,4],[14.5,14],[21,8]],[[0,'clear']]],
 [18,[[6.5,6],[14,12],[21,8]],[[0,'partly'],[10,'cloudy'],[14,'wind'],[20,'cloudy']]],
 [19,[[6.5,5],[13,8],[21,4]],[[0,'cloudy'],[8,'rain'],[19,'drizzle']]],
 [20,[[6.5,2],[14,5],[21,1]],[[0,'cloudy']]],
 [21,[[6.5,-1],[13,2],[21,-1]],[[0,'cloudy'],[10,'snow'],[18,'partly']]]];
const WTI=Object.fromEntries(WTD.map(r=>[r[0],r])),WTP=WTD.flatMap(([d,t])=>t.map(([h,c])=>[d*24+h,c])),WTL=21;
const WTN={clear:'Clear sky',partly:'Some cloud',cloudy:'Cloudy',drizzle:'Drizzle',rain:'Rain',wet:'After rain',wind:'Windy',fog:'Fog',snow:'Snow'};
const wtTemp=(d,h)=>{const x=d*24+h;let i=1;while(i<WTP.length-1&&WTP[i][0]<x)i++;const a=WTP[i-1],b=WTP[i],k=Math.max(0,Math.min(1,(x-a[0])/(b[0]-a[0])));return a[1]+(b[1]-a[1])*k*k*(3-2*k)};
const wtSky=(d,h)=>{let c='clear';for(const [s,k] of (WTI[d]||WTI[15])[2])if(h>=s)c=k;return c};
const wtHi=d=>Math.max(...WTI[d][1].map(x=>x[1])),wtLo=d=>Math.min(...WTI[d][1].map(x=>x[1]));
const WET=/rain|drizzle|snow/;
// the sky that held for most of the daylight
const wtMain=d=>{const n={};for(let h=7;h<18;h+=.5){const c=wtSky(d,h);n[c]=(n[c]||0)+1}return Object.entries(n).sort((a,b)=>b[1]-a[1])[0][0]};
const hhmm=h=>{const m=Math.round(h*60);return String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
const deg=c=>Math.round(X.wxu==='f'?c*9/5+32:c);
// sunrise, sunset and the light around them, in hours
const wtSun=d=>{const up=6.97+(d-15)*.0135,down=17.77-(d-15)*.0145;return{up,down,win:[['Blue hour',up-.42,up],['Golden light',up,up+.73],['Golden light',down-.69,down],['Blue hour',down,down+.43]]}};
const wtNight=(d,h)=>{const s=wtSun(d);return h<s.up-.3||h>s.down+.3};
// one sentence about what is coming, seen from that hour
const wtSay=(d,h)=>{const l=WTI[d][2],c=wtSky(d,h),nx=l.filter(x=>x[0]>h),wet=WET.test(c);
 if(wet){const e=nx.find(x=>!WET.test(x[1])),n=c==='snow'?'Snow':'Rain';return e?`${n} until ${hhmm(e[0])}`:n+' into the night'}
 if(c==='fog'){const e=nx.find(x=>x[1]!=='fog');if(e)return 'Fog until '+hhmm(e[0])}
 const p=nx.find(x=>WET.test(x[1]));return p?(p[1]==='snow'?'Snow from ':'Dry until ')+hhmm(p[0]):wtNight(d,h)&&h>12?'A dry night':'Dry all day'};
// the weather written on an entry: {c,t}, or null when none was kept
const wtOf=e=>{const s=(e&&e.wx)||'',t=/(-?\d+)\s*°/.exec(s),c=/snow/i.test(s)?'snow':/fog|mist/i.test(s)?'fog':/wet|after/i.test(s)?'wet':/drizzle/i.test(s)?'drizzle':/rain/i.test(s)?'rain':/wind|breez/i.test(s)?'wind':/some cloud/i.test(s)?'partly':/cloud/i.test(s)?'cloudy':/clear|sun/i.test(s)?'clear':'';return c&&t?{c,t:+t[1]}:null};
const WTW={clear:'clear',partly:'some cloud',cloudy:'cloudy',drizzle:'drizzle',rain:'rain',wet:'after rain',wind:'windy',fog:'fog',snow:'snow'};
// the same, as it is shown: in the degrees you chose
const wtTxt=e=>{const w=wtOf(e);return w?`${deg(w.t)}°${X.wxu==='f'?'F':'C'} · ${WTW[w.c]}`:e.wx==='—'?'':e.wx||''};
const wtStamp=(d=15,h=WTNOW.h)=>X.wxs===false?'—':`${Math.round(wtTemp(d,h))}°C · ${WTW[wtSky(d,h)]}`;
// the next day whose daylight stays dry, for a plan that needs one
const wtDry=(from=16)=>{for(let d=from;d<=WTL;d++)if(/clear|partly/.test(wtMain(d))&&!WTI[d][2].some(x=>WET.test(x[1])||x[1]==='fog'))return d;return null};
const WTDW=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],wtDow=d=>WTDW[new Date(2026,10,d).getDay()];
const WTIC={clear:'sun',partly:'cloudsun',cloudy:'cloud',drizzle:'drizzle',rain:'rain',wet:'wet',wind:'wind',fog:'fog',snow:'snow'};
const wi=(c,h=12,d=15)=>`<span class="wi wi-${c}">${ic(c==='clear'&&wtNight(d,h)?'moon':WTIC[c])}</span>`;

/* ---------- air: rain, drops on the glass, dust in the light, fog, leaves, snow ----------
   One Canvas 2D engine, so it works without a graphics card. A canvas names its weather in data-c; when that changes the old
   weather thins out while the new one comes in. What is falling is kept per data-k, so a re-render never starts it over.
   A finger parts the leaves, snow and dust, and wipes fog and drops from the glass. */
const AIRLV={clear:{mote:1,shaft:1},night:{star:1},partly:{cloud:.55,mote:.5},cloudy:{cloud:1},drizzle:{rain:.4,bead:.6,cloud:.4},rain:{rain:1,bead:1,cloud:.5},wet:{bead:.8,fog:.3,drip:1},wind:{leaf:1,cloud:.4},fog:{fog:1},snow:{snow:1,fog:.22}};
const air=(c,o={})=>X.wxa===false&&!o.always?'':`<canvas class="air ${o.cls||''}" data-c="${c==='clear'&&o.h!==undefined&&wtNight(15,o.h)?'night':c}" data-k="${o.k||'a'}" ${o.ink?'data-ink="1"':''} aria-hidden="true"></canvas>`;
// the weather an entry was written in, in front of its own photograph
const airE=(e,k)=>{const w=wtOf(e);return w&&e.img?air(w.c,{h:hourOf(e),k}):''};
const airS={};let airL=[],airOn=0,airNext=0,airCost=0,airQ=1,airP=null;
// soft round sprites, drawn once
const airDot=(()=>{const m={};return(k,stops)=>{if(m[k])return m[k];const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d'),r=g.createRadialGradient(48,48,0,48,48,48);stops.forEach(([o,s])=>r.addColorStop(o,s));g.fillStyle=r;g.fillRect(0,0,96,96);return m[k]=c}})();
const AMOTE=()=>airDot('mote',[[0,'rgba(255,246,224,1)'],[.3,'rgba(255,240,206,.55)'],[1,'rgba(255,236,196,0)']]),AFOG=()=>airDot('fog',[[0,'rgba(255,255,255,.95)'],[.45,'rgba(255,255,255,.5)'],[1,'rgba(255,255,255,0)']]),AFLAKE=()=>airDot('flake',[[0,'rgba(255,255,255,1)'],[.5,'rgba(255,255,255,.85)'],[1,'rgba(255,255,255,0)']]),ASHADE=()=>airDot('shade',[[0,'rgba(22,26,34,.9)'],[.5,'rgba(22,26,34,.45)'],[1,'rgba(22,26,34,0)']]);
const R0=(a,b)=>a+Math.random()*(b-a);
// a ginkgo leaf, about 20 px across, its stem at the origin
const GLEAF=new Path2D('M0 9C0 4 0 2 0 0C-3 -2 -9 -3 -11 -8C-8 -11 -4 -12 -1 -11L0 -7L1 -11C4 -12 8 -11 11 -8C9 -3 3 -2 0 0');
function airNew(w,h){return{w,h,t:0,lv:{},rain:Array.from({length:84},()=>({x:R0(0,w),y:R0(-h,h),z:R0(.35,1)})),ring:[],mote:Array.from({length:30},()=>({x:R0(0,w),y:R0(0,h),z:R0(.3,1),a:R0(0,7),vx:0,vy:0})),star:Array.from({length:46},()=>({x:R0(0,w),y:R0(0,h*.55),z:R0(.4,1),a:R0(0,7)})),
 cloud:Array.from({length:5},(_,i)=>({x:R0(-w*.3,w),y:h*(.02+.09*i),s:R0(.8,1.5)})),fog:Array.from({length:7},(_,i)=>({x:R0(-w*.4,w),y:h*(.3+.1*i),s:R0(.9,1.5),v:(i%2?-1:1)*R0(5,12)})),
 leaf:Array.from({length:15},()=>({x:R0(-w,w),y:R0(0,h),z:R0(.55,1.25),a:R0(0,7),r:R0(0,7),c:['#e9bd45','#dc9f33','#c97b2f','#f0d07a'][Math.random()*4|0],vx:0,vy:0})),snow:Array.from({length:78},()=>({x:R0(0,w),y:R0(-h,h),z:R0(.25,1),a:R0(0,7),vx:0,vy:0})),run:[],wipe:[],bead:null,bl:0}}
// one drop: the photo behind it upside down, as a real drop shows it, then a shaded rim and a glint
function airBead(g,x,y,r,img,st,tall=1.12){g.save();g.beginPath();g.ellipse(x,y,r,r*tall,0,0,7);g.clip();
 if(img&&img.naturalWidth&&r>1.7){const iw=img.naturalWidth,ih=img.naturalHeight,sw=iw*.34,sh=sw*tall,sx=Math.max(0,Math.min(iw-sw,x/st.w*iw-sw/2)),sy=Math.max(0,Math.min(ih-sh,y/st.h*ih-sh/2));g.translate(x,y);g.scale(1,-1);g.globalAlpha=.94;g.drawImage(img,sx,sy,sw,sh,-r,-r*tall,r*2,r*2*tall);g.setTransform(st.k,0,0,st.k,0,0)}else{g.fillStyle='rgba(255,255,255,.26)';g.fillRect(x-r,y-r*tall,r*2,r*2*tall)}
 g.globalAlpha=1;const q=g.createLinearGradient(0,y-r*tall,0,y+r*tall);q.addColorStop(0,'rgba(8,12,18,.5)');q.addColorStop(.42,'rgba(8,12,18,.06)');q.addColorStop(1,'rgba(255,255,255,.34)');g.fillStyle=q;g.fillRect(x-r,y-r*tall,r*2,r*2*tall);g.restore();
 if(r>2.4){g.fillStyle='rgba(255,255,255,.85)';g.beginPath();g.ellipse(x-r*.3,y-r*.42,r*.2,r*.13,-.6,0,7);g.fill()}}
function airBeads(st,img,n){const c=st.bead||(st.bead=document.createElement('canvas')),W=Math.round(st.w*st.k),H=Math.round(st.h*st.k);if(c.width!==W||c.height!==H){c.width=W;c.height=H;st.bl=0}const g=c.getContext('2d');g.setTransform(st.k,0,0,st.k,0,0);if(!st.bl)g.clearRect(0,0,st.w,st.h);while(st.bl<n){st.bl++;airBead(g,R0(4,st.w-4),R0(4,st.h-4),Math.random()<.78?R0(.9,2.5):R0(2.6,6.2),img,st)}}
const airPush=(p,st,f)=>{const q=airP;if(q&&q.st===st){const dx=p.x-q.x,dy=p.y-q.y,l=Math.hypot(dx,dy);if(l<86&&l>.1){const k=(1-l/86)*f;p.vx+=dx/l*k+q.vx*.02;p.vy+=dy/l*k+q.vy*.02}}p.vx*=.93;p.vy*=.93;p.x+=p.vx;p.y+=p.vy};
function airDraw(c,st,dt){const g=c.getContext('2d'),{w,h,lv}=st,ink=!!c.dataset.ink,want=AIRLV[c.dataset.c]||{},q=dt<0?1:1-Math.exp(-2.1*dt);st.t+=Math.max(0,dt);const t=st.t,d=Math.max(0,dt);
 for(const k of ['mote','shaft','star','cloud','rain','bead','drip','fog','leaf','snow']){const a=lv[k]||0;lv[k]=a+((want[k]||0)-a)*q;if(lv[k]<.012&&!want[k])lv[k]=0}
 g.setTransform(st.k,0,0,st.k,0,0);g.clearRect(0,0,w,h);const img=c.parentElement&&c.parentElement.querySelector('img.lz:last-of-type'),seen=img&&img.naturalWidth?img.getAttribute('src'):'';
 if(st.im!==seen){st.im=seen;st.bl=0} // another photograph behind the glass: the drops are drawn again from it
 if(lv.shaft){for(let i=0;i<3;i++){const x=w*(.1+.34*i)+Math.sin(t*.16+i*2)*w*.06,a=lv.shaft*(.075+.05*Math.sin(t*.3+i*1.7)),s=g.createLinearGradient(x,0,x+w*.12,h*.92);s.addColorStop(0,`rgba(255,238,200,${(a*1.5).toFixed(3)})`);s.addColorStop(1,'rgba(255,238,200,0)');g.fillStyle=s;g.beginPath();g.moveTo(x-w*.05,-4);g.lineTo(x+w*.11,-4);g.lineTo(x+w*(.5+.06*i),h);g.lineTo(x+w*.16,h);g.fill()}}
 if(lv.cloud){const s=ink?ASHADE():AFOG();for(const p of st.cloud){p.x+=d*(6+4*p.s);if(p.x>w*1.15)p.x=-w*.95*p.s;g.globalAlpha=lv.cloud*(ink?.1:.15);g.drawImage(s,p.x-w*.2,p.y-h*.2,w*p.s*1.05,h*.34*p.s)}g.globalAlpha=1}
 if(lv.star){for(const p of st.star){g.globalAlpha=lv.star*(.3+.5*Math.abs(Math.sin(t*.7*p.z+p.a)));const r=p.z*3.2;g.drawImage(AFLAKE(),p.x-r,p.y-r,r*2,r*2)}g.globalAlpha=1}
 if(lv.mote){const n=st.mote.length*airQ;for(let i=0;i<n;i++){const p=st.mote[i];p.x+=d*(5+7*p.z)+Math.sin(t*.5+p.a)*.12;p.y-=d*(3+5*p.z);airPush(p,st,.5);if(p.x>w+12)p.x=-10;if(p.y<-12)p.y=h+10;if(p.x<-14)p.x=w+10;if(p.y>h+14)p.y=-10;const r=1.6+p.z*4.4;g.globalAlpha=lv.mote*(.16+.5*Math.abs(Math.sin(t*.45+p.a)))*p.z;g.drawImage(AMOTE(),p.x-r,p.y-r,r*2,r*2)}g.globalAlpha=1}
 if(lv.bead){airBeads(st,img,Math.round(Math.min(150,w*h/1500)*lv.bead));
  if((lv.rain>.2||lv.drip>.2)&&st.run.length<(lv.rain>.2?3:1)&&Math.random()<d*(lv.rain>.2?.75:.22))st.run.push({x:R0(14,w-14),y:R0(-8,h*.5),r:R0(3.6,6.4),v:R0(16,50),a:R0(0,7),s:0});
  const b=st.bead.getContext('2d');b.setTransform(st.k,0,0,st.k,0,0);
  for(const p of st.run){p.s-=d;if(p.s<-R0(.5,2.4)){p.s=R0(.2,.8);p.v=R0(26,150)}const vy=p.s>0?p.v:p.v*.16,o=p.y;p.y+=d*vy;p.x+=Math.sin(p.y*.06+p.a)*d*vy*.14;
   b.globalCompositeOperation='destination-out';b.beginPath();b.ellipse(p.x,(p.y+o)/2,p.r*1.06,(p.y-o)/2+p.r*1.1,0,0,7);b.fill();b.globalCompositeOperation='source-over';if(Math.random()<d*vy*.05)airBead(b,p.x+R0(-.6,.6),o-p.r*1.6,R0(.8,1.9),img,st)}
  st.run=st.run.filter(p=>p.y<h+16);if(Math.random()<d*1.5*lv.bead)airBead(b,R0(4,w-4),R0(4,h-4),R0(.9,3.2),img,st);
  g.globalAlpha=Math.min(1,lv.bead*1.25);g.drawImage(st.bead,0,0,w,h);for(const p of st.run)airBead(g,p.x,p.y,p.r,img,st,1.3);g.globalAlpha=1}else if(st.bl){st.bl=0;st.run=[];st.bead&&st.bead.getContext('2d').clearRect(0,0,1e4,1e4)}
 if(lv.rain){const n=Math.round(st.rain.length*lv.rain*airQ),col=ink?'40,58,86':'235,243,252';for(let L=0;L<3;L++){g.beginPath();for(let i=L;i<n;i+=3){const p=st.rain[i],v=(560+620*p.z),len=9+21*p.z;p.y+=d*v;p.x-=d*v*.085;if(p.y>h+len){if(h>260&&p.z>.62&&st.ring.length<14)st.ring.push({x:p.x,y:R0(h*.8,h*.985),t:0});p.y=R0(-60,-8);p.x=R0(0,w*1.12)}const z=.35+L*.32;p.z=p.z*.9+z*.1;g.moveTo(p.x,p.y);g.lineTo(p.x+len*.085,p.y-len)}g.lineWidth=[.7,1,1.4][L];g.strokeStyle=`rgba(${col},${[.2,.3,.42][L]*(ink?1.15:1)})`;g.stroke()}
  if(!ink){g.lineWidth=1;for(const r of st.ring){r.t+=d;g.strokeStyle=`rgba(255,255,255,${Math.max(0,.34*(1-r.t/.5)*lv.rain).toFixed(3)})`;g.beginPath();g.ellipse(r.x,r.y,2+r.t*22,.7+r.t*6.5,0,0,7);g.stroke()}st.ring=st.ring.filter(r=>r.t<.5)}}
 if(lv.leaf){const n=st.leaf.length;for(let i=0;i<n;i++){const p=st.leaf[i];p.x+=d*(74+92*p.z)*(1+.35*Math.sin(t*.9+i));p.y+=d*(15+25*p.z)+Math.sin(t*2.1+p.a)*.9;p.r+=d*(1.3+p.z);airPush(p,st,2.4);if(p.x>w+24||p.y>h+24){p.x=R0(-w*.7,-20);p.y=R0(-h*.15,h*.8)}g.save();g.translate(p.x,p.y);g.rotate(p.r);g.scale(p.z*Math.cos(t*2.4*p.z+p.a),p.z);g.globalAlpha=lv.leaf*.95;g.fillStyle=p.c;g.fill(GLEAF);g.strokeStyle='rgba(90,52,10,.4)';g.lineWidth=.8;g.stroke(GLEAF);g.restore()}g.globalAlpha=1}
 if(lv.snow){const n=Math.round(st.snow.length*lv.snow*airQ),s=ink?ASHADE():AFLAKE();for(let i=0;i<n;i++){const p=st.snow[i];p.y+=d*(17+46*p.z);p.x+=Math.sin(t*.8+p.a)*(.16+.36*p.z)+d*7*p.z;airPush(p,st,1);if(p.y>h+8){p.y=R0(-30,-6);p.x=R0(-10,w)}if(p.x>w+10)p.x=-8;const r=1+p.z*p.z*4.8;g.globalAlpha=lv.snow*(.4+.55*p.z);g.drawImage(s,p.x-r,p.y-r,r*2,r*2)}g.globalAlpha=1}
 if(lv.fog){for(const p of st.fog){p.x+=d*p.v;if(p.x>w*1.1)p.x=-w*1.2;if(p.x<-w*1.4)p.x=w;g.globalAlpha=lv.fog*(.34+.07*Math.sin(t*.3+p.s*9));g.drawImage(AFOG(),p.x,p.y-h*.2,w*1.35*p.s,h*.46*p.s)}g.globalAlpha=1}
 // where a finger wiped the glass it stays clear for a few seconds
 st.wipe=st.wipe.filter(p=>(p.t+=d)<5);if(st.wipe.length&&(lv.fog||lv.bead)){g.globalCompositeOperation='destination-out';for(const p of st.wipe){g.globalAlpha=Math.min(1,(5-p.t)/2.4)*.9;g.drawImage(AFLAKE(),p.x-34,p.y-34,68,68)}g.globalAlpha=1;g.globalCompositeOperation='source-over'}}
function airFit(c){const w=c.clientWidth,h=c.clientHeight;if(!w||!h)return null;const k=airQ<1?1:Math.min(1.5,Math.max(1,(devicePixelRatio||1)/mxK()));let st=airS[c.dataset.k];if(!st||Math.abs(st.w-w)>2||Math.abs(st.h-h)>2)st=airS[c.dataset.k]=airNew(w,h);st.k=k;const W=Math.round(w*k),H=Math.round(h*k);if(c.width!==W||c.height!==H){c.width=W;c.height=H}return st}
// paints each canvas once, then keeps the visible ones moving. With motion reduced, the one painting stays
function airMount(){const all=[...ph.querySelectorAll('.scr:not(.leave) canvas.air')];airL=all;if(!all.length)return;const first=all.filter(c=>!airS[c.dataset.k]);
 all.forEach(c=>{const st=airFit(c);if(st)airDraw(c,st,first.includes(c)||RM()?-1:0)});if(!airOn&&!RM())airOn=requestAnimationFrame(airLoop)}
let airT=0;
function airLoop(now){airOn=0;airL=airL.filter(c=>c.isConnected&&!c.closest('.leave'));if(!airL.length||RM()){airT=0;return}airOn=requestAnimationFrame(airLoop);if(now<airNext||pk||gfxWait())return;const dt=Math.min(gfx.slow?.15:.06,airT?(now-airT)/1000:.03);airT=now;const a=performance.now();let n=0;
 for(const c of airL){const r=c.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight||!r.width)continue;const st=airFit(c);if(!st)continue;c._r=r;airDraw(c,st,dt);n++}
 if(airP){airP.vx*=.8;airP.vy*=.8}
 if(n){airCost+=(performance.now()-a-airCost)*.1;if(airCost>9)airQ=.55;else if(airCost<2.5)airQ=1;airNext=now+(gfx.slow?140:Math.max(airQ<1?38:24,Math.min(80,airCost*3)));gfxDrew()}else airNext=now+200}
ph.addEventListener('pointermove',e=>{if(!airL.length)return;const c=airL.find(c=>c._r&&e.clientX>c._r.left&&e.clientX<c._r.right&&e.clientY>c._r.top&&e.clientY<c._r.bottom);if(!c){airP=null;return}const r=c._r,st=airS[c.dataset.k],k=st.w/r.width,x=(e.clientX-r.left)*k,y=(e.clientY-r.top)*k,o=airP&&airP.st===st?airP:null;airP={st,x,y,vx:o?x-o.x:0,vy:o?y-o.y:0};
 if((e.buttons||e.pointerType!=='mouse')&&(st.lv.fog||st.lv.bead)){const l=st.wipe[st.wipe.length-1];if(!l||Math.hypot(l.x-x,l.y-y)>9){st.wipe.push({x,y,t:0});if(st.wipe.length>90)st.wipe.shift();if(st.bead){const b=st.bead.getContext('2d');b.setTransform(st.k,0,0,st.k,0,0);b.globalCompositeOperation='destination-out';b.beginPath();b.arc(x,y,17,0,7);b.fill();b.globalCompositeOperation='source-over'}}}},{passive:true});
ph.addEventListener('pointerleave',()=>{airP=null});

/* ---------- P116 Weather ---------- */
let wtSel=null; // another moment being looked at; null is now
const wtCur=()=>wtSel||WTNOW;
// a photograph for a sky: your own where the journal has one, a quiet landscape otherwise
const wtPic=(d,h)=>{const c=wtSky(d,h),s=wtSun(d),n=wtNight(d,h);return c==='clear'?n?'q_stars':h<9.5?'ginkgo':h<s.down-1?'q_lake':'pier':c==='partly'?n?'q_stars':h>s.down-1?'q_cloud':'trail':c==='cloudy'?n?'night':'q_shore':WET.test(c)&&c!=='snow'?'rain':c==='wet'?'night':c==='wind'?'q_sea':c==='fog'?'q_mist':'q_mist'};
// how light it is, 0 to 1, for the ground behind the curve and the sun's path
const wtDay=(d,h)=>{const s=wtSun(d),f=(x,a,b)=>Math.max(0,Math.min(1,(x-a)/(b-a)));return Math.min(f(h,s.up-.8,s.up+2),1-f(h,s.down-2,s.down+.8))};
const wtTint=(d,h)=>{const c=wtSky(d,h),[r,g,b,a]=skyAt(h),k=/rain|drizzle|cloudy|fog|snow|wet/.test(c)?.35:.75;return `background:rgba(${r|0},${g|0},${b|0},${(a*k).toFixed(3)})`};
const wtWhen=()=>{const {d,h}=wtCur();return wtSel?`${d===15?'Today':wtDow(d)}, ${hhmm(h)}`:'Now'};
const WTW0=402,WTH0=178;
const wtX=h=>h/24*WTW0,wtY=(d,t)=>{const lo=wtLo(d)-1,hi=wtHi(d)+1;return 128-(t-lo)/(hi-lo)*66};
// the day as one line: warmth is its height, and the ground behind it is as bright as the hour
const wtCurve=()=>{const {d,h}=wtCur(),pt=Array.from({length:25},(_,i)=>[wtX(i),wtY(d,wtTemp(d,i))]),p=curve(pt),seg=WTI[d][2].map(([s,c],i,l)=>[s,l[i+1]?l[i+1][0]:24,c]).filter(([a,b])=>b-a>=1.4);
 return `<svg class="chart wtday" id="wtday" viewBox="0 0 ${WTW0} ${WTH0}" width="100%" tabindex="0" role="slider" aria-label="Time of day" aria-valuemin="0" aria-valuemax="24" aria-valuenow="${h.toFixed(1)}" aria-valuetext="${hhmm(h)}, ${deg(wtTemp(d,h))}°, ${T(WTN[wtSky(d,h)])}">
  <defs><linearGradient id="wtg">${Array.from({length:17},(_,i)=>`<stop offset="${(i/16).toFixed(3)}" style="stop-color:color-mix(in oklab,var(--day) ${Math.round(wtDay(d,i*1.5)*100)}%,var(--night))"/>`).join('')}</linearGradient></defs>
  <rect width="${WTW0}" height="${WTH0}" fill="url(#wtg)"/><path class="ar" d="${p}L${WTW0},${WTH0}L0,${WTH0}Z" fill="var(--ink)"/><path class="ln" d="${p}" stroke="var(--ink)"/>
  ${seg.map(([a,b,c])=>`<g class="wtc" transform="translate(${(wtX((a+b)/2)-11).toFixed(1)} 16)"><svg width="22" height="22" viewBox="0 0 24 24" class="i">${P[c==='clear'&&wtNight(d,(a+b)/2)?'moon':WTIC[c]]}</svg></g>`).join('')}
  ${[0,6,12,18,24].map(x=>`<text x="${x===0?12:x===24?WTW0-12:wtX(x)}" y="${WTH0-12}" text-anchor="${x===0?'start':x===24?'end':'middle'}">${String(x%24).padStart(2,'0')}</text>`).join('')}
  <g id="wtm" style="translate:${wtX(h).toFixed(1)}px 0"><line y1="46" y2="${WTH0-30}" stroke="var(--ink)" stroke-opacity=".3"/><circle id="wtd" cy="${wtY(d,wtTemp(d,h)).toFixed(1)}" r="11" fill="var(--acc)" stroke="#fff" stroke-width="3"/></g></svg>`};
const wtSame=c=>allE().filter(e=>{const w=wtOf(e);return w&&w.c===c&&(e.img||c!=='clear')}).sort((a,b)=>!!b.img-!!a.img).slice(0,8);
// a plan on your list that waits for the weather, and the day that would suit it
const wtPlan=()=>{const i=X.todos.findIndex(t=>!t.d&&!t.on&&!t.no&&/sunny|dry day|clear day|bike|picnic|outside/i.test(t.t)),d=wtDry();return i<0||!d?null:{i,d}};
const wtPlanCard=()=>{const p=wtPlan();if(!p)return '';return `<div class="lnkcard wtplan"><b class="ser" data-nt>${esc(X.todos[p.i].t)}</b><div class="gs wtps">${wtDow(p.d)} looks right</div><div class="row wtpd">${wi(wtMain(p.d),12,p.d)}<span>${deg(wtHi(p.d))}°</span><span>${WTN[wtMain(p.d)]}</span></div><div class="acts" style="margin-top:16px"><button class="btn sm" data-a="wtplan:${p.i}:${p.d}">Choose ${wtDow(p.d)}</button><button class="btn sm line" data-a="wtplan:${p.i}:0">Not now</button></div></div>`};
V['weather']=()=>{const {d,h}=wtCur(),c=wtSky(d,h),sun=wtSun(15),g=sun.win[2],lo=Math.min(...WTD.filter(x=>x[0]>=15).map(x=>wtLo(x[0]))),hi=Math.max(...WTD.filter(x=>x[0]>=15).map(x=>wtHi(x[0]))),at=t=>((t-lo)/(hi-lo)*100).toFixed(1),same=wtSame(c);
 return `<div class="hbar"><button class="icb glass" data-a="back" aria-label="Back">${ic('left')}</button><span class="sp"><span class="mx-ttl" aria-hidden="true">Weather</span></span><button class="icb glass" data-a="go:skies" aria-label="November skies">${ic('cal')}</button></div>
 <div class="hero wth wt-${c}" id="wth"><div class="wtp" id="wtp">${im(wtPic(d,h))}</div><div class="wtl" id="wtl" style="${wtTint(d,h)}"></div>${air(c,{h,k:'wth',always:1,cls:'wta'})}<div class="sh"></div>
  <div class="bt"><div class="one" id="wtwhen">${wtWhen()}</div><div class="wtt"><span id="wtt">${deg(wtTemp(d,h))}</span><i>°</i></div><h2 id="wts">${wtSay(d,h)}</h2></div></div>
 <div class="wtdw">${wtCurve()}<button class="btn sm wtnow ${wtSel?'on':''}" id="wtnow" data-a="wtnow" ${wtSel?'':'tabindex="-1" aria-hidden="true"'}>Back to now</button></div>
 <button class="lit wtlc" data-a="go:light-today"><span class="tlb">${ic('dusk')}Best light today</span><span class="fig" style="--fs:132px">${hhmm(g[1])}</span>${sunArc(WTNOW.h,{mini:1})}</button>
 ${wtPlanCard()}
 <div class="sec"><h2>The week ahead</h2></div>
 <div class="list wtw">${WTD.filter(x=>x[0]>=15).map(([n],i)=>`<button class="li ${d===n?'on':''}" data-a="wtday:${n}" aria-label="${T(wtDow(n))}, ${T(WTN[wtMain(n)])}, ${deg(wtLo(n))}° – ${deg(wtHi(n))}°"><b class="ser">${n===15?'Today':wtDow(n).slice(0,3)}</b>${wi(wtMain(n),12,n)}<span class="num lo">${deg(wtLo(n))}°</span><span class="wtb" aria-hidden="true"><i style="left:${at(wtLo(n))}%;right:${(100-at(wtHi(n))).toFixed(1)}%;--i:${i}"></i></span><span class="num">${deg(wtHi(n))}°</span></button>`).join('')}</div>
 ${same.length?`<div class="sec"><h2>Under the same sky</h2></div><div class="rel" id="wtsame">${same.map(x=>`<button data-a="open:${x.id}">${x.img?pf(x.img):`<div class="txtcard pap">${esc(x.title)}</div>`}<b>${esc(x.title)}</b></button>`).join('')}</div>`:''}
 <div class="list" style="margin-top:34px"><div class="li"><div class="sp t">Keep the weather with new notes</div>${tg(X.wxs!==false,'wxset:wxs','Keep the weather with new notes')}</div><div class="li"><div class="sp t">Let it move in photos</div>${tg(X.wxa!==false,'wxset:wxa','Let it move in photos')}</div></div>
 <div style="margin:12px 0 10px">${seg2([['c','Celsius'],['f','Fahrenheit']],X.wxu||'c','wxunit')}</div>`};
// shows the chosen moment without rebuilding the page: the photo crosses over, the air changes, the sentence follows
let wtSaid='';
function wtShow(){const {d,h}=wtCur(),c=wtSky(d,h),$=id=>document.getElementById(id),p=$('wtp');if(!p)return;const k=wtPic(d,h),last=p.lastElementChild,src=`img/l/${k}.webp`;
 if(last.getAttribute('src')!==src){p.insertAdjacentHTML('beforeend',im(k));const n=p.lastElementChild;if(!RM()){const go=()=>mxA(n,[{opacity:0},{opacity:1}],{duration:720,easing:'ease'});if(!n.complete){n.style.opacity=0;n.addEventListener('load',()=>{n.style.opacity='';go()},{once:true})}else go()}setTimeout(()=>{while(p.children.length>1&&p.firstElementChild!==n)p.firstElementChild.remove()},RM()?0:900)}
 $('wtl').setAttribute('style',wtTint(d,h));$('wth').className='hero wth wt-'+c;const a=ph.querySelector('.scr:not(.leave) canvas.wta');if(a){a.dataset.c=c==='clear'&&wtNight(d,h)?'night':c;if(RM())airMount()}
 $('wtwhen').textContent=wtWhen();$('wtt').textContent=deg(wtTemp(d,h));const s=wtSay(d,h),n=$('wts');if(wtSaid!==s){wtSaid=s;n.textContent=s;fxPlay(n,'fx-txt')}
 const m=$('wtm'),sv=$('wtday');m.style.translate=wtX(h).toFixed(1)+'px 0';$('wtd').setAttribute('cy',wtY(d,wtTemp(d,h)).toFixed(1));sv.setAttribute('aria-valuenow',h.toFixed(1));sv.setAttribute('aria-valuetext',`${hhmm(h)}, ${deg(wtTemp(d,h))}°, ${T(WTN[c])}`);
 const b=$('wtnow');b.classList.toggle('on',!!wtSel);b.tabIndex=wtSel?0:-1;wtSel?b.removeAttribute('aria-hidden'):b.setAttribute('aria-hidden','true')}
const wtTo=h=>{const {d}=wtCur();h=Math.max(0,Math.min(23.98,h));wtSel=d===15&&Math.abs(h-WTNOW.h)<.16?null:{d,h};wtShow()};
let wtDr=null;const wtAt=e=>{const r=document.getElementById('wtday').getBoundingClientRect();wtTo((e.clientX-r.left)/r.width*24)};
ph.addEventListener('pointerdown',e=>{const s=e.target.closest('#wtday');if(!s||e.button>0)return;wtDr={id:e.pointerId,x:e.clientX,y:e.clientY,on:e.pointerType==='mouse'};if(wtDr.on){try{s.setPointerCapture(e.pointerId)}catch(_){}s.classList.add('held');wtAt(e)}});
addEventListener('pointermove',e=>{if(!wtDr||wtDr.id!==e.pointerId)return;const s=document.getElementById('wtday');if(!s){wtDr=null;return}if(!wtDr.on){if(Math.abs(e.clientX-wtDr.x)<5)return;wtDr.on=true;s.classList.add('held')}wtAt(e)});
['pointerup','pointercancel'].forEach(t=>addEventListener(t,e=>{if(!wtDr||wtDr.id!==e.pointerId)return;const s=document.getElementById('wtday');if(s&&!wtDr.on&&t==='pointerup')wtAt(e);wtDr=null;s&&s.classList.remove('held')}));
ph.addEventListener('keydown',e=>{const k={ArrowLeft:-.5,ArrowRight:.5,ArrowDown:-.5,ArrowUp:.5,PageDown:-3,PageUp:3}[e.key];if(!k)return;if(e.target.id==='wtday'){e.preventDefault();wtTo(wtCur().h+k)}if(e.target.id==='sunp'){e.preventDefault();sunTo(sunH+k/2)}});

/* ---------- P117 Today's light: the sun on its path. Drag it through the day ---------- */
let sunH=WTNOW.h;
const SUNW=402,SUNY=196,sunX=h=>(h-4.6)/(20.2-4.6)*SUNW,sunYv=(h,d=15)=>{const s=wtSun(d),k=(h-s.up)/(s.down-s.up);return SUNY-Math.sin(Math.PI*Math.max(-.32,Math.min(1.32,k)))*146};
const sunSeg=(a,b)=>{const n=b-a>2?64:8;return 'M'+Array.from({length:n+1},(_,i)=>{const h=a+(b-a)*i/n;return sunX(h).toFixed(1)+' '+sunYv(h).toFixed(1)}).join('L')};
// the same drawing serves the card on P116 (mini) and the field on P117
const sunArc=(h,o={})=>{const s=wtSun(15),id=o.mini?'':'id="sunp"';return `<svg class="sunarc ${o.mini?'mini':''}" ${id} viewBox="0 0 ${SUNW} 264" width="100%" ${o.mini?'aria-hidden="true"':`tabindex="0" role="slider" aria-label="Time of day" aria-valuemin="5" aria-valuemax="20" aria-valuenow="${h.toFixed(1)}" aria-valuetext="${hhmm(h)}, ${sunName(h)}"`}>
  <line class="hz" x1="0" x2="${SUNW}" y1="${SUNY}" y2="${SUNY}"/><path class="sp0" d="${sunSeg(4.6,20.2)}"/>${s.win.map(([n,a,b])=>`<path class="sp1 ${n[0]==='G'?'g':'b'}" d="${sunSeg(a,b)}"/>`).join('')}
  ${o.mini?'':`<text x="${sunX(s.up).toFixed(0)}" y="${SUNY+54}" text-anchor="middle">${hhmm(s.up)}</text><text x="${sunX(s.down).toFixed(0)}" y="${SUNY+54}" text-anchor="middle">${hhmm(s.down)}</text>`}
  <g class="sund" ${o.mini?'':'id="sund"'} style="translate:${sunX(h).toFixed(1)}px ${sunYv(h).toFixed(1)}px"><circle class="gl" r="${o.mini?40:54}"/><circle class="ds" r="${o.mini?23:31}"/></g></svg>`};
const sunName=h=>{const s=wtSun(15),w=s.win.find(([,a,b])=>h>=a&&h<=b);return w?w[0]:h<s.up||h>s.down?'Night':h<s.up+2.4?'Soft morning light':h>s.down-2.2?'Low sun':'Daylight'};
const sunLine=h=>{const c=wtSky(15,h);return WET.test(c)||/cloudy|wet|fog/.test(c)?`${sunName(h)} · ${WTN[c]}`:sunName(h)};
const sunVar=h=>`--lt:${Math.round(wtDay(15,h)*100)}%`;
const bellOn=k=>!!(X.wxr&&X.wxr[k]);
V['light-today']=()=>{const s=wtSun(15),near=(a,b)=>S.entries.filter(e=>e.img&&hourOf(e)>=a-.35&&hourOf(e)<=b+.35),spots=s.win.map(([n,a,b])=>{const e=near(a,b).sort((x,y)=>Math.abs(hourOf(x)-(a+b)/2)-Math.abs(hourOf(y)-(a+b)/2))[0];return e&&{n,a,e}}).filter(Boolean);
 return `${SK('Today’s light',`<div class="fig" id="sunt" style="--fs:176px;margin-top:20px">${hhmm(sunH)}</div><div class="ser sunn" id="sunn">${sunLine(sunH)}</div>${sunArc(sunH)}`,'','sunf').replace('class="lit sky sunf"',`class="lit sky sunf" id="sunf" style="${sunVar(sunH)}"`)}
 <div class="list wtwin" style="margin-top:18px">${s.win.map(([n,a,b],i)=>{const past=b<WTNOW.h;return `<div class="li ${past?'past':''}"><button class="wtbt" data-a="sunto:${((a+b)/2).toFixed(2)}"><b class="ser">${hhmm(a)}</b><span class="t">${n}</span></button>${past?'':`<button class="icb bell ${bellOn(i)?'on':''}" data-a="bell:${i}" aria-pressed="${bellOn(i)}" aria-label="Remind me">${bellOn(i)?fic('bell'):ic('bell')}</button>`}</div>`}).join('')}</div>
 ${spots.length?`<div class="sec"><h2>Where you found it before</h2></div><div class="favs">${spots.map(({n,a,e},i)=>`<div class="favc" style="--i:${i}"><button data-a="open:${e.id}">${im(e.img)}<span class="sh"></span><span class="ser">${esc(placeOf(e))}</span></button><span class="wtat num">${hhmm(a)}</span></div>`).join('')}</div>`:''}
 <div class="list" style="margin-top:22px">${li('route','Weekend walk','','','go:walk')}${li('cam','Open camera','','',S.mode==='pro'?'go:camera-pro':'go:camera-life')}</div>`};
function sunTo(h){sunH=Math.max(4.9,Math.min(19.9,h));const $=id=>document.getElementById(id),g=$('sund');if(!g)return;g.style.translate=`${sunX(sunH).toFixed(1)}px ${sunYv(sunH).toFixed(1)}px`;$('sunf').setAttribute('style',sunVar(sunH));$('sunt').textContent=hhmm(sunH);
 const n=$('sunn'),t=sunLine(sunH);if(n.dataset.n!==t){const was=n.dataset.n;n.dataset.n=t;n.textContent=t;if(was)fxPlay(n,'fx-txt')}const p=$('sunp');p.setAttribute('aria-valuenow',sunH.toFixed(1));p.setAttribute('aria-valuetext',hhmm(sunH)+', '+T(sunName(sunH)));g.classList.toggle('dn',sunH<wtSun(15).up||sunH>wtSun(15).down)}
let sunDr=null;const sunAt=e=>{const r=document.getElementById('sunp').getBoundingClientRect();sunTo(4.6+(e.clientX-r.left)/r.width*(20.2-4.6))};
const sunGlide=(to,ms=900)=>{const a=sunH,run=sunGlide.n=(sunGlide.n||0)+1;if(RM()){sunTo(to);return}mxTween(ms,p=>{if(run!==sunGlide.n||!document.getElementById('sund'))return false;sunTo(a+(to-a)*p)})};
ph.addEventListener('pointerdown',e=>{const s=e.target.closest('#sunp');if(!s||e.button>0)return;sunGlide.n=(sunGlide.n||0)+1;sunDr=e.pointerId;s.classList.add('held');try{s.setPointerCapture(e.pointerId)}catch(_){}sunAt(e)});
addEventListener('pointermove',e=>{if(sunDr===e.pointerId&&document.getElementById('sunp'))sunAt(e)});
['pointerup','pointercancel'].forEach(t=>addEventListener(t,e=>{if(sunDr!==e.pointerId)return;sunDr=null;const s=document.getElementById('sunp');s&&s.classList.remove('held')}));

/* ---------- P118 November skies: every day's weather, and what it did to the notes ---------- */
let skSel=15;
const WTG=[['Clear sky',/clear|partly/],['Cloudy',/cloudy|fog/],['Rain',/rain|drizzle|wet|snow/],['Windy',/wind/]];
const skStat=()=>WTG.map(([n,r])=>{const l=allE().filter(e=>{const w=wtOf(e);return w&&r.test(w.c)&&e.body});return{n,l,w:l.length?Math.round(wordsIn(l)/l.length):0}}).filter(x=>x.l.length>1);
const skChart=()=>{const W=362,H=170,n=15,x=d=>10+(d-1)/(n-1)*(W-44),lo=0,hi=16,y=t=>14+(hi-t)/(hi-lo)*(H-44),ds=Array.from({length:n},(_,i)=>i+1),a=ds.map(d=>[x(d),y(wtHi(d))]),b=ds.map(d=>[x(d),y(wtLo(d))]),A=curve(a),B=curve(b);
 return `<svg class="chart" viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Warmest and coldest temperature of each day, November 1 to 15">${[0,5,10,15].map(t=>`<line x1="0" x2="${W-34}" y1="${y(t)}" y2="${y(t)}" stroke="var(--line)"/><text x="${W}" y="${y(t)+4}" text-anchor="end">${deg(t)}°</text>`).join('')}
 <path class="ar" d="${A}${curve(b.slice().reverse()).replace('M','L')}Z" fill="var(--acc)"/><path class="ln" d="${A}" stroke="var(--acc)"/><path class="ln" d="${B}" stroke="var(--ink)" stroke-opacity=".5"/><line x1="${x(skSel<=15?skSel:15)}" x2="${x(skSel<=15?skSel:15)}" y1="8" y2="${H-30}" stroke="var(--ink)" stroke-opacity=".28"/>
 ${[1,5,10,15].map(d=>`<text x="${x(d)}" y="${H-8}" text-anchor="middle">${d}</text>`).join('')}</svg>`};
V['skies']=()=>{const n=Array.from({length:15},(_,i)=>i+1).filter(d=>/clear|partly/.test(wtMain(d))).length,st=skStat(),top=Math.max(...st.map(x=>x.w),1),d=skSel,es=S.entries.filter(e=>e.d==='Nov '+d);
 return `${SK('November skies',`<div class="row tdn" style="margin-top:20px"><span class="fig" style="--fs:210px">${n}</span><span class="ser">clear days</span></div>`)}
 <div class="cg7 lbl" style="margin-top:24px">${wkL().map(x=>`<span>${x}</span>`).join('')}</div>
 <div class="cg7 wtcal">${Array.from({length:28},(_,i)=>{const k=i-5;if(k<1)return '<span></span>';if(k>WTL)return `<span class="wtcd off">${k}</span>`;const c=wtMain(k);return `<button class="wtcd c-${c} ${k===d?'on':''} ${k>15?'fc':''}" style="--i:${i}" data-a="skday:${k}" aria-pressed="${k===d}" aria-label="${T('Nov '+k)}, ${T(WTN[c])}, ${deg(wtHi(k))}°">${wi(c,12,k)}<span class="num">${k}</span></button>`}).join('')}</div>
 <button class="lit rowc wtdr" data-a="wtday:${d}">${wi(wtMain(d),12,d)}<span class="sp"><span class="ser">${WTN[wtMain(d)]}</span><span class="one">Nov ${d}</span></span><span class="wthl num"><b>${deg(wtHi(d))}°</b><span>${deg(wtLo(d))}°</span></span></button>
 ${es.length?`<div class="list" style="margin-top:12px">${es.map(e=>erow(e)).join('')}</div>`:''}
 <div class="sec"><h2>Warm and cold</h2></div>${skChart()}
 ${st.length>1?`<div class="sec"><h2>Words in a note</h2></div><div class="cmp2">${st.map(x=>`<div class="${x.w===top?'on':''}" style="--w:${Math.max(16,Math.round(x.w/top*100))}%"><i></i><b class="ser">${x.w}</b><span>${x.n}</span></div>`).join('')}</div>`:''}`};

/* ---------- small pieces for other screens ---------- */
// the weather beside an entry, recorded by the phone and so in the plain type
const wtLine=e=>{const w=wtOf(e);if(!w)return '';const n=/^Nov (\d+)$/.exec(e.d),go=n&&+n[1]<=WTL,t=`${wi(w.c,hourOf(e),n?+n[1]:15)}<span class="sp wtv"><b>${deg(w.t)}°</b>${e.wxw?`<span class="ser">${esc(e.wxw)}</span>`:`<span>${WTN[w.c]}</span>`}</span>`;return go?`<button class="lit rowc wtln" data-a="wtgo:${e.id}" aria-label="Weather at that hour">${t}${ic('right')}</button>`:`<div class="lit rowc wtln">${t}</div>`};
// hours in a row, as the phone recorded them
const wtHours=(d,l)=>`<div class="wthrs">${l.map(h=>`<div><span class="num">${hhmm(h)}</span>${wi(wtSky(d,h),h,d)}<b class="num">${deg(wtTemp(d,h))}°</b></div>`).join('')}</div>`;
const wtMast=()=>`<button class="wtb0" data-a="go:weather" aria-label="${T('Weather')}, ${deg(wtTemp(15,WTNOW.h))}°, ${T(WTN[wtSky(15,WTNOW.h)])}">${wi(wtSky(15,WTNOW.h),WTNOW.h)}<span class="num">${deg(wtTemp(15,WTNOW.h))}°</span></button>`;
const wtWeek=days=>{const l=days.filter(x=>x.getMonth()===10&&x.getDate()<=WTL);return l.length<4?'':`<div class="sec"><h2>The sky that week</h2></div><div class="wthrs wk">${l.map(x=>{const d=x.getDate(),c=wtMain(d);return `<button data-a="wtday:${d}" aria-label="${T(wtDow(d))}, ${T(WTN[c])}, ${deg(wtHi(d))}°"><span>${DAYN[(x.getDay()+6)%7]}</span>${wi(c,12,d)}<b class="num">${deg(wtHi(d))}°</b></button>`}).join('')}</div>`};
const skyActs={
 wtnow:()=>{const b=document.getElementById('wtnow');wtSel=null;if(!b){rr();return}rr()},
 wtday:n=>{n=+n;wtSel=n===15?null:{d:n,h:13};if(cur()==='weather'){rr();const sc=ph.querySelector('.scr:not(.leave)');sc.scrollTo({top:0,behavior:RM()?'auto':'smooth'})}else go('weather')},
 wtgo:id=>{const e=entry(id);wtSel={d:+e.d.slice(4),h:hourOf(e)};go('weather')},
 wxset:k=>{X[k]=X[k]===false;rr()},
 wxunit:u=>{X.wxu=u;rr()},
 wtplan:a=>{const [i,d]=a.split(':').map(Number),t={...X.todos[i]};if(d)t.on='Nov '+d;else t.no=true;X.todos=X.todos.map((x,k)=>k===i?t:x);rr();if(d)toast('On your list for '+wtDow(d))},
 sunto:h=>{const sc=ph.querySelector('.scr:not(.leave)');sc.scrollTo({top:0,behavior:RM()?'auto':'smooth'});sunGlide(+h,1100)},
 bell:i=>{const w=wtSun(15).win[+i],on=!bellOn(i);X.wxr={...X.wxr,[i]:on};rr();if(on)islPing(`${w[0]} · ${hhmm(w[1])}`,'Demo: no reminder is sent','bell')},
 skday:n=>{skSel=+n;rr()}};
// leaving the weather forgets the moment you were looking at; arriving at the sun's path, it rises to where it is now
function wtLeave(s,nav){if(nav&&s!=='gallery')X.gp='';if(s!=='weather'&&wtSel&&nav&&!S.stack.includes('weather'))wtSel=null;if(s!=='light-today')sunH=WTNOW.h}
const wtArrive=s=>{if(s==='light-today'&&!RM()){const to=WTNOW.h;sunTo(5);sunGlide(to,2100)}};
