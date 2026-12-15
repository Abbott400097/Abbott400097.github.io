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
  work.panel.remove();work.mouse.remove();
  el.classList.remove('in-press','placing-copy');
  for(const key of ['--bottom-cut','--side-cut','--proof','--track'])el.style.removeProperty(key);
  for(const word of words){word.style.removeProperty('transform');word.style.removeProperty('opacity')}
  pose(card,null);
  if(!active.size){
    if(document.activeElement===skip)replay.focus({preventScroll:true});
    skip.hidden=true;replay.classList.remove('busy');cancelAnimationFrame(frame);frame=0;
  }
}
function reset(){cards.forEach(end)}
function measure(card){
  const {el,words,art}=card,w=el.offsetWidth,h=el.offsetHeight,ah=art.offsetHeight;
  const pad=words[0].offsetLeft;
  return {w,h,ah,pad,x:el.offsetLeft,y:el.offsetTop,text:words.map(n=>[n.offsetTop,n.offsetHeight,n.offsetWidth])};
}
const tools=[
 '<rect x="4" y="4" width="16" height="16" rx="1"/><path d="M2 4h4M4 2v4M18 20h4M20 18v4"/>',
 '<path d="M5 7V4h14v3M12 4v16M8 20h8"/>',
 '<path d="M3 5h18M3 10h13M3 15h18M3 20h10"/>',
 '<circle cx="9" cy="12" r="6"/><circle cx="15" cy="12" r="6" fill="currentColor"/>'
];
const toolHTML=tools.map(path=>'<i><svg viewBox="0 0 24 24">'+path+'</svg></i>').join('');
const pointerHTML='<svg viewBox="0 0 31 34"><path d="M2 2L9 27L14 20L21 30L26 27L19 17L29 16Z" fill="var(--guide)" stroke="#101c38" stroke-width="1.6" stroke-linejoin="round"/></svg><span></span>';
function build(card,delay=0){
  if(stopped()||document.hidden)return;
  end(card);seen.add(card);card.el.classList.remove('print-wait');
  const {el,i,scene,words,input}=card;
  const {x,y,w,h,ah,pad,text}=measure(card);
  const solo=stack.matches,tx=input.valueAsNumber/100;
  const panel=mark(row,'stage'),mouse=mark(row,'mouse');
  for(const n of [panel,mouse])n.style.setProperty('--guide',swatches[i]);
  panel.style.cssText+=';left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px';
  mouse.innerHTML=pointerHTML;
  mouse.lastElementChild.textContent=[T('Pose','姿态'),T('Recall','记忆'),T('Motion','运动')][i];
  const guide=mark(panel,'guide'),paper=mark(panel,'ground','canvas'),asset=mark(panel,'asset','canvas');
  const toolbar=mark(panel,'tools'),box=mark(panel,'box'),rule=mark(panel,'rule'),cross=mark(panel,'axis');
  const chip=mark(panel,'source'),caption=mark(panel,'file');
  const thumb=mark(chip,'thumb','canvas');
  const title=mark(chip,'title');
  title.textContent=['Hand','Twin','Swallow'][i]+'.svg';
  const border=mark(panel,'caption');
  const dot=mark(panel,'halo');
  toolbar.innerHTML=toolHTML;
  box.innerHTML='<i></i><i></i><i></i><i></i>';
  scene.dispatchEvent(new CustomEvent('print-separate',{detail:{paper,subject:asset}}));
  thumb.width=240;thumb.height=150;
  thumb.getContext('2d').drawImage(asset,0,0,240,150);
  for(const node of [paper,asset,guide,cross])node.style.height=ah+'px';
  const slot=Math.min(39,Math.floor((w-48)/4)),barX=(w-4*slot)/2,barY=ah*.44;
  toolbar.style.setProperty('--slot',slot+'px');
  const tool=n=>[barX+(n+.5)*slot,barY];
  const tileW=Math.min(124,w*.38),tileH=tileW*.625;
  // On a wide screen the three asset swatches form one shared shelf.
  // In a stacked layout the swatch lives at the edge of each active print.
  const sourceX=solo?w*(i===1?.23:.77):row.offsetWidth/2+(i-1)*(tileW+10)-x;
  const sourceY=solo?ah*.25:Math.max(21,ah*.12);
  chip.style.width=tileW+'px';
  const widthOfArt=[.60,.995,.57][i]*w;
  const scale0=tileW/w*.91,resize=.50;
  const aim=[w*(i===1?.58:.42),ah*.56];
  const [ax,ay]=aim;
  const grip=[ax+widthOfArt*resize/2,ay+ah*resize/2];
  const selected=[w/2+widthOfArt/2,ah];
  const rail=val=>[pad+(w-2*pad)*val,ah+16];
  const start=[.12,.9,.07][i],finish=[.95,.12,.89][i];
  const original=[w*(.68-i*.16),-12],source=[sourceX,sourceY];
  const head=[pad+Math.min(w*.25,80),text[0][0]+text[0][1]/2];
  const body=[pad+w*.29,text[1][0]+text[1][1]/2];
  // A waypoint consists of arrival time, target, bow of approach and tilt.
  // Matching consecutive targets are deliberate, readable holds.
  const points=[
    [0,original,0,-28],[410,tool(0),27,-3],[610,tool(0)],[980,[0,0],16,4],[1120,[0,0]],
    [1810,[w,h],-5,-9],[2110,[w,h]],[2560,tool(1),-33,3],[2750,tool(1)],
    [3300,head,13,-7],[3680,head],[4040,tool(2),-29,8],[4200,tool(2)],
    [4710,body,20,-8],[4960,body],[5310,tool(3),34,7],[5500,tool(3)],
    [6150,source,Math.min(w*.085,38),-10],[6460,source],
    [7150,aim,solo?-24:24*(i-1),6],[7410,aim],[7640,grip,-5,-12],[7760,grip],
    [8210,selected,-4,-13],[8570,selected],[8950,rail(start),-19,1],[9100,rail(start)],
    [9760,rail(finish),0,-4],[10020,rail(finish)],[10580,rail(tx)],[10800,rail(tx)],
    [11320,[w*.75,ah*.45],32,-15]
  ];
  const clicks=[485,1100,1810,2640,3300,4120,4710,5400,6370,7150,7720,8210,9040,10580];
  const events=[[1110,'draft'],[1810,'print'],[3300,'type-set'],[4710,'type-set'],[5400,'draft'],[7150,'drop-print'],[8210,'snap-print'],[9760,'proof']];
  const speed=solo?1.16:1;
  const state={panel,mouse,start:performance.now()+delay,at:-1};
  active.set(card,state);replay.classList.add('busy');skip.hidden=false;el.classList.add('in-press','placing-copy');
  let mode=-1;
  function selection(l,top,width,height,opacity,captionText='',angle=0){
    box.style.width=width+'px';box.style.height=height+'px';
    put(box,l,top,opacity,'rotate('+angle+'deg)');
    if(captionText){
      if(border.textContent!==captionText)border.textContent=captionText;
      put(border,Math.min(w-94,Math.max(2,l+width-95)),top+height-31,opacity);
    }else show(border,0);
  }
  state.render=now=>{
    const t=(now-state.start)*speed;
    if(t>=11350){end(card);return}
    const phase=(at,len)=>smooth((t-at)/len);
    const hold=(start,end,fade=150)=>phase(start,fade)*(1-phase(end,fade));
    const tip=points.findIndex(q=>q[0]>t);
    const [time,last,_,a=0]=points[Math.max(0,tip<0?points.length-1:tip-1)];
    const [arrive,dest,bow=0,b=0]=points[tip<0?points.length-1:tip];
    const travel=phase(time,arrive-time||1);
    const mx=lerp(last[0],dest[0],travel),my=lerp(last[1],dest[1],travel)-bow*Math.sin(Math.PI*travel);
    const press=clicks.find(v=>t>=v-64&&t<v+145);
    const hit=press===undefined?0:1-phase(press,177);
    const angle=lerp(a,b,travel);
    const mAlpha=hold(0,10920,340);
    const label=mouse.lastElementChild;
    label.classList.toggle('right',x+mx>row.offsetWidth-109||mx>w*.7);
    label.classList.toggle('above',my>ah*.76);
    show(label,(1-phase(800,275))+phase(8590,250));
    if(state.at<5000&&t>=5000)el.classList.remove('placing-copy');
    put(mouse,x+Math.min(mx,row.offsetWidth-x-5),y+my,mAlpha,'rotate('+angle+'deg) scale('+(1-.19*hit)+')');
    put(dot,mx,my,press&&t>=press?1-phase(press,228):0,'translate(-50%,-50%) scale('+(press?.45+phase(press,210)*.85:1)+')');
    const shape=phase(1120,690),fill=phase(5380,540),live=phase(8220,160);
    el.style.setProperty('--side-cut',(1-shape)*100+'%');
    el.style.setProperty('--bottom-cut',(1-shape)*100+'%');
    el.style.setProperty('--track',phase(8270,390));
    el.style.setProperty('--proof',live);
    show(guide,hold(1770,5460,215));
    const toolAlpha=hold(0,5400,224);
    put(toolbar,barX-6,barY-slot/2-6,toolAlpha,'scale('+(1-.12*(1-toolAlpha))+')');
    const target=t<2380?0:t<3880?1:t<5170?2:3;
    if(mode!==target){
      [...toolbar.children].forEach((node,j)=>node.classList.toggle('chosen',target===j));
      mode=target;
    }
    const dragText=(n,begin,len,offset)=>{
      const section=words[n],k=phase(begin,len),alpha=phase(begin,101);
      const [top,ht,tw]=text[n];
      // The text itself stays selectable after landing. Its pickup point
      // coincides with the cursor all the way from the type tool.
      const scl=lerp(.19,1,Math.sqrt(k)),r=(n===0?-5:4)*Math.sin(k*Math.PI);
      const delta=k<1?[mx-pad-offset*scl,my-top-ht*.5*scl]:[0,0];
      put(section,delta[0],delta[1],alpha,'rotate('+r+'deg) scale('+scl+')');
      if(t>=begin&&t<=begin+len+350)
        selection(pad+delta[0]-3,top+delta[1]-3,tw*scl+6,ht*scl+6,hold(begin,begin+len+202,116),'',r);
    };
    if(t<2660){
      selection(-1,-1,Math.max(1,w*shape+2),Math.max(1,h*shape+2),hold(997,2090,210),shape>.25?Math.round(w*shape)+' × '+Math.round(h*shape):'');
    }else{show(box,0);show(border,0)}
    dragText(0,2750,550,head[0]-pad);dragText(1,4200,510,body[0]-pad);
    const link=phase(4740,360);put(words[2],0,(1-link)*12,link);
    show(paper,1-live);
    paper.style.clipPath='circle('+(fill*133)+'% at 70% 45%)';
    const tray=hold(5510,6670,265);
    const haul=phase(6460,690),scale=phase(7760,450);
    put(chip,sourceX-tileW/2,sourceY-tileH/2+(1-tray)*-14,tray,'scale('+(1-.12*(1-tray))+')');
    chip.classList.toggle('selected',t>6090&&t<6530);
    show(thumb,1-.82*phase(6440,100));
    const rot=(i===1?-4:5)*(1-scale)*phase(6440,235);
    const zoom=lerp(lerp(scale0,resize,haul),1,scale);
    const cx=t<7150?mx:lerp(ax,w/2,scale),cy=t<7150?my:lerp(ay,ah/2,scale);
    const alpha=phase(6450,80)*(1-live);
    put(asset,cx-w/2,cy-ah/2,alpha,'rotate('+rot+'deg) scale('+zoom+')');
    if(t>=6470&&t<=8600){
      const bw=widthOfArt*zoom,bh=ah*zoom;
      selection(cx-bw/2,cy-bh/2,bw,bh,hold(6470,8430,119),'',rot);
    }
    const captionAlpha=hold(7570,8290,160);
    const pct=Math.round(zoom*100)+'%';
    if(caption.textContent!==pct)caption.textContent=pct;
    put(caption,w*.5,ah*.06,captionAlpha,'translateX(-50%)');
    show(cross,hold(7670,8470,158));show(rule,hold(3100,3430)+hold(4500,4840));
    rule.style.left=(pad-1)+'px';
    if(t>=8900&&t<10810){
      const v=lerp(lerp(start,finish,phase(9100,660)),tx,phase(10020,560));
      pose(card,lerp(tx,v,phase(8900,164)));
    }
    for(const [at,name] of events)if(state.at<at&&at<=t&&t-at<180)tone(name,i);
    state.at=t;
  };
  pose(card,tx);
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
  for(const c of cards)if(force||!seen.has(c))build(c,[0,395,815][c.i]);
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
