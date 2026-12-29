// The shared 3D stage: renderer, worlds, Kisbo, arrows, labels and the camera. Each game builds its own objects on it.
const Stage=(()=>{
const api={K:1};
const T=THREE,PI=Math.PI,box=document.getElementById('view'),tagBox=document.getElementById('tags');let rn;
try{rn=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})}catch(e){document.getElementById('wait').textContent='This device cannot show 3D. Try another browser or a newer device.';throw e}
let ratio=Math.min(devicePixelRatio||1,2);rn.setPixelRatio(ratio);rn.shadowMap.enabled=true;rn.shadowMap.type=T.PCFSoftShadowMap;rn.outputEncoding=T.sRGBEncoding;
const el=rn.domElement;box.prepend(el);el.tabIndex=0;el.setAttribute('role','img');el.setAttribute('aria-label','3D view. Drag or use the arrow keys to turn it, plus and minus to zoom.');
const sc=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.3,500),C=h=>new T.Color(h).convertSRGBToLinear();
const mat=(c,o={})=>new T.MeshStandardMaterial({roughness:.7,...o,color:C(c),...(o.emissive?{emissive:C(o.emissive)}:{})});
const mesh=(g,m,x=0,y=0,z=0,p=sc,sh=true)=>{const o=new T.Mesh(g,typeof m==='object'?m:mat(m));o.position.set(x,y,z);o.castShadow=sh;o.receiveShadow=true;p.add(o);return o};
const B=(w,h,d)=>new T.BoxGeometry(w,h,d),Y=(a,b,h,s=28)=>new T.CylinderGeometry(a,b,h,s),S=(r,s=28)=>new T.SphereGeometry(r,s,Math.ceil(s*.7));
const hemi=new T.HemisphereLight(0xffffff,0x88997a,.62),sun=new T.DirectionalLight(0xffffff,.92);sc.add(hemi,sun,sun.target);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0005;sun.shadow.normalBias=.04;sun.shadow.radius=3;
function wipe(g){while(g.children.length){const o=g.children[0];wipe(o);g.remove(o);if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()}}
// Join many still shapes into two meshes (with and without shadow), so each frame has little to draw
function bake(g){g.updateMatrixWorld(true);const inv=new T.Matrix4().copy(g.matrixWorld).invert(),set=[[],[]];g.traverse(o=>{if(o.isMesh)set[o.castShadow?1:0].push(o)});const out=set.map((L,k)=>{let n=0;const G=L.map(o=>{const q=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();if(o.material.flatShading)q.computeVertexNormals();q.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));n+=q.attributes.position.count;return q});
 if(!n)return null;const P=new Float32Array(n*3),N=new Float32Array(n*3),K=new Float32Array(n*3);let i=0;G.forEach((q,j)=>{const m=q.attributes.position.count,c=L[j].material.color;P.set(q.attributes.position.array,i*3);N.set(q.attributes.normal.array,i*3);for(let e=i;e<i+m;e++){K[e*3]=c.r;K[e*3+1]=c.g;K[e*3+2]=c.b}i+=m;q.dispose()});
 const b=new T.BufferGeometry();b.setAttribute('position',new T.BufferAttribute(P,3));b.setAttribute('normal',new T.BufferAttribute(N,3));b.setAttribute('color',new T.BufferAttribute(K,3));const o=new T.Mesh(b,new T.MeshStandardMaterial({roughness:.8,vertexColors:true}));o.castShadow=!!k;o.receiveShadow=true;return o});wipe(g);out.forEach(o=>o&&g.add(o))}

// ---------- worlds
const LOOK={
 earth:{sky:['#4fb0ec','#dff3fd'],ground:'#86c26a',track:'#f3e3bd',hill:'#6fb95a',mark:'#7b5a34',dust:'#e8d6a4',text:'#0f2d49'},
 moon:{sky:['#03070f','#1a2438'],ground:'#a9adb5',track:'#d3d6db',hill:'#8c919b',mark:'#3b4250',dust:'#f0f1f4',stars:1,text:'#0f2d49'},
 mars:{sky:['#c4693e','#f7cfa0'],ground:'#c9683c',track:'#eab184',hill:'#a94f2a',mark:'#6b2c14',dust:'#f0b78a',text:'#ffffff'},
 jupiter:{sky:['#8d5a3c','#f3d9b4'],ground:'#e2b88c',track:'#fff0d8',hill:'#c98f63',mark:'#6b4226',dust:'#fff0d8',text:'#3d2412'},
 space:{sky:['#050914','#0d1730'],ground:'#5b6b8f',text:'#ffffff',dust:'#ffffff'},
 lab:{sky:['#dce8ee','#f4f8fa'],ground:'#d9c9ab',text:'#0f2d49',dust:'#ffffff'},
 x:{sky:['#2b1e6b','#e08bd0'],ground:'#5a4bb0',track:'#cfc4ff',hill:'#43348f',mark:'#2b1e6b',dust:'#e3daff',stars:1,text:'#ffffff'}};
