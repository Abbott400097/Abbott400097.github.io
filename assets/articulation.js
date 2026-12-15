// An interruptible pass through the same 20-joint rig used in the full lab.
(()=>{
'use strict';
const plate=document.querySelector('#ideal .rig-scene');
if(!plate||!window.IntersectionObserver||!window.setLabSource)return;
const view=plate.querySelector('.rig-view'),open=plate.querySelector('.rig-open');
const strip=plate.querySelector('.rig-strip'),slider=strip.querySelector('input'),readout=strip.querySelector('.rig-angle');
const root=document.documentElement;
const reduced=matchMedia('(prefers-reduced-motion:reduce), (forced-colors:active)');
const quiet=()=>reduced.matches||root.classList.contains('frozen');
const visible=()=>inFrame&&ready&&!root.classList.contains('ascending')&&!document.hidden&&!document.querySelector('dialog[open]');
const clamp=t=>Math.min(1,Math.max(0,t));
const frame=document.createElement('iframe');
frame.tabIndex=-1;frame.title='Shadow Hand';frame.setAttribute('aria-hidden','true');
let inFrame=false,ready=false,auto=true,raf=0,previous=0,intro=0;
let ms=0,x=0,y=0,goal=0,dx=0,dy=0,press=null,dragged=false;
function draw(){
  slider.value=String(Math.round(ms));
  const zh=root.lang.startsWith('zh');
  const phase=ms<750?(zh?'抓取':'Grasp'):ms<1850?(zh?'旋转':'Turn'):(zh?'松开':'Release');
  slider.setAttribute('aria-valuetext',phase+' · '+Math.round(ms/27)+'%');
  plate.style.setProperty('--rail',ms/27+'%');
  frame.contentWindow?.postMessage({kind:'rig-pose',ms,x,y},'*');
}
function schedule(){
  if(!raf&&visible())raf=requestAnimationFrame(update);
}
function update(t){
  raf=0;
  if(!visible()){previous=0;return}
  const dt=previous?Math.min(65,t-previous):16;
  previous=t;
  if(quiet())auto=false;
  if(auto){
    intro+=dt;
    const u=clamp((intro-250)/3150);
    ms=goal=u*2700;
    x=dx=.66*Math.sin(Math.PI*u)-.21*Math.sin(2*Math.PI*u);
    y=dy=.56*Math.sin(2*Math.PI*u);
    if(u===1)auto=false;
  }else{
    const mix=quiet()?1:1-Math.exp(-dt/(press?38:88));
    const step=(goal-ms)*mix;
    const limit=press||quiet()?2700:dt*8;
    ms+=Math.max(-limit,Math.min(limit,step));x+=(dx-x)*mix;y+=(dy-y)*mix;
  }
  const done=!auto&&Math.abs(goal-ms)<.34&&Math.abs(dx-x)+Math.abs(dy-y)<.001;
  if(done){ms=goal;x=dx;y=dy;previous=0}
  draw();
  if(!done)schedule();
}
window.addEventListener('message',e=>{
  if(!frame.isConnected||e.source!==frame.contentWindow||e.data?.kind!=='rig-yaw')return;
  const angle=e.data.angle;
  if(!Number.isFinite(angle)||angle<0||angle>90)return;
  const display=angle+'°';
  if(readout.textContent!==display)readout.textContent=display;
  if(!ready){
    ready=true;strip.hidden=false;plate.classList.add('ready');schedule();
  }
});
let near=false;
function loadRig(){
  if(!near||frame.isConnected||root.classList.contains('ascending'))return;
  preload.disconnect();
  frame.onload=draw;
  const flat=new URLSearchParams(location.search).has('flat');
  window.setLabSource(frame,'?cover=1&amber=1&v=orbit-22'+(flat?'&flat':''));
  view.append(frame);
}
const preload=new IntersectionObserver(([entry])=>{
  near=entry.isIntersecting;loadRig();
},{rootMargin:'480px 0px'});
preload.observe(plate);
new IntersectionObserver(([entry])=>{
  inFrame=entry.isIntersecting&&entry.intersectionRatio>=.24;
  previous=0;schedule();
},{threshold:[0,.24]}).observe(plate);
document.addEventListener('visibilitychange',schedule);
document.addEventListener('close',schedule,true);
new MutationObserver(()=>{loadRig();schedule()}).observe(root,{attributes:true,attributeFilter:['class']});
reduced.addEventListener('change',schedule);
function follow(e){
  if(!ready||e.pointerType==='touch'&&!press||!press&&quiet())return;
  if(press){
    if(Math.hypot(e.clientX-press.x,e.clientY-press.y)>6)dragged=true;
    if(!dragged)return;
  }else if(e.target.closest('.play'))return;
  const b=plate.getBoundingClientRect(),u=clamp(((e.clientX-b.left)/b.width-.09)/.82);
  auto=false;
  goal=2700*u;dx=(u-.5)*1.58;dy=.9-1.8*clamp((e.clientY-b.top)/b.height);
  schedule();
}
open.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  dragged=false;
  if(e.target.closest('.play'))return;
  press={x:e.clientX,y:e.clientY};open.setPointerCapture(e.pointerId);
});
open.addEventListener('pointermove',follow);
open.addEventListener('click',e=>{
  if(dragged&&e.detail){e.stopImmediatePropagation();e.preventDefault()}
  dragged=false;
},true);
function settle(){
  if(press||auto)return;
  dx=dy=0;schedule();
}
for(const event of ['pointerup','pointercancel','lostpointercapture']){
  open.addEventListener(event,()=>{press=null;settle()});
}
open.addEventListener('pointerleave',settle);
slider.addEventListener('focus',()=>{auto=false;goal=ms});
slider.addEventListener('input',()=>{
  auto=false;goal=ms=Number(slider.value);
  x=dx=(ms/2700-.5)*1.58;y=dy=0;draw();
});
})();
