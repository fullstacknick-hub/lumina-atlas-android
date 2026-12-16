/* ================= the light: the Agent's orb, and every mood light =================
   orb(size,{...}) is the Agent's orb: a Paper Shaders mesh gradient (paper-shaders.js, drawn by ORB).
   lum(size,{mood:[v,e],...}) is a mood light, with its own small shader (LUM). Both are <canvas class="lum">. lumMount() paints it after each render and keeps the moving ones moving.
   A still light (o.still) is painted once. Without WebGL, softLight() draws both in Canvas 2D.
   WebGL runs on one hidden canvas per shader and is copied out, so every canvas on the page is a 2D one and either way of painting works on it. */
const hex3=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const mix3=(a,b,k)=>a.map((x,i)=>x+(b[i]-x)*k);
const css3=c=>`rgb(${c.map(x=>Math.round(Math.max(0,Math.min(1,x))*255)).join(' ')})`;
// five moving points of colour, lamplight to rose
const ORB_PAL=['#fff1d6','#ffb35c','#ef5a2a','#e2517c','#ff8f5e'].map(hex3);
// six anchors for a mood: heavy, middling, light across; still or stirred up. What lies between is blended, then kept from going grey.
const MOOD_PAL={hs:['#0d1630','#2c4f8c','#6f9fd0','#3a5aa0','#d9e8fa'],ms:['#12283f','#3f7fae','#b5d6e6','#6f86cc','#f2f7ff'],ls:['#0e3a3c','#2f9c8c','#e6e08a','#4aa5c9','#fffbe0'],ht:['#260824','#861f52','#e04a58','#6a2468','#ffd6cc'],mt:['#33123f','#ab4f9c','#ffb07c','#6f62cc','#ffe8dc'],lt:['#521230','#fa6432','#ffc44c','#ea4d8c','#fff5d8']};
Object.keys(MOOD_PAL).forEach(k=>MOOD_PAL[k]=MOOD_PAL[k].map(hex3));
const vivid=(c,k)=>{const l=c[0]*.3+c[1]*.59+c[2]*.11;return c.map(x=>Math.max(0,Math.min(1,l+(x-l)*k)))};
const moodPal=(v,e)=>{const s=x=>x*x*(3-2*x),k=s(v<.5?v*2:v*2-1),[a,b]=v<.5?['h','m']:['m','l'],E=s(s(Math.max(0,Math.min(1,e))));return MOOD_PAL.hs.map((_,i)=>{const c=mix3(mix3(MOOD_PAL[a+'s'][i],MOOD_PAL[b+'s'][i],k),mix3(MOOD_PAL[a+'t'][i],MOOD_PAL[b+'t'][i],k),E);return vivid(c,i===4?1:1+.8*(1-Math.abs(2*E-1)))})};
const moodVars=(v,e)=>{const p=moodPal(v,e);return `--m0:${css3(p[0])};--m1:${css3(p[1])};--m2:${css3(p[2])};--m3:${css3(p[3])};--m4:${css3(p[4])}`};

/* A drop of glass with light moving in it: petals that cross inside, a lit rim, a window on its shoulder.
   t time, e how stirred (0..1), a..f the mood's five colours from its depth to its highlight. The speed does not depend on e, so a change of mood never makes it jump. */
