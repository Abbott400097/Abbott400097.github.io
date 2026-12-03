'use strict';

window.PlainGuide09 = (() => {
  const t = String.raw;
  return {
    title: '只测了 25 趟，怎么估计校园通勤的真实平均？',
    lead: t`上一步用等机会的 \(8\) 分钟和 \(12\) 分钟演示了取平均的规律。现在换到一道调查题。我们抽取 \(25\) 趟校园通勤，想估计所有符合调查条件的通勤在当前的平均用时。`,
    steps: [
      {
        title: '先分清平均值和通勤的分散程度',
        paragraphs: [
          t`这 \(25\) 趟的平均是 \(11\) 分钟，这是样本均值（sample mean）。它是我们对当前总体均值（population mean）\(\mu\) 最直接的一次估计。\(\mu\) 关乎所有符合条件的通勤，眼下未知。`,
          t`这批记录的样本标准差（sample standard deviation）是 \(s=2\) 分钟。它概括的是单趟用时围绕这批记录平均值的分散程度。我们想进一步知道，重新抽一批 \(25\) 趟，算出的平均值通常会动多少。`
        ],
        check: {
          prompt: t`报告里的 \(2\) 分钟在描述什么？`,
          options: ['重新抽样时，平均值的波动一定是两分钟', '这批样本的单趟用时有多分散', '真实总体均值与样本均值正好相差两分钟'],
          correct: 1,
          explain: '两分钟来自单趟用时的样本标准差。平均值跨样本的波动和当前估计离真值的误差是另外两个问题。'
        },
        examples: [{
          section: 'estimated-scale',
          title: "两组平均都一样，哪组的通勤更稳定？",
          question: t`甲组的三趟用时是 \(10,11,12\) 分钟。乙组是 \(7,11,15\) 分钟。两组的平均值一样吗？哪一组的用时更分散？`,
          answer: [
            t`两组加起来都是 \(33\) 分钟，除以 \(3\)，平均都是 \(11\) 分钟。`,
            t`乙组最短一趟和最长一趟都离 \(11\) 更远，所以乙组的样本标准差（sample standard deviation）更大。只报告平均值会藏起这项差别。`
          ]
        }],
        link: { href: '#ch-08/section-sd-versus-se', label: '回看个体标准差与标准误的区别' }
      },
      {
        title: '把单趟的波动换成平均值的波动',
        paragraphs: [
          t`按题目的抽样设定，每趟可近似当作独立观测，通勤时间总体近似正态。第八章算过，平均值的抽样标准差等于个体标准差除以样本量的平方根。总体标准差未知，就用这批数据的 \(s\) 代入。`,
          t`得到标准误（standard error，SE）\(\frac{s}{\sqrt n}=\frac{2\,\mathrm{min}}{\sqrt{25}}=0.4\,\mathrm{min}\)。这把尺衡量的是换一整批样本时，样本均值的典型波动。`,
          t`换一批数据，\(s\) 也会变。为了把这份不确定性考虑进去，本题用 \(t\) 分布（Student’s t distribution）。只有一个样本均值需要估计，查表的自由度（degrees of freedom）用 \(25-1=24\)。`
        ],
        check: {
          prompt: t`在做区间前，能否凭 \(0.4\) 分钟断定这次样本均值离真实均值至多 \(0.4\) 分钟？`,
          options: ['可以。标准误就是估计误差的上限', '可以。真均值等于样本均值减去标准误', '不能。标准误衡量典型波动，单次误差可能更大或更小'],
          correct: 2,
          explain: '标准误帮我们判断一般有多不确定。构造区间还要乘一个由置信水平决定的倍数。'
        },
        examples: [{
          section: 'design-precision',
          title: "多记四倍的通勤，平均用时会稳多少？",
          question: t`先调查 \(25\) 趟通勤，再想像改成 \(100\) 趟彼此独立的通勤。假设两批记录的样本标准差恰好都是 \(2\) 分钟。哪一次调查的平均值更稳定？`,
          answer: [
            t`\(25\) 趟时，标准误是 \(\frac{2}{\sqrt{25}}=0.4\) 分钟。\(100\) 趟时，是 \(\frac{2}{\sqrt{100}}=0.2\) 分钟。`,
            "保持单趟的分散程度一样，独立通勤记录变为四倍，平均值的标准误（standard error）就减半。新调查时要用新样本的标准差重算。"
          ]
        }],
        link: { href: '#ch-09/section-estimated-scale', label: '展开为什么查 t 表及如何选自由度' }
      },
      {
        title: '把不确定性画在 11 分钟的两边',
        paragraphs: [
          t`从 \(11\) 分钟向两边各伸多远？本题要做双侧 \(95\%\) 置信区间（two-sided confidence interval），用的是 \(2.064\) 个标准误。这个倍数叫临界值（critical value），可用站内查表工具查 \(t\) 分布的自由度 \(24\)、右尾 \(2.5\%\)。`,
          t`误差限（margin of error）是单边伸出去的长度。临界值没有单位，乘 \(0.4\,\mathrm{min}\)，得到 \(2.064\times0.4\,\mathrm{min}=0.8256\,\mathrm{min}\)。`,
          t`从样本均值 \(11\,\mathrm{min}\) 分别减去、加上这个长度。区间是 \([10.1744,11.8256]\,\mathrm{min}\)，四舍五入为 \([10.17,11.83]\,\mathrm{min}\)。把当前总体均值的范围写在结论里。旧基准 \(10\) 分钟会在下一章用来检验。`
        ],
        examples: [{
          section: 'invert-pivot',
          title: '同样是 11 分钟，为什么两份报告圈的范围不一样？',
          question: t`两份报告都估出平均 \(11\) 分钟。第一份的不确定性较小，往两边各留 \(0.5\) 分钟。第二份往两边各留 \(1\) 分钟。纸上各画多长？`,
          answer: [
            t`第一份是 \([10.5,11.5]\) 分钟，第二份是 \([10,12]\) 分钟。两条线的正中间都在 \(11\) 分钟。`,
            t`单边留出的长度叫误差限（margin of error）。第二份每边多留 \(0.5\) 分钟，两头加起来就长了 \(1\) 分钟。`
          ]
        }],
        link: { href: '#ch-09/section-invert-pivot', label: '看中央面积为什么能变成区间' }
      },
      {
        title: '让真值藏起来，重复做很多条区间',
        paragraphs: [
          t`模拟器偷偷设了一个固定的真均值（true mean）。每次抽 \(25\) 趟，用这次的平均值和 \(s\) 造一条区间。先猜哪几条可能没盖住真值，再点「揭示真值」验证。模拟器里的答案只对这个小实验有效。`,
          t`在相同抽样条件下反复使用这条规则，长期大约 \(95\%\) 的区间会覆盖固定的真均值。这是置信水平（confidence level）的含义。做完某一条区间之后，真值要么在其中，要么在外面。屏幕上的“揭示真值”改变的是你看到的信息。`,
          t`保持同一批抽样，把置信水平从 \(90\%\) 调到 \(99\%\)。看看圆点留在原位，线段却伸得更长。现在再点「换一批样本」，中心和宽度都会重新算。`
        ],
        demo: 'intervals',
        check: {
          prompt: t`下列哪句话正确解释 \(95\%\)？`,
          options: ['长期重复同样的抽样与计算，约有百分之九十五的区间会盖住固定的真均值', '这条区间一旦算完，真均值有百分之九十五的概率落进去', '百分之九十五的单趟通勤用时落在这条区间里'],
          correct: 0,
          explain: '计数对象是重复抽样得到的区间。我们用每条区间去检查同一个固定的总体均值。'
        },
        examples: [{
          section: 'read-coverage',
          title: "揭晓真均值后，哪一条区间猜中了？",
          question: t`同一所学校做了两次调查。第一次的区间是 \([10,12]\) 分钟，第二次是 \([11.2,12.4]\) 分钟。现在揭晓真均值为 \(11\) 分钟，哪条区间盖住了它？`,
          answer: [
            t`第一条盖住了真值，因为 \(11\) 在 \(10\) 与 \(12\) 之间。第二条从 \(11.2\) 开始，整个区间在真值上方。`,
            "“盖住真值”是 covers the true mean。这里两条只盖中一条。长时间重复后，再用命中的条数估计覆盖率。"
          ]
        }],
        link: { href: '#ch-09/section-read-coverage', label: '看覆盖率的正式图解' }
      },
      {
        title: '换一道题，先问区间要估计谁',
        paragraphs: [
          t`问「平均要多久」（population mean），从样本均值 \(\bar x\) 出发。总体标准差未知时，像本题一样用 \(\frac{s}{\sqrt n}\) 和 \(n-1\) 个自由度。如果题目明确给出正态总体与已知总体标准差，使用 \(Z\) 临界值。`,
          t`问「有多大比例超过限时」（population proportion），先数有几趟超过，再除以总趟数。按本课约定，比例区间用样本比例 \(\hat p\) 计算标准误 \(\sqrt{\frac{\hat p(1-\hat p)}{n}}\)，再查 \(n-1\) 个自由度的 \(t\)。这个区间是近似。`,
          t`问「路程每多一公里，用时预测会多多少」（regression coefficient），从回归表取对应的系数估计和标准误。含截距并估计 \(k\) 个斜率的回归用 \(n-k-1\) 个残差自由度。区间端点要带上系数的单位，例如分钟每公里。`
        ],
        check: {
          prompt: '题目要估计“目前有多少比例的通勤超过十五分钟”。用哪一项作为区间中心？',
          options: ['样本平均通勤时间', '超过十五分钟的样本比例', '把用时对路程做回归得到的斜率'],
          correct: 1,
          explain: '目标是单位为比例的总体量。先将每趟通勤记成“超过”或“没有超过”，再算这批记录里的比例。'
        },
        examples: [{
          section: 'three-templates',
          title: "十包挂面破袋了，区间该围着什么算？",
          question: t`从一批挂面里随机检查 \(50\) 包，有 \(10\) 包封口破损。想估计整批的破损率，这个区间该以什么数为中心？`,
          answer: [
            t`每包只记“破损”或“完好”。样本比例（sample proportion）是 \(\hat p=\frac{10}{50}=0.20\)，区间以 \(20\%\) 为中心。`,
            t`算完整区间时，本课把 \(0.20\) 放进 \(\sqrt{\frac{\hat p(1-\hat p)}{n}}\) 估计标准误，再用 \(t\) 表查 \(50-1=49\) 个自由度。`
          ]
        }],
        link: { href: '#ch-09/section-three-templates', label: '对照均值、比例与回归系数的公式' }
      }
    ],
    exam: [
      {
        prompt: 'Construct a two-sided 95 percent confidence interval for the population mean travel time.',
        how: t`认出 construct 是要求算区间。写点估计、标准误、自由度、临界值和两个带单位的端点。`
      },
      {
        prompt: 'Interpret the 95 percent confidence level in the context of this study.',
        how: '用英文写完整一句话。Over many repeated samples, approximately 95 percent of intervals constructed this way would contain the fixed population mean travel time.'
      },
      {
        prompt: 'What happens to the interval if we use a higher confidence level with the same data?',
        how: '识别 with the same data 表示估计与标准误固定。The higher confidence level requires a larger critical value, so the interval is wider.'
      }
    ],
    next: { href: '#ch-10/guide', label: '下一步用这批记录检验十分钟的旧基准' }
  };
})();
