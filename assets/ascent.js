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
}
function takeoff(event){
 if(event.defaultPrevented||event.button||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
 if(flight){event.preventDefault();return}
 if(!window.drawFlightWings||!window.drawAscentPhoenix)return;
 const canvas=document.createElement('canvas'),g=canvas.getContext('2d');
 if(!g)return;
 event.preventDefault();
 const w=root.clientWidth,h=innerHeight,y0=scrollY;
 if(quiet()||y0<20){atTop();return}
 const b=trigger.getBoundingClientRect(),source={};
 document.dispatchEvent(new CustomEvent('ascent-takeoff',{detail:source}));
 const origin=source.origin;
 const start=origin&&origin.x>=0&&origin.x<=w&&origin.y>=0&&origin.y<=h?origin:
   {x:b.left+b.width/2,y:b.top+b.height/2,yaw:-PI/2,bank:0,tilt:0,clock:0,energy:.24,ink:1,size:b.width*.34};
 const rank=Number(root.dataset.gold)||0;
 const dpr=min(devicePixelRatio||1,2,Math.sqrt(1440000/(w*h)));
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
 let last=0;
 const flares=Array.from({length:w<650?62:108},()=>[Math.random(),Math.random(),Math.random(),Math.random()]);
 const span=min(w*.918,h*.936)/1000;
 const side=start.x>w*.5?1:-1,turn=atan2(sin(-PI/2-start.yaw),cos(-PI/2-start.yaw));
 const night=root.dataset.theme==='dark';
 const power=rank/3;
 const field=g.createLinearGradient(0,0,w*.15,h);
 field.addColorStop(0,'#071124');field.addColorStop(.6,'#0c1223');field.addColorStop(1,'#2b131d');
 function star(x,y,r,ink){
   g.beginPath();g.moveTo(x,y-r*1.38);g.quadraticCurveTo(x,y,x+r,y);
   g.quadraticCurveTo(x,y,x,y+r*1.38);g.quadraticCurveTo(x,y,x-r,y);
   g.quadraticCurveTo(x,y,x,y-r*1.38);g.fillStyle=ink;g.fill();
 }
 function light(x,y,r,rgb,a){
   const grad=g.createRadialGradient(x,y,0,x,y,r);
   grad.addColorStop(0,'rgba('+rgb+','+a+')');grad.addColorStop(.33,'rgba('+rgb+','+a*.42+')');
   grad.addColorStop(1,'rgba('+rgb+',0)');g.fillStyle=grad;g.fillRect(x-r,y-r,2*r,2*r);
 }
 const dest=w>760?.735:.54;
 function track(t){
   const pull=smooth(0,.645,t),drift=smooth(.55,1.83,t),lift=smooth(.75,1.94,t);
   const x=mix(start.x,w*.501,pull)+side*w*.035*sin(pull*PI)
      +w*((dest-.501)*smooth(.99,1.65,t)+.027*sin(drift*PI*1.7));
   const y=mix(start.y,h*.392,pull)-h*.065*sin(pull*PI)-h*.135*drift-h*.114*lift-h*.91*climb(t);
   return {x,y};
 }
 function climb(t){const v=clamp((t-1.25)/.66);return v*v}
 function currents(t,k,x,y){
   const surge=smooth(.39,1.23,t),d=h*(t*.24+surge*.97+t*t*.59);
   const van=track(t+.28);
   g.save();g.globalCompositeOperation='lighter';
   // Successive planes of dust move past the wings at their own depth.
   for(const [u,v,z,q] of flares){
     const py=((v*h+d*(.41+z*.51))%(h*1.1))-.05*h;
     const px=u*w+(x-w/2)*(.07+.11*z)+sin(2*t+u*32)*12;
     const len=1+surge*z*z*min(h*.12,107);
     g.globalAlpha=k*(.17+.55*q)*(.7+.3*cos(t*8+q*72));
     const ink=q<.22&&rank<3?'#84d6ff':z>.7?'#fff2bf':'#ffab47';
     if(z<.45)star(px,py,.6+q*2.65,ink);
     else{
       g.strokeStyle=ink;g.lineWidth=.45+.95*q;
       g.beginPath();g.moveTo(px,py);g.lineTo(px+(px-van.x)*len/h*.23,py+len);g.stroke();
     }
   }
   // Tapered slipstreams follow past positions along the curve.
   for(const s of [-1,1])for(let n=0;n<7;n++){
     const a=.017+n*.013,life=(t*1.26+n*.379)%1;
     g.lineWidth=n%3===0?1.4:.7;
     g.strokeStyle=s===-1&&rank<3&&n%2?'#75bfff':'#ffbc62';
     g.globalAlpha=k*(.04+.14*sin(life*PI)**2);
     g.beginPath();
     for(let j=0;j<=18;j++){
       const u=j/18,p=track(max(0,t-(.05+.45*u)));
       const offset=(.025+.6*u)*span*(100+47*n+52*sin(u*5+t*6+n*.3));
       const xx=p.x+s*offset,yy=p.y+h*(.01+u*.96)+a*h;
       if(!j)g.moveTo(xx,yy);else g.lineTo(xx,yy);
     }
     g.stroke();
   }
   g.restore();
 }
 function land(t){
   // The orbit can be at any angle, including in the non-WebGL renderer.
   const progress=clamp((t-1.68)/.54),r=hero.getBoundingClientRect();
   const cx=parseFloat(hero.style.getPropertyValue('--gx')),cy=parseFloat(hero.style.getPropertyValue('--gy'));
   if(!Number.isFinite(cx)||!Number.isFinite(cy))return;
   const x=r.x+cx,y=r.y+cy,flash=sin(PI*Math.sqrt(progress))**2;
   const unit=min(w,h);
   g.save();g.globalAlpha=flash;
   light(x,y,unit*.23,'255,174,56',.46);
   star(x,y,unit*.036,'#fff7c8');
   for(let i=0;i<22+rank*4;i++){
     const a=i*2.4,rad=unit*(.046+(.055+.12*((i*.623)%1))*(1-(1-progress)**3));
     star(x+rad*cos(a),y+.84*rad*sin(a),1.5+i%5,night?'#ffdf97':'#cf7722');
   }
   g.restore();
 }
 function scene(t){
   g.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
   g.clearRect(0,0,w,h);
   const {x,y}=track(t),unfold=smooth(.27,.358,t),dash=smooth(1.22,1.78,t);
   const sky=smooth(.06,.54,t)*(1-smooth(1.31,1.84,t));
   const glow=smooth(.07,.5,t)*(1-smooth(1.37,1.96,t));
   const bank=-side*.43*(1-smooth(.19,.78,t))+.28*sin(PI*smooth(.72,1.61,t));
   const angle=bank*.28-.14*smooth(.52,1.21,t)+.17*dash;
   if(sky>.001){
     g.globalAlpha=sky*(night?.91:.94);g.fillStyle=field;g.fillRect(0,0,w,h);
     g.globalAlpha=sky;
     light(x,y,span*653,'223,89,32',.23+.08*power);
     if(rank<3)light(x-w*.28,y+h*.2,span*471,'38,126,166',.18);
     g.globalAlpha=1;
   }
   if(glow>.001)currents(t,glow,x,y);
   if(t>.32&&t<.98){
     // The initial fold releases a ring of little paper fragments.
     const u=(t-.32)/.66;
     g.save();g.translate(x,y);g.globalAlpha=sin(PI*u)**1.5;
     for(let j=0;j<39;j++){
       const [q,v,z]=flares[j],a=q*PI*2,r=span*(1-(1-u)**2)*(270+408*v);
       const dx=cos(a)*r,dy=sin(a)*r*.62+u*69;
       g.save();g.translate(dx,dy);g.rotate(a+u*4*z);
       star(0,0,(1.5+4*z)*min(1,span),z>.22||rank===3?'#ffdb88':'#94ddff');
       g.restore();
     }
     g.restore();
   }
   if(t<.358){
     const u=smooth(0,.219,t),tuck=smooth(.225,.35,t);
     // Close the paper wings edge-on against the central keel. The new
     // primaries fan out from the same narrow two folds.
     g.save();g.translate(x,y);g.rotate(angle);g.scale(1-.91*tuck,1-.18*tuck);
     g.rotate(-angle);g.translate(-x,-y);
     window.drawFlightWings(g,{...start,plane:{x,y},clock:start.clock+t,energy:start.energy+u*.4,
       yaw:start.yaw+turn*u+angle*u,bank:mix(start.bank,bank,u),gold:rank,
       tilt:mix(start.tilt,-.1,u),size:mix(start.size,span*80,smooth(.08,.35,t)),ink:mix(start.ink,1,u)*(1-unfold)});
     g.restore();
   }
   if(unfold>0&&t<1.95){
     g.save();g.translate(x,y);g.rotate(angle);
     const size=span*(.235+.765*glide(.245,.825,t))*(1+.086*sin(PI*smooth(.61,1.45,t))-.27*dash);
     g.scale(size,size);g.globalAlpha=unfold*(1-smooth(1.49,1.94,t));
     if(window.drawAscentPhoenix(g,t,rank,bank)===false){
       // An unready image never blocks navigation. The same paper glider
       // continues up the ink trail on an interrupted connection.
       window.drawFlightWings(g,{...start,plane:{x:0,y:0},clock:start.clock+t,
         energy:1,yaw:-PI/2,bank,gold:rank,tilt:0,size:112,ink:1});
     }
     g.restore();
   }
   // A moving glint bridges the original keel and its larger folded crest.
   const ignition=sin(PI*smooth(.18,.455,t));
   if(ignition>.005){
     light(x,y,span*230,'255,184,50',.68*ignition);
     star(x,y,span*55*ignition,'#fffae1');
   }
   if(t>1.68)land(t);
 }
 function tick(now){
   if(flight!==f)return;
   if(quiet()){finish(true);return}
   if(document.querySelector('dialog[open]')){cancel();return}
   const t=max(0,(now-began)/1000);
   if(last<.58&&t>=.58)sound('lift');
   if(last<1.76&&t>=1.76)sound('land');
   // Slow first wingbeat, rapid traversal, then zero velocity at the top.
   const y=(y0-min(.185*h,.095*y0)*smooth(.04,.65,t))*(1-glide(.44,1.77,t));
   if(last<1.77)window.scrollTo({top:y,behavior:'instant'});
   if(t>=2.22){finish(true);return}
   last=t;
   try{scene(t)}catch(error){finish(true);console.warn('Flight ended early',error);return}
   f.frame=requestAnimationFrame(tick);
 }
 sound('wing');tick(began);
}
trigger.addEventListener('click',takeoff);
})();