const stars=(()=>{const n=1100,p=new Float32Array(n*3);for(let i=0;i<n;i++){const a=Math.random()*6.283,u=Math.random()*2-1,s=Math.sqrt(1-u*u);p.set([190*s*Math.cos(a),190*u,190*s*Math.sin(a)],i*3)}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));const o=new T.Points(g,new T.PointsMaterial({color:0xffffff,size:2.2,sizeAttenuation:false,fog:false}));sc.add(o);return o})();
// a bright science room: floor, back wall, board, shelf and window
function room(plain){const wall=new T.Group(),f=new T.Group();mesh(B(90,.1,50),'#d8c5a2',0,-.05,0,f,false);for(let i=-14;i<=14;i++)mesh(B(.05,.012,50),'#c7b08a',i*3,.004,0,f,false);
 mesh(B(90,22,.4),'#e6eff3',0,11,-7,wall,false);mesh(B(90,.5,.5),'#0f2d49',0,.25,-6.8,wall,false);
 if(!plain){mesh(B(9,4.4,.2),'#c98a3c',9,6,-6.7,wall);mesh(B(8.5,3.9,.1),'#17405f',9,6,-6.56,wall,false);
 for(const[x,y,w,a]of[[6.3,7.1,2.6,0],[6.9,6.3,1.6,0],[11,5,2.2,.5],[11.6,5.3,2,-.4],[10.2,6.9,1.1,0]]){const o=mesh(B(w,.07,.02),'#ffffff',x,y,-6.49,wall,false);o.rotation.z=a}
 mesh(new T.TorusGeometry(.8,.035,8,40),'#ffefaa',11.4,6.8,-6.49,wall,false)}
 mesh(B(5,3.8,.2),'#ffffff',-6,6.6,-6.7,wall);mesh(B(4.5,3.3,.1),'#9fd8f5',-6,6.6,-6.56,wall,false);mesh(B(.12,3.3,.12),'#ffffff',-6,6.6,-6.5,wall,false);mesh(B(4.5,.12,.12),'#ffffff',-6,6.6,-6.5,wall,false);
 if(!plain)for(const y of[4.2,6.4]){mesh(B(6,.16,1),'#c98a3c',1,y,-6.2,wall);seed(y*10|0);for(let i=0,x=-1.7;i<11;i++){const h=.8+rnd()*.5,k=.22+rnd()*.2;mesh(B(k,h,.7),['#e2474f','#007a5e','#f6b53c','#0f2d49','#5aa9d6'][i%5],x+k/2,y+.08+h/2,-6.2,wall);x+=k+.04}mesh(S(.32,20),'#7fd1c4',3.2,y+.4,-6.2,wall)}
 bake(f);bake(wall);land.add(f,wall);sides=[wall,new T.Group()]}
