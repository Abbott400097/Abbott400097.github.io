'use strict';
/* Each open palm arms one round. Latch the aim at exposure, before asynchronous inference. */
window.createHandPilot=function({hero,refresh,game,webgl,cue}){
 const $=s=>document.querySelector(s), panel=$('#orbit-console'),form=$('#hand-form'),exit=$('#quit-orbit');
 const T=(en,cn)=>document.documentElement.lang.startsWith('zh')?cn:en;
 const projection=window.palmProjection($('#palm'),$('#fingertips'));
 const bars=Array.from({length:16},()=>$('.cam-bars').appendChild(document.createElement('i')));
 let live=false,real=true,model=null,release=null,ready=false,kind='',armed=false;
 let epoch=0,openAt=null,first=null,seen=0,grip=0,side=0,watch=0,idle=0;
 const changed=()=>{game().message();refresh()};
 function status(code){
   if(kind===code)return;
   kind=code;hero.dataset.hand=code;
   changed();
 }
 function controls(){
   if(!live)return;
   const flip=real?T('Robot hand','机械手'):T('My hand','我的手');
   form.querySelector('span').textContent=flip;
   form.setAttribute('aria-label',T('Switch to ','切换到')+flip);
   form.setAttribute('aria-pressed',String(!real));
   form.hidden=!webgl();
   exit.title=T('Stop camera and exit','关闭摄像头并退出');
   exit.setAttribute('aria-label',exit.title);
   $('.cam-label').textContent=T('Camera on','摄像头已开启');
   hero.classList.toggle('use-palm',real);
 }
 function instruction(){
   if(!ready)return T('Loading hand tracking…','正在加载手势识别…');
   if(kind==='lost')return T('Hand lost · Show an open palm','手离开了画面，请重新张开手掌');
   if(!seen)return T('Show one open palm to start','向镜头张开一只手掌');
   if(!armed)return kind==='opening'?T('Hold steady…','保持张开…'):T('Open your hand to start','张开手掌开始这一轮');
   return T('Make a fist when the rings meet','双环重合时握拳');
 }
 function reset(){
   epoch++;armed=false;openAt=first=null;
   if(live){
     kind=ready?'open':'loading';hero.dataset.hand=kind;
     hero.classList.remove('armed');
     $('#lock-on').hidden=true;
   }
 }
 function lost(){
   if(!live||!ready||game().paused())return;
   if(seen&&performance.now()-seen>320){
     seen=0;first=openAt=model=null;side=0;projection.clear();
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
   hero.classList.remove('hand-game','armed','use-palm');delete hero.dataset.hand;
   projection.clear();bars.forEach(el=>el.classList.remove('lit'));
   exit.title=T('End game','退出挑战');exit.setAttribute('aria-label',exit.title);
   const finish=release;release=null;finish?.();refresh();
 }
 function begin(callback){
   if(game().active())game().leave(false);
   release=callback;live=true;ready=false;real=true;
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
     if(first&&sample.time-first.time>160)first=null;
     if(!armed)openAt=null;
     lost();return;
   }
   if(performance.now()-sample.time>800){lost();return}
   model=pose;seen=idle=performance.now();
   grip=pose.grip;
   projection.update(points,picture,grip);
   bars.forEach((el,i)=>el.classList.toggle('lit',i<1+grip*17));
   refresh();
   if(panel.dataset.phase!=='aim')return;
   if(armed&&side!==pose.side){
     reset();game().rearm();status('open');return;
   }
   const fingers=pose.digits.slice(0,4).map(d=>d.fold.reduce((s,k)=>s+k,0));
   const open=grip<=.275&&fingers.filter(a=>a<1.08).length>=3;
   const closed=grip>=.52&&fingers.filter(a=>a>1.62).length>=3;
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
   if(live&&!real&&!webgl()){real=true;controls()}
   state.mirror=live?model:null;state.handGame=live;state.handReady=live&&!!model;
   state.realPalm=live&&real;state.handPhase=live?panel.dataset.phase:'off';
   if(live&&real&&!webgl())return projection.flat(state);
 }
 form.onclick=()=>{
   if(!live)return;
   real=!real;controls();cue('view');refresh();
 };
 return {begin,exposure,input,reset,pause,end,apply,controls,instruction,
    loaded(){ready=true;idle=performance.now();if(live)status('open')},
    get live(){return live},get armed(){return armed},get confirming(){return !!first}};
};
