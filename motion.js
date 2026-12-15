(() => {
'use strict';
const $=s=>document.querySelector(s), root=document.documentElement;
const hero=$('.hero'), host=$('#engine'), stage=$('.stage-main'), pad=$('.touch'), back=$('#backstop');
const gripButton=$('#catch'), scanButton=$('#scan'), pause=$('#freeze'), audio=$('#audio');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const options=new URLSearchParams(location.search);
const clock=$('.oscillo'),hint=$('#hint'),mast=$('.mast');
const keys=Array.from({length:20},()=>clock.appendChild(document.createElement('i')));
const sky=starfield($('#cosmos'),$('#near-dust'));
const dots=['Dexterous manipulation','Robot learning','Vision, language & action','Teleoperation','Policy memory','Embodied AI','Simulation'];
const zhDots=['灵巧操作','机器人学习','视觉语言动作模型','遥操作','策略记忆','具身智能','机器人仿真'];
const lang=()=>root.lang.startsWith('zh');
const T=(en,cn)=>lang()?cn:en;
const state={x:0,y:0,roll:0,spin:0,swirl:0,grip:0,scan:0,impulse:0,light:false,scroll:0,arrival:!reduce.matches};
let x=0,y=0,roll=0,spin=0,grip=0,scan=0,swirl=0,drag=null,raf=0,freeze=reduce.matches;
let t=.1,last=0,visible=true,need=2,engine=null,frames=null,frameIndex='',lastSky=0;
let W,H,w,h,ax,ay,bar,dpr=1,baseline=0,frameCost=0,elapsed=0;
let manual=null,poseStart=0,homeAge=null,poseReady=false;
const resetHand=$('#reset-hand');
let guided=!freeze;
if(guided)state.grip=.48;
function greeting(){
 const open=Math.max(0,Math.min(1,(t-.1)/.87));
 const contact=Math.max(0,Math.min(1,(state.scroll-.04)/.37));
 return Math.max(.48*(1-open*open*(3-2*open)),contact*contact*(3-2*contact));
}
// The waveform shows the visitor's preference even before the first gesture.
// Music has a separate switch. No audio graph is needed on a silent visit.
const sound=window.portfolioSound(),music=$('#music');
let fx=true,score=false,ready=false;
try{fx=localStorage.getItem('bl2-fx')!=='off'}catch{}
audio.setAttribute('aria-pressed',String(fx));
if(!window.AudioContext&&!window.webkitAudioContext)audio.hidden=music.hidden=true;
function syncAudio(){
 audio.setAttribute('aria-pressed',String(fx));
 music.setAttribute('aria-pressed',String(score));
 if(!sound.enable(fx||score,fx)){ready=false;audio.hidden=music.hidden=true;return}
 ready=fx||score;
 sound.music(score);
}
function armAudio(e){
 if(!e.isTrusted||(!fx&&!score)||e.button>0||e.isPrimary===false||e.metaKey||e.ctrlKey||e.altKey)return;
 if(e.type==='keydown'&&(e.repeat||e.isComposing||['Shift','Alt','Meta','Control','CapsLock'].includes(e.key)))return;
 // The switches apply their own state on click, including first-click mute.
 if(audio.contains(e.target)||music.contains(e.target))return;
 if(ready)sound.resume();
 else syncAudio();
}
// Run before component handlers, wherever the visitor starts. Touch may
// need a second resume on release. Hover never queues a burst of stale notes.
for(const type of ['pointerdown','pointerup','touchend','keydown','click']){
 document.addEventListener(type,armAudio,{capture:true,passive:true});
}
function instrument(){
 if(!fx)return false;
 if(!ready&&navigator.userActivation?.hasBeenActive)syncAudio();
 return ready;
}
const tone=(...args)=>{if(instrument())sound.tone(...args)};
const cue=(name,n,pan)=>{if(instrument())sound.cue(name,n,pan)};
document.addEventListener('studio-tone',e=>{
 const {name,level,pan}=e.detail||{};
 if(typeof name==='string')cue(name,level,pan);
});
audio.onclick=()=>{
 fx=!fx;
 try{localStorage.setItem('bl2-fx',fx?'on':'off')}catch{}
 syncAudio();cue('on');
};
music.onclick=()=>{score=!score;syncAudio()};
$('#mirror-start').addEventListener('click',()=>cue('view'),true);
document.querySelectorAll('nav a,.ctas a,.under,.folio-arrow').forEach(a=>a.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')cue('tick')}));
const hand=window.createHandPilot({hero,refresh,game:()=>game,webgl:()=>!!engine,cue});
const game=window.orbitGame({hand,instrument,
  hero,pad,currentGrip:()=>state.grip,labelsChanged:labels,deck:$('.control-deck'),locale:lang,quiet:()=>reduce.matches||freeze,tone,cue,refresh,
  move(action){
    guided=false;drag=null;orbitPointer=orbitPress=null;homeAge=null;sky.leave();x=0;y=0;roll=0;
    manual=null;grip=Number(action==='caught');
    // A frozen game must land directly on the matching idle pose. Otherwise
    // the rim can move out from under a key-selected lane after game exit.
    if(action==='inspect'||action==='exit'){
      if(freeze||reduce.matches)state.grip=0;
      else manual={from:state.grip,to:0,age:0,duration:.72};
    }
    if(action==='open'&&frames&&!reduce.matches)loadSpill();
    if(action==='open')spin+=Math.PI*.18;
    if(action==='caught'||action==='miss')pulse();
    labels();refresh();
  }
});
window.mainHand={
 begin(stop){guided=false;scan=0;state.scan=0;last=0;hand.begin(stop)},
 sample:hand.exposure, receive:hand.input, loaded:hand.loaded,
 leave(){if(hand.live)game.leave(false)}
};
let orbitPress=null,orbitPointer=null,cubeX=0,cubeY=0;
state.hoverOrbit=state.pinnedOrbit=-1;
function orbitIndex(e,moving=false,keep=false){
 if(game.locked()||e.target!==pad&&e.target.closest('a,button,.bio,.base,#name'))return -1;
 const r=hero.getBoundingClientRect(),u=e.clientX-r.left,v=e.clientY-r.top;
 const p=pad.getBoundingClientRect();
 if(Math.hypot(u-cubeX,v-cubeY)<w*.072||Math.hypot(e.clientX-p.left-p.width/2,e.clientY-p.top-p.height/2)<w*.028)return -1;
 const i=sky.pick(u,v,keep?state.hoverOrbit:-1,moving);
 if(moving){
   sky.steer(i,u,v,e.timeStamp,freeze||reduce.matches);
   if(i>=0&&(freeze||reduce.matches))refresh();
   if(i>=0&&i!==state.hoverOrbit)cue('tick');
 }
 return i;
}
function orbitLabel(){
 const i=state.hoverOrbit<0?state.pinnedOrbit:state.hoverOrbit;
 hero.classList.toggle('orbit-over',state.hoverOrbit>=0&&!game.locked());
 if(i<0||game.locked()){
   $('#hint span').textContent=grip?T('Tap to release','轻点松开'):T('Drag to orbit · Tap to grasp','拖动旋转 · 轻点抓取');
 }else{
   $('#hint span').textContent=T('Orbit ','轨道 ')+String(i+1).padStart(2,'0')+' · '+
    (state.pinnedOrbit===i?T('Selected','已选中'):freeze||reduce.matches?T('Select','点选'):T('Move to spin','移动旋转'));
 }
}
function hoverLane(i){
 if(i<0)sky.leave();
 if(i===state.hoverOrbit)return;
 state.hoverOrbit=i;orbitLabel();refresh();
}
function selectLane(index){
 state.pinnedOrbit=index;
 if(index<0)delete hero.dataset.orbit;
 else{hero.dataset.orbit=index+1;tone(392*2**([0,2,4,7,9][index]/12),.028,.46,1.003)}
 orbitLabel();refresh();
}
hero.addEventListener('pointerdown',e=>{
 if(e.button!==0||!e.isPrimary)return;
 orbitPointer=null;
 const lane=orbitIndex(e,false,e.pointerType!=='touch');
 orbitPress=lane<0?null:{lane,id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp,touch:e.pointerType==='touch',spinning:false};
 if(orbitPress&&e.target!==pad)hero.setPointerCapture(e.pointerId);
},true);
hero.addEventListener('pointermove',e=>{
 if(!e.isPrimary)return;
 const hold=orbitPress;
 if(hold&&e.pointerId===hold.id){
   const u=e.clientX-hold.x,v=e.clientY-hold.y;
   if(hold.spinning||Math.hypot(u,v)>6){
     // A horizontal stroke on a ring spins that bearing, even if the
     // fingertip crosses another ring. Vertical gestures stay native.
     if(hold.touch&&!game.locked()&&(hold.spinning||Math.abs(u)>Math.abs(v)*1.12)){
       const rect=hero.getBoundingClientRect(),still=freeze||reduce.matches;
       if(!hold.spinning){
         hold.spinning=true;drag=null;guided=false;
         sky.steer(hold.lane,hold.x-rect.left,hold.y-rect.top,hold.time,still,true);
         hoverLane(hold.lane);cue('tick');
       }
       sky.steer(hold.lane,e.clientX-rect.left,e.clientY-rect.top,e.timeStamp,still,true);
       refresh();return;
     }
     if(hold.touch)drag=null;
     orbitPress=null;
   }else if(hold.touch)return;
 }
 orbitPointer=e.pointerType!=='touch'&&!drag&&!game.locked()&&e.target!==null&&(e.target===pad||!e.target.closest('a,button,.bio,.base,#name'))?
   {target:e.target,clientX:e.clientX,clientY:e.clientY}:null;
 hoverLane(orbitPointer?orbitIndex(e,true,true):-1);
});
hero.addEventListener('pointerleave',()=>{orbitPointer=null;hoverLane(-1)});
hero.addEventListener('pointercancel',()=>{orbitPress=null;orbitPointer=null;hoverLane(-1)},true);
hero.addEventListener('pointerup',e=>{
 if(!orbitPress||orbitPress.id!==e.pointerId)return;
 const {lane,x,y,spinning}=orbitPress;orbitPress=null;
 if(spinning){hoverLane(-1);refresh();return}
 if(game.locked()||Math.hypot(x-e.clientX,y-e.clientY)>=6)return;
 drag=null;guided=false;
 hoverLane(e.pointerType==='touch'?-1:lane);
 selectLane(state.pinnedOrbit===lane?-1:lane);
},true);
pad.setAttribute('aria-keyshortcuts','[ ] Escape Home');
pad.addEventListener('keydown',e=>{
 if(game.locked()||e.metaKey||e.ctrlKey||e.altKey)return;
 if(!['[',']','Escape'].includes(e.key))return;
 orbitPointer=null;e.preventDefault();hoverLane(-1);
 const i=state.pinnedOrbit,n=sky.count();
 selectLane(e.key==='Escape'?-1:((i<0&&e.key==='['?0:i)+(e.key===']'?1:-1)+n)%n);
});

function labels(){
 resetHand.hidden=game.locked();
 const txt=grip?T('Release','松开'):T('Grasp','抓取');
 gripButton.querySelector('span').textContent=txt;
 gripButton.setAttribute('aria-pressed',String(!!grip));
 scanButton.setAttribute('aria-pressed',String(!!scan));
 const stopped=game.locked()?game.paused():freeze;
 const next=game.locked()?(stopped?T('Resume game','继续游戏'):T('Pause game','暂停游戏')):freeze?T('Play animation','播放动画'):T('Pause animation','暂停动画');
 pause.setAttribute('aria-label',next);pause.title=next;
 pause.setAttribute('aria-pressed',String(stopped));
 pause.querySelector('svg').innerHTML=stopped?'<path d="M7 5v14l11-7Z" fill="currentColor" stroke="none"/>':'<path d="M9 6v12M15 6v12"/>';
 $('.control-deck').setAttribute('aria-label',T('Hand controls','机械手控制'));
 const title=grip?T('Click to release the cube. Drag or use arrow keys to rotate.','点击松开方块，拖动或用方向键旋转。'):T('Click to grasp the cube. Drag or use arrow keys to rotate.','点击抓取方块，拖动或用方向键旋转。');
 pad.setAttribute('aria-label',title+T(' Use [ and ] to select an orbit. Escape clears it.',' 按 [ 和 ] 选轨道，Esc 取消。'));pad.removeAttribute('title');
 orbitLabel();
 root.classList.toggle('frozen',freeze||game.paused());
 hero.classList.toggle('capturing',!!grip);
 game.message();
}
function translate(){
 labels();
 const dest=['#ideal','#pi0-details','#models-details','#mirror','#vla-memory','#research','#simulator'];
 const belt=$('.belt');
 belt.setAttribute('aria-label',T('Explore by topic','按主题探索'));
 const line=copy=>(lang()?zhDots:dots).map((t,i)=>{
   const text=lang()?t:t.split(' ').map((part,j)=>'<b style="--step:'+j+'">'+part.replace('&','&amp;')+'</b>').join(' ');
   return '<a href="'+dest[i]+'" data-cut="'+i+'"'+(copy?' tabindex="-1"':'')+'><span><i>'+text+'</i></span></a>';
 }).join('');
 belt.innerHTML=Array.from({length:4},(_,i)=>'<div'+(i?' aria-hidden="true"':'')+'>'+line(i)+'</div>').join('');
 belt.onfocusin=e=>{
   if(!e.target.matches(':focus-visible'))return;
   belt.classList.add('reading');
   belt.style.setProperty('--center',Math.min(0,(belt.clientWidth-e.target.offsetWidth)/2-e.target.offsetLeft)+'px');
 };
 belt.onfocusout=()=>belt.classList.remove('reading');
 state.light=root.dataset.theme==='light';
 refresh();
}
function refresh(){
 need=3;
 if(visible&&!document.hidden&&!raf&&!rendering)raf=requestAnimationFrame(draw);
}
function pulse(){
 if(!reduce.matches&&!freeze)state.impulse=1;
 swirl+=1.9;
 refresh();
}
function capture(){
 if(game.locked()){game.judge();return}
 guided=false;
 grip=1-grip;spin+=grip?0:Math.PI*.51;
 manual={from:state.grip,to:grip,age:0,duration:grip?.86:.69};
 labels();refresh();
 cue(grip?'grasp':'release');
}
// Start an independent pose clock. Neither awards nor audio are reset.
function home(){
 if(game.locked())return;
 guided=false;drag=orbitPress=orbitPointer=null;sky.leave();
 x=y=roll=spin=scan=grip=0;
 poseStart=t-.1;state.spin=0;state.arrival=false;
 homeAge=freeze||reduce.matches?null:0;
 if(homeAge===null){
   Object.assign(state,{x:0,y:0,roll:0,grip:0,scan:0,compression:0,flash:0});
   manual=null;
 }else manual={from:state.grip,to:0,age:0,duration:.64};
 state.hoverOrbit=-1;selectLane(-1);labels();refresh();cue('view');
 if(homeAge!==null)resetHand.querySelector('svg').animate?.([{rotate:'-290deg'},{rotate:'0deg'}],{duration:620,easing:'cubic-bezier(.2,.75,.24,1)'});
}
resetHand.onclick=home;
function spectre(){
 guided=false;
 scan=1-scan;labels();pulse();
 cue('scan');
}
gripButton.onclick=capture;scanButton.onclick=spectre;
pause.onclick=()=>{if(game.locked()){game.togglePause();last=0;return}guided=false;freeze=!freeze;labels();last=0;refresh()};
reduce.addEventListener('change',()=>{guided=false;freeze=reduce.matches;state.arrival=false;labels();refresh()});
new MutationObserver(translate).observe(root,{attributes:true,attributeFilter:['lang','data-theme']});
function size(){
 const previousW=w,previousH=h;
 W=hero.clientWidth;H=hero.clientHeight;bar=mast.offsetHeight;
 const r=stage.getBoundingClientRect(), base=hero.getBoundingClientRect();
 w=Math.round(r.width);h=Math.round(r.height);
 ax=r.left-base.left;ay=r.top-base.top;
 sky.resize(W,H);
 if(engine&&(w!==previousW||h!==previousH||!poseReady)){
   poseReady=false;engine.resize(w,h,dpr);
 }
 baseline=base.y+scrollY;refresh();
}
function react(e){
 if(game.locked()||drag||freeze||homeAge!==null||reduce.matches||e.pointerType==='touch'||e.target.closest('.base'))return;
 x=Math.max(-1,Math.min(1,(e.clientX/W-.5)*2));
 y=Math.max(-1,Math.min(1,(.5-(e.clientY+scrollY-baseline)/H)*2));
}
hero.addEventListener('pointermove',react);
hero.addEventListener('pointerleave',()=>{x=0;y=0});
pad.addEventListener('pointerdown',e=>{
 if(e.button!==0||!e.isPrimary)return;
 guided=false;
 if(game.locked()&&e.pointerType==='mouse'){game.judge();return}
 pad.setPointerCapture(e.pointerId);
 if(orbitPress?.touch)return;
 drag={x:e.clientX,y:e.clientY,angle:roll,spin:spin,dist:0,sample:game.aimSample()};refresh();
});
pad.addEventListener('pointermove',e=>{
 if(!drag)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 drag.dist=Math.max(drag.dist,Math.hypot(dx,dy));
 if(game.locked())return;
 roll=Math.min(63,Math.max(-80,drag.angle+dx*200/w));
 spin=drag.spin+dx*5.6/w;
 x=Math.min(1,Math.max(-1,dx*4/w));y=Math.min(1,Math.max(-1,-dy*5/h));
 refresh();
});
pad.addEventListener('pointerup',e=>{
 if(!drag)return;
 const tap=drag.dist<(game.locked()?12:6),sample=drag.sample;drag=null;
 if(game.locked()){if(tap)game.judge(sample)}
 else if(tap)capture();else tone(330,.025,.24,.85);
 refresh();
});
pad.addEventListener('pointercancel',()=>{drag=null;refresh()});
pad.addEventListener('click',e=>{if(!e.detail)capture()});
pad.onkeydown=e=>{
 if(game.locked())return;
 if(['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Home'].includes(e.key)){
   e.preventDefault();
   guided=false;
   if(e.key==='Home'){home();return}
   else if(e.key==='ArrowUp'||e.key==='ArrowDown')y=Math.min(1,Math.max(-1,y+(e.key==='ArrowUp'?.4:-.4)));
   else roll=Math.min(63,Math.max(-80,roll+(e.key==='ArrowRight'?15:-15)));
   refresh();
 }
};
window.addEventListener('scroll',()=>{
 orbitPress=orbitPointer=null;hoverLane(-1);
 if(!reduce.matches)root.style.setProperty('--rotation',(.065*scrollY)+'deg');
 if(hand.live&&hero.getBoundingClientRect().bottom<innerHeight*.68)game.leave(false);
 if(visible&&!freeze)refresh();
},{passive:true});
function suspend(){
 if(!visible||document.hidden||document.querySelector('dialog[open]')){
   drag=orbitPress=orbitPointer=null;hoverLane(-1);sky.leave();
   if(raf)cancelAnimationFrame(raf);
   raf=0;last=0;
 }
 else if(visible&&!document.hidden)refresh();
}
new MutationObserver(suspend).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
document.addEventListener('visibilitychange',suspend);
new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(!visible)game.leave(false);suspend()}).observe(hero);
new ResizeObserver(size).observe(stage);
new ResizeObserver(size).observe(hero);
const cache=new Map();
function fallback(){
 engine=null;
 if(window.handFrames){frames=window.handFrames;frameIndex='';hero.classList.add('flat');hero.classList.remove('ready');refresh();return}
 const tag=document.createElement('script');tag.src='poses.js';tag.onload=()=>{if(window.handFrames)fallback()};document.head.append(tag);
}
let scanLoading=false;
function scanFallback(){
 if(window.scanFrames){Object.assign(frames,window.scanFrames);refresh();return}
 if(scanLoading)return;
 scanLoading=true;
 const tag=document.createElement('script');tag.src='assets/scan-poses.js';
 tag.onload=()=>{if(window.scanFrames)scanFallback()};
 tag.onerror=()=>{scanLoading=false;scan=0;labels();refresh()};
 document.head.append(tag);
}
let spillLoading=false;
function loadSpill(){
 if(window.spillFrames){Object.assign(frames,window.spillFrames);refresh();return}
 if(spillLoading||frames.spill)return;
 spillLoading=true;
 const tag=document.createElement('script');tag.src='assets/spill-poses.js?v=orbit-10';
 tag.onload=()=>{if(window.spillFrames)loadSpill()};
 tag.onerror=()=>{spillLoading=false};
 document.head.append(tag);
}
function lookup(){
 if(state.scan>.01&&!frames.xray)scanFallback();
 const closed=state.grip>.018;
 let m=state.scan>.5&&frames.xray?(closed?'holdScan':'xray'):(closed?'capture':'orbit');
 let s=closed?state.grip:game.locked()?.5:Math.max(0,Math.min(1,.5+state.roll*.013+Math.sin(state.poseTime*.61)*.31+state.x*.14));
 if(frames.spill&&game.locked()){
   if(state.spill>0){
     m=state.scan>.5?'spillScan':'spill';s=state.spill;
   }else if(state.grade>0&&state.grip===1){
     m=state.scan>.5?'winScan':'win';s=state.grade-1;
   }
 }
 const k=Math.round(s*(frames[m].length-1)),f=frames[m][k];
 if(frameIndex!==m+k){
   frameIndex=m+k;back.src=f.src;
   for(let off of [-1,1]){
     const next=frames[m][k+off];
     if(next&&!cache.has(next)){
       const img=new Image();img.src=next.src;cache.set(next,img);
       if(cache.size>12)cache.delete(cache.keys().next().value);
     }
   }
 }
 window.flatPrint?.(back,f,m,k,state);
 return f;
}
let rendering=false;
function paint(time,force=false){
 const dt=last?Math.min(.082,Math.max(0,(time-last)/1000)):.016;
 last=time;
 if(!freeze&&!game.paused())t+=dt;
 let changed=game.advance(dt,w);
 state.poseTime=t-poseStart;
 state.homeEase=1;
 if(homeAge!==null){
   const u=Math.min(1,homeAge/.64);
   state.homeEase=u*u*(3-2*u);
   homeAge=u<1?homeAge+dt:null;
   changed=true;
 }
 const smooth=(key,v,rate)=>{
   const d=v-state[key];
   if(Math.abs(d)<.0004){state[key]=v;return}
   changed=true;state[key]+=d*(reduce.matches?1:1-Math.exp(-dt*rate));
 };
 smooth('x',x,6);smooth('y',y,6);smooth('roll',roll,drag?17:7);
 if(!game.locked()){
   state.grade=state.spill=0;state.metal=game.stroke.metal;state.gold=game.stroke.gold;
   state.wave=-1;
 }
 if(game.locked()){
   Object.assign(state,game.stroke);
 }else if(manual){
   const m=manual;
   m.age+=dt;
   const u=freeze||reduce.matches?1:Math.min(1,m.age/m.duration);
   state.grip=m.from+(m.to-m.from)*u*u*(3-2*u);
   state.compression=m.to&&!freeze?Math.max(0,Math.sin((u-.61)*Math.PI/.39))*.56:0;
   if(u===1){
      manual=null;state.compression=0;
      if(m.to){state.flash=freeze?0:1}
      pulse();tone(m.to?880:659,.042,.6,.99);
   }
   changed=true;
 }else{
   state.compression=0;state.flash=(state.flash||0)*Math.exp(-dt*5.5);
   smooth('grip',guided?greeting():grip,guided?10:(grip?5.2:4.2));
 }
 smooth('scan',scan,16);smooth('spin',spin,6);smooth('swirl',swirl,3.5);
 smooth('scroll',hand.live||reduce.matches||freeze?0:Math.max(0,Math.min(.93,(scrollY-baseline)/H)),7);
 state.impulse*=Math.exp(-dt*2.37);
 state.inGame=game.locked();state.still=freeze||reduce.matches;
 if(state.inGame){orbitPress=orbitPointer=null;if(state.pinnedOrbit>=0)selectLane(-1);hoverLane(-1)}
 const flatPalm=hand.apply(state);
 const pose=flatPalm||(engine?engine.render(t,state):frames?lookup():null);
 let cx=ax+w*(pose?.cx??.49),cy=ay+h*(pose?.cy??.3);
 if(state.spill){
   // Let the release ring settle softly above the palm while the cube exits.
   const k=Math.min(1,Math.max(0,Math.min((state.spill-.23)/.24,(.94-state.spill)/.14)));
   const smooth=k*k*(3-2*k);
   cx+=(ax+.49*w-cx)*smooth;cy+=(ay+.316*h-cy)*smooth;
 }
 cubeX=cx;cubeY=cy;
 if(pose)poseReady=true;
 if(pose&&engine)hero.classList.add('ready');
 hero.style.setProperty('--gx',cx.toFixed(1)+'px');
 hero.style.setProperty('--gy',cy.toFixed(1)+'px');
 // Fade the prompt as the cube approaches the navigation on shallow screens.
 if(W>760)hint.style.opacity=Math.max(0,Math.min(1,(cy-bar-.14*w-34)/20)).toFixed(2);
 if(pose)keys.forEach((bar,i)=>bar.style.transform='scaleY('+(.16+.81*Math.abs(Math.sin(pose.joints[i]*(i%3===0?2.4:1.5)+i*.19)))+')');
 if(time-lastSky>23||need||force||freeze||game.locked()){
   sky.draw(t,cx,cy,w,state,ax+w*.493,ay+h*.329);if(orbitPointer)hoverLane(orbitIndex(orbitPointer,false,true));if(game.locked())game.trail($('#cosmos').getContext('2d'));lastSky=time;
 }
 if(!force&&engine&&!freeze){
   elapsed+=dt;frameCost+=Number(dt>.049);
   if(elapsed>1.65){
     if(frameCost>12&&dpr>.84){dpr=.82;engine.resize(w,h,dpr)}
     frameCost=0;elapsed=0;
   }
 }
 need=Math.max(0,need-1);
 return changed;
}
// While the flight crosses the last ring, keep the last rendered pose
// and its projected cube coordinates together. A deep link may still
// need one initial draw. The normal clock resumes even on cancellation.
document.addEventListener('ascent-end',()=>{last=0;refresh()});
function draw(time){
 raf=0;
 if(poseReady&&root.classList.contains('ascending')&&!game.active()&&!hand.live)return;
 if(document.hidden||!visible||document.querySelector('dialog[open]'))return;
 // Hold the rendered wrist when the only portion still visible is the cuff.
 if(!manual&&!hand.live&&!game.locked()&&scrollY>0&&hero.getBoundingClientRect().bottom<innerHeight*.36){last=0;return}
 if(!need&&last&&time-last<(engine?15:26)&&(!freeze||game.locked())){raf=requestAnimationFrame(draw);return}
 rendering=true;
 const changed=paint(time);
 rendering=false;
 if(need||(!game.paused()&&(changed||!freeze)))raf=requestAnimationFrame(draw);
}
size();
try{
 if(!window.THREE||options.has('flat')||!host.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance'}))fallback();
 else{
   dpr=Math.min(devicePixelRatio||1,1.6);
   engine=kineticScene(host);
   host.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});
   size();
 }
}catch(e){console.warn('Using rendered poses',e);fallback()}
translate();
// A direct #contact visit can start with the whole first scene offscreen.
// Prepare its initial pose in idle time instead of on the last turn.
if(engine&&location.hash){
 const prepare=()=>{
   if(poseReady||visible||game.active()||!engine||document.hidden||root.classList.contains('ascending'))return;
   paint(performance.now(),true);last=0;
 };
 if(window.requestIdleCallback)requestIdleCallback(prepare,{timeout:900});
 else setTimeout(prepare,400);
}
})();
