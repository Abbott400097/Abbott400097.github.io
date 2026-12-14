/* An explanatory animation. Both parallel grippers share one trajectory.
   Successful contact couples block A to the moving jaws. Block B stays put. */
(() => {
  'use strict';
  const root = document.getElementById('memory-demo');
  if (!root) return;

  const repeat = (n, draw) => Array.from({length:n}, (_, i) => draw(i)).join('');
  const grad = (id, colors, axis = '') => {
    const stops = colors.split(' ');
    return `<linearGradient id="am-${id}" ${axis}>${stops.map((stop,i) => {
      const [color, pos] = stop.split('/');
      return `<stop offset="${pos || i / (stops.length-1)}" stop-color="#${color}"/>`;
    }).join('')}</linearGradient>`;
  };
  const vertical = 'x2="0" y2="1"', diagonal = 'x2="1" y2="1"';
  const steel = '303337 979899/.06 5d5e60/.12 8c8f90/.21 f9f8f3/.38 ccccca/.48 8a8b89/.65 313439/.82 51555a/.96 22252b';
  const edge = '56595d ebebea/.03 6f737a/.14 3a3b3c/.34 141414/.6 787a7c/.91 d6d7d7';
  const bolt = (x, y, scale=1) => `<use href="#am-bolt" transform="translate(${x} ${y}) scale(${scale})"/>`;
  const defs = `
    ${grad('steel',steel)}
    ${grad('edge',edge)}
    ${grad('ring','141516 595b61/.04 222326/.14 414349/.22 2c2e30/.34 121414/.76 202022/.91 080808')}
    ${grad('rail','0c0e10 777b7f/.08 131415/.18 242528/.52 515459/.83 8a8b8b/.9 252629',vertical)}
    ${grad('face','96999c f2f1ed/.3 c0bfba/.46 858788/.77 494b4f',diagonal)}
    ${grad('rim','dedcd7 fefefb/.3 6b6c6e/.7 bfbeb9')}
    ${grad('side','404244 16171a/.32 343639/.86 1b1c20',vertical)}
    ${grad('finger','26282d 767976/.05 eae9e3/.41 828383/.76 9e9e9e')}
    ${grad('pearl','6d6e70 fcfaf3 94979b 323337',vertical)}
    ${grad('tint','f9130000 ff561680',vertical)}
    ${grad('burn','ff9651 ff4a1a/.27 ff3004/.66 b51b03',diagonal)}
    ${grad('hot','ffd295 ff9556/.2 ff601a/.69 fd3a0c',diagonal)}
    ${grad('cold','ff3904 850f01/.66 ce1404',vertical)}
    ${grad('mist','00000000 eaeef544/.54 76777d05',vertical)}
    <radialGradient id="am-vignette"><stop stop-color="#414346"/><stop offset="1" stop-color="#151617"/></radialGradient>
    <radialGradient id="am-shadow"><stop stop-color="#000"/><stop offset=".68" stop-color="#060606a6"/><stop offset="1" stop-color="#0000"/></radialGradient>
    <radialGradient id="am-reflect"><stop stop-color="#ff3d00"/><stop offset="1" stop-color="#f93c0100"/></radialGradient>
    <linearGradient id="am-gridFade" x2="0" y2="1"><stop stop-color="#fff0"/><stop offset=".6" stop-color="#fff"/><stop offset="1" stop-color="#fffa"/></linearGradient>
    <mask id="am-floor"><rect y="328" width="500" height="236" fill="url(#am-gridFade)"/></mask>
    <g id="am-bolt">
      <circle r="8" fill="url(#am-pearl)"/><circle r="6.8" fill="#131516"/>
      <circle r="5.6" fill="url(#am-steel)"/>
      <path d="M-3 -1.7L0 -3.4 3 -1.7 3 1.7 0 3.4 -3 1.7Z" fill="#060608"/>
    </g>
    <g id="am-block" stroke-linejoin="round">
      <path d="M-72 -44L-34 -71 72 -62 34 -35Z" fill="url(#am-hot)" stroke="#ff8b40" stroke-width="2"/>
      <path d="M-72 -44L34 -35 34 71 -72 62Z" fill="url(#am-burn)" stroke="#ff5423" stroke-width="2"/>
      <path d="M34 -35L72 -62 72 44 34 71Z" fill="url(#am-cold)" stroke="#e72102" stroke-width="2"/>
      <path d="M-71 -43L33 -34 71 -61M33 -34V70" stroke="#ffb687" stroke-width="2.1" fill="none"/>
      <path d="M-70 -43L-34 -69 67 -61M-71 -40V60L31 69" stroke="#ffc69c" opacity=".6" fill="none"/>
      <path d="M39 62L68 41V-54" stroke="#ff4314" fill="none"/>
      <path d="M-67 -37L-42 -35M28 -28V-10" stroke="#ffae69" fill="none" opacity=".8"/>
    </g>
    <g id="am-bench">
      <rect width="500" height="560" fill="url(#am-vignette)"/>
      <g mask="url(#am-floor)">
        <rect y="328" width="500" height="260" fill="url(#am-mist)"/>
        <g stroke="#dce7ed" opacity=".23" stroke-width="1">
          ${repeat(22,i=>`<path d="M-120 ${337+i*15}l760 60"/>`)}
          ${repeat(20,i=>`<path d="M${-153+i*62} 600l397 -282"/>`)}
        </g>
        <g stroke="#e4e4e4" opacity=".58" stroke-width="1.2" fill="none" transform="translate(250 481) matrix(1 .08 -.36 .26 0 0)">
          <path d="M-64 -91H-91V-64 M64 -91H91V-64 M-64 91H-91V64 M64 91H91V64" stroke-width="3"/>
          <path d="M-12 0H12M0 -12V12" stroke-width="3"/>
        </g>
      </g>
      <path d="M455 283V430" stroke="#dadada" opacity=".29"/>
      <path d="${repeat(21, i=>`M455 ${284+i*7.2}h${i%5 ? 6 : 13}`)}" stroke="#dadada" opacity=".5"/>
    </g>
    <g id="am-hand">
      <!-- Ball screw, collar and cable -->
      <path d="M-42 -283V9Q-42 42 -84 49" fill="none" stroke="#080809" stroke-width="23"/>
      <path d="M-47 -283V9Q-47 34 -84 45" fill="none" stroke="#656769" stroke-width="3"/>
      <path d="M-43 -283V9Q-43 38 -84 48" fill="none" stroke="#323336" stroke-width="4"/>
      <rect x="-39" y="-240" width="78" height="284" fill="url(#am-steel)"/>
      <rect x="-47" y="-172" width="94" height="124" fill="url(#am-ring)"/>
      ${repeat(13,i=>`<rect x="-48" y="${-168+9*i}" rx="3" width="96" height="4" fill="url(#am-edge)" opacity=".75"/>`)}
      <rect x="-45" y="-64" width="90" height="16" rx="2" fill="url(#am-steel)"/>
      <ellipse cy="61" rx="84" ry="21" fill="#090909"/>
      <ellipse cy="36" rx="65" ry="16" fill="url(#am-face)"/>
      <path d="M-65 36Q0 58 65 36V59Q0 88 -65 59Z" fill="url(#am-ring)"/>
      <path d="M-65 40Q0 62 65 40V44Q0 67 -65 44Z" fill="url(#am-steel)"/>
      <path d="M-65 47Q0 70 65 47V52Q0 75 -65 52Z" fill="url(#am-edge)"/>
      <rect x="-92" y="39" width="21" height="21" rx="3" fill="url(#am-steel)"/>
      <!-- Precision parallel actuator -->
      <g transform="matrix(1 .08 0 1 -15 7)">
        <path d="M-124 74L-95 51H143L124 74Z" fill="url(#am-rim)"/>
        <path d="M-98 68L-79 55H95L75 68Z" fill="url(#am-side)"/>
        <path d="M112 72L144 49 154 60V128L124 153Z" fill="url(#am-side)"/>
        <rect x="-124" y="71" width="248" height="82" rx="6" fill="url(#am-rim)"/>
        <rect x="-121" y="74" width="242" height="78" rx="4" fill="url(#am-face)"/>
        <rect x="-121" y="128" width="242" height="43" rx="2" fill="url(#am-rail)"/>
        <path d="M-114 143h228M-114 151h228" stroke="#050506" stroke-width="5"/>
        <path d="M-114 141h228M-114 149h228" stroke="url(#am-steel)" stroke-width="1.3"/>
        <rect x="-77" y="73" width="154" height="52" rx="2" fill="url(#am-rim)"/>
        <rect x="-75" y="74" width="150" height="49" fill="url(#am-face)"/>
        ${repeat(7,i=>`<rect x="${-52+i*9}" y="86" width="4.5" height="20" rx="2" fill="#343639" transform="skewX(-9)"/>`)}
        <rect x="29" y="92" width="26" height="6" rx="3" fill="#1a1b1e"/>
        <rect x="31" y="93" width="14" height="3" rx="1.5" fill="#ff4a20"/>
        ${[-98,98].map(x=>bolt(x,87)+bolt(x,113)).join('')}
        <path d="M123 130L153 106V145L122 170Z" fill="#161718"/>
        <path d="M127 135L152 116M127 149L152 130" stroke="#37393b" stroke-width="2"/>
        ${bolt(138,92,.8)}
      </g>
    </g>
    <g id="am-jaw" stroke-linejoin="round">
      <path d="M-9 190L12 173V293L-9 310Z" fill="url(#am-side)"/>
      <path d="M-48 172H-9V307H-29L-46 289V237L-51 229Z" fill="url(#am-face)" stroke="#a4a39f" stroke-width="1.6"/>
      <path d="M-40 181H-18V294H-25L-37 283V226L-40 219Z" fill="url(#am-finger)" stroke="#222426"/>
      <path d="M-41 204H-14M-38 216H-16" stroke="#636463"/>
      <path d="M-22 231H-9V309H-22Z" fill="#16171a"/>
      <path d="M-10 232L11 218V294L-10 309Z" fill="#343537"/>
      <path d="${repeat(12,i=>`M-9 ${236+i*6}l20 -14`)}" stroke="#111" stroke-width="3"/>
      <path d="M-9 229H-41V289L-28 306H-9Z" fill="url(#am-tint)" opacity=".48"/>
      ${bolt(-27,244,.75)}${bolt(-27,276,.75)}
      <rect x="-59" y="161" width="57" height="44" rx="4" fill="url(#am-ring)"/>
      <path d="M-2 161L20 145V188L-2 205Z" fill="#1b1c1f"/>
      <rect x="-64" y="140" width="68" height="45" rx="2" fill="url(#am-rim)"/>
      <rect x="-62" y="142" width="64" height="42" rx="2" fill="url(#am-face)"/>
      ${bolt(-48,162,.87)}${bolt(-13,162,.87)}
    </g>`;

  function scene(x) {
    return `<g transform="translate(${x} 0)">
      <use href="#am-bench"/>
      <g class="am-floor-shadow">
        <ellipse cx="250" cy="485" rx="136" ry="46" fill="url(#am-shadow)"/>
        <ellipse cx="243" cy="495" rx="122" ry="42" fill="url(#am-reflect)" opacity=".35"/>
      </g>
      <g class="am-rig">
        <use href="#am-hand"/>
        <g class="am-jaw-l"><use href="#am-jaw"/></g>

      </g>
      <g class="am-cube">
        <ellipse rx="129" ry="115" fill="url(#am-reflect)" opacity=".32"/>
        <use href="#am-block"/>
      </g>
      <g class="am-jaw-r">
        <!-- The right finger occludes the back edge of the cube. -->
        <path d="M6 190L42 168V221L37 234V278L20 294L-2 307Z" fill="url(#am-side)"/>
        <path d="M-10 172H24L29 229L23 237V289L6 307H-10Z" fill="url(#am-face)" stroke="#a4a39f" stroke-width="1.6"/>
        <path d="M-4 181H16L20 221L14 235V283L4 294H-4Z" fill="url(#am-finger)" stroke="#2a2a2a"/>
        <path d="M-5 204H19M-5 216H20" stroke="#636463"/>
        <path d="M-10 229H19V289L5 306H-10Z" fill="url(#am-tint)" opacity=".48"/>
        <path d="M-10 231H-3V307H-10Z" fill="#131415"/>
        ${bolt(7,244,.75)}${bolt(7,276,.75)}
        <rect x="-21" y="161" width="57" height="44" rx="4" fill="url(#am-ring)"/>
        <path d="M36 161L58 145V188L36 205Z" fill="#1b1c1f"/>
        <path d="M43 140L63 125V168L43 185Z" fill="url(#am-side)"/>
        <rect x="-24" y="140" width="68" height="45" rx="2" fill="url(#am-rim)"/>
        <rect x="-22" y="142" width="64" height="42" rx="2" fill="url(#am-face)"/>
        ${bolt(-9,162,.87)}${bolt(27,162,.87)}
      </g>
      <path class="am-indicator" d="M440 0H466" stroke="#ff5228" stroke-width="4"/>
    </g>`;
  }
  root.innerHTML = `
    <svg class="am-scene" viewBox="0 0 1000 645" aria-hidden="true" preserveAspectRatio="none">
      <defs>${defs}</defs>
      ${scene(0)}${scene(500)}
      <path d="M500 0V560" stroke="#ffffff38" stroke-width="1.4"/>
    </svg>
    <div class="am-status"><b>A</b><span></span></div>
    <div class="am-status"><b>B</b><span></span></div>
    <div class="am-panel">
      <button type="button"><svg viewBox="0 0 24 24" aria-hidden="true"></svg></button>
      <input type="range" min="0" max="4800" step="20" value="4800" dir="ltr">
      <span class="am-clock" aria-hidden="true"><span>4.8</span><span class="am-total"> / 4.8 s</span></span>
    </div>`;

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const query = selector => root.querySelector(selector);
  const all = selector => [...root.querySelectorAll(selector)];
  const control = query('button'), slider = query('input'), clock = query('.am-clock span');
  const statuses = all('.am-status span'), rigs = all('.am-rig'), blocks = all('.am-cube');
  const jaws = [all('.am-jaw-l'), all('.am-jaw-r')];
  const shadows = all('.am-floor-shadow'), indicators = all('.am-indicator');
  const total = Number(slider.max);
  const icons = {
    play: '<path d="M6 3L21 12 6 21Z" fill="currentColor"/>',
    pause: '<path d="M8 4V20M16 4V20" stroke="currentColor" stroke-width="4"/>',
    replay: '<path d="M4 10A8.3 8.3 0 1 1 4.5 16M4 3V10H11" stroke="currentColor" stroke-width="2.3" fill="none"/>'
  };
  const copy = {
    en: {
      title:'Illustration of identical commands. Gripper A lifts the cube. In B it stays on the table.',
      play:'Play', pause:'Pause', replay:'Replay', scrub:'Animation time',
      ready:'Ready', down:'Lower', grip:'Grip', lift:'Lifted', miss:'Missed', unit:' s'
    },
    zh: {
      title:'示意动画。两只夹爪接收相同指令。A 提起方块，B 的方块留在桌上。',
      play:'播放', pause:'暂停', replay:'重播', scrub:'动画进度',
      ready:'就绪', down:'下降', grip:'闭合', lift:'已提起', miss:'未抓起', unit:' 秒'
    }
  };
  let t = total, labels, action = '', running = false, frame, start;
  let userInteracted = false, started = false, visible = false, resume = false;
  const translate = (el, x, y) => el.setAttribute('transform', `translate(${x} ${y})`);
  function phase(from, to) {
    const n = Math.max(0, Math.min(1, (t-from)/(to-from)));
    return n*n*n*(10+n*(-15+n*6));
  }
  function updateButton() {
    const next = running ? 'pause' : t >= total ? 'replay' : 'play';
    if (action !== next) {
      action = next;
      control.querySelector('svg').innerHTML = icons[action];
      control.setAttribute('aria-label',labels[action]);
      control.title = labels[action];
    }
  }
  function draw() {
    const lower = phase(150,1850), close = phase(1840,2570), lift = phase(2650,4510);
    const y = 144*(lower-lift), gap = 94-41*close;
    const state = t < 150 ? labels.ready : t < 1850 ? labels.down : t < 2940 ? labels.grip : null;
    for (const i of [0,1]) {
      const offset = i === 0 ? 144*lift : 0;
      translate(rigs[i],250,y);
      translate(jaws[0][i],-gap,-gap*.08);
      translate(jaws[1][i],250+gap,y+gap*.08);
      translate(blocks[i],250,428-offset);
      translate(indicators[i],0,428-offset);
      shadows[i].setAttribute('opacity',1-offset/179);
      const status = state || (i === 0 ? labels.lift : labels.miss);
      if (statuses[i].textContent !== status) statuses[i].textContent = status;
    }
    const time = (t/1000).toFixed(1);
    if (clock.textContent !== time) clock.textContent = time;
    slider.value = t;
    slider.setAttribute('aria-valuetext', time + labels.unit);
    slider.style.setProperty('--progress', (t/total*100)+'%');
    updateButton();
  }
  function localize() {
    labels = document.documentElement.lang.startsWith('zh') ? copy.zh : copy.en;
    root.setAttribute('role','group');
    root.setAttribute('aria-label',labels.title);
    slider.setAttribute('aria-label',labels.scrub);
    action = '';
    draw();
  }
  function stop() {
    running = false;
    cancelAnimationFrame(frame);
    updateButton();
  }
  function step(now) {
    t = Math.min(total, Math.max(0, now-start));
    if (t >= total) running = false;
    draw();
    if (running) frame = requestAnimationFrame(step);
  }
  function play() {
    if (t >= total) t = 0;
    running = true;
    start = performance.now()-t;
    draw();
    frame = requestAnimationFrame(step);
  }
  control.addEventListener('click', () => {
    userInteracted = true;
    resume = false;
    if (running) stop();
    else play();
  });
  slider.addEventListener('input', () => {
    userInteracted = true;
    resume = false;
    stop();
    t = Number(slider.value);
    draw();
  });
  localize();
  new MutationObserver(localize).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  function synchronize() {
    if (!visible || document.hidden) {
      if (running) { resume = true; stop(); }
    } else if (resume || (!started && !userInteracted && !motion.matches)) {
      started = true;
      resume = false;
      play();
    }
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .35;
      synchronize();
    },{threshold:[0,.35]}).observe(root);
    document.addEventListener('visibilitychange',synchronize);
  }
  motion.addEventListener('change',() => {
    if (!motion.matches) return;
    resume = false;
    stop();
    t = total;
    draw();
  });
})();
