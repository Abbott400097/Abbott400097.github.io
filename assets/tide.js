/* Wheel input is in lines, pages, or pixels. Accumulate real distance,
   independent of hardware notch size. Fine touchpad deltas remain native. */
(()=>{
 'use strict';
 const root=document.documentElement,still=matchMedia('(prefers-reduced-motion:reduce)');
 let target=0,frame=0,time=0,position=0,velocity=0,written=0,fineUntil=0;
 function stop(){
   if(frame)cancelAnimationFrame(frame);
   frame=0;velocity=0;
 }
 const inactive=()=>still.matches||root.classList.contains('frozen')||document.hidden||document.querySelector('dialog[open],nav.visible');
 function travel(t){
   frame=0;
   if(inactive()||Math.abs(scrollY-written)>2){stop();return}
   // Exact critically damped solution. A second notch preserves both the
   // current position and its derivative. There is no easing restart.
   const dt=Math.max(1/240,Math.min(.055,(t-time)*.001));time=t;
   const excess=position-target,omega=18.5+Math.min(8,Math.abs(excess)/140);
   const k=velocity+omega*excess,fade=Math.exp(-dt*omega);
   position=target+(excess+k*dt)*fade;
   velocity=(velocity-omega*k*dt)*fade;
   if(Math.abs(position-target)<.42&&Math.abs(velocity)<11){position=target;velocity=0}
   window.scrollTo({top:position,behavior:'instant'});written=scrollY;
   if(position!==target)frame=requestAnimationFrame(travel);
 }
 window.addEventListener('wheel',e=>{
   const mode=e.deltaMode;
   if(inactive()||!e.cancelable||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||!e.deltaY||Math.abs(e.deltaX)>.25*Math.abs(e.deltaY)){stop();return}
   const amount=e.deltaY,now=performance.now();
   if(!mode&&Math.abs(amount)<32)fineUntil=now+180;
   if(!mode&&now<fineUntil){stop();return}
   // Leave native controls, embedded viewers and nested scrolling areas alone.
   if(e.target.closest?.('select,textarea,[contenteditable=true],iframe,[data-native-scroll]')){stop();return}
   for(let node=e.target;node instanceof Element&&node!==document.body&&node!==root;node=node.parentElement){
     if(node.scrollHeight-node.clientHeight>1&&/auto|scroll/.test(getComputedStyle(node).overflowY)){stop();return}
   }
   const delta=amount*(mode===1?parseFloat(getComputedStyle(root).fontSize)*1.6:mode===2?innerHeight*.86:1);
   const max=Math.max(0,document.scrollingElement.scrollHeight-innerHeight);
   if(!frame||Math.abs(scrollY-written)>2){
     stop();written=position=target=scrollY;time=now;
   }
   if((target-position)*delta<0||velocity*delta<0){target=position;velocity=0}
   const next=Math.max(0,Math.min(max,target+delta));
   if(next===position&&!frame)return;
   e.preventDefault();target=next;
   if(!frame)frame=requestAnimationFrame(travel);
 },{passive:false});
 for(const name of ['keydown','touchstart','pointerdown','hashchange','resize','pagehide','blur'])window.addEventListener(name,stop,{passive:true,capture:true});
})();
