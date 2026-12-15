/* The lines printed on the chart and the wind the glider feels share one
   curved centre line. Each ribbon tapers off at the ends and across its width. */
(()=>{
 'use strict';
 const {PI,sin,cos,min,max,abs,hypot,atan2}=Math,tau=2*PI;
 const fit=(x,lo=0,hi=1)=>max(lo,min(x,hi));
 const courses=[
   [[1300,1030],[1456,933],[1328,510],[1800,508],[1840,188]],
   [[1190,856],[1030,980],[880,1340],[533,964],[412,674]]
 ].map(route=>route.map(([x,y])=>({x,y})));
 const point=(night,stage)=>courses[+night][stage+1];
 function ribbon(x,y,X,Y,bend=0){
   const dx=X-x,dy=Y-y,len=hypot(dx,dy),a=atan2(dy,dx);
   return {x,y,X,Y,bend,len,a,u:dx/len,v:dy/len};
 }
 const common=[
   [[1356,1039,1172,1006,10],[966,928,605,674,54],[622,592,1090,264,-60],
    [680,1510,1160,1642,-52],[2186,502,2360,780,41],[2310,1000,2180,1400,42],[1990,1570,1420,1580,34]],
   [[1290,889,1040,810,-16],[854,653,493,398,32],[528,302,1430,450,64],
    [1668,432,2142,316,-43],[2260,469,2161,765,33],[2070,1430,2090,982,46],[1490,1560,2040,1536,-58]]
 ].map(set=>set.map(p=>ribbon(...p)));
 const secret=courses.map(path=>path.slice(1).map((to,i)=>ribbon(path[i].x,path[i].y,to.x,to.y,[8,-33,38,-24][i])));
 function sample(b,x,y,dx,dy){
   const h=x-b.x,k=y-b.y,s=(h*b.u+k*b.v)/b.len;
   if(s<=0||s>=1)return 0;
   const lateral=abs(k*b.u-h*b.v-b.bend*sin(s*PI));
   if(lateral>74)return 0;
   const slope=PI*b.bend*cos(s*PI)/b.len;
   const along=(dx*(b.u-slope*b.v)+dy*(b.v+slope*b.u))/Math.sqrt(1+slope*slope);
   return max(0,along)**2*fit((74-lateral)/51)*fit(min(s,1-s)*6);
 }
 function wind(night,stage,x,y,dx,dy){
   let power=0;
   for(const b of common[+night])power=max(power,sample(b,x,y,dx,dy));
   const trail=secret[+night];
   for(let i=stage;i<trail.length;i++)power=max(power,sample(trail[i],x,y,dx,dy));
   return power;
 }
 function streaks(c,s,b,tint,hot){
   const {zoom,t,x,y,w,h}=s;
   if(abs(x-(b.x+b.X)/2)>w/zoom/2+abs(b.X-b.x)/2+94||
      abs(y-(b.y+b.Y)/2)>h/zoom/2+abs(b.Y-b.y)/2+94)return;
   const length=b.len;
   c.save();c.translate(b.x,b.y);c.rotate(b.a);
   c.lineCap=c.lineJoin='round';
   const curve=q=>sin(PI*q)*b.bend;
   const shade=c.createLinearGradient(0,0,length,0);
   const color=tint?'#ffde89':s.night?'#b2cfff':'#b5fff8';
   shade.addColorStop(0,color+'00');shade.addColorStop(.23,color+'8c');
   shade.addColorStop(.65,color+'92');shade.addColorStop(1,color+'00');
   function line(a,d,off,w,alpha,ink){
     c.beginPath();
     const n=Math.ceil((d-a)*length/17);
     for(let j=0;j<=n;j++){
       const q=a+(d-a)*j/n;
       c.lineTo(q*length,curve(q)+off*(.7+sin(q*PI)*.3));
     }
     c.strokeStyle=ink;c.lineWidth=w;c.globalAlpha=alpha;c.stroke();
   }
   line(0,1,0,47,hot?.22:.13,shade);
   for(const off of [-20,20])line(0,1,off,1.5,hot?.87:.56,shade);
   for(let i=0;i<14;i++){
     const f=((t*(97+13*(i%4))/length+i*.38197)%1),o=(i%2?1:-1)*(12+i%7*3.5);
     line(max(0,f-(19+i%3*12)/length),f,o,i%4===0?2.1:1.15,.96,shade);
   }
   for(let i=0;i<Math.ceil(length/174);i++){
     const f=.13+.74*((t*.34+.24+i/Math.ceil(length/174))%1);
     c.save();c.translate(f*length,curve(f));c.rotate(atan2(PI*b.bend*cos(f*PI),length));
     c.globalAlpha=.92*sin((f-.13)/.74*PI)**.44;
     for(let j=0;j<3;j++){
       const x=11-j*11;
       c.beginPath();c.moveTo(x-6,-7);c.lineTo(x,0);c.lineTo(x-6,7);
       c.strokeStyle='#0b375979';c.lineWidth=5;c.stroke();
       c.strokeStyle=tint?'#ffe080':'#dcfffb';c.lineWidth=3;c.stroke();
       c.globalAlpha*=.72;
     }
     c.restore();
   }
   c.restore();
 }
 function water(c,s){
   c.save();c.translate(s.w/2,s.h/2);c.scale(s.zoom,s.zoom);c.translate(-s.x,-s.y);
   for(const b of common[+s.night])streaks(c,s,b,false,false);
   if(s.run)for(const [i,b] of secret[+s.night].entries()){
     if(i>=s.run.stage)streaks(c,s,b,true,i===s.run.stage);
   }
   c.restore();
 }
 const gold='#ffd571',cream='#fff6d6',ink='#103749',red='#dc542d';
 function circle(c,r,col){c.fillStyle=col;c.beginPath();c.arc(0,0,r,0,tau);c.fill()}
 function gate(c,t,n,hot){
   c.save();c.globalAlpha=hot?1:.5;
   c.lineCap='round';
   c.fillStyle='#082d442e';c.beginPath();c.ellipse(2,32,32,6,0,0,tau);c.fill();
   c.strokeStyle=ink;c.lineWidth=8;c.beginPath();c.arc(0,0,31,0,tau);c.stroke();
   c.strokeStyle=gold;c.lineWidth=5.6;c.stroke();
   for(let i=0;i<12;i++){
     c.beginPath();c.arc(0,0,31,i*tau/12+t*.39,i*tau/12+.19+t*.39);
     c.strokeStyle=i%3?cream:red;c.lineWidth=4.5;c.stroke();
   }
   if(hot){
     const q=t%1.6/1.6;
     c.globalAlpha=1-q;c.beginPath();c.arc(0,0,36+q*14,0,tau);
     c.lineWidth=1.7;c.strokeStyle=cream;c.stroke();c.globalAlpha=1;
   }
   circle(c,15,ink);circle(c,13.6,gold);
   c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';c.font='700 17px Geist, sans-serif';
   c.fillText(n,0,.6);
   c.restore();
 }
 function above(c,s,project){
   const {run,t,zoom,w,h}=s;if(!run)return;
   for(let i=run.stage;i<3;i++){
     const p=point(s.night,i),a=project(p.x,p.y);
     if(a.x< -70||a.x>w+70||a.y< -70||a.y>h+70)continue;
     const z=fit(zoom,.73,1.34);
     c.save();c.translate(a.x,a.y);c.scale(z,z);gate(c,t,i+1,i===run.stage);c.restore();
   }
   const flash=run.flash;
   if(!flash||s.still||flash.age>1.26)return;
   const a=project(flash.p.x,flash.p.y),q=flash.age/1.26;
   c.save();c.translate(a.x,a.y);c.globalAlpha=1-q*q;
   for(let i=0;i<(flash.done?60:24);i++){
     const angle=i*2.4,d=(31+(i%6)*8)*(1-(1-q)**4)+(flash.done?55:22);
     c.save();c.translate(cos(angle)*d,sin(angle)*d+53*q*q);c.rotate(angle+q*6);
     c.fillStyle=[gold,cream,'#9be7ee','#ff8656'][i%4];c.fillRect(-2,-3,4,6);c.restore();
   }
   c.restore();
 }
 function chart(c,night,stage,w,h,big=false){
   c.save();
   const path=courses[+night],k=big?5:1;
   c.strokeStyle=gold;c.lineWidth=big?3:1.2;c.setLineDash([3*k,2*k]);
   c.beginPath();
   for(const p of path)c.lineTo(p.x*w/2700,p.y*h/1900);
   c.stroke();c.setLineDash([]);
   for(let i=0;i<4;i++){
     const p=path[i+1];
     c.save();c.translate(p.x*w/2700,p.y*h/1900);
     if(big&&i===3&&stage>=3){
       c.scale(.76,.76);window.paintIsle(c,{id:9,night,t:0,still:true});
     }else{
       if(i===3)c.rotate(PI/4);
       circle(c,k*(i===stage?4:2.6),ink);
       const r=k*(i===stage?3.2:2.1);
       c.fillStyle=i<stage?'#99ebcd':gold;
       if(i===3)c.fillRect(-r,-r,2*r,2*r);else circle(c,r,c.fillStyle);
       if(big&&i<3){
         c.fillStyle=ink;c.font='700 16px Geist,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(i+1,0,1);
       }
     }
     c.restore();
   }
   c.restore();
 }
 window.cloudRun={point,wind,water,above,chart,start:night=>courses[+night][0]};
})();
