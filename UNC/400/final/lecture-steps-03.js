(() => {
  'use strict';

  const t = String.raw;
  window.LectureSteps ??= {};
  window.LectureSteps['03'] = {
    'outcomes-to-numbers': {
      title: '把每次结果变成一个数',
      steps: [
        {
          setup: t`On each of two mornings, you commute by bus or bike. Let \(X\) be the number of bus trips.`,
          prompt: t`What value does \(X\) assign to bike on Monday and bus on Tuesday?`,
          options: [t`\(0\)`, t`\(1\)`, t`\(2\)`], correct: 1,
          hint: 'Only count the bus trips.',
          explain: t`The ordered outcome is (bike, bus), and its number of bus trips is \(1\). The outcome (bus, bike) also maps to \(1\).`,
          explainZh: t`（骑车、公交）和（公交、骑车）是两个不同结果。随机变量（random variable）只数坐公交的次数，所以两者都记作 \(1\)。`
        },
        {
          setup: t`Two trips each give a count of either zero or one bus ride.`,
          prompt: t`What is the support of \(X\), meaning the possible total numbers of bus trips?`,
          options: [t`\(\{1,2\}\)`, t`\(\{0,1\}\)`, t`\(\{0,1,2\}\)`], correct: 2,
          hint: 'Think of taking the bike on both mornings, then of taking the bus on both mornings.',
          explain: t`The smallest count is \(0\) and the largest is \(2\). With one trip of each kind, \(1\) is also possible.`,
          explainZh: t`两天都骑车是 \(0\)，各一次是 \(1\)，两天都坐公交是 \(2\)。支持集（support）就是这些可能取到的数。`
        },
        {
          setup: 'The two choices are independent, and each day bus and bike are equally likely.',
          table: {
            head: ['Monday', 'Tuesday', 'Bus trips'],
            rows: [
              ['Bike', 'Bike', t`\(0\)`], ['Bike', 'Bus', t`\(1\)`],
              ['Bus', 'Bike', t`\(1\)`], ['Bus', 'Bus', t`\(2\)`]
            ]
          },
          prompt: t`What is \(P(X=1)\)?`,
          options: [t`\(\frac12\)`, t`\(\frac13\)`, t`\(\frac14\)`], correct: 0,
          hint: 'The four rows are equally likely. Count every row that has exactly one bus trip.',
          explain: t`Two of the four outcomes have one bus trip, so \(P(X=1)=\frac24=\frac12\). The three different values of \(X\) need not be equally likely.`,
          explainZh: t`四个等可能结果里有两个都记作 \(1\)，所以概率是 \(\frac24=\frac12\)。结果等可能，数出来的三个取值概率仍可不同。`
        },
        {
          setup: t`Bike twice and bus twice each have probability \(\frac14\). One bus trip has probability \(\frac12\).`,
          prompt: 'What makes this a valid probability mass function (PMF)?',
          options: ['Every count has the same probability.', 'All probabilities are nonnegative and add to one.', 'The counts themselves add to one.'], correct: 1,
          hint: 'One of the possible counts must occur.',
          explain: t`A PMF assigns nonnegative probability to each possible value. The probabilities total \(\frac14+\frac12+\frac14=1\).`,
          explainZh: t`概率质量函数（PMF）给每个可能值分配概率。每项都非负，全部加起来恰好是 \(1\)。`
        }
      ],
      example: {
        title: '如果周一和周二坐公交的机会不同呢？',
        question: t`两天独立。周一坐公交的概率是 \(0.8\)，周二是 \(0.5\)。恰好一天坐公交的概率是多少？`,
        answer: [
          t`两条路都要算：周一公交、周二骑车，概率是 \(0.8(0.5)\)；周一骑车、周二公交，概率是 \(0.2(0.5)\)。`,
          t`两种顺序互斥，合计 \(0.4+0.1=0.5\)。把不同原始结果映射成同一个公交次数后，要把它们的概率加起来。`
        ]
      }
    },
    'pmf-to-cdf': {
      title: '“最多”要把哪些概率加起来？',
      steps: [
        {
          setup: t`\(X\) is your number of bus trips over two mornings. The cumulative distribution function is \(F(x)=P(X\le x)\).`,
          table: {
            head: ['Bus trips', 'Probability'],
            rows: [[t`\(0\)`,t`\(\frac14\)`],[t`\(1\)`,t`\(\frac12\)`],[t`\(2\)`,t`\(\frac14\)`]]
          },
          prompt: t`What is \(F(1)\)?`,
          options: [t`\(\frac12\)`, t`\(\frac34\)`, t`\(1\)`], correct: 1,
          hint: 'Include both zero and one bus trip.',
          explain: t`The CDF includes every count at or below its threshold. Here \(F(1)=\frac14+\frac12=\frac34\).`,
          explainZh: t`累积分布函数（CDF）包含门槛和门槛左侧的质量。\(F(1)=P(X=0)+P(X=1)=\frac34\)。`
        },
        {
          setup: t`The only possible counts are \(0,1,2\), and \(F(1)=\frac34\).`,
          prompt: t`What is \(F(1.5)\)?`,
          options: [t`\(\frac34\)`, t`\(0\)`, t`\(1\)`], correct: 0,
          hint: 'Is there any additional count between one and one and a half?',
          explain: t`The CDF stays flat between possible counts. Both \(X\le1\) and \(X\le1.5\) include exactly the same values.`,
          explainZh: t`\(1\) 和 \(1.5\) 之间没有新的概率质量，两条不等式选中的取值完全相同。CDF 在这段是平的。`
        },
        {
          setup: t`The CDF is \(F(0)=\frac14\), \(F(1)=\frac34\), and \(F(2)=1\).`,
          prompt: t`What is the probability of getting at least one bus trip?`,
          options: [t`\(1-F(1)\)`, t`\(F(1)-F(0)\)`, t`\(1-F(0)\)`], correct: 2,
          hint: 'The only outcome you should remove is zero bus trips.',
          explain: t`At least one means \(X\ge1\). Its complement is \(X\le0\), so \(P(X\ge1)=1-F(0)=\frac34\).`,
          explainZh: t`“At least one” 包含 \(1\)。反面只有 \(X=0\)，因此用 \(1-F(0)\)，把 \(1\) 的概率保留下来。`
        },
        {
          setup: t`Just before \(x=1\) the CDF is \(\frac14\), and at \(x=1\) it jumps to \(\frac34\).`,
          prompt: t`What probability is represented by the size of the jump?`,
          options: [t`\(P(X=1)\)`, t`\(P(X<1)\)`, t`\(P(X\le1)\)`], correct: 0,
          hint: 'Find the probability that was newly added at one.',
          explain: t`The jump is \(\frac34-\frac14=\frac12\). That is exactly the mass \(P(X=1)\), and \(F(1)\) takes the value after the jump.`,
          explainZh: t`跳跃是新加进来的单点质量 \(P(X=1)\)。因为 CDF 包含等号，\(F(1)\) 取跳完后的 \(\frac34\)。`
        }
      ],
      example: {
        title: '支持集有空档时，用前一个整数还是前一个取值？',
        question: t`积分 \(X\) 只能是 \(0,3,7\)，概率分别为 \(0.2,0.5,0.3\)。怎样从 CDF 求 \(P(X\ge3)\)？`,
        answer: [
          t`反面是 \(X<3\)，这里只有 \(X=0\)。所以 \(P(X\ge3)=1-F(0)=0.8\)。`,
          t`用 \(1-F(2)\) 也得到 \(0.8\)，因为 \(0\) 和 \(3\) 之间的 CDF 持平。用 \(1-F(3)\) 会误删 \(X=3\) 的概率。`
        ]
      }
    },
    'moments-transformations': {
      title: '长期平均多少钱？一次会差多远？',
      steps: [
        {
          setup: t`A game pays \(2\) dollars with probability \(\frac34\) and \(6\) dollars with probability \(\frac14\). Let \(X\) be the payout.`,
          prompt: t`What is the expected payout \(E(X)\)?`,
          options: [t`\(4\) dollars`, t`\(2\) dollars`, t`\(3\) dollars`], correct: 2,
          hint: 'Multiply each payout by its own probability, then add.',
          explain: t`\(E(X)=2\cdot\frac34+6\cdot\frac14=3\) dollars. With many plays the average approaches \(3\), even though \(3\) is not an individual payout.`,
          explainZh: t`期望（expected value）按概率加权：\(\frac{3\cdot2+1\cdot6}{4}=3\) 美元。它描述长期平均，单次只能拿到 \(2\) 或 \(6\)。`
        },
        {
          setup: t`The mean is \(3\) dollars. The deviations from it are \(-1\) and \(3\) dollars, with probabilities \(\frac34\) and \(\frac14\).`,
          prompt: 'What is the variance, the probability-weighted average of the squared deviations?',
          options: [t`\(0\) dollars squared`, t`\(3\) dollars squared`, t`\(4\) dollars squared`], correct: 1,
          hint: 'Square both deviations before weighting them.',
          explain: t`\(\operatorname{Var}(X)=\frac34(-1)^2+\frac14(3)^2=3\) dollars squared. The standard deviation is \(\sqrt3\) dollars.`,
          explainZh: t`先平方把两侧偏离都算进去，再加权，所以方差（variance）是 \(3\) 美元平方。开根号得到标准差（standard deviation），单位回到美元。`
        },
        {
          setup: t`Now the casino doubles each payout and deducts a \(1\)-dollar fee. The new payout is \(Y=2X-1\).`,
          prompt: t`If \(E(X)=3\) dollars, what is \(E(Y)\)?`,
          options: [t`\(5\) dollars`, t`\(6\) dollars`, t`\(4\) dollars`], correct: 0,
          hint: 'The same doubling and fee apply to every outcome.',
          explain: t`Linearity of expectation gives \(E(Y)=2E(X)-1=5\) dollars. A fixed fee subtracts the same amount from the mean.`,
          explainZh: t`每次奖金都先乘 \(2\) 再减 \(1\)，所以长期平均也这样变：\(2(3)-1=5\)。这用的是期望的线性（linearity）。`
        },
        {
          setup: t`For \(Y=2X-1\), each deviation from its own mean is twice as large as before. The original variance is \(3\) dollars squared.`,
          prompt: t`What is \(\operatorname{Var}(Y)\)?`,
          options: [t`\(5\) dollars squared`, t`\(6\) dollars squared`, t`\(12\) dollars squared`], correct: 2,
          hint: 'Variance squares each deviation. The fixed fee also shifts the mean.',
          explain: t`Doubling deviations multiplies squared deviations by \(2^2=4\), so \(\operatorname{Var}(Y)=4(3)=12\). Subtracting a fixed fee does not affect spread.`,
          explainZh: t`差值翻倍，差值的平方乘 \(4\)。手续费让每个奖金和平均数同降 \(1\)，距离不变，所以新方差是 \(12\)。`
        }
      ],
      example: {
        title: '平均都一样，两种游戏哪个更冒险？',
        question: t`游戏甲每次固定给 \(3\) 元。游戏乙有一半概率给 \(0\) 元，一半给 \(6\) 元。哪个标准差更大？`,
        answer: [
          t`两个期望都是 \(3\) 元。甲每次都等于平均，方差和标准差都是 \(0\)。`,
          t`乙的两种偏差是 \(-3\) 和 \(3\)，平方都是 \(9\)，所以标准差是 \(\sqrt9=3\) 元。期望一样，单次波动仍可不同。`
        ]
      }
    },
    'first-success': {
      title: '等到第一次成功，前面发生了什么？',
      steps: [
        {
          setup: t`Each morning you independently catch the early bus with probability \(p=\frac14\). Let \(I=1\) if you catch it on Monday and \(I=0\) otherwise.`,
          prompt: t`What is \(E(I)\)?`,
          options: [t`\(\frac14\)`, t`\(\frac34\)`, t`\(1\)`], correct: 0,
          hint: 'The zero outcome contributes zero to the weighted average.',
          explain: t`\(I\) is a Bernoulli indicator, so \(E(I)=1\cdot\frac14+0\cdot\frac34=\frac14\). Since \(I^2=I\), its variance is \(\frac14\cdot\frac34=\frac3{16}\).`,
          explainZh: t`伯努利指示量（Bernoulli indicator）只取 \(0\) 或 \(1\)。期望就是成功概率 \(p\)，方差是 \(p(1-p)\)。`
        },
        {
          setup: t`Keep trying each morning until the first early bus you catch. Let \(T\) count mornings, including the successful morning.`,
          prompt: t`Which sequence makes \(T=3\)?`,
          options: ['Catch, miss, miss', 'Miss, miss, catch', 'Miss, catch, miss'], correct: 1,
          hint: 'The first two mornings cannot contain a success.',
          explain: t`The geometric waiting time equals \(3\) only for miss, miss, catch. Independence gives \(P(T=3)=(\frac34)^2\cdot\frac14=\frac9{64}\).`,
          explainZh: t`第三天才第一次赶上，前两天都必须错过。独立时沿这条顺序相乘：\((\frac34)^2(\frac14)=\frac9{64}\)。`
        },
        {
          setup: t`\(T>3\) means you still have not caught the early bus after three mornings.`,
          prompt: t`What is \(P(T>3)\)?`,
          options: [t`\((\frac34)^2\)`, t`\((\frac34)^3\cdot\frac14\)`, t`\((\frac34)^3\)`], correct: 2,
          hint: 'Only look at what must happen on mornings one through three.',
          explain: t`All three mornings must be misses, so the probability is \((\frac34)^3\). Morning four may be either a miss or a catch.`,
          explainZh: t`只要求前三天全部错过，所以是 \((\frac34)^3\)。第四天还没规定，不用再乘成功概率。`
        },
        {
          setup: t`The expected number of trials to the first success in this geometric model is \(E(T)=\frac1p\). Here \(p=\frac14\).`,
          prompt: 'What does the mean wait tell you?',
          options: [t`The long-run average wait is \(4\) mornings.`, t`The first catch must be on morning \(4\).`, t`The wait cannot be more than \(4\) mornings.`], correct: 0,
          hint: 'A mean summarizes many independent repeats of the waiting experiment.',
          explain: t`The mean is \(\frac{1}{\frac14}=4\) mornings. Some waits are shorter and some are longer.`,
          explainZh: t`几何分布（geometric distribution）的平均等待是 \(\frac{1}{\frac14}=4\) 天。并不是每轮都在第四天成功。`
        }
      ],
      example: {
        title: '“至少第 3 天”跟“第 3 天以后”差几次失败？',
        question: t`每次独立以 \(0.4\) 的概率成功。令 \(T\) 为首次成功所在次数。分别求 \(P(T\ge3)\) 和 \(P(T>3)\)。`,
        answer: [
          t`\(T\ge3\) 允许第 \(3\) 次成功。前两次都失败即可，所以概率是 \(0.6^2=0.36\)。`,
          t`\(T>3\) 连第 \(3\) 次成功也排除，前三次都要失败，所以概率是 \(0.6^3=0.216\)。`
        ]
      }
    },
    'counting-slots': {
      title: '交换两个位置，算不算另一种选法？',
      steps: [
        {
          setup: t`A club has \(6\) volunteers. It chooses one driver and one navigator, and the roles must go to different people.`,
          prompt: 'How many assignments are possible?',
          options: [t`\(15\)`, t`\(30\)`, t`\(36\)`], correct: 1,
          hint: 'After choosing the driver, count how many people remain for the second role.',
          explain: t`There are \(6\) choices for the driver and \(5\) remaining choices for the navigator, so there are \(6\cdot5=30\) assignments.`,
          explainZh: t`司机有 \(6\) 种选法，选定后领路人有 \(5\) 种。角色不同，交换两人算另一种，所以是 \(30\)。`
        },
        {
          setup: t`The club now wants a \(2\)-person team with no distinct roles. There were \(30\) ordered assignments.`,
          prompt: 'How many different teams are there?',
          options: [t`\(15\)`, t`\(30\)`, t`\(60\)`], correct: 0,
          hint: 'How many times did the earlier count include the same two people?',
          explain: t`Each pair appeared twice in the ordered count. Divide by \(2!=2\) to get \(\binom62=\frac{30}{2}=15\).`,
          explainZh: t`角色取消后，同一对人之前被算了两次。除以 \(2!\)，得到组合数（combination）\(\binom62=15\)。`
        },
        {
          setup: t`A \(3\)-person team can be ordered in \(3!=6\) ways. First count \(6\cdot5\cdot4=120\) ordered selections.`,
          prompt: 'How many unordered teams are there?',
          options: [t`\(120\)`, t`\(40\)`, t`\(20\)`], correct: 2,
          hint: 'Divide the ordered count by the number of orders of the same three people.',
          explain: t`\(\binom63=\frac{6\cdot5\cdot4}{3!}=20\). Each unordered team corresponds to six ordered lists.`,
          explainZh: t`三个人换顺序有 \(3!\) 种。这六条名单表示同一个团队，所以 \(120\) 除以 \(6\) 得 \(20\)。`
        },
        {
          setup: t`You run \(6\) trials. The successful trials will be the selected positions.`,
          prompt: 'How many different success patterns have no successes?',
          options: [t`\(0\)`, t`\(1\)`, t`\(6\)`], correct: 1,
          hint: 'Write the string in which every trial fails.',
          explain: t`There is one pattern with no successes: all six trials fail. This is why \(\binom60=1\).`,
          explainZh: t`没有成功不等于没有结果。有一条合法顺序是六次全失败，所以 \(\binom60=1\)。`
        }
      ],
      example: {
        title: '三次答对，两次答错，排法和反过来一样多吗？',
        question: t`在 \(5\) 个位置中指定 \(3\) 个答对。为什么 \(\binom53=\binom52\)？`,
        answer: [
          t`每选定 \(3\) 个答对位置，就同时确定了剩下的 \(2\) 个答错位置。`,
          t`两种选法一一对应，都是 \(\binom52=\frac{5\cdot4}{2}=10\)。位置选择数相同，并不要求答对和答错的概率相同。`
        ]
      }
    },
    'binomial-count': {
      title: '固定做几次，再数成功几次',
      steps: [
        {
          setup: t`Over \(4\) mornings, you independently catch the early bus with probability \(p=\frac12\) each morning.`,
          prompt: 'Which random variable follows a binomial distribution?',
          options: ['Your commute time in minutes', 'The morning of the first catch', 'The number of early buses you catch in the four mornings'], correct: 2,
          hint: 'A binomial count uses a fixed number of trials.',
          explain: t`The four mornings are fixed, the trials are independent and their success probability is constant. The number of catches is \(X\sim\operatorname{Binomial}(4,\frac12)\).`,
          explainZh: t`\(4\) 次都要做完，各次独立，成功概率相同。这样总成功次数用二项分布（binomial distribution）。`
        },
        {
          setup: t`For \(4\) trials with \(p=\frac12\), the particular success pattern (catch, catch, miss, miss) has probability \((\frac12)^4\).`,
          prompt: t`What is the probability of exactly \(2\) catches in any order?`,
          options: [t`\(\binom42(\frac12)^4=\frac6{16}\)`, t`\((\frac12)^4=\frac1{16}\)`, t`\((\frac12)^2=\frac14\)`], correct: 0,
          hint: 'Choose which two of the four positions are catches.',
          explain: t`There are \(\binom42=6\) disjoint patterns with two catches. Each has probability \((\frac12)^4\), so add all six equal probabilities.`,
          explainZh: t`单条顺序已经算了两次成功和两次失败。任意顺序还要乘位置选法 \(\binom42=6\)。`
        },
        {
          setup: t`For a different week, you catch the bus independently each of \(5\) mornings with probability \(0.2\).`,
          prompt: 'Which expression gives the probability of exactly two catches?',
          options: [t`\((0.2)^2(0.8)^3\)`, t`\(\binom52(0.2)^3(0.8)^2\)`, t`\(\binom52(0.2)^2(0.8)^3\)`], correct: 2,
          hint: 'Use the catch probability twice and the miss probability for the other mornings. Count all arrangements.',
          explain: t`One pattern with two catches and three misses has probability \((0.2)^2(0.8)^3\). There are \(\binom52\) such patterns, so the probability is \(0.2048\).`,
          explainZh: t`成功的概率 \(0.2\) 要乘两次，失败的概率 \(0.8\) 乘剩下三次。最后乘安排成功位置的组合数 \(\binom52\)。`
        },
        {
          setup: t`Keep the same \(4\) independent mornings, each with catch probability \(\frac12\).`,
          prompt: 'What is the probability of catching at least one early bus?',
          options: [t`\(\frac1{16}\)`, t`\(\frac{15}{16}\)`, t`\(\frac4{16}\)`], correct: 1,
          hint: 'The complement is missing the bus on every morning.',
          explain: t`The probability of no catches is \((\frac12)^4=\frac1{16}\). The probability of at least one is \(1-\frac1{16}=\frac{15}{16}\).`,
          explainZh: t`“At least one” 包括一、二、三、四次。直接用补集更快，减掉四次都错过的 \(\frac1{16}\)。`
        },
        {
          setup: t`On \(10\) independent days, the catch probability is \(0.2\). A binomial count has mean \(np\) and variance \(np(1-p)\).`,
          prompt: t`What are \(E(X)\) and \(\operatorname{Var}(X)\)?`,
          options: [t`\(0.2\) and \(0.16\)`, t`\(2\) and \(2\)`, t`\(2\) and \(1.6\)`], correct: 2,
          hint: 'Use the per-day probability, then scale by ten days.',
          explain: t`The mean is \(10(0.2)=2\), and the variance is \(10(0.2)(0.8)=1.6\). The variance adds across days because the trials are independent.`,
          explainZh: t`每日期望是 \(0.2\)，十天加成 \(2\)。每日方差 \(0.2(0.8)\)，独立时十天方差直接相加，得 \(1.6\)。`
        }
      ],
      example: {
        title: '“至少三次”包含恰好三次吗？',
        question: t`四次相互独立的试验各有一半概率成功。求 \(P(X\ge3)\)。`,
        answer: [
          t`把恰好 \(3\) 次和恰好 \(4\) 次都加进去。前者有 \(\binom43=4\) 种顺序，后者只有 \(1\) 种。`,
          t`每种顺序的概率都是 \((\frac12)^4=\frac1{16}\)，所以右尾概率是 \(\frac5{16}\)。`
        ]
      }
    },
    'model-choice': {
      title: '先找题目固定的是次数、成功数，还是时间',
      steps: [
        {
          setup: 'Each ride independently gives a rider a survey response with the same probability. You record the ride number of the first response.',
          prompt: 'Which distribution models that ride number?',
          options: ['Binomial', 'Geometric', 'Poisson'], correct: 1,
          hint: 'The response target is fixed at one. The number of rides is free to vary.',
          explain: 'Geometric models the number of trials through the first success. Binomial instead fixes the number of trials and counts successes.',
          explainZh: '等到首次成功才停，试验次数是随机的，所以用几何分布。二项分布会先固定试验次数。'
        },
        {
          setup: 'Now you stop as soon as you have the third response. The trials are still independent, with the same response probability.',
          prompt: 'Which model gives the number of trials needed?',
          options: ['Negative binomial', 'Bernoulli', 'Binomial'], correct: 0,
          hint: 'This is like waiting for first success, but the target is now three successes.',
          explain: 'Negative binomial models the number of trials through a fixed numbered success. Geometric is the special case in which that number is one.',
          explainZh: '负二项分布（negative binomial）把目标成功次数固定，再看一共要试多少次。目标为第一次成功时就是几何分布。'
        },
        {
          setup: t`A box has \(2\) damaged tickets and \(3\) good tickets. You draw \(2\) tickets without replacement.`,
          prompt: 'Which distribution models the number of damaged tickets drawn?',
          options: ['Binomial', 'Poisson', 'Hypergeometric'], correct: 2,
          hint: 'Once a ticket is removed, the mix in the box changes.',
          explain: 'Hypergeometric counts marked items in a fixed-size draw without replacement. The draws are dependent here, so the binomial conditions fail.',
          explainZh: '不放回抽样（sampling without replacement）会改变盒里两类票的比例。固定抽几张、数其中坏票，用超几何分布（hypergeometric）。'
        },
        {
          setup: 'Calls arrive independently at a constant average rate. You count calls during one hour.',
          prompt: 'Which distribution is the natural starting model?',
          options: ['Geometric', 'Poisson', 'Hypergeometric'], correct: 1,
          hint: 'The fixed quantity is the length of the time window.',
          explain: 'A Poisson model describes the number of arrivals in a fixed window for a constant-rate Poisson process. The number of possible arrivals is not fixed by a trial count.',
          explainZh: '固定的是观察时段，随机的是到达个数。到达速率稳定、相应独立条件成立时，常用泊松分布（Poisson）。'
        }
      ],
      example: {
        title: '第 5 次刚好收到第 3 个回复，怎么数？',
        question: t`每条消息独立以 \(p=0.5\) 的概率收到回复。第三个回复恰好来自第 \(5\) 条消息的概率是多少？`,
        answer: [
          t`第 \(5\) 条必须成功，前 \(4\) 条必须恰好成功 \(2\) 次。先在前四个位置中选两个，有 \(\binom42=6\) 种。`,
          t`每条完整顺序有三次成功、两次失败，概率是 \((0.5)^5\)。合计 \(6(0.5)^5=\frac3{16}\)。`
        ]
      }
    }
  };
})();
