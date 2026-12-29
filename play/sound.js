// All sounds are made in the browser: three styles, plus quiet music.
const Sound=(()=>{let c,out,wet,cfg={style:'soft',vol:.7,music:false},timer=0,bar=0;
function on(){if(cfg.style==='off')return false;try{if(!c){c=new(window.AudioContext||webkitAudioContext)();out=c.createGain();const k=c.createDynamicsCompressor();out.connect(k).connect(c.destination);
 const n=c.sampleRate*1.8,b=c.createBuffer(2,n,c.sampleRate);for(let h=0;h<2;h++){const d=b.getChannelData(h);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**3}const r=c.createConvolver();r.buffer=b;wet=c.createGain();wet.connect(r).connect(out)}
 if(c.state==='suspended')c.resume();out.gain.value=cfg.vol*.9;wet.gain.value=cfg.style==='space'?.5:.16;return true}catch(e){return false}}
// one note: type, start, length, volume, glide target, attack
function note(f,{t=0,d=.3,v=.2,type='sine',to=0,a=.004,w=1}={}){const s=c.currentTime+t+.005,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,s);if(to)o.frequency.exponentialRampToValueAtTime(to,s+d);g.gain.setValueAtTime(.0001,s);g.gain.linearRampToValueAtTime(v,s+a);g.gain.exponentialRampToValueAtTime(.0001,s+d);o.connect(g);g.connect(out);if(w)g.connect(wet);o.start(s);o.stop(s+d+.02)}
function air({t=0,d=.4,v=.2,f=900,to=300,q=1}={}){const s=c.currentTime+t+.005,n=Math.ceil(c.sampleRate*d),b=c.createBuffer(1,n,c.sampleRate),x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=Math.random()*2-1;const o=c.createBufferSource(),l=c.createBiquadFilter(),g=c.createGain();o.buffer=b;l.type='bandpass';l.Q.value=q;l.frequency.setValueAtTime(f,s);l.frequency.exponentialRampToValueAtTime(to,s+d);g.gain.setValueAtTime(.0001,s);g.gain.linearRampToValueAtTime(v,s+.02);g.gain.exponentialRampToValueAtTime(.0001,s+d);o.connect(l).connect(g);g.connect(out);g.connect(wet);o.start(s)}
const wood=(f,t=0,v=.24)=>{note(f,{t,d:.55,v});note(f*4,{t,d:.12,v:v*.35});note(f*9.2,{t,d:.05,v:v*.1})};
const bell=(f,t=0,v=.13)=>{note(f,{t,d:1.4,v});note(f*2.76,{t,d:.8,v:v*.4});note(f*5.4,{t,d:.4,v:v*.2})};
const chip=(f,t=0,v=.07,d=.11)=>note(f,{t,d,v,type:'square',w:0});
const SET={
 soft:{tap:()=>wood(659,0,.09),count:()=>wood(523,0,.2),launch(){note(150,{d:.22,v:.5,to:55});air({d:.5,v:.22,f:500,to:1900})},land(){note(120,{d:.28,v:.5,to:45});air({d:.22,v:.18,f:700,to:200})},save(){wood(784,0,.18);wood(1047,.08,.18)},win(){[523,659,784,1047,1319].forEach((f,i)=>wood(f,i*.09,.22));[523,659,784].forEach(f=>note(f,{t:.46,d:1.2,v:.09,a:.05}))},miss(){wood(392,0,.2);wood(311,.16,.2)},good(){wood(659);wood(988,.1)}},
 arcade:{tap:()=>chip(880,0,.03,.04),count:()=>chip(440),launch(){note(900,{d:.32,v:.1,type:'square',to:120,w:0});air({d:.2,v:.14,f:2500,to:500})},land(){note(200,{d:.2,v:.24,type:'triangle',to:50});air({d:.16,v:.2,f:1200,to:200})},save(){chip(988);chip(1319,.07,.07,.25)},win(){[523,659,784,1047,784,1047,1319].forEach((f,i)=>chip(f,i*.085))},miss(){chip(330,0,.07,.15);chip(247,.15,.07,.3)},good(){chip(784);chip(1175,.08)}},
 space:{tap:()=>bell(1175,0,.03),count:()=>bell(440,0,.14),launch(){note(1400,{d:.6,v:.09,type:'sawtooth',to:90});note(90,{d:.5,v:.4,to:40})},land(){note(70,{d:.7,v:.5,to:34});air({d:.6,v:.12,f:400,to:120})},save(){bell(880);bell(1320,.1)},win(){[440,554,659,880,1109].forEach((f,i)=>bell(f,i*.13,.12))},miss(){note(300,{d:.7,v:.14,to:150,a:.03})},good(){bell(659);bell(988,.12)}}};
const CH=[[262,330,392,494],[220,262,330,392],[175,220,262,330],[196,247,294,392]];
function beat(){if(!cfg.music||document.hidden||!on())return;const k=CH[bar%4],s=cfg.style;bar++;
 if(s==='arcade'){for(let i=0;i<8;i++)chip(k[i%4]*(i>3?2:1),i*.3,.016,.12);note(k[0]/2,{d:2.2,v:.05,type:'triangle',w:0})}
 else{k.forEach((f,i)=>note(f/(s==='space'?2:1),{t:i*.03,d:2.9,v:.026,a:.8,type:s==='space'?'triangle':'sine'}));[0,2,1,3].forEach((j,i)=>s==='space'?bell(k[j]*2,.3+i*.6,.016):wood(k[j]*2,.3+i*.6,.04))}}
// a plucked string at a real frequency
function tone(f,v=.3){if(!on())return;[1,.45,.28,.14,.08].forEach((a,i)=>{const h=f*(i+1);if(h<9000)note(h,{d:2.2/(1+i*.6),v:v*a,a:.003,type:i?'sine':'triangle'})})}
return{tone,play(n){if(on())SET[cfg.style][n]()},set(o){cfg={...cfg,...o};clearInterval(timer);if(cfg.style==='off'){if(c)c.suspend();return}if(cfg.music)timer=setInterval(beat,2400)},kick(){if(cfg.music)beat()}}})();
