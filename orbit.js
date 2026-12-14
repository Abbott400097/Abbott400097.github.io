'use strict';
/* The three i dots of the wordmark double as the catch counter.
   The judge reads the last rendered frame, so a late frame never steals a hit. */
window.orbitGame = function({hand,hero,pad,deck,locale,quiet,move,tone,cue,refresh,currentGrip,labelsChanged}){
  const $=s=>document.querySelector(s);
  const word=$('#name'), trigger=$('#play-orbit'), panel=$('#orbit-console');
  const strike=$('#strike'), exit=$('#quit-orbit'), note=$('#orbit-instruction');
  const target=$('#lock-on'), ring=target.querySelector('b');
  const track=[...panel.querySelectorAll('.orbit-track i')];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let phase='off',results=[],delta=0,notice='',age=0;
  const spheres=()=>[...word.querySelectorAll('.dot')];
  const active=()=>phase!=='off';
  const total=panel.querySelector('.orbit-score b'), verdict=$('#verdict');
  const value={perfect:100,hit:60,early:0,late:0};
  const points=()=>results.reduce((sum,key)=>sum+value[key],0);
  const root=document.documentElement,inscribe=engraveName(word),foil=goldPass($('#gilt'),inscribe);
  let level=0;
  const grade=key=>key==='perfect'?'perfect':key==='hit'?'hit':'miss';
  function remember(){
    // Only the three outcomes survive a game. No sensor data or timestamps.
    window.motionMemory=results.map(grade);
    window.dispatchEvent(new Event('catchmemory'));
  }
  const metal=l=>l===3?1:l===2?.65:0;
  function upgrade(l){
    level=l;
    hero.dataset.level=l;
    if(!l){delete root.dataset.gold;delete hero.dataset.finish}
  }
  // A single progress value keeps the light front, reflections and lettering in step.
  function develop(u){
    const prev=Math.max(0,level-1),f=u<1?ease((u-.13)/.31):1;
    stroke.metal=metal(prev)+(metal(level)-metal(prev))*f;
    stroke.gold=level===0?0:prev+f;
    stroke.wave=level&&u<1?u:-1;
    if(level&&u>=.51&&root.dataset.gold!==String(level)){
      root.dataset.gold=hero.dataset.finish=level;
    }
    hero.classList.toggle('developing',stroke.wave>=0);
    if(stroke.wave<0){foil.hide();inscribe(level)}
  }
  const T=(en,cn)=>locale()?cn:en;
  let streak=null, timer=-900, grace=0;
  function bounce(i,delay=0,amplitude=.14){
    const el=spheres()[i];if(!el||quiet()||!el.animate)return;
    el.getAnimations().filter(a=>a.id==='hop').forEach(a=>a.cancel());
    el.animate([{transform:'translateY(0)',offset:0},
       {transform:'translateY(-'+amplitude+'em)',color:'var(--mark,var(--shift))',offset:.32},
       {transform:'translateY(.006em)',offset:.60},
       {transform:'translateY(-.042em)',offset:.76},
       {transform:'translateY(0)',offset:1}],
      {id:'hop',pseudoElement:'::before',duration:630,delay,easing:'ease-in-out'});
  }
  const ripple=()=>[0,1,2].forEach(i=>bounce(i,105*i));
  function chime(){
    if(locale()||active()||quiet()||performance.now()-timer<720)return;
    timer=performance.now();
    ripple();[440,554.37,659.25].forEach((f,i)=>tone(f,.019,.26,1,i*.11));
  }
  word.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')chime()});
  word.addEventListener('click',chime);
  function meter(){
    total.textContent=String(points());
    const dots=spheres();
    for(const [i,tick] of track.entries()){
      const result=results[i],type=result?grade(result):'';
      tick.className=result?(type==='perfect'?'hit perfect':type):i===results.length&&phase==='aim'?'now':'';
      if(dots[i]){
        if(result)dots[i].dataset.mark=type;
        else delete dots[i].dataset.mark;
      }
    }
  }
  function reward(){
    verdict.hidden=paused||!(phase==='result'||phase==='final');
    if(verdict.hidden)return;
    const end=phase==='final',max=level===3;
    const wins=results.filter(key=>value[key]>0).length;
    const color=end?(max?'perfect':wins?'hit':'miss'):grade(notice);
    hero.dataset.grade=color;
    const titles={
      early:T('Too soon','早了一点'),late:T('Too late','晚了一点'),
      hit:T('Caught','抓住了'),perfect:T('Perfect','完美抓取')
    };
    const final=max?T('Triple gold','三次完美'):wins===3?T('All caught','全部抓住'):wins?T(wins+' of 3','抓住 '+wins+' 次'):T('Try again','再试一次');
    verdict.querySelector('strong').textContent=end?final:titles[notice];
    const medallion=verdict.querySelector('svg');
    const frame='<g stroke="currentColor" stroke-width=".9" fill="none"><path d="M1 32Q29 36 46 24M143 32Q115 36 98 24M16 37Q32 37 44 30M128 37Q112 37 100 30" opacity=".8"/><path d="M3 32l4 -2 4 2-4 2Z M141 32l-4 -2-4 2 4 2Z"/></g>';
    const stars=Array.from({length:level},(_,i)=>{
      const gap=(i-(level-1)/2)*23,main=level%2&&gap===0;
      return '<path transform="translate('+(72+gap)+' '+(22+Math.abs(gap)*.3)+') scale('+(main?1:.64)+')" d="M0 -20 Q2 -3 14 0 Q2 2 0 20 Q-2 2 -14 0 Q-2 -3 0 -20Z"/>';
    }).join('');
    const sign=color==='perfect'?stars:'<circle cx="72" cy="26" r="16" fill="none" stroke="currentColor" stroke-dasharray="48 3 47 3"/><path fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" d="'+(color==='miss'?'M66 20l12 12m0-12L66 32':'M64 26l6 6 11-12')+'"/>';
    medallion.innerHTML=frame+sign;
  }
  function message(){
    if(stroke.wave<0)inscribe(level);
    if(!active()){if(results.length)meter();return}
    hand.controls();
    trigger.setAttribute('aria-expanded','true');
    strike.setAttribute('aria-disabled',String(!paused&&(phase==='settle'||phase==='result')));
    strike.querySelector('span').textContent=paused?T('Resume','继续'):phase==='final'?T('Again','再来一次'):T('Catch','抓住');
    strike.querySelector('kbd').textContent=T('Space','空格');
    const status={
      early:T('Too early · Wait for overlap','抓早了，等双环重合'),late:T('Too late · Catch a little sooner','抓晚了，再提前一点'),
      hit:T('Caught · Aim for the gold flash','抓住了，试试金光亮起的瞬间'),
      perfect:T(['','First gold','Double gold','Triple gold'][level],['','第一颗金星','两颗金星','三颗金星'][level])
    };
    const round=T('Round '+(results.length+1),'第 '+(results.length+1)+' 轮');
    const instruction=hand.live?hand.instruction():still()?T('Catch on the flash','光圈亮起时抓住'):T('Catch when the rings meet','双环重合时抓住');
    const end=level===3?T('Perfect game','满分达成'):T('Final score','本局得分');
    const caption=paused?T('Paused','已暂停'):phase==='settle'?T('Closing…','合拢中…'):phase==='final'?end:phase==='result'?status[notice]:round+' · '+instruction;
    panel.dataset.phase=phase;reward();
    if(note.textContent!==caption)note.textContent=caption;
    panel.setAttribute('aria-label',T('Three catches, '+points()+' out of 300','三次抓取，当前 '+points()+' 分，满分 300'));
    pad.setAttribute('aria-label',caption);
    pad.setAttribute('aria-describedby','orbit-instruction');
    meter();
  }
  // All input, fingers, ring diameter, and grading share one timebase. The
  // object reaches the fingertips at the cue. The player completes the grip.
  const stroke={grip:0,compression:0,flash:0,spill:0,grade:0,gold:0,metal:0,wave:-1};
  const clamp=x=>Math.max(0,Math.min(1,x));
  const ease=x=>{const u=clamp(x);return u*u*(3-2*u)};
  let startGrip=0,pending=null,particles=null,paused=false;
  const still=()=>reduced.matches||quiet();
  function arm(){
    phase='aim';age=0;delta=10;pending=null;startGrip=stroke.grip;
    hand.reset();
    if(hand.live){stroke.grip=startGrip=0;stroke.compression=0}
    streak=null;particles=null;
    Object.assign(stroke,{compression:0,flash:0,spill:0,grade:0});develop(1);
    delete hero.dataset.grade;verdict.hidden=true;
    hero.classList.remove('cue');
    target.hidden=hand.live;target.classList.remove('aligned','sealing','deflect','exact');
    ring.style.transform=still()?'scale(1.12)':'scale(1.45)';
    target.style.opacity='1';
    move('open');message();refresh();
  }
  function start(){
    results=[];remember();paused=false;upgrade(0);hero.classList.add('playing');deck.hidden=true;panel.hidden=false;
    stroke.grip=currentGrip();arm();(hand.live?exit:strike).focus({preventScroll:true});cue('open');
    if(hand.live||panel.getBoundingClientRect().bottom>innerHeight || hero.getBoundingClientRect().bottom<innerHeight*.5)
      hero.scrollIntoView({block:'end',behavior:'instant'});
  }
  function leave(focus=true){
    if(!active())return;
    phase='off';paused=false;hand.end();pending=null;particles=streak=null;
    target.hidden=true;hero.classList.remove('playing','cue');deck.hidden=false;panel.hidden=true;
    trigger.setAttribute('aria-expanded','false');
    pad.setAttribute('aria-describedby','hint');
    // Keep the earned finish for this visit. A replay starts back in silver.
    verdict.hidden=true;delete hero.dataset.grade;develop(1);
    move('exit');meter();refresh();if(focus)trigger.focus({preventScroll:true});
  }
  function togglePause(){
    if(!active())return;
    if(phase==='final')return;
    paused=!paused;if(hand.live)hand.pause();labelsChanged();message();refresh();
  }
  // Remember the visible aim on touch-down, but allow a vertical swipe
  // to cancel the tap. Never carry a held touch into another round.
  const aimSample=()=>phase==='aim'&&!paused?{index:results.length,offset:delta,tolerance:grace}:null;
  function judge(sample=null,gesture=false){
    if(hand.live&&!gesture)return;
    if(sample&&(phase!=='aim'||paused||sample.index!==results.length))return;
    if(paused){togglePause();return}
    if(phase==='final'){start();return}
    if(phase!=='aim')return;
    const offset=sample?.offset??delta;
    const hit=offset<=1&&offset>=-1-(sample?.tolerance??grace);
    pending={hit,from:stroke.grip,reason:hit?(Math.abs(offset)<.42?'perfect':'hit'):(offset>0?'early':'late')};
    phase='settle';age=0;
    hero.classList.remove('cue');target.classList.remove('aligned','exact');target.classList.add(hit?'sealing':'deflect');
    cue('close');
    message();refresh();
  }
  function finishGrip(){
    // This runs after the final pose has rendered, never on the input event.
    const {hit,reason}=pending,n=results.length;
    pending=null;notice=reason;phase='result';age=0;results.push(reason);remember();
    stroke.grade=reason==='perfect'?2:hit?1:-1;
    if(reason==='perfect'){
      upgrade(level+1);develop(still()?1:0);
      cue('gold',level);
    }
    target.hidden=true;
    move(hit?'caught':'miss');
    if(hit){
      if(reason==='hit')cue('hit');
      if(!still()){
        const pip=[...word.querySelectorAll('[data-pip="'+n+'"]')].find(x=>x.getBoundingClientRect().width>0);
        const dot=pip||spheres()[n]||track[n],r=dot.getBoundingClientRect();
        const origin=hero.getBoundingClientRect(),center=targetCenter();
        streak={x:center[0],y:center[1],tx:r.x-origin.x+r.width/2,ty:r.y-origin.y+r.height*((dot===track[n]||pip)?.5:.217)};
        particles={x:center[0],y:center[1],perfect:reason==='perfect'};
        stroke.flash=1;bounce(n,490,.17);
      }
    }else{
      if(!still()){particles={x:targetCenter()[0],y:targetCenter()[1]}}
      cue('miss');
      if(!still())track[n].animate?.([{rotate:'-40deg',scale:.55},{rotate:'6deg',scale:1.3},{rotate:'0deg',scale:1}],{duration:315});
    }
    message();refresh();
  }
  function targetCenter(){
    return [parseFloat(hero.style.getPropertyValue('--gx')),parseFloat(hero.style.getPropertyValue('--gy'))];
  }
  function advance(dt,w){
    if(!active()||paused)return false;
    if(phase==='aim'&&hand.live&&!hand.armed)return false;
    age+=dt;
    const soft=still();
    if(phase==='aim'){
      const n=results.length;
      const duration=(hand.live?[2.28,2.04,1.86]:[2.12,1.82,1.47])[n];
      const hold=(hand.live?[.73,.62,.56]:[.98,.74,.7])[n];
      const margin=soft?.65:hand.live?[.54,.5,.465][n]:[.33,.29,.255][n];
      grace=Math.min(.21,.076+dt*1.6)/margin;
      const elapsed=Math.max(0,age-hold);
      const u=elapsed/duration;
      delta=(duration-elapsed)/margin;
      // A smooth release before each new attempt. The partial grip holds the
      // aperture open for the thumb, even when the player never taps.
      stroke.grip=soft?0:age<hold?startGrip*(1-ease(age/(hold*.89))):
        Math.min(.816,.74*Math.pow(u,1.16));
      const scale=soft?1.12:1+(1-u)*.45;
      target.style.opacity=soft?'1':String(.18+.82*ease(age/.46));
      ring.style.transform='scale('+Math.max(.75,scale).toFixed(4)+')';
      target.style.setProperty('--target',Math.round(w*(.293-stroke.grip*.041))+'px');
      const ready=Math.abs(delta)<=1;
      target.classList.toggle('exact',Math.abs(delta)<.42);
      if(target.classList.contains('aligned')!==ready){
        target.classList.toggle('aligned',ready);hero.classList.toggle('cue',ready);
        if(ready){cue('align');if(soft)note.textContent=hand.live?T('Make a fist!','现在握拳！'):T('Catch now!','现在抓住！')}
        else if(soft)message();
      }
      if(delta < -2.05&&!hand.confirming)judge(null,true);
    }else if(phase==='settle'){
      const {from,hit}=pending;
      const span=soft?.12:hit?.43:.27+.52*Math.abs(.74-from);
      const p=age/span;
      target.style.opacity=String(1-ease(p/.72));
      if(hit){
        stroke.grip=soft?1:from+(1-from)*(1-Math.pow(1-clamp(p/.78),2.45));
        const k=Math.max(0,p-.29);
        stroke.compression=soft?0:Math.sin(k*5.35)*Math.exp(-k*3.22)*1.08;
        ring.style.transform='scale('+(.99-.33*ease(p/.71))+')';
      }else{
        // A missed pinch still makes contact before the wrist gives way.
        stroke.grip=soft?0:from+(.74-from)*ease(p/.94);
        ring.style.transform='scale('+(1+.38*ease(p))+')';
      }
      if(p>=1)finishGrip();
    }else if(phase==='result'){
      stroke.compression*=Math.exp(-dt*15);
      stroke.flash*=Math.exp(-dt*5.5);
      const miss=!value[notice];
      if(miss&&!soft){
        const u=stroke.spill=clamp(age/2.12);
        stroke.grip=.74*(1-ease(u/.38));
        if(u>=.56)stroke.grade=0;
        if(age-dt<1.84&&age>=1.84)cue('return');
      }
      if(notice==='perfect')develop(soft?1:clamp(age/1.32));
      if(age>(soft?1.4:miss?2.23:notice==='perfect'?1.64:1.34)){
        if(results.length<3)arm();
        else{
          phase='final';const camera=hand.live;hand.end();if(camera)strike.focus({preventScroll:true});stroke.spill=0;if(miss)stroke.grade=0;
          labelsChanged();
          if(level===3){ripple();cue('final')}
        }
      }
    }else{
      stroke.compression=stroke.flash=0;
    }
    return phase!=='final';
  }
  function pulse(ctx){
    if(!particles||age>.63||phase!=='result'||still())return;
    const {x,y,perfect}=particles;
    const k=clamp(age/.63), d=1-(1-k)**3, radius=Math.min(178,hero.clientWidth*.131);
    ctx.save();ctx.translate(x,y);
    ctx.lineCap='round';ctx.strokeStyle=localeColor();ctx.lineWidth=2-k;
    ctx.globalAlpha=.91*(1-k)**2;
    ctx.beginPath();ctx.arc(0,0,radius*(.51+.69*d),0,Math.PI*2);ctx.stroke();
    for(let i=0;i<(perfect?24:14);i++){
      const a=i*2.39996,n=.9+.23*Math.sin(i*.8);
      const r=radius*(.6+d*n),l=(1-k)*radius*(.045+(i%4)*.024);
      ctx.globalAlpha=(.92-k*.9)*(.84+.16*Math.cos(i));
      ctx.lineWidth=i%3?1.1:2.2;
      ctx.beginPath();ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r);ctx.lineTo(Math.cos(a)*(r+l),Math.sin(a)*(r+l));ctx.stroke();
    }
    ctx.restore();
  }
  function localeColor(){
    const dark=root.dataset.theme==='dark';
    return notice==='perfect'?(dark?'#ffdd71':'#a66807'):notice==='hit'?(dark?'#5cf3d9':'#007269'):(dark?'#ff6e7b':'#b42545');
  }

  // One bright mote arcs from the cube to the corresponding letter.
  function trail(ctx){
    if(stroke.wave>=0)foil.draw(stroke.wave,level,hero.clientWidth,hero.clientHeight,root.dataset.theme==='light');
    pulse(ctx);
    if(!streak||still()||age>.64){streak=null;return}
    const {x,y,tx,ty}=streak;
    const u=Math.min(1,age/.57);
    const arc=Math.min(110,Math.abs(tx-x)*.23+32);
    ctx.save();ctx.fillStyle=ctx.shadowColor=localeColor();ctx.shadowBlur=13;
    for(let j=18;j>=0;j--){
      const p=Math.max(0,u-j*.0095);
      const bx=x+(tx-x)*p,by=y+(ty-y)*p-Math.sin(Math.PI*p)*arc;
      ctx.globalAlpha=(1-j/19)*Math.min(1,(.64-age)*12);
      ctx.beginPath();ctx.arc(bx,by,(1-j/20)*5,0,Math.PI*2);ctx.fill();
    }
    ctx.restore();
  }
  trigger.setAttribute('aria-expanded','false');
  trigger.onclick=start;
  // Grade against the frame under the finger, including on a long press.
  strike.onpointerdown=e=>{if(e.isPrimary&&e.button===0&&phase==='aim'&&!paused)judge()};
  strike.onclick=e=>{if(!e.detail||phase!=='aim'||paused)judge()};
  exit.onclick=()=>leave();
  document.addEventListener('keydown',e=>{
    if(!active()||document.querySelector('dialog[open]')||e.ctrlKey||e.altKey||e.metaKey)return;
    if(e.key==='Escape'){e.preventDefault();leave();return}
    if(e.code==='Space'&&(e.target===strike||e.target===pad||e.target===document.body)){
      e.preventDefault();if(!e.repeat)judge();
    }
  });
  return {start,rearm:arm,active,judge,aimSample,advance,leave,trail,message,ripple,stroke,togglePause,paused:()=>paused,finished:()=>phase==='final'};
};

