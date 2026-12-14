/* The same hand appears as a section, a close-up, then an array of exposures. */
(()=>{
'use strict';
const $=s=>document.querySelector(s),root=document.documentElement;
const still=matchMedia('(prefers-reduced-motion: reduce)');
const stopped=()=>still.matches||root.classList.contains('frozen');
const zh=()=>root.lang.startsWith('zh'),T=(en,cn)=>zh()?cn:en;
const clamp=n=>Math.min(1,Math.max(0,n)),ease=t=>t*t*(3-2*t);
const layer=$('#overture'),take=$('#overture .take'),frames=$('#overture .exposures');
const play=$('#intro-replay'),shots=['assets/shot-0.webp','assets/shot-1.webp','assets/shot-2.webp'];
const clock=$('#overture .running'),glint=$('#overture .shutter');
let serial=0,returnTo=null,playing=false,timer=0;
// The operator can pull the aperture off axis. Registration lags the
// foreground by a few frames, so the depth survives between camera cuts.
layer.addEventListener('pointermove',e=>{
 if(!playing||stopped()||e.pointerType==='touch')return;
 const dx=2*e.clientX/innerWidth-1,dy=2*e.clientY/innerHeight-1;
 frames.style.translate=dx*24+'px '+dy*16+'px';
 take.querySelector('.rosette').style.translate=-dx*32+'px '+(-dy*32)+'px';
 take.querySelector('.verb').style.translate=-dx*10+'px '+(-dy*10)+'px';
},{passive:true});
function exitFilm(){
 if(!playing)return;
 serial++;playing=false;layer.hidden=true;layer.classList.remove('iris-out');
 clearTimeout(timer);frames.replaceChildren();
 for(const plane of [frames,take.querySelector('.rosette'),take.querySelector('.verb')])plane.style.translate='';
 if(returnTo){returnTo.focus({preventScroll:true});returnTo=null}
}
function film(replay=false){
 if(playing||document.querySelector('dialog[open]'))return;
 playing=true;const id=++serial;
 layer.hidden=false;if(replay){returnTo=play;$('#cut-skip').focus({preventScroll:true})}
 root.classList.remove('premiere');
 take.dataset.shot=0;clock.firstElementChild.textContent='01';clock.style.setProperty('--head','0%');
 try{sessionStorage.setItem('bl-cuts9','seen')}catch{}
 const photos=shots.map(src=>{const img=new Image();img.src=src;img.alt='';return img});
 const minimal=stopped();
 function cut(n,duration){
   take.dataset.shot=n;
   if(replay)document.dispatchEvent(new CustomEvent('studio-tone',{detail:{name:['scan','grasp','release'][n]}}));
   const plate=photos[n];clock.firstElementChild.textContent='0'+(n+1);
   const label=take.querySelectorAll('.verb span')[n];
   frames.replaceChildren();
   const narrow=matchMedia('(max-aspect-ratio:1/1)').matches;
   const key=(el,keys,opt={})=>{if(!minimal)el.animate(keys,{duration,easing:'cubic-bezier(.19,.82,.18,1)',fill:'both',...opt})};
   if(n===2){
     for(const k of [-3,3,-2,2,-1,1]){
       const echo=plate.cloneNode(),s=Math.abs(k);echo.className='echo';
       frames.append(echo);
       const at=(t)=>'translate(calc(-50% + '+k*t+'vw),'+(-50+s*3)+'%) rotate('+k*t*.61+'deg) scale('+(1-s*.06)+')';
       echo.style.transform=at(14);echo.style.opacity=.59-.13*s;
       key(echo,[{transform:at(0),opacity:0},{transform:at(14),opacity:.59-.13*s,offset:.62},{transform:at(15),opacity:.54-.12*s}],{delay:55*s,duration:duration-55*s});
     }
   }
   frames.append(plate);
   const center='translate(-50%,-50%) ';
   plate.style.transform=center+'scale(1)';
   key(plate,[{transform:center+['rotate(-9deg) scale(1.44)','scale(1.56) rotate(13deg)','scale(.88)'][n]},{transform:center+['rotate(5deg) scale(1.02)','scale(1.01) rotate(-3deg)','scale(1.06)'][n]}]);
   const dist=narrow?'0,36%':(n===1?'17%,0':'-17%,0');
   key(label,[{transform:'translate('+dist+')',clipPath:'inset(0 0 99% 0)'},{transform:'translate(0,0)',clipPath:'inset(-25% -10% -25% -10%)',offset:.64},{transform:'translate(0,0)'}]);
   if(n)key(glint,[{transform:'translateX(-114%)'},{transform:'translateX(114%)'}],{duration:440,easing:'ease-out'});
 }
 timer=setTimeout(exitFilm,4900);
 let at=0,previous=-1;
 function advance(time){
   if(id!==serial)return;
   if(!at)at=time;
   const t=time-at,n=t<860?0:t<1630?1:2;
   if(n!==previous){cut(n,[860,770,1110][n]);previous=n}
   clock.style.setProperty('--head',Math.min(100,t/27.4)+'%');
   if(t<2740)requestAnimationFrame(advance);
   else if(minimal)exitFilm();
   else{
     if(!replay&&scrollY===0&&!stopped()){
       const row=[...document.querySelectorAll('.bio > *')];
       row.forEach((el,i)=>el.animate([{opacity:0,transform:'translate3d(0,22px,0)'},{opacity:1,transform:'translate3d(0,0,0)'}],
         {duration:600,delay:220+48*i,easing:'cubic-bezier(.13,.82,.26,1)',fill:'backwards'}));
     }
     layer.classList.add('iris-out');clearTimeout(timer);timer=setTimeout(exitFilm,565);
   }
 }
 const wait=Promise.race([photos[0].decode().catch(()=>{}),new Promise(r=>setTimeout(r,160))]);
 wait.then(()=>{if(id===serial)requestAnimationFrame(advance)});
}
play.onclick=()=>film(true);
layer.addEventListener('click',exitFilm);
for(const name of ['wheel','touchmove','hashchange','scroll','pagehide'])window.addEventListener(name,exitFilm,{passive:true});
document.addEventListener('keydown',e=>{
 if(!playing)return;
 exitFilm();
 if(['Escape','Enter',' '].includes(e.key)){e.preventDefault();e.stopImmediatePropagation()}
},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden)exitFilm()});
if(root.classList.contains('premiere')&&!location.hash&&scrollY<2&&!stopped())film();
else root.classList.remove('premiere');


