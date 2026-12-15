(()=>{ 'use strict';
// The interactive prints also draw their own construction stages.
function sky(g,stops){
  const gradient=g.createLinearGradient(40,6,190,380);
  stops.forEach((stop,n)=>gradient.addColorStop(n/(stops.length-1),stop));
  g.fillStyle=gradient;g.fillRect(0,0,600,375);
}
function handPaper(g,u,t,px,py){
  const B='#16202d',W='#f7ead3',R='#ca825e',Y='#f6d49a',U='#73788a';
  const {cos,sin,PI}=Math;
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*PI);g.fill()};
  const shape=(s,c)=>{g.fillStyle=c;g.fill(new Path2D(s))};
  const star=(x,y,r,c)=>{g.save();g.translate(x,y);g.scale(r,r);shape('M0 -1 Q.08 -.06 .75 0 Q.08 .05 0 1 Q-.08 .06 -.75 0 Q-.08 -.05 0 -1',c);g.restore()};
  g.save();g.lineJoin='round';g.lineCap='butt';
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
  g.restore();
}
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
  const stage=(lo,hi)=>ease(build,lo,hi);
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
  // The duplicate starts exactly on the source. Its ear is the handle.
  const flip=composing?stage(.36,.585):1;
  let grabX,grabY;
  for(const sign of [1,-1]){
    const fg=sign===1?dark:cream,bg=sign===1?cream:dark,shade=sign===1?lilac:cobalt;
    if(composing&&build<.21)continue;
    g.save();g.translate(dx*.3,0);
    if(composing&&sign===1&&build<.37){
      const y=414*stage(.21,.37);
      g.beginPath();g.rect(-370,-185,366,y);g.clip();
    }
    let ox=4*sin(t*.79+sign)+sign*px*2,oy=sign*py*3;
    if(composing&&sign===-1){
      const mx=cos(flip*PI)-.047*sin(PI*stage(.55,.62)),my=1+.047*sin(flip*PI);
      ox=ox*flip+(4*sin(t*.79+1)+px*2)*(1-flip);
      oy=oy*flip+py*3*(1-flip);
      grabX=dx*.3+mx*(ox-172);grabY=my*(oy-20);
      if(!flip){g.restore();continue}
      g.globalAlpha=stage(.36,.43);
      g.scale(mx,my);
    }else g.scale(sign,1);
    g.translate(ox,oy);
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
  if(composing){
    const hold=stage(.312,.36)-stage(.615,.645);
    const alpha=stage(.288,.318)*(1-stage(.649,.691));
    if(alpha){
      g.save();g.globalAlpha=alpha;
      dot(grabX,grabY,7,cream);dot(grabX,grabY,4,red);
      arrow(g,grabX,grabY,2,1,1-.11*hold,stage(.312,.39),-.14);
      g.restore();
    }
    if(build<.565)return;
  }
  const write=composing?stage(.655,.83):1;
  const back=composing?stage(.891,.989):1;
  const phasePos=composing?write*(1-back)+u*back:u;
  // The lead cable ends at the pen, even between sampled vertices.
  const wave=(s,i)=>-20+i*2+sin(PI*s)*(24+i*2.8)*sin(s*10.3+t*1.1+i*.42-u*4);
  const penX=-172+344*write+dx*.3,penY=wave(write,0);
  for(let i=-4;i<=4;i++){
    const lag=Math.abs(i)*.01,end=composing?stage(.655+lag,.83+lag):1;
    if(!end)continue;
    g.beginPath();
    for(let k=0;k<100*end;k++)g.lineTo(-172+344*k/100+dx*.3,wave(k/100,i));
    g.lineTo(-172+344*end+dx*.3,wave(end,i));
    g.lineWidth=i===0?4:1.65;g.strokeStyle=i===0?red:i%2?cobalt:'#d5905f';g.stroke()
  }
  for(const sign of [-1,1]){
    const touch=sign===1?.79:.565;
    const pulse=composing?stage(touch,touch+.07)+.36*sin(PI*stage(touch+.025,touch+.13)):1;
    dot(sign*172+dx*.3,-20,12*pulse,red);dot(sign*172+dx*.3,-20,5*pulse,cream);
  }
  g.save();
  if(composing){
    // Release at the receiver, then let the star return to the live value.
    const offset=((1-2*phasePos)*2+px*7)*back;
    g.translate(-172+344*phasePos+dx*.3+offset,wave(phasePos,0));
    const size=stage(.803,.894)+.23*sin(PI*stage(.855,.937))+.12*sin(PI*stage(.94,1));
    g.rotate(-PI*(1-back)*.5);g.scale(size,size);
  }else g.translate((u-.5)*340+px*7+dx*.3,-20+sin(PI*u)*24*sin(6.3*u+t*1.1));
  g.rotate(.2*sin(t)+u*1.3);
  const sparkle=drawTwin.star||(drawTwin.star=new Path2D('M0 -32Q1 -3 28 0Q1 3 0 32Q-2 3 -28 0Q-2 -3 0 -32Z'));
  g.strokeStyle=red;g.lineWidth=5;g.stroke(sparkle);g.fillStyle=cream;g.fill(sparkle);
  g.restore();
  if(composing&&build<.915){
    const hold=stage(.608,.655)-stage(.83,.86);
    const alpha=stage(.565,.608)*(1-stage(.872,.915));
    dot(penX,penY,7*hold,cream);dot(penX,penY,4*hold,red);
    arrow(g,penX,penY,0,alpha,.99-.1*hold,stage(.608,.685),-.16);
  }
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
  const stage=(lo,hi)=>ease(build,lo,hi);
  // The feathered in-between follows the actual editable cubic, then
  // settles on the frame chosen with the range control.
  const cubic=(a,b,c,d,s)=>a*(1-s)**3+3*b*s*(1-s)**2+3*c*s*s*(1-s)+d*s**3;
  const ink=stage(.068,.261);
  const b1=46+141*(1-stage(.304,.466)),b2=295-136*(1-stage(.396,.565));
  const X=s=>cubic(45,202,365,543,s),Y=s=>cubic(252,b1,b2,116,s);
  if(composing&&build<.88){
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
      g.lineWidth=3.8;g.strokeStyle="#18203585";g.stroke();
      g.lineWidth=1.5;g.strokeStyle=cream;g.stroke();
      disc(mx,my,5,navy);disc(mx,my,3.3,cream);
      g.fillStyle=navy;g.fillRect(x-6,y-6,12,12);
      g.fillStyle=cream;g.fillRect(x-3.7,y-3.7,7.4,7.4);
    };
    handle(0,202,b1,stage(.152,.236));handle(1,365,b2,stage(.263,.327));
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
      const start=v<0?.321:v>1?.429:.54;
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
  if(composing&&build<.65){
    // Each cursor is pinned to the same point used by the cubic above.
    // No motion on approach or release, only the actual editing stroke.
    const drag=(x,y,id,start,end,tilt)=>{
      const alpha=stage(start-.067,start-.037)*(1-stage(end+.04,end+.085));
      const held=stage(start-.034,start)-stage(end,end+.026);
      arrow(g,x,y,id,alpha,.98-.1*held,stage(start-.034,start+.039),tilt);
    };
    drag(X(ink),Y(ink),0,.068,.261,.14);
    drag(202,b1,4,.304,.466,-.2);
    drag(365,b2,2,.396,.565,.17);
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
// Exploded mechanical drawing. The wrist, palm and two modules per
// finger use one orthographic camera, at rest and throughout the grip.
const plates=['assets/assembly-0.webp?v=orbit-21','assets/assembly-1.webp?v=orbit-21','assets/assembly-2.webp?v=orbit-21','assets/assembly-3.webp?v=orbit-21'];
const sheets=[];
function preloadRig(){
  if(sheets.length||root.classList.contains('ascending')||isStill()||matchMedia('(forced-colors:active)').matches)return;
  for(const src of plates){
    const sheet=new Image();
    sheets.push(sheet);sheet.decoding='async';sheet.src=src;
    sheet.decode?.().catch(()=>{});
  }
}
const loaded=()=>sheets.length===4&&sheets.every(s=>s.complete&&s.naturalWidth===2400&&s.naturalHeight===2500);
if(window.IntersectionObserver){
  const near=new IntersectionObserver(entries=>{
    if(entries.some(e=>e.isIntersecting)){
      preloadRig();
      if(sheets.length)near.disconnect();
    }
  },{rootMargin:'850px 0px'});
  const book=document.getElementById('more-work');
  if(book)near.observe(book);
}
// Each handle is a point ON the part, not a point on the skeleton behind
// it. The tool, component and pressed ring all use that same pivot.
const sockets=[[299.67, 335.32], [307.76, 239.31], [272, 148], [308, 142], [343, 151], [373, 171], [245, 253], [265, 94], [312, 81], [360, 95], [397, 126], [210, 230]];
const links=[[[275.92, 175.26], [267.83, 117.07], [264.27, 84.26], [261.75, 56.23]], [[305.98, 172.24], [310.21, 106.6], [313.47, 69.38], [316.8, 36.83]], [[334.88, 179], [352.13, 118.49], [362.88, 84.61], [372.79, 55.45]], [[362.25, 192.69], [386.6, 144.79], [401.5, 118.17], [415.36, 94.83]], [[267.2, 269.14], [230.63, 242.72], [201.62, 224.18], [181.21, 212.46]]];
const bench=[
  // part, pick time, seat time, start x/y, angle, cursor, bow
  [0,  260, 890, 461,335.32,0,2,0],
  [1,  510,1720, 108,232,-12,1, 17],
  [2, 1460,2190, 160,103,-32,0,  8],
  [5, 1550,2330, 475,166, 28,3,-16],
  [3, 1850,2540, 278, 62,-16,4, 17],
  [4, 1980,2720, 405, 60,-20,5, 20],
  [6, 2110,2930, 191,322,-20,2, 21],
  [7, 2540,3400,  52, 80,-42,0, 20],
  [10,2660,3550, 548,119, 40,3,-15],
  [8, 3120,3920, 332, 31, 80,4,  0],
  [9, 3240,4080, 510, 47, 46,5, 22],
  [11,3510,4430,  74,335, 14,2,  9]
];
function dragPose(job,ms){
  const [part,down,seat,x0,y0,angle,id,bow]=job,[x1,y1]=sockets[part];
  let u=ease(ms,down,seat),a=0;
  if(part===1){
    // Set the chassis down a little high, let go, then push it home.
    u=.89*ease(ms,down,1190)+.11*ease(ms,1450,seat);
    a=ease(ms,down,1190)-ease(ms,1450,seat);
  }
  const x=x1+(x0-x1)*(1-u),y=y1+(y0-y1)*(1-u)-bow*Math.sin(u*Math.PI)-8*a;
  return {part,id,x,y,rotation:angle*(1-u)*Math.PI/180,down,seat,u};
}
function partImage(g,page,frame){
  g.drawImage(sheets[page],frame%5*480,Math.floor(frame/5)*500,480,500,120,0,360,375);
}
function handPose(g,v,film){
  const p=Math.min(1,Math.max(0,v));
  if(!film){inkHand(g,p);return}
  const frame=Math.round(p*74);
  partImage(g,1+Math.floor(frame/25),frame%25);
}
function placed(g,n,film){
  if(!n)return;
  if(n===12){handPose(g,0,film);return}
  // Depth-tested snapshots preserve the occlusion of the joints already
  // seated. The last placement is literally frame zero of the live pose.
  if(film)partImage(g,0,n===1?0:10+n);
  else for(let j=0;j<n;j++)inkHand(g,0,bench[j][0]);
}
function inTool(g,q,film){
  const [cx,cy]=sockets[q.part];
  g.save();g.translate(q.x,q.y);g.rotate(q.rotation);g.translate(-cx,-cy);
  if(film)partImage(g,0,q.part);
  else inkHand(g,0,q.part);
  g.restore();
}
function assembly(g,progress,film){
  const ms=progress*4880;
  const jobs=bench.map(b=>dragPose(b,ms));
  let n=0;
  while(n<jobs.length&&ms>=jobs[n].seat)n++;
  if(n===12&&ms>4780){handPose(g,0,film);return}
  // Only show the unoccupied sockets. The marks are in the very same
  // projection as the finished hand, including the path of the thumb.
  g.save();g.lineCap='round';g.lineJoin='round';g.globalAlpha=.55*(1-ease(ms,3910,4410));
  g.strokeStyle='#442c2c';g.lineWidth=1.7;
  g.setLineDash([5,6]);
  for(const points of links){
    g.beginPath();g.moveTo(304,310);
    for(const [x,y] of points)g.lineTo(x,y);
    g.stroke();
  }
  g.setLineDash([]);
  for(const {part} of jobs.slice(n)){
    const [x,y]=sockets[part];
    g.beginPath();g.arc(x,y,6,0,2*Math.PI);g.stroke();
    g.beginPath();g.moveTo(x-9,y);g.lineTo(x+9,y);g.moveTo(x,y-9);g.lineTo(x,y+9);g.stroke();
  }
  g.restore();
  placed(g,n,film);
  // Idle pieces wait on the bench. Held pieces pass in front of them.
  for(const held of [false,true])for(let j=n;j<jobs.length;j++){
    const q=jobs[j];
    if((ms>=q.down)!==held)continue;
    inTool(g,q,film);
  }
  for(const q of jobs){
    const {part,id,x,y,down,seat}=q;
    const alpha=ease(ms,down-234,down-86)*(1-ease(ms,seat+113,seat+304));
    if(alpha<=0)continue;
    const again=part===1&&ms>1310;
    const start=again?1450:down,stop=part===1&&!again?1190:seat;
    const held=ease(ms,start-65,start)-ease(ms,stop,stop+83);
    const release=ease(ms,stop,stop+254);
    const tilt=[2.72,.25,1.68,-2.38,-2.14,-.74,1.68,2.7,.12,-1.8,-.35,1.4][part];
    g.save();g.globalAlpha=alpha;
    if(ms>=stop&&release<1){
      g.beginPath();g.arc(x,y,8+21*release,0,2*Math.PI);
      g.lineWidth=3*(1-release);g.strokeStyle='#fff5cd';g.stroke();
    }
    g.restore();
    arrow(g,x,y,id,alpha,1.18-.16*held,ease(ms,start-45,start+155),tilt);
  }
}
function drawHand(g,p,t,px,py,build=1,film=false){
  const v=build<1?0:Math.min(1,Math.max(0,p));
  handPaper(g,v,t,px,py);
  if(build<1)assembly(g,build,film);
  else handPose(g,v,film);
}
// With no image sheets, use the same projected joints in a line drawing.
// A pass stays in either ink or shaded mode, including its interactive end.
const samples=[
  [[275.9,175.3],[267.8,117.1],[264.3,84.3],[261.8,56.2],[306.0,172.2],[310.2,106.6],[313.5,69.4],[316.8,36.8],[334.9,179],[352.1,118.5],[362.9,84.6],[372.8,55.5],[362.2,192.7],[386.6,144.8],[401.5,118.2],[415.4,94.8],[267.2,269.1],[230.6,242.7],[201.6,224.2],[181.2,212.5],[304.0,310.5]],
  [[276.3,172.8],[267.9,111.8],[262.9,75.6],[258.4,43.5],[306.6,170.0],[309.9,101.8],[311.4,61.8],[312.5,26.0],[335.6,177.0],[351.2,114.4],[360.0,78.0],[367.6,45.9],[363.1,191.1],[385.4,141.3],[398.4,112.5],[410.3,86.4],[266.1,268.0],[231.1,239.0],[202.8,218.8],[182.6,206.1],[303.3,310.1]],
  [[276.7,169.0],[267.8,105.5],[260.9,68.4],[254.0,36.2],[307.3,166.3],[308.9,96.3],[307.4,56.3],[304.9,21.8],[336.6,173.7],[349.3,109.6],[354.1,73.5],[357.1,42.6],[364.1,188.2],[383.0,137.1],[392.1,108.1],[399.3,82.4],[264.9,265.7],[231.7,231.9],[203.3,206.9],[182.1,190.1],[302.6,308.7]],
  [[277.3,162.5],[267.2,98.3],[257.6,65.6],[247.9,41.3],[308.3,160.1],[306.7,90.1],[300.4,56.1],[292.5,32.0],[337.7,167.9],[345.4,104.2],[343.8,73.8],[339.2,52.5],[365.3,183.0],[378.6,132.0],[380.8,107.1],[379.6,88.4],[263.3,261.2],[234.1,219.2],[207.7,183.8],[186.9,157.4],[301.6,305.3]],
  [[277.9,154.7],[265.9,92.2],[253.8,69.5],[242.1,59.7],[309.2,152.5],[303.5,85.3],[292.5,62.6],[280.1,55.2],[338.8,160.8],[340.7,99.8],[332.3,80.0],[320.9,74.2],[366.4,176.5],[373.3,127.4],[368.1,110.7],[358.9,104.2],[261.8,255.3],[240,205.7],[221.3,161.2],[206.7,126.3],[300.6,300.5]],
  [[278.6,145.2],[263.9,87],[249.5,78.4],[237.4,86.7],[310.1,143.3],[299.5,81.3],[284.0,74.2],[269.5,86.5],[339.8,152.0],[334.9,96.2],[320.4,90.7],[305.1,102.9],[367.5,168.2],[367.1,123.2],[355.1,117.9],[340.5,126.3],[260.4,247.6],[249.9,193.2],[245.1,145.4],[242.7,108.7],[299.6,294.0]],
  [[279.3,134.2],[261.3,82.6],[245.6,89.9],[235.3,114.4],[311.0,132.6],[294.8,78.3],[276.7,88],[263.5,116.9],[340.8,141.8],[328.7,93.2],[310.4,103.2],[295.8,130.4],[368.4,158.5],[360.6,119.3],[344.1,126.7],[328.8,148.2],[258.9,238.5],[262.1,183.9],[273.6,142.2],[285.2,113.0],[298.7,286.0]],
  [[280.1,121.1],[257.8,78.6],[242.5,101.6],[236.8,136.8],[312.0,119.7],[289.4,75.7],[271.1,101.8],[263.6,140.7],[341.8,129.3],[322.0,90.5],[303.1,115.5],[294.3,151.2],[369.3,146.7],[353.8,115.3],[336.0,135.2],[325.1,165.2],[257.5,227.2],[275.4,177.9],[301.4,150.9],[323.9,137.7],[297.6,275.9]],
  [[280.8,109.6],[254.8,75.4],[241.2,108.5],[240.9,145.5],[312.7,108.4],[285,73.7],[268.8,110.1],[268.0,149.5],[342.5,118.4],[316.9,88.3],[300.1,122.5],[298.6,157.9],[369.9,136.2],[348.8,112],[332.7,139.9],[328.2,170.9],[256.3,217.2],[284.3,174.4],[317.5,161.0],[343.8,161.0],[296.9,266.8]],
  [[281.3,99.4],[252.2,72.5],[241.0,111.4],[245.8,145.4],[313.3,98.3],[281.5,71.7],[268.4,114.0],[273.9,149.2],[343.1,108.6],[313.1,86.1],[299.6,125.5],[304.7,156.3],[370.4,126.7],[345.2,108.9],[331.9,141.4],[333.6,169.7],[255.4,208.1],[289.7,170.1],[326.3,164.4],[353.9,171.3],[296.2,258.4]]
];
function inkHand(g,p,part=-1){
  const t=p*(samples.length-1),j=Math.min(samples.length-2,Math.floor(t)),q=t-j;
  const points=samples[j].map(([x,y],k)=>{
    const [X,Y]=samples[j+1][k];return [x+(X-x)*q,y+(Y-y)*q];
  });
  const navy='#132236',ivory='#faedcf',bronze='#ca795a',gray='#7c8191';
  const rod=(a,b,w,c)=>{g.beginPath();g.moveTo(...a);g.lineTo(...b);g.strokeStyle=c;g.lineWidth=w;g.stroke()};
  const dot=([x,y],r,c)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill()};
  const rivet=(a,r)=>{dot(a,r,navy);dot(a,r*.72,ivory);dot(a,r*.47,navy);dot(a,r*.2,bronze)};
  const arm=points[20];
  g.save();g.lineCap='round';g.lineJoin='round';
  if(part===-1||part===0){
    const other=[arm[0]-16,arm[1]+133];
    rod(arm,other,80,navy);rod(arm,other,62,ivory);rod(arm,other,43,gray);
    for(let h=0;h<3;h++)rod([arm[0]-37,arm[1]+24+h*12],[arm[0]+30,arm[1]+31+h*12],8,navy);
  }
  if(part===-1||part===1){
    const hull=[arm,points[16],points[0],points[4],points[8],points[12],[arm[0]+36,arm[1]-28]];
    g.beginPath();for(const v of hull)g.lineTo(...v);
    g.closePath();g.fillStyle=ivory;g.fill();g.strokeStyle=navy;g.lineWidth=13;g.stroke();
    for(let i=0;i<4;i++){
      const a=points[i*4],b=[(a[0]+arm[0])*.5,a[1]+49];
      rod(a,b,24,navy);rod(a,b,16,gray);rod(a,b,10,navy);
    }
    rivet([arm[0]+4,arm[1]-59],24);rivet(arm,14);
  }
  for(let i=0;i<5;i++)for(let h=0;h<3;h++){
    if(part!==-1&&part!==(h?7:2)+i)continue;
    const a=points[i*4+h],b=points[i*4+h+1],r=(i===4?17:13)-h;
    rod(a,b,r*2,navy);rod(a,b,r*1.53,ivory);rod(a,b,r*.85,navy);
    rivet(a,r*.86);if(h===2){rivet(b,r);dot(b,r*.37,bronze)}
  }
  g.restore();
}
const scenes=Array.from(document.querySelectorAll('#more-work .ed-scene'),(el,i)=>{
  const art=prints[i],canvas=el.querySelector('canvas'),g=canvas.getContext('2d',{alpha:false}),slider=el.querySelector('input');
  const rail=document.createElement('i');rail.className='print-rail';rail.setAttribute('aria-hidden','true');el.append(rail);
  const value=()=>slider.valueAsNumber/100;
  let u=value(),x=0,y=0,px=0,py=0,t=0,frame=0,then=0,on=false,dirty=true,focus=false,over=false,demo=null,held=false,changed=false;
  const blocked=()=>root.classList.contains('ascending')||document.hidden||document.querySelector('dialog[open]');
  function wake(){
    if(on&&!frame&&!blocked())frame=requestAnimationFrame(draw);
  }
  const label=()=>{
    const n=slider.valueAsNumber;
    const unit=root.lang.startsWith('zh')?['抓握','信号位置','插帧进度']:['Grip','Signal position','Frame position'];
    slider.removeAttribute('title');slider.setAttribute('aria-valuetext',unit[i]+' '+n+'%');
  };
  let build=1,film=false,plate=null,mix=0,goal=0;
  function pixels(ctx,p,sec,ox,oy,grow,erase){
    if(!plate)plate=window.createPixelPrint(i,(c,v,time,a,b)=>{
      if(i===0)inkHand(c,v);
      else art(c,v,time,a,b,'subject');
    });
    plate(ctx,p,sec,ox,oy,grow,erase);
  }
  el.addEventListener('pixel-draft',e=>{
    const {ctx,p,time,grow,erase}=e.detail;
    pixels(ctx,p,time,0,0,grow,erase);
  });
  el.addEventListener('pixel-mode',e=>{
    goal=+e.detail;
    if(isStill()||!on)mix=goal;
    dirty=true;wake();
  });
  el.addEventListener('develop-print',e=>{
    if(!i){
      if(e.detail===0)preloadRig();
      // Stick with one rendering path throughout each pass.
      if(build===0&&e.detail>0)film=loaded();
    }
    if(e.detail!==build){build=e.detail;dirty=true;wake()}
  });
  function render(p){
    g.setTransform(canvas.width/600,0,0,canvas.height/375,0,0);
    if(mix<1){
      g.save();
      if(i===0)drawHand(g,p,t,x,y,isStill()?1:build,film);
      else if(build>=1||isStill())art(g,p,t,x,y);
      else art(g,p,t,0,0,undefined,build);
      g.restore();
      g.drawImage(grain,0,0,600,375);
    }
    if(mix>0)pixels(g,p,t,x,y,1,1-ease(mix,0,1));
    rail.style.setProperty('--needle',(p*100).toFixed(2)+'%');
  }
  function draw(now){
    frame=0;
    if(!on||blocked())return;
    const still=isStill(),dt=then?Math.min(.07,(now-then)*.001):1/60;
    const play=!still&&demo===null&&!focus&&!held;
    if(still)mix=goal;
    if(mix!==goal){
      mix+=Math.sign(goal-mix)*Math.min(Math.abs(goal-mix),dt*2.35);
      dirty=true;
    }
    const moving=mix!==goal||Math.abs(u-value())+Math.abs(px-x)+Math.abs(py-y)>.0004;
    if(!dirty&&!moving&&(!play||dt<.032)){if(play)wake();return}
    const k=still?1:1-Math.exp(-dt*21);
    then=now;dirty=false;x+=(px-x)*k;y+=(py-y)*k;u+=(value()-u)*k;
    if(play)t+=dt*(over?1.5:1);
    let p=demo??u;
    if(i&&play&&!changed&&!over){
      const wave=[.08,.18,.12][i]*Math.sin(t*[1,1.22,1.5][i]);
      p+=wave;
    }
    render(p);
    if(moving||play)wake();
  }
  el.addEventListener('sample-print',e=>{
    demo=e.detail;dirty=true;
    // During a trim, commit artwork and its slider on the same paint.
    if(on&&demo!==null&&!blocked()){render(demo);dirty=false}
    else wake();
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
