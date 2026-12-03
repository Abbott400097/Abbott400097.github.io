window.PlainGuide = (() => {
  'use strict';

  const guides = { '08': window.PlainGuide08, '09': window.PlainGuide09, '10': window.PlainGuide10 };
  const { escape: e, typeset } = window.StudyMath;
  const math = value => window.StudyMath.text(value, false, false);
  const raw = String.raw;
  const paragraphs = lines => lines.map(line => '<p>' + math(line) + '</p>').join('');
  const link = item => '<a class="text-link" href="' + e(item.href) + '">' + e(item.label) + '</a>';

  const firstLook = {
    '08': ['今天用 8 分钟，明天用 12 分钟。合起来平均 10 分钟，正好一快一慢。', '第 8 章问的是：每个人各挑几趟，再各自算一个平均，这些平均会差多少？'],
    '09': ['这次只看了 25 趟，平均是 11 分钟。另一批 25 趟，算出来可能是 10.8，也可能是 11.3。', '第 9 章问的是：从这一次的 11 分钟出发，应该向两边各留多少余量？'],
    '10': ['以前平均 10 分钟。这次的 11 分钟比旧值多 1 分钟。先想想：哪怕路线没变，换一批记录，平均也会变。', '第 10 章问的是：按旧情况继续抽样，像这次一样偏这么远，会有多常见？']
  };

  function examplesFor(chapter) {
    return (guides[chapter]?.steps || []).flatMap(step => step.examples || []).map((example, index) => ({
      ...example,
      id: 'example-' + (index + 1)
    }));
  }

  function examples(chapter, section) {
    return examplesFor(chapter).filter(example => example.section === section).map(example =>
      '<details class="lecture-example" id="' + example.id + '"><summary><span class="guide-tag">展开例子</span><span>' + math(example.title) + '</span></summary>' +
        '<div class="lecture-example-body">' + (example.question ? '<p class="guide-question">' + math(example.question) + '</p>' : '') +
        paragraphs(example.answer) + '</div></details>'
    ).join('');
  }

  function checkView(check, index) {
    return '<fieldset class="guide-check" data-check="' + index + '"><legend>' + math(check.prompt) + '</legend><div class="guide-choices">' +
      check.options.map((option, choice) => '<button type="button" data-choice="' + choice + '">' + math(option) + '</button>').join('') +
      '</div><p class="guide-feedback" aria-live="polite"></p></fieldset>';
  }

  function view(chapter, label = '从零开始') {
    const guide = guides[chapter];
    if (!guide) return '';
    const exampleLinks = examplesFor(chapter).map(example =>
      '<li><a class="text-link" href="#ch-' + chapter + '/' + example.id + '">' + math(example.title) + '</a></li>'
    ).join('');
    const steps = guide.steps.map((step, index) =>
      '<section class="guide-step"><h3>' + math(step.title) + '</h3>' + paragraphs(step.paragraphs) +
      (step.demo ? '<div class="guide-demo" data-plain-demo="' + e(step.demo) + '"></div>' : '') +
      (step.check ? checkView(step.check, index) : '') +
      (step.link ? '<p class="guide-further">' + link(step.link) + '</p>' : '') + '</section>'
    ).join('');
    return '<details id="plain-guide" class="plain-guide" data-chapter="' + chapter + '"><summary>' +
      '<span class="guide-tag">' + e(label) + '</span><span class="guide-summary-title">' + math(guide.title) + '</span></summary>' +
      '<div class="guide-body"><div class="guide-first-look">' + paragraphs(firstLook[chapter]) + '</div>' +
      '<p class="guide-lead">' + math(guide.lead) + '</p>' + steps +
      '<details class="guide-exam"><summary>展开英文考题与答法</summary><dl>' +
      guide.exam.map(item => '<dt lang="en">' + math(item.prompt) + '</dt><dd>' + math(item.how) + '</dd>').join('') + '</dl></details>' +
      (exampleLinks ? '<nav class="guide-example-links" aria-label="讲义中的例子"><h3>讲义里的小例子</h3><ul>' + exampleLinks + '</ul></nav>' : '') +
      '<p class="guide-next">' + link(guide.next) + '</p></div></details>';
  }

  function sampling(panel) {
    panel.innerHTML = '<p class="guide-demo-title">把几趟通勤算成一个平均</p>' +
      '<div class="guide-controls"><label>每组几趟？ <select data-size><option value="1">1 趟</option><option value="2" selected>2 趟</option><option value="4">4 趟</option></select></label>' +
      '<button type="button" data-draw="1">一组样本</button><button type="button" data-draw="20">20 组样本</button><button type="button" data-draw="0">清空</button></div>' +
      '<p data-last-trip class="guide-result" aria-live="polite"></p><p data-tally class="guide-note"></p>' +
      '<table class="guide-table"><thead><tr><th scope="col">一组的平均</th><th scope="col">抽到的次数</th><th scope="col">长期占比</th></tr></thead><tbody></tbody></table>' +
      '<p class="guide-note">每组都会重新抽，每趟都是 8 或 12 分钟，各有一半机会。小批抽样会有点偏；多点几次，柱子通常越来越接近长期占比。</p>';
    const size = panel.querySelector('[data-size]');
    const status = panel.querySelector('[data-last-trip]');
    const table = panel.querySelector('tbody');
    const tally = panel.querySelector('[data-tally]');
    const combinations = { 1: [1, 1], 2: [1, 2, 1], 4: [1, 4, 6, 4, 1] };
    let counts, last, total;

    function reflect() {
      const n = Number(size.value);
      status.textContent = last.length ?
        '最新一组 · ' + last.join('、') + ' 分钟，平均 ' + last.reduce((sum, value) => sum + value, 0) / n + ' 分钟。' :
        '先抽一组，再看看这组里的用时和最后算出的平均。';
      tally.textContent = '已抽 ' + total + ' 组。每组为表中贡献一个平均值。';
      table.innerHTML = counts.map((count, index) => {
        const exact = combinations[n][index] * 100 / (2 ** n);
        const actual = total ? count * 100 / total : 0;
        return '<tr><th scope="row">' + (8 + 4 * index / n) + ' 分钟</th><td>' + count +
          '<span class="guide-meter" aria-hidden="true"><i style="width:' + actual + '%"></i></span></td><td>' + exact + '%' +
          '<span class="guide-meter guide-meter-reference" aria-hidden="true"><i style="width:' + exact + '%"></i></span></td></tr>';
      }).join('');
    }

    function reset() {
      counts = Array(Number(size.value) + 1).fill(0);
      last = [];
      total = 0;
      reflect();
    }

    size.addEventListener('change', reset);
    panel.querySelectorAll('[data-draw]').forEach(button => button.addEventListener('click', () => {
      const amount = Number(button.dataset.draw);
      if (!amount) { reset(); return; }
      for (let i = 0; i < amount; i++) {
        last = Array.from({ length: Number(size.value) }, () => Math.random() < 0.5 ? 8 : 12);
        counts[last.filter(trip => trip === 12).length]++;
      }
      total += amount;
      reflect();
    }));
    reset();
  }

  function intervals(panel) {
    panel.innerHTML = '<p class="guide-demo-title">把每次调查画成一条线</p>' +
      '<div class="guide-controls"><label>置信水平 <select data-confidence><option value="90">90%</option><option value="95" selected>95%</option><option value="99">99%</option></select></label>' +
      '<button type="button" data-new-samples>换一批样本</button><label class="guide-toggle"><input type="checkbox" data-reveal> 揭示真值</label></div>' +
      '<p class="guide-result" data-cover-count aria-live="polite"></p><div class="guide-intervals"></div>' +
      '<p class="guide-note">每行是一组独立抽取的 25 趟。圆点是这组的平均，横线是它算出的区间。每行用自己的样本标准差来算宽度。</p>';
    const confidence = panel.querySelector('[data-confidence]');
    const reveal = panel.querySelector('[data-reveal]');
    const output = panel.querySelector('[data-cover-count]');
    const graph = panel.querySelector('.guide-intervals');
    const truth = 11;
    const critical = { 90: 1.710882, 95: 2.063899, 99: 2.79694 };
    let randomState = 194;
    let samples;

    function random() {
      randomState = (1664525 * randomState + 1013904223) >>> 0;
      return (randomState + 0.5) / 2 ** 32;
    }

    function drawSamples() {
      samples = Array.from({ length: 10 }, () => {
        const values = Array.from({ length: 25 }, () => truth + 2 * Math.sqrt(-2 * Math.log(random())) * Math.cos(2 * Math.PI * random()));
        const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
        const variance = values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (values.length - 1);
        return { mean, se: Math.sqrt(variance / values.length) };
      });
      reflect();
    }

    function reflect() {
      const min = Math.floor(Math.min(truth, ...samples.map(sample => sample.mean - critical[99] * sample.se)));
      const max = Math.ceil(Math.max(truth, ...samples.map(sample => sample.mean + critical[99] * sample.se)));
      const scale = value => 100 * (value - min) / (max - min);
      const rows = samples.map(({ mean, se }) => {
        const half = critical[confidence.value] * se;
        return { mean, lo: mean - half, hi: mean + half, hit: Math.abs(mean - truth) <= half };
      });
      output.textContent = reveal.checked ?
        '虚线是真值 ' + truth + ' 分钟。这一批有 ' + rows.filter(row => row.hit).length + ' 条盖住真值。' :
        '真值已隐藏。仍可以比较这批样本的区间中心和宽度。';
      graph.innerHTML = '<div class="guide-interval-row guide-interval-axis"><span></span><div><span>' + min + '</span><span>' + max +
        '</span></div><span>分钟</span></div>' + rows.map((row, index) => {
        const result = reveal.checked ? (row.hit ? '盖住' : '漏掉') : '';
        const bounds = row.lo.toFixed(2) + ' 至 ' + row.hi.toFixed(2) + ' 分钟';
        return '<div class="guide-interval-row' + (result && !row.hit ? ' guide-miss' : '') + '"><span aria-label="第 ' + (index + 1) + ' 组">' + (index + 1) +
          '</span><div class="guide-track" role="img" aria-label="' + bounds + '，样本均值 ' + row.mean.toFixed(2) + ' 分钟">' +
          (reveal.checked ? '<i class="guide-truth" style="left:' + scale(truth) + '%"></i>' : '') +
          '<i class="guide-whisker" style="left:' + scale(row.lo) + '%;width:' + (scale(row.hi) - scale(row.lo)) + '%"></i>' +
          '<i class="guide-mean" style="left:' + scale(row.mean) + '%"></i></div><span>' + result + '</span></div>';
      }).join('');
    }

    confidence.addEventListener('change', reflect);
    reveal.addEventListener('change', reflect);
    panel.querySelector('[data-new-samples]').addEventListener('click', drawSamples);
    drawSamples();
  }

  const tailDegrees = 24;
  const tailX = t => 25 + (t + 5) * 45;
  const tailY = t => 146 - 121 * (1 + t * t / tailDegrees) ** (-(tailDegrees + 1) / 2);

  function tailLine(from, to) {
    return Array.from({ length: 101 }, (_, i) => {
      const t = from + (to - from) * i / 100;
      return tailX(t).toFixed(2) + ',' + tailY(t).toFixed(2);
    }).join(' L');
  }

  function tailArea(from, to) {
    return '<path class="guide-tainted-tail" d="M' + tailX(from) + ',146 L' + tailLine(from, to) + ' L' + tailX(to) + ',146Z"/>';
  }

  const tailTicks = [-4, -2, 0, 2, 4].map(t => '<text x="' + tailX(t) + '" y="171" text-anchor="middle">' + t + '</text>').join('');
  const tailCurve = '<path class="guide-t-curve" d="M' + tailLine(-5, 5) + '"/>';

  function tailPlot(t, tail, description) {
    const far = Math.abs(t);
    const region = tail === 'two' ? tailArea(-5, -far) + tailArea(far, 5) : tail === 'left' ? tailArea(-5, t) : tailArea(t, 5);
    const x = tailX(t);
    return '<svg viewBox="0 0 500 184" class="guide-tail-plot" role="img" aria-label="' + e(description) +
      '"><path class="guide-axis" d="M25,146 H475"/>' + region + tailCurve +
      '<line class="guide-observed" x1="' + x + '" x2="' + x + '" y1="14" y2="146"/>' + tailTicks + '</svg>';
  }

  function tails(panel) {
    panel.innerHTML = '<p class="guide-demo-title">先选你要查的问题，再看涂上的部分</p>' +
      '<div class="guide-controls"><label>题目问什么？ <select data-tail><option value="two">有没有变？</option><option value="right">有没有变慢？</option><option value="left">有没有变快？</option></select></label>' +
      '<label>判定门槛 <select data-alpha><option value="0.05">5%</option><option value="0.01">1%</option></select></label></div>' +
      '<label class="guide-slider">这次平均用了 <output data-time>11.0</output> 分钟 <input data-slider type="range" min="8.4" max="11.6" value="11" step="0.1"></label>' +
      '<p data-p-result class="guide-result" aria-live="polite"></p><div data-tail-chart></div>' +
      '<p class="guide-note">曲线假设长期平均仍是 10 分钟。横轴数的是离旧值几个标准误，0 表示刚好是 10 分钟。紫色虚线标出这次的距离，涂色面积就是这个问题的 p 值。拖动滑块时，标准误固定为 0.4 分钟。</p>';
    const select = panel.querySelector('[data-tail]');
    const alpha = panel.querySelector('[data-alpha]');
    const slider = panel.querySelector('[data-slider]');
    const result = panel.querySelector('[data-p-result]');
    const graph = panel.querySelector('[data-tail-chart]');
    const time = panel.querySelector('[data-time]');
    const cdf = value => window.StatTools.studentCdf(value, tailDegrees);

    function reflect() {
      const mean = Number(slider.value);
      const t = (mean - 10) / 0.4;
      const far = Math.abs(t);
      const p = select.value === 'two' ? 2 * (1 - cdf(far)) : select.value === 'left' ? cdf(t) : 1 - cdf(t);
      const label = t.toFixed(2);
      const decision = p <= Number(alpha.value) ? '拒绝旧基准' : '证据不足，未拒绝旧基准';
      time.textContent = mean.toFixed(1);
      result.innerHTML = math(raw`这次的距离 \(t=` + label + raw`\)，涂色面积 \(p=` + p.toFixed(4) +
        raw`\)（\(` + (p * 100).toFixed(2) + raw`\%\)）。` + decision + '。');
      typeset(result);
      graph.innerHTML = tailPlot(t, select.value, '距旧基准 ' + label + ' 个标准误，涂色面积 ' + p.toFixed(4));
    }

    select.addEventListener('change', reflect);
    alpha.addEventListener('change', reflect);
    slider.addEventListener('input', reflect);
    reflect();
  }

  function mount(root) {
    const panel = root.querySelector('#plain-guide');
    if (!panel) return;
    const guide = guides[panel.dataset.chapter];
    const demos = { sampling, intervals, tails };
    panel.querySelectorAll('[data-plain-demo]').forEach(demo => demos[demo.dataset.plainDemo](demo));
    panel.querySelectorAll('[data-check]').forEach(group => {
      const check = guide.steps[Number(group.dataset.check)].check;
      const feedback = group.querySelector('.guide-feedback');
      const choices = group.querySelectorAll('[data-choice]');
      choices.forEach(choice => choice.addEventListener('click', () => {
        const correct = Number(choice.dataset.choice) === check.correct;
        choices.forEach(button => button.removeAttribute('data-mark'));
        choice.dataset.mark = correct ? 'correct' : 'retry';
        feedback.innerHTML = math((correct ? '答对了。' : '再看一下。') + check.explain);
        typeset(feedback);
      }));
    });
  }

  return { view, examples, mount, tailPlot };
})();
