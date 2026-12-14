(()=>{
 'use strict';
 const host=document.querySelector('#flight');
 if(!host||host.querySelector('canvas'))return;
 const root=document.documentElement,canvas=document.createElement('canvas'),ctx=canvas.getContext('2d'),note=document.createElement('span');
 if(!ctx)return;
 host.append(canvas,note);
 canvas.tabIndex=0;
 canvas.setAttribute('role','button');
 note.className='flight-note';
 note.setAttribute('aria-hidden','true');
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 const still=()=>media.matches||root.classList.contains('frozen');
 const {sin,cos,abs,atan2,exp,hypot,PI}=Math,clamp=(x,l,h)=>Math.min(h,Math.max(l,x));
 const dist=(p,q)=>hypot(p.x-q.x,p.y-q.y),mix=(p,q,t)=>({x:p.x+(q.x-p.x)*t,y:p.y+(q.y-p.y)*t});
 let w=0,h=0,size=0,light,visible=false,frame=0,last=0,clock=.624,bank=0,yaw=0,tilt=0;
 let plane,trail=[],drag=null,hover=null,route=[],saved=[],hold=0,energy=0;
 function label(){
  const zh=root.lang.startsWith('zh');
  light=root.dataset.theme==='light';
  note.innerHTML=(zh?'画条航线':'Draw a flight path')+'<svg viewBox="0 0 75 32" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M2 5C19 4 27 22 39 14C51 5 32 -1 37 11C42 24 58 27 72 17M62 17Q69 16 73 16L69 26"/></svg>';
  canvas.setAttribute('aria-label',zh?'纸飞机，拖动画航线，按回车重飞':'Paper plane. Drag to draw a flight path. Press Enter to fly again.');
 }
 function air(t){
  const s=sin(t);
  return {x:w*(.5+.426*s-.136*sin(5*t)*exp(-1.85*s*s)),y:h*(.50+.264*cos(4*t)+.04*sin(t*2)-.086*s**8)};
 }
 function start(){
  plane=air(clock);trail=[];
  for(let i=124;i>=0;i--)trail.push(air(clock-i*.016));
  orient(air(clock-.008),plane,1);bank=0;
 }
 function orient(p,q,dt){
  let x=q.x-p.x,y=q.y-p.y;
  if(hypot(x,y)<.04)return;
  const a=atan2(y,x),turn=atan2(sin(a-yaw),cos(a-yaw));
  bank+=(clamp(turn*1.85,-.83,.83)-bank)*(1-exp(-dt*6));
  yaw+=turn*(1-exp(-dt*13));
  tilt+=(-.12+.13*cos(clock*3)-tilt)*(1-exp(-dt*6));
 }
 function glider(){
  const scale=size*(1+.07*cos(clock*2)+.095*energy);
  const roll=.68+bank*.4+sin(clock*5)*.09;
  function project([x,y,z]){
   const b=z*sin(roll)+y*cos(roll),d=z*cos(roll)-y*sin(roll);
   const a=x*cos(tilt)-d*sin(tilt),c=x*sin(tilt)+d*cos(tilt),k=scale/(1-c*.19);
   return {x:(a*cos(yaw)-b*sin(yaw))*k,y:(a*sin(yaw)+b*cos(yaw))*k,z:c};
  }
  // A single folded sheet. Both wings, the two centre folds and keel share a nose.
  const tip=[1.2,0,0],keel=[-.79,.37,0],spine=[-.6,.09,0];
  const faces=[];
  const face=(points,...colors)=>{const f=points.map(project);faces.push({f,colors,z:f.reduce((n,v)=>n+v.z,0)/f.length})};
  for(const side of [-1,1]){
   const far=side<0,wing=[-1.03,-.14,1.13*side],fold=[-.66,-.075,.122*side];
   face([tip,wing,fold],...(far?['#edf8ff','#bcd8ff','#407ece']:['#d2ecff','#faffff','#8dbafe']));
   face([tip,fold,spine],...(far?['#6a9bdb','#224c9d','#123068']:['#ffa13b','#ffdb86','#ee7939']));
   if(far)face([tip,spine,keel],'#94c9ff','#3561a4','#122e59');
  }
  ctx.save();ctx.translate(plane.x,plane.y);
  const aura=ctx.createRadialGradient(0,0,0,0,0,scale*1.58);
  aura.addColorStop(0,light?'#2863be28':'#589bff4a');aura.addColorStop(1,'#5da5ff00');
  ctx.fillStyle=aura;ctx.fillRect(-2*scale,-2*scale,4*scale,4*scale);
  for(const {f,colors} of faces.sort((a,b)=>a.z-b.z)){
   const [a,b,c]=f,g=ctx.createLinearGradient(a.x,a.y,b.x,b.y);
   colors.forEach((v,i)=>g.addColorStop(i/2,v));
   ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(c.x,c.y);ctx.closePath();
   ctx.fillStyle=g;ctx.fill();
   ctx.lineWidth=.7;ctx.strokeStyle=light?'#3456968f':'#f2faffaf';ctx.stroke();
  }
  const [a,b,c]=[tip,[-1.03,-.14,1.13],[-.66,-.075,.122]].map(project);
  const at=(u,v)=>mix(mix(b,c,v),a,u);
  ctx.beginPath();for(const p of [at(.13,0),at(.186,0),at(.48,.73)])ctx.lineTo(p.x,p.y);
  ctx.fillStyle='#ff9b43';ctx.fill();
  ctx.restore();
 }
 function path(points){
  ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);
  for(let i=1;i<points.length-1;i++){
   const p=points[i],q=points[i+1];ctx.quadraticCurveTo(p.x,p.y,(p.x+q.x)/2,(p.y+q.y)/2);
  }
  const p=points[points.length-1];ctx.lineTo(p.x,p.y);
 }
 function paint(){
  ctx.clearRect(0,0,w,h);
  ctx.save();ctx.lineJoin=ctx.lineCap='round';
  if(route.length){
   path([plane,...route]);ctx.setLineDash([2,6]);ctx.lineWidth=1.4;ctx.strokeStyle=light?'#a35b16':'#ffbd77';ctx.stroke();ctx.setLineDash([]);
  }
  // Stroke the wake by age so crossing paths can have different luminance.
  for(let i=1;i<trail.length;i++){
   const p=trail[i-1],q=trail[i],t=i/trail.length;
   ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);
   ctx.strokeStyle=light?'#2860ab':'#57aaff';
   ctx.globalAlpha=.083*t;ctx.lineWidth=8*t;ctx.stroke();
   ctx.globalAlpha=.78*t;ctx.strokeStyle=t>.85?(light?'#db681c':'#ffc275'):(light?'#2b64ae':'#91caff');
   ctx.lineWidth=.45+t;ctx.stroke();
   if(i%4===0){
    const y=q.y+sin(i*.26+clock*4)*(1-t)*15;
    ctx.fillStyle=ctx.strokeStyle;ctx.globalAlpha=.8*t;
    ctx.beginPath();ctx.arc(q.x,y,.6+t,0,PI*2);ctx.fill();
   }
  }
  ctx.restore();glider();
  note.toggleAttribute('data-hide',!!(drag!==null||route.length||hover||plane.x<w*.45&&plane.y<h*.45));
 }
 function advance(dt){
  const old=plane;
  if(route.length){
   let step=dt*clamp(w*.79,440,1350);
   while(route.length){
    const d=dist(plane,route[0]);
    if(d>step){plane=mix(plane,route[0],step/d);break}
    step-=d;plane=route.shift();
   }
  }else if(drag===null){
   if(hover)plane=mix(plane,hover,1-exp(-dt*6));
   else if(hold>0)hold-=dt;
   else{
    clock+=dt*.50;
    plane=mix(plane,air(clock),1-exp(-dt*(energy>.08?3:15)));
   }
  }
  energy*=exp(-dt*1.9);orient(old,plane,dt);
  if(dist(plane,trail.at(-1))>.28){
   trail.push(plane);if(trail.length>125)trail.splice(0,trail.length-125);
  }
 }
 function tick(now){
  frame=0;if(!visible||document.hidden||still())return;
  const dt=Math.min(.04,(now-last)*.001);
  if(dt>.013){advance(dt);paint();last=now}
  frame=requestAnimationFrame(tick);
 }
 function sync(){
  cancelAnimationFrame(frame);frame=last=0;
  if(!visible||document.hidden){hover=null;return}
  if(still()){route=[];hover=null}
  paint();if(!still())frame=requestAnimationFrame(tick);
 }
 function resize(){
  const nw=host.clientWidth,nh=host.clientHeight;if(!nw||!nh||nw===w&&nh===h)return;
  w=nw;h=nh;size=clamp(w*.048,31,87);
  const dpr=Math.min(2,devicePixelRatio);
  canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
  hover=null;route=[];start();sync();
 }
 function point(e){
  const r=canvas.getBoundingClientRect(),pad=size*1.055;
  return {x:clamp(e.clientX-r.left,pad,w-pad),y:clamp(e.clientY-r.top,pad,h-pad)};
 }
 function add(p){
  const q=saved.at(-1);
  if(q&&hypot(q.x*w-p.x,q.y*h-p.y)<2)return;
  if(saved.length>=600)saved=saved.filter((_,i)=>i%2===0);
  saved.push({x:p.x/w,y:p.y/h});
  if(still()){orient(plane,p,1);bank=0;plane=p;trail.push(p);if(trail.length>600)trail.shift();paint()}
  else{
   route.push(p);
   if(route.length>600)route=route.filter((_,i)=>i%2===0);
  }
  hold=.34;energy=1;
 }
 function chime(){document.dispatchEvent(new CustomEvent('studio-tone',{detail:{name:'release'}}))}
 canvas.addEventListener('pointerdown',e=>{
  if(drag!==null||!e.isPrimary||e.button!==0)return;
  drag=e.pointerId;canvas.setPointerCapture(drag);saved=[];hover=null;route=[];if(still())trail=[];add(point(e));
 });
 canvas.addEventListener('pointermove',e=>{
  if(drag===e.pointerId)add(point(e));
  else if(drag===null&&e.pointerType!=='touch'&&!still())hover=point(e);
 });
 canvas.addEventListener('pointerleave',()=>{hover=null;energy=1});
 canvas.addEventListener('pointerup',e=>{
  if(e.pointerId!==drag)return;
  add(point(e));drag=null;chime();if(still())paint();
 });
 canvas.addEventListener('lostpointercapture',e=>{
  if(drag===e.pointerId){drag=null;route=[];hover=null;energy=1;paint()}
 });
 canvas.addEventListener('keydown',e=>{
  if(!['Enter',' '].includes(e.key))return;
  e.preventDefault();if(e.repeat||drag!==null)return;
  chime();hover=null;energy=1;
  if(still()){
   if(saved.length>1){
    trail=saved.map(p=>({x:p.x*w,y:p.y*h}));
    plane=trail.at(-1);orient(trail.at(-2),plane,1);bank=0;
   }else{clock=.624;start()}
   paint();
  }
  else if(!saved.length){
   clock=-1.25;
   route=[air(clock)];
  }
  else{route=saved.map(p=>({x:p.x*w,y:p.y*h}));hold=.34}
 });
 new ResizeObserver(resize).observe(host);
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(host);
 new MutationObserver(()=>{label();sync()}).observe(root,{attributes:true,attributeFilter:['class','lang','data-theme']});
 media.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);
 label();resize();
})();
