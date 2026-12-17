/* The diagrams are illustrative. Results are from the linked pull requests. */
(()=>{
 'use strict';
 const root=document.getElementById('contributions');
 const items=window.networkWorks.filter(w=>w.pull);
 if(!root||!items.length)return;
 const $=s=>root.querySelector(s),html=document.documentElement;
 const canvas=$('.study-model'),stage=$('.study-stage'),sky=$('.study-sky'),ghost=$('.study-out');
 const c=canvas.getContext('2d'),input=$('input'),player=$('.study-play');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const still=()=>reduced.matches||html.classList.contains('frozen');
 const lang=()=>Number(html.lang.startsWith('zh')),T=(en,zh)=>lang()?zh:en;
 const tone=(name,level)=>document.dispatchEvent(new CustomEvent('studio-tone',{detail:{name,level}}));
 const selectors=[],pages=[],lights=[],number=n=>String(n).padStart(2,'0');
 const hues={handoff:['#f76331','#264bcd','#ffc584'],tetra:['#8545f8','#413cfa','#e5bbff'],field:['#00c885','#137ec5','#d2ff92']};
 const colors=i=>hues[items[i].diagram]||hues.handoff;
 const drawStudy=i=>window.studies[items[i].diagram];
 const el=(parent,tag,cls)=>{
   const node=document.createElement(tag);if(cls)node.className=cls;
   parent.append(node);return node;
 };
 let selected=0,frame=0,visible=false,arrived=false,playing=false,last=0,time=0,u=.87;
 let px=0,py=0,tx=0,ty=0,held=false,dirty=true,delay=0,lastStep='',busy=false;
 const span=()=>items[selected].diagram==='handoff'?3450:2900;
 const art=$('.study-art'),controls=[...root.querySelectorAll('.study-arrows button')];
 root.hidden=false;
 root.classList.toggle('wait-for-study',!still());
 for(const [i,w] of items.entries()){
   const b=el($('.contrib-select'),'button');
   b.type='button';b.setAttribute('aria-controls','study-'+w.id);
   const preview=el(b,'canvas');preview.setAttribute('aria-hidden','true');
   preview.width=180;preview.height=154;
   const label=el(b,'span');label.textContent=w.pull;
   b.onclick=()=>choose(i);
   b.onkeydown=e=>{
     const k={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:items.length-1}[e.key];
     if(k==null)return;
     e.preventDefault();choose(k);selectors[selected].focus({preventScroll:true});
   };
   selectors.push(b);
   const light=el($('.study-light'),'i');
   light.style.setProperty('--glow',colors(i)[0]);light.style.setProperty('--haze',colors(i)[1]);lights.push(light);
   const page=el($('.study-pages'),'div','contrib-text');
   page.id='study-'+w.id;
   const h=el(page,'h4');el(h,'span');h.append(' ');el(h,'em');
   el(page,'p','summary');
   const result=el(page,'p','finding');
   el(result,'strong').textContent=w.metric||'';el(result,'span');
   const link=el(page,'a','under');
   link.href=w.link;link.target='_blank';link.rel='noopener';link.dataset.projectId=w.id;
   link.innerHTML='<span></span><svg class="ic" aria-hidden="true"><use href="#ne"/></svg>';
   pages.push(page);
 }
 $('.study-max').textContent=' / '+number(items.length);
 function labels(){
   for(const [i,w] of items.entries()){
     const page=pages[i],q=s=>page.querySelector(s);
     const title=T(w.name,w.zh),cut=lang()?(w.diagram==='field'?3:Math.max(0,title.length-2)):Math.max(0,title.indexOf(' '));
     q('h4').childNodes[1].textContent=lang()?'':' ';
     q('h4 span').textContent=title.slice(0,cut);q('h4 em').textContent=title.slice(cut).trim();
     q('.summary').textContent=T(w.en,w.cn);
     q('.finding span').textContent=w.outcome?.[lang()]||T(w.result,w.resultZh);
     q('.under span').textContent=T('View pull request','查看代码提案')+' #'+w.link.split('/').pop();
   }
   $('.study-category').textContent=items[selected].subject?.[lang()]||T('Open source','开源贡献');
   $('.study-num').textContent=number(selected+1);
   status(true);
 }
 function status(force=false){
   const k=items[selected].diagram;
   const desc=k==='handoff'?(u<.53?T('Policy','策略控制'):u<.74?T('Direct','直接控制'):T('Lift','抬起方块')):
     k==='tetra'?(u<.8?T('Inverted','单元翻转'):T('Repaired','完成修复')):
     T('Batch ','批次 ')+Math.min(5,1+Math.floor(u*5))+' / 5';
   const progress=Math.round(u*100);
   if(force||Number(input.value)!==progress)input.value=progress;
   if(force||root.style.getPropertyValue('--value')!==progress+'%')root.style.setProperty('--value',progress+'%');
   if(desc!==lastStep||force){
     $('.diagram-label').textContent=desc;lastStep=desc;
   }
   const spoken=desc+' · '+progress+'%';
   if(input.getAttribute('aria-valuetext')!==spoken)input.setAttribute('aria-valuetext',spoken);
   const mode=playing?'pause':u>=1?'repeat':'run';
   if(force||mode!==player.dataset.mode){
     player.dataset.mode=mode;
     const text=playing?T('Pause illustration','暂停演示'):u>=1?T('Replay illustration','重播演示'):T('Play illustration','播放演示');
     player.setAttribute('aria-label',text);player.title=text;
   }
 }
 // Seeded paper grain and fine, engraved orbital graduations. Painted once
 // per change of subject instead of stroking thousands of marks per frame.
 function chart(){
   const g=sky.getContext('2d'),[warm,cold,light]=colors(selected),tau=Math.PI*2;
   const day=html.dataset.theme==='light';
   let seed=9147;
   const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
   g.setTransform(1.25,0,0,1.25,0,0);g.clearRect(0,0,960,680);
   g.save();g.translate(476,326);
   const disk=g.createLinearGradient(-90,-259,40,252);
   disk.addColorStop(0,warm+'96');disk.addColorStop(.53,cold+'52');disk.addColorStop(1,cold+'00');
   g.fillStyle=disk;g.beginPath();g.arc(0,0,252,0,tau);g.fill();
   g.fillStyle=day?'#191d34':'#fff0cf';
   for(let y=-251;y<246;y+=4){
     const x=Math.sqrt(252*252-y*y);
     g.globalAlpha=.32*(246-y)/497;g.fillRect(-x,y,2*x,.65);
   }
   for(let i=0;i<14000;i++){
     const a=rnd()*tau,r=Math.sqrt(rnd())*252;
     g.globalAlpha=rnd()*.25;g.fillRect(Math.cos(a)*r,Math.sin(a)*r,rnd()*1.8,1.1);
   }
   const ink=day?'#111c37':light;
   g.strokeStyle=ink;g.fillStyle=ink;g.lineWidth=1;
   for(let i=0;i<200;i++){
     const a=i*tau/200,r=272,off=i%10===0?11:i%5===0?6:3;
     g.globalAlpha=i%10===0?.73:.33;
     g.beginPath();g.moveTo(Math.sin(a)*r,Math.cos(a)*r);g.lineTo(Math.sin(a)*(r+off),Math.cos(a)*(r+off));g.stroke();
   }
   for(const [x,y,r,a] of [[296,296,0,.24],[407,184,-.39,.38],[418,171,-.40,.16]]){
     g.globalAlpha=a;g.beginPath();g.ellipse(0,0,x,y,r,0,tau);g.stroke();
   }
   for(let i=0;i<128;i++){
     const a=rnd()*tau,r=260+158*rnd(),x=r*Math.cos(a),y=297*Math.sin(a)*(.44+.55*rnd());
     g.globalAlpha=.3+rnd()*.55;g.beginPath();g.arc(x,y,.4+rnd()*1.2,0,tau);g.fill();
   }
   for(const [x,y,k] of [[-352,90,8],[332,-194,12],[384,64,5],[-233,-198,6]]){
     g.globalAlpha=.95;g.beginPath();g.moveTo(x-k,y);g.quadraticCurveTo(x,y,x,y-k);g.quadraticCurveTo(x,y,x+k,y);
     g.quadraticCurveTo(x,y,x,y+k);g.quadraticCurveTo(x,y,x-k,y);g.fill();
   }
   g.restore();
 }
 function paint(){
   c.setTransform(canvas.width/960,0,0,canvas.height/680,0,0);c.clearRect(0,0,960,680);
   c.save();drawStudy(selected)?.(c,u,time,px,py);c.restore();
   dirty=false;
 }
 function render(stamp){
   frame=0;if(!visible||document.hidden)return;
   const dt=last?Math.max(0,Math.min(.08,(stamp-last)*.001)):0;
   if(!dirty&&!playing&&dt<.04){wake();return}
   last=stamp;
   const quiet=still(),speed=1-Math.exp(-dt*7);
   if(!quiet){
     time+=dt;px+=(tx-px)*speed;py+=(ty-py)*speed;
     sky.style.transform='translate3d('+(-px*1.25)+'%,'+(-py*1.2)+'%,0)';
   }
   if(playing&&delay>0)delay-=dt;
   else if(playing){
     u=Math.min(1,u+dt*1000/span());
     if(u>=1)playing=false;
     status();
   }
   paint();
   if(!quiet||playing)wake();
 }
 function wake(){if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(render)}
 const animations=new Set();
 function run(node,keys,ms,wait=0,easing='cubic-bezier(.2,.77,.17,1)'){
   const a=node.animate(keys,{duration:ms,delay:wait,easing,fill:'both'});
   animations.add(a);a.onfinish=()=>{a.cancel();animations.delete(a)};return a;
 }
 function clear(){
   for(const a of animations)a.cancel();
   animations.clear();ghost.hidden=true;busy=false;pages.forEach(p=>p.classList.remove('leaving'));
 }
 function intro(prev=-1,d=1){
   // Counter-moving cut: the outgoing drawing folds behind the scan line;
   // the next drawing and its typography travel at different depths.
   const first=prev<0,old=pages[prev],next=pages[selected],cut=d>0;
   const mask=n=>'polygon('+n+'% 0,'+(n+129)+'% 0,'+(n+107)+'% 100%,'+(n-22)+'% 100%)';
   if(!first){
     busy=true;old.classList.add('leaving');ghost.hidden=false;
     const finish=run(ghost,[{transform:'none',clipPath:mask(-2),opacity:1},{transform:'translateX('+(-d*16)+'%) scale(.88)',clipPath:mask(-d*138),opacity:.2}],380,0,'cubic-bezier(.58,0,.5,1)');
     finish.onfinish=()=>{ghost.hidden=true;busy=false;finish.cancel();animations.delete(finish)};
     run(old,[{opacity:1,transform:'none'},{opacity:0,transform:'translateY('+(-15*d)+'px)'}],175,0,'ease-in').onfinish=function(){
       old.classList.remove('leaving');animations.delete(this);this.cancel();
     };
   }else{
     run($('#contrib-title'),[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 -10% 0 0)'}],680);
     selectors.forEach((n,i)=>run(n,[{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],480,110+i*60));
   }
   const offset=first?90:145;
   run(canvas,[{clipPath:mask(d*138),transform:'translateX('+(d*10)+'%) scale(1.08)'},{clipPath:mask(-2),transform:'none'}],first?980:660,offset);
   run(sky,[{transform:'scale(.78) rotate('+(-17*d)+'deg)',opacity:0},{transform:'none',opacity:1}],first?1100:800);
   run($('.study-beam'),[{left:cut?'96%':'4%',opacity:0,transform:'skewX(-17deg)'},{opacity:.95,offset:.36},{left:cut?'4%':'96%',opacity:0,transform:'skewX(-17deg)'}],first?900:630,offset);
   run($('#contrib-title svg'),[{transform:'rotate(-140deg) scale(.3)'},{transform:'none'}],650);
   const bits=[next.querySelector('h4 span'),next.querySelector('h4 em'),next.querySelector('p'),next.querySelector('.finding'),next.querySelector('a')];
   bits.forEach((node,i)=>run(node,[{opacity:0,transform:'translateY('+(d*(i<2?26:16))+'px)',clipPath:cut?'inset(0 -20% 100% -20%)':'inset(100% -20% 0 -20%)'},
     {opacity:1,transform:'none',clipPath:'inset(-35% -20% -35% -20%)'}],i<2?565:450,offset+28+i*67));
   run($('.study-num'),[{opacity:0},{opacity:1}],255,70);
 }
 function apply(){
   root.dataset.art=items[selected].diagram;
   selectors.forEach((b,i)=>{
     const on=i===selected;
     b.setAttribute('aria-pressed',String(on));pages[i].classList.toggle('active',on);
     pages[i].inert=!on;pages[i].setAttribute('aria-hidden',String(!on));lights[i].classList.toggle('selected',on);
   });
   labels();chart();
 }
 function choose(n){
   const next=(n+items.length)%items.length,prev=selected;
   const d=n<selected?-1:1;
   clear();arrived=true;
   if(!window.voyage?.visit(items[next].id))tone('map-note',next*2+2);
   if(!still()&&next!==prev)ghost.getContext('2d').drawImage(canvas,0,0);
   selected=next;u=still()?.86:0;playing=!still();delay=.34;last=0;
   apply();paint();
   if(!still()&&next!==prev)intro(prev,d);
   wake();
 }
 controls.forEach((b,i)=>{b.onclick=()=>choose(selected+(i?1:-1))});
 player.onclick=()=>{
   window.voyage?.visit(items[selected].id);
   if(u>=1)u=0;
   playing=!playing;delay=0;last=0;dirty=true;status();wake();
 };
 function scrub(value){
   if(!arrived)arrived=true;
   if(busy||animations.size)clear();
   playing=false;u=Math.max(0,Math.min(1,value));dirty=true;status();wake();
   window.voyage?.visit(items[selected].id);
 }
 input.oninput=()=>scrub(input.valueAsNumber/100);
 input.onpointerdown=()=>{playing=false;status()};
 function point(e){
   const box=stage.getBoundingClientRect(),x=(e.clientX-box.left)/box.width;
   tx=Math.min(1,Math.max(-1,(x-.5)*2));ty=(e.clientY-box.top)/box.height*2-1;
   if(held)scrub((x-.06)/.88);
 }
 // A touch can start a vertical page scroll. Wait for horizontal intent
 // or a completed tap before pausing the illustration and recording a visit.
 let pending=null;
 stage.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return;
   stage.setPointerCapture(e.pointerId);
   if(e.pointerType==='touch'){pending={x:e.clientX,y:e.clientY};return}
   held=true;point(e);
 };
 stage.onpointermove=e=>{
   if(!e.isPrimary)return;
   if(pending){
     const dx=Math.abs(e.clientX-pending.x),dy=Math.abs(e.clientY-pending.y);
     if(Math.max(dx,dy)<7)return;
     pending=null;
     if(dy>=dx)return;
     held=true;
   }
   point(e);
 };
 stage.onpointerup=e=>{
   if(!e.isPrimary)return;
   if(pending){held=true;point(e)}
   held=false;pending=null;
 };
 stage.onlostpointercapture=stage.onpointercancel=e=>{
   if(e.isPrimary){held=false;pending=null}
 };
 stage.onpointerleave=()=>{tx=ty=0};
 function pause(){
   if(still()){
     root.classList.remove('wait-for-study');
     playing=false;px=py=0;clear();sky.style.transform='';status(true);
   }
   dirty=true;last=0;wake();
 }
 const previews=()=>{
   for(const [i,b] of selectors.entries()){
     const thumb=b.querySelector('canvas'),g=thumb.getContext('2d');
     g.setTransform(.215,0,0,.215,-13,5);
     drawStudy(i)?.(g,[.92,.15,.54][i]??.75,1,0,0);
   }
 };
 function enter(){
   root.classList.remove('wait-for-study');
   if(arrived)return;
   arrived=true;playing=!still();delay=.6;
   if(playing){u=0;paint();intro()}else{u=.88;paint()}
   status(true);
 }
 const observe=new IntersectionObserver(entries=>{
   for(const e of entries){
     visible=e.isIntersecting;
     if(visible){last=0;dirty=true;wake();position()}
     else{cancelAnimationFrame(frame);frame=0;clear()}
   }
 });
 observe.observe(root);
 // Keep normal wheel and touch scrolling. Only the art recedes at the
 // section's trailing edge, so the reader can still use the project links.
 let scrollFrame=0;
 function position(){
   scrollFrame=0;
   if(!visible||still()){art.style.transform='';art.style.opacity='';return}
   const box=stage.getBoundingClientRect();
   if(root.getBoundingClientRect().top<innerHeight*.92&&box.bottom>0)enter();
   const f=Math.min(1,Math.max(0,(innerHeight*.18-box.bottom)/(box.height*.52)+.73));
   art.style.transform='translateY('+(-f*6)+'%) scale('+(1-f*.12)+') rotate('+(-f*3)+'deg)';
   art.style.opacity=1-f*.83;
 }
 const onScroll=()=>{if(!scrollFrame&&visible)scrollFrame=requestAnimationFrame(position)};
 new IntersectionObserver(e=>{if(e.some(v=>v.isIntersecting)){enter();position()}},{rootMargin:'0px 0px -10% 0px'}).observe(root);
 window.addEventListener('scroll',onScroll,{passive:true});
 window.addEventListener('resize',onScroll);
 document.addEventListener('visibilitychange',()=>{last=0;if(!document.hidden)wake()});
 reduced.addEventListener('change',()=>{pause();position()});
 new MutationObserver(changes=>{
   for(const change of changes){
     if(change.attributeName==='lang'){clear();labels()}
     if(change.attributeName==='data-theme')chart();
     if(change.attributeName==='class'&&html.classList.contains('frozen')!==change.oldValue?.split(/\s+/).includes('frozen')){pause();position()}
   }
 }).observe(html,{attributes:true,attributeOldValue:true,attributeFilter:['lang','data-theme','class']});
 apply();previews();
})();
