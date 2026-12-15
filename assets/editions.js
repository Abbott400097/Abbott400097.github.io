(()=>{ 'use strict';
// The interactive prints also draw their own construction stages.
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
function drawTwin(g,u,t,px,py,layer,build=1){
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
  const composing=build<1&&layer==null;
  const stage=(lo,hi)=>{
    const x=Math.max(0,Math.min(1,(build-lo)/(hi-lo)));
    return x*x*(3-2*x);
  };
  const profile=drawTwin.shape||(drawTwin.shape=new Path2D('M-368 240L-368 172Q-246 154 -232 86C-226 48 -271 8 -261 -46C-243 -148 -134 -159 -85 -115C-65 -98 -61 -74 -56 -61Q-54 -53 -58 -43L-28 -2Q-23 6 -35 8L-49 11L-45 24L-57 30L-46 34Q-47 43 -55 48C-49 75 -53 87 -87 84Q-139 76 -125 121C-116 168 -62 174 -36 240Z'));
  // Trace the pen stroke before laying down the first ink. The duplicate
  // turns like a page about the crease between the profiles.
  if(composing&&build<.39){
    g.save();g.translate(dx*.3+4*sin(t*.79+1)+px*2,py*3);
    g.globalAlpha=1-stage(.32,.39);
    g.setLineDash([1020*stage(0,.26),3000]);
    g.strokeStyle=cream;g.lineWidth=5;g.stroke(profile);
    g.strokeStyle=dark;g.lineWidth=2;g.stroke(profile);
    g.restore();
  }
  if(composing&&build>.31&&build<.68){
    g.save();g.globalAlpha=stage(.31,.4)*(1-stage(.57,.68));
    g.setLineDash([6,5]);line(0,-152,0,152,2,dark);
    for(const y of [-152,152]){dot(0,y,6,dark);dot(0,y,3,cream)}
    g.restore();
  }
  for(const sign of [1,-1]){
    const fg=sign===1?dark:cream,bg=sign===1?cream:dark,shade=sign===1?lilac:cobalt;
    if(composing&&build<(sign===1?.21:.36))continue;
    g.save();g.translate(dx*.3,0);
    if(composing&&sign===1&&build<.37){
      const y=414*stage(.21,.37);
      g.beginPath();g.rect(-370,-185,366,y);g.clip();
    }
    if(composing&&sign===-1&&build<.62){
      const k=stage(.36,.585),settle=stage(.55,.62);
      g.globalAlpha=stage(.36,.43);
      g.scale(cos(k*PI)-.047*sin(settle*PI),1+.047*sin(k*PI));
    }else g.scale(sign,1);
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
  if(composing&&build<.595)return;
  const write=composing?stage(.61,.84):1;
  const flare=composing?stage(.61,.73):1;
  const back=composing?stage(.84,.98):1;
  const phasePos=composing?write*(1-back)+u*back:u;
  const sx=(phasePos-.5)*340+px*7*back;
  for(let i=-4;i<=4;i++){
    g.beginPath();
    const end=composing?100*stage(.61+Math.abs(i)*.009,.84+Math.abs(i)*.009):100;
    for(let k=0;k<=end;k++){
      const x=-172+344*k/100;
      const y=-20+i*2+sin(PI*k/100)*(24+i*2.8)*sin(k*.103+t*1.1+i*.42-u*4);
      g.lineTo(x+dx*.3,y);
    }
    g.lineWidth=i===0?4:1.65;g.strokeStyle=i===0?red:i%2?cobalt:'#d5905f';g.stroke()
  }
  for(const sign of [-1,1]){
    const touch=sign===1?.76:.595;
    const pulse=composing?stage(touch,touch+.07)+.36*sin(PI*stage(touch+.025,touch+.13)):1;
    dot(sign*172+dx*.3,-20,12*pulse,red);dot(sign*172+dx*.3,-20,5*pulse,cream);
  }
  g.translate(sx+dx*.3,-20+sin(PI*phasePos)*24*sin(6.3*phasePos+t*1.1));
  if(composing){
    const size=flare+.27*sin(PI*stage(.78,.88))+.31*sin(PI*stage(.91,1));
    g.rotate(PI*(1-write)*.65-PI*(1-back)*.5);g.scale(size,size);
  }
  g.rotate(.2*sin(t)+u*1.3);
  const sparkle=drawTwin.star||(drawTwin.star=new Path2D('M0 -32Q1 -3 28 0Q1 3 0 32Q-2 3 -28 0Q-2 -3 0 -32Z'));
  g.strokeStyle=red;g.lineWidth=5;g.stroke(sparkle);g.fillStyle=cream;g.fill(sparkle);
}
function drawBird(g,u,t,px=0,py=0,layer,build=1){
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
  const composing=build<1&&layer==null;
  const stage=(lo,hi)=>{
    const x=Math.max(0,Math.min(1,(build-lo)/(hi-lo)));
    return x*x*(3-2*x);
  };
  // The feathered in-between follows the actual editable cubic, then
  // settles on the frame chosen with the range control.
  const cubic=(a,b,c,d,s)=>a*(1-s)**3+3*b*s*(1-s)**2+3*c*s*s*(1-s)+d*s**3;
  const b1=46+68*(1-stage(.18,.34)),b2=295-66*(1-stage(.35,.52));
  const X=s=>cubic(45,202,365,543,s),Y=s=>cubic(252,b1,b2,116,s);
  if(composing&&build<.88){
    const ink=stage(0,.24);
    g.save();g.globalAlpha=1-stage(.60,.88);
    // Subdivide at the current pen position so the tip remains attached.
    g.beginPath();g.moveTo(45,252);
    g.bezierCurveTo(45+157*ink,252+(b1-252)*ink,45+314*ink+6*ink*ink,252+2*(b1-252)*ink+(252-2*b1+b2)*ink*ink,X(ink),Y(ink));
    g.strokeStyle=cream;g.lineWidth=4;g.stroke();
    g.strokeStyle=navy;g.lineWidth=2;g.stroke();g.setLineDash([]);
    const handle=(s,cx,cy,on)=>{
      if(!on)return;
      const x=X(s),y=Y(s),mx=x+(cx-x)*on,my=y+(cy-y)*on;
      g.beginPath();g.moveTo(x,y);g.lineTo(mx,my);
      g.lineWidth=1.5;g.strokeStyle=cream;g.stroke();
      disc(mx,my,5,navy);disc(mx,my,3.3,cream);
      g.fillStyle=navy;g.fillRect(x-6,y-6,12,12);
      g.fillStyle=cream;g.fillRect(x-3.7,y-3.7,7.4,7.4);
    };
    handle(0,202,b1,stage(0,.1));handle(1,365,b2,stage(.205,.3));
    disc(X(ink),Y(ink),6,navy);disc(X(ink),Y(ink),3,cream);
    g.restore();
  }
  function bird(v,scale,color,live=false,offset=0,stamp=1){
    const hero=composing&&(live||offset>0);
    const phase=2*PI*v+.24*sin(t*3.2+v)+(hero?PI*2.55*(stage(.50,.93)-1):0),flap=cos(phase+.24);
    const x=202+258*v,y=185-21*v-3.5*sin(PI*v)+1.6*sin(t*1.6+v);
    g.save();
    const yy=y+(live||offset?2*py:16-49*v);
    if(hero){
      const s=.16+.46*stage(.51,.87),k=stage(.71,.97);
      g.translate(X(s)+(x-X(s))*k+offset,Y(s)+(yy-Y(s))*k+offset*.62);
      g.rotate(-.23*(1-k)+.085*sin(PI*stage(.76,.97)));
    }else if(stamp!==1){
      const anchor=v<0?0:v>1?1:.54;
      g.translate(X(anchor)+(x-X(anchor))*stamp,Y(anchor)+(yy-Y(anchor))*stamp);
    }else g.translate(x+offset,y+offset*.62+(live||offset?2*py:16-49*v));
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
    if(composing){
      const start=v<0?.235:v>1?.35:.46;
      if(build<=start)continue;
      const stamp=stage(start,start+.14)+.12*sin(PI*stage(start+.08,start+.204));
      bird(v,.71*stamp,red,false,0,stamp);
    }else bird(v,.71,red);
  }
  g.globalAlpha=1;
  if(layer==='paper'){g.restore();return}
  const growth=composing?stage(.51,.76)+.07*sin(PI*stage(.705,.89)):1;
  if(growth>0){
    bird(u,.99*growth,red,false,4.3);
    bird(u,.97*growth,navy,true);
  }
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
// Four contact sheets from the site's articulated rig. Fetch only near
// this section. A slow connection gets a continuous vector ink reveal.
const plates=['assets/assembly-0.webp','assets/assembly-1.webp','assets/assembly-2.webp','assets/assembly-3.webp'];
const sheets=[];
function preloadRig(){
  if(sheets.length||isStill()||matchMedia('(forced-colors:active)').matches)return;
  for(const src of plates){
    const img=new Image();
    sheets.push(img);img.decoding='async';img.src=src;
    img.decode?.().catch(()=>{});
  }
}
if(window.IntersectionObserver){
  const near=new IntersectionObserver(entries=>{
    if(entries.some(e=>e.isIntersecting)){
      preloadRig();
      if(sheets.length)near.disconnect();
    }
  },{rootMargin:'800px 0px'});
  const book=document.getElementById('more-work');
  if(book)near.observe(book);
}
// Projected fingertips, middle joints and wrist for each of the 64 rendered frames.
const tracks=[
  [[212,115],[211,98],[229,102],[255,124],[203,224],[256,147],[262,133],[276,135],[294,149],[262,247],[331,288]],
  [[213,114],[213,97],[231,101],[256,123],[202,223],[257,146],[262,133],[276,135],[295,149],[261,247],[330,288]],
  [[213,113],[214,96],[232,100],[257,122],[201,222],[257,146],[263,133],[277,134],[296,148],[260,246],[328,289]],
  [[214,112],[215,95],[233,99],[259,121],[200,221],[257,146],[263,132],[278,134],[297,148],[259,246],[327,289]],
  [[214,111],[216,94],[235,98],[261,120],[199,220],[257,146],[264,132],[279,133],[298,147],[257,246],[326,289]],
  [[215,110],[217,92],[237,97],[264,119],[197,220],[257,145],[265,131],[280,133],[300,147],[256,246],[325,290]],
  [[215,109],[219,91],[239,96],[267,118],[196,219],[256,145],[265,131],[282,132],[302,146],[254,246],[324,290]],
  [[215,108],[220,90],[242,95],[270,116],[194,218],[256,145],[265,131],[283,132],[304,146],[253,246],[323,290]],
  [[215,107],[222,89],[244,93],[273,115],[193,218],[255,145],[266,130],[284,131],[306,145],[251,246],[321,291]],
  [[215,106],[223,88],[247,92],[277,114],[191,217],[254,145],[266,130],[286,131],[309,144],[249,246],[321,291]],
  [[215,105],[225,86],[250,91],[281,112],[190,216],[253,145],[267,130],[287,131],[311,144],[248,246],[320,291]],
  [[214,105],[226,85],[253,90],[285,111],[189,215],[252,145],[267,129],[289,130],[314,143],[246,246],[319,291]],
  [[214,104],[228,84],[256,88],[289,110],[188,215],[251,145],[267,129],[290,130],[316,142],[245,246],[318,292]],
  [[214,103],[230,83],[259,87],[294,108],[187,214],[250,145],[268,129],[292,129],[319,142],[244,246],[318,292]],
  [[214,103],[231,82],[263,86],[298,107],[187,213],[249,145],[268,129],[293,129],[321,141],[243,246],[318,292]],
  [[213,102],[233,80],[266,85],[303,106],[187,212],[248,145],[268,128],[295,128],[324,140],[242,246],[318,292]],
  [[213,101],[235,79],[269,83],[307,104],[187,210],[247,145],[269,128],[296,128],[326,140],[242,245],[317,292]],
  [[213,100],[237,77],[273,82],[312,103],[188,209],[246,145],[269,128],[298,127],[329,139],[241,245],[317,292]],
  [[213,98],[239,76],[277,80],[317,102],[189,207],[245,145],[270,127],[300,127],[331,139],[241,245],[317,293]],
  [[213,97],[242,74],[281,79],[322,101],[190,205],[244,144],[270,127],[301,126],[334,138],[241,244],[317,293]],
  [[214,95],[244,72],[285,77],[326,100],[192,203],[243,144],[270,126],[303,126],[336,138],[241,243],[317,293]],
  [[214,93],[247,70],[289,76],[331,99],[194,201],[243,143],[271,125],[304,125],[338,138],[242,243],[317,294]],
  [[215,91],[250,68],[293,74],[336,98],[197,199],[242,142],[272,125],[306,125],[340,138],[242,242],[317,294]],
  [[216,89],[252,66],[297,73],[340,97],[200,196],[242,141],[272,124],[307,124],[342,138],[243,241],[317,295]],
  [[216,87],[255,64],[301,72],[345,97],[203,194],[241,140],[273,123],[309,124],[344,138],[244,240],[318,296]],
  [[218,85],[258,62],[305,70],[349,96],[207,191],[241,139],[274,122],[310,124],[346,138],[246,240],[318,296]],
  [[219,82],[261,60],[309,69],[353,96],[211,189],[241,138],[274,121],[311,123],[347,138],[247,239],[318,297]],
  [[220,80],[264,58],[313,68],[357,96],[216,186],[241,137],[275,121],[313,123],[349,139],[249,238],[317,298]],
  [[222,77],[267,56],[316,68],[360,97],[221,184],[242,135],[276,120],[314,123],[350,139],[250,237],[317,299]],
  [[224,75],[271,54],[320,67],[364,97],[226,181],[242,134],[277,119],[315,123],[351,140],[252,236],[317,300]],
  [[226,72],[274,53],[324,66],[367,98],[231,179],[243,132],[278,118],[316,122],[352,140],[254,236],[317,301]],
  [[228,70],[277,51],[327,66],[370,98],[236,177],[243,131],[279,117],[318,122],[353,141],[256,235],[316,302]],
  [[230,67],[280,49],[331,65],[373,99],[241,176],[244,129],[280,116],[319,122],[354,142],[258,234],[315,303]],
  [[233,65],[284,48],[334,65],[376,100],[246,174],[245,128],[282,115],[320,122],[355,142],[259,234],[314,304]],
  [[235,62],[287,46],[338,65],[379,101],[250,173],[246,126],[283,114],[321,122],[356,143],[261,234],[313,305]],
  [[238,60],[290,45],[341,65],[382,102],[254,172],[247,125],[284,113],[322,122],[357,144],[262,233],[312,306]],
  [[240,58],[294,44],[344,65],[384,104],[258,172],[248,124],[286,113],[324,122],[358,145],[263,233],[311,307]],
  [[243,56],[297,43],[347,65],[386,105],[261,171],[249,122],[287,112],[325,122],[358,146],[263,233],[309,308]],
  [[245,54],[300,42],[350,66],[389,106],[264,171],[250,121],[288,111],[326,122],[359,147],[263,233],[307,309]],
  [[248,52],[303,41],[353,66],[391,108],[266,171],[251,120],[290,111],[328,122],[360,147],[263,233],[305,310]],
  [[250,51],[306,40],[356,67],[393,110],[267,171],[253,118],[291,110],[329,123],[361,148],[263,233],[303,311]],
  [[252,49],[309,39],[359,68],[394,110],[267,169],[254,117],[293,109],[330,122],[362,149],[262,231],[300,310]],
  [[257,46],[316,40],[363,70],[396,113],[267,166],[255,113],[296,107],[332,121],[363,148],[260,228],[298,308]],
  [[270,45],[325,43],[368,75],[396,118],[278,161],[260,109],[299,104],[334,119],[363,146],[262,223],[296,305]],
  [[284,49],[334,50],[371,83],[395,127],[295,159],[265,106],[302,101],[336,117],[363,145],[266,217],[293,301]],
  [[297,61],[340,63],[372,95],[391,138],[314,161],[270,103],[305,99],[337,116],[363,143],[270,211],[291,297]],
  [[305,77],[344,79],[371,109],[386,150],[331,169],[274,101],[308,98],[338,115],[362,142],[274,206],[289,292]],
  [[307,93],[343,94],[367,121],[381,160],[342,179],[277,100],[309,97],[338,114],[361,142],[277,203],[286,289]],
  [[306,105],[341,104],[363,130],[376,167],[346,187],[278,99],[310,96],[338,113],[361,141],[278,201],[284,286]],
  [[303,108],[338,108],[361,133],[373,170],[344,190],[278,99],[311,97],[338,114],[361,142],[277,200],[282,285]],
  [[301,109],[335,109],[358,134],[371,171],[339,191],[278,99],[311,97],[339,115],[361,143],[274,200],[279,284]],
  [[297,109],[332,110],[355,135],[369,172],[334,192],[278,99],[311,98],[339,116],[361,144],[271,199],[277,283]],
  [[294,107],[329,108],[353,134],[367,172],[326,190],[277,100],[310,99],[339,117],[361,145],[267,199],[275,283]],
  [[291,99],[327,101],[352,129],[367,169],[315,184],[276,101],[310,100],[339,118],[361,147],[261,200],[274,284]],
  [[288,86],[326,90],[352,122],[368,163],[298,176],[275,102],[309,102],[339,121],[362,150],[255,202],[272,285]],
  [[284,72],[324,78],[353,112],[371,156],[279,168],[273,103],[309,104],[339,123],[363,153],[248,204],[271,288]],
  [[280,60],[322,66],[354,103],[374,148],[258,163],[271,105],[308,106],[339,125],[364,155],[241,208],[270,290]],
  [[276,53],[321,58],[355,96],[378,143],[238,162],[270,107],[307,108],[339,128],[365,158],[234,211],[270,293]],
  [[272,50],[320,53],[356,91],[381,139],[222,163],[269,110],[307,110],[340,130],[366,161],[229,215],[270,296]],
  [[270,50],[319,51],[356,88],[383,137],[213,167],[268,113],[307,112],[340,132],[367,163],[227,218],[270,298]],
  [[270,52],[318,51],[356,87],[383,137],[210,170],[269,115],[307,114],[340,133],[367,165],[226,220],[270,299]],
  [[269,53],[317,52],[355,87],[381,139],[208,172],[269,116],[307,115],[340,134],[366,166],[225,221],[270,299]],
  [[269,54],[316,52],[354,87],[380,139],[207,173],[269,116],[306,115],[339,134],[366,166],[225,222],[271,299]],
  [[269,54],[316,52],[353,88],[379,140],[206,174],[269,116],[306,115],[339,134],[366,166],[225,222],[271,298]]];
// The little collaborators attach to actual joints, profile curves and
// Bézier controls. A pointer tip is the origin of each transform.
const pointer=new Path2D('M0 0 7 24 12 17 19 26 23 23 16 14 25 12Z');
const inks=['#ff796a','#49b7dc','#ffbe4e','#7b78ec','#39c9a5','#f28ca3','#ad8af2'];
const ease=(x,a,b)=>{
  const k=Math.max(0,Math.min(1,(x-a)/(b-a)));
  return k*k*(3-2*k);
};
function arrow(g,x,y,id,alpha,scale=.95,tap=0,tilt=0){
  if(alpha<=0)return;
  g.save();g.translate(x,y);g.globalAlpha*=alpha;
  const col=inks[id%inks.length],press=Math.sin(tap*Math.PI);
  if(tap>0&&tap<1){
    g.beginPath();g.arc(0,0,6+tap*23,0,Math.PI*2);
    g.strokeStyle=col;g.lineWidth=3;g.globalAlpha*=1-tap;g.stroke();g.globalAlpha=alpha;
  }
  g.rotate(tilt);
  const size=scale*(1-.23*press);g.scale(size,size);
  g.lineJoin='round';g.lineWidth=5;g.strokeStyle='#12203296';g.stroke(pointer);
  g.lineWidth=3;g.strokeStyle='#fff9ee';g.stroke(pointer);g.fillStyle=col;g.fill(pointer);g.restore();
}
function swarm(g,build,n,z){
  const phase=(a,b)=>ease(build,a,b);
  // The first wave picks up the wrist, the next splits into fingers.
  for(let j=0;j<15;j++){
    const offset=(j*13%17)/17;
    const a=-2.93+j*2.4,side=Math.cos(a),up=Math.sin(a);
    const pickup=.092+offset*.206,click=pickup+.1;
    const land=phase(pickup-.115,pickup+.047);
    const go=phase(.39+offset*.18,.62+offset*.13);
    const alpha=phase(pickup-.12,pickup-.044)*(1-go);
    if(!alpha)continue;
    const jnt=j<10?j:10;
    const [X,Y]=tracks[n][jnt];
    const gap=j<10?1:62;
    const s=phase(click-.03,click+.046),arc=Math.sin(Math.PI*land);
    const dx=side*(gap+(1-land)*299+go*272+9*(1-s))-42*up*arc;
    const dy=up*(gap+(1-land)*183+go*205+12*(1-s))+43*side*arc;
    const drift=phase(click+.052,click+.149)*(1-phase(.46,.54));
    const x=300+(X-300)*z+dx+drift*(side*21+7*Math.sin(34*build+j));
    const y=375+(Y-375)*z+dy+drift*up*23;
    arrow(g,x,y,j,alpha,.81+.26*offset,phase(click,click+.094),side*.31+arc*.35);
  }
}
function fitHand(g,k,z){
  const a=ease(k,.39,.443)*(1-ease(k,.615,.673));
  if(!a)return;
  const x=300-129*z,y=375-335*z,w=258*z,h=335*z;
  g.save();g.globalAlpha=a;g.strokeStyle='#18285366';g.lineWidth=4;g.strokeRect(x,y,w,h);
  g.strokeStyle='#fff8d3';g.lineWidth=2;g.strokeRect(x,y,w,h);
  for(const cx of [x,x+w])for(const cy of [y,y+h/2]){
    g.fillStyle='#f9fcff';g.fillRect(cx-5,cy-5,10,10);
    g.strokeStyle='#253452';g.strokeRect(cx-5,cy-5,10,10);
  }
  const l=x+w+14;
  g.fillStyle='#142537';g.fillRect(l,y,69,34);
  g.fillStyle='#fff4d4';g.font='bold 21px monospace';g.fillText(Math.round(z*100)+'%',l+9,y+24);
  g.restore();
  const enter=1-ease(k,.382,.456),release=ease(k,.615,.716);
  arrow(g,x-103*enter-91*release,y+85*enter+19*release,1,ease(k,.365,.418)*(1-release),1.4,ease(k,.455,.53),.04);
}
function helpers(g,i,k){
  const q=(a,b)=>ease(k,a,b);
  const fly=(id,X,Y,start,end,dx,dy,side=1)=>{
    const u=q(start,start+.16),v=q(end,end+.18);
    const arc=Math.sin(u*Math.PI);
    arrow(g,X+dx*(1-u-v)+side*37*arc,Y+dy*(1-u+v)-24*arc,id,
      q(start,start+.068)*(1-v),.97+.12*Math.sin(id),q(start+.16,start+.24),.28*side*arc);
  };
  if(i===1){
    // Anchor the flip on a pair of pivots, then transfer the signal.
    fly(1,300,29,.118,.43,151,86);
    fly(3,300,333,.17,.483,-175,-11,-1);
    fly(2,49,112,.03,.21,93,-103);
    fly(5,261,199,.12,.29,-144,49);
    fly(6,300+153*q(.36,.59),84,.21,.61,-185,125);
    fly(4,133+338*q(.616,.846),172,.443,.759,35,-118);
    fly(0,466,164,.464,.77,111,120);
  }else if(i===2){
    fly(4,202,46+68*(1-q(.18,.34)),.005,.4,-143,88,-1);
    fly(2,365,295-66*(1-q(.35,.52)),.162,.537,155,-102);
    fly(3,45,252,.073,.325,108,102);
    fly(5,543,116,.215,.43,-30,118);
    for(let j=0;j<4;j++)fly(j,77+j*145,224-j*34,.284+.052*j,.56+.045*j,j%2?48:-53,j%2?125:-127);
  }
}
function assembleHand(g,p,t,build,film){
  drawHand(g,p,t,0,0,'paper');
  if(film){
    // Let the frame sit for a second adjustment before the flex.
    const pose=build<.465?build*.61/.465:build<.608?.61:.61+.39*Math.min(1,(build-.608)/.267);
    const n=Math.round(pose*63);
    const z=.85+.207*ease(build,.455,.526)-.057*ease(build,.56,.614);
    g.save();g.translate(300,375);g.scale(z,z);
    g.drawImage(sheets[n>>4],(n%4)*608,((n>>2)%4)*380,608,380,-300,-375,600,375);
    g.restore();
    if(build<.76)swarm(g,build,n,z);
    fitHand(g,build,z);
  }
  const k=film?Math.max(0,(build-.875)/.125):build;
  if(!k)return;
  const edge=535*(1-k*k*(3-2*k))-85;
  g.save();
  g.beginPath();g.moveTo(0,edge+60);g.lineTo(600,edge-60);g.lineTo(600,520);g.lineTo(0,520);
  g.closePath();g.clip();
  drawHand(g,p,t,0,0);
  g.restore();
  g.beginPath();g.moveTo(0,edge+60);g.lineTo(600,edge-60);
  g.lineWidth=2;g.strokeStyle='#fff6d7';g.stroke();
}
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
  let build=1,film=false;
  el.addEventListener('develop-print',e=>{
    if(!i){
      if(e.detail===0)preloadRig();
      // Stick with one rendering path throughout each pass.
      if(build===0&&e.detail>0)film=sheets.length===4&&sheets.every(img=>img.complete&&img.naturalWidth===2432);
    }
    if(e.detail!==build){build=e.detail;dirty=true;wake()}
  });
  function render(p){
    g.setTransform(canvas.width/600,0,0,canvas.height/375,0,0);
    g.save();
    if(build>=1||isStill())art(g,p,t,x,y);
    else if(i===0)assembleHand(g,p,t,build,film);
    else art(g,p,t,0,0,undefined,build);
    g.restore();
    if(i&&build<1&&!isStill())helpers(g,i,build);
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
