// More: synthesized sound, project details, chart tooltips, live GitHub info, section dots, shortcuts
(function () {
  'use strict';

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const toast = (m) => window.siteToast && window.siteToast(m);
  const addCmd = (c) => { if (window.siteCmds) window.siteCmds.push(c); };
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage blocked */ } },
  };

  // ---------- Sound, off by default ----------
  const Sound = (() => {
    let ac = null, master = null, whir = null, on = false, raf = 0, noiseBuf = null;
    function ensure() {
      if (ac) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ac = new AC();
      master = ac.createGain();
      master.gain.value = 0.22;
      // Short echo for a little space
      const delay = ac.createDelay(0.5), fb = ac.createGain(), wet = ac.createGain();
      delay.delayTime.value = 0.16; fb.gain.value = 0.28; wet.gain.value = 0.22;
      master.connect(ac.destination);
      master.connect(delay); delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(ac.destination);
      // Servo whir: detuned saws through a resonant low-pass
      const o1 = ac.createOscillator(), o2 = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain();
      o1.type = o2.type = 'sawtooth';
      o1.frequency.value = 80; o2.frequency.value = 80.7;
      f.type = 'lowpass'; f.frequency.value = 500; f.Q.value = 7;
      g.gain.value = 0;
      o1.connect(f); o2.connect(f); f.connect(g); g.connect(ac.destination);
      o1.start(); o2.start();
      whir = { o1, o2, f, g };
      noiseBuf = ac.createBuffer(1, ac.sampleRate * 0.6, ac.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    function blip(freq, dur, type, vol, when) {
      if (!on || !ac) return;
      const t = ac.currentTime + (when || 0);
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol || 0.2, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(master);
      o.start(t); o.stop(t + dur + 0.03);
    }
    function whoosh(up) {
      if (!on || !ac) return;
      const t = ac.currentTime, src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      src.buffer = noiseBuf;
      f.type = 'bandpass'; f.Q.value = 1.4;
      f.frequency.setValueAtTime(up ? 400 : 2400, t);
      f.frequency.exponentialRampToValueAtTime(up ? 2600 : 380, t + 0.35);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.16, t + 0.06);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
      src.connect(f); f.connect(g); g.connect(master);
      src.start(t); src.stop(t + 0.45);
    }
    function loop() {
      raf = 0;
      if (!on || !whir) return;
      const sp = (window.handSim && window.handSim.speed) || 0, x = Math.min(1, sp / 900), t = ac.currentTime;
      whir.g.gain.setTargetAtTime(x * 0.05, t, 0.06);
      whir.o1.frequency.setTargetAtTime(70 + 170 * x, t, 0.08);
      whir.o2.frequency.setTargetAtTime(70.8 + 172 * x, t, 0.08);
      whir.f.frequency.setTargetAtTime(380 + 1600 * x, t, 0.08);
      raf = requestAnimationFrame(loop);
    }
    function set(v) {
      on = !!v;
      if (on) { ensure(); if (ac && ac.state === 'suspended') ac.resume(); if (!raf) raf = requestAnimationFrame(loop); }
      else if (whir && ac) whir.g.gain.setTargetAtTime(0, ac.currentTime, 0.05);
      store.set('sound', on ? '1' : '0');
      syncBtn();
    }
    return {
      set, get on() { return on; },
      tick: () => blip(2300, 0.035, 'sine', 0.05),
      click: () => { blip(880, 0.07, 'triangle', 0.14); blip(1320, 0.08, 'triangle', 0.1, 0.035); },
      chime: (tier) => {
        const base = tier === 'gold' ? 1 : tier === 'blue' ? 0.89 : 0.84;
        [784, 988, 1175, 1568].forEach((f, i) => blip(f * base, 0.7, 'sine', 0.12, i * 0.07));
      },
      whoosh,
      beep: (f) => blip(f || 1200, 0.06, 'square', 0.04),
      ping: () => { blip(520, 0.9, 'sine', 0.1); blip(780, 0.7, 'sine', 0.05, 0.02); },
    };
  })();

  const soundBtn = $('.sound-btn');
  const iconOn = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  const iconOff = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m16 9.5 5 5m0-5-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  function syncBtn() {
    if (!soundBtn) return;
    soundBtn.innerHTML = Sound.on ? iconOn : iconOff;
    soundBtn.setAttribute('aria-pressed', Sound.on ? 'true' : 'false');
    soundBtn.setAttribute('aria-label', Sound.on ? 'Turn sound off' : 'Turn sound on');
  }
  syncBtn();
  window.siteSound = Sound;
  function toggleSound() {
    Sound.set(!Sound.on);
    if (Sound.on) Sound.click();
    toast(Sound.on ? 'Sound on: the hand hums when it moves' : 'Sound off');
  }
  if (soundBtn) soundBtn.addEventListener('click', toggleSound);
  // Restore a saved preference on the first gesture
  if (store.get('sound') === '1') {
    const arm = () => { Sound.set(true); removeEventListener('pointerdown', arm); removeEventListener('keydown', arm); };
    addEventListener('pointerdown', arm);
    addEventListener('keydown', arm);
  }
  // Interface sounds
  let lastTick = 0;
  document.addEventListener('pointerover', (e) => {
    if (!Sound.on || e.pointerType !== 'mouse') return;
    const t = e.target.closest && e.target.closest('a, button, .chips li, .timeline li');
    if (!t || t.contains(e.relatedTarget)) return;
    const now = performance.now();
    if (now - lastTick > 70) { lastTick = now; Sound.tick(); }
  });
  document.addEventListener('click', (e) => {
    if (!Sound.on) return;
    const li = e.target.closest && e.target.closest('.timeline li');
    if (li) { const m = $('.medal', li); Sound.chime(m && m.classList.contains('gold') ? 'gold' : m && m.classList.contains('blue') ? 'blue' : 'silver'); return; }
    if (e.target.closest && e.target.closest('button, a')) Sound.click();
  });
  const kbar = $('.kbar');
  if (kbar) new MutationObserver(() => { if (!kbar.hidden) Sound.whoosh(true); }).observe(kbar, { attributes: true, attributeFilter: ['hidden'] });
  addCmd({ g: 'Display', t: 'Toggle sound', run: toggleSound });

  // ---------- Project detail dialogs ----------
  function openDialog(d) {
    if (!d || d.open) return;
    d.classList.remove('closing');
    d.showModal();
    Sound.whoosh(true);
  }
  function closeDialog(d) {
    if (!d || !d.open || d.classList.contains('closing')) return;
    if (reduce) { d.close(); return; }
    d.classList.add('closing');
    Sound.whoosh(false);
    setTimeout(() => { d.close(); d.classList.remove('closing'); }, 230);
  }
  $$('dialog.detail').forEach((d) => {
    d.addEventListener('cancel', (e) => { e.preventDefault(); closeDialog(d); });
    d.addEventListener('click', (e) => { if (e.target === d) closeDialog(d); });
    $$('.detail-x', d).forEach((b) => b.addEventListener('click', () => closeDialog(d)));
  });
  $$('[data-open]').forEach((b) => b.addEventListener('click', () => openDialog(document.getElementById(b.dataset.open))));
  addCmd({ g: 'Open', t: 'π0 project details', run: () => openDialog($('#d-pi0')) });
  addCmd({ g: 'Open', t: 'SignalMap details', run: () => openDialog($('#d-signal')) });

  // ---------- Chart row tooltips ----------
  const tip = document.createElement('div');
  tip.className = 'tip';
  tip.setAttribute('role', 'tooltip');
  tip.id = 'loss-tip';
  tip.textContent = 'Why each demonstration source was tried, and what happened';
  (document.querySelector('main') || document.body).appendChild(tip);
  let tipRow = null;
  function showTip(row, x, y) {
    if (row !== tipRow) {
      tipRow = row;
      tip.innerHTML = `<b>Why I tried it</b><span>${row.dataset.why}</span><b>What happened</b><span>${row.dataset.out}</span>`;
    }
    const r = tip.getBoundingClientRect();
    const px = Math.min(innerWidth - r.width - 12, Math.max(12, x + 16));
    const py = y + r.height + 24 > innerHeight ? y - r.height - 14 : y + 18;
    tip.style.transform = `translate3d(${px}px, ${py}px, 0)`;
    tip.classList.add('show');
  }
  function hideTip() { tip.classList.remove('show'); tipRow = null; }
  $$('.loss tbody tr[data-why]').forEach((row) => {
    row.tabIndex = 0;
    row.setAttribute('aria-describedby', 'loss-tip');
    row.addEventListener('pointermove', (e) => showTip(row, e.clientX, e.clientY));
    row.addEventListener('pointerleave', hideTip);
    row.addEventListener('focus', () => { const r = row.getBoundingClientRect(); showTip(row, r.left + r.width * 0.45, r.bottom - 8); });
    row.addEventListener('blur', hideTip);
  });
  addEventListener('scroll', hideTip, { passive: true });

  // ---------- Live GitHub info ----------
  const GH = { 'openpi-dexterous-public': '#card-pi0', 'Signal-Map': '#card-signal', 'micrograd': '#card-fm', 'lora_qwen': '#card-fm' };
  const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
  const ago = (iso) => {
    const s = (new Date(iso) - Date.now()) / 1000;
    const units = [['year', 31536000], ['month', 2592000], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60]];
    for (const [u, n] of units) if (Math.abs(s) >= n || u === 'minute') return rtf.format(Math.round(s / n), u);
    return '';
  };
  function paintGH(repos) {
    const groups = {};
    repos.forEach((r) => { const sel = GH[r.name]; if (sel) (groups[sel] = groups[sel] || []).push(r); });
    Object.entries(groups).forEach(([sel, list]) => {
      const card = $(sel);
      const links = card && $('.links', card);
      if (!links || $('.gh-meta', card)) return;
      const latest = list.reduce((a, b) => (new Date(b.pushed_at) > new Date(a.pushed_at) ? b : a));
      const stars = list.reduce((a, x) => a + (x.stargazers_count || 0), 0);
      const p = document.createElement('p');
      p.className = 'gh-meta';
      p.innerHTML = `<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="3.2" fill="currentColor"/></svg>Last push to GitHub ${ago(latest.pushed_at)}${stars ? `, ${stars} star${stars > 1 ? 's' : ''}` : ''}`;
      links.after(p);
    });
  }
  (async () => {
    let data = null;
    try {
      const c = JSON.parse(sessionStorage.getItem('gh') || 'null');
      if (c && Date.now() - c.t < 3600e3) data = c.d;
    } catch (e) { /* no cache */ }
    if (!data) {
      try {
        const r = await fetch('https://api.github.com/users/Abbott400097/repos?per_page=100', { headers: { Accept: 'application/vnd.github+json' } });
        if (!r.ok) return;
        data = (await r.json()).map((x) => ({ name: x.name, pushed_at: x.pushed_at, stargazers_count: x.stargazers_count }));
        try { sessionStorage.setItem('gh', JSON.stringify({ t: Date.now(), d: data })); } catch (e) { /* storage blocked */ }
      } catch (e) { return; }
    }
    paintGH(data);
  })();

  // ---------- Section dots ----------
  const dots = $('.dots');
  if (dots) {
    const links = $$('a', dots);
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => {
        const on = a.getAttribute('href') === '#' + e.target.id;
        a.classList.toggle('on', on);
        if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
    }), { rootMargin: '-45% 0px -50% 0px' });
    links.forEach((a) => { const s = $(a.getAttribute('href')); if (s) io.observe(s); });
    const hero = $('.hero');
    new IntersectionObserver((es) => { root.classList.toggle('past-hero', !es[0].isIntersecting); }, { threshold: 0.15 }).observe(hero);
  }

  // ---------- Keyboard shortcuts ----------
  const keys = document.createElement('dialog');
  keys.className = 'detail keys';
  keys.setAttribute('aria-labelledby', 'keys-t');
  keys.innerHTML = `<div class="detail-inner">
    <button class="detail-x" type="button" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>
    <h2 id="keys-t">Keyboard shortcuts</h2>
    <dl class="keylist">
      <dt><kbd>${/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl'}</kbd><kbd>K</kbd> or <kbd>/</kbd></dt><dd>Open the command menu</dd>
      <dt><kbd>?</kbd></dt><dd>Show this list</dd>
      <dt><kbd>←</kbd><kbd>→</kbd><kbd>↑</kbd><kbd>↓</kbd></dt><dd>Orbit the camera while a hero button has focus</dd>
      <dt><kbd>↑</kbd><kbd>↑</kbd><kbd>↓</kbd><kbd>↓</kbd><kbd>←</kbd><kbd>→</kbd><kbd>←</kbd><kbd>→</kbd><kbd>B</kbd><kbd>A</kbd></dt><dd>Wave hello</dd>
      <dt><kbd>Esc</kbd></dt><dd>Close menus and panels</dd>
    </dl>
  </div>`;
  document.body.appendChild(keys);
  keys.addEventListener('cancel', (e) => { e.preventDefault(); closeDialog(keys); });
  keys.addEventListener('click', (e) => { if (e.target === keys) closeDialog(keys); });
  $('.detail-x', keys).addEventListener('click', () => closeDialog(keys));
  addEventListener('keydown', (e) => {
    const typing = /INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || '');
    if (e.key === '?' && !typing && !root.classList.contains('booting')) { e.preventDefault(); openDialog(keys); }
  });
  addCmd({ g: 'Display', t: 'Keyboard shortcuts', run: () => openDialog(keys) });

  // ---------- Copy email with a check morph ----------
  const copyBtn = $('.copy-btn');
  if (copyBtn) {
    const label = $('span', copyBtn);
    let t = 0;
    copyBtn.addEventListener('click', () => {
      const done = (ok) => {
        copyBtn.classList.toggle('done', ok);
        label.textContent = ok ? 'Copied' : 'bingxi@unc.edu';
        clearTimeout(t);
        t = setTimeout(() => { copyBtn.classList.remove('done'); label.textContent = 'Copy email'; }, 2200);
      };
      if (navigator.clipboard) navigator.clipboard.writeText('bingxi@unc.edu').then(() => done(true), () => done(false));
      else done(false);
    });
  }

  // ---------- Click the name: letters scatter and spring back ----------
  const nameEl = $('.name');
  if (nameEl && !reduce) {
    const chars = $$('.ch', nameEl);
    let busy = false;
    nameEl.addEventListener('click', (e) => {
      if (busy) return;
      busy = true;
      Sound.whoosh(true);
      chars.forEach((c, i) => {
        const r = c.getBoundingClientRect();
        const dx = r.left + r.width / 2 - e.clientX, dy = r.top + r.height / 2 - e.clientY;
        const d = Math.max(30, Math.hypot(dx, dy));
        const push = 160 + Math.random() * 120;
        const tx = (dx / d) * push, ty = (dy / d) * push - 40 - Math.random() * 60, rot = (Math.random() - 0.5) * 140;
        c.animate([
          { transform: 'translate(0,0) rotate(0deg)', easing: 'cubic-bezier(.15, .85, .3, 1)' },
          { transform: `translate(${tx}px, ${ty}px) rotate(${rot}deg)`, offset: 0.3, easing: 'cubic-bezier(.55, 0, .3, 1)' },
          { transform: `translate(${-tx * 0.08}px, ${-ty * 0.08}px) rotate(${-rot * 0.08}deg)`, offset: 0.78, easing: 'ease-in-out' },
          { transform: 'translate(0,0) rotate(0deg)' },
        ], { duration: 1300 + i * 30 });
      });
      setTimeout(() => { busy = false; }, 1300 + chars.length * 30);
    });
  }

  // ---------- Deep links to detail panels ----------
  const HASH = { '#pi0-details': 'd-pi0', '#signalmap-details': 'd-signal' };
  const fromHash = () => { const id = HASH[location.hash]; if (id) openDialog(document.getElementById(id)); };
  Object.entries(HASH).forEach(([h, id]) => {
    const d = document.getElementById(id);
    if (!d) return;
    d.addEventListener('close', () => { if (location.hash === h) history.replaceState(null, '', location.pathname + location.search); });
    new MutationObserver(() => { if (d.open && location.hash !== h) history.replaceState(null, '', h); }).observe(d, { attributes: true, attributeFilter: ['open'] });
  });
  addEventListener('hashchange', fromHash);
  if (HASH[location.hash]) setTimeout(fromHash, root.classList.contains('booting') ? 0 : 300);
  document.addEventListener('bootdone', fromHash, { once: true });

  // ---------- Slope chart for the action-space ablation ----------
  const slope = $('#slope');
  if (slope) {
    const S = [
      { n: 7, a: 0.9806, b: 0.3129, c: '#3F96D4' },
      { n: 14, a: 2.4813, b: 0.6149, c: '#C9822A' },
      { n: 20, a: 4.0248, b: 0.8769, c: '#36AA75' },
    ];
    const H = 250, top = 22, bot = 214;
    const lo = Math.log10(0.25), hi = Math.log10(5);
    const y = (v) => bot - ((Math.log10(v) - lo) / (hi - lo)) * (bot - top);
    slope.innerHTML = `<div class="sl-legend" aria-hidden="true">${S.map((s) => `<span><i style="background:${s.c}"></i>${s.n} dims</span>`).join('')}</div>
      <svg role="group" aria-label="Training loss from step 0 to step 400 for 7, 14 and 20 action dimensions, log scale"></svg>
      <p class="sl-note">Loss on a log scale. More action dimensions start higher and end higher, and every run still drops by at least 3x.</p>`;
    const svg = $('svg', slope);
    let lastW = 0;
    // Draw at true pixel size so text stays legible
    function drawSlope() {
      const W = Math.min(600, Math.round(slope.clientWidth));
      if (!W || W === lastW) return;
      lastW = W;
      const x0 = 86, x1 = Math.max(x0 + 120, W - 112);
      let g = '';
      [0.3, 0.5, 1, 2, 4].forEach((v) => {
        g += `<line class="sl-grid" x1="${x0}" x2="${x1}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}"/><text class="sl-ax" x="2" y="${(y(v) + 4).toFixed(1)}">${v}</text>`;
      });
      g += `<line class="sl-base" x1="${x0}" x2="${x0}" y1="${top - 6}" y2="${bot + 4}"/><line class="sl-base" x1="${x1}" x2="${x1}" y1="${top - 6}" y2="${bot + 4}"/>`;
      g += `<text class="sl-ax sl-c" x="${x0}" y="${bot + 26}">Step 0</text><text class="sl-ax sl-c" x="${x1}" y="${bot + 26}">Step 400</text>`;
      let lines = '';
      S.forEach((s, i) => {
        const ya = y(s.a).toFixed(1), yb = y(s.b).toFixed(1);
        lines += `<g class="sl-s" data-i="${i}" tabindex="0" role="img" aria-label="${s.n} action dimensions: loss ${s.a.toFixed(3)} at step 0, ${s.b.toFixed(3)} at step 400">
          <line class="sl-line" x1="${x0}" y1="${ya}" x2="${x1}" y2="${yb}" stroke="${s.c}" pathLength="1"/>
          <circle class="sl-dot" cx="${x0}" cy="${ya}" r="5" fill="${s.c}"/>
          <circle class="sl-dot sl-end" cx="${x1}" cy="${yb}" r="5" fill="${s.c}"/>
          <text class="sl-v" x="${x0 - 11}" y="${(+ya + 4).toFixed(1)}" text-anchor="end">${s.a.toFixed(3)}</text>
          <text class="sl-lab" x="${x1 + 12}" y="${(+yb + 4).toFixed(1)}"><tspan class="sl-n">${s.n} dims</tspan> ${s.b.toFixed(3)}</text>
          <line class="sl-hit" x1="${x0}" y1="${ya}" x2="${x1}" y2="${yb}"/>
        </g>`;
      });
      svg.setAttribute('viewBox', `0 0 ${W} ${H + 10}`);
      svg.style.width = W + 'px';
      svg.innerHTML = g + lines;
      $$('.sl-s', svg).forEach((el) => {
        const on = () => slope.setAttribute('data-hl', el.dataset.i);
        const off = () => slope.removeAttribute('data-hl');
        el.addEventListener('pointerenter', on); el.addEventListener('pointerleave', off);
        el.addEventListener('focus', on); el.addEventListener('blur', off);
      });
    }
    new ResizeObserver(drawSlope).observe(slope);
    drawSlope();
    if (reduce) slope.classList.add('drawn');
    else {
      const sio = new IntersectionObserver((es) => { if (es[0].isIntersecting) { slope.classList.add('drawn'); sio.disconnect(); } }, { threshold: 0.5 });
      sio.observe(slope);
    }
  }
})();
