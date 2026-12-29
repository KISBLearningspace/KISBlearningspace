/* shared behaviour for every page of KISB Learning Space */
(function(){
var d=document,done={};try{done=JSON.parse(localStorage.getItem('kisb-done')||'{}')||{}}catch(e){}
d.documentElement.classList.add('js');
/* ticks and progress */
d.querySelectorAll('[data-id]').forEach(function(a){if(done[a.dataset.id]){if(a.classList.contains('c')){a.classList.add('done');var s=a.querySelector('.s');if(s)s.textContent='Completed'}else if(a.closest('.path'))a.classList.add('d')}});
/* continue where you left off */
var k=d.getElementById('cont');if(k)try{var l=JSON.parse(localStorage.getItem('kisb:last')||'null'),m=l&&/lessons\/[\w-]+\.html$/.exec(l.u);if(m){k.href=m[0]+'';k.hidden=false;k.textContent='Continue: '+l.title.replace(/^Mathematics – /,'').slice(0,40)}}catch(e){}
/* category pages: #t4 opens one category */
var cats=d.querySelectorAll('.cat');if(cats.length){var show=function(){var h=location.hash.slice(1),on=null;cats.forEach(function(c){var y=c.id===h;c.classList.toggle('on',y);if(y)on=c});d.querySelectorAll('.all').forEach(function(a){a.hidden=!!on});scrollTo(0,0);if(!on&&h){var t=d.getElementById(h);if(t)t.scrollIntoView()}};addEventListener('hashchange',show);show()}
/* filter chips */
d.querySelectorAll('.chips[data-f]').forEach(function(c){c.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;c.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});d.querySelectorAll('[data-g]').forEach(function(s){s.hidden=b.value&&s.dataset.g!==b.value})})});
/* hide a video box when its file is not on the server */
d.querySelectorAll('video').forEach(function(v){var h=function(){(v.closest('.vid,.zvid,figure,details')||v.parentElement).hidden=true};v.addEventListener('error',h);v.querySelectorAll('source').forEach(function(q){q.addEventListener('error',h)});if(v.error||v.networkState===3)h()});
/* the site has Subjects and Games only */
d.querySelectorAll('a[href$="courses.html"]').forEach(function(x){if(x.nextSibling&&x.nextSibling.nodeType===3)x.nextSibling.textContent='';x.remove()});
var mk=function(t,c,h){var e=d.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
var smooth=function(e){e.scrollIntoView({behavior:'smooth'})};
/* a part that stays closed until the title is clicked */
function fold(sec){var h=sec.querySelector('h2');if(!h)return;var w=mk('div','fb');while(h.nextSibling)w.appendChild(h.nextSibling);w.hidden=true;sec.appendChild(w);sec.classList.add('fold');h.onclick=null;var b=mk('button','fbt');b.type='button';b.setAttribute('aria-expanded','false');while(h.firstChild)b.appendChild(h.firstChild);h.appendChild(b);b.onclick=function(e){e.stopPropagation();w.hidden=!w.hidden;b.setAttribute('aria-expanded',!w.hidden)}}
/* lesson video at the top of Engage: switched off until the YouTube channel is ready (set to true to show it again) */
var SHOW_VIDEO=false;if(!SHOW_VIDEO)d.querySelectorAll('.z #engage .vidw').forEach(function(v){v.remove()});
/* menu: Famous scientists after My review; the old Mathematicians link leaves the footer */
(function(){var n=d.querySelector('header.site .mnav'),r=n&&n.querySelector('a[href$="review.html"]');if(r&&!n.querySelector('a[href$="scientists.html"]')){var a=mk('a','','Famous scientists');a.href=r.getAttribute('href').replace('review.html','scientists.html');r.after(a)}
d.querySelectorAll('footer.site a[href$="mathematicians.html"]').forEach(function(x){x.remove()})})();
/* footer: short copyright line. Physics lessons: no grade range */
(function(){var c=d.getElementById('f-copy');if(c)c.textContent='© '+new Date().getFullYear()+' KISB Learning Space';d.querySelectorAll('.zmeta b').forEach(function(b){if(/^Grades? 10/.test(b.textContent))b.remove()})})();
/* KISB Learning Space pages in the footer */
d.querySelectorAll('footer.site .wrap').forEach(function(w){if(w.querySelector('.kfoot'))return;var n=mk('nav','kfoot','<span>Follow KISB Learning Space</span>'+[['YouTube','https://www.youtube.com/@Kisblearningspace','<rect x="2" y="5" width="20" height="14" rx="4"/><path d="M10 9.200v5.600l5-2.800z" fill="currentColor"/>'],['Instagram','https://www.instagram.com/kisblearningspace','<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M9 6l1.500-2.500h3L15 6"/><circle cx="12" cy="12.500" r="3.500"/>'],['Facebook','https://www.facebook.com/profile.php?id=61597994006922','<circle cx="9" cy="8.500" r="3.500"/><path d="M2.500 19.500c0-4 3-6 6.500-6s6.500 2 6.500 6M16 5.500a3.200 3.200 0 0 1 0 6.200M18 14c2.200.8 3.500 2.600 3.500 5.500"/>']].map(function(x){return '<a href="'+x[1]+'" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+x[2]+'</svg>'+x[0]+'</a>'}).join(''));n.setAttribute('aria-label','KISB Learning Space on social media');w.appendChild(n)});
/* powers after a slanted letter: a real raised number with a small space, so T and 4 do not touch */
var UP={'⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9','⁻':'−','⁺':'+'};
function powers(el){if(!el||el.nodeType!==1||!el.closest('.z')||!/[⁰¹²³⁴⁵⁶⁷⁸⁹]/.test(el.textContent))return;var w=d.createTreeWalker(el,4),L=[],n;while(n=w.nextNode())if(/^[⁻⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹]/.test(n.data)&&!n.parentNode.closest('svg,script,style'))L.push(n);
 L.forEach(function(t){var p=t.previousSibling;while(p&&p.nodeType===1&&!p.matches('i')&&p.lastChild)p=p.lastChild;if(!p||p.nodeType!==1||!p.matches('i'))return;var m=/^[⁻⁺⁰¹²³⁴⁵⁶⁷⁸⁹]+/.exec(t.data)[0],s=mk('sup','ex');s.textContent=m.split('').map(function(c){return UP[c]}).join('');t.parentNode.insertBefore(s,t);t.data=t.data.slice(m.length)})}
/* one short title for each part of a physics lesson, and no word above each question */
d.querySelectorAll('.z section.stage').forEach(function(s){var h=s.querySelector(':scope>h2'),n={engage:'Engage',explore:'Explore',investigate:'Investigate',explain:'Explain',apply:'Apply it',assess:'Summary'}[s.id];if(h&&n)h.textContent=n;
 s.querySelectorAll(':scope>h3').forEach(function(x){if(/^(Practise|Real world|In three lines)$/.test(x.textContent.trim()))x.hidden=true})});
[['apply',/Apply/,'Apply it'],['assess',/Assess/,'Summary']].forEach(function(z){d.querySelectorAll('.xj a[data-s="'+z[0]+'"]').forEach(function(a){for(var i=0;i<a.childNodes.length;i++){var t=a.childNodes[i];if(t.nodeType===3&&z[1].test(t.data))t.data=z[2]}})});
/* the line about the practice set is not shown; the counter still works for the lesson progress */
(function(){var p=d.getElementById('pscore'),x=p&&p.closest('p');if(x){x.hidden=true;d.body.appendChild(x)}var s=d.getElementById('assess'),k=s&&s.querySelector(':scope>.keyp'),h=s&&s.querySelector(':scope>h2');if(k&&h){var t=k.previousElementSibling;h.after(k);if(t&&t.tagName==='H3')h.after(t)}})();
/* liquid buttons in the pressure lab */
d.querySelectorAll('.liq button').forEach(function(b){b.addEventListener('click',function(){var r=d.getElementById('pr_r');r.value=b.dataset.r;r.dispatchEvent(new Event('input',{bubbles:true}))})});
d.querySelectorAll('.z .chk>.tag').forEach(function(t){if(/^The /.test(t.textContent))t.classList.add('keep')});
/* square roots: a real root sign with a line over everything inside it */
function roots(el){if(!el||el.nodeType!==1||el.textContent.indexOf('√')<0)return;
 var w=d.createTreeWalker(el,4),L=[],n;while(n=w.nextNode())if(n.data.indexOf('√')>=0&&!n.parentNode.closest('svg,script,style,textarea,.noroot'))L.push(n);
 L.forEach(function(t){var from=t.data.length;
  while(from>=0){var p=t.data.lastIndexOf('√',from);if(p<0)break;from=p-1;var after=t.data.slice(p+1),R=d.createRange(),m,q=0;
   if(after[0]==='{')continue;
   if(!after.trim()){var e=t.nextSibling;if(!e||e.nodeType!==1)continue;R.setStart(t,p+1);if(e.matches('i')){while(e.nextSibling&&e.nextSibling.nodeType===1&&e.nextSibling.matches('sub,sup'))e=e.nextSibling}else if(!e.matches('.fr,span,b'))continue;R.setEndAfter(e)}
   else if(after[0]==='('){var c=t,o=p+1,dep=0,done=false;while(c&&!done){if(c.nodeType===3){for(var i=o;i<c.data.length;i++){if(c.data[i]==='(')dep++;else if(c.data[i]===')'&&!--dep){R.setStart(t,p+1);R.setEnd(c,i+1);done=true;break}}}c=c.nextSibling;o=0}if(!done)continue;q=1}
   else if(m=/^([−-]?(?:\d+(?:\.\d+)?(?: \d{3}(?!\d))*|[A-Za-zΑ-Ωα-ω]+))/.exec(after)){R.setStart(t,p+1);R.setEnd(t,p+1+m[0].length)}
   else continue;
   var fr=R.extractContents(),ov=mk('span','ov'),inn=mk('span');inn.appendChild(fr);
   if(q){var a=inn.firstChild,z=inn.lastChild;while(a&&a.nodeType===3&&!a.data)a=a.nextSibling;a.data=a.data.replace(/^\(/,'');while(z&&z.nodeType===3&&!z.data)z=z.previousSibling;z.data=z.data.replace(/\)$/,'')}
   inn.querySelectorAll('span[style*="border-top"]').forEach(function(x){x.removeAttribute('style')});
   ov.appendChild(inn);var rt=mk('span','rt');rt.appendChild(mk('span','rd'));rt.appendChild(ov);rt.setAttribute('role','math');rt.setAttribute('aria-label','square root of '+inn.textContent);
   var g=t.splitText(p);g.data=g.data.slice(1);g.parentNode.insertBefore(rt,g);t.data=t.data.replace(/(\S) $/,'$1\u00a0')}})}
var MN=d.querySelector('main')||d.body;roots(MN);powers(MN);
/* keep a number and its unit on the same line */
(function(){var z=d.querySelector('.z');if(!z)return;var w=d.createTreeWalker(z,4),n;while(n=w.nextNode()){if(n.parentNode.closest('script,style,svg'))continue;var v=n.data.replace(/ (?=[A-Za-z]{1,3}⁻)/g,'\u00a0').replace(/(\d) (?=(?:km|cm|mm|nm|m|s|ms|kg|g|N|J|kJ|MJ|W|kW|V|A|K|Hz|Pa|kPa|T|C|Ω|°C|eV|MeV)(?![A-Za-z]))/g,'$1\u00a0');if(v!==n.data)n.data=v}})();
new MutationObserver(function(M){M.forEach(function(m){var f=function(x){roots(x);powers(x)};if(m.type==='characterData')f(m.target.parentNode);else m.addedNodes.forEach(function(x){f(x.nodeType===3?x.parentNode:x)})})}).observe(MN,{childList:true,subtree:true,characterData:true});
/* a swing that moves, with its energy bars moving at the same time */
(function(){var h=d.getElementById('swing');if(!h)return;
 var S='http://www.w3.org/2000/svg',A0=.72,PX=175,PY=36,LN=176,B0=266,BH=170,ang=function(a,r){return [PX+Math.sin(a)*r,PY+Math.cos(a)*r]},lo=ang(0,LN),l=ang(-A0,LN),r=ang(A0,LN);
 h.innerHTML='<svg class="swg" viewBox="0 0 620 330" role="img" aria-label="A child on a swing. At the two ends the potential energy bar is full. At the bottom the kinetic energy bar is full. The total bar never changes."><rect x="0" y="'+B0+'" width="350" height="10" rx="4" fill="#cfe6d2"/><path d="M'+PX+' 30L70 '+B0+'M'+PX+' 30L280 '+B0+'" stroke="#9db4c6" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M'+l[0]+' '+l[1]+'A'+LN+' '+LN+' 0 0 0 '+r[0]+' '+r[1]+'" fill="none" stroke="#7f98ab" stroke-width="2" stroke-dasharray="5 6"/><g id="sg"><path d="M-7 0V'+LN+'M7 0V'+LN+'" stroke="#4a5a63" stroke-width="3"/><path d="M4 '+(LN-7)+'H34L42 '+(LN+24)+'" stroke="#17406b" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M0 '+(LN-10)+'V'+(LN-48)+'" stroke="#d9592c" stroke-width="20" stroke-linecap="round"/><path d="M2 '+(LN-46)+'L14 '+(LN-62)+'" stroke="#f0c39b" stroke-width="7" stroke-linecap="round"/><circle cx="0" cy="'+(LN-73)+'" r="15" fill="#f0c39b"/><path d="M-15 '+(LN-73)+'a15 15 0 0 1 29 -6q-14 5 -29 6z" fill="#5b3a29"/><rect x="-24" y="'+(LN-1)+'" width="50" height="8" rx="4" fill="#8a5a2b"/></g><circle cx="'+PX+'" cy="'+PY+'" r="7" fill="#4a5a63"/>'
 +'<g font-family="Inter,sans-serif" font-weight="700" font-size="17" text-anchor="middle"><text id="sw" x="175" y="308" fill="#17406b"></text></g><g id="sb" font-family="Inter,sans-serif" font-weight="700" font-size="17" text-anchor="middle"><path d="M380 '+B0+'H610" stroke="#4a5a63" stroke-width="2"/>'+[['k',415,'#1f6fb5'],['p',495,'#c2571a'],['t',575,'#9aa8b2']].map(function(b){return '<rect x="'+(b[1]-26)+'" y="'+(B0-BH)+'" width="52" height="'+BH+'" fill="none" stroke="#dbe6ee" stroke-width="2"/><rect id="s'+b[0]+'" x="'+(b[1]-26)+'" width="52" fill="'+b[2]+'"/>'}).join('')+'<text x="415" y="288" fill="#1f6fb5">kinetic</text><text x="495" y="288" fill="#c2571a">potential</text><text x="575" y="288" fill="#4a5a63">total</text><text x="495" y="70" fill="#17406b">Energy</text></g></svg><div class="swc"><button type="button" data-a="play"></button><button type="button" data-a="slow" aria-pressed="false">Slow</button><button type="button" data-a="end">Stop at the end</button><button type="button" data-a="low">Stop at the bottom</button></div>';
 if(innerWidth<640){h.querySelector('svg').setAttribute('viewBox','0 0 350 570');h.querySelector('#sb').setAttribute('transform','translate(-320 266)')}
 var q=function(i){return h.querySelector('#'+i)},ph=0,on=!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches),slow=false,last=0,vis=true,pb=h.querySelector('[data-a=play]');
 function draw(){var a=A0*Math.cos(ph),p=(1-Math.cos(a))/(1-Math.cos(A0)),k=1-p,s=Math.sin(ph);q('sg').setAttribute('transform','translate('+PX+' '+PY+') rotate('+(-a*180/Math.PI)+')');[['sk',k],['sp',p],['st',1]].forEach(function(b){var e=q(b[0]);e.setAttribute('height',BH*b[1]);e.setAttribute('y',B0-BH*b[1])});
  q('sw').textContent=p>.93?'At the end: it stops for a moment':k>.93?'At the bottom: fastest':Math.cos(ph)*s>0?'Going down: speeding up':'Going up: slowing down';pb.textContent=on?'Pause':'Play'}
 function step(t){if(on&&vis){var dt=Math.min(.05,(t-last)/1000||0);ph=(ph+dt*(slow?.7:2.1))%(2*Math.PI);draw()}last=t;requestAnimationFrame(step)}
 h.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var a=b.dataset.a;if(a==='play')on=!on;if(a==='slow'){slow=!slow;b.setAttribute('aria-pressed',slow)}if(a==='end'){on=false;ph=0}if(a==='low'){on=false;ph=Math.PI/2}draw()});
 if(window.IntersectionObserver)new IntersectionObserver(function(x){vis=x[0].isIntersecting}).observe(h);draw();requestAnimationFrame(step)})();
/* two balanced columns: the next card always goes into the shorter column */
var MAS=[];d.querySelectorAll('.z figure svg').forEach(function(v){var b=v.viewBox&&v.viewBox.baseVal;if(b&&b.height>b.width)v.classList.add('tall')});
function cols(it){it=it.filter(function(x){return !x.matches('link,script')});if(!it.length)return;
 var w=mk('div','masw'),top=mk('div','full'),g=mk('div','mas'),a=mk('div','mc'),b=mk('div','mc'),end=mk('div','full');it[0].parentNode.insertBefore(w,it[0]);[top,g,end].forEach(function(x){w.appendChild(x)});g.appendChild(a);g.appendChild(b);
 var pic=function(x){return x.matches('figure,.figc,svg')||x.querySelector('.fig')},put=function(x,c){x.classList.toggle('wide',c===top||c===end);c.appendChild(x)};
 var lay=function(){it.forEach(function(x){put(x,a)});var n=it.length,one=innerWidth<900||n<2;g.classList.toggle('one',one);if(one){if(innerWidth>=900)it.forEach(function(x){put(x,top)});return}
  var H=it.map(function(x){return x.offsetHeight+14}),best=null,cost=1e9,cs=it.map(function(x){return pic(x)?330:60});
  for(var p=0;p<=Math.min(1,n);p++)for(var q=0;q<=Math.min(n>2?2:n,n-p);q++){var m=n-p-q,k=0,i;for(i=0;i<p;i++)k+=cs[i];for(i=n-q;i<n;i++)k+=cs[i];if(m===1)continue;if(!m){if(k<cost){cost=k;best=[p,q,0]}continue}
   if(m>11)m=11;
   for(var bits=0;bits<(1<<(m-1));bits++){var A=H[p],B=0;for(i=1;i<m;i++)if(bits>>(i-1)&1)B+=H[p+i];else A+=H[p+i];for(i=p+m;i<n-q;i++)if(A<=B)A+=H[i];else B+=H[i];if(!B)continue;var sw=0;for(i=1;i<m-1;i++)if((bits>>(i-1)&1)===(bits>>i&1))sw++;var c=k+Math.abs(A-B)+sw*4+((bits&1)?0:25);if(c<cost){cost=c;best=[p,q,bits]}}}
  var P=best[0],Q=best[1],M=n-P-Q,ha=0,hb=0;it.forEach(function(x,i){if(i<P)return put(x,top);if(i>=n-Q)return put(x,end);var j=i-P,r=j===0?0:j<11?best[2]>>(j-1)&1:(ha<=hb?0:1);if(r)hb+=H[i];else ha+=H[i];put(x,r?b:a)})};lay();MAS.push(lay)}
var wide=innerWidth>=900;addEventListener('resize',function(){if((innerWidth>=900)!==wide){wide=!wide;MAS.forEach(function(f){f()})}});
addEventListener('load',function(){setTimeout(function(){MAS.forEach(function(f){f()})},60)});
/* formula map: one small card for each formula */
function maps(){d.querySelectorAll('.fmap').forEach(function(m){var L=[].slice.call(m.querySelectorAll('.fm'));if(!L.length)return;var g=mk('div','fcs');L.forEach(function(f){var r=f.querySelector('.fmr');if(!r)return;var c=mk('div','fc'),t=f.querySelector('.fmt'),line=mk('div','fl'),dl=mk('div','fk'),k=[].slice.call(r.children);if(t)c.appendChild(mk('b','ft',t.innerHTML));
 for(var i=0;i+2<k.length;i+=3){var v=k[i+1].innerHTML,sy=k[i+1].textContent.length>9?'':'<i>'+v+'</i>';line.appendChild(mk('span','',v));[k[i],k[i+2]].forEach(function(z){var l=z.querySelector('.lab');if(!l)return;var x=l.innerHTML,q=/^([^÷;,]+?) ÷ ([^÷;,]+)$/.exec(x),F=function(a,b){return '<span class="fr"><span>'+a+'</span><span>'+b+'</span></span>'};if(q)x=F(q[1],q[2]);else x=x.replace(/(\([^()]*\)|[^\s()]+) ÷ (\([^()]*\)|[^\s();,]+)/g,function(_,a,b){return F(a,b)});dl.appendChild(mk('div','',sy+'<span>'+x+'</span>'))})}
 c.appendChild(line);c.appendChild(dl);g.appendChild(c)});m.querySelectorAll('.fm').forEach(function(f){f.remove()});var h=m.querySelector('.fmh');if(h)h.textContent='Formula map';m.appendChild(g);
 var fit=function(){g.querySelectorAll('.fc').forEach(function(c){c.classList.remove('w2');var l=c.querySelector('.fl');if(l.scrollWidth>l.clientWidth+2)c.classList.add('w2')})};fit();addEventListener('resize',fit)})}
/* one-screen lab: tabs on top, controls on the left, picture and result on the right */
function lab(sec){var h2=sec.querySelector('h2'),src=[];sec.querySelectorAll('.lgd').forEach(function(x){x.remove()});sec.querySelectorAll('details.more').forEach(function(m){var w=m.querySelector(':scope>div')||m;while(w.firstChild)m.parentNode.insertBefore(w.firstChild,m);m.remove()});
 while(h2.nextSibling){src.push(h2.nextSibling);h2.nextSibling.remove()}
 var P=[],cur=null,pred=null;var open=function(n){cur={n:n,e:[]};P.push(cur)};
 src.forEach(function(e){if(e.nodeType!==1){if(e.nodeType===3&&e.textContent.trim()){if(!cur)open('Lab');cur.e.push(mk('p','',e.textContent))}return}
  if(e.classList.contains('jpred')){pred=e;return}if(e.classList.contains('k3m')){var t=e.querySelector('h3');if(t)t.remove();P.push({n:'Mission',e:[e],one:1});cur=null;return}
  if(e.tagName==='H3'){open(e.textContent.replace(/^Lab [A-Z]\s*[·:.-]\s*/,''));return}if(!cur)open(/Build/.test(h2.textContent)?'Challenge':'Lab');cur.e.push(e)});
 P=P.filter(function(p){return p.e.some(function(e){return !/^(SCRIPT|LINK|STYLE)$/.test(e.tagName)})});
 if(pred){var pb=pred.querySelector('b');if(pb)pb.remove();P.push({n:'Predict',e:[pred],one:1})}
 var bar=mk('div','ltabs'),box=mk('div','lbox');bar.setAttribute('role','tablist');sec.classList.add('lab1v');sec.appendChild(bar);sec.appendChild(box);
 P.forEach(function(p,i){var b=mk('button','',p.n);b.type='button';b.setAttribute('role','tab');bar.appendChild(b);p.b=b;var v=mk('div','lpan');p.v=v;v.hidden=true;
  if(p.one||p.e.some(function(e){return e.classList.contains('kapp')})){v.classList.add('one');p.e.forEach(function(e){v.appendChild(e)})}
  else{var L=mk('div','lc'),R=mk('div','lr'),outs=[],pics=0;p.e.forEach(function(e){
    if(e.classList.contains('out'))outs.push(e);
    else if(e.matches('.sl,.pills,p,ul,ol,button,label,select,input,script,link,style')||(e.querySelector('input,select,button')&&!e.querySelector('svg,canvas')))L.appendChild(e);
    else{R.appendChild(e);pics++}});
   outs.forEach(function(o){(pics?L:R).appendChild(o)});if(pics>1)R.classList.add('two');if(L.querySelectorAll('.sl').length>6)L.classList.add('many');v.appendChild(L);v.appendChild(R)}
  box.appendChild(v);
  b.onclick=function(){P.forEach(function(q){var y=q===p;q.v.hidden=!y;q.b.setAttribute('aria-selected',y)});var o=p.v.querySelector('.lc>.out');if(o&&innerWidth>1080&&!p.t&&sec.getBoundingClientRect().height>innerHeight-80){p.t=1;var x=mk('div','l3');p.v.querySelectorAll('.lc>.out').forEach(function(q){x.appendChild(q)});p.v.appendChild(x);p.v.classList.add('c3')}}});
 if(P[0])P[0].b.onclick()}
/* older maths lessons */
var app=d.getElementById('app'),old=d.getElementById('jtoc');
if(app&&old&&app.querySelector('section[data-st]')){
 var $s=function(i){return app.querySelector('section#'+i)},S=[].slice.call(app.querySelectorAll('section[data-st]')),first=S[0],end=S[S.length-1].nextSibling;
 var hook=app.querySelector('.jhook'),dis=mk('div','disc');dis.id='discover';app.insertBefore(dis,first);if(hook){dis.appendChild(hook);if(!hook.querySelector('button')){var gq=[].slice.call(first.querySelectorAll('h3')).find(function(h){return /Guiding/.test(h.textContent)}),li=gq&&gq.nextElementSibling&&gq.nextElementSibling.querySelector('li');if(li)hook.innerHTML='<b>Think about it</b>'+li.innerHTML}}
 ['obj','ib'].forEach(function(i){var x=$s(i);if(x){if(i==='obj'){var t=x.querySelector('h2');if(t)t.lastChild.textContent='IB Syllabus Link & Learning Outcomes'}fold(x);dis.appendChild(x)}});
 var names={real:'Real-world uses',notes:'Study notes',cmd:'Command terms',lab:'Interactive lab',work:'Classwork and homework',quiz:'Quick quiz',test:'Assessment',exam:'Exam-style questions',proj:'Project',sum:'Formula summary',hist:'History and facts',more:'Extra resources',key:'Answer key'},T=[['discover','Discover']];
 Object.keys(names).forEach(function(i){var x=$s(i);if(x){app.insertBefore(x,end);T.push([i,names[i]])}});
 S.forEach(function(x){x.classList.add('jopen');var n=x.querySelector('h2 .n');if(n)n.remove()});
 var lb=$s('lab');if(lb&&lb.querySelector('.sl,.kapp'))lab(lb);
 app.querySelectorAll('.box.ex').forEach(function(bx){var ol=bx.querySelector('ol.st');if(!ol||ol.parentNode!==bx||bx.closest('details.sol'))return;var D=mk('details','sol','<summary>Solution</summary>'),j=bx.querySelector('.jstep');if(j)j.remove();bx.insertBefore(D,ol);while(D.nextSibling)D.appendChild(D.nextSibling);D.querySelectorAll('ol.st>li').forEach(function(l){l.style.display=''});var f=D.querySelector('.fin');if(f)f.style.display=''});

 /* notes that stand next to each other: two in a row */
 var nt=$s('notes');if(nt){[].slice.call(nt.querySelectorAll(':scope>.box:not(.ex)')).forEach(function(x){var b=x.firstElementChild;if(!b||b.tagName!=='B'||(x.firstChild!==b&&x.firstChild.textContent.trim()))return;var nx=x.nextElementSibling;if(x.textContent.trim().length-b.textContent.length<4&&nx&&nx.tagName==='TABLE')x.appendChild(nx);if(b.textContent.length>70)return;b.textContent.length&&(b.innerHTML=b.innerHTML.replace(/[.:]\s*$/,''));x.classList.add('nb');var w=mk('div','nw');while(b.nextSibling)w.appendChild(b.nextSibling);x.appendChild(w);
  if(w.firstChild&&w.firstChild.nodeType===3)w.firstChild.textContent=w.firstChild.textContent.replace(/^[\s.:]+/,'');
  w.innerHTML=w.innerHTML.replace(/(?:\s|&nbsp;)*•\s*/g,function(m,o){return o?'<br>• ':'• '}).replace(/<br>\s*<br>• /g,'<br>• ');
  if(/①/.test(w.innerHTML))w.innerHTML=w.innerHTML.replace(/\s*([②③④⑤⑥⑦⑧])/g,'<br>$1');
  w.querySelectorAll('.f').forEach(function(f){if(/&nbsp;/.test(f.innerHTML))f.innerHTML=f.innerHTML.split(/(?:\s*&nbsp;\s*)+/).map(function(t){return '<span class="fp">'+t+'</span>'}).join('')})});
 var run=[],flush=function(){if(run.length>1)cols(run);run=[]};
 [].slice.call(nt.querySelectorAll(':scope>svg,:scope>div:not([class])')).forEach(function(v){if(v.tagName!=='svg'&&!v.querySelector('svg'))return;var c=mk('div','figc'),n=v.nextElementSibling;v.parentNode.insertBefore(c,v);c.appendChild(v);if(n&&n.tagName==='P'&&/center/.test(n.getAttribute('style')||''))c.appendChild(n)});
 [].slice.call(nt.children).forEach(function(x){if(x.matches('.box,.figc,table,p,.tw,ul,ol'))run.push(x);else flush()});flush()}
 var pair=function(s){var o=[],c=null;[].slice.call(s.children).forEach(function(x){if(x.tagName==='H3'){c=mk('div','pc');s.insertBefore(c,x);o.push(c)}if(c&&x!==c)c.appendChild(x)});if(o.length>1)cols(o)};['work','key'].forEach(function(i){var x=$s(i);if(x&&x.querySelector(':scope>h3'))pair(x)});
 /* quiz: questions with a graph go last, and the last row is always full */
 [['qz','ak1'],['tsq','ak2']].forEach(function(z){var b=d.getElementById(z[0]);if(!b)return;var Q=[].slice.call(b.querySelectorAll(':scope>.q'));if(!Q.length)return;var md=function(q){return q.querySelector('svg,img,table')},pl=Q.filter(function(q){return !md(q)}),me=Q.filter(md),N=pl.concat(me),k=d.getElementById(z[1]),L=k?[].slice.call(k.children):[];
  N.forEach(function(q,i){b.appendChild(q);var t=q.querySelector('b');if(t&&/^\d+\.$/.test(t.textContent.trim()))t.textContent=(i+1)+'.';if(L.length===Q.length)k.appendChild(L[Q.indexOf(q)])});
  if(pl.length%2)pl[pl.length-1].classList.add('span');
  if(me.length%2){var q=me[me.length-1],l=mk('div'),r=mk('div'),v=md(q);while(v.parentNode!==q)v=v.parentNode;l.appendChild(v);while(q.firstChild)r.appendChild(q.firstChild);q.appendChild(l);q.appendChild(r);q.classList.add('span','side')}})
 var toc=mk('aside','','<h4>On this page</h4>'+T.map(function(t){return '<a href="#'+t[0]+'">'+t[1]+'</a>'}).join(''));toc.id='toc';toc.setAttribute('aria-label','On this page');old.parentNode.insertBefore(toc,old);
 addEventListener('load',function(){var t=d.getElementById('ktp');if(t)toc.appendChild(mk('div','more',t.innerHTML))});
 toc.addEventListener('click',function(e){var a=e.target.closest('a[href^="#"]');if(a){e.preventDefault();smooth(d.getElementById(a.hash.slice(1)))}});
 var A=[].slice.call(toc.querySelectorAll('a[href^="#"]')),H=T.map(function(t){return d.getElementById(t[0])}),spy=function(){var c=0;H.forEach(function(h,i){if(h.getBoundingClientRect().top<190)c=i});A.forEach(function(a,i){a.classList.toggle('on',i===c)})};addEventListener('scroll',spy,{passive:true});spy();
}
/* step-by-step lessons (binomial, counting, complex numbers): show every part at once */
var wh=d.getElementById('wh'),X=[].slice.call(d.querySelectorAll('section.xstep'));
if(wh&&X.length){if(!d.body.classList.contains('whole'))wh.click();scrollTo(0,0);if(d.activeElement&&d.activeElement.blur)d.activeElement.blur();
 var L=[].slice.call(d.querySelectorAll('.xj a[data-i]'));L.forEach(function(a,i){a.href='#part-'+(i+1);X[i].id='part-'+(i+1);var nm=a.firstChild.textContent.replace(/^\d+\. /,'');a.firstChild.textContent={'Understand':'Study notes','Explore':'Interactive lab','Try it':'Practice','Apply & assess':'Quiz and assessment'}[nm]||nm;});
 d.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('.xj a[data-i]');if(a){e.preventDefault();e.stopPropagation();X[+a.dataset.i].scrollIntoView({behavior:'smooth'})}},true);
 var al=d.getElementById('all');if(al){var fix=function(){var t=/Hide/.test(al.textContent)?'Hide solution':/Show all/.test(al.textContent)?'Solution':'';if(t&&t!==al.textContent)al.textContent=t};fix();new MutationObserver(fix).observe(al,{childList:true})}
 [].slice.call(d.querySelectorAll('.xstep .xcard')).forEach(function(c){var h=c.querySelector(':scope>h3');if(h&&/\bIB\b/.test(h.textContent)&&!X[0].contains(c)){var D=mk('details','xcard ibd');var m=mk('summary','',h.innerHTML);h.remove();D.appendChild(m);while(c.firstChild)D.appendChild(c.firstChild);c.remove();X[0].appendChild(D)}});
 var sp=function(){var c=0;X.forEach(function(x,i){if(x.getBoundingClientRect().top<170)c=i});L.forEach(function(a,i){a.classList.toggle('on',i===c);a.classList.remove('done')})};addEventListener('scroll',sp,{passive:true});sp();
}
maps();
(function(){var l=d.querySelectorAll('#more .lk');if(l.length%2)l[l.length-1].style.gridColumn='1/-1'})();
/* physics lessons: words, picture, equation and example stay together in two columns */
d.querySelectorAll('.z section.stage').forEach(function(s){
 var run=[],flush=function(){cols(run);run=[]},ks=[].slice.call(s.children),i=0,tx=function(x){return x&&x.matches('p,ol,ul,.exres')},big=function(x){return x&&x.matches('figure,.eqc,.wk,table,svg')};
 if(s.id==='further')return;
 while(i<ks.length){var x=ks[i];
  if(x.matches('link,script')){i++;continue}
  if(x.matches('.case')&&(s.querySelectorAll(':scope>.case').length===1||x.querySelectorAll(':scope>.chk').length>2)){flush();var cq=[].slice.call(x.querySelectorAll(':scope>.chk'));if(cq.length>1&&cq.every(function(c,k){return !k||c.previousElementSibling===cq[k-1]}))cols(cq);x.classList.add('solo');i++;continue}
  if(x.matches('.lab1,h2,.hooks,.rlab,.kapp,.done,.rule2,.tiles')){flush();i++;continue}
  if(x.matches('h3')){var n=ks[i+1];if(n&&n.matches('.keyp,.mist')){var c=mk('div','bind');s.insertBefore(c,x);c.appendChild(x);c.appendChild(n);run.push(c);i+=2;continue}flush();i++;continue}
  if(tx(x)){var c2=mk('div','tx'),only=true;s.insertBefore(c2,x);while(tx(ks[i])){if(ks[i].tagName!=='P')only=false;c2.appendChild(ks[i]);i++}var nx=ks[i];if(only&&!big(nx)){flush();continue}run.push(c2);continue}
  run.push(x);i++}
 flush()});
if(innerWidth>1000)d.querySelectorAll('.xexp').forEach(function(x){var c=x.children[0];if(c&&c.getBoundingClientRect().height>innerHeight-80)x.classList.add('cols')});
if(app||d.querySelector('.xlay')){var t=d.createElement('button');t.className='toplink';t.type='button';t.textContent='↑';t.setAttribute('aria-label','Back to top');t.hidden=true;t.onclick=function(){scrollTo({top:0,behavior:'smooth'})};d.body.appendChild(t);addEventListener('scroll',function(){t.hidden=scrollY<900},{passive:true})}
})();
(function(){if(innerWidth>640)return;document.querySelectorAll('.rlab svg[viewBox^="0 0 640"]').forEach(function(s){var w=document.createElement('div');w.className='svs';s.parentNode.insertBefore(w,s);w.appendChild(s)})})();
