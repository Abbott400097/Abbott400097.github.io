/* A small kinetic index. Coordinates are in sphere radii, with +Z toward
   the viewer. The same projection drives the light trails and hit testing. */
(()=>{
 'use strict';
 const host=document.getElementById('terminus');
 if(!host||host.children.length)return;
 const root=document.documentElement;
 const routes=[
   ['#top','Home','回到首页'],['#research','Research','研究经历'],
   ['#projects','Projects','项目'],['#mirror','Hand catch','手势抓取']
 ];
 host.innerHTML='<div class="t-sky"><canvas role="button" tabindex="0"></canvas>'+
   '<div class="t-hint" aria-hidden="true"><svg viewBox="0 0 26 16"><ellipse cx="13" cy="8" rx="12" ry="4.5" transform="rotate(-16 13 8)"/><circle cx="13" cy="8" r="2"/><path d="m18 1 2 3-3 2"/></svg><span></span></div></div>'+
   '<div class="t-links" role="navigation">'+routes.map(([href],i)=>
     '<a class="t-link" href="'+href+'"><span aria-hidden="true">0'+(i+1)+'<svg viewBox="0 0 24 24" class="ic"><path d="M5 19 19 5M6 5h13v13"/></svg></span><b></b></a>'
   ).join('')+'</div>';
 const links=[...host.querySelectorAll('a')],canvas=host.querySelector('canvas');
 links[3].setAttribute('aria-haspopup','dialog');
 const ctx=canvas.getContext('2d'),reduced=matchMedia('(prefers-reduced-motion:reduce)');
 function translate(){
   const zh=root.lang.startsWith('zh');
   host.querySelector('.t-links').setAttribute('aria-label',zh?'网站导航':'Explore the site');
   canvas.setAttribute('aria-label',zh?'旋转星球。拖动或使用方向键，按回车点亮晶体。':'Spin the globe. Drag or use the arrow keys. Press Enter to light the crystal.');
   host.querySelector('.t-hint span').textContent=zh?'拖动旋转':'Drag to rotate';
   links.forEach((el,i)=>el.lastElementChild.textContent=routes[i][zh?2:1]);
 }
 translate();
 if(!ctx)return;
 const {cos,sin,PI,sqrt,abs}=Math,tau=PI*2;
 const limit=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
 let seed=7209;
 function rnd(){seed=Math.imul(1664525,seed)+1013904223>>>0;return seed/4294967296}
 const ice='#a7eaff',gold='#ffc474';
 let w,h,r,cy,dx,dpr,visible=false,dirty=true,quiet=true,raf=0,last=0,active=-1;
 let spin=-.28,tilt=.24,vx=0,vy=0,clock=0,pulse=0,energy=0,hover=false,drag=null;
 let reveal=0,rich=0,light=false;
 const orbit=[
   // yaw on screen, minor axis ratio, radius, phase, angular speed, color
   [-.31,.234,1.90,2.63,.245,ice],
   [ .41,.345,1.52,3.96,-.35,gold],
   [ .82,.585,1.218,.29,.42,ice],
   [-.74,.324,1.47,-.37,-.285,gold]
 ].map(([angle,flat,size,phase,speed,color])=>({angle,flat,size,phase,speed,base:color,color,heat:0,points:[]}));
 function radial(x,y,size,colors){
   const g=ctx.createRadialGradient(x,y,0,x,y,size);
   for(const pair of colors)g.addColorStop(...pair);
   ctx.fillStyle=g;ctx.fillRect(x-size,y-size,size*2,size*2);
 }
 function halo(x,y,size,color,opacity=1){
   ctx.globalAlpha=opacity;
   radial(x,y,size,[[0,color],[.085,color+'b8'],[.36,color+'38'],[1,color+'00']]);
   ctx.globalAlpha=1;
 }
 function spark(x,y,s,color,flare=true){
   halo(x,y,s*6,color,.76);
   if(flare){
     ctx.fillStyle=color;ctx.globalAlpha=.8;
     ctx.beginPath();ctx.moveTo(x-s*5,y);ctx.lineTo(x-s*.55,y-s*.34);
     ctx.lineTo(x,y-s*2.4);ctx.lineTo(x+s*.55,y-s*.34);
     ctx.lineTo(x+s*5,y);ctx.lineTo(x+s*.55,y+s*.34);
     ctx.lineTo(x,y+s*2.4);ctx.lineTo(x-s*.55,y+s*.34);ctx.fill();ctx.globalAlpha=1;
   }
   ctx.beginPath();ctx.arc(x,y,s*.68,0,tau);ctx.fillStyle='#fffcf0';ctx.fill();
 }
 function line(x,y,u,v){
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke();
 }
 // Sampling the surface along warped parallels makes the illuminated
 // ribbons continuous around the silhouette and through a full revolution.
 const rows=[],dust=[];
 for(let band=0;band<85;band++){
   const lat=PI*((band+.5)/85-.5),c=cos(lat),n=Math.round(215*c);
   const row=new Float32Array(n*5);
   for(let i=0;i<n;i++){
     const u=tau*(i+rnd()*.17)/n;
     const fold=.17*sin(3*u+4*lat)+.092*sin(5*u-6*lat+.83)+.05*cos(8*u+8*lat);
     const v=lat+c*(fold+.004*(rnd()-.5));
     const shell=1+.024*sin(2*u+7*lat)*c+.015*sin(4*u+9*lat)*c;
     const a=i*5;
     row[a]=shell*cos(v)*sin(u);row[a+1]=shell*sin(v);row[a+2]=shell*cos(v)*cos(u);
     row[a+3]=.25+.65*rnd()+.65*Math.pow((1+sin(12*lat+u*3))/2,6);
     row[a+4]=.5+.6*rnd();
   }
   rows.push(row);
 }
 for(let i=0;i<385;i++)dust.push([rnd()*2-1,rnd()*2-1,rnd(),rnd()*tau]);
 function stars(){
   for(const [x,y,d,a] of dust){
     const u=x*w*.48+sin(clock*.15+a)*d*8;
     const v=y*h*.46+cos(clock*.19+a)*d*6;
     const s=(.3+d*1.1)*(.88+.16*cos(clock*2+a));
     ctx.globalAlpha=(.22+.42*d)*Math.max(0,1-abs(x)**3);
     ctx.fillStyle=sin(a)>.46?gold:ice;ctx.fillRect(u,v,s,s);
   }
   ctx.globalAlpha=1;
 }
 function shell(){
   const e=r*1.025;
   // Two rims of different temperature and an eclipsed centre.
   const body=ctx.createRadialGradient(-.48*r,-.52*r,0,0,0,e);
   body.addColorStop(0,'#163453');body.addColorStop(.55,'#070f22');
   body.addColorStop(.86,'#091425');body.addColorStop(1,'#13233c');
   ctx.fillStyle=body;ctx.beginPath();ctx.arc(0,0,e,0,tau);ctx.fill();
   ctx.save();ctx.clip();ctx.globalCompositeOperation='lighter';
   halo(-r*.65,-r*.79,r*1.12,'#327abf',.67);
   halo(r*.72,r*.71,r*.97,'#c45b21',.64);
   const edge=ctx.createRadialGradient(0,0,e*.6,0,0,e);
   edge.addColorStop(0,'#3774ae00');edge.addColorStop(.9,'#3279ac1d');edge.addColorStop(1,'#a3ebff53');
   ctx.fillStyle=edge;ctx.fillRect(-e,-e,e*2,e*2);ctx.restore();
 }
 function surface(){
   const ax=cos(spin),bx=sin(spin),ay=cos(tilt),by=sin(tilt);
   const yaw=-.51+.17*sin(spin*.72)-.38*(1-reveal),az=cos(yaw),bz=sin(yaw);
   const gain=1+energy*.28;
   const colors=['#4785ce','#78b9ff','#94e7ff','#ddfaff','#ec8747','#ffbd6d','#ffe6b3'];
   ctx.globalCompositeOperation='lighter';
   for(let k=0;k<rows.length;k++){
     const row=rows[k];
     const threaded=k%7===3;
     let pen=false;
     if(threaded)ctx.beginPath();
     for(let i=0;i<row.length;i+=5){
       const a=row[i]*ax+row[i+2]*bx,b=row[i+2]*ax-row[i]*bx;
       const c=row[i+1]*ay-b*by,z=row[i+1]*by+b*ay;
       if(z<-.21){pen=false;continue}
       const x=a*az-c*bz,y=a*bz+c*az;
       const zoom=5.1/(5.1-z)*(1-(1-reveal)*(.12+.14*sin(k*.03)));
       const u=x*zoom*r,v=y*zoom*r;
       const edge=x*x+y*y;
       if(threaded&&edge>.15){
         if(pen)ctx.lineTo(u,v);else ctx.moveTo(u,v);
         pen=true;
       }else pen=false;
       if(edge<.055||z<0&&row[i+3]<.67)continue;
       const lit=.5-.36*x-.41*y;
       const warm=lit<.34+rich*.04+.21*sin(k*.16);
       const luma=warm?1-lit:lit;
       const face=.27+.55*luma+.17*edge;
       const grain=row[i+3];
       const strength=limit((edge-.055)*2.45)*limit((z+.21)*3)*gain;
       const key=warm?4+limit(Math.floor(grain*face*2.18),0,2):limit(Math.floor(grain*face*2.95),0,3);
       const s=(.43+face*grain*row[i+4]*1.27)*Math.min(r/115,1.4);
       ctx.fillStyle=colors[key];ctx.globalAlpha=limit(strength*face*grain*.96);
       ctx.fillRect(u-s*.5,v-s*.5,s,s);
     }
     if(threaded){
       ctx.strokeStyle=k%3?ice:gold;ctx.globalAlpha=.22;ctx.lineWidth=.52;ctx.stroke();
     }
   }
   ctx.globalAlpha=1;
   ctx.globalCompositeOperation='source-over';
 }
 // Separate near/far passes let the mass hide the reverse half of each
 // orbit. The front arc and its satellite travel across the illuminated face.
 const count=168;
 function paths(){
   orbit.forEach((o,i)=>{
     const angle=o.angle+.09*sin(clock*.17+i)+.16*sin(spin+i*.85);
     const flat=limit(o.flat+.11*sin(tilt+i*.8)+.08*cos(clock*.21+i),.12,.73);
     const slant=sqrt(1-flat*flat),co=cos(angle),si=sin(angle);
     o.head=o.phase+clock*o.speed+.31*spin;
     const radius=o.size*(1+.038*o.heat+.08*(1-reveal));
     let fit=1;
     for(let k=0;k<=count;k++){
       const theta=k*tau/count,x=radius*cos(theta),y=radius*sin(theta);
       const z=slant*y,scale=r*5.1/(5.1-z);
       const q=o.points[k]||(o.points[k]={});
       q.x=(x*co-y*flat*si)*scale;
       q.y=(x*si+y*flat*co)*scale;q.z=z;
       fit=Math.min(fit,w*.462/abs(q.x),(q.y<0?.424:.372)*h/abs(q.y));
     }
     // Preserve the perspective of each orbital plane while keeping the
     // tips inside the available height as its inclination changes.
     if(fit<1)for(const q of o.points){q.x*=fit;q.y*=fit}
   });
 }
 function onTrack(o,t){
   const pos=(t/tau-Math.floor(t/tau))*count,i=Math.min(count-1,Math.floor(pos)),k=pos-i;
   const a=o.points[i],b=o.points[i+1];
   return {x:a.x+k*(b.x-a.x),y:a.y+k*(b.y-a.y),z:a.z+k*(b.z-a.z)};
 }
 function rings(front){
   ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
   orbit.forEach((o,j)=>{
     const width=(j<2?.94:.54)+o.heat*.94;
     ctx.strokeStyle=ctx.fillStyle=o.color;
     ctx.beginPath();
     const start=front?0:count/2,end=start+count/2;
     for(let i=start;i<=end;i++){
       const q=o.points[i];
       if(i===start)ctx.moveTo(q.x,q.y);else ctx.lineTo(q.x,q.y);
     }
     ctx.globalAlpha=(front?.59:.35)+o.heat*.34;
     ctx.lineWidth=width;
     ctx.stroke();ctx.globalAlpha*=.09;ctx.lineWidth=width*7;ctx.stroke();
     // Etched graduation marks on the equatorial track.
     if(j===0){
       ctx.globalAlpha=front?.42:.23;ctx.lineWidth=.8;
       ctx.beginPath();
       for(let i=start;i<end;i++){
         const q=o.points[i],amount=i%7?.014:.04;
         ctx.moveTo(q.x*1.018,q.y*1.018);ctx.lineTo(q.x*(1.018+amount),q.y*(1.018+amount));
       }
       ctx.stroke();
     }
     for(let k=0;k<52;k++){
       const dir=Math.sign(o.speed),a=onTrack(o,o.head-dir*k*.015);
       if((a.z>=0)!==front)continue;
       const b=onTrack(o,o.head-dir*(k+1)*.015);
       const fade=(1-k/52)**2;
       ctx.globalAlpha=fade*.93;ctx.strokeStyle=o.color;
       ctx.lineWidth=(front?2.4:1.6)*fade+.5;line(a.x,a.y,b.x,b.y);
     }
     ctx.globalAlpha=1;
     const a=onTrack(o,o.head);
     if((a.z>=0)===front){
       const size=(front?3.6:2.7)*(1+.55*o.heat);
       spark(a.x,a.y,size,o.color);
       ctx.beginPath();ctx.arc(a.x,a.y,size*2.24,0,tau);
       ctx.lineWidth=.66;ctx.strokeStyle=o.color;ctx.globalAlpha=.7;ctx.stroke();
     }
   });
   ctx.restore();
 }
 const vertices=Array.from({length:8},(_,i)=>[i&1?1:-1,i&2?1:-1,i&4?1:-1]);
 const faces=[[0,1,3,2],[4,6,7,5],[0,2,6,4],[1,5,7,3],[0,4,5,1],[2,3,7,6]];
 function crystal(){
   const size=r*(.173+.016*energy+.022*pulse);
   const a=.95+clock*.32+spin*.61,b=-.58+.085*cos(clock*.39)+tilt*.21,c=.14+.13*sin(clock*.25);
   const points=vertices.map(([x,y,z])=>{
     const i=cos(a)*x+sin(a)*z,j=cos(a)*z-sin(a)*x;
     const u=cos(b)*y-sin(b)*j,v=sin(b)*y+cos(b)*j;
     const perspective=size*7/(7-v);
     return {x:(i*cos(c)-u*sin(c))*perspective,y:(u*cos(c)+i*sin(c))*perspective,z:v};
   });
   const order=faces.map(face=>({face,d:face.reduce((s,k)=>s+points[k].z,0)})).sort((p,q)=>p.d-q.d);
   ctx.save();ctx.globalCompositeOperation='lighter';
   halo(0,0,size*4.8,'#ff7c21',.77+.21*energy);
   halo(0,0,size*2.1,'#ff9b34',.77);ctx.globalCompositeOperation='source-over';
   const glint=['#ffcf76','#fff7cd','#ffc952'];
   order.forEach(({face,d},i)=>{
     const corners=face.map(k=>points[k]),[p,,q]=corners;
     const g=ctx.createLinearGradient(p.x,p.y,q.x,q.y);
     const shine=glint[i%3];
     g.addColorStop(0,shine);g.addColorStop(.23,i===4?'#ffb750':'#f27a22');
     g.addColorStop(.56,i===5?'#9c2d09':'#bf5011');
     g.addColorStop(.93,'#ee8334');g.addColorStop(1,shine);
     const shape=()=>{
       ctx.beginPath();corners.forEach(({x,y})=>ctx.lineTo(x,y));ctx.closePath();
     };
     shape();ctx.globalAlpha=d<0?.45:.85;ctx.fillStyle=g;ctx.fill();
     if(d>=0){
       ctx.save();ctx.clip();ctx.globalCompositeOperation='lighter';
       const mid=corners.reduce((m,v)=>({x:m.x+v.x*.25,y:m.y+v.y*.25}),{x:0,y:0});
       for(let f=0;f<4;f++){
         const k=corners[f],l=corners[(f+1)%4];
         ctx.globalAlpha=.08+.22*Math.max(0,cos(a*3+f+i));
         ctx.fillStyle=shine;ctx.beginPath();ctx.moveTo(mid.x,mid.y);
         ctx.lineTo(k.x,k.y);ctx.lineTo(l.x,l.y);ctx.fill();
       }
       halo(p.x,p.y,size*.9,shine,.53);
       ctx.restore();shape();
     }
     ctx.strokeStyle='#fff4c0';ctx.globalAlpha=d<0?.38:.94;ctx.lineWidth=Math.max(.8,size*.046);ctx.stroke();
   });
   ctx.globalCompositeOperation='lighter';
   const star=points.reduce((p,q)=>p.x+.6*p.y>q.x+.6*q.y?q:p);
   spark(star.x,star.y,size*.093,gold);
   ctx.restore();
 }
 const memoryColors={perfect:'#ffce49',hit:'#6de3c9',miss:'#ff7882'};
 function paint(){
   ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);ctx.translate(dx,cy);
   ctx.save();ctx.globalCompositeOperation='lighter';stars();
   halo(-.52*r,-.3*r,2.1*r,light?'#20509a':'#174a85',.52);
   halo(.62*r,.48*r,r*1.97,'#904023',.48);
   ctx.restore();
   const scale=.9+.10*reveal+.012*energy;
   ctx.scale(scale,scale);
   paths();rings(false);shell();crystal();surface();rings(true);
   if(pulse>0&&!quiet){
     ctx.globalAlpha=pulse*.75;ctx.strokeStyle=gold;ctx.lineWidth=1;
     ctx.beginPath();ctx.arc(0,0,r*(1.42-1.14*pulse),0,tau);ctx.stroke();ctx.globalAlpha=1;
   }
 }
 function wake(){
   dirty=true;
   if(visible&&!document.hidden&&!raf)raf=requestAnimationFrame(frame);
 }
 function frame(time){
   raf=0;
   if(!visible||document.hidden)return;
   if(!dirty&&time-last<30){raf=requestAnimationFrame(frame);return}
   const dt=last?limit((time-last)*.001,0,.05):.016;
   last=time;dirty=false;
   const field=hover||drag||active>=0?1:0;
   energy+=(field-energy)*(quiet?1:1-Math.exp(-dt*8));
   if(quiet){reveal=1;vx=vy=0;pulse=0}
   else{
     clock+=dt*(1+energy*.59);
     reveal=1-(1-reveal)*Math.exp(-dt*4.25);
     pulse=Math.max(0,pulse-dt*.91);
     if(!drag){
       spin+=dt*(.064+vx+energy*.09);
       tilt=limit(tilt+vy*dt,-1.32,1.32);
       vx*=Math.exp(-dt*3.48);vy*=Math.exp(-dt*4.65);
     }
   }
   orbit.forEach((o,i)=>{
     o.heat+=((active===i?1:0)-o.heat)*(quiet?1:1-Math.exp(-dt*10));
     const result=memoryColors[window.motionMemory?.[i]];
     const color=result||o.base;
     if(o.color!==color){
       o.color=color;
       if(result)links[i].style.setProperty('--glint',result);
       else links[i].style.removeProperty('--glint');
     }
   });
   paint();
   if(!quiet)raf=requestAnimationFrame(frame);
 }
 function resize(){
   const rect=canvas.getBoundingClientRect();
   w=rect.width;h=rect.height;dx=w*.5;cy=h*.48;
   if(!w||!h)return;
   dpr=Math.min(devicePixelRatio||1,2,Math.sqrt(2250000/(w*h)));
   r=Math.min(h*.305,w*(innerWidth<=760?.245:.148));
   canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);wake();
 }
 function preferences(){
   quiet=reduced.matches||root.classList.contains('frozen');
   rich=Number(root.dataset.gold)||0;
   light=root.dataset.theme==='light';
   translate();wake();
 }
 function highlight(i){
   if(active===i)return;
   active=i;
   links.forEach((a,j)=>a.classList.toggle('is-lit',j===i));
   wake();
 }
 function hit(e){
   const rect=canvas.getBoundingClientRect(),x=e.clientX-rect.left-dx,y=e.clientY-rect.top-cy;
   let best=e.pointerType==='touch'?16:9,match=-1;
   if(x*x+y*y<r*r*.48)return -1;
   orbit.forEach((o,i)=>{
     for(let j=0;j<o.points.length;j++){
       const p=o.points[j];
       if(p.z<0&&x*x+y*y<r*r*1.05)continue;
       const dist=Math.hypot(x-p.x,y-p.y);
       if(dist<best){best=dist;match=i}
     }
   });
   return match;
 }
 function excite(){
   if(quiet)spin+=.64;
   else {pulse=1;vx+=1.9}
   wake();
 }
 links.forEach((link,i)=>{
   link.onpointerenter=link.onfocus=()=>highlight(i);
   link.onpointerleave=link.onblur=()=>highlight(-1);
 });
 canvas.onpointerenter=()=>{hover=true;wake()};
 canvas.onpointerleave=()=>{hover=false;if(!drag)highlight(-1);wake()};
 canvas.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return;
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp,n:0,i:hit(e)};
   canvas.setPointerCapture(e.pointerId);vx=vy=0;
   highlight(drag.i);wake();
 };
 canvas.onpointermove=e=>{
   if(!drag){
     const i=hit(e);
     canvas.toggleAttribute('data-over',i>=0);
     highlight(i);return;
   }
   if(e.pointerId!==drag.id)return;
   const x=e.clientX-drag.x,y=e.clientY-drag.y,dt=limit((e.timeStamp-drag.time)*.001,.008,.08);
   const rotation=x/r*.98,lift=-y/r*.84;
   spin+=rotation;tilt=limit(tilt+lift,-1.32,1.32);
   vx=limit(.5*vx+.5*rotation/dt,-6,6);vy=limit(.5*vy+.5*lift/dt,-3,3);
   drag.x=e.clientX;drag.y=e.clientY;drag.time=e.timeStamp;
   drag.n+=Math.hypot(x,y);if(drag.n>5)highlight(-1);
   wake();
 };
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
   if(!drag||e.pointerId!==drag.id)return;
   const d=drag;drag=null;
   if(e.type==='pointerup'&&d.n<6){
     if(d.i>=0)links[d.i].click();else excite();
   }else if(e.timeStamp-d.time>85)vx=vy=0;
   if(e.pointerType!=='mouse')hover=false;
   highlight(-1);wake();
 };
 canvas.onclick=e=>{if(!e.detail)excite()};
 canvas.onkeydown=e=>{
   if(e.altKey||e.metaKey||e.ctrlKey)return;
   switch(e.key){
     case 'ArrowRight':spin+=.28;break;
     case 'ArrowLeft':spin-=.28;break;
     case 'ArrowUp':tilt=limit(tilt+.15,-1.32,1.32);break;
     case 'ArrowDown':tilt=limit(tilt-.15,-1.32,1.32);break;
     case 'Home':spin=-.28;tilt=.24;break;
     case 'Enter':case ' ':excite();break;
     default:return;
   }
   e.preventDefault();wake();
 };
 new MutationObserver(preferences).observe(root,{attributes:true,attributeFilter:['lang','class','data-gold','data-theme']});
 new ResizeObserver(resize).observe(canvas);
 new IntersectionObserver(([entry])=>{
   visible=entry.isIntersecting;last=0;
   if(!visible){cancelAnimationFrame(raf);raf=0}
   else wake();
 },{rootMargin:'80px 0px'}).observe(host);
 reduced.addEventListener('change',preferences);
 document.addEventListener('visibilitychange',()=>{
   last=0;
   if(document.hidden){cancelAnimationFrame(raf);raf=0}
   else wake();
 });
 window.addEventListener('catchmemory',wake);
 preferences();resize();
})();
