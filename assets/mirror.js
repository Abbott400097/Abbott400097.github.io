/* Single local camera session. No telemetry, raw frames or poses are retained. */
(()=>{
'use strict';
const $=s=>document.querySelector(s),panel=$('#mirror'),start=$('#mirror-start');
let canvas=$('#reflection');
const note=$('.mirror-response'),video=$('#mirror video'),practice=createGripPractice(panel);
const videoHome=video.parentNode;
video.defaultMuted=video.muted=video.playsInline=true;
video.setAttribute('webkit-playsinline','');
video.setAttribute('aria-hidden','true');
video.classList.add('hand-input');
const T=(en,cn)=>document.documentElement.lang.startsWith('zh')?cn:en;
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
let rig,frame,rest,raf=0,previous=0,began=0,run=null,marks=[];
const play=window.mainHand;
const example=$('#palm-example'),preview=$('#pose-switch');
let manual=null,flex=0;
function labelPreview(){
 const label=manual===1?T('Open hand','演示张手'):T('Show grip','演示握拳');
 preview.querySelector('span').textContent=label;
}
preview.onclick=()=>{
  manual=manual===1?0:1;labelPreview();
  document.dispatchEvent(new CustomEvent('studio-tone',{detail:{name:manual?'close':'release'}}));
};
const fragment=()=>{if(location.hash==='#mirror')history.replaceState(null,'',location.pathname+location.search)};
const shot=document.createElement('canvas'),raw=shot.getContext('2d',{alpha:false});
const tracksOff=s=>s?.getTracks().forEach(track=>track.stop());
const message=s=>{if(note.textContent!==s)note.textContent=s};
function resize(){
 if(!panel.open)return;
 const w=canvas.clientWidth,h=canvas.clientHeight;
 if(!w||!h)return;
 const ratio=Math.min(1.45,devicePixelRatio||1);
 if(rig)rig.resize(w,h,ratio);
 else if(canvas.dataset.flat){canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)}
}
const observer=new ResizeObserver(resize);observer.observe(canvas);
// Articulated preview, used only before the camera starts.
function demonstrate(flexes=[0,0,0,0,0],side='Right',roll=0,yaw=0,dx=0,dy=0) {
 const T=THREE,V=T.Vector3;
 const w=new V(.5,.73,0);
 const points = [new V(0,0,0)];
 const d=Math.PI/180, r=new T.Euler(0,yaw*d,roll*d,'ZYX');
 const starts=[[-.07,.059,.021],[-.079,.201,0],[-.022,.22,0],[.034,.205,0],[.088,.19,0]];
 const lengths=[[.078,.067,.052],[.099,.059,.056],[.11,.064,.058],[.101,.059,.053],[.085,.05,.045]];
 for(let i=0;i<5;i++){
   const f=flexes[i],s=i===0?50-f*58:[0,16,4,-6,-20][i]*(1-f);
   const point=new V(...starts[i]);points.push(point.clone());
   const tilt=(i===0?13+f*25:4+f*69)*d;
   const pose=new T.Quaternion().setFromEuler(new T.Euler(tilt,i===0?1.05:0,s*d,'ZXY'));
   lengths[i].forEach((length,j)=>{
      if(j>0)pose.multiply(new T.Quaternion().setFromAxisAngle(new V(1,0,0),d*(i===0?(j===1?26:31):(j===1?95:65))*f));
      point.add(new V(0,length,0).applyQuaternion(pose));points.push(point.clone());
   });
 }
 return points.map(v=>{
    if(side==='Left')v.x*=-1;
    v.applyEuler(r);return {x:w.x-v.x-dx,y:w.y-v.y*4/3-dy,z:-v.z}
 });
}
function render(ms){
 if(!panel.open||document.hidden)return;
 raf=requestAnimationFrame(render);
 if(ms-previous<26)return;
 previous=ms;
 const t=reduced.matches?0:(ms-began)/1000;
 if(!run?.stream){
   // Hold the two poses long enough to copy. The example can also be
   // stepped manually, including when reduced motion is enabled.
   const phase=t%6.8,clamp=x=>Math.max(0,Math.min(1,x));
   const cycle=clamp((phase-3.2)/1.02)-clamp((phase-5.45)/.96);
   const goal=manual??cycle*cycle*(3-2*cycle);
   flex=reduced.matches?goal:flex+.29*(goal-flex);
   const fingers=[.80,.93,.96,1,.98].map((amount,i)=>amount*clamp(flex+(i-2)*flex*(1-flex)*.15));
   const guide=demonstrate(fingers,'Right',1.8*Math.sin(t*.85),4*Math.sin(t*1.25),0,-.06+.085*flex);
   paintPalmGuide(example,guide,flex,document.documentElement.lang.startsWith('zh'));
   practice.example(guide);
   frame=retargetHand(guide,'Right');
 }
 if(!frame)return;
 if(rig)rig.render(t,{mirror:frame,gold:Number(document.documentElement.dataset.gold||0)});
 else drawPracticeArm(canvas,frame,Number(document.documentElement.dataset.gold||0));
 marks.forEach((bar,i)=>{
   const digit=frame.digits[(i+4)%5];
   const amount=Math.min(100,Math.max(0,digit.fold.reduce((a,b)=>a+b,0)* (i===0?54:26)));
   bar.style.setProperty('--read',amount.toFixed(1)+'%');
 });
}
function stop(reason=''){
 const session=run;run=null;
 if(session){
   clearTimeout(session.timer);clearTimeout(session.transition);clearTimeout(session.idle);
   cancelAnimationFrame(session.poll);
   tracksOff(session.stream);session.worker?.terminate();session.abort.abort();
   try{session.tracker?.close()}catch{}
   for(const url of session.blobs)URL.revokeObjectURL(url);
 }
 video.pause();video.srcObject=null;
 if(video.parentNode!==videoHome)videoHome.insertBefore(video,$('#palm-skeleton'));
 raw.clearRect(0,0,shot.width,shot.height);
 frame=rest=null;manual=null;flex=0;labelPreview();retargetHand.reset();practice.end();
 start.disabled=false;start.querySelector('span').textContent=T('Enable camera','开启摄像头');
 message(reason);
 if(panel.open){began=performance.now();resize();start.focus({preventScroll:true})}
}
async function workerFiles(session){
 const files={};
 const names=['tracker.js','vision_bundle.js','vision_wasm_internal.js','vision_wasm_internal.wasm','vision_wasm_nosimd_internal.js','vision_wasm_nosimd_internal.wasm','hand.task'];
 for(const name of names){
  if(session!==run)return;
  const el=document.getElementById('packed-'+name);
  if(!el){
   files[name]=new URL('assets/vision/'+name,document.baseURI).href;
   continue;
  }
  const bin=atob(el.textContent),bytes=new Uint8Array(bin.length);
  for(let k=0;k<bin.length;k++)bytes[k]=bin.charCodeAt(k);
  const mime=name.endsWith('.js')?'text/javascript':name.endsWith('.wasm')?'application/wasm':'application/octet-stream';
  const unpack=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  const data=await new Response(unpack).arrayBuffer();
  if(session!==run)return;
  const file=new Blob([data],{type:mime});
  if(name==='tracker.js'){files[name]=URL.createObjectURL(file);session.blobs.push(files[name])}
  else files[name]=file;
 }
 return files;
}
// iOS and some embedded browsers expose Workers without all the canvas APIs
// used by MediaPipe. Use the same local CPU model with a real DOM canvas there.
async function localTracker(session,files){
 const url=name=>{
   if(files[name] instanceof Blob){
     files[name]=URL.createObjectURL(files[name]);session.blobs.push(files[name]);
   }
   return files[name];
 };
 if(!window.handVision){
   const script=document.createElement('script');
   try{
     await new Promise((resolve,reject)=>{
       script.onload=resolve;script.onerror=()=>reject(Error('Vision runtime unavailable'));
       script.src=url('vision_bundle.js');document.head.append(script);
     });
   }finally{script.remove()}
 }
 if(session!==run)return;
 const {FilesetResolver,HandLandmarker}=window.handVision;
 const simd=await FilesetResolver.isSimdSupported();
 const key='vision_wasm_'+(simd?'':'nosimd_')+'internal';
 const response=await fetch(url('hand.task'),{signal:session.abort.signal});
 if(!response.ok)throw Error('Hand model unavailable ('+response.status+')');
 const modelAssetBuffer=new Uint8Array(await response.arrayBuffer());
 if(session!==run)return;
 const tracker=await HandLandmarker.createFromOptions({
   wasmLoaderPath:url(key+'.js'),wasmBinaryPath:url(key+'.wasm')
 },{
   canvas:document.createElement('canvas'),
   baseOptions:{modelAssetBuffer,delegate:'CPU'},runningMode:'VIDEO',
   numHands:1,minTrackingConfidence:.52,minHandDetectionConfidence:.53,minHandPresenceConfidence:.52
 });
 if(session!==run){tracker.close();return}
 return tracker;
}
async function begin(){
 if(!panel.open||document.hidden)return;
 if(run){stop(T('Camera off.','摄像头已关闭。'));return}
 if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia){
   message(T('Open this HTTPS page directly in Safari or Chrome to use the camera.','请在 Safari 或 Chrome 中直接打开本页的 HTTPS 链接。'));return;
 }
 const session=run={blobs:[],abort:new AbortController()};
 const current=()=>session===run&&(panel.open||session.playing)&&!document.hidden;
 const interrupt=reason=>{
   if(!current())return;
   if(session.playing){play.leave();open()}
   stop(reason);
   start.querySelector('span').textContent=T('Try again','重试');
 };
 const playbackFailed=()=>interrupt(T('Camera preview paused. Tap Try again to reconnect.','摄像头画面已暂停，请点「重试」重新连接。'));
 const modelFailed=error=>{
   if(!current())return;
   console.warn('Local hand tracking:',error?.message||'initialization timeout');
   interrupt(/fetch|load|network|unavailable|timeout/i.test(error?.message||'timeout')?
     T('The hand model didn’t load. Check your connection and tap Try again.','手势模型加载失败，请检查网络并重试。'):
     T('The hand model couldn’t run. Retry in an up-to-date Safari or Chrome, or play by tapping.','手势模型运行失败，请在新版 Safari 或 Chrome 中重试，或用触屏玩。'));
 };
 message(T('Waiting for camera permission…','正在等待摄像头授权…'));
 start.querySelector('span').textContent=T('Cancel','取消');
 let stream;
 try{
   const camera=video=>navigator.mediaDevices.getUserMedia({video,audio:false});
   try{
     stream=await camera({facingMode:{ideal:'user'},width:{ideal:640},height:{ideal:480},frameRate:{ideal:30}});
   }catch(e){
     if(!current()||!['OverconstrainedError','TypeError'].includes(e.name))throw e;
     stream=await camera({facingMode:'user'});
   }
 }catch(e){
   if(session===run&&document.hidden){stop();return}
   interrupt(e.name==='NotAllowedError'?T('Camera blocked. Allow camera access in this site’s settings and try again.','摄像头未授权。请在浏览器的网站设置中允许使用摄像头，再点「重试」。'):
    e.name==='NotFoundError'?T('No camera found. Connect one and try again.','没有找到摄像头，连接后可以再试。'):
    T('Camera unavailable. Close other camera apps and try again.','摄像头不可用，请关闭其他使用摄像头的应用后再试。'));
   return;
 }
 if(!current()){tracksOff(stream);if(session===run)stop();return}
 session.stream=stream;
 const track=stream.getVideoTracks()[0];
 if(!track||track.readyState==='ended'){playbackFailed();return}
 track.onended=()=>interrupt(T('Camera disconnected. Tap Try again.','摄像头已断开，请点「重试」。'));
 retargetHand.reset();
 rest=frame=retargetHand(demonstrate(),'Right');
 retargetHand.reset();practice.start();resize();message('');
 session.timer=setTimeout(playbackFailed,12000);
 try{
   video.srcObject=stream;await video.play();
 }catch{playbackFailed();return}
 if(!current())return;
 clearTimeout(session.timer);
 session.timer=setTimeout(modelFailed,75000);
 let files,aspect,busy=false,started=false,lastVideoTime=-1,lastSent=-100,aim;
 function fitCamera(){
   const w=video.videoWidth||640,h=video.videoHeight||480,scale=Math.min(1,720/Math.max(w,h));
   aspect=w/h;shot.width=Math.round(w*scale);shot.height=Math.round(h*scale);
 }
 function waitForHand(){
   clearTimeout(session.idle);
   session.idle=setTimeout(()=>interrupt(T('No hand detected. Camera stopped.','长时间未检测到手，摄像头已关闭。')),60000);
 }
 function resume(){
   if(session.resuming||!current())return;
   session.resuming=true;
   video.play().catch(playbackFailed).finally(()=>{session.resuming=false});
 }
 function enterGame(){
   if(!current()||!panel.open)return;
   session.playing=true;fragment();cancelAnimationFrame(raf);
   // WebKit may pause a video when its dialog becomes display:none.
   // Keep the input in the active scene without showing a second preview.
   $('.hero').append(video);
   panel.close();practice.end();frame=rest=null;
   retargetHand.reset();play.begin(()=>stop());
   if(!current())return;
   resume();play.loaded();
 }
 function ready(){
   if(!current())return;
   clearTimeout(session.timer);busy=false;
   if(!started){
     started=true;fitCamera();retargetHand.reset();
     practice.loaded(shot.width,shot.height);waitForHand();
     session.poll=requestAnimationFrame(loop);
   }
   session.lastFrame=performance.now();
 }
 function receive(data){
   clearTimeout(session.timer);busy=false;
   // Never apply the final practice exposure to the first real catch.
   if(session.playing&&aim.practice)return;
   const result=retargetHand(data.points,data.label,aspect);
   if(session.playing){play.receive(result,null,null,aim);return}
   const pose=performance.now()-aim.time<=800?result:null;
   if(pose&&!session.transition)waitForHand();
   if(pose||!panel.hasAttribute('data-tracked'))frame=pose||rest;
   if(practice.read(pose,data.points,aim.time)){
     clearTimeout(session.idle);
     session.transition=setTimeout(enterGame,1850);
   }
 }
 async function useLocal(){
   if(!current()||session.local)return;
   session.local=true;busy=true;
   session.worker?.terminate();session.worker=null;
   clearTimeout(session.timer);session.timer=setTimeout(modelFailed,75000);
   try{
     session.tracker=await localTracker(session,files);
     if(session.tracker)ready();
   }catch(error){modelFailed(error)}
 }
 async function loop(stamp){
   if(!current())return;
   session.poll=requestAnimationFrame(loop);
   if(busy)return;
   if(stamp-session.lastFrame>10000){playbackFailed();return}
   if(video.paused){resume();return}
   if(video.readyState<2||!video.videoWidth||!video.videoHeight||video.currentTime===lastVideoTime||stamp-lastSent<(session.local?58:37))return;
   aim=session.playing?play.sample():{practice:true,time:performance.now()};
   // A game animation may temporarily stop accepting exposures.
   session.lastFrame=stamp;
   if(!aim)return;
   if(Math.abs(video.videoWidth/video.videoHeight-aspect)>.001){
     fitCamera();
     if(!session.playing)practice.resize(shot.width,shot.height);
   }
   busy=true;lastVideoTime=video.currentTime;lastSent=stamp;
   try{
     raw.drawImage(video,0,0,shot.width,shot.height);
     if(session.tracker){
       const result=session.tracker.detectForVideo(shot,Math.round(stamp));
       receive({points:result.landmarks[0]||null,label:result.handedness[0]?.[0]?.categoryName});
     }else{
       session.timer=setTimeout(useLocal,12000);
       const image=await createImageBitmap(shot);
       if(!current()||session.local){image.close();return}
       try{session.worker.postMessage({image,stamp:Math.round(stamp)},[image])}
       catch(error){image.close();throw error}
     }
   }catch(error){
     if(session.local)modelFailed(error);else useLocal();
   }finally{raw.clearRect(0,0,shot.width,shot.height)}
 }
 try{files=await workerFiles(session)}catch(error){modelFailed(error);return}
 if(!current())return;
 const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 if(ios||!window.Worker||!window.createImageBitmap||!window.OffscreenCanvas){useLocal();return}
 try{
   const worker=session.worker=new Worker(files['tracker.js']);
   worker.onerror=e=>{e.preventDefault();useLocal()};
   worker.onmessageerror=useLocal;
   worker.onmessage=({data})=>{
     if(!current()||session.worker!==worker)return;
     if(data.failure){useLocal();return}
     if(data.ready){ready();return}
     receive(data);
   };
   clearTimeout(session.timer);session.timer=setTimeout(useLocal,45000);
   worker.postMessage({files});
 }catch{useLocal()}
}
function open(){
 if(panel.open)return;
 play.leave();
 for(const el of document.querySelectorAll('dialog[open]'))el.close();
 panel.showModal();panel.scrollTop=0;began=performance.now();previous=0;
 stop();start.focus({preventScroll:true});
 const scales=$('.mirror-scales');scales.replaceChildren();
 marks=T(['Thumb','Index','Middle','Ring','Little'],['拇指','食指','中指','无名指','小指']).map(label=>{
   const d=document.createElement('div');d.textContent=label;scales.append(d);return d.appendChild(document.createElement('i'));
 });
 if(!rig&&!canvas.dataset.flat){
   try{rig=kineticScene(canvas)}catch{
     // A failed WebGL context can leave its canvas unavailable to Canvas2D.
     const flat=canvas.cloneNode(false);observer.unobserve(canvas);canvas.replaceWith(flat);canvas=flat;
     canvas.dataset.flat='1';observer.observe(canvas);
   }
 }
 resize();cancelAnimationFrame(raf);raf=requestAnimationFrame(render);
}
function exit(){
 if(panel.open||run?.playing)return;
 stop();cancelAnimationFrame(raf);fragment();
}
start.onclick=begin;
panel.addEventListener('close',exit);
function deactivate(){
 if(run?.playing)play.leave();
 else if(run)stop(T('Camera off.','摄像头已关闭。'));
}
window.addEventListener('pagehide',()=>{deactivate();if(panel.open)panel.close()});
new MutationObserver(()=>{
 if(run?.playing&&document.querySelector('dialog[open]'))play.leave();
}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
document.addEventListener('visibilitychange',()=>{
 // A native permission prompt can briefly hide the page before capture.
 if(document.hidden&&run?.stream)deactivate();
 if(!panel.open)return;
 cancelAnimationFrame(raf);
 if(!document.hidden)raf=requestAnimationFrame(render);
});
$('#mirror-invite').onclick=open;
$('#mirror-lab').onclick=()=>{
 if(location.hash==='#simulator')history.replaceState(null,'',location.pathname+location.search);
 open();
};
window.openMirror=open;
function route(){if(location.hash==='#mirror')open();else if(panel.open)panel.close();else if(run?.playing)play.leave()}
window.addEventListener('hashchange',route);route();
})();
