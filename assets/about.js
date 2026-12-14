/* The campus vignette and the tools share the surrounding page's day,
   night, motion and language controls. No additional network requests. */
(()=>{
 'use strict';
 const root=document.documentElement,section=document.querySelector('#about');
 const well=section.querySelector('#old-well'),canvas=well.querySelector('canvas');
 const g=canvas.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const still=()=>reduce.matches||root.classList.contains('frozen');
 let t=0,w,h,x=0,y=0,tx=0,ty=0,last=0,frame=0,visible=false,flock=[];
 function paint(){
   if(!w||!h||!g)return;
   const day=root.dataset.theme==='light';
   g.clearRect(0,0,w,h);
   window.paintChapel(g,{w,h,t,x,y,day,still:still()});
   if(still()||!flock.length)return;
   g.save();g.lineCap='round';g.lineWidth=1.25;
   g.strokeStyle=day?'#072e4a':'#fff5d6';
   for(const b of flock){
     const age=(t-b.t)/b.life;
     if(age<0||age>=1)continue;
     const cx=w*(b.x+b.d*age),cy=h*(b.y-b.r*(1-(1-age)**3)+.035*Math.sin(age*8+b.f));
     const size=b.s*(1-age*.55),flap=size*Math.sin(t*16+b.f)*.68;
     g.globalAlpha=.94*Math.min(1,age*9,(1-age)*4);
     g.beginPath();g.moveTo(cx-size,cy-flap);
     g.quadraticCurveTo(cx-size*.27,cy-flap*.55-1,cx,cy+1);
     g.quadraticCurveTo(cx+size*.27,cy-flap*.47-1,cx+size,cy-flap);
     g.stroke();
   }
   flock=flock.filter(b=>t<b.t+b.life);g.restore();
 }
 function tick(now){
   frame=0;
   if(!visible||document.hidden||document.querySelector('dialog[open]')||still())return;
   if(now-last>32){
     const dt=last?Math.min(.095,(now-last)*.001):.033;
     t+=dt;last=now;
     x+=(tx-x)*(1-Math.exp(-dt*5));y+=(ty-y)*(1-Math.exp(-dt*5));
     paint();
   }
   frame=requestAnimationFrame(tick);
 }
 function wake(){
   cancelAnimationFrame(frame);last=0;
   if(!visible)return;
   if(still()){x=y=0;flock=[]}
   paint();if(!still())frame=requestAnimationFrame(tick);
 }
 function layout(){
   const d=Math.min(devicePixelRatio,2);
   w=canvas.clientWidth;h=canvas.clientHeight;
   canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
   g.setTransform(d,0,0,d,0,0);wake();
 }
 well.onpointermove=e=>{
   if(still()||e.pointerType==='touch')return;
   const r=well.getBoundingClientRect();
   tx=2*(e.clientX-r.x)/r.width-1;ty=2*(e.clientY-r.y)/r.height-1;
 };
 well.onpointerleave=()=>{tx=ty=0};
 well.onclick=e=>{
   const r=well.getBoundingClientRect();
   const start=e.detail?Math.min(.78,Math.max(.22,(e.clientX-r.x)/r.width)):.44;
   if(!still()){
     const direction=start>.5?-1:1;
     flock=Array.from({length:9},(_,i)=>({
       x:start+(Math.random()-.5)*.14,y:.49+Math.random()*.21,
       s:3+Math.random()*4,r:.31+Math.random()*.18,f:i*2.3,
       d:direction*(.27+Math.random()*.24),t:t+i*.061,life:1.8+Math.random()*.65
     }));
   }else{
     x=x===0?-.48:0;paint();
   }
   document.dispatchEvent(new CustomEvent('studio-tone',{detail:{name:'release'}}));
 };
 new ResizeObserver(layout).observe(well);
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;wake()},{rootMargin:'180px 0px'}).observe(well);
 new MutationObserver(wake).observe(root,{attributes:true,attributeFilter:['class','data-theme']});
 new MutationObserver(wake).observe(document.body,{attributes:true,attributeFilter:['open'],subtree:true});
 document.addEventListener('visibilitychange',wake);reduce.addEventListener('change',wake);
 layout();

 // Link the tools in the biography to first-person research notes.
 const nodes=[...section.querySelectorAll('.at-node')],atlas=section.querySelector('#tool-atlas');
 const names=nodes.map(b=>b.querySelector('.at-tool').textContent);
 function highlight(){
   section.querySelectorAll('.tool-jump').forEach(b=>{
     b.setAttribute('aria-pressed',nodes[b.dataset.id].getAttribute('aria-pressed'));
   });
 }
 function bind(){
   if(!nodes.length)return;
   const keys=new RegExp('('+names.join('|')+')','g');
   for(const line of section.querySelectorAll('#skills dd')){
     if(line.querySelector('.tool-jump'))continue;
     const words=line.textContent.split(keys);
     if(words.length<2)continue;
     line.replaceChildren(...words.map((word,i)=>{
       if(i%2===0)return word;
       const n=names.indexOf(word),b=document.createElement('button');
       b.type='button';b.textContent=word;b.dataset.id=n;b.className='tool-jump';
       b.setAttribute('aria-controls','at-note');
       b.onclick=()=>{
         nodes[n].click();highlight();
         const note=atlas.querySelector('#at-note').getBoundingClientRect();
         if(note.top<document.querySelector('.mast').offsetHeight||note.bottom>innerHeight)
           atlas.scrollIntoView({block:'center',behavior:still()?'instant':'smooth'});
       };
       return b;
     }));
   }
   highlight();
 }
 new MutationObserver(bind).observe(root,{attributes:true,attributeFilter:['lang']});
 section.addEventListener('tool-light',highlight);bind();
 for(const details of section.querySelectorAll('details')){
   details.addEventListener('toggle',()=>{
     if(still()||!details.open)return;
     [...details.querySelectorAll('dt,dd')].forEach((el,i)=>el.animate([
       {opacity:.2,transform:'translateY(7px)'},{opacity:1,transform:'none'}
     ],{duration:390,delay:Math.floor(i/2)*46,fill:'backwards',easing:'cubic-bezier(.2,.7,.2,1)'}));
   });
 }
})();
