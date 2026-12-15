/* The playhead stays fractional. No step counter or sprite index determines
   either the WebGL joint positions or the horizontal path. */
(()=>{
'use strict';
const $=s=>document.querySelector(s),root=document.documentElement,scene=$('#study');
const stage=$('#time-palm'),film=$('#film-time'),buttons=$('#cut-select'),run=$('#motion-play'),clock=$('#elapsed');
const canvas=$('#exposure'),model=$('#take-model'),ink=canvas.getContext('2d');
const still=matchMedia('(prefers-reduced-motion:reduce)');
const quiet=()=>still.matches||root.classList.contains('frozen');
const T=(en,cn)=>root.lang.startsWith('zh')?cn:en;
const clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>x*x*(3-2*x);
const sheets=['assets/strip-0.webp','assets/strip-1.webp','assets/strip-2.webp','assets/strip-3.webp','assets/strip-4.webp','assets/strip-5.webp'];
const colors={perfect:'#ffda00',hit:'#00dc57',miss:'#ff3037'};
const images=[];
let perfect=false,goldSheet,plate;
let rig=null,live=false,started=false,visible=false,w=0,h=0,dpr=1,ready=0;
let goal=0,progress=0,turn=0,tilt=0,targetTurn=0,targetTilt=0,playing=false,grab=false;
let mode='scroll',lastY=0,last=0,raf=0,index=0,choices=[],speed=2.4,max=1;
const label=key=>key==='miss'?T('Slip','滑落'):key==='perfect'?T('Perfect','完美'):T('Grasp','抓取');
const cue=name=>document.dispatchEvent(new CustomEvent('studio-tone',{detail:{name}}));
function request(){
 if(!raf&&visible&&!document.hidden&&!document.querySelector('dialog[open]'))raf=requestAnimationFrame(frame);
}
function fit(){
 w=stage.clientWidth;h=stage.clientHeight;if(!w||!h)return;
 dpr=Math.min(1.65,devicePixelRatio,Math.sqrt(1.65e6/(w*h)));
 const rw=Math.round(w*dpr),rh=Math.round(h*dpr);
 if(canvas.width!==rw||canvas.height!==rh){canvas.width=rw;canvas.height=rh}
 ink.setTransform(dpr,0,0,dpr,0,0);
 if(rig)rig.resize(h/1.28,h,Math.min(devicePixelRatio,1.55));
 request();
}
function flat(){
 live=false;model.hidden=true;model.style.display='none';
 scene.dataset.renderer='frames';request();
}
function init(){
 if(started||root.classList.contains('ascending'))return;
 started=true;
 // The six small contact sheets are loaded when the study approaches.
 for(const i of [0,1,2,3,4,5]){
   const img=images[i]=new Image();img.decoding='async';img.fetchPriority='low';
   img.onload=()=>{ready++;request()};img.src=sheets[i];
 }
 if(new URLSearchParams(location.search).has('flat')){flat();return}
 const build=()=>{
  if(document.hidden||root.classList.contains('ascending')||document.querySelector('dialog[open]')){started=false;return}
  try{
   rig=window.motionSculpture(model);fit();
   rig.render(progress*max,0,0,perfect);live=true;scene.dataset.renderer='3d';model.style.display='block';
   model.addEventListener('webglcontextlost',()=>{flat();rig=null},{once:true});
  }catch{rig?.dispose();rig=null;flat()}
  request();
 };
 if('requestIdleCallback' in window)requestIdleCallback(build,{timeout:520});else setTimeout(build,30);
}
function buttonState(){
 const text=playing?T('Pause','暂停'):mode==='manual'&&progress>.998?T('Replay','重播'):T('Play','播放');
 run.querySelector('span').textContent=text;
 run.setAttribute('aria-label',text+T(' motion','动作'));
 run.querySelector('path').setAttribute('d',playing?'M4 3h4v14H4Zm8 0h4v14h-4Z':'M5 3 17 10 5 17Z');
}
function choice(i){
 index=i;
 const key=choices[i];max=key==='miss'?1.8:1;speed=max===1?2.4:3.6;
 perfect=key==='perfect';
 if(mode==='scroll'&&quiet())goal=perfect?1:.54;
 if(perfect&&!goldSheet){
   goldSheet=new Image();goldSheet.decoding='async';goldSheet.onload=request;
   goldSheet.src='assets/strip-6.webp';
 }
 scene.dataset.result=key;
 $('.inset-title i').textContent=label(key);
 film.setAttribute('aria-label',T('Scrub motion','拖动回放动作'));
 [...buttons.children].forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)));
 buttonState();request();
}
function playStudy(fromStart){
 mode='manual';lastY=scrollY;
 if(fromStart||progress>.998)progress=goal=0;
 playing=true;last=0;cue('open');buttonState();request();
}
function menu(){
 const rounds=window.motionMemory;
 // Show an unnumbered sample of each outcome until a real game exists.
 choices=rounds?.length?[...rounds]:['capture','miss','perfect'];
 buttons.setAttribute('aria-label',T('Motion studies','动作研究'));
 buttons.replaceChildren();
 choices.forEach((key,i)=>{
   const b=document.createElement('button');b.type='button';
   b.textContent=(rounds?.length?'0'+(i+1)+' ':'')+label(key);
   if(colors[key])b.style.setProperty('--dot',colors[key]);
   b.onclick=()=>{choice(i);playStudy(true)};
   buttons.append(b);
 });
 choice(Math.min(index,choices.length-1));
}
// The 9 x 9 sheet stores just the 112 px region around each gold crystal,
// rendered with its original finger occlusion. Keep the base plate's alpha
// so the same cut works in the dim exposures and the interpolated foreground.
function goldCell(img,id,sx,sy){
 if(!plate){
   const cell=document.createElement('canvas');cell.width=320;cell.height=410;
   plate=cell.getContext('2d');
 }
 const u=smooth(clamp((id-16)/58)),x=164-Math.round(32*u),y=106+Math.round(56*u);
 plate.globalCompositeOperation='copy';
 plate.drawImage(img,sx,sy,320,410,0,0,320,410);
 plate.globalCompositeOperation='source-atop';
 if(goldSheet.naturalWidth){
   plate.drawImage(goldSheet,id%9*112,Math.floor(id/9)*112,112,112,x,y,112,112);
 }else{
   // Keep an amber-to-gold tint while the detail sheet is in flight or offline.
   const light=plate.createRadialGradient(x+56,y+56,8,x+56,y+56,52);
   light.addColorStop(0,'#ffda4688');light.addColorStop(.65,'#ffcb3338');light.addColorStop(1,'#ffcb3300');
   plate.fillStyle=light;plate.fillRect(x,y,112,112);
 }
 return plate.canvas;
}
function drawCell(id,x,y,width,alpha){
 if(alpha<.001)return;
 const img=images[Math.floor(id/25)];if(!img?.naturalWidth)return;
 ink.globalAlpha=alpha;
 const sx=320*(id%5),sy=410*Math.floor(id%25/5);
 if(perfect&&id<=80)ink.drawImage(goldCell(img,id,sx,sy),x,y,width,width*1.28);
 else ink.drawImage(img,sx,sy,320,410,x,y,width,width*1.28);
}
function paint(){
 const q=progress*max,kw=h/1.28;
 const start=Math.min(w*.37,kw*.49+w*.04),span=w-2*start;
 const x=start+span*progress;
 // The sculpture glides past faint, stationary exposures. Nothing swaps
 // places when the playhead crosses a neighbouring pose.
 ink.clearRect(0,0,w,h);
 if(ready){
   const count=w<610?3:w<1110?5:7;
   for(let i=0;i<count;i++){
    const at=i/(count-1),distance=Math.abs(at-progress);
    const a=smooth(clamp(distance*(count-1)*1.36));
    const u=kw*(.88-.2*distance),px=start*.55+(w-start*1.1)*at;
    drawCell(Math.round(80*max*at),px-u*.48,h-u*1.28,u,(.25-.135*distance)*a);
   }
 }
 ink.globalAlpha=1;
 if(live){
   model.style.transform='translate3d('+(x-kw*.5)+'px,0,0)';
   rig.render(q,turn,tilt,perfect);
 }else{
   const key=Math.min(144,80*q),i=Math.floor(key),r=key-i;
   // Only used when 3D is unavailable. Keep the optical centre moving
   // continuously even on sub-frame positions of the fallback.
   ink.save();ink.globalCompositeOperation='lighter';
   drawCell(i,x-kw*.5,0,kw,1-r);drawCell(i+1,x-kw*.5,0,kw,r);ink.restore();
 }
 const pos=(progress*100).toFixed(3)+'%';
 scene.style.setProperty('--slot',x.toFixed(1)+'px');
 scene.style.setProperty('--position',pos);
 if(!grab)film.value=Math.round(progress*1000);
 const time=(Math.round(progress*speed*100)/100).toFixed(2)+' s';
 if(clock.textContent!==time)clock.textContent=time;
 film.setAttribute('aria-valuetext',label(choices[index])+' '+Math.round(progress*100)+'%');
}
function frame(now){
 raf=0;
 if(!visible||!w||!h||document.hidden||root.classList.contains('ascending')||document.querySelector('dialog[open]'))return;
 const dt=last?Math.min(.084,Math.max(.001,(now-last)*.001)):1/60;last=now;
 if(playing){
   const before=progress;progress=goal=clamp(progress+dt/speed);
   if(before*max<.91&&progress*max>=.91)cue('grasp');
   if(before*max<1.23&&progress*max>=1.23)cue('miss');
   if(goal>=1){playing=false;buttonState()}
 }else{
   // Filter instantaneous wheel steps and large scrollbar jumps separately
   // from direct input. Keyboard and touch have much less latency.
   const speed=grab?42:mode==='manual'?29:15;
   progress+=(goal-progress)*(quiet()?1:1-Math.exp(-dt*speed));
   if(Math.abs(progress-goal)<.00025)progress=goal;
 }
 const k=quiet()?1:1-Math.exp(-dt*11);
 turn+=(targetTurn-turn)*k;tilt+=(targetTilt-tilt)*k;
 paint();
 if(playing||goal!==progress||Math.abs(targetTurn-turn)+Math.abs(targetTilt-tilt)>.0007)request();
}
function follow(){
 if(!visible||grab)return;
 if(mode==='manual'&&Math.abs(scrollY-lastY)<18)return;
 if(mode!=='scroll'||playing){mode='scroll';playing=false;buttonState()}
 // One motion from entry to exit regardless of the number of wheel notches.
 const r=stage.getBoundingClientRect();
 // The still for a perfect catch shows the block seated between the fingers.
 goal=quiet()?(perfect?1:.54):smooth(clamp((innerHeight*.83-r.top)/(innerHeight*.72+r.height*.36)));
 request();
}
run.onclick=()=>{
 if(!playing){playStudy(mode==='scroll');return}
 playing=false;goal=progress;buttonState();
};
function seek(value){
 mode='manual';lastY=scrollY;goal=value;
 if(playing){playing=false;buttonState()}
 request();
}
// A range can emit input at touch-down, before the browser recognises a
// vertical pan. Commit a tap on release or a scrub once its direction is clear.
let touch=null;
function seekAt(e){
 const r=film.getBoundingClientRect();
 const value=clamp((e.clientX-r.left)/r.width);
 film.value=Math.round(value*1000);seek(value);
}
film.addEventListener('input',()=>{
 if(touch){film.value=Math.round((grab?goal:progress)*1000);return}
 seek(film.valueAsNumber/1000);
});
film.addEventListener('pointerdown',e=>{
 if(e.pointerType!=='touch'){grab=true;return}
 if(!e.isPrimary){if(touch)touch.axis='y';grab=false;return}
 touch={id:e.pointerId,x:e.clientX,y:e.clientY,axis:''};
});
for(const name of ['pointerup','pointercancel','lostpointercapture'])film.addEventListener(name,e=>{
 if(e.pointerType==='touch'){
   if(e.pointerId!==touch?.id)return;
   const commit=name==='pointerup'&&touch.axis!=='y';
   touch=null;grab=false;
   if(commit)seekAt(e);
   return;
 }
 grab=false;lastY=scrollY;request()
});
film.addEventListener('pointermove',e=>{
 if(e.pointerType==='touch'){
   if(e.pointerId!==touch?.id)return;
   if(!touch.axis){
     const dx=Math.abs(e.clientX-touch.x),dy=Math.abs(e.clientY-touch.y);
     if(Math.max(dx,dy)<7)return;
     touch.axis=dx>dy?'x':'y';
   }
   if(touch.axis==='x'){grab=true;seekAt(e)}
   return;
 }
 if(quiet()||!live)return;
 const r=film.getBoundingClientRect();
 targetTurn=clamp((e.clientX-r.x)/r.width)*1.7-.85;
 targetTilt=clamp((e.clientY-r.y)/r.height)*1.4-.7;request();
});
film.addEventListener('pointerleave',()=>{targetTurn=targetTilt=0;request()});
new ResizeObserver(()=>{fit();follow()}).observe(stage);
new IntersectionObserver(([entry])=>{if(entry.isIntersecting)init()},{rootMargin:'210px 0px'}).observe(scene);
new IntersectionObserver(([entry])=>{
 visible=entry.isIntersecting;last=0;
 if(visible){init();fit();follow();request()}
 else{mode='scroll';playing=false;grab=false;touch=null;targetTilt=targetTurn=0;buttonState()}
}).observe(scene);
window.addEventListener('scroll',follow,{passive:true});
window.addEventListener('catchmemory',()=>{index=Math.max(0,window.motionMemory.length-1);menu()});
new MutationObserver(menu).observe(root,{attributes:true,attributeFilter:['lang']});
function resync(){
 if(document.hidden||document.querySelector('dialog[open]'))return;
 if(visible)init();
 if(quiet()){
   if(mode==='scroll'&&perfect)goal=1;
   targetTurn=targetTilt=0;playing=false;buttonState()
 }
 last=0;request();
}
document.addEventListener('visibilitychange',resync);
new MutationObserver(resync).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
new MutationObserver(resync).observe(root,{attributes:true,attributeFilter:['class']});
still.addEventListener('change',resync);
scene.hidden=false;menu();
})();
