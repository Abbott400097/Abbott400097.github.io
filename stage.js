window.kineticScene=function(host){
  const T=window.THREE,V=T.Vector3, D=Math.PI/180;
  const renderer=new T.WebGLRenderer({canvas:host,alpha:true,antialias:true,powerPreference:'high-performance'});
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(24,1,5,2200);
  camera.position.set(0,0,890);
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1;
  renderer.setClearColor(0x000000,0);
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  const world=new T.Group();scene.add(world);
  const {model,wrist,fore,pose,mirror,cradle,fingers,joints}=buildManipulator(T);world.add(model);
  const glass=makeCrystal(T,47);world.add(glass.object);
  const key=new T.DirectionalLight(0xe0ebff,1.96),rim=new T.DirectionalLight(0x6ca5ff,3.5);
  key.position.set(-230,365,220);key.castShadow=true;key.shadow.mapSize.set(768,768);
  Object.assign(key.shadow.camera,{left:-215,right:215,top:215,bottom:-215,near:60,far:850});
  key.shadow.bias=-.00019;key.shadow.normalBias=.35;
  rim.position.set(50,200,-160);
  const warm=new T.PointLight(0xff6314,20000,185,2);
  const bounce=new T.PointLight(0xff5710,7000,115,2);
  const floor=new T.DirectionalLight(0x889ece,.78);floor.position.set(-200,-138,22);
  scene.add(key,rim,new T.HemisphereLight(0xcfdcf9,0x16213b,.25),floor);world.add(warm,bounce);
  function lightmap(){
    const w=512,h=256,pixels=new Float32Array(w*h*4);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const u=x/w,v=y/h,k=(y*w+x)*4;
      let c=.009+.014*v;
      if(v>.83)c=3.6;
      if(v<.14)c=.22;
      if((u>.02&&u<.07||u>.57&&u<.585||u>.24&&u<.258||u>.7&&u<.83)&&v<.79&&v>.24)c=3.1;
      if(v>.36&&v<.377||v>.73&&v<.744)c=5.4;
      if(v>.61&&v<.74&&u>.11&&u<.29)c=1.8;
      if(v>.57&&v<.73&&u>.83&&u<.94)c=2.5;
      pixels[k]=c*.74;pixels[k+1]=c*.88;pixels[k+2]=c*1.16;pixels[k+3]=1;
      if(u>.3&&u<.326&&v>.22&&v<.75){pixels[k]=2.6;pixels[k+1]=.72;pixels[k+2]=.23}
    }
    const panorama=new T.DataTexture(pixels,w,h,T.RGBAFormat,T.FloatType);
    panorama.mapping=T.EquirectangularReflectionMapping;
    panorama.needsUpdate=true;
    const pm=new T.PMREMGenerator(renderer);
    const hdr=pm.fromEquirectangular(panorama);
    scene.environment=hdr.texture;scene.environmentIntensity=.84;
    pm.dispose();panorama.dispose();
  }
  lightmap();
  const p=new V(),v=new V(),xyz=new V();
  let w,h,height;
  function resize(width,H,ratio=1){
    w=width;h=H;height=Math.max(310,280*H/width);
    renderer.setPixelRatio(Math.min(ratio,Math.sqrt(2200000/(w*h))));renderer.setSize(w,h,false);
    camera.fov=2*Math.atan(height/(2*camera.position.z))/D;
    camera.aspect=w/h;
    camera.updateProjectionMatrix();
  }
  const positions={};
  const anchor=new V(),orientation=new T.Quaternion();
  // Optical scan alternates solid alloy with a section through the internal joints.
  const ray=new T.ShaderMaterial({
    uniforms:{patina:{value:0}},
    vertexShader:`varying vec3 N,V,P;
    void main(){
      vec4 v=modelViewMatrix*vec4(position,1.);
      P=(modelMatrix*vec4(position,1.)).xyz;
      N=normalMatrix*normal; V=-v.xyz;
      gl_Position=projectionMatrix*v;
    }`,
    fragmentShader:`varying vec3 N,V,P; uniform float patina;
    void main(){
      vec3 n=normalize(N),v=normalize(V);
      float line=pow(abs(1.-abs(dot(n,v))),2.);
      float hatch=pow(.5+.5*cos((P.y+.3*P.x)*3.2),4.);
      float face=max(0.,dot(n,normalize(vec3(.5,1.,.52))));
      float rim=.016+line*.35+face*.032+hatch*.029;
      gl_FragColor=vec4(mix(vec3(.37,.81,1.),vec3(1.,.71,.23),patina)*(.70+line*.45),rim);
    }`,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  let scanned=false;
  const parts=[];
  model.traverse(o=>{if(o.isMesh)parts.push([o,o.material])});
  const markers=new T.Group();world.add(markers);
  const cores=[],signal=new T.MeshBasicMaterial({color:0xffac63,toneMapped:false});
  const joint=new T.SphereGeometry(1.38,12,10), thread=new T.CylinderGeometry(.42,.42,1,6);
  for(const finger of fingers) {
    let prev=null;
    for(const pivot of [...finger.planes,finger.tip]){
      const node=new T.Mesh(joint,signal);
      markers.add(node);let branch;
      if(prev){branch=new T.Mesh(thread,signal);markers.add(branch)}
      cores.push({pivot,node,branch,prev});prev=node;
    }
  }
  const up=new V(0,1,0);
  function section(active){
    if(active!==scanned){
      scanned=active;
      for(const [o,m] of parts)o.material=active?ray:m;
      renderer.shadowMap.enabled=!active;
    }
    markers.visible=active;
    if(active){
      model.updateMatrixWorld();
      const inverse=new T.Matrix4().copy(world.matrixWorld).invert();
      for(const {node,pivot,branch,prev} of cores){
        node.position.setFromMatrixPosition(pivot.matrixWorld).applyMatrix4(inverse);
        if(prev){
          p.copy(node.position).sub(prev.position);
          branch.scale.y=p.length();
          branch.quaternion.setFromUnitVectors(up,p.normalize());
          branch.position.copy(prev.position).lerp(node.position,.5);
        }
      }
    }
  }
  // A diffuse ceramic coat on the housings. Small fasteners keep a satin edge.
  const alloys=new Map();
  for(const [,m] of parts){
    if(!m.color||alloys.has(m)||m.metalness<.6)continue;
    const c=m.color;
    const finish=c.r>.9&&c.b<.1?0xe78536:c.r>.73?0xebc988:c.r>.46?0xdca156:c.r>.19?0xa76e38:0x463b36;
    const fastener=m.roughness<.13;
    m.metalness=fastener?.48:.19;
    m.roughness=fastener?.42:.67;
    alloys.set(m,[c.clone(),new T.Color(finish)]);
  }
  const smooth=u=>{u=Math.min(1,Math.max(0,u));return u*u*(3-2*u)};
  // The cuff turns with the forearm. The dial hangs off the hand's plane
  // in its own bearings so that the hand occludes it as the view changes.
  function goldwork(){
    const tau=2*Math.PI;
    function group(parent){
      const g=new T.Group();parent.add(g);return g;
    }
    const cuff=group(fore),dial=group(world),outer=group(dial),inner=group(dial);
    const brass=new T.MeshStandardMaterial({color:0xcf9850,metalness:.28,roughness:.63,emissive:0x0e0601});
    const enamel=new T.MeshStandardMaterial({color:0x4a2215,metalness:.22,roughness:.68});
    const bright=new T.MeshStandardMaterial({color:0xefca8f,metalness:.31,roughness:.51,emissive:0x301903});
    const gem=new T.BufferGeometry(),points=[];
    // An elongated double pyramid, with separately lit faces at each ridge.
    const edge=[[1,0,0],[0,1,0],[-1,0,0],[0,-1,0]];
    for(let i=0;i<4;i++){
      const a=edge[i],b=edge[(i+1)%4];
      points.push(...a,...b,0,0,1,...b,...a,0,0,-1);
    }
    gem.setAttribute('position',new T.Float32BufferAttribute(points,3));gem.computeVertexNormals();
    function arc(parent,radius,gauge,alloy,offset=0,start=0,span=tau){
      const track=new T.Mesh(new T.TorusGeometry(radius,gauge,8,112,span),alloy);
      track.rotation.z=start;track.position.z=offset;parent.add(track);
    }
    function marks(parent,shape,alloy,count,start,step,place){
      const row=new T.InstancedMesh(shape,alloy,count),item=new T.Object3D();
      for(let i=0;i<count;i++){
        const a=start+i*step,[r,z,w,h,d,tilt=0]=place(i);
        item.position.set(r*Math.cos(a),r*Math.sin(a),z);
        item.rotation.set(tilt,0,a,'ZXY');item.scale.set(w,h,d);
        item.updateMatrix();row.setMatrixAt(i,item.matrix);
      }
      parent.add(row);
    }
    const bezel=group(cuff),counter=group(cuff);
    cuff.position.y=-26;cuff.rotation.x=Math.PI/2;
    arc(bezel,33.7,1.36,brass,-3.2);
    arc(bezel,33.7,1.36,brass,3.2);
    arc(bezel,33.5,3,enamel);
    marks(bezel,new T.RoundedBoxGeometry(1,1,1,1,.08),bright,48,0,tau/48,
      i=>[35.4,0,3,i%4?.92:2.5,i%4?3:6,.24]);
    arc(counter,40,.55,bright);
    marks(counter,gem,brass,12,0,tau/12,i=>[40,0,i%3?1.6:3,i%3?3:5,2.3,.4]);

    // Leave the lower-right sector open for the forearm and the upper-left
    // sector for the result text. The inner and outer scales tip separately.
    arc(outer,93,.86,brass,0,-.84,3.02);
    arc(outer,93,.86,brass,0,3.49,1.46);
    arc(outer,98,.43,bright,-1,-.43,2.42);
    arc(outer,98,.43,bright,-1,3.67,1.1);
    const tick=i=>[92,0,i%5?2.2:6,i%5?.55:1.2,1.26,.4];
    const tooth=new T.BoxGeometry(1,1,1);
    marks(outer,tooth,brass,51,-.62,.05,tick);
    marks(outer,tooth,brass,26,3.6,.05,tick);
    marks(outer,gem,bright,2,-.84,3.02,()=>[93,0,2.35,6.6,2.8,.4]);
    marks(outer,gem,bright,2,3.49,1.46,()=>[93,0,1.85,5.4,2.8,.4]);
    marks(outer,gem,bright,13,Math.PI/2-.6,.1,i=>{
      const h=i===6?16:i%2?2.6:i===4||i===8?10:5;
      return [95+h*.53,0,h,i===6?5.5:i%2?1.8:3.1,3.3,.64];
    });
    arc(inner,83,.48,brass,0,3.67,4.75);
    marks(inner,gem,bright,10,3.754,.51,i=>[83,0,i%3?1.5:2.6,i%3?3:5,2,.46]);
    // Open the dial behind the palm. The bands have their own transparency
    // so the transition leaves the metal and the X-ray depth test intact.
    const finishes=new Map();
    dial.traverse(part=>{
      if(!part.isMesh)return;
      const original=part.material;
      if(!finishes.has(original)){
        const m=original.clone();m.transparent=true;m.depthWrite=false;
        finishes.set(original,m);
      }
      part.material=finishes.get(original);
    });
    const bands=[brass,enamel,bright];
    bands.forEach(m=>{m.transparent=true});
    return (t,g,x,y,grip,backdrop=false)=>{
      const second=Math.min(1,Math.max(0,g-1)),third=Math.max(0,g-2);
      cuff.visible=second>0;dial.visible=backdrop||third>0;
      for(const m of bands)m.opacity=second;
      cuff.scale.set(.8+.2*second,.8+.2*second,.6+.4*second);
      bezel.rotation.z=.39*t-.75*second;
      counter.rotation.set(.09*Math.sin(t*.67),.12*Math.cos(t*.61),-.28*t+.5*second);
      dial.position.set(14+3*x,10+8*(1-grip)+2*y,-104+20*third);
      dial.rotation.set(.12+.13*Math.sin(t*.34)-y*.14,.26+.13*Math.cos(t*.37)+x*.17,0);
      for(const finish of finishes.values())finish.opacity=.91*third;
      dial.scale.setScalar(.76+.24*third);
      if(backdrop){
        dial.position.set(x*12,y*11,-230);
        dial.rotation.set(.10-y*.13,.19+x*.23,.34);
        dial.scale.setScalar(1.56);
        for(const finish of finishes.values())finish.opacity=.62+.14*third;
      }
      outer.rotation.z=.067*Math.sin(t*.39)-.36*(1-third);
      inner.rotation.set(.30*Math.sin(t*.45),-.32*Math.cos(t*.45),.13*Math.sin(t*.52)-.25*(1-third));
    };
  }
  let polish;
  // Stay on the same quaternion hemisphere throughout a partial closure. The
  // free cube can rotate past a half turn while the hand is still closing.
  let side=0;
  function align(block,k){
    if(k<=0||k>=1){
      side=0;
      if(k>=1)block.copy(orientation);
      return;
    }
    const dot=block.dot(orientation);
    if(!side)side=dot<0?-1:1;
    const half=Math.acos(Math.min(1,Math.max(-1,side*dot)));
    const a=Math.sin((1-k)*half),b=side*Math.sin(k*half);
    if(half<.00001)return;
    block.set(a*block.x+b*orientation.x,a*block.y+b*orientation.y,
              a*block.z+b*orientation.z,a*block.w+b*orientation.w).normalize();
  }
  // The cube sits on the palm pads (local Z = 18.4), then turns around its
  // near lower edge. Continue the tangent and angular speed on separation.
  const rimAxis=new V(0,-1,0),turn=new T.Quaternion();
  function tumble(u,upright){
    const cube=glass.object,half=23.5*cube.scale.x;
    const s=Math.min(1,Math.max(0,(u-.095)/.237)),air=Math.max(0,(u-.332)/.237);
    const theta=1.64*s*s*(1.78-.78*s),spin=air*1.64*1.22;
    const cs=Math.cos(theta),sn=Math.sin(theta);
    const skew=.46*smooth(u/.185);
    const dx=half*(cs-sn-1-spin*(sn+cs));
    const dz=half*(sn+cs-1+spin*(cs-sn));
    if(upright){
      // A forward-facing palm spills sideways before the cube drops.
      cube.position.x+=dx*.94;
      cube.position.y+=dz*.86-205*air*air;
      cube.rotateZ(theta+spin);
      return;
    }
    const center=p.set(-14+dx*Math.cos(skew),79-dx*Math.sin(skew),18.4+half+dz)
      .applyQuaternion(orientation).add(model.position);
    cube.position.lerp(center,smooth(u/.18));
    cube.position.y-=205*air*air;
    cube.rotateZ(-skew);
    cube.quaternion.multiply(turn.setFromAxisAngle(rimAxis,theta+spin));
  }
  const bump=x=>x<=0||x>=1?0:(4*x*(1-x))**3;
  function replenish(u){
    const cube=glass.object;
    const p=Math.min(1,(u-.56)/.325),drift=1-smooth((u-.56)/.36);
    // Ease into suspension before crossing the hover point, with a shallow
    // undershoot and a smaller return. Both ends meet the idle velocity.
    const recoil=bump((u-.745)/.235),returning=bump((u-.875)/.125);
    cube.position.y+=177*(1-p*p)**3-6.7*recoil+1.6*returning;
    cube.position.x+=9*drift-1.3*recoil;
    cube.rotateZ(-.54*drift+.055*recoil);
    cube.rotateX(-.73*drift+.043*recoil);
  }
  let plating=-1;
  function gild(g){
    if(g===plating)return;
    plating=g;ray.uniforms.patina.value=g;
    for(const [m,[a,b]] of alloys)m.color.copy(a).lerp(b,g);
    key.color.setRGB(.745+.255*g,.831-.05*g,1-.56*g);
    rim.color.setRGB(.15+.85*g,.376+.12*g,1-.9*g);
    floor.color.setRGB(.246+.15*g,.342-.094*g,.617-.49*g);
    signal.color.setRGB(1,.413+.35*g,.125);
  }
  const tips=fingers.map(()=>({x:0,y:0}));
  function renderMirror(t,state){
    const frame=state.mirror, {x,y,grip}=frame, gold=state.gold||0;
    world.rotation.set(0,0,0);world.position.set(0,0,0);
    glass.object.visible=false;
    gild(state.metal??gold/3);
    mirror(frame);
    const width=height*camera.aspect;
    const palm=xyz.set(0,71*frame.scale,0).applyQuaternion(frame.rotation);
    model.position.set(.24*width*x,.19*height*y-29+24*grip,0).sub(palm);
    // Constrain the entire linkage to the live frustum. Keep its proportions
    // and retain natural perspective when fingertips point at the lens.
    let left=-Infinity,right=Infinity,bottom=-Infinity,top=Infinity;
    for(const {pivot} of cores){
      pivot.getWorldPosition(v);
      const k=.5*(1-v.z/camera.position.z);
      left=Math.max(left,-k*width-v.x+13);right=Math.min(right,k*width-v.x-13);
      bottom=Math.max(bottom,-k*height-v.y+13);top=Math.min(top,k*height-v.y-13);
    }
    model.position.x+=Math.min(right,Math.max(left,0));
    model.position.y+=Math.min(top,Math.max(bottom,0));
    const {position:origin}=model;
    warm.color.setHex(0xff782d);bounce.color.setHex(0xff9a4d);
    warm.position.set(origin.x-86,origin.y+100,70);
    bounce.position.set(origin.x+60,origin.y+48,-54);
    warm.intensity=34000;bounce.intensity=14500;
    rim.position.x=65+gold*18;rim.intensity=4+gold*.3;
    if(!polish)polish=goldwork();
    polish(t,gold,x,y,grip,true);
    section(state.scan>.5);
    renderer.render(scene,camera);
    palm.add(origin).project(camera);
    positions.cx=(palm.x+1)*.5;positions.cy=(1-palm.y)*.5;
    fingers.forEach(({tip},i)=>{
      tip.getWorldPosition(v).project(camera);
      tips[i].x=(v.x+1)*.5;tips[i].y=(1-v.y)*.5;
    });
    positions.tips=tips;positions.joints=joints;
    positions.calls=renderer.info.render.calls;
    return positions;
  }
  // Interpolate camera observations on the display clock. A dropped
  // detection fades back to the idle motion instead of snapping the wrist.
  let play=null;
  const handAngles=new T.Euler();
  function follow(t,state){
    if(!state.handGame){play=null;return null}
    const sample=state.handReady===false?null:state.mirror;
    if(!play){
      play={time:t,frame:null,weight:sample?1:0,pitch:0,yaw:0,roll:0};
    }
    const dt=Math.min(.1,Math.max(.001,t-play.time));play.time=t;
    const rate=state.still?1:1-Math.exp(-dt*(sample?21:10));
    play.weight+=((sample?1:0)-play.weight)*rate;
    if(!play.frame&&sample){
      play.frame={...sample,digits:sample.digits.map(d=>({...d,fold:d.fold.slice()}))};
    }
    if(!play.frame)return null;
    if(sample){
      const f=play.frame;
      const a=state.still||t===0?1:1-Math.exp(-dt*44);
      f.side=sample.side;
      for(const key of ['x','y'])f[key]+=(sample[key]-f[key])*a;
      handAngles.setFromQuaternion(sample.rotation,'ZXY');
      for(const [key,angle] of [['pitch',handAngles.x],['yaw',handAngles.y],['roll',handAngles.z]]){
        play[key]+=(Math.sin(angle)-play[key])*a;
      }
      f.digits.forEach((d,i)=>{
        const next=sample.digits[i];
        d.spread+=(next.spread-d.spread)*a;d.twist+=(next.twist-d.twist)*a;
        for(let j=0;j<3;j++)d.fold[j]+=(next.fold[j]-d.fold[j])*a;
      });
    }
    return play;
  }
  // A reset can interrupt any number of full turns. Capture the actual rendered
  // transforms before evaluating the home pose, then take the shortest arc.
  let returning=null;
  function homeFrame(u){
    if(u==null||u>=1){returning=null;return}
    if(!returning||u<returning.last){
      const nodes=[world,model,wrist,fore,glass.object];
      returning={nodes:nodes.map(node=>({
        node,position:node.position.clone(),quaternion:node.quaternion.clone(),scale:node.scale.clone()
      }))};
    }
    returning.last=u;
  }
  function returnPose(){
    if(!returning)return;
    const from=1-returning.last;
    for(const {node,position,quaternion,scale} of returning.nodes){
      node.position.lerp(position,from);
      node.quaternion.slerp(quaternion,from);
      node.scale.lerp(scale,from);
    }
  }
  function render(t,state){
    homeFrame(state.homeEase);
    if(!state.handGame&&state.mirror){
      model.visible=true;play=null;
      return renderMirror(t,state);
    }
    model.visible=true;
    const live=follow(t,state), weight=live?.weight||0;
    glass.object.visible=true;positions.tips=undefined;
    let {x=0,y=0,grip=0,roll=0,scan=0,scroll=0,spin=0,compression=0,flash=0,spill=0,grade=0,metal=0,gold=0}=state;
    const poseTime=state.poseTime??t;
    gild(metal);
    const tip=bump(spill/.684)-.12*bump((spill-.56)/.36);
    const dx=live?live.frame.x*weight:0,dy=live?live.frame.y*weight:0;
    const yaw=91-16*tip+13*x+10*Math.sin(.5*poseTime)+roll;
    const angle=65+6*tip-4*y+3*Math.cos(.64*poseTime)-9*grip+2.8*compression;
    model.rotation.set(12*D,(-11+x*6)*D,0,'YXZ');
    model.rotateZ(angle*D);model.rotateY(yaw*D);
    if(state.handGame){
      // Keep the palm normal toward the lens, including while reacquiring.
      // The measured wrist keeps a small independent roll, pitch and yaw.
      const pitch=live?live.pitch*weight:0,turn=live?live.yaw*weight:0;
      const bank=live?live.roll*weight:0;
      model.rotation.set(.05+pitch*.32-.07*grip,turn*.39,bank*.53,'ZXY');
    }
    const yieldDown=3.6*bump((spill-.105)/.174)+1.6*bump((spill-.79)/.2);
    const mx=12+6*x,my=-50+6*y+5*Math.sin(poseTime*.9)-9*compression+4*Math.sin(grip*Math.PI)-yieldDown;
    model.position.set(mx+31*dx,my+18*dy,0).sub(p.set(0,75,10).applyQuaternion(model.quaternion));
    if(state.handGame){
      model.position.set(33*dx,-64+15*dy+19*grip-3*compression,0)
        .sub(p.set(0,74,9).applyQuaternion(model.quaternion));
    }
    fore.rotation.z=state.handGame?-.35*model.rotation.z:-9*D;
    pose(poseTime,grip,x,y,roll,scan,compression);
    // Leave air between the fingertips and the largest timing ring.
    model.scale.setScalar(state.handGame?.923:1);
    // The object stays seated while the fingers release on a miss.
    const seat=spill>0&&spill<.56?.74:grip;
    const close=smooth((seat-.65)/.35);
    if(live){
      const release=spill>0&&state.handPhase==='result'?
        smooth(spill/.24)*(1-smooth((spill-.54)/.32)):0;
      // Give way on the falling edge, then return control to each finger.
      cradle(live.frame,weight*(1-.83*release),close,smooth((seat-.36)/.34));
    }
    glass.object.position.set(-5+x*17+6*Math.sin(.67*poseTime)+dx*8,57+7*Math.sin(poseTime*1.16)+y*11+dy*6,6+10*Math.sin(.74*poseTime));
    if(state.handGame){
      glass.object.position.set(10*dx+3*Math.sin(poseTime*.72),59+6*dy+2*Math.sin(poseTime*1.1),108);
      anchor.set(-2*wrist.scale.x,79,44).multiplyScalar(model.scale.x).applyQuaternion(wrist.quaternion).applyQuaternion(model.quaternion).add(model.position);
    }else anchor.set(-2*wrist.scale.x,91-12*close*weight,73-30*close*weight).applyQuaternion(wrist.quaternion).applyQuaternion(model.quaternion).add(model.position);
    // The block falls faster through mid-flight, then shares the wrist transform.
    // Thumb and fingertips still have the last part of their stroke to close.
    const fall=Math.min(1,Math.pow(seat,1.36)/.87);
    const contact=fall*fall*(3-2*fall);
    glass.object.position.lerp(anchor,contact);
    glass.object.position.y+=Math.sin(seat*Math.PI)*3.5;
    glass.object.scale.setScalar(state.handGame?.87-.09*contact:1-.22*contact);
    glass.object.rotation.set(.43+.29*Math.sin(poseTime*.54)+grip*.5+y*.6,.64+poseTime*.29+spin+x*.58+roll*.014,.21*Math.cos(poseTime*.68)+.16+spin*.18,'XYZ');
    orientation.copy(model.quaternion).multiply(wrist.quaternion);
    align(glass.object.quaternion,smooth((seat-.025)/.715));
    if(spill>0&&spill<.56){
      tumble(spill,state.handGame);
    }else if(spill>=.56){
      grade=0;replenish(spill);
    }
    glass.update(t,.18+grip*.66+flash*.71,grade,gold,state.wave);
    warm.color.setHex(grade===2?0xffbd2d:grade===1?0x25edcd:grade===-1?0xff263e:0xff6314);
    bounce.color.copy(warm.color);
    warm.intensity=59000*(1-.74*grip+flash*.31);bounce.intensity=8500*(1-.72*grip);
    world.rotation.z=scroll*.23;
    world.position.y=scroll*27;
    if(gold>1&&!polish)polish=goldwork();
    if(polish)polish(t,gold,x,y,grip);
    world.rotation.y=gold*(.018*Math.sin(poseTime*.54)+x*.018);
    world.rotation.x=gold*(.012*Math.cos(poseTime*.43)-y*.014);
    world.position.z=gold*7;
    rim.position.x=50+gold*42*Math.sin(t*.61);
    rim.intensity=3.5+gold*.46;
    if(state.handGame){
      world.rotation.set(0,0,0);
      world.position.set(0,0,0);
    }
    returnPose();
    warm.position.copy(glass.object.position);warm.position.y-=20;bounce.position.copy(warm.position);
    bounce.position.z+=24;bounce.position.x-=20;bounce.position.y-=18;
    section(scan>.5);renderer.render(scene,camera);
    const q=glass.object.getWorldPosition(xyz).project(camera);
    positions.cx=(q.x+1)*.5;positions.cy=(1-q.y)*.5;positions.joints=joints;
    positions.calls=renderer.info.render.calls;
    return positions;
  }
  return {render,resize,model,glass,scene,camera,renderer};
};