const land=new T.Group(),sky=new T.Group();sc.add(land,sky);let look,world='',rnd,sides=null;const clouds=[],seed=s=>rnd=()=>(s=(s*16807)%2147483647)/2147483647;
function setWorld(w,track=false){
 if(w+track===world)return;world=w+track;look=LOOK[w];stars.visible=w==='space';hemi.color.set(0xffffff);wipe(land);wipe(sky);clouds.length=0;seed(77);tagBox.style.setProperty('--mark',look.text);
 const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,300);g.addColorStop(0,look.sky[0]);g.addColorStop(1,look.sky[1]);x.fillStyle=g;x.fillRect(0,0,1024,512);
 if(w==='jupiter')for(let i=0;i<16;i++){x.globalAlpha=.22;x.fillStyle=i%2?'#a8653f':'#fff3df';x.fillRect(0,i*24+rnd()*8,1024,9+rnd()*12)}
 if(look.stars){x.fillStyle='#fff';for(let i=0;i<260;i++){x.globalAlpha=.3+rnd()*.7;x.beginPath();x.arc(rnd()*1024,rnd()*300,rnd()*1.1+.3,0,7);x.fill()}}
 if(sc.background)sc.background.dispose();sc.background=new T.CanvasTexture(c);sc.background.encoding=T.sRGBEncoding;sc.fog=w==='space'?null:new T.Fog(C(look.sky[1]),70,230);
 hemi.intensity=w==='moon'?.42:w==='space'?.5:.62;hemi.groundColor=C(look.ground);
 sides=null;if(w==='space')return;if(w==='lab')return room(track==='plain');
 mesh(new T.CircleGeometry(260,64),look.ground,0,-.03,0,land,false).rotation.x=-PI/2;if(track){mesh(B(106,.06,5),look.track,50,-.03,0,land,false);
 for(let i=0;i<=100;i++){const big=i%5===0;mesh(B(big?.09:.045,.012,big?5:2.6),look.mark,i,.006,big?0:1.2,land,false)}}
 const hills=new T.Group(),scen=new T.Group();
 for(let i=0;i<9;i++){const h=mesh(S(1,40),look.hill,-60+i*18+rnd()*6,-4,-70-rnd()*30,hills,false);h.scale.set(16+rnd()*10,w==='jupiter'?7:10+rnd()*9,10)}
 if(w==='earth'){for(let i=0;i<22;i++){const X=-16+i*3.4+rnd()*2,Z=-9-rnd()*22,k=.8+rnd()*.9,t=new T.Group();mesh(Y(.18,.24,1.6,12),'#7b4a2a',0,.8,0,t);if(rnd()>.45){mesh(S(1.1,26),'#3f9d55',0,2.4,0,t);mesh(S(.8,24),'#58b56a',.5,3.2,.2,t)}else[0,1,2].forEach(j=>mesh(new T.ConeGeometry(1.25-j*.32,1.5,24),j%2?'#3a8f62':'#2f7d56',0,1.9+j*.85,0,t));t.position.set(X,0,Z);t.scale.setScalar(k);scen.add(t)}
  for(let i=0;i<34;i++){const f=mesh(S(.09,8),['#ffffff','#f6b53c','#ff8fb0'][i%3],-8+rnd()*50,.12,rnd()>.5?-3.2-rnd()*3:3.2+rnd()*3,land,false);f.scale.y=.7}
  for(let i=0;i<7;i++){const cl=new T.Group();[[0,0,1.6],[1.6,-.2,1.2],[-1.6,-.3,1.1],[.6,.7,1.1]].forEach(([a,b,r])=>mesh(S(r,24),mat('#ffffff',{emissive:'#ffffff',emissiveIntensity:.35}),a,b,0,cl,false));cl.position.set(-30+i*14,13+rnd()*8,-38-rnd()*14);sky.add(cl);clouds.push(cl)}}
 else{for(let i=0;i<30;i++){const r=.3+rnd()*1.1,X=w==='x',o=mesh(X?new T.ConeGeometry(r*.5,r*3.2,6):new T.DodecahedronGeometry(r),mat(X?(rnd()>.5?'#7ff0e0':'#ff8fd6'):look.hill,{flatShading:true}),-14+rnd()*62,X?r*1.3:r*.4,-6-rnd()*26,scen);o.rotation.set(X?(rnd()-.5)*.5:rnd()*3,rnd()*3,X?(rnd()-.5)*.5:0)}
  if(w==='moon'){for(let i=0;i<14;i++)mesh(new T.TorusGeometry(1+rnd()*2.4,.22,12,48),'#969ba5',-18+rnd()*66,0,-6-rnd()*28,scen).rotation.x=PI/2;const e=mesh(S(7,48),mat('#2f7fd0',{emissive:'#1b4f8f',emissiveIntensity:.5,fog:false}),30,30,-115,sky,false);for(let i=0;i<7;i++){const q=mesh(S(2.2+rnd()*1.6,20),mat('#4caf6a',{emissive:'#1f5a33',fog:false}),0,0,0,e,false),a=rnd()*6.3,b=rnd()*2-1;q.position.set(Math.cos(a)*5.4,b*4.4,3.6);q.scale.z=.35}}}
 bake(land);const twin=g=>{bake(g);const t=g.clone();t.rotation.y=PI;t.position.x=44;land.add(g,t);return[g,t]};twin(hills);sides=twin(scen)}

