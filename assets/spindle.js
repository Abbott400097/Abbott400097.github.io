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
const stamp=book.querySelector('.pixel-switch');
const hasPixels=!!window.createPixelPrint;
stamp.hidden=!hasPixels;
function setPlate(pixels){
  stamp.setAttribute('aria-pressed',String(pixels));
  for(const c of cards)c.scene.dispatchEvent(new CustomEvent('pixel-mode',{detail:pixels}));
}
stamp.onclick=()=>{
  const pressed=stamp.getAttribute('aria-pressed')!=='true';
  reveal();setPlate(pressed);
  tone(pressed?'proof':'snap-print',pressed?2:0);
};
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
  active.delete(card);work.flight?.remove();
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
  const range=document.createRange();range.selectNodeContents(words[0]);
  const titleWidth=Math.ceil(range.getBoundingClientRect().width);
  const needle=el.querySelector('.print-rail');
  return {w:el.offsetWidth,h:el.offsetHeight,ah:art.offsetHeight,pad:words[0].offsetLeft,
    needleY:needle.offsetTop+needle.offsetHeight/2,needleW:needle.clientWidth,
    x:el.offsetLeft,y:el.offsetTop,text:words.map((n,j)=>[n.offsetTop,n.offsetHeight,j===0?titleWidth:n.offsetWidth])};
}
const develop=(card,u)=>card.scene.dispatchEvent(new CustomEvent('develop-print',{detail:u}));
const pointerHTML='<svg viewBox="0 0 31 34"><path d="M2 2L9 27L14 20L21 30L26 27L19 17L29 16Z" fill="var(--guide)" stroke="#101c38" stroke-width="1.6" stroke-linejoin="round"/></svg><span></span>';
// Two editors pull the registration marks apart, centre the disc and
// nudge it back to fit. These discs line up with the live artwork.
function draftingSurface(canvas,card,tx){
  const {i,scene}=card;
  canvas.width=960;canvas.height=600;
  const c=canvas.getContext('2d');
  const arrow=new Path2D('M0 0L7 24 12 17 19 26 23 23 16 14 25 12Z');
  const color=swatches[i],paint=['#efbb80','#a7cebd','#f0cfac'][i];
  const cx=[306,300+24*(tx-.5),324][i],cy=[193,181,183][i],r=[152,149,134][i];
  const side=i===1?-1:1,dx=[44,-46,36][i],dy=[-15,16,-12][i];
  const inks=[['#9388df','#ed855d'],['#e9a76e','#49b9b8'],['#6d9de8','#c383ce']][i];
  const line=(x,y,u,v)=>{c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()};
  const ring=(x,y,q)=>{c.beginPath();c.arc(x,y,q,0,Math.PI*2)};
  return (t,finish)=>{
    const now=t-1880-85*i;
    const k=(at,span)=>smooth((now-at)/span);
    const alpha=k(0,175)*(1-smooth((t-finish+425)/180));
    c.setTransform(1.6,0,0,1.6,0,0);c.clearRect(0,0,600,375);
    const grow=smooth((now-470)/1780),erase=smooth((t-finish+650)/620);
    canvas.classList.toggle('revealing',erase>0);
    if(alpha<=0&&(!hasPixels||grow<=0))return;
    // Each editor owns one diagonal corner. The square derives from their
    // two grabs, including the short time that only one corner is moving.
    const seed=23;
    const left=seed+(.79*r-seed)*k(395,730);
    const right=seed+(.79*r-seed)*k(530,720);
    const correction=k(1755,555);
    const spare=(right-left)*.5;
    const X=cx+(1-correction)*(dx+spare);
    const Y=cy+(1-correction)*(dy+side*spare);
    const R=lerp(.5*(left+right),r,correction);
    // Ink develops from the editable disc in stepped 4 × 4 tiles. The
    // registration marks and the first proof share their centre and scale.
    if(hasPixels&&grow>0){
      const attach=1-k(1170,990),zoom=lerp(1,R/r,attach);
      const held=i===0?0:.54;
      const value=lerp(held,i===0?0:tx,k(1200,1200));
      c.save();c.translate(lerp(cx,X,attach),lerp(cy,Y,attach));
      c.scale(zoom,zoom);c.translate(-cx,-cy);
      scene.dispatchEvent(new CustomEvent('pixel-draft',{detail:{ctx:c,p:value,time:now*.001,grow,erase}}));
      c.restore();
    }
    if(alpha<=0)return;
    const handles=alpha*(1-k(2440,385));
    c.save();c.lineWidth=1.5;c.strokeStyle=color;
    c.globalAlpha=.44*handles*k(340,240)*(1-grow);
    c.setLineDash([6,6]);line(0,Y,600,Y);line(X,0,X,375);c.setLineDash([]);
    c.globalAlpha=.93*handles;
    c.strokeStyle='#0f162b8c';c.lineWidth=3;c.strokeRect(X-R,Y-R,R*2,R*2);
    c.strokeStyle=color;c.lineWidth=1.6;c.strokeRect(X-R,Y-R,R*2,R*2);
    // The initial two handles enclose an empty selection until the first drag.
    const ink=k(395,310);
    ring(X,Y,R);
    c.fillStyle=paint;c.globalAlpha=ink*.18*handles*(1-grow);c.fill();
    c.globalAlpha=handles*ink*(1-grow);c.stroke();
    line(X-10,Y,X+10,Y);line(X,Y-10,X,Y+10);
    c.globalAlpha=handles;
    for(const x of [X-R,X+R])for(const y of [Y-R,Y+R]){
      c.fillStyle='#faf8f2';c.fillRect(x-5,y-5,10,10);
      c.strokeStyle='#283445';c.strokeRect(x-5,y-5,10,10);
    }
    for(let j=0;j<2;j++){
      const dir=j*2-1;
      const x=X+dir*R,y=Y+side*dir*R;
      const first=275+135*j,second=1550+94*j;
      const down=k(first,75)-k(1140+j*132,90)+k(second,74)-k(2360+j*92,94);
      const visible=alpha*k(70+185*j,165)*(1-k(2535+j*157,185));
      if(visible<=0)continue;
      c.save();
      c.translate(x,y);
      // Pressure changes scale around the tip. Its position never deviates
      // from the actual handle, even while waiting or releasing.
      const pulse=now<second?first:second;
      const wave=k(pulse,260);
      if(wave>0&&wave<1){
        c.globalAlpha=visible*(1-wave)*k(pulse,40);
        c.strokeStyle=inks[j];c.lineWidth=3;ring(0,0,8+17*wave);c.stroke();
      }
      c.globalAlpha=visible;
      c.rotate(Math.atan2(side*dir*.48,dir)-.92);
      const scale=1.22-.19*down;
      c.scale(scale,scale);c.lineJoin='round';
      c.strokeStyle='#0b1627a3';c.lineWidth=5;c.stroke(arrow);
      c.strokeStyle='#fff7eb';c.lineWidth=2.5;c.stroke(arrow);
      c.fillStyle=inks[j];c.fill(arrow);
      c.restore();
    }
    c.restore();
  };
}
// Advance pointers, registration, illustration and sound on one clock.
const playbackRate=1.28 * 1.75;
function build(card,delay=0){
  delay/=playbackRate;
  if(stopped()||document.hidden)return;
  end(card);seen.add(card);card.el.classList.remove('print-wait');
  const {el,i,words,input}=card;
  const {x,y,w,h,ah,pad,text,needleY,needleW}=measure(card);
  const solo=stack.matches,tx=input.valueAsNumber/100,copy=i>0&&!solo;
  const panel=mark(row,'stage'),mouse=mark(row,'mouse');
  for(const n of [panel,mouse])n.style.setProperty('--guide',swatches[i]);
  Object.assign(panel.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
  mouse.innerHTML=pointerHTML;
  const label=mouse.lastElementChild;
  label.textContent=[T('Grip','抓握'),T('Mirror','镜像'),T('Motion','运动')][i];
  const guide=mark(el,'guide','canvas'),draft=draftingSurface(guide,card,tx);
  const offset=mark(panel,'offset');
  const box=mark(panel,'box'),rule=mark(panel,'rule');
  const caption=mark(panel,'caption'),dot=mark(panel,'halo');
  box.innerHTML='<i></i><i></i><i></i><i></i>';
  guide.style.height=ah+'px';rule.style.left=pad+'px';
  const from=copy?cards[i-1].el.offsetLeft-x:0;
  const rail=val=>[pad+needleW*val,needleY];
  const corner=[w,h],lip=[w*.62,ah*.42];
  const start=i?tx:0,finish=[1,.1,.91][i];
  const head=[pad+Math.min(w*.18,text[0][2]*.53),text[0][0]+text[0][1]*.5];
  const body=[pad+w*.26,text[1][0]+text[1][1]*.5];
  const here=(a,b)=>[a*w,b*ah];
  // Each cursor follows the part it places. Times are relative to pickup,
  // so a phone can play each scene independently as it comes into view.
  const artAt=solo?5290:[5210,5780,6230][i];
  const duration=[4880,3790,3720][i],done=artAt+duration;
  const sweep=i?940:1310;
  const gripAt=done+460,hitLimit=gripAt+sweep,restore=hitLimit+240,settled=restore+1060;
  const framePath=copy?[
    [0,[from+lip[0],lip[1]]],[570,[from+lip[0],lip[1]]],[720,[from+lip[0],lip[1]]],
    [1460,lip,i===1?34:65,-8],[1680,lip]
  ]:[
    [0,[0,0]],[410,[0,0]],[590,[0,0]],
    [1460,corner,0,-12],[1610,corner]
  ];
  const pickup=here([.47,.26,.53][i],.16);
  const pickupBody=[pad+w*[.62,.58,.52][i],body[1]+Math.min(28,text[1][1]*.34)];
  // First drop is provisional. Leave the selection, then come back
  // to align it to the copy margin with a second, much shorter drag.
  const offX=[.072,.043,.059][i]*w,offY=[-13,10,-9][i],firstSize=[.86,.94,.88][i];
  const rough=[pad+offX+(head[0]-pad)*firstSize,head[1]+offY-text[0][1]*(1-firstSize)*.5];
  const points=framePath.concat([
    [2100,pickup,42,10],[2220,pickup],[2880,rough,28,-6],[3000,rough],
    [3230,[rough[0]+w*.15,rough[1]-31],7,12],[3460,rough,0,1],[3540,rough],
    [3890,head,0,-3],[4020,head],[4300,pickupBody,12,4],[4410,pickupBody],
    [4890,body,6,-5],[5190,body],
    [done,rail(start)],[gripAt,rail(start)],[hitLimit,rail(finish)],[restore,rail(finish)],
    [settled,rail(tx)],[settled+550,rail(tx)]
  ]);
  const clicks=[copy?720:590,1460,2220,2880,3510,3900,4410,4890,gripAt,settled];
  const events=[[clicks[0],'draft'],[1460,'print'],[2880,'type-set'],[3890,'draft'],[4890,'type-set'],
    [artAt,'drop-print'],[hitLimit,'proof']];
  if(i===0){
    for(const ms of [890,1190,1720,2190,2330,2540,2720,2930,3400,3550,3920,4080])events.push([artAt+ms,'seat']);
    events.push([artAt+4430,'snap-print']);
  }else{
    events.push([artAt+duration*(i===1?.585:.261),'draft'],[artAt+duration*(i===1?.83:.565),'snap-print']);
  }
  // The final editor already has the slider. Pick up its highlight and
  // carry that same pixel stamp to the real button beside the heading.
  const flight=(hasPixels&&i===(solo?0:2))?signature(tx):null;
  function signature(value){
    const src=stamp.querySelector('svg'),bounds=src.getBoundingClientRect(),area=row.getBoundingClientRect();
    const last=rail(value),start=[x+last[0],y+last[1]];
    const goal=[bounds.x+bounds.width/2-area.x,bounds.y+bounds.height/2-area.y];
    const seal=mark(book,'stamp'),trail=Array.from({length:8},()=>mark(book,'trail'));
    seal.append(src.cloneNode(true));show(seal,0);trail.forEach(n=>show(n,0));
    const size=src.clientWidth;
    const bx=row.offsetLeft,by=row.offsetTop;
    seal.style.width=seal.style.height=size+'px';
    const lead=settled+124,land=lead+915;
    const at=f=>{
      const u=smooth(f),bow=4*u*(1-u);
      return [lerp(start[0],goal[0],u)+bow*(solo?16:44),lerp(start[1],goal[1],u)-bow*(solo?45:76)];
    };
    events.push([land,'proof']);
    src.style.opacity='.19';
    return {
      until:land+390,
      remove(){
        src.style.removeProperty('opacity');seal.remove();trail.forEach(n=>n.remove());
      },
      paint(t){
        if(t<lead-130)return;
        const k=(t-lead)/(land-lead),[dx,dy]=at(k),u=smooth(k);
        const bounce=Math.sin(Math.PI*clamp((t-land)/310));
        const z=.35+.65*smooth(k*1.55)+.26*bounce;
        const a=smooth((t-lead+130)/115);
        const path=(el,X,Y,opacity,transform)=>put(el,bx+X,by+Y,opacity,transform);
        if(k>=1)src.style.opacity='0';
        path(seal,dx-size/2,dy-size/2,a,'rotate('+(-90+90*u)+'deg) scale('+z+')');
        trail.forEach((n,j)=>{
          const f=k-.018*(j+1),[X,Y]=at(f);
          path(n,X-3,Y-3,(1-j/9)*smooth(f*8)*(1-smooth((f-.81)*6)),'scale('+(1-j*.085)+')');
        });
        if(mouse.parentNode!==book)book.append(mouse);
        show(label,0);
        path(mouse,dx+u*size*.29,dy+u*size*.26,1-smooth((t-land-60)/212),
          'rotate('+(-24*Math.sin(Math.PI*u))+'deg) scale('+(1-.17*bounce)+')');
      }
    };
  }
  const state={panel,mouse,guide,flight,start:performance.now()+delay,at:-1};
  active.set(card,state);replay.classList.add('busy');skip.hidden=false;el.classList.add('in-press','placing-copy');
  function selection(l,top,width,height,opacity,angle=0){
    box.style.width=width+'px';box.style.height=height+'px';
    put(box,l,top,opacity,'rotate('+angle+'deg)');
  }
  state.render=now=>{
    const t=(now-state.start)*playbackRate;
    if(t>=(flight?.until??settled+545)){end(card);return}
    const phase=(at,len)=>smooth((t-at)/len);
    const hold=(a,b,len=180)=>phase(a,len)*(1-phase(b,len));
    const tip=points.findIndex(q=>q[0]>t);
    const [time,last,_,a=0]=points[Math.max(0,tip<0?points.length-1:tip-1)];
    const [arrive,dest,bow=0,b=0]=points[tip<0?points.length-1:tip];
    const travel=phase(time,arrive-time||1),arc=Math.sin(Math.PI*travel);
    let mx=lerp(last[0],dest[0],travel),my=lerp(last[1],dest[1],travel)-bow*arc;
    const progress=clamp((t-artAt)/duration);
    const press=clicks.find(v=>t>=v-64&&t<v+203);
    const hit=press===undefined?0:1-phase(press,194);
    const angle=lerp(a,b,travel);
    // During the illustration pass the only cursors live inside the
    // art. A separate editor picks up the actual thumb after it settles.
    const main=hold(copy?265:103,5020,164)+hold(done+70,settled+241,202);
    label.classList.toggle('right',mx>w*.68||x+mx>row.offsetWidth-105);
    label.classList.toggle('above',my>ah*.75);
    show(label,hold(done,settled+104,203));
    put(mouse,x+mx,y+my,main,'rotate('+angle+'deg) scale('+(1-.19*hit)+')');
    put(dot,mx,my,press&&t>=press?1-phase(press,215):0,'translate(-50%,-50%) scale('+(press?.32+phase(press,210)*.9:1)+')');
    flight?.paint(t);
    const shape=phase(copy?720:590,copy?740:870);
    const lift=copy?Math.sin(Math.PI*shape):0;
    const dragX=from*(1-shape),dragY=-lift*(i===1?34:65);
    const carry='translate('+dragX+'px,'+dragY+'px)';
    const cut=copy?1:shape;
    if(state.at<1730){
      el.style.setProperty('--side-cut',(1-cut)*100+'%');
      el.style.setProperty('--bottom-cut',(1-cut)*100+'%');
      el.style.setProperty('--carry',carry);
      el.style.setProperty('--ink',copy?phase(685,155):1);
    }
    if(state.at<artAt){
      if(t>1820)draft(t,artAt);
      put(guide,dragX,dragY,hold(copy?725:1400,artAt-(hasPixels?90:340),hasPixels?88:210));
      el.style.setProperty('--proof',hasPixels?+(t>=artAt-650):phase(artAt-340,340));
    }
    if(state.at<done+320)el.style.setProperty('--track',phase(done-152,347));
    if(state.at<done&&t>artAt)develop(card,progress);
    if(state.at<5400){
      show(box,0);show(caption,0);
      if(t<1960){
        const glow=hold(copy?690:430,1530,161);
        selection(dragX-1,dragY-1,w*cut+2,h*cut+2,glow);
        if(cut>.2&&(!copy||shape>.27)){
          caption.textContent=Math.round(w*cut)+' × '+Math.round(h*cut)+' px';
          put(caption,dragX+Math.max(4,w*cut-120),dragY+h*cut-36,glow);
        }
      }
      const placeText=(n,begin,len,target)=>{
        const k=phase(begin,len),alpha=phase(begin,138),[top,ht,tw]=text[n];
        const left=n?0:1-phase(3540,350);
        const scl=lerp(.35,n?1:1-(1-firstSize)*left,k)+.05*Math.sin(k*Math.PI);
        const r=0;
        const dx=k<1?mx-pad-(target[0]-pad)*scl:offX*left,dy=k<1?my-top-ht*.5*scl:offY*left;
        put(words[n],dx,dy,alpha,'rotate('+r+'deg) scale('+scl+')');
        // Show the measured offset in CSS pixels, including the second
        // alignment pass, instead of rounding to the design-space grid.
        if(!n&&t>=2820){
          const fmt=v=>v>0?'+'+v:String(v).replace('-','−');
          const ox=Math.round(dx),oy=Math.round(dy),locked=!ox&&!oy;
          offset.textContent=locked?'✓ 0 px':fmt(ox)+'  '+fmt(oy)+' px';
          offset.classList.toggle('snapped',locked);
          const left=pad+dx+tw*scl+13,below=left+91>w;
          put(offset,below?pad+dx:left,top+dy+(below?ht*scl+7:ht*scl/2-10),hold(2820,4210,135));
          rule.style.borderColor=locked?'var(--locked)':'var(--align)';
        }
        const selected=n?hold(begin,begin+len+90,180):hold(begin,4040,180);
        if(selected>0)selection(pad+dx-3,top+dy-3,tw*scl+6,ht*scl+6,selected,r);
      };
      placeText(0,2220,660,head);placeText(1,4410,480,body);
      show(rule,hold(2830,4090)+hold(4670,5000));
      if(t>=5400)el.classList.remove('placing-copy');
    }
    if(state.at<5530){
      const l=phase(4950,485);
      put(words[2],0,(1-l)*13,l);
    }
    if(t>=done&&state.at<settled+1){
      const val=lerp(lerp(start,finish,phase(gripAt,sweep)),tx,phase(restore,1060));
      pose(card,val);
    }
    for(const [at,name] of events)if(state.at<at&&at<=t&&t-at<180)tone(name,i);
    state.at=t;
  };
  develop(card,0);pose(card,start);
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
  if(stopped()||root.classList.contains('ascending')||document.querySelector('dialog[open]'))return;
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
// The browser may scroll several wheel steps as the row enters. Wait
// briefly for a pause and measure with the real heading font.
const pending=new Set();
let lastScroll=0;
window.addEventListener('scroll',()=>{if(pending.size)lastScroll=performance.now()},{passive:true});
function queue(card){
  if(seen.has(card)||pending.has(card)||stopped()||document.hidden)return;
  const begin=performance.now();pending.add(card);
  function ready(){
    const now=performance.now(),r=card.el.getBoundingClientRect();
    const visible=Math.min(r.bottom,innerHeight)-Math.max(0,r.top);
    if(!seen.has(card)&&!document.hidden&&!stopped()&&visible>Math.min(r.height*.42,innerHeight*.41)){
      if(now-begin<730&&(now-Math.max(begin,lastScroll)<145||document.fonts?.status==='loading')){
        setTimeout(ready,52);return;
      }
      play(card);
    }
    pending.delete(card);
  }
  ready();
}
const observer=new IntersectionObserver(entries=>{
  for(const e of entries){
    const card=cards.find(c=>c.el===e.target);
    if(e.isIntersecting&&(e.intersectionRatio>=.5||e.intersectionRect.height>=innerHeight*.46))queue(card);
    if(!e.isIntersecting&&active.has(card)){
      // A quick pass to another section shouldn't consume the sequence.
      const early=active.get(card).at<2150;
      end(card);
      if(early){seen.delete(card);prepare()}
    }
  }
},{threshold:[0,.15,.3,.45,.5,.6,.8,1],rootMargin:'0px 0px -5% 0px'});
for(const card of cards)observer.observe(card.el);
skip.onclick=reveal;
replay.onclick=()=>{
  setPlate(false);reset();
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
new MutationObserver(entries=>{
  if(entries.some(e=>e.attributeName==='lang'||
    (e.oldValue||'').split(/\s+/).includes('frozen')!==root.classList.contains('frozen')))sync();
  if(root.classList.contains('ascending'))reset();
  else for(const card of cards){
    const r=card.el.getBoundingClientRect();
    if(!seen.has(card)&&r.top<innerHeight*.75&&r.bottom>100)queue(card);
  }
}).observe(root,{attributes:true,attributeOldValue:true,attributeFilter:['lang','class']});
new MutationObserver(()=>{if(document.querySelector('dialog[open]'))reset();else if(!stopped()){for(const card of cards){const r=card.el.getBoundingClientRect();if(r.top<innerHeight*.75&&r.bottom>100)play(card)}}}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){reset();return}
  for(const card of cards){
    const r=card.el.getBoundingClientRect();
    if(r.top<innerHeight*.75&&r.bottom>100)queue(card);
  }
});
sync();
})();
