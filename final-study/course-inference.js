(function () {
  'use strict';

  const t = String.raw;
  const standardPdf = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
  const pdf = (x, mean = 0, sd = 1) => standardPdf((x - mean) / sd) / sd;
  const span = (lo, hi, count = 140) => Array.from({ length: count + 1 }, (_, i) => lo + (hi - lo) * i / count);
  const curve = (fn, lo, hi, count) => span(lo, hi, count).map(x => [x, fn(x)]);
  const fit = (value, digits = 2) => (Math.abs(value) < 0.5 * 10 ** -digits ? 0 : value).toFixed(digits);
  const percent = (value, digits = 1) => fit(100 * value, digits) + '\\%';
  const range = (key, label, min, max, step, value) => ({ key, label, min, max, step, value });
  const select = (key, label, options, value) => ({ key, label, options: options.map(([value, label]) => ({ value, label })), value });
  const line = (data, name, color = 'purple', dashed = false) => ({ kind: 'line', data, name, color, dashed });
  const area = (data, name, color) => ({ kind: 'area', data, name, color });
  const bars = (data, name, color = 'purple') => ({ kind: 'bars', data, name, color });
  const points = (data, name, color = 'purple') => ({ kind: 'points', data, name, color });
  const segments = (data, name, color, width = 2, dashed = false) => ({ kind: 'segments', data, name, color, width, dashed });
  const marker = (x, height, name, color, dashed) => line([[x, 0], [x, height]], name, color, dashed);
  const math = (label, tex, meaning) => ({ label, tex, meaning });
  const guided = (prompt, steps, answer) => ({ prompt, steps, answer });
  const recall = (prompt, answer) => ({ prompt, answer });
  const levels = [['90', '九成置信'], ['95', '九成五置信'], ['99', '九成九置信']];
  const significance = [['10', '显著性一成'], ['5', '显著性百分之五'], ['1', '显著性百分之一']];
  const zCrit = { '90': 1.644854, '95': 1.959964, '99': 2.575829 };

  // Error-function approximation keeps the slider responsive at every input.
  function normalCdf(x) {
    const a = Math.abs(x) / Math.sqrt(2);
    const r = 1 / (1 + 0.3275911 * a);
    const erf = 1 - (((((1.061405429 * r - 1.453152027) * r) + 1.421413741) * r - 0.284496736) * r + 0.254829592) * r * Math.exp(-a * a);
    return (1 + Math.sign(x) * erf) / 2;
  }

  function logGamma(x) {
    const coefficients = [676.5203681218851, -1259.1392167224028, 771.3234287776531, -176.6150291621406, 12.507343278686905, -0.13857109526572012, 9.984369578019572e-6, 1.5056327351493116e-7];
    const y = x - 1;
    const s = coefficients.reduce((sum, coefficient, i) => sum + coefficient / (y + i + 1), 0.9999999999998099);
    const u = y + 7.5;
    return 0.5 * Math.log(2 * Math.PI) + (y + 0.5) * Math.log(u) - u + Math.log(s);
  }

  function studentPdf(df) {
    const logConstant = logGamma((df + 1) / 2) - logGamma(df / 2) - 0.5 * Math.log(df * Math.PI);
    return x => Math.exp(logConstant - (df + 1) * Math.log1p(x * x / df) / 2);
  }

  function studentCdf(stat, density) {
    const steps = 144;
    const h = Math.abs(stat) / steps;
    let sum = density(0) + density(Math.abs(stat));
    for (let step = 1; step < steps; step++) {
      sum += (step % 2 ? 4 : 2) * density(step * h);
    }
    return Math.max(0, Math.min(1, 0.5 + Math.sign(stat) * sum * h / 3));
  }

  function studentCritical(level, density) {
    let lo = 0;
    let hi = 16;
    for (let step = 0; step < 26; step++) {
      const midpoint = (lo + hi) / 2;
      if (studentCdf(midpoint, density) > level) hi = midpoint;
      else lo = midpoint;
    }
    return (lo + hi) / 2;
  }

  function binomial(n, p) {
    let mass = (1 - p) ** n;
    return Array.from({ length: n + 1 }, (_, k) => {
      const entry = [k / n, mass];
      mass *= (n - k) / (k + 1) * p / (1 - p);
      return entry;
    });
  }

  function seededNormal(seed) {
    let state = seed;
    const uniform = () => {
      state = (state * 16807) % 2147483647;
      return state / 2147483647;
    };
    return () => Math.sqrt(-2 * Math.log(uniform())) * Math.cos(2 * Math.PI * uniform());
  }

  function summarize(values) {
    const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
    const sd = Math.sqrt(values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (values.length - 1));
    return { mean, sd };
  }

  window.CourseUnits = window.CourseUnits || [];

  window.CourseUnits.push({
    id: '08',
    title: '从重复抽样到标准误',
    english: 'Estimation and sampling distributions',
    intro: t`如果同一份调查交给不同的人独立执行，得到的均值、失业率和回归斜率会怎样变？这章把估计规则本身视为随机变量。你将分清真值、估计值和抽样波动，并学会从样本量预测精度。`,
    goals: [
      t`区分总体、样本、参数、估计量和观测到的估计值。`,
      t`从独立观测的加权和推出估计量的期望和方差。`,
      t`在二项分布、大样本正态近似和回归斜率标准误之间选择。`
    ],
    sections: [
      {
        id: 'what-random',
        title: '参数固定，抽中的数据和估计值变化',
        hook: t`如果同一城市的两项就业调查给出不同失业率，百分比不同是因为城市变了，还是因为抽到的人不同？`,
        paragraphs: [
          t`先划分总体和样本。目标总体是你想回答问题的人或单位，样本是实际观察到的那部分。估失业率时，目标分母是劳动力，也就是就业者加上正在积极找工作的人。把没有积极找工作的人放进分母会改变要估计的问题。`,
          t`设总体均值是 \(\mu\)。它是固定而未知的参数。抽样前，\(X_1,\ldots,X_n\) 代表各个位置可能抽到的随机值，\(\bar X\) 是用这些值定义的估计量。抽样后有了具体观测 \(x_1,\ldots,x_n\)，\(\bar x\) 是一个固定的估计值。`,
          t`想象重复整个调查，每次重新抽 \(n\) 个观测并只保留一个 \(\bar x\)。这批可能的估计值及其概率构成抽样分布。单个样本的直方图显示个体差异，抽样分布的直方图显示估计的不确定性。两张图的横轴可能单位相同，但每个点的含义不同。`,
          t`课内推导使用独立同分布抽样。独立控制观测之间的信息重合，同分布保证每个抽样位置代表同一总体。如果未回应调查的人恰好更不容易就业，增加样本也未必会消除偏差。有限总体中若无放回抽取的比例很高，还需要考虑抽样依赖。`
        ],
        math: [
          math('估计规则', t`\bar X=\frac1n\sum_{i=1}^n X_i`, t`公式对每一组可能抽样都适用。实际均值 \(\bar x\) 是这条规则对一组数据的输出。`),
          math('无偏性', t`\mathbb E[\hat\theta]=\theta`, t`在指定重复抽样机制下，估计量的中心恰是目标参数。某一次的估计值仍可能偏高或偏低。`)
        ],
        figure: {
          title: '换一批人，真均值和估计值分别怎样动？',
          caption: t`先预测换样本会移动哪两个标记。拖动抽样编号，再增加每次的样本量。底排是抽中的观测，高处的方位标记是该样本的均值。`,
          controls: [range('sample', '抽样编号', 1, 18, 1, 3), range('n', '每批观测个数', 4, 36, 4, 8)],
          build(v) {
            const n = Number(v.n);
            const next = seededNormal(701 + 331 * Number(v.sample));
            const observations = Array.from({ length: n }, () => 50 + 10 * next());
            const { mean } = summarize(observations);
            return {
              x: [10, 90], y: [0, 1], xLabel: '观测及均值', yLabel: '标记位置', yTicks: [],
              series: [
                marker(50, 0.92, '固定的总体均值', 'teal', true),
                points(observations.map((x, i) => [x, 0.16 + (i % 3) * 0.075]), '这一次抽到的观测', 'blue'),
                points([[mean, 0.72]], '这一次的估计值', 'purple')
              ],
              summary: t`本次从均值为 \(\mu=50\) 的总体抽出 \(n=${n}\) 个观测，得到 \(\bar x=${fit(mean)}\)。换一次调查，青色真值线固定，紫色估计点可能左右移动。`
            };
          }
        },
        guided: guided(t`问卷记录 \(\text{110}\) 人就业、\(\text{10}\) 人未就业且正在找工作，另有 \(\text{30}\) 人未就业且不找工作。用它估计失业率，分母是谁？`, [
          t`目标是劳动力中的失业比例。正在找工作且未就业的人计入失业分子。`,
          t`就业者与失业者都属于劳动力。用 \(\text{110}+\text{10}=\text{120}\) 作分母。`
        ], t`估计值为 \(\hat p=\tfrac{10}{120}\approx 8.33\%\)。\(\tfrac{10}{150}\) 回答的是另一个关于全部受访者的问题。`),
        recall: recall(t`不同样本算出的估计值不一样，能直接说明估计量有偏吗？`, t`不能。无偏性比较的是多次重复抽样的期望和真值。即使无偏，单次样本也有波动。`)
      },
      {
        id: 'average-cancels',
        title: '为什么取平均会缩小波动',
        hook: t`设全城通勤时间的平均值是 \(\mu\)，一天抽两个人。为什么两人平均值通常比随便一个人的通勤时间更靠近 \(\mu\)？先把每个人离总体中心有多远写出来。`,
        paragraphs: [
          t`总体是我们关心的所有通勤者。\(X\) 是从这个总体随机抽一个人时的通勤时间，单位是分钟。总体均值 \(\mu=\mathbb E[X]\) 是固定真值，\(\sigma^2=\operatorname{Var}(X)\) 是个体通勤时间的方差。抽样前，\(X_1\) 和 \(X_2\) 是第一、第二个位置可能拿到的时间。独立同分布时，每个位置都服从与 \(X\) 相同的分布，但两人的时间可以不同。`,
          t`抽中具体通勤者后，我们才有观测值 \(x_1,x_2\)。例如 \(\mu=20\) 分钟，抽到 \(x_1=14\)、\(x_2=26\) 分钟，得到样本均值 \(\bar x=20\) 分钟。另一次抽中两人都长于 \(20\) 分钟，均值也会偏高。我们要解释的是重复抽样的典型波动，而非每一次的偏差一定抵消。`,
          t`把每个时间拆成总体中心和有符号偏差 \(D_i=X_i-\mu\)。那么 \(\bar X-\mu\) 就是各个 \(D_i\) 的平均。\(D_i\) 允许正负，同一批次中既可能互相抵消，也可能同向叠加。方差计算的是平均偏差平方的期望，因此要展开平方，处理两种情况各出现多少。`,
          t`先算两个人。展开 \((D_1+D_2)^2\)，得到两个个体平方与交叉项 \(2D_1D_2\)。独立且各项偏差期望为零时，\(\mathbb E[D_1D_2]=\mathbb E[D_1]\mathbb E[D_2]=0\)。这条交叉项长期为零。两个个体平方各贡献 \(\sigma^2\)，平均时乘 \(\tfrac{1}{2}\) 的权重在平方后变成 \(\tfrac{1}{4}\)，所以均值方差是 \(\tfrac{\sigma^2}{2}\)。`,
          t`有 \(n\) 个独立观测时，所有两两交叉项的期望也为零，\(n\) 个平方项贡献 \(n\sigma^2\)，再乘每项权重平方 \(\tfrac{1}{n^2}\) 得到 \(\tfrac{\sigma^2}{n}\)。方差以分钟平方计。开平方取回分钟，才得到均值的抽样标准差 \(\tfrac{\sigma}{\sqrt n}\)。如果个体标准差为 \(12\) 分钟，\(n=4\) 时均值抽样标准差为 \(6\) 分钟，\(n=16\) 时为 \(3\) 分钟。样本量乘四对应方差除四、标准差除二。`,
          t`若两个人的时间受同一场暴雨影响，他们可能同长同短。此时 \(\mathbb E[D_1D_2]\) 可以为正，均值方差会大于独立时的结果。如果把同一个人的时间记录两遍，则 \(X_2=X_1\)，均值就是原测量值，波动不会减少。一条有效的新观测应增加新的信息。`,
          t`加权平均也能无偏。只要各个观测均值为 \(\mu\)，权重之和等于 \(1\)，平均的期望就是 \(\mu\)。在独立且个体方差相同的条件下，偏向一个观测会同时放大它的噪声，等权平均因此具有更小的抽样方差。`
        ],
        math: [
          math('把平均偏差写开', t`\bar X-\mu=\frac1n\sum_{i=1}^n(X_i-\mu)=\frac1n\sum_{i=1}^n D_i`, t`每个 \(D_i\) 的期望为零，平均偏差的期望也为零。\(\bar X\) 在重复抽样中以 \(\mu\) 为中心。`),
          math('两人情形：展开平方', t`\begin{aligned}
            \operatorname{Var}(\bar X)
              &=\mathbb E\!\left[\left(\frac{D_1+D_2}{2}\right)^2\right]\\
              &=\frac{\mathbb E[D_1^2]+\mathbb E[D_2^2]+2\mathbb E[D_1D_2]}{4}\\
              &=\frac{2\sigma^2+2\operatorname{Cov}(X_1,X_2)}{4}
            \end{aligned}`, t`分母 \(4\) 来自平均权重的平方。独立时最后的协方差是零。同一个值被重复记录时，协方差是 \(\sigma^2\)。`),
          math('推广到 n 个独立观测', t`\begin{aligned}
            \operatorname{Var}(\bar X)
              &=\frac{\sum_{i=1}^n\mathbb E[D_i^2]}{n^2}
                =\frac{n\sigma^2}{n^2}=\frac{\sigma^2}{n}\\
            \operatorname{sd}(\bar X)
              &=\sqrt{\frac{\sigma^2}{n}}=\frac{\sigma}{\sqrt n}
            \end{aligned}`, t`平方和需要两个条件。相同的个体方差让平方项贡献一样多，零交叉协方差让剩余项消失。个体方差 \(\sigma^2\) 与均值抽样方差是不同对象。`),
          math('权重偏向某一个观测', t`\operatorname{Var}\!\big(w X_1+(1-w)X_2\big)=[w^2+(1-w)^2]\sigma^2`, t`这里假定两个观测独立且方差相同。若 \(w=\tfrac34\)，系数平方和是 \(\tfrac{9}{16}+\tfrac{1}{16}=\tfrac58\)。等权只有 \(\tfrac12\)，因此等权更稳定。`)
        ],
        figure: {
          title: '平均减少了多少噪声？试着让两次观测同涨同跌',
          caption: t`先令两人的时间独立，把权重从 \(\tfrac45\) 调到 \(\tfrac12\)。预测曲线会变窄还是变宽。再将相关系数从 \(0\) 提高到 \(1\)，看平均与单次观测的波动如何接近。`,
          controls: [
            range('w', '第一项的权重', 0, 1, 0.05, 0.8),
            range('rho', '两项观测的相关系数', 0, 1, 0.05, 0),
            range('sigma', '个体总体标准差（分钟）', 4, 12, 1, 8)
          ],
          build(v) {
            const w = Number(v.w);
            const rho = Number(v.rho);
            const sigma = Number(v.sigma);
            const balanced = sigma / Math.sqrt(2);
            const weighted = sigma * Math.sqrt(w ** 2 + (1 - w) ** 2 + 2 * w * (1 - w) * rho);
            const h = pdf(0, 0, balanced) * 1.12;
            return {
              x: [-35, 35], y: [0, h], xLabel: '相对总体均值的偏差（分钟）', yLabel: '概率密度',
              series: [
                line(curve(x => pdf(x, 0, sigma), -35, 35), '单个观测', 'orange', true),
                line(curve(x => pdf(x, 0, balanced), -35, 35), '独立观测的等权平均', 'teal', true),
                line(curve(x => pdf(x, 0, weighted), -35, 35), '当前权重与相关性的平均', 'purple')
              ],
              summary: t`个体标准差 \(\sigma=${fit(sigma)}\) 分钟。独立等权均值的抽样标准差为 \(${fit(balanced)}\) 分钟。当前两项权重是 \(${fit(w)}\) 与 \(${fit(1 - w)}\)，相关系数为 \(\rho=${fit(rho)}\)，均值的抽样标准差为 \(${fit(weighted)}\) 分钟。图采用联合正态模型。`
            };
          }
        },
        guided: guided(t`个体通勤时间的标准差是 \(12\) 分钟。分别算两个独立观测的平均、同一观测复制两遍的平均。它们的抽样方差和标准差是多少？`, [
          t`个体方差是 \(12^2=144\) 分钟平方。两个独立值的平均使用 \(\tfrac{144+144}{4}=72\) 分钟平方。`,
          t`标准差开平方，\(\sqrt{72}\approx8.49\) 分钟。每次的平均仍可离中心超过 \(8.49\) 分钟。`,
          t`复制一个值时交叉协方差是 \(144\) 分钟平方。方差是 \(\tfrac{144+144+2\cdot144}{4}=144\) 分钟平方，标准差回到 \(12\) 分钟。`
        ], t`独立均值的抽样方差是 \(72\,\mathrm{min}^2\)，标准差约 \(8.49\,\mathrm{min}\)。复制观测得到 \(144\,\mathrm{min}^2\) 与 \(12\,\mathrm{min}\)，没有增加独立信息。`),
        recall: recall(t`为什么 \(\mathbb E[\bar X]=\mu\) 的证明不需要独立，但均值方差公式的推导需要独立？`, t`期望可以逐项相加。平方会出现相乘的偏差，独立保证这些交叉项的期望为零。`)
      },
      {
        id: 'proportion-discrete',
        title: '样本比例是把成功记为一的平均',
        hook: t`如果真实退货率是 \(20\%\)，只抽三单，样本退货比例可以恰好等于 \(20\%\) 吗？`,
        paragraphs: [
          t`为每个订单定义指标 \(X_i\)，退货为 \(1\)，否则为 \(0\)。总和 \(K=\sum X_i\) 是退货个数。除以 \(n\) 后得到样本比例 \(\hat p=\tfrac{K}{n}=\bar X\)。独立、相同成功率 \(p\) 时，\(K\) 满足二项分布。`,
          t`它的支持集为 \(0,\tfrac{1}{n},\ldots,1\)。小样本时，许多比例根本不可取，必须先将问题翻译成整数计数。例如 \(n=3\) 时，\(\hat p>0.20\) 就是 \(K\ge 1\)，可从 \(K=0\) 的概率使用补集。`,
          t`一条典型的抽样分布图把每次抽出的比例画在横轴上，纵轴放该比例占所有可能样本的概率。增加 \(n\) 后，比例的间隔 \(\tfrac{1}{n}\) 变小，质量集中。若总体 \(p\) 很低，少量观测时最常见的结果仍可能是一个成功也没抽到。`,
          t`模拟会近似这张图。先指定 \(p\) 和 \(n\)，对一组样本反复模拟 \(n\) 次独立成败、算一个比例，再重复整组过程。模拟次数越多，图形越接近给定 \(n,p\) 的理论分布。改变模拟次数与改变每组样本量带来不同变化。`
        ],
        math: [
          math('完整抽样分布', t`\mathbb P(\hat p=\tfrac{k}{n})=\binom nkp^k(1-p)^{n-k}`, t`给定 \(n\)、\(p\) 且观测独立，可逐个计算 \(k=0,\ldots,n\)。`),
          math('中心与离散程度', t`\mathbb E[\hat p]=p,\quad \operatorname{sd}(\hat p)=\sqrt{\frac{p(1-p)}{n}}`, t`单个 \(\{0,1\}\) 观测的方差为 \(p(1-p)\)，取平均后再除以 \(n\)。`)
        ],
        figure: {
          title: '看见小样本的离散格点',
          caption: t`先令总体比例较低，并预测什么样本最常见。增加每组观测个数，看格点与分布宽度怎样改变。紫色柱的高度就是该样本比例的概率。`,
          controls: [range('n', '每组样本量', 3, 75, 1, 8), range('p', '总体成功比例', 0.05, 0.95, 0.05, 0.2)],
          build(v) {
            const n = Number(v.n);
            const p = Number(v.p);
            const data = binomial(n, p);
            const max = Math.max(...data.map(([, mass]) => mass));
            const likely = data.reduce((best, entry) => entry[1] > best[1] ? entry : best, data[0])[0];
            return {
              x: [-0.04, 1.04], y: [0, max * 1.19], xLabel: '样本成功比例', yLabel: '概率质量', xTicks: [0, 0.25, 0.5, 0.75, 1],
              series: [{ ...bars(data, '恰好该比例的概率'), width: 0.8 / n }, marker(p, max * 1.12, '总体比例', 'teal', true)],
              summary: t`\(n=${n}\)，总体成功比例 \(p=${fit(p)}\)。相邻格点相隔 \(\tfrac{1}{n}\approx ${fit(1 / n, 3)}\)。抽样标准差为 \(${fit(Math.sqrt(p * (1 - p) / n), 3)}\)，一个概率最大的格点是 \(\hat p=${fit(likely, 3)}\)。`
            };
          }
        },
        guided: guided(t`总体退货率 \(p=0.20\)。独立抽取 \(n=3\) 单，写出 \(\hat p\) 的完整分布并求至少一单退货的概率。`, [
          t`当 \(K=0,1,2,3\) 时，\(\hat p\) 分别为 \(0,\tfrac13,\tfrac23,1\)。`,
          t`二项系数分别是 \(1,3,3,1\)。相应概率是 \(0.512,0.384,0.096,0.008\)，四项之和为 \(1\)。`,
          t`至少一单退货和完全没有退货互补。直接从 \(1\) 减去第一格。`
        ], t`\(\mathbb P(K\ge1)=1-0.512=0.488\)。`)
      },
      {
        id: 'central-limit',
        title: '抽样分布为什么越来越像钟形',
        hook: t`每笔支出都严重右偏，很多笔的平均支出还能用正态表吗？要先弄清标准化的是谁。`,
        paragraphs: [
          t`均值的期望和方差式对任何 \(n\) 成立，只要抽样独立同分布、有有限方差。它们给中心和宽度，分布的形状还需要额外信息。如果总体正态，独立正态观测的线性组合仍是正态，\(\bar X\) 对任意 \(n\) 都精确正态。`,
          t`如果总体并非正态，中心极限定理仍让标准化后的均值趋向标准正态。把 \(Z=\tfrac{\bar X-\mu}{\tfrac{\sigma}{\sqrt n}}\) 理解为“均值超出真均值几个抽样标准差”。随机的极端个体在许多独立抽样中被平均，标准化后钟形逐渐出现。`,
          t`区分三个尺度。个体用 \(\sigma\)，均值用 \(\tfrac{\sigma}{\sqrt n}\)，算出来的 \(z\) 没有单位。比较两个小数概率时，先在横轴上把界点标准化，再用左尾累计的差来算中间面积。`,
          t`样本够大是近似质量的条件，\(n\ge30\) 只是均值情形的经验。重尾或极度偏态时需要更大样本。对于比例，检查 \(np\) 与 \(n(1-p)\) 都有足够个数。重复抽样仍然不解决漏样、系统性测量误差或选择偏差。`
        ],
        math: [
          math('标准化均值', t`Z_n=\frac{\bar X-\mu}{\tfrac{\sigma}{\sqrt n}}\ \xrightarrow{d}\ N(0,1)`, t`大样本下用标准正态概率近似。总体已正态时，箭头可替换为对任意样本量的精确分布。`)
        ],
        figure: {
          title: '把右偏总体的均值分布和正态近似叠在一起',
          caption: t`先把样本量调到 \(1\)，紫线就是总体密度。预测增大样本时近似在哪些地方变好，再把样本量调大。注意个体分布本身并没有改变。`,
          controls: [range('n', '构成每个均值的观测数', 1, 60, 1, 4)],
          build(v) {
            const n = Number(v.n);
            const sd = 1 / Math.sqrt(n);
            const constant = n * Math.log(n) - logGamma(n);
            const exact = x => x <= 0 ? (x === 0 && n === 1 ? 1 : 0) : Math.exp(constant + (n - 1) * Math.log(x) - n * x);
            const approx = x => pdf(x, 1, sd);
            const max = Math.max(exact((n - 1) / n), approx(1)) * 1.15;
            return {
              x: [-0.3, 3.3], y: [0, max], xLabel: '样本均值', yLabel: '概率密度',
              series: [
                line(curve(exact, 0, 3.3), '真实抽样密度', 'purple'),
                line(curve(approx, -0.3, 3.3), '正态近似', 'teal', true),
                marker(1, max * 0.96, '共同中心', 'blue', true)
              ],
              summary: t`总体是一边长尾的指数分布，\(\mu=\sigma=1\)。此时 \(n=${n}\)，抽样标准差 \(\tfrac{1}{\sqrt{${n}}}\approx ${fit(sd, 3)}\)。虚线使用同一中心和标准差，样本量越大通常越贴近实线。`
            };
          }
        },
        guided: guided(t`单次观测右偏，\(\mu=75,\sigma=18\)。独立抽 \(n=81\) 个观测，近似求 \(\mathbb P(72<\bar X<77)\)。`, [
          t`对均值使用抽样标准差 \(\tfrac{18}{\sqrt{81}}=2\)，中心仍为 \(75\)。`,
          t`界点变成 \(z_{\rm low}=\tfrac{72-75}{2}=-1.5\)，\(z_{\rm high}=\tfrac{77-75}{2}=1\)。`,
          t`中间面积为 \(\Phi(1)-\Phi(-1.5)\approx0.8413-0.0668\)。`
        ], t`所求概率约为 \(0.7745\)。`)
      },
      {
        id: 'slope-uncertainty',
        title: '回归斜率也有抽样分布',
        hook: t`两份研究都有同样多的人，为什么一份能更清楚地估计教育和薪资的斜率？横坐标的跨度也在提供信息。`,
        paragraphs: [
          t`在简单回归里，将 \(y_i=\beta_0+\beta_1x_i+u_i\) 代入 OLS 斜率公式，围绕 \(\bar x\) 的加权会消掉截距，把 \(\beta_1\) 留下，再加上由误差 \(u_i\) 产生的加权波动。我们因而可以把斜率看成真斜率加噪声。`,
          t`给定横坐标，若误差条件均值为零、互不相关且方差相同，噪声项的标准差是 \(\tfrac{\sigma_u}{\sqrt{\sum_i(x_i-\bar x)^2}}\)。当 \(x_i\) 都挤在一小块，直线略微旋转仍可能符合数据，分母小，斜率就难估。`,
          t`分子是给定横坐标后未解释的垂直波动。结果越分散，同样的斜率变化越难与噪声区分。增大样本、增加横坐标信息量、减少剩余噪声，是公式中能提高精度的途径。加入控制项有时减少剩余噪声，也可能很强地解释目标 \(x\)，多元回归需要看目标变量剩余变异。`,
          t`抽样波动小与能否解释为因果是两个问题。若家庭背景同时影响教育与收入且同教育相关，增加数据可能得到很精确的关联，却仍无法隔离教育的因果作用。`
        ],
        math: [
          math('真斜率与误差的贡献', t`\hat\beta_1=\beta_1+\frac{\sum_i(x_i-\bar x)u_i}{\sum_i(x_i-\bar x)^2}`, t`条件于样本的横坐标，这些系数是固定权重。误差的条件均值决定抽样中心。`),
          math('同方差下的抽样标准差', t`\operatorname{sd}(\hat\beta_1\mid x)=\frac{\sigma_u}{\sqrt{(n-1)s_x^2}}`, t`\(s_x\) 是横坐标样本标准差，分母与 \(\sqrt{\sum_i(x_i-\bar x)^2}\) 相同。`)
        ],
        figure: {
          title: '给定横坐标设计时，哪些变化缩窄斜率分布？',
          caption: t`先只修改横坐标标准差，再改误差标准差。预测哪个变化让同一个真斜率周围的估计更集中。两条曲线使用正态误差，虚线提供初始对照。`,
          controls: [range('n', '观测个数', 8, 100, 4, 28), range('xs', '横坐标样本标准差', 1, 6, 0.25, 2), range('us', '误差总体标准差', 1, 8, 0.5, 4)],
          build(v) {
            const n = Number(v.n);
            const xs = Number(v.xs);
            const us = Number(v.us);
            const sd = us / (Math.sqrt(n - 1) * xs);
            const initial = 4 / (Math.sqrt(27) * 2);
            const ymax = Math.max(pdf(1, 1, sd), pdf(1, 1, initial)) * 1.13;
            return {
              x: [-4, 6], y: [0, ymax], xLabel: '估计出的回归斜率', yLabel: '概率密度',
              series: [
                line(curve(x => pdf(x, 1, initial), -4, 6, 220), '初始数据规模与波动', 'teal', true),
                line(curve(x => pdf(x, 1, sd), -4, 6, 260), '当前斜率抽样分布', 'purple')
              ],
              summary: t`真斜率为 \(\beta_1=1\)，当前斜率抽样标准差是 \(\frac{${fit(us)}}{\sqrt{${n - 1}}\cdot ${fit(xs)}}\approx ${fit(sd, 3)}\)。改变噪声和横坐标跨度会改变宽度，设定中的真斜率保持不变。`
            };
          }
        }
      },
      {
        id: 'sd-versus-se',
        title: '标准误是拿样本估计抽样的宽度',
        hook: t`公式里出现了 \(\sigma\)、\(s\)、\(\operatorname{sd}(\bar X)\) 和 \(\operatorname{SE}(\bar x)\)。遇到题目先画出它们各在描述谁。`,
        paragraphs: [
          t`总体标准差 \(\sigma\) 量化单个观测偏离总体均值的典型尺度，样本标准差 \(s\) 用样本估计这个尺度。若关心的是样本均值而非一个人，理论上的宽度是 \(\tfrac{\sigma}{\sqrt n}\)。用 \(\tfrac{s}{\sqrt n}\) 代替未知的宽度，得到标准误。`,
          t`比例也一样。已知总体模型，例如题目给真成功率 \(p\)，可直接算 \(\operatorname{sd}(\hat p)\)。若只知道样本，使用 \(\hat p(1-\hat p)\) 代替 \(p(1-p)\)。下一章用这种估计量构造区间，检验时还会利用原假设给出的 \(p_0\)。`,
          t`回归表列出每个系数的标准误。它结合了残差的波动和横坐标的有效变异，和残差的样本标准差属于不同量。把任意单行回归数字写对单位，再确定题目是在问一个人的结果、某个拟合误差，还是一个估计系数的精度。`
        ],
        math: [
          math('均值标准误', t`\operatorname{SE}(\bar x)=\frac{s}{\sqrt n}`, t`用观测到的 \(s\) 估计均值的抽样标准差。`),
          math('比例标准误', t`\operatorname{SE}(\hat p)=\sqrt{\frac{\hat p(1-\hat p)}{n}}`, t`比例区间使用 \(\hat p\) 的波动估计。原假设给出 \(p_0\) 时要区分检验分母。`),
          math('简单回归标准误', t`\operatorname{SE}(\hat\beta_1)=\frac{\hat\sigma_u}{\sqrt{\sum_i(x_i-\bar x)^2}}`, t`本课的同方差公式用残差来估计未知的 \(\sigma_u\)。`)
        ],
        recall: recall(t`你拿到一份 \(n=100\) 的调查，\(s=30\)。这两个数各说明什么？`, t`\(30\) 概括样本中个体的离散程度，\(\tfrac{30}{\sqrt{100}}=3\) 是对样本均值跨样本波动的估计。`)
      }
    ],
    takeaway: [
      t`估计量的分布来自重复抽样，每个样本贡献一个估计值。`,
      t`均值和比例估得更准的速度通常是 \(\tfrac{1}{\sqrt n}\)，只增加样本不会自动去掉偏差。`,
      t`从题意先决定随机变量是一个观测、一个样本的统计量，还是回归系数，再选对应的标准差。`
    ],
    worked: guided(
      t`已知总体支持率 \(p=0.40\)。独立抽 \(100\) 人。先求样本比例大致超过 \(0.48\) 的概率，再解释如果不知道 \(p\)，实际有 \(48\) 人支持时该怎么算标准误。忽略连续性校正。`,
      [
        t`\(\hat p\) 是 \(100\) 个 Bernoulli 变量的平均，中心为 \(0.40\)，抽样标准差为 \(\sqrt{\tfrac{0.4\cdot0.6}{100}}\approx0.0490\)。`,
        t`已知模型下，阈值对应 \(z=\tfrac{0.48-0.40}{0.0490}\approx1.63\)。右尾面积 \(1-\Phi(1.63)\approx0.0516\)。`,
        t`实际调查若没有已知真值，样本比例是 \(\tfrac{48}{100}=0.48\)，用它估波动。`
      ],
      t`理论右尾概率约为 \(5.16\%\)。未知总体时，以 \(\sqrt{\tfrac{0.48\cdot0.52}{100}}\approx0.0500\) 作为样本比例的标准误。`
    )
  });

  window.CourseUnits.push({
    id: '09',
    title: '从抽样波动到置信区间',
    english: 'Confidence intervals',
    intro: t`同一个总体会给出不同的样本均值。把这一现象反过来，就能根据当前估计构造一个覆盖真值的范围。你将从概率不等式推导区间，选择 \(Z\) 或 \(t\)，并用重复抽样理解覆盖率。`,
    goals: [
      t`把标准化分布的中央面积反解成参数区间。`,
      t`为均值、比例和回归系数选对标准误、临界值与自由度。`,
      t`解释覆盖率与区间宽度，按目标误差限规划样本。`
    ],
    sections: [
      {
        id: 'invert-pivot',
        title: '先把抽样误差框住，再解出真均值',
        hook: t`我们不知道总体均值。为什么一个关于标准化随机变量的概率等式能给它划出范围？`,
        paragraphs: [
          t`设测量结果独立、总体正态，且总体标准差 \(\sigma\) 已知。从第八章得到 \(\bar X\) 的中心是 \(\mu\)，波动尺度为 \(\tfrac{\sigma}{\sqrt n}\)。将样本均值相对真值的偏差换成标准差单位，\(Z=\tfrac{\bar X-\mu}{\tfrac{\sigma}{\sqrt n}}\) 服从同一个标准正态分布，无须知道 \(\mu\) 就能查 \(Z\) 的表。`,
          t`希望中间面积是 \(1-\alpha\)，就让两尾各留出 \(\tfrac{\alpha}{2}\)。例如中间 \(95\%\) 对应界点 \(\pm1.96\)。把 \(-1.96\le\tfrac{\bar X-\mu}{\tfrac{\sigma}{\sqrt n}}\le1.96\) 乘回尺度，再以 \(\mu\) 为中心重新排列不等式。`,
          t`所得下限是 \(\bar X-1.96\tfrac{\sigma}{\sqrt n}\)，上限是 \(\bar X+1.96\tfrac{\sigma}{\sqrt n}\)。抽到数据后，将 \(\bar X\) 换成具体样本均值 \(\bar x\)。半宽叫误差限或误差界（margin of error）。同一推导适用于其他中央面积，只需要调整分位点。`,
          t`注意单位如何逐步还原。标准化的 \(Z\) 和 \(z^\star\) 都没有单位。若原始时间以分钟计，\(\operatorname{sd}(\bar X)\) 以分钟计，所以 \(M=z^\star\operatorname{sd}(\bar X)\) 也以分钟计。最后可以用 \(M\) 加减同样以分钟计的 \(\bar x\)。`
        ],
        math: [
          math('中央事件', t`\mathbb P(-z_{\tfrac{\alpha}{2}}\le Z\le z_{\tfrac{\alpha}{2}})=1-\alpha`, t`\(z_{\tfrac{\alpha}{2}}\) 是右尾面积为 \(\tfrac{\alpha}{2}\) 的正临界值。`),
          math('把不等式从标准尺度换回原单位', t`\begin{aligned}
            -z^\star\le Z\le z^\star
              &\iff -M\le\bar X-\mu\le M\\
              &\iff \bar X-M\le\mu\le\bar X+M
          \end{aligned}`, t`第一步乘回 \(\tfrac{\sigma}{\sqrt n}>0\)，令 \(M=z^\star\tfrac{\sigma}{\sqrt n}\)。第二步分别移项，把固定参数 \(\mu\) 写在两个样本端点之间。两式是同一事件，保留原来的概率 \(1-\alpha\)。`)
        ],
        figure: {
          title: '中央面积扩大时，两道临界线移向哪里？',
          caption: t`先预测从 \(90\%\) 切换到 \(99\%\) 时两端的变化。查看中央面积变宽后，想想原单位区间的半宽会怎样变。`,
          controls: [select('level', '置信水平', levels, '95'), range('sd', '已知的均值抽样标准差', 0.5, 4, 0.25, 2)],
          build(v) {
            const z = zCrit[String(v.level)];
            const sd = Number(v.sd);
            const margin = z * sd;
            return {
              x: [-4, 4], y: [0, 0.46], xLabel: '标准化抽样误差', yLabel: '概率密度', xTicks: [-4, -2, 0, 2, 4],
              series: [
                area(curve(standardPdf, -z, z), '中央覆盖面积', 'purple'),
                line(curve(standardPdf, -4, 4), '标准正态密度', 'blue'),
                segments([[-z, 0, -z, standardPdf(-z)], [z, 0, z, standardPdf(z)]], '两端临界点', 'orange', 2.5)
              ],
              summary: t`置信水平为 \(${v.level}\%\)，每个尾的面积为 \(${percent((1 - Number(v.level) / 100) / 2)}\)。临界线是 \(\pm ${fit(z, 3)}\)。若 \(\operatorname{sd}(\bar X)=${fit(sd)}\)，误差限为 \(${fit(margin)}\)。`
            };
          }
        },
        guided: guided(t`总体正态，已知 \(\sigma=12\)。独立抽 \(n=36\) 个值，\(\bar x=54\)。构造 \(90\%\) 均值置信区间。`, [
          t`因总体标准差已知，在标准正态曲线取 \(90\%\) 中央面积，每端留 \(0.05\)，用 \(z_{0.05}\approx1.645\)。`,
          t`抽样标准差为 \(\tfrac{12}{\sqrt{36}}=2\)，于是误差限是 \(1.645\cdot2=3.29\)。`
        ], t`区间为 \([54-3.29,\ 54+3.29]=[50.71,\ 57.29]\)。`)
      },
      {
        id: 'read-coverage',
        title: '覆盖率是算法长期命中真值的比例',
        hook: t`如果连续做这些调查，你会错过真值多少次？一张抽样后的区间和造区间的程序是不同对象。`,
        paragraphs: [
          t`在频率学推断里，真值 \(\mu\) 是固定的。随机的是抽样产生的区间中心和宽度。重复独立抽样时，有些计算出的范围跨过真值，有些从真值的一边漏掉。长期命中次数除以重复次数才对应置信水平。`,
          t`拿到一次样本之后，其上下限已经确定。可以说“按这一方法，我们对这个范围有 \(95\%\) 的置信度”。解释这句话时要说出覆盖率属于重复抽样的算法，也要说出对象是总体参数。区间不意味着这个范围内有 \(95\%\) 的个体值。`,
          t`图中只画少数次实验，覆盖的实际比例可能低于或高于设定水平。增加用来观察覆盖的重复次数，经验覆盖率会更稳定；增加每次调查的样本量，通常缩窄每条区间。这两个实验动作针对不同的波动。`,
          t`选择程序时还要看假设。如果总体严重偏态且样本很小，或抽样框漏掉相关人群，声称的覆盖率不一定能实现。本站这一实验直接从满足条件的正态总体采样，因此可以把漏掉真值的区间与程序标称的覆盖率对照。`
        ],
        figure: {
          title: '同一个真值，二十四组样本分别构造区间',
          caption: t`先预测提高置信水平后哪类区间会减少，再更改选项。紫线覆盖固定真值，橙线漏掉它。点是各次抽样的样本均值。`,
          controls: [
            range('n', '每组样本量', 8, 80, 4, 16),
            select('level', '置信水平', levels, '95'),
            select('method', '总体标准差是否已知', [['known', '已知，使用正态临界值'], ['estimated', '由样本估计，使用 t 临界值']], 'estimated'),
            range('batch', '整批重新抽样', 1, 9, 1, 8)
          ],
          build(v) {
            const n = Number(v.n);
            const level = Number(v.level) / 100;
            const known = v.method === 'known';
            const multiplier = known ? zCrit[String(v.level)] : studentCritical((1 + level) / 2, studentPdf(n - 1));
            const hits = [];
            const misses = [];
            const estimates = [];
            for (let i = 1; i <= 24; i++) {
              const next = seededNormal(15752 + 757 * i + 7919 * Number(v.batch));
              const values = Array.from({ length: n }, () => 50 + 10 * next());
              const { mean, sd } = summarize(values);
              const halfWidth = multiplier * (known ? 10 : sd) / Math.sqrt(n);
              const interval = [mean - halfWidth, i, mean + halfWidth, i];
              (Math.abs(mean - 50) <= halfWidth ? hits : misses).push(interval);
              estimates.push([mean, i]);
            }
            const endpoints = [...hits, ...misses].flatMap(([lo, , hi]) => [lo, hi]);
            const min = Math.min(35, ...endpoints) - 1;
            const max = Math.max(65, ...endpoints) + 1;
            return {
              x: [min, max], y: [0, 25], xLabel: '可能的总体均值', yLabel: '抽样编号', yTicks: [1, 6, 12, 18, 24],
              series: [
                marker(50, 25, '固定真值', 'teal', true),
                segments(hits, '覆盖真值', 'purple', 3),
                segments(misses, '未覆盖真值', 'orange', 3),
                points(estimates, '点估计', 'blue')
              ],
              summary: t`固定参数 \(\mu=50\)，用 \(n=${n}\) 的独立正态样本构造 \(24\) 个区间，临界值为 \(${fit(multiplier, 3)}\)。这批 \(24\) 个区间中有 \(${hits.length}\) 个覆盖真值，标称覆盖率为 \(${v.level}\%\)。`
            };
          }
        },
        recall: recall(t`样本均值的 \(95\%\) 区间是 \([18,22]\)。能据此断言总体中 \(95\%\) 的观测都在 \([18,22]\) 吗？`, t`不能。区间用于估计总体均值，不刻画个体数据的分布范围。重复抽样构造区间时，预期有 \(95\%\) 的区间覆盖固定均值。`)
      },
      {
        id: 'estimated-scale',
        title: t`用样本尺度时，\(t\) 分布为何尾巴更厚`,
        hook: t`两次调查即使估计均值一样，样本标准差也会不同。估计的分母会怎样改变标准化统计量？`,
        paragraphs: [
          t`当不知道总体标准差 \(\sigma\)，用每次抽样算出的 \(S\) 代替。此时 \(T=\tfrac{\bar X-\mu}{\tfrac{S}{\sqrt n}}\) 同时随机于分子和分母。分母偶尔偏小会使比例的绝对值格外大，因此两侧尾部比正态更厚。`,
          t`对于独立正态样本，均值的 \(T\) 精确服从自由度 \(n-1\) 的 \(t\) 分布。计算样本方差时，样本均值本身用掉一个自由度，留下 \(n-1\) 个独立方向。自由度越大，分母越稳定，\(t\) 越接近 \(Z\)。`,
          t`在 \(t\) 表里，先找自由度那一行，再选尾面积。双侧 \(95\%\) 区间左右各 \(0.025\)。如果表写单尾，找 \(0.025\) 一列。若写双尾，找 \(0.05\) 一列。对于 \(20\) 自由度，这两种表头都指向大约 \(2.086\)。`,
          t`正态总体下的精确结论与一般大样本近似需要分开。课件第 11 页给出自由度 \(\mathrm{df}\ge 40\) 作为非正态时的一条经验线。严重偏态或少数极端值主导时还要检查样本能否支持近似。比例本身是离散量，本课用 \(t\) 临界值与插入式标准误形成近似区间。`
        ],
        math: [
          math('正态总体、未知尺度', t`T=\frac{\bar X-\mu}{\tfrac{S}{\sqrt n}}\sim t_{n-1}`, t`若独立观测来自正态总体，使用 \(t\) 获取双尾临界值。`),
          math('双侧临界值的定义', t`\mathbb P(T_\nu>t_{\nu,\tfrac{\alpha}{2}})=\frac{\alpha}{2}`, t`查表时分清尾面积和中央面积，\(\nu\) 表示自由度。`)
        ],
        figure: {
          title: '同一置信度下，小样本需要更外侧的临界值',
          caption: t`先使用小自由度，看看两种分布的尾巴与临界点。增大自由度或者改变置信水平，辨认哪一个动作让两道临界线靠拢。`,
          controls: [range('df', '自由度', 4, 120, 1, 8), select('level', '置信水平', levels, '95')],
          build(v) {
            const df = Number(v.df);
            const density = studentPdf(df);
            const z = zCrit[String(v.level)];
            const critical = studentCritical((1 + Number(v.level) / 100) / 2, density);
            return {
              x: [-5, 5], y: [0, 0.45], xLabel: '标准化偏差', yLabel: '概率密度',
              series: [
                line(curve(standardPdf, -5, 5), '标准正态', 'teal', true),
                line(curve(density, -5, 5), t`\(t\) 分布`, 'purple'),
                area(curve(density, critical, 5), t`\(t\) 分布的右尾`, 'orange'),
                marker(z, 0.31, '正态右临界值', 'teal', true),
                marker(critical, 0.25, t`\(t\) 的右临界值`, 'purple', true)
              ],
              summary: t`自由度 \(\nu=${df}\)，置信水平 \(${v.level}\%\)。同一右尾概率下，正态临界值为 \(${fit(z, 3)}\)，\(t\) 临界值为 \(${fit(critical, 3)}\)。`
            };
          }
        }
      },
      {
        id: 'three-templates',
        title: '均值、比例和斜率各取什么数据',
        hook: t`这三类区间的剧本一样。题目真正考的是你能从题干正确找出点估计、标准误和自由度。`,
        paragraphs: [
          t`如果问总体均值 \(\mu\)，点估计是 \(\bar x\)，常见情形总体标准差未知，用 \(\tfrac{s}{\sqrt n}\)。用 \(t\) 查 \(n-1\) 自由度。如果题干确实给出总体 \(\sigma\) 且总体为正态，可用上节的已知尺度正态公式。`,
          t`如果问总体比例 \(p\)，先算成功数除总数得到 \(\hat p\)。课内区间用 \(\sqrt{\tfrac{\hat p(1-\hat p)}{n}}\) 和 \(t_{n-1}\) 临界值。样本过少或估计比例接近端点时，朴素对称区间的近似可能不可靠。第十章比例检验会使用一个不同的分母。`,
          t`如果问某个回归参数 \(\beta_j\)，到回归表的相应行拿系数和标准误。含截距的 \(n\) 个观测、\(k\) 个解释项，剩余自由度是 \(n-k-1\)。计数时，二次项、每个实际估计的类别指示项和交互项都算独立的系数。简单回归用 \(n-2\)。`,
          t`任何区间都要保留参数的单位。比如指标因变量的组差以概率表示时乘 \(100\) 变成百分点；对数因变量的系数区间可根据比较目的换成预测相对变化。保留足够的小数到最后一步，有助于处理临界比较。`
        ],
        math: [
          math('均值', t`\bar x\ \pm\ t_{n-1,\tfrac{\alpha}{2}}\frac{s}{\sqrt n}`, t`样本 \(s\) 提供尺度，\(\bar x\) 提供中心。`),
          math('比例 · 本课公式', t`\hat p\ \pm\ t_{n-1,\tfrac{\alpha}{2}}\sqrt{\frac{\hat p(1-\hat p)}{n}}`, t`本课用 \(t\) 临界值，标准误按样本比例估算。这是近似区间。`),
          math('回归系数', t`\hat\beta_j\ \pm\ t_{n-k-1,\tfrac{\alpha}{2}}\operatorname{SE}(\hat\beta_j)`, t`从该系数行读取标准误，其余系数不能代替它。`)
        ],
        figure: {
          title: '切换三种参数，看区间输入怎样更换',
          caption: t`先说出每一类的自由度规则，再用下拉选项核对。提高置信水平，留意估计与标准误两项保持原值。各题参数的单位不同，换题时横轴单位随题目改变。`,
          controls: [
            select('target', '估计目标', [['mean', '总体均值'], ['proportion', '总体比例'], ['slope', '回归斜率']], 'mean'),
            select('level', '置信水平', levels, '95')
          ],
          build(v) {
            const setup = {
              mean: { center: 54, se: 12 / 6, df: 35, label: '总体均值', detail: t`取 \(\bar x=54,\ s=12,\ n=36\)。` },
              proportion: { center: 0.34, se: Math.sqrt(0.34 * 0.66 / 400), df: 399, label: '总体比例', detail: t`取 \(\hat p=\tfrac{136}{400}=0.34\)。` },
              slope: { center: 0.85, se: 0.11, df: 79, label: '回归斜率', detail: t`取 \(\hat\beta_1=0.85,\ n=84,\ k=4\)。` }
            }[v.target];
            const c = studentCritical((1 + Number(v.level) / 100) / 2, studentPdf(setup.df));
            const half = c * setup.se;
            const d = setup.se * 3.6;
            return {
              x: [setup.center - d, setup.center + d], y: [0, 1], xLabel: setup.label, yLabel: '区间与中心', yTicks: [],
              series: [
                segments([[setup.center - half, 0.5, setup.center + half, 0.5]], '双侧置信区间', 'purple', 7),
                points([[setup.center, 0.5]], '估计值', 'teal')
              ],
              cells: {
                rows: ['所选方法'], columns: ['点估计', '标准误', '自由度', '临界值'], values: [[t`\(${fit(setup.center, 3)}\)`, t`\(${fit(setup.se, 4)}\)`, t`\(${setup.df}\)`, t`\(${fit(c, 3)}\)`]]
              },
              summary: t`${setup.detail} 得到 \(${v.level}\%\) 区间 \([${fit(setup.center - half, 4)},\ ${fit(setup.center + half, 4)}]\)。`
            };
          }
        },
        guided: guided(t`回归中有 \(n=65\) 个观测、\(k=3\) 个解释项和截距。某项系数是 \(-2.4\)，其标准误是 \(0.8\)。用给定 \(t_{61,0.025}=2.000\) 构造 \(95\%\) 区间。`, [
          t`残差自由度 \(65-3-1=61\)，两端各 \(0.025\) 的尾面积。`,
          t`半宽 \(2.000\times0.8=1.6\)，在 \(-2.4\) 的两侧分别加减。`
        ], t`区间是 \([-4.0,-0.8]\)，整个区间处于零以下。`)
      },
      {
        id: 'design-precision',
        title: '如何故意把区间做窄',
        hook: t`如果调查要报告“误差不超过三个百分点”，样本量应当先定还是算完以后再决定？`,
        paragraphs: [
          t`误差限是临界值乘标准误，区间全宽是误差限的两倍。固定同一批数据，提高置信水平会让区间变宽。为了在置信水平较高时仍得到较窄区间，最直接的方法是降低估计的抽样标准差。`,
          t`已知尺度的均值设计，先定最大半宽 \(M\)，再解 \(z_{\tfrac{\alpha}{2}}\tfrac{\sigma}{\sqrt n}\le M\)。如果计算得到的要求不是整数，向上取整才保证误差限未超过目标。样本四倍时，半宽减半，若用有限自由度 \(t\)，临界值也会随样本变化。`,
          t`若计划估比例，可按题意使用正态近似做规划，把先验计划值 \(p^\star\) 代入 \(z_{\tfrac{\alpha}{2}}\sqrt{\tfrac{p^\star(1-p^\star)}{n}}\)。如果没有可信的计划值，选择 \(p^\star=0.5\) 会给最大的 Bernoulli 方差，因而在这个近似方案下最保守。采完数据后按课内比例区间公式重新算端点。`,
          t`比较不同研究的区间时，除了样本量还要看样本是否代表同一个总体、结果残差是否同样大。一个更大的样本如果从新地区抽取，其点估计及目标总体可能改变。`,
          t`回归区间也可通过降低残差波动来变窄。随机处理实验里，如果事前控制变量能强烈预测 \(y\)，且与随机处理近乎独立，加入它可能减少未解释的波动、提高处理系数精度。若控制变量几乎完全预测处理，处理自身可比较的变异会缩小，区间反而可能更宽。`
        ],
        math: [
          math('已知尺度的均值规划', t`n_{\min}=\left\lceil\left(\frac{z_{\tfrac{\alpha}{2}}\sigma}{M}\right)^2\right\rceil`, t`\(M\) 指半宽，\(z_{\tfrac{\alpha}{2}}\) 取所需置信水平。`),
          math('正态近似的比例规划', t`n_{\min}=\left\lceil\frac{z_{\tfrac{\alpha}{2}}^2p^\star(1-p^\star)}{M^2}\right\rceil`, t`题目允许用正态时，\(p^\star=0.5\) 给保守样本量。百分点要求在分母代入时写成比例。`)
        ],
        figure: {
          title: '哪里刚好达到目标误差限？',
          caption: t`先把覆盖率从 \(95\%\) 提升到 \(99\%\)，预测交点如何变化。再收紧目标半宽，观察样本量为什么比直觉增加得更快。图中假定均值总体标准差已知。`,
          controls: [select('level', '置信水平', levels, '95'), range('sigma', '总体标准差', 8, 24, 1, 15), range('target', '允许的最大误差限', 1, 5, 0.25, 2.5)],
          build(v) {
            const c = zCrit[String(v.level)];
            const sigma = Number(v.sigma);
            const target = Number(v.target);
            const n = Math.ceil((c * sigma / target) ** 2);
            const xmax = Math.max(170, n * 1.12);
            const margin = size => c * sigma / Math.sqrt(size);
            const ymax = Math.max(margin(5), target) * 1.10;
            return {
              x: [5, xmax], y: [0, ymax], xLabel: '样本量', yLabel: '估计区间半宽',
              series: [
                line(curve(margin, 5, xmax), '预计的误差限', 'purple'),
                line([[5, target], [xmax, target]], '允许的上限', 'teal', true),
                points([[n, margin(n)]], '满足要求的最小整数样本量', 'orange')
              ],
              summary: t`选定 \(${v.level}\%\) 置信水平，已知 \(\sigma=${sigma}\)，目标 \(M\le ${fit(target)}\)。最少需要 \(n=${n}\)，实际半宽约 \(${fit(margin(n), 3)}\)。`
            };
          }
        },
        guided: guided(t`比例规划使用 \(p^\star=0.5\)、\(z_{0.025}=1.96\)，要求误差不超过 \(3\) 个百分点。最小样本量是多少？`, [
          t`用比例单位写 \(M=0.03\)。代入 \(\tfrac{1.96^2\cdot0.5(1-0.5)}{0.03^2}\)。`,
          t`结果是 \(1067.111\ldots\)。题目要求“不超过”，选择不小于它的最小整数。`
        ], t`最小样本量为 \(1068\)。原练习答案写成 \(1067\)，按题目的严格误差限需向上取整。`)
      },
      {
        id: 'read-benchmarks',
        title: '用区间比较基准时，先看两端',
        hook: t`点估计比基准高，是否足以说新方案的总体指标更高？区间给出了与数据精度相配的判断。`,
        paragraphs: [
          t`先写对比对象，再把题目给的基准放到数轴上。整条区间在基准上方，支持总体参数较高；整条在下方则支持较低。如果基准在区间内，这批数据与这个值相容，也与区间中的其他值相容。`,
          t`不同置信水平可以导致不同判断，因为宽度变化。一个基准值可能处于 \(95\%\) 区间外，却落在 \(99\%\) 区间内。这表示更严格的判断需要更强的证据，两个计算可以同时正确。`,
          t`解释结果时把精度和实质大小一起报告。把区间与零相比回答是否明显偏离零，同时也可以与项目的最小实际差异相比，例如要达到多少个百分点才值得实施。第十章会把同样的比较写成假设检验。`
        ],
        figure: {
          title: '同一个回归系数对不同基准的证据',
          caption: t`把基准移到区间附近，预测从 \(90\%\) 改为 \(99\%\) 会不会改变结论。观察紫色线段是否跨过竖线。`,
          controls: [select('level', '置信水平', levels, '95'), range('baseline', '用于比较的基准', -0.1, 0.6, 0.01, 0.1), range('se', '系数标准误', 0.02, 0.16, 0.01, 0.09)],
          build(v) {
            const mean = 0.30;
            const se = Number(v.se);
            const base = Number(v.baseline);
            const c = studentCritical((1 + Number(v.level) / 100) / 2, studentPdf(48));
            const lo = mean - c * se;
            const hi = mean + c * se;
            const relation = base < lo ? '区间完全高于基准。' : base > hi ? '区间完全低于基准。' : '基准落在区间内。';
            return {
              x: [-0.24, 0.85], y: [0, 1], xLabel: '总体回归系数', yLabel: '区间位置', yTicks: [],
              series: [
                marker(base, 0.85, '基准值', 'orange', true),
                segments([[lo, 0.53, hi, 0.53]], '置信区间', 'purple', 6),
                points([[mean, 0.53]], '系数估计值', 'teal')
              ],
              summary: t`自由度为 \(48\)，点估计 \(\hat\beta=0.30\)，标准误 \(${fit(se)}\)。\(${v.level}\%\) 区间为 \([${fit(lo, 3)},${fit(hi, 3)}]\)，基准为 \(${fit(base)}\)。${relation}`
            };
          }
        }
      }
    ],
    takeaway: [
      t`区间由估计值、标准误和临界值共同决定，覆盖率属于重复抽样的程序。`,
      t`从目标参数出发选择自由度与标准误。课程比例区间用 \(t\) 和 \(\hat p\) 的插入式标准误。`,
      t`检查半宽与全宽的差别，规划样本时对最小整数需求向上取整。`
    ],
    worked: guided(
      t`从一独立正态总体抽 \(25\) 个观测，\(\bar x=52\)、\(s=10\)。构造均值的 \(95\%\) 置信区间。基准 \(48\) 是否被排除？可用 \(t_{24,0.025}=2.064\)。`,
      [
        t`\(\sigma\) 未知，计算 \(\tfrac{s}{\sqrt n}=\tfrac{10}{\sqrt{25}}=2\)。`,
        t`\(n-1=24\) 自由度。双侧 \(95\%\) 的每个尾部为 \(0.025\)，误差限为 \(2.064\cdot 2=4.128\)。`,
        t`从 \(52\) 分别减和加 \(4.128\)，再比较给定基准与两个端点。`
      ],
      t`区间为 \([47.872,56.128]\)。\(48\) 在区间内。本次估计虽然高于 \(48\)，数据仍与该基准相容。`
    )
  });

  window.CourseUnits.push({
    id: '10',
    title: '从零假设到证据和检验功效',
    english: 'Hypothesis tests',
    intro: t`假定某个基准值为真，再问现在的结果有多极端。用这个思路选统计量、画尾面积、计算 \(p\) 值，再从另一个真实值的抽样分布里看见漏报和功效。`,
    goals: [
      t`从题意写出参数、原假设与备择假设，在原假设下构造参考分布。`,
      t`分清临界值、\(p\) 值、显著性水平和双侧区间的关系。`,
      t`计算第一类与第二类错误，解释变化的实际意义和检验功效。`
    ],
    sections: [
      {
        id: 'reason-under-null',
        title: '先设定基准，再衡量结果离它多远',
        hook: t`某项目样本均值比历史高 \(2\) 个单位。差异是否值得注意，取决于采样机制本来会让估计动多远。`,
        paragraphs: [
          t`先确认对象是固定未知的总体量。写成 \(H_0:\mu=\mu_0\) 表示采用基准值 \(\mu_0\) 当作零假设。题目用“是否不同”就写 \(H_a:\mu\ne\mu_0\)，用“是否高于”或“是否低于”才分别考虑右尾或左尾。若参数是比例或回归系数，替换符号和基准值。`,
          t`假设 \(H_0\) 成立时，估计量的抽样分布以给定基准为中心。观测到的估计减去这个中心，再除以原假设下应使用的波动尺度。标准化后的绝对距离越大，越难用普通抽样波动解释。符号说明偏离方向，拒绝区域由备择方向决定。`,
          t`例如历史均值 \(50\) 分钟、样本均值 \(54\) 分钟，相差 \(4\) 分钟。若均值的抽样标准差是 \(3\) 分钟，就得到 \(\tfrac{4\,\mathrm{min}}{3\,\mathrm{min}}\approx1.33\)，表示样本均值在基准上方约 \(1.33\) 个抽样标准差。分子、分母单位相同，所以参考曲线的横轴不再是分钟。`,
          t`同样的原始差异可能产生非常不同的证据。若标准误减半，同一个差异在标准误单位上变成两倍远。若点估计恰等于基准，标准化差异为零，样本没有给出这一类偏离的证据。`,
          t`结论写成“在指定显著性水平下拒绝”或“未拒绝”。未拒绝允许模型真值在零假设附近，也可能是精度不足以发现真实偏离。应说明估计对象、方向与判断所用水平。`
        ],
        math: [
          math('统一框架', t`\text{statistic}=\frac{\text{estimate}-\text{null value}}{\text{sampling scale under }H_0}`, t`尺度有时由原假设指定，有时仍需用样本估计。单位被消去，留下相对距离。`)
        ],
        figure: {
          title: '同样的原始差异，精度变化会改变标准化距离',
          caption: t`保持点估计不变。先预测增大样本会让竖线相对钟形曲线更靠中心还是更靠边，再动样本量。设总体正态、总体标准差已知，此处展示的是原单位的均值分布。`,
          controls: [range('estimate', '观测到的样本均值', 44, 60, 0.5, 54), range('n', '样本量', 16, 160, 4, 36)],
          build(v) {
            const value = Number(v.estimate);
            const n = Number(v.n);
            const se = 18 / Math.sqrt(n);
            const center = 50;
            const lo = 32;
            const hi = 68;
            const f = x => pdf(x, center, se);
            const top = f(center);
            return {
              x: [lo, hi], y: [0, top * 1.19], xLabel: '可能的样本均值', yLabel: '原假设下的概率密度',
              series: [
                line(curve(f, lo, hi), '基准模型下的抽样分布', 'purple'),
                marker(center, top * 0.91, '原假设中心', 'teal', true),
                marker(value, top * 0.76, '实际观测到的估计', 'orange', false)
              ],
              summary: t`原假设 \(\mu_0=50\)，观测到 \(\bar x=${fit(value, 1)}\)，已知 \(\sigma=18\)。\(n=${n}\) 时 \(\operatorname{sd}(\bar X)\approx ${fit(se)}\)，标准化统计量为 \(z=${fit((value - center) / se)}\)。`
            };
          }
        },
        recall: recall(t`一次样本得到非常宽的置信区间，零假设未拒绝。能否就此宣布没有变化？`, t`不能。观察到的数据没有足够强的证据排除基准。精度太低的研究也可能错过真实变化。`)
      },
      {
        id: 'match-sampling-scale',
        title: t`均值选 \(t\)，比例检验选 \(Z\)，回归用系数标准误`,
        hook: t`先在草稿上写“我在检验什么参数”。这一步决定分母、自由度和参考曲线。`,
        paragraphs: [
          t`检验均值 \(H_0:\mu=\mu_0\)。当总体标准差未知，用 \(\tfrac{s}{\sqrt n}\) 当尺度，参照 \(t_{n-1}\) 分布。总体独立正态时这是精确结论，其他情形通常用大样本近似。若题目明确给已知总体 \(\sigma\) 与正态设定，可以使用 \(Z\) 和 \(\tfrac{\sigma}{\sqrt n}\)。`,
          t`检验比例 \(H_0:p=p_0\)。这一假设不只定了抽样分布的中心，还给出每个 Bernoulli 观测的方差 \(p_0(1-p_0)\)。所以检验分母用 \(p_0\) 算，统计量参照标准正态。检查 \(np_0\) 与 \(n(1-p_0)\) 是否足够大，避免在极少成功或失败时误用近似。`,
          t`检验回归系数 \(H_0:\beta_j=a\)。估计值与标准误来自该系数那一行。题给基准 \(a\) 可以是 \(0\)、\(1\) 或别的量。\(k\) 个解释项含截距的模型用 \(n-k-1\) 自由度。R 的默认系数 \(p\) 值检验零系数，需要对非零基准重算。`,
          t`比例区间与比例检验最容易混在一起。课内比例区间把 \(\hat p\) 代入一个估计标准误，再乘 \(t\) 临界。比例检验在 \(p_0\) 的抽样模型下用 \(Z\)。题目说“在真比例等于给定值时”或“检验声称的比例”，就先写出原假设。`
        ],
        math: [
          math('均值', t`t=\frac{\bar x-\mu_0}{\tfrac{s}{\sqrt n}},\qquad \nu=n-1`, t`未知总体标准差的独立样本均值检验。`),
          math('比例', t`z=\frac{\hat p-p_0}{\sqrt{\tfrac{p_0(1-p_0)}{n}}}`, t`比例原假设自身提供了尺度，使用标准正态近似。`),
          math('回归系数', t`t=\frac{\hat\beta_j-a}{\operatorname{SE}(\hat\beta_j)},\qquad \nu=n-k-1`, t`保持目标行的估计与 SE 对齐。斜率、组间差值或交互系数需先从题意识别。`)
        ],
        figure: {
          title: '换研究问题，先预测分母和参考分布',
          caption: t`切换一次参数类型，先口头给出原假设下的分母，再用下方公式核对。不同问题的图共用标准化横轴。`,
          controls: [select('target', '总体参数', [['mean', '均值'], ['proportion', '比例'], ['regression', '回归系数']], 'proportion')],
          build(v) {
            const examples = {
              mean: { estimate: 52, h0: 50, scale: 10 / Math.sqrt(64), den: t`\(\tfrac{10}{\sqrt{64}}\)`, reference: t`\(t_{63}\)`, df: 63 },
              proportion: { estimate: 0.34, h0: 0.40, scale: Math.sqrt(0.40 * 0.60 / 400), den: t`\(\sqrt{\tfrac{0.40(1-0.40)}{400}}\)`, reference: t`\(Z\)` },
              regression: { estimate: 0.72, h0: 1, scale: 0.12, den: t`\(\operatorname{SE}(\hat\beta_1)=0.12\)`, reference: t`\(t_{79}\)`, df: 79 }
            };
            const e = examples[v.target];
            const statistic = (e.estimate - e.h0) / e.scale;
            const density = e.df ? studentPdf(e.df) : standardPdf;
            return {
              x: [-4, 4], y: [0, 0.47], xLabel: '标准化统计量', yLabel: '原假设下的密度',
              series: [line(curve(density, -4, 4), '选定参考分布', 'purple'), marker(statistic, 0.25, '观测统计量', 'orange', true)],
              cells: {
                rows: ['本例使用'], columns: ['原假设值', '点估计', '抽样波动尺度', '参考分布'],
                values: [[t`\(${fit(e.h0)}\)`, t`\(${fit(e.estimate)}\)`, e.den, e.reference]]
              },
              summary: t`本例标准化得到 \(\frac{${fit(e.estimate)}-${fit(e.h0)}}{${fit(e.scale, 4)}}\approx ${fit(statistic, 3)}\)。参考分布为 ${e.reference}。`
            };
          }
        },
        guided: guided(t`\(400\) 件产品中有 \(136\) 件通过。检验 \(H_0:p=0.40\) 对 \(H_a:p\ne0.40\)。统计量该如何算？`, [
          t`样本比例 \(\tfrac{136}{400}=0.34\)，与原假设差 \(-0.06\)。`,
          t`原假设给出 \(p_0=0.40\)，所以 \(\operatorname{sd}_0(\hat p)=\sqrt{\tfrac{0.40\cdot0.60}{400}}\approx0.02449\)。`,
          t`用原假设尺度对差值标准化。`
        ], t`\(z\approx-2.45\)，用标准正态分布和双尾来判断。`)
      },
      {
        id: 'two-decision-methods',
        title: t`\(p\) 值与临界值从同一片尾部读出`,
        hook: t`题目给一个 \(z\) 值和显著性水平，画一条参考曲线。你可以先定拒绝线，也可以先量观察值之外的尾面积。`,
        paragraphs: [
          t`临界值法先把原假设下总概率为 \(\alpha\) 的极端区域划出来。双侧时分到两边，各 \(\tfrac{\alpha}{2}\)，比较 \(|t|\) 或 \(|z|\) 是否越过正临界值。右侧备择在右尾放全部 \(\alpha\)，左侧备择在左尾放全部。`,
          t`\(p\) 值法反过来，从观测统计量开始，计算在假设 \(H_0\) 为真时至少这么极端的概率。双侧的“极端”包括两个方向。\(p\) 值表达的是在假定原假设时观察结果有多罕见，并不提供原假设为真的概率。`,
          t`在同一检验里，若 \(p\le\alpha\) 就拒绝。等价地，若观测值落进事先划定的拒绝区域，就拒绝。改变 \(\alpha\) 只移动拒绝线，保持样本和备择不变时 \(p\) 值不随 \(\alpha\) 改变。`,
          t`只有事先确定某一方向才适合单侧。若右侧检验观察到很负的统计量，左侧差异无法成为这次研究所选方向的证据。观察样本后再选择能拒绝的方向会改变错误率。拿 \(t\) 表时，还可用两列临界值夹出 \(p\) 的范围。`
        ],
        math: [
          math('双侧统计量的尾面积', t`p=2\mathbb P_{H_0}(T\ge |t_{\rm obs}|)`, t`参考分布对称，\(Z\) 检验把 \(T\) 换成标准正态。`),
          math('单侧尾面积', t`p_{\rm right}=\mathbb P_{H_0}(T\ge t_{\rm obs}),\quad p_{\rm left}=\mathbb P_{H_0}(T\le t_{\rm obs})`, t`只使用与预先指定的备择方向相符的尾部。`)
        ],
        figure: {
          title: '同一个观测统计量怎样产生三种尾面积？',
          caption: t`保持观测统计量为正，比较三种备择。再改变显著性水平，检查是否只有橙色临界线移动。紫色填色是 \(p\) 值对应的面积。`,
          controls: [
            range('z', '观测统计量', -3.5, 3.5, 0.1, 1.8),
            select('alpha', '显著性水平', significance, '5'),
            select('tail', '研究问题的方向', [['two', '双侧，偏离基准'], ['right', '右侧，高于基准'], ['left', '左侧，低于基准']], 'two')
          ],
          build(v) {
            const z = Number(v.z);
            const alpha = Number(v.alpha) / 100;
            const tail = v.tail;
            const critical = tail === 'two' ? zCrit[String(100 - Number(v.alpha))] : ({ '1': 2.326348, '5': 1.644854, '10': 1.281552 })[String(v.alpha)];
            const lo = tail === 'two' ? -Math.abs(z) : z;
            const hi = tail === 'two' ? Math.abs(z) : z;
            const p = tail === 'two' ? 2 * normalCdf(-Math.abs(z)) : tail === 'left' ? normalCdf(z) : 1 - normalCdf(z);
            const criticals = [];
            if (tail !== 'right') criticals.push([-critical, 0, -critical, 0.31]);
            if (tail !== 'left') criticals.push([critical, 0, critical, 0.31]);
            return {
              x: [-4, 4], y: [0, 0.46], xLabel: '标准化统计量', yLabel: '原假设下的概率密度',
              series: [
                ...(tail !== 'right' ? [area(curve(standardPdf, -4, lo), '左侧极端面积', 'purple')] : []),
                ...(tail !== 'left' ? [area(curve(standardPdf, hi, 4), '右侧极端面积', 'purple')] : []),
                line(curve(standardPdf, -4, 4), '标准正态参考曲线', 'blue'),
                segments(criticals, '拒绝域临界线', 'orange', 2.5, true),
                marker(z, 0.41, '观测统计量', 'teal', false)
              ],
              summary: t`\(z_{\rm obs}=${fit(z, 1)}\)，尾面积合计 \(p=${fit(p, 4)}\)。在 \(\alpha=${fit(alpha)}\) 水平下，${p <= alpha ? '拒绝' : '未拒绝'}该原假设。`
            };
          }
        },
        guided: guided(t`双侧均值检验得到 \(t=-2.30\)，自由度 \(20\)。表给右尾 \(0.025\) 的临界值 \(2.086\)，右尾 \(0.01\) 的临界值 \(2.528\)。\(p\) 值如何夹住？`, [
          t`双侧用绝对值。由 \(2.086<|t|<2.528\) 得单个右尾面积在 \(0.01\) 与 \(0.025\) 之间。`,
          t`双侧加总后，\(p\) 值在 \(0.02\) 与 \(0.05\) 之间。`
        ], t`\(0.02<p<0.05\)。按 \(5\%\) 水平拒绝，按 \(1\%\) 水平未拒绝。`)
      },
      {
        id: 'compare-fitted-lines',
        title: '回归检验之前，把两个情景分别写出',
        hook: t`题目说两组的关系“相同”。是问一个位置的预测相等、斜率相同，还是问整条预测线重合？`,
        paragraphs: [
          t`只有一个 \(\{0,1\}\) 指示项时，回归斜率等于两组均值之差。若因变量也是指标，同一个公式变成比例差。要检验均值或比例在两组间相同，可以对对应的指示系数检验 \(H_0:\beta_1=0\)。`,
          t`对 \(y=b_0+b_1D+b_2x+b_3Dx+u\)，分别把 \(D=0\) 和 \(D=1\) 代入。两组的斜率差是 \(b_3\)，截距差是 \(b_1\)。固定 \(x=x_0\) 比较预测值时，差值是 \(b_1+b_3x_0\)。`,
          t`斜率相同只要求 \(b_3=0\)，两条线仍可能平行。整条线重合需要同时约束 \(b_1=b_3=0\)。若某人主张整条预测线就是 \(y=x\)，这也包含斜率为 \(1\) 和截距为 \(0\) 两个条件。要检验斜率那一项时只使用对应的一项限制。`,
          t`检验线性组合时要用它自己的标准误。例如 \(b_1+b_3x_0\) 的方差包含两项估计之间的协方差。把 \(x\) 中心化到 \(x_0\) 后，可以让新模型的组系数单独代表该处的组差。联合检验的做法在本课单参数 \(t\) 公式之外。`
        ],
        math: [
          math('只比较斜率', t`(b_2+b_3)-b_2=b_3`, t`两组对 \(x\) 的响应相同，当且仅当交互项为零。`),
          math('固定位置比较', t`\hat y(1,x_0)-\hat y(0,x_0)=b_1+b_3x_0`, t`这个对比可能在某一位置为零，而两组斜率依然不同。`)
        ],
        figure: {
          title: '用三个动作分清重合、平行和交于一点',
          caption: t`先把交互项调成零，截距差保留。随后改回交互项，移动比较位置直到预测点在同一高度。解释两次“相同”各在检验什么。`,
          controls: [range('group', '两组的截距差', -3, 3, 0.25, 1.5), range('interaction', '两组的斜率差', -1, 1, 0.1, -0.5), range('x0', '比较的位置', 0, 6, 0.25, 3)],
          build(v) {
            const group = Number(v.group);
            const interaction = Number(v.interaction);
            const x0 = Number(v.x0);
            const a = x => 4 + 0.7 * x;
            const b = x => 4 + group + (0.7 + interaction) * x;
            return {
              x: [0, 6], y: [-1, 19], xLabel: '共同的解释变量', yLabel: '预测结果',
              series: [
                line([[0, a(0)], [6, a(6)]], '基准组', 'teal'),
                line([[0, b(0)], [6, b(6)]], '对比组', 'purple'),
                points([[x0, a(x0)], [x0, b(x0)]], '用于比较的两个预测点', 'orange')
              ],
              summary: t`两组斜率差 \(${fit(interaction)}\)，截距差 \(${fit(group)}\)。在 \(x_0=${fit(x0)}\) 处，预测差 \(b_1+b_3x_0=${fit(b(x0) - a(x0))}\)。`
            };
          }
        },
        guided: guided(t`拟合式 \(\hat y=12+2x+3D-0.6Dx\)。交互项的标准误为 \(0.25\)。在双侧 \(5\%\) 水平检验斜率相同，给定本题临界值 \(2.02\)。`, [
          t`基准组斜率是 \(2\)，对比组斜率是 \(2-0.6\)。检验 \(H_0:\beta_{Dx}=0\)。`,
          t`\(t=\tfrac{-0.6}{0.25}=-2.4\)，绝对值大于 \(2.02\)。`
        ], t`拒绝斜率相同。在拟合式里对比组斜率较小。题目若改问 \(x=5\) 的组差，估计值是 \(3-0.6(5)=0\)，对应另一个检验。`)
      },
      {
        id: 'match-interval-and-practice',
        title: '对应的区间与检验如何解释同一份证据',
        hook: t`效应显著意味着值得采用吗？先分离“精确地偏离零”与“达到实质门槛”两个决策。`,
        paragraphs: [
          t`匹配参数、标准误、参考分布与边界规则时，双侧 \(\alpha\) 检验和 \(100(1-\alpha)\%\) 区间互为反演。把区间写成 \(\hat\theta\pm c\operatorname{SE}\) 后，基准是否被区间覆盖可以等价地写为标准化距离是否小于临界值。`,
          t`这个关系适用于相互匹配的均值 \(t\) 检验和区间、以及使用同一估计与标准误的单个回归系数。课内比例区间与比例检验使用不同的分母及分布，所以接近边界时未必同结论。两种题型各自按给定公式计算。`,
          t`当效应的原始单位很小，标准误更小时仍会显著。若点估计比较大但区间很宽，精度仍可能不足。报告中多写两样东西，参数的真实测量单位和政策或实验关心的最小差异。这比只报星号更容易判断结果价值。`,
          t`更严格的显著性水平对应更宽的相配区间。同一检验已经在 \(5\%\) 水平拒绝时，放宽到 \(10\%\) 也拒绝。在 \(1\%\) 是否拒绝必须根据实际 \(p\) 值判断。`
        ],
        math: [
          math('双向推导', t`|\hat\theta-\theta_0|\le c\operatorname{SE}\quad\Longleftrightarrow\quad\left|\frac{\hat\theta-\theta_0}{\operatorname{SE}}\right|\le c`, t`左边判断基准在区间内，右边判断样本落在未拒绝范围内。考试注意双方边界约定。`)
        ],
        figure: {
          title: '区间会排除零，仍可能达不到使用门槛',
          caption: t`默认的效应单位是每人增加的分数。先减小标准误，看区间何时排除零。再看区间是否能够支持项目的实际收益门槛。图使用大样本正态区间。`,
          controls: [
            range('estimate', '样本效应估计', 0, 2, 0.05, 0.45),
            range('se', '效应估计的标准误', 0.05, 0.6, 0.05, 0.15),
            range('minimum', '达到使用价值的门槛', 0.5, 2.5, 0.1, 1),
            select('level', '置信水平', levels, '95')
          ],
          build(v) {
            const estimate = Number(v.estimate);
            const se = Number(v.se);
            const baseline = Number(v.minimum);
            const c = zCrit[String(v.level)];
            const lb = estimate - c * se;
            const ub = estimate + c * se;
            return {
              x: [-1.7, 3.6], y: [0, 1], xLabel: '效应大小', yLabel: '区间位置', yTicks: [],
              series: [
                marker(0, 0.87, '零效应', 'teal', true),
                marker(baseline, 0.87, '实质门槛', 'orange', true),
                segments([[lb, 0.52, ub, 0.52]], '置信区间', 'purple', 6),
                points([[estimate, 0.52]], '点估计', 'purple')
              ],
              summary: t`\(${v.level}\%\) 区间为 \([${fit(lb, 3)},${fit(ub, 3)}]\)。${lb > 0 ? '区间排除零。' : '区间覆盖零。'} ${lb > baseline ? '整个区间大于' : ub < baseline ? '整个区间小于' : '区间覆盖'} 实际门槛 \(${fit(baseline)}\) 分。`
            };
          }
        },
        recall: recall(t`效应估计为 \(0.04\)，标准误 \(0.01\)，实际应用要求效应至少 \(0.10\)。大样本下显著偏离零，这已经足以支持采用吗？`, t`\(95\%\) 区间约为 \([0.0204,0.0596]\)，能排除零，也整体低于该实际门槛。统计显著并未达到采用所需的量级。`)
      },
      {
        id: 'errors-and-power',
        title: '同一条拒绝边界，在两种真值下产生不同错误',
        hook: t`检验可以误报一个不存在的变化，也可以错过真实的变化。两种错误要在不同的抽样分布里算。`,
        paragraphs: [
          t`第一类错误发生在 \(H_0\) 为真、却恰好抽到足够极端的结果。双侧连续检验把这两边的面积定为 \(\alpha\)。这是一项在原假设成立时对检验过程作出的保证，不能解释成“当前拒绝结论出错的概率”。`,
          t`第二类错误发生在某个备择值为真时，仍停在未拒绝区间内。它的概率记作 \(\beta\)，随真实参数与基准的距离、样本量、显著性水平而变。功效 \(1-\beta\) 是真实差异存在时正确拒绝的概率。`,
          t`计算时先只看原假设的曲线，找出用原单位表示的未拒绝区间。再把这两条边界原封不动地移到指定的真实抽样曲线上。在比例问题里，切换真实比例后，不只均值变了，抽样标准差也跟着变。两边界之间在备择曲线下的面积就是第二类错误。`,
          t`固定样本、效应方向和大小时，缩小 \(\alpha\) 通常提高拒绝门槛，降低误报而增加漏报。保持 \(\alpha\) 并增加样本后，理论功效通常变高；某一次重抽调查的点估计也可能变化，因此单次的判断无法只靠样本量预测。`
        ],
        math: [
          math('比例双侧检验的原单位边界', t`[L,U]=p_0\ \pm\ z_{\tfrac{\alpha}{2}}\sqrt{\frac{p_0(1-p_0)}{n}}`, t`把标准正态的两条拒绝线换回比例单位。`),
          math('备择下的漏报面积', t`\beta(p_1)\approx\Phi\!\left(\frac{U-p_1}{s_1}\right)-\Phi\!\left(\frac{L-p_1}{s_1}\right),\quad s_1=\sqrt{\frac{p_1(1-p_1)}{n}}`, t`用指定真值 \(p_1\) 的中心和尺度，计算落入未拒绝区的概率。`)
        ],
        figure: {
          title: '在未拒绝区间内，涂出备择为真时的漏报面积',
          caption: t`橙色面积是在零假设下误拒绝。紫色面积是在备择为真时漏掉差异。先调远真实比例，再扩大样本量，预测哪片面积会缩小。`,
          controls: [range('p1', '用于计算功效的真实成功比例', 0.18, 0.42, 0.01, 0.30), range('n', '样本量', 80, 1000, 20, 400), select('alpha', '显著性水平', significance, '5')],
          build(v) {
            const p0 = 0.25;
            const p1 = Number(v.p1);
            const n = Number(v.n);
            const alpha = Number(v.alpha) / 100;
            const z = zCrit[String(100 - Number(v.alpha))];
            const sd0 = Math.sqrt(p0 * (1 - p0) / n);
            const sd1 = Math.sqrt(p1 * (1 - p1) / n);
            const lo = p0 - z * sd0;
            const hi = p0 + z * sd0;
            const f0 = x => pdf(x, p0, sd0);
            const f1 = x => pdf(x, p1, sd1);
            const xmin = Math.min(p1 - 4.3 * sd1, p0 - 4.3 * sd0);
            const xmax = Math.max(p1 + 4.3 * sd1, p0 + 4.3 * sd0);
            const ymax = Math.max(f0(p0), f1(p1)) * 1.14;
            const beta = normalCdf((hi - p1) / sd1) - normalCdf((lo - p1) / sd1);
            return {
              x: [xmin, xmax], y: [0, ymax], xLabel: '可能的样本成功比例', yLabel: '抽样概率密度',
              series: [
                area(curve(f0, xmin, lo), '原假设误拒绝', 'orange'),
                area(curve(f0, hi, xmax), '', 'orange'),
                area(curve(f1, lo, hi), p1 === p0 ? '原假设为真且未拒绝' : '备择为真却未拒绝', 'purple'),
                line(curve(f0, xmin, xmax), '原假设的抽样分布', 'teal'),
                line(curve(f1, xmin, xmax), '真值改变后的抽样分布', 'purple'),
                segments([[lo, 0, lo, ymax * 0.92], [hi, 0, hi, ymax * 0.92]], '预先设定的边界', 'orange', 2, true)
              ],
              summary: t`按 \(p_0=0.25\)、\(\alpha=${percent(alpha, 0)}\) 得到未拒绝区间 \([${fit(lo, 4)},${fit(hi, 4)}]\)。${p1 === p0 ? t`当前 \(p_1=p_0\)，两条抽样分布重合。紫色面积 \(${percent(beta)}\) 是原假设成立时未拒绝的概率。` : t`若真实 \(p_1=${fit(p1)}\)，第二类错误概率约 \(\beta=${fit(beta, 3)}\)，功效约 \(${percent(1 - beta)}\)。`}`
            };
          }
        },
        guided: guided(t`设 \(n=400\)，检验 \(H_0:p=0.25\)，双侧 \(\alpha=0.05\)。如果真实比例是 \(0.30\)，求第二类错误的近似概率。`, [
          t`原假设的抽样标准差约为 \(0.02165\)。先定出未拒绝范围 \(0.25\pm1.96(0.02165)=[0.2076,0.2924]\)。`,
          t`到 \(p_1=0.30\) 的分布下，尺度变成 \(\sqrt{\tfrac{0.30\cdot0.70}{400}}\approx0.02291\)。保留原边界，重新标准化。`,
          t`两端的标准正态值约为 \(-4.03\) 与 \(-0.33\)。两点之间的面积是 \(\Phi(-0.33)-\Phi(-4.03)\approx0.37\)。`
        ], t`第二类错误概率约 \(0.37\)，功效约 \(0.63\)。这些是指定备择真值下的长期概率。`)
      }
    ],
    takeaway: [
      t`先锁定参数和备择方向，再从原假设确定标准化的分母与参考分布。`,
      t`双侧 \(p\) 值是两端面积，比较它与预先指定的 \(\alpha\) 或使用对应的临界线。`,
      t`计算漏报时先在 \(H_0\) 下得到边界，再到指定备择值的抽样分布下积分。`
    ],
    worked: guided(
      t`一家设备承包商宣称正常完成率至少 \(90\%\)。抽取 \(400\) 次试验，有 \(342\) 次正常完成。用 \(1\%\) 水平检验完成率是否更低，报告统计量、与临界值的比较和结论。`,
      [
        t`用 \(H_a:p<0.90\) 对 \(H_0:p\ge0.90\)。最接近备择的零假设边界是 \(p_0=0.90\)。`,
        t`\(\hat p=\tfrac{342}{400}=0.855\)，原假设尺度 \(\sqrt{\tfrac{0.90(1-0.90)}{400}}=0.015\)。`,
        t`统计量 \(z=\tfrac{0.855-0.90}{0.015}=-3\)。标准正态左尾 \(1\%\) 临界值约 \(-2.326\)，左尾面积约 \(0.00135\)。`
      ],
      t`\(z<-2.326\) 且 \(p<0.01\)。在 \(1\%\) 水平拒绝，有证据表明总体正常完成率低于 \(90\%\)。`
    )
  });
})();
