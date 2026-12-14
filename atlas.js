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
  </div>
  <div class="at-sky" role="toolbar" aria-labelledby="at-title" aria-describedby="at-help">
    <canvas aria-hidden="true"></canvas>
    <svg aria-hidden="true">${edges.map(()=>'<path class="at-link"/><path class="at-pulse" pathLength="1"/>').join('')}</svg>
    ${tools.map(([name,,,size])=>`<button class="at-node" type="button" style="--at-size:${size}px" aria-controls="at-note"><i class="at-pin" aria-hidden="true"></i><span class="at-tool">${name}</span></button>`).join('')}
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
    button, x:0, y:0, vx:0, vy:0, tx:0, ty:0, radius:0,
    neighbors:edges.filter(e=>e.includes(i)).map(([a,b])=>a===i?b:a)
  }));
  const motion = matchMedia('(prefers-reduced-motion:reduce)');
  const clamp = (n,a,b) => Math.max(a,Math.min(n,b));
  const zh = () => doc.lang.startsWith('zh');
  let w = 0, h = 0, current = 0, drag = null, raf = 0, previous = 0;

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
      p.button.style.transform = `translate3d(${p.x}px,${p.y-13}px,0) translateX(-50%)`;
    }
    edges.forEach(([a,b],i)=>{
      const n = nodes[a], m = nodes[b], dx=m.x-n.x, dy=m.y-n.y;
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
      : (zh()?'点选或拖动节点':'Select or drag a node');
  }
  sky.addEventListener('focusin',hints);
  sky.addEventListener('focusout',()=>queueMicrotask(hints));
  function note() {
    get('#at-title').textContent = zh()?'研究工具':'Research tools';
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
      if (linked && animate && !motion.matches) {
        const dir = a===current ? 1 : -1;
        beam.animate?.([{strokeDashoffset:0,opacity:0},{opacity:1,offset:.26},{strokeDashoffset:-dir,opacity:0}],{
          duration:640,easing:'cubic-bezier(.2,.64,.46,1)'
        });
      }
    });
    note();
    if(animate)atlas.dispatchEvent(new CustomEvent('tool-light',{bubbles:true,detail:{id,origin:active.button}}));
  }

  // Damped springs preserve the resting offsets, so neighboring tools move
  // with the dragged node without drifting away from the original chart.
  function tick(now) {
    const dt = clamp((now-previous)/1000, .003, .027);
    previous=now;
    raf=0;
    let moving=false;
    nodes.forEach((n,i)=>{
      if (drag?.id===i) return;
      const dx=n.x-n.tx, dy=n.y-n.ty;
      let ax=-104*dx-19*n.vx, ay=-104*dy-19*n.vy;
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
    if (moving && !motion.matches) raf=requestAnimationFrame(tick);
  }
  function wake() {
    if (motion.matches) {paint();return}
    if (!raf) {previous=performance.now();raf=requestAnimationFrame(tick)}
  }
  function endDrag(e) {
    if (!drag || drag.pointer!==e.pointerId) return;
    nodes[drag.id].button.classList.remove('moving');
    drag=null;
    if (motion.matches) layout(); else wake();
  }
  nodes.forEach((n,id)=>{
    const b=n.button;
    let dwell;
    b.addEventListener('pointerenter',e=>{
      if(e.pointerType!=='mouse'||drag||motion.matches||doc.classList.contains('frozen'))return;
      clearTimeout(dwell);
      dwell=setTimeout(()=>{
        if(current!==id&&!drag&&b.matches(':hover')&&!sky.matches(':has(:focus-visible)')) select(id);
      },115);
    });
    b.addEventListener('pointerleave',()=>clearTimeout(dwell));
    b.addEventListener('focus',()=>{if(current!==id)select(id)});
    b.addEventListener('click',()=>{if(current!==id)select(id)});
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
      if(current!==id)select(id);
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
  motion.addEventListener('change',layout);
  select(0,false);
  layout();
})();