// Synthetic re-enactment. The camera feed never enters this component.
const scene=$('#study'),canvas=$('#exposure'),range=$('#film-time'),picker=$('#cut-select'),position=$('.cut-index');
const c=canvas.getContext('2d'),images=[],sources=["assets/cell-0.webp", "assets/cell-1.webp", "assets/cell-2.webp", "assets/cell-3.webp", "assets/cell-4.webp", "assets/cell-5.webp", "assets/cell-6.webp", "assets/cell-7.webp", "assets/cell-8.webp", "assets/cell-9.webp", "assets/cell-10.webp", "assets/cell-11.webp", "assets/cell-12.webp", "assets/cell-13.webp", "assets/cell-14.webp", "assets/cell-15.webp", "assets/cell-16.webp", "assets/cell-17.webp", "assets/cell-18.webp", "assets/cell-19.webp", "assets/cell-20.webp", "assets/cell-21.webp", "assets/cell-22.webp", "assets/cell-23.webp", "assets/cell-24.webp", "assets/cell-25.webp", "assets/cell-26.webp", "assets/cell-27.webp", "assets/cell-28.webp", "assets/cell-29.webp", "assets/cell-30.webp", "assets/cell-31.webp", "assets/cell-32.webp"],centers=[[0.6791,0.3976],[0.6834,0.3964],[0.6867,0.3958],[0.6885,0.3962],[0.6886,0.3979],[0.6869,0.4011],[0.6834,0.4057],[0.6782,0.412],[0.6715,0.4197],[0.6635,0.429],[0.6543,0.4395],[0.6444,0.4511],[0.6341,0.4635],[0.6236,0.4762],[0.6135,0.4889],[0.6043,0.5008],[0.5964,0.5114],[0.5906,0.5197],[0.5876,0.5248],[0.5862,0.5279],[0.5843,0.5311],[0.5942,0.5177],[0.5531,0.5395],[0.5041,0.5643],[0.4635,0.5824],[0.4469,0.5818],[0.4445,0.5665],[0.433,0.5497],[0.4053,0.5401],[0.3746,0.5359],[0.328,0.545],[0.2523,0.5729],[0.1473,0.6198]];
const colors={perfect:'#ffce49',hit:'#6de3c9',miss:'#ff7882'};
let near=false,initialized=false,locked=false,current=0,lastPoint=0,request=0;
let trial=0,choices=[],limit=20,auto=0;
const sizes=()=>{const width=canvas.clientWidth,height=canvas.clientHeight,dpr=Math.min(2,window.devicePixelRatio||1,Math.sqrt(2600000/Math.max(1,width*height)));
 if(canvas.width!==Math.round(dpr*width)||canvas.height!==Math.round(dpr*height)){canvas.width=Math.round(dpr*width);canvas.height=Math.round(dpr*height)}
 c.setTransform(dpr,0,0,dpr,0,0);
 return [width,height]};
