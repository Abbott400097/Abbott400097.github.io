/* Map annotations, flight wakes and the stamp transfer. All sprites and the
   camera use the same continuous projection; no screen-sized route diagram. */
(()=>{
 'use strict';
 const {min,max,sin,cos,abs,hypot,PI,atan2}=Math,TAU=2*PI;
 const sat=n=>max(0,min(n,1)),stamps=new Map();
 function stamp(id,night){
   const k=id+Number(night)*10;
   if(!stamps.has(k)){
     const c=document.createElement('canvas');c.width=224;c.height=272;
     const g=c.getContext('2d');g.scale(2,2);window.paintStamp(g,{id,night,found:true});stamps.set(k,c);
   }
   return stamps.get(k);
 }
 function spark(c,x,y,r,color){
   c.fillStyle=color;c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r*.2,y-r*.22);
   c.lineTo(x+r*.8,y);c.lineTo(x+r*.2,y+r*.21);c.lineTo(x,y+r);
   c.lineTo(x-r*.18,y+r*.2);c.lineTo(x-r*.8,y);c.lineTo(x-r*.2,y-r*.23);c.fill();
 }
 function envelope(c,x,y,t,k){
   c.save();c.translate(x,y+3.8*sin(t*2.8));c.scale(k,k);
   for(let i=0;i<4;i++){
     const a=i*1.57+t*.56;
     spark(c,cos(a)*23,sin(a)*16,2.45+1.5*sin(t*3+i*2),'#ffda6b');
   }
   c.rotate(-.11+.11*sin(t*1.7));c.shadowColor='#002336a6';c.shadowBlur=7;c.shadowOffsetY=4;
   c.fillStyle='#ffda70';c.beginPath();c.roundRect(-14,-9,28,18,2);c.fill();c.shadowColor='transparent';
   c.strokeStyle='#9d4726';c.lineWidth=1.1;c.stroke();
   c.fillStyle='#fff5d8';c.beginPath();c.moveTo(-13.3,-8);c.lineTo(0,2);c.lineTo(13.3,-8);c.fill();c.stroke();
   c.fillStyle='#eb5134';c.beginPath();c.arc(0,1,3.3,0,TAU);c.fill();c.restore();
 }
 function ticket(c,x,y,text,scale=1){
   c.save();c.translate(x,y);c.scale(scale,scale);c.textAlign='center';c.textBaseline='middle';
   c.font='550 13px Geist, sans-serif';const w=c.measureText(text).width;
   c.fillStyle='#042632dc';c.beginPath();c.roundRect(-w/2-10,-12,w+20,24,5);c.fill();
   c.fillStyle='#fff7de';c.fillText(text,0,0);c.restore();
 }
 function arrival(c,s,age){
   const {still,w,h,T}=s;
   const top=w>=435&&h>205;
   const scale=min(1.15,(top?w-220:w-26)/255,h/246);
   const x=top?w*.5+16:w*.5,y=top?max(32,h*.11):h*.69;
   const u=still?1:1-(1-sat(age/.43))**3;
   c.save();c.translate(x,y+12*(u-1));c.scale(scale,scale);
   c.globalAlpha=still?1:u*sat((3-age)*3);
   c.fillStyle='#072d46a1';c.beginPath();c.roundRect(-127,-15,254,37,5);c.fill();
   c.fillStyle='#fff1cb';c.beginPath();c.roundRect(-127,-19,254,37,5);c.fill();
   c.save();c.clip();
   for(let i=0;i<8;i++){
     c.fillStyle=i%2?'#346aa0':'#d45536';const j=20-i*6;
     c.beginPath();c.moveTo(-127,j);c.lineTo(-118,j-5);c.lineTo(-118,j-1);c.lineTo(-127,j+4);c.closePath();c.fill();
   }
   c.restore();
   c.translate(-100,-.5);c.rotate(.35);
   c.fillStyle='#e65931';c.beginPath();c.moveTo(0,-12);c.lineTo(-10,-2);c.lineTo(0,13);c.lineTo(10,-2);c.fill();
   c.fillStyle='#ffb52e';c.beginPath();c.moveTo(0,-12);c.lineTo(-10,-2);c.lineTo(0,-2);c.fill();
   c.fillStyle='#1a5677';c.beginPath();c.moveTo(0,13);c.lineTo(10,-2);c.lineTo(0,-2);c.fill();
   c.rotate(-.35);c.translate(117,.5);
   c.fillStyle='#102e46';c.font='600 14px Geist,sans-serif';c.textBaseline='middle';c.textAlign='center';
   c.fillText(T('Kite Cay  ·  Cloud Run complete','风筝岛  ·  穿云航线完成'),0,0,196);
   c.restore();
 }
 function chart(c,s){
   const {w,h,world,isles,wide,focus,t}=s;
   const {a,b,left,top}=s.inset;
   if(h<195)return;
   c.save();c.translate(left,top);
   c.beginPath();c.roundRect(-5,-5,a+10,b+10,7);c.fillStyle='#042432d9';c.fill();
   c.strokeStyle='#a9eae575';c.lineWidth=.85;c.stroke();
   c.strokeStyle='#7fb6ba31';c.lineWidth=.6;
   for(let i=1;i<5;i++){
     c.beginPath();c.moveTo(a*i/5,0);c.lineTo(a*i/5,b);c.stroke();
     c.beginPath();c.moveTo(0,b*i/5);c.lineTo(a,b*i/5);c.stroke();
   }
   c.fillStyle='#58b6c95c';for(const n of world.explored)c.fillRect(n%27*a/27,Math.floor(n/27)*b/19,a/27+.36,b/19+.36);
   for(const p of isles){
     const x=p.x*a/2700,y=p.y*b/1900;
     c.save();c.translate(x,y);c.rotate(-.2-p.id*.58);
     const d=a/96;
     c.fillStyle=p.found?'#f3e5a4':'#90cad775';
     c.beginPath();c.ellipse(0,0,3.9*d,2.1*d,0,0,TAU);c.ellipse(1.2*d,-1.3*d,2*d,1.78*d,0,0,TAU);c.fill();
     c.restore();
     if(p===focus)spark(c,x,y,4.1+sin(t*3.5),'#ffb64d');
   }
   if(s.run)window.cloudRun.chart(c,s.night,s.run.stage,a,b);
   c.translate(world.x*a/2700,world.y*b/1900);c.rotate(world.yaw);c.fillStyle='#edffff';
   c.beginPath();c.moveTo(5,0);c.lineTo(-3,-3);c.lineTo(-1,0);c.lineTo(-3,3);c.fill();c.restore();
 }
 function guide(c,s,project){
   const {w,h,t,focus,run}=s,gate=run?.guiding&&run.gate;
   if(!gate&&!focus||run?.flash?.done)return;
   const target=gate?project(gate.x,gate.y):project(focus.x,focus.y+26);
   const blocked=gate&&(target.y<62&&(target.x<106||target.x>w-62)||
      target.y>s.inset.top-18&&target.x>s.inset.left-18||target.y>h-62&&target.x<65);
   if(!blocked&&target.x>18&&target.x<w-18&&target.y>20&&target.y<h-18)return;
   const dx=target.x-w/2,dy=target.y-h/2;
   const k=min((w/2-22)/max(abs(dx),.01),(h/2-24)/max(abs(dy),.01));
   let x=w*.5+dx*k,y=h*.5+dy*k;
   if(y<62&&(x<108||x>w-62)){if(x<24||x>w-24)y=69;else x=max(112,min(w-69,x))}
   if(y>s.inset.top-18&&x>s.inset.left-18)y=s.inset.top-23;
   if(x<65&&y>h-62)y=h-72;
   c.save();c.translate(x,y);
   if(gate){
     run.hot.x=x;run.hot.y=y;
     c.fillStyle='#072332eb';c.strokeStyle='#ffcf73';c.lineWidth=1.7;
     c.beginPath();c.arc(0,0,17+sin(t*4),0,TAU);c.fill();c.stroke();
   }
   c.rotate(atan2(dy,dx));c.translate(sin(t*3.15)*3,0);
   c.shadowColor='#00202c';c.shadowBlur=5;c.shadowOffsetY=2;
   c.fillStyle='#ffcf73';c.beginPath();c.moveTo(10,0);c.lineTo(-5,-7);c.lineTo(-2,0);c.lineTo(-5,7);c.fill();
   c.fillStyle='#fffcdb';c.beginPath();c.moveTo(10,0);c.lineTo(-5,-7);c.lineTo(-2,0);c.fill();
   for(let i=1;i<4;i++)spark(c,-4-9*i,0,2.18-i*.31,'#fff8d8');
   c.restore();
 }
 window.paintPostMap=function(c,s){
   const {w,h,x,y,t,zoom,night,still,world,wide,isles,playing,burst,speed,boost,wake,bank,gold,destination,stampCount,T}=s;
   const project=(a,b)=>({x:(a-x)*zoom+w*.5,y:(b-y)*zoom+h*.5});
   const at=project(world.x,world.y),k=wide?min(1.4,w/330):max(.78,min(1,w/410));
   c.save();c.clearRect(0,0,w,h);
   // The cay participates in reefs, cloud masks and boat avoidance, never in the nine-stamp count.
   const cay=s.run?.stage>=3?window.cloudRun.point(night,3):null;
   const shores=cay?[...isles,{id:9,x:cay.x,y:cay.y-26}]:isles;
   window.paintSea(c,{...s,isles:shores,front:false});
   window.cloudRun?.water(c,s);
   for(const island of shores){
     const p=project(island.x,island.y);
     if(p.x< -145*zoom||p.x>w+145*zoom||p.y< -103*zoom||p.y>h+152*zoom)continue;
     c.save();c.translate(p.x,p.y);c.scale(zoom,zoom);
     window.paintIsle(c,{id:island.id,t,night,still});c.restore();
   }
   window.paintSea(c,{...s,isles:shores,front:true});
   window.cloudRun?.above(c,s,project);
   for(const island of isles){
     const p=project(island.x,island.y+26),d=hypot(p.x-at.x,p.y-at.y)/zoom;
     if(p.x< -35||p.x>w+35||p.y< -35||p.y>h+35)continue;
     if(!island.found&&d<390){
       c.save();c.globalAlpha=sat((390-d)/105);
       envelope(c,p.x,p.y,t+island.id,k);c.restore();
     }
     if(playing&&island.id===s.focused){
       ticket(c,max(70,min(w-70,p.x)),max(20,min(h-20,p.y>132*zoom+56?p.y-141*zoom:p.y+max(35,63*zoom))),s.name(island.id),min(k,1.13));
     }
   }
   if(!playing){c.restore();return}
   if(!still&&wake.length){
     const color=gold===3||stampCount===9?'#ffd175':s.tailwind>.18?'#98fff0':'#edffff';
     c.save();c.lineCap='round';c.lineJoin='round';
     for(const edge of [-1,1]){
       let prev=null;
       for(const p of wake){
         const age=t-p.t,q=project(p.x,p.y),r=edge*(7+age*12)*k;
         q.x+=-sin(p.yaw)*r;q.y+=cos(p.yaw)*r;
         if(prev){
           c.beginPath();c.moveTo(prev.x,prev.y);c.lineTo(q.x,q.y);c.strokeStyle=color;
           c.lineWidth=boost?2.7:1.3+1.7*s.tailwind;c.globalAlpha=.65*(1-sat(age))**2;c.stroke();
         }
         prev=q;
       }
     }
     c.restore();
   }
   if(destination){
     const m=project(destination.x,destination.y);
     spark(c,m.x,m.y,6+1.3*sin(t*5),'#fff6c9');
   }
   const size=wide?min(32,max(21,w*.028)):max(14,min(21,w*.045));
   c.save();c.translate(at.x+3,at.y+9);c.rotate(world.yaw);
   c.fillStyle='#00223553';c.beginPath();c.ellipse(0,0,size*.93,size*.46,0,0,TAU);c.fill();c.restore();
   window.drawFlightWings(c,{plane:at,clock:t,size,energy:min(1,speed/560),bank,yaw:world.yaw,tilt:-.18,ink:1,day:false,gold,still});
   chart(c,s);guide(c,s,project);
   if(s.run?.flash?.done){
     arrival(c,s,s.run.flash.age);
   }else if(s.run?.stage===3){
     const p=project(s.run.gate.x,s.run.gate.y);
     if(p.x>30&&p.x<w-30&&p.y>52&&p.y<h+5)
       ticket(c,max(55,min(w-55,p.x)),max(20,p.y-151*zoom),T('Kite Cay','风筝岛'),k);
   }
   if(burst){
     const {p,age,n}=burst;
     const u=sat(age/1.8),src=project(p.x,p.y+26);
     if(!still&&age<1.06){
       c.save();c.globalAlpha=1-sat(age/.94)**2;
       for(let i=0;i<21;i++){
         const a=2.4*i+age*.55,r=(1-(1-sat(age))**3)*(34+(i%5)*14)*k;
         spark(c,src.x+cos(a)*r,src.y+sin(a)*r*.8+37*age*age,3.4+(i%3),['#ffd254','#b4f7e9','#ff9364'][i%3]);
       }
       c.restore();
     }
     if(age<1.85){
       const pop=still?1:sat(age/.32),exit=still?0:sat((age-1.1)/.56),f=exit*exit*(3-2*exit);
       const a=max(54,min(w-64,w*.67)),b=h*.42;
       const qx=(1-f)*(a+(src.x-a)*(1-pop)**3)+f*47;
       const qy=(1-f)*(b+(src.y-b)*(1-pop)**3)+f*31-sin(f*PI)*34;
       c.save();c.translate(qx,qy);c.rotate(-.15+.3*(1-pop)-.3*f);
       const scale=(wide?1.12:.59)*min(1,h/243)*(1-(1-pop)**3)*(1-f*.82);
       c.scale(scale,scale);c.globalAlpha=1-f;c.shadowColor='#00162f8c';c.shadowBlur=11;c.shadowOffsetY=7;
       c.drawImage(stamp(p.id,night),-56,-68,112,136);c.restore();
     }
     if(n>=8&&age>.26)ticket(c,w*.5,h*.78,n===8?T('Golden Bough has risen','金枝岛浮出海面'):T('All nine stamps!','邮册已集齐！'),min(k,1.25));
   }
   c.restore();
 };
})();
