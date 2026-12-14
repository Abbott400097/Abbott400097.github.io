'use strict';
/* The three i dots of the wordmark double as the catch counter.
   The judge reads the last rendered frame, so a late frame never steals a hit. */
window.orbitGame = function({hero,pad,deck,locale,quiet,move,tone,refresh,currentGrip,labelsChanged}){
  const $=s=>document.querySelector(s);
  const word=$('#name'), trigger=$('#play-orbit'), panel=$('#orbit-console');
  const strike=$('#strike'), exit=$('#quit-orbit'), note=$('#orbit-instruction');
  const target=$('#lock-on'), ring=target.querySelector('b');
  const track=[...panel.querySelectorAll('.orbit-track i')];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let phase='off',results=[],delta=0,notice='',age=0;
  const spheres=()=>[...word.querySelectorAll('.dot')];
  const active=()=>phase!=='off';
  const points=()=>results.filter(Boolean).length;
  const T=(en,cn)=>locale()?cn:en;
  let streak=null, timer=-900, grace=0;
  function bounce(i,delay=0,amplitude=.14){
    const el=spheres()[i];if(!el||quiet()||!el.animate)return;
    el.getAnimations().filter(a=>a.id==='hop').forEach(a=>a.cancel());
    el.animate([{transform:'translateY(0)',offset:0},
       {transform:'translateY(-'+amplitude+'em)',color:'var(--shift)',offset:.32},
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
    for(const [i,tick] of track.entries()){
      tick.className=i<results.length?(results[i]?'hit':'miss'):i===results.length&&phase==='aim'?'now':'';
    }
    for(const [i,d] of spheres().entries()){
      d.classList.toggle('lit',!!results[i]);
      d.classList.toggle('dim',results[i]===false);
    }
  }
  function message(){
    if(!active())return;
    panel.setAttribute('aria-label',T('Three catches','三次抓取挑战'));
    trigger.setAttribute('aria-expanded','true');
    strike.setAttribute('aria-disabled',String(!paused&&(phase==='settle'||phase==='result')));
    strike.querySelector('span').textContent=paused?T('Resume','继续'):phase==='final'?T('Again','再来一次'):T('Catch','抓住');
    strike.querySelector('kbd').textContent=T('Space','空格');
    const status={
      early:T('Too soon','早了一点'),late:T('Too late','晚了一点'),
      hit:T('Caught!','抓住了！'),perfect:T('Perfect timing!','时机完美！')
    };
    const round=T('Round '+(results.length+1),'第 '+(results.length+1)+' 轮');
    const instruction=still()?T('Catch when the ring lights up','光圈亮起时抓住'):T('Catch when the rings meet','双环重合时抓住');
    const score=points()+' / 3';
    const end=points()===3?T('Perfect catch!','三次全中！'):points()?T('Caught','成功抓取'):T('Try again','再试一次');
    const caption=paused?T('Paused','已暂停'):phase==='settle'?T('Closing…','合拢中…'):phase==='final'?end+' · '+score:phase==='result'?status[notice]+' · '+score:round+' · '+instruction;
    panel.dataset.phase=phase;
    if(note.textContent!==caption)note.textContent=caption;
    pad.setAttribute('aria-label',caption);
    pad.setAttribute('aria-describedby','orbit-instruction');
    meter();
  }
  // All input, fingers, ring diameter, and grading share one timebase. The
  // object reaches the fingertips at the cue. The player completes the grip.
  const stroke={grip:0,compression:0,flash:0,slip:0};
  const clamp=x=>Math.max(0,Math.min(1,x));
  const ease=x=>{const u=clamp(x);return u*u*(3-2*u)};
  let startGrip=0,pending=null,particles=null,paused=false;
  const still=()=>reduced.matches||quiet();
  function arm(){
    phase='aim';age=0;delta=10;pending=null;startGrip=stroke.grip;
    streak=null;particles=null;
    Object.assign(stroke,{compression:0,flash:0,slip:0});
    hero.classList.remove('cue');
    target.hidden=false;target.classList.remove('aligned','sealing','deflect');
    ring.style.transform=still()?'scale(1.12)':'scale(1.45)';
    target.style.opacity='1';
    move('open');message();refresh();
  }
  function start(){
    results=[];paused=false;hero.classList.add('playing');deck.hidden=true;panel.hidden=false;
    stroke.grip=currentGrip();arm();strike.focus({preventScroll:true});tone(329.63,.032,.29,1.5);
    if(panel.getBoundingClientRect().bottom>innerHeight || hero.getBoundingClientRect().bottom<innerHeight*.5)
      hero.scrollIntoView({block:'end',behavior:'instant'});
  }
  function leave(focus=true){
    if(!active())return;
    phase='off';paused=false;results=[];pending=null;particles=streak=null;
    target.hidden=true;hero.classList.remove('playing','cue');deck.hidden=false;panel.hidden=true;
    trigger.setAttribute('aria-expanded','false');
    pad.setAttribute('aria-describedby','hint');
    move('exit');meter();refresh();if(focus)trigger.focus({preventScroll:true});
  }
  function togglePause(){
    if(!active())return;
    if(phase==='final')return;
    paused=!paused;labelsChanged();message();refresh();
  }
  function judge(){
    if(paused){togglePause();return}
    if(phase==='final'){start();return}
    if(phase!=='aim')return;
    const hit=delta<=1&&delta>=-1-grace;
    pending={hit,from:stroke.grip,reason:hit?(Math.abs(delta)<.35?'perfect':'hit'):(delta>0?'early':'late')};
    phase='settle';age=0;
    hero.classList.remove('cue');target.classList.remove('aligned');target.classList.add(hit?'sealing':'deflect');
    if(!still())tone(162,.032,.21,hit?.64:1.12);
    message();refresh();
  }
  function finishGrip(){
    // This runs after the final pose has rendered, never on the input event.
    const {hit,reason}=pending,n=results.length;
    pending=null;notice=reason;phase='result';age=0;results.push(hit);
    target.hidden=true;
    move(hit?'caught':'miss');
    if(hit){
      const f=[523,659,784][n];tone(f,.052,.36,1);tone(f*1.5,.034,.5,1,.14);
      if(!still()){
        const dot=spheres()[n]||track[n],r=dot.getBoundingClientRect();
        const origin=hero.getBoundingClientRect(),center=targetCenter();
        streak={x:center[0],y:center[1],tx:r.x-origin.x+r.width/2,ty:r.y-origin.y+r.height*(dot===track[n]?.5:.217)};
        particles={x:center[0],y:center[1],perfect:reason==='perfect'};
        stroke.flash=1;bounce(n,490,.17);
      }
    }else{
      tone(230,.04,.32,.54);
      if(!still())panel.animate?.([{marginLeft:'0px'},{marginLeft:'-5px'},{marginLeft:'5px'},{marginLeft:'0px'}],{duration:220});
    }
    message();refresh();
  }
  function targetCenter(){
    return [parseFloat(hero.style.getPropertyValue('--gx')),parseFloat(hero.style.getPropertyValue('--gy'))];
  }
  function advance(dt,w){
    if(!active()||paused)return false;
    age+=dt;
    const soft=still();
    if(phase==='aim'){
      const n=results.length;
      const duration=[2.12,1.82,1.47][n], hold=[.98,.74,.7][n];
      const margin=soft?.65:[.33,.29,.255][n];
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
      if(target.classList.contains('aligned')!==ready){
        target.classList.toggle('aligned',ready);hero.classList.toggle('cue',ready);
        if(ready){tone(784,.027,.12,1.2);if(soft)note.textContent=T('Catch now!','现在抓住！')}
        else if(soft)message();
      }
      if(delta < -2.05)judge();
    }else if(phase==='settle'){
      const {from,hit}=pending;
      const span=soft?.12:hit?.55:.59;
      const p=age/span;
      target.style.opacity=String(1-ease(p/.72));
      if(hit){
        stroke.grip=soft?1:from+(1-from)*ease(p/.83);
        const k=Math.max(0,p-.29);
        stroke.compression=soft?0:Math.sin(k*5.35)*Math.exp(-k*2.35)*1.37;
        ring.style.transform='scale('+(.99-.33*ease(p/.71))+')';
      }else{
        // An early pinch or late deflection opens to a new attempt.
        const peak=Math.min(.83,from+.18);
        stroke.grip=soft?0:p<.26?from+(peak-from)*ease(p/.26):peak*(1-ease((p-.26)/.74));
        stroke.slip=soft?0:Math.sin(Math.PI*ease((p-.14)/1.16))*.82;
        ring.style.transform='scale('+(1+.38*ease(p))+')';
      }
      if(p>=1)finishGrip();
    }else if(phase==='result'){
      stroke.compression*=Math.exp(-dt*15);
      stroke.flash*=Math.exp(-dt*5.5);stroke.slip*=Math.exp(-dt*9);
      if(age>1.29){
        if(results.length<3)arm();
        else{
          phase='final';labelsChanged();
          if(points()===3){ripple();tone(988,.032,.52,1);tone(1318,.028,.68,1,.14)}
        }
      }
    }else{
      stroke.compression=stroke.slip=stroke.flash=0;
    }
    return phase!=='final';
  }
  function pulse(ctx){
    if(!particles||age>.63||still())return;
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
  function localeColor(){return document.documentElement.dataset.theme==='dark'?'#ffbf83':'#bd4f14'}

  // One amber mote arcs from the cube to the corresponding letter.
  function trail(ctx){
    pulse(ctx);
    if(!streak||quiet()||age>.64){streak=null;return}
    const {x,y,tx,ty}=streak;
    const u=Math.min(1,age/.57);
    const arc=Math.min(110,Math.abs(tx-x)*.23+32);
    ctx.save();ctx.fillStyle='#ff995a';ctx.shadowColor='#ff651a';ctx.shadowBlur=13;
    for(let j=18;j>=0;j--){
      const p=Math.max(0,u-j*.0095);
      const bx=x+(tx-x)*p,by=y+(ty-y)*p-Math.sin(Math.PI*p)*arc;
      ctx.globalAlpha=(1-j/19)*Math.min(1,(.64-age)*12);
      ctx.beginPath();ctx.arc(bx,by,(1-j/20)*5,0,Math.PI*2);ctx.fill();
    }
    ctx.restore();
  }
  trigger.setAttribute('aria-expanded','false');
  trigger.onclick=start; strike.onclick=judge;exit.onclick=()=>leave();
  document.addEventListener('keydown',e=>{
    if(!active()||document.querySelector('dialog[open]')||e.ctrlKey||e.altKey||e.metaKey)return;
    if(e.key==='Escape'){e.preventDefault();leave();return}
    if(e.code==='Space'&&(e.target===strike||e.target===pad||e.target===document.body)){
      e.preventDefault();if(!e.repeat)judge();
    }
  });
  return {active,judge,advance,leave,trail,message,ripple,stroke,togglePause,paused:()=>paused,finished:()=>phase==='final'};
};
