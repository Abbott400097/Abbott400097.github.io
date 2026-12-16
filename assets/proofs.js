/* A transient sample of the existing drawing, never another project control. */
(() => {
  'use strict';
  const rail=document.querySelector('#projects .folio-index');
  if(!rail)return;
  const media=matchMedia('(min-width:761px) and (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
  const root=document.documentElement;
  const enabled=()=>media.matches&&!root.classList.contains('frozen')&&!document.hidden;
  const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
  const paper=document.createElement('div'),sample=document.createElement('canvas');
  const c=sample.getContext('2d',{alpha:false});
  if(!c)return;
  paper.className='project-proof';
  paper.hidden=true;paper.setAttribute('aria-hidden','true');paper.append(sample);
  document.body.append(paper);
  let button=null,source=null,live=false,lens=false,frame=0,previous=0,lastCopy=0;
  let x=0,y=0,tx=0,ty=0,u=0,v=0,w=0,h=0,lift=0,bank=0,started=0;
  const wake=()=>{if(!frame)frame=requestAnimationFrame(draw)};
  function release(){
    if(button){
      button.classList.remove('proofing');
      source.dispatchEvent(new CustomEvent('plate-preview',{detail:false}));
    }
    button=null;
    rail.classList.remove('reading');
  }
  function hide(now=false){
    if(!live&&paper.hidden)return;
    live=false;release();
    if(now===true||!enabled()){
      cancelAnimationFrame(frame);frame=0;lift=0;source=null;paper.hidden=true;
    }else wake();
  }
  function place(el,event){
    const r=el.getBoundingClientRect();
    const px=event?event.clientX:r.left+r.width*.5,py=event?event.clientY:r.top+r.height*.5;
    u=clamp((px-r.left)/r.width,0,1);v=clamp((py-r.top)/r.height,0,1);
    if(lens){
      tx=px;ty=py;
    }else{
      const gap=34;
      const above=r.top>h+gap+24||r.top>innerHeight-r.bottom;
      tx=px+Math.min(32,r.width*.13)*(u-.5);
      ty=(above?r.top-gap-h/2:r.bottom+gap+h/2)+(v-.5)*18;
    }
    tx=clamp(tx,w/2+21,innerWidth-w/2-21);
    ty=clamp(ty,h/2+21,innerHeight-h/2-21);
  }
  function open(el,event,thumb){
    if(!enabled()||event?.pointerType==='touch'||event?.buttons)return;
    const art=thumb?document.getElementById(thumb.getAttribute('aria-controls'))?.querySelector('.poster canvas'):el.querySelector('canvas');
    if(!art?.width||!art?.height)return;
    const restart=paper.hidden||lens!==!thumb;
    if(live&&source===art&&!restart){place(el,event);return}
    release();source=art;button=thumb;lens=!thumb;live=true;
    if(button){
      button.classList.add('proofing');rail.classList.add('reading');
      source.dispatchEvent(new CustomEvent('plate-preview',{detail:true}));
    }
    const width=lens?clamp(innerWidth*.132,124,212):clamp(innerWidth*.239,236,391);
    w=Math.round(Math.min(width,innerHeight*(lens?.42:.58)));
    h=lens?w:Math.round(w/1.5);
    const dpr=Math.min(2,Math.max(1.5,devicePixelRatio));
    sample.width=Math.round(w*dpr);sample.height=Math.round(h*dpr);
    paper.style.width=w+'px';paper.style.height=h+'px';paper.classList.toggle('is-lens',lens);
    place(el,event);
    if(restart){x=tx;y=ty;lift=0;bank=0;previous=0}
    started=performance.now();lastCopy=0;wake();
  }
  function draw(now){
    frame=0;
    if(!enabled()||!source){hide(true);return}
    const dt=previous?clamp((now-previous)/1000,.003,.048):.016;
    previous=now;
    const ease=n=>1-Math.exp(-n*dt);
    lift+=((live?1:0)-lift)*ease(live?17:22);
    if(!live&&lift<.014){hide(true);return}
    const dx=tx-x,dy=ty-y;
    x+=dx*ease(lens?39:17);y+=dy*ease(lens?39:17);
    bank+=(clamp(dx/105,-1,1)-bank)*ease(11);
    const age=(now-started)/1000,turn=(u-.5)*2;
    const rotation=lens?'':' perspective(880px) rotateY('+(turn*7-12*bank)+'deg) rotateX('+((.5-v)*10+clamp(dy*.13,-7,7))+'deg) rotateZ('+(-2+3*turn+6*bank)+'deg) skewX('+(-3.5*bank)+'deg)';
    const size=1-(1-lift)*(lens?.28:.13);
    paper.style.transform='translate3d('+(x-w/2)+'px,'+(y-h/2)+'px,0)'+rotation+' scale('+size*(1+.046*Math.abs(bank))+','+size*(1-.034*Math.abs(bank))+')';
    paper.style.opacity=lift;
    paper.style.setProperty('--reflection',(u*95+bank*19)+'%');
    if(now-lastCopy>30||!lastCopy||lens&&(Math.abs(dx)+Math.abs(dy)>1)){
      const a=source.width,b=source.height;
      if(a&&b){
        if(lens){
          // Register the crop against the actual transformed poster.
          const r=source.getBoundingClientRect();
          if(!r.width||!r.height){hide(true);return}
          const side=Math.min(a,b,w*a/r.width/1.95);
          const cx=a*clamp((x-r.left)/r.width,0,1),cy=b*clamp((y-r.top)/r.height,0,1);
          c.drawImage(source,clamp(cx-side/2,0,a-side),clamp(cy-side/2,0,b-side),side,side,0,0,sample.width,sample.height);
        }else{
          const f=.964-.074*Math.exp(-age*8)-.015*Math.sin(age*1.4);
          c.drawImage(source,(1-f)*a*u,(1-f)*b*v,f*a,f*b,0,0,sample.width,sample.height);
        }
        lastCopy=now;paper.hidden=false;
      }
    }
    wake();
  }
  for(const thumb of rail.querySelectorAll('.folio-thumb')){
    for(const name of ['pointerenter','pointermove'])thumb.addEventListener(name,e=>open(thumb,e,thumb));
    thumb.addEventListener('pointerleave',()=>{if(button===thumb)hide()});
    thumb.addEventListener('focus',()=>{
      if(!enabled()||!thumb.matches(':focus-visible'))return;
      // Native tab navigation reveals the control. Project shortcuts scroll
      // to the selected card, so a preview must never move focus back up.
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        const r=thumb.getBoundingClientRect();
        if(thumb.matches(':focus-visible')&&r.top>=document.querySelector('.mast').offsetHeight&&r.bottom<innerHeight)open(thumb,null,thumb);
      }));
    });
    thumb.addEventListener('blur',()=>{if(button===thumb)hide()});
  }
  for(const poster of document.querySelectorAll('#projects .works .poster')){
    poster.addEventListener('pointermove',e=>{
      if(e.target.closest('.corner')||e.buttons){if(lens)hide();return}
      if(!poster.inert)open(poster,e,null);
    });
    poster.addEventListener('pointerleave',()=>{if(lens)hide()});
  }
  rail.querySelector('.folio-strip')?.addEventListener('scroll',()=>hide(),{passive:true});
  for(const name of ['wheel','scroll','resize','pointerdown','blur','pagehide'])
    window.addEventListener(name,()=>hide(name==='pagehide'),{passive:true});
  document.addEventListener('keydown',e=>{if(['Escape','Enter',' '].includes(e.key))hide()});
  document.addEventListener('visibilitychange',()=>hide(true));
  media.addEventListener('change',()=>hide(true));
})();