// ---------- Kisbo, the KISB robot
const kis=new T.Group();const KR='#e2474f',WH=mat('#fbfcfd',{roughness:.32}),RD=mat(KR,{roughness:.4}),NV=mat('#0f2d49',{roughness:.18});
const body=new T.Group();kis.add(body);
for(const z of[-.2,.2]){const f=mesh(S(.17),RD,.06,.1,z,kis);f.scale.set(1.35,.62,1)}
const tm=mesh(S(.42,36),WH,0,.55,0,body);tm.scale.set(.95,1.02,1);const waist=mesh(new T.TorusGeometry(.385,.045,14,48),RD,0,.4,0,body);waist.rotation.x=PI/2;
{const bk=new T.Group();bk.position.set(.4,.64,0);bk.rotation.z=.1;body.add(bk); // chest pocket with the KISB Learning Space logo
 const pk=(w,h,q)=>{const s=new T.Shape(),a=w/2,b=h/2;s.moveTo(-a,b);s.lineTo(a,b);s.lineTo(a,-b+q);s.quadraticCurveTo(a,-b,a-q,-b);s.lineTo(-a+q,-b);s.quadraticCurveTo(-a,-b,-a,-b+q);s.closePath();return s};
 const back=mesh(new T.ExtrudeGeometry(pk(.47,.45,.13),{depth:.09,bevelEnabled:false,curveSegments:16}),RD,-.075,0,0,bk);back.rotation.y=PI/2;const front=mesh(new T.ShapeGeometry(pk(.42,.4,.11),16),mat('#ffffff',{roughness:.5}),.019,0,0,bk,false);front.rotation.y=PI/2;
 const im=new Image();im.onload=()=>{const k=.35/Math.max(im.width,im.height),c=document.createElement('canvas'),q=512/Math.max(im.width,im.height);c.width=im.width*q;c.height=im.height*q;c.getContext('2d').drawImage(im,0,0,c.width,c.height);const x=new T.CanvasTexture(c);x.encoding=T.sRGBEncoding;x.anisotropy=rn.capabilities.getMaxAnisotropy();x.minFilter=T.LinearMipmapLinearFilter;const l=mesh(new T.PlaneGeometry(im.width*k,im.height*k),new T.MeshBasicMaterial({map:x,transparent:true}),.023,0,0,bk,false);l.rotation.y=PI/2;l.receiveShadow=false};im.src='logo.png'}