const LUM_FS=`precision highp float;varying vec2 p;uniform float t,e;uniform vec3 a,b,c,d,f;
void main(){
 float r=length(p),an=atan(p.y,p.x);
 float R=.74+.010*sin(t*.8)+e*(.020*sin(an*3.+t*1.2)+.012*sin(an*5.-t*1.9));
 vec2 q=p/R;float rr=length(q),z=sqrt(max(0.,1.-rr*rr));
 vec2 u=q*(1.18-.46*z);float T=t*.4;
 vec2 w=u*1.15;
 for(int i=1;i<5;i++){float k=float(i);w+=(.62/k)*vec2(sin(k*1.6*w.y+T*1.2+k*1.3),cos(k*1.45*w.x-T+k*2.4));}
 float n1=.5+.5*sin(w.x*1.5+w.y*.8),n2=.5+.5*sin(w.y*1.7-w.x*.6+T*.7),n3=.5+.5*sin(w.x*.9-w.y*1.2-T*.5);
 vec3 col=mix(b,d,smoothstep(.45,1.,n1));
 col=mix(col,c,smoothstep(.35,.95,n2));
 col=mix(col,a,smoothstep(.52,1.,n3)*.82);
 // petals of light that cross inside the glass
 float g=0.;
 for(int j=0;j<3;j++){float k=float(j),s=k*2.094+T*.32;vec2 m=vec2(u.x*cos(s)-u.y*sin(s),u.x*sin(s)+u.y*cos(s));
  float y=m.y-.30*sin(m.x*2.1+T*1.7+k*1.9)*(1.-.55*m.x*m.x);g+=(.011+.006*e)/(abs(y)+.016)*smoothstep(1.02,.15,abs(m.x));}
 col+=mix(c,f,.72)*g*.62*smoothstep(1.,.45,rr);
 float core=exp(-dot(u,u)*5.2);col+=f*core*(.20+.10*sin(t*1.1));
 // glass: darker towards the foot, a lit rim, a soft window and its echo
 col*=.80+.34*z+.16*q.y;
 float rim=pow(1.-z,3.2);col=mix(col,mix(c,f,.55),rim*(.34+.34*smoothstep(-.3,1.,q.y-q.x*.4)));
 col-=a*.0+vec3(.10)*pow(1.-z,2.)*smoothstep(.2,-1.,q.y);
 vec2 h=(q-vec2(-.30,.52))*mat2(.86,.5,-.5,.86);float hi=exp(-(h.x*h.x*7.+h.y*h.y*34.));col+=vec3(1.)*hi*.62;
 vec2 h2=q-vec2(.36,-.60);col+=f*exp(-dot(h2,h2)*26.)*.26;
 float al=1.-smoothstep(.972,1.,rr);
 float o=max(0.,r-R),gl=exp(-o*10.5)*(.40+.12*e)*(1.-smoothstep(.74,1.,r));
 vec3 hc=mix(b,c,.45+.35*sin(an+t*.4));
 col=clamp(col,0.,1.);
 vec3 O=col*al+hc*gl*(1.-al);float A=al+gl*(1.-al);
 gl_FragColor=vec4(O,A);}`;
/* The same light without WebGL: soft radial gradients in Canvas 2D, drawn small and scaled up.
   kind is 'orb' (the Agent's, round and full) or 'mood' (fades out). colours run from depth to highlight, as in MOOD_PAL. */
