'use strict';
/* Air Mail. World-space steering, two journals and one shared glider.
   Space is measured in chart units. The viewport is independent of progress. */
window.airMail=function({ready,cue,still}){
 const $=s=>document.querySelector(s),root=document.documentElement;
 const host=$('#flight'),sky=$('#airway'),canvas=$('#air-chart'),ctx=canvas.getContext('2d');
 const go=$('#run-switch'),expand=$('#map-size'),album=$('#flight-count'),gust=$('#gust'),swap=$('#route-switch');
 const slot=sky.parentNode,wide=document.createElement('dialog'),book=document.createElement('dialog');
 wide.id='air-wide';book.id='postbook';
 book.innerHTML='<div class="book-head"><div><div class="book-title"></div><h2 id="book-name"></h2></div><button type="button" class="book-close"><svg aria-hidden="true" class="ic"><use href="#cross"/></svg></button></div><div class="post-grid"></div><div class="book-foot"><p role="status" class="book-note"></p><button type="button" class="book-action"></button></div>';
 book.setAttribute('aria-labelledby','book-name');document.body.append(wide,book);
 const {min,max,abs,sin,cos,hypot,atan2,exp,PI}=Math,clamp=(v,a,b)=>max(a,min(b,v));
 const T=(a,b)=>root.lang.startsWith('zh')?b:a;
 const names=[['Beacon Bay','灯塔湾'],['Wheatfield','麦穗原'],['Blue Glacier','蓝冰峰'],['Petal Cove','花见浦'],['Sun Temple','日光遗迹'],['Old Well','教堂山老井'],['Ember Crater','烬火岛'],['Star Watch','观星台'],['Golden Bough','金枝岛']];
 const hints=[
  ['Follow the revolving beam above the rocks.','礁石上有一束旋转的光。'],
  ['Look for white sails turning above a sea of wheat.','麦浪之上，白色风车缓慢旋转。'],
  ['Find the snow that never melts.','峰顶有一片终年不化的雪。'],
  ['A red gate looks out over drifting petals.','落樱飘向海上，一座朱红的鸟居在等你。'],
  ['The sun casts a triangular shadow in the sand.','烈日下，沙丘上投着三角形的影子。'],
  ['Six white columns shelter a campus spring.','在林荫中找一座白柱蓝顶的小亭。'],
  ['Fly towards the smoke above a glowing summit.','去找那座峰顶冒烟的火山。'],
  ['A telescope points beyond a little dome.','圆顶下的望远镜指向远方。'],
  ['The last island rises from the sea when eight letters arrive.','八封信集齐时，最后一座岛会浮出海面。']
 ];
 const positions=[
  [[1100,980],[490,580],[1220,242],[2200,350],[2180,1530],[500,1490],[2400,880],[1280,1630],[1670,910]],
  [[2110,870],[2160,1530],[370,1290],[1330,1590],[405,360],[1580,490],[960,760],[2260,320],[1350,1120]]
 ];
 const dataKey='bl2-post-v1',nodes=new Set(),keys=new Set(),dirs={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]};
 let stored={};
 try{stored=JSON.parse(localStorage.getItem(dataKey))||{}}catch{}
 const course=window.cloudRun;
 const rank=()=>window.voyage?.rank??(Number(root.dataset.gold)||0);
 const available=()=>!!course&&rank()>=2;
 let unlocked=stored.night===true||rank()>=3,night=unlocked&&stored.current===1;
 const valid=(v,lo,hi,fallback)=>Number.isFinite(v)?clamp(v,lo,hi):fallback;
 const worlds=positions.map((locations,i)=>{
   const prev=stored['w'+i]||{},found=Array.isArray(prev.stamps)?prev.stamps:[];
   const isles=locations.map(([x,y],id)=>({id,x,y,found:found.includes(id)&&(id!==8||locations.slice(0,8).every((_,j)=>found.includes(j)))}));
   return {isles,stage:Number.isInteger(prev.stage)?clamp(prev.stage,0,4):0,x:valid(prev.x,28,2672,i?1190:1300),y:valid(prev.y,28,1872,i?856:1030),
     yaw:valid(prev.yaw,-PI,PI,i?-2.71:-3),explored:new Set(Array.isArray(prev.tiles)?prev.tiles.filter(n=>Number.isInteger(n)&&n>=0&&n<513):[])};
 });
 let world=worlds[+night],t=0,last=0,frame=0,lastSave=0,dirty=false,state='idle',visible=false;
 let w=0,h=0,zoom=1,cx=0,cy=0,bank=0,vx=0,vy=0,boost=0,cool=0,press=null,destination=null;
 let wake=[],burst=null,pointed=-1,focused=-1,flyTime=0,armScroll=0,elapsed=0,bookChoice=0;
 let guiding=false,flash=null,tailwind=0;
 const hot={x:-100,y:-100};
 const nextGate=()=>available()&&world.stage<4?course.point(night,world.stage):null;
 const active=()=>state==='live';
 const syncMusic=()=>{
   const value=String(active()&&night&&!blocked());
   if(root.dataset.nightFlying!==value)root.dataset.nightFlying=value;
 };
 const found=()=>world.isles.filter(p=>p.found).length;
 const open=p=>p.id<8||found()>=8;
 const distance=p=>hypot(p.x-world.x,p.y+26-world.y);
 const nearest=filter=>world.isles.filter(p=>open(p)&&filter(p)).sort((a,b)=>distance(a)-distance(b))[0];
 const name=id=>T(...names[id]);
 const point=()=>world.isles[pointed]||nearest(p=>!p.found);
 function save(){
   const data={night:unlocked,current:+night};
   worlds.forEach(({isles,x,y,yaw,explored,stage},i)=>data['w'+i]={stage,stamps:isles.filter(p=>p.found).map(p=>p.id),x,y,yaw,tiles:[...explored]});
   try{localStorage.setItem(dataKey,JSON.stringify(data))}catch{}
   dirty=false;lastSave=t;
 }
 const buttonName=(el,text)=>{el.title=text;el.setAttribute('aria-label',text)};
 function direction(p){
   const a=atan2(p.y+26-world.y,p.x-world.x),sector=(Math.round(a*4/PI)+8)%8;
   return T(['E','SE','S','SW','W','NW','N','NE'][sector],['东','东南','南','西南','西','西北','北','东北'][sector]);
 }
 function caption(){
   const p=point(),n=found(),near=nearest(()=>true);
   const origin=night?T('Night flight','星夜航线'):T('Day flight','晴空航线');
   const gate=nextGate();
   const runCaption=gate?(world.stage===3?T('Kite Cay','风筝岛'):T('Gate ','风门 ')+(world.stage+1)+' / 3')+'  ·  '+direction({x:gate.x,y:gate.y-26}):'';
   const guidance=flash?.done?T('Kite Cay · Route complete','风筝岛 · 穿云航线完成'):guiding&&gate?runCaption:n===9&&pointed<0?T('All nine stamps · Open your album','九枚邮票已集齐 · 打开邮册'):
    focused>=0?name(focused):p?direction(p)+'  ·  '+(pointed<0?T('Uncharted island','未知岛屿'):name(p.id)):origin;
   const txt=active()?guidance:origin+'  ·  '+(near&&distance(near)<190?name(near.id):T('At sea','海上'));
   const label=$('#chart-caption');
   if(label.textContent!==txt)label.textContent=txt;
   const line=$('.sky-legend');
   const message=(!guiding&&flyTime<4&&focused<0&&active())?$('#flight-description').textContent:txt;
   if(line.textContent!==message)line.textContent=message;
 }
 function ui(){
   const n=found(),live=active();
   syncMusic();
   host.dataset.gates=available()?world.stage:0;
   host.dataset.cloudRun=String(guiding&&!!nextGate());
   insetLayout();buttonName(insetButton,T('Open sea chart · M','打开海图 · M'));
   host.dataset.flight=state;host.dataset.route=night?'night':'day';
   sky.toggleAttribute('data-flying',live);sky.dataset.stamps=n;
   const start=live?T('Pause','暂停'):state==='pause'||n?T('Resume','继续探索'):T('Explore','去探索');
   go.querySelector('span').textContent=start;
   go.querySelector('path').setAttribute('d',live?'M8 4v16m8-16v16':'M3 10.5 21 3 14 21l-3.6-8.1Z M10.4 12.9 21 3');
   const hint=live?(guiding&&nextGate()?
     T('Tap the gold marker or press R for the next stop.','点按金色标记或按 R 飞向下一站。'):
     nextGate()&&pointed<0?T('Tap gold gates to reach Kite Cay · R to fly','点金色风门前往风筝岛 · R 键领航'):
     T('Hold to steer · Ride the wind arrows for speed','按住领航，顺着风向箭头飞行可加速。')):
    state==='pause'?T('Flight paused. Your stamps are safe.','飞行已暂停，邮票已保存。'):
    T('Find hidden letters and collect island stamps.','飞越群岛，找到藏起来的信封，收集邮票。');
   $('#flight-description').textContent=hint;
   album.querySelector('b').textContent=n+' / 9';
   buttonName(album,T('Stamp album','飞行邮册')+' · '+n+' / 9');
   buttonName(expand,wide.open?T('Back to the globe','返回星图'):T('Expand map','展开地图'));
   expand.querySelector('path').setAttribute('d',wide.open?'M3 9h6V3M15 3v6h6M21 15h-6v6M9 21v-6H3':'M9 4H4v5M15 4h5v5M20 15v5h-5M9 20H4v-5');
   gust.hidden=!live;gust.setAttribute('aria-disabled',String(cool>0));buttonName(gust,T('Tailwind · Space','借风加速 · 空格'));
   swap.hidden=!unlocked;
   swap.textContent=night?T('☀ Day flight','☀ 晴空航线'):T('☾ Night flight','☾ 星夜航线');
   wide.setAttribute('aria-label',T('Air Mail · Full map','纸翼飞行 · 大地图'));
   canvas.setAttribute('aria-label',T('Fly over the islands','群岛飞行地图'));
   $('#chart-help').textContent=T('Hold to steer or tap to fly. Use the arrow keys or WASD. Space boosts. B opens the stamp album and M opens the sea chart. Fly over a letter to collect it. Escape leaves the full map or pauses flight.','按住控制方向，点按飞向目的地。方向键或 WASD 飞行，空格加速，B 打开邮册，M 查看海图。飞过信封收集邮票，Esc 退出大地图或暂停。')+
    (available()?T(' Press R to fly to the next gold gate, then Kite Cay.','按 R 飞向下一座金色风门，穿过三座风门后前往风筝岛。'):'');
   caption();
 }
 function announce(txt){$('#post-notice').textContent=txt}
 function record(id){
   if(unlocked||!Number.isInteger(id))return;
   nodes.add(id);
   if(nodes.size===8){unlocked=true;save();cue('final');ui();announce(T('Night flight unlocked','星夜航线已开启'))}
 }
 function collect(p){
   p.found=true;const n=found();
   if(pointed===p.id)pointed=-1;
   if(n>=8)unlocked=true;
   burst={p,at:t,n};save();ui();
   cue(n===9?'final':'gate',n);
   announce(name(p.id)+' · '+n+'/9'+(n===8?T(' · Golden Bough and night flight unlocked',' · 金枝岛和星夜航线已开启'):''));
   if(!still())album.animate([{transform:'scale(1)'},{transform:'scale(1.1)'},{transform:'scale(1)'}],{duration:460,delay:1120});
 }
 function direct(){
   const gate=nextGate();if(!gate)return;
   guiding=true;pointed=-1;
   destination=dest(gate.x,gate.y);keys.clear();press=null;
   ui();schedule();
 }
 document.addEventListener('voyage-next',()=>{
   if(!nextGate()||blocked())return;
   if(!active())launch(false);
   direct();canvas.focus({preventScroll:true});
 });
 function cross(){
   const p=nextGate();if(!p||hypot(world.x-p.x,world.y-p.y)>(world.stage===3?59:46))return;
   world.stage++;const done=world.stage===4;
   flash={p,at:t,done};guiding=!done;pointed=-1;
   save();ui();
   if(done){
     cue('final');announce(T('Cloud Run complete. Welcome to Kite Cay!','穿云航线完成，欢迎来到风筝岛！'));
     window.voyage?.completeRoute();
   }else{
     cue('gate',world.stage);
     announce(T('Gate ','通过风门 ')+world.stage+' / 3 · '+
       (world.stage===3?T('Fly to Kite Cay','飞向风筝岛'):T('Follow the gold arrow','跟随金色箭头')));
   }
 }
 function mark(){
   const a=Math.floor(world.x/100),b=Math.floor(world.y/100);
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
     if(a+i>=0&&b+j>=0&&a+i<27&&b+j<19)world.explored.add((b+j)*27+a+i);
   }
 }
 function clear(){
   keys.clear();press=destination=null;vx=vy=boost=bank=tailwind=0;wake=[];
 }
 function cameraReset(){
   cx=world.x;cy=world.y;
   if(!found()&&!night&&state==='idle'){cx=available()?1248:1164;cy=960}
   zoom=scale();
 }
 function scale(){
   const base=state==='idle'&&!found()?min(w/540,h/298):min(w/659,h/387);
   return max(w/1620,h/1230,clamp(base,.49,wide.open?1.34:1.12));
 }
 function layout(){
   const r=sky.getBoundingClientRect();
   if(!r.width||!r.height){if(active()&&!wide.open)pause(true);return}
   w=r.width;h=r.height;
   const d=min(2,devicePixelRatio,Math.sqrt(3800000/(w*h)));
   if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
     canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
     ctx.setTransform(d,0,0,d,0,0);
   }
   if(!cx||!active())cameraReset();else zoom=scale();
   insetLayout();render();schedule();
 }
 function launch(center=true){
   if(active())return;
   state='live';armScroll=performance.now()+1000;flyTime=0;last=0;
   clear();mark();ui();ready(null);
   if(center&&!wide.open){
     const box=sky.getBoundingClientRect(),bar=$('.mast').offsetHeight;
     if(box.top<bar||box.bottom>innerHeight-25)sky.scrollIntoView({behavior:still()?'instant':'smooth',block:'center'});
   }
   cue('open');canvas.focus({preventScroll:true});schedule();
 }
 function pause(quiet=false){
   if(!active())return;
   const r=sky.getBoundingClientRect(),offset=project(world.x,world.y);
   state='pause';clear();burst=flash=null;save();ui();render();
   ready(r.width?{x:r.x+offset.x,y:r.y+offset.y,yaw:world.yaw}:null);
   if(!quiet)go.focus({preventScroll:true});
   schedule();
 }
 function change(){
   if(!unlocked)return;
   clear();night=!night;world=worlds[+night];pointed=focused=-1;burst=flash=null;cool=0;guiding=available()&&world.stage>0&&world.stage<4;
   state='live';flyTime=0;ready(null);cameraReset();save();ui();mark();
   canvas.focus({preventScroll:true});cue('open');schedule();
 }
 document.addEventListener('voyage-change',()=>{
   if(rank()>=3&&!unlocked){unlocked=true;save()}
   if(!available())guiding=false;
   if(state==='idle')cameraReset();
   ui();schedule();
 });
 document.addEventListener('voyage-launch',e=>{
   const mode=e.detail?.mode;
   if(!['night','day','route'].includes(mode))return;
   if(mode==='night'&&!unlocked||mode==='route'&&!available())return;
   if(book.open)book.close();
   if(mode!=='route'&&night!==(mode==='night'))change();
   clear();burst=flash=null;pointed=focused=-1;cool=0;
   guiding=mode==='route';
   if(guiding){
     if(world.stage===4)world.stage=0;
     // Re-enter the last checkpoint. Day and night keep independent journals.
     const start=world.stage?course.point(night,world.stage-1):course.start(night);
     const gate=nextGate();
     world.x=start.x;world.y=start.y;world.yaw=atan2(gate.y-start.y,gate.x-start.x);
     mark();save();
   }
   launch(false);armScroll=performance.now()+1600;
   cameraReset();layout();ui();canvas.focus({preventScroll:true});
   if(guiding)announce(T('Cloud Run. Tap three gold gates, then land on Kite Cay. Press R for each stop.',
     '穿云航线。依次点按三座金色风门，再降落风筝岛。按 R 可飞往下一站。'));
   schedule();
 });
 function resizeMap(){
   if(wide.open){wide.close();return}
   clear();wide.append(sky);wide.showModal();launch(false);ui();layout();canvas.focus({preventScroll:true});
 }
 wide.addEventListener('close',()=>{
   clear();slot.append(sky);armScroll=performance.now()+650;
   ui();layout();canvas.focus({preventScroll:true});schedule();
 });
 go.onclick=()=>active()?pause():launch();
 expand.onclick=resizeMap;swap.onclick=change;
 function boostNow(){
   if(!active()||cool>0)return;
   boost=.84;cool=2.8;cue('release');gust.setAttribute('aria-disabled','true');schedule();
 }
 gust.onclick=()=>{boostNow();canvas.focus({preventScroll:true})};
 function project(x,y){return {x:w/2+(x-cx)*zoom,y:h/2+(y-cy)*zoom}}
 const dest=(x,y)=>({x:clamp(x,28,2672),y:clamp(y,28,1872)});
 function aim(x,y){
   const wx=cx+(x-w/2)/zoom,wy=cy+(y-h/2)/zoom;
   const gate=nextGate();
   if(gate&&(hypot(wx-gate.x,wy-gate.y)<(world.stage===3?105:max(52,31/zoom))||
      (guiding&&hypot(x-hot.x,y-hot.y)<31))){direct();return}
   const island=world.isles.find(p=>open(p)&&hypot((wx-p.x)*.86,wy-p.y)<115);
   if(island&&guiding){guiding=false;ui()}
   destination=island?dest(island.x,island.y+26):dest(wx,wy);

 }
 function move(e){
   const r=canvas.getBoundingClientRect();return {x:e.clientX-r.x,y:e.clientY-r.y};
 }
 canvas.addEventListener('pointerdown',e=>{
   if(e.button!==0||!e.isPrimary)return;
   const p=move(e);canvas.focus({preventScroll:true});
   press={...p,id:e.pointerId,since:t,from:p,drag:false};
   canvas.setPointerCapture(e.pointerId);
   if(active()){destination=null;keys.clear();schedule()}
 });
 canvas.onpointermove=e=>{
   if(e.pointerId!==press?.id)return;
   Object.assign(press,move(e));press.drag=press.drag||hypot(press.x-press.from.x,press.y-press.from.y)>7;
 };
 canvas.onpointerup=e=>{
   if(!press||press.id!==e.pointerId)return;
   const tap=!press.drag&&(!active()||t-press.since<.24);
   press=null;
   if(tap){const p=move(e);aim(p.x,p.y);const to=destination;if(!active())launch(false);destination=to;schedule()}
 };
 canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(press?.id===e.pointerId)press=null};
 canvas.addEventListener('keydown',e=>{
   if(e.altKey||e.metaKey||e.ctrlKey)return;
   const k=e.key.length===1?e.key.toLowerCase():e.key;
   if(k==='Escape'&&!wide.open){e.preventDefault();pause();return}
   if(k==='b'||k==='m'){e.preventDefault();showBook(k==='m');return}
   if(k==='r'&&nextGate()){
     e.preventDefault();if(e.repeat)return;
     if(!active())launch(false);direct();return;
   }
   if(!dirs[k]&&![' ','Enter'].includes(k))return;
   e.preventDefault();
   if(!active())launch(false);
   if(k===' '){if(!e.repeat)boostNow();return}
   if(k==='Enter'){if(!e.repeat)showBook();return}
   press=destination=null;keys.add(k);schedule();
 });
 window.addEventListener('keyup',e=>keys.delete(e.key.length===1?e.key.toLowerCase():e.key));
 canvas.addEventListener('blur',()=>keys.clear());
 window.addEventListener('blur',()=>{if(active())clear();if(dirty)save()});
 function step(dt){
   flyTime+=dt;
   let ax=0,ay=0,mag=1;
   for(const k of keys){ax+=dirs[k][0];ay+=dirs[k][1]}
   const manual=press&&(press.drag||t-press.since>.19);
   if(manual){
     const at=project(world.x,world.y);
     ax=press.x-at.x;ay=press.y-at.y;
     const r=hypot(ax,ay);
     mag=clamp((r-7)/max(37,min(w,h)*.24),0,1);
   }else if(destination){
     ax=destination.x-world.x;ay=destination.y-world.y;
     const d=hypot(ax,ay);
     mag=min(1,d/105);
     if(d<5){destination=null;mag=0;boost=0}
   }
   const dir=hypot(ax,ay);
   if(dir){ax/=dir;ay/=dir}
   if(cool>0){
     cool=max(0,cool-dt);
     if(!cool)gust.setAttribute('aria-disabled','false');
   }
   if(boost>0&&!dir){ax=cos(world.yaw);ay=sin(world.yaw)}
   // Lift only along the intended heading. Releasing the controls stops the plane.
   const power=course&&(ax||ay)?course.wind(night,available()?world.stage:4,world.x,world.y,ax,ay):0;
   tailwind+=(power-tailwind)*(1-exp(-dt*14));
   const speed=mag*(boost>0?635:310+power*185),ease=1-exp(-dt*(dir?9:12));
   vx+=(speed*ax-vx)*ease;vy+=(speed*ay-vy)*ease;boost=max(0,boost-dt);
   const velocity=hypot(vx,vy);
   if(velocity>1){
     const angle=atan2(vy,vx)-world.yaw,turn=atan2(sin(angle),cos(angle));
     world.yaw+=turn*(1-exp(-dt*15));world.yaw=atan2(sin(world.yaw),cos(world.yaw));
     bank+=(clamp(turn*1.7,-.94,.94)-bank)*(1-exp(-dt*7));
     const next=dest(world.x+vx*dt,world.y+vy*dt);
     world.x=next.x;world.y=next.y;dirty=true;
     if(!still()&&(!wake.length||t-wake.at(-1).t>.024))wake.push({...next,t,yaw:world.yaw});
     mark();
   }else bank*=exp(-dt*5);
   while(wake.length&&t-wake[0].t>1.02)wake.shift();
   const follow=still()?1:1-exp(-dt*6);
   const lead=manual?0:.075;
   cx+=(world.x+vx*lead-cx)*follow;cy+=(world.y+vy*lead-cy)*follow;
   zoom+=(scale()*(boost&&!still()?.9:1)-zoom)*(1-exp(-dt*5));
   const p=nearest(()=>true);
   const before=focused;focused=p&&distance(p)<155?p.id:-1;
   if(focused!==before&&focused>=0&&!p.found)cue('armed');
   if(p&&!p.found&&distance(p)<57)collect(p);
   cross();
   if(dirty&&t-lastSave>1.35)save();
 }


 // The postal album is a collection, a set of clues and a return ticket
 // to visited places. Unvisited islands can only be marked on the compass.
 const insetButton=document.createElement('button');
 insetButton.id='mini-sea';insetButton.type='button';insetButton.hidden=true;sky.append(insetButton);
 const inset={a:0,b:0,left:0,top:0};
 function insetLayout(){
   const a=wide.open?min(w*.29,172):min(w*.211,114),b=a*19/27;
   const left=w-a-(wide.open?25:14),top=h-b-(wide.open?26:14);
   Object.assign(inset,{a,b,left,top});insetButton.hidden=!active()||h<195;
   Object.assign(insetButton.style,{width:a+10+'px',height:b+10+'px',left:left-5+'px',top:top-5+'px'});
 }
 const grid=$('#postbook .post-grid'),action=$('#postbook .book-action');

 function describe(id){
   const p=world.isles[id];bookChoice=id;
   for(const [i,el] of [...grid.children].entries())el.setAttribute('aria-pressed',String(i===id));
   const detail=!open(p)?T(...hints[id]):p.found?
    name(id)+' · '+T('Stamped','已盖邮戳')+'  /  '+String(p.x).padStart(4,'0')+' E · '+(1900-p.y)+' N':
    direction(p)+' · '+T(...hints[id]);
   $('.book-note').textContent=detail;
   action.textContent=!open(p)?T('Keep exploring','继续探索'):p.found?T('Revisit','重访此岛'):T('Set compass','设置罗盘');
 }
 const bookNav=document.createElement('div');bookNav.className='book-tabs';
 const tabs=['album','chart','night','print'].map(id=>{
   const b=document.createElement('button');b.type='button';b.className='book-'+id;bookNav.append(b);return b;
 });
 const atlas=document.createElement('canvas');atlas.width=1350;atlas.height=950;atlas.className='sea-atlas';atlas.setAttribute('aria-hidden','true');
 grid.before(bookNav,atlas);
  function switchPage(map){
   grid.hidden=map;atlas.hidden=!map;
   tabs[0].setAttribute('aria-pressed',!map);tabs[1].setAttribute('aria-pressed',map);
   if(map)window.paintFlightAtlas(atlas,world,night,bookChoice,name);
 }
 tabs[0].onclick=()=>switchPage(false);tabs[1].onclick=()=>switchPage(true);
 tabs[2].onclick=()=>{book.close();change()};
 tabs[3].onclick=()=>window.savePostcard(world,night,name);
 atlas.onclick=e=>{
   const r=atlas.getBoundingClientRect(),x=(e.clientX-r.x)/r.width*2700,y=(e.clientY-r.y)/r.height*1900;
   const d=p=>hypot(p.x-x,p.y-y);
   const p=world.isles.filter(open).sort((a,b)=>d(a)-d(b))[0];
   const gate=nextGate();
   if(gate&&d(gate)<92){book.close();if(!active())launch();direct();return}
   if(d(p)<305){cue('tick');describe(p.id);switchPage(true)}
 };
 function showBook(map=false){
   if(book.open)return;
   clear();save();grid.replaceChildren();
   $('.book-title').textContent=T('Air Mail','纸翼飞行')+'  /  '+(night?T('Night','夜航'):T('Day','日航'))+'  '+found()+' / 9';
   $('#book-name').textContent=T('Stamp album','飞行邮册');
   tabs[0].textContent=T('Stamps','邮票');tabs[1].textContent=T('Sea chart','海图');
   tabs[2].hidden=!unlocked;tabs[2].textContent=night?T('Day flight','日航'):T('Night flight','夜航');
   tabs[3].hidden=found()<9;tabs[3].textContent=T('Save postcard','保存明信片');
   buttonName($('.book-close'),T('Close album','合上邮册'));
   for(const p of world.isles){
     const b=document.createElement('button'),label=document.createElement('span'),img=document.createElement('canvas');
     img.width=280;img.height=340;img.setAttribute('aria-hidden','true');
     const g=img.getContext('2d');g.scale(2.5,2.5);
     window.paintStamp(g,{id:p.id,night,found:p.found});
     label.textContent=!open(p)?T('Hidden island','隐藏岛屿'):name(p.id);
     b.type='button';b.append(img,label);b.onclick=()=>{cue('tick');describe(p.id)};
     b.setAttribute('aria-label',label.textContent+' · '+(p.found?T('Collected','已收集'):T('Undiscovered','待发现')));
     grid.append(b);
   }
   describe(point()?.id??max(0,focused));switchPage(map);cue('view');book.showModal();book.scrollTop=0;schedule();
 }
 album.onclick=()=>showBook();insetButton.onclick=()=>showBook(true);
 $('.book-close').onclick=()=>book.close();
 book.onclick=e=>{if(e.target===book){
   const r=book.getBoundingClientRect();
   if(e.clientX<r.x||e.clientX>r.right||e.clientY<r.y||e.clientY>r.bottom)book.close();
 }};
 book.onclose=()=>{if(active())canvas.focus({preventScroll:true});last=0;schedule()};
 action.onclick=()=>{
   const p=world.isles[bookChoice];book.close();
   if(!active())launch();
   if(open(p)){
     guiding=false;ui();
     if(p.found){
       world.x=p.x+75;world.y=p.y+73;world.yaw=-2.68;
       pointed=-1;cameraReset();save();cue('open');
     }else{
       pointed=p.id;announce(direction(p)+' · '+name(p.id));cue('armed');
     }
   }
   schedule();
 };
 function render(){
   if(!w||!h||!ctx||root.classList.contains('ascending')||!visible&&!wide.open)return;
   const quiet=still();
   const run=available()?{stage:world.stage,gate:nextGate(),guiding,hot,flash:flash&&{...flash,age:t-flash.at}}:null;
   hot.x=hot.y=-100;
   window.paintPostMap(ctx,{
     w,h,x:cx,y:cy,t:quiet?0:t,zoom,night,still:quiet,
     isles:world.isles.filter(open),world,focus:point(),pointed,focused,
     playing:active(),wide:wide.open,bank,boost,wake,destination,press,
     inset,run,tailwind,speed:hypot(vx,vy),gold:rank(),stampCount:found(),
     name,T,burst:burst&&{...burst,age:t-burst.at}
   });
 }
 function blocked(){
   return document.hidden||root.classList.contains('ascending')||book.open||!!document.querySelector('dialog[open]:not(#air-wide)');
 }
 function tick(now){
   frame=0;
   if(!visible&&!wide.open||blocked())return;
   if(!active()&&last&&now-last<39){frame=requestAnimationFrame(tick);return}
   const dt=last?clamp((now-last)*.001,.001,.09):1/60;last=now;t+=dt;
   if(active()){
     const steps=Math.ceil(dt*85);
     for(let i=0;i<steps;i++)step(dt/steps);
     if(burst&&t-burst.at>2.35)burst=null;
     if(flash&&t-flash.at>(flash.done?3:1.26)){flash=null;caption()}
     elapsed+=dt;
     if(elapsed>.13){caption();elapsed=0}
   }
   render();
   if(!still()||active()&&(press||keys.size||destination||boost||cool||abs(vx)+abs(vy)>1||burst||flash||abs(zoom-scale())>.002))
     frame=requestAnimationFrame(tick);
 }
 function schedule(){
   if(!frame&&!blocked()&&(visible||wide.open)){last=0;frame=requestAnimationFrame(tick)}
 }
 function checkViewport(){
   if(!active()||wide.open||book.open||performance.now()<armScroll)return;
   const r=sky.getBoundingClientRect();
   if(r.bottom<min(95,h*.4)||r.top>innerHeight-min(95,h*.4))pause(true);
 }
 new ResizeObserver(layout).observe(sky);
 new IntersectionObserver(([e])=>{
   visible=e.isIntersecting;
   if(visible){layout();schedule()}else if(!wide.open&&active())pause(true);
 },{rootMargin:'260px 0px'}).observe(sky);
 window.addEventListener('scroll',checkViewport,{passive:true});
 window.addEventListener('pagehide',()=>{if(dirty)save()});
 window.addEventListener('hashchange',()=>{if(book.open)book.close();if(wide.open)wide.close()});
 document.addEventListener('visibilitychange',()=>{
   syncMusic();if(document.hidden){clear();save()}else schedule();
 });
 new MutationObserver(()=>{
   syncMusic();if(blocked())clear();
   else{last=0;schedule()}
 }).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
 new MutationObserver(()=>{ui();schedule()}).observe(root,{attributes:true,attributeFilter:['lang','class','data-theme','data-gold']});
 matchMedia('(prefers-reduced-motion:reduce)').addEventListener('change',schedule);
 ui();layout();
 return {active,pause,record,ui};
};