const frameName=(kind)=>kind==='miss'?T('Slip','滑落'):kind==='perfect'?T('Perfect','完美'):T('Grasp','抓取');
function choose(i){
 trial=i;
 const kind=choices[trial];
 limit=kind==='miss'?32:20;
 scene.dataset.result=kind;
 $('.inset-title i').textContent=frameName(kind);
 range.max=limit;
 range.setAttribute('aria-label',T('Scrub the motion','拖动查看动作'));
 for(const [j,button] of [...picker.children].entries())button.setAttribute('aria-pressed',String(i===j));
}
function options(){
 const played=window.motionMemory?.length;
 choices=played?[...window.motionMemory]:['capture','miss'];
 picker.setAttribute('aria-label',T('Motion studies','动作研究'));
 picker.replaceChildren();
 for(const [i,k] of choices.entries()){
   const b=document.createElement('button');b.type='button';
   b.textContent=(played?'0'+(i+1)+' ':'')+frameName(k);
   if(played)b.style.setProperty('--dot',colors[k]);
   b.onclick=()=>{choose(i);locked=true;current=stopped()?1:0;auto=stopped()?0:performance.now();refresh()};
   picker.append(b);
 }
 choose(played?Math.min(trial,choices.length-1):0);
 refresh();
}
function load(){
 if(initialized)return;initialized=true;
 // Prioritize the large intervals so any connection fills the strip first.
 const queue=[0,5,10,15,20,26,32,3,8,13,18,23,29,...sources.map((_,i)=>i)];
 const next=()=>{
   while(queue.length){
    const i=queue.shift();if(images[i])continue;
    const img=images[i]=new Image();
    img.onload=()=>{refresh();next()};img.onerror=next;
    img.decoding='async';img.fetchPriority='low';img.src=sources[i];break;
   }
 };
 for(let i=0;i<4;i++)next();
}
function refresh(){if(!request&&near&&!document.hidden)request=requestAnimationFrame(paint)}
function paint(now){
 request=0;if(!near||document.hidden)return;
 if(auto){
  if(stopped()){current=1;auto=0}
  else{const k=clamp((now-auto)/(limit===32?2000:1500));current=ease(k);if(k===1)auto=0;else refresh()}
 }else if(!locked){
   current=stopped()?.54:ease(clamp((innerHeight*.8-scene.getBoundingClientRect().top)/(innerHeight*.83)));
 }
 const [w,h]=sizes(),m=parseFloat(getComputedStyle(range).left)||25,bottom=h-(w<760?80:Math.max(92,Math.min(128,.062*w+16)));
 const hit=Math.round(current*limit),accent=getComputedStyle(scene).getPropertyValue('--cast').trim(),pad=String(hit+1).padStart(2,'0');
 range.value=hit;range.setAttribute('aria-valuetext',frameName(choices[trial])+' '+(hit+1)+' / '+(limit+1));
 const countText=pad+' / '+(limit+1);if(position.textContent!==countText)position.textContent=countText;
 scene.style.setProperty('--slot',(12+76*current)+'%');
 c.clearRect(0,0,w,h);
 const count=w<640?3:w<1060?5:7;
 const size=Math.min(w<640?w*.63:w<1060?w*.34:w*.27,(bottom+20)*.98);
 const x=k=>.5*w+(k-.5)*(w-size*.94);
 const rows=Array.from({length:count},(_,i)=>i/(count-1));
 const sorted=rows.sort((a,b)=>Math.abs(b-current)-Math.abs(a-current));
 function stamp(q,foreground){
  const nearest=Math.round(q*limit);
  let j=nearest;
  for(let d=0;d<=limit;d++){
    if(images[nearest+d]?.naturalWidth&&nearest+d<=limit){j=nearest+d;break}
    if(images[nearest-d]?.naturalWidth){j=nearest-d;break}
  }
  const img=images[j];if(!img?.naturalWidth)return;
  const dist=Math.abs(current-q),a=foreground?1:(.34+.15*(1-dist))*ease(clamp(dist*(count-1)*1.4));
  const dw=foreground?size*1.09:size*(.87-.22*dist),dh=dw*1.28;
  const left=x(q)-dw*.49,top=bottom-dh*.96;
  c.save();c.globalAlpha=a;c.globalCompositeOperation=foreground?'source-over':'screen';
  c.drawImage(img,left,top,dw,dh);
  c.restore();
  if(foreground){
   const [u,v]=centers[j],cx=left+u*dw,cy=top+v*dh;
   const light=c.createRadialGradient(cx,cy,1,cx,cy,dw*.42);
   light.addColorStop(0,accent+'38');light.addColorStop(1,accent+'00');c.fillStyle=light;c.globalCompositeOperation='screen';
   c.fillRect(cx-dw*.5,cy-dw*.5,dw,dw);c.globalCompositeOperation='source-over';
  }
 }
 c.save();
 const clip=c.createLinearGradient(0,0,0,bottom);
 clip.addColorStop(0,'#fff0');clip.addColorStop(.08,'#fff');clip.addColorStop(.84,'#fff');clip.addColorStop(1,'#fff0');
 for(const q of sorted)stamp(q,false);
 stamp(current,true);
 c.globalCompositeOperation='destination-in';c.fillStyle=clip;c.fillRect(0,0,w,h);
 c.restore();
 const span=w-2*m,dy=bottom+6,marker=m+span*current;
 c.fillStyle='#a0bfdb5e';c.fillRect(m,dy,span,1);
 c.fillStyle=accent;c.fillRect(m,dy,span*current,1);
 const n=limit*(w<700?1:3);
 for(let i=0;i<=n;i++){
   c.fillStyle=i/n<=current?accent:'#a5bbd88f';
   const height=i%(w<700?4:12)?5:12;
   c.fillRect(m+i/n*span,dy+3,1,height);
 }
 c.fillStyle=accent;c.beginPath();c.moveTo(marker-5,dy-8);c.lineTo(marker+5,dy-8);c.lineTo(marker,dy-2);c.fill();c.fillRect(marker-1,dy,2,19);
 lastPoint=scrollY;
}
scene.hidden=false;
range.addEventListener('input',()=>{locked=true;auto=0;current=+range.value/limit;refresh()});
new IntersectionObserver(([entry])=>{
 near=entry.isIntersecting;if(near){load();refresh()}else{locked=false;auto=0}
},{rootMargin:'180px 0px'}).observe(scene);
new ResizeObserver(refresh).observe(scene);
window.addEventListener('scroll',()=>{
 if(locked&&!auto&&Math.abs(lastPoint-scrollY)>1&&!stopped())locked=false;
 refresh();
},{passive:true});
window.addEventListener('catchmemory',()=>{trial=Math.max(0,window.motionMemory.length-1);options()});
new MutationObserver(options).observe(root,{attributes:true,attributeFilter:['lang']});
new MutationObserver(refresh).observe(root,{attributes:true,attributeFilter:['class']});
document.addEventListener('visibilitychange',refresh);
still.addEventListener('change',refresh);
options();
})();
