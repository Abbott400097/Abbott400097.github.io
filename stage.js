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
  const {model,wrist,fore,pose,fingers,joints}=buildManipulator(T);world.add(model);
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
  // The polished housings and fasteners keep their original roughness.
  const alloys=new Map();
  for(const [,m] of parts){
    if(!m.color||alloys.has(m)||m.metalness<.6)continue;
    const c=m.color;
    const finish=c.r>.9&&c.b<.1?0xffb738:c.r>.73?0xffc355:c.r>.46?0xefaa42:c.r>.19?0xb57a31:0x443223;
    alloys.set(m,[c.clone(),new T.Color(finish)]);
  }
  const smooth=u=>{u=Math.min(1,Math.max(0,u));return u*u*(3-2*u)};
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
  function tumble(u){
    const cube=glass.object,half=23.5*cube.scale.x;
    const s=Math.min(1,Math.max(0,(u-.095)/.237)),air=Math.max(0,(u-.332)/.237);
    const theta=1.64*s*s*(1.78-.78*s),spin=air*1.64*1.22;
    const cs=Math.cos(theta),sn=Math.sin(theta);
    const skew=.46*smooth(u/.185);
    const dx=half*(cs-sn-1-spin*(sn+cs));
    const dz=half*(sn+cs-1+spin*(cs-sn));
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
  function render(t,state){
    let {x=0,y=0,grip=0,roll=0,scan=0,scroll=0,spin=0,compression=0,flash=0,spill=0,grade=0,metal=0}=state;
    gild(metal);
    const tip=bump(spill/.684)-.12*bump((spill-.56)/.36);
    const yaw=91-16*tip+13*x+10*Math.sin(.5*t)+roll;
    const angle=65+6*tip-4*y+3*Math.cos(.64*t)-9*grip+2.8*compression;
    model.rotation.set(12*D,(-11+x*6)*D,0,'YXZ');
    model.rotateZ(angle*D);model.rotateY(yaw*D);
    const yieldDown=3.6*bump((spill-.105)/.174)+1.6*bump((spill-.79)/.2);
    const mx=12+6*x,my=-50+6*y+5*Math.sin(t*.9)-9*compression+4*Math.sin(grip*Math.PI)-yieldDown;
    model.position.set(mx,my,0).sub(p.set(0,75,10).applyQuaternion(model.quaternion));
    fore.rotation.z=-9*D;
    pose(t,grip,x,y,roll,scan,compression);
    glass.object.position.set(-5+x*17+6*Math.sin(.67*t),57+7*Math.sin(t*1.16)+y*11,6+10*Math.sin(.74*t));
    anchor.set(-2,91,73).applyQuaternion(wrist.quaternion).applyQuaternion(model.quaternion).add(model.position);
    // The block falls faster through mid-flight, then shares the wrist transform.
    // Thumb and fingertips still have the last part of their stroke to close.
    const seat=spill>0&&spill<.56?.74:grip;
    const fall=Math.min(1,Math.pow(seat,1.36)/.87);
    const contact=fall*fall*(3-2*fall);
    glass.object.position.lerp(anchor,contact);
    glass.object.position.y+=Math.sin(seat*Math.PI)*3.5;
    glass.object.scale.setScalar(1-.22*contact);
    glass.object.rotation.set(.43+.29*Math.sin(t*.54)+grip*.5+y*.6,.64+t*.29+spin+x*.58+roll*.014,.21*Math.cos(t*.68)+.16+spin*.18,'XYZ');
    orientation.copy(model.quaternion).multiply(wrist.quaternion);
    align(glass.object.quaternion,smooth((seat-.025)/.715));
    if(spill>0&&spill<.56){
      tumble(spill);
    }else if(spill>=.56){
      grade=0;replenish(spill);
    }
    glass.update(t,.18+grip*.66+flash*.71,grade);
    warm.color.setHex(grade===2?0xffbd2d:grade===1?0x25edcd:grade===-1?0xff263e:0xff6314);
    bounce.color.copy(warm.color);
    warm.position.copy(glass.object.position);warm.position.y-=20;bounce.position.copy(warm.position);
    bounce.position.z+=24;bounce.position.x-=20;bounce.position.y-=18;
    warm.intensity=59000*(1-.74*grip+flash*.31);bounce.intensity=8500*(1-.72*grip);
    world.rotation.z=scroll*.23;
    world.position.y=scroll*27;
    section(scan>.5);renderer.render(scene,camera);
    const q=glass.object.getWorldPosition(xyz).project(camera);
    positions.cx=(q.x+1)*.5;positions.cy=(1-q.y)*.5;positions.joints=joints;
    positions.calls=renderer.info.render.calls;
    return positions;
  }
  return {render,resize,model,glass,scene,camera,renderer};
};
