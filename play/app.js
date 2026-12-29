// Everything around the 3D scene: game menu, four steps, Kisbo's messages, table, graph, challenges, saving.
// A game is one object in GAMES (see games/*.js): factors, results, physics (calc), questions, levels, quiz and a scene.
{
const $=i=>document.getElementById(i),side=$('side'),deck=$('deck'),hub=$('hub'),main=document.querySelector('main'),play=n=>Sound.play(n);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';'),load=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){}},store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const mix=(a,b)=>{const o={...a};for(const k in b||{})o[k]=a[k]&&typeof a[k]==='object'&&!Array.isArray(a[k])&&b[k]&&typeof b[k]==='object'?mix(a[k],b[k]):b[k];return o};
let P={slow:1,labels:true,noise:false,snd:{style:'soft',vol:.7,music:false}},g=null,S=null,sc=null,busy=false,run=0,last=null,gone=null,dl=null,pg=0,talk={m:'open',t:''};
const key=id=>'kisb-game-'+id,save=()=>{if(g)store(key(g.id),S)},savePrefs=()=>store('kisb-games-prefs',P);
const defs=F=>Object.fromEntries(Object.entries(F).map(([k,f])=>[k,f.def]));
const start=G=>({tab:'predict',race:{p:defs(G.predict.factors),guess:null,ran:0},lab:{p:{...defs(G.factors),...G.inv[0].set},q:0,x:G.inv[0].x,y:G.inv[0].y,fit:false,ans:{},pane:'c',view:'graph'},rows:[],play:{lv:0,left:3,stars:G.levels.map(()=>0),hint:0,val:'',done:false,lost:false},check:{a:{},why:'',name:'',i:0}});

// ---------- Kisbo's portrait and speech
const EYE={open:'<ellipse cx="38" cy="58" rx="4.5" ry="6.5"/><ellipse cx="62" cy="58" rx="4.5" ry="6.5"/><path d="M44 69q6 5 12 0" class="l"/>',happy:'<path d="M31 60q7-10 14 0M55 60q7-10 14 0M41 67q9 9 18 0" class="l"/>',sad:'<ellipse cx="38" cy="59" rx="4" ry="4.5"/><ellipse cx="62" cy="59" rx="4" ry="4.5"/><path d="M44 73q6-6 12 0" class="l"/>'};
const face=m=>`<svg viewBox="0 0 100 116" aria-hidden="true"><style>.l{fill:none;stroke:#7ff0d0;stroke-width:3.4;stroke-linecap:round}</style><g transform="rotate(9 50 34)"><path d="M43 10h14v22H43z" fill="#e2474f"/><path d="M48 10h4v22h-4z" fill="#f27a80"/><path d="M43 10l7-10 7 10z" fill="#f3d9a6"/><path d="M47.8 3.2L50 0l2.2 3.2z" fill="#0f2d49"/><path d="M41 28h18v6H41z" fill="#f6b53c"/></g><path d="M27 116c0-20 9-28 23-28s23 8 23 28z" fill="#fbfcfd" stroke="#b9c8d4" stroke-width="1.5"/><path d="M38 92h24v17q0 7-7 7H45q-7 0-7-7z" fill="#fff" stroke="#e2474f" stroke-width="2"/><image href="logo.png" x="40" y="93.500" width="20" height="20"/><rect x="2" y="46" width="13" height="25" rx="6" fill="#e2474f"/><rect x="85" y="46" width="13" height="25" rx="6" fill="#e2474f"/><rect x="9" y="30" width="82" height="60" rx="29" fill="#fbfcfd" stroke="#b9c8d4" stroke-width="1.5"/><rect x="18" y="40" width="64" height="41" rx="20" fill="#0f2d49"/><g fill="#7ff0d0">${EYE[m]}</g></svg>`;
const coach=()=>`<div class="coach" id="coach">${face(talk.m)}<div class="say ${talk.m==='happy'?'good':talk.m==='sad'?'oops':''}" role="status"><span>${mx(talk.t)}</span></div></div>`;
const mood=(m,s)=>Stage.kisbo.mood(m,s);
function say(t,m='open'){talk={t,m};const c=$('coach');if(c)c.outerHTML=coach();if(m!=='open')mood(m,m==='happy'?2.6:3)}

// ---------- values: v = factor, choice, result or derived quantity
const info=k=>g.factors[k]||g.results[k]||g.derived[k],val=(r,k)=>{const f=g.factors[k];if(f&&f.opts)return(f.opts.find(o=>o[0]===r[k])||f.opts[0])[2];return g.derived&&g.derived[k]?g.derived[k].f(r):r[k]};
const low=k=>info(k).low||info(k).name.toLowerCase(),FK=()=>Object.keys(g.factors),I=()=>g.inv[S.lab.q],A=['Stays the same','Goes up, straight line','Goes up, curved line','Goes down'];
const dpOf=f=>f.dp??(Number.isInteger(f.st)?0:1);
const shapes=q=>q.alt?['Goes up, then down',...A.slice(1)]:A;
const same=(a,b,k)=>g.factors[k].opts?a[k]===b[k]:Math.abs(a[k]-b[k])<1e-9;
const fkey=x=>g.derived&&g.derived[x]&&g.derived[x].of||x,fair=x=>{const l=S.rows[S.rows.length-1];return l?S.rows.filter(r=>FK().every(k=>k===fkey(x)||same(r,l,k))):[]},spread=(R,x)=>new Set(R.map(r=>val(r,fkey(x)))).size;
const need=()=>I().need||4;
const only=()=>`${I().tip||''}Change only the <b>${low(fkey(I().x))}</b>. ${g.runName}, then record. I need ${need()===3?'three':'four'} different results.`;