const ORB_SOFT=['#d9481f','#ffb35c','#ffd9a0','#ef6a2f','#fff1d6'].map(hex3);
const cssA=(c,k)=>css3(c).replace(')',` / ${k.toFixed(3)})`);
const softLight=(()=>{const N=72,s=document.createElement('canvas');s.width=s.height=N;const q=s.getContext('2d');
 const pool=(x,y,r,stops)=>{const g=q.createRadialGradient(x*N,y*N,0,x*N,y*N,r*N);stops.forEach(([o,c,k])=>g.addColorStop(o,cssA(c,k)));q.fillStyle=g;q.fillRect(0,0,N,N)};
 return(canvas,colours,t,kind)=>{const x=canvas.getContext('2d'),W=canvas.width,H=canvas.height,[a,b,c,d,f]=colours,T=t*.3,orb=kind==='orb';
  q.globalCompositeOperation='source-over';q.clearRect(0,0,N,N);
  if(orb){q.fillStyle=css3(b);q.fillRect(0,0,N,N)}
  else pool(.5,.5,.49,[[0,b,1],[.32,b,1],[.5,mix3(a,b,.85),.84],[.66,mix3(a,b,.72),.5],[.83,mix3(a,b,.6),.15],[1,mix3(a,b,.5),0]]);
  // these only colour what is already there, so the edge stays as soft as the first pool
  q.globalCompositeOperation='source-atop';
  if(orb)pool(.72+.08*Math.cos(T*.6),.82+.06*Math.sin(T*.7),.62,[[0,a,.85],[.5,a,.4],[1,a,0]]);
  pool(.62+.07*Math.cos(T*.5+1),.61-.07*Math.sin(T*.6+2),.4,[[0,d,.75],[.5,d,.32],[1,d,0]]);
  pool(.415+.06*Math.sin(T*.7),.425-.06*Math.cos(T*.6),.42,[[0,c,.85],[.5,c,.38],[1,c,0]]);
  pool(.415+.06*Math.sin(T*.7),.425-.06*Math.cos(T*.6),.24,[[0,f,orb?.8:.42],[.5,f,orb?.34:.16],[1,f,0]]);
  x.clearRect(0,0,W,H);x.save();if(orb){x.beginPath();x.arc(W/2,H/2,W/2,0,7);x.clip()}x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(s,0,0,W,H);x.restore()}})();
/* Each moving light or sky reports here when it has drawn, and the three frames after it are timed. Where they keep coming late (a phone without
   a working graphics chip, an emulator), gfx.slow is set: things that move by themselves take longer steps and wait while you touch, scroll or
   change the page. Endless ornaments stand still then (class calm, phone.css). */
const gfx={at:0,n:0,ms:16,slow:false,busy:0,cut:false};
document.addEventListener('visibilitychange',()=>{gfx.cut=true}); // time spent away from the app says nothing about drawing
function gfxDrew(){if(gfx.at)return;gfx.at=performance.now();gfx.n=0;const f=()=>{if(++gfx.n<3){requestAnimationFrame(f);return}const d=(performance.now()-gfx.at)/3;gfx.at=0;if(document.hidden||gfx.cut||d>4000){gfx.cut=document.hidden;return}gfx.ms+=(Math.min(d,400)-gfx.ms)*.12;const s=gfx.slow?gfx.ms>22:gfx.ms>40;if(s!==gfx.slow){gfx.slow=s;document.documentElement.classList.toggle('calm',s)}};requestAnimationFrame(f)}
const gfxWait=()=>gfx.slow&&(performance.now()<gfx.busy||!!ph.querySelector('.scr.leave')),gfxTouch=ms=>{gfx.busy=Math.max(gfx.busy,performance.now()+ms)};
addEventListener('pointerdown',()=>gfxTouch(900),{capture:true,passive:true});addEventListener('pointerup',()=>gfxTouch(700),{capture:true,passive:true});addEventListener('pointermove',e=>{if(e.buttons)gfxTouch(600)},{capture:true,passive:true});addEventListener('scroll',()=>gfxTouch(450),{capture:true,passive:true});
// drawing is timed: where it is slow (no graphics card) the light is drawn smaller and less often, and waits while screens move
let lumQ=1,lumCost=0,lumNext=0;
const LUM=(()=>{const N=640,cv=document.createElement('canvas');cv.width=cv.height=N;let g=null,U={};
 const boot=()=>{try{g=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false});if(!g)return false;const sh=(k,s)=>{const o=g.createShader(k);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o));return o};
  const P0=g.createProgram();g.attachShader(P0,sh(g.VERTEX_SHADER,'attribute vec2 v;varying vec2 p;void main(){p=v;gl_Position=vec4(v,0.,1.);}'));g.attachShader(P0,sh(g.FRAGMENT_SHADER,LUM_FS));g.linkProgram(P0);if(!g.getProgramParameter(P0,g.LINK_STATUS))throw Error(g.getProgramInfoLog(P0));g.useProgram(P0);
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const l=g.getAttribLocation(P0,'v');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);
  'teabcdf'.split('').forEach(n=>U[n]=g.getUniformLocation(P0,n));g.disable(g.BLEND);return true}catch(x){console.warn('Mood lights fall back to Canvas 2D:',x.message);g=null;return false}};
 let ok=boot();cv.addEventListener('webglcontextlost',e=>{e.preventDefault();ok=false});cv.addEventListener('webglcontextrestored',()=>{ok=boot();lumMount()});
 return{ok:()=>ok,draw(to,pal,t,e){if(!ok)return false;const n=Math.max(48,Math.min(N,to.width*lumQ)|0);g.viewport(0,0,n,n);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.uniform1f(U.t,t);g.uniform1f(U.e,e);'abcdf'.split('').forEach((k,i)=>g.uniform3fv(U[k],pal[i]));g.drawArrays(g.TRIANGLES,0,3);const x=to.getContext('2d');x.clearRect(0,0,to.width,to.height);x.imageSmoothingQuality='high';x.drawImage(cv,0,N-n,n,n,0,0,to.width,to.height);return true}}})();