const arms=[-1,1].map(s=>{const a=new T.Group();a.position.set(0,.78,s*.36);body.add(a);const u=mesh(Y(.075,.07,.36,18),WH,0,-.17,s*.05,a);u.rotation.x=-s*.28;mesh(S(.115,22),RD,0,-.37,s*.1,a);a.userData.s=s;return a});
const head=new T.Group();head.position.y=1.28;kis.add(head);const hd=mesh(S(.5,40),WH,0,0,0,head);hd.scale.set(.92,.82,1.08);const vis=mesh(S(.45,40),NV,.095,-.01,0,head);vis.scale.set(.9,.7,1.05);
for(const s of[-1,1]){const e=mesh(Y(.15,.17,.12,30),RD,0,0,s*.53,head);e.rotation.x=PI/2}
const glow=mat('#7ff0d0',{emissive:'#7ff0d0',emissiveIntensity:.9}),face={};
face.open=new T.Group();face.happy=new T.Group();face.sad=new T.Group();for(const k in face){face[k].position.x=.462;head.add(face[k])}
for(const s of[-1,1]){const o=mesh(S(.07,18),glow,0,.05,s*.17,face.open,false);o.scale.set(.5,1.25,.9);const a=mesh(new T.TorusGeometry(.075,.022,10,20,PI),glow,0,.02,s*.17,face.happy,false);a.rotation.y=PI/2;a.position.x=-.005;const d=mesh(S(.06,18),glow,0,.03,s*.17,face.sad,false);d.scale.set(.5,.8,.9)}
const lip=(p,w,flip,y)=>{const m=mesh(new T.TorusGeometry(w,.017,10,24,PI*.7),glow,.036,y,0,p,false);m.rotation.set(flip?PI*.15:PI*1.15,PI/2,0,'YXZ');return m};
lip(face.open,.07,0,-.08);lip(face.happy,.11,0,-.06);lip(face.sad,.06,1,-.13);
const pen=new T.Group();pen.position.set(0,.36,0);pen.rotation.x=.22;head.add(pen);mesh(Y(.1,.1,.09,20),mat('#f6b53c'),0,.03,0,pen);mesh(Y(.085,.085,.36,6),RD,0,.24,0,pen);mesh(new T.ConeGeometry(.085,.17,6),mat('#f3d9a6'),0,.505,0,pen);mesh(new T.ConeGeometry(.034,.07,10),NV,0,.565,0,pen);
let mood='open',moodT=0;function setMood(m,s=3){mood=m;moodT=s;for(const k in face)face[k].visible=k===m}setMood('open',0);
const UP=new T.Vector3(0,1,0),kh=new T.Vector3(),turn={y:-.9,p:0,b:-.75};let clock=0;
// look: a point to watch. push: arms forward. base: which way the body faces. ride: keep still on a moving seat
const kisbo={g:kis,look:null,push:0,base:-.85,ride:false,wave:true,mood:setMood,place(parent,x,y,z,s=1,base=-.85){parent.add(kis);kis.position.set(x,y,z);kis.scale.setScalar(s);kis.rotation.set(0,base,0);turn.b=base;Object.assign(kisbo,{base,look:null,push:0,ride:false,wave:true,y0:y})}};
function animKisbo(dt){if(moodT>0&&(moodT-=dt)<=0)setMood('open',0);const t=clock,fly=!!kisbo.look,happy=mood==='happy',sad=mood==='sad',e=1-Math.exp(-dt*7);
 let y=kisbo.base-.3+Math.sin(t*.6)*.16,p=Math.sin(t*.9)*.04;if(fly&&!kisbo.ride){head.getWorldPosition(kh);const o=kisbo.look,dx=o.x-kh.x,dy=o.y-kh.y;p=Math.max(-.6,Math.min(.6,Math.atan2(dy,Math.max(Math.abs(dx),.6))*.8));y=dx>0?-.12:-Math.PI+.4}
 turn.b+=((fly&&!kisbo.ride?-.25:kisbo.base)-turn.b)*e;turn.y+=(Math.max(-1.3,y-turn.b)-turn.y)*e;turn.p+=((sad?-.3:p)-turn.p)*e;kis.rotation.y=turn.b;head.rotation.set(0,turn.y,turn.p+(happy?Math.sin(t*12)*.06:0));
 const hop=happy&&!kisbo.ride?Math.abs(Math.sin(t*7.5)):0;kis.position.y=(kisbo.y0||0)+hop*.34*kis.scale.x;const sq=1+(happy?(hop-.35)*.12:Math.sin(t*2.2)*.012);body.scale.set(1/Math.sqrt(sq),sq,1/Math.sqrt(sq));head.position.y=1.28*sq;kisbo.push=Math.max(0,kisbo.push-dt*3);
 for(const a of arms){const s=a.userData.s,up=happy?2.6+Math.sin(t*14+s)*.25:kisbo.hold?(kisbo.hold===true?2.5:kisbo.hold):kisbo.push>.05?(s<0?1.5:.4):s>0&&kisbo.wave&&t%9<1.6&&!fly?2.3+Math.sin(t*11)*.3:.25+Math.sin(t*2.2+s)*.05;a.rotation.x+=(-s*up-a.rotation.x)*e}
 face.open.scale.y=(t%3.9)<.13?.12:1;pen.rotation.z=Math.sin(t*3)*.03}

// ---------- shared pieces
const TEAL='#00a37e',RED='#e0203f',GOLD='#c98a12',G1=S(1,32),GD=S(1,14);
function arrow(c,p){const g=new T.Group(),m=mat(c,{emissive:c,emissiveIntensity:.35,depthTest:false,transparent:true}),a=mesh(Y(.065,.065,1,18),m,0,.5,0,g,false),b=mesh(new T.ConeGeometry(.19,.42,24),m,0,1.2,0,g,false);a.renderOrder=b.renderOrder=4;g.userData.set=(L,k=1)=>{g.visible=L>.12;a.scale.set(k,Math.max(L-.3*k,.02),k);a.position.y=a.scale.y/2;b.scale.setScalar(k);b.position.y=a.scale.y+.2*k;g.userData.L=L};g.visible=false;(p||sc).add(g);return g}

