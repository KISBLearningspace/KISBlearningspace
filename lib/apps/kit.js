/* KISB build-and-test kit: tiny helpers shared by the apps */
window.BT={
 el:function(t,a,h){var e=document.createElement(t);if(a)for(var k in a)e.setAttribute(k,a[k]);if(h!=null)e.innerHTML=h;return e},
 clamp:function(v,a,b){return Math.max(a,Math.min(b,v))},
 f:function(v,d){return (+v).toFixed(d==null?1:d).replace('-0.0','0.0')},
 pt:function(svg,ev){var p=svg.createSVGPoint();p.x=ev.clientX;p.y=ev.clientY;return p.matrixTransform(svg.getScreenCTM().inverse())},
 store:function(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||'null');localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}},
 tabs:function(root,list,cur,cb,done){root.innerHTML='';list.forEach(function(m,i){var b=BT.el('button',{type:'button','class':'bt-pill','aria-pressed':i==cur?'true':'false'},m.name);if(done&&done[i])b.className+=' done';b.onclick=function(){cb(i)};root.appendChild(b)})}
};
/* graph helper for the maths apps: returns {X,Y,axes(),curve(f,col,w,dash)} for a 640x360 viewBox */
BT.graph=function(x0,x1,y0,y1,W,H,pad){W=W||640;H=H||360;pad=pad||34;var pw=W-pad-12,ph=H-pad-12;
 var G={X:function(x){return pad+(x-x0)/(x1-x0)*pw},Y:function(y){return 12+ph-(y-y0)/(y1-y0)*ph},x0:x0,x1:x1,y0:y0,y1:y1,
  ix:function(px){return x0+(px-pad)/pw*(x1-x0)},
  axes:function(step){step=step||1;var o='';for(var x=Math.ceil(x0);x<=x1;x+=step){o+='<line x1="'+G.X(x)+'" y1="12" x2="'+G.X(x)+'" y2="'+(12+ph)+'" stroke="#d9d2cc" opacity=".55"/><text x="'+G.X(x)+'" y="'+(12+ph+16)+'" text-anchor="middle" font-size="11" fill="#7a6a56">'+x+'</text>'}
   for(var y=Math.ceil(y0);y<=y1;y+=step){o+='<line x1="'+pad+'" y1="'+G.Y(y)+'" x2="'+(pad+pw)+'" y2="'+G.Y(y)+'" stroke="#d9d2cc" opacity=".55"/><text x="'+(pad-6)+'" y="'+(G.Y(y)+4)+'" text-anchor="end" font-size="11" fill="#7a6a56">'+y+'</text>'}
   var ax=(y0<=0&&y1>=0)?G.Y(0):12+ph,ay=(x0<=0&&x1>=0)?G.X(0):pad;
   return o+'<line x1="'+pad+'" y1="'+ax+'" x2="'+(pad+pw)+'" y2="'+ax+'" stroke="#3a4a58" stroke-width="2"/><line x1="'+ay+'" y1="12" x2="'+ay+'" y2="'+(12+ph)+'" stroke="#3a4a58" stroke-width="2"/><text x="'+(pad+pw-2)+'" y="'+(ax-6)+'" text-anchor="end" font-size="13" font-style="italic" fill="#3a4a58">x</text><text x="'+(ay+8)+'" y="24" font-size="13" font-style="italic" fill="#3a4a58">y</text>'},
  curve:function(f,col,w,dash){var d='',n=300,pen=false;for(var i=0;i<=n;i++){var x=x0+(x1-x0)*i/n,y=f(x);if(!isFinite(y)||y<y0-1||y>y1+1){pen=false;continue}d+=(pen?'L':'M')+G.X(x).toFixed(1)+' '+G.Y(y).toFixed(1);pen=true}
   return '<path d="'+d+'" fill="none" stroke="'+col+'" stroke-width="'+(w||3)+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+' stroke-linejoin="round"/>'}};
 return G};
/* illustration helpers (clip-art style) */
BT.defs=function(id){return '<defs>'+
 '<linearGradient id="'+id+'sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe3f7"/><stop offset="1" stop-color="#fdf3e3"/></linearGradient>'+
 '<linearGradient id="'+id+'wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0b878"/><stop offset="1" stop-color="#b98a4c"/></linearGradient>'+
 '<linearGradient id="'+id+'metal" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9aa6b0"/><stop offset=".35" stop-color="#e8edf1"/><stop offset=".7" stop-color="#aab4bd"/><stop offset="1" stop-color="#7d8892"/></linearGradient>'+
 '<linearGradient id="'+id+'water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc8f0"/><stop offset="1" stop-color="#2f86c8"/></linearGradient>'+
 '<linearGradient id="'+id+'oil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6d56a"/><stop offset="1" stop-color="#d49a1c"/></linearGradient>'+
 '<linearGradient id="'+id+'grass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd16a"/><stop offset="1" stop-color="#5aa84a"/></linearGradient>'+
 '</defs>'};
BT.t=function(x,y,s,size,col,anchor,w){return '<text x="'+x+'" y="'+y+'" font-size="'+(size||12)+'" fill="'+(col||'#3a2a1a')+'" text-anchor="'+(anchor||'middle')+'" font-weight="'+(w||700)+'" stroke="#fff" stroke-width="3" stroke-linejoin="round" paint-order="stroke" pointer-events="none">'+s+'</text>'};
BT.cloud=function(x,y,s){s=s||1;return '<g transform="translate('+x+' '+y+') scale('+s+')" fill="#fff" opacity=".9"><ellipse cx="0" cy="0" rx="26" ry="10"/><ellipse cx="-12" cy="-7" rx="13" ry="10"/><ellipse cx="8" cy="-10" rx="15" ry="12"/></g>'};
BT.sun=function(x,y){var o='<g transform="translate('+x+' '+y+')"><circle r="22" fill="#ffd34d" stroke="#f0a91a" stroke-width="2"/>';for(var i=0;i<10;i++){var a=i*Math.PI/5;o+='<line x1="'+(30*Math.cos(a)).toFixed(1)+'" y1="'+(30*Math.sin(a)).toFixed(1)+'" x2="'+(38*Math.cos(a)).toFixed(1)+'" y2="'+(38*Math.sin(a)).toFixed(1)+'" stroke="#f0a91a" stroke-width="3" stroke-linecap="round"/>'}return o+'</g>'};
BT.burst=function(svg,cx,cy){var g=document.createElementNS('http://www.w3.org/2000/svg','g'),o='';for(var i=0;i<16;i++){var a=i/16*Math.PI*2,dx=Math.cos(a)*(70+(i%3)*25),dy=Math.sin(a)*(60+(i%2)*30),c=['#ffd34d','#d9092c','#2e8b57','#1f6fb5','#c2571a'][i%5];
 o+='<g><text font-size="'+(16+(i%3)*6)+'" fill="'+c+'" text-anchor="middle" stroke="#fff" stroke-width="1" paint-order="stroke">★<animateTransform attributeName="transform" type="translate" from="'+cx+' '+cy+'" to="'+(cx+dx)+' '+(cy+dy)+'" dur="1.2s" fill="freeze"/><animate attributeName="opacity" from="1" to="0" dur="1.2s" fill="freeze"/></text></g>'}
 g.innerHTML=o;svg.appendChild(g);setTimeout(function(){if(g.parentNode)g.parentNode.removeChild(g)},1400)};
