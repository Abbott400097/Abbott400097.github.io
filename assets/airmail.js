'use strict';
/* Air Mail. On a run only the current hoop counts. Both pointer and keyboard
   use the main glider's trajectory. The canvas draws the course, never a second plane. */
window.airMail=function({steer,ready,cue,still}){
 const $=s=>document.querySelector(s),host=$('#flight'),sky=$('#airway'),root=document.documentElement;
 const art=$('#air-chart'),c=art.getContext('2d'),go=$('#run-switch'),gate=$('#gate'),end=$('#run-end');
 const swap=$('#route-switch'),help=$('#flight-description'),log=$('#flight-status'),counter=$('#flight-count');
 const {sin,cos,PI,hypot}=Math,tau=2*PI,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 const T=(a,b)=>root.lang.startsWith('zh')?b:a;
 let clockId=0;
 let state='idle',rare=false,unlocked=false,n=0,timer=0,t=0,last=0,goTime=0,flightNo=0,justWon=false;
 let w=0,h=0,x=0,y=0,r=0,scale=1,day=false,awake=false,skip=false;
 const bestKeys=['bl2-airmail-six-v1','bl2-airmail-eight-v1'];
 const best=bestKeys.map(key=>{
   try{
     const ms=Number(localStorage.getItem(key));
     if(Number.isFinite(ms)&&ms>0)return ms;
   }catch{} // Private contexts can disallow storage.
   return 0;
 });
 const nodes=new Set(),flares=[];
 const active=()=>state==='live'||state==='ready',count=()=>rare?8:6;
 const time=v=>(v/1000).toFixed(2)+' s';
 // A wide turn on the right keeps both runs legible even in the small map.
 const main=[[.17,.328],[.435,.20],[.765,.279],[.842,.614],[.507,.562],[.183,.694]];
 const stars=[[.18,.238],[.461,.17],[.763,.233],[.875,.477],[.752,.708],[.464,.604],[.203,.734],[.119,.49]];
 function at(i){
   const [u,v]=(rare?stars:main)[i],drift=still()?0:r*(rare?.17:.128),angle=t*(rare?1.21:.98)+i*1.7+flightNo;
   return {x:w*u+sin(angle*.78)*drift*.58,y:h*v+cos(angle)*drift};
 }
 function destination(){
   const p=at(Math.min(count()-1,n));
   return {x:p.x+x,y:p.y+y};
 }
 function meter(){
   const index=Number(rare);
   const txt=(state==='idle'&&best[index])?T('Best ','最佳 ')+time(best[index]):time(timer);
   const read=counter.querySelector('time');
   if(read.textContent!==txt)read.textContent=txt;
   if(counter.querySelector('span').children.length!==count())counter.querySelector('span').innerHTML='<i></i>'.repeat(count());
   const value=n+' / '+count(),b=counter.querySelector('b');
   if(b.textContent!==value){
     b.textContent=value;
     for(const [i,dot] of [...counter.querySelectorAll('i')].entries())dot.classList.toggle('lit',i<n);
   }
 }
 function ui(){
   clearInterval(clockId);
   if(still()&&state==='live')clockId=setInterval(()=>{advanceTime();meter()},100);
   host.dataset.race=state;host.dataset.route=rare?'star':'air';
   const total=count(),finished=state==='finish',live=active(),paused=state==='pause';
   const start=finished?T('Fly again','再飞一次'):paused?T('Resume','继续'):live?T('Pause','暂停'):T('Start flight','开始飞行');
   go.querySelector('span').textContent=start;
   go.querySelector('path').setAttribute('d',live?'M8 4v16m8-16v16':'M3 10.5 21 3 14 21l-3.6-8.1Z M10.4 12.9 21 3');
   end.hidden=!paused&&!live;end.setAttribute('aria-label',T('End flight','退出飞行'));
   swap.hidden=!unlocked||live||paused;
   swap.textContent=rare?T('↶ Regular route','↶ 普通航线'):T('✦ Star route','✦ 星图航线');
   const phoenix=Number(root.dataset.gold)===3;
   const hint=rare?T('Star route · 8 rings','星图航线 · 8 道光环'):phoenix?T('Phoenix · 6 rings','凤凰纸翼 · 6 道光环'):T('Guide your plane through six rings in order.','操控纸飞机，依次穿过六道光环。');
   help.textContent=state==='idle'?hint:paused?T('Flight paused.','飞行已暂停。'):finished?
     (justWon?T('New best','最快纪录'):T('Delivered','送达'))+' · '+time(timer)+(!justWon?T('   /   Best ','   /   最佳 ')+time(best[+rare]):''):
     state==='ready'?T('Aim for the bright ring to start the clock.','飞向发光的圆环，开始计时。'):
     matchMedia('(hover:none)').matches?T('Tap the bright ring.','轻点亮起的光环。'):T('Follow the light. Steer with your pointer or arrow keys.','跟随亮起的光环，用指针或方向键领航。');
   gate.hidden=!live;
   if(live)gate.setAttribute('aria-label',T('Fly to ring ','飞向光环 ')+(n+1)+' / '+total);
   log.textContent=state==='live'?T('Ring ','光环 ')+n+' / '+total:help.textContent;
   meter();
 }
 function setGate(){
   if(!active())return;
   const p=at(n),side=Math.max(46,r*2.26);
   if(gate.style.width!==side+'px')gate.style.width=gate.style.height=side+'px';
   gate.style.transform='translate('+p.x+'px,'+p.y+'px) translate(-50%,-50%)';
 }
 function radius(){return clamp(Math.min(w*.068,h*(rare?.092:.102)),17,36)}
 function layout(origin){
   const a=sky.getBoundingClientRect();
   w=a.width;h=a.height;x=a.left;y=a.top-origin;
   if(!w||!h){pause(true);return}
   scale=Math.min(2,devicePixelRatio);
   if(art.width!==Math.round(w*scale)||art.height!==Math.round(h*scale)){
     art.width=Math.round(w*scale);art.height=Math.round(h*scale);c.setTransform(scale,0,0,scale,0,0);
   }
   r=radius();
   day=root.dataset.theme==='light';setGate();
 }
 function center(){
   const box=sky.getBoundingClientRect(),bar=$('.mast').offsetHeight;
   if(box.top>=bar&&box.bottom<=innerHeight-40)return;
   const dest=scrollY+box.top+box.height*.5-(innerHeight+bar)*.5;
   window.scrollTo({top:dest,behavior:still()?'instant':'smooth'});
 }
 function reset(){
   n=timer=0;state='idle';last=goTime=0;flares.length=0;ui();ready(null);
 }
 function launch(){
   if(!w||!h)return;
   if(active()){pause();return}
   if(state!=='pause'){
     n=timer=0;flares.length=0;flightNo++;justWon=false;
   }
   state=timer?'live':'ready';last=performance.now();goTime=last+950;skip=true;
   ui();setGate();center();
   const p=at(n);
   // The eighth hoop sits below the first. Launch above it on the star route.
   ready({x:x+Math.max(r*.86,p.x-r*1.8),y:y+clamp(p.y+(rare?-1.24:1.59)*r,r,h-r)});
   cue('open');gate.focus({preventScroll:true});
 }
 function advanceTime(){
   const now=performance.now();
   if(state==='live')timer+=Math.max(0,now-last);
   last=now;
 }
 function pause(quiet=false){
   if(!active())return;
   advanceTime();state='pause';ui();ready(null);
   if(!quiet)go.focus({preventScroll:true});
 }
 function activate(){
   if(!active())return;
   skip=false;
   if(state==='ready'){state='live';last=performance.now();ui()}
 }
 function hit(){
   const p=at(n);
   if(!still())flares.push({...p,t,final:n+1===count()});
   n++;cue('gate',n);
   if(n===count()){
     state='finish';justWon=!best[+rare]||timer<best[+rare];
     if(justWon){
       best[+rare]=timer;
       try{localStorage.setItem(bestKeys[+rare],String(timer))}catch{}
     }
     cue('final');go.focus({preventScroll:true});
   }
   ui();setGate();
 }
 function check(p){
   if(state!=='live'||skip)return false;
   const target=destination();
   if(hypot(p.x-target.x,p.y-target.y)>r*.87)return false;
   advanceTime();
   hit();return true;
 }
 function sample(p,now){
   if(!w||!h||(!awake&&!active()))return;

   if(active()&&now>goTime){
     const a=sky.getBoundingClientRect();
     if(a.top< -12||a.bottom>innerHeight+18){pause(true);return}
   }
   advanceTime();t=still()?0:now*.001;
   setGate();meter();
   if(check(p))return true;
 }
 function record(id){
   if(!Number.isInteger(id)||nodes.has(id))return false;
   nodes.add(id);
   if(nodes.size===8){unlocked=true;cue('final');ui();return true}
   cue('gate',nodes.size);return false;
 }
 // The painted terrain is a single cached transparent wash, shared between frames.
 const wash=document.createElement('canvas');
 let palette='';
 function landscape(){
   const key=[art.width,art.height,scale,day,rare].join('/');
   if(key===palette)return;
   palette=key;wash.width=art.width;wash.height=art.height;
   const g=wash.getContext('2d');
   g.scale(scale,scale);
   let seed=1278;
   function rand(){seed=seed*16807%2147483647;return seed/2147483647}
   function gradient(brush,stops){
     for(const [offset,hue] of stops)brush.addColorStop(offset,hue);
     g.fillStyle=brush;g.fillRect(0,0,w,h);
   }
   function veil(cx,cy,rx,ry,colors){
     g.save();g.translate(cx,cy);g.scale(rx,ry);
     const a=g.createRadialGradient(0,0,0,0,0,1);
     for(const [u,color] of colors)a.addColorStop(u,color);
     g.fillStyle=a;g.fillRect(-1,-1,2,2);g.restore();
   }
   const sunset=rare?'#f59acc':'#ffac78',sx=w*.635,sy=h*.795,sd=Math.min(h*.058,w*.04);
   gradient(g.createLinearGradient(0,0,0,h),[
     [0,day?'#6697c000':'#13335b00'],[.39,day?'#78aed53b':'#19568942'],
     [.68,day?'#96cfd276':rare?'#785bab85':'#517ab9a1'],
     [.84,day?'#ffcc9e86':sunset+'ca'],[1,'#5195be45']]);
   veil(sx,sy,w*.49,h*.325,[[0,'#ffefb8'],[.3,sunset+'a6'],[1,sunset+'00']]);
   // Long tapering strokes of cirrus and the slivered edges of cloud banks.
   const lit=day?'#fff9ec':'#ffe1ce';
   for(let i=0;i<21;i++){
     const u=rand(),x=w*u,y=h*(.12+rand()*.66),length=w*(.05+.18*rand());
     for(let j=0;j<13;j++){
       const a=x+length*(rand()-.5),b=y+rand()*h*.025,l=length*(.27+rand()*.9);
       const rise=h*(.004+rand()*.024);
       g.fillStyle=lit;g.globalAlpha=(y/h)**2*.16+.023;
       g.beginPath();g.moveTo(a-l,b);g.bezierCurveTo(a-.35*l,b-rise,a-l*.25,b+rise*.4,a+l*.52,b-rise);
       g.quadraticCurveTo(a-l*.25,b+rise*.82,a-l,b);g.fill();
     }
   }
   g.globalAlpha=1;
   for(let i=0;i<67;i++){
     g.fillStyle=day?'#2049702c':'#d3edff64';
     g.beginPath();g.arc(w*rand(),h*rand()*.65,.24+.7*rand(),0,tau);g.fill();
   }
   veil(sx,sy,sd*3,sd*3,[[0,'#ffffc4'],[1,'#ffb77e00']]);
   g.fillStyle=day?'#fffdf1':'#fff4cf';g.beginPath();g.arc(sx,sy,sd,0,tau);g.fill();
   g.strokeStyle=lit+'82';g.lineWidth=.8;
   g.beginPath();g.arc(sx,sy,sd*1.29,-PI,0);g.stroke();
   // Ridges are sampled in world space. Each pass has a sharp top and a veiled base.
   const ridges=day?['#ac989c','#8e93a2','#698696','#426d83','#295166']:
     rare?['#986e98','#6e5488','#433e71','#242750','#0e1a37']:
          ['#af8291','#70698c','#46537d','#293e67','#112644'];
   for(const [i,ink] of ridges.entries()){
     const path=new Path2D();path.moveTo(0,h);
     for(let j=0;j<=420;j++){
       const u=j/420,dx=Math.abs(u-.58);
       const detail=.035*sin(u*13+i*8.3)+.019*sin(u*39+i*11)+.008*sin(u*83+i*1.7)+.004*sin(u*150+i*5)+.008*rand();
       const v=.823+.047*i-dx*dx*.68+detail*(.42+1.6*dx);
       const tx=w*u,ty=h*v;
       path.lineTo(tx,ty);
       if(i===4&&rand()<.37&&dx>.22){
         const size=h*(.008+.036*rand());
         path.lineTo(tx+size*.16,ty-size);path.lineTo(tx+size*.32,ty+1);
       }
     }
     path.lineTo(w,h);path.closePath();
     const tint=g.createLinearGradient(0,h*(.722+i*.04),0,h*(.893+i*.04));
     tint.addColorStop(0,ink);tint.addColorStop(1,ink+'42');
     g.fillStyle=tint;g.fill(path);
     g.strokeStyle=ink+'60';g.lineWidth=.6;g.stroke(path);
   }
   // Broken highlights along the water beneath the sun.
   for(let j=0;j<55;j++){
     g.fillStyle=lit;g.globalAlpha=rand()*.44;
     g.fillRect(sx-sd+sd*rand()*1.4,sy+sd*(.78+rand()*2.4),sd*(.13+rand()*.78),.38+rand()*.76);
   }
   for(let j=0;j<w*4;j++){
     g.fillStyle=rand()>.5?'#fff7db':'#172450';g.globalAlpha=rand()*.18;
     g.fillRect(w*rand(),h*(.5+.5*rand()),.3+rand()*1.5,.25+rand()*.74);
   }
   g.globalAlpha=1;
   g.globalCompositeOperation='destination-in';
   gradient(g.createLinearGradient(0,0,w,0),[[0,'#0000'],[.04,'#0001'],[.12,'#0009'],[.25,'#000'],[.8,'#000'],[.92,'#0008'],[1,'#0000']]);
   gradient(g.createLinearGradient(0,0,0,h),[[0,'#0000'],[.17,'#000'],[.83,'#000'],[.93,'#0007'],[1,'#0000']]);
 }
 function wind(){
   c.save();
   // A small flock beats gently across the open sky between the two runs.
   const drift=still()?.4:(t*.026+.34)%1;
   c.translate(w*(.175+drift*.56),h*(.389+sin(drift*tau)*.032));
   c.strokeStyle=day?'#163c5c':'#b7daff';
   c.globalAlpha=sin(PI*drift)*.65;c.lineCap='round';c.lineWidth=1;
   for(let i=0;i<3;i++){
     const k=(.2-i*.031)*r,a=k*(.47+.27*sin(t*3.8+i));
     const x=-k*i*3,y=k*[0,1.57,-1.1][i];
     c.beginPath();c.moveTo(x-k,y-a);c.quadraticCurveTo(x-k*.29,y-a,x,y);
     c.quadraticCurveTo(x+k*.3,y-a,x+k,y-a*.81);c.stroke();
   }
   c.restore();
   c.save();c.strokeStyle=day?'#3a6591':'#97cfff';c.lineWidth=.86;
   for(let i=0;i<3;i++){
     c.globalAlpha=.11+.1*i;
     c.setLineDash([w*.05,w*.014,w*.12,w*.48]);c.lineDashOffset=-t*w*.038-i*15;
     c.beginPath();c.moveTo(w*.016,h*(.62-.032*i));
     c.bezierCurveTo(w*.28,h*(.59-.036*i),w*.41,h*(.07-.036*i),w*.95,h*(.45-.04*i));c.stroke();
   }
   c.restore();
 }
 function spark(x,y,s,color){
   c.fillStyle=color;c.beginPath();
   for(let i=0;i<8;i++){const k=i%2?.23:1;c.lineTo(x+s*k*cos(i*PI/4),y+s*k*sin(i*PI/4))}
   c.closePath();c.fill();
 }
 const amber=()=>day?'#bb4108':'#ffb768';
 const mint=()=>day?'#166257':'#83efdc';
 const skyInk=()=>rare?(day?'#6f4295':'#e1c5ff'):(day?'#204d78':'#add6fa');
 function route(list){
   c.save();c.lineCap='round';c.lineJoin='round';
   for(let i=1;i<list.length;i++){
     const p=list[i-1],q=list[i],a=list[i-2]||p,b=list[i+1]||q;
     const hot=i===n&&active(),done=i<n;
     const dx=q.x-p.x,dy=q.y-p.y,d=hypot(dx,dy),trim=Math.min(.41,1.15*r/d);
     const p1={x:p.x+.2*(q.x-a.x),y:p.y+.2*(q.y-a.y)};
     const q1={x:q.x-.2*(b.x-p.x),y:q.y-.2*(b.y-p.y)};
     // Use the same cubic for the dashed line and its moving directional marker.
     const sample=(s)=>{
       const k=1-s,f=k*k*k,g=3*k*k*s,m=3*k*s*s,o=s*s*s;
       return {x:f*p.x+g*p1.x+m*q1.x+o*q.x,y:f*p.y+g*p1.y+m*q1.y+o*q.y};
     };
     c.strokeStyle=done?mint():hot?amber():skyInk();c.globalAlpha=done?.47:hot?.95:.6;
     c.lineWidth=hot?1.7:1.15;c.setLineDash(done?[]:[1.2,5.7]);c.lineDashOffset=-t*(hot?26:6.5);
     c.beginPath();
     for(let j=0;j<=22;j++){
       const point=sample(trim+(1-trim*2)*j/22);
       if(hypot(point.x-p.x,point.y-p.y)>1.04*r&&hypot(point.x-q.x,point.y-q.y)>1.04*r)c.lineTo(point.x,point.y);
     }
     c.stroke();c.setLineDash([]);
     if(done)continue;
     const u=.5+(hot?.125:.036)*sin(t*2.8),a0=sample(u),a1=sample(u+.03);
     c.save();c.translate(a0.x,a0.y);c.rotate(Math.atan2(a1.y-a0.y,a1.x-a0.x));
     c.lineWidth=hot?2:1.3;c.globalAlpha=hot?1:.8;c.beginPath();
     c.moveTo(-2.8,-3.6);c.lineTo(1.2,0);c.lineTo(-2.8,3.6);c.stroke();c.restore();
   }
   c.restore();
 }
 function hoop(ctx,i,p,front){
   const hot=i===n&&active(),done=i<n,spin=t*(hot?1.52:.53)+i*1.37;
   const hue=hot?amber():done?mint():skyInk(),tip=day?'#164266':'#ecf9ff';
   const tilt=.24*sin(i*1.42+t*.46),ratio=.825+.087*cos(t*.6+i*2.7)+(hot?.068:0);
   ctx.save();ctx.translate(p.x,p.y);
   if(!front){
     const shade=ctx.createRadialGradient(0,0,r*.59,0,0,r*(hot?2:1.3));
     shade.addColorStop(0,day?'#fffaf1dc':'#0d223bd4');
     shade.addColorStop(hot?.35:.43,hue+(hot?'70':'14'));shade.addColorStop(1,hue+'00');
     ctx.fillStyle=shade;ctx.fillRect(-2*r,-2*r,r*4,r*4);
     ctx.fillStyle=hot?(day?'#9a2e00':'#ffda9e'):day?hue:'#eef7ff';
     if(done){
       ctx.strokeStyle=hue;ctx.lineWidth=2.3;ctx.lineJoin=ctx.lineCap='round';
       ctx.beginPath();ctx.moveTo(-r*.29,0);ctx.lineTo(-r*.08,r*.2);ctx.lineTo(r*.33,-r*.24);ctx.stroke();
     }else{
       ctx.font='400 '+clamp(r*.64,13,19)+'px Plex,monospace';
       ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(i+1),0,1);
     }
   }
   ctx.rotate(tilt);ctx.scale(ratio,1);ctx.lineCap='round';ctx.strokeStyle=hue;
   if(!front){
     ctx.globalAlpha=hot?.9:.58;ctx.lineWidth=1;
     ctx.beginPath();
     for(let j=0;j<12;j++){
       const a=spin*.33+j*PI/6,k=j%3?1.18:1.29;
       ctx.moveTo(r*1.13*cos(a),r*1.13*sin(a));ctx.lineTo(r*k*cos(a),r*k*sin(a));
     }
     ctx.stroke();
     if(hot&&!still()){
       const pulse=t*.98%1;
       ctx.globalAlpha=.66*(1-pulse);ctx.lineWidth=1.4;
       ctx.beginPath();ctx.arc(0,0,r*(1.21+.44*pulse),0,tau);ctx.stroke();
     }
   }
   const edge=front?-PI*.5:PI*.5;
   ctx.globalAlpha=hot||done?1:front?.96:.7;
   ctx.lineWidth=(hot?3.9:2.18)*(front?1:.57);
   ctx.beginPath();ctx.arc(0,0,r,edge,edge+PI);ctx.stroke();
   ctx.lineWidth=.74;
   ctx.beginPath();ctx.arc(0,0,r*.875,edge+.13,edge+PI-.13);ctx.stroke();
   if(!done&&(cos(spin)>0)===front){
     ctx.strokeStyle=hot?(day?'#ff733b':'#fff4bf'):tip;ctx.lineWidth=hot?3.75:2.2;
     ctx.beginPath();ctx.arc(0,0,r,spin-.53,spin);ctx.stroke();
     ctx.translate(r*cos(spin),r*sin(spin));ctx.rotate(-tilt);
     ctx.fillStyle=ctx.strokeStyle;ctx.beginPath();
     const s=hot?7:4.4;
     for(let j=0;j<8;j++){const a=j*PI/4,k=j%2?.32:1;ctx.lineTo(s*k*cos(a),s*k*sin(a))}
     ctx.closePath();ctx.fill();
   }
   ctx.restore();
 }
 function draw(){
   if((!awake&&!active())||!w||!h)return;
   c.clearRect(0,0,w,h);
   landscape();c.drawImage(wash,0,0,w,h);wind();
   const list=Array.from({length:count()},(_,i)=>at(i));
   route(list);
   for(const [i,p] of list.entries()){
     hoop(c,i,p,false);if(i!==n||!active())hoop(c,i,p,true);
   }
   for(let i=flares.length-1;i>=0;i--){
     const a=flares[i],u=clamp((t-a.t)/1.1,0,1);
     if(u>=1||still()){flares.splice(i,1);continue}
     c.save();c.globalAlpha=1-u;
     for(let k=0;k<(a.final?58:21);k++){
       const angle=k*2.4,d=(1-(1-u)**3)*r*(1.3+1.65*sin(k*7.2)**2)*(a.final?1.8:1);
       spark(a.x+cos(angle)*d,a.y+sin(angle)*d+26*u*u,(1-u)*(k%4===0?6:3),k%2?mint():amber());
     }c.restore();
   }
 }
 function over(ctx){
   if(!active()||!w||!h)return;
   // A second pass on the glider canvas puts the forward rim above the wings.
   ctx.save();ctx.translate(x,y);hoop(ctx,n,at(n),true);ctx.restore();
 }
 go.onclick=launch;end.onclick=()=>{reset();go.focus({preventScroll:true})};
 swap.onclick=()=>{rare=!rare;r=radius();reset()};
 gate.addEventListener('click',e=>{if(!e.detail&&active()){activate();steer(destination())}});
 window.addEventListener('keydown',e=>{
   if(!active()||e.ctrlKey||e.altKey||e.metaKey||document.querySelector('dialog[open]'))return;
   if(e.key==='Escape'){e.preventDefault();pause();return}
   const step={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
   if(step&&sky.contains(e.target)){
     e.preventDefault();activate();steer(null,step);
   }
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause(true)});
 new MutationObserver(()=>{if(document.querySelector('dialog[open]'))pause(true)}).observe(document.body,{attributes:true,attributeFilter:['open'],subtree:true});
 new IntersectionObserver(([e])=>{awake=e.isIntersecting;if(awake&&still()){t=0;draw()}}).observe(sky);
 ui();
 return {active,draw,over,layout,ui,sample,activate,record,pause,check,sky,destination,
   get bounds(){return {x,y,w,h}},get gate(){return gate}};
};
