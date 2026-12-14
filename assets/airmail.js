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
 const best=[0,0],nodes=new Set(),flares=[];
 const active=()=>state==='live'||state==='ready',count=()=>rare?8:6;
 const time=v=>(v/1000).toFixed(2)+' s';
 const main=[[.063,.62],[.225,.32],[.405,.54],[.586,.71],[.766,.31],[.928,.51]];
 const small=[[.15,.28],[.498,.36],[.84,.24],[.84,.67],[.50,.78],[.16,.66]];
 const stars=[[.06,.43],[.25,.67],[.42,.27],[.62,.65],[.78,.28],[.928,.53],[.49,.76],[.19,.26]];
 const compact=[[.17,.265],[.50,.28],[.833,.25],[.68,.52],[.84,.774],[.49,.77],[.154,.76],[.31,.51]];
 const compactMode=()=>w<620;
 function at(i){
   const points=rare?(compactMode()?compact:stars):(compactMode()?small:main);
   const [u,v]=points[i],drift=still()?0:r*(rare?.34:.23),angle=t*(rare?1.42:1)+i*1.7+flightNo;
   return {x:w*u+sin(angle*.78)*drift*.46,y:h*v+cos(angle)*drift};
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
 function layout(origin){
   const a=sky.getBoundingClientRect();
   w=a.width;h=a.height;x=a.left;y=a.top-origin;
   scale=Math.min(2,devicePixelRatio);
   if(art.width!==Math.round(w*scale)||art.height!==Math.round(h*scale)){
     art.width=Math.round(w*scale);art.height=Math.round(h*scale);c.setTransform(scale,0,0,scale,0,0);
   }
   r=compactMode()?clamp(Math.min(w*.086,h*.106),19,34):clamp(Math.min(w*.037,h*.147),24,64);
   day=root.dataset.theme==='light';setGate();
 }
 function center(){
   const box=sky.getBoundingClientRect(),bar=$('.mast').offsetHeight;
   const dest=scrollY+box.top+box.height*.5-(innerHeight+bar)*.5;
   window.scrollTo({top:dest,behavior:still()?'instant':'smooth'});
 }
 function reset(){
   n=timer=0;state='idle';last=goTime=0;flares.length=0;ui();ready(null);
 }
 function launch(){
   if(active()){pause();return}
   if(state!=='pause'){
     n=timer=0;flares.length=0;flightNo++;justWon=false;
   }
   state=timer?'live':'ready';last=performance.now();goTime=last+950;skip=true;
   ui();setGate();center();
   const p=at(n);
   ready({x:x+Math.max(r*.43,p.x-r*1.8),y:y+clamp(p.y+r*1.59,r,h-r)});
   cue('open');gate.focus({preventScroll:true});
 }
 function advanceTime(){
   const now=performance.now();
   if(state==='live')timer+=Math.max(0,now-last);
   last=now;
 }
 function pause(){
   if(!active())return;
   advanceTime();state='pause';ui();ready(null);go.focus({preventScroll:true});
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
     if(justWon)best[+rare]=timer;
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
   if(!awake&&!active())return;

   if(active()&&now>goTime){
     const a=sky.getBoundingClientRect();
     if(a.top< -12||a.bottom>innerHeight+18){pause();return}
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
 function spark(x,y,s,color){
   c.fillStyle=color;c.beginPath();
   for(let i=0;i<8;i++){const k=i%2?.23:1;c.lineTo(x+s*k*cos(i*PI/4),y+s*k*sin(i*PI/4))}
   c.closePath();c.fill();
 }
 function ring(i,p,front=false){
   const hot=i===n&&active(),visited=i<n,lit=hot||visited;
   const tilt=.22*sin(i*1.3+t*.59),ratio=.62+.17*cos(t*.61+i*2.7)+(hot?.12:0);
   const hue=hot?(day?'#a63d00':'#ffba60'):visited?(day?'#12504a':'#70ffcf'):rare?(day?'#803bc2':'#d7a2ff'):(day?'#21507b':'#93ceff');
   c.save();c.translate(p.x,p.y);
   const spin=t*.84+i*1.4;
   if(!front){
     const glow=c.createRadialGradient(0,0,0,0,0,r*2.1);
     glow.addColorStop(0,hue+(hot?'48':'1c'));glow.addColorStop(1,hue+'00');
     c.fillStyle=glow;c.fillRect(-2.2*r,-2.2*r,r*4.4,r*4.4);
     if(visited){
       c.strokeStyle=hue;c.lineWidth=2;c.beginPath();c.moveTo(-7,0);c.lineTo(-2,5);c.lineTo(8,-6);c.stroke();
     }else{
       c.fillStyle=hot?(day?'#69330b':'#ffeacd'):hue;
       c.font='500 '+Math.max(12,r*.41)+'px Plex,monospace';c.textAlign='center';c.textBaseline='middle';
       c.fillText((i+1).toString().padStart(2,'0'),0,1);
     }
   }
   c.rotate(tilt);c.scale(ratio,1);
   c.globalAlpha=lit||state==='idle'?1:.59;
   if(!front){
     c.strokeStyle=hue;c.lineWidth=.96;c.setLineDash([1.5,5]);c.lineDashOffset=-spin*6;
     c.beginPath();c.arc(0,0,r*1.21,0,tau);c.stroke();c.setLineDash([]);
     if(hot){
       c.globalAlpha=.3*(1-(spin%1));
       c.lineWidth=1.2;c.beginPath();c.arc(0,0,r*(1.23+(spin%1)*.6),0,tau);c.stroke();c.globalAlpha=1;
     }
   }
   const band=c.createLinearGradient(0,-r,0,r);
   band.addColorStop(0,day?'#304068':'#ffffff');band.addColorStop(.27,hue);band.addColorStop(.53,hue+'8c');band.addColorStop(.89,hue);band.addColorStop(1,day?'#476e97':'#fff');
   const edge=front?-PI*.5:PI*.5;
   c.strokeStyle=band;c.lineWidth=(hot?4.1:2.35)*(front?1:.61);
   c.shadowColor=hue;c.shadowBlur=hot?14:4;
   c.beginPath();c.arc(front?-1:1,0,r,edge,edge+PI);c.stroke();
   c.shadowBlur=0;c.strokeStyle=hue;c.lineWidth=.7;c.beginPath();c.arc(0,0,r*.9,edge,edge+PI);c.stroke();
   const a=spin*1.68;if((cos(a)>0)===front)spark(r*1.02*cos(a),r*1.02*sin(a),hot?8:4,day?hue:'#fff');
   c.restore();
 }
 function draw(){
   if(!awake&&!active())return;
   c.clearRect(0,0,w,h);
   const list=Array.from({length:count()},(_,i)=>at(i));
   const hue=day?'#365784':'#9edaff';
   c.save();
   c.setLineDash([2,6]);c.lineDashOffset=-t*18;c.strokeStyle=hue;c.globalAlpha=.46;c.lineWidth=1;
   for(let i=1;i<list.length;i++){
     const a=list[i-1],b=list[i],m=(a.x+b.x)/2;
     c.beginPath();c.moveTo(a.x,a.y);c.bezierCurveTo(m,a.y,m,b.y,b.x,b.y);c.stroke();
   }
   c.restore();
   for(const [i,p] of list.entries()){
     ring(i,p);if(i!==n||!active())ring(i,p,true);
   }
   for(let i=flares.length-1;i>=0;i--){
     const a=flares[i],u=clamp((t-a.t)/1.1,0,1);
     if(u>=1||still()){flares.splice(i,1);continue}
     c.save();c.globalAlpha=1-u;
     for(let k=0;k<(a.final?58:21);k++){
       const angle=k*2.4,d=(1-(1-u)**3)*r*(1.3+1.65*sin(k*7.2)**2)*(a.final?1.8:1);
       spark(a.x+cos(angle)*d,a.y+sin(angle)*d+26*u*u,(1-u)*(k%4===0?6:3),k%2?hue:day?'#b64800':'#ffcb70');
     }c.restore();
   }
 }
 function over(ctx){
   if(!active())return;
   const p=at(n);
   // A second pass on the glider canvas puts the forward rim above the wings.
   ctx.save();ctx.translate(x+p.x,y+p.y);
   ctx.rotate(.22*sin(n*1.3+t*.59));ctx.scale(.74+.17*cos(t*.61+n*2.7),1);
   ctx.strokeStyle=day?'#b94a02':'#ffdb91';ctx.shadowBlur=8;ctx.shadowColor=ctx.strokeStyle;ctx.lineWidth=3.1;
   ctx.beginPath();ctx.arc(-1,0,r,-PI*.5,PI*.5);ctx.stroke();ctx.restore();
 }
 go.onclick=launch;end.onclick=()=>{reset();go.focus({preventScroll:true})};
 swap.onclick=()=>{rare=!rare;reset()};
 gate.addEventListener('click',e=>{if(!e.detail&&active()){activate();steer(destination())}});
 window.addEventListener('keydown',e=>{
   if(!active()||e.ctrlKey||e.altKey||e.metaKey||document.querySelector('dialog[open]'))return;
   if(e.key==='Escape'){e.preventDefault();pause();return}
   const step={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
   if(step&&sky.contains(e.target)){
     e.preventDefault();activate();steer(null,step);
   }
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 new MutationObserver(()=>{if(document.querySelector('dialog[open]'))pause()}).observe(document.body,{attributes:true,attributeFilter:['open'],subtree:true});
 new IntersectionObserver(([e])=>{awake=e.isIntersecting;if(awake&&still()){t=0;draw()}}).observe(sky);
 ui();
 return {active,draw,over,layout,ui,sample,activate,record,pause,check,sky,destination,
   get bounds(){return {x,y,w,h}},get gate(){return gate}};
};
