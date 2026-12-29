/* Build and test: balance the beam (moments) */
(function(){function init(){
var root=document.querySelector('.kapp[data-app="moments"]');if(!root)return;
var G=9.8,HALF=2.0,S=145,CX=320,BY=150,PM=4;           // half-length m, px per m, beam centre x, beam y, plank mass kg
var COL={1:'#7a8fa3',2:'#1f6fb5',5:'#c2571a',10:'#d9092c'};
var M=[
 {name:'1 Warm up',task:'Balance the beam. Drag blocks from the tray onto the beam. Put weight on both sides.',stock:{5:2,2:2,1:3},locked:[],pivotMove:false,
  ok:function(s){return s.bal&&s.L>0&&s.R>0},why:'Equal weight at equal distance gives equal torque.'},
 {name:'2 Same torque',task:'A 10 kg block sits 1.0 m left of the pivot. Balance it with at most <b>two</b> blocks on the right.',stock:{5:2,2:3,1:2},locked:[{m:10,x:-1.0,icon:'crate'}],pivotMove:false,
  ok:function(s){return s.bal&&s.n<=2&&s.R>0&&s.L==0},why:'10 kg × 1.0 m = 10 kg m. Any blocks on the right with m × d = 10 kg m will balance it: 5 kg at 2.0 m, or two 5 kg blocks at 1.0 m.'},
 {name:'3 The long arm',task:'A 6 kg load is 1.2 m left of the pivot. Balance it with <b>one</b> block. Which block, and where?',stock:{4:1,2:2,1:2},locked:[{m:6,x:-1.2,icon:'cat'}],pivotMove:false,
  ok:function(s){return s.bal&&s.n==1},why:'6 kg × 1.2 m = 7.2 kg m. A lighter block must sit further away: 4 kg × 1.8 m = 7.2 kg m.'},
 {name:'4 Move the pivot',task:'A 5 kg block is at the left end and a 1 kg block is at the right end (both fixed). The plank weighs 4 kg. <b>Slide the pivot</b> until the beam balances.',stock:{},locked:[{m:5,x:-2.0,icon:'kid'},{m:1,x:2.0,icon:'ball'}],pivotMove:true,p0:0,
  ok:function(s){return s.bal},why:'The plank’s own weight acts at its centre. When the pivot is off-centre, the plank has a torque too. Here the pivot must be 0.8 m left of centre.'},
 {name:'5 Free play',task:'Build anything. Try to balance three blocks of different sizes. Can you balance the beam with the pivot at the very end?',stock:{10:2,5:3,2:3,1:4},locked:[],pivotMove:true,p0:0,
  ok:function(){return false},why:''}
];
var cur=0,st,done=BT.store('kisb-bt-moments')||{},ang=0,tgt=0,raf=0,drag=null;
root.innerHTML='<div class="bt-miss" role="group" aria-label="Challenges"></div><div class="bt-task" id="mt"></div><div class="bt-grid"><div><svg id="msv" viewBox="0 0 640 330" role="img" aria-label="A beam on a pivot. Drag blocks from the tray onto the beam."></svg></div><div class="bt-side"><div class="bt-box" id="mr" role="status" aria-live="polite"></div><div class="bt-box" id="mp" hidden><label for="mps">Pivot position (from the centre) <output id="mpv"></output></label><input type="range" id="mps" min="-1.5" max="1.5" step="0.1" value="0"></div><div class="bt-row"><button class="zb alt" type="button" id="mclr">Clear my blocks</button></div></div></div><div class="tw"><table id="mtb"><thead><tr><th>Block</th><th>Position from centre (m)</th><th>Distance from pivot (m)</th><th>Torque (N m)</th><th>Turns</th><th></th></tr></thead><tbody></tbody></table></div><p class="bt-note">Torque = weight × distance from the pivot. Weight = m × 9.8 N per kg. Distances to the left of the centre are negative.</p>';
var svg=root.querySelector('#msv'),tb=root.querySelector('#mtb tbody'),R=function(i){return root.querySelector('#'+i)};
function setup(i){cur=i;var m=M[i];st={W:[],piv:m.p0||0,stock:JSON.parse(JSON.stringify(m.stock))};m.locked.forEach(function(w){st.W.push({m:w.m,x:w.x,lock:1,icon:w.icon})});ang=0;
 R('mt').innerHTML='<b>'+m.name+'.</b> '+m.task;R('mp').hidden=!m.pivotMove;R('mps').value=st.piv;BT.tabs(root.querySelector('.bt-miss'),M,cur,setup,M.map(function(_,k){return done[k]}));update()}
function used(mm){return st.W.filter(function(w){return !w.lock&&w.m==mm}).length}
function calc(){var p=st.piv,L=0,Rr=0,net=0,rows=[],nL=0,nR=0,n=0;
 var all=[{m:PM,x:0,plank:1}].concat(st.W);
 all.forEach(function(w){var d=Math.round((w.x-p)*100)/100,t=w.m*G*d;net+=t;if(!w.plank&&!w.lock){n++}if(!w.plank){if(w.x<p-1e-9)nL++;else if(w.x>p+1e-9)nR++}
  if(t<0)L+=-t;else Rr+=t;rows.push({w:w,d:d,t:t})});
 return {rows:rows,L:L,Rr:Rr,net:net,bal:Math.abs(net)<0.05,n:n,nl:nL,nr:nR}}
function status(){var c=calc();var s={bal:c.bal,n:c.n,L:0,R:0};st.W.forEach(function(w){if(w.lock)return;if(w.x<st.piv-1e-9)s.L++;else if(w.x>st.piv+1e-9)s.R++});return {c:c,s:s}}
function ICON(w,xx,y,h){var t='';
 if(w.icon=='cat'){var by=y+h-12;t='<g><path d="M'+(xx-12)+' '+(by+2)+' q-14 -2 -12 -16" fill="none" stroke="#e08a2e" stroke-width="5" stroke-linecap="round"/><ellipse cx="'+xx+'" cy="'+by+'" rx="15" ry="11" fill="#f0a24a" stroke="#a8601a" stroke-width="1.5"/><circle cx="'+(xx+10)+'" cy="'+(by-12)+'" r="9" fill="#f0a24a" stroke="#a8601a" stroke-width="1.5"/><path d="M'+(xx+3)+' '+(by-18)+' l2 -8 l6 5z M'+(xx+13)+' '+(by-20)+' l5 -6 l1 9z" fill="#f0a24a" stroke="#a8601a" stroke-width="1.3"/><circle cx="'+(xx+8)+'" cy="'+(by-13)+'" r="1.6" fill="#222"/><circle cx="'+(xx+14)+'" cy="'+(by-13)+'" r="1.6" fill="#222"/><path d="M'+(xx+9)+' '+(by-9)+' q2 2 4 0" fill="none" stroke="#222" stroke-width="1.2"/><path d="M'+(xx-6)+' '+(by-4)+' q4 4 8 0 M'+(xx+2)+' '+(by-4)+' q4 4 8 0" fill="none" stroke="#a8601a" stroke-width="1.2"/></g>'}
 else if(w.icon=='crate'){t='<g><rect x="'+(xx-19)+'" y="'+(y+8)+'" width="38" height="'+(h-8)+'" rx="3" fill="#c98f4a" stroke="#7a5224" stroke-width="2"/><path d="M'+(xx-19)+' '+(y+8)+' L'+(xx+19)+' '+(y+h)+' M'+(xx+19)+' '+(y+8)+' L'+(xx-19)+' '+(y+h)+'" stroke="#7a5224" stroke-width="2"/><rect x="'+(xx-19)+'" y="'+(y+8)+'" width="38" height="5" fill="#7a5224"/></g>'}
 else if(w.icon=='kid'){t='<g><circle cx="'+xx+'" cy="'+(y+8)+'" r="7" fill="#f2c9a0" stroke="#8a5a2a" stroke-width="1.3"/><path d="M'+(xx-7)+' '+(y+6)+' q7 -9 14 0z" fill="#3a2a1a"/><circle cx="'+(xx-2.5)+'" cy="'+(y+9)+'" r="1" fill="#222"/><circle cx="'+(xx+2.5)+'" cy="'+(y+9)+'" r="1" fill="#222"/><path d="M'+(xx-2)+' '+(y+12)+' q2 1.6 4 0" fill="none" stroke="#a33" stroke-width="1"/><rect x="'+(xx-8)+'" y="'+(y+15)+'" width="16" height="13" rx="4" fill="#d9092c" stroke="#8a0a1c" stroke-width="1.3"/><rect x="'+(xx-6)+'" y="'+(y+27)+'" width="5" height="'+(h-27)+'" fill="#2b4a7a"/><rect x="'+(xx+1)+'" y="'+(y+27)+'" width="5" height="'+(h-27)+'" fill="#2b4a7a"/></g>'}
 else if(w.icon=='ball'){var cy=y+h-12;t='<g><circle cx="'+xx+'" cy="'+cy+'" r="11" fill="#fff" stroke="#333" stroke-width="1.6"/><polygon points="'+xx+','+(cy-5)+' '+(xx+5)+','+(cy-1.5)+' '+(xx+3)+','+(cy+4)+' '+(xx-3)+','+(cy+4)+' '+(xx-5)+','+(cy-1.5)+'" fill="#333"/><path d="M'+xx+' '+(cy-5)+' v-6 M'+(xx+5)+' '+(cy-1.5)+' l6 -2 M'+(xx+3)+' '+(cy+4)+' l4 5 M'+(xx-3)+' '+(cy+4)+' l-4 5 M'+(xx-5)+' '+(cy-1.5)+' l-6 -2" stroke="#333" stroke-width="1.3"/></g>'}
 return t+BT.t(xx,y-2,w.m+' kg',12,'#3a2a1a')}
function BLOCK(w,xx,y){var c=COL[w.m]||'#555',h=28;return '<g><path d="M'+(xx-9)+' '+(y+7)+' q0 -8 9 -8 q9 0 9 8" fill="none" stroke="#555" stroke-width="3"/><path d="M'+(xx-17)+' '+(y+26)+' l3 -17 q1 -3 4 -3 h20 q3 0 4 3 l3 17z" fill="'+c+'" stroke="rgba(0,0,0,.45)" stroke-width="1.5"/><ellipse cx="'+(xx-6)+'" cy="'+(y+11)+'" rx="5" ry="2.5" fill="#fff" opacity=".35"/><text x="'+xx+'" y="'+(y+22)+'" text-anchor="middle" font-size="12" font-weight="800" fill="#fff" pointer-events="none">'+w.m+' kg</text></g>'}
function draw(){var c=calc(),o=BT.defs('m'),p=st.piv,px=CX+p*S;
 o+='<rect x="0" y="0" width="640" height="236" fill="url(#msky)"/>'+BT.sun(580,44)+BT.cloud(110,50,1.2)+BT.cloud(330,34,.9)+BT.cloud(470,70,.7);
 o+='<rect x="0" y="226" width="640" height="38" fill="url(#mgrass)"/><path d="M0 226 q20 -8 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" fill="#7bc357"/>';
 o+='<ellipse cx="'+px+'" cy="'+(BY+80)+'" rx="40" ry="6" fill="rgba(0,0,0,.22)"/>';
 o+='<g id="piv" '+(M[cur].pivotMove?'style="cursor:ew-resize"':'')+'><polygon points="'+px+','+(BY+4)+' '+(px-30)+','+(BY+80)+' '+(px+30)+','+(BY+80)+'" fill="#8a5a2a" stroke="#4a2f12" stroke-width="2.5"/><polygon points="'+px+','+(BY+12)+' '+(px-20)+','+(BY+76)+' '+(px-6)+','+(BY+76)+'" fill="#a7743a" opacity=".6"/><circle cx="'+px+'" cy="'+(BY+8)+'" r="6" fill="#c9ced3" stroke="#555" stroke-width="2"/></g>';
 if(M[cur].pivotMove)o+=BT.t(px,BY+100,'drag me',11,'#3a5a2a');
 o+='<g transform="rotate('+ang.toFixed(2)+' '+px+' '+BY+')">';
 o+='<rect x="'+(CX-HALF*S)+'" y="'+(BY-8)+'" width="'+(2*HALF*S)+'" height="16" rx="5" fill="url(#mwood)" stroke="#7a5224" stroke-width="2.5"/>';
 for(var g=-HALF*S+20;g<HALF*S;g+=46)o+='<path d="M'+(CX+g)+' '+(BY-3)+' q10 -2 22 0" fill="none" stroke="#9a6a30" stroke-width="1" opacity=".7"/>';
 o+='<circle cx="'+(CX-HALF*S+9)+'" cy="'+BY+'" r="2.4" fill="#6a4a22"/><circle cx="'+(CX+HALF*S-9)+'" cy="'+BY+'" r="2.4" fill="#6a4a22"/>';
 for(var k=-20;k<=20;k+=5){var xx=CX+k/10*S;o+='<line x1="'+xx+'" y1="'+(BY+8)+'" x2="'+xx+'" y2="'+(BY+14)+'" stroke="#7a5224" stroke-width="1.5"/>'+BT.t(xx,BY+27,k/10,11,'#6b5a3a',null,600)}
 o+='<rect x="'+(CX-24)+'" y="'+(BY-8)+'" width="48" height="16" rx="3" fill="#f6e6c8" stroke="#7a5224" stroke-width="1.5"/><text x="'+CX+'" y="'+(BY+4)+'" text-anchor="middle" font-size="10" font-weight="800" fill="#3a2a1a">plank '+PM+' kg</text>';
 var stack={};st.W.forEach(function(w,i){var key=w.x.toFixed(1);stack[key]=(stack[key]||0);var h=w.icon?(w.icon=='cat'?38:(w.icon=='ball'?30:42)):28,y=BY-8-(stack[key]+1)*(w.icon?44:28)+(w.icon?(44-h):0);stack[key]++;var xx=CX+w.x*S;
  o+='<g data-i="'+i+'" '+(w.lock?'':'style="cursor:grab"')+'>'+(w.icon?ICON(w,xx,y,h):BLOCK(w,xx,y))+'<rect x="'+(xx-20)+'" y="'+(y-12)+'" width="40" height="'+(h+14)+'" fill="transparent"/></g>'});
 o+='</g>';
 o+='<rect x="8" y="264" width="624" height="62" rx="12" fill="#f2e2c4" stroke="#b98a4c" stroke-width="2"/><rect x="8" y="264" width="624" height="8" rx="4" fill="#d9bb86"/>'+BT.t(20,282,'Tray: drag a block onto the beam, or tap it',12,'#6b5a3a','start',600);
 var ks=Object.keys(M[cur].stock).map(Number).sort(function(a,b){return a-b}),tx=44;
 ks.forEach(function(mm){var left=M[cur].stock[mm]-used(mm);o+='<g data-t="'+mm+'" style="cursor:'+(left>0?'grab':'not-allowed')+'" opacity="'+(left>0?1:.3)+'">'+BLOCK({m:mm},tx+17,284)+'<rect x="'+tx+'" y="284" width="40" height="34" fill="transparent"/>'+BT.t(tx+58,310,'×'+left,13,'#6b5a3a','start')+'</g>';tx+=112});
 if(!ks.length)o+=BT.t(40,304,'No blocks to add in this challenge.',14,'#6b5a3a','start',600);
 if(drag)o+='<g pointer-events="none" opacity=".9">'+BLOCK({m:drag.m},drag.px,drag.py-14)+'</g>';
 svg.innerHTML=o}
function table(){var c=calc();tb.innerHTML=c.rows.map(function(r,i){var w=r.w,side=r.t<-1e-9?'anticlockwise':(r.t>1e-9?'clockwise':'—');
  var pos=w.plank?'0.0 (centre)':(w.lock?BT.f(w.x,1)+' (fixed)':'<input type="number" min="-2" max="2" step="0.1" value="'+BT.f(w.x,1)+'" data-i="'+(i-1)+'" aria-label="Position of the '+w.m+' kg block" style="width:84px">');
  return '<tr><td>'+w.m+' kg'+(w.plank?' plank':'')+'</td><td>'+pos+'</td><td>'+BT.f(Math.abs(r.d),1)+'</td><td>'+BT.f(Math.abs(r.t),1)+'</td><td>'+side+'</td><td>'+((w.plank||w.lock)?'':'<button class="bt-small" data-r="'+(i-1)+'" type="button">Remove</button>')+'</td></tr>'}).join('')}
function read(){var x=status(),c=x.c,ok=M[cur].ok(x.s);var h='Anticlockwise torque: <b>'+BT.f(c.L,1)+' N m</b><br>Clockwise torque: <b>'+BT.f(c.Rr,1)+' N m</b><br>Net: <b>'+BT.f(c.net,1)+' N m</b> → '+(c.bal?'<b>balanced</b>':(c.net>0?'tips clockwise (right side down)':'tips anticlockwise (left side down)'));
 var box=R('mr');box.className='bt-box';
 if(ok){box.className+=' bt-ok';h+='<br>✓ Challenge done. '+M[cur].why;if(!done[cur]){done[cur]=1;BT.store('kisb-bt-moments',done);setTimeout(function(){BT.burst(svg,CX,120)},50);BT.tabs(root.querySelector('.bt-miss'),M,cur,setup,M.map(function(_,k){return done[k]}))}}
 else if(c.bal&&cur!=4)h+='<br>The beam balances, but the challenge asks for something more. Read the task again.';
 box.innerHTML=h}
function update(){var c=calc();tgt=c.bal?0:BT.clamp(c.net/9,-14,14);table();read();if(!raf)raf=requestAnimationFrame(loop);draw()}
function loop(){var d=tgt-ang;if(Math.abs(d)<0.02){ang=tgt;raf=0;draw();return}ang+=d*0.14;draw();raf=requestAnimationFrame(loop)}
svg.addEventListener('pointerdown',function(e){var g=e.target.closest('[data-t],[data-i],#piv');if(!g)return;var q=BT.pt(svg,e);
 if(g.id=='piv'){if(!M[cur].pivotMove)return;drag={piv:1};svg.setPointerCapture(e.pointerId);return}
 if(g.dataset.t){var mm=+g.dataset.t;if(M[cur].stock[mm]-used(mm)<=0)return;drag={m:mm,px:q.x,py:q.y,from:'tray',sx:q.x,sy:q.y}}
 else{var i=+g.dataset.i,w=st.W[i];if(w.lock)return;st.W.splice(i,1);drag={m:w.m,px:q.x,py:q.y,from:'beam'};update()}
 svg.setPointerCapture(e.pointerId);e.preventDefault()});
svg.addEventListener('pointermove',function(e){if(!drag)return;var q=BT.pt(svg,e);if(drag.piv){st.piv=BT.clamp(Math.round((q.x-CX)/S*10)/10,-1.5,1.5);R('mps').value=st.piv;update();return}drag.px=q.x;drag.py=q.y;draw()});
svg.addEventListener('pointerup',function(e){if(!drag)return;var d=drag;drag=null;if(d.piv){update();return}
 var q=BT.pt(svg,e);if(d.from=='tray'&&Math.abs(q.x-d.sx)<8&&Math.abs(q.y-d.sy)<8){st.W.push({m:d.m,x:0.5});update();return}if(q.y<240&&q.y>40&&Math.abs(q.x-CX)<=HALF*S+20){var x=BT.clamp(Math.round((q.x-CX)/S*10)/10,-HALF,HALF);st.W.push({m:d.m,x:x})}update()});
svg.addEventListener('pointercancel',function(){drag=null;update()});
tb.addEventListener('change',function(e){var i=e.target.getAttribute('data-i');if(i==null)return;var v=BT.clamp(Math.round(parseFloat(e.target.value||0)*10)/10,-HALF,HALF);st.W[+i].x=v;update()});
tb.addEventListener('click',function(e){var r=e.target.getAttribute('data-r');if(r==null)return;st.W.splice(+r,1);update()});
R('mps').addEventListener('input',function(){st.piv=+this.value;R('mpv').textContent=BT.f(st.piv,1)+' m';update()});
R('mclr').addEventListener('click',function(){st.W=st.W.filter(function(w){return w.lock});update()});
setup(0);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
