/* Local warm-up. The only transition to play is a stable palm followed by
   a confirmed fist from the same hand. No game clock runs in this view. */
window.createGripPractice=function(panel){
 'use strict';
 const $=s=>panel.querySelector(s),canvas=$('#palm-skeleton'),ctx=canvas.getContext('2d');
 const T=(en,zh)=>document.documentElement.lang.startsWith('zh')?zh:en;
 const steps=[...panel.querySelectorAll('.gesture-steps li')];
 const path=[[0,1,2,3,4],[0,5,6,7,8],[5,9,10,11,12],[9,13,14,15,16],[13,17,18,19,20],[17,0]];
 const chime=name=>document.dispatchEvent(new CustomEvent('studio-tone',{detail:{name}}));
 let side=0,openAt=null,closedAt=null,lastPose=0,armed=false,finished=false,mode='';
 function clear(){
   side=lastPose=0;openAt=closedAt=null;armed=finished=false;
 }
 function show(code){
   if(code===mode)return;
   const stage=finished?'matched':armed?'fist':code==='loading'?'loading':'palm';
   mode=code;panel.dataset.step=stage;panel.dataset.guide=code;
   const found=!['loading','seek','lost'].includes(code);
   panel.toggleAttribute('data-tracked',found);
   const warn=['upright','face','spread','lost','switch','outside'].includes(code);
   panel.toggleAttribute('data-correct',warn);
   const words={
     loading:T('Starting hand tracking…','正在加载手势识别…'),
     seek:T('Looking for a hand','等待手掌进入画面'),
     lost:T('Bring your hand back','请把手放回画面'),
     face:T('Turn your palm toward the camera','请把掌心正对摄像头'),
     upright:T('Point your fingers up','指尖朝上，手腕在下'),
     outside:T('Move your hand a little farther back','请把手往后移一点'),
     spread:T('Open your hand first','请先张开手掌'),
     switch:T('Use one hand','请重新举起一只手'),
     steady:T('Hold still…','保持不动…'),
     curl:T('Palm matched','手掌已匹配'),
     closing:T('Close your fingers…','继续收拢手指…'),
     confirm:T('Hold your fist…','保持握拳…'),
     done:T('Practice complete','练习完成')
   };
   const title=$('#practice-title'),hint=$('#practice-hint');
   const titleText=finished?T('Grip <em>matched.</em>','<em>握拳成功。</em>'):
      armed?T('Make a <em>fist.</em>','现在，<em>握拳。</em>'):T('Raise your <em>hand.</em>','请<em>举起手。</em>');
   if(title.innerHTML!==titleText)title.innerHTML=titleText;
   const help=finished?T('Open your hand again to begin. Make a fist when the rings meet.','重新张开手掌开始第一轮。双环重合时握拳。'):
     armed?T('Keep your palm facing the camera. Curl your fingers until the bar fills.','保持掌心朝向摄像头，慢慢握拳，直到进度条填满。'):
     warn?T(words[code]+'. Keep your whole hand in view.',words[code]+'，让整只手出现在画面里。'):
     T('Palm facing the camera, fingers pointing up. Hold still until the dots turn green.','张开一只手，掌心正对摄像头，指尖朝上。保持到关节点变绿。');
   if(hint.textContent!==help)hint.textContent=help;
   $('#match-text').textContent=words[code];
   $('#palm-status').textContent=finished?T('Matched','已匹配'):armed?T('Palm matched','手掌已匹配'):found?T('Hand detected','已发现手部'):T('Live','实时');
   $('#robot-status').textContent=finished?T('Ready','就绪'):found?T('Following','跟随中'):T('Standby','等待中');
   const index=finished?2:armed?1:0;
   steps.forEach((step,i)=>{
     step.classList.toggle('complete',i<index);
     step.classList.toggle('current',i===index);
     step.querySelector('b').textContent=i<index?'✓':i+1;
   });
 }
 function meter(amount){panel.style.setProperty('--match',Math.max(0,Math.min(1,amount)).toFixed(3))}
 function skeleton(points,illustration=false){
   const w=canvas.width,h=canvas.height;
   ctx.clearRect(0,0,w,h);
   if(!points)return;
   const size=Math.min(w,h)/480;
   const color=armed||illustration?'#61ffcd':panel.hasAttribute('data-correct')?'#ff986d':'#ffd080';
   const at=i=>[w*points[i].x,h*points[i].y];
   ctx.lineJoin=ctx.lineCap='round';
   ctx.beginPath();
   for(const part of path){
     ctx.moveTo(...at(part[0]));
     for(let i=1;i<part.length;i++)ctx.lineTo(...at(part[i]));
   }
   ctx.lineWidth=5.6*size;ctx.strokeStyle='#081626a6';ctx.stroke();
   ctx.lineWidth=2.5*size;ctx.strokeStyle=color;ctx.stroke();
   points.forEach((p,i)=>{
     const tip=i%4===0,r=tip?6.5:4.5;
     ctx.beginPath();ctx.arc(p.x*w,p.y*h,r*size,0,Math.PI*2);
     ctx.fillStyle=color;ctx.fill();ctx.lineWidth=1.85*size;ctx.strokeStyle='#0b1725';ctx.stroke();
     if(tip){
       ctx.beginPath();ctx.arc(...at(i),2.2*size,0,Math.PI*2);ctx.fillStyle='#0b1725';ctx.fill();
     }
   });
 }
 function start(){
   clear();mode='';skeleton(null);meter(0);panel.dataset.camera='on';
   panel.setAttribute('aria-labelledby','practice-title');
   panel.setAttribute('aria-describedby','practice-hint');
   show('loading');panel.scrollTop=0;$('#practice-title').focus({preventScroll:true});
 }
 function resize(w,h){canvas.width=w;canvas.height=h}
 function loaded(w,h){resize(w,h);show('seek')}
 function end(){
   clear();mode='';skeleton(null);
   for(const key of ['camera','tracked','step','guide','correct'])delete panel.dataset[key];
   panel.setAttribute('aria-labelledby','mirror-title');
   panel.setAttribute('aria-describedby','mirror-note');
   panel.style.removeProperty('--match');
   steps.forEach((el,i)=>{el.classList.remove('complete','current');el.querySelector('b').textContent=i+1});
   resize(960,720);
 }
 function read(pose,points,time){
   if(finished){skeleton(pose?points:null);return false}
   if(!pose){
     skeleton(null);openAt=closedAt=null;
     if(lastPose&&time-lastPose<320)return false;
     const lost=!!lastPose||mode==='lost';clear();meter(0);show(lost?'lost':'seek');
     return false;
   }
   if(lastPose&&time-lastPose>450)clear();
   const swap=side&&side!==pose.side;
   if(swap)clear();
   side=pose.side;lastPose=time;
   const {correction,open,closed}=readHandGesture(pose,armed);
   const outside=!armed&&points.some(p=>p.x<0||p.x>1||p.y<0||p.y>1);
   if(swap||correction||outside){
     openAt=closedAt=null;armed=false;meter(0);show(swap?'switch':correction||'outside');
   }else if(!armed){
     if(!open){openAt=null;meter(0);show('spread')}
     else{
       openAt??=time;
       const hold=(time-openAt)/300;
       if(hold<1){show('steady');meter(.5*hold)}
       else{armed=true;meter(.5);show('curl');chime('armed')}
     }
   }else{
     const fold=Math.min(.9,Math.max(0,(pose.grip-.12)/.45));
     if(!closed){closedAt=null;meter(.5+.5*fold);show(fold>.2?'closing':'curl')}
     else{
       if(closedAt===null||time-closedAt>350)closedAt=time;
       if(time-closedAt<90){meter(.97);show('confirm')}
       else{finished=true;meter(1);show('done');chime('hit')}
     }
   }
   skeleton(points);return finished;
 }
 return {start,loaded,resize,read,end,example(points){skeleton(points,true)}};
};
