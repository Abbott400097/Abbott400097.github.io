/* Return Signal. The same paper wing carries three packets into the
   hand. Its joints are projected from a palm and five hinged chains. */
(()=>{
 'use strict';
 const {cos,sin,PI,max,min,hypot}=Math,tau=2*PI;
 const root=document.documentElement,film=document.createElement('dialog');
 film.id='signal-film';film.setAttribute('aria-labelledby','signal-title');
 film.innerHTML=`<canvas aria-hidden="true"></canvas>
   <header><span></span><h2 id="signal-title"></h2></header>
   <button type="button" class="signal-close" autofocus>×</button>
   <div class="signal-buttons"><button type="button" class="signal-repeat"></button><button type="button" class="signal-home"></button></div>`;
 document.body.append(film);
 const $=s=>film.querySelector(s),canvas=$('canvas'),c=canvas.getContext('2d');
 const lang=(a,b)=>root.lang.startsWith('zh')?b:a;
 const still=matchMedia('(prefers-reduced-motion: reduce)');
 const quiet=()=>still.matches||root.classList.contains('frozen');
 const sound=name=>document.dispatchEvent(new CustomEvent('studio-tone',{detail:{name}}));
 const clamp=x=>max(0,min(x,1)),ease=q=>q*q*(3-2*q);
 const ramp=(t,a,b)=>ease(clamp((t-a)/(b-a)));
 const lerp=(a,b,q)=>a+(b-a)*q;
 const dots=[],stars=['#e2faff','#ffe6a1','#93d8ff'];
 let seed=1367;
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 for(let i=0;i<640;i++)dots.push([rand()-.5,rand()-.5,rand(),rand()*tau]);
 const cyan='#90dbff',milk='#fff6ce',gold='#ffc358';
 let w,h,unit,start,raf=0,age=0,px=0,py=0,xTilt=0,yTilt=0,rest=false;
 function path(pts,fill,stroke,lw=1){
   c.beginPath();
   for(const [x,y] of pts)c.lineTo(x,y);
   if(fill){c.closePath();c.fillStyle=fill;c.fill()}
   if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}
 }
 function disk(x,y,r,fill,stroke,lw=1){
   c.beginPath();c.arc(x,y,r,0,tau);
   if(fill){c.fillStyle=fill;c.fill()}
   if(stroke){c.lineWidth=lw;c.strokeStyle=stroke;c.stroke()}
 }
 function glow(x,y,r,color){
   const fade=c.createRadialGradient(x,y,0,x,y,r);
   fade.addColorStop(0,color);fade.addColorStop(1,color.slice(0,7)+'00');disk(x,y,r,fade);
 }
 function star(x,y,r,col){
   c.beginPath();c.moveTo(x,y-r);
   for(let i=0;i<4;i++)c.quadraticCurveTo(x,y,x+r*cos(i*PI/2),y+r*sin(i*PI/2));
   c.fillStyle=col;c.fill();
 }
 function sky(t,q){
   const warm=ramp(t,1.68,2.66);
   const sky=c.createLinearGradient(0,-h*.58,0,h*.48);
   sky.addColorStop(0,'#040d23');sky.addColorStop(.58,'#0b315f');sky.addColorStop(.86,'#33719a');sky.addColorStop(1,'#feae67');
   c.fillStyle=sky;c.fillRect(-w,-h,w*2,h*2);
   c.save();
   glow(0,85,325,'#44baff46');
   c.globalAlpha=warm;glow(0,60,320,'#ffb04544');c.globalAlpha=1;
   for(let i=0;i<dots.length;i++){
     const [u,v,k,f]=dots[i],x=u*w+px*k*4,y=v*h+py*k*4;
     c.globalAlpha=(.52+.35*sin(t*1.6+f))*(.3+.7*k);
     if(i%27===1)star(x,y,3+k*4,stars[i%3]);
     else disk(x,y,.4+.95*k,stars[i%3]);
   }
   c.globalAlpha=.86;
   for(let i=0;i<4;i++){
     const p=[[w,h],[-w,h]];
     for(let j=0;j<=155;j++){
       const x=j/155-.5;
       p.push([x*w,h*(.438+.042*i-.116*Math.abs(x))+(11+i*3)*cos(17*x+i*5)+6*sin(x*42+3*i)+randTopo(j,i)]);
     }
     path(p,['#52698a','#284a6b','#10345b','#081a37'][i]);
   }
   c.globalAlpha=1;
   // Skyline of the same archipelago, printed in a second ink.
   for(let i=0;i<2;i++){
     const center=(i===0?-.35:.357)*w,edge=h*.412+(i===0?8:0),size=min(1.26,w/970);
     c.save();c.translate(center,edge);c.scale(size,size);
     const range=i?135:106;
     path([[-range,39],[-76,7],[-43,-3],[-19,-5],[8,-8],[50,1],[range,51],[range,90],[-range,90]],'#102e51');
     for(let j=0;j<28;j++){
       const x=(j-.5*28)*5.6,y=absHeight(x),a=(10+22*sin(j*.74)**2)*(.75+.25*cos(j));
       if(i===0&&Math.abs(x)<26)continue;
       path([[x-5,y],[x,y-a],[x+5,y],[x+1,y-2],[x+7,y+7],[x-7,y+7]],'#102e51');
     }
     if(!i){
       path([[-14,0],[-7,-58],[7,-58],[14,0]],'#0b2544','#638c9a');
       path([[-13,-55],[-13,-58],[13,-58],[13,-55]],'#0a2040');
       path([[-10,-70],[0,-80],[10,-70]],'#102744');
       c.fillStyle=milk;c.fillRect(-6,-69,12,10);glow(0,-64,43,'#ffe3a1b8');star(0,-64,10,milk);
     }
     c.restore();
   }
   const rad=212+8*q;
   disk(0,0,rad,'#0b1d4939','#8fcaf266');
   for(let i=0;i<96;i++){
     const a=i*tau/96+t*.023,s=i%8===0?8:3;
     path([[(rad+s)*cos(a),(rad+s)*sin(a)],[rad*cos(a),rad*sin(a)]],null,i%8===0?'#dff8ff9e':'#93cdff48');
   }
   for(let i=0;i<3;i++){
     c.save();c.rotate(-.28+.64*i+t*(i===1?-.038:.013));c.scale(1,.42+i*.115);
     c.setLineDash([1.5,4]);disk(0,0,252+i*23,null,[cyan+'72',gold+'88',cyan+'80'][i],1.2);
     const a=t*.55+i*2.6;
     disk((252+i*23)*cos(a),(252+i*23)*sin(a),4,stars[i]);c.restore();
   }
   c.restore();
 }
 function absHeight(x){return Math.abs(x)*.155-4}
 function randTopo(j,i){return sin(j*5.392+i*.7)*3.5+cos(j*1.65)*1.1}
 // Camera yaw and foreshortening are applied after every joint angle.
 function view([x,y,z]){
   const a=x*cos(xTilt)+z*sin(xTilt),d=z*cos(xTilt)-x*sin(xTilt);
   const b=y*cos(yTilt)-d*sin(yTilt),depth=d*cos(yTilt)+y*sin(yTilt);
   const k=900/(900-depth);
   return [a*k,b*k,depth];
 }
 function hand(t,q){
   const land=ramp(t,.14,1.66),lift=(1-land)*134;
   if(!land)return;
   const palm=[[-89,87,5],[-72,-30,-11],[-20,-51,-15],[35,-44,-10],[86,-19,3]];
   const bases=palm.map(p=>view(p)),wrist=view([8,164,-13]);
   const force=ramp(t,1.46,2.64);
   const length=max(420,h*.72);
   path([view([-62,154,-8]),view([62,154,-8]),view([91,length,-53]),view([-91,length,-53])],'#0b2344',cyan);
   c.save();c.translate(0,lift);c.globalAlpha=land;
   // Cuff, thenar plate and five channels for the flexors.
   for(const side of [-1,1]){
     const u=side<0?0:4;
     path([view([side*62,154,-12]),view([side*88,length,-58]),view([side*16,length,-7]),wrist,bases[u]],'#0b2852e0','#93d8ffa3',1.4);
     for(let j=0;j<7;j++){
       const x=side*(19+6*j);
       path([view([x,167,-5]),view([x*1.32,length,-20])],null,'#7bbaff65',1.6);
     }
   }
   const shell=[view([-58,167,0]),...bases,view([91,87,7]),view([61,167,0])];
   path(shell,'#0c325de6',cyan,1.35);
   for(let i=0;i<5;i++){
     const a=bases[i],b=view([i*21-41,140,0]);
     path([b,a,wrist],'#20497988','#72b9eb91');
     path([[b[0]-7,b[1]],a,[b[0]+7,b[1]]],null,'#ffd49382');
   }
   for(let i=0;i<4;i++){
     const r=8+i*5;
     disk(...wrist.slice(0,2),r,i===3?null:'#0d2544','#95dfffbb',i===2?3:1);
   }
   star(wrist[0],wrist[1],10,milk);
   const lengths=[[50,42,31], [72,47,36],[78,51,40],[73,47,36],[57,40,31]];
   const bones=[],joints=[];
   for(let i=0;i<5;i++){
     let p=palm[i];
     joints.push([view(p),i,0]);
     for(let j=0;j<3;j++){
       const grip=ramp(t,1.42+j*.105+(4-i)*.046,2.41+j*.092+(4-i)*.038);
       const flex=i===0?.24+j*.09+grip*.19:[.03,.10,.19][j]+grip*[.36,1.53,2.42][j];
       const spread=i===0?[-1.04,-.35,.34][j]+force*.31:(i-2.45)*(.21-.084*grip)+.014*j;
       const d=lengths[i][j],a=view(p);
       p=[p[0]+d*sin(spread)*cos(flex),p[1]-d*cos(spread)*cos(flex),p[2]+d*sin(flex)];
       const b=view(p);
       bones.push([a,b,(i===4?12:15)-j*1.85,i,j]);
       joints.push([b,i,j+1]);
     }
   }
   for(const [a,b,r,i,j] of bones){
     const k=ramp(t,.18+i*.06+j*.13,.68+i*.06+j*.18);
     if(!k)continue;
     const dx=b[0]-a[0],dy=b[1]-a[1],l=hypot(dx,dy)*k;
     if(l<4)continue;
     c.save();c.translate(a[0],a[1]);c.rotate(Math.atan2(dy,dx));
     const bend=min(6,l*.24);
     path([[0,-r*.6],[bend,-r],[l-bend,-r*.82],[l,-r*.49],[l,r*.47],[l-bend,r*.83],[bend,r],[0,r*.63]],'#153e70',cyan,1.3);
     path([[bend,-r],[l-bend,-r*.81],[l,-r*.45],[0,-r*.5]],'#7cd6ff82');
     path([[1,r*.57],[l,r*.47],[l-bend,r*.82],[bend,r]],'#092041');
     path([[3,0],[l-3,0]],null,milk,1.1);
     c.restore();
   }
   for(const [[x,y],i,j] of joints){
     const k=ramp(t,.02+i*.06+j*.14,.41+i*.06+j*.14);
     if(!k)continue;
     disk(x,y,(j===3?7:9)*k,'#09294b',cyan,1.3);
     disk(x,y,3.8*k,gold);star(x,y,k*(8+4*q),milk);
   }
   c.restore();
 }
 function cube(t){
   const k=ramp(t,1.09,1.83),y=12-99*(1-k)+2.4*cos(t*2.4);
   if(!k)return;
   const a=3.28*ramp(t,1.06,2.59)+.51+.15*sin(t*1.6);
   const b=-.39+.09*cos(t*1.6),s=k*(39+9*ramp(t,2.28,2.62));
   function proj([x,y,z]){
     const u=cos(a)*x+sin(a)*z,v=cos(a)*z-sin(a)*x;
     const h=y*cos(b)-v*sin(b),d=y*sin(b)+v*cos(b);
     return [s*u,s*h,s*d];
   }
   const v=Array.from({length:8},(_,i)=>proj([i&1?1:-1,i&2?1:-1,i&4?1:-1]));
   const faces=[[0,1,3,2],[4,5,7,6],[0,2,6,4],[1,3,7,5],[2,3,7,6],[0,1,5,4]].map((f,i)=>({f:f.map(n=>v[n]),i}));
   faces.sort((a,b)=>a.f.reduce((z,p,i)=>z+p[2]-b.f[i][2],0));
   c.save();c.translate(0,y);c.rotate(-.15);glow(0,0,s*3.3,'#ffb13abb');
   const face=({f,i},near)=>path(f,near?['#ffae3466','#e965174d','#e869227a','#ffb62969','#ff8d243a','#fff27582'][i]:'#71351b91',near?milk:'#ffca60',near?2.1:1);
   faces.slice(0,3).forEach(f=>face(f,false));
   const p=[[.69,0,0],[0,0,.69],[-.69,0,0],[0,0,-.69]].map(proj);
   for(const side of [1,-1])for(let i=0;i<4;i++){
     const m=p[i],n=p[(i+1)%4];
     if(m[2]+n[2]<0)continue;
     path([m,n,proj([0,.8*side,0])],side<0?(i%2?milk:'#ffe181'):(i%2?'#ffae2c':'#ff8311'),milk,.65);
   }
   faces.slice(3).forEach(f=>face(f,true));
   v.forEach(([x,y])=>star(x,y,5.1,milk));c.restore();
 }
 // Three arcs arrive on beats four, six and nine of the 69 BPM triplets.
 function route(t,i){
   const k=clamp((t-[0,.29,.87][i])/[1.16,1.45,1.74][i]),q=1-k;
   const side=i===1?1:-1,span=max(274,w*.55);
   const point=f=>{
     const g=1-f,angle=f*tau*(i===1?-1:1)+[3.2,0,2.42][i];
     return [side*span*g*g+g*(178+66*i)*cos(angle),g*([134,-116,248][i]+sin(angle)*(210+i*37))-58*sin(f*PI)+14];
   };
   if(k===0||k===1&&t>2.61+i*.16)return;
   c.save();c.globalAlpha=1-ramp(t,1.46+i*.5,2.55+i*.18);
   const pts=[];
   for(let j=0;j<=65;j++)pts.push(point(k*j/65));
   path(pts,null,[cyan,'#ff935a',gold][i]+'42',6);path(pts,null,stars[i],1.3);
   for(let j=0;j<24;j++){
     const f=k*(1-j/24),[x,y]=point(f),u=.37*j+t*3;
     disk(x+sin(u)*9,y+cos(u)*5,1.6*(1-j/24),stars[i]);
   }
   const [x,y]=point(k),[a,b]=point(k-.001);
   if(q>.003)window.drawFlightWings(c,{plane:{x,y},size:(22+10*i)*min(1,q*9),clock:t,roll:1+sin(k*7.93+i)*.7,yaw:Math.atan2(y-b,x-a),tilt:-.08,gold:i+1});
   c.restore();
 }
 function render(t){
   const q=ramp(t,2.39,2.61)*(1-ramp(t,2.61,3.58));
   xTilt=.15*sin(t*.8)+px*.17;yTilt=.07*cos(t*1.14)+py*.16;
   c.save();c.translate(canvas.clientWidth/2,canvas.clientHeight*.5);c.scale(unit,unit);
   c.lineCap='round';c.lineJoin='round';sky(t,q);hand(t,q);
   for(let i=0;i<3;i++)route(t,i);
   cube(t);
   if(q){
     c.globalAlpha=q;
     for(let j=0;j<76;j++){
       const u=j*tau/76,v=85+(t-2.39)*(110+51*sin(j*5.4));
       star(v*cos(u),10+v*sin(u),1.6+j%6,milk);
     }
     glow(0,10,143,'#ffedaf77');c.globalAlpha=1;
   }
   c.restore();
 }
 function resize(){
   const d=min(2,devicePixelRatio||1),a=canvas.clientWidth,b=canvas.clientHeight;
   unit=min(a/457,b/(a/b<1.2?735:602));if(unit<=0)return;
   w=a/unit;h=b/unit;
   canvas.width=Math.round(a*d);canvas.height=Math.round(b*d);
   c.setTransform(d,0,0,d,0,0);render(age);
 }
 function tick(now){
   if(!film.open||document.hidden)return;
   age=quiet()?3.61:max(0,(now-start)/1000);
   if(age>=3.44&&!rest){rest=true;film.classList.add('delivered')}
   render(age);
   if(!quiet())raf=requestAnimationFrame(tick);
 }
 function run(){
   cancelAnimationFrame(raf);
   start=performance.now();age=quiet()?3.61:0;rest=false;
   film.classList.remove('delivered');
   resize();tick(start);sound('voyage-finale');
 }
 film.addEventListener('pointermove',e=>{
   if(!quiet()){px=e.clientX/innerWidth-.5;py=e.clientY/innerHeight-.5}
 });
 film.addEventListener('close',()=>{cancelAnimationFrame(raf);sound('voyage-stop');canvas.width=canvas.height=1});
 window.addEventListener('resize',()=>{if(film.open)resize()});
 function resume(){
   if(!film.open)return;
   cancelAnimationFrame(raf);if(!document.hidden)tick(performance.now());
 }
 still.addEventListener('change',resume);document.addEventListener('visibilitychange',resume);
 $('.signal-repeat').onclick=run;
 $('.signal-close').onclick=$('.signal-home').onclick=()=>film.close();
 document.addEventListener('voyage-ending',()=>{
   if(film.open||window.voyage?.rank!==3)return;
   $('header span').textContent=lang('Air Mail   /   Triple Gold','纸翼飞行   /   三金纪念');
   $('h2').innerHTML=lang('Return <em>Signal</em>','回信');
   film.setAttribute('aria-description',lang('Three paper planes return a gold cube to a mechanical hand.','三架纸飞机将金色方块送回机械手掌心。'));
   $('.signal-close').setAttribute('aria-label',lang('Close','关闭'));
   $('.signal-repeat').textContent=lang('Replay','重播');
   $('.signal-home').textContent=lang('Back to chart →','返回航图 →');
   film.showModal();run();
 });
})();