// ---------- builders
const slider=(set,k,f,v,o={})=>`<div class="sl${o.hot?' hot':''}" data-f="${k}" ${o.hide?'hidden':''}><div><label for="${set}-${k}">${f.dot?`<i class="dot" style="background:${f.dot}"></i>`:''}${f.lab||f.name}</label><output id="${set}-${k}-o">${(+v).toFixed(dpOf(f))} ${f.us||f.u}</output></div><input type="range" id="${set}-${k}" min="${f.min}" max="${f.max}" step="${f.st}" value="${v}" data-set="${set}" data-k="${k}" ${o.off?'disabled':''} ${f.aria?`aria-label="${f.aria}"`:''}></div>`;
const seg=(list,cur,d,off)=>`<div class="seg">${list.map(([k,t])=>`<button data-${d}="${k}" aria-pressed="${k===cur}" ${off?'disabled':''}>${t}</button>`).join('')}</div>`;
const choice=(set,k,f,v,o={})=>`<div class="sl wl${o.hot?' hot':''}" data-f="${k}" ${o.hide?'hidden':''}><div><span>${f.name}</span><output>${f.show?f.show(f.opts.find(q=>q[0]===v)):''}</output></div>${f.opts.length>4?`<select data-choose="${k}" aria-label="${f.name}" ${o.off?'disabled':''}>${f.opts.map(q=>`<option value="${q[0]}" ${q[0]===v?'selected':''}>${q[3]||q[1]}</option>`).join('')}</select>`:seg(f.opts.map(q=>[k+':'+q[0],q[1]]),k+':'+v,'pick',o.off)}</div>`;
const nv=(s,p)=>s.filter(([,f])=>!f.when||f.when(p)).length;
// some controls only make sense with others: show or hide them as the settings change
function showControls(){if(S.tab!=='predict'&&S.tab!=='lab')return;const[,F,p]=cur();for(const e of deck.querySelectorAll('[data-f]')){const f=F[e.dataset.f];e.hidden=!!(f.when&&!f.when(p))}const c=deck.querySelector('.ctl');if(c)c.style.setProperty('--n',nv(Object.entries(F).filter(([,f])=>!f.opts),p))}
const controls=(set,F,p,hot,off)=>{const a=Object.entries(F),s=a.filter(([,f])=>!f.opts),c=a.filter(([,f])=>f.opts);return(s.length?`<div class="ctl${nv(s,p)===5?' five':''}" style="--n:${nv(s,p)}">${s.map(([k,f])=>slider(set,k,f,p[k],{hot:k===hot,off,hide:f.when&&!f.when(p)})).join('')}</div>`:'')+c.map(([k,f])=>choice(set,k,f,p[k],{hot:k===hot,off,hide:f.when&&!f.when(p)})).join('')};
const opts=(list,d,ans,given,two)=>`<div class="opts${two?' two':''}">${list.map((o,i)=>`<button data-${d}="${i}" ${given!=null?'disabled':''} class="${given==null?'':i===ans?'yes':i===given?'no':''}">${mx(o)}</button>`).join('')}</div>`;
const HELLO={predict:()=>{const R=S.race,Q=g.predict;return R.ran?Q.after:R.guess==null?Q.say:'Ready? Press the button and find out!'},
 lab:()=>spread(fair(I().x),I().x)>=need()?(I().ask||`When the ${low(I().x)} goes up, what happens to the ${low(I().y)}?`):only(),
 play:()=>{const p=S.play,V=g.levels[p.lv];return p.lost?`Out of tries. Here’s one way: ${V.work}.`:p.done?V.work+'.':V.say},
 check:()=>S.check.i<g.quiz.length?'Show me what you’ve learned! Answer in your own time.':g.conclude};