const pool=[];for(let i=0;i<44;i++){const p=mesh(GD,mat('#ffffff',{transparent:true}),0,0,0,sc,false);p.visible=false;pool.push(p)}let pi=0;
function puff(x,y,z,c,k=1){for(let i=0;i<22;i++){const p=pool[pi++%44],a=i/22*6.283,s=(.8+Math.random()*1.2)*k;p.material.color=C(c||look.dust);p.position.set(x,y+.05,z);p.userData={x:Math.cos(a)*s,z:Math.sin(a)*s,y:(1.3+Math.random()*1.3)*k,a:0,y0:y,k};p.visible=true}}
function puffs(dt){for(const p of pool)if(p.visible){const u=p.userData;u.a+=dt*1.5;const f=Math.exp(-dt*2.5);u.x*=f;u.z*=f;u.y-=dt*3.2*u.k;p.position.x+=u.x*dt;p.position.z+=u.z*dt;p.position.y=Math.max(u.y0+.05,p.position.y+u.y*dt);p.material.opacity=.85*Math.max(0,1-u.a);p.scale.setScalar((.09+.16*u.a)*u.k);if(u.a>=1)p.visible=false}}
// a tube that can be uncovered bit by bit
function line(P){const k=new T.Curve();k.getPoint=(t,v=new T.Vector3())=>{const f=Math.max(0,Math.min(1,t||0))*(P.length-1),i=Math.min(P.length-2,Math.floor(f));return v.lerpVectors(P[i],P[i+1],f-i)};return k}
function tube(P,r,c,o={}){const n=o.seg||P.length*2,m=mesh(new T.TubeGeometry(line(P),n,r,10,false),mat(c,{emissive:c,emissiveIntensity:.3,...o.mat}),0,0,0,o.parent||sc,!!o.shadow);m.userData.show=f=>m.geometry.setDrawRange(0,Math.floor(Math.max(0,Math.min(1,f))*n)*60);return m}

// ---------- labels: real text pinned to points in the scene
const tags=new Map();let mark=0;const v3=new T.Vector3();
function tag(key,cls,txt,x,y,z,ax=.5,ay=.5,dx=0,dy=0){let s=tags.get(key);if(!s){const e=document.createElement('span');e.className=cls;tagBox.append(e);s={e,txt:null,w:0,h:0};tags.set(key,s)}s.on=mark;if(s.c!==cls){s.c=cls;s.e.className=cls}if(s.txt!==txt){s.e.textContent=s.txt=txt;const n=txt.length;if(s.n!==n){s.n=n;s.e.style.display='';s.w=s.e.offsetWidth;s.h=s.e.offsetHeight}}
 v3.set(x,y,z).project(cam);if(v3.z>1){s.on=-1;return}const X=(v3.x+1)/2*box.clientWidth-s.w*ax+dx,Yy=(1-v3.y)/2*box.clientHeight-s.h*ay+dy;s.e.style.display='';s.e.style.transform=`translate3d(${X.toFixed(1)}px,${Yy.toFixed(1)}px,0)`}

const labels=()=>api.showLabels;

