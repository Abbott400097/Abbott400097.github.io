/* A designer's gestures happen in the space of the live article. The
   controls keep ownership of their real values, including during a replay. */
(()=>{
'use strict';
const book=document.getElementById('more-work');
if(!book||!window.IntersectionObserver)return;
const row=book.querySelector('.ed-row'),replay=book.querySelector('.spindle-repeat');
const root=document.documentElement;
const skip=document.createElement('button');
skip.className='print-skip';skip.type='button';skip.hidden=true;
skip.setAttribute('aria-controls',row.id);replay.before(skip);
const quiet=matchMedia('(prefers-reduced-motion:reduce), (forced-colors:active)');
const stack=matchMedia('(max-width:800px)');
const stopped=()=>quiet.matches||root.classList.contains('frozen');
const T=(en,cn)=>root.lang.startsWith('zh')?cn:en;
const swatches=['#ffc48f','#a5e0d3','#dfbfd7'];
const clamp=n=>Math.min(1,Math.max(0,n)),lerp=(x,y,a)=>x+(y-x)*a;
const smooth=n=>{const p=clamp(n);return p*p*(3-2*p)};
const active=new Map(),seen=new Set();
const pose=(card,u)=>card.scene.dispatchEvent(new CustomEvent('sample-print',{detail:u}));
const tone=(name,i)=>document.dispatchEvent(new CustomEvent('studio-tone',{detail:{name,level:i,pan:(i-1)*.4}}));
let frame=0;
const cards=Array.from(row.querySelectorAll('article'),(el,i)=>{
  const scene=el.querySelector('.ed-scene');
  const card={el,i,scene,input:scene.querySelector('input'),art:scene.querySelector('canvas'),words:[...el.querySelectorAll('h4,p,.ed-links')]};
  const takeOver=()=>{
    seen.add(card);el.classList.remove('print-wait');end(card);
  };
  for(const name of ['pointerdown','focusin','keydown','input'])el.addEventListener(name,takeOver,{capture:true});
  return card;
});
function mark(owner,type,tag='span'){
  const node=document.createElement(tag);
  node.className='print-'+type;node.setAttribute('aria-hidden','true');
  owner.append(node);return node;
}
const show=(el,a)=>{el.style.opacity=a};
const move=(el,x,y,extra='')=>{el.style.transform='translate3d('+x+'px,'+y+'px,0) '+extra};
const put=(el,x,y,alpha,extra='')=>{show(el,alpha);move(el,x,y,extra)};
function end(card){
  const work=active.get(card);
  if(!work)return;
  active.delete(card);
  const {el,words}=card;
  work.panel.remove();work.mouse.remove();work.guide.remove();
  el.classList.remove('in-press','placing-copy');
  for(const key of ['--carry','--ink','--bottom-cut','--side-cut','--proof','--track'])el.style.removeProperty(key);
  for(const word of words){word.style.removeProperty('transform');word.style.removeProperty('opacity')}
  develop(card,1);pose(card,null);
  if(!active.size){
    if(document.activeElement===skip)replay.focus({preventScroll:true});
    skip.hidden=true;replay.classList.remove('busy');cancelAnimationFrame(frame);frame=0;
  }
}
function reset(){cards.forEach(end)}
// Position the working layer over the real cards, leaving sliders and links live.
function measure(card){
  const {el,words,art}=card;
  return {w:el.offsetWidth,h:el.offsetHeight,ah:art.offsetHeight,pad:words[0].offsetLeft,
    x:el.offsetLeft,y:el.offsetTop,text:words.map(n=>[n.offsetTop,n.offsetHeight,n.offsetWidth])};
}
const develop=(card,u)=>card.scene.dispatchEvent(new CustomEvent('develop-print',{detail:u}));
const pointerHTML='<svg viewBox="0 0 31 34"><path d="M2 2L9 27L14 20L21 30L26 27L19 17L29 16Z" fill="var(--guide)" stroke="#101c38" stroke-width="1.6" stroke-linejoin="round"/></svg><span></span>';
// Two editors pull the registration marks apart, centre the disc and
// nudge it back to fit. These discs line up with the live artwork.
function draftingSurface(canvas,i,tx){
  canvas.width=900;canvas.height=563;
  const c=canvas.getContext('2d');
  const arrow=new Path2D('M0 0L7 24 12 17 19 26 23 23 16 14 25 12Z');
  const color=swatches[i],paint=['#efbb80','#a7cebd','#f0cfac'][i];
  const cx=[306,300+24*(tx-.5),324][i],cy=[193,181,183][i],r=[152+24*tx,149,134][i];
  return (t,finish)=>{
    const k=(a,len)=>smooth((t-a)/len);
    const sweep=k(2450+i*125,710),adjust=k(3470+i*85,420),fix=k(4020+i*75,337);
    const a=k(2270,200)*(1-k(finish-490,260));
    if(!a&&t<2200)return;
    c.setTransform(1.5,0,0,1.5,0,0);
    c.clearRect(0,0,600,375);
    const side=i===1?-1:1,X=cx+side*45*(1-adjust),Y=cy-18*(1-adjust);
    const R=r*(.77*sweep+.30*adjust-.07*fix);
    const line=(x,y,u,v)=>{c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()};
    c.strokeStyle=color;c.lineWidth=1.6;
    if(R>0){
      c.globalAlpha=.45*a;c.setLineDash([6,6]);line(0,Y,600,Y);line(X,0,X,375);c.setLineDash([]);
      c.globalAlpha=.67*a;c.strokeRect(X-R,Y-R,R*2,R*2);
      c.beginPath();c.arc(X,Y,R,0,Math.PI*2);
      c.fillStyle=paint;c.globalAlpha=(.14+.36*adjust)*a;c.fill();
      c.globalAlpha=a;c.stroke();
      for(const x of [X-R,X+R])for(const y of [Y-R,Y+R]){
        c.fillStyle='#faf8f2';c.fillRect(x-5,y-5,10,10);c.strokeStyle='#283445';c.strokeRect(x-5,y-5,10,10);
      }
      c.strokeStyle=color;line(X-10,Y,X+10,Y);line(X,Y-10,X,Y+10);
    }
    for(const dir of [-1,1]){
      const start=1-k(2040+dir*75,497);
      const leave=k(finish-770+dir*66,437);
      const dx=dir*R+(start+leave)*dir*222;
      const dy=side*dir*R+(start-leave)*dir*112+9*Math.sin(Math.PI*sweep);
      c.save();c.globalAlpha=k(1930,300)*(1-leave);
      c.translate(X+dx,Y+dy);c.rotate(dir*.15-.35*start+.49*leave);
      c.lineJoin='round';c.lineWidth=5;c.strokeStyle='#0b162780';c.stroke(arrow);
      c.lineWidth=2.7;c.strokeStyle='#fff7eb';c.stroke(arrow);
      c.fillStyle=dir>0?['#ed855d','#49b9b8','#c383ce'][i]:['#9391e3','#e9a76e','#6d9de8'][i];
      c.fill(arrow);c.restore();
    }
  };
}
function build(card,delay=0){
  if(stopped()||document.hidden)return;
  end(card);seen.add(card);card.el.classList.remove('print-wait');
  const {el,i,words,input}=card;
  const {x,y,w,h,ah,pad,text}=measure(card);
  const solo=stack.matches,tx=input.valueAsNumber/100,copy=i>0&&!solo;
  const panel=mark(row,'stage'),mouse=mark(row,'mouse');
  for(const n of [panel,mouse])n.style.setProperty('--guide',swatches[i]);
  Object.assign(panel.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
  mouse.innerHTML=pointerHTML;
  const label=mouse.lastElementChild;
  label.textContent=[T('Rig','骨架'),T('Mirror','镜像'),T('Motion','运动')][i];
  const guide=mark(el,'guide','canvas'),draft=draftingSurface(guide,i,tx);
  const box=mark(panel,'box'),rule=mark(panel,'rule');
  const caption=mark(panel,'caption'),dot=mark(panel,'halo');
  box.innerHTML='<i></i><i></i><i></i><i></i>';
  guide.style.height=ah+'px';rule.style.left=pad+'px';
  const from=copy?cards[i-1].el.offsetLeft-x:0;
  const rail=val=>[pad+(w-2*pad)*val,ah+16];
  const corner=[w,h],lip=[w*.62,ah*.42];
  const start=[.12,.91,.08][i],finish=[.93,.13,.88][i];
  const head=[pad+w*.18,text[0][0]+text[0][1]*.5];
  const body=[pad+w*.26,text[1][0]+text[1][1]*.5];
  const here=(a,b)=>[a*w,b*ah];
  // Each cursor follows the part it places. Times are relative to pickup,
  // so a phone can play each scene independently as it comes into view.
  const artAt=solo?5290:[5210,5780,6230][i];
  const duration=[4360,3790,3720][i],done=artAt+duration;
  const framePath=copy?[
    [0,here(.57,-.12),0,25],[570,[from+lip[0],lip[1]],-22,-9],[720,[from+lip[0],lip[1]]],
    [1460,lip,i===1?34:65,-8],[1680,lip]
  ]:[
    [0,here(.69,-.18),0,-25],[410,[0,0],18,3],[590,[0,0]],
    [1460,corner,14,-12],[1610,corner]
  ];
  const pickup=here([.47,.26,.53][i],.16);
  const pickupBody=here([.71,.61,.34][i],.76);
  const seed=[here(.48,.8),here(.03,.87),here(.075,.672)][i];
  const paths=[
    [[.08,.41,.67],[.19,.25,.56],[.32,.24,.24],[.43,.73,.32],[.55,.8,.44],[.69,.78,.6],[.82,.72,.73],[1,.41,.87]],
    [[.06,.105,.63],[.12,.08,.32],[.18,.264,.14],[.24,.39,.31],[.29,.45,.53],[.36,.28,.43],[.59,.72,.43],[.64,.78,.436],[.84,.81,.47],[1,.53,.49]],
    [[.24,.905,.309],[.33,.61,.79],[.49,.21,.51],[.58,.25,.57],[.73,.63,.39],[.88,.81,.44],[1,.66,.66]]
  ];
  // First drop is provisional. Leave the selection, then come back
  // to align it to the copy margin with a second, much shorter drag.
  const offX=[.072,.043,.059][i]*w,offY=[-13,10,-9][i],firstSize=[.86,.94,.88][i];
  const rough=[pad+offX+(head[0]-pad)*firstSize,head[1]+offY-text[0][1]*(1-firstSize)*.5];
  const points=framePath.concat([
    [2100,pickup,42,10],[2220,pickup],[2880,rough,28,-6],[3000,rough],
    [3230,[rough[0]+w*.15,rough[1]-31],7,12],[3460,rough,0,1],[3540,rough],
    [3890,head,2,-3],[4020,head],[4300,pickupBody,12,4],[4410,pickupBody],
    [4890,body,-23,-5],[5000,body],[artAt,seed,15,5]
  ],paths[i].map(([f,a,b],n)=>[artAt+duration*f,here(a,b),n%2===0?6:-6,n%2===0?5:-8]),[
    [done+490,rail(start),-13,5],[done+680,rail(start)],
    [done+1560,rail(finish),0,-6],[done+1800,rail(finish)],
    [done+2510,rail(tx)],[done+2700,rail(tx)],[done+3330,here(.78,.33),24,-22]
  ]);
  const clicks=[copy?720:590,1460,2220,2880,3510,3900,4410,4890,artAt,artAt+duration*.36,done-100,done+680,done+2510];
  const events=[[clicks[0],'draft'],[1460,'print'],[2880,'type-set'],[3890,'draft'],[4890,'type-set'],[artAt,'drop-print'],
    [artAt+duration*.37,i===0?'assemble':'draft'],[artAt+duration*.598,'draft'],[done-110,'snap-print'],[done+1560,'proof']];
  const state={panel,mouse,guide,start:performance.now()+delay,at:-1};
  active.set(card,state);replay.classList.add('busy');skip.hidden=false;el.classList.add('in-press','placing-copy');
  function selection(l,top,width,height,opacity,angle=0){
    box.style.width=width+'px';box.style.height=height+'px';
    put(box,l,top,opacity,'rotate('+angle+'deg)');
  }
  state.render=now=>{
    const t=now-state.start;
    if(t>=done+3340){end(card);return}
    const phase=(at,len)=>smooth((t-at)/len);
    const hold=(a,b,len=180)=>phase(a,len)*(1-phase(b,len));
    const tip=points.findIndex(q=>q[0]>t);
    const [time,last,_,a=0]=points[Math.max(0,tip<0?points.length-1:tip-1)];
    const [arrive,dest,bow=0,b=0]=points[tip<0?points.length-1:tip];
    const travel=phase(time,arrive-time||1),arc=Math.sin(Math.PI*travel);
    let mx=lerp(last[0],dest[0],travel),my=lerp(last[1],dest[1],travel)-bow*arc;
    const progress=clamp((t-artAt)/duration);
    if(i===2&&t>=artAt&&progress<.24){
      const u=smooth(progress/.24),r=1-u,b1=114-68*smooth((progress-.18)/.16);
      mx=w*(45*r**3+606*u*r*r+1095*u*u*r+543*u**3)/600;
      my=ah*(252*r**3+3*b1*u*r*r+687*u*u*r+116*u**3)/375;
    }
    const press=clicks.find(v=>t>=v-64&&t<v+203);
    const hit=press===undefined?0:1-phase(press,194);
    const angle=lerp(a,b,travel);
    label.classList.toggle('right',mx>w*.68||x+mx>row.offsetWidth-105);
    label.classList.toggle('above',my>ah*.75);
    show(label,hold(0,580,205)+hold(artAt-240,artAt+290,198)+hold(done+475,done+2560,235));
    put(mouse,x+mx,y+my,hold(0,done+2860,440),'rotate('+angle+'deg) scale('+(1-.19*hit)+')');
    put(dot,mx,my,press&&t>=press?1-phase(press,215):0,'translate(-50%,-50%) scale('+(press?.32+phase(press,210)*.9:1)+')');
    const shape=phase(copy?720:590,copy?740:870);
    const lift=copy?Math.sin(Math.PI*shape):0;
    const dragX=from*(1-shape),dragY=-lift*(i===1?34:65);
    const turn=lift*(i===1?3:-5);
    const carry='translate('+dragX+'px,'+dragY+'px) rotate('+turn+'deg)';
    const cut=copy?1:shape;
    if(state.at<1730){
      el.style.setProperty('--side-cut',(1-cut)*100+'%');
      el.style.setProperty('--bottom-cut',(1-cut)*100+'%');
      el.style.setProperty('--carry',carry);
      el.style.setProperty('--ink',copy?phase(685,155):1);
    }
    if(state.at<artAt){
      if(t>1820)draft(t,artAt);
      put(guide,dragX,dragY,hold(copy?725:1400,artAt-340,210),'rotate('+turn+'deg)');
      el.style.setProperty('--proof',phase(artAt-340,340));
    }
    if(state.at<done+490)el.style.setProperty('--track',phase(done-90,485));
    if(state.at<done&&t>artAt)develop(card,progress);
    if(state.at<5400){
      show(box,0);show(caption,0);
      if(t<1960){
        const glow=hold(copy?690:430,1530,161);
        selection(dragX-1,dragY-1,w*cut+2,h*cut+2,glow,turn);
        if(cut>.2&&(!copy||shape>.27)){
          caption.textContent=copy?'× '+(i+1):Math.round(w*cut)+' × '+Math.round(h*cut);
          put(caption,dragX+w*cut-(copy?64:102),dragY+h*cut-36,glow);
        }
      }
      const placeText=(n,begin,len,target)=>{
        const k=phase(begin,len),alpha=phase(begin,138),[top,ht,tw]=text[n];
        const left=n?0:1-phase(3540,350);
        const scl=lerp(.35,n?1:1-(1-firstSize)*left,k)+.05*Math.sin(k*Math.PI);
        const r=(n?-4:4)*Math.sin(k*Math.PI);
        const dx=k<1?mx-pad-(target[0]-pad)*scl:offX*left,dy=k<1?my-top-ht*.5*scl:offY*left;
        put(words[n],dx,dy,alpha,'rotate('+r+'deg) scale('+scl+')');
        const selected=hold(begin,begin+len+90,180)+(n?0:hold(3360,4010,160));
        if(selected>0)selection(pad+dx-3,top+dy-3,tw*scl+6,ht*scl+6,selected,r);
      };
      placeText(0,2220,660,head);placeText(1,4410,480,body);
      show(rule,hold(3490,4050)+hold(4670,5000));
      if(t>=5400)el.classList.remove('placing-copy');
    }
    if(state.at<5530){
      const l=phase(4950,485);
      put(words[2],0,(1-l)*13,l);
    }
    if(t>done+330&&state.at<done+2700){
      const v=lerp(lerp(start,finish,phase(done+680,880)),tx,phase(done+1800,710));
      pose(card,lerp(tx,v,phase(done+330,160)));
    }
    for(const [at,name] of events)if(state.at<at&&at<=t&&t-at<180)tone(name,i);
    state.at=t;
  };
  pose(card,tx);develop(card,0);
  state.render(state.start-delay);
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
  for(const c of cards)if(force||!seen.has(c))build(c,[0,785,1580][c.i]);
}
// Reserve the exact final height before the first wheel step. The reader
// should never see a finished card disappear as the playhead starts.
function prepare(){
  for(const card of cards)card.el.classList.toggle('print-wait',!seen.has(card)&&!stopped());
}
function reveal(){
  reset();
  for(const card of cards){seen.add(card);card.el.classList.remove('print-wait')}
}
const observer=new IntersectionObserver(entries=>{
  for(const e of entries){
    const card=cards.find(c=>c.el===e.target);
    if(e.isIntersecting&&e.intersectionRatio>=.32)play(card);
    if(!e.isIntersecting&&active.has(card)){
      // A quick pass to another section shouldn't consume the sequence.
      const early=active.get(card).at<2150;
      end(card);
      if(early){seen.delete(card);prepare()}
    }
  }
},{threshold:[0,.32],rootMargin:'0px 0px -5% 0px'});
for(const card of cards)observer.observe(card.el);
skip.onclick=reveal;
replay.onclick=()=>{
  reset();
  if(stack.matches)seen.clear();
  prepare();
  for(const card of cards){
    const b=card.el.getBoundingClientRect();
    if(b.bottom>0&&b.top<innerHeight){
      play(card,true);
      if(!stack.matches)break;
    }
  }
};
function sync(){
  reset();
  replay.hidden=stopped();skip.hidden=true;
  skip.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 5 11 7-11 7ZM19 4V20"/></svg>'+T('Skip intro','跳过动画');
  prepare();
}
let width=innerWidth;
window.addEventListener('resize',()=>{if(width!==innerWidth){width=innerWidth;reveal()}},{passive:true});
quiet.addEventListener('change',sync);
new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['lang','class']});
new MutationObserver(()=>{if(document.querySelector('dialog[open]'))reset();else if(!stopped()){for(const card of cards){const r=card.el.getBoundingClientRect();if(r.top<innerHeight*.75&&r.bottom>100)play(card)}}}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){reset();return}
  for(const card of cards){
    const r=card.el.getBoundingClientRect();
    if(r.top<innerHeight*.75&&r.bottom>100)play(card);
  }
});
sync();
})();
