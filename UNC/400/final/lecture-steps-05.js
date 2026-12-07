'use strict';

(() => {
  const t = String.raw;
  const routeCounts = {
    head: ['Route', 'At most 14 min', 'More than 14 min', 'Total'],
    rows: [['Direct', '3', '1', '4'], ['Transfer', '1', '3', '4'], ['Total', '4', '4', '8']]
  };
  const times = {
    head: ['Route', 'Minutes for each trip'],
    rows: [['Direct', '7, 10, 13, 16'], ['Transfer', '12, 15, 18, 21']]
  };

  window.LectureSteps ??= {};
  window.LectureSteps['05'] = {
    'joint-cells': {
      title: '一张表里，「同时发生」到底看几格？',
      example: {
        title: '至少一项满足时，哪些格子会被重复计数？',
        question: '随机抽一趟。它需要换乘，或者用时超过十四分钟，这个概率是多少？',
        answer: [
          t`先圈出四趟换乘和四趟超时。其中三趟既换乘又超时，两个计数都包含它们。`,
          t`所以并集（union）是 \(4+4-3=5\) 趟，概率 \(\frac58\)。若题目改成两项同时满足，就只剩 \(\frac38\)。`
        ]
      },
      steps: [
        {
          setup: 'Pick one of the eight commute records at random. Each row of the table groups trips by route, and each column groups them by travel time.',
          table: routeCounts,
          prompt: 'How many trips both require a transfer and take more than 14 minutes?',
          options: ['One', 'Three', 'Four'], correct: 1,
          hint: 'Use the cell where the Transfer row and the More than 14 min column meet.',
          explain: 'The intersection is a single cell with three trips.',
          explainZh: '同时满足两个条件就是交集（intersection）。找换乘行和超时列交叉的格子，一共三趟。'
        },
        {
          setup: 'The joint event is “requires a transfer and takes more than 14 minutes.” Each of the eight trips is equally likely.',
          prompt: 'What is the joint probability?',
          options: [t`\(\frac34\)`, t`\(\frac12\)`, t`\(\frac38\)`], correct: 2,
          hint: 'The question selects a trip from all eight records.',
          explain: t`There are three matching trips out of all eight, so the joint probability is \(\frac38\).`,
          explainZh: t`联合概率（joint probability）以整张表为分母。三趟同时满足，所以是 \(\frac38\)。`
        },
        {
          setup: 'Now the question asks whether the trip took more than 14 minutes. It does not specify the route.',
          table: { ...routeCounts, highlight: [[0, 2], [1, 2]] },
          prompt: 'Which probability do you get by adding the highlighted cells?',
          options: [t`\(\frac48\)`, t`\(\frac38\)`, t`\(\frac78\)`], correct: 0,
          hint: 'Count late trips in each of the two route groups once.',
          explain: t`The late column contains \(1+3=4\) trips. Its marginal probability is \(\frac48=\frac12\).`,
          explainZh: t`边际概率（marginal probability）只问一个维度。不限制路线，直达与换乘中超时的趟数都要加进去。`
        },
        {
          setup: t`Columns show score \(X\), and rows show score \(Y\). Each cell pairs two scores for the same person.`,
          prompt: t`For the event \(X\ge Y\), which pairs qualify?`,
          options: [t`Only \(X=Y\)`, t`All pairs with \(X=Y\) or \(X>Y\)`, t`All pairs with \(Y>X\)`], correct: 1,
          hint: 'The sign includes equality.',
          explain: 'Include the diagonal for equality and the cells where the column value exceeds the row value.',
          explainZh: '先把事件翻译成配对条件。等号那一条对角线要算，列变量大于行变量的格子也要算。'
        }
      ]
    },
    'renormalize-condition': {
      title: '知道要换乘后，为什么分母变了？',
      example: {
        title: '两组大小不同时，怎么正确合并组均值？',
        question: t`另一份记录有六趟直达，均值 \(10\,\mathrm{min}\)，以及两趟换乘，均值 \(18\,\mathrm{min}\)。八趟的均值是多少？`,
        answer: [
          t`直达组占 \(\frac68\)，换乘组占 \(\frac28\)。用组所占比例做权重，得到 \(\frac68(10)+\frac28(18)=12\,\mathrm{min}\)。`,
          t`组均值的算术平均 \(14\,\mathrm{min}\) 相当于给两组相同权重。数八趟时，每一趟才应获得同样的权重。`
        ]
      },
      steps: [
        {
          setup: 'Use the same eight trips. This time you are told the randomly selected trip requires a transfer.',
          table: { ...routeCounts, highlight: [[1, 1], [1, 2], [1, 3]] },
          prompt: 'How many trips remain possible once you know this?',
          options: ['Eight', 'Three', 'Four'], correct: 2,
          hint: 'Stay in the Transfer row, including both travel-time outcomes.',
          explain: 'Conditioning on a transfer leaves four records, each still equally likely within the group.',
          explainZh: '条件概率（conditional probability）先筛选再计算。换乘这行共四趟，筛选后它们仍等可能。'
        },
        {
          setup: 'Three of those four transfer trips took more than 14 minutes.',
          prompt: 'What is the probability of taking more than 14 minutes, given a transfer?',
          options: [t`\(\frac34\)`, t`\(\frac38\)`, t`\(\frac14\)`], correct: 0,
          hint: 'Use the size of the transfer group as the denominator.',
          explain: t`The chance is \(\frac34\). Dividing by eight would instead give the joint probability for the entire table.`,
          explainZh: t`已知换乘，分母是四趟，所以是 \(\frac34\)。\(\frac38\) 回答的是从总表抽到「既换乘又超时」。`
        },
        {
          setup: t`Inside the transfer group, one trip took at most \(14\,\mathrm{min}\) and three took longer.`,
          prompt: 'What should the two conditional probabilities add to?',
          options: [t`\(\frac12\)`, t`\(1\)`, t`\(\frac34\)`], correct: 1,
          hint: 'These are all the outcomes still possible after conditioning.',
          explain: t`The new probabilities are \(\frac14\) and \(\frac34\). Their sum is \(1\) because the selected trip is already known to be a transfer trip.`,
          explainZh: t`归一化（normalization）后，留下的两种结果概率合为 \(1\)。现在的分母只有换乘组。`
        },
        {
          setup: 'Now use exact travel times, still selecting one trip uniformly within its route group.',
          table: times,
          prompt: 'What is the conditional mean travel time given a transfer?',
          options: [t`\(14\,\mathrm{min}\)`, t`\(11.5\,\mathrm{min}\)`, t`\(16.5\,\mathrm{min}\)`], correct: 2,
          hint: 'Average the four numbers in the transfer row.',
          explain: t`\(\mathbb E[Y\mid D=1]=\frac{12+15+18+21}{4}\,\mathrm{min}=16.5\,\mathrm{min}\).`,
          explainZh: t`条件期望（conditional expectation）用留下来的组算平均。这里 \(Y\) 是用时，\(D=1\) 表示换乘。`
        },
        {
          setup: t`The direct and transfer groups are equally large. Their means are \(11.5\) and \(16.5\,\mathrm{min}\).`,
          prompt: 'What is the mean before you learn the route?',
          options: [t`\(14\,\mathrm{min}\)`, t`\(16.5\,\mathrm{min}\)`, t`\(28\,\mathrm{min}\)`], correct: 0,
          hint: 'Give each group half the weight.',
          explain: t`The overall mean is \(\frac12(11.5)+\frac12(16.5)=14\,\mathrm{min}\).`,
          explainZh: '总期望（law of total expectation）是各组均值按组概率加权。组大小不一样时，权重也跟着变。'
        }
      ]
    },
    'independence-by-factorization': {
      title: '两个比例都是一半，为什么仍可能有关？',
      example: {
        title: '一格通过了乘积检验，整张表就独立吗？',
        question: '三个路线各占三分之一。各路线内某事件的概率为 0.5、0.7、0.3。总体概率为 0.5。事件与路线独立吗？',
        answer: [
          '第一条路线的条件概率确实等于总体概率。第二、三条不相等。',
          '独立（independence）要求每个可能路线中的条件分布都一样。测完一个符合的格子仍要检查剩余组合。'
        ]
      },
      steps: [
        {
          setup: 'Use the same eight trips. Four require a transfer, and four take more than 14 minutes.',
          prompt: 'If those two events were independent, what joint probability would you expect?',
          options: [t`\(\frac12\)`, t`\(\frac14\)`, t`\(\frac34\)`], correct: 1,
          hint: t`Under independence, multiply the two marginal probabilities, \(\frac12\) and \(\frac12\).`,
          explain: t`The product is \(\frac12\cdot\frac12=\frac14\). This is the joint probability predicted by independence.`,
          explainZh: t`独立时，联合概率等于边际概率相乘。两个 \(\frac12\) 相乘得到 \(\frac14\)。`
        },
        {
          setup: 'The actual table has three trips that both require a transfer and take more than 14 minutes.',
          prompt: 'How does the actual joint probability compare with the independence benchmark?',
          options: ['It equals the benchmark.', 'It is below the benchmark.', 'It is above the benchmark.'], correct: 2,
          hint: t`Compare \(\frac38\) to \(\frac14\).`,
          explain: t`\(\frac38>\frac14\). The table violates the independence factorization for this pair of events.`,
          explainZh: t`实际联合概率 \(\frac38\) 高于独立时应有的 \(\frac14\)。这一个反例就足够否定独立。`
        },
        {
          setup: 'Before you know the route, half the trips take more than 14 minutes. Once you learn that the trip requires a transfer, the chance is three quarters.',
          prompt: 'What else tells you the two events are dependent?',
          options: ['Learning the route changes the chance of the trip taking longer.', 'Both routes have four trips.', 'Each trip has a recorded travel time.'], correct: 0,
          hint: 'Compare the probability before and after learning about the route.',
          explain: t`The conditional chance \(\frac34\) differs from the marginal chance \(\frac12\). This is another way to see dependence.`,
          explainZh: t`已知路线后，概率从 \(\frac12\) 变为 \(\frac34\)。条件信息改变概率，所以有依赖关系。`
        },
        {
          setup: 'Keep four direct and four transfer trips. Make exactly two trips in each route group take more than 14 minutes.',
          prompt: 'What is true in this new table?',
          options: ['Transfer and late travel are still dependent.', 'Transfer and late travel are independent.', 'The late-travel marginal probability becomes three quarters.'], correct: 1,
          hint: 'Compare each group’s late fraction with the overall late fraction.',
          explain: t`All three fractions are \(\frac12\). The two binary outcomes have the same conditional distributions, so they are independent in the new table.`,
          explainZh: '边际都没变，联合关系却变了。两组内部超时率都等于总体超时率，另一种结果的比例自然也相同。'
        }
      ]
    },
    'covariance-and-correlation': {
      title: '两项数据在同一趟一起高，怎样量化？',
      example: {
        title: '相关为零，为什么还有关系？',
        question: t`同样可能的三对记录是 \((-2,4),(0,0),(2,4)\)。为什么协方差是零，却仍有依赖？`,
        answer: [
          t`两端和中间的 \(X\) 相对均值 \(0\) 的偏差分别为 \(-2,0,2\)。两端的 \(Y\) 偏差相同，因此两个乘积正好抵消。`,
          t`知道 \(X\) 就能算出 \(Y=X^2\)，所以这不是独立。协方差只反映线性的同向或反向变动。`
        ]
      },
      steps: [
        {
          setup: t`In the commute table, mean distance is \(3\,\mathrm{km}\) and mean time is \(14\,\mathrm{min}\). One trip measures \(5\,\mathrm{km}\) and \(21\,\mathrm{min}\).`,
          prompt: 'What is the product of that trip’s two deviations from their means?',
          options: [t`\(-14\,\mathrm{km}\cdot\mathrm{min}\)`, t`\(0\,\mathrm{km}\cdot\mathrm{min}\)`, t`\(14\,\mathrm{km}\cdot\mathrm{min}\)`], correct: 2,
          hint: 'Subtract each mean from its own measurement and multiply.',
          explain: t`Both deviations are positive. Their product is \((5-3)(21-14)=14\,\mathrm{km}\cdot\mathrm{min}\).`,
          explainZh: t`同一趟的路程超过均值 \(2\,\mathrm{km}\)，用时超过均值 \(7\,\mathrm{min}\)，同号乘积为正。`
        },
        {
          setup: t`Suppose a hypothetical trip measures \(4\,\mathrm{km}\) and \(12\,\mathrm{min}\). Keep the original means as reference points.`,
          prompt: 'What does this trip contribute to the sum of deviation products?',
          options: [t`\(-2\,\mathrm{km}\cdot\mathrm{min}\)`, t`\(2\,\mathrm{km}\cdot\mathrm{min}\)`, t`\(0\,\mathrm{km}\cdot\mathrm{min}\)`], correct: 0,
          hint: 'One deviation is above its mean and the other is below.',
          explain: t`A longer-than-average distance with a shorter-than-average time gives \((4-3)(12-14)=-2\,\mathrm{km}\cdot\mathrm{min}\).`,
          explainZh: '路程相对均值为正，用时相对均值为负，乘积为负。先中心化，再比较每一对。'
        },
        {
          setup: t`Treat the original eight trips as an equally likely population. Their summed deviation products are \(40\,\mathrm{km}\cdot\mathrm{min}\).`,
          prompt: 'What is their population covariance?',
          options: [t`\(40\,\mathrm{km}\cdot\mathrm{min}\)`, t`\(5\,\mathrm{km}\cdot\mathrm{min}\)`, t`\(\frac{40}{7}\,\mathrm{km}\cdot\mathrm{min}\)`], correct: 1,
          hint: 'Average the eight equally weighted products in this population.',
          explain: t`The population covariance is \(\frac{40}{8}=5\,\mathrm{km}\cdot\mathrm{min}\). The positive sign indicates that same-direction deviations dominate in size.`,
          explainZh: t`这里明确把八行当作等概率总体。总体协方差（covariance）为 \(40\) 除以 \(8\)。正号说明总体同向偏离占上风。`
        },
        {
          setup: 'You change distance from kilometers to meters. Both variables have positive standard deviations.',
          prompt: 'What happens to their correlation?',
          options: ['It is multiplied by 1,000.', 'It becomes zero.', 'It stays the same.'], correct: 2,
          hint: 'Compare how the unit change scales the covariance and the distance standard deviation.',
          explain: 'Both are multiplied by the same positive factor. The ratio that defines correlation is unchanged and unitless.',
          explainZh: '相关系数等于协方差除以两个标准差。正的单位换算在分子与分母中抵消。'
        }
      ]
    },
    'linear-combinations': {
      title: '两段时间合起来，波动为什么不能直接加？',
      example: {
        title: '同一个计时器有误差，为什么相减反而稳？',
        question: t`两个计时值分别为 \(X=8+U\)、\(Y=12+U\) 分钟。\(U\) 是同一次计时器偏差，方差为 \(4\,\mathrm{min}^2\)。`,
        answer: [
          t`相减时 \(Y-X=(12+U)-(8+U)=4\,\mathrm{min}\)，共同误差完全抵消，方差为零。`,
          t`相加后随机部分变成 \(2U\)，方差是 \(2^2(4)=16\,\mathrm{min}^2\)。同一个共同变动对加法和减法的效果相反。`
        ]
      },
      steps: [
        {
          setup: t`A commute has a bus leg \(X\) and a walking leg \(Y\). Their population means are \(10\) and \(4\,\mathrm{min}\).`,
          prompt: 'What is the mean total time even if the two legs are dependent?',
          options: [t`\(6\,\mathrm{min}\)`, t`\(14\,\mathrm{min}\)`, 'There is not enough information.'], correct: 1,
          hint: 'The expectation of a sum is the sum of the expectations.',
          explain: t`The mean total is \(10+4=14\,\mathrm{min}\). Linearity of expectation holds with or without independence.`,
          explainZh: t`期望的线性性质（linearity of expectation）并不要求独立。直接加两个均值即得 \(14\,\mathrm{min}\)。`
        },
        {
          setup: t`Suppose \(\operatorname{Var}(X)=9\,\mathrm{min}^2\) and \(\operatorname{Var}(Y)=16\,\mathrm{min}^2\), and the legs are independent.`,
          prompt: 'What is the standard deviation of total time?',
          options: [t`\(7\,\mathrm{min}\)`, t`\(25\,\mathrm{min}\)`, t`\(5\,\mathrm{min}\)`], correct: 2,
          hint: 'Add the variances first, then take the square root.',
          explain: t`The variance is \(9+16=25\,\mathrm{min}^2\). The standard deviation is \(\sqrt{25}=5\,\mathrm{min}\).`,
          explainZh: '先相加的是独立两段的方差，开根号才回到分钟。标准差本身不能直接相加。'
        },
        {
          setup: t`Now suppose both legs tend to run long together. Keep the variances \(9\) and \(16\,\mathrm{min}^2\) and set \(\operatorname{Cov}(X,Y)=6\,\mathrm{min}^2\).`,
          prompt: 'What is the variance of their sum now?',
          options: [t`\(37\,\mathrm{min}^2\)`, t`\(31\,\mathrm{min}^2\)`, t`\(25\,\mathrm{min}^2\)`], correct: 0,
          hint: 'The covariance appears twice in the expansion of the square.',
          explain: t`\(\operatorname{Var}(X+Y)=9+16+2(6)=37\,\mathrm{min}^2\). Positive covariance makes the total more variable.`,
          explainZh: t`平方展开有两个交叉项，即 \(2\operatorname{Cov}(X,Y)\)。同向波动使总时间更分散。`
        },
        {
          setup: t`Keep the same positive covariance. Instead of the total, study the time difference \(X-Y\).`,
          prompt: 'What is the variance of the difference?',
          options: [t`\(37\,\mathrm{min}^2\)`, t`\(13\,\mathrm{min}^2\)`, t`\(7\,\mathrm{min}^2\)`], correct: 1,
          hint: 'The weight on Y is negative. Check which sign changes.',
          explain: t`\(\operatorname{Var}(X-Y)=9+16-2(6)=13\,\mathrm{min}^2\). Only the covariance term changes sign.`,
          explainZh: '方差项跟着各自权重的平方，仍相加。协方差项跟两个权重的乘积，权重一正一负，所以要减。'
        },
        {
          setup: t`Consider \(2X+Y\) for the same two legs. Its cross term is \(2(2)(1)\operatorname{Cov}(X,Y)\).`,
          prompt: 'Which weight belongs on the variance of X?',
          options: [t`\(1\)`, t`\(2\)`, t`\(4\)`], correct: 2,
          hint: 'Multiplying a deviation by two multiplies its square by four.',
          explain: t`The variance of \(2X+Y\) is \(4(9)+16+4(6)=76\,\mathrm{min}^2\). The weight on \(\operatorname{Var}(X)\) is \(2^2=4\).`,
          explainZh: t`变动幅度乘 \(2\)，方差乘 \(2^2\)。检查看看交叉项里的两个权重是不是都带进去了。`
        }
      ]
    },
    'joint-density-volume': {
      title: '两个连续变量的概率怎么从面积变成体积？',
      example: {
        title: '两块底面积相同，概率一定相同吗？',
        question: t`两个互不相交的小矩形底面积都是 \(0.1\)。密度在第一块上恒为 \(0.5\)，第二块上恒为 \(1.5\)。`,
        answer: [
          t`各块的概率是底面积乘密度。第一块是 \(0.1(0.5)=0.05\)，第二块是 \(0.1(1.5)=0.15\)。`,
          '只有密度在两个区域内一样时，才能仅凭底面积比较概率。'
        ]
      },
      steps: [
        {
          setup: 'Two measurements are recorded as fractions from 0 to 1. Their joint distribution is uniform on the unit square.',
          prompt: 'What does a single point on that square describe?',
          options: ['One ordered pair of measurement values', 'Two probabilities that must add to one', 'All values of both measurements'], correct: 0,
          hint: 'Read the horizontal and vertical coordinates as two measurements from the same observation.',
          explain: 'A point describes a pair. An area of the square collects all pairs meeting a joint event.',
          explainZh: '平面上一个点是同一次观测的两个数。联合事件对应满足条件的一块区域。'
        },
        {
          setup: t`On the unit square, take the event \(X\le 0.4\) and \(Y\le 0.5\).`,
          prompt: 'What is the area of the event’s base on the square?',
          options: [t`\(0.9\)`, t`\(0.20\)`, t`\(0.10\)`], correct: 1,
          hint: 'The event forms a rectangle. Multiply its width by its height.',
          explain: t`The base area is \(0.4(0.5)=0.20\).`,
          explainZh: t`两条阈值圈出左下角矩形，宽 \(0.4\)，高 \(0.5\)，底面积 \(0.20\)。`
        },
        {
          setup: 'The density equals 1 everywhere within the unit square. The event’s base area is 0.20.',
          prompt: 'What is the probability of the event?',
          options: [t`\(1\)`, t`\(0.5\)`, t`\(0.20\)`], correct: 2,
          hint: 'Multiply the base area by the constant density.',
          explain: t`The volume above the base is \(0.20(1)=0.20\). That volume is the probability.`,
          explainZh: t`联合密度（joint density）的体积是概率。这题恰好密度为 \(1\)，所以体积等于底面积。`
        },
        {
          setup: 'In a new model, the density is lower near the bottom left and higher near the top right. Two events have the same base area and lie completely in those respective regions.',
          prompt: 'Which event is more likely if the density is higher at every point of its region?',
          options: ['The event near the top right', 'The event near the bottom left', 'Both have the same probability.'], correct: 0,
          hint: 'Compare the volume above the same-sized base areas.',
          explain: 'The larger density over an equal base area creates greater volume. A nonuniform density can assign different probabilities to equal areas.',
          explainZh: '区域概率要按密度加权，相同底面积也能产生不同体积。重点是看区域上方的总体积。'
        }
      ]
    }
  };
})();
