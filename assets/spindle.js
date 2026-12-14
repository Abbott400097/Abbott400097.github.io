/* The three pointers first lay out a sheet, then proof its colours by
   moving the same control that the reader can grab. Coordinates are local
   to the row, so it stays attached through a normal wheel or touch scroll. */
(()=>{
'use strict';
const book=document.getElementById('more-work');
if(!book||!window.IntersectionObserver)return;
const row=book.querySelector('.ed-row'),replay=book.querySelector('.spindle-repeat');
const root=document.documentElement;
const quiet=matchMedia('(prefers-reduced-motion:reduce), (forced-colors:active)');
const stack=matchMedia('(max-width:800px)');
const stopped=()=>quiet.matches||root.classList.contains('frozen');
const zh=()=>root.lang.startsWith('zh');
const T=(en,cn)=>zh()?cn:en;
const labels=()=>[T('Pose','姿态'),T('Recall','记忆'),T('Motion','运动')];
const swatches=['#ff8766','#90daff','#ffdf67'];
const clamp=n=>Math.min(1,Math.max(0,n)),lerp=(x,y,a)=>x+(y-x)*a;
const sweep=n=>{const p=clamp(n);return p*p*(3-2*p)};
const ease=n=>1-(1-clamp(n))**3;
const active=new Map(),seen=new Set();
const cards=Array.from(row.querySelectorAll('article'),(el,i)=>{
  const scene=el.querySelector('.ed-scene');
  const card={el,i,scene,input:el.querySelector('input'),art:el.querySelector('canvas'),words:[...el.querySelectorAll('h4,p,.ed-links')]};
  const takeOver=()=>{seen.add(card);end(card)};
  for(const name of ['pointerdown','focusin','keydown','input'])el.addEventListener(name,takeOver,{capture:true});
  return card;
});
let frame=0;
const pose=(card,u)=>card.scene.dispatchEvent(new CustomEvent('sample-print',{detail:u}));
function mark(type,i){
  const node=document.createElement('span');node.className='print-'+type;
  node.setAttribute('aria-hidden','true');node.style.setProperty('--guide',swatches[i]);row.append(node);return node;
}
function end(card){
  const work=active.get(card);
  if(!work)return;
  work.guides.forEach(el=>el.remove());
  const {el,words}=card;
  el.classList.remove('in-press');
  for(const key of ['--bare','--unprinted','transform'])el.style.removeProperty(key);
  words.forEach(word=>word.style.removeProperty('--left'));
  pose(card,null);
  active.delete(card);
  if(!active.size){replay.classList.remove('busy');cancelAnimationFrame(frame);frame=0}
}
function reset(){cards.forEach(end)}
function build(card,delay=0){
  if(stopped()||document.hidden)return;
  end(card);seen.add(card);
  const {el,i,art}=card,w=el.offsetWidth,h=el.offsetHeight,ah=art.offsetHeight;
  const x=el.offsetLeft,y=el.offsetTop,solo=stack.matches;
  const mouse=mark('mouse',i),box=mark('box',i),line=mark('finder',i);
  box.innerHTML='<i></i><i></i><i></i><i></i>';
  mouse.innerHTML='<svg viewBox="0 0 30 33"><path d="M2 2L9 28L14 20L21 30L26 27L19 17L29 16Z" fill="var(--guide)" stroke="#101c38" stroke-width="1.6" stroke-linejoin="round"/></svg><span></span>';
  mouse.lastElementChild.textContent=labels()[i];
  el.classList.add('in-press');
  const padding=parseFloat(getComputedStyle(el.querySelector('h4')).marginLeft);
  const fromX=solo?w*.82:row.offsetWidth*[.39,.70,.54][i]-x;
  const tx=card.input.valueAsNumber/100;
  const duration=solo?.78:1;
  const state={guides:[mouse,box,line],start:performance.now()+delay,at:-1};
  active.set(card,state);replay.classList.add('busy');
  const place=(node,left,top,a=1,tail='')=>{
    node.style.transform='translate3d('+(x+left)+'px,'+(y+top)+'px,0) '+tail;
    node.style.opacity=a;
  };
  state.render=now=>{
    const t=(now-state.start)/duration;
    if(t>2950){end(card);return}
    if(t<0)return;
    const p=(at,dt)=>sweep((t-at)/dt);
    const visible=p(0,150)*(1-p(2630,310));
    const travel=p(0,438),drag=p(448,476);
    const left=lerp(fromX,0,travel);
    let mx=left+w*drag,my=lerp(-34,0,travel)-32*Math.sin(Math.PI*travel)+h*drag;
    const pull=1-p(1690,405);
    const offset=solo?0:[-6,3,12][i]*pull;
    const lift=solo?0:[4,-6,8][i]*pull;
    const draw=p(762,551),color=p(840,620);
    // An uninked page precedes the print. Each pass has its own timing.
    el.style.setProperty('--unprinted',100*(1-draw)+'%');
    el.style.setProperty('--bare',100*(1-color)+'%');
    el.style.transform='translate('+offset+'px,'+lift+'px) rotate('+([-.77,.42,1.42][i]*pull)+'deg)';
    card.words.forEach((word,k)=>word.style.setProperty('--left',100*(1-ease((t-1070-k*158)/410))+'%'));
    box.style.width=(10+(w-4)*drag)+'px';box.style.height=(10+(h-4)*drag)+'px';
    place(box,offset-3,lift-3,p(400,93)*(1-p(1980,200)),'rotate('+([-.77,.42,1.42][i]*pull)+'deg)');
    if(!solo&&i===1)place(line,-x-row.offsetWidth*.04,0,p(1570,132)*(1-p(2060,153)));
    if(t>=924){
      const pos=[[.08,.92],[.92,.10],[.06,.96]][i];
      const a=p(924,387),b=p(1311,635),c=p(1946,545),leave=p(2500,438);
      const phase=lerp(lerp(pos[0],pos[1],b),tx,c);
      mx=lerp(w,padding+(w-2*padding)*phase,a)-leave*w*.12;
      my=lerp(h,ah+16,a)-45*Math.sin(a*Math.PI)-leave*84;
      pose(card,lerp(tx,phase,a));
    }
    if(t>=920&&state.at<920)document.dispatchEvent(new CustomEvent('studio-tone',{detail:{name:'print',level:i,pan:(i-1)*.4}}));
    state.at=t;
    const press=p(365,64)-p(480,100)+p(1190,100)-p(1370,120);
    const tilt=lerp([25,-12,-30][i],0,travel)+14*Math.sin(drag*Math.PI)-12*Math.sin(p(940,415)*Math.PI);
    mouse.classList.toggle('flipped',mx>w*.69);
    mouse.classList.toggle('on-rail',t>1260);
    place(mouse,Math.min(row.offsetWidth-x-25,mx+offset),my+lift,visible,'rotate('+tilt+'deg) scale('+(1-.25*press)+')');
  };
  state.render(state.start);
  if(!frame)frame=requestAnimationFrame(tick);
}
function tick(now){
  frame=0;
  for(const work of active.values())work.render(now);
  if(active.size)frame=requestAnimationFrame(tick);
}
function play(card,force=false){
  if(!force&&seen.has(card))return;
  if(stopped()||document.querySelector('dialog[open]'))return;
  if(stack.matches){build(card);return}
  for(const c of cards)if(force||!seen.has(c))build(c,[0,340,175][c.i]);
}
const observer=new IntersectionObserver(entries=>{
  for(const e of entries){
    const card=cards.find(c=>c.scene===e.target);
    if(e.isIntersecting&&e.intersectionRatio>=.24)play(card);
    if(!e.isIntersecting&&active.has(card))end(card);
  }
},{threshold:[0,.24],rootMargin:'0px 0px -8% 0px'});
for(const card of cards)observer.observe(card.scene);
replay.onclick=()=>{
  reset();
  if(stack.matches)seen.clear();
  for(const card of cards){
    const b=card.scene.getBoundingClientRect();
    if(b.bottom>0&&b.top<innerHeight){
      play(card,true);
      if(!stack.matches)break;
    }
  }
};
function sync(){reset();replay.hidden=stopped()}
let width=innerWidth;
window.addEventListener('resize',()=>{if(width!==innerWidth){width=innerWidth;reset()}},{passive:true});
quiet.addEventListener('change',sync);
new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['lang','class']});
new MutationObserver(()=>{if(document.querySelector('dialog[open]'))reset()}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
document.addEventListener('visibilitychange',()=>{if(document.hidden)reset()});
sync();
})();