// ---------- side panel and control row for each step
const SIDE={
predict(){const R=S.race,Q=g.predict;return coach()+`<h2>${Q.q}</h2>${R.ran?opts(Q.opts,'x',Q.a,R.guess):`<div class="opts">${Q.opts.map((t,i)=>`<button data-guess="${i}" aria-pressed="${R.guess===i}">${t}</button>`).join('')}</div>`}${R.ran?'<div class="row"><button data-tab="lab">Next: investigate with data</button></div>':''}`},
lab(){const L=S.lab,q=I(),n=spread(fair(q.x),q.x),given=L.ans[L.q],end=g.inv.length-1;return coach()+
`<div class="sm">${seg([['c','Controls'],['q','Question'],['graph','Graph'],['table','Table']],L.pane,'pane')}</div>
<div class="q"><select id="inv" aria-label="Choose a question">${g.inv.map((v,i)=>`<option value="${i}" ${i===L.q?'selected':''}>${L.ans[i]===v.a?'✓ ':''}${v.q}</option>`).join('')}</select></div>
<div class="q">${n>=need()?(given===q.a?`<div class="row">${L.q<end?'<button class="go" id="nextq">Next question</button>':'<button class="go" data-tab="play">Go to the challenges</button>'}</div>`:opts(shapes(q),'concl',q.a,null,true)):`<div class="pips">${Array.from({length:need()},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}<span>${n} of ${need()}</span></div>`}</div>
<div class="data">${seg([['graph','Graph'],['table','Table']],L.view,'pane')}<div class="pane" id="pane"></div></div>`},
play(){const p=S.play,V=g.levels[p.lv];return coach()+`<div class="lv" style="--c:${g.levels.length}">${g.levels.map((l,i)=>`<button data-lv="${i}" aria-pressed="${i===p.lv}" aria-label="Level ${i+1}, ${p.stars[i]} stars">${i+1}<small>${'★'.repeat(p.stars[i])}</small></button>`).join('')}</div>
<div class="facts">${V.facts.map(f=>`<span>${mx(f)}</span>`).join('')}</div><div class="row"><b style="flex:1">${onStep()?`${mis.m.title}: step ${mis.i+1} of ${mis.m.steps.length}`:`${p.stars.reduce((a,b)=>a+b,0)} of ${g.levels.length*3} stars`}</b><button id="eq" style="flex:none" aria-expanded="${eqOn}">${eqOn?'Hide':'Show'} the equations</button></div><div class="eqs" id="eqs" ${eqOn?'':'hidden'}></div>`},
check(){const c=S.check,i=c.i,N=g.quiz.length,q=g.quiz[i],n=g.quiz.filter((q,i)=>c.a[i]===q.a).length;return coach()+(i<N?`<h2>${i+1}. ${q.q}</h2>${opts(q.o,'o',q.a,c.a[i])}<div class="row">${i?'<button id="back" style="flex:none">Back</button>':''}${c.a[i]!=null?`<button class="go" id="fwd">${i<N-1?'Next question':'Write my conclusion'}</button>`:''}</div>`
:`<textarea id="why" rows="3" aria-label="My conclusion" placeholder="I found that…">${esc(c.why)}</textarea><input type="text" id="name" aria-label="My name" placeholder="My name" value="${esc(c.name)}" autocomplete="off"><div class="row"><button id="back" style="flex:none">Back</button><button class="go" id="copyrep">Copy my report</button></div><div class="row"><button data-home="1">All games</button><button id="wipe">Start again</button></div><p class="mute">Questions: ${n} of ${N} correct. Paste your report into a message for your teacher.</p>`)}};
const DECK={
predict(){const R=S.race;return controls('race',g.predict.factors,R.p,null,!R.ran)+`<div class="act"><button class="go" id="race" ${R.guess==null?'disabled':''}>${R.guess==null?'Make a guess first':g.predict.button}</button>${R.ran?'<button id="again" class="rst" title="Reset (R)">Reset</button>':''}</div>`},
lab(){return controls('lab',g.factors,S.lab.p,fkey(I().x))+`<div class="act"><button class="go" id="launch">${g.runName}</button><button id="rec" ${last?'':'disabled'}>Record</button><button id="again" class="rst" title="Reset (R)">Reset</button></div>`},
play(){const p=S.play,V=g.levels[p.lv];if(p.done&&onStep())return`<div class="act"><button class="go" data-mnext="1">${mis.i<mis.m.steps.length-1?'Continue the mission':'Finish the mission'}</button></div>`;if(p.done)return`<div class="act">${p.lv<g.levels.length-1?'<button class="go" id="nextlv">Next level</button>':'<button class="go" data-tab="check">Go to the check</button>'}<button id="retry">Play it again</button></div>`;if(p.lost)return'<div class="act"><button class="go" id="retry">Try this level again</button></div>';
 const st=V.st||.1;return`<div class="num"><label for="ans">${V.name} (${V.u})</label><button data-step="-${st}" aria-label="Less">−</button><input type="number" id="ans" inputmode="decimal" step="${st}" min="0" value="${esc(p.val)}" placeholder="?"><button data-step="${st}" aria-label="More">+</button></div><div class="act">${V.test?`<button id="test">${V.test.name}</button>`:''}<button class="go" id="fire">${V.test?'Check':g.runName} (${p.left} left)</button><button id="hint" ${p.hint>=V.hints.length?'disabled':''}>Hint</button></div>`},
check:()=>''};

// ---------- graph and table (the table turns pages, it never scrolls)
const xs=()=>[...FK().filter(k=>!g.factors[k].noAxis),...Object.keys(g.derived||{}).filter(k=>g.derived[k].x)],ys=()=>[...Object.keys(g.results),...Object.keys(g.derived||{}).filter(k=>!g.derived[k].x)];
function pane(){const p=$('pane');if(!p)return;const L=S.lab,o=(l,c)=>l.map(k=>`<option value="${k}" ${k===c?'selected':''}>${info(k).name}</option>`).join('');if(L.view==='graph'){p.innerHTML=`<div class="axes"><select id="gx" aria-label="Across">${o(xs(),L.x)}</select><select id="gy" aria-label="Up">${o(ys(),L.y)}</select><label><input type="checkbox" id="fit" ${L.fit?'checked':''}>Best fit</label></div><svg id="graph" role="img" aria-label="Graph of your results"></svg>`;graph()}else table()}
const cell=(r,k)=>{const f=g.factors[k];return f&&f.opts?(f.opts.find(o=>o[0]===r[k])||['','?'])[1]:r[k]==null?'–':(+r[k]).toFixed(f?(dpOf(f)):g.results[k].dp)};
const moved=()=>FK().filter(k=>k===fkey(S.lab.x)||S.rows.some(q=>!same(q,S.rows[0],k))),shown=()=>[...moved(),...Object.keys(g.results)];
const kept=()=>FK().filter(k=>!moved().includes(k)&&(!g.factors[k].when||g.factors[k].when(S.rows[0]))).map(k=>`${info(k).name.toLowerCase()} ${cell(S.rows[0],k)}${info(k).opts||!info(k).u?'':' '+info(k).u}`).join(', ');
const cols=()=>[...FK().filter(k=>g.factors[k].opts),...FK().filter(k=>!g.factors[k].opts),...Object.keys(g.results)];
function table(){const p=$('pane'),H=p.clientHeight||200,n=Math.max(1,Math.floor((H-36-46-(innerWidth<600?0:42))/28)),Pg=Math.max(1,Math.ceil(S.rows.length/n));pg=Math.max(0,Math.min(pg,Pg-1));const F=new Set(fair(S.lab.x)),k=Pg-1-pg,s=S.rows.slice(k*n,k*n+n),c=S.rows.length?shown():[];
 p.innerHTML=S.rows.length?`<table class="${c.length>6?'wide':''}"><thead><tr>${c.map(q=>`<th>${info(q).short||info(q).name}${info(q).opts?'':`<br>${info(q).u}`}</th>`).join('')}<th></th></tr></thead><tbody>${s.map((r,i)=>`<tr class="${F.has(r)?'':'off'}">${c.map(q=>`<td>${cell(r,q)}</td>`).join('')}<td><button data-del="${k*n+i}" aria-label="Delete this row">✕</button></td></tr>`).join('')}</tbody></table>${kept()?`<p class="mute kept">Kept the same: ${kept()}</p>`:''}<div class="row" style="margin-top:auto">${Pg>1?`<button data-pg="1" ${k?'':'disabled'} aria-label="Earlier results">‹</button><button data-pg="-1" ${pg?'':'disabled'} aria-label="Later results">›</button>`:''}<button id="copy">Copy</button>${dl?'<button id="csv">Save CSV</button>':''}${gone?'<button id="undo">Undo</button>':'<button id="clear">Clear</button>'}</div>`:`<p class="mute" style="margin:auto">Your results will appear here.</p>${gone?'<div class="row"><button id="undo">Undo clear</button></div>':''}`}
const tick=v=>String(+v.toPrecision(3)*(Math.abs(v)<1e-9?0:1)).replace('-','−');
const nice=m=>{const p=10**Math.floor(Math.log10(m)),k=m/p;return(k<=1?1:k<=2?2:k<=5?5:10)*p};
function fit(Q){const n=Q.length,mx=Q.reduce((s,p)=>s+p[0],0)/n,my=Q.reduce((s,p)=>s+p[1],0)/n;let a=0,b=0;for(const[x,y]of Q){a+=(x-mx)*(y-my);b+=(x-mx)**2}a=b?a/b:0;return{a,b:my-a*mx}}
function graph(){const Rw=S.rows.filter(q=>val(q,S.lab.x)!=null&&val(q,S.lab.y)!=null),e=$('graph');if(!e)return;const W=e.clientWidth,H=e.clientHeight;if(W<60||H<60)return;const x=S.lab.x,y=S.lab.y,ix=info(x),iy=info(y),F=new Set(fair(x).filter(q=>Rw.includes(q))),l=54,b=40,t=10,r=14;
 const top=ix.opts?Math.max(...ix.opts.map(o=>o[2])):ix.max||0,vx=Rw.map(q=>val(q,x)),vy=Rw.map(q=>val(q,y)),mx=Math.max(top,...vx,1e-6)*1.03,nx=Math.min(0,ix.min<0?ix.min:0,...vx),raw=Math.max(iy.lo||.5,...vy)*1.12,low0=Math.min(0,...vy)*1.12,sy=nice((raw-low0)/(H<190?2:4)),my=Math.ceil(raw/sy-1e-9)*sy,ny=Math.floor(low0/sy+1e-9)*sy,sx=nice((mx-nx)/5),X=v=>l+(v-nx)/(mx-nx)*(W-l-r),Q=v=>H-b-(v-ny)/(my-ny)*(H-b-t);let s='';
 for(let v=ny;v<=my+sy*.001;v+=sy)s+=`<line x1="${l}" x2="${W-r}" y1="${Q(v)}" y2="${Q(v)}" stroke="var(--line)"/><text x="${l-7}" y="${Q(v)+4}" text-anchor="end">${tick(v)}</text>`;
 for(let v=Math.ceil(nx/sx-1e-9)*sx;v<=mx+1e-9;v+=sx)s+=`<text x="${X(v)}" y="${H-b+16}" text-anchor="middle">${tick(v)}</text>`;if(ny<0)s+=`<line x1="${l}" x2="${W-r}" y1="${Q(0)}" y2="${Q(0)}" stroke="var(--ink)"/>`;
 const un=i=>i.u?` (${i.u})`:'';s+=`<path d="M${l} ${t}V${H-b}H${W-r}" fill="none" stroke="var(--ink)" stroke-width="2"/><text x="${(l+W-r)/2}" y="${H-5}" text-anchor="middle" font-weight="600">${ix.name}${un(ix)}</text><text transform="translate(12 ${(H-b+t)/2}) rotate(-90)" text-anchor="middle" font-weight="600">${iy.name}${un(iy)}</text>`;
 if(S.lab.fit){let n='Needs two different results';if(spread([...F],x)>1){const k=fit([...F].map(q=>[val(q,x),val(q,y)])),pts=[];for(let i=0;i<=60;i++){const v=nx+(mx-nx)*i/60,q=k.a*v+k.b;if(q>=ny&&q<=my)pts.push(`${X(v)} ${Q(q)}`)}s+=`<path d="M${pts.join('L')}" fill="none" stroke="var(--redt)" stroke-width="3" stroke-dasharray="8 6"/>`;n=`Gradient ${(Math.abs(k.a)<.0005?0:+k.a.toPrecision(3)).toString().replace('-','−')}`}s+=`<text x="${W-r}" y="${H-b-9}" text-anchor="end" font-weight="700">${n}</text>`}
 Rw.forEach(q=>{const on=F.has(q);s+=`<circle cx="${X(val(q,x))}" cy="${Q(val(q,y))}" r="${on?6.5:4.5}" fill="${on?'var(--red)':'var(--line)'}" stroke="var(--card)" stroke-width="2"/>`});e.innerHTML=s}
let pw='';const po=new ResizeObserver(()=>{const p=$('pane');if(!p)return;const k=p.clientWidth+'x'+p.clientHeight;if(k!==pw){pw=k;S.lab.view==='graph'?graph():table()}});

// ---------- putting a step on screen
const ctx=()=>({mode:S.tab,level:S.tab==='play'?g.levels[S.play.lv]:null,index:S.play.lv});
function params(){if(S.tab==='predict')return{...S.race.p};if(S.tab==='play'){const V=g.levels[S.play.lv],p={...defs(g.factors),...V.set},x=parseFloat(String(S.play.val).replace(',','.'));if(V.key)p[V.key]=x>0?Math.min(x,V.lim||1e9):V.def??p[V.key];return p}return{...S.lab.p}}
const stageUp=()=>{if(!busy)sc.set(params(),ctx())};
function drawSide(){side.className=S.tab;side.dataset.pane=S.lab.pane;main.dataset.pane=S.tab==='lab'?S.lab.pane:'';side.innerHTML=SIDE[S.tab]();po.disconnect();if($('pane')){pw='';pane();po.observe($('pane'))}eqCards();save()}
const drawDeck=()=>{deck.innerHTML=DECK[S.tab]()},draw=()=>{drawDeck();drawSide()},fresh=()=>{talk={m:'open',t:HELLO[S.tab]()}};
function chrome(){$('slow').setAttribute('aria-pressed',P.slow<1);Stage.slow=P.slow;Stage.showLabels=P.labels;Sound.set(P.snd);savePrefs()}
function menu(){$('menu').innerHTML=`<label class="ck"><input type="checkbox" id="labels" ${P.labels?'checked':''}>Show labels</label><label class="ck"><input type="checkbox" id="noise" ${P.noise?'checked':''}>Real-lab measuring errors</label><b>Sound</b>${seg([['soft','Soft'],['arcade','Arcade'],['space','Space'],['off','Off']],P.snd.style,'style')}<div class="sl"><div><label for="vol">Volume</label></div><input type="range" id="vol" min="0.1" max="1" step="0.05" value="${P.snd.vol}"></div><label class="ck"><input type="checkbox" id="music" ${P.snd.music?'checked':''}>Background music</label>`}
const openMenu=o=>{$('menu').hidden=!o;$('snd').setAttribute('aria-expanded',o);if(o)menu()};
function tab(t,keep){used=false;liveOn=false;if(S.tab!==t)Stage.reset();S.tab=t;last=null;busy=false;run++;$('big').textContent='';mood('open',0);sc.clear();hud(null);for(const b of document.querySelectorAll('nav button'))b.setAttribute('aria-selected',b.dataset.tab===t);stageUp();if(!keep)fresh();draw()}

// ---------- equation cards: name, formula, and what each letter means with its unit. They turn pages, they never scroll
const small=matchMedia('(max-width:699px),(max-width:999px) and (min-height:760px)'),wide=()=>!small.matches;let eqOn=false,eqp=0;
const eqCard=e=>`<section class="eqc"><div><h3>${e[0]}</h3><p class="fx">${mx(e[1])}</p></div><dl>${e[2].map(q=>`<dt>${q[0]}</dt><dd>${q[1]}</dd><dd class="un">${q[2]==='no unit'?'<i>no unit</i>':`<b>${q[2]}</b>`}</dd>`).join('')}</dl>${e[3]?`<p class="nt">${e[3]}</p>`:''}</section>`;
function eqCards(){const e=$('eqs');if(!e||e.hidden)return;const L=EQ[g.id];e.innerHTML=(wide()?'':'<div class="row eqh"><b style="flex:1">Equations</b><button id="eqx" style="flex:none">Close</button></div>')+`<div class="eql">${L.map(eqCard).join('')}</div>`;
 const b=e.querySelector('.eql'),c=[...b.children];for(const x of c)if([...x.querySelectorAll('.fx,dd')].some(f=>f.scrollWidth>f.clientWidth))x.classList.add('w');const G=8,H=b.clientHeight,h=c.map(x=>x.offsetHeight),pack=m=>{const o=[[]];let u=0;h.forEach((v,i)=>{if(o[o.length-1].length&&u+v>m){o.push([]);u=0}o[o.length-1].push(i);u+=v+G});return o};let pp=pack(H);if(pp.length>1)pp=pack(H-46);eqp=Math.max(0,Math.min(eqp,pp.length-1));c.forEach((x,i)=>{x.hidden=!pp[eqp].includes(i)});
 if(pp.length>1)e.insertAdjacentHTML('beforeend',`<div class="row"><button id="eqb" ${eqp?'':'disabled'}>Back</button><span class="mute" style="flex:none">${eqp+1} of ${pp.length}</span><button id="eqn" ${eqp<pp.length-1?'':'disabled'}>More equations</button></div>`)}
let ew='';new ResizeObserver(()=>{const k=innerWidth+'x'+innerHeight+side.clientHeight;if(k!==ew){ew=k;eqCards()}}).observe(side);

// ---------- running an experiment. A new run number cancels messages from an old one
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let used=false;function go(p,c,done){busy=true;used=true;const id=++run;sc.run(p,c,()=>{if(id!==run)return;busy=false;done()})}
async function race(){if(busy)return;busy=true;const id=++run;$('race').disabled=true;sc.clear();if(g.countdown){for(const n of['3','2','1']){$('big').textContent=n;play('count');await wait(520);if(id!==run)return}$('big').textContent=''}
 const R=S.race;play('launch');go({...R.p},ctx(),()=>{const first=!R.ran;R.ran++;drawDeck();const res=sc.result?sc.result():g.predict.result(R.p);if(first){const ok=R.guess===g.predict.a;talk={m:ok?'happy':'sad',t:(ok?'You were right! ':'Not quite. ')+res+' '+g.predict.after};play(ok?'win':'miss')}else{talk={m:'open',t:res};play('good')}drawSide();if(talk.m!=='open')mood(talk.m,2.6)})}
const gauss=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(6.2832*Math.random());
let liveOn=false;const measure=p=>{const r=g.calc(p);for(const k in g.results)r[k]=r[k]==null?null:+(r[k]*(1+(P.noise?.012*gauss():0))).toFixed(g.results[k].dp);last={...p,...r};const b=$('rec');if(b)b.disabled=false;say(g.report(last)+' Record it!')};
function measured(p){const no=g.none&&g.none(p);if(no){last=null;const b=$('rec');if(b)b.disabled=true;say(no)}else measure(p)}
function lab(){if(busy)return;const p={...S.lab.p};last=null;$('rec').disabled=true;play('launch');go(p,ctx(),()=>{liveOn=!!g.live;measured(p)})}
function record(){if(!last)return;const p=S.rows[S.rows.length-1],q=I();S.rows.push(last);if(S.rows.length>60)S.rows.shift();gone=null;pg=0;const ch=p?FK().filter(k=>!same(p,last,k)):[];last=null;play('save');const n=spread(fair(q.x),q.x);
 talk={m:'open',t:ch.length>1?`You changed ${ch.length} things at once: ${ch.map(low).join(' and ')}. How will you know which one made the difference?`:p&&!ch.length?'Same settings again. Repeats are a good way to check a measurement.':n>=need()?HELLO.lab():`Saved! Now change the ${low(fkey(q.x))} and try again.`};if(ch.length>1)talk.m='sad';$('rec').disabled=true;drawSide()}
function fire(){const p=S.play,V=g.levels[p.lv],x=parseFloat(String($('ans').value).replace(',','.'));if(busy)return;p.val=$('ans').value;if(!(x>0))return say('Type a number bigger than zero.');if(V.lim&&x>V.lim)return say(V.over||'That’s too big for my lab. Check your calculation.');
 const ok=Math.abs(x-V.ans)<=V.tol,end=()=>{if(ok){p.done=true;p.stars[p.lv]=Math.max(p.stars[p.lv],p.left);play('win');talk={m:'happy',t:(V.yes||'You did it!')+' '+V.work+(p.stars.every(s=>s===3)?`. All ${g.levels.length*3} stars!`:'.')}}else{p.left--;play('miss');if(p.left<=0)p.lost=true;talk={m:'sad',t:p.lost?HELLO.play():'Not quite. '+(V.miss?V.miss(x):`Your answer is too ${x>V.ans?'big':'small'}. ${V.think||''}`)}}draw();mood(talk.m,3)};
 if(!V.key&&!(V.show&&ok))return end();$('fire').disabled=true;play('launch');go(params(),{...ctx(),x,ok},end)}
const lvl=i=>{S.play={...S.play,lv:i,left:3,hint:0,val:'',done:false,lost:false};tab('play')};

// ---------- copy and save
const rowText=()=>[cols().map(k=>info(k).name+(info(k).opts||!info(k).u?'':` (${info(k).u})`)).join('\t'),...S.rows.map(r=>cols().map(k=>cell(r,k)).join('\t'))].join('\n');
const flash=(b,t)=>{const o=b.textContent;b.textContent=t;setTimeout(()=>{if(b.isConnected)b.textContent=o},1800)};
async function copy(b,t){try{await navigator.clipboard.writeText(t);flash(b,'Copied')}catch(e){flash(b,'Copy was blocked')}}
const report=()=>{const c=S.check;return`${g.title}: my report\nName: ${c.name||'(not given)'}\n\nMy data\n${S.rows.length?rowText():'(no results recorded)'}\n\nMy findings\n${g.inv.map((q,i)=>S.lab.ans[i]!=null?`${q.q} ${shapes(q)[S.lab.ans[i]]}.`:null).filter(Boolean).join('\n')||'(none yet)'}\n\nChallenge stars: ${S.play.stars.reduce((a,b)=>a+b,0)} of ${g.levels.length*3}\nCheck questions: ${g.quiz.filter((q,i)=>c.a[i]===q.a).length} of ${g.quiz.length}\n\nMy conclusion\n${c.why||'(not written yet)'}\n`};
const fileSave=async(name,text)=>{if(dl!=='link')return dl.save({filename:name,data:text});const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/csv'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};

// ---------- missions: a story that uses one challenge from each of several games
let mis=null;const mkey='kisb-missions',mdone=()=>load(mkey)||{},onStep=()=>!!mis&&g&&g.id===mis.m.steps[mis.i][0]&&S.tab==='play'&&S.play.lv===mis.m.steps[mis.i][1];
function story(html,btn,act,m='happy'){const e=$('story');e.innerHTML=`<div class="scard">${face(m)}<div>${html}<div class="row"><button class="go" data-story="${act}">${btn}</button>${act==='end'?'':'<button data-story="quit">Leave the mission</button>'}</div></div></div>`;e.hidden=false;e.querySelector('.go').focus()}
function tell(){const[id,lv,text]=mis.m.steps[mis.i],G=GAMES.find(q=>q.id===id);story(`<h2>${mis.m.title}</h2><p>${text}</p><p class="mute">Step ${mis.i+1} of ${mis.m.steps.length}: ${G.title}</p>`,mis.i?'Let’s go':'Start the mission','go','open')}
function mission(id){const m=MISSIONS.find(q=>q.id===id);if(!m)return;const d=mdone()[id];mis={m,i:d&&d.i<m.steps.length?d.i:0};tell()}
const mact={go(){const[id,lv]=mis.m.steps[mis.i];$('story').hidden=true;openGame(id);lvl(lv)},quit(){$('story').hidden=true;mis=null;if(g)drawSide(),drawDeck()},end(){$('story').hidden=true;mis=null;showHub()}};
function mnext(){mis.i++;const d=mdone();d[mis.m.id]={i:mis.i,won:mis.i>=mis.m.steps.length||(d[mis.m.id]||{}).won};store(mkey,d);if(mis.i<mis.m.steps.length)tell();else{play('win');story(`<h2>Mission complete!</h2><p>${mis.m.end}</p>`,'Back to all games','end')}}
// ---------- menu of games
const GROUPS=['Motion and forces','Energy and gases','Waves and light','Electricity and magnetism','Space','Atoms and radiation'];
function showHub(){if(g){run++;busy=false;save();sc.clear();Stage.close()}g=null;hud(null);$('acts').innerHTML='';actKey='';openMenu(false);document.body.classList.add('hubbing');main.hidden=true;hub.hidden=false;$('title').textContent='KISB Science Games';document.title='KISB Science Games';if(location.hash)history.replaceState(null,'',location.pathname+location.search);
 hub.innerHTML=`<div class="hero">${face('happy')}<div><h2>Play with physics</h2><p>Hi, I’m Kisbo! Choose a game. Guess first, then change things, collect your own data and take on my challenges.</p></div></div><h3>Missions with Kisbo</h3><div class="cards">${MISSIONS.map(m=>{const d=mdone()[m.id],n=d?Math.min(d.i,m.steps.length):0;return`<button class="card mcard" data-mission="${m.id}">${m.art}<span><b>${m.title}</b>${m.line}<em>Uses: ${[...new Set(m.steps.map(q=>GAMES.find(G=>G.id===q[0]).title.replace(' lab','')))].join(', ')}</em><small>${d&&d.won?'Complete! Play it again':n?`Step ${n+1} of ${m.steps.length}`:`${m.steps.length} steps`}</small></span></button>`}).join('')}</div>${GROUPS.map(n=>`<h3>${n}</h3><div class="cards">${GAMES.filter(G=>G.group===n).map(G=>{const s=load(key(G.id)),n=s&&s.play?s.play.stars.reduce((a,b)=>a+b,0):0;return`<button class="card" data-game="${G.id}">${G.art}<span><b>${G.title}</b>${G.line}<small>Lessons ${G.lessons}${n?` · ${n} of ${G.levels.length*3} stars`:''}</small></span></button>`}).join('')}</div>`).join('')}`}
function openGame(id,saved){const G=GAMES.find(q=>q.id===id);if(!G)return showHub();if(g){run++;sc.clear();save()}g=G;S=mix(start(G),saved||load(key(id)));while(S.play.stars.length<G.levels.length)S.play.stars.push(0);S.play.stars.length=G.levels.length;if(S.play.lv>=G.levels.length)S.play.lv=0;for(const[F,p]of[[G.factors,S.lab.p],[G.predict.factors,S.race.p]])for(const k in F)if(F[k].opts&&!F[k].opts.some(o=>o[0]===p[k]))p[k]=F[k].def;if(!wide())eqOn=false;else eqOn=!!P.eq;for(const r of S.rows)for(const k in G.factors)if(r[k]===undefined)r[k]=G.factors[k].def;busy=false;document.body.classList.remove('hubbing');hub.hidden=true;main.hidden=false;$('title').textContent=G.title;document.title=G.title+' | KISB Science Games';if(location.hash.slice(1)!==id)history.replaceState(null,'','#'+id);
 sc=Stage.open(G.scene);chrome();tab(S.tab);if(S.tab==='check')goq(S.check.i)}

// ---------- events
// Reset: the first press puts the experiment back to its start, a second press puts the settings back too
function again(){if(S.tab!=='lab'&&S.tab!=='predict')return;const was=used||busy,L=S.tab==='lab';run++;busy=used=liveOn=false;last=null;$('big').textContent='';sc.clear();hud(null);if(!was){if(L)S.lab.p={...defs(g.factors),...I().set};else S.race.p=defs(g.predict.factors)}stageUp();talk={m:'open',t:was?'Back to the start! Press Reset once more to put the settings back too.':'The settings are back to the start.'};draw()}
const setQ=i=>{used=false;liveOn=false;const L=S.lab,q=g.inv[i];L.q=i;L.x=q.x;L.y=q.y;Object.assign(L.p,q.set);last=null;if(!busy)sc.clear();stageUp();fresh();draw()},goq=i=>{S.check.i=i;fresh();if(i<g.quiz.length&&S.check.a[i]!=null)talk={m:'open',t:g.quiz[i].w};drawSide()};
const changed=()=>{if(liveOn&&S.tab==='lab'){measured({...S.lab.p});return}used=false;if(last){last=null;const r=$('rec');if(r)r.disabled=true;say(HELLO.lab())}};
const CLICK={again,race,launch:lab,rec:record,fire,nextq:()=>setQ(S.lab.q+1),undo(){S.rows=gone;gone=null;drawSide()},clear(){gone=S.rows;S.rows=[];fresh();drawSide()},copy:b=>copy(b,rowText()),copyrep:b=>copy(b,report()),
 async csv(b){try{await fileSave(g.id+'-data.csv','\ufeff'+rowText().split('\n').map(l=>l.split('\t').join(',')).join('\r\n'))}catch(e){flash(b,'Not saved')}},
 hint(){const p=S.play;say(g.levels[p.lv].hints[p.hint++]);drawDeck();save()},eq(){eqOn=!eqOn;eqp=0;if(wide()){P.eq=eqOn;savePrefs()}drawSide()},eqx(){eqOn=false;drawSide()},eqn(){eqp++;eqCards()},eqb(){eqp--;eqCards()},retry:()=>lvl(S.play.lv),nextlv:()=>lvl(S.play.lv+1),
 test(){if(busy)return;const V=g.levels[S.play.lv];play('launch');go({...defs(g.factors),...V.set,...V.test.p},{...ctx(),test:true},()=>say(V.test.say))},
 back:()=>goq(S.check.i-1),fwd:()=>goq(S.check.i+1),wipe(b){if(b.dataset.sure){S=start(g);tab('predict')}else{b.dataset.sure=1;b.textContent='Delete everything?'}},
 slow(){P.slow=P.slow<1?1:.25;chrome()},home:()=>Stage.reset(),snd:()=>openMenu($('menu').hidden),reset:()=>Stage.reset(),zin:()=>Stage.zoom(.72),zout:()=>Stage.zoom(1.39)};
const pick=(k,v)=>{const q=S.tab==='predict'?S.race.p:S.lab.p;if(busy){run++;busy=false}q[k]=v;last=null;if(liveOn&&S.tab==='lab'){stageUp();drawDeck();save();changed()}else{used=false;sc.clear();hud(null);stageUp();fresh();draw()}};
const LOUD={race:1,launch:1,rec:1,fire:1,test:1};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!e.target.closest('#menu')&&!(b&&b.id==='snd'))openMenu(false);if(!b)return;const d=b.dataset;
 if(d.style){P.snd.style=d.style;chrome();menu();play('win');Sound.kick();return}
 if(d.o==null&&d.concl==null&&!LOUD[b.id])play('tap');
 if(d.story)mact[d.story]();else if(d.mission)mission(d.mission);else if(d.mnext)mnext();else if(d.act)sc.act(d.act);else if(d.home){mis=null;showHub()}else if(d.game)openGame(d.game)
 else if(d.mode){Stage.setMode(d.mode);document.querySelectorAll('[data-mode]').forEach(x=>x.setAttribute('aria-pressed',x===b))}
 else if(d.tab)tab(d.tab);else if(d.guess){S.race.guess=+d.guess;fresh();draw()}
 else if(d.pick)pick(...d.pick.split(':'))
 else if(d.concl){const q=I(),ok=+d.concl===q.a;S.lab.ans[S.lab.q]=+d.concl;play(ok?'win':'miss');talk={m:ok?'happy':'sad',t:ok?'Yes! '+q.why:'Not quite. Look at the graph again: which way do the points go?'};drawSide();mood(talk.m,2.6)}
 else if(d.pane){S.lab.pane=d.pane;if(d.pane.length>1)S.lab.view=d.pane;drawSide()}
 else if(d.pg){pg+=+d.pg;table()}else if(d.del){gone=S.rows.slice();S.rows.splice(+d.del,1);drawSide()}else if(d.lv)lvl(+d.lv)
 else if(d.step){const s=Math.abs(+d.step),n=Math.max(0,(+$('ans').value||0)+ +d.step);$('ans').value=n.toFixed(s<.1?2:s<1?1:0);typed()}
 else if(d.o){const c=S.check,q=g.quiz[c.i],ok=+d.o===q.a;c.a[c.i]=+d.o;play(ok?'good':'miss');talk={m:ok?'happy':'sad',t:(ok?'Yes! ':'Not quite. ')+q.w};drawSide();mood(talk.m,2)}
 else if(CLICK[b.id])CLICK[b.id](b)});
