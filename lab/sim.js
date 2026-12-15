// Shadow Hand sketch: kinematics, block-rotation motion, canvas renderer
(function () {
  'use strict';

  const D = Math.PI / 180;
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = (a) => mul(a, 1 / Math.hypot(a[0], a[1], a[2]));
  const rot = (p, k, t) => {
    const c = Math.cos(t), s = Math.sin(t);
    return add(add(mul(p, c), mul(cross(k, p), s)), mul(k, dot(k, p) * (1 - c)));
  };
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  // 20 actuated joints, Shadow Hand naming
  const JOINTS = ['WRJ2', 'WRJ1', 'FFJ4', 'FFJ3', 'FFJ0', 'MFJ4', 'MFJ3', 'MFJ0', 'RFJ4', 'RFJ3', 'RFJ0',
    'LFJ5', 'LFJ4', 'LFJ3', 'LFJ0', 'THJ5', 'THJ4', 'THJ3', 'THJ2', 'THJ1'];
  const RANGE = [[-28, 8], [-40, 28], [-20, 20], [-15, 90], [0, 180], [-20, 20], [-15, 90], [0, 180],
    [-20, 20], [-15, 90], [0, 180], [0, 45], [-20, 20], [-15, 90], [0, 180], [-60, 60], [0, 70], [-12, 12], [-40, 40], [-15, 90]];
  const STAGGER = [0, 0, 0.18, 0.18, 0.18, 0.12, 0.12, 0.12, 0.06, 0.06, 0.06, 0, 0, 0, 0, 0.1, 0.1, 0.1, 0.1, 0.1];

  // Poses in degrees
  const POSE = {
    open: [0, 0, -9, 0, 4, -2, 0, 4, 5, 0, 4, 0, 11, 0, 4, -35, 0, 0, 0, 10],
    rest: [-3, -8, -4, 17, 36, -1, 22, 46, 3, 24, 48, 8, 6, 27, 55, -4, 9, 0, 16, 30],
    grasp: [0, -6, -2, 58, 120, 0, 60, 123, 2, 62, 122, 25, 3, 64, 130, 6, 18, -9, 39, 87],
  };

  // Geometry in mm, hand frame: wrist at origin, fingers along +y, palm normal +z
  const FINGERS = [
    { k: [-33, 95, 0], u: [-0.06, 1, 0], L: [45, 25, 26], j: 2 },
    { k: [-11, 99, 0], u: [0, 1, 0], L: [45, 25, 26], j: 5 },
    { k: [11, 96, 0], u: [0.05, 1, 0], L: [45, 25, 26], j: 8 },
    { k: [33, 88, 0], u: [0.12, 1, 0], L: [40, 22, 24], j: 12, meta: { b: [22, 30, 0], j: 11 } },
  ];
  const THUMB = { b: [-27, 26, 10], u: [-0.62, 0.7, 0.3], n: [0.55, 0.15, 0.82], L: [38, 32, 27] };
  const PALM = [[-30, 0], [-40, 90], [-22, 101], [0, 104], [22, 101], [40, 90], [36, 38], [30, 0]];
  const CUBE = { c: [0, 78, 36], h: 17 };

  function finger(f, q) {
    let K = f.k, u = norm(f.u), n = [0, 0, 1];
    const pts = [];
    if (f.meta) {
      const m = sub(f.k, f.meta.b);
      const ax = norm(cross(norm(m), n));
      const t = q[f.meta.j] * 0.6 * D;
      K = add(f.meta.b, rot(m, ax, t));
      u = rot(u, ax, t);
      n = rot(n, ax, t);
      pts.push(f.meta.b);
    }
    u = rot(u, n, -q[f.j] * D);
    const a = norm(cross(u, n));
    const j0 = q[f.j + 2];
    const flex = [q[f.j + 1], j0 * 0.55, j0 * 0.45];
    let d = u, P = K;
    pts.push(K);
    for (let i = 0; i < 3; i++) {
      d = rot(d, a, flex[i] * D);
      P = add(P, mul(d, f.L[i]));
      pts.push(P);
    }
    return pts;
  }

  function thumb(q) {
    let u = norm(THUMB.u);
    let n = norm(sub(THUMB.n, mul(u, dot(THUMB.n, u))));
    const y = [0, 1, 0];
    u = rot(u, y, q[15] * D);
    n = rot(n, y, q[15] * D);
    u = rot(u, n, q[17] * D);
    const a = norm(cross(u, n));
    const pts = [THUMB.b];
    let d = u, P = THUMB.b;
    [q[16], q[18], q[19]].forEach((t, i) => {
      d = rot(d, a, t * D);
      P = add(P, mul(d, THUMB.L[i]));
      pts.push(P);
    });
    return pts;
  }

  function wrist(q) {
    const t1 = q[1] * D, t2 = q[0] * D;
    return (p) => rot(rot(p, [1, 0, 0], t1), [0, 0, 1], t2);
  }

  // Cube vertices and faces in hand frame
  const CV = [];
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) CV.push([x, y, z]);
  const CF = [
    { v: [1, 3, 7, 5], n: [0, 0, 1] }, { v: [0, 4, 6, 2], n: [0, 0, -1] },
    { v: [4, 5, 7, 6], n: [1, 0, 0] }, { v: [0, 2, 3, 1], n: [-1, 0, 0] },
    { v: [2, 6, 7, 3], n: [0, 1, 0] }, { v: [0, 1, 5, 4], n: [0, -1, 0] },
  ];
  function cube(angle) {
    const y = [0, 1, 0], x = [1, 0, 0], t = angle * D, tilt = -10 * D;
    const tf = (p) => rot(rot(p, y, t), x, tilt);
    return {
      v: CV.map((p) => add(CUBE.c, tf(mul(p, CUBE.h)))),
      n: CF.map((f) => tf(f.n)),
    };
  }

  // Full hand state in world frame
  function solve(q, cubeAngle) {
    const W = wrist(q);
    const chains = FINGERS.map((f) => finger(f, q)).concat([thumb(q)]).map((c) => c.map(W));
    const palmF = PALM.map(([x, y]) => W([x, y, 6]));
    const palmB = PALM.map(([x, y]) => W([x, y, -12]));
    const cb = cube(cubeAngle);
    const R = wrist(q);
    const o = R([0, 0, 0]);
    return {
      chains,
      palmF,
      palmB,
      cube: { v: cb.v.map(W), n: cb.n.map((n) => sub(R(n), o)) },
      tips: chains.map((c) => c[c.length - 1]),
    };
  }

  // Block-rotation motion: grasp, turn 90 degrees, release
  const T = { A: 0.75, B: 1.85, C: 2.7 };
  function motion(t, from) {
    const G = POSE.grasp, R = POSE.rest, q = new Array(20);
    for (let i = 0; i < 20; i++) {
      const off = STAGGER[i];
      if (t < T.A) q[i] = lerp(from[i], G[i], ease(clamp((t - off) / (T.A - 0.25))));
      else if (t < T.B) q[i] = G[i];
      else q[i] = lerp(G[i], R[i], ease(clamp((t - T.B - off * 0.5) / (T.C - T.B - 0.15))));
    }
    if (t >= T.A && t < T.B) {
      const w = Math.sin(Math.PI * (t - T.A) / (T.B - T.A));
      // Scripted regrasp: clear the leading corner, roll toward the ring
      // finger and move the thumb under the lower edge.
      q[3] -= 10*w; q[6] -= 5*w; q[7] -= 3*w;
      q[9] -= 2*w; q[10] -= 5*w; q[12] += 4*w;
      q[15] += 2*w; q[17] += 10*w; q[19] -= 2*w;
      q[0] += 7*w; q[1] -= 6*w;
    }
    const turn=clamp((t-T.A)/(T.B-T.A));
    return {q,c:90*turn*turn*(3-2*turn)};
  }

  const api = { solve, motion, POSE, JOINTS, RANGE, CUBE, T };
  if (typeof module !== 'undefined') { module.exports = api; return; }

  // ---------- Renderer ----------
  const canvas = document.getElementById('sim');
  if (!canvas) return;
  const hero = canvas.closest('.hero');
  const stage = hero.querySelector('.stage');
  const cover=hero.classList.contains('cover');
  const bars = Array.from(hero.querySelectorAll('.hud-bars i'));
  const btn = document.getElementById('turn');
  const ctx = canvas.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  const params=new URLSearchParams(location.search);
  const amberCube=params.has('amber');
  if(amberCube)hero.classList.add('amber-cube');
  const home = { yaw: -32*D, pitch: 16*D, dist: 720 };
  const cam = {...home}, goal = {...home};
  let lastT=0, ext=null;
  const PIVOT = [0, 70, 12];
  const AMBER = amberCube?'255,200,73':getComputedStyle(document.documentElement).getPropertyValue('--tone').trim();
  let W=0, H=0, dpr=1, ax=0, ay=0, s=1;
  let q=POSE.rest.slice(), cubeA=0, raf=0, drag=null, anim=null, progress=0, baseline=0;
  const trails = [[], [], [], [], []];
  const ripples = [];
  let prevQ = q.slice(), jointSpeed = 0;
  let teleop = false, paths = false;
  const presets={home, palm:{yaw:0,pitch:0}, top:{yaw:-15*D,pitch:65*D}};
  const traces=document.getElementById('traces');
  function view(key) {
    const p=presets[key]; if(!p)return;
    goal.yaw=p.yaw; goal.pitch=p.pitch; drag=null;
    window.labView(key); request();
  }
  function togglePaths(enabled=!paths){
    paths=enabled; traces.setAttribute('aria-pressed',String(paths));request();
  }
  // The curves are forward kinematics of the displayed turn. Reproject them
  // when the camera moves but never recompute the pose table during a drag.
  const samplePaths=Array.from({length:91},(_,i)=>{
    const m=motion(i*.03,POSE.rest);
    return solve(m.q,m.c).tips;
  });
  function showTargets(st){
    if(!paths)return;
    ctx.save();
    const widths=W<=640?1:1.4;
    if(!teleop){
      for(let finger=0;finger<5;finger++){
        const points=samplePaths.map(pts=>P(pts[finger]));
        ctx.strokeStyle='rgba('+AMBER+',.84)';ctx.lineWidth=widths;
        ctx.beginPath();points.forEach(([x,y],j)=>j?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();
        ctx.fillStyle='#ffdcbe';
        points.forEach(([x,y],i)=>{if(i%5===0){ctx.beginPath();ctx.arc(x,y,widths*1.65,0,Math.PI*2);ctx.fill()}});
      }
    }
    for(const chain of st.chains){
      ctx.lineWidth=widths;ctx.strokeStyle='#b5f4ffad';ctx.beginPath();
      chain.map(P).forEach(([x,y],j)=>j?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();
      chain.map(P).forEach(([x,y],i)=>{
        const tip=i===chain.length-1;
        ctx.fillStyle=tip?'#ffad6d':'#122538';ctx.strokeStyle=tip?'#fff0dc':'#acf0ff';
        ctx.beginPath();ctx.arc(x,y,widths*(tip?4:2.5),0,Math.PI*2);ctx.fill();ctx.stroke();
      });
    }
    ctx.restore();
  }
  const tele = { px: 0.5, py: 0.2 };
  const ro = { yaw: document.getElementById('ro-yaw'), pitch: document.getElementById('ro-pitch'), grasp: document.getElementById('ro-grasp'), last: '' };
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  function addRipple(rgb, x, z) { ripples.push({ t0: performance.now(), c: rgb, x: x || 0, z: z || 0 }); request(); }


  // Pre-rendered fingertip glow
  const glow = document.createElement('canvas');
  glow.width = glow.height = 64;
  (() => {
    const g = glow.getContext('2d');
    const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, 'rgba(255,161,116,0.95)');
    r.addColorStop(0.25, 'rgba(255,86,37,0.55)');
    r.addColorStop(1, 'rgba(255,86,37,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 64, 64);
  })();

  // The quadrant lives behind the hand. Use the solved angle, not a timer,
  // to keep the index stationary during approach and release.
  const dial=cover ? document.createElement('canvas') : null;
  const pen=dial?.getContext('2d');
  if(dial)stage.prepend(dial);
  function quadrant(st){
    if(!pen)return;
    const g=pen, cx=W*.534, cy=H*.57, r=H*.445;
    const start=-70*D, end=20*D, a=start+cubeA*D;
    const line=(radius,from,to,ink,width=1)=>{
      g.strokeStyle=ink;g.lineWidth=width;
      g.beginPath();g.arc(cx,cy,radius,from,to);g.stroke();
    };
    const mark=(t,rad,span,color,width=1)=>{
      const c=Math.cos(t),s=Math.sin(t);
      g.beginPath();g.moveTo(cx+rad*c,cy+rad*s);g.lineTo(cx+(rad+span)*c,cy+(rad+span)*s);
      g.strokeStyle=color;g.lineWidth=width;g.stroke();
    };
    g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
    const cool=g.createLinearGradient(cx-r,cy,cx+r,cy);
    cool.addColorStop(0,'#9bcaff00');cool.addColorStop(.57,'#9bcaff22');cool.addColorStop(1,'#9bcaff60');
    line(r,170*D,68*D,cool);
    line(.96*r,194*D,48*D,cool,.6);
    for(let i=0;i<=90;i+=2){
      const t=start+i*D;
      mark(t,r*1.035,r*(i%10===0?.072:.032),t<=a?'#ffd275':'#aecffa8a',i%10===0?1.3:.85);
    }
    const gold='#ffcf6d';
    line(r,start,a,gold,1.8);
    mark(a,.91*r,r*.23,gold,1.8);
    const x=cx+r*Math.cos(a),y=cy+r*Math.sin(a);
    const halo=g.createRadialGradient(x,y,0,x,y,r*.22);
    halo.addColorStop(0,'#ffe3a27a');halo.addColorStop(1,'#ff9b2000');
    g.fillStyle=halo;g.fillRect(x-r*.23,y-r*.23,r*.46,r*.46);
    g.fillStyle='#fff0b9';g.beginPath();g.arc(x,y,Math.max(2.4,H*.009),0,2*Math.PI);g.fill();
    // Reproject the finger pads' paths into the current camera. These appear
    // only as the joints curl away from their resting positions.
    const u=clamp(Math.min(progress/755,(2700-progress)/850));
    if(u>.02){
      g.lineCap='round';
      for(let i=0;i<st.tips.length;i++){
        const pts=samplePaths.slice(0,1+Math.floor(u*25)).map(row=>P(row[i]));
        pts.push(P(st.tips[i]));
        const [x,y]=pts[0],[ex,ey]=pts[pts.length-1];
        if(Math.hypot(x-ex,y-ey)<2)continue;
        const col=g.createLinearGradient(x,y,ex,ey);
        col.addColorStop(0,'#8cc9ff10');col.addColorStop(.6,'#9bd5ff81');col.addColorStop(1,'#abe9ffc0');
        g.strokeStyle=col;g.lineWidth=1.15;
        g.beginPath();pts.forEach(([px,py],j)=>j?g.lineTo(px,py):g.moveTo(px,py));g.stroke();
        g.fillStyle='#b3dcffc4';
        for(let j=4;j<pts.length-1;j+=6){
          g.beginPath();g.arc(pts[j][0],pts[j][1],1.6,0,Math.PI*2);g.fill();
        }
      }
    }
  }

  function layout() {
    const r=stage.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W=Math.max(1,r.width); H=Math.max(1,r.height);
    canvas.width=Math.round(W*dpr);
    canvas.height=Math.round(H*dpr);
    const mobile=!cover&&W<=640;
    const top=mobile?Math.min(83,H*.21):0,bottom=mobile?Math.min(76,H*.21):0;
    s = Math.min((H-top-bottom)/302,W/220);
    ax=W/2+6*s;
    ay=top+(H-top-bottom)*.455;
    if(cover) {
      s=Math.min(H/236,W/180);
      dial.width=canvas.width;dial.height=canvas.height;
      ax=W*.54+8*s;
      ay=H*.58;
    }
    if (ext) ext.resize(W, H, dpr);
  }

  function P(p) {
    const x = p[0] - PIVOT[0], y = p[1] - PIVOT[1], z = p[2] - PIVOT[2];
    const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
    const x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
    const y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
    const f = cam.dist / (cam.dist - z2);
    return [ax + x1 * s * f, ay - y2 * s * f, z2, f];
  }
  // Camera-space z of a direction
  function camZ(n) {
    const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
    const z1 = -n[0] * sy + n[2] * cy;
    return n[1] * sp + z1 * cp;
  }

  function poly(pts) {
    ctx.beginPath();
    pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    ctx.closePath();
  }
  const shade = (z) => clamp((z + 90) / 170, 0, 1);

  function drawGrid() {
    const c = P([0, -100, 0]);
    const g = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], 360 * s);
    g.addColorStop(0, 'rgba(190,190,190,0.42)');
    g.addColorStop(0.55, 'rgba(160,160,160,0.14)');
    g.addColorStop(1, 'rgba(214,214,214,0)');
    ctx.strokeStyle = g;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = -400; i <= 400; i += 40) {
      let a = P([i, -100, -400]), b = P([i, -100, 400]);
      ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]);
      a = P([-400, -100, i]); b = P([400, -100, i]);
      ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]);
    }
    ctx.stroke();
    // Floor ripples
    const now = performance.now();
    for (let i = ripples.length - 1; i >= 0; i--) {
      const r = ripples[i], age = (now - r.t0) / 1500;
      if (age >= 1) { ripples.splice(i, 1); continue; }
      const R = 24 + 380 * easeOut(age);
      ctx.strokeStyle = `rgba(${r.c},${(0.85 * (1 - age) * (1 - age)).toFixed(3)})`;
      ctx.lineWidth = 0.6 + 2.4 * (1 - age);
      ctx.beginPath();
      for (let k = 0; k <= 72; k++) {
        const a = (k / 72) * Math.PI * 2, p = P([r.x + Math.cos(a) * R, -100, r.z + Math.sin(a) * R]);
        if (k) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]);
      }
      ctx.stroke();
    }
    // Contact shadow under the forearm
    const sh = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], 70 * s);
    sh.addColorStop(0, 'rgba(4,12,20,0.55)');
    sh.addColorStop(1, 'rgba(4,12,20,0)');
    ctx.fillStyle = sh;
    ctx.beginPath();
    ctx.ellipse(c[0], c[1], 70 * s, 22 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawForearm(st) {
    // Canvas fallback shares the turntable and its yaw index with WebGL.
    const ring=(a,r,y=-99)=>P([r*Math.sin(a),y,r*Math.cos(a)]);
    const ink='rgb('+AMBER+')', [x,y]=P(st.wristPt);
    ctx.save();
    ctx.lineWidth=1;
    for(const [radius,color,border] of [[92,'#15243a','#71869f'],[71,'#24334b','#a0bacb'],[65,'#122030',ink],[45,'#070e18','#71869f']]){
      poly(Array.from({length:72},(_,k)=>ring(k*5*D,radius)));
      ctx.fillStyle=color;ctx.strokeStyle=border;ctx.fill();ctx.stroke();
    }
    for(let k=0;k<=72;k++){
      const index=k===72, a=(index?cubeA:k*5)*D;
      const [x0,y0]=ring(a,index?74:k%3?85:80), [x1,y1]=ring(a,90);
      ctx.strokeStyle=index?ink:'#b5c6dc';ctx.lineWidth=index?2.6:1;
      ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke();
    }
    ctx.lineCap='round';
    const metal=ctx.createLinearGradient(x-25*s,y,x+25*s,y);
    ['#15253b','#6b86a6','#1a293e','#060d19','#314869','#829bbb'].forEach((c,i)=>metal.addColorStop(i/5,c));
    for(const [start,end,width,c] of [[-89,-73,54,'#0c1425'],[-72,-14,42,metal],[-72,-70,46,'#becfe6'],[-25,-15,46,'#0c1425'],[-19,-18,46,ink],[-15,0,33,metal]]){
      const [ax,ay]=P([0,start,0]),[bx,by]=P([0,end,0]);
      ctx.lineCap=width===33?'round':'butt';ctx.strokeStyle=c;ctx.lineWidth=width*s;
      ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(bx,by);ctx.stroke();
    }
    ctx.restore();
  }

  function drawTrails(now) {
    let live = false;
    ctx.lineCap = 'round';
    for (const tr of trails) {
      while (tr.length && now - tr[0].t > 1400) tr.shift();
      if (tr.length < 2) continue;
      live = true;
      let prev = P(tr[0].p);
      for (let i = 1; i < tr.length; i++) {
        const cur = P(tr[i].p);
        const k = 1 - (now - tr[i].t) / 1400;
        ctx.strokeStyle = `rgba(${AMBER},${(0.75 * k * k).toFixed(3)})`;
        ctx.lineWidth = (0.6 + 1.6 * k) * Math.max(1, s * 0.55);
        ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(cur[0], cur[1]); ctx.stroke();
        prev = cur;
      }
    }
    return live;
  }

  // Next 0.54 s of fingertip motion, drawn like a policy's action chunk
  function drawChunk(now) {
    if (!anim || reduce.matches) return;
    const t = (now - anim.t0) / 1000;
    const paths = [[], [], [], [], []];
    for (let k = 0; k <= 6; k++) {
      const tk = t + k * 0.09;
      let qk, ck = cubeA;
      if (tk >= T.C) break;
      const m = motion(tk, anim.from);
      qk = m.q; ck = anim.c0 + m.c;
      api.solve(qk, ck).tips.forEach((p, i) => paths[i].push(P(p)));
    }
    const g = Math.max(1, s * 0.55);
    ctx.lineCap = 'round';
    paths.forEach((pts) => {
      if (pts.length < 2) return;
      ctx.setLineDash([2.5 * g, 4 * g]);
      ctx.strokeStyle = 'rgba(240,240,240,0.55)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      pts.forEach((pp, j) => (j ? ctx.lineTo(pp[0], pp[1]) : ctx.moveTo(pp[0], pp[1])));
      ctx.stroke();
      ctx.setLineDash([]);
      for (let j = 1; j < pts.length; j++) {
        const a = 0.95 * (1 - j / 8);
        ctx.strokeStyle = `rgba(240,240,240,${a.toFixed(3)})`;
        ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(pts[j][0], pts[j][1], (2.2 + j * 0.55) * g, 0, Math.PI * 2); ctx.stroke();
      }
    });
  }

  function render(now, moving) {
    const st = api.solve(q, cubeA);
    st.wristPt = [0, 0, 0];
    if(cover)quadrant(st);
    if (moving && !reduce.matches) {
      st.tips.forEach((p, i) => {
        const tr = trails[i], last = tr[tr.length - 1];
        if (!last || Math.hypot(p[0] - last.p[0], p[1] - last.p[1], p[2] - last.p[2]) > 0.6) tr.push({ p, t: now });
      });
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (ext) {
      for (let i = ripples.length - 1; i >= 0; i--) if (now - ripples[i].t0 > 1500) ripples.splice(i, 1);
      try {
        ext.render({ st, q, cubeA, cam, PIVOT, s, ax, ay, W, H, dpr, ripples, now });
      } catch (err) {
        console.warn('3D renderer failed, falling back to 2D', err);
        detach();
      }
      if (ext) {
        const live3 = drawTrails(now);
        if(!paths)drawChunk(now);
        showTargets(st);
        hudUpdate();
        return live3 || ripples.length > 0;
      }
    }
    drawGrid();
    drawForearm(st);
    const live = drawTrails(now);
    if(!paths)drawChunk(now);

    const items = [];
    const lw = 6.6 * s;
    const jr = 3.65 * s;

    // Palm slab
    const pb = st.palmB.map(P), pf = st.palmF.map(P);
    const avg = (a) => a.reduce((m, p) => m + p[2], 0) / a.length;
    items.push({ z: avg(pb), d: () => {
      poly(pb); ctx.fillStyle = 'rgba(11,25,44,0.96)'; ctx.fill();
      ctx.strokeStyle = 'rgba(235,235,235,0.30)'; ctx.lineWidth = 1; ctx.stroke();
    } });
    items.push({ z: avg(pf), d: () => {
      ctx.strokeStyle = 'rgba(235,235,235,0.28)'; ctx.lineWidth = 1;
      ctx.beginPath();
      pf.forEach((p, i) => { ctx.moveTo(p[0], p[1]); ctx.lineTo(pb[i][0], pb[i][1]); });
      ctx.stroke();
      poly(pf);
      const g = ctx.createLinearGradient(pf[0][0], pf[0][1], pf[3][0], pf[3][1]);
      g.addColorStop(0, 'rgba(214,214,214,0.10)'); g.addColorStop(1, 'rgba(152,194,233,0.45)');
      ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = 'rgba(230,230,230,0.75)'; ctx.lineWidth = 1.4; ctx.stroke();
    } });

    // Cube faces
    const cv = st.cube.v.map(P);
    [[1, 3, 7, 5], [0, 4, 6, 2], [4, 5, 7, 6], [0, 2, 3, 1], [2, 6, 7, 3], [0, 1, 5, 4]].forEach((idx, fi) => {
      const pts = idx.map((i) => cv[i]);
      const facing = camZ(st.cube.n[fi]) > 0;
      const marked = fi === 0;
      items.push({ z: avg(pts), d: () => {
        poly(pts);
        if(amberCube&&facing){
          const [a,b,c,d]=pts;
          const color=ctx.createLinearGradient(a[0],a[1],c[0],c[1]);
          color.addColorStop(0,'#ffe593');color.addColorStop(.16,'#f8a743');
          color.addColorStop(.66,fi%2?'#f4ac2f':'#984618');color.addColorStop(1,'#ffd455');
          ctx.fillStyle=color;ctx.fill();
          // Reflect a small inset facet in each face of the amber block.
          const ctr=[(a[0]+b[0]+c[0]+d[0])/4,(a[1]+b[1]+c[1]+d[1])/4];
          const v=pts.map(p=>[lerp(ctr[0],p[0],.4),lerp(ctr[1],p[1],.4)]);
          poly(v);ctx.fillStyle='#ffdc62a1';ctx.fill();
          poly([v[0],v[1],v[3]]);ctx.fillStyle='#fff2a6df';ctx.fill();
          poly(pts);ctx.strokeStyle='#ffe69b';ctx.lineWidth=1.2;ctx.stroke();
          return;
        }
        ctx.fillStyle = marked ? `rgba(${AMBER},${facing ? 0.5 : 0.16})` : `rgba(${AMBER},${facing ? 0.2 : 0.06})`;
        ctx.fill();
        ctx.strokeStyle = marked && facing ? 'rgba(255,161,116,0.95)' : facing ? 'rgba(220,236,248,0.85)' : 'rgba(220,236,248,0.22)';
        ctx.lineWidth = facing ? 1.5 : 1;
        ctx.stroke();
      } });
    });

    // Links, joints, fingertips
    st.chains.forEach((chain) => {
      const pp = chain.map(P);
      for (let i = 1; i < pp.length; i++) {
        const a = pp[i - 1], b = pp[i], z = (a[2] + b[2]) / 2, f = (a[3] + b[3]) / 2;
        items.push({ z, d: () => {
          ctx.lineCap = 'round';
          ctx.strokeStyle = 'rgba(9,24,38,0.95)';
          ctx.lineWidth = lw * f + 4;
          ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
          const k = shade(z);
          ctx.strokeStyle = `rgba(${Math.round(194 + 50 * k)},${Math.round(190 + 50 * k)},${Math.round(188 + 52 * k)},${(0.55 + 0.45 * k).toFixed(3)})`;
          ctx.lineWidth = lw * f;
          ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
        } });
      }
      pp.forEach((p, i) => {
        const tip = i === pp.length - 1;
        items.push({ z: p[2] + 0.5, d: () => {
          ctx.beginPath();
          ctx.arc(p[0], p[1], (tip ? jr * 1.05 : jr) * p[3], 0, Math.PI * 2);
          if (tip) {
            const gr = jr * (amberCube?2.4:4.2) * p[3];
            ctx.drawImage(glow, p[0] - gr, p[1] - gr, gr * 2, gr * 2);
            ctx.fillStyle = amberCube?'#ffcf69':'#ff5727'; ctx.fill();
          } else {
            ctx.fillStyle = '#252525'; ctx.fill();
            ctx.strokeStyle = '#dfdfdf'; ctx.lineWidth = 1.8; ctx.stroke();
          }
        } });
      });
    });

    // Wrist joint
    const wp = P(st.wristPt);
    items.push({ z: wp[2], d: () => {
      ctx.beginPath(); ctx.arc(wp[0], wp[1], jr * 1.5 * wp[3], 0, Math.PI * 2);
      ctx.fillStyle = '#252525'; ctx.fill();
      ctx.strokeStyle = '#dfdfdf'; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.beginPath(); ctx.arc(wp[0], wp[1], jr * 0.6 * wp[3], 0, Math.PI * 2);
      ctx.fillStyle = '#dfdfdf'; ctx.fill();
    } });

    items.sort((a, b) => a.z - b.z).forEach((it) => it.d());
    showTargets(st);

    hudUpdate();
    return live || ripples.length > 0;
  }

  function frame(now) {
    raf = 0;
    const dt=lastT ? Math.min(.08,(now-lastT)/1000) : .016;
    lastT=now;
    const k=reduce.matches?1:1-Math.exp(-dt*14);
    cam.yaw+=(goal.yaw-cam.yaw)*k;
    cam.pitch+=(goal.pitch-cam.pitch)*k;
    const settling=Math.abs(goal.yaw-cam.yaw)+Math.abs(goal.pitch-cam.pitch)>1e-4;
    let moving=false;
    if(anim){
      seek(clamp(now-anim.t0,0,2700));
      if(progress>=2700) { anim=null; if(!reduce.matches) addRipple(AMBER); }
      else moving=true;
    } else if(teleop) {
      const tgt=teleTarget();
      let err=0;
      for(let i=0;i<20;i++){ q[i]+=(tgt[i]-q[i])*k; err+=Math.abs(tgt[i]-q[i]); }
      moving=err>.05;
    }
    // Joint speed in degrees per second
    let sp = 0;
    for (let i = 0; i < 20; i++) sp += Math.abs(q[i] - prevQ[i]);
    prevQ = q.slice();
    jointSpeed = dt > 0 ? sp / dt : 0;
    const live = render(now,moving);
    if (live || anim || settling || moving) request();
    else lastT=0;
  }
  function request() { if (!raf) raf = requestAnimationFrame(frame); }

  function hudUpdate() {
    window.labUpdate(Math.round(progress),Boolean(anim),teleop,cubeA,jointSpeed,cubeA-baseline);
    // Joint target bars
    for (let i = 0; i < bars.length; i++) {
      const [lo, hi] = RANGE[i];
      bars[i].style.transform = `scaleY(${(0.06 + 0.94 * clamp((q[i] - lo) / (hi - lo))).toFixed(3)})`;
    }
    if (ro.yaw) {
      let g = 0;
      [3, 4, 6, 7, 9, 10, 13, 14].forEach((j) => { g += clamp((q[j] - POSE.open[j]) / (POSE.grasp[j] - POSE.open[j])); });
      const y = (cam.yaw / D).toFixed(1), pt = (cam.pitch / D).toFixed(1), gr = Math.round((g / 8) * 100);
      const key = y + pt + gr;
      if (key !== ro.last) {
        ro.last = key;
        ro.yaw.textContent = y + '°';
        ro.pitch.textContent = pt + '°';
        ro.grasp.textContent = gr + '%';
      }
    }
  }

  // External renderer hooks
  function attach(r) {
    ext = r;
    ext.resize(W, H, dpr);
    hero.classList.add('gl');
    request();
  }
  function detach() {
    ext = null;
    hero.classList.remove('gl');
    request();
  }

  function seek(ms){
    progress=ms;
    const m=motion(ms/1000,POSE.rest);
    q=m.q; cubeA=baseline+m.c;
  }
  function play(){
    if(teleop) setTeleop(false);
    if(anim) { anim=null; request(); return; }
    if(progress>=2700) { baseline=(baseline+90)%360; progress=0; }
    anim={ t0:performance.now()-progress, from:POSE.rest,c0:baseline };
    request();
  }
  function scrub(ms){
    if(teleop) return;
    anim=null; trails.forEach(t=>t.length=0);
    seek(clamp(ms,0,2700)); request();
  }
  function reset(){
    anim=null; teleop=false; drag=null;
    hero.classList.remove('teleop'); canvas.classList.remove('grabbing');
    Object.assign(goal,home);window.labView('home');togglePaths(false);ripples.length=0;
    baseline=0; scrub(0);
    window.siteSound.ping();
  }

  // Teleop: vertical = grasp, horizontal = which finger leads
  const FINGER_J = [[2, 3, 4], [5, 6, 7], [8, 9, 10], [11, 12, 13, 14], [15, 16, 17, 18, 19]];
  const FINGER_X = [0.38, 0.5, 0.62, 0.74, 0.22];
  function teleTarget() {
    const g = clamp((tele.py - 0.25) / 0.5);
    const tgt = POSE.rest.slice();
    FINGER_J.forEach((js, f) => {
      const bump = Math.exp(-Math.pow((tele.px - FINGER_X[f]) / 0.09, 2));
      const c = clamp(g + (1 - g) * 0.9 * bump);
      js.forEach((j) => { tgt[j] = lerp(POSE.open[j], POSE.grasp[j], c); });
    });
    tgt[0] = lerp(-12, 6, tele.px);
    tgt[1] = lerp(12, -18, tele.py);
    return tgt;
  }
  function setTeleop(on) {
    anim=null;
    teleop=!!on;
    if(progress===2700) baseline=(baseline+90)%360;
    seek(0);
    tele.px=.1; tele.py=.32;
    hero.classList.toggle('teleop',teleop);
    request();
    return teleop;
  }
  function fingerInput(e){
    if(!teleop)return;
    const r=stage.getBoundingClientRect();
    tele.px=clamp((e.clientX-r.left)/r.width);
    tele.py=clamp((e.clientY-r.top)/r.height);
    request();
  }
  canvas.addEventListener('pointermove',fingerInput);
  window.handSim={ turn:play, setTeleop, reset, scrub, get teleop(){return teleop;},
    attach,detach,view,paths:togglePaths,redraw:request,geom:{PALM,CUBE,PIVOT,FINGERS},hero,stage };

  // Embedded cover uses the same geometry with no pointer or key handlers.
  if(cover){
    // Drive both renderers from the same timeline. The embedding figure
    // interpolates input once and only while it is visible.
    const pose=(ms,x,y)=>{
      const yaw=(-32+26*x)*D, pitch=(16+10*y)*D;
      goal.yaw=cam.yaw=yaw;goal.pitch=cam.pitch=pitch;
      seek(clamp(ms,0,2700));
      if(window.parent!==window)window.parent.postMessage({kind:'rig-yaw',angle:Math.round(cubeA)},'*');
      request();
    };
    window.addEventListener('message',e=>{
      const d=e.data;
      if(e.source!==window.parent||d?.kind!=='rig-pose'||![d.ms,d.x,d.y].every(Number.isFinite))return;
      pose(d.ms,clamp(d.x,-1,1),clamp(d.y,-1,1));
    });
    new ResizeObserver(()=>{layout();request()}).observe(stage);
    layout(); request(); return;
  }

  if(params.has('at'))seek(clamp(Number(params.get('at'))||0,0,2700));

  // Drag to orbit, click to play
  canvas.addEventListener('pointerdown', (e) => {
    if(e.button!==0 || !e.isPrimary) return;
    canvas.setPointerCapture(e.pointerId);
    if(teleop){fingerInput(e);return;}
    drag = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: false, id: e.pointerId, vx: 0, vy: 0, t: performance.now() };
  });
  window.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 6) {
      drag.moved = true;window.labView(null);
      canvas.classList.add('grabbing');
    }
    if (!drag.moved) return;
    const now = performance.now(), dx = e.clientX - drag.x, dy = e.clientY - drag.y, dms = Math.max(1, now - drag.t);
    drag.vx = drag.vx * 0.6 + (dx / dms) * 0.4;
    drag.vy = drag.vy * 0.6 + (dy / dms) * 0.4;
    goal.yaw = clamp(goal.yaw + dx * 0.006, -80 * D, 80 * D);
    goal.pitch = clamp(goal.pitch + dy * 0.004, -8 * D, 72 * D);
    drag.x = e.clientX; drag.y = e.clientY; drag.t = now;

    request();
  });
  const end = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const clicked = !drag.moved && e.type === 'pointerup';
    if (!reduce.matches && drag.moved && performance.now() - drag.t < 80) {
      goal.yaw = clamp(goal.yaw + drag.vx * 40 * 0.006, -80 * D, 80 * D);
      goal.pitch = clamp(goal.pitch + drag.vy * 40 * 0.004, -8 * D, 72 * D);
    }
    drag = null;
    request();
    canvas.classList.remove('grabbing');
    if (clicked) clickAt(e.clientX, e.clientY);
  };
  window.addEventListener('pointerup', end);
  window.addEventListener('pointercancel', end);
  btn.addEventListener('click', play);

  document.addEventListener('keydown',e=>{
    if(e.target.type==='range') return;
    const step={ArrowLeft:[-8,0],ArrowRight:[8,0],ArrowUp:[0,5],ArrowDown:[0,-5]}[e.key];
    if(!step || e.metaKey || e.ctrlKey || e.altKey)return;
    e.preventDefault();
    if(teleop){
      tele.px=clamp(tele.px+step[0]*.015);
      tele.py=clamp(tele.py-step[1]*.016);
    }else {
      window.labView(null);
      goal.yaw=clamp(goal.yaw+step[0]*D,-80*D,80*D);
      goal.pitch=clamp(goal.pitch+step[1]*D,-8*D,72*D);
    }
    request();
  });

  // Screen point to floor point (y = -100)
  function floorAt(u, v) {
    const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
    const du = (u - ax) / s, dv = -(v - ay) / s, d = cam.dist;
    const den = sp - (cp * dv) / d;
    if (Math.abs(den) < 1e-4) return null;
    const t = (-100 - PIVOT[1] - cp * dv) / den;
    if (t >= d) return null;
    const x1 = (du * (d - t)) / d, y2 = (dv * (d - t)) / d;
    const z1 = -y2 * sp + t * cp;
    const x = x1 * cy - z1 * sy, z = x1 * sy + z1 * cy;
    return [x + PIVOT[0], z + PIVOT[2]];
  }
  // Projected bounds of the hand and block
  function handBox() {
    const st = api.solve(q, cubeA);
    const pts = [].concat(...st.chains, st.palmF, st.cube.v, [[0, 0, 0], [0, -100, 0]]).map(P);
    let l = 1e9, r = -1e9, t = 1e9, b = -1e9;
    pts.forEach((p) => { l = Math.min(l, p[0]); r = Math.max(r, p[0]); t = Math.min(t, p[1]); b = Math.max(b, p[1]); });
    return { l: l - 24, r: r + 24, t: t - 24, b: b + 24 };
  }
  function clickAt(cx, cy) {
    const rect = hero.getBoundingClientRect(), u = cx - rect.left, v = cy - rect.top;
    const bx = handBox();
    if (u >= bx.l && u <= bx.r && v >= bx.t && v <= bx.b) { play(); return; }
    const f = floorAt(u, v);
    if (!f || Math.hypot(f[0], f[1]) > 1400) return;

    if (!reduce.matches) addRipple('240,240,240',f[0],f[1]);
    if (window.siteSound) window.siteSound.ping();
  }

  if (window.ResizeObserver) new ResizeObserver(()=>{layout();request()}).observe(stage);
  else window.addEventListener('resize',()=>{layout();request()});
  layout(); request();
})();
