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
    rest: [0, -4, -4, 14, 30, -1, 16, 34, 3, 18, 36, 8, 6, 20, 40, -15, 5, 0, 5, 25],
    grasp: [0, -6, -2, 58, 120, 0, 60, 125, 2, 62, 128, 25, 3, 64, 130, 15, 12, 0, 35, 50],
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
  const CUBE = { c: [0, 78, 34], h: 17 };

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
      q[3] -= 10 * w; q[6] -= 6 * w; q[18] += 8 * w; q[0] += 7 * w; q[1] -= 6 * w;
    }
    return { q, c: 90 * ease(clamp((t - T.A) / (T.B - T.A))) };
  }

  const api = { solve, motion, POSE, JOINTS, RANGE, CUBE, T };
  if (typeof module !== 'undefined') { module.exports = api; return; }

  // ---------- Renderer ----------
  const canvas = document.getElementById('sim');
  if (!canvas) return;
  const hero = canvas.closest('.hero');
  const stage = hero.querySelector('.stage');
  const bars = Array.from(hero.querySelectorAll('.hud-bars i'));
  const btn = document.getElementById('turn');
  const ctx = canvas.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  const cam = { yaw: -36 * D, pitch: 17 * D, dist: 720 };
  const goal = { yaw: cam.yaw, pitch: cam.pitch, hx: 0, hy: 0 };
  let lastT = 0;
  let ext = null, intro = null, idleSkip = false;
  const INTRO_MS = 2600;
  const PIVOT = [0, 70, 12];
  const AMBER = '232,162,58';
  let W = 0, H = 0, dpr = 1, ax = 0, ay = 0, s = 1;
  let q = (reduce.matches ? POSE.rest : POSE.open).slice();
  let cubeA = 0, anim = null, raf = 0, drag = null, autoTimer = 0;
  let lastInteract = -1e9, visible = true;
  const trails = [[], [], [], [], []];
  const ripples = [];
  let prevQ = q.slice(), jointSpeed = 0, contactNow = false;
  let teleop = false;
  const tele = { px: 0.5, py: 0.2 };
  const ro = { yaw: document.getElementById('ro-yaw'), pitch: document.getElementById('ro-pitch'), grasp: document.getElementById('ro-grasp'), last: '' };
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  function addRipple(rgb, x, z) { ripples.push({ t0: performance.now(), c: rgb, x: x || 0, z: z || 0 }); request(); }
  const look = { x: 0, y: 0, cx: 0, cy: 0 };

  // Pre-rendered fingertip glow
  const glow = document.createElement('canvas');
  glow.width = glow.height = 64;
  (() => {
    const g = glow.getContext('2d');
    const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, 'rgba(255,214,150,0.95)');
    r.addColorStop(0.25, 'rgba(232,162,58,0.55)');
    r.addColorStop(1, 'rgba(232,162,58,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 64, 64);
  })();

  function layout() {
    const r = hero.getBoundingClientRect(), sr = stage.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    // Single column: keep the hand above the HUD
    const hud = stage.querySelector('.hud');
    const stacked = getComputedStyle(hero).gridTemplateColumns.split(' ').length < 2;
    const avail = stacked && hud ? Math.max(260, sr.height - hud.getBoundingClientRect().height - 16) : sr.height;
    s = Math.min(avail / 330, sr.width / 265);
    ax = sr.left - r.left + sr.width / 2;
    ay = sr.top - r.top + avail * (stacked ? 0.48 : 0.40);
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
    g.addColorStop(0, 'rgba(110,180,230,0.42)');
    g.addColorStop(0.55, 'rgba(90,160,215,0.14)');
    g.addColorStop(1, 'rgba(75,156,211,0)');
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
    const a = P([0, -100, 0]), b = P(st.wristPt);
    const g = ctx.createLinearGradient(a[0], a[1], b[0], b[1]);
    g.addColorStop(0, 'rgba(120,175,220,0)');
    g.addColorStop(1, 'rgba(120,175,220,0.16)');
    ctx.lineCap = 'round';
    ctx.strokeStyle = g;
    ctx.lineWidth = 44 * s * b[3];
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    ctx.strokeStyle = 'rgba(170,210,240,0.45)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 5]);
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    ctx.setLineDash([]);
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
      if (anim.type === 'wave') {
        if (tk >= 2.6) break;
        qk = waveAt(tk, anim.from);
      } else {
        if (tk >= T.C) break;
        const m = motion(tk, anim.from);
        qk = m.q; ck = anim.c0 + m.c;
      }
      api.solve(qk, ck).tips.forEach((p, i) => paths[i].push(P(p)));
    }
    const g = Math.max(1, s * 0.55);
    ctx.lineCap = 'round';
    paths.forEach((pts) => {
      if (pts.length < 2) return;
      ctx.setLineDash([2.5 * g, 4 * g]);
      ctx.strokeStyle = 'rgba(191,233,255,0.55)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      pts.forEach((pp, j) => (j ? ctx.lineTo(pp[0], pp[1]) : ctx.moveTo(pp[0], pp[1])));
      ctx.stroke();
      ctx.setLineDash([]);
      for (let j = 1; j < pts.length; j++) {
        const a = 0.95 * (1 - j / 8);
        ctx.strokeStyle = `rgba(191,233,255,${a.toFixed(3)})`;
        ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(pts[j][0], pts[j][1], (2.2 + j * 0.55) * g, 0, Math.PI * 2); ctx.stroke();
      }
    });
  }

  function render(now, moving) {
    const st = api.solve(q, cubeA);
    st.wristPt = [0, 0, 0];
    if (moving) {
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
        ext.render({ st, q, cubeA, cam, PIVOT, s, ax, ay, W, H, dpr, ripples, now, idle: !(anim || drag || teleop || intro), contact: contactNow });
      } catch (err) {
        console.warn('3D renderer failed, falling back to 2D', err);
        detach();
      }
      if (ext && !ext.blend2D) {
        const live3 = drawTrails(now);
        drawChunk(now);
        hudUpdate();
        return live3 || ripples.length > 0;
      }
    }
    drawGrid();
    drawForearm(st);
    const live = drawTrails(now);
    drawChunk(now);

    const items = [];
    const lw = 3.8 * s;
    const jr = 2.5 * s;

    // Palm slab
    const pb = st.palmB.map(P), pf = st.palmF.map(P);
    const avg = (a) => a.reduce((m, p) => m + p[2], 0) / a.length;
    items.push({ z: avg(pb), d: () => {
      poly(pb); ctx.fillStyle = 'rgba(17,44,70,0.96)'; ctx.fill();
      ctx.strokeStyle = 'rgba(120,175,215,0.30)'; ctx.lineWidth = 1; ctx.stroke();
    } });
    items.push({ z: avg(pf), d: () => {
      ctx.strokeStyle = 'rgba(120,175,215,0.28)'; ctx.lineWidth = 1;
      ctx.beginPath();
      pf.forEach((p, i) => { ctx.moveTo(p[0], p[1]); ctx.lineTo(pb[i][0], pb[i][1]); });
      ctx.stroke();
      poly(pf);
      const g = ctx.createLinearGradient(pf[0][0], pf[0][1], pf[3][0], pf[3][1]);
      g.addColorStop(0, 'rgba(75,156,211,0.10)'); g.addColorStop(1, 'rgba(75,156,211,0.24)');
      ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = 'rgba(160,210,240,0.75)'; ctx.lineWidth = 1.4; ctx.stroke();
    } });

    // Cube faces
    const cv = st.cube.v.map(P);
    [[1, 3, 7, 5], [0, 4, 6, 2], [4, 5, 7, 6], [0, 2, 3, 1], [2, 6, 7, 3], [0, 1, 5, 4]].forEach((idx, fi) => {
      const pts = idx.map((i) => cv[i]);
      const facing = camZ(st.cube.n[fi]) > 0;
      const marked = fi === 0;
      items.push({ z: avg(pts), d: () => {
        poly(pts);
        ctx.fillStyle = marked ? `rgba(245,181,74,${facing ? 0.5 : 0.16})` : `rgba(95,176,230,${facing ? 0.2 : 0.06})`;
        ctx.fill();
        ctx.strokeStyle = marked && facing ? 'rgba(255,214,150,0.95)' : facing ? 'rgba(220,236,248,0.85)' : 'rgba(220,236,248,0.22)';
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
          ctx.strokeStyle = `rgba(${Math.round(150 + 75 * k)},${Math.round(190 + 50 * k)},${Math.round(218 + 32 * k)},${(0.55 + 0.45 * k).toFixed(3)})`;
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
            const gr = jr * 4.2 * p[3];
            ctx.drawImage(glow, p[0] - gr, p[1] - gr, gr * 2, gr * 2);
            ctx.fillStyle = '#FFC46B'; ctx.fill();
          } else {
            ctx.fillStyle = '#0B1D2D'; ctx.fill();
            ctx.strokeStyle = '#5FB0E6'; ctx.lineWidth = 1.8; ctx.stroke();
          }
        } });
      });
    });

    // Wrist joint
    const wp = P(st.wristPt);
    items.push({ z: wp[2], d: () => {
      ctx.beginPath(); ctx.arc(wp[0], wp[1], jr * 1.5 * wp[3], 0, Math.PI * 2);
      ctx.fillStyle = '#0B1D2D'; ctx.fill();
      ctx.strokeStyle = '#5FB0E6'; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.beginPath(); ctx.arc(wp[0], wp[1], jr * 0.6 * wp[3], 0, Math.PI * 2);
      ctx.fillStyle = '#5FB0E6'; ctx.fill();
    } });

    items.sort((a, b) => a.z - b.z).forEach((it) => it.d());

    hudUpdate();
    return live || ripples.length > 0;
  }

  function frame(now) {
    raf = 0;
    const dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 0;
    lastT = now;
    const k = 1 - Math.exp(-dt * 9);
    // Slow idle sway in the 3D view
    const idleOn = !!ext && visible && !reduce.matches && !drag && !teleop;
    const sway = idleOn ? now / 1000 : 0;
    const ty = goal.yaw + goal.hx + (idleOn ? Math.sin(sway * 0.23) * 3.2 * D : 0);
    const tp = goal.pitch + goal.hy + (idleOn ? Math.sin(sway * 0.17 + 1.3) * 1.4 * D : 0);
    let settling;
    if (intro) {
      const u = ease(clamp((now - intro.t0) / INTRO_MS));
      cam.dist = lerp(intro.d0, 720, u);
      cam.yaw = lerp(intro.y0, ty, u);
      cam.pitch = lerp(intro.p0, tp, u);
      if (u >= 1) intro = null;
      settling = true;
    } else {
      cam.yaw += (ty - cam.yaw) * k;
      cam.pitch += (tp - cam.pitch) * k;
      settling = Math.abs(ty - cam.yaw) + Math.abs(tp - cam.pitch) > 2e-4;
    }
    let moving = false, teleMoving = false;
    contactNow = false;
    if (anim) {
      const t = (now - anim.t0) / 1000;
      if (anim.type === 'wave') {
        if (t >= 2.6) { q = POSE.rest.slice(); anim = null; scheduleAuto(3600); }
        else { q = waveAt(t, anim.from); moving = true; }
      } else if (t >= T.C) {
        q = POSE.rest.slice();
        cubeA = anim.c0 + 90;
        anim = null;
        addRipple('232,162,58');
        scheduleAuto(3600);
      } else {
        const m = motion(t, anim.from);
        q = m.q;
        cubeA = anim.c0 + m.c;
        moving = true;
        if (!anim.contact && t >= T.A) { anim.contact = true; contactNow = true; }
      }
    } else if (teleop) {
      const tgt = teleTarget(), kk = 1 - Math.exp(-dt * 14);
      let err = 0;
      for (let i = 0; i < 20; i++) { q[i] += (tgt[i] - q[i]) * kk; err += Math.abs(tgt[i] - q[i]); }
      teleMoving = err > 0.05;
      moving = teleMoving;
    }
    // Joint speed in degrees per second
    let sp = 0;
    for (let i = 0; i < 20; i++) sp += Math.abs(q[i] - prevQ[i]);
    prevQ = q.slice();
    jointSpeed = dt > 0 ? sp / dt : 0;
    // Wrist leans toward the cursor while idle
    let looking = false;
    if (!anim && !teleop && !intro) {
      const kl = 1 - Math.exp(-dt * 5);
      look.cx += (look.x - look.cx) * kl;
      look.cy += (look.y - look.cy) * kl;
      looking = Math.abs(look.x - look.cx) + Math.abs(look.y - look.cy) > 0.002;
      q[0] = POSE.rest[0] + look.cx * 10;
      q[1] = POSE.rest[1] - look.cy * 9;
      if (looking) moving = true;
    }
    const busy = anim || drag || settling || teleMoving || looking;
    // Idle frames run at half rate
    idleSkip = !busy && idleOn ? !idleSkip : false;
    const live = idleSkip ? false : render(now, moving);
    if (busy || live || idleOn) request();
    else lastT = 0;
  }
  function request() { if (!raf) raf = requestAnimationFrame(frame); }

  function hudUpdate() {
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

  // Cinematic camera swoop on arrival
  function introPose() {
    cam.dist = 1700; cam.yaw = -125 * D; cam.pitch = 52 * D;
  }
  function startIntro() {
    introPose();
    intro = { t0: performance.now(), d0: cam.dist, y0: cam.yaw, p0: cam.pitch };
    request();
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

  function play(user) {
    if (user) lastInteract = performance.now();
    if (anim) return;
    if (reduce.matches) {
      cubeA += 90;
      q = POSE.rest.slice();
      request();
      return;
    }
    anim = { type: 'turn', t0: performance.now(), from: q.slice(), c0: cubeA };
    addRipple('95,176,230');
    request();
  }

  // Wave hello: open hand, swing the wrist
  function waveAt(t, from) {
    const O = POSE.open, R = POSE.rest, out = new Array(20);
    const a = ease(clamp(t / 0.45)), b = ease(clamp((t - 2.15) / 0.45));
    for (let i = 0; i < 20; i++) out[i] = lerp(lerp(from[i], O[i], a), R[i], b);
    const env = Math.sin(Math.PI * clamp(t / 2.6));
    out[0] += 24 * Math.sin(t * Math.PI * 2 * 1.4) * env;
    out[1] -= 12 * env;
    [3, 6, 9, 13].forEach((j, k) => { out[j] += 9 * Math.sin(t * 9 + k * 0.9) * env; });
    return out;
  }
  function wave() {
    lastInteract = performance.now();
    if (anim) return;
    if (reduce.matches) return;
    anim = { type: 'wave', t0: performance.now(), from: q.slice() };
    addRipple('143,208,250');
    request();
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
    teleop = !!on;
    hero.classList.toggle('teleop', teleop);
    if (teleop) { clearTimeout(autoTimer); goal.hx = 0; goal.hy = 0; }
    else scheduleAuto(2000);
    request();
    return teleop;
  }
  hero.addEventListener('pointermove', (e) => {
    if (!teleop || drag || e.pointerType === 'touch') return;
    const r = stage.getBoundingClientRect();
    tele.px = clamp((e.clientX - r.left) / r.width);
    tele.py = clamp((e.clientY - r.top) / r.height);
    request();
  });
  window.handSim = {
    get speed() { return jointSpeed; },
    turn: () => play(true), wave, setTeleop, get teleop() { return teleop; },
    attach, detach, redraw: () => request(), geom: { PALM, CUBE, PIVOT, FINGERS }, hero, stage,
  };

  function scheduleAuto(ms) {
    clearTimeout(autoTimer);
    if (reduce.matches) return;
    autoTimer = setTimeout(() => {
      const idle = performance.now() - lastInteract > 10000;
      if (visible && !document.hidden && idle && !drag && !teleop) play(false);
      else scheduleAuto(2000);
    }, ms);
  }

  // Drag to orbit, click to play
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    drag = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: false, id: e.pointerId, vx: 0, vy: 0, t: performance.now() };
  });
  window.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 6) {
      drag.moved = true;
      canvas.classList.add('grabbing');
    }
    if (!drag.moved) return;
    const now = performance.now(), dx = e.clientX - drag.x, dy = e.clientY - drag.y, dms = Math.max(1, now - drag.t);
    drag.vx = drag.vx * 0.6 + (dx / dms) * 0.4;
    drag.vy = drag.vy * 0.6 + (dy / dms) * 0.4;
    goal.yaw = clamp(goal.yaw + dx * 0.006, -80 * D, 80 * D);
    goal.pitch = clamp(goal.pitch + dy * 0.004, -8 * D, 50 * D);
    drag.x = e.clientX; drag.y = e.clientY; drag.t = now;
    lastInteract = performance.now();
    request();
  });
  const end = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const clicked = !drag.moved && e.type === 'pointerup';
    if (drag.moved && performance.now() - drag.t < 80) {
      goal.yaw = clamp(goal.yaw + drag.vx * 140 * 0.006, -80 * D, 80 * D);
      goal.pitch = clamp(goal.pitch + drag.vy * 140 * 0.004, -8 * D, 50 * D);
    }
    drag = null;
    request();
    canvas.classList.remove('grabbing');
    if (clicked) clickAt(e.clientX, e.clientY);
  };
  window.addEventListener('pointerup', end);
  window.addEventListener('pointercancel', end);
  if (btn) btn.addEventListener('click', () => play(true));

  // Arrow keys orbit while the HUD has focus
  const hudEl = stage.querySelector('.hud');
  if (hudEl) hudEl.addEventListener('keydown', (e) => {
    const step = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, 5], ArrowDown: [0, -5] }[e.key];
    if (!step) return;
    e.preventDefault();
    lastInteract = performance.now();
    goal.yaw = clamp(goal.yaw + step[0] * D, -80 * D, 80 * D);
    goal.pitch = clamp(goal.pitch + step[1] * D, -8 * D, 50 * D);
    request();
  });

  // Tilt the phone to orbit
  if (matchMedia('(pointer: coarse)').matches && !reduce.matches && 'DeviceOrientationEvent' in window) {
    let gyro = false;
    const onTilt = (e) => {
      if (e.beta == null || teleop || drag) return;
      goal.hx = clamp((e.gamma || 0) / 30, -1, 1) * 12 * D;
      goal.hy = clamp(((e.beta || 45) - 45) / 30, -1, 1) * 6 * D;
      if (visible) request();
    };
    const enable = () => { if (!gyro) { gyro = true; window.addEventListener('deviceorientation', onTilt); } };
    if (typeof DeviceOrientationEvent.requestPermission === 'function') {
      hero.addEventListener('touchend', () => {
        DeviceOrientationEvent.requestPermission().then((r) => { if (r === 'granted') enable(); }).catch(() => {});
      }, { once: true });
    } else {
      enable();
    }
  }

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
    if (u >= bx.l && u <= bx.r && v >= bx.t && v <= bx.b) { play(true); return; }
    const f = floorAt(u, v);
    if (!f || Math.hypot(f[0], f[1]) > 1400) { play(true); return; }
    lastInteract = performance.now();
    addRipple('143,208,250', f[0], f[1]);
    if (window.siteSound) window.siteSound.ping();
  }

  // Subtle camera parallax under the mouse
  if (matchMedia('(pointer: fine)').matches && !reduce.matches) {
    hero.addEventListener('pointermove', (e) => {
      if (drag || teleop || e.pointerType !== 'mouse') return;
      const r = hero.getBoundingClientRect();
      goal.hx = ((e.clientX - r.left) / r.width - 0.5) * 14 * D;
      goal.hy = ((e.clientY - r.top) / r.height - 0.5) * 7 * D;
      look.x = ((e.clientX - r.left) / r.width - 0.62) * 2;
      look.y = ((e.clientY - r.top) / r.height - 0.45) * 2;
      request();
    });
    hero.addEventListener('pointerleave', () => { goal.hx = 0; goal.hy = 0; look.x = 0; look.y = 0; request(); });
  }

  new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible) request(); }).observe(hero);
  new ResizeObserver(() => { layout(); request(); }).observe(hero);
  if (document.fonts) document.fonts.ready.then(() => { layout(); request(); });

  // Static pose for previews: #pose=rest|grasp|open
  const still = /pose=(\w+)/.exec(location.hash);
  if (still && POSE[still[1]]) q = POSE[still[1]].slice();

  layout();
  request();
  if (!reduce.matches && !still) {
    introPose();
    const begin = () => { startIntro(); setTimeout(() => play(false), INTRO_MS - 300); };
    // Wait briefly for the 3D view so the swoop plays in it
    const whenGL = () => {
      if (hero.classList.contains('gl') || !document.getElementById('sim3d')) { begin(); return; }
      let done = false;
      const go = () => { if (!done) { done = true; begin(); } };
      document.addEventListener('hand3d', go, { once: true });
      setTimeout(go, 2200);
    };
    if (document.documentElement.classList.contains('booting')) {
      document.addEventListener('bootdone', () => setTimeout(whenGL, 150), { once: true });
    } else {
      setTimeout(whenGL, 250);
    }
  }
})();