const cur=()=>S.tab==='predict'?['race',g.predict.factors,S.race.p]:['lab',g.factors,S.lab.p];
Stage.canGrab=n=>{if(n==='free')return!!g;if(!g||busy||S.tab==='check'||S.tab==='predict'&&!S.race.ran)return false;if(!n)return true;if(S.tab==='play'){const V=g.levels[S.play.lv];return!S.play.done&&!S.play.lost&&n===V.key}return n==='press'||!!cur()[1][n]};
Stage.onpress=()=>{const b=$(S.tab==='predict'?'race':'launch');if(b&&!b.disabled)b.click()};
Stage.ondrag=(n,o)=>{if(!o||n==='free')return;if(S.tab==='play'){const V=g.levels[S.play.lv],v=Math.max(0,Math.min(V.lim||1e9,o[n]));if(!isFinite(v))return;$('ans').value=v.toFixed(V.st>=1?0:1);typed();return}
 const[set,F,p]=cur();let redraw=false,ch=false;for(const k in o){const f=F[k];if(!f)continue;if(f.opts){if(p[k]!==o[k]){p[k]=o[k];redraw=ch=true}continue}const v=+(Math.round(Math.max(f.min,Math.min(f.max,o[k]))/f.st)*f.st).toFixed(2);if(v===p[k]||isNaN(v))continue;p[k]=v;ch=true;const e=$(set+'-'+k);if(e){e.value=v;$(set+'-'+k+'-o').textContent=`${v.toFixed(dpOf(f))} ${f.us||f.u}`}}
 if(redraw)drawDeck();if(ch){stageUp();changed();save()}};
