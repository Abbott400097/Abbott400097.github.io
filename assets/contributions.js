// These are interactive explanations of the methods. The results are from
// the linked pull requests and do not depend on the illustration's slider.
(()=>{
 'use strict';
 const root=document.querySelector('#contributions'),items=window.networkWorks.filter(w=>w.pull);
 if(!root||!items.length)return;
 root.hidden=false;
 const $=s=>root.querySelector(s),canvas=$('canvas'),ctx=canvas.getContext('2d'),input=$('input');
 const html=document.documentElement,zh=()=>html.lang.startsWith('zh');
 const T=(en,cn)=>zh()?cn:en;
 const orange='#ffab71',mint='#95e3d1',cream='#ffe4bd',blue='#87b9ed';
 const tau=Math.PI*2;
 let selected=0,frame=0;
 const buttons=items.map((item,i)=>{
   const b=document.createElement('button');b.type='button';b.textContent=item.pull;
   b.onclick=()=>{
     selected=i;window.voyage?.visit(item.id);sync();
     if(html.classList.contains('frozen')||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
     const started=performance.now();
     function play(t){
       input.value=Math.round(100*(.5-.5*Math.cos(Math.PI*Math.min(1,(t-started)/1550))));
       draw();if(t-started<1550)frame=requestAnimationFrame(play);
     }
     frame=requestAnimationFrame(play);
   };
   $('.contrib-select').append(b);return b;
 });
 function line(points,c,width=1,fill=null){
   ctx.beginPath();for(const [x,y] of points)ctx.lineTo(x,y);
   if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
   ctx.strokeStyle=c;ctx.lineWidth=width;ctx.stroke();
 }
 function dot([x,y],r,c){ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fillStyle=c;ctx.fill()}
 function project(x,y,z){return [300+(x-y)*.866,178+(x+y)*.36-z*.89]}
 function cube(x,y,z,r){
   const p=(a,b,d)=>project(x+a*r,y+b*r,z+d*r);
   for(const [face,fill] of [
     [[p(1,-1,-1),p(1,1,-1),p(1,1,1),p(1,-1,1)],'#b05b40'],
     [[p(-1,1,-1),p(1,1,-1),p(1,1,1),p(-1,1,1)],'#e88453'],
     [[p(-1,-1,1),p(1,-1,1),p(1,1,1),p(-1,1,1)],'#ffc68a']
   ])line(face,cream,1,fill);
 }
 function handoff(u){
   const x=-126+230*Math.min(1,u/.54),close=Math.min(1,Math.max(0,(u-.54)/.22)),lift=Math.max(0,u-.76)*245;
   for(let i=-6;i<=6;i++){
     line([project(-160,i*26,-69),project(160,i*26,-69)],'#80b6d32f');
     line([project(i*26,-160,-69),project(i*26,160,-69)],'#80b6d32f');
   }
   const path=k=>project(-126+230*k,0,33+38*Math.sin(k*Math.PI));
   for(let j=0;j<=42;j++)dot(path(j/42),j%7?1.5:3,j/42<=u/.54?mint:'#6996a6');
   cube(104,0,-43+lift,26);
   const [a,b]=path(Math.min(1,u/.54));ctx.save();ctx.translate(a,b-lift);
   const arm=(pts,w,c)=>{line(pts,'#081422',w+4);line(pts,c,w);line(pts.map(([x,y])=>[x-2,y-2]),'#ffffff66',2)};
   arm([[0,-45],[0,-15]],24,blue);arm([[-35,-12],[35,-12]],19,cream);
   for(const side of [-1,1]){
     const off=side*(58-close*21);
     arm([[side*26,-10],[off,17],[off,58]],13,blue);
     arm([[off,52],[off,76]],12,close>.9?mint:cream);
     dot([side*26,-10],6,'#29465c');dot([side*26,-10],2.5,cream);
   }
   ctx.restore();
   return u<.54?T('01 / Actor','01 / 策略控制'):T('02 / Direct','02 / 直接控制');
 }
 function tetra(u){
   const pts=[[-115,-96,-68],[130,-64,-68],[-18,144,-68],[12,-25,108]].map(v=>project(...v));
   const hub=project(-12,22,-125+153*u);
   for(let i=0;i<4;i++)for(let j=0;j<i;j++){
     const a=pts[i],b=pts[j];
     line([a,b],blue,1.3);
     line([a,b,hub],u<57/153?orange:mint,1,u<57/153?'#ff805818':'#98f5dc15');
     for(let k=1;k<8;k++)line([hub,a.map((x,n)=>x+(b[n]-x)*k/8)],'#b0e6ec39',.8);
   }
   for(const pt of pts)dot(pt,4,cream);
   dot(hub,15,'#ffac7740');dot(hub,6,orange);
   return u<57/153?T('Inverted','已翻转'):T('Positive volume','正体积');
 }
 function field(u){
   const batches=Math.min(5,1+Math.floor(u*5));
   for(let side=0;side<3;side++)for(let i=0;i<16;i++)for(let j=0;j<16;j++){
     const point=(a,b)=>{
       const x=(i+a-8)*10,y=(j+b-8)*10;
       return project(...[[80,x,y],[x,80,y],[x,y,80]][side]);
     };
     const color=[blue,orange,mint][side];
     const ready=(i*7+j*3+side)%5<batches;
     const a=point(.07,.07),b=point(.93,.07),c=point(.93,.93),d=point(.07,.93);
     line([a,b,c,d],color+'66',.55,ready?color+'88':'#0a1925');
     if(ready)line([a,c],color,.6);
   }
   return T('Batch ','分批 ')+batches+' / 5';
 }
 function draw(){
   const u=Number(input.value)/100;
   ctx.setTransform(1.8,0,0,1.8,0,0);ctx.lineJoin='round';ctx.lineCap='round';
   const bg=ctx.createRadialGradient(300,180,5,300,180,325);
   bg.addColorStop(0,'#22405a');bg.addColorStop(1,'#0c1725');ctx.fillStyle=bg;ctx.fillRect(0,0,600,360);
   for(let x=12;x<600;x+=18)for(let y=12;y<360;y+=18)dot([x,y],.7,'#c4e3fc34');
   const label=({handoff,tetra,field}[items[selected].diagram]||field)(u);
   $('.diagram-label').textContent=label;input.setAttribute('aria-valuetext',label+' · '+input.value+'%');
 }
 function stop(){cancelAnimationFrame(frame)}
 // Horizontal drags scrub the same range as the keyboard control.
 function scrub(e){
   const rect=canvas.getBoundingClientRect();
   input.value=Math.round(100*((e.clientX-rect.left)/rect.width-.05)/.9);
   input.dispatchEvent(new Event('input'));
 }
 canvas.onpointerdown=e=>{
   if(e.isPrimary&&e.button===0){canvas.setPointerCapture(e.pointerId);scrub(e)}
 };
 canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))scrub(e)};
 function sync(){
   stop();const w=items[selected];
   buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)));
   $('h4').textContent=T(w.name,w.zh);$('.contrib-text p').textContent=T(w.en,w.cn);
   $('.finding').textContent=T(w.result,w.resultZh);
   const a=$('.contrib-text a');a.href=w.link;a.dataset.projectId=w.id;
   a.querySelector('span').textContent=T('View pull request','查看代码提案')+' #'+w.link.split('/').pop();
   draw();
 }
 input.onpointerdown=stop;input.oninput=()=>{stop();draw();window.voyage?.visit(items[selected].id)};
 new MutationObserver(sync).observe(html,{attributes:true,attributeFilter:['lang']});
 new MutationObserver(()=>{if(html.classList.contains('frozen'))stop()}).observe(html,{attributes:true,attributeFilter:['class']});
 sync();
})();
