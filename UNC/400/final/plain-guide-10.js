'use strict';

window.PlainGuide10 = (() => {
  const t = String.raw;
  return {
    title: '这次多花的一分钟，是波动还是变化？',
    lead: t`接着第九章的校园通勤调查。同一条路线的旧平均时长是 \(10\) 分钟。这次独立记录了 \(25\) 趟通勤，平均 \(11\) 分钟，样本标准差 \(2\) 分钟。我们想知道长期平均时长是否已经改变。`,
    steps: [
      {
        title: '先设想旧平均值仍然成立',
        paragraphs: [
          t`即使长期平均仍是 \(10\) 分钟，不同的 \(25\) 趟也会给出不同的平均值。一次抽到 \(11\) 分钟，在旧情况里究竟有多罕见？`,
          t`把长期平均记作 \(\mu\)。先暂用旧值作为比较基准，写 \(H_0:\mu=10\,\mathrm{min}\)。这就是原假设（null hypothesis）。研究问题是「有变化吗」，所以备择假设（alternative hypothesis）是 \(H_A:\mu\ne10\,\mathrm{min}\)。`,
        ],
        examples: [{
          section: 'reason-under-null',
          title: '两批通勤的平均时间不一样，路线就变了吗？',
          question: t`同一路线，甲组记录的平均用时是 \(10.5\) 分钟，乙组是 \(9.5\) 分钟。假如长期平均一直是 \(10\) 分钟，会出现这两个结果吗？`,
          answer: [
            t`会。甲组可能碰上几次红灯，乙组可能一路顺畅。长期平均为 \(10\) 分钟时，各批记录的平均仍可能在它上下波动。`,
            t`这就是抽样波动（sampling variability）。下一步是判断这种差距在旧平均下有多常见。`,
          ],
        }],
        link: { href: '#ch-10/section-reason-under-null', label: '看正式讲解 · 从研究问题写出两个假设' },
      },
      {
        title: '拿平常的波动当尺子',
        paragraphs: [
          t`样本平均离旧值 \(1\) 分钟。要判断这个差距有多大，需要知道每次换一批样本时，平均值通常波动多少。用这批数据估计，得到标准误（standard error）\(\operatorname{SE}=\frac{2}{\sqrt{25}}=0.4\,\mathrm{min}\)。`,
          t`用差距除以这把尺子，得到检验统计量（test statistic）\(t_{\mathrm{obs}}=\frac{11-10}{0.4}=2.50\)。这次平均比旧值高 \(2.5\) 个标准误。独立、近似正态的通勤数据允许用 \(t_{24}\) 来描述原假设下这样的距离。`,
        ],
        examples: [{
          section: 'match-sampling-scale',
          title: '两条路线都比旧平均慢一分钟，哪条更反常？',
          question: t`两条路线都记录了 \(25\) 趟，样本平均都比各自旧值高 \(1\) 分钟。甲路线的标准误是 \(0.4\) 分钟，乙路线是 \(0.8\) 分钟。按同一种检验比较，哪条离旧值更远？`,
          answer: [
            t`甲偏离了 \(\frac{1}{0.4}=2.5\) 个标准误，乙偏离了 \(\frac{1}{0.8}=1.25\) 个。`,
            t`甲的波动较小，所以同样多出的 \(1\) 分钟，用各自的标准误衡量时，甲离旧值更远。`,
          ],
        }],
        link: { href: '#ch-10/section-match-sampling-scale', label: '看正式讲解 · 为什么用这个分母' },
      },
      {
        title: '重复抽样，数同样极端的结果',
        paragraphs: [
          t`在「长期平均仍为 \(10\) 分钟」的世界里，想象重做很多次调查。每次都独立记录 \(25\) 趟，用那一次的平均值和标准误重新计算 \(t\)。如果事先问「是否有变化」，就数 \(t\ge2.50\) 或 \(t\le-2.50\) 的调查。大约每 \(1000\) 次有 \(20\) 次。这个比例就是双侧 \(p\) 值（two-sided p-value），约 \(0.0197\)。`,
          t`把图切到「变慢」，只数右尾 \(t\ge2.50\)，\(p\approx0.0098\)。切到「变快」，只数左尾 \(t\le2.50\)，差不多整张图都被涂上，\(p\approx0.9902\)。先在看数据前确定研究问题，再选对应的一侧或两侧。`,
          t`保持双侧，试着把样本平均移近 \(10\) 分钟。先猜 \(p\) 会怎样变，再看亮起的面积。`,
        ],
        demo: 'tails',
        examples: [{
          section: 'two-decision-methods',
          title: '咖啡只怕少装，该看哪一边？',
          question: t`标称平均装量是 \(250\) 毫升。顾客只关心有没有少装；店长关心装少或装多。看数据前，两人各该选哪种检验？`,
          answer: [
            t`顾客想查 \(\mu<250\)，看左尾（left-tailed test）。样本平均很低，才支持少装。`,
            t`店长想查 \(\mu\ne250\)，看两端（two-sided test）。平均太低或太高都算偏离目标。`,
          ],
        }],
        check: {
          prompt: t`双侧 \(p\approx0.0197\) 描述的是哪一批调查？`,
          options: [
            t`假定旧平均真的成立，重复抽样所得 \(|t|\) 至少为 \(2.50\) 的调查。`,
            t`所有单趟通勤超过 \(11\) 分钟的调查。`,
            '所有长期平均已经改变的调查。',
          ],
          correct: 0,
          explain: t`起点是旧平均为真。每次比较的是整批记录算出来的 \(t\)，双侧把正负两边同样远的结果都数进去。`,
        },
        link: { href: '#ch-10/section-two-decision-methods', label: '看正式讲解 · 怎样用尾面积或临界值作决定' },
      },
      {
        title: '用预定的门槛作决定',
        paragraphs: [
          t`我们事先把误报门槛定在 \(5\%\)。这叫显著性水平（significance level）\(\alpha\)：如果旧均值真的成立，按同一规则反复检验，约 \(5\%\) 会误报变化。`,
          t`本次双侧 \(p\approx0.0197<0.05\)，所以在 \(5\%\) 水平拒绝 \(H_0\)，数据支持长期平均时长有变化，估计方向更长。同一批数据、同一套 \(t\) 方法的 \(95\%\) 置信区间为 \(11\pm2.064(0.4)\approx[10.17,11.83]\) 分钟，旧值 \(10\) 不在区间里。`,
          t`若事前定的是更严格的 \(1\%\) 水平，这次双侧检验会未拒绝（fail to reject）。这时应写「证据没有达到这个门槛」，并保留真实平均仍可能已变的可能性。`,
        ],
        check: {
          prompt: t`对同一批记录，若双侧检验的 \(\alpha\) 事先设为 \(0.01\)，应怎样作答？`,
          options: [
            t`拒绝，因为样本均值是 \(11\) 分钟。`,
            t`未拒绝，因为 \(0.0197>0.01\)。`,
            t`接受并确认长期平均恰好是 \(10\) 分钟。`,
          ],
          correct: 1,
          explain: t`比较同一个双侧 \(p\) 值与事先选好的门槛。未拒绝表示这批证据在 \(1\%\) 水平未达标准。`,
        },
        examples: [{
          section: 'match-interval-and-practice',
          title: '看到置信区间，怎么一眼判断 10 分钟这个旧值？',
          question: t`同一套方法算出双侧 \(95\%\) 置信区间。甲的区间是 \([9.8,11.2]\) 分钟，乙的是 \([10.2,11.2]\) 分钟。哪份调查在 \(5\%\) 水平能检出与 \(10\) 分钟不同？`,
          answer: [
            t`先把 \(10\) 摆上去。它在甲的区间内，所以甲未拒绝旧值（fail to reject）。它落在乙的区间外，所以乙拒绝旧值（reject）。`,
            t`这个快捷办法配的是同一套方法的双侧检验：\(95\%\) 区间对应 \(5\%\) 门槛。`
          ]
        }],
        link: { href: '#ch-10/section-match-interval-and-practice', label: '看正式讲解 · 同一检验与区间怎样对应' },
      },
      {
        title: '区分误报、漏报和差距有多大',
        paragraphs: [
          t`长期平均其实仍为 \(10\) 分钟，却因为这批数据而报告发生变化，这是误报，即第一类错误（Type I error）。`,
          t`长期平均真的变成了 \(11\) 分钟，这回却碰巧抽到一组平均接近 \(10\) 分钟的记录，检验没发现变化。这是漏报，即第二类错误（Type II error）。真差距小或数据波动大时，往往更难发现。`,
          t`最后回到出行决定。这次估计多花 \(1\) 分钟，对赶课可能有影响。若校车只有在平均慢至少 \(3\) 分钟时才改班，本次估计及区间支持的增量都小于 \(3\) 分钟。统计显著（statistical significance）与实际意义（practical significance）回答两种问题。`,
        ],
        examples: [{
          section: 'errors-and-power',
          title: '校车准点，屏幕却显示晚点，这是哪种错？',
          question: '把「校车准点」当作默认情况。车准点却亮了晚点提示，和车确实晚点却没亮提示，分别是什么错？',
          answer: [
            '车准点却亮提示，是误报（Type I error）。原假设成立，却被拒绝了。',
            '车真晚点却没亮提示，是漏报（Type II error）。原假设不成立，系统却没发现。',
          ],
        }],
        link: { href: '#ch-10/section-errors-and-power', label: '看正式讲解 · 误报、漏报与检验功效' },
      },
    ],
    exam: [
      {
        prompt: t`At the \(5\%\) level, test whether the population mean commute time differs from \(10\) minutes.`,
        how: t`圈出 differs。写 \(H_0:\mu=10\)、\(H_A:\mu\ne10\)，计算 \(t_{\mathrm{obs}}=\frac{11-10}{0.4}=2.50\)，注明自由度 \(24\)。给出双侧 \(p\approx0.0197\) 和结论。“We reject \(H_0\) at the \(5\%\) level. The data provide evidence that the mean commute time differs from \(10\) minutes.”`,
      },
      {
        prompt: 'Interpret the p-value in context.',
        how: t`先写假定的世界，再写同样极端的结果。“If the true mean were \(10\) minutes, the probability of getting a test statistic at least as far from zero as \(2.50\), in either direction, would be about \(1.97\%\).”`,
      },
    ],
    next: { href: '#ch-10/section-reason-under-null', label: '进入第十章正式讲解' },
  };
})();