/* The Agent's orb. One WebGL2 canvas is shared by every orb on the page and copied out, like LUM.
   Time is kept here and runs faster while it thinks, so the light never jumps between screens or re-renders. */
const ORB=(()=>{const N=320,cv=document.createElement('canvas');cv.width=cv.height=N;let g=null,U={},t=0,last=0,e=0;
 const boot=()=>{try{g=cv.getContext('webgl2',{alpha:true,antialias:false});if(!g)return false;const sh=(k,s)=>{const o=g.createShader(k);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o));return o},p=g.createProgram();
  g.attachShader(p,sh(g.VERTEX_SHADER,'#version 300 es\nin vec2 v;out vec2 v_objectUV;void main(){v_objectUV=v*.5;gl_Position=vec4(v,0.,1.);}'));g.attachShader(p,sh(g.FRAGMENT_SHADER,PAPER_MESH));g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));g.useProgram(p);
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const l=g.getAttribLocation(p,'v');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);
  ['time','colors','colorsCount','distortion','swirl','grainMixer','grainOverlay'].forEach(n=>U[n]=g.getUniformLocation(p,'u_'+n));g.uniform4fv(U.colors,new Float32Array(ORB_PAL.flatMap(c=>[...c,1])));g.uniform1f(U.colorsCount,ORB_PAL.length);g.uniform1f(U.grainMixer,0);g.uniform1f(U.grainOverlay,0);return true}catch(x){console.warn('The orb falls back to Canvas 2D:',x.message);g=null;return false}};
 let ok=boot();cv.addEventListener('webglcontextlost',x=>{x.preventDefault();ok=false});cv.addEventListener('webglcontextrestored',()=>{ok=boot();lumMount()});
 return{ok:()=>ok,draw(to,now,think){if(!ok)return;const dt=last&&now>last?Math.min(.12,now-last):0;last=now;e+=((think?1:0)-e)*(1-Math.exp(-2.6*dt));t+=dt*(.42+1.25*e);const n=Math.max(40,Math.min(N,to.width*lumQ)|0);
  g.viewport(0,0,n,n);g.uniform1f(U.time,t);g.uniform1f(U.distortion,.78+.2*e);g.uniform1f(U.swirl,.12+.3*e);g.drawArrays(g.TRIANGLES,0,3);const x=to.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(cv,0,N-n,n,n,0,0,to.width,to.height)}}})();
