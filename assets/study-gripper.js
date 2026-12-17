// The two arm links solve the shoulder–wrist triangle. Both pads and the
// payload share the same projection and motion after the gripper closes.
(()=>{
'use strict';
window.studies=window.studies||{};
const tau=Math.PI*2,lerp=(a,b,u)=>a+(b-a)*u;
const step=(a,b,u)=>{const x=Math.max(0,Math.min(1,(u-a)/(b-a)));return x*x*(3-2*x)};
const ink='#102033',deep='#061421',rim='#74859a',pale='#ccf0fb',light='#fffcdf';
const red=['#ffb678','#ff6938','#ee4020','#a62514'],ivory=['#fffdf0','#ede9d9','#d4d0c2','#969ca7'];
const blue=['#8498b4','#455b75','#293852','#18243a'];
window.studies.handoff=(c,u,t=0,px=0,py=0)=>{
  c.save();
  c.lineCap='round';c.lineJoin='round';
  const run=step(0,.52,u),lower=step(.25,.54,u),grip=step(.53,.735,u),lift=step(.745,1,u);
  const H=278,armX=lerp(246,351,run),armY=H-138*(1-lower)-12*Math.sin(Math.PI*run)-82*lift;
  const ax=695,ay=433,dx=armX-ax,dy=armY-ay,d=Math.hypot(dx,dy);
  const a=(291**2-339**2+d*d)/(2*d),h=Math.sqrt(291**2-a*a);
  const bx=ax+(a*dx-h*dy)/d,by=ay+(a*dy+h*dx)/d;
  const skew=.138+px*.035,depth=26+px*4,dyB=-16+py*4;
  const style=(f,s,w=1)=>{if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}};
  const poly=(points,f,s,w)=>{c.beginPath();for(const p of points)c.lineTo(...p);if(f)c.closePath();style(f,s,w)};
  const box=(x,y,w,h,r,f,s,l)=>{c.beginPath();c.roundRect(x,y,w,h,r);style(f,s,l)};
  const oval=(x,y,r,b,f,s,w,from=0,to=tau)=>{c.beginPath();c.ellipse(x,y,r,b,0,from,to);style(f,s,w)};
  const disc=(x,y,r,f,s,w)=>oval(x,y,r,r,f,s,w);
  const curve=(p,s,w)=>{c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=6)c.bezierCurveTo(...p.slice(i,i+6));style(null,s,w)};
  function fill(x,y,X,Y,colors){
    const g=c.createLinearGradient(x,y,X,Y);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
  }
  function aura(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');disc(x,y,r,g);
  }
  function screw(x,y,r=3){
    disc(x,y,r,ink,'#d9dcd6',1);disc(x,y,r*.54,'#516076');
    poly([[x-r*.43,y+r*.36],[x+r*.43,y-r*.36]],null,deep,r*.35);
  }
  function band(x,y,w,h,mat){
    const r=h*.5;
    box(x,y,w,h,r,fill(x,y,x,y+h,mat),ink,2);
    box(x+3,y+3,w-6,h-6,r-3,null,'#ffffff48',1);
  }
  // Powder-coated castings around a recessed bearing, seen slightly off-axis.
  function bearing(x,y,r,angle,accent){
    c.save();c.translate(x,y);c.transform(1,0,0,.969,0,0);
    const disk=(k,f,s,w)=>disc(0,0,r*k,f,s,w);
    const shade=(mat)=>fill(-r*.42,-r,r*.34,r,mat);
    disk(1.04,shade(blue),deep,3);disk(.97,shade(accent),ink,2);
    oval(0,0,.94*r,.94*r,null,'#fff6d4',1.55,3.26,5.76);
    disk(.81,shade(['#5b6271','#263449','#0e1a2c']),ink,2.4);
    disk(.755,shade(['#122233','#2c4252','#647085']),rim,1);
    disk(.61,shade(ivory),'#030e1b',2);
    disk(.485,shade(blue),'#e4e3d3',2);
    disk(.397,shade(['#071324','#293c50']),deep,1.5);
    c.rotate(angle);
    for(let i=0;i<12;i++){
      if(!(i%2))screw(r*.687,0,r*.043);
      else poly([[.676*r,0],[.736*r,0]],null,'#9babbc',1.2);
      c.rotate(tau/12);
    }
    disk(.306,shade(red),ink,1.5);
    disk(.175,deep,'#ffe8b6',1.1);
    disk(.097,'#83f0fe');aura(0,0,r*.27,'#55d8ff4a');
    oval(0,0,.875*r,.875*r,null,accent===red?'#ffedc9':'#fa4b25',r*.078,-1.2,.28);
    c.restore();
  }
  function link(x,y,X,Y,r,r2,mat,base){
    const len=Math.hypot(X-x,Y-y),rot=Math.atan2(Y-y,X-x);
    c.save();c.translate(x,y);c.rotate(rot);
    const ex=depth*Math.cos(rot)+dyB*Math.sin(rot),ey=-depth*Math.sin(rot)+dyB*Math.cos(rot);
    // Rear shell, inset gasket and front cover share a rigid local frame.
    for(const [z,col] of [[1,mat[3]],[.68,mat[2]],[.53,ink],[.35,mat[3]]]){
      c.save();c.translate(ex*z,ey*z);
      band(-r,-r,len+r+r2,2*r,[col,col]);c.restore();
    }
    const edge=r*.92;
    poly([[-7,-edge],[len,-r2*.88],[len,r2*.88],[-7,edge]],fill(0,-r,0,r,mat),ink,2.5);
    const x1=r*.63,x2=len-r2*.73;
    const panel=[[x1,-.57*r],[x1+19,-.78*r],[x2-23,-.68*r2],[x2,-.42*r2],[x2,.41*r2],[x2-20,.67*r2],[x1+18,.75*r],[x1,.53*r]];
    poly(panel,fill(0,-r,0,r,mat),'#2a304470',1.45);
    poly(panel.slice(0,4),null,'#fff9e99a',1.5);
    const offset=(x1+x2)*.5;
    const x3=offset-37;
    box(x3,-10,74,20,7,ink,'#e6d9c999',1);
    for(let i=0;i<8;i++){
      const at=x3+7+i*8.15;
      poly([[at,-5],[at+4,5]],null,i<3?'#90daea':'#576677',3);
    }
    for(const z of [-1,1]){
      screw(x1+21,r*.55*z);screw(x2-20,r2*.48*z);
    }
    poly([[x1+34,r*.57],[x2-30,r2*.48]],null,mat===red?'#fdba91':'#eb512d',3);
    if(!base){
      const iy=-r*.51;
      for(let i=0;i<6;i++)poly([[offset-26+i*5.2,iy],[offset-23+i*5.2,iy+6]],null,'#3c4a5e',1.8);
      box(x2-61,-8,22,15,4,'#ef502b',ink,1);
    }
    c.restore();
  }
  function pedestal(){
    c.save();c.translate(ax+11,ay+95);
    const shell=(y,r,b,height,mat)=>{
      const g=fill(-r,0,r,0,mat);
      oval(0,y,r,b,g,deep,2);
      box(-r,y-height,2*r,height,0,g);oval(0,y-height,r,b,mat[0],ink,2);
      oval(0,y,r,b,null,'#fffbda8a',1,0,Math.PI);
    };
    shell(4,124,34,21,blue);shell(-14,119,31,9,red);shell(-24,117,31,21,ivory);
    for(let i=0;i<9;i++){
      const k=(i+.4)*Math.PI/9;
      oval(107*Math.cos(k),-45+26*Math.sin(k),4,2.1,ink);
    }
    shell(-42,94,22,13,blue);shell(-56,90,21,35,red);
    c.restore();
  }
  c.translate(480+px*5,330+py*5);c.scale(1.025,1.025);c.translate(-480,-330);
  // Projection plane marks settle below the block. The origin stays visible
  // during the lift so that contact and displacement read independently.
  const amber='#ffae44',cx=351,cy=H+196;
  aura(cx,cy,219,'#ff794521');
  for(let j=6;j>0;j--)oval(351,544,66+j*8+lift*17,15+j*3+lift*8,'#04101d15');
  if(lift>.01){
    c.save();c.globalAlpha=.6*lift;c.setLineDash([1,6]);
    for(const x of [279,380,430]){
      const y0=540+(x===380?10:-8);
      poly([[x,y0-82*lift],[x,y0]],null,'#ffb96b',1.2);
    }
    c.restore();
  }
  for(const [x,y,rx,ry] of [[709,545,168,44],[cx,548,147,40]]){
    oval(x,y,rx,ry,'#06122050','#aac7dc43',1.2);
    c.setLineDash([3,8]);oval(x,y,rx+22,ry+7,null,'#d6eaff67',1.4);c.setLineDash([]);
    oval(x,y,rx+12,ry+3,null,'#ff92669b',2,1.65,3.07);
  }
  for(let j=0;j<3;j++){
    const at=25+j*19;
    curve([95,483+at,241,639+at*.25,688,654-at,857,503-at],j===0?'#a6d6f140':'#a6d6f11a',1);
  }
  const trail=[101,291,122,117,208,123,345,175];
  c.setLineDash([3,8]);c.lineDashOffset=-t*12;
  curve(trail,'#a9e7ffab',1.6);c.setLineDash([]);
  for(let j=0;j<7;j++){
    const k=j/6,s=1-k;
    const x=trail[0]*s**3+3*trail[2]*s*s*k+3*trail[4]*k*k*s+trail[6]*k**3;
    const y=trail[1]*s**3+3*trail[3]*s*s*k+3*trail[5]*k*k*s+trail[7]*k**3;
    disc(x,y,j===0?4:2.8,pale);if(j===0)disc(x,y,9,null,pale,1.1);
  }
  // Cable pair loops behind each active joint.
  const cable=(path,width,col)=>{
    curve(path,deep,width+4);curve(path,col,width);
    c.save();c.translate(-1,-1.8);curve(path,'#ffffff63',width*.17);c.restore();
  };
  cable([ax+68,ay+32,ax+193,ay-44,bx+128,by-9,bx+47,by],13,'#334559');
  cable([ax+54,ay+24,ax+172,ay-67,bx+112,by,bx+48,by-16],6,'#f35425');
  pedestal();
  link(ax,ay,bx,by,68,58,red,true);
  bearing(ax,ay,73,Math.atan2(by-ay,bx-ax),ivory);
  const topWire=[bx,by-31,bx-84,by-82,armX+73,armY-62,armX+7,armY-23];
  cable(topWire,12,'#384961');
  c.save();c.translate(0,-14);cable(topWire,6,'#ff6131');c.restore();
  // A rubber sleeve, segmented at fixed fractions of the Bezier.
  for(let j=1;j<12;j++){
    const k=j/13,s=1-k;
    const bez=(p,a,b,q)=>s**3*p+3*s*s*k*a+3*s*k*k*b+k**3*q;
    const [x0,y0,x1,y1,x2,y2,x3,y3]=topWire;
    const dir=(a,b,c,d)=>s*s*(b-a)+2*k*s*(c-b)+k*k*(d-c);
    c.save();c.translate(bez(x0,x1,x2,x3),bez(y0,y1,y2,y3));
    c.rotate(Math.atan2(dir(y0,y1,y2,y3),dir(x0,x1,x2,x3)));
    box(-3,-8,6,16,2,fill(0,8,0,-8,blue),deep,1);
    c.restore();
  }
  link(bx,by,armX,armY,47,42,ivory,false);
  bearing(bx,by,67,Math.atan2(armY-by,armX-bx),red);
  const opening=56+46*(1-grip);
  function head(fn){
    c.save();c.translate(armX,armY);c.transform(1,skew,0,1,0,0);fn();c.restore();
  }
  head(()=>{
    box(-47,20,101,54,13,fill(-47,0,55,0,blue),deep,2);
    for(let j=0;j<4;j++)box(-47,37+j*8,101,4,2,'#677385',deep,1);
    box(-72,55,144,31,8,fill(-72,0,72,0,red),deep,2);
    box(-85,70,170,43,10,fill(0,70,0,113,ivory),deep,2);
    box(-72,79,144,24,6,fill(0,79,0,103,blue),ink,2);
    box(-51,84,102,6,2,'#8494a3');
    box(-46,92,92,3,1,'#f96831');
    for(const i of [-1,1])screw(i*77,90,3.6);
  });
  bearing(armX,armY,49,Math.atan2(by-armY,bx-armX),ivory);
  function finger(side){
    const outer=side*(opening+16)-20;
    const rail=side*53-20;
    const p=[[rail-12,88],[rail+12,88],[outer+14,132],[outer+14,231],[outer-14,231],[outer-14,132]];
    const back=p.map(([x,y])=>[x+40,y-21]);
    poly(back,fill(0,87,0,230,blue),ink,2);
    for(const i of [0,1,2,3]){
      const next=(i+1)%p.length;
      poly([p[i],p[next],back[next],back[i]],i===0?ivory[1]:i===1?red[2]:blue[1],ink,1.6);
    }
    poly(p,fill(0,94,0,200,ivory),deep,2);
    box(outer-10,153,20,65,5,fill(outer-10,0,outer+10,0,blue),deep,1.7);
    if(side===1){
      const plate=[[outer+19,141],[outer+48,126],[outer+48,205],[outer+19,221]];
      poly(plate,fill(outer,145,outer+5,220,blue),deep,1.25);
      for(let j=0;j<6;j++){
        const yy=155+8*j;poly([[outer+25,yy],[outer+42,yy-9]],null,'#142435',3.5);
      }
      screw(outer+34,201,4);screw(outer+34,139,4);
    }
    for(let j=0;j<8;j++)box(outer-7,160+j*7,14,2,1,'#8497a1');
    const contact=side*opening-20;
    poly([[contact,154],[contact+40,133],[contact+40,214],[contact,235]],'#344158',deep,1.6);
    box(Math.min(contact,outer)-2,152,20,83,4,fill(0,152,0,235,blue),deep,1.3);
    for(let j=0;j<8;j++)box(Math.min(contact,outer)+1,160+j*8,14,2,1,'#8795a3');
    disc(rail,95,15,fill(0,80,0,110,red),ink,2);
    screw(rail,95,7);screw(outer,135,6);
    poly([[rail,111],[outer,128]],null,'#d0471c',3);
  }
  head(()=>finger(-1));
  // A closed cube and the two gripping planes share x = ±56.
  const blockY=cy-82*lift;
  c.save();c.translate(cx,blockY);c.transform(1,skew,0,1,0,0);
  aura(0,0,144,'#ff811954');
  const point=(s,z,y)=>[s*56+z*25,y*56-z*13.125];
  const A=point(-1,-1,-1),B=point(1,-1,-1),C=point(1,1,-1),D=point(-1,1,-1);
  const E=point(-1,-1,1),F=point(1,-1,1),G=point(1,1,1);
  poly([A,B,C,D],fill(-12,-37,-15,-74,['#ffdc69','#fff5b6']),light,2);
  poly([B,C,G,F],fill(20,-55,80,48,['#ffa11e','#d54214']),amber,2.6);
  poly([A,B,F,E],fill(-71,-69,6,75,['#ffe065','#ffb527','#ff7c0a','#fb5005']),light,2);
  box(A[0]+6,A[1]+6,100,100,4,null,'#ffec9e9a',1.4);
  for(const [x,y] of [A,B,C,D,E,F,G])disc(x,y,2.7,light);
  aura(-40,-22,68,'#fff59f83');
  c.restore();
  head(()=>finger(1));
  c.restore();
};
})();
