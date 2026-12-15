(()=>{ 'use strict';
// The sky and the moving subject can be drawn separately. The designer
// picks up the same transparent artwork that the live controls will move.
function sky(g,stops){
  const gradient=g.createLinearGradient(40,6,190,380);
  stops.forEach((stop,n)=>gradient.addColorStop(n/(stops.length-1),stop));
  g.fillStyle=gradient;g.fillRect(0,0,600,375);
}
function drawHand(g,u,t,px,py,layer){
  const B='#16202d',W='#f7ead3',R='#ca825e',Y='#f6d49a',U='#73788a';
  const {cos,sin,atan2,hypot,PI}=Math;
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*PI);g.fill()};
  const line=(x,y,X,Z,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(X,Z);g.stroke()};
  const shape=(s,c)=>{g.fillStyle=c;g.fill(new Path2D(s))};
  const star=(x,y,r,c)=>{g.save();g.translate(x,y);g.scale(r,r);shape('M0 -1 Q.08 -.06 .75 0 Q.08 .05 0 1 Q-.08 .06 -.75 0 Q-.08 -.05 0 -1',c);g.restore()};
  g.save();g.lineJoin='round';g.lineCap='butt';
  if(layer!=='subject'){
  sky(g,['#453544','#a86350','#de996b']);
  g.save();g.translate(306-px*9,193-py*7);g.rotate(-.36);
  dot(0,0,152+24*u,Y);
  g.globalAlpha=.56;
  for(let i=-7;i<=7;i++){
    const y=i*9+32,x=138-i*i*.43;
    rect(x,y,280,1.2,W);
  }
  for(let j=0;j<4;j++){
    g.beginPath();g.ellipse(0,0,232+j*7,145+j*7,0,0,2*PI);
    g.lineWidth=j===0?1.75:.7;g.strokeStyle=W;g.stroke();
  }
  g.globalAlpha=1;
  const orbit=-.57+t*.08+2*u;
  for(let j=0;j<3;j++){
    const x=239*cos(orbit+j*2.094),y=152*sin(orbit+j*2.094);
    dot(x,y,6,B);dot(x,y,3,W);
  }
  g.restore();
  star(478+10*px,97,27-4*u,W);star(505,72,13,Y);star(86,272,19,Y);
  }
  if(layer==='paper'){g.restore();return}
  g.translate(289+px*6,257+py*4-u*47);
  g.rotate(.28+px*.07+.035*sin(t*.7)+u*.085);
  g.scale(1+u*.18,1+u*.18);
  // Cuff, actuator rods and segmented palm.
  shape('M-46 43L39 41L51 119L72 255H-82L-58 120Z',B);
  rect(-34,69,5,45,W);rect(14,67,12,40,U);rect(24,67,3,40,W);
  for(let k=0;k<6;k++)rect(-23,77+4*k,30,1,W);
  shape('M-54 92L46 93L59 111L82 238H-94L-69 116Z',B);
  shape('M-52 98H38L48 111H-60ZM-63 116H18L3 213H-80Z',W);
  shape('M31 116H41L51 216H20Z',U);
  for(let j=0;j<6;j++)rect(-54,126+5*j,29,2.3,B);
  const pin=(x,y,r)=>{
    dot(x,y,r,B);dot(x,y,r*.69,W);dot(x,y,r*.52,B);dot(x,y,r*.2,Y);
  };
  shape('M-72 -53L-21 -78L38 -68L77 -41L72 26L41 70L-39 71L-79 27Z',B);
  shape('M-66 -48L-18 -65L56 -45L69 -23L60 20L34 59L-32 59L-72 17Z',W);
  shape('M-55 -39L-23 -53L35 -44L53 -21L39 -5L29 -19L-11 -27L-49 -8Z M56 -14L44 12L26 26L24 48L38 39L62 11Z',B);
  for(let i=0;i<8;i++)line(-38+i*5,-35-i,-44+i*5,-23-i,W,1.5);
  shape('M-48 -17L-22 -5L-9 25L-21 50L-42 43L-65 13Z',U);
  pin(-1,13,23);dot(-1,13,10,R);star(-1,13,8,W);
  pin(-18,63,13);pin(20,63,13);
  function bone(p,q,r,tip,flip){
    const dx=q[0]-p[0],dy=q[1]-p[1],d=hypot(dx,dy);
    g.save();g.translate(...p);g.rotate(atan2(dy,dx));
    g.lineCap='round';
    line(0,0,d,0,B,r*2);dot(0,0,r,B);dot(d,0,r,B);
    if(d>1)line(0,0,d,0,W,r*1.46);
    g.lineCap='butt';
    if(d>13){
      rect(0,r*.28,d,r*.44,flip?U:B);
      rect(d*.18,-r*.55,d*.57,r*.14,B);
      for(let k=0;k<3;k++)rect(d*.32+k*3,-r*.18,1.2,r*.35,B);
    }
    if(tip){
      dot(d,0,r*.93,B);dot(d,0,r*.67,W);dot(d,0,r*.36,R);
      if(flip){
        const opacity=g.globalAlpha;g.globalAlpha=opacity*flip;
        dot(d,0,r*.67,Y);
        for(let h=-1;h<2;h++)line(d+3*h,-r*.38,d+3*h,r*.38,B,1.4);
        g.globalAlpha=opacity;
      }
    }
    g.restore();
    if(!tip)pin(...p,r*.8);
    else{
      dot(...p,r*.95,B);dot(...p,r*.60,W);dot(...p,r*.38,B);
      line(p[0]-2,p[1]+2,p[0]+2,p[1]-2,W,1.4);
    }
  }
  // Closing fingers rotate out of the image plane, then curl over the palm.
  const f=[[-53,-55,59,41,29,-.36,17],[-17,-65,65,43,31,-.09,17],[21,-58,59,41,29,.19,17],[55,-39,49,33,24,.49,14]];
  for(let j=3;j>=0;j--){
    const [x,y,L,M,N,v,r]=f[j],a=[x,y];
    const k=Math.min(1,u*(1+j*.043)),s=k*k*(3-2*k),h=v*(1-.9*s);
    const b=[x+L*sin(h),y-L*cos(h)*cos(1.32*s)];
    const c=[b[0]+M*sin(h)*(1-s),b[1]-M*cos(h)*cos(3.02*s)];
    const d=[c[0]+N*sin(h)*(1-s),c[1]-N*cos(h)*cos(3.83*s)];
    bone(a,b,r,false,false);bone(b,c,r*.94,false,s>.56);bone(c,d,r*.88,true,Math.min(1,Math.max(0,(s-.42)*5)));
  }
  const z=u*u*(3-2*u);
  const a=[-45,35],b=[-92+34*z,7+3*z],c=[-109+94*z,-28+24*z],d=[-129+156*z,-57+29*z];
  bone(a,b,25,false,true);bone(b,c,20,false,false);bone(c,d,17,true,Math.min(1,Math.max(0,(z-.41)*5)));
  g.restore();
}
// A positive and negative print share a single memory. Move the impulse
// across the ribbon to shift the registration of the two profiles.
function drawTwin(g,u,t,px,py,layer){
  const dark='#142432',cobalt='#397374',red='#c27855',cream='#eee6d5',lemon='#c4d8c6',lilac='#8aafa8';
  const {sin,cos,PI}=Math, tau=PI*2, dx=(u-.5)*24+px*6;
  const dot=(x,y,r,color)=>{g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,tau);g.fill()};
  const line=(x,y,a,b,w,color)=>{g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()};
  if(layer!=='subject')sky(g,['#182f3e','#3e7375','#8ab1a8']);
  g.translate(300,181);
  if(layer!=='subject'){
  dot(dx,py*7,149,lemon);g.globalAlpha=.35;
  g.strokeStyle=cream;g.lineWidth=1;
  for(let r=179;r<354;r+=12){g.beginPath();g.arc(dx,py*7,r,0,tau);g.stroke()}
  g.globalAlpha=1;
  }
  if(layer==='paper')return;
  const profile=drawTwin.shape||(drawTwin.shape=new Path2D('M-368 240L-368 172Q-246 154 -232 86C-226 48 -271 8 -261 -46C-243 -148 -134 -159 -85 -115C-65 -98 -61 -74 -56 -61Q-54 -53 -58 -43L-28 -2Q-23 6 -35 8L-49 11L-45 24L-57 30L-46 34Q-47 43 -55 48C-49 75 -53 87 -87 84Q-139 76 -125 121C-116 168 -62 174 -36 240Z'));
  // Curves enter the profile as pulses and fan out in the hair.
  for(const sign of [1,-1]){
    const fg=sign===1?dark:cream,bg=sign===1?cream:dark,shade=sign===1?lilac:cobalt;
    g.save();g.translate(dx*.3,0);g.scale(sign,1);
    g.translate(4*sin(t*.79+sign)+sign*px*2,sign*py*3);
    g.save();g.translate(-15,6);g.fillStyle=red;g.fill(profile);g.restore();
    g.fillStyle=bg;g.fill(profile);
    g.save();g.clip(profile);
    for(let k=0;k<28;k++){
      g.beginPath();g.moveTo(-317,186-k*4);
      g.bezierCurveTo(-129,98-k*5,-286,-41-k*6,-114+3*k,-148+k*1.2);
      g.strokeStyle=shade;g.lineWidth=2.4;g.stroke();
    }
    g.fillStyle=fg;
    g.fill(new Path2D('M-105 -45 Q-87 -58 -59 -49L-60 -46 Q-78 -50 -105 -39ZM-99 -26Q-80 -21 -60 -31Q-65 -15 -86 -19 L-111 -13ZM-49 25L-51 34L-87 30Z'));
    g.restore();
    dot(-172,-20,35,fg);dot(-172,-20,30,bg);dot(-172,-20,24,fg);dot(-172,-20,19,bg);
    g.restore()
  }
  const sx=(u-.5)*340+px*7;
  for(let i=-4;i<=4;i++){
    g.beginPath();
    for(let k=0;k<=100;k++){
      const x=-172+344*k/100;
      const y=-20+i*2+sin(PI*k/100)*(24+i*2.8)*sin(k*.103+t*1.1+i*.42-u*4);
      g.lineTo(x+dx*.3,y);
    }
    g.lineWidth=i===0?4:1.65;g.strokeStyle=i===0?red:i%2?cobalt:'#d5905f';g.stroke()
  }
  for(const sign of [-1,1]){dot(sign*172+dx*.3,-20,12,red);dot(sign*172+dx*.3,-20,5,cream)}
  g.translate(sx+dx*.3,-20+sin(PI*u)*24*sin(6.3*u+t*1.1));
  g.rotate(.2*sin(t)+u*1.3);
  const sparkle=drawTwin.star||(drawTwin.star=new Path2D('M0 -32Q1 -3 28 0Q1 3 0 32Q-2 3 -28 0Q-2 -3 0 -32Z'));
  g.strokeStyle=red;g.lineWidth=5;g.stroke(sparkle);g.fillStyle=cream;g.fill(sparkle);
}
function drawBird(g,u,t,px=0,py=0,layer){
  // A swallow seen from below. Rotation at the shoulder foreshortens
  // the primaries while the forked tail follows the arc of the glide.
  const navy='#182035',red='#945869',cream='#f6e6ce',blue='#59617e';
  const {sin,cos,PI}=Math;
  const paths=drawBird.paths||(drawBird.paths=new Map());
  const fill=(d,c)=>{
    if(!paths.has(d))paths.set(d,new Path2D(d));
    g.fillStyle=c;g.fill(paths.get(d));
  };
  const disc=(x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,2*PI);g.fillStyle=c;g.fill()};
  g.save();
  if(layer!=='subject'){
  sky(g,['#353454','#927786','#e8b892']);
  disc(324+px*7,183+py*6,134,cream);
  fill('M-4 110H126Q180 109 233 113H51L33 117H-4ZM-4 120H103L124 122H-4ZM430 262H600V273H520L548 269H390ZM348 274H466L421 276H339Z',cream);
  }
  function bird(v,scale,color,live=false,offset=0){
    const phase=2*PI*v+.24*sin(t*3.2+v),flap=cos(phase+.24);
    const x=202+258*v,y=185-21*v-3.5*sin(PI*v)+1.6*sin(t*1.6+v);
    g.save();
    g.translate(x+offset,y+offset*.62+(live||offset?2*py:16-49*v));
    g.rotate(-.19-.052*cos(PI*v));
    g.scale(scale,scale);
    for(const side of [1,-1]){
      g.save();
      g.translate(-51,0);
      g.scale(1,side*(1-.15*sin(phase-.3)));
      fill('M-24 -2Q-69 -28 -137 -70C-119 -51 -91 -11 -49 2L-54 -3L-36 2L-26 4L12 10L37 4L26 -13Z',color);
      if(live){
        fill('M-92 -37L-71 -24L-65 -22Q-69 -17 -76 -22Z M-68 -20Q-46 -18 -60 -13Z',cream);
        fill('M-128 -62Q-85 -30 -50 -15L-57 -15Z',blue);
      }
      g.restore();
    }
    for(const side of [1,-1]){
      const sweep=.33*(1+flap),turn=sin(phase+.65)*side;
      g.save();
      g.translate(16,side*-9);g.scale(1,-side);
      g.rotate(-sweep-.11*turn);g.scale(1,(1-.24*(flap+1)+.07*turn)*(side===1?.88:1));
      fill('M-63 -5Q-55 24 -76 57L-69 54L-83 72L-77 70Q-96 91 -110 98L-102 96L-137 118Q-69 104 -25 82C5 66 24 50 19 26Q17 12 6 -1L0 -7Z',color);
      if(!live && !offset){
        fill('M-101 95Q-41 66 -32 52Q-44 70 -101 95Z M-81 71Q-50 55 -38 42Q-51 59 -81 71Z',cream);
      }
      if(live){
        fill('M-134 117Q-12 74 9 30Q6 49 -12 62Q-43 92 -134 117Z M-94 87Q-61 64 -47 49L-58 65Z M-79 68L-48 44L-61 59Z',blue);
        fill('M-101 95Q-41 66 -32 52Q-44 70 -101 95Z M-81 71Q-50 55 -38 42Q-51 59 -81 71Z M-72 56Q-53 45 -47 36Q-51 46 -72 56Z',cream);
        fill('M-54 3Q-58 28 -70 39L-57 31L-60 37L-46 28L-48 34L-36 23L-35 28L-24 19Q-7 12 10 17L7 -2Z',side===1?blue:cream);
      }
      g.restore();
    }
    fill('M-103 0L-89 -5L-60 0L-89 5Z',color);
    fill('M-103 0C-42 -16 -12 -34 35 -28C51 -26 57 -18 71 -19Q99 -21 105 -4L127 0L104 5C96 14 81 16 61 19C20 28 0 35 -103 0Z',color);
    if(!live && !offset){
      disc(88,-3,3.6,cream);
      fill('M-36 5Q23 20 55 -2Q37 13 18 15L37 15Q12 23 -36 5Z',cream);
    }
    if(live){
      fill('M-75 0C-8 -23 12 -25 46 -18Q63 -6 54 17C21 27 -15 22 -75 0Z',cream);
      fill('M-44 5Q23 20 55 -2Q37 13 18 15L37 15Q12 23 -44 5Z',sky);
      fill('M70 -15Q85 -19 96 -11L88 -10L96 -3L78 -8ZM63 10Q77 4 84 5L104 2Q96 11 86 11L87 8Q75 13 63 10Z',red);
      disc(88,-3,4.4,cream);disc(89,-3,2.9,navy);disc(90,-4,1,cream);
      fill('M99 -3L122 0L102 -1Z M37 -26Q56 -22 65 -13L68 -9Z',blue);
    }
    g.restore();
  }
  if(layer!=='subject')for(const v of [-.74,-.102,.54,1.22]){
    const d=Math.abs(v-u);if(d<.11)continue;
    g.globalAlpha=Math.min(1,(d-.11)*4)*.83;
    bird(v,.71,red);
  }
  g.globalAlpha=1;
  if(layer==='paper'){g.restore();return}
  bird(u,.99,red,false,4.3);
  bird(u,.97,navy,true);
  g.restore();
}
// The range remains a real native control. A short preview can drive the
// picture without moving the user's value, including on a later replay.
const grain=document.createElement('canvas');
grain.width=900;grain.height=562;
const brush=grain.getContext('2d'),noise=brush.createImageData(grain.width,grain.height);
let seed=41;
const rand=()=>((seed=seed*16807%2147483647)/2147483647);
for(let i=0;i<noise.data.length;i+=4){
  const v=rand()>.47?250:5;
  noise.data[i]=v;noise.data[i+1]=v;noise.data[i+2]=v;noise.data[i+3]=rand()**2*49;
}
brush.putImageData(noise,0,0);
const prints=[drawHand,drawTwin,drawBird];
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const root=document.documentElement;
const isStill=()=>reduce.matches||root.classList.contains('frozen');
const scenes=Array.from(document.querySelectorAll('#more-work .ed-scene'),(el,i)=>{
  const art=prints[i],canvas=el.querySelector('canvas'),g=canvas.getContext('2d',{alpha:false}),slider=el.querySelector('input');
  const rail=document.createElement('i');rail.className='print-rail';rail.setAttribute('aria-hidden','true');el.append(rail);
  const value=()=>slider.valueAsNumber/100;
  let u=value(),x=0,y=0,px=0,py=0,t=0,frame=0,then=0,on=false,dirty=true,focus=false,over=false,demo=null,held=false,changed=false;
  const blocked=()=>document.hidden||document.querySelector('dialog[open]');
  function wake(){
    if(on&&!frame&&!blocked())frame=requestAnimationFrame(draw);
  }
  const label=()=>{
    const n=slider.valueAsNumber;
    const unit=root.lang.startsWith('zh')?['抓握','信号位置','插帧进度']:['Grip','Signal position','Frame position'];
    slider.removeAttribute('title');slider.setAttribute('aria-valuetext',unit[i]+' '+n+'%');
  };
  // Capture once per assembly. During the drag only the CSS transform
  // of the picked-up layer changes, including on high-density screens.
  el.addEventListener('print-separate',({detail})=>{
    for(const [layer,sheet] of Object.entries(detail)){
      sheet.width=canvas.width;sheet.height=canvas.height;
      const ctx=sheet.getContext('2d');
      ctx.scale(sheet.width/600,sheet.height/375);
      ctx.save();art(ctx,value(),t,0,0,layer);ctx.restore();
      if(layer==='paper')ctx.drawImage(grain,0,0,600,375);
    }
  });
  function render(p){
    g.setTransform(canvas.width/600,0,0,canvas.height/375,0,0);
    g.save();art(g,p,t,x,y);g.restore();
    g.drawImage(grain,0,0,600,375);
    rail.style.setProperty('--needle',(p*100).toFixed(2)+'%');
  }
  function draw(now){
    frame=0;
    if(!on||blocked())return;
    const still=isStill(),dt=then?Math.min(.07,(now-then)*.001):1/60;
    const play=!still&&demo===null&&!focus&&!held;
    const moving=Math.abs(u-value())+Math.abs(px-x)+Math.abs(py-y)>.0004;
    if(!dirty&&!moving&&(!play||dt<.032)){if(play)wake();return}
    const k=still?1:1-Math.exp(-dt*21);
    then=now;dirty=false;x+=(px-x)*k;y+=(py-y)*k;u+=(value()-u)*k;
    if(play)t+=dt*(over?1.5:1);
    let p=demo??u;
    if(play&&!changed&&!over){
      const wave=[.08,.18,.12][i]*Math.sin(t*[1,1.22,1.5][i]);
      p+=wave;
    }
    render(p);
    if(moving||play)wake();
  }
  el.addEventListener('sample-print',e=>{
    demo=e.detail;dirty=true;wake();
  });
  slider.addEventListener('pointermove',e=>{
    if(isStill()||e.pointerType==='touch')return;
    const box=slider.getBoundingClientRect();
    px=(e.clientX-box.x)*2/box.width-1;py=(e.clientY-box.y)*2/box.height-1;over=true;wake();
  });
  slider.addEventListener('pointerleave',()=>{over=false;px=py=0;dirty=true;wake()});
  slider.addEventListener('pointerdown',()=>{held=true;dirty=true;wake()});
  for(const type of ['pointerup','lostpointercapture','pointercancel'])slider.addEventListener(type,()=>{held=false;dirty=true;wake()});
  slider.addEventListener('input',()=>{changed=true;demo=null;dirty=true;label();wake()});
  slider.addEventListener('focus',()=>{focus=true;dirty=true;wake()});
  slider.addEventListener('blur',()=>{held=focus=false;dirty=true;wake()});
  const sync=()=>{if(isStill())px=py=0;label();dirty=true;then=0;wake()};
  new ResizeObserver(()=>{
    const width=Math.max(1,Math.round(Math.min(1440,el.clientWidth*Math.max(2,devicePixelRatio))));
    if(canvas.width!==width){canvas.width=width;canvas.height=Math.round(width*.625);render(demo??u)}
  }).observe(el);
  new IntersectionObserver(([entry])=>{
    on=entry.isIntersecting;
    if(on)sync();else{cancelAnimationFrame(frame);frame=0}
  }).observe(el);
  label();render(u);return sync;
});
const sync=()=>scenes.forEach(s=>s());
new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['lang','class']});
new MutationObserver(sync).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
document.addEventListener('visibilitychange',sync);
reduce.addEventListener('change',sync);
})();
