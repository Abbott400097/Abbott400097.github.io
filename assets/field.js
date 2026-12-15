/* A rotating bundle of light paths, seen at different depths as the page moves.
   Native page scroll is also the animation clock. There is no wheel capture. */
(()=>{
 'use strict';
 const root=document.documentElement,canvas=document.getElementById('flow-field');
 const c=canvas.getContext('2d'),$=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
 const still=matchMedia('(prefers-reduced-motion: reduce)'),paused=()=>root.classList.contains('frozen')||still.matches;
 const sections=all('#research,#projects,#more-work,#about,#contact');
 const progress=document.createElement('i');progress.id='field-progress';progress.setAttribute('aria-hidden','true');document.body.append(progress);
 const {PI,sin,cos}=Math,TAU=2*PI,clamp=x=>Math.max(0,Math.min(1,x)),blend=(a,b,t)=>a+(b-a)*t,smooth=x=>x*x*(3-2*x);
 let width=0,height=0,scale=1,y0=0,offsets=[],last=0,t=0,tick=0,update=true,visible=false,oldY=0,speed=0,dark=true;
 let mouseX=-800,mouseY=-800,x=-800,y=-800,mix=0,reach=0;
 const waves=[];
 const ramps=[[99,166,255],[255,145,79],[105,178,253],[112,235,207],[212,132,241],[246,157,74],[107,172,255]];
 const color=(i,t)=>ramps[i].map((n,j)=>Math.round(blend(n,ramps[i+1][j],t)));
 const rand=k=>{const x=Math.sin(127.12*k+51.82)*23452;return x-Math.floor(x)};
 const stars=Array.from({length:235},(_,i)=>[rand(i),rand(400+i),rand(800+i),rand(i+44)]);
 function resize(){
  const box=canvas.getBoundingClientRect();
  width=box.width;height=box.height;
  if(!width||!height)return;
  scale=Math.max(.65,Math.min(1.55,devicePixelRatio,Math.sqrt(2100000/(width*height))));
  const cw=Math.round(width*scale),ch=Math.round(height*scale);
  if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch}
  c.setTransform(scale,0,0,scale,0,0);
  offsets=sections.map(el=>el.getBoundingClientRect().top+scrollY);
  // Put the footer's dark wash beneath the drawing even in the light theme.
  document.body.style.setProperty('--mail-height',sections[4].offsetHeight+'px');
  y0=$('#study').getBoundingClientRect().top+scrollY-height-10;dark=root.dataset.theme==='dark';schedule();
 }
 function schedule(){update=true;if(!tick&&!document.hidden)tick=requestAnimationFrame(paint)}
 function ink(col,a){return 'rgba('+col.join(',')+','+a+')'}
 function aura(cx,cy,r,col,strength){
  const f=c.createRadialGradient(cx,cy,0,cx,cy,r);
  f.addColorStop(0,ink(col,strength));f.addColorStop(.53,ink(col,strength*.35));f.addColorStop(1,ink(col,0));
  c.fillStyle=f;c.fillRect(cx-r,cy-r,r*2,r*2);
 }
 // The selected tool or address also tints the air around the glider.
 let pigment=[97,194,255],nextColor=pigment,hotspot=null;
 function signal(source,col,kind){
   if(paused()||document.hidden||!source)return;
   nextColor=col;
   const rect=source.getBoundingClientRect(),cx=rect.left+.5*rect.width,cy=rect.top+.5*rect.height;
   const now=performance.now();
   hotspot={x:cx,y:cy+scrollY,t:now};
   if(kind!==1){
     waves.push({x:cx,y:cy,at:now});
     if(waves.length>3)waves.shift();
   }
   schedule();
 }
 document.addEventListener('tool-light',({detail:{id,origin}})=>signal(origin,ramps[(id+2)%ramps.length]));
 for(const [id,row] of all('.mail-row').entries()){
   const launch=kind=>signal(row.querySelector('.mail-plane'),id?[255,157,77]:[98,188,255],kind);
   let time=-1e4;
   function fly(){
     if(performance.now()-time>630){launch(1);time=performance.now()}
   }
   row.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')fly()});
   row.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))fly()});
   new MutationObserver(()=>{if(row.classList.contains('mail-copied'))launch(2)}).observe(row,{attributes:true,attributeFilter:['class']});
 }
 function stream(now,scroll,sh,unit,amount,k){
   if(!amount)return;
   c.save();
   const power=(dark?1:.58)*amount;
   pigment=pigment.map((v,i)=>blend(v,nextColor[i],k*.55));
   const rgb=pigment.map(Math.round);
   const kick=hotspot?Math.exp(-Math.max(0,now-hotspot.t)*.0018):0;
   if(kick>.01)aura(hotspot.x,hotspot.y-scroll,unit*.6,rgb,power*.25*kick);
   // A folded sheet of light. Its two edges exchange depth twice per turn.
   const sweep=sh*.91+t*.27,cols=width<780?82:145,rows=width<780?21:32;
   const grad=c.createLinearGradient(0,0,width,0);
   grad.addColorStop(0,ink(rgb,.97));grad.addColorStop(.35,ink([145,126,250],.55));
   grad.addColorStop(.61,ink([249,141,96],.68));grad.addColorStop(1,ink(rgb,.98));
   const h=height*(.52+.2*sin(sweep*.58));
   const y0=u=>h+unit*(.29*sin(5.4*u+sweep)+.058*cos(11*u-.64*sweep));
   for(let j=0;j<rows;j++){
     const l=j/(rows-1),v=l-.5;
     c.beginPath();
     const bright=j%7===1;
     const bead=Math.round((.035*t+1.41*j+sh*.067)%1*cols);
     let spark;
     for(let i=0;i<=cols;i++){
       const u=i/cols,phase=u*8.4+sweep*.68+v*.88;
       const f=cos(phase);
       let xx=(1.24*u-.12)*width+unit*.26*v*sin(phase),yy=y0(u)+v*unit*f*(.44+.2*kick);
       if(mix>.003){
         const dx=x-xx,dy=y-yy,near=mix*Math.exp(-((dx*dx+dy*dy)/(unit*unit*.046)));
         xx+=near*(dx*.66-dy*.55);yy+=near*(dy*.72+dx*.58+v*42);
       }
       if(i===bead)spark=[xx,yy];
       c.lineTo(xx,yy);
     }
     c.strokeStyle=grad;
     c.lineWidth=bright?.97:.62;
     c.globalAlpha=power*(bright?.22:.115);c.stroke();
     if(spark){
       const [u,b]=spark;
       c.globalAlpha=power;c.fillStyle=ink(rgb,bright?.99:.56);
       if(bright){aura(u,b,14,rgb,.32);c.fillRect(u-3,b-.6,6,1.2);c.fillRect(u-.6,b-3,1.2,6)}
       else c.fillRect(u,b,1.65,1.65);
     }
   }
   c.restore();
 }

 // The same strands move from measured traces to a projection grid,
 // disappear into the printed spread and finally surface as air currents.
 function chapterGround(view,scroll,unit,phase){
   const change=(where,r=.75)=>smooth(clamp((view-where)/(height*r)+.5));
   const grid=change(offsets[1]),print=change(offsets[2]),flight=change(offsets[3]),sun=change(offsets[4],1);
   const chart=grid*(1-print),lab=change(offsets[0])*(1-grid);
   c.save();
   if(lab>.005){
     const center=width*.82+(x-width*.8)*mix*.065;
     const horizon=height*.55+unit*.08*cos(phase*.31);
     const ice=dark?[56,166,205]:[70,152,194];
     aura(center,horizon,Math.max(unit*.83,width*.5),ice,lab*.23);
     c.strokeStyle=ink(ice,.7);c.lineWidth=.82;
     c.beginPath();
     const stride=Math.max(24,Math.round(width/48));
     for(let i=0;i<width+stride;i+=stride){
       const u=i/width*TAU;
       let v=horizon+unit*(.155*sin(u*1.4+phase)+.038*cos(u*3.5+phase*.41));
       const r=unit*(.07+.105*(1+cos(u*1.7+phase)));
       c.moveTo(i,v-r);c.lineTo(i,v+r);
       c.moveTo(i-3,v-r);c.lineTo(i+3,v-r);
       c.moveTo(i-3,v+r);c.lineTo(i+3,v+r);
       c.moveTo(i-1.2,v);c.lineTo(i+1.2,v);
     }
     c.globalAlpha=lab*.26;c.stroke();c.globalAlpha=1;
   }
   if(chart>.005){
     const indigo=dark?[147,135,240]:[137,128,205],copper=[250,127,66];
     const focus=width*.19+unit*.06*sin(phase*.41)+mix*.09*(x-width*.19);
     const ty=height*.43+unit*.12*cos(phase*.17);
     aura(focus,ty,Math.max(unit,width*.65),copper,chart*.205);
     aura(width*.86,height*.64,unit,indigo,chart*.21);
     c.lineWidth=.8;c.strokeStyle=ink(dark?[255,192,141]:[166,100,67],1);
     c.globalAlpha=chart*(dark?.142:.188);
     c.save();c.translate(focus,ty);c.rotate(-.27+.04*cos(phase*.57));
     const gap=Math.max(37,unit*.061),scope=width+height;
     const lift=(phase*33)%gap;
     c.beginPath();
     for(let k=0;k<scope;k+=gap){
       for(const v of k?[k+lift,-k+lift]:[lift]){
         c.moveTo(v,-scope);c.lineTo(v,scope);
         c.moveTo(-scope,v);c.lineTo(scope,v);
       }
     }
     c.stroke();
     c.beginPath();c.moveTo(-scope,0);c.lineTo(scope,0);
     for(let i=1;i<=4;i++){
       c.moveTo(gap*i*2,0);c.arc(0,0,gap*i*2,0,TAU);
     }
     c.globalAlpha*=1.5;c.stroke();c.restore();c.globalAlpha=1;
   }
   if(sun>.005){
     const rose=dark?[255,113,67]:[255,133,75];
     const cx=width*.84+.035*mix*(x-width*.84),floor=height*.94;
     const r=unit*(.48+.17*sun+.022*cos(phase*.52));
     aura(cx,floor,r*1.35,rose,.45*sun);
     c.strokeStyle=ink([255,184,106],.85);
     for(let i=0;i<16;i++){
       c.lineWidth=i<2?1.5:.76;c.globalAlpha=sun*(.45-.021*i);
       const a=r+4*i+i*i*.95;
       c.beginPath();c.ellipse(cx,floor+r*.36,a*1.75,a,.02,Math.PI,TAU);c.stroke();
     }
   }
   c.restore();
   return 1-.64*lab-.73*chart-.82*print*(1-flight)-.38*sun;
 }

 function position(v){
  let a=0;while(a<offsets.length-1&&v>=offsets[a+1])a++;
  const p=a+smooth(clamp((v-offsets[a])/(offsets[a+1]-offsets[a]||height)));
  return p;
 }
 function paint(now){
  tick=0;if(document.hidden||!width)return;
  // Keep the last night-sky frame while the glider draws its wake.
  if(root.classList.contains('ascending'))return;
  const freeze=paused(),scroll=scrollY,dt=Math.min(.066,(now-last)*.001);
  if(!update&&dt<.032){tick=requestAnimationFrame(paint);return}
  update=false;last=now;
  const traveled=scroll-oldY;oldY=scroll;
  progress.style.setProperty('--depth',clamp(scroll/Math.max(1,root.scrollHeight-innerHeight)));
  if(scroll<y0){
    if(visible)c.clearRect(0,0,width,height);
    visible=false;return;
  }
  visible=true;
  const density=smooth(clamp((scroll-y0)/Math.max(220,height*.66)));
  if(canvas.style.opacity!==density.toFixed(3))canvas.style.opacity=density.toFixed(3);
  if(!freeze&&!document.querySelector('dialog[open]')){
    tick=requestAnimationFrame(paint);t+=dt;
  }
  const k=1-Math.exp(-dt*9);
  speed=blend(speed,freeze?0:Math.min(80,Math.max(-80,traveled)),k);
  mix=blend(mix,freeze?0:reach,k);x=blend(x,mouseX,k*1.4);y=blend(y,mouseY,k*1.4);
  const view=scroll+height*.46,p=position(view),v=p+1,slot=Math.min(5,Math.floor(v));
  const warm=color(slot,v-slot),cool=color(Math.floor(p),p-Math.floor(p)),step=scroll/height,sh=freeze?0:step*1.26;
  const ax=.5+.49*Math.sin(sh*.73-.92),ay=.47+.29*Math.cos(sh*.93);
  const unit=Math.min(width,height),n=width<780?15:23,m=width<780?86:136;
  c.clearRect(0,0,width,height);
  c.globalCompositeOperation=dark?'lighter':'multiply';
  // The centre stays quiet under the text. Large washes continue across section edges.
  const tint=dark?1:.97;
  aura(width*ax,height*ay,width*.5+height*.17,cool,.141*tint);
  aura(width*(1.06-ax),height*(1.13-ay),unit*.73,warm,.11*tint);
  if(mix>.005)aura(x,y,unit*.36,warm,.074*mix);
  c.fillStyle=dark?'#bedaff':'#335778';
  for(const [u,b,d,s] of stars){
   const depth=.36+.61*d;
   const px=(u*width+Math.cos(t*.25+b*8)*7+mix*(x-width*.5)*.026*d+width)%width;
   const py=((b*height-scroll*(.05+.21*d)+height*30+8*Math.sin(u*14+t*.3))%height+height)%height;
   const a=.13+.23*d+.1*Math.sin(b*77+t*1.15);
   c.globalAlpha=a*tint;
   const size=.42+depth*1.1;
   if(s>.956){c.fillRect(px-3,py-.4,6,.8);c.fillRect(px-.4,py-3,.8,6)}
   else c.fillRect(px,py,size,size);
  }
  c.globalAlpha=1;
  for(let i=waves.length-1;i>=0;i--)if(now-waves[i].at>1400||freeze)waves.splice(i,1);
  // Perspective projection of a helix around a changing centre line.
  // Per strand, compute the pointer and travelling impulses in screen space.
  const grad=c.createLinearGradient(0,0,width,0);
  grad.addColorStop(0,ink(cool,.88));grad.addColorStop(.31,ink(cool,.37));grad.addColorStop(.57,ink(warm,.49));grad.addColorStop(.88,ink(warm,.92));grad.addColorStop(1,ink(cool,.72));
  const phase=t*.22+sh*.93+speed*.006,off=(ay-.5)*height*.44;
  const low=smooth(clamp((scroll+height-offsets[3])/(height*.86)));
  const strength=chapterGround(view,scroll,unit,phase)*(.92-.22*Math.sin(p*3.2))*tint*(1-.62*low);
  const bright=dark?1:1.15;
  for(let j=0;j<n;j++){
    const s=j/(n-1),a=s-.5,theta=phase+2.9*a;
    c.beginPath();let hot=null;
    const at=((j*.382+t*.043+sh*.057)%1+1)%1;
    for(let i=0;i<=m;i++){
     const u=i/m,angle=u*TAU,omega=theta+angle*1.22,depth=cos(omega);
     const r=unit*(.126+.067*sin(2.12*angle+phase*.58)+.096*Math.abs(a));
     let xx=(u*1.64-.32)*width+unit*(.22*sin(angle*1.93+phase)+.11*cos(angle*.8-sh*.42))+r*depth;
     let yy=height*.5+off+unit*(.31*sin(angle*1.32+sh*1.26+t*.18)+.11*sin(angle*3.08+phase*.42))+r*sin(omega);
     if(mix>.005){
       const dx=xx-x,dy=yy-y;
       const lens=mix*Math.exp(-(dx*dx+dy*dy)/Math.pow(.26*unit,2));
       xx+=lens*(dx*.65+dy*.38);yy+=lens*(dy*.7-dx*.38+unit*a*.14);
     }
     for(const w of waves){
        const dx=xx-w.x,dy=yy-w.y,d=Math.sqrt(dx*dx+dy*dy)+.01,age=clamp((now-w.at)/1400);
        const bend=38*Math.exp(-(((d-unit*.81*age)/52)**2))*(1-age);
        xx+=dx/d*bend;yy+=dy/d*bend;
     }
     if(i===Math.round(at*m))hot=[xx,yy];
     c.lineTo(xx,yy);
    }
    c.strokeStyle=grad;c.globalAlpha=strength*bright*(j%6===0?.44:.23);
    c.lineWidth=j%6===0?.84:.64;c.stroke();
    if(hot&&j%3===0){
      const [u,b]=hot;
      c.globalAlpha=.68;c.fillStyle=ink(warm,1);c.beginPath();c.arc(u,b,1.4,0,TAU);c.fill();
      aura(u,b,11,warm,.29);
    }
  }
  c.globalAlpha=1;
  for(const w of waves){
   const age=clamp((now-w.at)/1400);
   c.strokeStyle=ink(warm,.48*(1-age)**3);c.lineWidth=.85;
   c.beginPath();c.arc(w.x,w.y,unit*.81*age,0,TAU);c.stroke();
  }
  stream(now,scroll,sh,unit,low,k);
  c.globalCompositeOperation='source-over';
 }
 function move(e){
  if(!visible||paused())return;
  mouseX=e.clientX;mouseY=e.clientY;
  if(mix<.02){x=mouseX;y=mouseY}
  reach=1;schedule();
 }
 window.addEventListener('pointermove',move,{passive:true});
 document.documentElement.addEventListener('pointerleave',()=>reach=0);
 window.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')reach=0},{passive:true});
 window.addEventListener('pointerdown',e=>{
   if(!visible||paused()||!e.isPrimary||e.button||document.querySelector('dialog[open]'))return;
   move(e);waves.push({x:mouseX,y:mouseY,at:performance.now()});if(waves.length>3)waves.shift();
 },{passive:true});
 new ResizeObserver(resize).observe(document.body);
 window.addEventListener('resize',resize);window.addEventListener('scroll',schedule,{passive:true});
 new MutationObserver(resize).observe(root,{attributes:true,attributeFilter:['class','data-theme','lang']});
 new MutationObserver(schedule).observe(document.body,{attributes:true,subtree:true,attributeFilter:['open']});
 still.addEventListener('change',schedule);document.addEventListener('visibilitychange',schedule);
 resize();
})();

