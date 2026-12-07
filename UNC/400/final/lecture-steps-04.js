(() => {
  'use strict';

  const t = String.raw;
  const normalPoints = Array.from({ length: 81 }, (_, index) => {
    const z = (index - 40) / 10;
    return [z, Math.exp(-(z ** 2) / 2) / Math.sqrt(2 * Math.PI)];
  });
  window.LectureSteps ??= {};
  window.LectureSteps['04'] = {
    'density-as-limit': {
      title: '密度可以超过 1，概率怎么还能是 0 到 1？',
      steps: [
        {
          setup: t`A scale error is equally likely across equal-length intervals from \(0\) to \(0.5\) grams. The first half of that range has probability \(0.5\).`,
          prompt: t`If the first bin is \(0.25\) grams wide, what density height makes its area \(0.5\)?`,
          options: [t`\(0.5\,\mathrm{g}^{-1}\)`, t`\(2\,\mathrm{g}^{-1}\)`, t`\(0.125\,\mathrm{g}^{-1}\)`], correct: 1,
          hint: 'Use rectangle area: width times height equals probability.',
          explain: t`Height is \(\frac{0.5}{0.25}=2\,\mathrm{g}^{-1}\). The product \(0.25\,\mathrm g\cdot2\,\mathrm{g}^{-1}=0.5\) is a probability.`,
          explainZh: t`密度（density）是每单位横轴长度的概率。高可以超过 \(1\)。真正的概率是面积 \(0.25\times2=0.5\)。`,
          visual: { kind: 'density', points: [[0,2],[.5,2]], shade: [0,.25], caption: 'The shaded rectangle is the first bin.', unit: 'grams', before: true }
        },
        {
          setup: t`Cut each bin in half again. The new bin width is \(0.125\) grams, and its probability is \(0.25\).`,
          prompt: 'What happens to the density height?',
          options: [t`It becomes \(1\,\mathrm{g}^{-1}\).`, t`It becomes \(4\,\mathrm{g}^{-1}\).`, t`It stays \(2\,\mathrm{g}^{-1}\).`], correct: 2,
          hint: 'Both the width and the probability were halved.',
          explain: t`The ratio \(\frac{0.25}{0.125}=2\,\mathrm{g}^{-1}\) stays fixed. A narrower interval gets less probability because it covers less area.`,
          explainZh: t`宽和面积同时减半，面积除以宽得到的高不变。窄箱子概率小，是因为覆盖面积小。`
        },
        {
          setup: t`The continuous density has height \(2\,\mathrm{g}^{-1}\) at \(x=0.25\) grams.`,
          prompt: t`What is the probability of an error of exactly \(0.25\) grams?`,
          options: [t`\(0\)`, t`\(0.25\)`, t`\(2\)`], correct: 0,
          hint: 'A single point has no width.',
          explain: t`A single point has zero area under a continuous density, so \(P(X=0.25)=0\). A short interval containing that point can have positive probability.`,
          explainZh: t`单点有高度，却没有宽度，积不出面积。包含该点的一小段有宽度，所以概率可以大于零。`
        },
        {
          setup: 'To check a proposed probability density function, look at the height over its whole range and the total area.',
          prompt: 'Which two requirements must a valid density satisfy?',
          options: ['Every height is at most one, and the support is finite.', 'The height is nonnegative, and the total area is one.', 'The peak height is one, and the graph is symmetric.'], correct: 1,
          hint: 'Probabilities are areas, and the entire range contains all possible outcomes.',
          explain: 'A probability density is nonnegative and has total area one. Its shape can be asymmetric, its height can exceed one, and its support can be unbounded.',
          explainZh: '概率密度函数（PDF）不能用负高度制造负概率。归一化就是把全体面积调成一。'
        }
      ],
      example: {
        title: '时间换成秒，为什么密度的数值变小了？',
        question: t`等车时间均匀分布在 \(0\) 到 \(2\) 分钟。换成 \(0\) 到 \(120\) 秒，前 \(30\) 秒的概率有没有改变？`,
        answer: [
          t`用分钟算的宽是 \(0.5\)，高是 \(\frac12\)，面积为 \(\frac14\)。`,
          t`用秒算的宽是 \(30\)，高是 \(\frac1{120}\)，面积还是 \(\frac14\)。单位换了，概率没换。`
        ]
      }
    },
    'probability-is-area': {
      title: '把等车概率画成矩形或三角形',
      steps: [
        {
          setup: t`Wait time \(W\) is uniform from \(0\) through \(8\) minutes. The total rectangle area must equal \(1\).`,
          prompt: 'What is the height of the density rectangle?',
          options: [t`\(8\,\mathrm{min}^{-1}\)`, t`\(1\,\mathrm{min}^{-1}\)`, t`\(\frac18\,\mathrm{min}^{-1}\)`], correct: 2,
          hint: 'The width is eight minutes. What height gives area one?',
          explain: t`For a uniform density, the constant height is the reciprocal of the support width. Here \(8\cdot\frac18=1\).`,
          explainZh: t`均匀分布（uniform distribution）用等高矩形表示。总宽 \(8\)，总面积 \(1\)，所以高度是 \(\frac18\)。`
        },
        {
          setup: t`The density is \(\frac18\,\mathrm{min}^{-1}\) for waits between \(0\) and \(8\) minutes.`,
          prompt: t`What is \(P(2<W\le5)\)?`,
          options: [t`\(\frac38\)`, t`\(\frac28\)`, t`\(\frac58\)`], correct: 0,
          hint: 'Find the width from two to five, then multiply by the density height.',
          explain: t`The width is \(5-2=3\) minutes, so the area is \(3\cdot\frac18=\frac38\). The inclusion of either endpoint makes no difference for this continuous wait.`,
          explainZh: t`阴影是宽 \(3\)、高 \(\frac18\) 的矩形。端点单独的概率为零，所以把 \(\le\) 换成 \(<\) 不影响这个概率。`,
          visual: { kind: 'density', points: [[0,.125],[8,.125]], shade: [2,5], caption: 'The area of this strip gives the interval probability.', unit: 'minutes', before: true }
        },
        {
          setup: t`A second waiting-time density increases linearly from \(0\) at \(0\) minutes to \(\frac14\) at \(8\) minutes. At \(4\) minutes its height is \(\frac18\).`,
          prompt: t`For the second density, what is \(P(W\le4)\)?`,
          options: [t`\(\frac12\)`, t`\(\frac14\)`, t`\(\frac18\)`], correct: 1,
          hint: 'The left region is a triangle, so use half the base times height.',
          explain: t`The triangle has area \(\frac12\cdot4\cdot\frac18=\frac14\). The first half of the wait range holds less than half the probability because the density rises.`,
          explainZh: t`左半段是底 \(4\)、高 \(\frac18\) 的三角形，面积 \(\frac14\)。虽然横轴切半，右边密度更高，所以不是各占一半。`,
          visual: { kind: 'density', points: [[0,0],[8,.25]], shade: [0,4], caption: 'The left half of the support covers a triangle.', unit: 'minutes', before: true }
        },
        {
          setup: t`For the rising density, the full area is \(1\), and the area to the left of \(4\) is \(\frac14\).`,
          prompt: t`What is \(P(W>4)\)?`,
          options: [t`\(\frac14\)`, t`\(\frac12\)`, t`\(\frac34\)`], correct: 2,
          hint: 'Use one minus the left-side probability.',
          explain: t`The right tail is the rest of the area: \(1-\frac14=\frac34\). This avoids calculating the trapezoid directly.`,
          explainZh: t`右尾（right tail）可以用左边的补集。用 \(1-\frac14\) 比直接算右边梯形快。`
        }
      ],
      example: {
        title: '区间的一半落在支持集外，还能整段算面积吗？',
        question: t`\(W\) 在 \(0\) 到 \(8\) 分钟上均匀分布。\(P(-2<W<2)\) 是 \(\frac48\) 还是 \(\frac28\)？`,
        answer: [
          t`支持集外密度为零，\(-2\) 到 \(0\) 那段没有概率。`,
          t`真正有面积的是 \(0\) 到 \(2\)，所以概率是 \(2\cdot\frac18=\frac14\)。`
        ]
      }
    },
    'cdf-and-quantiles': {
      title: '从累计概率求一段，也能倒着找门槛',
      steps: [
        {
          setup: t`The CDF gives the fraction of riders whose waits have ended by time \(w\): \(F(w)=P(W\le w)\).`,
          table: {
            head: ['Minutes', t`\(F(w)\)`],
            rows: [[t`\(0\)`,t`\(0\)`],[t`\(2\)`,t`\(0.25\)`],[t`\(6\)`,t`\(0.75\)`],[t`\(8\)`,t`\(1\)`]],
            highlight: [[1,1],[2,1]]
          },
          prompt: t`What fraction of riders finish waiting after \(2\) minutes and by \(6\) minutes?`,
          options: [t`\(0.50\)`, t`\(0.75\)`, t`\(1.00\)`], correct: 0,
          hint: 'The value at six minutes includes everyone who finished by two minutes.',
          explain: t`\(P(2<W\le6)=F(6)-F(2)=0.75-0.25=0.50\). Subtract the earlier cumulative total from the later one.`,
          explainZh: t`\(F(6)\) 已经把两分钟以内的也算进去了。减去 \(F(2)\)，就只剩这段新增的 \(0.50\)。`
        },
        {
          setup: t`The \(80\)th percentile is a wait time \(q\) with \(F(q)=0.80\) in this continuous uniform model.`,
          prompt: 'Which interpretation matches that percentile?',
          options: [t`\(80\%\) of waits are strictly longer than \(q\).`, t`\(80\%\) of waits are at or below \(q\).`, t`A wait is exactly \(q\) with probability \(80\%\).`], correct: 1,
          hint: 'A cumulative probability is measured from the left.',
          explain: t`By definition \(F(q)\) gives the fraction at or below \(q\). That leaves \(20\%\) of waits above \(q\).`,
          explainZh: t`第 \(80\) 百分位（80th percentile）左边累计 \(80\%\)，右边剩 \(20\%\)。它是一个时间门槛。`
        },
        {
          setup: t`For uniform waits from \(0\) to \(8\) minutes, \(F(w)=\frac w8\) within the support.`,
          prompt: t`Which wait has \(F(w)=0.80\)?`,
          options: [t`\(0.8\) minutes`, t`\(1.6\) minutes`, t`\(6.4\) minutes`], correct: 2,
          hint: t`Solve \(\frac w8=0.80\) for \(w\).`,
          explain: t`Multiply both sides by \(8\) to get \(w=8(0.80)=6.4\) minutes. A percentile is on the data scale, in minutes here.`,
          explainZh: t`为了反查门槛，把累计概率 \(0.80\) 代进去解，\(w=6.4\) 分钟。百分位的答案用原始单位。`
        },
        {
          setup: 'A continuous density is higher near time A than near time B. Compare equal, very small steps to the right.',
          prompt: 'Where does the CDF rise faster?',
          options: ['Near A', 'Near B', 'At the same rate at both'], correct: 0,
          hint: 'Each step adds a thin strip of area. Its height determines how much.',
          explain: t`The strip near A has more area. Where the density is continuous, the slope of the CDF is \(F'(w)=f(w)\).`,
          explainZh: t`横轴移动同样一点距离，高度更大的地方加进来更多面积。密度连续处，CDF 的斜率就是密度。`
        }
      ],
      example: {
        title: '连续分布的中位数一定在支持集正中间吗？',
        question: t`等待时间的密度从 \(0\) 到 \(8\) 分钟一直升高。已知 \(F(4)=\frac14\)。中位数比 \(4\) 分钟长还是短？`,
        answer: [
          t`中位数（median）要让左侧累计概率达到 \(\frac12\)。现在 \(4\) 分钟只积了 \(\frac14\)。`,
          t`需要向右走，直到左侧面积达到一半，所以中位数大于 \(4\) 分钟。`
        ]
      }
    },
    'continuous-mean-variance': {
      title: '两个分布平均都为零，哪个误差更大？',
      steps: [
        {
          setup: t`A measurement error \(X\) is uniform from \(-2\) to \(2\) grams. The density has the same shape to either side of zero.`,
          prompt: 'What is the mean error?',
          options: [t`\(1\) gram`, t`\(0\) grams`, t`\(2\) grams`], correct: 1,
          hint: 'Pair each small interval on the right with its mirror on the left.',
          explain: 'Each positive error has matching negative probability weight at the same distance. The mean is the balance point at zero.',
          explainZh: t`正误差 \(x\) 和负误差 \(-x\) 得到相同权重，相加抵消。这个有界分布的均值就是对称中心 \(0\)。`
        },
        {
          setup: t`In a very thin interval of width \(dx\) near \(x\), the approximate probability weight is \(f(x)\,dx\).`,
          prompt: t`Which integral adds the error values weighted by probability to give \(E(X)\)?`,
          options: [t`\(\int f(x)\,dx\)`, t`\(\int x^2 f(x)\,dx\)`, t`\(\int x f(x)\,dx\)`], correct: 2,
          hint: 'Each thin interval contributes its location times its probability weight.',
          explain: t`\(E(X)=\int x f(x)\,dx\), integrating over the full support. The unweighted density integral gives total probability, while the \(x^2\) integral gives \(E(X^2)\).`,
          explainZh: t`把每小段的代表值 \(x\) 乘该段的概率权重，再积分求和。只积 \(f\) 会得到总概率 \(1\)，多一个 \(x\) 才是期望。`
        },
        {
          setup: t`Scale A has an error uniform on \([-1,1]\) grams. Scale B has an error uniform on \([-2,2]\) grams. Both means are zero.`,
          prompt: 'Which scale has the larger error variance?',
          options: ['Scale B', 'Scale A', 'They have equal variance.'], correct: 0,
          hint: 'Scale B stretches every possible deviation in Scale A by a factor of two.',
          explain: t`Stretching the errors by \(2\) multiplies their squared deviations by \(4\). Consequently B has four times the variance of A.`,
          explainZh: t`把 A 的误差乘 \(2\) 会生成 B 的均匀分布。到均值的距离翻倍，平方偏差变四倍，所以 B 方差更大。`,
          visual: { kind: 'intervals', unit: 'grams', reference: 0, values: [{label: 'Scale A', lo: -1, hi: 1}, {label: 'Scale B', lo: -2, hi: 2}], caption: 'Both ranges have the same center.', before: true }
        },
        {
          setup: t`Using squared deviations, you find a measurement error variance of \(9\) grams squared.`,
          prompt: 'What standard deviation expresses the spread in the original units?',
          options: [t`\(9\) grams`, t`\(3\) grams`, t`\(81\) grams`], correct: 1,
          hint: 'Undo the squaring by taking a square root.',
          explain: t`The standard deviation is \(\sqrt9=3\) grams. Squaring gives variance in squared units, and the square root returns to grams.`,
          explainZh: t`方差（variance）单位是克平方。开根号得 \(3\) 克，回到误差原来的单位，这就是标准差。`
        }
      ],
      example: {
        title: '把每台秤调准两克，稳定程度会提高吗？',
        question: t`校准前 \(E(X)=2\) 克、标准差为 \(0.3\) 克。对每次读数统一减 \(2\) 克。新均值和标准差是多少？`,
        answer: [
          t`每个读数少 \(2\) 克，均值也少 \(2\) 克，变为 \(0\) 克。`,
          t`读数和均值一起平移，它们的距离不变，标准差仍为 \(0.3\) 克。`
        ]
      }
    },
    'normal-standardization': {
      title: '原始分钟换成离均值几个标准差',
      steps: [
        {
          setup: t`Individual commute time is normally distributed with mean \(20\) minutes and standard deviation \(4\) minutes.`,
          prompt: t`How far is a \(24\)-minute commute from the mean, in standard deviations?`,
          options: [t`\(4\) above`, t`\(1\) above`, t`\(1\) below`], correct: 1,
          hint: 'Find the difference in minutes, then divide by the standard deviation.',
          explain: t`The standardized position is \(z=\frac{24-20}{4}=1\). It is positive because the commute time is above the mean.`,
          explainZh: t`标准化（standardization）是把“多 \(4\) 分钟”改说成“多一个标准差”。\(z=1\) 不带分钟单位。`
        },
        {
          setup: t`A standard normal table gives \(\Phi(1)=P(Z\le1)=0.8413\). A \(24\)-minute commute corresponds to \(z=1\).`,
          prompt: t`What is the probability an individual commute exceeds \(24\) minutes?`,
          options: [t`\(0.8413\)`, t`\(0.5000\)`, t`\(0.1587\)`], correct: 2,
          hint: 'The table gives the left tail. The question asks for the right tail.',
          explain: t`\(P(X>24)=P(Z>1)=1-0.8413=0.1587\). Changing the scale leaves the selected area unchanged.`,
          explainZh: t`超过 \(24\) 分钟在右边，而 \(\Phi(1)\) 查的是左边。用补集得 \(0.1587\)。`
        },
        {
          setup: t`Times of \(16\) and \(24\) minutes correspond to \(z=-1\) and \(z=1\). The table gives \(\Phi(-1)=0.1587\) and \(\Phi(1)=0.8413\).`,
          prompt: 'What is the probability that a commute finishes between those times?',
          options: [t`\(0.6826\)`, t`\(0.8413\)`, t`\(0.3174\)`], correct: 0,
          hint: 'Subtract the left area at the lower boundary from the left area at the upper boundary.',
          explain: t`\(P(16<X<24)=\Phi(1)-\Phi(-1)=0.6826\). Adding the two outside tails gives the complementary probability.`,
          explainZh: t`中间段是大累计减小累计：\(0.8413-0.1587=0.6826\)。把两边尾部相加会得到区间之外的概率。`,
          visual: { kind: 'density', points: normalPoints, shade: [-1,1], caption: 'The shaded interval runs from one standard deviation below the mean to one above.', unit: 'z-score', before: true }
        },
        {
          setup: t`Route A has mean \(20\) minutes and standard deviation \(4\). Route B has mean \(30\) minutes and standard deviation \(2\). Both are normal.`,
          prompt: t`Which route has the smaller probability of exceeding its own mean by more than \(4\) minutes?`,
          options: ['Route A', 'Route B', 'The probabilities are the same.'], correct: 1,
          hint: 'Convert the four-minute difference to a z-score separately for each route.',
          explain: t`The thresholds are \(z=1\) for A and \(z=2\) for B. The tail above \(2\) is smaller, so route B has the smaller probability.`,
          explainZh: t`同样多 \(4\) 分钟，在 A 是 \(1\) 个标准差，在 B 是 \(2\) 个。B 的门槛相对更远，右尾更小。`
        }
      ],
      example: {
        title: '题目问 z 值，这是在转换概率吗？',
        question: t`睡眠时长 \(\mu=7\) 小时、\(\sigma=0.5\) 小时。已知某人的 \(z=-1.2\)，他睡了多久？`,
        answer: [
          t`\(z=-1.2\) 表示比均值少 \(1.2\) 个标准差，少的是 \(1.2(0.5)=0.6\) 小时。`,
          t`原始时间是 \(7-0.6=6.4\) 小时。这里给了标准化位置，直接还原单位即可。`
        ]
      }
    },
    'inverse-normal': {
      title: '先找左侧面积，再找截止时间',
      steps: [
        {
          setup: t`Commute times are normal with mean \(20\) minutes and standard deviation \(4\) minutes. You want only \(10\%\) to take longer than the cutoff.`,
          prompt: 'What cumulative area should you look up in a left-tail standard normal table?',
          options: [t`\(0.10\)`, t`\(0.50\)`, t`\(0.90\)`], correct: 2,
          hint: 'The table gives the fraction to the left of the cutoff.',
          explain: t`If \(10\%\) lie above the cutoff, \(90\%\) lie at or below it. Look for \(\Phi(z)=0.90\).`,
          explainZh: t`“Only \(10\%\) take longer” 给的是右尾。左侧累计表要查 \(1-0.10=0.90\)。`
        },
        {
          setup: t`The table gives \(\Phi(1.282)\approx0.90\). The mean and standard deviation are still \(20\) and \(4\) minutes.`,
          prompt: 'What is the cutoff in minutes?',
          options: [t`About \(25.13\) minutes`, t`About \(21.28\) minutes`, t`About \(14.87\) minutes`], correct: 0,
          hint: t`Undo standardization: multiply the z-score by \(\sigma\), then add \(\mu\).`,
          explain: t`The cutoff is \(x=\mu+z\sigma=20+1.282(4)\approx25.13\) minutes. The positive z-score places it above the mean.`,
          explainZh: t`先把 \(1.282\) 个标准差换成约 \(5.13\) 分钟，再加到均值 \(20\) 上。截止时间是约 \(25.13\) 分钟。`
        },
        {
          setup: t`The upper cutoff with \(10\%\) above it is \(25.13\) minutes. The normal curve is symmetric about \(20\) minutes.`,
          prompt: t`What cutoff has \(10\%\) of commutes below it?`,
          options: [t`\(25.13\) minutes`, t`About \(14.87\) minutes`, t`\(16.00\) minutes`], correct: 1,
          hint: 'Use the same distance from the mean on the opposite side.',
          explain: t`The lower cutoff uses \(z=-1.282\), so \(x=20-1.282(4)\approx14.87\) minutes. Equal tail areas occur at opposite z-scores.`,
          explainZh: t`两端尾部面积一样大，离均值就一样远。上面加了约 \(5.13\)，下面就减约 \(5.13\)。`
        },
        {
          setup: t`You want the central \(95\%\) of commute times in a symmetric interval.`,
          prompt: 'What cumulative area lies to the left of the upper endpoint?',
          options: [t`\(0.95\)`, t`\(0.025\)`, t`\(0.975\)`], correct: 2,
          hint: 'Split the leftover probability equally between the two tails.',
          explain: t`The outside \(0.05\) is split into two tails of \(0.025\). The upper endpoint has only \(0.025\) above it, so its left area is \(0.975\).`,
          explainZh: t`中间留 \(95\%\)，两边各余 \(2.5\%\)。查上端时要用左侧累计 \(97.5\%\)，对应 \(z\approx1.96\)。`
        }
      ],
      example: {
        title: '“最快的四分之一”要查哪一边？',
        question: t`送达时间近似正态，均值 \(40\) 分钟、标准差 \(6\) 分钟。最快的 \(25\%\) 最多用多久？已知 \(\Phi(-0.674)\approx0.25\)。`,
        answer: [
          t`越快，用时越短。最快的 \(25\%\) 在左侧，标准化门槛是 \(z=-0.674\)。`,
          t`换回时间 \(40+(-0.674)(6)\approx35.96\) 分钟。它比均值小，方向吻合。`
        ]
      }
    },
    'heavy-tails-and-family': {
      title: '极端值多不多？几种常见分布怎么认？',
      steps: [
        {
          setup: t`For \(x\ge1\), a power-law density is \(f(x)=(k-1)x^{-k}\) with \(k>1\). Its right-tail probability is \(P(X>x)=x^{1-k}\).`,
          prompt: t`When \(k=2\), what happens to the tail probability when the threshold doubles?`,
          options: ['It is cut in half.', 'It falls to one fourth.', 'It doubles.'], correct: 0,
          hint: t`The tail formula becomes \(x^{-1}\). Compare \(x^{-1}\) and \((2x)^{-1}\).`,
          explain: t`The tail probability becomes \((2x)^{-1}=\frac12x^{-1}\). The density height drops to one fourth because the density uses \(x^{-2}\).`,
          explainZh: t`尾概率累加门槛后所有面积，跟 \(x^{-1}\) 成比例。门槛翻倍，面积减半。点上的密度跟 \(x^{-2}\) 成比例，变成四分之一。`
        },
        {
          setup: t`In the same power-law model, \(\ln f(x)=\ln(k-1)-k\ln x\) for \(x\ge1\).`,
          prompt: t`What slope would you see on a plot of \(\ln f(x)\) against \(\ln x\) when \(k=2\)?`,
          options: [t`\(-1\)`, t`\(-2\)`, t`\(2\)`], correct: 1,
          hint: t`Find the coefficient of the horizontal coordinate \(\ln x\).`,
          explain: t`The slope on log-log axes is \(-k=-2\). The tail probability uses a different exponent, \(1-k=-1\).`,
          explainZh: t`双对数图（log-log plot）看的是 \(\ln f\) 随 \(\ln x\) 怎么变。这个斜率为 \(-2\)，不是尾概率的指数 \(-1\)。`
        },
        {
          setup: t`\(Z_1,Z_2,Z_3\) are independent standard normal variables. Form \(U=Z_1^2+Z_2^2+Z_3^2\).`,
          prompt: t`What distribution does \(U\) follow?`,
          options: [t`Standard normal`, t`Student's \(t\) with \(3\) degrees of freedom`, t`Chi-square with \(3\) degrees of freedom`], correct: 2,
          hint: 'You are adding squared independent standard normal values.',
          explain: t`A sum of three independent squared standard normal variables has a \(\chi^2_3\) distribution. Its values are nonnegative.`,
          explainZh: t`三个独立标准正态量平方再相加，得到自由度为 \(3\) 的卡方分布（chi-square）。每一项都非负。`
        },
        {
          setup: t`\(Z\) is standard normal and \(U\) is independent chi-square with \(\nu\) degrees of freedom.`,
          prompt: t`Which expression has a Student's \(t_\nu\) distribution?`,
          options: [t`\(\frac{Z}{\sqrt{\frac U\nu}}\)`, t`\(Z^2+U\)`, t`\(\frac U\nu\)`], correct: 0,
          hint: 'Use the signed normal value on top and a positive scale estimate on the bottom.',
          explain: t`Dividing \(Z\) by \(\sqrt{\frac U\nu}\) gives \(t_\nu\). The denominator varies, which helps explain the heavier tails than a standard normal at small degrees of freedom.`,
          explainZh: t`\(t\) 分布（Student’s t distribution）的分子是带正负号的 \(Z\)，分母是随机尺度 \(\sqrt{\frac U\nu}\)。分母偶尔很小，会放大统计量的绝对值。`
        },
        {
          setup: t`\(U\) and \(V\) are independent chi-square variables with degrees of freedom \(3\) and \(5\), respectively.`,
          prompt: t`Which expression has an \(F_{3,5}\) distribution?`,
          options: [t`\(\frac UV\)`, t`\(\frac{\frac U3}{\frac V5}\)`, t`\(\frac{\frac V5}{\frac U3}\)`], correct: 1,
          hint: 'Divide each chi-square by its own degrees of freedom, and preserve numerator and denominator order.',
          explain: t`The ratio of the two independent scaled chi-squares gives \(F_{3,5}\). Reversing the two terms gives \(F_{5,3}\).`,
          explainZh: t`构造 \(F\) 时，每个卡方量先除以自己的自由度，再相除。\(F_{3,5}\) 的分子来自自由度 \(3\) 的量。`
        }
      ],
      example: {
        title: '两个都叫幂律，哪个更容易出现很大的值？',
        question: t`模型甲的 \(k=2\)，模型乙的 \(k=3\)。两者都从 \(x=1\) 开始，尾概率都是 \(x^{1-k}\)。哪个模型超过 \(10\) 的概率更大？`,
        answer: [
          t`甲的尾概率为 \(10^{-1}=0.1\)，乙的为 \(10^{-2}=0.01\)。`,
          t`在这个同起点模型里，\(k\) 较小的甲尾巴更重，超过 \(10\) 的概率是乙的 \(10\) 倍。`
        ]
      }
    }
  };
})();