// Project a slanting strip of light over the live page. A ray train and the
// drifting fragments share the game clock, including pause and slow frames.
function goldPass(canvas,inscribe){
  let ctx,w,h;
  const frac=x=>x-Math.floor(x);
  const fragments=Array.from({length:188},(_,i)=>[frac(i*.61803),frac(i*.31236),frac(i*.75488),frac(i*.43111)]);
  function hide(){
    if(!canvas.hidden){canvas.hidden=true;canvas.width=canvas.height=1;w=0}
  }
  function draw(u,level,W,H,light){
    canvas.hidden=false;
    if(w!==W||h!==H){
      w=W;h=H;
      const ratio=Math.min(devicePixelRatio,1.5,Math.sqrt(2400000/(w*h)));
      canvas.width=w*ratio;canvas.height=h*ratio;
      ctx=canvas.getContext('2d');ctx.setTransform(ratio,0,0,ratio,0,0);
    }
    const a=(.19+.05*level)*Math.min(1,w/h);
    const x=w*(1.35-1.89*u+.06*Math.sin(u*6.283));
    const size=w*(.139+.024*level);
    const sheet=canvas.parentElement.querySelector('.sky');
    inscribe(level,{x,a,y:sheet.getBoundingClientRect().top+h*.5});
    sheet.style.setProperty('--head',Math.round(x+a*h*.5)+'px');
    sheet.style.setProperty('--foot',Math.round(x-a*h*.5)+'px');
    ctx.clearRect(0,0,w,h);
    ctx.save();ctx.transform(1,0,-a,1,x+a*h*.5,0);
    const k=Math.min(1,7*u,5*(1-u));
    const band=ctx.createLinearGradient(-size,0,2*size,0);
    const stops=[[0,0],[.225,.065],[.312,.22],[.332,.66],[.335,.36],[.36,.26],[.49,.11],[.68,.06],[1,0]];
    for(const [p,b] of stops)band.addColorStop(p,'rgba(255,'+(p<.365?222:182)+','+(p<.343?135:63)+','+b+')');
    ctx.globalAlpha=k*(.62+.10*level);
    ctx.fillStyle=band;ctx.fillRect(-size,0,3*size,h);
    ctx.strokeStyle=light?'#bf7e19':'#fff2ba';
    for(let i=0;i<level*4+2;i++){
      const offset=size*(.001+.006*i*i);
      ctx.globalAlpha=k*(i===0?.8:.2/(1+i*.14));
      ctx.lineWidth=i===0?1.4:.65;
      ctx.beginPath();ctx.moveTo(offset,0);ctx.lineTo(offset,h);ctx.stroke();
    }
    ctx.fillStyle=light?'#a36907':'#ffe391';
    const n=(w<600?34:60)*level;
    for(let i=0;i<n;i++){
      const [a,b,c,d]=fragments[i];
      const px=(a*a*2-.08)*size,py=(b+u*c*.16-.08)*h;
      const flare=Math.pow(.5+.5*Math.sin(21*u+63*d),4);
      ctx.globalAlpha=k*(1-.82*a)*(.22+.77*flare);
      ctx.fillRect(px,py,(1+flare*17)*c+.85,1+d);
      if(i%5===0){
        const l=(4+12*d)*flare;
        ctx.fillRect(px-l/2,py,l,1.2);ctx.fillRect(px,py-l/2,1.2,l);
      }
    }
    ctx.restore();
  }
  return {draw,hide};
}
