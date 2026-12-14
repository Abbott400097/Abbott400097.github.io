/* Interactions on a fixed graph of research tools. A drag stretches the
   adjacent springs. Releasing returns the network to its readable layout. */
(() => {
  'use strict';
  const parent = document.querySelector('#about .profile > div:first-child');
  if (!parent || document.getElementById('tool-atlas')) return;
  const tools = [
    ['Shadow Hand', .465, .456, 15,
      'I tested whether π₀ could coordinate all 20 @ actuators to turn a block in simulation.',
      '我在仿真中测试 π₀ 能否协调 @ 的 20 个执行器，在掌中转动方块。'],
    ['MuJoCo', .405, .106, 11,
      'In @, I measured how far the learned policy turned a block toward its target.',
      '我在 @ 中运行训练好的策略，测量方块朝目标姿态转动了多少。'],
    ['LeRobot', .708, .151, 9,
      'I converted simulated demonstrations into @ datasets with camera frames, hand states and actions.',
      '我把仿真示范转换成 @ 数据集，保留每帧图像、机械手状态和动作。'],
    ['OpenPI', .886, .456, 12,
      'I adapted π₀ in @ for a robotic hand and compared 7, 14 and 20 action dimensions.',
      '我在 @ 中为机械手适配了 π₀，分别测试了 7、14 和 20 维动作。'],
    ['LoRA', .762, .812, 8,
      'I used @ to fine-tune π₀ on one 24 GB GPU while keeping its base weights frozen.',
      '我用 @ 在一张 24 GB 显卡上微调 π₀，训练时保持基础模型的权重不变。'],
    ['Isaac Lab', .333, .812, 11,
      'In @, I adjusted stiffness, damping and force limits to keep simulated fingers stable.',
      '我在 @ 中调节关节刚度、阻尼和驱动力限制，让仿真中的手指保持稳定。'],
    ['DexBench', .122, .532, 10,
      'I added camera views to @ so a policy could see a grasp from several angles.',
      '我给 @ 接入多个相机视角，让策略从不同角度观察机械手抓取物体。'],
    ['Vision Pro', .143, .194, 8,
      'With graduate researchers, I used Apple @ to record demonstrations for more than ten tasks.',
      '我和研究生合作，用 Apple @ 遥操作录制了十多项灵巧操作任务的示范。']
  ];
  const edges = [[0,1],[1,2],[2,3],[0,3],[3,4],[4,0],[0,5],[5,6],[6,0],[6,7],[7,0]];
  const atlas = document.createElement('div');
  atlas.id = 'tool-atlas';
  atlas.innerHTML = `<div class="at-key">
    <span class="at-heading">
      <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor">
        <path d="M4 14L9 4L16 12L4 14Z"/><g fill="var(--paper)" stroke-width="1.5">
        <circle cx="4" cy="14" r="2.5"/><circle cx="9" cy="4" r="2"/><circle cx="16" cy="12" r="2"/></g>
      </svg><span id="at-title"></span>
    </span><span id="at-help"></span>
    <span class="at-log" role="status" aria-atomic="true">
      <svg viewBox="0 0 22 20" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round" aria-hidden="true">
        <path d="M1.5 8.5 20.5 2l-5 16-5.4-5.6L20.5 2 7.8 10.8ZM7.8 10.8l.6 6.6 3.4-3.3"/>
      </svg>
      <span class="at-verbal"></span><span class="at-count"></span>
    </span>
  </div>
  <div class="at-sky" role="toolbar" aria-labelledby="at-title" aria-describedby="at-help">
    <canvas aria-hidden="true"></canvas>
    <svg aria-hidden="true">${edges.map(()=>'<path class="at-link"/><path class="at-pulse" pathLength="1"/>').join('')}</svg>
    ${tools.map(([name,,,size])=>`<button class="at-node" type="button" style="--at-size:${size}px" aria-controls="at-note"><i class="at-pin" aria-hidden="true"><i class="at-ring"></i><i class="at-wave"></i></i><span class="at-tool">${name}</span></button>`).join('')}
  </div>
  <div id="at-note" class="at-note" role="status" aria-atomic="true">
    <div class="at-index" aria-hidden="true"><b></b><span> / 08</span></div><div class="at-copy"></div>
  </div>`;
  parent.append(atlas);
  const get = q => atlas.querySelector(q);
  const sky = get('.at-sky'), backdrop = get('canvas'), doc = document.documentElement;
  const links = [...atlas.querySelectorAll('.at-link')];
  const pulses = [...atlas.querySelectorAll('.at-pulse')];
  const nodes = [...atlas.querySelectorAll('.at-node')].map((button,i)=>({
    button, ring:button.querySelector('.at-ring'), wave:button.querySelector('.at-wave'),
    x:0, y:0, vx:0, vy:0, tx:0, ty:0, radius:0, heat:0, inside:false, visited:false,
    neighbors:edges.filter(e=>e.includes(i)).map(([a,b])=>a===i?b:a)
  }));
  const motion = matchMedia('(prefers-reduced-motion:reduce)');
  const clamp = (n,a,b) => Math.max(a,Math.min(n,b));
  const zh = () => doc.lang.startsWith('zh');
  const quiet = () => motion.matches || doc.classList.contains('frozen');
  let w = 0, h = 0, current = 0, drag = null, raf = 0, previous = 0;
  const log=get('.at-log'), count=get('.at-count');
  let visits=0, plane=null, activeMetal=-1;
  function progress(){
    const label=zh()?'纸飞机飞过的节点':'Nodes visited by the paper plane';
    if(log.title!==label){
      log.title=label;
      log.querySelector('.at-verbal').textContent=label+' ';
    }
    const total=visits+'/'+nodes.length;
    if(count.textContent!==total)count.textContent=total;
    log.classList.toggle('complete',visits===nodes.length);
  }

  // Deterministic starmap, painted only at resize or palette change.
  function chart() {
    const dpr = Math.min(devicePixelRatio || 1,2);
    backdrop.width = Math.round(w*dpr);
    backdrop.height = Math.round(h*dpr);
    const ctx = backdrop.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr,dpr);
    const ink = getComputedStyle(atlas).getPropertyValue('--at-grain').trim();
    ctx.fillStyle = ctx.strokeStyle = ink;
    let seed = 113;
    function rnd() {seed = seed*16807%2147483647; return seed/2147483647}
    for (let i=0;i<w*.55;i++) {
      const x = rnd()*w, y = rnd()*h;
      const r = .25+rnd()*.67;
      ctx.globalAlpha = .12+rnd()*.44;
      ctx.fillRect(x,y,r*1.3,r*1.3);
      if (i%19===0) {ctx.fillRect(x-2,y,5,.6);ctx.fillRect(x,y-2,.6,5)}
    }
    ctx.translate(w*.48,h*.46);
    ctx.rotate(-.17);
    const rx = w*.425, ry = h*.365;
    ctx.lineWidth = .75;
    for (const scale of [1, .72, .42]) {
      ctx.globalAlpha = scale===1 ? .26 : .18;
      ctx.setLineDash(scale===1?[]:[1.4,4]);
      ctx.beginPath(); ctx.ellipse(0,0,rx*scale,ry*scale,0,0,2*Math.PI); ctx.stroke();
    }
    ctx.setLineDash([]);
    for (let i=0;i<120;i++) {
      const t = i*Math.PI/60, c = Math.cos(t), s = Math.sin(t);
      const x=rx*c, y=ry*s, d=i%10===0?7:2.5;
      ctx.globalAlpha = i%10===0?.58:.27;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+d*c,y+d*s);ctx.stroke();
    }
  }
  function paint() {
    for(const p of nodes) {
      const x=p.x.toFixed(2),y=p.y.toFixed(2);
      p.changed=x!==p.drawnX||y!==p.drawnY;
      if(!p.changed)continue;
      p.drawnX=x;p.drawnY=y;
      p.button.style.transform = `translate3d(${x}px,${(p.y-13).toFixed(2)}px,0) translateX(-50%)`;
    }
    edges.forEach(([a,b],i)=>{
      const n = nodes[a], m = nodes[b], dx=m.x-n.x, dy=m.y-n.y;
      if(!n.changed&&!m.changed)return;
      const bend = a===0 || b===0 ? .055 : -.105;
      const d = `M${n.x} ${n.y} Q${n.x+dx*.5-dy*bend} ${n.y+dy*.5+dx*bend} ${m.x} ${m.y}`;
      links[i].setAttribute('d',d);
      pulses[i].setAttribute('d',d);
    });
  }
  function layout() {
    w=sky.clientWidth;h=sky.clientHeight;
    nodes.forEach((n,i)=>{
      n.radius = n.button.offsetWidth/2 + 3;
      n.tx = n.x = clamp(w*tools[i][1],n.radius,w-n.radius);
      n.ty = n.y = clamp(h*tools[i][2],19,h-36);
      n.vx = n.vy = 0;
    });
    chart();paint();
  }
  function hints() {
    const keyboard=sky.querySelector('button:focus-visible');
    get('#at-help').textContent = keyboard
      ? (zh()?'按方向键选择':'Use arrow keys')
      : (zh()?'点选或拖动':'Select or drag');
  }
  sky.addEventListener('focusin',hints);
  sky.addEventListener('focusout',()=>queueMicrotask(hints));
  function note() {
    get('#at-title').textContent = zh()?'研究工具':'Research tools';
    progress();
    hints();
    get('.at-index b').textContent = String(current+1).padStart(2,'0');
    const [before,after]=tools[current][zh()?5:4].split('@');
    const title=document.createElement('b');
    title.textContent=tools[current][0];
    get('.at-copy').replaceChildren(before,title,after);
    const adjacent=nodes[current].neighbors.map(i=>tools[i][0]).join(zh()?'、':', ');
    const related=document.createElement('span');
    related.className='at-verbal';
    related.textContent=(zh()?'相关工具有':' Related tools include ')+adjacent+(zh()?'。':'.');
    get('.at-copy').append(related);
  }
  function toolSound(id) {
    const pan=(nodes[id].x/Math.max(1,w)-.5)*1.15;
    document.dispatchEvent(new CustomEvent('studio-tone',{detail:{name:'map-tool',level:id,pan}}));
  }
  function select(id, animate=true) {
    current=id;
    const active=nodes[current];
    nodes.forEach(({button},i)=>{
      button.setAttribute('aria-pressed', String(i===current));
      button.tabIndex = i===current ? 0 : -1;
      button.classList.toggle('connected',active.neighbors.includes(i));
    });
    edges.forEach(([a,b],i)=>{
      const linked = current===a||current===b;
      links[i].classList.toggle('connected',linked);
      const beam = pulses[i];
      beam.getAnimations?.().forEach(anim=>anim.cancel());
      if (linked && animate && !quiet()) {
        const dir = a===current ? 1 : -1;
        beam.animate?.([{strokeDashoffset:0,opacity:0},{opacity:1,offset:.26},{strokeDashoffset:-dir,opacity:0}],{
          duration:640,easing:'cubic-bezier(.2,.64,.46,1)'
        });
      }
    });
    note();
    if(animate)toolSound(id);
    if(animate)atlas.dispatchEvent(new CustomEvent('tool-light',{bubbles:true,detail:{id,origin:active.button}}));
  }

  // A pass changes the chart, never the selected tool or its description.
  // Separate entry/exit radii keep a hovering glider from retriggering a node.
  function visit(id) {
    const n=nodes[id];
    if(!n.visited){
      n.visited=true;visits++;
      n.button.classList.add('visited');
      progress();
    }
    if(quiet())return;
    function ripple(node,delay,strength){
      node.wave.getAnimations?.().forEach(a=>a.cancel());
      node.wave.animate?.([
        {transform:'scale(.38)',opacity:0},
        {opacity:strength,offset:.15},
        {transform:'scale(1.75)',opacity:0}
      ],{duration:680,delay,easing:'cubic-bezier(.19,.73,.42,1)'});
    }
    ripple(n,0,1);
    edges.forEach(([a,b],i)=>{
      if(a!==id&&b!==id)return;
      const beam=pulses[i],to=nodes[a===id?b:a];
      const duration=280+Math.min(280,Math.hypot(to.x-n.x,to.y-n.y)*1.32);
      beam.getAnimations?.().forEach(anim=>anim.cancel());
      beam.animate?.([
        {strokeDashoffset:a===id?0:-1,stroke:'var(--at-flight)',opacity:0},
        {opacity:1,offset:.16,strokeWidth:2.2},
        {opacity:.88,offset:.79},
        {strokeDashoffset:a===id?-1:0,stroke:'var(--at-flight)',opacity:0}
      ],{duration,easing:'cubic-bezier(.26,.39,.53,.93)'});
      ripple(to,duration*.78,.6);
    });
  }
  function sample(x,y,r=24,gold=0){
    if(!w||!h||document.hidden)return null;
    const rect=sky.getBoundingClientRect(),px=x-rect.left,py=y-rect.top;
    const reach=clamp(r*2.65+33,74,134);
    let hit=null,near=false,best=Infinity;
    for(let i=0;i<nodes.length;i++){
      const n=nodes[i],d=Math.hypot(n.x-px,n.y-py);
      const radius=tools[i][3]*.5+clamp(.8*r+6,17,32);
      if(d>radius+11)n.inside=false;
      if(d>reach||i===drag?.id)continue;
      near=true;
      if(!n.inside&&d<=radius&&d<best){hit=i;best=d}
    }
    if(!near){plane=null;return null}
    if(activeMetal!==gold){
      activeMetal=gold;
      atlas.style.setProperty('--at-flight',['var(--at-cold)','var(--bullion)','var(--at-warm)','var(--bullion)'][gold]||'var(--at-cold)');
    }
    if(!quiet()){
      plane={x:px,y:py,reach,time:performance.now()};
      wake();
    }
    if(hit!==null){
      nodes[hit].inside=true;
      visit(hit);
    }
    return hit;
  }
  window.flightAtlas={sample};

  // Damped springs preserve the resting offsets, so neighboring tools move
  // with the dragged node without drifting away from the original chart.
  function tick(now) {
    const dt = clamp((now-previous)/1000, .003, .027);
    previous=now;
    raf=0;
    if(quiet())return;
    if(plane&&now-plane.time>105)plane=null;
    let moving=false;
    nodes.forEach((n,i)=>{
      if (drag?.id===i) return;
      const dx=n.x-n.tx, dy=n.y-n.ty;
      let ax=-104*dx-19*n.vx, ay=-104*dy-19*n.vy;
      let heat=0;
      if(plane){
        const u=plane.x-n.x,v=plane.y-n.y,d=Math.hypot(u,v);
        heat=clamp(1-d/plane.reach,0,1);
        heat=heat*heat*(3-2*heat);
        const force=heat*clamp(w*3.8,1120,1850)/Math.max(19,d);
        ax+=u*force;ay+=v*force;
      }
      if(heat||n.heat){
        n.heat+=(heat-n.heat)*(1-Math.exp(-dt*16));
        if(Math.abs(n.heat-heat)<.005)n.heat=heat;
        n.ring.style.opacity=n.heat.toFixed(3);
        moving=true;
      }
      n.neighbors.forEach(j=>{
        const m=nodes[j];
        ax+=21*(m.x-m.tx-dx);
        ay+=21*(m.y-m.ty-dy);
      });
      if(drag) {
        const hand = nodes[drag.id];
        const sx=n.x-hand.x,sy=n.y-hand.y;
        const length=Math.hypot(sx,sy)||1;
        const f=Math.max(0,n.radius+hand.radius-length)*170;
        ax+=sx/length*f; ay+=sy/length*f;
      }
      n.vx+=ax*dt;n.vy+=ay*dt;
      n.x=clamp(n.x+n.vx*dt,n.radius,w-n.radius);
      n.y=clamp(n.y+n.vy*dt,18,h-34);
      if(Math.hypot(n.vx,n.vy)>.15 || (!drag && Math.hypot(dx,dy)>.15))moving=true;
    });
    if (!moving && !drag) nodes.forEach(n=>{
      n.x=n.tx;n.y=n.ty;n.vx=0;n.vy=0;
    });
    paint();
    if (moving) raf=requestAnimationFrame(tick);
  }
  function wake() {
    if (quiet()) {paint();return}
    if (!raf) {previous=performance.now();raf=requestAnimationFrame(tick)}
  }
  function endDrag(e) {
    if (!drag || drag.pointer!==e.pointerId) return;
    nodes[drag.id].button.classList.remove('moving');
    drag=null;
    if (quiet()) layout(); else wake();
  }
  nodes.forEach((n,id)=>{
    const b=n.button;
    let dwell;
    // A flying node can drift under a parked cursor. Only a real pointer
    // movement starts hover selection, never a layout-generated enter.
    b.addEventListener('pointermove',e=>{
      if(e.pointerType!=='mouse'||drag||dwell||quiet()||current===id)return;
      dwell=setTimeout(()=>{
        dwell=0;
        if(current!==id&&!drag&&!quiet()&&b.matches(':hover')&&!sky.matches(':has(:focus-visible)')) select(id);
      },115);
    });
    b.addEventListener('pointerleave',()=>{clearTimeout(dwell);dwell=0});
    b.addEventListener('focus',()=>{if(current!==id)select(id)});
    // Pointer selection sounds on press. A long drag must not replay it on release.
    b.addEventListener('click',e=>{
      if(current!==id)select(id);
      else if(!e.detail)toolSound(id);
    });
    b.addEventListener('keydown',e=>{
      if(e.altKey ||e.ctrlKey ||e.metaKey ||e.isComposing)return;
      const keys = ['ArrowRight','ArrowDown','ArrowLeft','ArrowUp','Home','End'];
      if(!keys.includes(e.key))return;
      e.preventDefault();
      const d = keys.indexOf(e.key)<2 ? 1 : -1;
      const next = e.key==='Home' ? 0 : e.key==='End' ? nodes.length-1 : (id+d+nodes.length)%nodes.length;
      nodes[next].button.focus({preventScroll:true});
    });
    b.addEventListener('pointerdown',e=>{
      if(drag || !e.isPrimary || e.button!==0)return;
      if(current!==id)select(id);else toolSound(id);
      b.setPointerCapture(e.pointerId);
      b.classList.add('moving');
      drag={pointer:e.pointerId,id,ox:e.clientX-n.x,oy:e.clientY-n.y};
      n.vx=n.vy=0;
    });
    b.addEventListener('pointermove',e=>{
      if(!drag || e.pointerId!==drag.pointer || id!==drag.id)return;
      n.x=clamp(e.clientX-drag.ox,n.radius,w-n.radius);
      n.y=clamp(e.clientY-drag.oy,18,h-34);
      wake();
    });
    for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,endDrag);
  });
  new MutationObserver(()=>{note();layout()}).observe(doc,{attributes:true,attributeFilter:['lang','data-theme']});
  if(window.ResizeObserver)new ResizeObserver(layout).observe(sky);
  else window.addEventListener('resize',layout,{passive:true});
  document.fonts?.ready.then(layout);
  function pause(){
    if(!quiet())return;
    plane=null;cancelAnimationFrame(raf);raf=0;
    atlas.getAnimations?.({subtree:true}).forEach(a=>a.cancel());
    for(const n of nodes){n.heat=0;n.ring.style.opacity='0'}
    layout();
  }
  motion.addEventListener('change',pause);
  new MutationObserver(pause).observe(doc,{attributes:true,attributeFilter:['class']});
  select(0,false);
  layout();
})();
