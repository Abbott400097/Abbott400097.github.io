// Procedural study of a Shadow Hand. Coordinates are in the same millimetre
// frame as sim.js. Both renderers share a camera and the 20 joint targets.
(function(){
  'use strict';
  const sim=window.handSim;
  const host=document.getElementById('sim3d');
  if (!window.THREE || !host || /[?&]flat\b/.test(location.search)) return;
  const context=host.getContext('webgl2',{alpha:true,antialias:true});
  if(!context)return;
  const {PALM,CUBE,PIVOT}=sim.geom, D=Math.PI/180, FLOOR=-100;
  const T=THREE,V=T.Vector3, lite=innerWidth<720;
  const level=Number(document.documentElement.dataset.gold)||0;
  const amberCube=new URLSearchParams(location.search).has('amber');
  const trim=[0xff9851,0xffda75,0xffb088,0xffcf4a][level];
  const renderer=new T.WebGLRenderer({canvas:host,context,alpha:true,antialias:true});
  renderer.setClearColor(0x000000,0);
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=.94;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(30,1,5,3400);

  // A compact, generated studio HDRI. Alternating dark cards and long strip
  // softboxes define the bevels without fetching a panorama.
  function studio() {
    const w=384,h=192, pixels=new Float32Array(w*h*4);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const u=x/w, v=y/h, k=4*(y*w+x);
      let value=.024+.09*v;
      if(v>.77 && v<.95) value=2.1;
      if(v<.28) value=.42;
      if(v>.38&&v<.8 && (u>.08&&u<.19 || u>.52&&u<.58)) value=1.6+Math.sin(v*14.8)*.8;
      if(v>.26&&v<.78 && (u>.34&&u<.36 || u>.76&&u<.8 || u>.938&&u<.95)) value=5.5;
      if(v>.58 && v<.61) value=1.45;
      pixels[k]=value*.75;pixels[k+1]=value*.9;pixels[k+2]=value*1.21;
      if(v>.28&&v<.85&&u>.215&&u<.239){
        pixels[k]=3.6;pixels[k+1]=1.32;pixels[k+2]=.38;
      }pixels[k+3]=1;
    }
    const pano=new T.DataTexture(pixels,w,h,T.RGBAFormat,T.FloatType);
    pano.mapping=T.EquirectangularReflectionMapping;
    pano.needsUpdate=true;
    const pmrem=new T.PMREMGenerator(renderer);
    const env=pmrem.fromEquirectangular(pano);
    scene.environment=env.texture;
    scene.environmentIntensity=.80;
    pano.dispose();pmrem.dispose();
  }
  studio();
  scene.add(new T.HemisphereLight(0xe6edff,0x483e38,.47));
  const key=new T.DirectionalLight(0xf4f6ff,2.28);
  key.position.set(-170,415,280); key.target.position.set(0,60,0);
  key.castShadow=true;key.shadow.mapSize.set(1024,1024);
  Object.assign(key.shadow.camera,{left:-150,right:150,top:180,bottom:-180,near:180,far:750});
  key.shadow.bias=-.00022;key.shadow.normalBias=.18;
  const rim=new T.DirectionalLight(level===3?0xffb958:0x76b6ff,3.6);
  rim.position.set(280,120,-360);
  const warm=new T.PointLight(amberCube?0xffcd66:trim,12100,126,2);
  scene.add(key,key.target,rim,warm);

  const metal=(color,metalness,roughness)=>new T.MeshStandardMaterial({color,metalness,roughness});
  const shell=metal(level===3?0xffc26b:level===2?0xffddc7:0xe9f0ff,.85,.196), titanium=metal(level===3?0xb17733:0x8798ae,.91,.27),
    chrome=metal(0xf3f2ff,.93,.12), graphite=metal(0x243349,.77,.31),soft=metal(0x0e1421,.32,.46), black=metal(0x08090b,.56,.39),
    amber=new T.MeshBasicMaterial({color:trim,toneMapped:false});
  function part(parent,geo,mat,x=0,y=0,z=0,shadow=false) {
    const m=new T.Mesh(geo,mat);
    m.position.set(x,y,z);m.castShadow=shadow;m.receiveShadow=true;
    parent.add(m);
    return m;
  }
  const box=(p,w,h,d,r,mat,x,y,z,shadow=false)=>part(p,new T.RoundedBoxGeometry(w,h,d,2,r),mat,x,y,z,shadow);
  const cyl=(p,r,length,mat,x,y,z,n=24)=>part(p,new T.CylinderGeometry(r,r,length,n),mat,x,y,z);
  const ball=(p,r,mat,x,y,z)=>part(p,new T.SphereGeometry(r,24,14),mat,x,y,z,true);
  function pipe(p,path,r,mat) {
    const curve=new T.CatmullRomCurve3(path.map(pt=>new V(...pt)));
    part(p,new T.TubeGeometry(curve,16,r,8,false),mat);
  }
  function stud(p,x,y,z,r=1.6,dir=1){
    cyl(p,r,.56,chrome,x,y,z).rotation.x=Math.PI/2;
    cyl(p,r*.58,.6,black,x,y,z+.1*dir,6).rotation.x=Math.PI/2;
  }
  const grid=new T.GridHelper(1600,40,0x87c3f3,0x7c9bcc);
  grid.position.y=FLOOR;grid.material.transparent=true;grid.material.opacity=.17;
  grid.material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 floorCoord;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloorCoord=position;');
    shader.fragmentShader='varying vec3 floorCoord;\n'+shader.fragmentShader.replace('#include <opaque_fragment>','diffuseColor.a*=1.-smoothstep(150.,730.,length(floorCoord));\n#include <opaque_fragment>');
  };
  grid.material.depthWrite=false;
  scene.add(grid);
  // A machined plinth and 5° fiducials sit in the same camera frame as
  // the mechanism. The long pointer follows the object's signed yaw.
  const base=new T.Group();scene.add(base);base.position.y=FLOOR;
  const ink=new T.MeshBasicMaterial({color:0xb2cdee,transparent:true,opacity:.67,toneMapped:false});
  const dark=metal(0x17253b,.76,.33);
  cyl(base,92,4,dark,0,-1,0,96);cyl(base,70,3,graphite,0,1.2,0,96);
  cyl(base,48,5,titanium,0,2,0,80);cyl(base,46,4,black,0,3.3,0,80);
  function arc(parent,r,h,t,mat,span=Math.PI*2){
    const ring=part(parent,new T.RingGeometry(r-t,r,128,1,0,span),mat,0,h,0);
    ring.rotation.x=-Math.PI/2;return ring;
  }
  arc(base,92,1.17,.65,chrome);arc(base,72,1.16,.43,ink);
  arc(base,65,2.81,.5,amber);arc(base,44,5.42,.5,chrome);
  const points=[];
  for(let i=0;i<72;i++){
    const a=i*Math.PI/36;
    for(const r of [89-(i%9===0?10:i%3===0?6:3),89])points.push(r*Math.cos(a),1.4,r*Math.sin(a));
  }
  const ticks=new T.BufferGeometry();ticks.setAttribute('position',new T.Float32BufferAttribute(points,3));
  base.add(new T.LineSegments(ticks,new T.LineBasicMaterial({color:0xcde0ff,transparent:true,opacity:.72,toneMapped:false})));
  const pointer=new T.Group();base.add(pointer);
  arc(pointer,91,1.82,1.15,amber,Math.PI*.5);
  box(pointer,2.8,.6,16,.21,amber,0,2,82);
  // Exposed tendons under the upper wrist collar
  cyl(scene,31,20,graphite,0,-91,0,64);
  cyl(scene,22,65,black,0,-52,0,48);
  for(let i=0;i<16;i++) {
    const a=2*Math.PI*i/16;
    cyl(scene,2.3,54,i%2?graphite:titanium,23*Math.cos(a),-50,23*Math.sin(a),10);
  }
  for(const [y,r,h,m] of [[-83,30,5,titanium],[-73,28,14,shell],[-67,29,2,chrome],[-64,27,3,graphite],[-29,26,1.4,chrome],[-24,27,7,titanium],[-20,26,1.5,amber],[-15,27,7,graphite],[-11,23,2,chrome]]){
    cyl(scene,r,h,m,0,y,0,64);
  }
  ball(scene,19,graphite,0,0,0);
  cyl(scene,22,6,titanium,0,-9,0,48);
  for(let i=-1;i<2;i+=2) {
    box(scene,7,23,23,3,titanium,20*i,1,0,true);
    cyl(scene,9.4,2.4,graphite,23*i,3,0).rotation.z=Math.PI/2;
    cyl(scene,6.7,2.7,shell,23.5*i,3,0).rotation.z=Math.PI/2;
    cyl(scene,4,3,black,24*i,3,0,6).rotation.z=Math.PI/2;
  }

  // Three layers: chassis, articulated knuckle housings, tactile palm pads.
  const handRoot=new T.Group();
  scene.add(handRoot);
  const shape=new T.Shape(PALM.map(([x,y])=>new T.Vector2(x,y)));
  const palmGeo=new T.ExtrudeGeometry(shape,{depth:12,bevelEnabled:true,bevelThickness:3,bevelSize:2,bevelSegments:4});
  palmGeo.translate(0,0,-9);
  part(handRoot,palmGeo,titanium,0,0,0,true);
  box(handRoot,58,33,14,5,shell,0,19,5,true);
  box(handRoot,61,57,10,4,graphite,0,63,7,true);
  for(let i=0;i<4;i++){
    const x=-32+i*21.5,y=[93,97,94,86][i];
    box(handRoot,19,24,23,5,shell,x,y-10,0,true);
    box(handRoot,14.8,41,7,3,soft,x*.7,61,12,true);
    box(handRoot,15,65,6,2,graphite,x*.78,54,-13);
    for(let j=0;j<2;j++){
      const dx=(j-.5)*6;
      pipe(handRoot,[[x*.4+dx,5,-12],[x*.7+dx,34,-17],[x*.85+dx,65,-17],[x+dx,y,-8]],1.5,j?chrome:soft);
    }
    stud(handRoot,x,y-11,11.6,1.6);
  }
  for(let side of [-1,1]){
    for(let i=0;i<3;i++){
      pipe(handRoot,[[side*(17+3*i),-12,3],[side*(27+2*i),3,4],[side*(33+2*i),23,5],[side*(34+1.7*i),49,7],[side*33,77,0]],1.44,i===1?chrome:graphite);
    }
    stud(handRoot,23*side,12,12);
    stud(handRoot,23*side,26,12);
  }
  for(let i=0;i<8;i++)box(handRoot,2,9,1.2,.4,graphite,-10.5+3*i,20,12);
  // Mobile metacarpal, from the heel of the palm to the pinky knuckle
  const little=box(scene,12,60,12,4,titanium,0,0,0,true);
  const origin=new V(),delta=new V(),up=new V(0,1,0);
  // Optical orientation marks remain legible after each quarter-turn.
  const cubeGroup=new T.Group();cubeGroup.position.fromArray(CUBE.c);
  handRoot.add(cubeGroup);
  const d=CUBE.h*2;
  const block=window.makeCrystal(T,d);cubeGroup.add(block.object);
  const pupil=metal(0x49342a,.38,.26);
  const white=new T.MeshBasicMaterial({color:0xfff3e8,toneMapped:false});
  const face=new T.Group();cubeGroup.add(face);
  for(let i=0;!amberCube && i<4;i++){
    const side=new T.Group();face.add(side);
    side.rotation.y=i*Math.PI/2;
    for(let j=0;j<=i;j++){
      cyl(side,1.26,.1,pupil,(j-i/2)*4.1,0,CUBE.h+.06).rotation.x=Math.PI/2;
      cyl(side,.84,.12,white,(j-i/2)*4.1,0,CUBE.h+.14).rotation.x=Math.PI/2;
    }
  }
  // Segments are oriented from neighbouring joint axes, so hinge pins and
  // split shells follow the flexion plane even when the wrist turns.
  const RADII=[[7,6.3,5.6],[7,6.3,5.6],[7,6.3,5.6],[6.5,5.9,5.3],[8,6.9,6.1]];
  const segments=[];
  for(let c=0;c<5;c++){
    const lengths=c===4?[38,32,27]:sim.geom.FINGERS[c].L;
    for(let k=0;k<3;k++){
      const g=new T.Group();segments.push(g);scene.add(g);
      const r=RADII[c][k], len=lengths[k], distal=k===2;
      cyl(g,r*.78,len,graphite,0,len/2,0,16);
      cyl(g,r*1.23,r*1.86,soft,0,0,0).rotation.z=Math.PI/2;
      box(g,r*2.21,len-r*.95,r*2.05,r*.82,shell,0,len/2,-.27,true);
      if(distal){
        const pad=ball(g,r*1.03,soft,0,len-2,1);
        pad.scale.set(1,1.28,1);
        box(g,r*1.82,len*.55,r*1.33,r*.61,soft,0,len*.76,r*.52);
        box(g,r*1.52,len*.47,r*.56,r*.25,titanium,0,len*.68,-r*.9);
        for(let k=0;k<5;k++)box(g,r*1.58,.46,.61,.2,graphite,0,len-2-k*2,r*1.16);
      } else {
        box(g,r*1.61,len-r*1.82,r*.51,2.4,soft,0,len/2,r*.87);
        for(let j=0;j<3;j++) box(g,r*1.5,.5,1,.19,graphite,0,len/2+(j-1)*2,r*1.07);
      }
      for(let sign of [-1,1]){
        cyl(g,r*.87,.95,titanium,sign*1.115*r,0,0).rotation.z=Math.PI/2;
        cyl(g,r*.53,1.38,black,sign*1.162*r,0,0).rotation.z=Math.PI/2;
        cyl(g,r*.375,1.58,k===0?amber:chrome,sign*1.174*r,0,0).rotation.z=Math.PI/2;
        cyl(g,r*.2,1.7,graphite,sign*1.185*r,0,0,6).rotation.z=Math.PI/2;
      }
      if(!distal)stud(g,0,len*.5,-r*1.08,1.2,-1);
    }
  }
  const ripplePool=[];
  for(let i=0;i<4;i++){
    const m=part(scene,new T.RingGeometry(.981,1,96),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}),0,FLOOR+1,0);
    m.rotation.x=-Math.PI/2;m.visible=false;ripplePool.push(m);
  }
  function placeRipples(S){
    ripplePool.forEach(m=>m.visible=false);
    S.ripples.slice(-4).forEach((r,i)=>{
      const m=ripplePool[i],u=(S.now-r.t0)/1500;
      m.visible=true;m.position.x=r.x;m.position.z=r.z;
      m.scale.setScalar(15+235*(1-(1-u)**3));
      m.material.color.setRGB(...r.c.split(',').map(v=>+v/255));
      m.material.opacity=.34*(1-u)**2;
    });
  }

  const pivot=new V(...PIVOT),euler=new T.Euler(0,0,0,'YXZ');
  const axis=new V(),along=new V(),normal=new V(),ref=new V(),basis=new T.Matrix4();
  let W=1,H=1;
  function placeCamera(S) {
    const F=S.s*S.cam.dist;
    camera.fov=(2*Math.atan(H/(2*F)))/D;
    camera.aspect=W/H;
    camera.setViewOffset(W,H,W/2-S.ax,H/2-S.ay,W,H);
    camera.updateProjectionMatrix();
    euler.set(-S.cam.pitch,-S.cam.yaw,0,'YXZ');
    camera.quaternion.setFromEuler(euler);
    camera.position.set(0,0,S.cam.dist).applyQuaternion(camera.quaternion).add(pivot);
  }
  function placeHand(S){
    const q=S.q;
    const loaded=Math.max(0,Math.min(1,(q[7]-46)/77));
    warm.intensity=10600+loaded*2600;
    block.update(S.cubeA*.02,.36+loaded*.41,amberCube||level===3?2:0,amberCube?3:level);
    pointer.rotation.y=S.cubeA*D;
    handRoot.rotation.set(q[1]*D,0,q[0]*D,'ZYX');
    cubeGroup.rotation.set(-10*D,S.cubeA*D,0,'XYZ');
    origin.fromArray(S.st.chains[3][0]);
    delta.fromArray(S.st.chains[3][1]).sub(origin);
    little.position.copy(origin).addScaledVector(delta,.5);
    little.quaternion.setFromUnitVectors(up,delta.normalize());
    let li=0;
    S.st.chains.forEach((chain,c)=>{
      const start=c===3?1:0;
      for(let k=start;k<chain.length-1;k++){
        const seg=segments[li++];
        seg.position.fromArray(chain[k]);
        along.fromArray(chain[k+1]).sub(seg.position).normalize();
        if(k===start)ref.fromArray(chain[k+2]).sub(seg.position);
        else ref.fromArray(chain[k-1]).sub(seg.position);
        axis.crossVectors(along,ref).normalize();
        if(axis.lengthSq()<.01)axis.set(1,0,0);
        normal.crossVectors(axis,along).normalize();
        basis.makeBasis(axis,along,normal);
        seg.quaternion.setFromRotationMatrix(basis);
      }
    });
    warm.position.set(CUBE.c[0],CUBE.c[1]-8,CUBE.c[2]+10).applyEuler(handRoot.rotation);
  }
  let ratio=Math.min(Math.max(devicePixelRatio||1,1.25),lite?1.8:1.5),slow=0,prev=0;
  function resize(w,h){
    W=Math.max(1,w);H=Math.max(1,h);
    renderer.setPixelRatio(ratio);renderer.setSize(W,H,false);
  }
  const api={resize,render(S){
    placeCamera(S);placeHand(S);placeRipples(S);
    renderer.render(scene,camera);
    if(prev && S.now-prev>42 && S.now-prev<270) slow++;
    prev=S.now;
    if(slow>12 && ratio>1){
      ratio=1;resize(W,H);
    }
  }};
  host.addEventListener('webglcontextlost',e=>{e.preventDefault();sim.detach()});
  sim.attach(api);
})();