/* Type has a local wave on entry and a short impulse at the pointer.
   Original text nodes stay in the document for selection and navigation. */
(()=>{
 'use strict';
 const root=document.documentElement,small=matchMedia('(max-width:760px)');
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const quiet=()=>motion.matches||root.classList.contains('frozen');
 const clamp=t=>Math.min(1,Math.max(0,t)),smooth=t=>t*t*(3-2*t);
 const titles=[...document.querySelectorAll('.chapter-title')];
 const sheets=[...document.querySelectorAll('.paper,.profile')];
 let types=[],panels=[],raf=0;
 function ink(){
   types=titles.map(title=>{
    const h=title.querySelector('h2');
    h.setAttribute('aria-label',h.textContent.trim());
    title.classList.add('ink-on');
    if(!h.querySelector('.ink-glyph')){
      for(const parent of [h,...h.querySelectorAll('em')]){
       for(const node of [...parent.childNodes]){
        if(node.nodeType!==3)continue;
        const part=document.createDocumentFragment();
        for(const word of node.textContent.split(/(\s+)/)){
         if(!word)continue;
         if(!word.trim()){part.append(word);continue}
         const box=document.createElement('span');box.className='ink-word';box.setAttribute('aria-hidden','true');
         for(const letter of word){
          const bit=document.createElement('span');bit.className='ink-glyph';bit.textContent=letter;box.appendChild(bit);
         }
         part.append(box);
        }
        node.replaceWith(part);
       }
      }
    }
    return {title,h,star:title.querySelector('.reg'),glyphs:[...h.querySelectorAll('.ink-glyph')],was:-1};
   });
   schedule();
 }
 for(const title of titles){
   let previous;
   title.addEventListener('pointermove',e=>{
     if(quiet()||e.pointerType==='touch')return;
     const ch=e.target.closest('.ink-glyph');
     if(!ch||ch===previous)return;
     previous=ch;
     const letters=[...title.querySelectorAll('.ink-glyph')],hit=letters.indexOf(ch);
     for(let i=Math.max(0,hit-2);i<=Math.min(letters.length-1,hit+2);i++){
       const d=i-hit,node=letters[i];
       node.getAnimations().forEach(a=>a.cancel());
       const amp=1/(1+Math.abs(d));
       node.animate([{translate:'0 0',rotate:'0deg'},{translate:'0 '+(-.105*amp)+'em',rotate:d*2+'deg',color:'var(--shift)',offset:.25},{translate:'0 .013em',rotate:'0deg',offset:.68},{translate:'0 0'}],{duration:560,delay:Math.abs(d)*32,easing:'ease-out'});
     }
   });
   title.addEventListener('pointerleave',()=>{previous=null});
 }
 for(const el of sheets){
   const pic=el.querySelector('.comparison,.rig,.facts'),text=el.querySelector('.column,.statement');
   if(!pic||!text)continue;
   const img=pic.querySelector('.rig-scene,#memory-demo');
   if(img)img.classList.add('ink-fold');
   panels.push({el,pic,text,img,active:false,dir:el.id==='ideal'?-1:1});
 }
 function update(){
   raf=0;
   if(root.classList.contains('ascending'))return;
   const H=innerHeight,calm=quiet();
   for(const item of types){
    const {h,glyphs,star}=item,r=h.getBoundingClientRect();
    const phase=calm?1:clamp((H-r.top)/Math.max(115,Math.min(H*.3,r.height*2.15)));
    if(phase===item.was)continue;
    item.was=phase;
    star.style.setProperty('--turn',.35+.65*phase);
    for(const [i,ch] of glyphs.entries()){
     const d=(i+.3)/glyphs.length;
     const u=1-smooth(clamp((phase-d*.38)/.62));
     ch.style.opacity=u?String(1-u):'';
     ch.style.transform=u?'perspective(600px) translate3d('+(u*.16)+'em,'+(.67*u)+'em,0) rotateX('+u*58+'deg) rotateZ('+u*5+'deg)':'';
    }
   }
   for(const p of panels){
    const box=p.pic.getBoundingClientRect();
    if(box.bottom<-90||box.top>H+120)continue;
    const s=calm?1:smooth(clamp((H-box.top-2)/Math.min(H*.43,box.height*.7)));
    const move=calm||small.matches?0:Math.max(-1,Math.min(1,(box.top+box.height*.5-H*.5)/H));
    if(p.img){
     p.img.style.transform=s===1&&move===0?'':'perspective(1100px) rotateY('+(-p.dir*(1-s)*23)+'deg) rotateX('+move*3.6+'deg) translate3d(0,'+(move*33)+'px,0) scale('+(.94+s*.06)+')';
     p.img.style.clipPath=s===1?'':'inset(0 '+(p.dir<0?(1-s)*98:0)+'% 0 '+(p.dir>0?(1-s)*98:0)+'%)';
     if(!calm&&s>.66&&!p.active){p.img.classList.add('flash');p.active=true}
     if(s<.04){p.img.classList.remove('flash');p.active=false}
    }
    if(!small.matches){
      p.text.style.translate=calm?'':'0 '+(move*-28)+'px';
    }else p.text.style.translate='';
   }
 }
 function schedule(){if(!raf)raf=requestAnimationFrame(update)}
 window.addEventListener('resize',schedule);window.addEventListener('scroll',schedule,{passive:true});
 new MutationObserver(ink).observe(root,{attributes:true,attributeFilter:['lang']});
 new MutationObserver(schedule).observe(root,{attributes:true,attributeFilter:['class']});
 new ResizeObserver(schedule).observe(document.body);
 motion.addEventListener('change',schedule);
 ink();
})();
