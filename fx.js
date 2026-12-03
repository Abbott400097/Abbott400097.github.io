// Page effects: mini sims, counters, heading decode, cursor trail, spotlight, card tilt, flow field
(function () {
  'use strict';

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const r1 = (n) => Math.round(n * 10) / 10;

  // ---------- Mini sims ----------

  // Multi-view camera rig around a block
  function rigSVG() {
    const C = [120, 116], e1 = [16, 8], e2 = [-16, 8];
    const P = (i, j) => [C[0] + i * e1[0] + j * e2[0], C[1] + i * e1[1] + j * e2[1]];
    let floor = '';
    for (let k = -5; k <= 5; k++) {
      const a = P(k, -5), b = P(k, 5), c = P(-5, k), d = P(5, k);
      floor += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/><line x1="${c[0]}" y1="${c[1]}" x2="${d[0]}" y2="${d[1]}"/>`;
    }
    const cams = [
      { x: 34, y: 34, a: 36.7, f: [[152, 80], [88, 116]] },
      { x: 206, y: 30, a: 141.7, f: [[88, 80], [152, 116]] },
      { x: 212, y: 152, a: -150, f: [[152, 80], [120, 134]] },
    ];
    let fr = '', cm = '';
    cams.forEach((c, i) => {
      const t = (c.a * Math.PI) / 180;
      const L = [r1(c.x + 13 * Math.cos(t)), r1(c.y + 13 * Math.sin(t))];
      fr += `<polygon class="fr" points="${L} ${c.f[0]} ${c.f[1]}" fill="url(#rigFr)" style="animation-delay:${i * 0.8}s"/>`;
      fr += `<line class="ray" x1="${L[0]}" y1="${L[1]}" x2="120" y2="98" style="animation-delay:${i * 0.3}s"/>`;
      cm += `<g class="cam" transform="translate(${c.x} ${c.y}) rotate(${c.a})"><rect x="-11" y="-7" width="18" height="14" rx="3"/><path d="M7 -4 L13 -7 L13 7 L7 4Z"/><circle cx="-2" cy="0" r="2.6"/><circle class="rec" cx="-7.5" cy="-3.5" r="1.4" style="animation-delay:${i * 0.4}s"/></g>`;
    });
    return `<svg viewBox="0 0 240 180" preserveAspectRatio="xMidYMid slice">
<defs>
  <linearGradient id="rigFr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8FD0FA" stop-opacity=".7"/><stop offset="1" stop-color="#4B9CD3" stop-opacity=".05"/></linearGradient>
  <radialGradient id="rigFade"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>
  <mask id="rigMask"><rect width="240" height="180" fill="url(#rigFade)"/></mask>
  <clipPath id="rigClip"><polygon points="120,62 152,80 152,116 120,134 88,116 88,80"/></clipPath>
  <linearGradient id="rigTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3E7FB0"/><stop offset="1" stop-color="#2B5F8A"/></linearGradient>
</defs>
<g class="rig-floor" mask="url(#rigMask)">${floor}</g>
${fr}
<polygon points="120,62 152,80 120,98 88,80" fill="url(#rigTop)" stroke="#8FC3EA" stroke-width="1"/>
<polygon points="88,80 120,98 120,134 88,116" fill="#1A3F60" stroke="#8FC3EA" stroke-width="1"/>
<polygon points="120,98 152,80 152,116 120,134" fill="#E8A23A" fill-opacity=".55" stroke="#FFD08A" stroke-width="1"/>
<g clip-path="url(#rigClip)"><rect class="scan" x="84" y="60" width="72" height="2.5" fill="#FFE2B0"/></g>
${cm}
</svg>`;
  }

  // Autograd graph with forward and backward pulses
  function graphSVG() {
    const D = 4.8;
    const N = {
      x1: [28, 28, 'x₁', 'v'], w1: [28, 66, 'w₁', 'v'], x2: [28, 114, 'x₂', 'v'], w2: [28, 152, 'w₂', 'v'],
      m1: [92, 47, '×', 'o'], m2: [92, 133, '×', 'o'], a: [152, 90, '+', 'o'], t: [204, 90, 'tanh', 't'], L: [242, 90, 'L', 'l'],
    };
    const E = [['x1', 'm1', 0], ['w1', 'm1', 0], ['x2', 'm2', 0], ['w2', 'm2', 0], ['m1', 'a', 1], ['m2', 'a', 1], ['a', 't', 2], ['t', 'L', 3]];
    const fw = (k) => [0.04 + 0.11 * k, 0.13 + 0.11 * k];
    const bw = (k) => [0.46 + 0.1 * (3 - k), 0.55 + 0.1 * (3 - k)];
    const f = (n) => n.toFixed(3);
    const rad = { v: 12, o: 13, t: 17, l: 11 };
    let edges = '', pulses = '', halos = '';
    const flashes = {};
    const add = (n, kind, t) => {
      const list = (flashes[n] = flashes[n] || []);
      if (!list.some((x) => x[0] === kind && Math.abs(x[1] - t) < 0.001)) list.push([kind, t]);
    };
    E.forEach(([s, t, k]) => {
      const [x1, y1] = N[s], [x2, y2] = N[t];
      const path = `M${x1} ${y1}L${x2} ${y2}`;
      edges += `<path class="edge" d="${path}"/>`;
      const [a0, a1] = fw(k), [b0, b1] = bw(k);
      pulses += `<circle class="pf" r="3.2" opacity="0"><animateMotion dur="${D}s" repeatCount="indefinite" path="${path}" keyPoints="0;0;1;1" keyTimes="0;${f(a0)};${f(a1)};1" calcMode="linear"/><animate attributeName="opacity" dur="${D}s" repeatCount="indefinite" values="0;1;0" keyTimes="0;${f(a0)};${f(a1)}" calcMode="discrete"/></circle>`;
      pulses += `<circle class="pb" r="3.2" opacity="0"><animateMotion dur="${D}s" repeatCount="indefinite" path="${path}" keyPoints="1;1;0;0" keyTimes="0;${f(b0)};${f(b1)};1" calcMode="linear"/><animate attributeName="opacity" dur="${D}s" repeatCount="indefinite" values="0;1;0" keyTimes="0;${f(b0)};${f(b1)}" calcMode="discrete"/></circle>`;
      add(t, 'f', a1);
      add(s, 'b', b1);
    });
    let nodes = '';
    Object.entries(N).forEach(([id, [x, y, label, type]]) => {
      const r = rad[type];
      (flashes[id] || []).forEach(([kind, t]) => {
        halos += `<circle class="halo ${kind}" cx="${x}" cy="${y}" r="${r + 5}"><animate attributeName="opacity" dur="${D}s" repeatCount="indefinite" values="0;0;1;0;0" keyTimes="0;${f(t)};${f(t + 0.005)};${f(t + 0.09)};1"/></circle>`;
      });
      nodes += type === 'v'
        ? `<rect class="nd" x="${x - 13}" y="${y - 9}" width="26" height="18" rx="4"/>`
        : `<circle class="nd${type === 'l' ? ' loss' : ''}" cx="${x}" cy="${y}" r="${r}"/>`;
      nodes += `<text class="nt" x="${x}" y="${y}"${type === 't' ? ' style="font-size:9px"' : ''}>${label}</text>`;
    });
    return `<svg viewBox="0 0 260 180" preserveAspectRatio="xMidYMid meet">${edges}${halos}${nodes}${pulses}</svg>`;
  }

  // Campus map with event heat, ripples, and a radar sweep
  function mapSVG() {
    let seed = 11;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const heat = ['#4CC38A', '#E8A23A', '#F07B3F', '#E5484D'];
    let streets = '', blds = '', rips = '';
    for (let i = -3; i <= 13; i++) {
      streets += `<line x1="${i * 24}" y1="-80" x2="${i * 24}" y2="260"/><line x1="-80" y1="${i * 24 - 30}" x2="320" y2="${i * 24 - 30}"/>`;
    }
    for (let gx = -2; gx < 12; gx++) {
      for (let gy = -2; gy < 10; gy++) {
        const n = 1 + Math.floor(rnd() * 3);
        for (let b = 0; b < n; b++) {
          if (rnd() < 0.3) continue;
          const w = r1(5 + rnd() * 8), h = r1(5 + rnd() * 8);
          const x = r1(gx * 24 + 3 + rnd() * (18 - w)), y = r1(gy * 24 - 27 + rnd() * (18 - h));
          const lvl = rnd() < 0.07 ? Math.floor(rnd() * 4) : -1;
          if (lvl < 0) {
            blds += `<rect class="bld" x="${x}" y="${y}" width="${w}" height="${h}" rx="1"/>`;
          } else {
            const d = (rnd() * 2.6).toFixed(2);
            blds += `<rect class="hotb" x="${x}" y="${y}" width="${w}" height="${h}" rx="1" fill="${heat[lvl]}" style="animation-delay:${d}s"/>`;
            if (lvl >= 1) rips += `<circle class="rip" cx="${r1(x + w / 2)}" cy="${r1(y + h / 2)}" r="6" stroke="${heat[lvl]}" style="animation-delay:${d}s"/>`;
          }
        }
      }
    }
    const cx = 120, cy = 90, R = 170, wedge = (a0, a1) => {
      const p = (a) => [r1(cx + R * Math.cos((a * Math.PI) / 180)), r1(cy + R * Math.sin((a * Math.PI) / 180))];
      const [x0, y0] = p(a0), [x1, y1] = p(a1);
      return `M${cx} ${cy}L${x0} ${y0}A${R} ${R} 0 0 0 ${x1} ${y1}Z`;
    };
    const sweep = `<g class="sweep"><path d="${wedge(0, -12)}" opacity=".26"/><path d="${wedge(-12, -24)}" opacity=".14"/><path d="${wedge(-24, -38)}" opacity=".06"/><line x1="${cx}" y1="${cy}" x2="${cx + R}" y2="${cy}"/><animateTransform attributeName="transform" type="rotate" from="0 ${cx} ${cy}" to="360 ${cx} ${cy}" dur="6s" repeatCount="indefinite"/></g>`;
    return `<svg viewBox="0 0 240 180" preserveAspectRatio="xMidYMid slice"><g transform="rotate(-14 120 90)"><g class="streets">${streets}</g>${blds}${rips}</g>${sweep}<circle cx="${cx}" cy="${cy}" r="3" fill="#8FD0FA"/></svg>`;
  }

  const builders = { rig: rigSVG, graph: graphSVG, map: mapSVG };
  $$('.viz[data-viz]').forEach((el) => { el.innerHTML = builders[el.dataset.viz](); });

  // Synchronized gripper commands with different object outcomes.
  function initActionMemory(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const width = 248, height = 186;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const phase = (t, start, end) => easeInOut(Math.max(0, Math.min(1, (t - start) / (end - start))));
    ctx.scale(canvas.width / width, canvas.height / height);

    function path(points) {
      ctx.beginPath();
      ctx.moveTo(...points[0]);
      points.slice(1).forEach((point) => ctx.lineTo(...point));
    }

    function stroke(points, color, weight = 1) {
      path(points);
      ctx.strokeStyle = color;
      ctx.lineWidth = weight;
      ctx.stroke();
    }

    function drawFloor(center) {
      const point = (i, j) => [center + (i - j) * 8, 123 + (i + j) * 4];
      for (let k = -3; k <= 3; k++) {
        stroke([point(k, -3), point(k, 3)], '#2A506D', 0.7);
        stroke([point(-3, k), point(3, k)], '#2A506D', 0.7);
      }
    }

    function drawBlock(x, y) {
      const top = [x, y - 7], left = [x - 11, y - 1];
      const right = [x + 11, y - 1], middle = [x, y + 5], bottom = [x, y + 17];
      const faces = [
        { points: [left, middle, bottom, [x - 11, y + 11]], color: '#8D592F' },
        { points: [middle, right, [x + 11, y + 11], bottom], color: '#B77738' },
        { points: [top, right, middle, left], color: '#E5A650' },
      ];
      for (const { points, color } of faces) {
        path(points);
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();
        ctx.strokeStyle = '#FFD08A';
        ctx.lineWidth = 0.9;
        ctx.stroke();
      }
    }

    function drawGripper(x, y, close) {
      const jaw = 17 - 5 * close;
      stroke([[x, y - 17], [x, y - 5]], '#729FBF', 2);
      for (const side of [-1, 1]) {
        stroke([[x + side * 8, y + 3], [x + side * jaw, y + 11],
          [x + side * jaw, y + 22], [x + side * (jaw - 2), y + 24]], '#91C7ED', 2.2);
      }
      ctx.beginPath();
      ctx.roundRect(x - 14, y - 6, 28, 13, 3);
      ctx.fillStyle = '#1A4161';
      ctx.fill();
      ctx.strokeStyle = '#A8D6F5';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, 1.8, 0, Math.PI * 2);
      ctx.fillStyle = '#A8D6F5';
      ctx.fill();
    }

    function draw(t) {
      ctx.clearRect(0, 0, width, height);
      ctx.lineJoin = ctx.lineCap = 'round';
      const approach = phase(t, 0.08, 0.39);
      const close = phase(t, 0.40, 0.54);
      const lift = phase(t, 0.55, 0.86);
      const offsetX = -14 + 14 * approach + 9 * lift;
      const gripY = 59 + 26 * approach - 30 * lift;

      ctx.textAlign = 'center';
      ctx.font = '600 10px system-ui, sans-serif';
      ctx.fillStyle = '#A8C9E2';
      ctx.fillText('Same control commands', 124, 23);
      stroke([[17, 34], [231, 34]], '#355775', 0.8);
      stroke([[124, 44], [124, 143]], '#345470', 0.8);

      for (const [center, pickedUp] of [[62, true], [179, false]]) {
        drawFloor(center);
        ctx.setLineDash([2, 4]);
        stroke([[center - 14, 59], [center, 85], [center + 9, 55]], '#5984A9', 0.8);
        ctx.setLineDash([]);
        drawBlock(pickedUp ? center + 9 * lift : center + 28, pickedUp ? 108 - 30 * lift : 108);
        drawGripper(center + offsetX, gripY, close);
        ctx.font = '600 10px system-ui, sans-serif';
        ctx.fillStyle = pickedUp ? '#FFD08A' : '#B5CCE0';
        ctx.fillText(pickedUp ? 'Object lifted' : 'Object stays put', center, 163);
      }
    }

    let frame = 0;
    const showOutcome = () => {
      cancelAnimationFrame(frame);
      draw(1);
    };
    draw(1);
    motion.addEventListener('change', showOutcome);
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || motion.matches) {
        showOutcome();
        return;
      }
      const start = performance.now();
      draw(0);
      function animate(now) {
        const progress = Math.min(1, (now - start) / 3400);
        draw(progress);
        if (progress < 1) frame = requestAnimationFrame(animate);
      }
      frame = requestAnimationFrame(animate);
    }, { threshold: 0.35 });
    observer.observe(canvas);
  }

  const actionMemory = $('#action-memory-viz');
  if (actionMemory) initActionMemory(actionMemory);

  // ---------- Run loops only while visible ----------
  const smil = (root, on) => $$('svg', root).forEach((s) => {
    if (!s.pauseAnimations) return;
    if (on && !reduce) s.unpauseAnimations(); else s.pauseAnimations();
  });
  $$('.viz svg').forEach((s) => s.pauseAnimations && s.pauseAnimations());
  const liveIO = new IntersectionObserver((es) => es.forEach((e) => {
    e.target.classList.toggle('live', e.isIntersecting);
    smil(e.target, e.isIntersecting);
  }), { rootMargin: '60px' });
  $$('.hero, .sec, .marquee, .foot').forEach((el) => liveIO.observe(el));

  // ---------- One-shot triggers: counters, decode, gauge ----------
  const GL = '01<>/\\{}[]#%&*+=ABCDEFGHKLMNPRSTVXZ';
  function decode(el) {
    const text = el.dataset.text || (el.dataset.text = el.textContent);
    const t0 = performance.now(), dur = 600 + text.length * 45;
    el.setAttribute('aria-label', text);
    el.classList.add('scrambling');
    (function step(now) {
      const p = Math.min(1, (now - t0) / dur);
      const r = Math.floor(easeOut(p) * text.length);
      let s = text.slice(0, r);
      for (let i = r; i < text.length; i++) s += GL[(Math.random() * GL.length) | 0];
      el.textContent = s;
      if (p < 1) requestAnimationFrame(step);
      else {
        el.textContent = text;
        el.removeAttribute('aria-label');
        el.classList.remove('scrambling');
      }
    })(t0);
  }
  function countUp(el) {
    const raw = el.dataset.count, to = parseFloat(raw), dec = (raw.split('.')[1] || '').length;
    const t0 = performance.now(), dur = 1500;
    (function step(now) {
      const p = Math.min(1, (now - t0) / dur);
      el.textContent = (to * easeOut(p)).toFixed(dec);
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }
  if (!reduce) {
    $$('[data-count]').forEach((el) => {
      const dec = (el.dataset.count.split('.')[1] || '').length;
      el.textContent = (0).toFixed(dec);
    });
    const onceIO = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      onceIO.unobserve(el);
      if (el.hasAttribute('data-count')) countUp(el);
      else if (el.hasAttribute('data-decode')) decode(el);
      else if (el.classList.contains('gauge')) el.classList.add('in');
    }), { threshold: 0.6 });
    $$('[data-count], [data-decode], .gauge').forEach((el) => onceIO.observe(el));
  }

  if (reduce) return;

  // ---------- Shared frame ticker ----------
  const tasks = new Set();
  let tickRaf = 0, lastTick = 0;
  function wake(fn) {
    tasks.add(fn);
    if (!tickRaf) { lastTick = performance.now(); tickRaf = requestAnimationFrame(tick); }
  }
  function tick(now) {
    const dt = Math.min(0.05, (now - lastTick) / 1000);
    lastTick = now;
    tickRaf = 0;
    tasks.forEach((fn) => { if (!fn(dt, now)) tasks.delete(fn); });
    if (tasks.size) tickRaf = requestAnimationFrame(tick);
  }
  const damp = (cur, to, rate, dt) => cur + (to - cur) * (1 - Math.exp(-rate * dt));

  if (fine) {
    // ---------- Card tilt and glow on springs ----------
    $$('.card, .feature').forEach((card) => {
      const tilt = card.classList.contains('card');
      const s = { rx: 0, ry: 0, gx: 50, gy: 50, trx: 0, try: 0, tgx: 50, tgy: 50 };
      const step = (dt) => {
        s.rx = damp(s.rx, s.trx, 10, dt);
        s.ry = damp(s.ry, s.try, 10, dt);
        s.gx = damp(s.gx, s.tgx, 14, dt);
        s.gy = damp(s.gy, s.tgy, 14, dt);
        const moving = Math.abs(s.rx - s.trx) + Math.abs(s.ry - s.try) + Math.abs(s.gx - s.tgx) + Math.abs(s.gy - s.tgy) > 0.01;
        if (tilt) {
          card.style.transform = moving || s.trx || s.try
            ? `perspective(1100px) rotateX(${s.rx.toFixed(3)}deg) rotateY(${s.ry.toFixed(3)}deg)`
            : '';
        }
        card.style.setProperty('--gx', s.gx.toFixed(2) + '%');
        card.style.setProperty('--gy', s.gy.toFixed(2) + '%');
        return moving;
      };
      card.addEventListener('pointerenter', () => card.classList.add('hot'));
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        s.tgx = px * 100; s.tgy = py * 100;
        if (tilt) { s.trx = (0.5 - py) * 5; s.try = (px - 0.5) * 7; }
        wake(step);
      });
      card.addEventListener('pointerleave', () => {
        card.classList.remove('hot');
        s.trx = 0; s.try = 0;
        wake(step);
      });
    });

    // ---------- Magnetic buttons, a few pixels ----------
    $$('.btn, #turn').forEach((el) => {
      const s = { x: 0, y: 0, tx: 0, ty: 0 };
      const step = (dt) => {
        s.x = damp(s.x, s.tx, 12, dt);
        s.y = damp(s.y, s.ty, 12, dt);
        el.style.translate = `${s.x.toFixed(2)}px ${s.y.toFixed(2)}px`;
        return Math.abs(s.x - s.tx) + Math.abs(s.y - s.ty) > 0.02;
      };
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        s.tx = Math.max(-4, Math.min(4, (e.clientX - (r.left + r.width / 2)) * 0.15));
        s.ty = Math.max(-3, Math.min(3, (e.clientY - (r.top + r.height / 2)) * 0.2));
        wake(step);
      });
      el.addEventListener('pointerleave', () => { s.tx = 0; s.ty = 0; wake(step); });
    });

    // ---------- Joint-ring cursor and dot-grid spotlight ----------
    const ring = document.createElement('div');
    ring.className = 'cursor';
    ring.setAttribute('aria-hidden', 'true');
    ring.innerHTML = '<i></i>';
    document.body.appendChild(ring);
    const spot = $('.spot');
    const m = { x: -100, y: -100, cx: -100, cy: -100, sx: -100, sy: -100, seen: false };
    const follow = (dt) => {
      m.cx = damp(m.cx, m.x, 22, dt);
      m.cy = damp(m.cy, m.y, 22, dt);
      m.sx = damp(m.sx, m.x, 9, dt);
      m.sy = damp(m.sy, m.y, 9, dt);
      ring.style.transform = `translate3d(${m.cx.toFixed(2)}px, ${m.cy.toFixed(2)}px, 0)`;
      if (spot) {
        spot.style.transform = `translate3d(${m.sx.toFixed(1)}px, ${m.sy.toFixed(1)}px, 0)`;
        spot.style.backgroundPosition = `${(-(m.sx - 280) % 22).toFixed(1)}px ${(-(m.sy - 280) % 22).toFixed(1)}px`;
      }
      return Math.abs(m.cx - m.x) + Math.abs(m.cy - m.y) + Math.abs(m.sx - m.x) + Math.abs(m.sy - m.y) > 0.1;
    };
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      m.x = e.clientX; m.y = e.clientY;
      if (!m.seen) { m.seen = true; m.cx = m.sx = m.x; m.cy = m.sy = m.y; }
      ring.classList.add('on');
      if (spot) spot.classList.add('on');
      wake(follow);
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => {
      ring.classList.remove('on');
      if (spot) spot.classList.remove('on');
    });
    document.addEventListener('pointerover', (e) => {
      const t = e.target.closest && e.target.closest('a, button, .chips li, .timeline li');
      ring.classList.toggle('hover', !!t);
      ring.classList.toggle('grab', !t && e.target.id === 'sim');
    });
    addEventListener('pointerdown', () => ring.classList.add('down'));
    addEventListener('pointerup', () => ring.classList.remove('down'));

    // ---------- Smoothed fingertip-style cursor trail ----------
    const tc = $('#trail');
    if (tc) {
      const ctx = tc.getContext('2d');
      const pts = [], sparks = [], LIFE = 460;
      let dpr = 1, W = 0, H = 0, last = null;
      const size = () => {
        dpr = Math.min(devicePixelRatio || 1, 2);
        W = innerWidth; H = innerHeight;
        tc.width = Math.round(W * dpr); tc.height = Math.round(H * dpr);
      };
      size();
      addEventListener('resize', size);
      addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        const now = performance.now();
        const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
        (evs.length ? evs : [e]).forEach((c) => pts.push({ x: c.clientX, y: c.clientY, t: now }));
        if (pts.length > 160) pts.splice(0, pts.length - 160);
        if (last) {
          const dx = e.clientX - last.x, dy = e.clientY - last.y;
          if (Math.hypot(dx, dy) > 18 && sparks.length < 90) {
            for (let k = 0; k < 2; k++) {
              sparks.push({ x: e.clientX, y: e.clientY, vx: (Math.random() - 0.5) * 140 - dx * 1.6, vy: (Math.random() - 0.5) * 140 - dy * 1.6, t: now, amber: Math.random() < 0.6 });
            }
          }
        }
        last = { x: e.clientX, y: e.clientY };
        wake(draw);
      }, { passive: true });
      const mid = (a, b) => [(a.x + b.x) / 2, (a.y + b.y) / 2];
      const draw = (dt, now) => {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, W, H);
        while (pts.length && now - pts[0].t > LIFE) pts.shift();
        ctx.lineCap = 'round';
        for (let i = 1; i < pts.length - 1; i++) {
          const a = mid(pts[i - 1], pts[i]), b = mid(pts[i], pts[i + 1]);
          const k = Math.max(0, 1 - (now - pts[i].t) / LIFE) * (0.35 + 0.65 * i / pts.length);
          ctx.strokeStyle = `rgba(232,162,58,${(0.9 * k).toFixed(3)})`;
          ctx.lineWidth = 0.5 + 4.5 * k;
          ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(pts[i].x, pts[i].y, b[0], b[1]); ctx.stroke();
        }
        for (let i = sparks.length - 1; i >= 0; i--) {
          const s = sparks[i], age = (now - s.t) / 700;
          if (age >= 1) { sparks.splice(i, 1); continue; }
          s.x += s.vx * dt; s.y += s.vy * dt;
          s.vx *= Math.exp(-3 * dt);
          s.vy = s.vy * Math.exp(-3 * dt) + 220 * dt;
          ctx.fillStyle = s.amber ? `rgba(232,162,58,${(1 - age).toFixed(3)})` : `rgba(75,156,211,${(1 - age).toFixed(3)})`;
          const r = 1.6 * (1 - age) + 0.6;
          ctx.fillRect(s.x - r, s.y - r, r * 2, r * 2);
        }
        if (pts.length > 1 || sparks.length) return true;
        ctx.clearRect(0, 0, W, H);
        return false;
      };
    }
  }

  // ---------- Flow-matching particle field in the featured panel ----------
  const flow = $('.flow');
  if (flow) {
    const ctx = flow.getContext('2d');
    const K = 7, N = 460, P = [];
    for (let i = 0; i < N; i++) {
      P.push({ c: i % K, u: Math.random(), nx: Math.random(), ny: Math.random(), sp: 0.03 + Math.random() * 0.05, j: Math.random() - 0.5 });
    }
    const curve = (c, u) => 0.13 + 0.105 * c + 0.05 * Math.sin(6.283 * (u * (0.9 + 0.2 * c) + c * 0.37)) + 0.025 * Math.sin(6.283 * (u * 2.6 + c * 1.3));
    let W = 0, H = 0, dpr = 1, run = false, raf = 0, prev = 0;
    const t0 = performance.now();
    const size = () => {
      const r = flow.getBoundingClientRect();
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      flow.width = Math.round(W * dpr); flow.height = Math.round(H * dpr);
    };
    function frame(now) {
      raf = 0;
      const dt = Math.min(50, now - prev) / 1000;
      prev = now;
      const p = ((now - t0) / 9000) % 1;
      const s = p < 0.3 ? easeInOut(p / 0.3) : p < 0.62 ? 1 : p < 0.9 ? 1 - easeInOut((p - 0.62) / 0.28) : 0;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const rad = 1 + 0.5 * s;
      ctx.globalAlpha = 0.16 + 0.3 * s;
      for (let pass = 0; pass < 2; pass++) {
        ctx.fillStyle = pass ? '#FFC46B' : '#7FC2F0';
        for (const q of P) {
          if (pass === 0) {
            q.nx = Math.min(1, Math.max(0, q.nx + (Math.random() - 0.5) * 0.004));
            q.ny = Math.min(1, Math.max(0, q.ny + (Math.random() - 0.5) * 0.004));
            q.u += q.sp * dt * (0.25 + s);
            if (q.u > 1) q.u -= 1;
          }
          if ((q.c === 3) !== (pass === 1)) continue;
          const x = (q.nx + (q.u - q.nx) * s) * W;
          const y = (q.ny + (curve(q.c, q.u) + q.j * 0.012 - q.ny) * s) * H;
          ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
        }
      }
      ctx.globalAlpha = 1;
      if (run) raf = requestAnimationFrame(frame);
    }
    new ResizeObserver(size).observe(flow);
    size();
    new IntersectionObserver((es) => {
      run = es[0].isIntersecting;
      if (run && !raf) { prev = performance.now(); raf = requestAnimationFrame(frame); }
    }).observe(flow);
  }
})();
