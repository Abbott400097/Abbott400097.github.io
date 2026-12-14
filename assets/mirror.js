/* Single local camera session. No telemetry, raw frames or poses are retained. */
(()=>{
'use strict';
const $=s=>document.querySelector(s),panel=$('#mirror'),start=$('#mirror-start'),canvas=$('#reflection');
const note=$('.mirror-response'),feed=$('.mirror-feed'),video=feed.querySelector('video'),ink=feed.querySelector('canvas');
const T=(en,cn)=>document.documentElement.lang.startsWith('zh')?cn:en;
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
let rig,guide,frame,raf=0,previous=0,began=0,run=null,marks=[];
const play=window.mainHand;
const fragment=()=>{if(location.hash==='#mirror')history.replaceState(null,'',location.pathname+location.search)};
const shot=document.createElement('canvas'),raw=shot.getContext('2d',{alpha:false});
const tracksOff=s=>s?.getTracks().forEach(track=>track.stop());
const message=s=>{if(note.textContent!==s)note.textContent=s};
function stick(c,pts,lineOnly){
 const g=c.getContext('2d'),w=c.width,h=c.height;
 g.clearRect(0,0,w,h);if(!pts)return;
 const at=i=>[w*pts[i].x,h*pts[i].y];
 const draw=(indices,color,r)=>{
   g.beginPath();g.strokeStyle=color;g.lineWidth=r;g.lineCap='round';g.lineJoin='round';
   indices.forEach((i,j)=>j?g.lineTo(...at(i)):g.moveTo(...at(i)));g.stroke();
 };
 const bones=[[0,1,2,3,4],[0,5,6,7,8],[5,9,10,11,12],[9,13,14,15,16],[13,17,18,19,20],[17,0]];
 if(!lineOnly){
  g.save();g.translate(w,0);g.scale(-1,1);
  for(const part of bones){draw(part,'#485876',w*.037);draw(part,'#adbed6',w*.019)}
 }
 for(const part of bones)draw(part,'#a6ffe8',lineOnly?2:1.8);
 pts.forEach((_,i)=>{g.beginPath();g.arc(...at(i),lineOnly?(i%4?3:6):w*.014,0,7);g.fillStyle=i%4?'#fff6e3':'#ffb264';g.fill()});
 if(!lineOnly)g.restore();
}
function resize(){
 if(!panel.open)return;
 const w=canvas.clientWidth,h=canvas.clientHeight;
 if(rig&&w&&h)rig.resize(w,h,Math.min(1.45,devicePixelRatio||1));
}
new ResizeObserver(resize).observe(canvas);
// Articulated preview, used only before the camera starts.
function demonstrate(flexes=[0,0,0,0,0],side='Left',roll=0,yaw=0,dx=0,dy=0) {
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
    if(side==='Right')v.x*=-1;
    v.applyEuler(r);return {x:w.x-v.x-dx,y:w.y-v.y*4/3-dy,z:-v.z}
 });
}
function render(ms){
 if(!panel.open||document.hidden)return;
 raf=requestAnimationFrame(render);
 if(ms-previous<26)return;
 previous=ms;
 const t=reduced.matches?0:(ms-began)/1000;
 if(!run){
   const q=Math.pow((1-Math.cos(t*1.65))*.5,1.5)*.95;
   const fingers=[q*.7,q*.88,q*.93,q,q*.97];
   guide=demonstrate(fingers,'Left',7*Math.sin(t*.83),17*Math.sin(t*1.25));
   frame=retargetHand(guide,'Left');
 }
 if(!frame)return;
 if(rig)rig.render(t,{mirror:frame,gold:Number(document.documentElement.dataset.gold||0)});
 else stick(canvas,guide,false);
 marks.forEach((bar,i)=>{
   const digit=frame.digits[(i+4)%5];
   const amount=Math.min(100,Math.max(0,digit.fold.reduce((a,b)=>a+b,0)* (i===0?54:26)));
   bar.style.setProperty('--read',amount.toFixed(1)+'%');
 });
}
function stop(reason=''){
 const session=run;run=null;
 if(session){
   clearTimeout(session.timer);cancelAnimationFrame(session.poll);
   tracksOff(session.stream);session.worker?.terminate();
   for(const url of session.blobs)URL.revokeObjectURL(url);
 }
 video.pause();video.srcObject=null;feed.hidden=true;stick(ink,null,true);
 raw.clearRect(0,0,shot.width,shot.height);
 note.before(feed);guide=frame=null;retargetHand.reset();delete panel.dataset.camera;delete panel.dataset.tracked;
 start.disabled=false;start.querySelector('span').textContent=T('Enable camera','开启摄像头');
 message(reason);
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
async function begin(){
 if(!panel.open||document.hidden)return;
 if(run){stop(T('Camera off.','摄像头已关闭。'));return}
 if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia||!window.Worker||!window.createImageBitmap){
   message(T('Open the site in a current browser over HTTPS to enable tracking.','请在新版浏览器中通过 HTTPS 打开网站。'));return;
 }
 const session=run={blobs:[]};
 const current=()=>session===run&&(panel.open||session.playing)&&!document.hidden;
 const interrupt=reason=>{
   if(!current())return;
   if(session.playing){play.leave();open()}
   stop(reason);
 };
 const fail=()=>{if(current())interrupt(T('Tracking couldn’t start. Check your connection and try again.','手势识别未能启动，请检查网络后重试。'))};
 message(T('Waiting for camera permission…','正在等待摄像头授权…'));
 start.querySelector('span').textContent=T('Cancel','取消');
 let stream;
 try{
   stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'user'},width:{ideal:640},height:{ideal:480},frameRate:{ideal:30,max:30}},audio:false});
 }catch(e){
   if(current())stop(e.name==='NotAllowedError'?T('Camera blocked. You can keep playing or allow camera access in your browser.','摄像头未授权，可以继续玩抓取，或在浏览器里允许使用摄像头。'):
    e.name==='NotFoundError'?T('No camera found. Connect one and try again.','没有找到摄像头，连接后可以再试。'):
    T('Camera unavailable. Close other camera apps and try again.','摄像头不可用，请关闭其他使用摄像头的应用后再试。'));
   return;
 }
 if(!current()){tracksOff(stream);return}
 session.stream=stream;
 stream.getVideoTracks()[0].onended=()=>{if(current())interrupt(T('Camera disconnected.','摄像头已断开。'))};
 try{
   session.playing=true;fragment();cancelAnimationFrame(raf);
   panel.close();$('.cam-state').prepend(feed);feed.hidden=false;
   retargetHand.reset();play.begin(()=>stop());
   session.timer=setTimeout(fail,60000);
   video.srcObject=stream;await video.play();
   if(!current())return;
   const aspect=video.videoWidth/video.videoHeight||4/3;
   feed.style.aspectRatio=aspect;ink.height=Math.round(ink.width/aspect);
   const files=await workerFiles(session);if(!current())return;
   const worker=session.worker=new Worker(files['tracker.js']);
   let busy=false,lastVideoTime=-1,lastSent=-100;
   let aim;
   shot.width=Math.min(720,video.videoWidth);shot.height=Math.round(shot.width/aspect);
   const loop=async stamp=>{
     if(!current())return;
     session.poll=requestAnimationFrame(loop);
     if(busy||video.readyState<2||video.currentTime===lastVideoTime||stamp-lastSent<37)return;
     aim=play.sample();if(!aim)return;
     session.timer=setTimeout(fail,12000);
     busy=true;lastVideoTime=video.currentTime;lastSent=stamp;
     try{
       raw.drawImage(video,0,0,shot.width,shot.height);
       const image=await createImageBitmap(shot);
       if(!current()){image.close();return}
       worker.postMessage({image,stamp:Math.round(stamp)},[image]);
     }catch{fail()}
   };
   worker.onerror=fail;
   worker.onmessage=({data})=>{
     if(!current())return;
     if(data.failure){console.warn('Hand tracking:',data.failure);fail();return}
     if(data.ready){
       clearTimeout(session.timer);retargetHand.reset();play.loaded();session.poll=requestAnimationFrame(loop);return;
     }
     clearTimeout(session.timer);busy=false;
     const result=retargetHand(data.points,data.label,aspect);
     stick(ink,result?data.points:null,true);
     play.receive(result,data.points,shot,aim);
   };
   worker.postMessage({files});
 }catch{fail()}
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
   try{rig=kineticScene(canvas)}catch{canvas.dataset.flat='1';canvas.width=800;canvas.height=600}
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
 if(document.hidden)deactivate();
 if(!panel.open)return;
 cancelAnimationFrame(raf);
 if(document.hidden)stop(T('Camera off.','摄像头已关闭。'));
 else raf=requestAnimationFrame(render);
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
