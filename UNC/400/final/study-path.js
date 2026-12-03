'use strict';

window.StudyPath = (() => {
  const t = String.raw;
  const records = [
    [1, 1, 'Direct', 7], [2, 2, 'Direct', 10], [3, 2, 'Transfer', 12], [4, 3, 'Direct', 13],
    [5, 3, 'Transfer', 15], [6, 4, 'Direct', 16], [7, 4, 'Transfer', 18], [8, 5, 'Transfer', 21]
  ];
  const stages = [
    {
      id: '01', section: 'observation-histogram', en: 'Describe the observed data',
      start: '我们先拿到八趟通勤记录。每一行是一趟通勤，路程、是否换乘、用时是这一趟的三个变量。',
      question: '这八趟通勤通常要多久？用时分散吗？',
      steps: [t`先只用用时这一列。相加得 \(112\,\mathrm{min}\)，观察数为 \(8\)，所以样本均值是 \(\bar y=\frac{112\,\mathrm{min}}{8}=14\,\mathrm{min}\)。`, t`八个用时减去各自的共同中心 \(14\,\mathrm{min}\)，偏差平方和为 \(140\,\mathrm{min}^2\)。把这八趟当作样本，样本标准差为 \(s=\sqrt{\frac{140}{8-1}}\,\mathrm{min}\approx4.47\,\mathrm{min}\)。第 8 章会换一个问题，把这八行当作一个已知的小总体。`],
      handoff: '如果现在随机挑一趟，能不能把表里的计数变成事件发生的概率？',
      check: '我知道每一行代表什么，能区分“八趟的平均”和“所有通勤的总体平均”。'
    },
    {
      id: '02', section: 'conditional-denominator', en: 'Turn counts into event probabilities',
      start: t`沿用第 1 章的八行。规定每行被抽中的机会相同，令 \(L\) 为「用时超过 \(14\,\mathrm{min}\)」，令 \(C\) 为「需要换乘」。`,
      question: '随机选一趟，会超过十四分钟吗？已知它要换乘时，这个概率有没有变？',
      steps: [t`全部八行中四行超过阈值，所以 \(P(L)=\frac48=0.5\)。`, t`条件 \(C\) 把分母缩成四趟换乘行，其中三行超过阈值。所以 \(P(L\mid C)=\frac34=0.75\)，而 \(P(L\cap C)=\frac38\)。`],
      handoff: '迟到只是一个事件。若希望同时表达每一种可能用时和它的机会，需要一个随机变量与分布。',
      check: '看到 given、among 或 conditional on，我会先确定分母包含哪些行。'
    },
    {
      id: '03', section: 'outcomes-to-numbers', en: 'Describe all values of a random variable',
      start: t`第 2 章先选一个事件。现在把随机抽中的那一行映成用时 \(Y\)，并把超过阈值的事件映成指示变量 \(I\)。`,
      question: '一次抽取的用时有哪些可能值？怎样用一个函数存下概率？',
      steps: [t`这个教学抽取方案下，八个用时各有概率 \(\frac18\)。于是 \(P(Y=15\,\mathrm{min})=\frac18\)，而 \(P(Y\le15\,\mathrm{min})=\frac58\)。`, t`指示变量 \(I=\mathbf 1\{Y>14\,\mathrm{min}\}\) 只有两种取值。它的期望 \(\mathbb E[I]=P(L)=\frac12\)，所以记成一和零后取平均就能估计比例。`],
      handoff: '表里只记整分钟。若计时器精确到毫秒、结果几乎不重复，如何给区间分配概率？',
      check: '我能解释质量函数在一个点的概率与累积分布到一个点为止的概率。'
    },
    {
      id: '04', section: 'density-as-limit', en: 'Move from probability mass to density',
      start: t`第 3 章用柱子表示离散质量。用 \(T\) 表示更精确的连续用时，先看某个时间段包含多少概率。`,
      question: '为什么连续模型中一个时间点没有概率，但一个很窄的时间段有概率？',
      steps: [t`表里记录 \(13\,\mathrm{min}\) 的那一行占 \(\frac18\)。假设它由 \([12.5,13.5)\,\mathrm{min}\) 内的连续时间四舍五入而来，并把这一份概率均匀分布在该区间。平均密度是 \(\frac{\frac18}{1\,\mathrm{min}}=0.125\,\mathrm{min}^{-1}\)。面积是密度乘区间宽度。`, t`用连续 CDF 从两端相减也得到同一面积：\(P(12.5<T\le13.5)=F_T(13.5)-F_T(12.5)=\frac18\)。这里时间端点以分钟为单位。窄到单个点时，宽度为零。`],
      handoff: '我们现在会描述一个用时。要比较直达与换乘的用时，需要同时保留路线和用时两个变量。',
      check: '我能指出密度的单位、面积的单位，并用图上的面积解释概率。'
    },
    {
      id: '05', section: 'renormalize-condition', en: 'Use joint distributions to compare groups',
      start: t`把第 2 章的条件分母和第 3 章的概率加权合在一起。令 \(D=1\) 表示需要换乘，\(D=0\) 表示直达。比较同一个用时 \(Y\) 在这两种状态下的条件分布。`,
      question: '只看换乘行，平均用时是多少？把两组平均重新合起来能还原什么？',
      steps: [t`换乘组的条件均值为 \(\mathbb E[Y\mid D=1]=\frac{12+15+18+21}{4}\,\mathrm{min}=16.5\,\mathrm{min}\)。直达组为 \(11.5\,\mathrm{min}\)。`, t`两组各占一半，所以 \(\mathbb E[Y]=\frac12(16.5\,\mathrm{min})+\frac12(11.5\,\mathrm{min})=14\,\mathrm{min}\)。组均值必须按各组总体比例合并。`],
      handoff: '条件均值可以用表查。现在把条件改成路程，怎样得到根据路程预测用时的一条直线？',
      check: '给我联合表，我能从一格找到边际、重新标准化出条件分布，最后求条件均值。'
    },
    {
      id: '06', section: 'least-squares-objective', en: 'Predict one variable from another',
      start: t`沿用第 1 章的同一散点与第 5 章的条件均值。指定 \(X\) 是路程，\(Y\) 是用时。用一条线近似「给定路程时的平均用时」。`,
      question: '路程长一公里，用时预测值会改变多少？预测线怎样选？',
      steps: [t`两列分别减去均值 \(\bar x=3\,\mathrm{km}\)、\(\bar y=14\,\mathrm{min}\)。八行交叉乘积之和为 \(40\,\mathrm{km}\cdot\mathrm{min}\)，路程离均值平方和为 \(12\,\mathrm{km}^2\)。`, t`斜率是 \(\hat\beta_1=\frac{40\,\mathrm{km}\cdot\mathrm{min}}{12\,\mathrm{km}^2}\approx3.33\,\mathrm{min}\,\mathrm{km}^{-1}\)。它描述这一批记录拟合出的关系。`],
      handoff: '固定同样路程比较换乘和直达，预测差会等于第 5 章的组均值差吗？',
      check: '我能分辨拟合值、残差和斜率，也能完整说出预测关系的单位。'
    },
    {
      id: '07', section: 'hold-others-fixed', en: 'Separate differences while holding controls fixed',
      start: '第 6 章只有路程。现在把路程与是否换乘同时放进模型，才能比较两趟路程相同、换乘状态不同的记录。',
      question: '换乘组原本平均慢五分钟。对相同路程的两趟，预测差还是五分钟吗？',
      steps: [t`先配对同样的路程。在 \(2\,\mathrm{km}\) 上，换乘比直达多 \(12-10=2\,\mathrm{min}\)。同样比较 \(3\) 与 \(4\,\mathrm{km}\)，差仍是两分钟。直达组每多一公里用时多三分钟，因此表中关系可以写成 \(\hat y=4+3x+2d\)。`, t`换乘组的平均路程是 \(3.5\,\mathrm{km}\)，直达组为 \(2.5\,\mathrm{km}\)。额外的一公里贡献 \(3\,\mathrm{min}\)，所以边际组差为 \((2+3)\,\mathrm{min}=5\,\mathrm{min}\)。`],
      handoff: '这些统计量都用了已经抽到的记录。现在先研究最简单的估计量。如果换一批通勤记录，样本均值会变多少？',
      check: '看到 holding other variables constant，我会写出两条预测式、固定对应变量，再求差。'
    },
    {
      id: '08', section: 'average-cancels', en: 'Measure variation across repeated samples',
      start: t`第 3 章定义了一次抽取的用时 \(Y\)，第 6、7 章定义了由一批观测计算的量。现在重复抽样，观察这些量在不同样本间怎么变。`,
      question: '抽四趟的平均用时，为什么比单趟用时更稳定？',
      steps: [t`把八行等机会、有放回抽取定为原型总体。单趟均值为 \(14\,\mathrm{min}\)，总体方差为 \(\frac{140}{8}\,\mathrm{min}^2=17.5\,\mathrm{min}^2\)。`, t`每个样本由四次独立抽取得到。独立偏差相加的方差是四份，再把总和除以四，方差除以 \(4^2\)，所以 \(\operatorname{Var}(\bar Y)=\frac{4\sigma^2}{4^2}=\frac{\sigma^2}{4}\)。标准差为 \(\sqrt{\frac{17.5}{4}}\,\mathrm{min}\approx2.09\,\mathrm{min}\)。`],
      handoff: '知道样本平均通常会偏离真值多少之后，可以把抽样误差反过来用，求总体平均的区间。',
      check: '我能区分单次数据的离散度和一个估计量的标准误，并说明独立性用在哪里。'
    },
    {
      id: '09', section: 'estimated-scale', en: 'Estimate a population value with a confidence interval',
      start: '现实中我们没有完整总体。现在另做一项百趟通勤的独立抽样，把第 8 章的抽样标准差换成用样本估出的标准误。',
      question: '观察到平均十四分钟后，总体均值可能在哪个范围？',
      steps: [t`假设新样本的 \(n=100\)、\(\bar y=14\,\mathrm{min}\)、\(s=5\,\mathrm{min}\)。均值标准误为 \(\widehat{\operatorname{SE}}(\bar Y)=\frac{5\,\mathrm{min}}{\sqrt{100}}=0.5\,\mathrm{min}\)。`, t`用 \(t_{99,0.025}\approx1.984\) 构造 \(95\%\) 区间，代入得 \(14\pm1.984(0.5)\)，即约 \([13.01,14.99]\,\mathrm{min}\)。长期覆盖率描述的是重复做区间的方法。`],
      handoff: '管理方给了基准十五分钟。我们已经有区间，怎样直接表达数据是否与该基准相容？',
      check: '我能先选参数、标准误和分布，再用完整一句话解释覆盖率。'
    },
    {
      id: '10', section: 'reason-under-null', en: 'Evaluate evidence against a proposed value',
      start: t`沿用第 9 章同一个新样本。均值标准误为 \(0.5\,\mathrm{min}\)。这次给总体均值一个待检验的值 \(15\,\mathrm{min}\)。`,
      question: '如果总体均值真是十五分钟，得到十四分钟或更极端的结果有多难？',
      steps: [t`写 \(H_0:\mu=15\,\mathrm{min}\) 和 \(H_A:\mu\ne15\,\mathrm{min}\)。统计量 \(t=\frac{14-15}{0.5}=-2\)，表示比基准低两个标准误。`, t`双侧 \(p\approx0.0482\)。在 \(5\%\) 的显著水平拒绝原假设。第 9 章的对应 \(95\%\) 区间同样没有包含 \(15\,\mathrm{min}\)。`],
      handoff: '现在把题目顺序打乱。先从英文题干认出目标和已知条件，再决定是做描述、比较、估计还是检验。',
      check: '我能把原假设、备择方向、参考分布、p 值与实际结论连成一段英语。'
    }
  ];

  const index = new Map(stages.map((stage, i) => [stage.id, i]));
  const E = window.StudyMath.escape;
  const M = value => window.StudyMath.text(value, false);
  const link = stage => `#ch-${stage.id}/path`;

  function dataTable() {
    return `<details class="study-data"><summary>查看贯穿十章的八条通勤记录 / The data</summary>
      <div class="table-wrap"><table><caption>八次通勤记录 / Eight trips</caption><thead><tr><th scope="col">趟次<br><span lang="en">Trip</span></th><th scope="col">路程 \\(X\\)<br><span lang="en">Distance</span> \\(\\mathrm{km}\\)</th><th scope="col">路线 \\(D\\)<br><span lang="en">Direct or transfer</span></th><th scope="col">用时 \\(Y\\)<br><span lang="en">Travel time</span> \\(\\mathrm{min}\\)</th></tr></thead><tbody>${records.map(([row, km, route, mins]) => `<tr><th scope="row">${row}</th><td>\\(${km}\\)</td><td>${route === 'Transfer' ? '换乘' : '直达'} · <span lang="en">${route}</span></td><td>\\(${mins}\\)</td></tr>`).join('')}</tbody></table></div><p class="caption">这是便于手算的教学数据。第 9、10 章另用一次一百趟的调查练习推断。</p></details>`;
  }

  function panel(id) {
    const i = index.get(id);
    const stage = stages[i];
    if (!stage) return '';
    const previous = stages[i - 1];
    const next = stages[i + 1];
    return `<section id="study-path" class="study-path"><div class="study-path-heading"><div><p class="caption">贯穿十章的通勤问题</p><h2>${M(stage.question)}</h2><p class="chapter-en" lang="en">${E(stage.en)}</p></div><a class="text-link" href="#path">完整路线</a></div>
      <p>${M(stage.start)}</p><ol class="walkthrough">${stage.steps.map(step => `<li>${M(step)}</li>`).join('')}</ol>${dataTable()}
      <div class="study-path-actions">${previous ? `<a class="secondary" href="${link(previous)}">回看第 ${previous.id} 章的例子</a>` : ''}<a class="secondary" href="#ch-${id}/section-${stage.section}">去本章推导</a></div>
      <p class="handoff"><b>${next ? `第 ${next.id} 章要回答` : '做英文模考前'}</b> ${M(stage.handoff)}</p></section>`;
  }

  function nextStep(id) {
    const i = index.get(id);
    const stage = stages[i];
    if (!stage) return '';
    const next = stages[i + 1];
    return `<aside class="next-study"><h2>进入下一步前</h2><p>${M(stage.check)}</p><p>${M(stage.handoff)}</p><a class="primary" href="${next ? link(next) : '#exam'}">${next ? `继续同一个例子 · 第 ${next.id} 章` : '用英文模考检验'}</a></aside>`;
  }

  function overview() {
    return `<div class="page-head"><p class="eyebrow">LEARNING SEQUENCE</p><h1>用同一个问题学完十章</h1><p>每次只加一个新的工具。先看它回答了哪一个上一步留下的问题，再进对应小节推导。</p></div>${dataTable()}<div class="course-roadmap">${stages.map(stage => `<article class="card"><a href="${link(stage)}" class="path-stage-link"><span class="eyebrow">第 ${stage.id} 章</span><h2>${M(stage.question)}</h2><span lang="en">${E(stage.en)}</span></a><p>${M(stage.handoff)}</p></article>`).join('')}</div>`;
  }

  return { panel, nextStep, overview };
})();
