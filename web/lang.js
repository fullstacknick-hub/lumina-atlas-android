/* ================= language: screens are written in English, then translated in place =================
   trDom() runs right after the phone's HTML is written, so screens need no extra code: any text that
   matches a key in lang-data.js, a date, or a count is replaced. What you wrote yourself is left alone. */
const RTL=/^(ar|ur|fa)$/,LOLD={English:'en',Spanish:'es',Japanese:'ja'},ROLD={'United States':'US','United Kingdom':'GB',Canada:'CA',Japan:'JP'};
const LG=()=>X.lang||'en';
const isRTL=()=>RTL.test(LG());
// one calendar and one set of digits everywhere, so dates agree with the calendar screen and the sample figures
const INTL=()=>LG()+'-u-ca-gregory-nu-latn';
const MEMO=new Map(),memo=(k,f)=>{let v=MEMO.get(k);if(v===undefined)MEMO.set(k,v=f());return v};
const lut=l=>memo('lut|'+l,()=>{const m=new Map();TK.forEach((g,i)=>{const b=TRW[l][i].split('|');g.split('|').forEach((k,j)=>m.set(k.toLowerCase().replace(/’/g,"'"),b[j]))});
 TX.forEach(g=>{const L=g.trim().split('\n').map(x=>x.trim().split('|')),b=L.find(x=>x[0]===l);if(b)L[0].forEach((k,j)=>{k=k.toLowerCase().replace(/’/g,"'");if(j&&!m.has(k))m.set(k,b[j])})});return m});
