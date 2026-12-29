/* Build and test: match the target curve (transformations of functions) */
(function(){function init(){
var root=document.querySelector('.kapp[data-app="transform"]');if(!root)return;
var PAR=[{n:'x²',f:function(x){return x*x}},{n:'x³',f:function(x){return x*x*x}},{n:'|x|',f:Math.abs},{n:'√x',f:function(x){return Math.sqrt(x)}}];
var M=[
 {name:'1 Shift',task:'The dashed grey curve is the target. Which parent function is it? Choose the parent, then move the blue curve on top of it.',t:{par:0,a:2,b:1,p:1,q:1},why:'The target is y = (x − 2)² + 1: the parent x² moved 2 to the right (a = 2) and 1 up (b = 1).'},
 {name:'2 Stretch and flip',task:'Match the target. Watch which way it opens, and how narrow it is.',t:{par:0,a:0,b:3,p:-2,q:1},why:'The target is y = −2x² + 3. The −2 flips the curve over and makes it 2 times steeper. The +3 moves it up.'},
 {name:'3 A mix',task:'Match this target. It uses a shift in both directions and a stretch.',t:{par:2,a:-3,b:-2,p:0.5,q:1},why:'The target is y = 0.5|x + 3| − 2. In g(x) = p f(q(x − a)) + b, x + 3 means a = −3. The 0.5 makes it wider (a squash).'},
 {name:'4 Cubic',task:'Match the target. A cubic that goes down as x goes up has been reflected.',t:{par:1,a:1,b:2,p:-1,q:1},why:'The target is y = −(x − 1)³ + 2. You can also get it with q = −1, because reflecting in the y-axis flips an odd function.'},
 {name:'5 Reflect the root',task:'Match the target. It starts on the right side of the y-axis… or does it?',t:{par:3,a:0,b:1,p:1,q:-1},why:'The target is y = √(−x) + 1. The q = −1 reflects the graph in the y-axis, so it now lives on the left. The +1 moves it up.'},
 {name:'6 Free play',task:'Try anything. Which parameters change the x-values of every point? Which change the y-values? (Look at where the orange point goes.)',free:1}
];
var cur=0,P={par:0,a:0,b:0,p:1,q:1},done=BT.store('kisb-bt-transform')||{};
root.innerHTML='<div class="bt-miss" role="group" aria-label="Challenges"></div><div class="bt-task" id="tt"></div><div class="bt-grid"><div><svg id="tsv" viewBox="0 0 640 360" role="img" aria-label="Graph with a target curve and your curve"></svg></div><div class="bt-side"><div class="bt-box"><label for="tpar">Parent function f(x)</label><select id="tpar"></select><div class="bt-eq" id="tf"></div><div class="sl"><b>a</b><input id="ta" type="range" min="-5" max="5" step="0.5" value="0" aria-label="a, shift right"><output id="tav"></output></div><div class="sl"><b>b</b><input id="tb" type="range" min="-5" max="5" step="0.5" value="0" aria-label="b, shift up"><output id="tbv"></output></div><div class="sl"><b>p</b><input id="tp" type="range" min="-3" max="3" step="0.5" value="1" aria-label="p, vertical stretch"><output id="tpv"></output></div><div class="sl"><b>q</b><input id="tq" type="range" min="-3" max="3" step="0.5" value="1" aria-label="q, horizontal stretch"><output id="tqv"></output></div></div><div class="bt-box" id="tr" role="status" aria-live="polite"></div></div></div><p class="bt-note">g(x) = p · f( q (x − a) ) + b. a moves the graph right, b moves it up, p stretches it up and down (a negative p flips it over), q stretches it left and right (a negative q flips it in the y-axis).</p>';
var svg=root.querySelector('#tsv'),T=function(i){return root.querySelector('#'+i)},GR=BT.graph(-8,8,-8,8,640,360,38);
T('tpar').innerHTML=PAR.map(function(r,i){return '<option value="'+i+'">'+r.n+'</option>'}).join('');
function g(S,x){return S.p*PAR[S.par].f(S.q*(x-S.a))+S.b}
function setup(i){cur=i;T('tt').innerHTML='<b>'+M[i].name+'.</b> '+M[i].task;P={par:0,a:0,b:0,p:1,q:1};sync();BT.tabs(root.querySelector('.bt-miss'),M,cur,setup,M.map(function(_,k){return done[k]}));upd()}
function sync(){T('tpar').value=P.par;T('ta').value=P.a;T('tb').value=P.b;T('tp').value=P.p;T('tq').value=P.q}
function nn(v){return BT.f(v,1).replace(/\.0$/,'').replace('-','−')}
function match(){var t=M[cur].t;if(!t)return false;var n=0,bad=0;for(var x=-6;x<=6;x+=0.25){var u=g(t,x),v=g(P,x),fu=isFinite(u),fv=isFinite(v);if(fu!=fv){bad++;continue}if(fu&&Math.abs(u-v)>0.15)bad++;n++}return bad==0&&n>10}
function upd(){['a','b','p','q'].forEach(function(k){T('t'+k+'v').textContent=nn(P[k])});var f=PAR[P.par].n;
 var inner=(P.q==1?'':(P.q==-1?'−':nn(P.q)))+'(x '+(P.a>=0?'− '+nn(P.a):'+ '+nn(-P.a))+')';
 T('tf').innerHTML='g(x) = '+(P.p==1?'':(P.p==-1?'−':nn(P.p)))+' f( '+inner+' ) '+(P.b>=0?'+ '+nn(P.b):'− '+nn(-P.b))+'<br><small>with f(x) = '+f+'</small>';
 var box=T('tr'),h='',ok=!M[cur].free&&match();box.className='bt-box';
 h='Point (1, f(1)) on the parent moves to <b>('+nn(P.a+1/P.q)+', '+nn(P.p*PAR[P.par].f(1)+P.b)+')</b>.';
 if(ok){box.className+=' bt-ok';h+='<br>✓ Matched! '+M[cur].why;if(!done[cur]){done[cur]=1;BT.store('kisb-bt-transform',done);setTimeout(function(){BT.burst(svg,GR.X(0),GR.Y(0))},50);BT.tabs(root.querySelector('.bt-miss'),M,cur,setup,M.map(function(_,k){return done[k]}))}}
 else if(!M[cur].free)h+='<br>Not yet. Look at where the curves differ: shift first, then stretch.';
 box.innerHTML=h;draw()}
function scene(){var X=GR.X,Y=GR.Y,L=X(-8),R=X(8),T=Y(8),B=Y(-8),o=BT.defs('t');
 o+='<rect x="'+L+'" y="'+T+'" width="'+(R-L)+'" height="'+(B-T)+'" fill="url(#tsky)"/>'+BT.sun(X(-6.9),Y(6.6))+BT.cloud(X(-2.5),Y(6.8),.9)+BT.cloud(X(1.5),Y(5.4),.7);
 o+='<rect x="'+L+'" y="'+Y(-7)+'" width="'+(R-L)+'" height="'+(B-Y(-7))+'" fill="url(#tgrass)"/>';return o}
function ball(cx,cy,r,col,ghost){var e=ghost?' opacity=".5"':'';return '<g'+e+'><circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+col+'" stroke="#fff" stroke-width="2.5"/><circle cx="'+(cx-r*.35)+'" cy="'+(cy-r*.35)+'" r="'+(r*.28)+'" fill="#fff" opacity=".55"/>'+(ghost?'':'<circle cx="'+(cx-4)+'" cy="'+(cy+1)+'" r="2" fill="#222"/><circle cx="'+(cx+5)+'" cy="'+(cy+1)+'" r="2" fill="#222"/><path d="M'+(cx-4)+' '+(cy+7)+' q4.5 4 9 0" fill="none" stroke="#222" stroke-width="1.6" stroke-linecap="round"/>')+'</g>'}
function draw(){var o=scene()+GR.axes(2),m=M[cur];
 if(m.t)o+=GR.curve(function(x){return g(m.t,x)},'#8a8f96',4,'8 6');
 o+=GR.curve(function(x){return g(P,x)},'#1f6fb5',4);
 var f0=PAR[P.par];o+='<circle cx="'+GR.X(1)+'" cy="'+GR.Y(f0.f(1))+'" r="6" fill="#c2571a" stroke="#fff" stroke-width="2"/>'+ball(GR.X(P.a+1/P.q),GR.Y(P.p*f0.f(1)+P.b),13,'#2e8b57')+BT.t(GR.X(P.a+1/P.q),GR.Y(P.p*f0.f(1)+P.b)-20,'moved point',11,'#1d5a3a');
 o+=GR.curve(function(x){return f0.f(x)},'#c2571a',1.6,'3 4');
 o+='<rect x="428" y="16" width="200" height="58" rx="10" fill="#fff" opacity=".85"/>'+BT.t(618,32,'grey dashed = target',12,'#5a6068','end',700)+BT.t(618,48,'blue = yours',12,'#1f6fb5','end',700)+BT.t(618,64,'orange dots = parent',12,'#c2571a','end',700);
 svg.innerHTML=o}
['a','b','p','q'].forEach(function(k){T('t'+k).oninput=function(){P[k]=+this.value;upd()}});T('tpar').onchange=function(){P.par=+this.value;upd()};
setup(0);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