// ---------- camera: drag to turn, right-drag or two fingers to move, scroll or pinch to zoom
const HOME={y:-.36,p:.24,z:1,X:0,Y:0,Z:0},aim={...HOME},now={...HOME};let perPx=.02;
// the part of the world to show. left: keep this x close to the left edge on wide windows
const F={x0:0,x1:10,y0:0,y1:6},N={...F};let left=null,front=1.3;
function frameTo(o,snap){for(const k in N)if(o[k]!=null)N[k]=o[k];if('left'in o)left=o.left;if(o.front!=null)front=o.front;if(o.yaw!=null){HOME.y=o.yaw;HOME.p=o.pitch}if(snap){Object.assign(F,N);Object.assign(aim,HOME);Object.assign(now,HOME)}}
function place(dt){const e=1-Math.exp(-dt*9),e2=1-Math.exp(-dt*4);for(const k in aim)now[k]+=(aim[k]-now[k])*e;for(const k in N)F[k]+=(N[k]-F[k])*e2;
 const W=box.clientWidth,Hh=box.clientHeight,small=innerWidth<1000,vf=cam.fov*PI/360,hf=Math.atan(Math.tan(vf)*cam.aspect),X=F.x1-F.x0,H=(F.y1-F.y0)/Math.max(.55,1-(small?100:82)/Hh),D0=Math.max(X/2/Math.tan(hf),H/2/Math.tan(vf))*1.08,D=D0*now.z,mid=(F.x0+F.x1)/2;api.K=Math.max(1,D0/21);
 let shift=0;if(left!=null){const k=Math.tan(hf)*(1-52/W),sy=Math.sin(HOME.y),cy=Math.cos(HOME.y),cp=Math.cos(HOME.p),L=left-(front*sy-k*D0+k*front*cy*cp)/(cy-k*sy*cp);shift=Math.max(0,L-mid)*Math.min(1,Math.abs(Math.cos(now.y))/cy)}
 perPx=2*D*Math.tan(vf)/Hh;const cx=mid+shift+now.X,cy=(F.y0+F.y1)/2+now.Y+(small?0:20*perPx),c=Math.cos(now.p),low=stars.visible?-1e9:.4;
 cam.position.set(cx+D*Math.sin(now.y)*c,Math.max(low,cy+D*Math.sin(now.p)),now.Z+D*Math.cos(now.y)*c);cam.lookAt(cx,cy,now.Z);cam.updateMatrixWorld();if(sides){sides[0].visible=cam.position.z>-5;sides[1].visible=cam.position.z<5}
 sun.position.set(cx-10,26,16);sun.target.position.set(cx,0,0);const q=sun.shadow.camera,w=Math.ceil(X*.62+6);if(q.right!==w){q.left=-w;q.right=w;q.top=w;q.bottom=-w;q.far=90;q.updateProjectionMatrix()}}
function fitSize(){const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;rn.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();if(started)rn.render(sc,cam)}
let started=false;const szo=new ResizeObserver(fitSize);szo.observe(box);
const spin=(dx,dy)=>{aim.y-=dx;aim.p=Math.max(.02,Math.min(1.54,aim.p+dy))},zoom=(f,x,y)=>{const z=Math.max(.36,Math.min(1.8,aim.z*f));f=z/aim.z;if(f<1&&x!=null){const b=el.getBoundingClientRect(),k=(f-1)*aim.z/now.z;slide((x-b.left-b.width/2)*k,(y-b.top-b.height/2)*k)}else if(f>1){aim.X/=f;aim.Y/=f;aim.Z/=f}aim.z=z};let mode='turn';
const lim=(v,m)=>Math.max(-m,Math.min(m,v));function slide(dx,dy){const e=cam.matrixWorld.elements;aim.X=lim(aim.X+(e[4]*dy-e[0]*dx)*perPx,(F.x1-F.x0)/2+7);aim.Y=lim(aim.Y+(e[5]*dy-e[1]*dx)*perPx,(F.y1-F.y0)/2+2);aim.Z=lim(aim.Z+(e[6]*dy-e[2]*dx)*perPx,7)};
el.addEventListener('dblclick',e=>aim.z<.7?reset():zoom(.5,e.clientX,e.clientY));
el.addEventListener('contextmenu',e=>e.preventDefault());
const reset=()=>{now.y-=2*PI*Math.round((aim.y-HOME.y)/(2*PI));Object.assign(aim,HOME)};
const pt=new Map();const ray=new T.Raycaster(),mp=new T.Vector2(),gp=new T.Plane(),hitP=new T.Vector3();let held=null;
const aimRay=e=>{const b=el.getBoundingClientRect();mp.set((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2);ray.setFromCamera(mp,cam)};
function under(e){const g=api.game;if(!g||!g.grab||!api.canGrab())return null;aimRay(e);for(const[o,n]of g.grab()){if(!api.canGrab(n))continue;const h=ray.intersectObject(o,true)[0];if(h)return[o,n]}return null}
function dragTo(e){aimRay(e);const g=api.game;gp.set(g.plane==='y'?UP:new T.Vector3(0,0,1),g.plane==='y'?-(g.planeY||0):-(g.planeZ||0));if(ray.ray.intersectPlane(gp,hitP))api.ondrag(held,g.drag(held,hitP))}
el.addEventListener('pointermove',e=>{if(held){dragTo(e);return}if(!pt.size&&e.pointerType==='mouse'){const h=under(e);el.style.cursor=h?'pointer':mode==='move'?'move':''}});
for(const n of['pointerup','pointercancel'])el.addEventListener(n,()=>{held=null});
el.addEventListener('pointerdown',e=>{if(!e.button&&!pt.size){const h=under(e);if(h){el.setPointerCapture(e.pointerId);if(h[1]==='press')api.onpress();else{held=h[1];dragTo(e)}return}}document.getElementById('tip').className='used';pt.set(e.pointerId,[e.clientX,e.clientY]);el.setPointerCapture(e.pointerId)});
el.addEventListener('pointermove',e=>{const o=pt.get(e.pointerId);if(!o)return;const n=[e.clientX,e.clientY];if(pt.size===1){if((mode==='move')!==!!(e.buttons&6||e.shiftKey))slide(n[0]-o[0],n[1]-o[1]);else spin((n[0]-o[0])*.0065,(n[1]-o[1])*.0065)}else{slide((n[0]-o[0])/2,(n[1]-o[1])/2);const q=[...pt].find(([i])=>i!==e.pointerId)[1];zoom(Math.hypot(o[0]-q[0],o[1]-q[1])/Math.max(20,Math.hypot(n[0]-q[0],n[1]-q[1])),(n[0]+q[0])/2,(n[1]+q[1])/2)}pt.set(e.pointerId,n)});
for(const n of['pointerup','pointercancel'])el.addEventListener(n,e=>pt.delete(e.pointerId));
el.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(Math.max(-80,Math.min(80,e.deltaY))*.0018),e.clientX,e.clientY)},{passive:false});
el.addEventListener('keydown',e=>{const k={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,.1],ArrowDown:[0,-.1]}[e.key];if(k)e.shiftKey?slide(k[0]*400,-k[1]*400):spin(...k);else if(e.key==='+'||e.key==='=')zoom(.88);else if(e.key==='-')zoom(1.14);else return;e.preventDefault()});

