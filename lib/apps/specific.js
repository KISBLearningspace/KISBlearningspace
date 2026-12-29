/* Build and test: specific heat capacity lab */
(function(){function init(){
var root=document.querySelector('.kapp[data-app="specific"]');if(!root)return;
var MAT={water:{n:'Water',c:4180,col:'#1f6fb5',cap:100},oil:{n:'Cooking oil',c:2000,col:'#c28a14',cap:250},sand:{n:'Sand',c:800,col:'#b08a4a',cap:300},al:{n:'Aluminium',c:900,col:'#7a8fa3',cap:300},cu:{n:'Copper',c:385,col:'#c2571a',cap:300},fe:{n:'Iron',c:450,col:'#4a5a63',cap:300},x:{n:'Mystery block X',c:900,col:'#8a3fb0',cap:300}};
var KLOSS={bare:0.15,foam:0.01},T0=20,TEND=300,COLS=['#d9092c','#1f6fb5','#2e8b57','#c2571a','#8a3fb0','#4a5a63'];
var M=[
 {name:'1 Fair test',task:'Which material heats up fastest? Run <b>three different materials</b> with the <b>same mass, heater and container</b>. Then say which one rose the most.',
  ok:function(r){var g={};r.forEach(function(x){var k=x.m+'|'+x.P+'|'+x.ins;(g[k]=g[k]||{})[x.mat]=1});return Object.keys(g).some(function(k){return Object.keys(g[k]).length>=3})},
  why:'Same energy in, different rise. The material with the smallest specific heat capacity heated the most. That is the idea behind Q = m c ΔT.'},
 {name:'2 Reach 60 °C',task:'Heat <b>water</b> so that it reaches <b>60 °C or more in 5 minutes</b>. You choose the mass, the heater and the container.',target:60,
  ok:function(r){return r.some(function(x){return x.mat=='water'&&x.Tend>=60})},
  why:'Q = m c ΔT. To raise the water by 40 °C you need m × 4180 × 40 joules. Less water, or more power, gets there in time. A foam container wastes less energy.'},
 {name:'3 Mystery block',task:'Block X is aluminium, copper or iron. Find its <b>specific heat capacity</b>. Use a <b>foam</b> container so little energy is lost. Then pick the metal.',
  mystery:1,ok:function(r,pick){return pick=='al'&&r.some(function(x){return x.mat=='x'&&x.ins=='foam'})},
  why:'c = energy over (m × ΔT). Your value is close to 900 J per kg per K, so Block X is aluminium.'},
 {name:'4 Free play',task:'Try anything. What happens with a tiny mass and a big heater? What does the bare container do to your c value?',ok:function(){return false},why:''}
];
var cur=0,runs=[],anim=null,done=BT.store('kisb-bt-specific')||{},pick='';
root.innerHTML='<div class="bt-miss" role="group" aria-label="Challenges"></div><div class="bt-task" id="st"></div><div class="bt-grid"><div><svg id="ssc" viewBox="0 0 640 190" role="img" aria-label="Picture of the heating experiment with a thermometer"></svg><svg id="ssv" viewBox="0 0 640 340" role="img" aria-label="Graph of temperature against time for each run"></svg></div><div class="bt-side"><div class="bt-box"><label for="sm">Material</label><select id="sm"></select><label for="sk">Mass <output id="skv"></output></label><input type="range" id="sk" min="0.1" max="1" step="0.1" value="0.5"><label for="sp">Heater power</label><select id="sp"><option value="50">50 W</option><option value="100" selected>100 W</option><option value="200">200 W</option><option value="500">500 W</option></select><label for="si">Container</label><select id="si"><option value="bare">Bare metal can</option><option value="foam">Foam-wrapped can</option></select></div><div class="bt-row"><button class="zb" type="button" id="srun">Heat for 5 minutes</button><button class="bt-small" type="button" id="sclr">Clear runs</button></div><div class="bt-box" id="sr" role="status" aria-live="polite"></div></div></div><div class="bt-box" id="sx" hidden></div><div class="tw"><table id="stb"><thead><tr><th>Run</th><th>Material</th><th>Mass (kg)</th><th>Power (W)</th><th>Container</th><th>Start (°C)</th><th>After 5 min (°C)</th><th>Rise (°C)</th><th>c from your data (J kg⁻¹ K⁻¹)</th></tr></thead><tbody></tbody></table></div><p class="bt-note">Energy supplied = power × time. Q = m c ΔT, so c = Q over (m × ΔT). A bare can loses some energy to the room, so your c comes out too big.</p>';
var $=function(i){return root.querySelector('#'+i)},svg=$('ssv');
function mats(){var ks=['water','oil','sand','al','cu','fe'];if(M[cur].mystery)ks=['x'];return ks}
function setup(i){cur=i;stop();runs=[];pick='';$('st').innerHTML='<b>'+M[i].name+'.</b> '+M[i].task;$('sm').innerHTML=mats().map(function(k){return '<option value="'+k+'">'+MAT[k].n+'</option>'}).join('');if(M[i].mystery)$('si').value='foam';$('sx').hidden=!M[i].mystery;
 if(M[i].mystery)$('sx').innerHTML='<label for="spk">When you have c, which metal is Block X?</label><select id="spk"><option value="">Choose…</option><option value="al">Aluminium (about 900)</option><option value="cu">Copper (about 385)</option><option value="fe">Iron (about 450)</option></select>';
 BT.tabs(root.querySelector('.bt-miss'),M,cur,setup,M.map(function(_,k){return done[k]}));
 var sp=$('spk');if(sp)sp.onchange=function(){pick=this.value;check()};
 $('sr').className='bt-box';$('sr').innerHTML='Press <b>Heat</b> to start.';view={T:T0,t:0,heat:false};sceneDraw();draw();table()}
function sim(mat,m,P,ins,t){ // returns temperature at time t by stepping 0.5 s
 var c=MAT[mat].c,k=KLOSS[ins],T=T0,dt=0.5,cap=MAT[mat].cap;for(var s=0;s<t;s+=dt){T+=(P-k*(T-T0))*dt/(m*c);if(T>cap)T=cap}return T}
function curve(r){var pts=[];for(var t=0;t<=TEND;t+=5)pts.push([t,sim(r.mat,r.m,r.P,r.ins,t)]);return pts}
function draw(){var ox=56,oy=300,w=560,h=260,maxT=110;runs.forEach(function(r){maxT=Math.max(maxT,r.Tend+10)});maxT=Math.ceil(maxT/20)*20;
 var X=function(t){return ox+t/TEND*w},Y=function(T){return oy-(T-0)/maxT*h};var o='';
 for(var T=0;T<=maxT;T+=20)o+='<line x1="'+ox+'" y1="'+Y(T)+'" x2="'+(ox+w)+'" y2="'+Y(T)+'" stroke="#d9d2cc" stroke-width="1" opacity=".6"/><text x="'+(ox-8)+'" y="'+(Y(T)+4)+'" text-anchor="end" font-size="12" fill="#7a6a56">'+T+'</text>';
 for(var t=0;t<=TEND;t+=60)o+='<text x="'+X(t)+'" y="'+(oy+18)+'" text-anchor="middle" font-size="12" fill="#7a6a56">'+t+'</text>';
 o+='<text x="'+(ox+w/2)+'" y="'+(oy+36)+'" text-anchor="middle" font-size="13" fill="#5b4a3a">time (s)</text><text transform="translate(14 '+(oy-h/2)+') rotate(-90)" text-anchor="middle" font-size="13" fill="#5b4a3a">temperature (°C)</text>';
 o+='<line x1="'+ox+'" y1="'+oy+'" x2="'+(ox+w)+'" y2="'+oy+'" stroke="#5b4a3a" stroke-width="2"/><line x1="'+ox+'" y1="'+(oy-h)+'" x2="'+ox+'" y2="'+oy+'" stroke="#5b4a3a" stroke-width="2"/>';
 if(M[cur].target)o+='<line x1="'+ox+'" y1="'+Y(M[cur].target)+'" x2="'+(ox+w)+'" y2="'+Y(M[cur].target)+'" stroke="#2e8b57" stroke-width="2" stroke-dasharray="6 4"/><text x="'+(ox+w-4)+'" y="'+(Y(M[cur].target)-6)+'" text-anchor="end" font-size="13" font-weight="700" fill="#2e8b57">target '+M[cur].target+' °C</text>';
 runs.forEach(function(r,i){var n=r.show==null?TEND:r.show,pts=r.pts.filter(function(p){return p[0]<=n});if(pts.length<2)return;var col=COLS[i%COLS.length];
  o+='<polyline fill="none" stroke="'+col+'" stroke-width="3" stroke-linejoin="round" points="'+pts.map(function(p){return X(p[0])+','+Y(p[1])}).join(' ')+'"/>';var L=pts[pts.length-1];o+='<circle cx="'+X(L[0])+'" cy="'+Y(L[1])+'" r="4.5" fill="'+col+'"/>';
  if(r.show==null)o+='<text x="'+(X(L[0])-6)+'" y="'+(Y(L[1])-8)+'" text-anchor="end" font-size="12" font-weight="700" fill="'+col+'">'+(i+1)+'</text>'});
 if(!runs.length)o+='<text x="'+(ox+w/2)+'" y="'+(oy-h/2)+'" text-anchor="middle" font-size="15" fill="#9a8a76">Your runs appear here</text>';
 svg.innerHTML=o}
function table(){$('stb').querySelector('tbody').innerHTML=runs.map(function(r,i){var rise=r.Tend-T0,c=rise>0&&r.Tend<MAT[r.mat].cap-0.01?Math.round(r.P*TEND/(r.m*rise)):'(stopped at '+MAT[r.mat].cap+' °C)';return '<tr><td><b style="color:'+COLS[i%COLS.length]+'">'+(i+1)+'</b></td><td>'+MAT[r.mat].n+'</td><td>'+r.m+'</td><td>'+r.P+'</td><td>'+(r.ins=='foam'?'Foam':'Bare')+'</td><td>'+T0+'</td><td>'+BT.f(r.Tend,1)+'</td><td>'+BT.f(rise,1)+'</td><td>'+c+'</td></tr>'}).join('')}

var view={T:T0,t:0,heat:false};
function sceneDraw(){var mat=$('sm').value,m=+$('sk').value,P=+$('sp').value,ins=$('si').value,T=view.T,o=BT.defs('s'),cx=280,base=138;
 o+='<rect width="640" height="190" fill="#eaf2f7"/><rect x="0" y="0" width="640" height="150" fill="url(#ssky)" opacity=".55"/>';
 o+='<rect x="0" y="150" width="640" height="40" fill="url(#swood)"/><rect x="0" y="150" width="640" height="5" fill="#8a6a3a"/>';
 // hotplate
 var ink=view.heat?Math.min(1,.35+P/700):0,cr=Math.round(80+ink*175),cg=Math.round(40+ink*40),cb=40;
 o+='<rect x="190" y="142" width="180" height="12" rx="5" fill="#3b3f44"/><ellipse cx="'+cx+'" cy="142" rx="86" ry="6" fill="#5b6066"/>';
 o+='<ellipse cx="'+cx+'" cy="141" rx="66" ry="4.5" fill="none" stroke="rgb('+cr+','+cg+','+cb+')" stroke-width="'+(3+ink*2)+'"/><ellipse cx="'+cx+'" cy="141" rx="44" ry="3" fill="none" stroke="rgb('+cr+','+cg+','+cb+')" stroke-width="'+(2.5+ink*2)+'"/>';
 if(view.heat){o+='<ellipse cx="'+cx+'" cy="140" rx="90" ry="10" fill="#ff7a2a" opacity="'+(0.12+ink*0.25)+'"/>'}
 o+=BT.t(110,176,'heater '+P+' W',12,'#3a2a1a');
 // can
 var w=96,x0=cx-w/2,top=base-80;
 if(ins=='foam')o+='<rect x="'+(x0-9)+'" y="'+(top-4)+'" width="'+(w+18)+'" height="'+(base-top+4)+'" rx="12" fill="#8fc2ea" stroke="#3f7fb8" stroke-width="2.5"/>'+[0,1,2,3,4,5,6,7,8,9,10,11].map(function(i){return '<circle cx="'+(x0-4+(i%3)*(w/2+4))+'" cy="'+(top+8+Math.floor(i/3)*22)+'" r="4" fill="#bfe0f7" opacity=".8"/>'}).join('');
 o+='<rect x="'+x0+'" y="'+top+'" width="'+w+'" height="'+(base-top)+'" rx="8" fill="url(#smetal)" stroke="#6c7782" stroke-width="2"/><ellipse cx="'+cx+'" cy="'+top+'" rx="'+(w/2)+'" ry="7" fill="#dfe6ec" stroke="#6c7782" stroke-width="2"/><ellipse cx="'+cx+'" cy="'+(top+1)+'" rx="'+(w/2-6)+'" ry="5" fill="#59636d"/>';
 // contents
 var lvl=18+m*52,ty=base-lvl;
 if(mat=='water'||mat=='oil'){var g=mat=='water'?'url(#swater)':'url(#soil)';o+='<clipPath id="scl"><rect x="'+(x0+4)+'" y="'+(top+2)+'" width="'+(w-8)+'" height="'+(base-top-6)+'" rx="6"/></clipPath><g clip-path="url(#scl)"><path d="M'+(x0)+' '+ty+' q12 -6 24 0 t24 0 t24 0 t24 0 V'+base+' H'+x0+'z" fill="'+g+'" opacity=".95"/>'+(T>70&&mat=='water'?[0,1,2,3,4].map(function(i){return '<circle cx="'+(x0+14+i*17)+'" cy="'+(base-10-((view.t*20+i*13)%lvl))+'" r="'+(2+i%2)+'" fill="#fff" opacity=".7"/>'}).join(''):'')+'</g>'}
 else if(mat=='sand'){o+='<path d="M'+(x0+4)+' '+(base-3)+' Q'+(cx-20)+' '+(ty+6)+' '+cx+' '+ty+' Q'+(cx+20)+' '+(ty+6)+' '+(x0+w-4)+' '+(base-3)+'z" fill="#e2c07a" stroke="#b08a4a" stroke-width="1.5"/>'+[0,1,2,3,4,5,6,7,8,9].map(function(i){return '<circle cx="'+(x0+16+i*7)+'" cy="'+(base-8-(i%4)*6)+'" r="1.6" fill="#b08a4a"/>'}).join('')}
 else{var cs={al:['#dde4ea','#97a3ad'],cu:['#f0a068','#b4642a'],fe:['#8b979f','#4a555d'],x:['#c9a2e6','#7a3fa8']}[mat],bh=22+m*34;o+='<defs><linearGradient id="sbk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+cs[0]+'"/><stop offset="1" stop-color="'+cs[1]+'"/></linearGradient></defs><rect x="'+(cx-34)+'" y="'+(base-bh-3)+'" width="68" height="'+bh+'" rx="5" fill="url(#sbk)" stroke="rgba(0,0,0,.45)" stroke-width="2"/><path d="M'+(cx-28)+' '+(base-bh+2)+' h24" stroke="#fff" stroke-width="3" opacity=".6" stroke-linecap="round"/>'+(mat=='x'?'<text x="'+cx+'" y="'+(base-bh/2+7)+'" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">?</text>':'')}
 o+=BT.t(cx,base+34,MAT[mat].n+', '+m+' kg',13,'#3a2a1a');
 // heat shimmer and steam
 if(view.heat){for(var i=0;i<3;i++){var ox=cx-24+i*24,ph=(view.t*0.6+i)%1;o+='<path d="M'+ox+' '+(top-8-ph*14)+' q5 -7 0 -14 t0 -14" fill="none" stroke="#e8672a" stroke-width="2.5" stroke-linecap="round" opacity="'+(0.7-ph*.6)+'"/>'}}
 if(T>85&&(mat=='water'||mat=='oil')){for(var j=0;j<4;j++){var py=(view.t*0.8+j*.25)%1;o+='<circle cx="'+(cx-30+j*20+Math.sin(py*6+j)*6)+'" cy="'+(top-14-py*40)+'" r="'+(6+py*8)+'" fill="#fff" opacity="'+(0.75-py*0.7)+'"/>'}}
 // thermometer
 var tx=480,maxT=160,fr=BT.clamp(T/maxT,0,1),th=116;
 o+='<rect x="'+(tx-9)+'" y="26" width="18" height="'+(th+6)+'" rx="9" fill="#fff" stroke="#6c7782" stroke-width="2.5"/><circle cx="'+tx+'" cy="'+(26+th+8)+'" r="14" fill="#e53935" stroke="#6c7782" stroke-width="2.5"/><rect x="'+(tx-4)+'" y="'+(26+th+4-fr*th)+'" width="8" height="'+(fr*th+6)+'" rx="4" fill="#e53935"/>';
 for(var k=0;k<=160;k+=40)o+='<line x1="'+(tx+9)+'" y1="'+(26+th+4-k/maxT*th)+'" x2="'+(tx+16)+'" y2="'+(26+th+4-k/maxT*th)+'" stroke="#6c7782" stroke-width="2"/>'+BT.t(tx+20,26+th+8-k/maxT*th,k,10,'#3a2a1a','start',600);
 o+='<rect x="530" y="40" width="100" height="74" rx="10" fill="#1d2a33" stroke="#0e161b" stroke-width="2"/><text x="580" y="76" text-anchor="middle" font-family="monospace" font-size="26" font-weight="700" fill="#7CFFB2">'+BT.f(T,1)+'</text><text x="580" y="94" text-anchor="middle" font-size="11" fill="#9fb4c4">°C</text><text x="580" y="108" text-anchor="middle" font-size="11" fill="#9fb4c4">t = '+Math.round(view.t)+' s</text>';
 $('ssc').innerHTML=o}
function stop(){if(anim){cancelAnimationFrame(anim);anim=null}}
function check(){var box=$('sr'),r=runs.filter(function(x){return x.show==null});var ok=M[cur].ok(r,pick);
 if(ok){box.className='bt-box bt-ok';box.innerHTML=box.innerHTML.replace(/<br>✓.*$/,'')+'<br>✓ Challenge done. '+M[cur].why;if(!done[cur]){done[cur]=1;BT.store('kisb-bt-specific',done);setTimeout(function(){BT.burst($('ssc'),320,90)},50);BT.tabs(root.querySelector('.bt-miss'),M,cur,setup,M.map(function(_,k){return done[k]}))}}
}
$('sk').oninput=function(){$('skv').textContent=this.value+' kg';if(!anim){view={T:T0,t:0,heat:false};sceneDraw()}};['sm','sp','si'].forEach(function(i){$(i).onchange=function(){if(!anim){view={T:T0,t:0,heat:false};sceneDraw()}}});$('skv').textContent='0.5 kg';
$('srun').onclick=function(){if(runs.length>=6)runs.shift();stop();var r={mat:$('sm').value,m:+$('sk').value,P:+$('sp').value,ins:$('si').value};r.pts=curve(r);r.Tend=r.pts[r.pts.length-1][1];r.show=0;runs.push(r);var t0=performance.now();
 $('srun').disabled=true;
 (function step(now){var el=(now-t0)/1000*60; r.show=el;var ii=Math.min(r.pts.length-1,Math.floor(Math.min(el,TEND)/5));view={T:r.pts[ii][1],t:Math.min(el,TEND),heat:el<TEND};sceneDraw();if(el>=TEND){r.show=null;view={T:r.Tend,t:TEND,heat:false};sceneDraw();$('srun').disabled=false;anim=null;draw();table();var Q=r.P*TEND,rise=r.Tend-T0;
   var capped=r.Tend>=MAT[r.mat].cap-0.01;
   $('sr').className='bt-box';$('sr').innerHTML='Run '+runs.length+': '+MAT[r.mat].n+', '+r.m+' kg.<br>Energy supplied: '+r.P+' W × 300 s = <b>'+Q.toLocaleString('en-GB')+' J</b><br>Temperature: '+T0+' → <b>'+BT.f(r.Tend,1)+' °C</b>'+(capped?'<br>It reached its limit ('+MAT[r.mat].cap+' °C) and stopped. Try less power or more mass.':'<br>c = '+Q.toLocaleString('en-GB')+' over ('+r.m+' × '+BT.f(rise,1)+') = <b>'+Math.round(Q/(r.m*rise)).toLocaleString('en-GB')+' J kg⁻¹ K⁻¹</b>'+(r.ins=='bare'?'<br><i>The bare can lost some energy, so this c is a little too large.</i>':''));check();return}
  draw();anim=requestAnimationFrame(step)})(t0)};
$('sclr').onclick=function(){stop();runs=[];view={T:T0,t:0,heat:false};sceneDraw();$('srun').disabled=false;$('sr').className='bt-box';$('sr').innerHTML='Press <b>Heat</b> to start.';draw();table()};
setup(0);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
