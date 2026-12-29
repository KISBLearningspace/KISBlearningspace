/* Build and test: build a parabola from its roots (quadratic equations) */
(function(){function init(){
var root=document.querySelector('.kapp[data-app="quad"]');if(!root)return;
var M=[
 {name:'1 Roots',task:'Build a parabola that crosses the x-axis at <b>x = −2</b> and <b>x = 4</b>. Drag the two green dots, or use the sliders.',pts:[{x:-2,y:0,t:'root'},{x:4,y:0,t:'root'}],
  need:function(f){return near(f,-2,0)&&near(f,4,0)},why:'A parabola with roots −2 and 4 is y = a(x + 2)(x − 4). The roots are where each bracket is zero.'},
 {name:'2 Hit the star',task:'Keep the roots at −2 and 4. Now choose <b>a</b> so the curve also goes through the <b>star at (1, −9)</b>.',pts:[{x:-2,y:0,t:'root'},{x:4,y:0,t:'root'},{x:1,y:-9,t:'star'}],
  need:function(f){return near(f,-2,0)&&near(f,4,0)&&near(f,1,-9)},why:'Put x = 1 into a(x + 2)(x − 4): a × 3 × (−3) = −9a. For −9a = −9 we need a = 1.'},
 {name:'3 Arch bridge',task:'An arch starts on the ground at <b>x = −4</b>, ends at <b>x = 4</b>, and is <b>6 m high</b> in the middle. Build it. The arch must open downwards.',pts:[{x:-4,y:0,t:'root'},{x:4,y:0,t:'root'},{x:0,y:6,t:'star'}],
  need:function(f){return near(f,-4,0)&&near(f,4,0)&&near(f,0,6)},why:'At x = 0: a × 4 × (−4) = −16a = 6, so a = −0.375. A negative a makes the arch open downwards.'},
 {name:'4 Fountain',task:'Water leaves at <b>(0, 0)</b> and lands at <b>(8, 0)</b>. It must <b>clear the wall at x = 6</b> (height 2.2 m) and <b>stay under the ceiling at 6 m</b>. Many answers work. Find one.',pts:[{x:0,y:0,t:'root'},{x:8,y:0,t:'root'}],wall:{x:6,h:2.2},ceil:6,
  need:function(f){var best=-1e9;for(var x=0;x<=8;x+=0.05)best=Math.max(best,f(x));return near(f,0,0)&&near(f,8,0)&&f(6)>=2.2&&best<=6.01},why:'The best a has −0.375 ≤ a ≤ −0.183. Steeper (more negative) hits the ceiling. Flatter hits the wall.'},
 {name:'5 Free play',task:'Make the parabola open up, then down. What does the discriminant tell you about the roots? Can you make a parabola with <b>no</b> roots? (Hint: try a quadratic where both roots are the same, then think about moving it.)',pts:[],free:1,need:function(){return false},why:''}
];
function near(f,x,y){return Math.abs(f(x)-y)<0.25}
var cur=0,p=-2,q=4,a=1,done=BT.store('kisb-bt-quad')||{},drag=null;
root.innerHTML='<div class="bt-miss" role="group" aria-label="Challenges"></div><div class="bt-task" id="qt"></div><div class="bt-grid"><div><svg id="qsv" viewBox="0 0 640 360" role="img" aria-label="Graph of a parabola built from two roots and a stretch factor"></svg></div><div class="bt-side"><div class="bt-box"><div class="bt-eq" id="qf"></div><div class="sl"><b>a</b><input id="qa" type="range" min="-2" max="2" step="0.125" value="1" aria-label="a"><output id="qav"></output></div><div class="sl"><b>p</b><input id="qp" type="range" min="-8" max="8" step="0.5" value="-2" aria-label="first root p"><output id="qpv"></output></div><div class="sl"><b>q</b><input id="qq" type="range" min="-8" max="8" step="0.5" value="4" aria-label="second root q"><output id="qqv"></output></div></div><div class="bt-box" id="qr" role="status" aria-live="polite"></div></div></div><p class="bt-note">Factor form: y = a(x − p)(x − q). The roots are x = p and x = q. Expanded: y = ax² − a(p + q)x + a p q.</p>';
var svg=root.querySelector('#qsv'),Q=function(i){return root.querySelector('#'+i)},GR=BT.graph(-8,8,-12,12,640,360,38);
function fx(x){return a*(x-p)*(x-q)}
function setup(i){cur=i;var m=M[i];Q('qt').innerHTML='<b>'+m.name+'.</b> '+m.task;a=1;p=-1;q=3;if(i==1){a=0.5;p=-2;q=4}if(i==2){a=1;p=-3;q=3}if(i==3){p=1;q=7;a=-0.25}if(i==4){a=1;p=-1;q=3}
 Q('qa').value=a;Q('qp').value=p;Q('qq').value=q;BT.tabs(root.querySelector('.bt-miss'),M,cur,setup,M.map(function(_,k){return done[k]}));upd()}
function sg(n,d){return (n<0?'− ':'+ ')+BT.f(Math.abs(n),d==null?2:d).replace(/\.?0+$/,'')}
function num(n){return BT.f(n,3).replace(/\.?0+$/,'').replace('-','−')}
function upd(){Q('qav').textContent=num(a);Q('qpv').textContent=num(p);Q('qqv').textContent=num(q);
 Q('qf').innerHTML='y = '+(a==1?'':(a==-1?'−':num(a)))+'(x '+(p>=0?'− '+num(p):'+ '+num(-p))+')(x '+(q>=0?'− '+num(q):'+ '+num(-q))+')';
 var b=-a*(p+q),c=a*p*q,D=b*b-4*a*c,vx=(p+q)/2,vy=fx(vx),m=M[cur],ok=!m.free&&m.need(fx)&&(cur!=2||a<0)&&(cur!=3||a<0);
 var h='Expanded: <b>y = '+(a==1?'':(a==-1?'−':num(a)))+'x² '+sg(b)+'x '+sg(c)+'</b><br>Discriminant Δ = b² − 4ac = ('+num(b)+')² − 4(' +num(a)+')('+num(c)+') = <b>'+num(D)+'</b><br>Vertex: <b>('+num(vx)+', '+num(vy)+')</b>';
 if(m.free)h+='<br>'+(D>0?'Δ > 0: two roots':(D==0?'Δ = 0: one repeated root':'Δ < 0: no real roots'));
 var box=Q('qr');box.className='bt-box';if(ok){box.className+=' bt-ok';h+='<br>✓ Challenge done. '+m.why;if(!done[cur]){done[cur]=1;BT.store('kisb-bt-quad',done);setTimeout(function(){BT.burst(svg,GR.X((p+q)/2),GR.Y(fx((p+q)/2)))},50);BT.tabs(root.querySelector('.bt-miss'),M,cur,setup,M.map(function(_,k){return done[k]}))}}
 box.innerHTML=h;draw()}
function scene(){var X=GR.X,Y=GR.Y,L=X(-8),R=X(8),T=Y(12),B=Y(-12),y0=Y(0),o=BT.defs('q');
 o+='<rect x="'+L+'" y="'+T+'" width="'+(R-L)+'" height="'+(B-T)+'" fill="url(#qsky)"/>'+BT.cloud(X(-5.5),Y(10),1)+BT.cloud(X(4.5),Y(9),.8)+BT.sun(X(6.8),Y(10.2));
 var pts=[];for(var x=-8;x<=8.01;x+=.25)pts.push(x);
 if(cur==2){ // arch bridge over a river
  o+='<rect x="'+L+'" y="'+y0+'" width="'+(R-L)+'" height="'+(B-y0)+'" fill="url(#qwater)"/>';
  o+='<rect x="'+L+'" y="'+y0+'" width="'+(X(-4)-L)+'" height="'+(B-y0)+'" fill="url(#qgrass)"/><rect x="'+X(4)+'" y="'+y0+'" width="'+(R-X(4))+'" height="'+(B-y0)+'" fill="url(#qgrass)"/>';
  for(var w=0;w<6;w++)o+='<path d="M'+(X(-3.6)+w*60)+' '+(Y(-4-w%3*2))+' q10 -5 20 0 t20 0" fill="none" stroke="#fff" stroke-width="2" opacity=".6"/>';
  if(a<0&&p!=q){var lo=Math.min(p,q),hi=Math.max(p,q),d='M'+X(lo)+' '+y0;for(var x=lo;x<=hi+.001;x+=.1)d+=' L'+X(x)+' '+Y(fx(x));d+=' L'+X(hi)+' '+y0+'z';o+='<path d="'+d+'" fill="#c9bfae" stroke="#8a7a60" stroke-width="2" opacity=".85"/>'}
  o+='<rect x="'+L+'" y="'+(y0-9)+'" width="'+(R-L)+'" height="9" fill="#555a60"/><path d="M'+L+' '+(y0-5)+' H'+R+'" stroke="#f2d04a" stroke-width="1.6" stroke-dasharray="10 8"/>';
  o+='<g transform="translate('+X(-6.3)+','+(y0-9)+')"><rect x="-17" y="-15" width="34" height="9" rx="3" fill="#d9092c"/><path d="M-9 -15 l4 -7 h10 l5 7z" fill="#e9eef2" stroke="#d9092c"/><circle cx="-9" cy="-5" r="4" fill="#222"/><circle cx="9" cy="-5" r="4" fill="#222"/></g>'}
 else if(cur==3){ // fountain
  o+='<rect x="'+L+'" y="'+y0+'" width="'+(R-L)+'" height="'+(B-y0)+'" fill="url(#qgrass)"/>';
  o+='<path d="M'+(X(-1.2))+' '+(y0+2)+' q'+(X(4.6)-X(-1.2)+6)+' 46 '+(X(9.2)-X(-1.2))+' 0 q-20 -8 -'+(X(9.2)-X(-1.2)-10)+' 0z" fill="url(#qwater)" stroke="#8a7a60" stroke-width="3"/>';
  o+='<rect x="'+(X(0)-6)+'" y="'+(y0-6)+'" width="12" height="12" rx="3" fill="#8a8f96" stroke="#555" stroke-width="1.5"/>';
  var gx=X(6),gt=Y(2.2);o+='<rect x="'+(gx-7)+'" y="'+gt+'" width="14" height="'+(y0-gt)+'" fill="#b4562e" stroke="#6e2f14" stroke-width="1.5"/>';for(var r=0;r<5;r++)o+='<path d="M'+(gx-7)+' '+(gt+r*((y0-gt)/5))+' h14" stroke="#e6c3a8" stroke-width="1"/>';
  o+='<rect x="'+L+'" y="'+Y(6)+'" width="'+(R-L)+'" height="'+(Y(6)-Y(6.6)+6)+'" fill="#bfe3f7" opacity=".5" stroke="#6fb1d8" stroke-width="1" />'}
 else{o+='<rect x="'+L+'" y="'+y0+'" width="'+(R-L)+'" height="'+(B-y0)+'" fill="url(#qgrass)" opacity=".75"/><rect x="'+L+'" y="'+(y0-3)+'" width="'+(R-L)+'" height="5" fill="#5aa13c"/>'}
 return o}
function draw(){var m=M[cur],o=scene()+GR.axes(2);
 if(m.wall){o+='<rect x="'+(GR.X(m.wall.x)-4)+'" y="'+GR.Y(m.wall.h)+'" width="8" height="'+(GR.Y(0)-GR.Y(m.wall.h))+'" fill="#8a6a3a"/><text x="'+GR.X(m.wall.x)+'" y="'+(GR.Y(m.wall.h)-6)+'" text-anchor="middle" font-size="12" fill="#3a2a1a" font-weight="700">wall 2.2 m</text>'}
 if(m.ceil)o+='<line x1="'+GR.X(-8)+'" y1="'+GR.Y(m.ceil)+'" x2="'+GR.X(8)+'" y2="'+GR.Y(m.ceil)+'" stroke="#8a3fb0" stroke-width="3" stroke-dasharray="7 5"/><text x="'+GR.X(-7.8)+'" y="'+(GR.Y(m.ceil)-6)+'" font-size="12" fill="#8a3fb0">ceiling 6 m</text>';
 m.pts.forEach(function(t){if(t.t=='star')o+='<text x="'+GR.X(t.x)+'" y="'+(GR.Y(t.y)+8)+'" text-anchor="middle" font-size="26" fill="#e5ac43" stroke="#8a6a3a" stroke-width=".8">★</text><text x="'+(GR.X(t.x)+16)+'" y="'+(GR.Y(t.y)-6)+'" font-size="12" fill="#6b5a3a">('+t.x+', '+t.y+')</text>';else o+='<circle cx="'+GR.X(t.x)+'" cy="'+GR.Y(t.y)+'" r="7" fill="none" stroke="#2e8b57" stroke-width="2.5" stroke-dasharray="3 2"/>'});
 o+=GR.curve(fx,cur==3?'#2a9be0':'#1f6fb5',cur==3?6:4);if(cur==3)o+=GR.curve(fx,'#e8f7ff',2,'2 7');
 o+='<circle id="hp" cx="'+GR.X(p)+'" cy="'+GR.Y(0)+'" r="9" fill="#2e8b57" stroke="#fff" stroke-width="2.5" style="cursor:ew-resize"/><circle id="hq" cx="'+GR.X(q)+'" cy="'+GR.Y(0)+'" r="9" fill="#2e8b57" stroke="#fff" stroke-width="2.5" style="cursor:ew-resize"/><text x="'+GR.X(p)+'" y="'+(GR.Y(0)+26)+'" text-anchor="middle" font-size="12" font-weight="700" fill="#2e8b57">p</text><text x="'+GR.X(q)+'" y="'+(GR.Y(0)+26)+'" text-anchor="middle" font-size="12" font-weight="700" fill="#2e8b57">q</text>';
 svg.innerHTML=o}
svg.addEventListener('pointerdown',function(e){var t=e.target.id;if(t!='hp'&&t!='hq')return;drag=t;svg.setPointerCapture(e.pointerId);e.preventDefault()});
svg.addEventListener('pointermove',function(e){if(!drag)return;var v=BT.clamp(Math.round(GR.ix(BT.pt(svg,e).x)*2)/2,-8,8);if(drag=='hp'){p=v;Q('qp').value=v}else{q=v;Q('qq').value=v}upd()});
svg.addEventListener('pointerup',function(){drag=null});svg.addEventListener('pointercancel',function(){drag=null});
Q('qa').oninput=function(){a=+this.value;upd()};Q('qp').oninput=function(){p=+this.value;upd()};Q('qq').oninput=function(){q=+this.value;upd()};
setup(0);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