function typed(){S.play.val=$('ans').value;stageUp();save()}
document.addEventListener('input',e=>{const t=e.target,i=t.id,v=t.value,d=t.dataset;
 if(d.set){const F=(d.set==='race'?g.predict.factors:g.factors)[d.k];S[d.set].p[d.k]=+v;$(i+'-o').textContent=`${(+v).toFixed(dpOf(F))} ${F.us||F.u}`;showControls();stageUp();changed();save()}
 else if(i==='ans')typed();else if(i==='why'||i==='name'){S.check[i]=v;save()}else if(i==='vol'){P.snd.vol=+v;Sound.set(P.snd);savePrefs()}});
document.addEventListener('change',e=>{const i=e.target.id,v=e.target.value,c=e.target.checked;if(e.target.dataset.choose){const k=e.target.dataset.choose;play('tap');pick(k,v);document.querySelector(`[data-choose=${k}]`)?.focus()}else if(i==='inv')setQ(+v);else if(i==='gx'||i==='gy'){S.lab[i[1]]=v;graph();save()}else if(i==='fit'){S.lab.fit=c;graph();save()}else if(i==='labels'){P.labels=c;chrome()}else if(i==='noise'){P.noise=c;savePrefs()}else if(i==='music'){P.snd.music=c;chrome();Sound.kick()}else if(i==='vol')play('good')});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='ans')fire();if(e.key==='Escape')openMenu(false);if((e.key==='r'||e.key==='R')&&g&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&$('again')&&!e.target.closest('textarea,select,input:not([type=range])')){play('tap');again()}});
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(h&&(!g||g.id!==h))openGame(h);else if(!h&&g)showHub()});

