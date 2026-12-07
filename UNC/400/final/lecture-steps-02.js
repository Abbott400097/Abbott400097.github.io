(() => {
  'use strict';

  const t = String.raw;
  const events = t`Let \(L\) mean the trip takes more than \(14\) minutes, and let \(C\) mean it requires a transfer.`;
  const tripCounts = {
    head: ['Route', 'Over 14 minutes', 'At most 14 minutes', 'Total'],
    rows: [
      ['Direct', t`\(1\)`, t`\(3\)`, t`\(4\)`],
      ['Transfer', t`\(3\)`, t`\(1\)`, t`\(4\)`],
      ['Total', t`\(4\)`, t`\(4\)`, t`\(8\)`]
    ]
  };
  const sampleLog = 'One trip is picked at random from the eight trips in a campus log. All rows are equally likely.';
  const serviceRates = {
    head: ['Route', 'Share of trips', 'Share over 14 minutes within route'],
    rows: [
      ['Direct', t`\(80\%\)`, t`\(10\%\)`],
      ['Transfer', t`\(20\%\)`, t`\(40\%\)`]
    ]
  };

  window.LectureSteps ??= {};
  window.LectureSteps['02'] = {
    'sample-space-events': {
      title: '抽出一趟通勤时，哪些是一种结果，哪些是一组结果？',
      steps: [
        {
          setup: sampleLog,
          prompt: 'If each trip has its own ID, how many elementary outcomes are in the sample space?',
          options: [t`\(1\)`, t`\(2\)`, t`\(8\)`],
          correct: 2,
          hint: 'One draw returns a particular record, even when several records share a route type.',
          explain: 'Each trip ID is an elementary outcome. The sample space is the set of all eight possible IDs. Selecting a transfer trip is an event containing several of those IDs.',
          explainZh: '每个记录编号是一个基本结果（elementary outcome）。样本空间（sample space）包括八个编号，“抽到换乘”则是由其中几个结果组成的事件（event）。'
        },
        {
          setup: 'You draw two trip IDs with replacement and write down the first ID and then the second.',
          prompt: t`Do \((2,5)\) and \((5,2)\) count as one outcome or two?`,
          options: ['Two, because the first draw differs.', 'One, because the same IDs appear.', 'Neither can occur, because the IDs must be sorted.'],
          correct: 0,
          hint: 'Each position in the pair records a particular draw.',
          explain: t`They are distinct ordered outcomes. There are \(8\times8=64\) possible ordered pairs because the first ID is put back before the second draw.`,
          explainZh: t`有序结果（ordered outcomes）保留先后：\((2,5)\) 的第一趟是 \(2\)，\((5,2)\) 的第一趟是 \(5\)。抽完放回，再抽仍有八种可能，一共 \(64\) 个有序对。`
        },
        {
          setup: `Return to a single draw. ${events}`,
          prompt: t`How many trip IDs belong to \(L\cap C\)?`,
          options: [t`\(3\)`, t`\(1\)`, t`\(4\)`],
          correct: 0,
          hint: 'Choose the cell that satisfies both descriptions.',
          explain: t`The intersection contains the three transfer trips that take more than \(14\) minutes. A union \(L\cup C\) includes any trip satisfying at least one condition.`,
          explainZh: t`交集（intersection）只收同时满足两条规则的三趟；并集（union）收至少满足一条规则的趟次。`,
          table: tripCounts
        },
        {
          setup: events,
          prompt: t`Which description matches the complement \(L^c\)?`,
          options: [t`Under \(14\) minutes`, t`At most \(14\) minutes`, 'A direct trip'],
          correct: 1,
          hint: 'If a trip took exactly 14 minutes, would it satisfy the original event?',
          explain: t`A trip outside \(L\) takes \(14\) minutes or less. A complement includes every outcome outside the named event, even an endpoint that is absent from this particular log.`,
          explainZh: t`“超过 \(14\)”的补集（complement）是“至多 \(14\)”，所以恰好 \(14\) 分钟也符合补集的条件，虽然这份表里没有这样的记录。`
        },
        {
          setup: 'A partition places every elementary outcome into exactly one group. Each trip in this log is classified as either direct or transfer.',
          prompt: 'Which pair of groups forms a partition?',
          options: ['Transfer and over 14 minutes', 'Direct and at most 14 minutes', 'Direct and transfer'],
          correct: 2,
          hint: 'Check for both overlap and missing trip IDs.',
          explain: 'The two routes are mutually exclusive because no trip belongs to both. They are exhaustive because every trip belongs to one route group.',
          explainZh: '直达和换乘互斥（mutually exclusive），没有重复；也穷尽（exhaustive），没有遗漏。两条一起满足就是划分（partition）。'
        }
      ],
      example: {
        title: '“带伞”和“没带伞”少了一组吗？',
        question: 'Each student either carries an umbrella or does not. Compare those two groups with the groups “carries an umbrella” and “wears a raincoat.” Which pair must be a partition?',
        answer: ['带伞和没带伞恰好把全体学生分成两组，重复和遗漏都不会发生。', '带伞和穿雨衣可能重叠，也可能漏掉什么都没带的人。']
      }
    },
    'probability-weights': {
      title: '什么时候可以直接数结果？什么时候要加权重？',
      steps: [
        {
          setup: `${sampleLog} Four trips exceed the time threshold.`,
          prompt: 'What is the probability of selecting a trip above the threshold?',
          options: [t`\(\frac18\)`, t`\(\frac12\)`, t`\(1\)`],
          correct: 1,
          hint: 'Each of the four qualifying trips has one eighth of the total probability.',
          explain: t`Each record has probability \(\frac18\), so four such records have a combined probability of \(\frac48=\frac12\). Counting works because the eight elementary outcomes are equally likely.`,
          explainZh: t`八个基本结果等可能（equally likely），每个权重为 \(\frac18\)。四个符合条件的结果加起来是 \(\frac48=\frac12\)。`
        },
        {
          setup: t`Change the draw rule: choose the transfer group with probability \(\frac34\) and then pick one of its four trips with equal probability.`,
          prompt: 'What is the probability of selecting one particular transfer trip?',
          options: [t`\(\frac18\)`, t`\(\frac14\)`, t`\(\frac{3}{16}\)`],
          correct: 2,
          hint: 'That group receives three fourths of the total probability, split into four equal shares.',
          explain: t`Each transfer trip has weight \(\frac34\cdot\frac14=\frac{3}{16}\). Each direct trip has weight \(\frac14\cdot\frac14=\frac1{16}\).`,
          explainZh: t`换乘组共占 \(\frac34\)，组内再平分给四趟，所以单趟是 \(\frac{3}{16}\)。直达的每一趟只分到 \(\frac1{16}\)。`
        },
        {
          setup: t`Under the new rule, each transfer trip has weight \(\frac{3}{16}\) and each direct trip has weight \(\frac1{16}\). Three transfer trips and one direct trip exceed the threshold.`,
          prompt: 'What is the probability of selecting a trip above the threshold now?',
          options: [t`\(\frac12\)`, t`\(\frac58\)`, t`\(\frac34\)`],
          correct: 1,
          hint: 'Add the weight of each qualifying record, taking its route into account.',
          explain: t`The event has probability \(3\cdot\frac{3}{16}+1\cdot\frac1{16}=\frac{10}{16}=\frac58\). Four of eight rows still qualify, but their weights changed.`,
          explainZh: t`把符合条件的权重加起来：三个换乘各 \(\frac{3}{16}\)，一个直达 \(\frac1{16}\)，得 \(\frac58\)。这里直接用 \(\frac48\) 会把不等可能的结果误当成等可能。`
        },
        {
          setup: t`Keep using the new draw rule. Pick two trips independently with replacement. The probability one draw exceeds the threshold is \(\frac58\).`,
          prompt: 'What is the probability that at least one of the two draws exceeds the threshold?',
          options: [t`\(\frac9{64}\)`, t`\(\frac{25}{64}\)`, t`\(\frac{55}{64}\)`],
          correct: 2,
          hint: 'Find the probability that neither exceeds the threshold and subtract it from one.',
          explain: t`For one draw the complement has probability \(\frac38\), so for neither it is \((\frac38)^2=\frac9{64}\). At least one has probability \(1-\frac9{64}=\frac{55}{64}\).`,
          explainZh: t`“至少一趟超过”的补集是“两趟都没超过”。独立抽取下，补集概率是 \((\frac38)^2=\frac9{64}\)，目标概率是 \(\frac{55}{64}\)。`
        },
        {
          setup: t`You repeat the same weighted one-trip draw \(1000\) times with replacement. The model assigns probability \(\frac58\) to exceeding the threshold.`,
          prompt: 'Which statement best explains what that probability means?',
          options: ['Exactly 625 draws must exceed the threshold.', 'Each set of eight consecutive draws has exactly five above the threshold.', 'The long-run fraction exceeding the threshold tends toward five eighths.'],
          correct: 2,
          hint: 'Think about a fraction that can fluctuate from run to run.',
          explain: 'Probability describes the long-run frequency for repeated draws under the same rule. Counts in finite runs can vary.',
          explainZh: '概率给出稳定随机规则下的长期频率。一次有限的模拟结果可以高一点或低一点。'
        }
      ],
      example: {
        title: '偏心硬币有两种结果，正面一定是一半吗？',
        question: t`A coin lands heads with probability \(0.8\). In two independent tosses, what is the chance of at least one head?`,
        answer: [t`反面概率是 \(0.2\)，两次都反面是 \(0.2^2=0.04\)。`, t`所以至少一次正面是 \(0.96\)。四个有序结果虽然可列出来，权重却不相同。`]
      }
    },
    'addition-overlap': {
      title: '两张名单合起来，重叠的几趟该算几次？',
      steps: [
        {
          setup: `${sampleLog} ${events}`,
          prompt: 'If you add the over-threshold count and the transfer count, how many trips are counted twice?',
          options: [t`\(1\)`, t`\(3\)`, t`\(4\)`],
          correct: 1,
          hint: 'Look for trips on both lists.',
          explain: 'Three trips appear on both lists. Their cell is the intersection of the two events.',
          explainZh: '有三趟既超时又换乘，在两个名单各出现一次。表格中的这个格子就是交集（intersection）。',
          table: tripCounts
        },
        {
          setup: 'Each event has four trips, and three of those trips are on both lists.',
          prompt: t`What is \(P(L\cup C)\), the probability a trip meets at least one condition?`,
          options: [t`\(\frac28\)`, t`\(\frac58\)`, t`\(\frac88\)`],
          correct: 1,
          hint: 'Keep one copy of each overlapping trip.',
          explain: t`The union contains \(4+4-3=5\) distinct trips. Each trip has weight \(\frac18\), so \(P(L\cup C)=\frac58\).`,
          explainZh: t`并集（union）保留重叠的一份。两张名单相加后只减一次重叠，\(\frac{4+4-3}{8}=\frac58\)。`
        },
        {
          setup: 'Five trips meet at least one condition and three of those trips meet both conditions.',
          prompt: 'What is the probability that a randomly selected trip meets exactly one condition?',
          options: [t`\(\frac28\)`, t`\(\frac38\)`, t`\(\frac58\)`],
          correct: 0,
          hint: 'Remove the trips that meet both from the union.',
          explain: t`Exactly one condition means one event holds and the other does not. Its probability is \(\frac58-\frac38=\frac28\).`,
          explainZh: t`“恰好一个”要去掉满足两个的记录，所以从并集 \(\frac58\) 再去掉交集 \(\frac38\)，得到 \(\frac28\)。`
        },
        {
          setup: t`You found that \(P(L\cup C)=\frac58\).`,
          prompt: 'What is the probability that a trip takes at most 14 minutes and is direct?',
          options: [t`\(\frac18\)`, t`\(\frac38\)`, t`\(\frac58\)`],
          correct: 1,
          hint: 'These trips meet neither of the two original conditions.',
          explain: t`Meeting neither condition is the complement of their union, so the probability is \(1-\frac58=\frac38\).`,
          explainZh: t`没超时且不换乘，就是两个事件都不发生，等于并集的补集：\(1-\frac58=\frac38\)。`
        },
        {
          setup: t`In a different survey, \(P(A)=0.70\) and \(P(B)=0.60\). An analyst reports \(P(A\cap B)=0.10\).`,
          prompt: 'What does the proposed intersection imply?',
          options: [t`A valid union of \(0.80\)`, t`An impossible union of \(1.20\)`, t`A valid union of \(1.00\)`],
          correct: 1,
          hint: 'Add the two event probabilities and subtract the proposed overlap once.',
          explain: t`The proposed union is \(0.70+0.60-0.10=1.20\), which exceeds one. The overlap must be at least \(0.30\) to fit both events in the full sample space.`,
          explainZh: t`交集太小会让并集超出全空间。此处交集至少要有 \(0.70+0.60-1=0.30\)，且最多等于较小的事件概率 \(0.60\)。`
        }
      ],
      example: {
        title: '只给“至少一个”的概率，能找回重叠吗？',
        question: t`Sixty percent of customers pay by card, fifty percent redeem a coupon, and eighty percent do at least one of these. What share do both?`,
        answer: [t`两张名单合计 \(0.60+0.50=1.10\)，并集实际只有 \(0.80\)。`, t`多出来的 \(1.10-0.80=0.30\) 就是重复记过一次的那份交集。`]
      }
    },
    'conditional-denominator': {
      title: '看到 given，先把分母圈在哪？',
      steps: [
        {
          setup: `${sampleLog} ${events}`,
          prompt: 'What is the denominator if you ask for the proportion of over-threshold trips among transfer trips?',
          options: [t`\(8\) total trips`, t`\(4\) transfer trips`, t`\(3\) over-threshold transfer trips`],
          correct: 1,
          hint: 'The word “among” gives the group to look inside.',
          explain: t`We restrict attention to the transfer row. The denominator is the number of trips satisfying \(C\).`,
          explainZh: t`among transfer trips 意味着先圈出换乘这一行。条件 \(C\) 确定新的分母为四趟。`,
          table: tripCounts
        },
        {
          setup: 'Three of the four transfer trips took over 14 minutes.',
          prompt: t`What is \(P(L\mid C)\)?`,
          options: [t`\(\frac38\)`, t`\(\frac48\)`, t`\(\frac34\)`],
          correct: 2,
          hint: 'Place the overlap in the numerator and the full condition group in the denominator.',
          explain: t`The conditional probability is \(P(L\mid C)=\frac34\). The same three trips make up \(\frac38\) of all eight records, which is the joint probability.`,
          explainZh: t`\(P(L\mid C)=\frac34\) 是条件概率（conditional probability）。同样三趟若放回全部八趟中，\(\frac38\) 是联合概率（joint probability）。`
        },
        {
          setup: 'This time the report lists 10 trips, of which 6 require transfer, 4 exceed the time threshold, and 3 meet both conditions.',
          prompt: t`What is \(P(C\mid L)\), the probability of a transfer given that the trip exceeded the threshold?`,
          options: [t`\(\frac3{10}\)`, t`\(\frac36\)`, t`\(\frac34\)`],
          correct: 2,
          hint: 'The event to the right of the bar is L. Count that entire group.',
          explain: t`There are four over-threshold trips and three of those are transfers. The reverse conditional \(P(L\mid C)=\frac36\) uses the same overlap but a different denominator.`,
          explainZh: t`给定 \(L\) 的分母为四，所以 \(P(C\mid L)=\frac34\)。若换成给定 \(C\)，分母改为六，\(P(L\mid C)=\frac36\)。`
        },
        {
          setup: t`In that ten-trip report \(P(C)=\frac6{10}\) and \(P(L\mid C)=\frac36\).`,
          prompt: t`What is \(P(C\cap L)\)?`,
          options: [t`\(\frac3{10}\)`, t`\(\frac36\)`, t`\(\frac9{10}\)`],
          correct: 0,
          hint: 'Find the fraction of all trips that enter the transfer group and then exceed the threshold.',
          explain: t`The multiplication rule gives \(P(C\cap L)=P(C)P(L\mid C)=\frac6{10}\cdot\frac36=\frac3{10}\). Multiplying converts the within-group fraction back to a fraction of the full sample space.`,
          explainZh: t`乘法规则（multiplication rule）：先乘换乘组占全体的份额 \(\frac6{10}\)，再乘组内超时比例 \(\frac36\)，积就是全体中同时满足两条的比例。`
        },
        {
          setup: 'In a third log, all trips are direct. None requires a transfer.',
          prompt: t`Can you calculate \(P(L\mid C)\) from this log by dividing cell counts?`,
          options: ['Yes, it is zero.', 'Yes, it is one.', 'No, the conditioning group is empty.'],
          correct: 2,
          hint: 'What is the denominator when you condition on transfer trips?',
          explain: t`In this model \(P(C)=0\), so \(\frac{P(L\cap C)}{P(C)}\) is undefined. There is no transfer group in which to compute a share.`,
          explainZh: t`换乘组为空，所以 \(P(C)=0\)。条件概率公式在这个分母下无定义，不能把“没观测到”当作组内概率等于零。`
        }
      ],
      example: {
        title: '“下雨时坐公交”跟“坐公交时在下雨”一样吗？',
        question: t`Over \(20\) days, it rained on \(8\) days. You took the bus on \(10\) days. On \(4\) days both happened. Find both conditional probabilities.`,
        answer: [t`P(bus given rain) 看下雨的八天，是 \(\frac48=\frac12\)。`, t`P(rain given bus) 看坐公交的十天，是 \(\frac4{10}=0.4\)。两问共用那四天，参考组不同。`]
      }
    },
    'event-independence': {
      title: '知道换乘之后，对超时的判断还一样吗？',
      steps: [
        {
          setup: `${sampleLog} ${events}`,
          prompt: t`Compare \(P(L)\) and \(P(L\mid C)\). What does that tell you about this draw?`,
          options: ['Knowing the route does not change the chance of exceeding 14 minutes.', 'A selected transfer trip is more likely to exceed 14 minutes than a trip drawn from the whole log.', 'A selected transfer trip is less likely to exceed 14 minutes than a trip drawn from the whole log.'],
          correct: 1,
          hint: 'Use all eight trips for the first probability and only the transfer row for the second.',
          explain: t`For this draw, \(P(L)=\frac48=0.50\) while \(P(L\mid C)=\frac34=0.75\). The probabilities differ, so the events are not independent.`,
          explainZh: t`全表中的超时概率是 \(\frac48\)，给定换乘时是 \(\frac34\)。知道路线以后概率变了，所以在这套抽取规则下两事件不独立。`,
          table: tripCounts
        },
        {
          setup: t`For the same log, the two marginal probabilities are each \(\frac12\) and the intersection has probability \(\frac38\).`,
          prompt: 'Which comparison also establishes whether the events are independent?',
          options: [t`\(\frac38\) versus \(\frac12+\frac12\)`, t`\(\frac38\) versus \(\frac12\cdot\frac12\)`, t`\(\frac38\) versus \(1-\frac12\)`],
          correct: 1,
          hint: 'Under independence the intersection equals a product.',
          explain: t`Independence requires \(P(L\cap C)=P(L)P(C)\). Here the observed intersection \(\frac38\) differs from the product \(\frac14\).`,
          explainZh: t`独立性（independence）的乘积检验比较实际交集和边缘概率乘积。这里 \(\frac38\ne\frac14\)。`
        },
        {
          setup: t`All trips are direct or transfer. Both route types have positive probability on a single draw.`,
          prompt: 'Can the events “direct” and “transfer” be independent in this draw?',
          options: ['No, because they never occur together and both have positive probability.', 'Yes, because the events are mutually exclusive.', 'Yes, because there are exactly two groups.'],
          correct: 0,
          hint: 'Compare the probability of both occurring with the product of the two probabilities.',
          explain: 'They are mutually exclusive. Their intersection is zero while the product of the two positive marginal probabilities is positive.',
          explainZh: '互斥（mutually exclusive）表示不能同时发生。两事件各有正概率时，概率乘积大于零，无法等于零的交集概率。'
        },
        {
          setup: 'Now make two uniform draws from the eight-trip log. After the first draw, return the selected record and reshuffle before drawing again.',
          prompt: 'What is the probability that both draws select a transfer trip?',
          options: [t`\(\frac{3}{14}\)`, t`\(\frac14\)`, t`\(\frac12\)`],
          correct: 1,
          hint: 'After replacement the same four out of eight records are eligible again.',
          explain: t`The two draws are independent. Each has transfer probability \(\frac48=\frac12\), so both is \(\frac12\cdot\frac12=\frac14\).`,
          explainZh: t`独立的有放回抽取（with replacement）让第二抽仍面对八趟里的四趟换乘。两次换乘的概率相乘，得 \(\frac14\)。`
        },
        {
          setup: 'Now draw twice without putting the first record back. The first draw was a transfer trip.',
          prompt: 'What is the probability that the second draw is a transfer trip, given the first was a transfer?',
          options: [t`\(\frac37\)`, t`\(\frac48\)`, t`\(\frac47\)`],
          correct: 0,
          hint: 'One transfer trip is gone, and so is one record from the total.',
          explain: t`There are three transfer records among the seven remaining records. With no replacement, the first outcome changes the probability for the second.`,
          explainZh: t`不放回（without replacement）时，剩下七趟里只有三趟换乘，条件概率是 \(\frac37\)。第一抽的结果改变了第二抽的机会。`
        }
      ],
      example: {
        title: '两件事从来没同时发生，就一定不独立吗？',
        question: t`A model gives \(P(A)=0\) and \(P(B)=0.4\). How should you apply the product test for independence?`,
        answer: [t`交集是 \(A\) 的子事件，概率也为零。乘积 \(P(A)P(B)=0\)，所以满足独立的乘积定义。`, t`此时别用 \(P(B\mid A)\) 来判断，它的分母 \(P(A)\) 是零。`]
      }
    },
    'total-probability': {
      title: '各条路线的超时率不同，怎样算全校比例？',
      steps: [
        {
          setup: 'A campus travel service reports the route mix and over-threshold rates. Each trip follows exactly one route type.',
          prompt: 'Which two disjoint groups of trips together make up all trips above the threshold?',
          options: ['Direct trips and transfer trips, whether they exceed the threshold or not', 'Direct trips above the threshold and transfer trips above the threshold', 'Transfer trips above the threshold and all trips above the threshold'],
          correct: 1,
          hint: 'Each group should cover one route and include only trips that meet the time condition.',
          explain: 'The route groups form a partition. The over-threshold event can be split into one part from each route.',
          explainZh: '每趟只走一种路线。把超时事件拆成“直达且超时”和“换乘且超时”，两块互斥，合起来正好是全部超时。',
          table: serviceRates
        },
        {
          setup: t`Direct trips are \(80\%\) of all trips. Of the direct trips, \(10\%\) exceed the time threshold.`,
          prompt: 'What share of all trips are both direct and above the threshold?',
          options: [t`\(8\%\)`, t`\(10\%\)`, t`\(80\%\)`],
          correct: 0,
          hint: 'Find 10 percent of the direct group’s 80 percent share.',
          explain: t`The direct-and-over-threshold branch makes up \(0.80(0.10)=0.08\) of all trips. Think of eight such trips out of every hundred trips.`,
          explainZh: t`直达占全体 \(80\%\)，只取其中的 \(10\%\)，得到全校的 \(0.80(0.10)=0.08\)。每百趟中约有八趟属于这条路径。`
        },
        {
          setup: t`Transfer trips are \(20\%\) of the total and \(40\%\) of them exceed the time threshold. The direct-and-over-threshold group represents \(8\%\) of all trips.`,
          prompt: 'What share of all trips exceed the threshold?',
          options: [t`\(8\%\)`, t`\(25\%\)`, t`\(16\%\)`],
          correct: 2,
          hint: 'Find the transfer-and-over-threshold share, then add the two disjoint branches.',
          explain: t`The law of total probability adds the branch contributions: \(0.80(0.10)+0.20(0.40)=0.16\). The route shares serve as weights.`,
          explainZh: t`全概率公式（law of total probability）就是把各组的路径概率相加：直达贡献 \(0.08\)，换乘贡献 \(0.08\)，全体超时率为 \(0.16\)。`
        },
        {
          setup: t`The two routes keep their rates of \(10\%\) for direct and \(40\%\) for transfer. The share of transfers rises from \(20\%\) to \(50\%\).`,
          prompt: 'What happens to the overall share of trips above the threshold?',
          options: [t`It rises to \(25\%\).`, t`It stays at \(16\%\).`, t`It falls to \(10\%\).`],
          correct: 0,
          hint: 'The group with the higher rate now gets more weight.',
          explain: t`The overall rate becomes \(0.50(0.10)+0.50(0.40)=0.25\). An average can change when the mixture changes even with fixed group rates.`,
          explainZh: t`组内超时率没有变，但高超时率的换乘组占比变大。重新加权：\(0.50(0.10)+0.50(0.40)=0.25\)。`
        }
      ],
      example: {
        title: '什么时候可以直接平均两个组的比例？',
        question: t`Direct trips exceed the threshold \(10\%\) of the time and transfer trips \(40\%\) of the time. When does taking the simple average give the correct overall rate?`,
        answer: [t`两组趟数一样多时，各自权重为 \(\frac12\)，所以简单平均 \(\frac{0.10+0.40}{2}=0.25\) 正好是全体超时率。`, '人数或趟数不同时，记得把各组比例按实际规模加权。']
      }
    },
    'bayes-reversal': {
      title: '已知一趟超时，怎么反推它是换乘的机会？',
      steps: [
        {
          setup: t`On the campus routes, \(40\%\) of transfer trips and \(10\%\) of direct trips exceed \(14\) minutes. You learn that a randomly chosen trip exceeded \(14\) minutes.`,
          prompt: 'Which probability describes the chance it was a transfer?',
          options: [t`\(P(L\mid C)\)`, t`\(P(C\mid L)\)`, t`\(P(C\cap L)\)`],
          correct: 1,
          hint: 'Put the fact you learned to the right of the conditional bar.',
          explain: t`The trip met \(L\), so the question is about \(P(C\mid L)\). The route report gives \(P(L\mid C)=0.40\), which conditions on the transfer route instead.`,
          explainZh: t`题中知道的是超时 \(L\)，所以问的是 \(P(C\mid L)\)。已给的 \(0.40\) 是“换乘中超时的比例” \(P(L\mid C)\)，方向不同。`
        },
        {
          setup: t`Imagine \(100\) trips with this route mix and these within-route rates.`,
          prompt: 'How many of the 100 trips would be transfers above the threshold at these rates?',
          options: [t`\(8\)`, t`\(16\)`, t`\(40\)`],
          correct: 0,
          hint: 'Among the 100, only 20 are transfers. Take 40 percent of those.',
          explain: t`The model gives \(20(0.40)=8\) over-threshold transfer trips per hundred. Direct trips also contribute \(80(0.10)=8\) trips per hundred.`,
          explainZh: t`每百趟的二十趟换乘中，约有 \(20(0.40)=8\) 趟超时。八十趟直达也贡献约 \(80(0.10)=8\) 趟超时。`,
          table: serviceRates
        },
        {
          setup: 'Of the 100 trips in that illustration, 8 transfer trips and 8 direct trips exceed the threshold.',
          prompt: 'Given that a trip exceeds the threshold, what share are transfers?',
          options: [t`\(20\%\)`, t`\(40\%\)`, t`\(50\%\)`],
          correct: 2,
          hint: 'Count all over-threshold trips in the denominator.',
          explain: t`By Bayes’ rule, \(P(C\mid L)=\frac{P(C\cap L)}{P(L)}=\frac8{8+8}=0.50\). Both routes can produce the observed outcome, so both contribute to the denominator.`,
          explainZh: t`贝叶斯公式（Bayes’ rule）：分子是换乘且超时，分母是两条路线贡献的全部超时。这里是 \(\frac8{8+8}=0.50\)。`
        },
        {
          setup: t`Before you know the selected trip’s time, the transfer share is \(20\%\). After learning it exceeded the time threshold, the transfer probability is \(50\%\).`,
          prompt: 'Which probability is the prior probability of a transfer?',
          options: [t`\(20\%\)`, t`\(40\%\)`, t`\(50\%\)`],
          correct: 0,
          hint: 'Use the value you had before learning this trip exceeded the threshold.',
          explain: t`The prior probability is \(20\%\). Using the new information gives the posterior probability of \(50\%\).`,
          explainZh: t`先验概率（prior probability）是知道这一趟超时之前的 \(20\%\)。根据新信息更新后，后验概率（posterior probability）是 \(50\%\)。`
        },
        {
          setup: t`Transfer trips now make up only \(5\%\) of trips. The within-route over-threshold rates remain \(40\%\) for transfers and \(10\%\) for direct trips.`,
          prompt: 'About what percentage of trips above the threshold now require a transfer?',
          options: [t`\(5\%\)`, t`\(17\%\)`, t`\(40\%\)`],
          correct: 1,
          hint: 'Out of a thousand trips, 20 transfers and 95 direct trips exceed the threshold at these rates.',
          explain: t`The updated probability is \(\frac{20}{20+95}\approx0.174\). Transfers still exceed the threshold more often within their route, but few trips use that route in the first place.`,
          explainZh: t`更新后的概率是 \(\frac{20}{115}\approx17.4\%\)。换乘组内的超时率仍是 \(40\%\)，但换乘本身很少，因此超时名单里的换乘比例低得多。`
        }
      ],
      example: {
        title: '过滤器能抓到九成垃圾邮件，标出来的就九成是垃圾吗？',
        question: t`Among \(1000\) emails, \(10\) are spam. A filter flags \(90\%\) of spam and \(10\%\) of other messages. At these rates, what share of flagged messages are spam?`,
        answer: [t`垃圾邮件有 \(10\) 封，标出 \(9\) 封。普通邮件有 \(990\) 封，误标 \(99\) 封。`, t`标记的邮件中，垃圾邮件比例是 \(\frac9{9+99}=\frac1{12}\approx8.3\%\)。已知“被标记”就用全部标记作分母。`]
      }
    }
  };
})();
