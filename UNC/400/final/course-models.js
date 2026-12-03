(function () {
  'use strict';
  const t = String.raw;
  const slider = (key, label, min, max, step, value) => ({ key, label, min, max, step, value });
  const select = (key, label, options, value) => ({
    key, label, options: options.map(([optionValue, optionLabel]) => ({ value: optionValue, label: optionLabel })), value,
  });
  const curve = (fn, lo, hi, count = 80) => Array.from({ length: count + 1 }, (_, i) => {
    const x = lo + (hi - lo) * i / count;
    return [x, fn(x)];
  });
  const series = (kind, name, color, data, extras = {}) => ({ kind, name, color, data, ...extras });
  const fmt = (number, places = 3) => Number(number.toFixed(places)).toString();
  const f = (label, tex, meaning) => ({ label, tex, meaning });
  const phi = z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
  function Phi(z) {
    const x = Math.abs(z);
    const w = 1 / (1 + 0.2316419 * x);
    const tail = phi(x) * w * (0.31938153 + w * (-0.356563782 + w * (1.781477937 + w * (-1.821255978 + w * 1.330274429))));
    return z < 0 ? tail : 1 - tail;
  }
  const lesson = unit => (window.CourseUnits ||= []).push(unit);
  lesson({
    id: '04', title: '连续随机变量', english: 'Continuous random variables',
    intro: t`电子秤能显示越来越精细的读数，概率仍然描述一段范围。从细分直方图出发，把密度、面积、累积分布和正态查表连成一套计算过程。`,
    goals: [t`辨认密度高度、区间概率与单点概率。`, t`从均匀或线性密度求概率、期望、方差和分位数。`, t`在原始单位、标准正态单位和面积之间双向转换。`],
    sections: [
      {
        id: 'density-as-limit', title: '箱子越切越窄，面积仍然是概率',
        hook: t`电子秤误差在 \([0,0.5]\) 克内均匀出现。提高测量精度后，每个箱子的概率会怎样？箱高跟着变吗？`,
        paragraphs: [
          t`先把相邻的测量值划进同一箱。如果希望一箱的面积就是样本落进去的频率，箱高必须是该箱的频率除以箱宽。这样所有箱子的面积合计为 \(1\)。`,
          t`把 \([0,0.5]\) 均分为两格，每格宽 \(0.25\,\mathrm g\)，每格概率 \(0.5\)，所以密度是 \(2\,\mathrm{g}^{-1}\)。再切成四格，宽度和每格概率都减半，商仍是 \(2\,\mathrm{g}^{-1}\)。密度高度可以超过 \(1\)。`,
          t`箱宽趋于零时，所占面积也趋于零。连续模型中，真实误差正好等于某个指定值的概率是 \(0\)。仪器显示一个舍入后的刻度值却可能有正概率，因为显示相同值的真实读数覆盖一整个区间。`,
        ],
        math: [
          f('密度直方图', t`\text{height}=\frac{\text{probability in bin}}{\text{bin width}}`, t`面积表达概率。读箱高前，先看纵轴是频率还是密度。`),
          f('合法的连续密度', t`f(x)\ge0,\qquad\int_{-\infty}^{\infty}f(x)\,dx=1`, t`支持集外密度为零，密度与横轴的单位相消。`),
        ],
        figure: {
          title: '改分箱数，看高度与面积谁变',
          caption: t`先预测把分箱数翻倍会改变什么。拖动滑块后比较第一格的宽度、高度和面积。`,
          controls: [slider('bins', '等宽箱数', 2, 12, 1, 4)],
          build({ bins }) {
            const width = 0.5 / bins;
            const marks = Array.from({ length: bins + 1 }, (_, i) => [i * width, 0, i * width, 2]);
            return { x: [-0.05, 0.55], y: [0, 2.4], xLabel: '称量误差（克）', yLabel: '密度',
              series: [series('area', '第一箱面积', 'teal', [[0, 2], [width, 2]]),
                series('segments', '分箱边界', 'purple', marks),
                series('line', '密度', 'orange', [[-0.05, 0], [0, 0], [0, 2], [0.5, 2], [0.5, 0], [0.55, 0]])],
              summary: t`第一箱宽 \(${fmt(width)}\,\mathrm g\)，密度 \(2\,\mathrm{g}^{-1}\)，概率 \(\frac1{${bins}}\approx ${fmt(1 / bins)}\)。整段面积始终是 \(1\)。` };
          },
        },
        guided: {
          prompt: t`如果每个刻度对应的区间宽 \(0.05\,\mathrm g\)，在支持集内的一个完整刻度区间占多少概率？`,
          steps: [t`支持集内处处高 \(2\,\mathrm{g}^{-1}\)。`, t`矩形的面积为 \(2\times0.05=0.10\)。`],
          answer: t`占 \(10\%\)。`,
        },
        recall: { prompt: t`\(f(0.2)=2\) 和 \(P(X=0.2)=0\) 能同时成立吗？`, answer: t`可以。前者是高度，后者是零宽区间的面积。` },
      },
      {
        id: 'probability-is-area', title: '在均匀或三角形密度下求面积',
        hook: t`两种设备的等待范围完全一样。你怎样从密度曲线看出等候超过门槛的概率谁更高？`,
        paragraphs: [
          t`遇到等长区间等可能，画一个均匀密度的矩形。宽是整个支持集的长度，面积必须为 \(1\)，高度是宽度的倒数。所求区间只占矩形的一部分。`,
          t`遇到线性斜坡，标出零点与支持集。斜坡下的面积可以按三角形或梯形拆分。求右尾时先找门槛，决定直接算右边，还是用 \(1\) 减去更容易求的左边。`,
          t`如果区间跨过支持集边缘，只保留交叠的部分。连续模型的端点面积为零，因此不论包含排除某个端点，概率都一样。离散模型的单点可以有正概率。`,
        ],
        math: [
          f('区间面积', t`P(c\le X\le d)=\int_c^d f(x)\,dx`, t`先把事件画成横轴上的范围。`),
          f('均匀密度', t`f(x)=\frac{1}{b-a}\ (a\le x\le b),\qquad f(x)=0\ \text{outside }[a,b]`, t`面积必须容纳全部概率。`),
        ],
        figure: {
          title: '移动门槛，比较两种密度的右尾',
          caption: t`预测把门槛从 \(2\) 移到 \(4\) 会怎样。分别试均匀和递减密度，观察相同宽度的区域如何因曲线高度而变。`,
          controls: [select('shape', '密度形状', [['uniform', '均匀'], ['triangle', '递减线性']], 'triangle'),
            slider('cut', t`门槛 \(c\)`, 0, 6, 0.1, 2)],
          build({ shape, cut }) {
            const height = x => shape === 'uniform' ? 1 / 6 : (6 - x) / 18;
            const tail = shape === 'uniform' ? (6 - cut) / 6 : (6 - cut) ** 2 / 36;
            return { x: [-0.4, 6.4], y: [0, 0.39], xLabel: '时间（分钟）', yLabel: '密度',
              series: [series('area', '所求概率', 'teal', curve(height, cut, 6, 24)),
                series('line', '密度曲线', 'purple', [[-0.4, 0], [0, 0], [0, height(0)], [6, height(6)], [6, 0], [6.4, 0]]),
                series('segments', '门槛', 'orange', [[cut, 0, cut, height(cut)]])],
              summary: t`\(c=${fmt(cut)}\)。阴影 \(P(X>c)=${fmt(tail)}\)。门槛处密度 \(f(c)=${fmt(height(cut))}\)。` };
          },
        },
        guided: {
          prompt: t`\(f(x)=\frac{6-x}{18}\) 在 \([0,6]\) 上。用几何法求 \(P(X>3)\)。`,
          steps: [t`在 \(x=3\) 处的高度是 \(\frac16\)。`, t`\(3\) 到 \(6\) 的阴影是三角形，面积 \(\frac12\cdot 3\cdot\frac16=\frac14\)。`],
          answer: t`\(P(X>3)=0.25\)。`,
        },
        recall: { prompt: t`在 \([0,10]\) 均匀分布下，\(P(-2<X<3)\) 是多少？`, answer: t`只保留 \([0,3]\)，所以 \(P=\frac3{10}\)。` },
      },
      {
        id: 'cdf-and-quantiles', title: '累积分布从左往右记账',
        hook: t`只知道「每个时间点前完成的比例」，怎样得到两个时间点之间完成的比例？`,
        paragraphs: [
          t`从最左边一路累加到 \(x\) 的概率是 \(F(x)\)。右移时累计面积只会增加或保持原样，所以 \(F(x)\) 单调不减，从左侧趋近 \(0\)，在右侧趋近 \(1\)。`,
          t`均匀密度处处一样高，累计曲线在支持内等速上升。递减密度的累计曲线变得平缓，因为每一小步收进来的面积越来越少。在密度连续的点，\(F'(x)=f(x)\)。`,
          t`区间 \(a<X\le b\) 可以用「截至 \(b\)」扣掉「截至 \(a\)」。反过来，从覆盖比例 \(p\) 找阈值时，找 \(F(x)\ge p\) 的最小 \(x\)。对严格上升的那一段可以解 \(F(x)=p\)。`,
        ],
        math: [
          f('分布函数', t`F(x)=\int_{-\infty}^x f(s)\,ds,\quad P(a<X\le b)=F(b)-F(a)`, t`两段前缀概率相减留下中间区间。`),
          f('均匀分布的 CDF', t`F(x)=\begin{cases}0 & x<a\\ \frac{x-a}{b-a}&a\le x<b\\1&x\ge b\end{cases}`, t`到达支持之前还没有面积，走完之后不再积累。`),
        ],
        figure: {
          title: '一个阈值在密度和累计曲线上的位置',
          caption: t`先预测阈值右移后累计曲线的涨幅。切换到密度视图核对阴影面积是否等于累计曲线的纵坐标。`,
          controls: [select('view', '显示', [['density', '密度与阴影'], ['cdf', '累计曲线']], 'cdf'),
            slider('cut', t`累计至 \(x\)`, 0, 6, 0.1, 3)],
          build({ view, cut }) {
            const density = x => x < 0 || x > 6 ? 0 : (6 - x) / 18;
            const cdf = x => x <= 0 ? 0 : x >= 6 ? 1 : 1 - (6 - x) ** 2 / 36;
            const p = cdf(cut), showDensity = view === 'density';
            return { x: [-0.3, 6.3], y: [0, showDensity ? 0.38 : 1.1], xLabel: '时间（分钟）', yLabel: showDensity ? '密度' : '累计概率',
              series: showDensity
                ? [series('area', '左侧面积', 'teal', curve(density, 0, cut, 30)),
                  series('line', '密度', 'purple', [[-0.3, 0], [0, 0], [0, 1 / 3], [6, 0], [6.3, 0]])]
                : [series('line', '累计曲线', 'purple', curve(cdf, -0.3, 6.3)),
                  series('segments', '阈值和概率', 'teal', [[cut, 0, cut, p], [0, p, cut, p]], { dashed: true }),
                  series('points', '已累计', 'orange', [[cut, p]])],
              summary: t`\(F(${fmt(cut)})=${fmt(p)}\)。往右还有 \(1-F(${fmt(cut)})=${fmt(1-p)}\)。` };
          },
        },
        guided: {
          prompt: t`若 \(f(x)=\frac{6-x}{18}\)（\(0\le x\le6\)），第 \(75\) 百分位是多少？`,
          steps: [t`右侧剩下的三角形面积必须是 \(0.25\)。`, t`解 \(\frac{(6-x)^2}{36}=0.25\)，在支持范围内 \(6-x=3\)。`],
          answer: t`第 \(75\) 百分位是 \(3\) 分钟。`,
        },
      },
      {
        id: 'continuous-mean-variance', title: '期望是平衡点，方差给远处更大权重',
        hook: t`两台仪器的误差都以 \(0\) 为中心。要判断哪台更稳定，需要比较哪一个量？`,
        paragraphs: [
          t`从离散均值出发，把很细的一小段看成位于横坐标 \(x\) 上的概率重量 \(f(x)\,dx\)。所有位置按这份重量加权，得到期望。对称密度的重心是中心，即使中心附近的密度最低也成立。`,
          t`方差把每段的贡献改成「到均值的距离平方乘概率」。向左右拉伸时，正负偏离无法抵消，距离平方还放大了远处重量的贡献。开平方后的标准差回到数据的单位。`,
          t`计算时可先求 \(E(X)\) 与 \(E(X^2)\)，再用 \(E(X^2)-[E(X)]^2\)。单位变更 \(Y=aX+b\) 时，每个偏差乘 \(a\)，方差乘 \(a^2\)，平移 \(b\) 只移动中心。`,
        ],
        math: [
          f('连续期望与方差', t`E(X)=\int_{-\infty}^{\infty}xf(x)\,dx,\quad\operatorname{Var}(X)=\int_{-\infty}^{\infty}x^2f(x)\,dx-\mu^2`, t`把离散求和中的概率质量换成 \(f(x)\,dx\)。`),
          f('线性变换', t`E(aX+b)=a\mu+b,\quad\operatorname{Var}(aX+b)=a^2\sigma^2`, t`标准差变为 \(|a|\sigma\)。`),
        ],
        figure: {
          title: '固定中心，拉宽误差分布',
          caption: t`把半宽翻倍前预测方差会乘几倍。调中心后检查方差是否随它移动。`,
          controls: [slider('half', t`支持半宽 \(a\)`, 0.5, 3, 0.1, 1), slider('center', t`中心 \(m\)`, -2, 2, 0.1, 0)],
          build({ half, center }) {
            const lo = center - half, hi = center + half, height = 1 / (2 * half), sd = half / Math.sqrt(3);
            return { x: [-5.5, 5.5], y: [0, 1.1], xLabel: '误差（克）', yLabel: '密度',
              series: [series('area', '均匀分布', 'purple', [[lo, height], [hi, height]]),
                series('segments', '均值', 'orange', [[center, 0, center, height]]),
                series('area', '距均值一个标准差内', 'teal', [[center - sd, height], [center + sd, height]])],
              summary: t`\(E(X)=${fmt(center)}\,\mathrm g\)，\(\mathrm{Var}(X)=${fmt(half ** 2 / 3)}\,\mathrm{g}^2\)，\(\mathrm{sd}(X)=${fmt(sd)}\,\mathrm g\)。` };
          },
        },
        guided: {
          prompt: t`若 \(f(x)=2x\)（\(0\le x\le1\)），求期望与方差。`,
          steps: [t`换入密度，有 \(\int_0^1 2x^2\,dx=\frac23\) 与 \(\int_0^1 2x^3\,dx=\frac12\)。`, t`二阶矩减均值的平方得 \(\frac12-\left(\frac23\right)^2=\frac1{18}\)。`],
          answer: t`\(\mu=\frac23,\ \sigma^2=\frac1{18},\ \sigma=\frac1{\sqrt{18}}\)。`,
        },
      },
      {
        id: 'normal-standardization', title: '同一块正态面积，两套横轴',
        hook: t`两种配送方式都比各自平均值多花四分钟。这两个观测哪个更少见？`,
        paragraphs: [
          t`正态模型由位置 \(\mu\) 和尺度 \(\sigma>0\) 决定。均值是对称中心。标准差越大，密度越平宽，峰值降低，才能让总面积保持 \(1\)。数据对称本身不足以保证正态。`,
          t`用 \(z=\frac{x-\mu}{\sigma}\) 把原始时间换成离中心有几个标准差。坐标改了，所指事件和概率没改。先写目标方向，再换界点，最后查标准正态表。`,
          t`课程常用左尾 \(\Phi(z)\)。求上尾时取 \(1-\Phi(z)=\Phi(-z)\)。夹在两个界点之间时，用两次左尾面积相减。具有许多可能值的离散量有时可以用连续模型近似，须先核对题意。`,
        ],
        math: [
          f('标准化与 CDF', t`Z=\frac{X-\mu}{\sigma}\sim N(0,1),\quad P(a<X<b)=\Phi\!\left(\frac{b-\mu}{\sigma}\right)-\Phi\!\left(\frac{a-\mu}{\sigma}\right)`, t`这里对个体使用其总体标准差。抽样均值的标准差另算。`),
          f('正态密度', t`f_X(x)=\frac{1}{\sigma\sqrt{2\pi}}\exp\!\left[-\frac{(x-\mu)^2}{2\sigma^2}\right]`, t`在对应的标准化位置，原始轴上的高度是标准正态密度除以 \(\sigma\)。`),
        ],
        figure: {
          title: '把原始刻度换成标准差刻度',
          caption: t`先估计右边阴影，切换标准轴，看面积是否保持。再加大 \(\sigma\)，读同一门槛离中心几个标准差。`,
          controls: [select('scale', '横轴尺度', [['raw', '原始分钟'], ['z', '标准差单位']], 'raw'),
            slider('mean', t`均值 \(\mu\)`, 12, 24, 1, 18), slider('sd', t`标准差 \(\sigma\)`, 2, 6, 0.5, 3),
            slider('threshold', '右尾门槛（原始分钟）', 9, 32, 0.5, 22)],
          build({ scale, mean, sd, threshold }) {
            const z = (threshold - mean) / sd, standard = scale === 'z';
            const lo = standard ? Math.min(-4, z - 0.3) : Math.min(mean - 4 * sd, threshold - 0.5);
            const hi = standard ? Math.max(4, z + 0.3) : Math.max(mean + 4 * sd, threshold + 0.5);
            const pdf = standard ? phi : x => phi((x - mean) / sd) / sd;
            const cut = standard ? z : threshold;
            return { x: [lo, hi], y: [0, standard ? 0.46 : 0.46 / sd], xLabel: standard ? '标准差单位' : '配送时长（分钟）', yLabel: '密度',
              series: [series('area', '右尾面积', 'teal', curve(pdf, cut, hi, 72)),
                series('line', '正态密度', 'purple', curve(pdf, lo, hi)),
                series('segments', '阈值', 'orange', [[cut, 0, cut, pdf(cut)]])],
              summary: t`\(z=\frac{${fmt(threshold)}-${fmt(mean)}}{${fmt(sd)}}=${fmt(z)}\)。\(P(X>${fmt(threshold)})=\Phi(-z)\approx ${fmt(Phi(-z), 4)}\)。` };
          },
        },
        guided: {
          prompt: t`配送时长的均值 \(18\) 分钟、标准差 \(3\) 分钟。按正态模型，需时 \(15\) 到 \(24\) 分钟的概率是多少？`,
          steps: [t`两端的 \(z\) 界点为 \(-1\) 和 \(2\)。`, t`查左尾后相减，\(\Phi(2)-\Phi(-1)\approx0.9772-0.1587\)。`],
          answer: t`约 \(0.8185\)。`,
        },
      },
      {
        id: 'inverse-normal', title: '由尾部概率反推原始阈值',
        hook: t`想保证一个时长覆盖 \(95\%\) 的订单，你要查到的究竟是什么？`,
        paragraphs: [
          t`给定覆盖比例而找截止时间，是标准化的逆过程。先翻译成左侧面积。如果只有 \(5\%\) 比阈值大，左侧面积就是 \(95\%\)。`,
          t`在标准正态表内找最接近的概率，反读行列得到 \(z_p\)。再从 \(z_p=\frac{x_p-\mu}{\sigma}\) 解回原单位。计算精度取决于所用表格。`,
          t`中心覆盖 \(95\%\) 时，两端各留 \(2.5\%\)，右界对应第 \(97.5\) 百分位。若只找左边累计 \(95\%\) 的阈值，右界较低，因为整块未覆盖概率都在右尾。置信区间一章会用到这个区别。`,
        ],
        math: [f('反标准化', t`z_p=\Phi^{-1}(p),\qquad x_p=\mu+\sigma z_p`, t`这里 \(p\) 始终是左侧概率。`)],
        figure: {
          title: '调覆盖率，读正态曲线上的分位数',
          caption: t`先用单侧覆盖 \(95\%\)，再切到中心覆盖 \(95\%\)。预测右界会向哪边移，再读出两个临界值。`,
          controls: [select('shape', '区域', [['left', '单侧左边'], ['center', '对称中心']], 'left'), slider('mass', '覆盖比例', 0.5, 0.99, 0.01, 0.95)],
          build({ shape, mass }) {
            const center = shape === 'center', p = center ? (1 + mass) / 2 : mass;
            let lo = -5, hi = 5;
            for (let i = 0; i < 42; i++) {
              const mid = (lo + hi) / 2;
              if (Phi(mid) < p) lo = mid;
              else hi = mid;
            }
            const z = (lo + hi) / 2;
            return { x: [-4, 4], y: [0, 0.44], xLabel: '标准差单位', yLabel: '标准正态密度',
              series: [series('area', '覆盖区域', 'teal', curve(phi, center ? -z : -4, z)),
                series('line', '标准正态', 'purple', curve(phi, -4, 4)),
                series('segments', '右端阈值', 'orange', [[z, 0, z, phi(z)]])],
              summary: t`覆盖 \(${fmt(mass * 100)}\%\)。右端左尾 \(\Phi(z)=${fmt(p, 4)}\)，因此 \(z\approx ${fmt(z)}\)。` };
          },
        },
        guided: {
          prompt: t`配送时间的均值 \(18\) 分钟、标准差 \(3\) 分钟。要覆盖最快的 \(95\%\)，截止时间是多少？`,
          steps: [t`左尾面积为 \(0.95\)，所以 \(z\approx1.645\)。`, t`原单位为 \(18+3(1.645)=22.935\) 分钟。`],
          answer: t`约 \(22.94\) 分钟。若只许用整分钟，可取 \(23\) 分钟达到目标覆盖。`,
        },
      },
      {
        id: 'heavy-tails-and-family', title: '正态分布之外：幂律尾部、卡方分布、t 分布与 F 分布',
        hook: t`城市规模和大额损失的极端值往往比钟形曲线预言的更常见。怎样用幂律表达「更重的尾巴」？`,
        paragraphs: [
          t`有些现象在较大范围呈幂律密度 \(f(x)=a x^{-k}\)，如城市人口和财富的上尾。这里从 \(x=1\) 才开始模型。要使无穷尾部积分收敛，需 \(k>1\)，归一化后 \(a=k-1\)。门槛翻倍时，密度下降一个固定倍数 \(2^{-k}\)。`,
          t`对正的坐标和高度取对数得到 \(\ln f=\ln a-k\ln x\)，所以双对数图上的幂律是一条直线。密度的倍数与尾部面积的倍数不同，后者还要对所有超过门槛的值积分，得到 \(P(X>x)=x^{1-k}\)。`,
          t`讲义还列出了三个从标准正态构造的分布。独立的标准正态平方相加得到卡方；标准正态除以其独立卡方均方根得到 \(t\)；两个独立卡方各除以自由度再相除得到 \(F\)。后面均值和回归系数的常规推断会反复使用 \(t\)，课程在这里主要要求识别这些构造与用途。`,
        ],
        math: [
          f('幂律尾部', t`f(x)=(k-1)x^{-k},\quad P(X>x)=x^{1-k}\quad(x\ge1,\ k>1)`, t`图中仅画支持集的一段，理论剩余面积可以一直积分到无穷。`),
          f('从正态构造其他分布', t`\begin{aligned}U&=\sum_{j=1}^{\nu} Z_j^2\sim\chi^2_\nu\\ T&=\frac{Z}{\sqrt{\frac{U}{\nu}}}\sim t_\nu\\ F&=\frac{\frac{U}{\nu}}{\frac{V}{m}}\sim F_{\nu,m}\end{aligned}`, t`构造要求各 \(Z_j\) 独立标准正态、\(Z\) 与 \(U\) 独立、\(U\) 与 \(V\sim\chi^2_m\) 独立。`),
        ],
        figure: {
          title: '切换普通坐标和双对数坐标',
          caption: t`先猜门槛翻倍对曲线高度和右尾面积的影响是否相同。调节指数并切换坐标，看线的斜率怎样对应 \(k\)。`,
          controls: [slider('k', t`幂指数 \(k\)`, 1.4, 4, 0.1, 2),
            slider('cut', '门槛（原始尺寸）', 1, 15, 0.5, 4),
            select('scale', '坐标', [['raw','原始坐标'],['log','双对数']], 'raw')],
          build({ k, cut, scale }) {
            const density = x => (k - 1) * x ** (-k), showLog = scale === 'log', upper = 18;
            const input = x => showLog ? Math.log(x) : x;
            const output = y => showLog ? Math.log(y) : y;
            const data = curve(x => density(x), 1, upper).map(([x, y]) => [input(x), output(y)]);
            const cutY = output(density(cut));
            const bottom = showLog ? output(density(upper)) - 0.3 : 0;
            return { x: [input(1), input(upper)], y: [bottom, output(density(1)) + 0.25],
              xLabel: showLog ? '尺寸的自然对数' : '尺寸', yLabel: showLog ? '密度的自然对数' : '密度',
              series: [
                ...(showLog ? [] : [series('area', '显示范围内的尾部', 'teal', curve(density, cut, upper))]),
                series('line', '幂律密度', 'purple', data),
                series('segments', '门槛', 'orange', [[input(cut), bottom, input(cut), cutY]], { dashed: true }),
                series('points', '门槛高度', 'teal', [[input(cut), cutY]]),
              ],
              summary: t`\(k=${fmt(k)}\)，双对数斜率为 \(-k\)。\(P(X>${fmt(cut)})=${fmt(cut**(1-k),4)}\) 包含图框右缘以外。门槛翻倍使密度乘 \(${fmt(2**(-k),4)}\)，尾概率乘 \(${fmt(2**(1-k),4)}\)。` };
          },
        },
        guided: {
          prompt: t`设 \(k=2\)，比较门槛从 \(4\) 升到 \(8\) 后，密度和尾概率各乘几倍。`,
          steps: [t`密度与 \(x^{-2}\) 成比例，所以乘 \(\left(\frac84\right)^{-2}=\frac14\)。`, t`累积的右尾面积与 \(x^{-1}\) 成比例，所以乘 \(\left(\frac84\right)^{-1}=\frac12\)。`],
          answer: t`密度减为四分之一，右尾概率减为二分之一。`,
        },
      },
    ],
    takeaway: [t`画支持集与阴影，再从密度求概率。`, t`从 CDF 求中段概率做相减，从概率求阈值做反查。`, t`正态题先确定算个体还是算统计量，再选标准化分母。`],
    worked: {
      prompt: t`某加工误差在 \(0\le x\le 3\) 上的密度是 \(f(x)=kx\)，支持外为零。求 \(k\)、\(P(1<X<2)\) 和中位数。`,
      steps: [t`\(\int_0^3kx\,dx=\frac{9k}{2}=1\)，所以 \(k=\frac29\)。`, t`支持内 \(F(x)=\frac{x^2}{9}\)，因此 \(F(2)-F(1)=\frac13\)。`, t`解 \(F(m)=\frac12\)，取支持集内的根 \(m=\frac3{\sqrt2}\)。`],
      answer: t`\(k=\frac29,\ P(1<X<2)=\frac13,\ m\approx2.12\)。`,
    },
  });
  const joint = [[0.17, 0.06, 0.02], [0.07, 0.20, 0.08], [0.01, 0.09, 0.30]];
  const sum = numbers => numbers.reduce((total, number) => total + number, 0);
  const levels = [0, 1, 2];
  const jointRows = levels.map(j => t`\(Y=${j}\)`);
  const jointColumns = levels.map(i => t`\(X=${i}\)`);
  const pointsFor = matrix => matrix.flatMap((row, j) => row.map((weight, i) => ({ i, j, weight })));
  const marginalX = i => sum(joint.map(row => row[i]));
  const jointTable = highlights => ({
    rows: jointRows, columns: jointColumns, values: joint.map(row => row.map(value => t`\(${value.toFixed(2)}\)`)), highlights,
  });
  lesson({
    id: '05', title: '联合与条件分布', english: 'Joint and conditional distributions',
    intro: t`同一对象同时有多个测量值。先让每个联合事件占一个格子，再用求和得到边际分布，用归一化得到条件分布，最后量化共同变动的方向和幅度。`,
    goals: [t`从联合表找事件、边际、条件分布及条件期望。`, t`检验独立性，用协方差与相关描述线性关系。`, t`计算两个随机量相加相减的期望和方差。`],
    sections: [
      {
        id: 'joint-cells', title: '一格一个联合事件',
        hook: t`每个学员同时有操作等级 \(X\) 和书面等级 \(Y\)。怎样判断「操作水平至少与书面一样高」？`,
        paragraphs: [
          t`样本点现在是一个有顺序的配对 \((X,Y)\)。同一人只能落在一个格子，因此「或者落在这些格子里」的概率可以直接相加。用 \(Y\) 作行、\(X\) 作列时，\(X\ge Y\) 是主对角和右上方。`,
          t`边际问题只指定一个变量。例如 \(P(X=2)\) 不管 \(Y\) 是什么，所以把整列加起来。若问 \(F_X(1)\)，还要把所有 \(X\le1\) 的边际概率相加。`,
          t`读表先说清事件包含哪些行或列。「两项都达到某级」选交集。「至少一项达到」选并集，重叠格只算一次。「两项都没达到」可以用并集的补集。`,
        ],
        math: [
          f('联合与边际 PMF', t`f_{X,Y}(x,y)=P(X=x,Y=y),\quad f_X(x)=\sum_y f_{X,Y}(x,y),\quad f_Y(y)=\sum_x f_{X,Y}(x,y)`, t`概率质量函数的全部格子须合为 \(1\)。`),
        ],
        figure: {
          title: '挑出格子，再读概率',
          caption: t`先在脑中圈出事件，随后切换选择。观察联合、边际和比较事件各占哪几格。`,
          controls: [select('event', '事件', [['compare', t`\(X\ge Y\)`], ['whole', t`\(X=2\)`], ['cell', t`\(X=2,Y=1\)`], ['prefix', t`\(X\le1\)`]], 'compare')],
          build({ event }) {
            const chosen = pointsFor(joint).filter(({ i, j }) => {
              if (event === 'compare') return i >= j;
              if (event === 'cell') return i === 2 && j === 1;
              if (event === 'prefix') return i <= 1;
              return i === 2;
            });
            const p = sum(chosen.map(({ weight }) => weight));
            return { cells: jointTable(chosen.map(({ i, j }) => [j, i])),
              summary: t`高亮格的总概率为 \(${fmt(p)}\)。整张表的分母是全部学员。` };
          },
        },
        guided: {
          prompt: t`利用表格找 \(P(X\le1,Y\le1)\) 以及 \(F_X(1)\)。为什么二者不同？`,
          steps: [t`联合问题选左上方的四格，得到 \(0.17+0.06+0.07+0.20=0.50\)。`, t`边际 CDF 选前两整列，得到 \(0.25+0.35=0.60\)。后者还包括 \(Y=2\) 的两格。`],
          answer: t`联合事件为 \(0.50\)，边际 CDF 为 \(0.60\)。`,
        },
      },
      {
        id: 'renormalize-condition', title: '先缩小总体，再把概率重新加到一',
        hook: t`如果确认某个学员的操作等级是最高档，书面等级的概率分母是谁？`,
        paragraphs: [
          t`已知 \(X=x\) 之后，只有该列的人还有可能被选到。列的原始概率仍用全部学员作分母。要说明组内各等级的比例，把每个格子的概率除以整列概率。条件列的新概率相加为 \(1\)。`,
          t`条件期望只是用这套新的概率当作权重。例如，在操作最高组中，书面等级每个取值乘它在这组的概率，再相加。预测目标变了，拿全体期望代替会把其他列混进来。`,
          t`交换 \(P(Y=y\mid X=x)\) 与 \(P(X=x\mid Y=y)\) 时，分子同一格，分母从列总和换成行总和。若条件事件概率为 \(0\)，离散的这种除法不成立。`,
        ],
        math: [
          f('重新归一化', t`P(Y=y\mid X=x)=\frac{f_{X,Y}(x,y)}{f_X(x)},\quad E(Y\mid X=x)=\sum_y yP(Y=y\mid X=x)`, t`写下条件之后再选分母。`),
        ],
        figure: {
          title: '选一列，比较按全体计与按组内计',
          caption: t`先猜最高操作组的书面均分。切换条件等级后，比较三根柱子之和，还可以看同一列在原表有多少总质量。`,
          controls: [slider('at', t`固定 \(X\)`, 0, 2, 1, 2),
            select('mode', '显示柱高', [['joint', '全体中的联合占比'], ['conditional', '组内占比']], 'conditional')],
          build({ at, mode }) {
            const columnTotal = marginalX(at);
            const yValues = joint.map(row => row[at]);
            const conditional = yValues.map(value => value / columnTotal);
            const weights = mode === 'joint' ? yValues : conditional;
            const expected = sum(conditional.map((value, y) => y * value));
            return { x: [-0.5, 2.5], y: [0, 1.05], xTicks: levels, xLabel: '书面等级', yLabel: '概率',
              series: [series('bars', mode === 'joint' ? '全体中的概率' : '重新归一化', 'teal', weights.map((value, y) => [y, value]), { width: 0.56 })],
              cells: jointTable(levels.map(y => [y, at])),
              summary: t`原列 \(P(X=${at})=${fmt(columnTotal)}\)。当前柱高和 \(${fmt(sum(weights))}\)。条件均值 \(E(Y\mid X=${at})=${fmt(expected)}\)。` };
          },
        },
        guided: {
          prompt: t`求 \(P(Y=2\mid X=2)\) 和 \(E(Y\mid X=2)\)。`,
          steps: [t`操作最高组的总概率是 \(0.02+0.08+0.30=0.40\)。`, t`除以 \(0.40\) 后，条件权重为 \(0.05,\ 0.20,\ 0.75\)。`, t`条件期望 \(0(0.05)+1(0.20)+2(0.75)=1.70\)。`],
          answer: t`条件概率 \(0.75\)，条件期望 \(1.70\)。`,
        },
        recall: { prompt: t`\(P(X=2\mid Y=1)\) 应该除以哪项？`, answer: t`除 \(P(Y=1)=0.35\)，得到 \(\frac{0.08}{0.35}\approx0.229\)。` },
      },
      {
        id: 'independence-by-factorization', title: '边际相同也可能有不同的联合关系',
        hook: t`两台机器各有一半时间运行。为何仅凭这两条信息无法判断同时运行的概率？`,
        paragraphs: [
          t`若机器相互独立，知道第一台是否运行不会改变第二台的运行概率。同理，知道第二台不会改变关于第一台的信息。对离散变量，这要求每一格都等于其行和乘列和。`,
          t`发现一个格子与乘积不同，就足以推翻独立。验证一个格子相等通常不够证明整表独立。对于一张完整的二元平衡表，可因其他格受行列边际约束而化简检查。`,
          t`同时任务、共同天气或同一个操作员都可能改变联合配对，即使两台的边际概率没有变。协方差可以捕捉部分这种配对变化，后面会看到有些依赖不改变协方差。`,
        ],
        math: [f('独立的逐格检验', t`X\perp Y\iff f_{X,Y}(x,y)=f_X(x)f_Y(y)\quad\text{for all }(x,y)`, t`给定条件概率有定义时，这也等价于 \(P(Y=y\mid X=x)=P(Y=y)\) 对所有可能的配对成立。`)],
        figure: {
          title: '挪动联合质量，保持边际不动',
          caption: t`把滑块从 \(0\) 拉到正值。先猜四格中哪些变大，再读 \(P(Y=1\mid X=1)\) 是否还是 \(0.5\)。`,
          controls: [slider('delta', t`同状态的额外概率 \(\delta\)`, -0.23, 0.23, 0.01, 0)],
          build({ delta }) {
            const same = 0.25 + delta, different = 0.25 - delta;
            return { cells: { rows: jointRows.slice(0, 2), columns: jointColumns.slice(0, 2),
              values: [[same, different], [different, same]].map(row => row.map(value => t`\(${value.toFixed(2)}\)`)), highlights: [[0, 0], [1, 1]] },
              summary: t`两个边际都还是 \(0.50\)。同时运行 \(P(X=1,Y=1)=${fmt(same)}\)，而其边际乘积为 \(0.25\)。组内比例 \(P(Y=1\mid X=1)=${fmt(2 * same)}\)。` };
          },
        },
        guided: {
          prompt: t`两台机器各有 \(0.50\) 的运行概率，同时运行概率为 \(0.40\)。补齐四格并判断独立性。`,
          steps: [t`右下格是 \(0.40\)，其同行与同列的另两格各为 \(0.50-0.40=0.10\)。`, t`左上格是 \(1-0.40-0.10-0.10=0.40\)。`, t`乘积 \(0.50\times0.50=0.25\) 与右下格不同。`],
          answer: t`四格按行排列为 \((0.40,0.10)\) 与 \((0.10,0.40)\)，有依赖。`,
        },
      },
      {
        id: 'covariance-and-correlation', title: '同方向偏离与反方向偏离',
        hook: t`知道两个人都比各自平均值高，说明了怎样的配对信息？如果一个高、另一个低呢？`,
        paragraphs: [
          t`先把每个变量减去自己的均值。在同一观测里，两个偏离同号时乘积为正，异号时乘积为负。把这些乘积按联合分布平均，就是总体协方差。`,
          t`协方差的量纲是两个变量的单位相乘，拿不同单位的数据比较会失真。除以两个标准差后得到相关系数，范围在 \([-1,1]\)。绝对值为 \(1\) 意味着观测几乎处处落在一条有非零斜率的直线上。`,
          t`独立时 \(E(XY)=E(X)E(Y)\)，协方差为 \(0\)。但零协方差只说明正负乘积的平均抵消。例如一个对称的 \(X\) 与 \(Y=X^2\) 可以有零协方差，而 \(X\) 直接决定 \(Y\)。`,
        ],
        math: [
          f('总体协方差', t`\operatorname{Cov}(X,Y)=E[(X-\mu_X)(Y-\mu_Y)]=E(XY)-\mu_X\mu_Y`, t`课程前面用样本协方差描述观测。同样的中心化逻辑在这里对总体概率取期望。`),
          f('相关系数', t`\rho_{XY}=\frac{\operatorname{Cov}(X,Y)}{\sigma_X\sigma_Y}`, t`加常数不改协方差。缩放 \(aX,bY\) 时协方差乘 \(ab\)，相关只按 \(ab\) 的符号调整。`),
        ],
        figure: {
          title: '移动配对，观察四象限的乘积',
          caption: t`比较正、负与弯曲配对。先猜相关符号，再读出 \(E(XY)\) 与 \(\rho\)。每点等权。`,
          controls: [select('mode', '配对', [['positive', '总体同向'], ['negative', '总体反向'], ['curved', '弯曲且左右对称']], 'positive')],
          build({ mode }) {
            const xs = [-2, -1, 0, 1, 2];
            const ys = mode === 'curved' ? [4, 1, 0, 1, 4] : [0, 1, 1.7, 2, 4].map(y => mode === 'negative' ? 4 - y : y);
            const mean = sum(ys) / ys.length;
            const xy = sum(xs.map((x, i) => x * ys[i])) / xs.length;
            const rho = xy / Math.sqrt(2 * sum(ys.map(y => (y - mean) ** 2)) / ys.length);
            return { x: [-2.4, 2.4], y: [-0.4, 4.5], xLabel: '第一项测量', yLabel: '第二项测量',
              series: [series('segments', '均值划分', 'teal', [[0, -0.4, 0, 4.5], [-2.4, mean, 2.4, mean]], { dashed: true }),
                series('points', '等权配对', 'purple', xs.map((x, i) => [x, ys[i]]))],
              summary: t`\(\mu_X=0,\ \mu_Y=${fmt(mean)}\)。\(E(XY)=\operatorname{Cov}(X,Y)=${fmt(xy)}\)，\(\rho=${fmt(rho)}\)。` };
          },
        },
        guided: {
          prompt: t`对三对等概率观测 \((-1,1),(0,0),(1,1)\)，求协方差并说明是否独立。`,
          steps: [t`\(\mu_X=0\)，\(E(XY)=\frac{-1+0+1}{3}=0\)。`, t`所以协方差为 \(0\)。但 \(P(Y=0\mid X=0)=1\)，而边际 \(P(Y=0)=\frac13\)。`],
          answer: t`协方差 \(0\)，变量仍有依赖。`,
        },
      },
      {
        id: 'linear-combinations', title: '组合的风险包含共同变动',
        hook: t`两条生产线的耗电同时变大时，总耗电比分别波动时更集中还是更分散？`,
        paragraphs: [
          t`对 \(aX+bY\) 取期望可以把两项拆开，完全不需要知道 \(X,Y\) 是否独立。对方差则要先中心化，然后把两项之和平方。平方产生的交叉项就是协方差的来源。`,
          t`同向权重与正协方差使组合方差变大。如果问差值 \(X-Y\)，其中的 \(b=-1\)，同一份正协方差反而让两变量相减时抵消。不能把标准差直接相加或相减。`,
          t`协方差在一项是常数时为零，自身协方差等于方差。对变量倍乘、平移、加和时，可先把常数移到协方差外，再展开线性项。独立是令交叉项消失的一种理由。`,
        ],
        math: [
          f('线性组合的期望与方差', t`E(aX+bY)=a\mu_X+b\mu_Y,\quad\operatorname{Var}(aX+bY)=a^2\sigma_X^2+b^2\sigma_Y^2+2ab\rho\sigma_X\sigma_Y`, t`最后一项不能省略，除非 \(ab=0\) 或协方差为零。`),
        ],
        figure: {
          title: '同一对测量值，改加法为减法',
          caption: t`比较正相关下的和与差，再把 \(\rho\) 改为负。检查哪一部分变化，哪两个基础方差项保持。`,
          controls: [slider('rho', t`相关 \(\rho\)`, -1, 1, 0.1, 0.6),
            select('operation', '组合方式', [['plus', t`\(X+Y\)`], ['minus', t`\(X-Y\)`]], 'plus')],
          build({ rho, operation }) {
            const cross = (operation === 'plus' ? 1 : -1) * 2 * rho * 2 * 3;
            const variance = 4 + 9 + cross;
            return { x: [0.5, 4.5], y: [-14, 27], xTicks: [1, 2, 3, 4], xLabel: '第一项、第二项、交叉项、合计', yLabel: '方差及其贡献',
              series: [series('bars', '单独方差', 'purple', [[1, 4], [2, 9]], { width: 0.52 }),
                series('bars', '交叉项', 'orange', [[3, cross]], { width: 0.52 }),
                series('bars', '总方差', 'teal', [[4, variance]], { width: 0.52 })],
              summary: t`\(\sigma_X=2,\ \sigma_Y=3\)。交叉项 \(${fmt(cross)}\)，合计 \(\operatorname{Var}=${fmt(variance)}\)，标准差 \(${fmt(Math.sqrt(variance))}\)。` };
          },
        },
        guided: {
          prompt: t`\(\sigma_X=2,\ \sigma_Y=3,\ \rho=0.5\)。求 \(\operatorname{Var}(X+Y)\) 和 \(\operatorname{Var}(X-Y)\)。`,
          steps: [t`协方差 \(0.5(2)(3)=3\)。`, t`和的方差 \(4+9+2(3)=19\)，差的方差 \(4+9-2(3)=7\)。`],
          answer: t`分别为 \(19\) 和 \(7\)，二者标准差分别为 \(\sqrt{19}\) 和 \(\sqrt7\)。`,
        },
      },
      {
        id: 'joint-density-volume', title: '两个连续变量：从面积到体积',
        hook: t`一段时间内记录柜台与自助机的忙碌比例。要知道两者都在各自阈值以下，如何推广一维密度图？`,
        paragraphs: [
          t`横轴是第一项测量，纵轴是第二项测量，密度成了覆盖在平面上的曲面。底面上一个区域的概率是其上方的密度体积。沿两个轴各积分一次，就把底面上细小矩形的「面积乘高度」全部加起来。`,
          t`二维均匀时，密度高度恒定，区域概率只和底面积成比例。若高度随着坐标变，同样宽高的矩形也可能有不同的概率。边际密度是把另一个轴的整条密度剖面加总。`,
          t`这门课要求辨认概率代表体积，并用一维类比理解边际和条件。原课件明确不要求手算二重积分。图中给出一个可直接核对的例子。`,
        ],
        math: [f('联合密度与边际', t`P((X,Y)\in A)=\iint_A f_{X,Y}(x,y)\,dx\,dy,\quad f_X(x)=\int_{-\infty}^{\infty}f_{X,Y}(x,y)\,dy`, t`体积按密度而非底面积加权，除非高度恒定。`)],
        figure: {
          title: '同一矩形，两种联合密度',
          caption: t`固定同一个矩形，比较均匀高度与朝右上升高的高度。先预测哪种在靠近左下角的体积较小。`,
          controls: [slider('a', t`横轴门槛 \(a\)`, 0.1, 1, 0.05, 0.5),
            slider('b', t`纵轴门槛 \(b\)`, 0.1, 1, 0.05, 0.6),
            select('mode', '密度高度', [['flat', '恒定'], ['rising', '向右上升高']], 'flat')],
          build({ a, b, mode }) {
            const uniform = mode === 'flat';
            const chance = a * b * (uniform ? 1 : (a + b) / 2);
            return { x: [0, 1.04], y: [0, 1.04], xLabel: '柜台忙碌比例', yLabel: '自助机忙碌比例',
              series: [series('line', '整个支持区', 'purple', [[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]]),
                series('area', '事件的底面', 'teal', [[0, b], [a, b]]),
                series('points', '门槛交点', 'orange', [[a, b]])],
              summary: t`底面积 \(ab=${fmt(a * b)}\)。使用 \(${uniform ? 'f(x,y)=1' : 'f(x,y)=x+y'}\)，其上方体积 \(P(X\le a,Y\le b)=${fmt(chance)}\)。` };
          },
        },
        guided: {
          prompt: t`在单位正方形上联合均匀，求 \(P(X\le0.5,Y\le0.6)\)。`,
          steps: [t`支持面积为 \(1\)，密度高度就是 \(1\)。`, t`目标底面积是 \(0.5(0.6)=0.30\)，乘高度得体积。`],
          answer: t`概率为 \(0.30\)。`,
        },
      },
    ],
    takeaway: [t`问联合事件就圈格子，问边际就把未指定的维度求和。`, t`问条件就先缩小分母，再对留下的质量归一化。`, t`计算组合方差时，主动写出协方差交叉项。`],
    worked: {
      prompt: t`两处故障的指示变量为 \(X,Y\)。\(P(X=1)=0.40,\ P(Y=1)=0.30,\ P(X=1,Y=1)=0.20\)。求 \(E(Y\mid X=1)\)、\(\operatorname{Cov}(X,Y)\) 与总故障次数的方差。`,
      steps: [t`\(Y\) 为指示变量，条件期望等于其条件成功率，\(\frac{0.20}{0.40}=0.50\)。`, t`\(XY=1\) 仅当均故障，故协方差 \(0.20-(0.40)(0.30)=0.08\)。`, t`两项 Bernoulli 方差加两倍协方差，\(0.40(0.60)+0.30(0.70)+0.16=0.61\)。`],
      answer: t`依次是 \(0.50,\ 0.08,\ 0.61\)。`,
    },
  });
  function fitLine(data) {
    const n = data.length;
    const xbar = sum(data.map(([x]) => x)) / n, ybar = sum(data.map(([, y]) => y)) / n;
    const xx = sum(data.map(([x]) => (x - xbar) ** 2));
    const yy = sum(data.map(([, y]) => (y - ybar) ** 2));
    const xy = sum(data.map(([x, y]) => (x - xbar) * (y - ybar)));
    const slope = xy / xx, intercept = ybar - slope * xbar;
    const fitted = x => intercept + slope * x;
    const loss = sum(data.map(([x, y]) => (y - fitted(x)) ** 2));
    return { xbar, ybar, slope, intercept, fitted, loss, sst: yy, r: xy / Math.sqrt(xx * yy), r2: 1 - loss / yy };
  }
  const repairs = [[1, 3], [2, 6], [3, 5], [4, 9], [5, 12]];
  const repairFit = fitLine(repairs);
  const fitSeries = (fit, lo, hi, name = '最小二乘直线') =>
    series('line', name, 'teal', [[lo, fit.fitted(lo)], [hi, fit.fitted(hi)]]);
  lesson({
    id: '06', title: '简单回归', english: 'Simple regression',
    intro: t`散点图告诉我们观测如何配对。简单回归挑一条最擅长预测纵轴的直线。从在每个横坐标处算误差出发，推到估计公式、拟合优度和因果解释需要的条件。`,
    goals: [t`区分总体模型、拟合值、残差与不可观测的误差。`,
      t`从最小化残差平方和推斜率，读懂变异分解、回归方向和单位转换。`,
      t`解释二元解释变量的均值差、线性概率模型的百分点与因果识别条件。`],
    sections: [
      {
        id: 'prediction-and-residual', title: '从散点读预测和残差',
        hook: t`两次维修复杂度等级一样，实际耗时却不同。用一条直线预测时，多出来或少掉的部分怎样记录？`,
        paragraphs: [
          t`先用 \(x\) 表示输入，用 \(y\) 表示结果。拟合线对每个 \(x\) 给出一个预测 \(\hat y\)。同一个 \(x\) 可以有多个实测 \(y\)，但所有这些点共享一个预测。`,
          t`残差定义为实际值减拟合值。点在直线上方是正残差，在线下方是负残差。图上应竖直连接点和直线，因为我们用纵轴单位预测，并固定该观测的横坐标。`,
          t`总体模型的 \(u_i=y_i-\beta_0-\beta_1x_i\) 以未知总体线为基准，样本残差 \(\hat u_i\) 以样本拟合线为基准。只有知道总体参数才可以直接计算 \(u_i\)。写答案时给截距和斜率各自的预测解释，并检查 \(x=0\) 是否属于有意义的取值。`,
          t`原版第 5 页还解释了 regression 的由来。研究代际身高时，父母特别高的家庭中，子代预测的身高通常仍高于总体均值，但按各自标准差衡量，会更靠近均值。这是 regression to the mean。在模型记法中，可把误差的总体均值并入截距，使 \(\mathbb E[u]=0\)。这个重新定义截距的操作本身没有消除 \(u\) 与 \(x\) 的关系。`,
        ],
        math: [
          f('总体与样本两条线', t`y_i=\beta_0+\beta_1x_i+u_i,\qquad\hat y_i=\hat\beta_0+\hat\beta_1x_i`, t`总体参数固定，估计系数随样本改变。`),
          f('残差', t`\hat u_i=y_i-\hat y_i`, t`单位与 \(y_i\) 相同，保留正负。`),
        ],
        figure: {
          title: '选中一个观测，测它到拟合线的竖直差',
          caption: t`移动等级前猜残差符号。检查拟合点和实际点谁高，注意两点横坐标相同。`,
          controls: [slider('obs', '维修复杂度', 1, 5, 1, 3)],
          build({ obs }) {
            const actual = repairs[obs - 1][1], predicted = repairFit.fitted(obs);
            return { x: [0, 6], y: [0, 13.8], xLabel: '维修复杂度', yLabel: '用时（分钟）',
              series: [fitSeries(repairFit, 0, 6), series('points', '实测', 'purple', repairs),
                series('segments', '残差', 'orange', [[obs, predicted, obs, actual]]),
                series('points', '拟合值', 'teal', [[obs, predicted]])],
              summary: t`\(x=${obs}\)，实测 \(y=${actual}\)，拟合 \(\hat y=${fmt(predicted)}\)，残差 \(y-\hat y=${fmt(actual - predicted)}\) 分钟。` };
          },
        },
        guided: {
          prompt: t`拟合 \(\hat y=0.7+2.1x\)。一点 \(x=2,\ y=6\) 的残差是什么？怎样解释斜率？`,
          steps: [t`预测 \(0.7+2.1(2)=4.9\)，实际减预测 \(6-4.9=1.1\)。`, t`斜率描述横轴相差一个等级时，预测用时平均相差 \(2.1\) 分钟。`],
          answer: t`残差 \(+1.1\,\mathrm{min}\)。等级每增加一级，斜率表示预测用时改变多少分钟。`,
        },
      },
      {
        id: 'least-squares-objective', title: '比一比哪一条线的平方误差最小',
        hook: t`一条线把一些点估得过高，另一些点估得过低。把剩余误差直接加起来会发生什么？`,
        paragraphs: [
          t`把残差直接相加时，正负值可能抵消，即使每次预测都离实测很远。OLS 把每条竖直残差平方再相加，避免符号抵消，并对大偏差给更重惩罚。也可以采用其他损失，但它们会定义不同的拟合目标。`,
          t`先固定斜率 \(b\)。要让横纵偏差最集中，最佳截距会把拟合线移到样本中心，也就是 \(a=\bar y-b\bar x\)。最优线通过 \((\bar x,\bar y)\)，所以含截距的样本残差加总为零。`,
          t`把这个截距代入损失，每个误差变成 \((y_i-\bar y)-b(x_i-\bar x)\)。展开关于 \(b\) 的二次式，令导数为零。斜率取样本中心化交叉积与横轴平方和之比。若所有 \(x\) 都一样，分母为零，斜率不可识别。`,
        ],
        math: [
          f('最小化目标', t`\min_{a,b}\sum_{i=1}^n (y_i-a-bx_i)^2`, t`同一样本上比较这一个数量。最优截距与斜率必须共同确定。`),
          f('斜率和截距', t`\hat\beta_1=\frac{\sum_i(x_i-\bar x)(y_i-\bar y)}{\sum_i(x_i-\bar x)^2},\qquad\hat\beta_0=\bar y-\hat\beta_1\bar x`, t`分母给出横轴可用变化，分子给出和纵轴的同向变化。`),
        ],
        figure: {
          title: '手动调斜率与截距，逼近最小损失',
          caption: t`先猜调高斜率会改善哪些点。用两根滑块逼近最佳线，观察当残差和接近零时，残差平方和是否也已经最小。`,
          controls: [slider('a', '候选截距', -4, 5, 0.1, 2), slider('b', '候选斜率', 0, 3.5, 0.1, 1.5)],
          build({ a, b }) {
            const yAt = x => a + b * x, errors = repairs.map(([x, y]) => y - yAt(x));
            const loss = sum(errors.map(error => error ** 2));
            const range = [Math.min(-0.8, a - 0.6), Math.max(13.5, yAt(6) + 0.6)];
            return { x: [0, 6], y: range, xLabel: '维修复杂度', yLabel: '用时（分钟）',
              series: [fitSeries(repairFit, 0, 6), series('line', '当前候选线', 'rose', [[0, a], [6, yAt(6)]], { dashed: true }),
                series('segments', '候选残差', 'orange', repairs.map(([x, y]) => [x, y, x, yAt(x)])),
                series('points', '观测', 'purple', repairs), series('points', '样本中心', 'blue', [[3, 7]])],
              summary: t`候选线 \(\hat y=${fmt(a)}+${fmt(b)}x\)，\(\sum_i \hat u_i=${fmt(sum(errors))}\)，\(\sum_i\hat u_i^2=${fmt(loss)}\)。最小平方和为 \(${fmt(repairFit.loss)}\)。` };
          },
        },
        guided: {
          prompt: t`这组数据有 \(\bar x=3,\ \bar y=7\)、中心化交叉积为 \(21\)、横轴平方和为 \(10\)。求 OLS 直线。`,
          steps: [t`用交叉积除横轴平方和，得斜率 \(\frac{21}{10}=2.1\)。`, t`用样本中心求截距 \(7-2.1(3)=0.7\)。`],
          answer: t`\(\hat y=0.7+2.1x\)。`,
        },
        recall: { prompt: t`只知道残差和为 \(0\)，能证明这条线是 OLS 吗？`, answer: t`不能。任何过样本中心的线残差都相加为零，OLS 还要选让平方和最小的斜率。` },
      },
      {
        id: 'slope-correlation-units', title: '相关对称，回归有方向',
        hook: t`用复杂度猜用时，和用用时猜复杂度，这两条线的斜率为何通常不会互为倒数？`,
        paragraphs: [
          t`简单回归斜率是协方差除以解释变量的方差，也就是相关乘 \(\frac{s_y}{s_x}\)。相关告诉我们标准差单位里的线性关联，斜率把它换成每一单位输入对应多少单位输出。两者在非退化数据中的符号相同。`,
          t`交换横纵轴后，相关不变，标准差的比例倒过来。因此两个斜率乘起来是 \(r^2\)，并且 \(R^2\) 在简单含截距回归互换时相同。斜率只有在散点完全线性相关时才互为倒数。`,
          t`如果只把横轴换成更细的单位 \(x'=cx\)，同样的实物变化需要更多数字，所以斜率除以 \(c\)。同时换成 \(y'=dy\)，新斜率乘 \(\frac dc\)，截距、残差和残差标准差按输出单位变换。斜率标准误乘 \(\left|\frac dc\right|\)。`,
        ],
        math: [
          f('斜率的相关式', t`b_{y\mid x}=r\frac{s_y}{s_x},\quad b_{x\mid y}=r\frac{s_x}{s_y},\quad b_{y\mid x}b_{x\mid y}=r^2`, t`当两标准差非零，交换方向不会改相关与 \(R^2\)。`),
          f('正倍率改单位', t`x'=cx,\ y'=dy \ \Longrightarrow\ b'=\frac{d}{c}b,\ a'=da,\ \hat u'=d\hat u`, t`若另加平移，斜率不变，截距要重新代回。`),
        ],
        figure: {
          title: '交换观察轴或改变读数单位',
          caption: t`先只放大解释变量读数，猜斜率怎样变。再交换回归方向，比较两式的斜率和 \(R^2\)。`,
          controls: [select('dir', '预测方向', [['forward', '用复杂度预测用时'], ['reverse', '用用时预测复杂度']], 'forward'),
            select('input', '输入读数倍率', [['1', t`\(1\) 倍`], ['10', t`\(10\) 倍`]], '1'),
            select('output', '输出读数倍率', [['1', t`\(1\) 倍`], ['10', t`\(10\) 倍`]], '1')],
          build({ dir, input, output }) {
            const ix = Number(input), iy = Number(output), forward = dir === 'forward';
            const data = repairs.map(([x, y]) => forward ? [ix * x, iy * y] : [ix * y, iy * x]);
            const model = fitLine(data), maxX = Math.max(...data.map(([x]) => x)) * 1.15;
            const maxY = Math.max(...data.map(([, y]) => y), model.fitted(maxX)) * 1.05;
            return { x: [0, maxX], y: [Math.min(0, model.intercept - iy * 0.2), maxY],
              xLabel: forward ? '复杂度读数' : '用时读数', yLabel: forward ? '用时读数' : '复杂度读数',
              series: [fitSeries(model, 0, maxX), series('points', '观测', 'purple', data)],
              summary: t`斜率 \(${fmt(model.slope, 4)}\)，相关 \(r=${fmt(model.r)}\)，\(R^2=${fmt(model.r2)}\)。` };
          },
        },
        guided: {
          prompt: t`已知用 \(x\) 预测 \(y\) 的简单回归斜率 \(2.1\)，\(R^2=0.882\)。换方向的斜率是多少？`,
          steps: [t`两个斜率的乘积是 \(R^2\)。`, t`所以反向斜率是 \(\frac{0.882}{2.1}=0.42\)。`],
          answer: t`反向斜率为 \(0.42\)。若输入的斜率和 \(R^2\) 都有舍入，反向结果也应视作近似。`,
        },
      },
      {
        id: 'fit-and-variation', title: '从均值基线到回归线，解释了多少变异？',
        hook: t`如果只有 \(\bar y\) 可以当预测，能否用 \(x\) 把平方误差降下来？怎样量化降幅？`,
        paragraphs: [
          t`把每个观测的纵向总偏离 \(y_i-\bar y\) 切成两段，分别为拟合偏离 \(\hat y_i-\bar y\) 与残差 \(y_i-\hat y_i\)。固定一个点时，两段的平方通常不能直接加。`,
          t`对所有点加总后，带截距的 OLS 使两段乘积的总和为零。其原因是残差与常数列和 \(x\) 都正交，拟合偏离正由这两列线性组合。所以总平方和拆成解释平方和与残差平方和。`,
          t`用残差平方和与仅预测均值的误差相比。若误差降了一半，\(R^2=0.5\)。高 \(R^2\) 表示这批数据的线性拟合较紧，因果解释和样本外表现要另外判断。`,
        ],
        math: [
          f('课程记号的三种平方和', t`\mathrm{SST}=\sum(y_i-\bar y)^2,\quad\mathrm{SSE}=\sum(\hat y_i-\bar y)^2,\quad\mathrm{SSR}=\sum(y_i-\hat y_i)^2`, t`本课程用 SSE 表示解释平方和，SSR 表示残差平方和。其他教材可能交换缩写。`),
          f('决定系数', t`\mathrm{SST}=\mathrm{SSE}+\mathrm{SSR},\qquad R^2=1-\frac{\mathrm{SSR}}{\mathrm{SST}}`, t`带截距、SST 非零时取值介于 \(0\) 与 \(1\)。`),
        ],
        figure: {
          title: '一条总偏离拆成两段',
          caption: t`预测哪个观测离均值线最远，再选观测。对照总偏离、解释的偏离、剩下的残差。`,
          controls: [slider('obs', '维修复杂度', 1, 5, 1, 4)],
          build({ obs }) {
            const pred = repairFit.fitted(obs), actual = repairs[obs - 1][1], ybar = repairFit.ybar;
            return { x: [0, 6], y: [0, 13.6], xLabel: '维修复杂度', yLabel: '用时（分钟）',
              series: [series('line', '均值基线', 'blue', [[0, ybar], [6, ybar]], { dashed: true }),
                fitSeries(repairFit, 0, 6), series('points', '实测', 'purple', repairs),
                series('segments', '可解释偏离', 'teal', [[obs, ybar, obs, pred]]),
                series('segments', '残差', 'orange', [[obs + 0.065, pred, obs + 0.065, actual]])],
              summary: t`该点总偏离 \(y-\bar y=${fmt(actual-ybar)}\)，拟合偏离 \(${fmt(pred-ybar)}\)，残差 \(${fmt(actual-pred)}\)。全样本 \(\mathrm{SST}=50,\ \mathrm{SSE}=44.1,\ \mathrm{SSR}=5.9,\ R^2=0.882\)。` };
          },
        },
        guided: {
          prompt: t`预测全部用样本均值时平方误差为 \(50\)，回归后剩下 \(5.9\)。求 \(R^2\) 并解释。`,
          steps: [t`平方误差减少 \(50-5.9=44.1\)。`, t`以基线损失为分母，\(\frac{44.1}{50}=0.882\)。`],
          answer: t`该样本中，直线解释了 \(88.2\%\) 的用时总变异。`,
        },
      },
      {
        id: 'binary-units-and-r', title: '分组均值、线性概率与 R 输出',
        hook: t`解释变量只有「排早班」和「排晚班」两种值时，一条拟合线的斜率比较的是什么？`,
        paragraphs: [
          t`用 \(D=0\) 表示早班，\(D=1\) 表示晚班。带截距简单回归需要分别预测两组，最小化每组平方误差的值就是本组均值。因此截距是早班均值，斜率是晚班减早班。`,
          t`若结果也是指示变量，例如是否按时完工，则组均值就是比例。若预测从 \(0.60\) 到 \(0.73\)，变化是 \(0.13\) 概率单位或 \(13\) 个百分点，相对增幅是 \(\frac{0.13}{0.60}\approx21.7\%\)。多变量的线性概率模型在某些输入下可能给超出 \([0,1]\) 的预测。`,
          t`R 中用 lm(y ~ x, data = df) 拟合，summary 展示 Estimate、Std. Error、t value、残差标准误和 \(R^2\)。有两参数且观测完整时，残差标准误用 \(\sqrt{\frac{\mathrm{SSR}}{n-2}}\)。若要加抽样权重，课件示例用 weights 参数。`,
          t`原版第 14 页的带权示例先用 subset 选出分析对象，再用 weights 给观测权重。读 momeduc 一行先看 Estimate \(0.42852\) 与 Std. Error \(0.01558\)，相除约得 \(27.5\)，是对零斜率的 \(t\) 统计量。输出下方的 \(F\)-statistic 是模型整体检验的输出。期末课件里的单项系数题用该系数的 \(t\) 统计量。`,
        ],
        math: [f('指示解释变量的拟合', t`\hat\beta_0=\bar y_{D=0},\qquad\hat\beta_1=\bar y_{D=1}-\bar y_{D=0}`, t`两组都有数据时成立。对指示结果，均值就是组成功比例。`)],
        figure: {
          title: '切换概率与百分数刻度',
          caption: t`切换结果的计量单位。比较斜率数字的变化，确认其经济含义不随写法改变。`,
          controls: [select('units', '结果记法', [['prob', '比例'], ['percent', '百分数值']], 'prob'),
            slider('late', '晚班按时率（百分点刻度）', 20, 100, 1, 73)],
          build({ units, late }) {
            const pp = units === 'percent', m = pp ? 100 : 1;
            const y0 = 0.6 * m, y1 = late / 100 * m;
            return { x: [-0.5, 1.5], y: [0, 1.05 * m], xTicks: [0, 1], xLabel: '早班和晚班', yLabel: pp ? '按时率（百分数值）' : '按时率（比例）',
              series: [series('bars', '组均值', 'purple', [[0, y0], [1, y1]], { width: 0.48 }),
                series('line', '连接拟合值', 'teal', [[0, y0], [1, y1]])],
              summary: t`\(\hat\beta_0=${fmt(y0)}\)，\(\hat\beta_1=${fmt(y1-y0)}\)，晚班减早班为 \(${fmt(late-60)}\) 个百分点。` };
          },
        },
        guided: {
          prompt: t`早班 \(80\%\) 按时，晚班 \(68\%\) 按时。用 \(D=1\) 表示晚班，写拟合和解释。`,
          steps: [t`全用比例单位时，截距是 \(0.80\)。`, t`组差 \(0.68-0.80=-0.12\)，乘 \(100\) 得百分点。`],
          answer: t`\(\hat y=0.80-0.12D\)，晚班预测按时率低 \(12\) 个百分点。`,
        },
      },
      {
        id: 'selection-vs-randomization', title: '观察到组差之后，何时可以说是处理导致的？',
        hook: t`报名辅导的人平均高十几分。如果他们在辅导前本来更擅长这门课，这个差值如何理解？`,
        paragraphs: [
          t`斜率从比较不同 \(x\) 的观测得到。若选择接受辅导的人本来准备更充分，准备程度这项影响会留在误差 \(u\) 里，并与 \(x\) 变动。观察到的差距夹带了原先差异。`,
          t`对样本中的处理随机分配，能让两组在原有特征上平均可比，从而把结果差异归因于处理，在示例里就是辅导。随机抽样解决的是样本代表多大范围的总体，与谁获得处理是两个机制。`,
          t`抽签资格有时构成自然实验，但必须确认被随机分配的是哪一个变量。如果是获得机会而非实际参加，按抽签组直接比较估计的是机会或资格的效应。是否能解释实际参加的效应，还取决于服从和额外假设。`,
        ],
        math: [f('简单模型的比较', t`E(Y\mid X=1)-E(Y\mid X=0)=\beta_1+E(u\mid X=1)-E(u\mid X=0)`,
          t`当处理近似随机分配，两个误差均值按设计可比，处理项的因果解释才有依据。`)],
        figure: {
          title: '同一个辅导效果，改变进入两组的人',
          caption: t`从自行报名切换到随机分配，先预测两组差会缩小多少。查看深色组的准备程度构成和分数。`,
          controls: [select('mode', '辅导分配', [['selected', '自行报名'], ['random', '随机分配']], 'selected')],
          build({ mode }) {
            const selection = mode === 'selected', prepared = selection ? [0.2, 0.8] : [0.5, 0.5];
            const scores = [60 + 20 * prepared[0], 64 + 20 * prepared[1]];
            return { x: [-0.5, 1.5], y: [0, 100], xTicks: [0, 1], xLabel: '没有辅导与有辅导', yLabel: '平均分数',
              series: [series('bars', '全组平均', 'purple', scores.map((score, group) => [group, score]), { width: 0.44 }),
                series('line', '原准备较弱者', 'teal', [[0, 60], [1, 64]]),
                series('line', '原准备较强者', 'orange', [[0, 80], [1, 84]])],
              summary: t`准备较强者在两组分别占 \(${fmt(100 * prepared[0])}\%\)、\(${fmt(100 * prepared[1])}\%\)。观察组差 \(${fmt(scores[1]-scores[0])}\) 分，每个准备层的设定效果都为 \(4\) 分。` };
          },
        },
        guided: {
          prompt: t`观察组差为 \(16\) 分，随机分配组差为 \(4\) 分。在图的设定下，解释为何正好差 \(12\) 分。`,
          steps: [t`自行报名时，准备强者比例多 \(0.80-0.20=0.60\)。`, t`准备差本身为 \(20\) 分，所以额外的构成差是 \(20(0.60)=12\) 分。`],
          answer: t`观察差 \(16\) 分包含辅导效果 \(4\) 分、构成差 \(12\) 分。`,
        },
      },
    ],
    takeaway: [t`残差竖着量，先算预测，再做实际减预测。`, t`OLS 最小化平方和，含截距时拟合线通过样本中心。`, t`说明斜率的方向和单位，检查模型的比较机制，再判断是否能谈因果。`],
    worked: {
      prompt: t`带截距回归 \(\hat y=3+0.8x\)，\(R^2=0.40\)。一个单位的 \(x=10,\ y=9\)。求残差，写出互换轴的斜率与新 \(R^2\)，再说明若 \(x\) 和 \(y\) 同除以 \(100\) 会发生什么。`,
      steps: [t`\(\hat y=11\)，残差 \(9-11=-2\)。`, t`反向斜率为 \(\frac{0.40}{0.8}=0.5\)，\(R^2\) 仍是 \(0.40\)。`, t`共同换单位时，斜率和 \(R^2\) 不变。截距、单点残差和残差标准差各除以 \(100\)。`],
      answer: t`残差 \(-2\)，反向斜率 \(0.5\)。共同改单位后，原方向截距 \(0.03\)，残差 \(-0.02\)，斜率 \(0.8\)。`,
    },
  });
  lesson({
    id: '07', title: '多元回归', english: 'Multiple regression',
    intro: t`预测常常依赖多个线索。把一个线索调动、其余线索固定，就能读懂多元系数。再用这个比较逻辑解释曲线、分组、交互、短长回归差异和条件因果识别。`,
    goals: [t`给定控制项读拟合值、残差与系数，处理参照组和饱和分类模型。`,
      t`判断水平、对数、二次项与交互模型该用差值、比率还是导数。`,
      t`用辅助回归解释省略变量后系数怎样变，说明控制何时支持因果解读。`],
    sections: [
      {
        id: 'hold-others-fixed', title: '多元回归是在固定条件下比较',
        hook: t`两个学员的练习量、入学水平同时不同。什么时候两人的预测差值能单独说明练习量的关联？`,
        paragraphs: [
          t`简单回归只有一条线。加上一个控制量 \(z\) 后，可以把拟合面看成一叠切片：选定 \(z\)，沿 \(x\) 轴切开就是一条线。无交互的水平模型中，所有切片的斜率相同，固定 \(z\) 才能只读 \(x\) 的系数。`,
          t`若两个人的 \(x,z\) 都不同，预测差等于所有变量的变化各乘其系数再相加。若它们实际上总是一起变化，数据缺少单独比较的依据；完全线性重合会使相应系数无法分别估计。`,
          t`多元 OLS 仍选择参数使残差平方和最小。同一批数据上增加一列，原模型可通过把新系数设为零来复刻，故最优残差平方和不会升，带截距的 \(R^2\) 不会降。强迫比较不同样本的 \(R^2\) 则没有这个保证。`,
        ],
        math: [
          f('拟合与残差', t`\hat y_i=\hat\beta_0+\sum_{j=1}^k\hat\beta_jx_{ij},\qquad\hat u_i=y_i-\hat y_i`, t`带截距的模型仍有同样的平方和分解。`),
          f('固定其他输入的斜率', t`\hat y(x_1+\Delta x_1,x_2,\ldots)-\hat y(x_1,x_2,\ldots)=\hat\beta_1\Delta x_1`, t`一个线性项的比较只改变该项。`),
        ],
        figure: {
          title: '挑一层控制项，在该层沿横轴移动',
          caption: t`移动练习量后读预测差。再换入学水平，看整条线平移，练习量的斜率保持。`,
          controls: [slider('trial', '练习组数', 0, 8, 1, 4), slider('z', '入学水平', 0, 4, 1, 2)],
          build({ trial, z }) {
            const y = 16 + 2 * trial + 3 * z;
            return { x: [0, 9], y: [12, 49], xLabel: '练习组数', yLabel: '预测成绩（分）',
              series: [series('line', '较低起点', 'blue', [[0, 16], [9, 34]], { dashed: true }),
                series('line', '较高起点', 'orange', [[0, 28], [9, 46]], { dashed: true }),
                series('line', '当前控制项切片', 'purple', [[0, 16 + 3 * z], [9, 34 + 3 * z]]),
                series('points', '当前与多练一组', 'teal', [[trial, y], [trial + 1, y + 2]])],
              summary: t`固定入学水平 \(z=${z}\) 时，\(x\) 从 \(${trial}\) 到 \(${trial+1}\)，预测从 \(${y}\) 到 \(${y+2}\) 分，增加 \(2\) 分。` };
          },
        },
        guided: {
          prompt: t`\(\hat y=16+2x+3z\)。甲 \(x=2,z=3\)，乙 \(x=5,z=2\)。求乙减甲的预测差，再算只改变练习时的差。`,
          steps: [t`两变量一起比较，差 \(2(5-2)+3(2-3)=6-3=3\)。`, t`若只动练习量，\(z\) 不变，因此只剩 \(2(5-2)=6\)。`],
          answer: t`合计预测差 \(3\) 分，只动练习时为 \(6\) 分。`,
        },
      },
      {
        id: 'category-baseline', title: '选择参照组，不同编码仍给相同预测',
        hook: t`调查三种培训地点的结果。把甲、乙、丙直接编码成连续数值，模型会悄悄作出什么假设？`,
        paragraphs: [
          t`用连续编码会强迫相邻类别的预测差相等。用指示变量时，每个非参照组都可有独立的截距差，参照组使所有指示量为零。含截距又放入所有组指示项时，其和恒为 \(1\)，参数无法分别估计。`,
          t`只有分类变量并且给每组一个独立均值时，模型是饱和的。每组残差平方和在本组均值最小，所以拟合值就是样本组均值。更换基准会改截距与比较系数，各组预测值保持。`,
          t`加入资历或教育等控制项后，地点或组别系数比较固定控制值下的同类对象。把该系数直接当成各组原始样本均值差通常会错。对于指示结果 \(Y\)，这种预测差仍以概率单位或百分点解释。`,
        ],
        math: [f('相对参照组的组差', t`\hat y=\hat\beta_0+\hat\beta_BD_B+\hat\beta_CD_C,\quad\hat y_C-\hat y_B=\hat\beta_C-\hat\beta_B`, t`这里 A 是参照组。切换参照组只是在重写同样的三条组预测。`)],
        figure: {
          title: '换参照组，读模型打印的截距与组差',
          caption: t`先记住柱子的高度，改参照组后再看。验证两个非参照组的差能否用各自相对于基准的差相减得到。`,
          controls: [select('base', '参照组', [['0','甲'],['1','乙'],['2','丙']], '0')],
          build({ base }) {
            const reference = Number(base), labels = ['甲','乙','丙'], means = [45, 52, 60], baseline = means[reference];
            return { x: [-0.5, 2.5], y: [0, 66], xTicks: levels, xLabel: '甲、乙、丙三组', yLabel: '预测得分',
              series: [
                series('bars', '非参照组', 'purple', means.map((value, i) => [i, value]).filter(([i]) => i !== reference), { width: 0.5 }),
                series('bars', '参照组', 'teal', [[reference, baseline]], { width: 0.5 }),
                series('line', '参照组平均', 'orange', [[-0.5, baseline], [2.5, baseline]], { dashed: true }),
              ],
              cells: { rows: labels, columns: ['预测值', '与基准差值'],
                values: means.map(value => [t`\(${value}\)`, t`\(${value - baseline}\)`]), highlights: [[reference, 0], [reference, 1]] },
              summary: t`以${labels[reference]}为基准，截距为 \(${baseline}\)。其余指示系数是相应组均值减 \(${baseline}\)。` };
          },
        },
        guided: {
          prompt: t`甲、乙、丙三组均值为 \(45,52,60\)。以乙为参照，写出饱和模型。`,
          steps: [t`乙的两个指示量都为 \(0\)，截距是 \(52\)。`, t`甲减乙是 \(-7\)，丙减乙是 \(8\)。`],
          answer: t`\(\hat y=52-7D_A+8D_C\)。`,
        },
        recall: { prompt: t`R 里如何让文字类别建立分组虚拟量？`,
          answer: t`把字段处理为因子，用 lm(score ~ factor(place), data = df)。若需要指定参照组，可在拟合前使用 relevel。` },
      },
      {
        id: 'logs-four-forms', title: '先看左右两侧是否取了对数',
        hook: t`同样的斜率数字，为什么有时解读为「分数差」，有时是「百分比」或「弹性」？`,
        paragraphs: [
          t`把对数差写成比率：\(\ln(y_2)-\ln(y_1)=\ln\!\left(\frac{y_2}{y_1}\right)\)。小比例 \(g\) 下，\(\ln(1+g)\approx g\)。因此一侧取对数时，那一侧的小变化自然以相对比例解读。哪一侧取对数，哪一侧的原始值就必须为正。线性回归的“线性”指模型对系数线性，作为输入的项可以是 \(\ln x\)、\(x^2\) 或交互。`,
          t`对数在左侧时，\(\Delta\widehat{\ln y}\) 先代表预测对数的差。指数还原是两个指数化预测值的比率，其百分比变化为 \(100(\exp(\Delta\widehat{\ln y})-1)\%\)。一般不能把指数化的拟合对数直接当成 \(E(Y\mid X)\)。`,
          t`双对数模型让 \(\hat\beta_1\) 成为弹性：\(x\) 变动 \(1\%\)，预测的 \(y\) 近似变动 \(\hat\beta_1\%\)。若 \(x\) 翻倍，线性近似可能偏离相当多，应使用 \(\ln2\) 或比率 \(2^{\hat\beta_1}\) 做精确换算。`,
        ],
        math: [
          f('水平与水平', t`\hat y=a+bx\quad\Rightarrow\quad\Delta\hat y=b\Delta x`, t`输入和输出都以各自自然单位计。`),
          f('对数结果，水平输入', t`\widehat{\ln y}=a+bx\quad\Rightarrow\quad\frac{\hat y_2^{*}}{\hat y_1^{*}}=e^{b\Delta x}`, t`这里 \(\hat y^*=\exp(\widehat{\ln y})\)，小变化时相对改变量约为 \(b\Delta x\)。`),
          f('水平结果，对数输入', t`\hat y=a+b\ln x\quad\Rightarrow\quad\Delta\hat y=b\ln\!\left(\frac{x_2}{x_1}\right)`, t`小变化时，用 \(x\) 的相对改变量乘以 \(b\) 近似输出单位差。`),
          f('双对数', t`\widehat{\ln y}=a+b\ln x\quad\Rightarrow\quad\frac{\hat y_2^{*}}{\hat y_1^{*}}=\left(\frac{x_2}{x_1}\right)^b`, t`小变化时代入 \(\%\Delta y^*\approx b(\%\Delta x)\)。`),
        ],
        figure: {
          title: '比较四种模型的小变化近似与精确结果',
          caption: t`先把输入只增加 \(1\%\)，看近似和精确是否贴近。再把输入加到 \(100\%\) 时比较误差，特别留意结果单位是分还是百分比。`,
          controls: [
            select('mode', '模型', [['ll','水平—水平'],['ly','对数结果'],['lx','对数输入'],['bb','双对数']], 'bb'),
            slider('gain', '输入增加的百分比', 1, 100, 1, 10),
          ],
          build({ mode, gain }) {
            const x2 = 10 * (1 + gain / 100), isRelative = mode === 'ly' || mode === 'bb';
            let model, approximate, slope;
            if (mode === 'll') { slope = 1.2; model = x => 20 + slope * (x - 10); approximate = slope * (x2 - 10); }
            if (mode === 'ly') { slope = 0.08; model = x => 20 * Math.exp(slope * (x - 10)); approximate = 100 * slope * (x2 - 10); }
            if (mode === 'lx') { slope = 7; model = x => 20 + slope * Math.log(x / 10); approximate = slope * gain / 100; }
            if (mode === 'bb') { slope = 0.65; model = x => 20 * (x / 10) ** slope; approximate = slope * gain; }
            const y2 = model(x2), exact = isRelative ? 100 * (y2 / 20 - 1) : y2 - 20;
            const unit = isRelative ? '\\%' : '\\,\\text{ points}';
            return { x: [8, 20.5], y: [Math.max(0, model(8) - 2), model(20.5) + 2], xLabel: '输入原值', yLabel: '输出原尺度预测',
              series: [series('line', '预测曲线', 'purple', curve(model, 8, 20.5)),
                series('segments', '输入差与输出差', 'orange', [[10, 20, x2, 20], [x2, 20, x2, y2]]),
                series('points', '比较的两点', 'teal', [[10, 20], [x2, y2]])],
              summary: t`\(x_1=10\)，\(x_2=${fmt(x2)}\)，系数 \(b=${fmt(slope)}\)。输出变化精确为 \(${fmt(exact, 4)}${unit}\)，小变化公式为 \(${fmt(approximate, 4)}${unit}\)。` };
          },
        },
        guided: {
          prompt: t`双对数模型的斜率为 \(0.65\)。若输入增加 \(10\%\)，分别算近似与精确的输出变化。`,
          steps: [t`近似为 \(0.65(10\%)=6.5\%\)。`, t`精确倍率为 \(1.10^{0.65}\)，从倍率减 \(1\) 再写成百分比。`],
          answer: t`近似 \(6.50\%\)，指数化预测值精确约增加 \(6.39\%\)。`,
        },
      },
      {
        id: 'quadratic-marginal', title: '曲线的边际效应会随起点变化',
        hook: t`投入的收益可能先增加、再降低。一个斜率数字能解释所有投入水平吗？`,
        paragraphs: [
          t`平方项让 \(x\) 对预测值的贡献弯曲。导数就是曲线在当前点的切线斜率。题目问小增量的边际效应时，就把其他变量固定，再把当前 \(x\) 代进导数。模型描述的边际关系不自动具有因果含义。`,
          t`如果问从 \(x\) 到 \(x+1\) 的精确变化，用两个预测相减。二次项的有限差为 \((x+1)^2-x^2=2x+1\)，所以比当前导数多一个平方项系数。若左侧为对数，先在对数尺度上做比较，再换百分数。`,
          t`转折点是导数为零的位置。正二阶导表示局部最小，负二阶导表示局部最大。但要检查转折点是否在样本区间里。某模型在更远的外推区才折返，观察范围可能只出现递增或递减的一段。`,
        ],
        math: [f('边际效应与转折点', t`\hat y=a+bx+cx^2,\quad\frac{d\hat y}{dx}=b+2cx,\quad x^\star=-\frac{b}{2c}\ (c\ne0)`,
          t`若使用中心化 \(u=x-x_0\) 写二次模型，算完的转折点先是 \(u^\star\)，再换回 \(x=x_0+u^\star\)。`)],
        figure: {
          title: '沿曲线滑动，看看切线何时变号',
          caption: t`先在默认模型里预测斜率由正变负的年龄，再把平方项朝零调，看转折点是否离开观察范围。`,
          controls: [slider('age', '年龄（岁）', 20, 60, 1, 40), slider('q', '平方项系数', -0.12, 0.12, 0.01, -0.08)],
          build({ age, q }) {
            const model = x => 100 + 2 * (x - 30) + q * (x - 30) ** 2;
            const marginal = 2 + 2 * q * (age - 30), center = model(age), turn = q === 0 ? null : 30 - 1 / q;
            const tangLeft = Math.max(20, age - 7), tangRight = Math.min(60, age + 7);
            const tang = [[tangLeft, center + marginal * (tangLeft - age)], [tangRight, center + marginal * (tangRight - age)]];
            const modelLine = curve(model, 20, 60), values = modelLine.concat(tang).map(([, y]) => y);
            return { x: [20, 60], y: [Math.min(...values) - 5, Math.max(...values) + 5], xLabel: '年龄（岁）', yLabel: '预测指数',
              series: [series('line', '平方项拟合', 'purple', modelLine), series('line', '当前切线', 'orange', tang),
                series('points', '当前点', 'teal', [[age, center]]),
                ...(turn !== null && turn >= 20 && turn <= 60 ? [series('points', '区间内转折点', 'rose', [[turn, model(turn)]])] : [])],
              summary: t`\(x=${age}\) 时切线斜率为 \(${fmt(marginal)}\)。${turn === null ? '平方项为零，无转折点。' : t`转折点约 \(x^\star=${fmt(turn)}\)，${turn >= 20 && turn <= 60 ? '在' : '不在'}观察区间内。`}` };
          },
        },
        guided: {
          prompt: t`默认 \(q=-0.08\)。求 \(40\) 岁的边际效应、从 \(40\) 到 \(41\) 岁的精确预测差，并定位转折点。`,
          steps: [t`切线斜率 \(2-0.16(40-30)=0.40\)。`, t`精确有限差为 \(0.40-0.08=0.32\)。`, t`令 \(2-0.16(x-30)=0\)，得 \(x=42.5\)。因平方项为负，是最大值。`],
          answer: t`边际效应 \(+0.40\)，一岁有限差 \(+0.32\)，峰值年龄 \(42.5\) 岁。`,
        },
      },
      {
        id: 'interactions-difference', title: '交互项让组差随输入而变',
        hook: t`两组都做同一种练习，但他们的提高速度不同。模型怎样把「起点差」和「斜率差」分开？`,
        paragraphs: [
          t`先在模型里分别代入 \(D=0\) 与 \(D=1\)，写出两条线。同一组沿 \(x\) 变化，读该组的完整斜率。比较两组在相同 \(x\) 处的预测差，读竖直间距。`,
          t`组指示变量的主系数是在 \(x=0\) 处的组差。如果观测从 \(x=4\) 开始，直接解释该主系数是在样本外比较。想看 \(x=4\) 处的组差，可以把另一变量重心移成 \(x-4\) 再写模型。`,
          t`如果两变量都是指示，四个组合分别预测四个均值，交互系数是「两次组差的差」。检验斜率是否相同，只需检验交互系数是否为零。要说两条预测线重合，还要比较主组别截距。`,
        ],
        math: [
          f('斜率与组差', t`\hat y=a+bx+cD+dxD,\quad\frac{\partial\hat y}{\partial x}=b+dD,\quad\hat y_1(x)-\hat y_0(x)=c+dx`, t`交互使组别差取决于 \(x\)，也使 \(x\) 的斜率取决于组别。`),
        ],
        figure: {
          title: '拉开两组线，再量同一输入处的竖直差',
          caption: t`将交互系数归零前预测会发生什么。然后给它正值或负值，看斜率差和当前组差是否是同一个数。`,
          controls: [slider('h', '练习次数', 0, 8, 1, 4), slider('delta', '交互系数', -3, 3, 0.2, -1)],
          build({ h, delta }) {
            const y0 = 20 + 2 * h, y1 = 26 + (2 + delta) * h, hi = 26 + (2 + delta) * 8;
            return { x: [0, 8.5], y: [14, Math.max(40, hi + 3)], xLabel: '练习次数', yLabel: '预测分数',
              series: [series('line', t`\(D=0\)`, 'purple', [[0, 20], [8, 36]]),
                series('line', t`\(D=1\)`, 'teal', [[0, 26], [8, hi]]),
                series('segments', '固定输入的组差', 'orange', [[h, y0, h, y1]]),
                series('points', '比较位置', 'rose', [[h, y0], [h, y1]])],
              summary: t`组内斜率分别为 \(2\) 和 \(${fmt(2+delta)}\)。在 \(x=${h}\) 处，组差为 \(6+(${fmt(delta)})x=${fmt(y1-y0)}\)。` };
          },
        },
        guided: {
          prompt: t`默认 \(\hat y=20+2x+6D-xD\)。比较两个组的斜率。若 \(x,D\) 都是指示变量，交互系数又可以如何计算？`,
          steps: [t`\(D=0\) 时斜率 \(2\)，\(D=1\) 时斜率 \(2-1=1\)。`, t`在 \(x=0\) 时组差 \(6\)，在 \(x=1\) 时组差 \(5\)，后一项减前一项得 \(-1\)。`],
          answer: t`交互系数是斜率差 \(1-2=-1\)，也是两个二元组差的差 \(5-6=-1\)。`,
        },
        recall: { prompt: t`怎样在 R 中同时拟合 \(\,x,D,xD\,\)？`, answer: t`lm(score ~ x * D, data = df)，其中 * 展开为 x + D + x:D。多元加项用 +，显式平方可用 I(x^2)。` },
      },
      {
        id: 'short-long-ovb', title: '删除一个变量，原来的系数为什么会变？',
        hook: t`控制训练经历后，设备使用的估计系数变小了。训练必须同时和哪些东西相关，短回归系数才会偏高？`,
        paragraphs: [
          t`长回归把训练 \(z\) 与设备使用 \(x\) 分开估计。短回归只看 \(x\)，其中会混入 \(z\) 随 \(x\) 系统变动时给结果带来的那部分变化。关键是找长回归的 \(z\) 系数与辅助回归的斜率。`,
          t`把辅助式 \(z=\hat\delta_0+\hat\delta_1x+\hat v\) 代入长回归拟合。代入后，跟 \(x\) 同步的部分变为 \((\hat\beta_x^\ell+\hat\beta_z^\ell\hat\delta_1)x\)。\(\hat v\) 与 \(x\) 样本正交，长式残差也正交，所以这就是短式斜率。`,
          t`两个因子同号时短式斜率更大，异号时更小。这里「变大」是数值更大，并非绝对值必然更大。长回归的系数也不一定是因果效应。若还有其他控制，三个回归应保留同一批相关控制。`,
        ],
        math: [f('短回归减长回归', t`\hat\beta_x^{s}-\hat\beta_x^{\ell}=\hat\beta_z^{\ell}\hat\delta_1,\qquad z=\delta_0+\delta_1 x+v`,
          t`需要的是 \(z\) 在长回归中的系数与 \(z\) 对 \(x\) 的辅助斜率，单独知道 \(z\) 与结果的边际相关不够。`)],
        figure: {
          title: '控制一个变量，观察拟合斜率如何分解',
          caption: t`先设两个因子都为正，找哪根线更陡。再令辅助斜率为零，检查长短线的斜率是否相同。蓝色长式是固定 \(z=0\) 的切片。`,
          controls: [slider('delta', t`训练随设备改变 \(\hat\delta_1\)`, -2, 2, 0.1, 0.6),
            slider('gamma', t`训练的长式系数 \(\hat\beta_z^\ell\)`, -3, 3, 0.2, 2)],
          build({ delta, gamma }) {
            const xs = [-2,-1,0,1,2], v = [1,-2,0,2,-1], residuals = [0.5,-1,1,-1,0.5];
            const data = xs.map((x,i) => [x, 10 + 1.2*x + gamma*(delta*x+v[i]) + residuals[i]]);
            const fitted = fitLine(data), x = [-2.3, 2.3];
            const values = data.map(([, y]) => y).concat(x.map(u => fitted.fitted(u)));
            return { x, y: [Math.min(5,...values)-1, Math.max(15,...values)+1], xLabel: '设备使用强度（中心化）', yLabel: '预测产出',
              series: [fitSeries(fitted, ...x, '短式拟合'),
                series('line', t`长式切片（\(z=0\)）`, 'blue', x.map(u => [u, 10 + 1.2*u]), { dashed: true }),
                series('points', '观测值', 'purple', data)],
              summary: t`长式斜率 \(1.2\)，短式斜率 \(${fmt(fitted.slope)}\)，差为 \((${fmt(gamma)})(${fmt(delta)})=${fmt(gamma*delta)}\)。` };
          },
        },
        guided: {
          prompt: t`设备的短式斜率为 \(3.2\)，经验的长式系数为 \(2.4\)，辅助式中经验对设备的斜率为 \(-0.5\)。求设备的长式斜率。`,
          steps: [t`短式减长式为 \(2.4(-0.5)=-1.2\)。`, t`因此长式为 \(3.2-(-1.2)=4.4\)。`],
          answer: t`设备使用的长式斜率估计是 \(4.4\)。`,
        },
      },
      {
        id: 'conditional-causal-control', title: '控制与因果：同一层里还要能比较',
        hook: t`资历既影响谁报名培训，也影响表现。按资历分层之后，怎样才有理由把剩下的组差归给培训？`,
        paragraphs: [
          t`简单相关把所有人混在一起。控制是尝试在同一组可观测背景下比较。因果解释需要处理状态在控制变量给定后近似随机；若动力仍同时影响报名与表现，就尚未达到该条件。`,
          t`某些层如果只有处理组或只有对照组，数据没有提供同层直接比较。即使回归软件给出系数，也可能依赖函数形式跨层推断。看分层后双方的覆盖，再判断可比较到什么范围。`,
          t`控制项既要与问题相关，也要在处理之前定义合适。把处理的后果误当控制变量可能截断要估计的作用路径。随机分配或可信的准实验给出设计依据，回归负责计算比较，不能自行创造分配依据。`,
          t`按原版第 41 页区分三个目的。预测问新观察会有什么结果，描述问组间有多大差异，因果问同一对象若改变处理会发生什么。课件在自然实验下列出了双重差分（difference-in-differences）、工具变量（instrumental variables）和断点回归（regression discontinuity）。这些名称提示因果解释需要额外的研究设计。`,
        ],
        math: [f('给定事前背景的处理比较', t`E(Y\mid D=1,Z=z)-E(Y\mid D=0,Z=z)`, t`两组都出现在该 \(z\) 层且分配近似随机时，才有该层因果效应的解释依据。`)],
        figure: {
          title: '检查分层后还有没有对照',
          caption: t`先看有重叠的数据，再改成按资历完全分配。预测哪一层还能直接计算培训组减对照组。`,
          controls: [select('mode', '组分配', [['overlap', '两层都有两种处理'], ['separate', '处理由资历完全决定']], 'overlap')],
          build({ mode }) {
            const overlap = mode === 'overlap';
            const untreated = overlap ? [[0,55],[1,75]] : [[0,55]];
            const treated = overlap ? [[0,60],[1,80]] : [[1,80]];
            return { x: [-0.45, 1.45], y: [45, 85], xTicks: [0,1], xLabel: '资历低与资历高', yLabel: '结果分数',
              series: [series('points', '未培训', 'purple', untreated), series('points', '已培训', 'teal', treated),
                ...(overlap ? [series('segments', '同层差值', 'orange', [[0,55,0,60],[1,75,1,80]])] : [])],
              summary: overlap ? t`两个资历层都可读出 \(5\) 分的同层差值。因果解释还要用资历内的分配依据。`
                : t`每一层缺一个组别。可观测的跨层差为 \(25\) 分，无法单凭该差分出资历关联与培训效果。` };
          },
        },
        guided: {
          prompt: t`在可比较的两层里，组差都为 \(5\) 分。研究者说因为样本随机抽来，所以这必然是因果。要补上什么论据？`,
          steps: [t`抽样机制只关乎哪些人进样本。`, t`应说明同一资历层内处理是随机或因设计近似随机，并检查观测支持。`],
          answer: t`说明同层处理分配的可比性，才能把同层预测差解释为培训效应。`,
        },
      },
    ],
    takeaway: [t`任何系数解读先写比较对象、参照组、固定项、单位和输入的变化量。`,
      t`对数用比率，平方项用位置相关的斜率，交互项先代入组别。`,
      t`短长系数差来自长式系数乘辅助斜率。预测比较要配上识别依据后才谈因果。`],
    worked: {
      prompt: t`拟合 \(\widehat{\ln y}=1.1+0.60\ln x+0.20D-0.15D\ln x\)，\(D\) 为晚班指示。求两组的弹性和 \(x=4\) 时晚班相对早班的指数化预测值之比。若交互项标准误为 \(0.06\)，检验两组弹性相等的 \(t\) 是多少？`,
      steps: [t`早班代 \(D=0\)，弹性 \(0.60\)。晚班代 \(D=1\)，弹性 \(0.60-0.15=0.45\)。`,
        t`同样 \(x=4\)，预测对数差 \(0.20-0.15\ln4\approx-0.00794\)。比率为 \(e^{-0.00794}\approx0.9921\)。`,
        t`同弹性意味着交互系数为零，所以 \(t=\frac{-0.15-0}{0.06}=-2.5\)。拒绝规则还要用给定的自由度和显著性水平。`],
      answer: t`弹性 \(0.60\) 与 \(0.45\)，指数化预测比率约 \(0.9921\)，交互项检验统计量 \(t=-2.5\)。`,
    },
  });
})();