// ---------- live read-out over the scene
let cells=[];function hud(D){const H=$('hud');if(!D){if(cells.length){H.innerHTML='';cells=[]}return}if(cells.length!==D.length||D.some((d,i)=>cells[i].t!==d[0])){H.innerHTML=D.map(d=>`<div>${d[0]}<b></b></div>`).join('');cells=[...H.querySelectorAll('b')];cells.forEach((c,i)=>c.t=D[i][0])}D.forEach((d,i)=>{if(cells[i].textContent!==d[1])cells[i].textContent=d[1]})}
let actKey='';Stage.onframe=()=>{if(!g||!sc)return;hud(sc.hud());const a=sc.actions?sc.actions()||[]:[],k=a.map(x=>x[0]).join();if(k!==actKey){actKey=k;$('acts').innerHTML=a.map(x=>`<button data-act="${x[0]}">${x[1]}</button>`).join('')}};Stage.play=play;Stage.tone=f=>Sound.tone(f);Stage.say=say;
function boot(d){P=mix(P,load('kisb-games-prefs'));P.slow=P.slow<1?.25:1;const h=location.hash.slice(1),id=h||(d&&d.id);id?openGame(id,d&&d.id===id?d.S:null):showHub();window.claude?.hot?.snapshot?.(()=>g?{id:g.id,S}:{});
 if(window.claude?.use)window.claude.use('downloads').then(x=>{dl=x;if(dl&&g&&S.tab==='lab')pane()}).catch(()=>{});else dl='link'}
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data);
}
