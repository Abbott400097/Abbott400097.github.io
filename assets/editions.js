/* Three movable illustrations, drawn on the same 600 × 375 print grid. */
(()=>{
 'use strict';
 const root=document.documentElement,section=document.querySelector('#more-work');
 if(!section)return;
 const tau=2*Math.PI,{sin,cos,abs,exp}=Math;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let seed=347;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 function paper(){
   const plate=document.createElement('canvas');
   plate.width=960;plate.height=600;
   const c=plate.getContext('2d'),d=c.createImageData(960,600);
   for(let i=0;i<d.data.length;i+=4){
     const v=rand()>.53?248:7;
     d.data[i]=v;d.data[i+1]=v;d.data[i+2]=v;d.data[i+3]=rand()**2*47;
   }
   c.putImageData(d,0,0);return plate;
 }
 const grain=paper();
 function path(g,pts,color,width,alpha,fill=false){
   g.beginPath();g.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)g.lineTo(...pts[i]);
   g.globalAlpha=alpha;
   if(fill){g.closePath();g.fillStyle=color;g.fill()}
   else{g.lineWidth=width;g.strokeStyle=color;g.stroke()}
 }
 function wash(g,x,y,r,color,alpha){
   const grad=g.createRadialGradient(x,y,0,x,y,r);
   grad.addColorStop(0,color);grad.addColorStop(1,color+'00');
   g.globalAlpha=alpha;g.fillStyle=grad;g.fillRect(x-r,y-r,2*r,2*r);
 }
 function ink(g,coords,stops){
   const grad=g.createLinearGradient(...coords);
   stops.forEach((c,j)=>grad.addColorStop(j/(stops.length-1),c));return grad;
 }
 function spark(g,x,y,r,c,alpha=1){
   g.save();g.translate(x,y);g.scale(r,r);
   g.globalAlpha=alpha;g.fillStyle=c;
   g.fill(new Path2D('M0 -1.26Q.06 -.1 .97 0Q.09 .07 0 1.28Q-.06 .08 -.98 0Q-.09 -.07 0 -1.26Z'));
   g.restore();
 }
 // A pair of facing silhouettes. Drag to pass an impulse from one
 // temporal lobe to the other, changing the phase of the speech wave.
 const face=new Path2D('M-340 235 L-340 105 Q-242 121 -246 39 C-268 -6 -266 -74 -222 -112 C-190 -145 -141 -153 -102 -134 C-65 -119 -45 -81 -48 -51 Q-53 -42 -48 -33 L-27 -5 Q-22 3 -31 5 L-45 8 L-45 16 Q-44 20 -39 23 Q-39 26 -48 28 Q-38 30 -42 35 L-48 41 Q-43 62 -54 68 Q-62 73 -83 68 Q-113 62 -114 91 Q-118 136 -63 210Z');
 const eye=new Path2D('M-87 -47 Q-69 -57 -52 -48 Q-67 -50 -87 -43ZM-52 -37Q-66 -36 -80 -42 Q-66 -32 -52 -37ZM-52 27L-40 26L-75 27Z');
 const wind=Array.from({length:160},()=>[rand(),rand(),rand(),rand()]);
 function twin(g,u,t,px,py){
   const p=u*2-1,j=sin(t*.81)*.22+p*.83,dx=px*11;
   g.save();
   g.fillStyle=ink(g,[-120,-185,45,178],['#261647','#b64683','#fd8a68','#ffbe6e','#8d2136']);g.fillRect(-302,-190,604,380);
   wash(g,-200,-88,296,'#6054eb',.98);wash(g,186,20,288,'#ff542e',.9);
   wash(g,dx,7,202,'#ffdd9b',.7);
   g.globalAlpha=1;g.save();g.translate(dx+19*j,-11+py*10);
   g.beginPath();g.arc(0,0,132+5*cos(t*.8),0,tau);
   g.fillStyle=ink(g,[0,-132,33,151],['#ffc5a2','#ffe5a6','#ffb26e','#ff6868']);g.fill();
   for(let i=0;i<4;i++){
     g.beginPath();g.arc(0,0,138+11*i,0,tau);g.strokeStyle='#ffe6c1';g.lineWidth=i===0?1.3:.6;g.globalAlpha=.56-.075*i;g.stroke();
   }
   for(let i=0;i<88;i++){
     const a=i*tau/88+t*.026;
     path(g,[[151*cos(a),151*sin(a)],[(i%4?154:161)*cos(a),(i%4?154:161)*sin(a)]],'#fff0d6',.75,.64);
   }
   g.restore();
   const heads=[];
   for(const sign of [1,-1]){
     const a=sign===1;
     const off=sign*(17+9*sign*j),height=-8-(py*12+j*9)*sign;
     const base=a?'#291345':'#471436',trim=a?'#a199ff':'#ffbb74';
     g.save();g.translate(dx-off,height);g.scale(sign,1);
     heads.push([dx-off-sign*150,height-43]);
     g.fillStyle=ink(g,[-165,-148,-118,157],a?['#2b1759','#151443','#30245c','#a02f71','#241242']:['#802249','#341635','#53103d','#cb3d3d','#36153f']);
     g.globalAlpha=1;g.fill(face);
     g.strokeStyle='#fff2bd';g.lineWidth=1.7;g.globalAlpha=.82;g.stroke(face);
     g.save();g.clip(face);
     wash(g,-228,-60,169,a?'#625cff':'#ee315a',.77);
     wash(g,-76,100,118,a?'#f14da3':'#ff9335',.74);
     // Ink curves follow the mask along the forehead, lips and neck.
     for(let i=0;i<28;i++){
       const v=(i+1)*4;
       g.save();g.translate(-v,0);g.globalAlpha=.12+.18*cos(i*.085);
       g.strokeStyle=trim;g.lineWidth=i%5?.62:1.3;g.stroke(face);g.restore();
     }
     for(let i=0;i<48;i++){
       const v=i/47,yy=180-v*312;
       g.beginPath();g.moveTo(-293,yy+21*sin(v*9+j));
       g.bezierCurveTo(-223,yy+64*sin(v*7+j),-183,27-220*v,-118,-43+7*sin(v*7+t*.64));
       g.strokeStyle=trim;g.lineWidth=i%6?.62:1.32;g.globalAlpha=.34;g.stroke();
     }
     g.restore();
     g.globalAlpha=.79;g.fillStyle='#ffddad';g.fill(eye);
     // A hidden sun behind each temple.
     g.translate(-150,-43);
     const rx=29+6*cos(t*.95+sign*p),ry=18+3*sin(t);
     wash(g,0,0,92,trim,.7);
     for(let i=0;i<15;i++){
       g.globalAlpha=.36;g.lineWidth=.8;g.strokeStyle='#fff0be';g.beginPath();
       g.ellipse(0,0,rx+i*1.62,ry+i*1.35,i*.195+t*.09*sign+u*1.3,0,tau);g.stroke();
     }
     g.fillStyle=base;g.globalAlpha=.94;g.beginPath();g.arc(0,0,19,0,tau);g.fill();
     spark(g,0,0,13,'#ffefc9');g.restore();
   }
   for(const [a,b,i,z] of wind){
     g.globalAlpha=.38+.25*sin(i*11+t);
     g.fillStyle='#fff8c8';g.beginPath();g.arc(a*605-304,b*399-195,z**3*1.64+.23,0,tau);g.fill();
   }
   // The same phase drives the passing filament and the travelling spark.
   const pos=v=>[heads[0][0]*(1-v)+heads[1][0]*v,heads[0][1]*(1-v)+heads[1][1]*v-30*sin(v*Math.PI)];
   g.save();g.lineCap='round';
   for(let i=0;i<39;i++){
     const v=(i+1)/40;
     let [x,y]=pos(v);
     const power=exp(-((v-u)**2)*58)*28+4;
     const s=power*(.12+.9*abs(sin(t*2.1+v*39)));
     path(g,[[x,y-s],[x,y+s]],abs(x-dx)<68?'#7f1d4e':'#ffe1b6',2,.9);
   }
   const [a,b]=pos(u);
   wash(g,a,b,38,'#fff9e2',.95);
   spark(g,a,b,12,'#fff9de');g.restore();
   for(let i=0;i<29;i++){
     const y=i*4-5;
     const color=ink(g,[-280,0,277,0],['#988bef','#f581bf','#ffc6a2','#ff9a49','#ff5352']);
     g.beginPath();g.moveTo(-325,140+y*.6);
     g.bezierCurveTo(-192,35+y,-122,233-y*.39,px*16,153-y*.54);
     g.bezierCurveTo(129,71-y+24*j,149,179+y*.56,310,68+y*.81);
     g.lineTo(310,211);g.lineTo(-325,211);g.closePath();
     g.lineWidth=.93;g.strokeStyle=color;g.globalAlpha=.52;
     if(i===0){g.fillStyle='#160c33';g.globalAlpha=.88;g.fill()}
     g.stroke();
   }
   g.restore();
 }
 const atlas=(...args)=>window.paintAtlas?.(...args),film=(...args)=>window.paintFlightStudy?.(...args);
 const palette=['#ffcd7d','#ffbb86','#fff0ba'];
 const scenes=[...section.querySelectorAll('.ed-scene')].map((el,i)=>{
   const canvas=el.querySelector('canvas'),input=el.querySelector('input');
   const g=canvas.getContext('2d',{alpha:false});
   const accent=palette[i],cold='#fffefa';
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
     g.save();art(g,progress,t,x,y);g.restore();
     g.globalAlpha=.76;g.drawImage(grain,-300,-187.5,600,375);
     g.globalAlpha=1;
     g.fillStyle=ink(g,[0,112,0,186],['#10182e00','#0b102973']);g.fillRect(-300,112,600,76);
     g.font='500 14px Plex,monospace';g.fillStyle='#fff6e6';g.fillText('FIG. 0'+(i+1),-271,-150);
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
     const w=Math.max(1,Math.round(Math.min(1250,el.clientWidth*Math.min(2.5,Math.max(1.65,devicePixelRatio||1)))));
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