// size is the sphere; it has no halo of its own, only a soft shadow
const orb=(size,o={})=>`<span class="lorb ${o.cls||''} ${o.think?'think':''}" style="--o:${size}px" aria-hidden="true"><canvas class="lum" width="${Math.min(320,size*2)}" height="${Math.min(320,size*2)}" data-orb="${o.think?1:0}"></canvas></span>`;
// size is the whole canvas; the light itself fills about two thirds of it and fades out before the edge
const lum=(size,o={})=>`<canvas class="lum ${o.cls||''}" width="${Math.round(size*Math.min(2,o.dpr||2))}" height="${Math.round(size*Math.min(2,o.dpr||2))}" style="width:${size}px;height:${size}px;${o.style||''}" data-k="${o.k||'m'}" data-e="${o.e??.3}" ${o.mood?`data-mood="${o.mood.map(x=>(+x).toFixed(3)).join(',')}"`:''} ${o.still?'data-still="1"':''} ${o.id?`id="${o.id}"`:''} aria-hidden="true"></canvas>`;
let lumL=[],lumOn=0,lumT=performance.now()/1000;const lumSt={}; // energy and colour carry over a re-render, so a light never jumps
const lumPal=c=>moodPal(...c.dataset.mood.split(',').map(Number));
function lumPaint(c,t,snap){if(c.dataset.orb){ORB.ok()?ORB.draw(c,t,c.dataset.orb==='1'):softLight(c,ORB_SOFT,t,'orb');return}const k=c.dataset.k,e=+c.dataset.e,p=lumPal(c),s=lumSt[k]||(lumSt[k]={e,p});const q=snap?1:1-Math.exp(-3.4*Math.min(.25,t-(s.t??t)+.001));s.t=t;s.e+=(e-s.e)*q;s.p=s.p.map((x,i)=>mix3(x,p[i],q));LUM.draw(c,s.p,t,s.e)||softLight(c,s.p,t,'mood')}
function lumMount(){const all=[...document.querySelectorAll('canvas.lum')],t=performance.now()/1000;
 all.forEach(c=>{if(c.dataset.still){if(!c._d){c._d=1;const p=lumPal(c),at=40+[...(c.dataset.mood||'')].reduce((a,x)=>a+x.charCodeAt(0),0)%60;LUM.draw(c,p,at,+c.dataset.e)||softLight(c,p,at,'mood')}}else lumPaint(c,lumClock(t),RM()||!c.isConnected)});
 lumL=all.filter(c=>!c.dataset.still);if(lumL.length&&!lumOn&&!RM())lumOn=requestAnimationFrame(lumLoop)}
// a clock that only runs while something is on screen, so a returning light picks up where it was
let lumAcc=20,lumLast=0;const lumClock=t=>{if(lumLast&&t-lumLast<.5)lumAcc+=t-lumLast;lumLast=t;return lumAcc};
function lumLoop(now){lumOn=0;lumL=lumL.filter(c=>c.isConnected);if(!lumL.length||RM())return;lumOn=requestAnimationFrame(lumLoop);if(now<lumNext||gfxWait()||lumCost>4&&ph.querySelector('.scr.leave'))return;const t=lumClock(now/1000),a=performance.now();let n=0;
 lumL.forEach(c=>{const r=c.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight||c.closest('.leave'))return;n++;lumPaint(c,t)});
 if(n){lumCost+=(performance.now()-a-lumCost)*.2;lumQ=lumCost>3?.5:lumCost<1?1:lumQ;lumNext=now+(gfx.slow?150:Math.max(30,Math.min(120,lumCost*9)));gfxDrew()}}

/* the camera button: motion.js opens the camera out of .lens */
const LENS_BTN=`<span class="lens">${ic('cam')}</span>`;