// If a device is slow, lower the sharpness a little instead of dropping frames
let last=0,sum=0,cnt=0;function frame(t){requestAnimationFrame(frame);const raw=(t-last)/1000||0;last=t;if(raw<.25&&raw>0){sum+=raw;if(++cnt===50){const a=sum/50;if(a>.024&&ratio>.8){ratio=Math.max(.8,ratio*.8);rn.setPixelRatio(ratio);fitSize();if(ratio<1.1&&sun.shadow.mapSize.x>1024){sun.shadow.mapSize.set(1024,1024);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}}sum=cnt=0}}tick(Math.min(.05,raw))}
function tick(dt){clock+=dt;const g=api.game;if(g)g.tick(dt,dt*api.slow);for(const cl of clouds){cl.position.x+=dt*.35;if(cl.position.x>70)cl.position.x=-40}puffs(dt);animKisbo(dt);place(dt);mark++;if(g&&g.labels)g.labels(tag);for(const s of tags.values())if(s.on!==mark&&s.e.style.display!=='none')s.e.style.display='none';api.onframe&&api.onframe();rn.render(sc,cam)}
let running=false;
return Object.assign(api,{T,sc,cam,sky,clouds,C,mat,mesh,B,Y,S,G1,GD,UP,TEAL,RED,GOLD,WH,RD,NV,wipe,bake,arrow,puff,tube,kisbo,world:setWorld,look:()=>look,frame:frameTo,aim,zoom,reset,canGrab:()=>false,ondrag(){},onpress(){},slow:1,showLabels:true,game:null,tick,box,small:()=>box.clientWidth<800,
 setMode(m){mode=m;el.style.cursor=m==='move'?'move':''},
 // switch games: remove the old game's objects, build the new one
 open(make){if(api.game){api.game.root.parent&&sc.remove(api.game.root);wipeSafe(api.game.root)}for(const p of pool)p.visible=false;clouds.length=0;const root=new T.Group();sc.add(root);kisbo.hold=false;api.root=root;const g=make(api);g.root=root;api.game=g;if(!running){running=true;started=true;const w=document.getElementById('wait');w&&w.remove();requestAnimationFrame(frame)}fitSize();return g},
 close(){if(api.game){sc.remove(api.game.root);wipeSafe(api.game.root);api.game=null}}});
function wipeSafe(g){if(kis.parent)kis.parent.remove(kis);g.traverse(o=>{if(o.geometry&&o.geometry!==G1&&o.geometry!==GD)o.geometry.dispose();if(o.material)o.material.dispose()})}
})();
