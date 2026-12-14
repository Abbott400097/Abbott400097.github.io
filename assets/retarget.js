/* A single raw (unflipped) MediaPipe hand. +Y is up, +Z points toward
   the visitor. Normalized landmark z is expressed in image-width units. */
(() => {
  'use strict';
  const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x)), D=Math.PI/180;
  const ease=k=>{k=clamp(k,0,1);return k*k*(3-2*k)};
  let last=null, switchedAt=0;

  function retargetHand(points,handedness,aspect=4/3){
    if(!points||points.length!==21||!window.THREE)return null;
    const T=window.THREE, V=T.Vector3;
    const now=performance.now();
    const prev=last && now-last.time<440?last:null;
    if(!Number.isFinite(aspect)||aspect<=0)aspect=4/3;
    const p=[];
    for(const pt of points){
      if(!pt || ![pt.x,pt.y,pt.z??0].every(Number.isFinite))return null;
      p.push(new V(.5-pt.x,(.5-pt.y)/aspect,-(pt.z||0)));
    }
    const delta=(i,j)=>p[j].clone().sub(p[i]);
    const across=delta(5,17), up=delta(0,5).add(delta(0,9)).add(delta(0,13)).add(delta(0,17)).multiplyScalar(.25);
    const length=up.length(), width=across.length();
    if(!Number.isFinite(length+width)||Math.min(length,width)<.008)return null;
    // The landmarker's Right label on a raw frame has its index on our
    // mirrored left. Resist brief misclassifications on edge-on poses.
    let side=handedness==='Right'?1:handedness==='Left'?-1:
      prev?.side??(across.clone().cross(up).z>=0?1:-1);
    if(prev && side!==prev.side && across.dot(prev.across)>0 && p[0].distanceTo(prev.origin)<length*.8){
      if(!switchedAt)switchedAt=now;
      if(now-switchedAt<115)side=prev.side;
    }else switchedAt=0;
    const old=prev?.side===side?prev:null;
    // Motion-sensitive exponential filters. A settling hand has a much
    // longer time constant than a deliberate change of pose.
    const dt=old?clamp((now-old.time)/1000,1/120,.12):1;
    const gain=(distance,threshold)=>1-Math.exp(-dt*(9+37*ease(Math.abs(distance)/threshold)));
    const follow=(a,b,threshold)=>b==null?a:b+(a-b)*gain(a-b,threshold);

    // Orthogonalize the two palm axes. A reflection is kept separate from
    // this proper rotation so quaternions can interpolate across a full roll.
    const Y=up.normalize(), Z=across.clone().multiplyScalar(side/width).cross(Y);
    if(Z.lengthSq()<.025)return null;
    Z.normalize();
    const X=Y.clone().cross(Z);
    const raw=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(X,Y,Z));
    const inverse=raw.clone().invert();
    const rotation=old?old.rotation.clone().slerp(raw,gain(old.rotation.angleTo(raw),.26)):raw;
    const center=p[0].clone().addScaledVector(Y,length*.67);
    const x=follow(clamp(center.x*2.6,-1,1),old?.x,.16);
    const y=follow(clamp(center.y*aspect*2.35,-1,1),old?.y,.16);
    const scale=follow(clamp(.82+length*.94,.89,1.12),old?.scale,.07);
    const digits=[];
    for(const start of [5,9,13,17,1]){
      const i=digits.length, thumb=i===4;
      const bones=[0,1,2].map(j=>{
        const b=delta(start+j,start+j+1).applyQuaternion(inverse);
        b.x*=side;
        return b;
      });
      const prior=old?.digits[i];
      if(bones.some(b=>b.length()<length*.026)){
        if(!prior)return null;
        digits.push(prior);continue;
      }
      const [a,b,c]=bones.map(v=>v.normalize());
      const projected=Math.hypot(a.x,a.y);
      let spread,twist=0,fold;
      if(thumb){
        // Swing and twist of the thumb's saddle joint. Rotate the distal
        // bend plane toward the fingertips as the thumb moves into opposition.
        const rest=42*D;
        spread=rest+ease(projected/.48)*(clamp(Math.atan2(-a.x,a.y),-74*D,93*D)-rest);
        const lower=(7+17*ease((.5-spread)/.75))*D;
        const lift=clamp(Math.atan2(a.z,projected),lower,86*D);
        const local=b.clone().lerp(c,.28)
          .applyAxisAngle(new V(0,0,1),-spread).applyAxisAngle(new V(1,0,0),-lift);
        const target=clamp(Math.atan2(local.x,Math.max(.01,local.z)),0,106*D);
        twist=58*D+(target-58*D)*ease(Math.hypot(local.x,local.z)/.45);
        fold=[lift,Math.min(65*D,a.angleTo(b)),Math.min(82*D,b.angleTo(c))];
      }else{
        // Each MCP has its own abduction and flexion. Resolve the two
        // distal hinges from their own links, never from the overall grip.
        const limit=[30,19,20,37][i]*D;
        spread=clamp(Math.atan2(-a.x,Math.max(.001,a.y)),-limit,limit)*ease((a.y+.02)/.55);
        const pip=Math.min(a.angleTo(b),107*D);
        const dip=Math.min(b.angleTo(c),82*D);
        const along=a.y*Math.cos(spread)-a.x*Math.sin(spread);
        const base=Math.atan2(along<0?Math.max(.06,a.z):a.z,along);
        fold=[clamp(base,-9*D,87*D),pip,dip];
        // Some cameras lose depth on a fingertip occluded by its own
        // knuckle. Resolve a clear reversal in the palm plane from the
        // fingertip's shortening, independently on each affected digit.
        const depth=Math.abs(a.z)+Math.abs(b.z)+Math.abs(c.z);
        if(depth<.3){
          const reach=delta(start,start+3).dot(Y)/length;
          const folded=ease((.36-reach)/.41)*ease(1-depth/.3);
          fold[0]=Math.max(fold[0],folded*67*D);
          fold[1]=Math.max(fold[1],folded*89*D);
          fold[2]=Math.max(fold[2],folded*52*D);
        }
      }
      digits.push({
        spread:follow(spread,prior?.spread,.23),
        twist:follow(twist,prior?.twist,.4),
        fold:fold.map((angle,j)=>follow(angle,prior?.fold[j],.36))
      });
    }
    const grip=clamp(digits.slice(0,4).reduce((sum,d)=>sum+d.fold[0]+d.fold[1]+d.fold[2],0)/(4*218*D),0,1);
    // Use the instantaneous palm plane for arming. A filtered quaternion
    // can still face forward briefly while the hand is turning away.
    const palm={facing:Z.z,up:Y.y,roll:Math.atan2(-Y.x,Y.y),known:handedness==='Left'||handedness==='Right'};
    const result={side,x,y,scale,rotation,digits,grip,palm,handedness:side===1?'Right':'Left'};
    last={...result,time:now,origin:p[0],across};
    return result;
  }
  retargetHand.reset=()=>{last=null;switchedAt=0};
  window.retargetHand=retargetHand;
})();