/* ================= faces: a portrait, and where in it the face is ================= */
const FACE={Alex:['portrait',.53,.35,2.2],Sam:['p_sam',.46,.31,1.95],Jordan:['p_jordan',.605,.27,2.1],Mina:['p_mina',.55,.40,2],Theo:['p_theo',.49,.38,1.75],Ines:['p_ines',.50,.36,1.15,1.5],Ravi:['p_ravi',.62,.46,2],Odile:['p_odile',.52,.36,1.5]};
// the two sample accounts have a sample face, also after a change of name; a name you made up has its first letter
const faceOf=u=>u===X.nick?S.who==='Alex Rivera'?FACE.Alex:S.who==='Sam'?FACE.Sam:null:u==='Alex Rivera'?FACE.Alex:FACE[u]||null;
const portraitOf=(u,s=34,cls='')=>{const f=faceOf(u);if(!f)return `<span class="uav ${cls}" style="width:${s}px;height:${s}px;font-size:${Math.round(s*.46)}px"><em class="ser">${esc((u||'Y')[0])}</em></span>`;
 const [k,cx,cy,z,ar]=f,Hp=ar?z*ar*100:z*100,Wp=ar?z*100:z*150,cl=(v,m)=>Math.max(100-m,Math.min(0,v));return `<span class="uav pic ${cls}" style="width:${s}px;height:${s}px"><img src="img/${s>60?'l':'s'}/${k}.webp" alt="" style="width:${Wp}%;height:${Hp}%;left:${cl(50-cx*Wp,Wp).toFixed(1)}%;top:${cl(50-cy*Hp,Hp).toFixed(1)}%"></span>`};

/* ================= objects: what is stored, shown as itself ================= */
const tObj=(cls,html,st='')=>`<span class="tob ${cls}" style="${st}" aria-hidden="true">${html}</span>`;
const tPrint=ks=>tObj('tpr',[].concat(ks).slice(0,3).map((k,i,l)=>`<i style="--n:${i-(l.length-1)/2}">${im(k,'','s')}</i>`).join(''),`--c:${[].concat(ks).length}`);
const tMap=(k,z=.2)=>tObj('tmp',`<span class="cmap" data-map="mini" data-p="${k}" data-z="${z}"><canvas class="mb"></canvas></span><b class="tpin"></b>`);
const tRoute=i=>tObj('tmp trt',`<span class="cmap" data-map="mini" data-r="${i}"><canvas class="mb"></canvas><svg class="trl"></svg></span>`);
const tSound=(n=15,seed=1)=>tObj('tsn',`<span class="twv">${Array.from({length:n},(_,i)=>`<i style="height:${(16+Math.abs(Math.sin(i*1.9*seed+seed)*52+Math.sin(i*.7)*26)).toFixed(0)}%"></i>`).join('')}</span>`);
const tNote=e=>tObj('tnt',`<span class="ser">${esc((typeof e==='string'?e:e.body||e.title).slice(0,70))}</span>`);
const tDoc=k=>tObj('tdc t-'+k,{md:'<b># Nov 15</b><span>Sunlight filtered through the ginkgo…</span>',json:'<b>{</b><span>"d":"Nov 15",<br>"at":"08:32",<br>"gps":null</span>',gpx:'<b>&lt;trkpt</b><span>lat="0.012"<br>lon="0.018"<br>&lt;ele&gt;14</span>'}[k]+`<em>${k.toUpperCase()}</em>`);
const tPulse=()=>tObj('tpl','<svg viewBox="0 0 48 48"><path d="M3 27h9l3-9 5 18 4-13 2.500 4H45" fill="none" stroke="#ff6b7d" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/></svg><b class="num">58</b>');
const tCard=()=>tObj('tid',`<i>${im('portrait','','s')}</i><span></span><span></span><span></span>`);
const tClip=k=>tObj('tcl',im(k,'','s')+'<b></b><em class="num">0:18</em>');
const tSeal=()=>tObj('tsl','<i></i><b class="ser">L</b>');
const tVault={note:()=>tObj('tnt cov','<u></u><u></u><u></u><u></u>'),photo:()=>tPrint(['desk']),id:tCard,health:tPulse,place:()=>tMap('park',.16)};

// AI and model features use the same line icons and plate as every other row
const GLY={core:'chip',cloud:'cloud',voice:'mic',key:'key',local:'phone',redact:'shield',models:'layers',out:'share'};
const gly=n=>`<span class="ico">${ic(GLY[n]||n)}</span>`;
