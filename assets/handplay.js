'use strict';
// Use the same view cone, finger curls and grip limits in practice and play.
window.readHandGesture=function(pose,armed){
   const {grip}=pose;
   const {palm}=pose;
   // Knuckles can occlude one another as the fingers curl. Retain a wider
   // envelope on the way into a fist, but never accept the back of a hand.
   const closing=armed&&pose.grip>.31;
   const face=closing?.34:armed?.57:.73,up=closing?.47:armed?.58:.72;
   const roll=closing?.91:armed?.81:.66;
   const correction=!palm?.known||palm.facing<face?'face':
     palm.up<up||Math.abs(palm.roll)>roll?'upright':null;
   const fingers=pose.digits.slice(0,4).map(d=>d.fold.reduce((s,k)=>s+k,0));
   const open=grip<=.275&&fingers.filter(a=>a<1.08).length>=3;
   const closed=grip>=.52&&fingers.filter(a=>a>1.62).length>=3;
   return {correction,open,closed};
};
/* Each open palm arms one round. Latch the aim at exposure, before asynchronous inference. */
window.createHandPilot=function({hero,refresh,game,webgl,cue}){
 const $=s=>document.querySelector(s), panel=$('#orbit-console'),exit=$('#quit-orbit');
 const T=(en,cn)=>document.documentElement.lang.startsWith('zh')?cn:en;
 const bars=Array.from({length:16},()=>$('.cam-bars').appendChild(document.createElement('i')));
 let live=false,model=null,release=null,ready=false,kind='',armed=false,missing=false;
 let epoch=0,openAt=null,first=null,seen=0,grip=0,side=0,watch=0,idle=0;
 const changed=()=>{game().message();refresh()};
 function status(code){
   if(kind===code)return;
   kind=code;hero.dataset.hand=code;
   changed();
 }
 function controls(){
   if(!live)return;
   exit.title=T('Stop camera and exit','关闭摄像头并退出');
   exit.setAttribute('aria-label',exit.title);
   $('.cam-label').textContent=T('Camera on','摄像头已开启');
 }
 function instruction(){
   if(!ready)return T('Loading hand tracking…','正在加载手势识别…');
   if(kind==='lost')return T('Hand lost · Show an open palm','手离开了画面，请重新张开手掌');
   if(kind==='face')return T('Turn your palm toward the camera','请把掌心转向镜头');
   if(kind==='upright')return T('Raise your fingers · wrist below','指尖朝上，手腕在下');
   if(!seen)return T('Show your palm · fingers up','请张开手掌，指尖朝上');
   if(!armed)return kind==='opening'?T('Hold steady…','保持张开…'):T('Open your hand to start','张开手掌开始这一轮');
   return T('Make a fist when the rings meet','双环重合时握拳');
 }
 function reset(){
   epoch++;armed=missing=false;openAt=first=null;
   if(live){
     kind=ready?'open':'loading';hero.dataset.hand=kind;
     hero.classList.remove('armed');
     $('#lock-on').hidden=true;
   }
 }
 function lost(){
   if(!live||!ready||game().paused())return;
   if(seen&&performance.now()-seen>320){
     seen=0;first=openAt=model=null;side=grip=0;
     if(panel.dataset.phase==='aim'){
       reset();game().rearm();status('lost');
     }
     bars.forEach(el=>el.classList.remove('lit'));refresh();
   }
 }
 function end(){
   if(!live)return;
   live=false;ready=false;armed=false;
   clearInterval(watch);first=openAt=model=null;seen=grip=side=0;
   hero.classList.remove('hand-game','armed');delete hero.dataset.hand;
   bars.forEach(el=>el.classList.remove('lit'));
   exit.title=T('End game','退出挑战');exit.setAttribute('aria-label',exit.title);
   const finish=release;release=null;finish?.();refresh();
 }
 function begin(callback){
   if(game().active())game().leave(false);
   release=callback;live=true;ready=false;
   idle=performance.now();hero.classList.add('hand-game');controls();
   game().start();refresh();
   watch=setInterval(()=>{
     if(!live)return;
     lost();
     if(performance.now()-idle>60000)game().leave(false);
   },125);
 }
 function exposure(){
   if(!live||game().paused()||!ready)return null;
   return {epoch,aim:armed?game().aimSample():null,time:performance.now()};
 }
 function input(pose,points,picture,sample){
   if(!live||!sample||game().paused()||sample.epoch!==epoch)return;
   if(!pose){
     // Do not combine two isolated glimpses of a fist across missing frames.
     missing=true;first=null;
     if(!armed)openAt=null;
     lost();return;
   }
   if(performance.now()-sample.time>800){lost();return}
   missing=false;seen=idle=performance.now();
   const {correction,open,closed}=readHandGesture(pose,armed);
   if(correction){
     first=openAt=null;model=null;grip=0;
     bars.forEach(el=>el.classList.remove('lit'));
     if(panel.dataset.phase==='aim'){
       if(armed)game().rearm();
       status(correction);
     }
     refresh();return;
   }
   model=pose;grip=pose.grip;
   bars.forEach((el,i)=>el.classList.toggle('lit',i<1+grip*17));
   refresh();
   if(panel.dataset.phase!=='aim')return;
   if(armed&&side!==pose.side){
     reset();game().rearm();status('open');return;
   }
   if(!armed){
     if(!open){openAt=null;status('spread');return}
     if(openAt===null||side!==pose.side){side=pose.side;openAt=sample.time;status('opening');return}
     if(sample.time-openAt<225)return;
     armed=true;hero.classList.add('armed');$('#lock-on').hidden=false;
     status('aim');cue('armed');return;
   }
   if(!closed||!sample.aim){first=null;return}
   // A single noisy frame cannot take a turn. Score the first frame of a
   // confirmed fist, so the second frame does not add a timing penalty.
   if(!first){first=sample;return}
   if(sample.time-first.time>350){first=sample;return}
   const aim=first.aim;first=null;armed=false;hero.classList.remove('armed');
   game().judge(aim,true);
 }
 function pause(){
   first=openAt=null;epoch++;idle=performance.now();
   if(live&&panel.dataset.phase==='aim'){
     armed=false;hero.classList.remove('armed');
     if(!game().paused())game().rearm();
   }
 }
 function apply(state){
   state.mirror=live?model:null;state.handGame=live;state.handReady=live&&!!model;
   state.realPalm=false;state.handPhase=live?panel.dataset.phase:'off';
   if(live&&!webgl()&&state.handPhase==='aim')state.grip=grip;
 }
 return {begin,exposure,input,reset,pause,end,apply,controls,instruction,
    loaded(){ready=true;idle=performance.now();if(live)status('open')},
    get live(){return live},get armed(){return armed&&!missing},get confirming(){return !!first}};
};