// keys write every number as #, and the numbers are put back in the order they came
const NUM=/\d+(?:[.,:]\d+)*/g;
// a key may hold one {} for a name or a date; what stands there is translated on its own. Longest keys first
const holes=l=>memo('{}|'+l,()=>[...lut(l)].filter(x=>x[0].includes('{}')).map(([k,v])=>[...k.split('{}'),v]).sort((a,b)=>(b[0]+b[1]).length-(a[0]+a[1]).length));
const holed=(s,k)=>{for(const [a,b,v] of holes(LG()))if(k.length>a.length+b.length&&k.startsWith(a)&&k.endsWith(b))return v.replace('{}',()=>T(s.slice(a.length,s.length-b.length)));return null};
const numd=(d,k,s)=>{const n=s.match(NUM);if(!n)return;const v=d.get(k.replace(NUM,'#'));let i=0;return v&&v.replace(/#/g,()=>n[i++]??'')};
const dfmt=(o,loc=INTL())=>memo('d|'+loc+JSON.stringify(o),()=>new Intl.DateTimeFormat(loc,o));
const cNames=(l,style)=>memo('cn|'+l+style,()=>new Intl.DisplayNames([l,'en'],{type:'region',style}));
const cName=(c,l=LG())=>memo('c|'+l+c,()=>{try{return cNames(l,/US|GB/.test(c)?'long':'short').of(c)||c}catch(_){return c}});
const lName=c=>memo('l|'+LG()+c,()=>{try{return new Intl.DisplayNames([LG()],{type:'language'}).of(c)}catch(_){return c}});

const MO3=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'],DW3=['sun','mon','tue','wed','thu','fri','sat'];
const DATE=/^(?:(sun|mon|tue|wed|thu|fri|sat)[a-z]*,? )?(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]* (\d{1,2})(?:,? (\d{4}))?(,? \d\d:\d\d.*)?$/i,DAYMON=/^(\d{1,2}) (january|november|december|october) (\d{4})$/i,MONTH=/^(january|february|march|april|may|june|july|august|september|october|november|december)(?: (\d{4}))?$/i,
 SPAN=/^(sep|oct|nov) (\d+) [—–-] (?:(oct|nov) )?(\d+)$/i,WDAY=/^(sun|mon|tue|wed|thu|fri|sat)(day|sday|nesday|rsday|urday)?$/i,COUNT=/^([\d,]+) (journals|photos|notes|places|entries)$/i;
const wkL=()=>memo('wk|'+LG(),()=>[16,17,18,19,20,21,22].map(d=>dfmt({weekday:'narrow'}).format(new Date(2026,10,d))));
const isUp=s=>s===s.toUpperCase()&&s!==s.toLowerCase();
function trDate(s){let m;
 if(m=DATE.exec(s)){const y=+(m[4]||2026),d=new Date(y,MO3.indexOf(m[2].toLowerCase()),+m[3]);return dfmt({month:'short',day:'numeric',...(m[1]?{weekday:'short'}:{}),...(m[4]?{year:'numeric'}:{})}).format(d)+(m[5]?' '+m[5].replace(/^,? /,''):'')}
 if(m=DAYMON.exec(s))return dfmt({day:'numeric',month:'long',year:'numeric'}).format(new Date(+m[3],MO3.indexOf(m[2].slice(0,3).toLowerCase()),+m[1]));
 if(m=MONTH.exec(s))return dfmt(m[2]?{month:'long',year:'numeric'}:{month:'long'}).format(new Date(+(m[2]||2026),MO3.indexOf(m[1].slice(0,3).toLowerCase()),1));
 if(m=SPAN.exec(s))return dfmt({month:'short',day:'numeric'}).formatRange(new Date(2026,MO3.indexOf(m[1].toLowerCase()),+m[2]),new Date(2026,MO3.indexOf((m[3]||m[1]).toLowerCase()),+m[4]));
 if(m=WDAY.exec(s))return dfmt({weekday:m[2]?'long':'short'}).format(new Date(2026,10,15+DW3.indexOf(m[1].toLowerCase())));
 return null}
function trPart(s){const d=lut(LG()),up=isUp(s),cap=v=>up?v.toLocaleUpperCase(LG()):v;const k=s.toLowerCase().replace(/’/g,"'");let v=d.get(k)??numd(d,k,s);
 if(/^search \d+ journals/i.test(s))v=d.get('search journals');
 if(v===undefined){const c=COUNT.exec(s);v=c?`${d.get(c[2].toLowerCase())}: ${c[1]}`:trDate(s)}
 v??=holed(s,k);return v==null?null:cap(v)}
// translate one piece of text; parts joined by " · " are looked up one by one
function T(s){if(LG()==='en'||!s||!/[a-z]/i.test(s))return s;
 if(/°C( ·)? clear\b/i.test(s))s=s.replace(/(°C)(?: ·)? clear\b/i,'$1 · '+(isUp(s.replace(/.*°C/,''))?'CLEAR SKY':'Clear sky'));
 return memo('t|'+LG()+'|'+s,()=>{const t=s.trim().replace(/\s+/g,' ');if(!t)return s;let v=trPart(t);
  if(v===null&&t.includes('·'))v=t.split(/( · |^· ?| ?·$)/).map((p,i)=>i%2||!p?p:trPart(p)??p).join('');
  return v===null||v===t?s:s.match(/^\s*/)[0]+v+s.match(/\s*$/)[0]})}
// a sentence with a name in it: the sentence is translated, the name stays as it is
const Tn=(s,n)=>T(s).replace('{}',()=>n);
const trSkip='textarea,script,style,[data-nt],.mxw';
let trOwn=null; // your own titles and texts, which keep their language even when they match a menu word
function trText(n){const p=n.parentElement;if(!p||p.closest(trSkip)||trOwn.has(n.data.trim()))return;const v=T(n.data);if(v!==n.data)n.data=v}
function trAttr(el){['aria-label','placeholder'].forEach(a=>{const o=el.getAttribute(a);if(o){const v=T(o);if(v!==o)el.setAttribute(a,v)}})}
function trDom(root){if(LG()==='en'||!root)return;trOwn=new Set([...allE(),...S.bin.map(b=>b.e)].flatMap(e=>[e.title,e.body]));
 if(root.nodeType===3){trText(root);return}if(root.nodeType!==1)return;
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),l=[];while(w.nextNode())l.push(w.currentNode);l.forEach(trText);
 trAttr(root);root.querySelectorAll('[aria-label],[placeholder]').forEach(trAttr)}
// text written outside a render (toasts, captions that follow playback) is caught here, before it is painted
// (the share stage and the photo sender live outside ph, in #islw)
const trWatch=new MutationObserver(rs=>{if(LG()==='en')return;rs.forEach(r=>r.type==='characterData'?trDom(r.target):r.addedNodes.forEach(trDom))});
[ph,document.getElementById('islw')].forEach(n=>trWatch.observe(n,{childList:true,characterData:true,subtree:true}));
function applyLang(){ph.lang=document.documentElement.lang=LG();ph.dir=isRTL()?'rtl':'ltr'}

/* ---------- P81 Language / P82 Region ---------- */
V['lang']=()=>`${H('App language')}
 <div class="card" style="margin-top:16px"><div class="lbl">Display preview</div><div class="langp" key="${LG()}">${['Today','Recent notes','Neighbourhood map'].map((t,i)=>`<span style="--i:${i}">${t}</span>`).join('')}</div></div>
 <div class="list" role="radiogroup" aria-label="App language" style="margin-top:14px">${LANGS.map(([k,n])=>`<button class="li" role="radio" aria-checked="${LG()===k}" data-a="lang:${k}" data-nt>${radio(LG()===k)}<div class="sp t" lang="${k}">${n}</div><span class="v">${esc(lName(k))}</span></button>`).join('')}</div>
 <p class="sub sm" style="margin:14px 4px 0">Menus, titles and dates change language. Your own words stay as you wrote them.</p>`;
const regDates=()=>{const loc=(LG()+'-'+X.region+'-u-ca-gregory-nu-latn'),d=new Date(2026,10,15,8,32);return [{weekday:'long',year:'numeric',month:'long',day:'numeric'},{hour:'numeric',minute:'2-digit'},{year:'numeric',month:'2-digit',day:'2-digit'}].map(o=>dfmt(o,loc).format(d))};
V['region']=()=>{const near=[...new Set([X.region,'US','GB','CA','JP','IN','BR','FR','NG','AU'])];
 return `${H('Country &amp; region')}
 <button class="card selc" style="margin-top:16px" data-a="wopen:${X.region}"><span class="wcode num" data-nt>${X.region}</span><span class="sp"><span class="lbl">Your country</span><br><span class="ser" style="font-size:24px;line-height:1.2" data-nt>${esc(cName(X.region))}</span></span><span class="chev">${ic('right')}</span></button>
 <button class="btn" style="margin-top:12px" data-a="go:world">${ic('globe')}<span>Choose on the map</span></button>
 <div class="list" role="radiogroup" aria-label="Country &amp; region" style="margin-top:14px">${near.map(r=>`<button class="li" role="radio" aria-checked="${X.region===r}" data-a="region:${r}" data-nt>${radio(X.region===r)}<div class="sp t">${esc(cName(r))}</div></button>`).join('')}</div>
 <div class="card" style="margin-top:14px"><div class="lbl">Date format preview</div><div class="langp" key="${X.region}" data-nt>${regDates().map((t,i)=>`<span class="num" style="--i:${i}">${esc(t)}</span>`).join('')}</div></div>`};
