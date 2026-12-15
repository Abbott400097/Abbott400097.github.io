/* A deterministic motion plate. Every transform is a function of the playhead,
   including the instant of separation. Scrubbing backwards retraces the cut. */
window.motionSculpture=function(canvas){
 'use strict';
 const T=window.THREE, V=T.Vector3, D=Math.PI/180;
 const clamp=v=>Math.min(1,Math.max(0,v));
 const smooth=v=>{const x=clamp(v);return x*x*(3-2*x)};
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,powerPreference:'high-performance'});
 if(!gl||gl.isContextLost())throw new Error('WebGL 2 unavailable');
 const gpu=new T.WebGLRenderer({canvas,context:gl,alpha:true});
 gpu.toneMapping=T.ACESFilmicToneMapping;
 gpu.setClearColor(0,0);
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(21,1/1.28,70,1600);
 const world=new T.Group(),cameraBase=new T.Quaternion().setFromAxisAngle(new V(0,0,1),-54*D);
 world.quaternion.copy(cameraBase);scene.add(world);
 const origin=new V(-4,-4,0).applyQuaternion(cameraBase);
 let released=false,hdr,rig,glass;
 function dispose(){
   if(released)return;
   released=true;
   const mats=new Set();
   scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();mats.add(o.material)}});
   for(const m of mats)m.dispose();
   hdr?.dispose();scene.clear();gpu.dispose();gpu.forceContextLoss();
 }
 try{
   // At this viewing distance a single radius segment suffices on tiny pins.
   // Preserve all joints, separate materials and routing of the tendon cables.
   const slim={...T,
     CylinderGeometry:class extends T.CylinderGeometry{
       constructor(a,b,h,n){super(a,b,h,Math.min(n,a>15?36:a>5?19:a>2?13:8))}
     },
     RoundedBoxGeometry:class extends T.RoundedBoxGeometry{
       constructor(w,h,d,n,r){super(w,h,d,1,r)}
     },
     TubeGeometry:class extends T.TubeGeometry{
       constructor(c,n,r){super(c,Math.ceil(n*.7),r,6,false)}
     }
   };
   rig=buildManipulator(slim);glass=makeCrystal(T,38);
   world.add(rig.model,glass.object);
   // Pack the metal finishes as vertex attributes. Each articulated link now
   // costs one opaque draw independently of the number of pins and panels.
   const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:1});
   metal.onBeforeCompile=s=>{
     s.vertexShader='attribute vec2 finish; varying vec2 alloy;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nalloy=finish;');
     s.fragmentShader='varying vec2 alloy;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=alloy.x;').replace('#include <metalnessmap_fragment>','float metalnessFactor=alloy.y;');
   };
   const old=new Set(),links=[];
   rig.model.traverse(node=>{if(node.children.some(o=>o.isMesh))links.push(node)});
   for(const node of links){
     const pieces=[];
     for(const o of [...node.children]){
       if(!o.isMesh||!o.material.isMeshStandardMaterial)continue;
       const m=o.material,g=o.geometry,n=g.attributes.position.count;
       const colors=new Float32Array(n*3),finish=new Float32Array(n*2);
       for(let i=0;i<n;i++){
         m.color.toArray(colors,i*3);finish[2*i]=m.roughness;finish[2*i+1]=m.metalness;
       }
       g.deleteAttribute('uv');
       g.setAttribute('color',new T.BufferAttribute(colors,3));
       g.setAttribute('finish',new T.BufferAttribute(finish,2));
       pieces.push(g);old.add(m);node.remove(o);
     }
     if(!pieces.length)continue;
     node.add(new T.Mesh(T.mergeGeometries(pieces,false),metal));
     pieces.forEach(g=>g.dispose());
   }
   old.forEach(m=>m.dispose());
   // Analytic studio cards reflected in the metal. Prefilter once per viewer.
   const w=256,h=128,pixels=new Float32Array(w*h*4);
   for(let j=0;j<h;j++)for(let i=0;i<w;i++){
     const u=i/w,v=j/h,k=4*(j*w+i);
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
   panorama.mapping=T.EquirectangularReflectionMapping;panorama.needsUpdate=true;
   const pm=new T.PMREMGenerator(gpu);
   try{hdr=pm.fromEquirectangular(panorama)}finally{pm.dispose();panorama.dispose()}
   scene.environment=hdr.texture;scene.environmentIntensity=.78;
   scene.environmentRotation.z=-54*D;
 }catch(err){dispose();throw err}
 const {model,wrist,fore,fingers,pose}=rig,cube=glass.object;
 const sun=(c,v,x,y,z)=>{const l=new T.DirectionalLight(c,v);l.position.set(x,y,z);world.add(l)};
 sun(0xe0ebff,1.85,-230,365,220);sun(0x6ca5ff,3.24,50,200,-160);sun(0x889ece,.72,-200,-138,22);
 const amber=new T.PointLight(0xff6411,40000,180,2);
 world.add(amber,new T.HemisphereLight(0xcfdcf9,0x16213b,.22));
 const p=new V(),center=new V(),orientation=new T.Quaternion(),rot=new T.Euler();
 const down=new V(0,-1,0).applyQuaternion(cameraBase.clone().invert());
 function resize(w,h,dpr=1){
   if(released||w<1||h<1)return;
   const ratio=Math.min(2,Math.max(1.32,dpr),Math.sqrt(670000/(w*h)));
   gpu.setSize(Math.round(w*ratio),Math.round(h*ratio),false);
   camera.aspect=w/h;
   camera.fov=2*Math.atan(280*h/w/(2*890))/D;
   camera.zoom=1.056;camera.updateProjectionMatrix();
 }
 function render(q,turn=0,tilt=0,perfect=false){
   if(released)return;
   if(gl.isContextLost())throw new Error('WebGL context lost');
   const stop=Math.min(Math.max(q,0),1),u=clamp((q-1)/.8);
   const phase=stop*(1+stop-stop*stop);
   const t=.2+1.55*phase+.79*u*u;
   const release=smooth(u/.71),grip=phase*(1-.78*release),roll=-39+26*phase-11*release;
   const yaw=91+10*Math.sin(.5*t)+roll;
   const angle=67.4+3*Math.cos(.64*t)-9*grip-5*release;
   model.rotation.set(12*D,-11*D,0,'YXZ');
   model.rotateZ(angle*D);model.rotateY(yaw*D);
   const y=-53.6+5*Math.sin(t*.9)+4*Math.sin(grip*Math.PI);
   model.position.set(12,y,0).sub(p.set(0,75,10).applyQuaternion(model.quaternion));
   fore.rotation.z=-9*D;
   pose(t,grip,0,-.6,roll,0);
   const seat=smooth((grip-.54)/.46);
   fingers[2].planes[0].rotation.x-=7.6*D*seat;
   fingers[1].planes[0].rotation.x+=1.23*D*seat;
   fingers[4].base.rotation.z+=.198*smooth((phase-.52)/.29)+.123*smooth(u/.18)*(1-smooth((u-.21)/.106));
   fingers[4].planes[0].rotation.x+=.033*seat+.061*smooth((phase-.67)/.16)*(1-smooth((phase-.84)/.14));
   fingers[4].planes[1].rotation.x+=.094*seat;
   orientation.copy(model.quaternion).multiply(wrist.quaternion);
   // A fixed size block seats between the thumb pad and the two long digits.
   const meet=smooth((phase-.05)/.9);
   center.set(-3,92,73);
   // Rotate around the lower forward edge resting on the thumb. At release
   // both linear and angular velocity continue tangent to the same arc.
   const arc=clamp(u/.58),air=Math.max(0,u/.58-1);
   const theta=1.42*arc*arc*(1.6-.6*arc),flight=1.42*1.4*air;
   const a=Math.cos(theta),b=Math.sin(theta);
   center.y+=19*(a+b-1+flight*(a-b));
   center.z+=19*(1+b-a+flight*(b+a));
   center.x-=14*release;
   center.applyQuaternion(orientation).add(model.position);
   cube.position.set(-5+6*Math.sin(.67*t),74+7*Math.sin(t*1.16),6+10*Math.sin(.74*t));
   cube.position.lerp(center,meet).addScaledVector(down,355*air*air);
   cube.rotation.set(.07+.41*phase,.09+.85*phase,.37-.05*phase);
   cube.quaternion.slerp(orientation,smooth(phase/.84));
   cube.rotateX(theta+flight);
   // A Perfect replay uses the hero's fully cut gold crystal throughout.
   // Set both uniforms every frame so changing takes clears the finish.
   glass.update(t,.31+.57*grip,perfect?2:0,perfect?3:0);
   amber.color.setHex(perfect?0xffbd2d:0xff6411);
   amber.position.copy(cube.position);amber.position.y-=15;amber.position.z+=5;
   amber.intensity=51000-35200*grip;
   // Orbit about the fixed optical centre so changing view preserves contact.
   camera.quaternion.setFromEuler(rot.set(tilt*.225,turn*.49,0,'YXZ'));
   camera.position.set(0,0,890).applyQuaternion(camera.quaternion).add(origin);
   gpu.render(scene,camera);
   cube.getWorldPosition(p).project(camera);
   return {x:(1+p.x)*.5,y:(1-p.y)*.5};
 }
 resize(canvas.clientWidth||410,canvas.clientHeight||525,devicePixelRatio||1);
 return {render,resize,dispose};
};
