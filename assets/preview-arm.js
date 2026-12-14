/* Canvas fallback for the practice view. Project the same five chains and
   joint order as the full rig, including the thumb's opposition axis. */
window.drawPracticeArm=function(canvas,pose,gold=0){
  const c=canvas.getContext('2d'),W=canvas.width,H=canvas.height;
  if(!c)return;
  c.clearRect(0,0,W,H);
  if(!pose||!W||!H)return;
  const T=THREE,V=T.Vector3,Q=T.Quaternion,links=[],side=pose.side;
  const X=new V(1,0,0),Y=new V(0,1,0),Z=new V(0,0,1);
  const rotate=p=>{p.x*=side;return p.applyQuaternion(pose.rotation)};
  const project=p=>{
    const v=rotate(p.clone()),k=600/(600-v.z);
    return {x:v.x*k,y:-v.y*k,z:v.z};
  };
  const joint=(x,y,z=0)=>project(new V(x,y,z));
  const bases=[[-32,94],[-10.5,98],[11,95],[32,87],[-26,25,16]];
  const lengths=[[44,26,23],[48,28,25],[45,26,23],[38,22,20],[36,32,25]];
  pose.digits.forEach(({spread,twist,fold},i)=>{
    const origin=new V(...bases[i]),q=new Q().setFromAxisAngle(Z,spread);
    const radius=i===4?1.18:i===3?.87:1;
    fold.forEach((angle,j)=>{
      q.multiply(new Q().setFromAxisAngle(X,angle));
      if(!j&&twist)q.multiply(new Q().setFromAxisAngle(Y,twist));
      const a=project(origin);
      origin.add(new V(0,lengths[i][j],0).applyQuaternion(q));
      const b=project(origin),front=rotate(Z.clone().applyQuaternion(q)).z;
      links.push({a,b,front,r:[8.55,7.35,6.65][j]*radius,tip:j===2,z:(a.z+b.z)*.5});
    });
  });
  const face=rotate(Z.clone()),u=rotate(X.clone()),v=rotate(Y.clone());
  const width=canvas.clientWidth||W,height=canvas.clientHeight||H;
  const scale=Math.min(width/251,height/275)*pose.scale;
  const points=links.flatMap(l=>[l.a,l.b]);
  const shift=(axis,n,preferred)=>{
    const values=points.map(p=>p[axis]);
    return Math.max(14-Math.min(...values),Math.min(n/scale-14-Math.max(...values),preferred));
  };
  const ox=shift('x',width,width/scale*.5+pose.x*30);
  const oy=shift('y',height,height/scale*.5+91-36*pose.grip-pose.y*20);
  c.save();c.scale(W/width*scale,H/height*scale);c.translate(ox,oy);

  const ink='#0b101c', accent=gold>=2?'#ffca58':'#ff8950';
  function finish(r,colors){
    const grad=c.createLinearGradient(-r,0,r,0);
    colors.forEach((color,i)=>grad.addColorStop(i/(colors.length-1),color));
    return grad;
  }
  const shell=r=>finish(r,gold>=3?['#986349','#f7c581','#fff0c6','#f7d5a7','#b48059']:
    ['#5f708c','#c5d5ef','#f4f3f0','#bac5db','#7187ac']);
  const rubber=r=>finish(r,['#2e394d','#1a2235','#101420','#232d40']);
  function plate(x,y,w,h,r,color){
    c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill();
  }
  function pin(x,y,r){
    for(const [k,color] of [[1,ink],[.72,'#9eacc7'],[.4,'#2c3445']]){
      c.fillStyle=color;c.beginPath();c.arc(x,y,r*k,0,Math.PI*2);c.fill();
    }
  }
  // Wrist cables and stepped collar with a single indicator band.
  c.save();c.rotate(Math.atan2(v.x,v.y)*.42);
  plate(-24,-13,48,430,8,rubber(24));
  for(let x=-20;x<25;x+=5)plate(x,0,2,400,1,x%10?'#70819c':'#344359');
  for(const [y,w,h,color] of [[-5,52,19,ink],[4,54,6,shell(27)],[12,56,2,accent],
     [16,60,10,shell(30)],[30,57,5,'#4a5570'],[72,64,13,shell(32)],[87,66,3,accent],[92,70,310,shell(35)]]){
    plate(-w/2,y,w,h,1.5,color);
  }
  plate(-23,-14,46,16,5,'#414e66');
  for(const x of [-16,16])pin(x,-5,3.6);
  c.restore();
  function palm(){
    c.save();
    const angle=Math.atan2(v.x,v.y);
    c.rotate(angle);
    const flat=Math.max(.31,Math.hypot(v.x,v.y));
    c.transform(side*Math.min(1,Math.abs(face.z)/flat+.24)*Math.sign(face.z||1),
       (-u.x*v.x-u.y*v.y)/flat,0,-flat,0,0);
    plate(-34,0,68,85,17,shell(34));
    plate(-39,35,78,51,12,shell(39));
    plate(-26,10,52,49,8,rubber(26));
    for(const x of [-29,29]){
      plate(x-1.65,20,3.3,24,1.5,'#59657d');
      pin(x,16,1.45);
    }
    for(let i=0;i<3;i++)plate(-22+i*15,21,13,31,4,face.z>0?'#323d51':'#b6c5dc');
    for(let i=0;i<4;i++){
      const [x,y]=bases[i];
      c.save();c.translate(x,y-21);c.rotate(-x*.0038);
      plate(-10,-23,20,43,5,shell(10));plate(-7.7,-20,15.4,36,4,face.z>0?rubber(8):'#c8d4eb');
      for(let k=0;k<5;k++)plate(-5,-15+k*2.6,10,.7,.3,'#48566b');
      pin(0,6,2.3);c.restore();
    }
    for(const x of [-22,22])pin(x,15,2);
    for(let x=-10;x<=10;x+=4)plate(x,5,1.15,5,.55,ink);
    plate(-13,13,26,2,1,accent);
    c.restore();
  }
  function phalanx({a,b,r,front,tip}){
    const d=Math.hypot(b.x-a.x,b.y-a.y);
    c.save();c.translate(a.x,a.y);c.rotate(Math.atan2(a.x-b.x,b.y-a.y));
    plate(-r,-.9*r,2*r,d+1.6*r,r,ink);
    plate(-r*.93,-r*.74,1.86*r,1.48*r,.6*r,rubber(r));
    plate(-r*.84,-.17*r,1.68*r,.24*r,.1*r,'#62738d');
    plate(-r*.4,-.11*r,.8*r,.11*r,.05*r,accent);
    const span=Math.max(1.02*r,d-(tip?.19:1.16)*r);
    plate(-r,.46*r,2*r,span,.65*r,shell(r));
    const h=span-.45*r;
    plate(-r*.72,r*.68,1.44*r,h,.36*r,front>.08?rubber(.72*r):'#a8b9d4');
    if(tip&&front>.08){
      for(let j=1;j<6;j++)plate(-r*.51,.68*r+j*h/6,r*1.02,.57,.2,'#485166');
    }else if(h>r*.9)pin(0,.68*r+h/2,r*.23);
    c.restore();
  }
  links.sort((a,b)=>a.z-b.z);
  const boundary=joint(0,65).z-6;
  for(const part of links)if(part.z<boundary)phalanx(part);
  palm();
  for(const part of links)if(part.z>=boundary)phalanx(part);
  c.restore();
};
