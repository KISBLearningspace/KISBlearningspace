// Radioactive decay: N = N0 * 2^(-t/T).
{
const left=p=>p.N*Math.pow(2,-p.t/p.T),act=p=>Math.LN2/p.T*left(p);
GAMES.push({id:'decay',group:'Atoms and radiation',title:'Half-life lab',line:'Watch 800 atoms decay, and read their clock.',lessons:'94, 107, 109 and 111',runName:'Start',
art:'<svg viewBox="0 0 320 160" aria-hidden="true"><path fill="#10262e" d="M0 0h320v160H0z"/>'+Array.from({length:60},(_,i)=>{const x=34+(i%12)*23,y=34+Math.floor(i/12)*23,on=(i*37%60)<(i%12<4?52:i%12<8?28:12);return`<circle cx="${x}" cy="${y}" r="8" fill="${on?'#7ff0a0':'#3d5560'}"/>`}).join('')+'</svg>',
factors:{t:{name:'Wait',short:'Time',u:'s',min:0,max:20,st:1,def:5},T:{name:'Half-life',u:'s',min:1,max:10,st:1,def:5},N:{name:'Start atoms',short:'Start',u:'',min:100,max:800,st:100,def:800},c:{name:'Temperature',short:'Temp.',u:'°C',min:0,max:500,st:50,def:0}},
results:{n:{name:'Atoms left',short:'Left',u:'',dp:0},A:{name:'Activity',u:'Bq',dp:1}},derived:{},
calc:p=>({n:left(p),A:act(p)}),report:r=>`After ${r.t} s, <b>${r.n.toFixed(0)} atoms</b> are left. The activity is <b>${r.A.toFixed(1)} Bq</b>.`,
predict:{q:'800 atoms have a half-life of 4 s. How many are left after 8 s?',say:'Here are 800 radioactive atoms with a half-life of 4 seconds. I’ll wait for 8 seconds. How many will be left?',opts:['0, because 4 + 4 = 8','200','400'],a:1,button:'Start the clock',after:'Now change the time and the half-life. Can you ever reach exactly zero?',
 factors:{t:{name:'Wait',u:'s',min:0,max:20,st:1,def:8},T:{name:'Half-life',u:'s',min:1,max:10,st:1,def:4}},
 result:p=>`About ${left({N:800,...p}).toFixed(0)} atoms are left.${p.t===8&&p.T===4?' 800, then 400, then 200. It halves each time!':''}`},
inv:[{q:'How does waiting change the number of atoms left?',x:'t',y:'n',a:3,set:{T:5,N:800},why:'It drops fast at first, then more slowly. Each half-life takes away half of what is left.'},
 {q:'Does heating change the decay?',x:'c',y:'n',a:0,set:{t:5,T:5,N:800},why:'Decay happens deep inside the nucleus. Heat can’t reach it, and neither can pressure or chemicals.'},
 {q:'How does the half-life change the atoms left?',x:'T',y:'n',a:2,set:{t:8,N:800},why:'With a long half-life, atoms decay slowly, so more of them are left.'},
 {q:'How does the number of atoms change the activity?',x:'N',y:'A',a:1,set:{t:0,T:5},why:'Twice as many atoms give twice as many decays each second.'},
 {q:'How does waiting change the activity?',x:'t',y:'A',a:3,set:{T:5,N:800},why:'Fewer atoms are left, so there are fewer decays each second.'}],
levels:[
 {set:{N:800,T:5,t:15},show:1,name:'Atoms left',u:'atoms',st:10,ans:100,tol:3,facts:['800 atoms','Half-life 5 s','After 15 s'],say:'How many atoms will be left after 15 s?',hints:['How many half-lives fit in 15 s?','800, 400, 200…'],work:'3 half-lives: 800 → 400 → 200 → 100'},
 {set:{N:640,T:4},key:'t',name:'Wait',u:'s',ans:12,tol:.4,lim:60,def:2,facts:['640 atoms','Half-life 4 s','80 left','t = ?'],say:'I want to stop when 80 atoms are left. How long should I wait?',hints:['640 → 320 → 160 → 80.'],work:'That’s 3 half-lives, so t = 3 × 4 = 12 s'},
 {set:{N:600,T:5,t:10},hide:1,name:'Half-life',u:'s',ans:5,tol:.2,facts:['600 atoms','Wait 10 s','Half-life = ?'],test:{name:'Test: 10 s',p:{},say:'After 10 s, <b>150 atoms</b> are left. So what is the half-life?'},say:'What is this mystery element? Wait for 10 s, count, and find its half-life.',hints:['600 → 300 → 150. How many half-lives is that?'],work:'2 half-lives in 10 s, so T½ = 5 s'},
 {set:{T:3},name:'Decay constant',u:'1/s',st:.01,ans:.231,tol:.006,facts:['Half-life 3 s','λ = ?'],say:'What is the decay constant? It’s the chance that one atom decays in one second.',hints:['λ = 0.693 ÷ T½.'],work:'λ = 0.693 ÷ 3 = 0.23 per second'},
 {set:{N:500,T:5,t:0},name:'Activity',u:'Bq',st:1,ans:69.3,tol:1.5,facts:['500 atoms','Half-life 5 s','A = ?'],say:'How many atoms decay each second, just at the start?',think:'Find λ first.',hints:['λ = 0.693 ÷ 5 = 0.139 per second.','A = λ N.'],work:'A = 0.139 × 500 = 69 Bq'},
 {set:{N:800,T:4,t:6},show:1,name:'Atoms left',u:'atoms',st:10,ans:283,tol:7,facts:['800 atoms','Half-life 4 s','After 6 s'],say:'Not a whole number of half-lives this time! How many are left after 6 s?',think:'6 s is 1.5 half-lives.',hints:['N = 800 × (½)^1.5.'],work:'N = 800 × (½)^1.5 = 283 atoms'},
 {set:{T:5},name:'Age of the bone',u:'years',st:10,ans:11460,tol:150,facts:['Carbon-14','Half-life 5730 years','25% left'],yes:'You dated a mammoth!',say:'A mammoth bone has only 25% of its carbon-14 left. How old is it?',hints:['100% → 50% → 25%.'],work:'2 half-lives: 2 × 5730 = 11 460 years'},
 {set:{T:5},name:'Mass number',u:'',st:1,ans:234,tol:.4,facts:['Uranium-238','Alpha decay','New mass number = ?'],say:'Uranium-238 sends out an alpha particle, which is 2 protons and 2 neutrons. What is the new mass number?',hints:['An alpha particle takes away 4.'],work:'238 − 4 = 234, and the atom becomes thorium-234'}],
quiz:[{q:'After one half-life, what has happened?',o:['All atoms are half gone','Half of the atoms have decayed','The atoms are half as heavy'],a:1,w:'Each atom either decays or it doesn’t. About half of them have.'},
 {q:'Can you tell which atom will decay next?',o:['Yes, the oldest one','Yes, the biggest one','No, it’s random'],a:2,w:'Decay is random. We can only predict what a large group will do.'},
 {q:'Which radiation does paper stop?',o:['Alpha','Beta','Gamma'],a:0,w:'Alpha particles are big and slow, so a sheet of paper or your skin stops them.'},
 {q:'A sample has an activity of 80 Bq. After 2 half-lives it is…',o:['40 Bq','20 Bq','0 Bq'],a:1,w:'80 → 40 → 20.'}],
conclude:'What does half-life mean? Write it in your own words.',
scene(G){const{T,mesh,mat,B,Y,S}=G,R=G.root,NM=800,nx=10,ny=10,nz=8,sp=.46,X=3.9,y0=1.35;G.world('lab','plain');G.kisbo.place(R,-1.9,0,.8,1.2);
 mesh(B(6.4,1,5),'#0f2d49',X,.5,0,R);mesh(B(6.6,.12,5.2),'#e2474f',X,1.02,0,R);const eg=new T.LineSegments(new T.EdgesGeometry(B(nx*sp+.5,ny*sp+.5,nz*sp+.5)),new T.LineBasicMaterial({color:G.C('#0f2d49'),transparent:true,opacity:.5}));eg.position.set(X,y0+ny*sp/2,0);R.add(eg);
 const im=new T.InstancedMesh(new T.SphereGeometry(.17,16,12),mat('#ffffff',{roughness:.35}),NM);im.frustumCulled=false;im.castShadow=true;R.add(im);const m4=new T.Matrix4(),pos=[],cOn=G.C('#1fc46a'),cOff=G.C('#a9b6bf'),cHot=G.C('#ffe14d');for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)pos.push([X+(i-(nx-1)/2)*sp,y0+.25+j*sp,(k-(nz-1)/2)*sp]);for(let i=0;i<NM;i++)im.setColorAt(i,cOn);
 const fly=[];for(let i=0;i<40;i++){const o=mesh(G.GD,new T.MeshBasicMaterial({color:G.C(i%2?'#e0203f':'#2f7fd0'),transparent:true}),0,0,0,R,false);o.visible=false;o.scale.setScalar(.09);fly.push({o,v:new T.Vector3(),a:1})}let fi=0;
 const hot=mesh(B(5.6,.1,4.4),mat('#35546e',{emissive:'#ff3b1f',emissiveIntensity:0}),X,1.12,0,R);let order=[],cur={N:800,T:5,t:5,c:0},alive=800,flash=new Map(),q=null,first=true,lev=null,ck=0;
 const shuffle=()=>{order=Array.from({length:NM},(_,i)=>i);for(let i=NM-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}};shuffle();
 function paint(){for(let i=0;i<NM;i++){const k=order[i],p=pos[k],vis=i<cur.N;if(vis)m4.makeTranslation(p[0],p[1],p[2]);else m4.makeScale(0,0,0);im.setMatrixAt(k,m4);im.setColorAt(k,i<alive?cOn:cOff)}im.instanceMatrix.needsUpdate=true;im.instanceColor.needsUpdate=true}
 function set(p,c){lev=c.level;cur={N:800,T:5,t:5,c:0,...p};q=null;alive=Math.round(cur.N);flash.clear();paint();hot.material.emissiveIntensity=cur.c/500*1.6;G.frame({x0:-3.1,x1:7.6,y0:-.2,y1:7,left:-2.9,front:1.3,yaw:-.3,pitch:.2},first);first=false}
 return{set,clear(){q=null},
 run(p,c,done){shuffle();set(p,c);q={t:0,done,rate:Math.max(.6,cur.t/7)};G.kisbo.push=1},
 tick(dt,sdt){if(q&&!q.fin){q.t=Math.min(cur.t,q.t+sdt*q.rate);const n=Math.round(cur.N*Math.pow(2,-q.t/cur.T));while(alive>n){alive--;const k=order[alive],p=pos[k];im.setColorAt(k,cHot);flash.set(k,.35);const f=fly[fi++%fly.length];f.o.position.set(...p);f.o.visible=true;f.a=0;f.v.set(Math.random()*2-1,Math.random()*2-1,Math.random()*2-1).normalize().multiplyScalar(5);ck+=1}if(ck>=1){ck=0;q.last=(q.last||0);if(G.kisbo&&performance.now()-q.last>90){q.last=performance.now();G.play('tap')}}if(q.t>=cur.t){q.fin=true;q.done()}}
  if(flash.size){for(const[k,a]of flash){const b=a-dt;if(b<=0){flash.delete(k);im.setColorAt(k,cOff)}else flash.set(k,b)}im.instanceColor.needsUpdate=true}for(const f of fly)if(f.o.visible){f.a+=dt*1.4;f.o.position.addScaledVector(f.v,dt);f.o.material.opacity=Math.max(0,1-f.a);if(f.a>=1)f.o.visible=false}},
 hud(){if(!q)return null;return[['Time',q.t.toFixed(1)+' s'],['Atoms left',alive+''],...(lev&&lev.hide?[]:[['Half-lives',(q.t/cur.T).toFixed(1)]])]},
 labels(tag){if(!G.showLabels)return;tag('k','vx','green: not decayed yet',X,y0+ny*sp+.75,1.6,.5,1);if(cur.c>0)tag('c','vy',cur.c+' °C',X,.6,2.6);if(q&&q.t>0)tag('g','','grey: decayed',X+2.6,.55,2.6,.5,.5)}}}
});
}
