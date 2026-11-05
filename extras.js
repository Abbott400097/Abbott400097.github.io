// Extras: boot screen, command menu, theme switch, typer, odometers, skill graph, confetti, glitch, easter egg
(function () {
  'use strict';

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const root = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage blocked */ } },
  };
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

  // ---------- Toast ----------
  const toastEl = document.createElement('div');
  toastEl.className = 'toast';
  toastEl.setAttribute('role', 'status');
  document.body.appendChild(toastEl);
  let toastT = 0;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('show'), 2200);
  }

  // ---------- Boot screen ----------
  const bootEl = $('#boot');
  function boot(force) {
    if (!bootEl) return;
    if (!force && !root.classList.contains('booting')) { bootEl.hidden = true; return; }
    root.classList.add('booting');
    bootEl.hidden = false;
    bootEl.classList.remove('done');
    const log = $('.boot-log', bootEl), bar = $('.boot-bar i', bootEl);
    const lines = [
      ['> boot hand-sim', ''],
      ['  shadow hand: 24 joints, 20 actuated', 'ok'],
      ['  block: spawned, marked face +z', 'ok'],
      ['  cameras: 3 views calibrated', 'ok'],
      [document.createElement('canvas').getContext('webgl2') ? '  renderer: webgl 2, bloom, mirror floor' : '  renderer: canvas 2d, 60 fps target', 'ok'],
      ['> ready', ''],
    ];
    log.textContent = '';
    bar.style.transform = 'scaleX(0)';
    let i = 0, timer = 0, finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      bar.style.transform = 'scaleX(1)';
      bootEl.classList.add('done');
      try { sessionStorage.setItem('booted', '1'); } catch (e) { /* storage blocked */ }
      setTimeout(() => { root.classList.remove('booting'); document.dispatchEvent(new Event('bootdone')); }, 220);
      setTimeout(() => { bootEl.hidden = true; }, 1000);
      removeEventListener('keydown', finish);
    };
    const typeInto = (span, txt, cb) => {
      let k = 0;
      (function t() {
        k += 3;
        span.textContent = txt.slice(0, k);
        if (k < txt.length) timer = setTimeout(t, 14); else cb();
      })();
    };
    const next = () => {
      if (i >= lines.length) { timer = setTimeout(finish, 280); return; }
      const [txt, st] = lines[i];
      const row = document.createElement('div');
      row.className = 'bl';
      row.appendChild(document.createElement('span'));
      if (st) {
        const em = document.createElement('em');
        em.textContent = ' ' + '.'.repeat(Math.max(3, 42 - txt.length)) + ' ' + st;
        row.appendChild(em);
      }
      log.appendChild(row);
      typeInto(row.firstChild, txt, () => {
        row.classList.add('fin');
        i++;
        bar.style.transform = `scaleX(${i / lines.length})`;
        timer = setTimeout(next, 60);
      });
    };
    next();
    bootEl.onclick = finish;
    addEventListener('keydown', finish);
  }
  if (bootEl) {
    if (root.classList.contains('booting') && !reduce) boot(false);
    else { root.classList.remove('booting'); bootEl.hidden = true; }
  }

  // ---------- Theme switch with circular reveal ----------
  const themeBtn = $('.theme-btn');
  const sun = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  const moon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';
  const currentTheme = () => root.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  function syncThemeBtn() {
    if (!themeBtn) return;
    const dark = currentTheme() === 'dark';
    themeBtn.innerHTML = dark ? sun : moon;
    themeBtn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
  }
  function toggleTheme(x, y) {
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    const apply = () => { root.dataset.theme = next; store.set('theme', next); syncThemeBtn(); };
    if (!document.startViewTransition || reduce) { apply(); return; }
    const cx = x == null ? innerWidth / 2 : x, cy = y == null ? innerHeight / 2 : y;
    const r = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy));
    document.startViewTransition(apply).ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${cx}px ${cy}px)`, `circle(${r}px at ${cx}px ${cy}px)`] },
        { duration: 800, easing: 'cubic-bezier(.65,0,.35,1)', pseudoElement: '::view-transition-new(root)' }
      );
    });
  }
  if (themeBtn) {
    syncThemeBtn();
    themeBtn.addEventListener('click', (e) => toggleTheme(e.clientX, e.clientY));
  }

  // ---------- Command menu ----------
  const go = (sel) => { const el = $(sel); if (el) el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); };
  const hand = (fn) => { go('#top'); setTimeout(() => window.handSim && window.handSim[fn] && window.handSim[fn](), reduce ? 0 : 450); };
  function copyEmail() {
    const done = () => toast('Email copied: bingxi@unc.edu');
    if (navigator.clipboard) navigator.clipboard.writeText('bingxi@unc.edu').then(done, () => toast('Copy failed. The address is bingxi@unc.edu'));
    else toast('The address is bingxi@unc.edu');
  }
  function toggleTeleop() {
    if (!window.handSim) return;
    const on = window.handSim.setTeleop(!window.handSim.teleop);
    syncTeleopBtn(on);
    toast(on ? 'Teleop on: move up and down to grasp, sideways to lead with a finger' : 'Teleop off');
  }
  const CMDS = [
    { g: 'Go to', t: 'Research', run: () => go('#research') },
    { g: 'Go to', t: 'Projects', run: () => go('#projects') },
    { g: 'Go to', t: 'π0 Shadow Hand project', run: () => go('.feature') },
    { g: 'Go to', t: 'Education', run: () => go('#education') },
    { g: 'Go to', t: 'Skills', run: () => go('#skills') },
    { g: 'Go to', t: 'Honors', run: () => go('#honors') },
    { g: 'Contact', t: 'Copy email address', run: copyEmail },
    { g: 'Contact', t: 'Write an email', run: () => { location.href = 'mailto:bingxi@unc.edu'; } },
    { g: 'Open', t: 'CV (PDF)', run: () => window.open('Bingxi_Li_CV.pdf', '_blank') },
    { g: 'Open', t: 'GitHub profile', run: () => window.open('https://github.com/Abbott400097', '_blank') },
    { g: 'Open', t: 'π0 project code', run: () => window.open('https://github.com/Abbott400097/openpi-dexterous-public', '_blank') },
    { g: 'Hand', t: 'Turn the block', run: () => hand('turn') },
    { g: 'Hand', t: 'Wave hello', run: () => hand('wave') },
    { g: 'Hand', t: 'Toggle teleop mode', run: () => { go('#top'); toggleTeleop(); } },
    { g: 'Display', t: 'Switch light or dark theme', run: () => toggleTheme() },
    { g: 'Display', t: 'Toggle blueprint mode', run: () => { const on = root.classList.toggle('blueprint'); toast(on ? 'Blueprint mode on' : 'Blueprint mode off'); } },
    { g: 'Display', t: 'Replay boot sequence', run: () => { scrollTo(0, 0); boot(true); } },
  ];
  const kbar = document.createElement('div');
  kbar.className = 'kbar';
  kbar.hidden = true;
  kbar.innerHTML = `<div class="kbar-panel" role="dialog" aria-modal="true" aria-label="Command menu">
    <div class="kbar-top"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m16 16 4.5 4.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
    <input class="kbar-input" type="text" placeholder="Jump to a section or run a command" aria-label="Command" autocomplete="off" spellcheck="false"></div>
    <ul class="kbar-list" role="listbox"></ul>
    <div class="kbar-foot"><span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>Enter</kbd> run</span><span><kbd>Esc</kbd> close</span></div>
  </div>`;
  document.body.appendChild(kbar);
  window.siteCmds = CMDS;
  window.siteToast = toast;
  const kin = $('.kbar-input', kbar), klist = $('.kbar-list', kbar);
  let kItems = [], kSel = 0, kPrevFocus = null;
  const score = (q, t) => {
    if (!q) return 1;
    const a = t.toLowerCase(), b = q.toLowerCase();
    if (a.includes(b)) return 3 - a.indexOf(b) / 100;
    let i = 0;
    for (const ch of a) if (ch === b[i]) i++;
    return i === b.length ? 1 : 0;
  };
  function renderK() {
    const q = kin.value.trim();
    kItems = CMDS.map((c) => ({ c, s: score(q, c.t + ' ' + c.g) })).filter((x) => x.s > 0).sort((x, y) => y.s - x.s).map((x) => x.c);
    kSel = Math.min(kSel, Math.max(0, kItems.length - 1));
    klist.innerHTML = kItems.length
      ? kItems.map((c, i) => `<li role="option" id="kopt-${i}" aria-selected="${i === kSel}" data-i="${i}"><span>${c.t}</span><small>${c.g}</small></li>`).join('')
      : '<li class="empty">No match. Try "projects", "email", or "theme".</li>';
    kin.setAttribute('aria-activedescendant', kItems.length ? `kopt-${kSel}` : '');
    const cur = $(`[data-i="${kSel}"]`, klist);
    if (cur) cur.scrollIntoView({ block: 'nearest' });
  }
  function openK() {
    if (!kbar.hidden) return;
    kPrevFocus = document.activeElement;
    kbar.hidden = false;
    requestAnimationFrame(() => kbar.classList.add('open'));
    kin.value = '';
    kSel = 0;
    renderK();
    kin.focus();
  }
  function closeK() {
    if (kbar.hidden) return;
    kbar.classList.remove('open');
    setTimeout(() => { kbar.hidden = true; }, reduce ? 0 : 220);
    if (kPrevFocus && kPrevFocus.focus) kPrevFocus.focus();
  }
  function runK(i) {
    const c = kItems[i];
    if (!c) return;
    closeK();
    setTimeout(c.run, 60);
  }
  kin.addEventListener('input', () => { kSel = 0; renderK(); });
  kin.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); kSel = (kSel + 1) % Math.max(1, kItems.length); renderK(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); kSel = (kSel - 1 + kItems.length) % Math.max(1, kItems.length); renderK(); }
    else if (e.key === 'Enter') { e.preventDefault(); runK(kSel); }
    else if (e.key === 'Escape') { e.preventDefault(); closeK(); }
    else if (e.key === 'Tab') e.preventDefault();
  });
  klist.addEventListener('pointermove', (e) => {
    const li = e.target.closest('[data-i]');
    if (li && +li.dataset.i !== kSel) { kSel = +li.dataset.i; renderK(); }
  });
  klist.addEventListener('click', (e) => { const li = e.target.closest('[data-i]'); if (li) runK(+li.dataset.i); });
  kbar.addEventListener('pointerdown', (e) => { if (e.target === kbar) closeK(); });
  const kBtn = $('.kbar-btn');
  if (kBtn) {
    const kbd = $('kbd', kBtn);
    if (kbd) kbd.textContent = isMac ? '⌘K' : 'Ctrl K';
    kBtn.addEventListener('click', openK);
  }

  // ---------- Global keys and Konami ----------
  const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let kon = 0;
  addEventListener('keydown', (e) => {
    const typing = /INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || '') || (e.target && e.target.isContentEditable);
    if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); if (kbar.hidden) openK(); else closeK(); return; }
    if (typing || root.classList.contains('booting')) return;
    if (e.key === '/') { e.preventDefault(); openK(); return; }
    const want = KONAMI[kon];
    if (e.key === want || e.key.toLowerCase() === want) {
      kon++;
      if (kon === KONAMI.length) { kon = 0; toast('Hello from the hand'); hand('wave'); burstAt(innerWidth / 2, innerHeight / 3, 'gold', 60); }
    } else kon = e.key === KONAMI[0] ? 1 : 0;
  });

  // ---------- Local time in Chapel Hill ----------
  const clk = $('#ro-clock');
  if (clk) {
    const fmt = new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/New_York' });
    const upd = () => { clk.textContent = fmt.format(new Date()); };
    upd();
    setInterval(upd, 20000);
  }

  // ---------- Teleop button ----------
  const teleBtn = $('#teleop');
  function syncTeleopBtn(on) {
    if (!teleBtn) return;
    teleBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    teleBtn.textContent = on ? 'Teleop on' : 'Teleop';
  }
  if (teleBtn) teleBtn.addEventListener('click', toggleTeleop);

  // ---------- Typer ----------
  const tw = $('.tw');
  if (tw) {
    const words = tw.dataset.words.split('|');
    tw.textContent = words[0];
    if (!reduce) {
      let wi = 0, ci = words[0].length, del = true;
      const step = () => {
        const w = words[wi];
        if (del) {
          ci--;
          tw.textContent = w.slice(0, Math.max(0, ci));
          if (ci <= 0) { del = false; wi = (wi + 1) % words.length; return setTimeout(step, 260); }
          return setTimeout(step, 26);
        }
        const w2 = words[wi];
        ci++;
        tw.textContent = w2.slice(0, ci);
        if (ci >= w2.length) { del = true; return setTimeout(step, 2300); }
        return setTimeout(step, 52 + Math.random() * 40);
      };
      setTimeout(step, 3200);
    }
  }

  // ---------- Odometer numbers ----------
  const odos = $$('.odo');
  odos.forEach((el) => {
    const val = el.dataset.value;
    el.textContent = '';
    const sr = document.createElement('span');
    sr.className = 'sr';
    sr.textContent = val;
    el.appendChild(sr);
    let di = 0;
    [...val].forEach((ch) => {
      const cell = document.createElement('span');
      cell.setAttribute('aria-hidden', 'true');
      if (/\d/.test(ch)) {
        cell.className = 'dg';
        const strip = document.createElement('span');
        strip.className = 'strip';
        strip.style.setProperty('--to', 20 + +ch);
        strip.style.transitionDelay = di * 110 + 'ms';
        di++;
        cell.appendChild(strip);
      } else {
        cell.className = 'sep';
        cell.dataset.c = ch;
      }
      el.appendChild(cell);
    });
  });
  if (reduce) odos.forEach((el) => el.classList.add('in', 'now'));
  else {
    const oio = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); oio.unobserve(e.target); }
    }), { threshold: 0.6 });
    odos.forEach((el) => oio.observe(el));
  }

  // ---------- Glitch titles and scrambled nav ----------
  $$('.card h3, .feature h3').forEach((h) => { h.dataset.text = h.textContent; h.classList.add('glitch'); });
  if (!reduce && fine) {
    const GL = '01<>/\\{}[]#%&*+=ABCDEFGHKLMNPRSTVXZ';
    $$('.top a').forEach((a) => {
      const text = a.textContent;
      let busy = false;
      a.addEventListener('pointerenter', () => {
        if (busy) return;
        busy = true;
        const t0 = performance.now(), dur = 380;
        (function step(now) {
          const p = Math.min(1, (now - t0) / dur), r = Math.floor(p * text.length);
          let s = text.slice(0, r);
          for (let i = r; i < text.length; i++) s += GL[(Math.random() * GL.length) | 0];
          a.textContent = s;
          if (p < 1) requestAnimationFrame(step); else { a.textContent = text; busy = false; }
        })(t0);
      });
    });
  }

  // ---------- Confetti bursts ----------
  const bc = document.createElement('canvas');
  bc.className = 'burst';
  bc.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bc);
  const bctx = bc.getContext('2d');
  const parts = [];
  let bRaf = 0, bLast = 0, bdpr = 1;
  const PAL = {
    gold: ['#FFF1C7', '#F2C063', '#E8A23A', '#FFFFFF', '#C98A2E'],
    silver: ['#FFFFFF', '#CBD8E3', '#8BA2B5', '#8FD0FA'],
    blue: ['#DDF1FF', '#7DBFEA', '#4B9CD3', '#FFD08A'],
  };
  function sizeB() {
    bdpr = Math.min(devicePixelRatio || 1, 2);
    bc.width = Math.round(innerWidth * bdpr);
    bc.height = Math.round(innerHeight * bdpr);
  }
  sizeB();
  addEventListener('resize', sizeB);
  function burstAt(x, y, tier, n) {
    if (reduce) return;
    const cols = PAL[tier] || PAL.gold;
    for (let i = 0; i < (n || 36); i++) {
      const a = Math.random() * Math.PI * 2, v = 160 + Math.random() * 380;
      parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 240, r: Math.random() * 6, vr: (Math.random() - 0.5) * 14, w: 4 + Math.random() * 6, h: 2 + Math.random() * 4, c: cols[i % cols.length], t: 0 });
    }
    if (!bRaf) { bLast = performance.now(); bRaf = requestAnimationFrame(bStep); }
  }
  function bStep(now) {
    const dt = Math.min(0.05, (now - bLast) / 1000);
    bLast = now;
    bctx.setTransform(bdpr, 0, 0, bdpr, 0, 0);
    bctx.clearRect(0, 0, innerWidth, innerHeight);
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.t += dt;
      if (p.t > 1.8) { parts.splice(i, 1); continue; }
      p.vx *= Math.exp(-1.6 * dt);
      p.vy = p.vy * Math.exp(-1.6 * dt) + 900 * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
      bctx.save();
      bctx.globalAlpha = Math.min(1, (1.8 - p.t) * 1.5);
      bctx.translate(p.x, p.y);
      bctx.rotate(p.r);
      bctx.scale(1, Math.cos(p.r * 1.7));
      bctx.fillStyle = p.c;
      bctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      bctx.restore();
    }
    bRaf = parts.length ? requestAnimationFrame(bStep) : 0;
    if (!bRaf) bctx.clearRect(0, 0, innerWidth, innerHeight);
  }
  $$('.timeline li').forEach((li) => {
    const medal = $('.medal', li);
    if (!medal) return;
    const tier = medal.classList.contains('gold') ? 'gold' : medal.classList.contains('blue') ? 'blue' : 'silver';
    li.addEventListener('click', () => {
      const r = medal.getBoundingClientRect();
      burstAt(r.left + r.width / 2, r.top + r.height / 2, tier, tier === 'gold' ? 48 : 30);
      medal.classList.remove('flip');
      void medal.offsetWidth;
      medal.classList.add('flip');
    });
  });

  // ---------- Skill constellation ----------
  const gcv = $('#skill-graph');
  if (gcv) {
    const ctx = gcv.getContext('2d');
    const COL = { sim: '#4B9CD3', learn: '#E8A23A', code: '#7FC8A9' };
    const N = [
      { id: 'H1', l: 'Robotics and simulation', g: 'sim', hub: 1 },
      { id: 'H2', l: 'Robot learning', g: 'learn', hub: 1 },
      { id: 'H3', l: 'Programming', g: 'code', hub: 1 },
      { id: 'isl', l: 'Isaac Lab', g: 'sim' }, { id: 'iss', l: 'Isaac Sim', g: 'sim' }, { id: 'mj', l: 'MuJoCo', g: 'sim' },
      { id: 'sh', l: 'Shadow Hand', g: 'sim' }, { id: 'tel', l: 'Teleoperation', g: 'sim' },
      { id: 'rl', l: 'Reinforcement learning', g: 'learn' }, { id: 'bc', l: 'Behavior cloning', g: 'learn' }, { id: 'pt', l: 'PyTorch', g: 'learn' },
      { id: 'lora', l: 'LoRA', g: 'learn' }, { id: 'vla', l: 'VLA / OpenPI', g: 'learn' }, { id: 'ppo', l: 'PPO', g: 'learn' }, { id: 'mm', l: 'Multimodal learning', g: 'learn' },
      { id: 'py', l: 'Python', g: 'code' }, { id: 'c', l: 'C', g: 'code' }, { id: 'java', l: 'Java', g: 'code' },
      { id: 'lx', l: 'Linux', g: 'code' }, { id: 'git', l: 'Git', g: 'code' }, { id: 'dk', l: 'Docker', g: 'code' },
    ];
    const byId = {};
    N.forEach((n, i) => { byId[n.id] = i; });
    const E = [];
    N.forEach((n) => { if (!n.hub) E.push([n.g === 'sim' ? 'H1' : n.g === 'learn' ? 'H2' : 'H3', n.id]); });
    [['isl', 'iss'], ['isl', 'sh'], ['mj', 'sh'], ['sh', 'tel'], ['tel', 'bc'], ['rl', 'ppo'], ['rl', 'isl'], ['vla', 'lora'], ['lora', 'pt'],
      ['pt', 'py'], ['vla', 'mm'], ['vla', 'bc'], ['dk', 'lx'], ['git', 'lx'], ['H1', 'H2'], ['H2', 'H3']].forEach((e) => E.push(e));
    const ed = E.map(([a, b]) => [byId[a], byId[b]]);
    const nb = N.map(() => new Set());
    ed.forEach(([a, b]) => { nb[a].add(b); nb[b].add(a); });
    let W = 0, H = 0, dpr = 1, heat = 1, raf = 0, visible = false, hover = -1, dragI = -1;
    const mouse = { x: -1e4, y: -1e4, in: false };
    const size = () => {
      const r = gcv.getBoundingClientRect();
      dpr = Math.min(devicePixelRatio || 1, 2);
      const first = !W;
      W = r.width; H = r.height;
      gcv.width = Math.round(W * dpr); gcv.height = Math.round(H * dpr);
      if (first) {
        const hubs = W < 560 ? { sim: [0.5, 0.2], learn: [0.5, 0.5], code: [0.5, 0.8] } : { sim: [0.22, 0.42], learn: [0.55, 0.5], code: [0.82, 0.45] };
        N.forEach((n) => {
          const [hx, hy] = hubs[n.g];
          n.x = W * hx + (Math.random() - 0.5) * 120; n.y = H * hy + (Math.random() - 0.5) * 120;
          n.vx = 0; n.vy = 0;
        });
      }
      heat = 1;
      if (reduce) { for (let i = 0; i < 400; i++) simStep(1 / 60); draw(0); return; }
      kick();
    };
    function simStep(dt) {
      const k = heat, sc = Math.max(0.62, Math.min(1, W / 800)), narrow = W < 560;
      for (let i = 0; i < N.length; i++) {
        const a = N[i];
        for (let j = i + 1; j < N.length; j++) {
          const b = N[j];
          let dx = b.x - a.x, dy = b.y - a.y;
          const d2 = dx * dx + dy * dy + 30, d = Math.sqrt(d2);
          const f = ((a.hub || b.hub ? 5200 : 2600) * sc * sc) / d2;
          dx /= d; dy /= d;
          a.vx -= dx * f; a.vy -= dy * f; b.vx += dx * f; b.vy += dy * f;
        }
      }
      ed.forEach(([i, j]) => {
        const a = N[i], b = N[j];
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
        const L = (a.hub && b.hub ? 190 : a.hub || b.hub ? 95 : 70) * (0.55 + 0.45 * sc), f = (d - L) * 0.035;
        a.vx += (dx / d) * f; a.vy += (dy / d) * f; b.vx -= (dx / d) * f; b.vy -= (dy / d) * f;
      });
      let energy = 0;
      N.forEach((n, i) => {
        n.vx += (W / 2 - n.x) * (narrow ? 0.006 : 0.0025); n.vy += (H / 2 - n.y) * (narrow ? 0.0012 : 0.004);
        if (mouse.in && i !== dragI) {
          const dx = n.x - mouse.x, dy = n.y - mouse.y, d = Math.hypot(dx, dy);
          if (d < 110 && d > 0.1) { const f = (1 - d / 110) * 2.2; n.vx += (dx / d) * f; n.vy += (dy / d) * f; }
        }
        if (i === dragI) { n.vx = (mouse.x - n.x) * 0.5; n.vy = (mouse.y - n.y) * 0.5; }
        n.vx *= 0.82; n.vy *= 0.82;
        n.x += n.vx * k * dt * 60; n.y += n.vy * k * dt * 60;
        const pad = 30;
        n.x = Math.max(pad, Math.min(W - pad, n.x)); n.y = Math.max(pad, Math.min(H - pad, n.y));
        energy += n.vx * n.vx + n.vy * n.vy;
      });
      return energy;
    }
    function draw(now) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const hl = hover >= 0 ? hover : dragI;
      ed.forEach(([i, j]) => {
        const a = N[i], b = N[j];
        const on = hl >= 0 && (i === hl || j === hl);
        const g = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
        g.addColorStop(0, COL[a.g]); g.addColorStop(1, COL[b.g]);
        ctx.strokeStyle = g;
        ctx.globalAlpha = hl >= 0 ? (on ? 0.95 : 0.12) : 0.35;
        ctx.lineWidth = on ? 2 : 1;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        if (on) {
          const t = ((now / 900) % 1);
          const px = a.x + (b.x - a.x) * t, py = a.y + (b.y - a.y) * t;
          ctx.globalAlpha = 1;
          ctx.fillStyle = '#FFE2B0';
          ctx.beginPath(); ctx.arc(px, py, 2.2, 0, Math.PI * 2); ctx.fill();
        }
      });
      ctx.globalAlpha = 1;
      const boxes = [];
      const order = N.map((n, i) => i).sort((a, b) => (N[b].hub || 0) - (N[a].hub || 0));
      const labelAt = {};
      order.forEach((i) => {
        const n = N[i], r = n.hub ? 7 : 4.5;
        ctx.font = `${n.hub ? 700 : 500} ${(n.hub ? 13 : 12) * (W < 520 ? 0.88 : 1)}px Archivo, "Segoe UI", sans-serif`;
        const tw = ctx.measureText(n.l).width, th = n.hub ? 14 : 12;
        const tries = [[0, -r - 8], [0, r + th + 6], [tw / 2 + r + 6, 4], [-tw / 2 - r - 6, 4], [0, -r - 22], [0, r + th + 20]];
        const clampX = (x) => Math.min(W - tw / 2 - 6, Math.max(tw / 2 + 6, x));
        // First free slot wins; fall back to above the node
        let pick = null;
        for (const t of tries) {
          const cx = clampX(n.x + t[0]), cy = n.y + t[1];
          const bx = { l: cx - tw / 2 - 2, r: cx + tw / 2 + 2, t: cy - th, b: cy + 3 };
          if (!boxes.some((o) => bx.l < o.r && bx.r > o.l && bx.t < o.b && bx.b > o.t)) { pick = [cx, cy]; boxes.push(bx); break; }
        }
        labelAt[i] = pick || [clampX(n.x), n.y - r - 8];
      });
      N.forEach((n, i) => {
        const dim = hl >= 0 && i !== hl && !nb[hl].has(i);
        const r = n.hub ? 7 : 4.5;
        ctx.globalAlpha = dim ? 0.25 : 1;
        const glow = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, r * 4);
        glow.addColorStop(0, COL[n.g] + '88'); glow.addColorStop(1, COL[n.g] + '00');
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(n.x, n.y, r * 4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = i === hl ? '#FFFFFF' : COL[n.g];
        ctx.beginPath(); ctx.arc(n.x, n.y, i === hl ? r + 2 : r, 0, Math.PI * 2); ctx.fill();
        ctx.font = `${n.hub ? 700 : 500} ${(n.hub ? 13 : 12) * (W < 520 ? 0.88 : 1)}px Archivo, "Segoe UI", sans-serif`;
        ctx.fillStyle = n.hub ? '#F4F9FC' : '#C9DCEA';
        ctx.textAlign = 'center';
        ctx.fillText(n.l, labelAt[i][0], labelAt[i][1]);
      });
      ctx.globalAlpha = 1;
    }
    function frame(now) {
      raf = 0;
      const e = simStep(1 / 60);
      heat = Math.max(0.02, heat * 0.995);
      draw(now);
      const busy = mouse.in || dragI >= 0 || e > 0.02;
      if (visible && busy) raf = requestAnimationFrame(frame);
    }
    function kick() { if (visible && !raf) raf = requestAnimationFrame(frame); }
    const pick = (x, y) => {
      let best = -1, bd = 22;
      N.forEach((n, i) => { const d = Math.hypot(n.x - x, n.y - y); if (d < bd) { bd = d; best = i; } });
      return best;
    };
    const local = (e) => { const r = gcv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; };
    gcv.addEventListener('pointermove', (e) => {
      local(e);
      mouse.in = e.pointerType === 'mouse';
      hover = pick(mouse.x, mouse.y);
      gcv.style.cursor = dragI >= 0 ? 'grabbing' : hover >= 0 ? 'grab' : 'default';
      heat = Math.max(heat, 0.6);
      kick();
    });
    gcv.addEventListener('pointerleave', () => { mouse.in = false; hover = -1; kick(); });
    gcv.addEventListener('pointerdown', (e) => {
      local(e);
      dragI = pick(mouse.x, mouse.y);
      if (dragI >= 0) { gcv.setPointerCapture(e.pointerId); heat = 1; kick(); }
    });
    const up = () => { dragI = -1; heat = Math.max(heat, 0.5); kick(); };
    gcv.addEventListener('pointerup', up);
    gcv.addEventListener('pointercancel', up);
    new ResizeObserver(size).observe(gcv);
    new IntersectionObserver((es) => {
      visible = es[0].isIntersecting;
      if (visible) { heat = Math.max(heat, reduce ? 0.02 : 0.8); kick(); }
    }).observe(gcv);
  }
})();
