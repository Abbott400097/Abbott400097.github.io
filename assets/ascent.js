/* One continuous flight from the contact link to the first orbit. All
   phases sample the same clock. The page itself scrolls, including on iOS. */
(()=>{
'use strict';
const trigger=document.querySelector('#contact .totop'),hero=document.querySelector('.hero');
if(!trigger||!hero)return;
const root=document.documentElement,still=matchMedia('(prefers-reduced-motion:reduce), (forced-colors:active)');
const quiet=()=>still.matches||root.classList.contains('frozen');
const {sin,cos,atan2,min,max,abs,PI}=Math;
const clamp=t=>min(1,max(0,t));
const mix=(a,b,t)=>a+(b-a)*t;
function smooth(a,b,t){const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
function glide(a,b,t){const u=clamp((t-a)/(b-a));return u*u*u*(10+u*(-15+6*u))}
function sound(stage){document.dispatchEvent(new CustomEvent('studio-tone',{detail:{name:'ascent-'+stage}}))}
let flight=null;
function atTop(){
 if(location.hash!=='#top')history.replaceState(history.state,'','#top');
 window.scrollTo({top:0,behavior:'instant'});
 document.querySelector('.brand')?.focus({preventScroll:true});
}
function finish(land){
 const f=flight;
 if(!f)return;
 flight=null;f.listeners.abort();cancelAnimationFrame(f.frame);
 if(land)atTop();
 else sound('cancel');
 f.canvas.remove();root.classList.remove('ascending');
 document.dispatchEvent(new Event('ascent-end'));
}
function takeoff(event){
 if(event.defaultPrevented||event.button||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
 if(flight){event.preventDefault();return}
 if(!window.drawFlightWings||!window.flightTips)return;
 const canvas=document.createElement('canvas'),g=canvas.getContext('2d');
 if(!g)return;
 event.preventDefault();
 const w=root.clientWidth,h=innerHeight,y0=scrollY;
 if(quiet()||y0<20){atTop();return}
 const b=trigger.getBoundingClientRect(),source={};
 document.dispatchEvent(new CustomEvent('ascent-takeoff',{detail:source}));
 const origin=source.origin;
 // If the pointer glider is still arriving from offscreen, launch from
 // the pressed arrow. Otherwise take over its current pose in-place.
 const launchX=b.left+b.width/2,launchY=b.top+b.height/2;
 const nearby=origin&&Math.hypot(origin.x-launchX,origin.y-launchY)<min(215,.29*w);
 const start=nearby&&origin.x>=0&&origin.x<=w&&origin.y>=0&&origin.y<=h?origin:
   {x:launchX,y:launchY,yaw:-PI/2,bank:0,tilt:0,clock:0,energy:.24,ink:1,size:b.width*.34};
 const rank=window.voyage?.rank||Number(root.dataset.gold)||0;
 const dpr=min(devicePixelRatio||1,2,Math.sqrt(1250000/(w*h)));
 canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
 canvas.id='ascent';canvas.setAttribute('aria-hidden','true');
 document.body.append(canvas);root.classList.add('ascending');
 const listeners=new AbortController(),cfg={capture:true,passive:true,signal:listeners.signal};
 const cancel=()=>finish(false);
 // Ignore changes in browser chrome height during mobile scrolling.
 for(const type of ['pointerdown','touchstart','wheel','pagehide','popstate','hashchange'])window.addEventListener(type,cancel,cfg);
 window.addEventListener('resize',()=>{if(Math.abs(w-root.clientWidth)>3)cancel()},cfg);
 window.addEventListener('keydown',e=>{
   if(!['Shift','Alt','Control','Meta'].includes(e.key)&&!(e.repeat&&e.key==='Enter'))cancel();
 },cfg);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)finish(true)},cfg);
 still.addEventListener('change',()=>{if(quiet())finish(true)},cfg);
 const f=flight={canvas,listeners,frame:0};
 const began=performance.now();
 let last=0,previous=0;
 // All clocks run in seconds. Sample the same path for the aircraft, orbit
 // crossings and trailing edges, irrespective of display refresh rate.
 const unit=min(h,w*.91),scale=min(w*.153,h*.189),TAU=PI*2;
 const gold=rank===3;
 const ice=gold?'#ffb437':'#359aff',mist=gold?'#fff193':'#98e6ff';
 const fire=gold?'#ff831e':'#ff742e',honey=gold?'#ffdf58':'#ffb149';
 const timings=[.63,1.09,1.52],end=2.12;
 // Only the diffuse sky wash needs a soft raster. All contours, wings
 // and ribbons stay on the full resolution canvas.
 const wash=document.createElement('canvas');
 wash.width=Math.ceil(w/6);wash.height=Math.ceil(h/6);
 const soft=wash.getContext('2d');
 soft.setTransform(wash.width/w,0,0,wash.height/h,0,0);
 const sky=soft.createLinearGradient(0,0,w*.24,h);
 sky.addColorStop(0,'#040f23');sky.addColorStop(.6,'#071322');sky.addColorStop(1,'#0c101c');
 const target={x:w*(w>760?.74:.51),y:h*(w>760?.32:.46)};
 function locate(){
   const r=hero.getBoundingClientRect(),x=parseFloat(hero.style.getPropertyValue('--gx')),y=parseFloat(hero.style.getPropertyValue('--gy'));
   if(Number.isFinite(x)&&Number.isFinite(y)){
     target.x=x+r.x;target.y=y+r.y+scrollY;
   }
 }
 locate();
 // A little steering is available during the pass. Letting go requires no
 // input: the final approach is always registered to the live cube.
 let aimX=0,aimY=0,windX=0,windY=0;
 window.addEventListener('pointermove',e=>{
   if(e.pointerType==='touch')return;
   aimX=clamp(e.clientX/w)*2-1;aimY=clamp(e.clientY/h)*2-1;
 },cfg);
 // Overlapping quintic movements carry speed through all three rings.
 // The landing position is sampled in document space, so the scroll and
 // the glider can settle independently without changing the bend behind it.
 const x0=start.x/w,sy=start.y/h;
 const mobile=w<=760;
 function course(t){
   const steer=glide(.05,.56,t)*(1-glide(1.42,end,t));
   const x=x0+(.304-x0)*glide(0,.734,t)
      +.396*glide(.517,1.207,t)-.371*glide(.973,1.644,t)
      +(target.x/w-.329)*glide(1.392,end,t);
   const lane=mobile?min(.77,max(.565,target.y/h+.072)):.554;
   const y=sy+(.411-sy)*glide(0,.525,t)
      +.139*glide(.36,.927,t)-.182*glide(.767,1.362,t)
      +(lane-.368)*glide(1.232,1.829,t)
      +(target.y/h-lane)*glide(1.663,end,t);
   return {x:w*x+windX*steer,y:h*y+windY*steer};
 }
 // Lean into a turn just before the centreline crosses it. A positive
 // forward component keeps yaw continuous even on a tall portrait screen.
 const heading=t=>{
   const a=course(t-.078),b=course(t+.126);
   const dx=(b.x-a.x)/(.204*w),dy=(b.y-a.y)/(.204*h);
   return atan2(-1.16+.31*max(-1,min(1,dy)),dx);
 };
 const entry=heading(0),offset=atan2(sin(start.yaw-entry),cos(start.yaw-entry));
 // Integrate a smooth angular velocity, with a constant-speed middle.
 function barrel(t){
   const u=clamp((t-.686)/.721),r=.226;
   const ease=x=>x*x*x*(1-.5*x)*r;
   return (u<r?ease(u/r):u>1-r?1-r-ease((1-u)/r):u-r*.5)/(1-r);
 }
 function sample(t){
   const p=course(t),turn=glide(0,.318,t);
   const speed=glide(0,.53,t),pull=glide(1.514,end,t);
   // Keep the nose on the approach vector as translational speed fades.
   const yaw=heading(min(t,1.855))+offset*(1-turn);
   // Pass close to the viewer, then let the plane recede a little
   // farther at each crossing, with no stops between changes of scale.
   const pass=(at,width)=>Math.exp(-(((t-at)/width)**2));
   const close=pass(.53,.217),second=pass(1.015,.19),third=pass(1.476,.19);
   const bank=.64*sin((t-.51)*6.94)+.15*cos(10.5*t)-.24*close;
   const roll=mix((gold?1.04:.81)+start.bank*(gold?.24:.45),PI*.5+bank,turn)+TAU*barrel(t);
   const tilt=mix(start.tilt,-.43-.19*speed+.204*close-.164*pull+.068*sin(11*t),turn);
   const zoom=.422+.639*close+.377*second+.26*third;
   const size=mix(start.size,scale*zoom,glide(0,.446,t))*(1-.984*glide(1.635,end+.009,t));
   return {plane:p,size,clock:start.clock+t,energy:speed,ink:mix(start.ink,1,turn)*(1-smooth(end-.054,end+.026,t)),
     bank,yaw,roll,tilt,gold:rank};
 }
 function star(x,y,r,color){
   g.beginPath();g.moveTo(x,y-r*1.45);g.quadraticCurveTo(x,y,x+r,y);
   g.quadraticCurveTo(x,y,x,y+r*1.45);g.quadraticCurveTo(x,y,x-r,y);
   g.quadraticCurveTo(x,y,x,y-r*1.45);g.fillStyle=color;g.fill();
 }
 function haze(x,y,r,color,amount,ctx=g){
   if(amount<=0||r<1)return;
   const a=ctx.createRadialGradient(x,y,0,x,y,r);
   a.addColorStop(0,color);a.addColorStop(1,color+'00');
   ctx.save();ctx.globalAlpha*=amount;ctx.fillStyle=a;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore();
 }
 function line(points,color,width,alpha){
   if(alpha<=0)return;
   g.globalAlpha=alpha;g.beginPath();
   for(const p of points)g.lineTo(p.x,p.y);
   g.strokeStyle=color;g.lineWidth=width;g.stroke();
 }
 function ribbon(points,color,half,alpha){
   g.beginPath();
   for(const side of [-1,1]){
     for(let i=0;i<points.length;i++){
       const j=side===1?i:points.length-1-i;
       const p=points[j];
       g.lineTo(p.x+p.nx*half*side,p.y+p.ny*half*side);
     }
   }
   g.closePath();g.globalAlpha=alpha;g.fillStyle=color;g.fill();
 }
 function wake(t,k){
   if(t<=0||k<=0)return;
   const age=min(t,.536),n=max(2,Math.ceil(age*120)),curves=[[],[]];
   const flow=smooth(.18,.69,t);
   for(let j=0;j<=n;j++){
     const u=j/n,d=u*age,pose=sample(t-d),tips=window.flightTips(pose);
     for(let i=0;i<2;i++){
       const v=tips[i],q=pose.plane;
       const x=q.x+v.x+d*windX*1.7+sin(u*6+t*9+i)*d*unit*.031;
       const y=q.y+v.y+d*h*(.46+flow*1.22)+d*d*h*.74;
       curves[i].push({x,y});
     }
   }
   for(let i=0;i<2;i++){
     const c=curves[i],tint=i?fire:ice,inner=i?honey:mist;
     for(let j=0;j<=n;j++){
       const a=c[max(0,j-1)],b=c[min(n,j+1)],dx=b.x-a.x,dy=b.y-a.y;
       const f=(1-j/n)**1.48/max(.1,Math.hypot(dx,dy));
       c[j].nx=dy*f;c[j].ny=-dx*f;
     }
     const width=(.9+unit*.008*flow)*(1-.82*smooth(1.62,end+.03,t));
     ribbon(c,tint,width*3.9,k*.087);
     ribbon(c,tint,width*1.82,k*.255);
     ribbon(c,tint,width*.98,k*.94);
     ribbon(c,inner,width*.61,k*.97);
     ribbon(c,'#fffdfa',width*.216,k);
     // Air slides away from the wing in thin, slightly delayed filaments.
     for(let z=1;z<6;z++){
       const dist=unit*(.012+z*z*.0068)*(i?1:-1);
       const q=c.map((p,j)=>{
         const offset=dist*sin(j/n*PI*.86)*(1+.14*sin(t*7+j*.14+z));
         return {x:p.x+p.nx*offset,y:p.y+p.ny*offset};
       });
       line(q,z%2?inner:tint,z===2?1.5:.76,k*(.53-z*.064));
     }
     const head=c[0];g.globalAlpha=k;
     haze(head.x,head.y,unit*.039,inner,.66);star(head.x,head.y,unit*.005+1,'#fff9dd');
   }
 }
 // Intersections with the three slanted orbital planes. Perspective projects
 // the far and near halves separately, with an expanding wave at contact.
 function gate(t,index,fog,front){
   const when=timings[index],age=t-when,z=1-3.28*age;
   if(age<-.692||z<.168)return;
   const delta=1/z,swing=[-.36,.34,-.22][index],phase=t*(index%2?-3.8:4.1)+index*1.86;
   const k=fog*smooth(-.69,-.28,age)*(1-smooth(.142,.246,age));
   if(k<=0)return;
   const hit=smooth(-.063,.027,age)*(1-smooth(.037,.221,age));
   const focus=course(when),x=mix(w*.502,focus.x,delta),y=mix(h*.195,focus.y,delta)+age*.11*h;
   const bend=[-.49,.61,-.36][index],cs=cos(swing),sn=sin(swing),r=unit*[.295,.264,.235][index];
   const left=index!==1;
   const col=left?honey:mist,accent=left?fire:ice;
   function project(a,f=1){
     const A=cos(a),B=sin(a),depth=z-.105*B;
     const scale=f*r/max(.103,depth),bx=A*scale,by=B*scale*cos(bend);
     return {x:x+cs*bx-sn*by,y:y+sn*bx+cs*by};
   }
   function arc(a,b,f,colour,pen,opacity,steps){
     const pts=[];
     for(let j=0;j<=steps;j++)pts.push(project(a+(b-a)*j/steps,f));
     line(pts,colour,pen,k*opacity);
   }
   const start=front?0:PI,stop=start+PI;
   const weight=min(3,delta**.79)*(1+hit*.74),ink=hit>.42?'#fff5d4':col;
   if(hit>.01){
     g.globalAlpha=k*hit;
     haze(x,y,r*1.75,accent,.21);
   }
   arc(start,stop,1,accent,21*weight,.095,86);
   arc(start,stop,1,accent,7*weight,.45,86);
   arc(start,stop,1,ink,2.3*weight,1,86);
   arc(start,stop,.971,ink,.91*weight,.82,86);
   arc(start,stop,1.096+hit*.18,col,.93*weight,.43,86);
   for(let j=0;j<36;j++){
     const a=start+j*PI/36;
     const m=j%6===0;
     line([project(a,1.017),project(a,m?1.085:1.04)],ink,(m?1.9:.83)*weight,k*(m?.95:.56));
   }
   for(let j=0;j<3;j++){
     const a=(phase+TAU*(3+j/3))%TAU;
     if(a<start||a>=stop)continue;
     const p=project(a);
     arc(a-.31,a,1.035,'#fff7e0',weight*2,.95,14);
     g.globalAlpha=k;
     haze(p.x,p.y,weight*23,accent,.92);star(p.x,p.y,weight*6.3,'#fff8dc');
   }
   if(age>0){
     const u=age/.26;
     for(let j=0;j<22;j++){
       const a=start+PI*(j+.46)/22;
       const length=1+u*(.15+.31*sin(j*12.35)**2);
       line([project(a,length),project(a,length+u*(j%3===0?.16:.047))],j%3?ink:accent,weight*1.13,k*(1-u)*.92);
     }
   }
 }
 const particles=Array.from({length:w<600?88:166},(_,i)=>[i*2.399963,.04+(i*17%47)/49,.2+(i*11%34)/42]);
 function skyway(t,fog,p){
   const x=w*.5+.3*(p.x-w*.5),y=h*.22;
   const velocity=smooth(.22,.87,t)*(1-smooth(1.46,1.83,t));
   soft.clearRect(0,0,w,h);soft.globalAlpha=.79;soft.fillStyle=sky;soft.fillRect(0,0,w,h);
   soft.globalAlpha=1;
   haze(x,y,unit*.79,gold?'#bc5212':'#0954b9',.31,soft);
   haze(p.x,p.y,unit*.525,'#4286f7',.166,soft);
   g.globalAlpha=fog;g.drawImage(wash,0,0,w,h);
   // The fine contour lines recede toward the vanishing point and
   // sweep past the camera, with a narrow highlight following each bank.
   const slope=sin(t*6.9)*.19;
   for(const side of [-1,1]){
     const base=side<0?mist:honey;
     g.save();g.translate(x,y);g.rotate(slope);
     for(let n=0;n<14;n++){
       const bias=(n/13)**1.24,depth=.13+.53*bias;
       const offset=side*depth*w;
       const bend=sin(4.1*t-bias*1.8)*unit*.16;
       g.beginPath();g.moveTo(side*(.032+.046*bias)*w,h*.013);
       g.bezierCurveTo(offset*.29+bend*.16,h*.17,
         offset*.89-bend*1.2,h*.19+unit*(.29-depth*.4),offset*2.53+bend,h*1.09);
       g.globalAlpha=fog*(.038+.082*sin(t*4.4-bias*4)**4);
       g.lineWidth=n%4?.76:1.62;g.strokeStyle=base;g.stroke();
     }
     g.restore();
   }
   const travel=.19*t+.34*smooth(.19,1.53,t)+.32*t*t;
   for(let i=0;i<particles.length;i++){
     const [angle,bias,dist]=particles[i];
     const d=(bias+travel*dist)%1,r=.061+d*d*.93;
     const u=angle+.045*sin(t*4+angle*6);
     const dx=cos(u)*w,dy=(sin(u)+.32)*h;
     const len=(.002+velocity*(.004+.094*dist**4))*r;
     const alpha=fog*min(1,d*3)*(1-smooth(.77,1,d));
     const col=i%4===0?honey:i%3?mist:'#fff9e4';
     if(i%6===0){
       g.globalAlpha=alpha*.92;star(x+dx*r,y+dy*r,1+dist*2.5,col);
     }else line([{x:x+dx*r,y:y+dy*r},{x:x+dx*(r+len),y:y+dy*(r+len)}],col,.5+dist,alpha*.6);
   }
 }
 function arrive(t){
   const u=clamp((t-end+.045)/.48),pulse=sin(PI*Math.sqrt(u))**2;
   if(pulse<=0)return;
   const {x,y}=target;
   // The two wakes wind up on opposite sides of the cube and fade along
   // the same ellipse as the fine orbit lines in the playable scene.
   for(const s of [-1,1]){
     const points=[],radius=unit*(.045+.138*(1-(1-u)**3));
     const spin=s*.56,angle=4.35*u+s*1.57;
     for(let j=0;j<=32;j++){
       const a=angle-1.72*(1-j/32),A=cos(a)*radius,B=sin(a)*radius*.56;
       points.push({x:x+A*cos(spin)-B*sin(spin),y:y+B*cos(spin)+A*sin(spin)});
     }
     line(points,s<0?mist:honey,1.7,pulse*.92);
     const head=points[points.length-1];
     star(head.x,head.y,unit*.009,'#fff9eb');
   }
   g.globalAlpha=pulse;
   haze(x,y,unit*.19,'#ffc354',.75);
   star(x,y,unit*.045,'#fff7d9');
   for(let i=0;i<24;i++){
     const a=TAU*i/24+.37*u,r=unit*(.025+(.071+.056*sin(i*17)**2)*(1-(1-u)**3));
     const tail=r+unit*.023*(1-u);
     line([{x:x+cos(a)*r,y:y+sin(a)*r},{x:x+cos(a)*tail,y:y+sin(a)*tail}],i%2?mist:honey,1.25,pulse);
   }
 }
 function scene(t){
   g.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
   g.clearRect(0,0,w,h);
   if(t>1.4)locate();
   const ease=1-Math.exp(-max(0,t-last)*8.4);
   windX+=(unit*.109*aimX-windX)*ease;
   windY+=(unit*.084*aimY-windY)*ease;
   const pose=sample(t),fog=smooth(.054,.465,t)*(1-smooth(1.46,end-.043,t));
   g.save();g.lineCap='round';g.lineJoin='round';
   if(fog>0)skyway(t,fog,pose.plane);
   for(let i=2;i>=0;i--){
     gate(t,i,fog,false);
     if(t<timings[i])gate(t,i,fog,true);
   }
   const intensity=smooth(0,.19,t)*(1-smooth(end-.126,end+.212,t));
   if(intensity>0)wake(t,intensity);
   g.globalAlpha=1;
   if(t<end+.026)window.drawFlightWings(g,pose);
   for(let i=2;i>=0;i--)if(t>=timings[i])gate(t,i,fog,true);
   if(t>end-.045)arrive(t);
   g.restore();
 }
 function tick(now){
   if(flight!==f)return;
   if(quiet()){finish(true);return}
   if(document.querySelector('dialog[open]')){cancel();return}
   // A missed refresh must not skip an entire bend. Smooth an isolated
   // stall over later frames, keeping the same time for scroll and ink.
   const wall=max(previous,(now-began)/1000),dt=wall-previous;
   const step=dt>.045?.045+.12*(dt-.045):dt;
   const t=min(wall,last+step+min(.003,dt*.09));
   previous=wall;
   if(last<.55&&t>=.55)sound('lift');
   const landing=last<end&&t>=end;
   if(landing)sound('land');
   // Ease into the first bend, accelerate through the course, then coast home.
   const y=(y0-min(.185*h,.095*y0)*smooth(.04,.65,t))*(1-glide(.228,1.784,t));
   if(last<1.784)window.scrollTo({top:y,behavior:'instant'});
   if(t>=end+.46&&!landing){finish(true);return}
   // Preserve the one frame when paper and cube meet even when a cold
   // WebGL frame straddles the exact landing time.
   try{scene(landing?end:t)}catch(error){finish(true);console.warn('Flight ended early',error);return}
   last=t;
   f.frame=requestAnimationFrame(tick);
 }
 sound('wing');tick(began);
}
trigger.addEventListener('click',takeoff);
})();
