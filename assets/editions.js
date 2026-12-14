/* Three small kinetic studies, all drawn in a 600 × 375 coordinate system.
   Each drawing has its own native range control and sleeps outside the viewport. */
(()=>{
 'use strict';
 const root=document.documentElement,section=document.querySelector('#more-work');
 if(!section)return;
 const tau=2*Math.PI,{sin,cos,abs,exp}=Math;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let seed=347;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const stars=Array.from({length:410},()=>[600*rand()-300,375*rand()-187.5,rand()**4,rand()]);
 const field=Array.from({length:1580},(_,i)=>{
   const y=1-2*(i+.5)/1580,r=Math.sqrt(1-y*y),a=2.39996323*i;
   return [r*cos(a),y,r*sin(a),rand()];
 });
 const clouds=Array.from({length:1090},()=>[rand()*2-1,rand()*tau,(rand()**3)*18,rand()]);
 function dot(g,x,y,r,col,alpha=1){
   if(alpha<.007||r<.05)return;
   g.globalAlpha=Math.min(1,alpha);g.fillStyle=col;
   g.beginPath();g.arc(x,y,r,0,tau);g.fill();
 }
 function path(g,pts,color,width,alpha,fill=false){
   if(alpha<.005)return;
   g.beginPath();g.moveTo(...pts[0]);
   for(let i=1;i<pts.length;i++)g.lineTo(...pts[i]);
   g.globalAlpha=Math.min(1,alpha);
   if(fill){g.closePath();g.fillStyle=color;g.fill()}
   else{g.lineWidth=width;g.strokeStyle=color;g.stroke()}
 }
 function bloom(g,x,y,r,color,alpha){
   const grad=g.createRadialGradient(x,y,0,x,y,r);
   grad.addColorStop(0,color);grad.addColorStop(1,color+'00');
   g.globalAlpha=alpha;g.fillStyle=grad;g.fillRect(x-r,y-r,2*r,2*r);
 }
 function star(g,x,y,r,c,a){
   bloom(g,x,y,7*r,c,.17*a);
   dot(g,x,y,2*r,c,.2*a);dot(g,x,y,r,'#fffaef',a);
   path(g,[[x-r*3.4,y],[x+r*3.4,y]],c,.83,.85*a);
   path(g,[[x,y-r*3.4],[x,y+r*3.4]],c,.86,.85*a);
 }
 const palette=[
   ['#101e3e','#ffc876','#8fc3ff'],
   ['#321529','#ff859c','#ffdfbc'],
   ['#09323b','#73ffdf','#a4f1ff']
 ];
 // The Fibonacci lattice, meridians and orbit all use the same camera.
 function atlas(g,u,t,px,py){
   const turn=(u-.46)*tau+t*.094+px*.23,tilt=.28+py*.2+.04*cos(t*.42);
   const c=cos(turn),s=sin(turn),a=cos(tilt),b=sin(tilt);
   function project(x,y,z){
     const X=x*c-z*s,Z=z*c+x*s,Y=y*a-Z*b,D=Z*a+y*b,f=127/(1-D*.146);
     return [X*f,Y*f,D];
   }
   g.save();g.rotate(-.28);
   bloom(g,-35,-20,220,'#3168ca',.32);
   bloom(g,68,68,133,'#fc942e',.13);
   const orbit=front=>{
     const curve=[];
     for(let j=0;j<=100;j++){
       const v=(j/100+(front?0:1))*Math.PI;
       const q=1-.22*sin(v);
       curve.push([222*cos(v)/q,45*sin(v)/q]);
     }
     path(g,curve,'#f0b576',front?1.12:.87,front?.68:.44);
   };
   orbit(false);
   const glass=g.createRadialGradient(-52,-59,2,0,0,130);
   glass.addColorStop(0,'#182e52');glass.addColorStop(.81,'#0d1b36');glass.addColorStop(.98,'#162d4d');glass.addColorStop(1,'#4878b7');
   dot(g,0,0,128.5,glass,.89);
   for(let i=0;i<16;i++){
     const points=[];
     for(let j=0;j<=88;j++){
       const v=j*tau/88,k=(i-12)*.326,m=i*tau/16;
       const p=i<8?project(cos(v)*cos(m),sin(v),cos(v)*sin(m)):project(cos(v)*cos(k),sin(k),sin(v)*cos(k));
       points.push([p[0],p[1]]);
     }
     path(g,points,'#8cb9ff',.82,.23);
   }
   const lights=[];
   for(const [x,y,z,l] of field){
     const [X,Y,Z]=project(x,y,z);
     const f=.6+.4*Z,hot=l>.968;
     dot(g,X,Y,(.81+l*.77)*f,hot?'#ffca70':'#b6d7ff',f*(.54+.43*l));
     if(hot&&Z>-.14)lights.push([X,Y,Z,l]);
   }
   for(const [i,[X,Y,Z,l]] of lights.entries()){
     for(let j=0;j<i;j++){
       const [sx,sy,sz]=lights[j],d=Math.hypot(sx-X,sy-Y,86*(sz-Z));
       if(d<57)path(g,[[X,Y],[sx,sy]],'#ffd48e',1.07,(1-d/59)*.91);
     }
     star(g,X,Y,(1.3+Z)*(l>.993?1.48:1),'#ffb55b',(.73+.27*cos(t*1.5+l*102))*(Z+.14)*1.52);
   }
   orbit(true);
   const p=.35+t*.22+u*2.1,q=1-.22*sin(p);
   if(sin(p)>0||abs(cos(p))>.67)star(g,222*cos(p)/q,45*sin(p)/q,3.8,'#ffd988',1);
   g.restore();
 }
 function twin(g,u,t,px,py){
   const phase=(u-.5)*tau+t*.35+px*.32;
   const point=(v,side,offset=0,extra=0)=>{
     const angle=3.96*v+phase+side*Math.PI+offset;
     const r=70+extra,y=r*sin(angle),z=r*cos(angle),f=1/(1-z/605);
     return [v*249*f,y*f,z];
   };
   g.save();g.rotate(-.29+py*.105);
   bloom(g,-78,0,194,'#ff4e91',.11);bloom(g,91,-7,142,'#e7536f',.16);
   for(let i=-18;i<=18;i++){
     const v=i/18,[x,y]=point(v,0),[xx,yy]=point(v,1);
     const alpha=1-v**6,f=.5+.5*sin(t*.88+i*.36);
     path(g,[[x,y],[xx,yy]],'#ffb090',.84,alpha*(i%3?.34:.64));
     dot(g,x+(xx-x)*f,y+(yy-y)*f,1.7,'#ffe8d1',.8*alpha);
   }
   for(const side of [0,1]){
     const col=side?'#ffaf86':'#ff739e';
     for(let k=-5;k<=5;k++){
       const strand=[];
       for(let j=0;j<=119;j++){
         const v=(j/119-.5)*1.96;
         const p=point(v,side,k*.027,1.4*k);
         strand.push([p[0],p[1]]);
       }
       path(g,strand,col,k===0?1.6:.75,k===0?.83:.24);
     }
     for(const [v,a,r,h] of clouds){
       const [X,Y,Z]=point(v,side,sin(a)*r*.011,r*cos(a));
       const alpha=(1-v**8)*(.7+Z*.004);
       dot(g,X,Y,.6+h*1.45,h>.7?'#ffefe2':col,alpha);
     }
     for(let i=-14;i<=14;i++){
       const v=i/15,[X,Y,Z]=point(v,side);
       bloom(g,X,Y,20,col,(1-v**6)*.16);
       if(i%3===0)star(g,X,Y,1.85+Z*.011,col,(1-v**6)*.92);
     }
   }
   g.restore();
 }
 function film(g,u,t,px,py){
   const k=.46+px*.12,c=cos(k),s=sin(k);
   // Five parallel planes. The depth order places the interpolated ball
   // either just behind or just in front of each pane as it moves.
   const sheet=(n,x,y)=>{
     const z=n*70-x*s,q=1/(1-z/1030);
     return [(n*83+x*c)*q,(y-n*19+x*.133+py*9*n)*q];
   };
   const at=n=>sheet(n,0,-46+21*n*n+10*sin(n*2.1));
   const f=u*4-2;
   const ball=()=>{
     const [x,y]=at(f),r=21*(1+f*.068);
     bloom(g,x,y,r*2.5,'#4ffada',.51);
     const light=g.createRadialGradient(x-r*.42,y-r*.42,0,x,y,r);
     light.addColorStop(0,'#ffffff');light.addColorStop(.3,'#d2fff4');
     light.addColorStop(.75,'#50e1c4');light.addColorStop(.94,'#067f84');light.addColorStop(1,'#cbfff0');
     dot(g,x,y,r,light);star(g,x-r*.46,y-r*.65,2.9,'#ffffff',.94);
   };
   let shown=false;
   const series=[];
   for(let i=0;i<=90;i++)series.push(at((i/90-.5)*4));
   g.save();g.setLineDash([3,5]);path(g,series,'#b8fff3',1.26,.6);g.restore();
   for(let n=-2;n<=2;n++){
     if(!shown&&n>f+.04){ball();shown=true}
     const p=(x,y)=>sheet(n,x,y);
     const corners=[p(-58,-93),p(58,-93),p(58,93),p(-58,93)];
     const light=g.createLinearGradient(...corners[0],...corners[2]);
     const intensity=exp(-2*(f-n)**2);
     const glow=.46+.5*intensity;
     light.addColorStop(0,'#cafffb');light.addColorStop(.21,'#0e848a');
     light.addColorStop(.61,'#0b2948');light.addColorStop(1,'#4affcf');
     path(g,corners,light,0,.23+intensity*.12,true);
     path(g,[...corners,corners[0]],'#64e4d6',1.65,.5+intensity*.45);
     path(g,[corners[3],corners[0],corners[1]],'#dcfff3',1.7,glow);
     for(const side of [-1,1]){
       const x=48*side;
       path(g,[p(x,-90),p(x,90)],'#94ffef',.93,.43);
       for(let j=-6;j<=6;j++){
         const a=50.5*side,b=55.5*side,y=j*13.42;
         path(g,[p(a,y-4),p(b,y-4),p(b,y+4),p(a,y+4)],'#a1ffef',1,glow,true);
       }
     }
     const [x,y]=at(n);
     dot(g,x,y,11+n*.75,'#a7ffe9',.13);
     g.globalAlpha=.58;g.lineWidth=1;g.strokeStyle='#7dffe3';g.stroke();
     star(g,...corners[0],2.4,'#adffe9',glow);
     const [sx,sy]=p(58,91*sin(.58*t+n*.88));
     bloom(g,sx,sy,17,'#63ffe6',.27);
   }
   if(!shown)ball();
 }
 const scenes=[...section.querySelectorAll('.ed-scene')].map((el,i)=>{
   const canvas=el.querySelector('canvas'),input=el.querySelector('input');
   const g=canvas.getContext('2d',{alpha:false});
   const [base,accent,cold]=palette[i];
   const art=[atlas,twin,film][i];
   let u=input.valueAsNumber/100,x=0,y=0,px=0,py=0,t=0,last=0,raf=0;
   let on=false,edit=false,hover=false,dirty=true;
   function wake(){
     if(raf||!on||document.hidden||document.querySelector('dialog[open]'))return;
     raf=requestAnimationFrame(draw);
   }
   function draw(now,preview=false){
     raf=0;if(!preview&&(!on||document.hidden||document.querySelector('dialog[open]')))return;
     const paused=reduce.matches||root.classList.contains('frozen');
     const running=!paused&&!edit&&!preview;
     const dt=!last?0:Math.min(.062,(now-last)/1000);
     const target=input.valueAsNumber/100;
     const moving=abs(x-px)+abs(y-py)+abs(u-target)>.0005;
     if(!dirty&&!moving&&(!running||dt<1/30)){if(running)wake();return}
     last=now;dirty=false;
     if(running)t+=dt*(hover?1.55:1);
     const f=paused?1:1-exp(-dt*17);
     x+=(px-x)*f;y+=(py-y)*f;u+=(target-u)*f;
     const progress=u+(running&&i===2?.23*sin(t*.69)*Math.min(u,1-u)*2:0);
     g.setTransform(canvas.width/600,0,0,canvas.height/375,canvas.width/2,canvas.height/2);
     g.globalAlpha=1;g.fillStyle='#060b16';g.fillRect(-300,-187.5,600,375);
     bloom(g,0,0,350,base,1);
     for(const [a,b,r,k] of stars){
       const alpha=.4+.21*sin(t*.65+k*9);
       dot(g,a+x*r*6,b+y*r*6,.38+r*1.05,k>.76?accent:cold,alpha);
     }
     art(g,progress,t,x,y);
     const end=244;
     g.globalAlpha=.5;
     path(g,[[-end,163],[end,163]],cold,.85,.25);
     for(let j=-10;j<=10;j++){
       const X=end*j/10;
       path(g,[[X,162],[X,164+(j%5===0?5:1)]],cold,1,.49);
     }
     const pos=(u*2-1)*end;
     path(g,[[pos-5,163],[pos,158],[pos+5,163],[pos,168]],accent,1,.92,true);
     if(hover||edit)path(g,[[-end,163],[pos,163]],accent,1,.72);
     if(running||(!paused&&moving))wake();
   }
   const resize=new ResizeObserver(()=>{
     const w=Math.max(1,Math.round(Math.min(1250,el.clientWidth*Math.min(2.5,devicePixelRatio||1))));
     if(canvas.width!==w||!last){
       canvas.width=w;canvas.height=Math.round(w*.625);dirty=true;
       // Keep a still frame for printed pages and full-length captures.
       // Offscreen studies perform no further work until they enter view.
       if(on)wake();else draw(performance.now(),true);
     }
   });
   resize.observe(el);
   input.addEventListener('pointermove',e=>{
     if(e.pointerType==='touch'||reduce.matches||root.classList.contains('frozen'))return;
     const box=input.getBoundingClientRect();
     hover=true;px=2*(e.clientX-box.left)/box.width-1;py=2*(e.clientY-box.top)/box.height-1;
     wake();
   });
   input.addEventListener('pointerleave',()=>{px=py=0;hover=false;dirty=true;wake()});
   input.addEventListener('input',()=>{edit=true;dirty=true;wake()});
   input.addEventListener('blur',()=>{edit=false;last=0;dirty=true;wake()});
   const sync=()=>{
     input.removeAttribute('title');
     if(reduce.matches||root.classList.contains('frozen'))px=py=0;
     dirty=true;wake();
   };
   new IntersectionObserver(([entry])=>{
     on=entry.isIntersecting;last=0;dirty=true;
     if(on)wake();
     else{cancelAnimationFrame(raf);raf=0}
   }).observe(el);
   return sync;
 });
 const sync=()=>scenes.forEach(s=>s());
 new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['class','lang']});
 new MutationObserver(sync).observe(document.body,{attributes:true,subtree:true,attributeFilter:['open']});
 document.addEventListener('visibilitychange',sync);
 reduce.addEventListener('change',sync);
 sync();
})();
