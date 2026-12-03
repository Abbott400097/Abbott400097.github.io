'use strict';

window.StatTools = (() => {
  const purple = '#563ab5';
  const teal = '#087970';
  const muted = '#576783';
  const grid = '#e2dff1';
  const tabs = [
    { id: 'sampling', title: '抽样分布', chapter: '08' },
    { id: 'regression', title: '最小平方', chapter: '06' },
    { id: 'testing', title: '检验与置信区间', chapter: '10' }
  ];
  const normal = (x, center = 0, sd = 1) => Math.exp(-0.5 * ((x - center) / sd) ** 2) / (sd * Math.sqrt(2 * Math.PI));

  function cdf(x) {
    const u = Math.abs(x) / Math.sqrt(2);
    const t = 1 / (1 + 0.3275911 * u);
    const coeff = (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t;
    const area = 1 - coeff * Math.exp(-u * u);
    return (1 + Math.sign(x) * area) / 2;
  }

  function quantile(probability, distribution = cdf) {
    let hi = 8;
    while (probability < distribution(-hi) || probability > distribution(hi)) hi *= 2;
    let lo = -hi;
    for (let i = 0; i < 48; i++) {
      const mid = (lo + hi) / 2;
      if (distribution(mid) < probability) lo = mid;
      else hi = mid;
    }
    return (lo + hi) / 2;
  }

  function studentCdf(x, df) {
    const angle = Math.atan(Math.abs(x) / Math.sqrt(df));
    const sine = Math.sin(angle), cosine = Math.cos(angle);
    const power = df - 1;
    const parity = power % 2;
    let numerator = parity ? sine : angle;
    let denominator = parity ? 1 : Math.PI / 2;
    let cosinePower = parity ? cosine * cosine : cosine;
    // Substituting t = √df tan(θ) reduces the density integral to cos^(df−1)(θ).
    for (let m = parity + 2; m <= power; m += 2) {
      numerator = (sine * cosinePower + (m - 1) * numerator) / m;
      denominator *= (m - 1) / m;
      cosinePower *= cosine * cosine;
    }
    return (1 + Math.sign(x) * numerator / denominator) / 2;
  }

  function lookup() {
    return `<details class="card lookup"><summary>查 Z / t 表</summary><p class="caption">${annotated('输入统计量查看左尾、右尾和双尾概率，也可用累计概率反查临界值。')}</p>
      <div id="lookup-controls" class="lab-controls"><label for="lookup-dist"><span>${annotated('参考分布')}</span><select class="field" id="lookup-dist"><option value="normal">标准正态 (Standard normal Z)</option><option value="t">Student t</option></select></label><label id="lookup-df-label" for="lookup-df" hidden><span>${annotated('自由度')}</span><input class="field" id="lookup-df" type="number" min="1" max="10000" step="1" value="9"></label><label for="lookup-stat"><span>${annotated('统计量')}</span><input class="field" id="lookup-stat" type="number" step="any" value="1.96"></label><label for="lookup-prob"><span>${annotated('累计概率 P(X ≤ c)')}</span><input class="field" id="lookup-prob" type="number" min="0.000001" max="0.999999" step="any" value="0.975"></label></div>
      <output class="lab-results" id="lookup-result"></output></details>`;
  }

  function setupLookup() {
    const root = field('lookup-controls');
    function update() {
      const isT = field('lookup-dist').value === 't';
      field('lookup-df-label').hidden = !isT;
      const df = field('lookup-df').valueAsNumber;
      const statistic = field('lookup-stat').valueAsNumber;
      const probability = field('lookup-prob').valueAsNumber;
      const output = field('lookup-result');
      if (isT && (!Number.isInteger(df) || df < 1 || df > 10000)) { output.value = '请输入 1 至 10,000 的整数自由度。'; return; }
      const distribution = isT ? x => studentCdf(x, df) : cdf;
      const fmt = p => p < 0.000001 ? '< 0.000001' : p.toFixed(6);
      const tail = Number.isFinite(statistic) ? distribution(-Math.abs(statistic)) : NaN;
      const left = statistic > 0 ? 1 - tail : tail;
      const right = statistic > 0 ? tail : 1 - tail;
      const areas = Number.isFinite(tail) ? `左尾 ${fmt(left)}　右尾 ${fmt(right)}　双尾 ${fmt(2 * tail)}` : '请输入有效统计量。';
      const critical = probability >= 0.000001 && probability <= 0.999999 ? `累计概率 ${probability} 对应临界值 ${quantile(probability, distribution).toFixed(5)}` : '累计概率须介于 0.000001 与 0.999999。';
      output.value = `${areas}　｜　${critical}`;
    }
    root.addEventListener('input', update);
    update();
  }

  function context(canvas) {
    const size = canvas.getBoundingClientRect();
    if (!size.width || !size.height) return null;
    const ratio = Math.min(3, window.devicePixelRatio || 1);
    canvas.width = Math.round(size.width * ratio);
    canvas.height = Math.round(size.height * ratio);
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.scale(ratio, ratio);
    ctx.lineWidth = 1;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    return { ctx, w: size.width, h: size.height };
  }

  function plot(canvas, xMin, xMax, yMin, yMax, { dark = false, xTicks = [], yTicks = [], xLabel = '', yLabel = '' } = {}) {
    const m = context(canvas);
    if (!m) return null;
    const { ctx, w, h } = m;
    const left = dark ? 32 : 43, right = w - 15, top = 15, bottom = h - (dark ? 28 : 42);
    const X = x => left + (x - xMin) * (right - left) / (xMax - xMin);
    const Y = y => bottom - (y - yMin) * (bottom - top) / (yMax - yMin);
    const textColor = dark ? '#d9cdfd' : muted;
    function line(x1, y1, x2, y2, color, width = 1, dash = []) {
      ctx.beginPath(); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.setLineDash(dash);
      ctx.moveTo(X(x1), Y(y1)); ctx.lineTo(X(x2), Y(y2)); ctx.stroke(); ctx.setLineDash([]);
    }
    for (const x of xTicks) line(x, yMin, x, yMax, dark ? '#4b3d72' : grid);
    for (const y of yTicks) line(xMin, y, xMax, y, dark ? '#4b3d72' : grid);
    line(xMin, yMin, xMax, yMin, dark ? '#a799c9' : '#8996b0');
    if (!dark) line(xMin, yMin, xMin, yMax, '#8996b0');
    ctx.font = '12px system-ui,sans-serif'; ctx.fillStyle = textColor; ctx.textAlign = 'center';
    for (const x of xTicks) ctx.fillText(String(x), X(x), bottom + 15);
    ctx.fillText(window.StudyTermLabels.plain(xLabel), (left + right) / 2, h - 6, w - 68);
    ctx.textAlign = 'right';
    for (const y of yTicks) ctx.fillText(String(y), left - 5, Y(y) + 4);
    ctx.textAlign = 'left'; ctx.fillText(window.StudyTermLabels.plain(yLabel), left + 5, top + 4, w - left - 16);
    function curve(fn, color, { a = xMin, b = xMax, fill, base = yMin, width = 2.5, dash = [] } = {}) {
      if (a >= b) return;
      ctx.beginPath();
      for (let i = 0; i <= 160; i++) {
        const x = a + (b - a) * i / 160;
        if (i === 0) ctx.moveTo(X(x), Y(fn(x)));
        else ctx.lineTo(X(x), Y(fn(x)));
      }
      if (fill) { ctx.lineTo(X(b), Y(base)); ctx.lineTo(X(a), Y(base)); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); }
      if (color) { ctx.lineWidth = width; ctx.strokeStyle = color; ctx.setLineDash(dash); ctx.stroke(); ctx.setLineDash([]); }
    }
    function dot(x, y, color) {
      ctx.fillStyle = color; ctx.beginPath(); ctx.arc(X(x), Y(y), 4, 0, 2 * Math.PI); ctx.fill();
    }
    return { line, curve, dot };
  }

  let observer;
  function stop() { observer?.disconnect(); observer = null; }
  function watch(canvas, draw) {
    stop();
    if (!canvas) return;
    draw();
    if (typeof ResizeObserver === 'function') {
      observer = new ResizeObserver(() => { if (canvas.isConnected) draw(); });
      observer.observe(canvas);
    }
  }

  function hero() {
    const canvas = document.querySelector('#hero-plot');
    watch(canvas, () => {
      const chart = plot(canvas, -3, 3, 0, 0.85, { dark: true, xTicks: [-2, -1, 0, 1, 2], yTicks: [.2, .4, .6] });
      if (!chart) return;
      chart.curve(x => normal(x), null, { fill: '#8d79db36' });
      chart.curve(x => normal(x, 0, .52), null, { fill: '#b6a0ff45' });
      chart.curve(x => normal(x), '#9b82ff', { dash: [5, 4] });
      chart.curve(x => normal(x, 0, .52), '#e2d6ff');
      chart.line(0, 0, 0, 0.79, '#f2e9ff70', 1, [3, 4]);
    });
  }

  const annotated = value => window.StudyMath.text(value);
  const slider = (id, label, min, max, step, value) => `<label for="${id}"><span>${annotated(label)}</span><input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${value}"><output for="${id}" id="${id}-value"></output></label>`;
  const chartLabel = '图表的数值总结显示在下方。';

  function view(scope) {
    return `<div class="page-head"><p class="eyebrow">INTERACTIVE LAB</p><h1>交互图解</h1><p>拖动参数，先预测结果会怎么变，再用图和公式解释。</p></div>
    <div class="filters" aria-label="图解主题">${tabs.map(tab => `<button type="button" data-lab="${tab.id}" aria-pressed="${scope === tab.id}">${annotated(tab.title)}</button>`).join('')}</div>
    <section id="sampling-pane" class="card lab-pane" ${scope === 'sampling' ? '' : 'hidden'}><h2>${annotated('样本更大，均值估计有多稳？')}</h2><p>${annotated('设总体均值 μ = 50，数据独立来自正态总体。曲线是重复抽样时 X̄ 的抽样分布。虚线保持 n = 4 供比较。')}</p><div class="lab-controls">${slider('sample-size','样本量 n',4,144,1,16)}${slider('pop-sd','总体标准差 σ',4,24,1,12)}</div><canvas id="sampling-chart" role="img" aria-label="从同一总体抽样的两条样本均值密度曲线。${chartLabel}"></canvas><output class="lab-results" id="sampling-result"></output><ol class="lab-steps"><li>${annotated('把 n 从 16 拉到 64，观察抽样标准差怎样变。')}</li><li>${annotated('固定 n 再提高 σ。哪个条件会增加估计的不确定性？')}</li></ol><a class="text-link" href="#ch-08">${annotated('复习抽样分布')}</a></section>
    <section id="regression-pane" class="card lab-pane" ${scope === 'regression' ? '' : 'hidden'}><h2>${annotated('最小二乘如何决定斜率？')}</h2><p>${annotated('8 个点的 x 固定。改变斜率或散布，重新拟合截距和斜率。虚线段是每个观测的残差。')}</p><div class="lab-controls">${slider('true-slope','生成数据的斜率',-2,2,.1,1.1)}${slider('noise','散布幅度',0,4,.1,2)}</div><canvas id="regression-chart" role="img" aria-label="散点、最小平方拟合线和残差线段。${chartLabel}"></canvas><output class="lab-results" id="regression-result"></output><ol class="lab-steps"><li>${annotated('把散布调到零，看看 R² 和残差平方和。再让生成斜率也等于零。')}</li><li>${annotated('对比固定斜率时的两种散布。拟合斜率与生成斜率是两个量。')}</li></ol><a class="text-link" href="#ch-06">${annotated('复习简单回归')}</a></section>
    <section id="testing-pane" class="card lab-pane" ${scope === 'testing' ? '' : 'hidden'}><h2>${annotated('检验方向怎样改变 p 值？')}</h2><p>${annotated('在标准正态零分布下，紫线标记观测 z。浅紫面积对应 p 值。虚线标记所选 α 的临界值。')}</p><div class="lab-controls">${slider('z-stat','观测统计量 z',-3.8,3.8,.1,1.8)}${slider('test-alpha','显著性水平 α (%)',1,15,1,5)}<label for="test-tail"><span>${annotated('备择假设方向')}</span><select id="test-tail" class="field"><option value="two">双尾 (two-tailed) ≠</option><option value="right">右尾 (right-tailed) &gt;</option><option value="left">左尾 (left-tailed) &lt;</option></select></label></div><canvas id="testing-chart" role="img" aria-label="标准正态零分布、尾部面积与临界值。${chartLabel}"></canvas><output class="lab-results" id="testing-result"></output><ol class="lab-steps"><li>${annotated('保持 z = 1.8 和 α = 5%，分别选择右尾、左尾与双尾。')}</li><li>${annotated('双尾 z 检验与使用同一标准误的 1 − α 置信区间相对应。t 检验要按其自由度取临界值。')}</li></ol><div class="actions"><a class="text-link" href="#ch-09">${annotated('复习置信区间')}</a><a class="text-link" href="#ch-10">${annotated('复习假设检验')}</a></div></section>`;
  }

  const field = id => document.getElementById(id);
  function mathOutput(id, value) {
    const node = field(id);
    if (!node) return;
    node.innerHTML = window.StudyMath.text(value, false);
    window.StudyMath.typeset(node);
  }
  function value(id, format = x => String(x)) {
    const x = Number(field(id).value);
    field(`${id}-value`).value = format(x);
    return x;
  }

  function sampling() {
    const size = value('sample-size');
    const sd = value('pop-sd');
    const se = sd / Math.sqrt(size);
    const larger = plot(field('sampling-chart'), 20, 80, 0, Math.max(0.09, normal(50, 50, se) * 1.15), { xTicks: [20, 30, 40, 50, 60, 70, 80], xLabel: '样本均值 X̄', yLabel: '密度' });
    const base = x => normal(x, 50, sd / 2);
    const selected = x => normal(x, 50, se);
    larger?.curve(selected, null, { fill: '#7755d545' });
    larger?.curve(selected, purple);
    larger?.curve(base, teal, { dash: [6, 5] });
    mathOutput('sampling-result', String.raw`\(\mathbb E[\overline X]=50\)　｜　\(\operatorname{SD}(\overline X)=${se.toFixed(2)}\)　｜　\(n=4\) 时为 \(${(sd / 2).toFixed(2)}\)。大约 \(95\%\) 的样本均值落在 \([${(50 - 1.96 * se).toFixed(2)},\,${(50 + 1.96 * se).toFixed(2)}]\) 内。`);
  }

  function regression() {
    const slope = value('true-slope', x => x.toFixed(1));
    const noise = value('noise', x => x.toFixed(1));
    const offsets = [-.9, 1.1, -.4, .8, -1, .3, -1.1, 1.3];
    const points = offsets.map((offset, index) => ({ x: index + 1, y: 10 + slope * (index - 3.5) + noise * offset }));
    const mx = 4.5, my = points.reduce((sum, p) => sum + p.y, 0) / points.length;
    const b = points.reduce((sum, p) => sum + (p.x - mx) * (p.y - my), 0) / points.reduce((sum, p) => sum + (p.x - mx) ** 2, 0);
    const a = my - b * mx;
    const fitted = x => a + b * x;
    const residualSS = points.reduce((sum, p) => sum + (p.y - fitted(p.x)) ** 2, 0);
    const totalSS = points.reduce((sum, p) => sum + (p.y - my) ** 2, 0);
    const chart = plot(field('regression-chart'), 0, 9, -5, 25, { xTicks: [1, 2, 3, 4, 5, 6, 7, 8], yTicks: [0, 5, 10, 15, 20], xLabel: '解释变量 x', yLabel: 'y' });
    chart?.line(1, fitted(1), 8, fitted(8), purple, 2.5);
    for (const p of points) { chart?.line(p.x, fitted(p.x), p.x, p.y, '#9d79c8', 1.4, [4, 3]); chart?.dot(p.x, p.y, teal); }
    const fit = totalSS > 0 ? String.raw`\(R^2=${(1 - residualSS / totalSS).toFixed(3)}\)` : String.raw`\(R^2\) 未定义（因变量无变异）`;
    mathOutput('regression-result', String.raw`\(\hat\beta_0=${a.toFixed(2)}\)　｜　\(\hat\beta_1=${b.toFixed(2)}\)　｜　\(\mathrm{SSR}=${residualSS.toFixed(2)}\)　｜　${fit}`);
  }

  function testing() {
    const z = value('z-stat', x => x.toFixed(1));
    const alphaPercent = value('test-alpha', x => `${x}%`);
    const alpha = alphaPercent / 100;
    const tail = field('test-tail').value;
    const bound = quantile(1 - alpha / (tail === 'two' ? 2 : 1));
    const p = tail === 'two' ? 2 * (1 - cdf(Math.abs(z))) : tail === 'right' ? 1 - cdf(z) : cdf(z);
    const chart = plot(field('testing-chart'), -4, 4, 0, .48, { xTicks: [-4, -3, -2, -1, 0, 1, 2, 3, 4], xLabel: '标准正态 z', yLabel: '密度' });
    const f = x => normal(x);
    const fill = '#ab87ef75';
    if (tail !== 'right') chart?.curve(f, null, { a: -4, b: tail === 'two' ? -Math.abs(z) : z, fill });
    if (tail !== 'left') chart?.curve(f, null, { a: tail === 'two' ? Math.abs(z) : z, b: 4, fill });
    chart?.curve(f, purple);
    if (tail !== 'right') chart?.line(-bound, 0, -bound, .39, teal, 1.3, [4, 4]);
    if (tail !== 'left') chart?.line(bound, 0, bound, .39, teal, 1.3, [4, 4]);
    chart?.line(z, 0, z, .43, purple, 2.1);
    const cv = tail === 'two' ? `±${bound.toFixed(3)}` : (tail === 'left' ? -bound : bound).toFixed(3);
    mathOutput('testing-result', String.raw`\(p=${p.toFixed(4)}\)　｜　临界值 \(z^*=${cv.replace('±', '\\pm ')}\)　｜　\(\alpha=${alpha.toFixed(2)}\) 时${p <= alpha ? '拒绝' : '不拒绝'} \(H_0\)。`);
  }

  const drawers = { sampling, regression, testing };
  function select(scope) {
    for (const tab of tabs) {
      document.querySelector(`[data-lab="${tab.id}"]`).setAttribute('aria-pressed', tab.id === scope);
      field(`${tab.id}-pane`).hidden = tab.id !== scope;
    }
    watch(field(`${scope}-chart`), drawers[scope]);
  }
  function setup(scope) {
    for (const tab of tabs) field(`${tab.id}-pane`).addEventListener('input', drawers[tab.id]);
    select(scope);
  }
  return { hero, view, select, setup, stop, lookup, setupLookup, studentCdf };
})();
